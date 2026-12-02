const OperatorStatusRecord = require('../models/OperatorStatusRecord');
const { isMongoConnected, getStore, saveStore } = require('../db');

const STORE_KEY_MAP = {
  suspended: 'suspendedOps',
  terminated: 'terminatedOps',
  discontinued: 'discontinuedOps'
};

const serializeRecord = (doc) => ({
  id: String(doc.id || doc._id),
  _id: doc._id,
  listType: doc.listType,
  srNo: doc.srNo,
  operatorName: doc.operatorName || doc.name || '',
  registrationNo: doc.registrationNo || doc.regNo || '',
  district: doc.district || '',
  operatorType: doc.operatorType || doc.type || '',
  scopeCertificateNo: doc.scopeCertificateNo || doc.scopeCertNo || '',
  action: doc.action || '',
  actionFromDate: doc.actionFromDate || doc.actionDate || '',
  actionToDate: doc.actionToDate || doc.validityEnd || '',
  dateOfRegistration: doc.dateOfRegistration || doc.date || '',
  address: doc.address || doc.reason || '',
  cbRemarks: doc.cbRemarks || doc.remarks || '',
  createdAt: doc.createdAt
});

const normalizePayload = (listType, body) => ({
  listType,
  ...(body.srNo !== undefined && body.srNo !== '' ? { srNo: Number(body.srNo) } : {}),
  operatorName: String(body.operatorName || body.name || '').trim(),
  registrationNo: String(body.registrationNo || body.regNo || '').trim(),
  district: String(body.district || '').trim(),
  operatorType: String(body.operatorType || body.type || '').trim(),
  scopeCertificateNo: String(body.scopeCertificateNo || body.scopeCertNo || '').trim(),
  action: String(body.action || (listType === 'suspended' ? 'Suspended' : '')).trim(),
  actionFromDate: String(body.actionFromDate || body.actionDate || '').trim(),
  actionToDate: String(body.actionToDate || body.validityEnd || '').trim(),
  dateOfRegistration: String(body.dateOfRegistration || body.date || '').trim(),
  address: String(body.address || body.reason || '').trim(),
  cbRemarks: String(body.cbRemarks || body.remarks || '').trim()
});

exports.createStatusHandlers = (listType) => {
  const storeKey = STORE_KEY_MAP[listType];

  return {
    getAll: async (req, res) => {
      try {
        if (isMongoConnected()) {
          const docs = await OperatorStatusRecord.find({ listType }).sort({ srNo: 1, createdAt: -1 }).lean();
          const records = docs.map(serializeRecord);
          return res.json({ success: true, count: records.length, records });
        }

        const store = getStore();
        const records = (store[storeKey] || []).map((r) => serializeRecord({ ...r, listType }));
        res.json({ success: true, count: records.length, records });
      } catch (err) {
        res.status(500).json({ success: false, error: err.message });
      }
    },

    create: async (req, res) => {
      try {
        const payload = normalizePayload(listType, req.body);
        if (!payload.operatorName) {
          return res.status(400).json({ success: false, message: 'Operator name is required.' });
        }

        if (isMongoConnected()) {
          if (!payload.srNo) {
            const count = await OperatorStatusRecord.countDocuments({ listType });
            payload.srNo = count + 1;
          }
          const created = await OperatorStatusRecord.create(payload);
          return res.status(201).json({ success: true, record: serializeRecord(created) });
        }

        const store = getStore();
        const list = store[storeKey] || [];
        const newRecord = {
          id: `${listType}-${Date.now()}`,
          ...payload,
          srNo: payload.srNo || list.length + 1
        };
        store[storeKey] = [newRecord, ...list];
        saveStore();
        res.status(201).json({ success: true, record: newRecord });
      } catch (err) {
        res.status(500).json({ success: false, error: err.message });
      }
    },

    update: async (req, res) => {
      try {
        const updates = normalizePayload(listType, req.body);
        delete updates.listType;

        if (isMongoConnected()) {
          const updated = await OperatorStatusRecord.findOneAndUpdate(
            { _id: req.params.id, listType },
            { $set: updates },
            { new: true }
          ).lean();
          if (!updated) return res.status(404).json({ success: false, message: 'Record not found' });
          return res.json({ success: true, record: serializeRecord(updated) });
        }

        const store = getStore();
        const list = store[storeKey] || [];
        const idx = list.findIndex((r) => String(r.id || r.srNo) === String(req.params.id));
        if (idx === -1) return res.status(404).json({ success: false, message: 'Record not found' });

        list[idx] = { ...list[idx], ...updates };
        saveStore();
        res.json({ success: true, record: serializeRecord({ ...list[idx], listType }) });
      } catch (err) {
        res.status(500).json({ success: false, error: err.message });
      }
    },

    remove: async (req, res) => {
      try {
        if (isMongoConnected()) {
          await OperatorStatusRecord.findOneAndDelete({ _id: req.params.id, listType });
          return res.json({ success: true, message: 'Record removed' });
        }

        const store = getStore();
        store[storeKey] = (store[storeKey] || []).filter(
          (r) => String(r.id || r.srNo) !== String(req.params.id)
        );
        saveStore();
        res.json({ success: true, message: 'Record removed' });
      } catch (err) {
        res.status(500).json({ success: false, error: err.message });
      }
    },

    bulkImport: async (req, res) => {
      try {
        const { records: incoming = [], mode = 'replace' } = req.body || {};
        if (!Array.isArray(incoming)) {
          return res.status(400).json({ success: false, message: 'Invalid records payload' });
        }

        const normalized = incoming
          .map((item, idx) => ({
            ...normalizePayload(listType, item),
            srNo: Number(item.srNo) || idx + 1
          }))
          .filter((item) => item.operatorName);

        if (isMongoConnected()) {
          if (mode === 'replace') {
            await OperatorStatusRecord.deleteMany({ listType });
            if (normalized.length > 0) {
              await OperatorStatusRecord.insertMany(normalized, { ordered: false });
            }
          } else if (normalized.length > 0) {
            const ops = normalized.map((doc) => ({
              updateOne: {
                filter: { listType, registrationNo: doc.registrationNo || doc.operatorName },
                update: { $set: doc },
                upsert: true
              }
            }));
            await OperatorStatusRecord.bulkWrite(ops);
          }

          const docs = await OperatorStatusRecord.find({ listType }).sort({ srNo: 1, createdAt: -1 }).lean();
          const savedRecords = docs.map(serializeRecord);
          return res.json({ success: true, count: normalized.length, total: savedRecords.length, records: savedRecords });
        }

        const store = getStore();
        const withIds = normalized.map((doc, idx) => ({
          id: `${listType}-${Date.now()}-${idx}`,
          ...doc
        }));
        store[storeKey] = withIds;
        saveStore();
        res.json({ success: true, count: withIds.length, total: withIds.length, records: withIds });
      } catch (err) {
        res.status(500).json({ success: false, error: err.message });
      }
    }
  };
};
