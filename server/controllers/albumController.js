const Album = require('../models/Album');
const Banner = require('../models/Banner');

exports.getAlbums = async (req, res) => {
  try {
    const [albums, banners] = await Promise.all([
      Album.find({}).sort({ createdAt: 1 }).lean(),
      Banner.find({}).sort({ order: 1, createdAt: 1 }).lean()
    ]);
    res.json({ success: true, count: albums.length, albums, banners });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createAlbum = async (req, res) => {
  try {
    if (!req.body.title) {
      return res.status(400).json({ success: false, message: 'Album title is required.' });
    }

    const photos = Array.isArray(req.body.photos) ? req.body.photos : [];
    const newAlbum = {
      id: String(req.body.id || `alb-${Date.now()}`),
      title: req.body.title,
      category: req.body.category || 'Accreditation & Training',
      description: req.body.description || '',
      coverImage: req.body.coverImage || photos[0]?.src || '',
      photos
    };

    const created = await Album.create(newAlbum);
    res.status(201).json({ success: true, album: created });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateAlbum = async (req, res) => {
  try {
    const updated = await Album.findOneAndUpdate(
      { id: String(req.params.id) },
      { $set: req.body },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'Album not found' });
    res.json({ success: true, album: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteAlbum = async (req, res) => {
  try {
    await Album.findOneAndDelete({ id: String(req.params.id) });
    res.json({ success: true, message: 'Album removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
