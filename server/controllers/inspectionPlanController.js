const InspectionPlan = require('../models/InspectionPlan');

exports.getInspectionPlans = async (req, res) => {
  try {
    const plans = await InspectionPlan.find({}).sort({ year: -1 }).lean();
    res.json({ success: true, count: plans.length, plans });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.upsertInspectionPlan = async (req, res) => {
  try {
    const year = String(req.body.year || '').trim();
    if (!year) {
      return res.status(400).json({ success: false, message: 'Year is required.' });
    }

    const planDoc = {
      id: String(req.body.id || `plan-${year}`),
      year,
      title: req.body.title || `Annual Inspection Plan ${year}`,
      rows: Array.isArray(req.body.rows) ? req.body.rows : []
    };

    const saved = await InspectionPlan.findOneAndUpdate(
      { year },
      { $set: planDoc },
      { new: true, upsert: true }
    ).lean();
    res.status(201).json({ success: true, plan: saved });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteInspectionPlan = async (req, res) => {
  try {
    const target = String(req.params.yearOrId);
    await InspectionPlan.findOneAndDelete({
      $or: [{ year: target }, { id: target }]
    });
    res.json({ success: true, message: 'Inspection plan removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
