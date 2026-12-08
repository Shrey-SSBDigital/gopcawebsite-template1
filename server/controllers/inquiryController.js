const Inquiry = require('../models/Inquiry');

exports.getInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({}).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: inquiries.length, inquiries });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createInquiry = async (req, res) => {
  try {
    const newInq = {
      id: `inq-${Date.now()}`,
      name: req.body.name,
      email: req.body.email || '',
      contact: req.body.contact,
      address: req.body.address || '',
      message: req.body.message,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    const created = await Inquiry.create(newInq);
    res.status(201).json({
      success: true,
      message: 'Inquiry registered with GOPCA citizen cell.',
      inquiry: created
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateInquiry = async (req, res) => {
  try {
    const updated = await Inquiry.findOneAndUpdate(
      { id: String(req.params.id) },
      { $set: req.body },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'Inquiry not found' });
    res.json({ success: true, inquiry: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteInquiry = async (req, res) => {
  try {
    await Inquiry.findOneAndDelete({ id: String(req.params.id) });
    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
