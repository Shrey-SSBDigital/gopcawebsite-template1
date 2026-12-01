const ICS = require('../models/ICS');
const { isMongoConnected, getStore, saveStore } = require('../db');

const getLocalICS = () => {
  const store = getStore();
  if (Array.isArray(store.ics) && store.ics.length > 0) return store.ics;
  return (store.operators || []).filter((o) => o.operatorType === 'Grower Group (ICS)');
};

exports.getICSList = async (req, res) => {
  try {
    const { q, district, status } = req.query;

    if (isMongoConnected()) {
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
      return res.json({ success: true, count: ics.length, ics });
    }

    let ics = getLocalICS();
    if (q) {
      const term = q.toLowerCase();
      ics = ics.filter((o) =>
        o.name?.toLowerCase().includes(term) ||
        o.registrationNumber?.toLowerCase().includes(term) ||
        o.district?.toLowerCase().includes(term) ||
        o.address?.toLowerCase().includes(term) ||
        o.crops?.toLowerCase().includes(term)
      );
    }
    if (district && district !== 'All') ics = ics.filter((o) => o.district === district);
    if (status && status !== 'All') ics = ics.filter((o) => o.status === status);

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

    if (isMongoConnected()) {
      const created = await ICS.create(newICS);
      return res.status(201).json({ success: true, ics: created });
    }

    const store = getStore();
    store.ics = [newICS, ...getLocalICS()];
    saveStore();
    res.status(201).json({ success: true, ics: newICS });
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

    if (isMongoConnected()) {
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
      return res.json({ success: true, count: normalized.length, total });
    }

    const store = getStore();
    store.ics = normalized;
    saveStore();
    res.json({ success: true, count: normalized.length, total: normalized.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateICS = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await ICS.findOneAndUpdate(
        { id: req.params.id },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'ICS group not found' });
      return res.json({ success: true, ics: updated });
    }

    const store = getStore();
    const list = getLocalICS();
    const idx = list.findIndex((o) => o.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'ICS group not found' });
    list[idx] = { ...list[idx], ...req.body };
    store.ics = list;
    saveStore();
    res.json({ success: true, ics: list[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteICS = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await ICS.findOneAndDelete({ id: req.params.id });
      return res.json({ success: true, message: 'ICS group deleted successfully' });
    }

    const store = getStore();
    store.ics = getLocalICS().filter((o) => o.id !== req.params.id);
    saveStore();
    res.json({ success: true, message: 'ICS group deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
