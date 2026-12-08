const SiteConfig = require('../models/SiteConfig');
const { recordAudit, summarizeChanges } = require('../utils/security');

exports.getSiteConfig = async (req, res) => {
  try {
    const doc = await SiteConfig.findOne({ key: 'default' }).lean();
    return res.json({ success: true, config: doc?.config || {} });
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

    const existing = await SiteConfig.findOne({ key: 'default' }).lean();
    const prevConfig = existing?.config || {};
    const updated = await SiteConfig.findOneAndUpdate(
      { key: 'default' },
      { $set: { key: 'default', config: incoming } },
      { upsert: true, new: true }
    ).lean();

    req._auditLogged = true;
    await recordAudit({
      actor: req.user,
      action: 'SITE_CUSTOMIZER_UPDATE',
      method: req.method,
      path: req.originalUrl,
      target: { id: 'site-config', name: 'Website Customizer' },
      details: summarizeChanges(prevConfig, incoming)
    });

    return res.json({ success: true, config: updated.config });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.resetSiteConfig = async (req, res) => {
  try {
    await SiteConfig.findOneAndDelete({ key: 'default' });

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
