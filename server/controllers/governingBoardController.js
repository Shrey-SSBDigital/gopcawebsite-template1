const GoverningBoard = require('../models/GoverningBoard');

exports.getGoverningBoard = async (req, res) => {
  try {
    const governingBoard = await GoverningBoard.find({}).sort({ createdAt: 1 }).lean();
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

    const created = await GoverningBoard.create(newMember);
    res.status(201).json({ success: true, member: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateGoverningBoardMember = async (req, res) => {
  try {
    const updated = await GoverningBoard.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'Governing Board member not found' });
    res.json({ success: true, member: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteGoverningBoardMember = async (req, res) => {
  try {
    await GoverningBoard.findOneAndDelete({ id: req.params.id });
    res.json({ success: true, message: 'Governing Board member removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
