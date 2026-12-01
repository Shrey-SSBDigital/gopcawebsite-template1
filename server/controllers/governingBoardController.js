const GoverningBoard = require('../models/GoverningBoard');
const { isMongoConnected, getStore, saveStore } = require('../db');

exports.getGoverningBoard = async (req, res) => {
  try {
    const store = getStore();
    const governingBoard = isMongoConnected()
      ? await GoverningBoard.find({}).sort({ createdAt: 1 }).lean()
      : (store.governingBoard || []);
    res.json({ success: true, count: governingBoard.length, governingBoard });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createGoverningBoardMember = async (req, res) => {
  try {
    const role = req.body.role || req.body.designation || 'Member';
    const newMember = {
      id: req.body.id || `gb-${Date.now()}`,
      name: req.body.name,
      rawName: req.body.rawName || req.body.address || req.body.name,
      role,
      designation: req.body.designation || role,
      address: req.body.address || '',
      contactNumber: req.body.contactNumber || '',
      email: req.body.email || '',
      photo: req.body.photo || ''
    };

    if (isMongoConnected()) {
      const created = await GoverningBoard.create(newMember);
      return res.status(201).json({ success: true, member: created });
    }

    const store = getStore();
    store.governingBoard = [...(store.governingBoard || []), newMember];
    saveStore();
    res.status(201).json({ success: true, member: newMember });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateGoverningBoardMember = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await GoverningBoard.findOneAndUpdate(
        { id: req.params.id },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Governing Board member not found' });
      return res.json({ success: true, member: updated });
    }

    const store = getStore();
    const idx = (store.governingBoard || []).findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Governing Board member not found' });
    store.governingBoard[idx] = { ...store.governingBoard[idx], ...req.body };
    saveStore();
    res.json({ success: true, member: store.governingBoard[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteGoverningBoardMember = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await GoverningBoard.findOneAndDelete({ id: req.params.id });
      return res.json({ success: true, message: 'Governing Board member removed successfully' });
    }

    const store = getStore();
    store.governingBoard = (store.governingBoard || []).filter((m) => m.id !== req.params.id);
    saveStore();
    res.json({ success: true, message: 'Governing Board member removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
