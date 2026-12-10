const ManagementReview = require('../models/ManagementReview');

const normalizeMembers = (members) => {
  if (!Array.isArray(members)) return [];
  return members
    .map((m) => ({
      name: String(m?.name || '').trim(),
      phone: String(m?.phone || '').trim()
    }))
    .filter((m) => m.name || m.phone);
};

exports.getManagementReviews = async (req, res) => {
  try {
    const meetings = await ManagementReview.find({})
      .sort({ date: 1, time: 1, createdAt: 1 })
      .lean();
    res.json({ success: true, count: meetings.length, meetings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createManagementReview = async (req, res) => {
  try {
    const subject = String(req.body?.subject || '').trim();
    const date = String(req.body?.date || '').trim();
    const time = String(req.body?.time || '').trim();
    const reminder = String(req.body?.reminder || 'None').trim() || 'None';
    const result = String(req.body?.result || 'Scheduled').trim() || 'Scheduled';
    const minutesOfMeeting = String(req.body?.minutesOfMeeting || '').trim();
    const members = normalizeMembers(req.body?.members);

    if (!subject || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Subject of meeting, date, and time are required.'
      });
    }

    const invalidMember = members.some((m) => !m.name || !m.phone);
    if (invalidMember) {
      return res.status(400).json({
        success: false,
        message: 'Each meeting member must include both name and phone number.'
      });
    }

    const created = await ManagementReview.create({
      id: String(req.body?.id || `mr-${Date.now()}`),
      subject,
      date,
      time,
      reminder,
      result,
      minutesOfMeeting,
      members
    });

    res.status(201).json({ success: true, meeting: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateManagementReview = async (req, res) => {
  try {
    const subject = String(req.body?.subject || '').trim();
    const date = String(req.body?.date || '').trim();
    const time = String(req.body?.time || '').trim();
    const reminder = String(req.body?.reminder || 'None').trim() || 'None';
    const result = String(req.body?.result || 'Scheduled').trim() || 'Scheduled';
    const minutesOfMeeting = String(req.body?.minutesOfMeeting || '').trim();
    const members = normalizeMembers(req.body?.members);

    if (!subject || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Subject of meeting, date, and time are required.'
      });
    }

    const invalidMember = members.some((m) => !m.name || !m.phone);
    if (invalidMember) {
      return res.status(400).json({
        success: false,
        message: 'Each meeting member must include both name and phone number.'
      });
    }

    const updated = await ManagementReview.findOneAndUpdate(
      { id: String(req.params.id) },
      {
        $set: {
          subject,
          date,
          time,
          reminder,
          result,
          minutesOfMeeting,
          members
        }
      },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Management review meeting not found' });
    }

    res.json({ success: true, meeting: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteManagementReview = async (req, res) => {
  try {
    const deleted = await ManagementReview.findOneAndDelete({
      id: String(req.params.id)
    }).lean();

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Management review meeting not found' });
    }

    res.json({ success: true, message: 'Management review meeting removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
