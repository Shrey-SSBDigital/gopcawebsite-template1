const Operator = require('../models/Operator');

exports.getOperators = async (req, res) => {
  try {
    const { q, district, status } = req.query;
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

    const created = await Operator.create(newOp);
    res.status(201).json({ success: true, operator: created });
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
    res.json({ success: true, count: normalized.length, total });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateOperator = async (req, res) => {
  try {
    const updated = await Operator.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'Operator not found' });
    res.json({ success: true, operator: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteOperator = async (req, res) => {
  try {
    await Operator.findOneAndDelete({ id: req.params.id });
    res.json({ success: true, message: 'Operator deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
