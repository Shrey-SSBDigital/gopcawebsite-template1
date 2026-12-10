const PageContent = require('../models/PageContent');
const { recordAudit } = require('../utils/security');

exports.getAllPages = async (req, res) => {
  try {
    const pages = await PageContent.find({}).sort({ key: 1 }).lean();
    const normalized = pages.map((page) =>
      page.key === 'payment-qr'
        ? { ...page, data: { ...(page.data || {}), upiId: page.data?.upiId || '' } }
        : page
    );
    res.json({ success: true, pages: normalized });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getPageByKey = async (req, res) => {
  try {
    const { key } = req.params;
    const page = await PageContent.findOne({ key }).lean();
    if (!page) {
      return res.status(404).json({ success: false, message: `Page "${key}" not found` });
    }
    const normalized =
      page.key === 'payment-qr'
        ? { ...page, data: { ...(page.data || {}), upiId: page.data?.upiId || '' } }
        : page;
    res.json({ success: true, page: normalized });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updatePageByKey = async (req, res) => {
  try {
    const { key } = req.params;
    const { eyebrow, title, subtitle, data } = req.body || {};

    const cleanData = data && typeof data === 'object' ? { ...data } : {};
    if (key === 'payment-qr') {
      cleanData.upiId = typeof cleanData.upiId === 'string' ? cleanData.upiId.trim() : '';
    }

    const payload = {
      key,
      eyebrow: eyebrow ?? '',
      title: title ?? '',
      subtitle: subtitle ?? '',
      data: cleanData
    };

    const updated = await PageContent.findOneAndUpdate(
      { key },
      { $set: payload },
      { upsert: true, new: true }
    ).lean();

    req._auditLogged = true;
    await recordAudit({
      actor: req.user,
      action: 'PAGE_CONTENT_UPDATE',
      method: req.method,
      path: req.originalUrl,
      target: { id: key, name: title || key }
    });

    res.json({ success: true, page: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
