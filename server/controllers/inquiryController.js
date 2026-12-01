const Inquiry = require('../models/Inquiry');
const { isMongoConnected, getStore, saveStore } = require('../db');

exports.getInquiries = async (req, res) => {
  try {
    const store = getStore();
    const inquiries = isMongoConnected()
      ? await Inquiry.find({}).sort({ createdAt: -1 }).lean()
      : (store.inquiries || []);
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

    if (isMongoConnected()) {
      const created = await Inquiry.create(newInq);
      return res.status(201).json({
        success: true,
        message: 'Inquiry registered with GOPCA citizen cell.',
        inquiry: created
      });
    }

    const store = getStore();
    store.inquiries = [newInq, ...(store.inquiries || [])];
    saveStore();
    res.status(201).json({
      success: true,
      message: 'Inquiry registered with GOPCA citizen cell.',
      inquiry: newInq
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateInquiry = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await Inquiry.findOneAndUpdate(
        { id: String(req.params.id) },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Inquiry not found' });
      return res.json({ success: true, inquiry: updated });
    }

    const store = getStore();
    const inquiries = store.inquiries || [];
    const idx = inquiries.findIndex((i) => String(i.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false, message: 'Inquiry not found' });

    inquiries[idx] = { ...inquiries[idx], ...req.body };
    saveStore();
    res.json({ success: true, inquiry: inquiries[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteInquiry = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await Inquiry.findOneAndDelete({ id: String(req.params.id) });
      return res.json({ success: true, message: 'Inquiry deleted' });
    }

    const store = getStore();
    store.inquiries = (store.inquiries || []).filter((i) => String(i.id) !== String(req.params.id));
    saveStore();
    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
