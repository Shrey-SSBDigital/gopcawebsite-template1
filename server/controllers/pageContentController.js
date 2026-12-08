const PageContent = require('../models/PageContent');
const { isMongoConnected, getStore, saveStore } = require('../db');
const { DEFAULT_PAGES } = require('../data/defaultPageContents');
const { recordAudit } = require('../utils/security');

async function getOrSeedPage(key) {
  const defaultPage = DEFAULT_PAGES[key];

  if (isMongoConnected()) {
    let doc = await PageContent.findOne({ key }).lean();
    if (!doc && defaultPage) {
      doc = await PageContent.findOneAndUpdate(
        { key },
        {
          $setOnInsert: {
            key,
            eyebrow: defaultPage.eyebrow || '',
            title: defaultPage.title || '',
            subtitle: defaultPage.subtitle || '',
            data: defaultPage.data || {}
          }
        },
        { upsert: true, new: true }
      ).lean();
    }
    return doc;
  }

  const store = getStore();
  if (!store.pageContents) store.pageContents = {};
  if (!store.pageContents[key] && defaultPage) {
    store.pageContents[key] = { key, ...defaultPage };
    saveStore();
  }
  return store.pageContents[key] || null;
}

exports.getAllPages = async (req, res) => {
  try {
    const keys = Object.keys(DEFAULT_PAGES);
    const pages = await Promise.all(keys.map((k) => getOrSeedPage(k)));
    res.json({ success: true, pages: pages.filter(Boolean) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getPageByKey = async (req, res) => {
  try {
    const { key } = req.params;
    const page = await getOrSeedPage(key);
    if (!page) {
      return res.status(404).json({ success: false, message: `Page "${key}" not found` });
    }
    res.json({ success: true, page });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updatePageByKey = async (req, res) => {
  try {
    const { key } = req.params;
    const { eyebrow, title, subtitle, data } = req.body || {};

    const payload = {
      key,
      eyebrow: eyebrow ?? '',
      title: title ?? '',
      subtitle: subtitle ?? '',
      data: data && typeof data === 'object' ? data : {}
    };

    let updated;
    if (isMongoConnected()) {
      updated = await PageContent.findOneAndUpdate(
        { key },
        { $set: payload },
        { upsert: true, new: true }
      ).lean();
    } else {
      const store = getStore();
      if (!store.pageContents) store.pageContents = {};
      store.pageContents[key] = payload;
      saveStore();
      updated = payload;
    }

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

exports.resetPageByKey = async (req, res) => {
  try {
    const { key } = req.params;
    const defaultPage = DEFAULT_PAGES[key];
    if (!defaultPage) {
      return res.status(404).json({ success: false, message: `Default content for "${key}" not found` });
    }

    const payload = {
      key,
      eyebrow: defaultPage.eyebrow || '',
      title: defaultPage.title || '',
      subtitle: defaultPage.subtitle || '',
      data: defaultPage.data || {}
    };

    let updated;
    if (isMongoConnected()) {
      updated = await PageContent.findOneAndUpdate(
        { key },
        { $set: payload },
        { upsert: true, new: true }
      ).lean();
    } else {
      const store = getStore();
      if (!store.pageContents) store.pageContents = {};
      store.pageContents[key] = payload;
      saveStore();
      updated = payload;
    }

    res.json({ success: true, page: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
