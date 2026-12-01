const InspectionPlan = require('../models/InspectionPlan');
const { isMongoConnected, getStore, saveStore } = require('../db');

const normalizeYearPlansFromStore = (store) => {
  if (Array.isArray(store.inspectionPlans) && store.inspectionPlans.length > 0) {
    return store.inspectionPlans;
  }
  if (Array.isArray(store.inspectionPlan) && store.inspectionPlan.length > 0) {
    return [
      {
        id: 'plan-2026',
        year: '2026',
        title: 'Annual Inspection Plan 2026',
        rows: store.inspectionPlan
      }
    ];
  }
  return [];
};

exports.getInspectionPlans = async (req, res) => {
  try {
    const store = getStore();
    const plans = isMongoConnected()
      ? await InspectionPlan.find({}).sort({ year: -1 }).lean()
      : normalizeYearPlansFromStore(store).sort((a, b) => String(b.year).localeCompare(String(a.year)));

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

    if (isMongoConnected()) {
      const saved = await InspectionPlan.findOneAndUpdate(
        { year },
        { $set: planDoc },
        { new: true, upsert: true }
      ).lean();
      return res.status(201).json({ success: true, plan: saved });
    }

    const store = getStore();
    const plans = normalizeYearPlansFromStore(store);
    const idx = plans.findIndex((p) => String(p.year) === year);
    if (idx === -1) {
      plans.push(planDoc);
    } else {
      plans[idx] = { ...plans[idx], ...planDoc };
    }
    store.inspectionPlans = plans;
    saveStore();
    res.status(201).json({ success: true, plan: planDoc });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteInspectionPlan = async (req, res) => {
  try {
    const target = String(req.params.yearOrId);
    if (isMongoConnected()) {
      await InspectionPlan.findOneAndDelete({
        $or: [{ year: target }, { id: target }]
      });
      return res.json({ success: true, message: 'Inspection plan removed successfully' });
    }

    const store = getStore();
    const plans = normalizeYearPlansFromStore(store);
    store.inspectionPlans = plans.filter(
      (p) => String(p.year) !== target && String(p.id) !== target
    );
    saveStore();
    res.json({ success: true, message: 'Inspection plan removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
