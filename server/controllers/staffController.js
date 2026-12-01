const Staff = require('../models/Staff');
const GoverningBoard = require('../models/GoverningBoard');
const { isMongoConnected, getStore, saveStore } = require('../db');

exports.getStaff = async (req, res) => {
  try {
    const store = getStore();
    const staff = isMongoConnected()
      ? await Staff.find({}).sort({ createdAt: 1 }).lean()
      : (store.staff || []);
    const governingBoard = isMongoConnected()
      ? await GoverningBoard.find({}).sort({ createdAt: 1 }).lean()
      : (store.governingBoard || []);
    res.json({ success: true, count: staff.length, staff, governingBoard });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createStaff = async (req, res) => {
  try {
    const newStaff = {
      id: req.body.id || `st-${Date.now()}`,
      name: req.body.name,
      designation: req.body.designation || 'INSPECTOR',
      photo: req.body.photo || '',
      headquarter: req.body.headquarter || 'Ahmedabad (Head Office)',
      contactNumber: req.body.contactNumber || '',
      email: req.body.email || '',
      rawTitle: req.body.rawTitle || `${req.body.name} GOPCA`
    };

    if (isMongoConnected()) {
      const created = await Staff.create(newStaff);
      return res.status(201).json({ success: true, staff: created });
    }

    const store = getStore();
    store.staff = [...(store.staff || []), newStaff];
    saveStore();
    res.status(201).json({ success: true, staff: newStaff });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateStaff = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await Staff.findOneAndUpdate(
        { id: req.params.id },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Staff member not found' });
      return res.json({ success: true, staff: updated });
    }

    const store = getStore();
    const idx = (store.staff || []).findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Staff member not found' });
    store.staff[idx] = { ...store.staff[idx], ...req.body };
    saveStore();
    res.json({ success: true, staff: store.staff[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteStaff = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await Staff.findOneAndDelete({ id: req.params.id });
      return res.json({ success: true, message: 'Staff member removed successfully' });
    }

    const store = getStore();
    store.staff = (store.staff || []).filter((s) => s.id !== req.params.id);
    saveStore();
    res.json({ success: true, message: 'Staff member removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
