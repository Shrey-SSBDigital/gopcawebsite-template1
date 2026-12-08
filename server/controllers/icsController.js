const ICS = require('../models/ICS');

exports.getICSList = async (req, res) => {
  try {
    const { q, district, status } = req.query;
    const filter = {};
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
    const ics = await ICS.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: ics.length, ics });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createICS = async (req, res) => {
  try {
    const cropsStr = req.body.crops || (Array.isArray(req.body.cropTypes) ? req.body.cropTypes.join(', ') : '');
    const newICS = {
      id: req.body.id || `op-ics-${Date.now()}`,
      registrationNumber: req.body.registrationNumber || `ORG-${Date.now().toString().slice(-6)}`,
      name: req.body.name,
      operatorType: 'Grower Group (ICS)',
      district: req.body.district || 'Gujarat',
      taluka: req.body.taluka || '',
      village: req.body.village || '',
      address: req.body.address || '',
      cropTypes: Array.isArray(req.body.cropTypes) ? req.body.cropTypes : cropsStr.split(',').map((s) => s.trim()).filter(Boolean),
      crops: cropsStr,
      totalAreaHectares: Number(req.body.totalAreaHectares) || 45,
      farmerCount: Number(req.body.farmerCount) || 35,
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

    const created = await ICS.create(newICS);
    res.status(201).json({ success: true, ics: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.bulkImportICS = async (req, res) => {
  try {
    const { ics: incoming = [], mode = 'replace' } = req.body || {};
    if (!Array.isArray(incoming)) {
      return res.status(400).json({ success: false, message: 'Invalid ICS payload' });
    }

    const normalized = incoming.map((o, idx) => ({
      ...o,
      id: o.id || `op-ics-${Date.now()}-${idx}`,
      operatorType: 'Grower Group (ICS)'
    }));

    if (mode === 'replace') {
      await ICS.deleteMany({});
      if (normalized.length > 0) await ICS.insertMany(normalized, { ordered: false });
    } else if (normalized.length > 0) {
      const ops = normalized.map((doc) => ({
        updateOne: {
          filter: { registrationNumber: doc.registrationNumber || doc.id },
          update: { $set: doc },
          upsert: true
        }
      }));
      await ICS.bulkWrite(ops);
    }

    const total = await ICS.countDocuments();
    res.json({ success: true, count: normalized.length, total });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateICS = async (req, res) => {
  try {
    const updated = await ICS.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'ICS group not found' });
    res.json({ success: true, ics: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteICS = async (req, res) => {
  try {
    await ICS.findOneAndDelete({ id: req.params.id });
    res.json({ success: true, message: 'ICS group deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
