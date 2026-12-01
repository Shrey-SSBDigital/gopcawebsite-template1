const Application = require('../models/Application');
const { isMongoConnected, getStore, saveStore } = require('../db');

exports.getApplications = async (req, res) => {
  try {
    const store = getStore();
    const applications = isMongoConnected()
      ? await Application.find({}).sort({ createdAt: -1 }).lean()
      : (store.applications || []);
    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createApplication = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    const serial = Math.floor(100 + Math.random() * 900);
    const applicationNo = `GOPCA/APP/${year}/0${serial}`;

    const newApp = {
      id: `app-${Date.now()}`,
      applicationNo,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
      formData: req.body.formData || req.body,
      feeSummary: req.body.feeSummary || {},
      totalFeeCalculated: req.body.totalFeeCalculated || 0,
      officerRemarks: 'Application received online. Scheduled for document scrutiny.'
    };

    if (isMongoConnected()) {
      const created = await Application.create(newApp);
      return res.status(201).json({
        success: true,
        message: 'Application submitted successfully. Keep your Application Number for tracking.',
        application: created
      });
    }

    const store = getStore();
    store.applications = [newApp, ...(store.applications || [])];
    saveStore();
    res.status(201).json({
      success: true,
      message: 'Application submitted successfully. Keep your Application Number for tracking.',
      application: newApp
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateApplication = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await Application.findOneAndUpdate(
        { id: String(req.params.id) },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Application not found' });
      return res.json({ success: true, application: updated });
    }

    const store = getStore();
    const applications = store.applications || [];
    const idx = applications.findIndex((a) => String(a.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false, message: 'Application not found' });

    applications[idx] = { ...applications[idx], ...req.body };
    saveStore();
    res.json({ success: true, application: applications[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteApplication = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await Application.findOneAndDelete({ id: String(req.params.id) });
      return res.json({ success: true, message: 'Application archived' });
    }

    const store = getStore();
    store.applications = (store.applications || []).filter((a) => String(a.id) !== String(req.params.id));
    saveStore();
    res.json({ success: true, message: 'Application archived' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
