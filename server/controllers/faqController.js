const FAQ = require('../models/FAQ');
const { isMongoConnected, getStore, saveStore } = require('../db');

exports.getFAQs = async (req, res) => {
  try {
    const store = getStore();
    const faqs = isMongoConnected()
      ? await FAQ.find({}).sort({ questionNumber: 1, createdAt: 1 }).lean()
      : (store.faqs || []);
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

    const store = getStore();
    let maxNum = 0;
    if (isMongoConnected()) {
      const last = await FAQ.findOne({}).sort({ questionNumber: -1 }).lean();
      maxNum = Number(last?.questionNumber) || 0;
    } else {
      const list = store.faqs || [];
      maxNum = list.length > 0 ? Math.max(...list.map((f) => Number(f.questionNumber) || 0)) : 0;
    }

    const newFAQ = {
      id: String(req.body.id || `faq-${Date.now()}`),
      questionNumber: Number(req.body.questionNumber) || maxNum + 1,
      question: req.body.question,
      answer: req.body.answer
    };

    if (isMongoConnected()) {
      const created = await FAQ.create(newFAQ);
      return res.status(201).json({ success: true, faq: created });
    }

    store.faqs = [...(store.faqs || []), newFAQ];
    saveStore();
    res.status(201).json({ success: true, faq: newFAQ });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateFAQ = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await FAQ.findOneAndUpdate(
        { id: String(req.params.id) },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'FAQ not found' });
      return res.json({ success: true, faq: updated });
    }

    const store = getStore();
    const list = store.faqs || [];
    const idx = list.findIndex((f) => String(f.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false, message: 'FAQ not found' });
    list[idx] = { ...list[idx], ...req.body };
    saveStore();
    res.json({ success: true, faq: list[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteFAQ = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await FAQ.findOneAndDelete({ id: String(req.params.id) });
      return res.json({ success: true, message: 'FAQ removed successfully' });
    }

    const store = getStore();
    store.faqs = (store.faqs || []).filter((f) => String(f.id) !== String(req.params.id));
    saveStore();
    res.json({ success: true, message: 'FAQ removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
