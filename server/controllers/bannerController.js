const Banner = require('../models/Banner');
const { isMongoConnected, getStore, saveStore } = require('../db');

exports.getBanners = async (req, res) => {
  try {
    const store = getStore();
    const banners = isMongoConnected()
      ? await Banner.find({}).sort({ order: 1, createdAt: 1 }).lean()
      : (store.banners || []);
    res.json({ success: true, count: banners.length, banners });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createBanner = async (req, res) => {
  try {
    if (!req.body.image || !req.body.title) {
      return res.status(400).json({ success: false, message: 'Banner image and title are required.' });
    }

    const store = getStore();
    let maxOrder = 0;
    if (isMongoConnected()) {
      const last = await Banner.findOne({}).sort({ order: -1 }).lean();
      maxOrder = Number(last?.order) || 0;
    } else {
      const list = store.banners || [];
      maxOrder = list.length;
    }

    const newBanner = {
      id: String(req.body.id || `ban-${Date.now()}`),
      image: req.body.image,
      title: req.body.title,
      subtitle: req.body.subtitle || '',
      tag: req.body.tag || 'Highlight',
      order: req.body.order !== undefined ? Number(req.body.order) : maxOrder + 1
    };

    if (isMongoConnected()) {
      const created = await Banner.create(newBanner);
      return res.status(201).json({ success: true, banner: created });
    }

    store.banners = [...(store.banners || []), newBanner];
    saveStore();
    res.status(201).json({ success: true, banner: newBanner });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateBanner = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await Banner.findOneAndUpdate(
        { id: String(req.params.id) },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Banner not found' });
      return res.json({ success: true, banner: updated });
    }

    const store = getStore();
    const list = store.banners || [];
    const idx = list.findIndex((b) => String(b.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false, message: 'Banner not found' });
    list[idx] = { ...list[idx], ...req.body };
    saveStore();
    res.json({ success: true, banner: list[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteBanner = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await Banner.findOneAndDelete({ id: String(req.params.id) });
      return res.json({ success: true, message: 'Banner removed successfully' });
    }

    const store = getStore();
    store.banners = (store.banners || []).filter((b) => String(b.id) !== String(req.params.id));
    saveStore();
    res.json({ success: true, message: 'Banner removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
