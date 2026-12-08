const FAQ = require('../models/FAQ');

exports.getFAQs = async (req, res) => {
  try {
    const faqs = await FAQ.find({}).sort({ questionNumber: 1, createdAt: 1 }).lean();
    res.json({ success: true, count: faqs.length, faqs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createFAQ = async (req, res) => {
  try {
    if (!req.body.question || !req.body.answer) {
      return res.status(400).json({ success: false, message: 'Question and answer are required.' });
    }

    const last = await FAQ.findOne({}).sort({ questionNumber: -1 }).lean();
    const maxNum = Number(last?.questionNumber) || 0;

    const newFAQ = {
      id: String(req.body.id || `faq-${Date.now()}`),
      questionNumber: Number(req.body.questionNumber) || maxNum + 1,
      question: req.body.question,
      answer: req.body.answer
    };

    const created = await FAQ.create(newFAQ);
    res.status(201).json({ success: true, faq: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateFAQ = async (req, res) => {
  try {
    const updated = await FAQ.findOneAndUpdate(
      { id: String(req.params.id) },
      { $set: req.body },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'FAQ not found' });
    res.json({ success: true, faq: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteFAQ = async (req, res) => {
  try {
    await FAQ.findOneAndDelete({ id: String(req.params.id) });
    res.json({ success: true, message: 'FAQ removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
