const SiteConfig = require('../models/SiteConfig');
const { isMongoConnected, getStore, saveStore } = require('../db');
const { recordAudit, summarizeChanges } = require('../utils/security');

exports.getSiteConfig = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const doc = await SiteConfig.findOne({ key: 'default' }).lean();
      return res.json({ success: true, config: doc?.config || {} });
    }

    const store = getStore();
    return res.json({ success: true, config: store.siteConfig || {} });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateSiteConfig = async (req, res) => {
  try {
    const incoming = req.body?.config ?? req.body;
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      return res.status(400).json({ success: false, message: 'Invalid site configuration payload' });
    }

    let prevConfig = {};
    let savedConfig = incoming;

    if (isMongoConnected()) {
      const existing = await SiteConfig.findOne({ key: 'default' }).lean();
      prevConfig = existing?.config || {};
      const updated = await SiteConfig.findOneAndUpdate(
        { key: 'default' },
        { $set: { key: 'default', config: incoming } },
        { upsert: true, new: true }
      ).lean();
      savedConfig = updated.config;
    } else {
      const store = getStore();
      prevConfig = store.siteConfig || {};
      store.siteConfig = incoming;
      saveStore();
      savedConfig = store.siteConfig;
    }

    req._auditLogged = true;
    await recordAudit({
      actor: req.user,
      action: 'SITE_CUSTOMIZER_UPDATE',
      method: req.method,
      path: req.originalUrl,
      target: { id: 'site-config', name: 'Website Customizer' },
      details: summarizeChanges(prevConfig, incoming)
    });

    return res.json({ success: true, config: savedConfig });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.resetSiteConfig = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await SiteConfig.findOneAndDelete({ key: 'default' });
    } else {
      const store = getStore();
      store.siteConfig = {};
      saveStore();
    }

    req._auditLogged = true;
    await recordAudit({
      actor: req.user,
      action: 'SITE_CUSTOMIZER_RESET',
      method: req.method,
      path: req.originalUrl,
      target: { id: 'site-config', name: 'Website Customizer' },
      details: 'Reset full website customization to default GOPCA configuration'
    });

    return res.json({ success: true, config: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
