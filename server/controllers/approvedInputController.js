const ApprovedInput = require('../models/ApprovedInput');
const { isMongoConnected, getStore, saveStore } = require('../db');

const normalizeProducts = (body) => {
  if (Array.isArray(body.products) && body.products.length > 0) {
    return body.products
      .filter((p) => p && (p.productName || '').trim())
      .map((p) => ({
        productName: (p.productName || '').trim(),
        use: (p.use || '').trim(),
        validity: (p.validity || '').trim()
      }));
  }
  if (body.productName) {
    return [
      {
        productName: String(body.productName).trim(),
        use: String(body.use || 'Bio-fertilizer / Organic Input').trim(),
        validity: String(body.validity || '').trim()
      }
    ];
  }
  return [];
};

exports.getInputs = async (req, res) => {
  try {
    const { q } = req.query;
    const store = getStore();
    let inputs = isMongoConnected()
      ? await ApprovedInput.find({}).sort({ createdAt: 1 }).lean()
      : (store.approvedInputs || []);

    if (q) {
      const term = q.toLowerCase();
      inputs = inputs.filter(
        (g) =>
          (g.producerName || g.producer || '').toLowerCase().includes(term) ||
          (g.srNo || '').toString().toLowerCase().includes(term) ||
          (g.products || []).some(
            (p) =>
              (p.productName || '').toLowerCase().includes(term) ||
              (p.use || '').toLowerCase().includes(term)
          )
      );
    }

    res.json({ success: true, count: inputs.length, inputs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createInput = async (req, res) => {
  try {
    const store = getStore();
    const list = isMongoConnected()
      ? await ApprovedInput.find({}, 'srNo').lean()
      : (store.approvedInputs || []);

    const nextSr =
      req.body.srNo ||
      String(
        list.reduce((max, item) => {
          const nums = String(item.srNo || '')
            .split(/\s+/)
            .map((n) => parseInt(n, 10))
            .filter((n) => !Number.isNaN(n));
          return Math.max(max, ...(nums.length ? nums : [0]));
        }, 0) + 1
      );

    const products = normalizeProducts(req.body);
    if (!req.body.producerName || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Producer name and at least one product are required.'
      });
    }

    const newGroup = {
      id: req.body.id || `inp-grp-${Date.now()}`,
      srNo: String(nextSr),
      producerName: req.body.producerName,
      producerLogo: req.body.producerLogo || '',
      products
    };

    if (isMongoConnected()) {
      const created = await ApprovedInput.create(newGroup);
      return res.status(201).json({ success: true, input: created });
    }

    store.approvedInputs = [...(store.approvedInputs || []), newGroup];
    saveStore();
    res.status(201).json({ success: true, input: newGroup });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateInput = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await ApprovedInput.findOneAndUpdate(
        { id: req.params.id },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Input group not found' });
      return res.json({ success: true, input: updated });
    }

    const store = getStore();
    const list = store.approvedInputs || [];
    const idx = list.findIndex((i) => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Input group not found' });
    list[idx] = { ...list[idx], ...req.body };
    saveStore();
    res.json({ success: true, input: list[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteInput = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await ApprovedInput.findOneAndDelete({ id: req.params.id });
      return res.json({ success: true, message: 'Approved input group deleted' });
    }

    const store = getStore();
    store.approvedInputs = (store.approvedInputs || []).filter((i) => i.id !== req.params.id);
    saveStore();
    res.json({ success: true, message: 'Approved input group deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
