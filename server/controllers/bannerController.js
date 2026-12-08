const Banner = require('../models/Banner');

exports.getBanners = async (req, res) => {
  try {
    const banners = await Banner.find({}).sort({ order: 1, createdAt: 1 }).lean();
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

    const last = await Banner.findOne({}).sort({ order: -1 }).lean();
    const maxOrder = Number(last?.order) || 0;

    const newBanner = {
      id: String(req.body.id || `ban-${Date.now()}`),
      image: req.body.image,
      title: req.body.title,
      subtitle: req.body.subtitle || '',
      tag: req.body.tag || 'Highlight',
      order: req.body.order !== undefined ? Number(req.body.order) : maxOrder + 1
    };

    const created = await Banner.create(newBanner);
    res.status(201).json({ success: true, banner: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateBanner = async (req, res) => {
  try {
    const updated = await Banner.findOneAndUpdate(
      { id: String(req.params.id) },
      { $set: req.body },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'Banner not found' });
    res.json({ success: true, banner: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteBanner = async (req, res) => {
  try {
    await Banner.findOneAndDelete({ id: String(req.params.id) });
    res.json({ success: true, message: 'Banner removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
