const Staff = require('../models/Staff');
const GoverningBoard = require('../models/GoverningBoard');

exports.getStaff = async (req, res) => {
  try {
    const [staff, governingBoard] = await Promise.all([
      Staff.find({}).sort({ createdAt: 1 }).lean(),
      GoverningBoard.find({}).sort({ createdAt: 1 }).lean()
    ]);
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

    const created = await Staff.create(newStaff);
    res.status(201).json({ success: true, staff: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateStaff = async (req, res) => {
  try {
    const updated = await Staff.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'Staff member not found' });
    res.json({ success: true, staff: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteStaff = async (req, res) => {
  try {
    await Staff.findOneAndDelete({ id: req.params.id });
    res.json({ success: true, message: 'Staff member removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
