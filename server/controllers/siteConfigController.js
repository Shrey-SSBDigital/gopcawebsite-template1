const SiteConfig = require('../models/SiteConfig');
const { isMongoConnected, getStore, saveStore } = require('../db');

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

    if (isMongoConnected()) {
      const updated = await SiteConfig.findOneAndUpdate(
        { key: 'default' },
        { $set: { key: 'default', config: incoming } },
        { upsert: true, new: true }
      ).lean();
      return res.json({ success: true, config: updated.config });
    }

    const store = getStore();
    store.siteConfig = incoming;
    saveStore();
    return res.json({ success: true, config: store.siteConfig });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.resetSiteConfig = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await SiteConfig.findOneAndDelete({ key: 'default' });
      return res.json({ success: true, config: {} });
    }

    const store = getStore();
    store.siteConfig = {};
    saveStore();
    return res.json({ success: true, config: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
