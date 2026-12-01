const Circular = require('../models/Circular');
const { isMongoConnected, getStore, saveStore } = require('../db');

exports.getCirculars = async (req, res) => {
  try {
    const store = getStore();
    const circulars = isMongoConnected()
      ? await Circular.find({}).sort({ createdAt: -1 }).lean()
      : (store.circulars || []);
    res.json({ success: true, count: circulars.length, circulars });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createCircular = async (req, res) => {
  try {
    const newCirc = {
      id: `circ-${Date.now()}`,
      referenceNo:
        req.body.referenceNo ||
        `GOPCA/CIR/${new Date().getFullYear()}/${Math.floor(10 + Math.random() * 90)}`,
      title: req.body.title,
      category: req.body.category || 'General Notice',
      summary: req.body.summary || '',
      date: req.body.date || new Date().toISOString().slice(0, 10),
      isImportant: Boolean(req.body.isImportant)
    };

    if (isMongoConnected()) {
      const created = await Circular.create(newCirc);
      return res.status(201).json({ success: true, circular: created });
    }

    const store = getStore();
    store.circulars = [newCirc, ...(store.circulars || [])];
    saveStore();
    res.status(201).json({ success: true, circular: newCirc });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateCircular = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await Circular.findOneAndUpdate(
        { id: String(req.params.id) },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Circular not found' });
      return res.json({ success: true, circular: updated });
    }

    const store = getStore();
    const circulars = store.circulars || [];
    const idx = circulars.findIndex((c) => String(c.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false, message: 'Circular not found' });

    circulars[idx] = { ...circulars[idx], ...req.body };
    saveStore();
    res.json({ success: true, circular: circulars[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteCircular = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await Circular.findOneAndDelete({ id: String(req.params.id) });
      return res.json({ success: true, message: 'Circular deleted' });
    }

    const store = getStore();
    store.circulars = (store.circulars || []).filter((c) => String(c.id) !== String(req.params.id));
    saveStore();
    res.json({ success: true, message: 'Circular deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
