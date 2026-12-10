const Training = require('../models/Training');

const normalizeMembers = (members) => {
  if (!Array.isArray(members)) return [];
  return members
    .map((m) => ({
      name: String(m?.name || '').trim(),
      phone: String(m?.phone || '').trim()
    }))
    .filter((m) => m.name || m.phone);
};

exports.getTrainings = async (req, res) => {
  try {
    const trainings = await Training.find({}).sort({ date: 1, time: 1, createdAt: 1 }).lean();
    res.json({ success: true, count: trainings.length, trainings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createTraining = async (req, res) => {
  try {
    const date = String(req.body?.date || '').trim();
    const time = String(req.body?.time || '').trim();
    const place = String(req.body?.place || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const description = String(req.body?.description || '').trim();
    const members = normalizeMembers(req.body?.members);

    if (!date || !time || !place || !subject) {
      return res.status(400).json({
        success: false,
        message: 'Date, time, place, and subject of training are required.'
      });
    }

    const invalidMember = members.some((m) => !m.name || !m.phone);
    if (invalidMember) {
      return res.status(400).json({
        success: false,
        message: 'Each training member must include both name and phone number.'
      });
    }

    const created = await Training.create({
      id: String(req.body?.id || `trn-${Date.now()}`),
      date,
      time,
      place,
      subject,
      description,
      members
    });

    res.status(201).json({ success: true, training: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateTraining = async (req, res) => {
  try {
    const date = String(req.body?.date || '').trim();
    const time = String(req.body?.time || '').trim();
    const place = String(req.body?.place || '').trim();
    const subject = String(req.body?.subject || '').trim();
    const description = String(req.body?.description || '').trim();
    const members = normalizeMembers(req.body?.members);

    if (!date || !time || !place || !subject) {
      return res.status(400).json({
        success: false,
        message: 'Date, time, place, and subject of training are required.'
      });
    }

    const invalidMember = members.some((m) => !m.name || !m.phone);
    if (invalidMember) {
      return res.status(400).json({
        success: false,
        message: 'Each training member must include both name and phone number.'
      });
    }

    const updated = await Training.findOneAndUpdate(
      { id: String(req.params.id) },
      { $set: { date, time, place, subject, description, members } },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Training not found' });
    }

    res.json({ success: true, training: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteTraining = async (req, res) => {
  try {
    const deleted = await Training.findOneAndDelete({ id: String(req.params.id) }).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Training not found' });
    }
    res.json({ success: true, message: 'Training removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
