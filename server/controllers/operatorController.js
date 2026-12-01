const Operator = require('../models/Operator');
const { isMongoConnected, getStore, saveStore } = require('../db');

const getLocalFarmers = () => {
  const store = getStore();
  if (!store.operators) store.operators = [];
  return store.operators.filter((o) => o.operatorType !== 'Grower Group (ICS)');
};

exports.getOperators = async (req, res) => {
  try {
    const { q, district, status } = req.query;

    if (isMongoConnected()) {
      const filter = { operatorType: 'Individual Farmer' };
      if (district && district !== 'All') filter.district = district;
      if (status && status !== 'All') filter.status = status;
      if (q) {
        const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [
          { name: regex },
          { registrationNumber: regex },
          { village: regex },
          { taluka: regex },
          { district: regex },
          { address: regex },
          { crops: regex },
          { cropTypes: regex }
        ];
      }
      const operators = await Operator.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ success: true, count: operators.length, operators });
    }

    let operators = getLocalFarmers();
    if (q) {
      const term = q.toLowerCase();
      operators = operators.filter((o) =>
        o.name?.toLowerCase().includes(term) ||
        o.registrationNumber?.toLowerCase().includes(term) ||
        o.district?.toLowerCase().includes(term) ||
        o.address?.toLowerCase().includes(term) ||
        o.crops?.toLowerCase().includes(term)
      );
    }
    if (district && district !== 'All') operators = operators.filter((o) => o.district === district);
    if (status && status !== 'All') operators = operators.filter((o) => o.status === status);

    res.json({ success: true, count: operators.length, operators });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createOperator = async (req, res) => {
  try {
    const cropsStr = req.body.crops || (Array.isArray(req.body.cropTypes) ? req.body.cropTypes.join(', ') : '');
    const newOp = {
      id: req.body.id || `op-ind-${Date.now()}`,
      registrationNumber: req.body.registrationNumber || `ORG-${Date.now().toString().slice(-6)}`,
      name: req.body.name,
      operatorType: 'Individual Farmer',
      district: req.body.district || 'Gujarat',
      taluka: req.body.taluka || '',
      village: req.body.village || '',
      address: req.body.address || '',
      cropTypes: Array.isArray(req.body.cropTypes) ? req.body.cropTypes : cropsStr.split(',').map((s) => s.trim()).filter(Boolean),
      crops: cropsStr,
      totalAreaHectares: Number(req.body.totalAreaHectares) || 2.5,
      status: req.body.status || 'Certified Organic',
      validFrom: req.body.validFrom || '',
      validUntil: req.body.validUntil || '',
      scopeCertificateNo: req.body.scopeCertificateNo || '',
      contactPerson: req.body.contactPerson || req.body.name,
      contactNumber: req.body.contactNumber || '',
      email: req.body.email || '',
      remarks: req.body.remarks || '',
      standards: req.body.standards || 'NPOP (National Standards for Organic Production)'
    };

    if (isMongoConnected()) {
      const created = await Operator.create(newOp);
      return res.status(201).json({ success: true, operator: created });
    }

    const store = getStore();
    store.operators = [newOp, ...(store.operators || [])];
    saveStore();
    res.status(201).json({ success: true, operator: newOp });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.bulkImportOperators = async (req, res) => {
  try {
    const { operators: incoming = [], mode = 'replace' } = req.body || {};
    if (!Array.isArray(incoming)) {
      return res.status(400).json({ success: false, message: 'Invalid operators payload' });
    }

    const normalized = incoming.map((o, idx) => ({
      ...o,
      id: o.id || `op-ind-${Date.now()}-${idx}`,
      operatorType: 'Individual Farmer'
    }));

    if (isMongoConnected()) {
      if (mode === 'replace') {
        await Operator.deleteMany({ operatorType: 'Individual Farmer' });
        if (normalized.length > 0) await Operator.insertMany(normalized, { ordered: false });
      } else if (normalized.length > 0) {
        const ops = normalized.map((doc) => ({
          updateOne: {
            filter: { registrationNumber: doc.registrationNumber || doc.id },
            update: { $set: doc },
            upsert: true
          }
        }));
        await Operator.bulkWrite(ops);
      }
      const total = await Operator.countDocuments({ operatorType: 'Individual Farmer' });
      return res.json({ success: true, count: normalized.length, total });
    }

    const store = getStore();
    const others = (store.operators || []).filter((o) => o.operatorType === 'Grower Group (ICS)');
    store.operators = [...normalized, ...others];
    saveStore();
    res.json({ success: true, count: normalized.length, total: normalized.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateOperator = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await Operator.findOneAndUpdate(
        { id: req.params.id },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Operator not found' });
      return res.json({ success: true, operator: updated });
    }

    const store = getStore();
    const idx = (store.operators || []).findIndex((o) => o.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Operator not found' });
    store.operators[idx] = { ...store.operators[idx], ...req.body };
    saveStore();
    res.json({ success: true, operator: store.operators[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteOperator = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await Operator.findOneAndDelete({ id: req.params.id });
      return res.json({ success: true, message: 'Operator deleted successfully' });
    }

    const store = getStore();
    store.operators = (store.operators || []).filter((o) => o.id !== req.params.id);
    saveStore();
    res.json({ success: true, message: 'Operator deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
