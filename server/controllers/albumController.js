const Album = require('../models/Album');
const Banner = require('../models/Banner');
const { isMongoConnected, getStore, saveStore } = require('../db');

exports.getAlbums = async (req, res) => {
  try {
    const store = getStore();
    if (isMongoConnected()) {
      const [albums, banners] = await Promise.all([
        Album.find({}).sort({ createdAt: 1 }).lean(),
        Banner.find({}).sort({ order: 1, createdAt: 1 }).lean()
      ]);
      return res.json({ success: true, count: albums.length, albums, banners });
    }
    const albums = store.albums || [];
    const banners = store.banners || [];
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
      coverImage: req.body.coverImage || photos[0]?.src || '',
      category: req.body.category || 'Field Surveillance',
      description: req.body.description || '',
      photos
    };

    if (isMongoConnected()) {
      const created = await Album.create(newAlbum);
      return res.status(201).json({ success: true, album: created });
    }

    const store = getStore();
    store.albums = [...(store.albums || []), newAlbum];
    saveStore();
    res.status(201).json({ success: true, album: newAlbum });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateAlbum = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const updated = await Album.findOneAndUpdate(
        { id: String(req.params.id) },
        { $set: req.body },
        { new: true }
      ).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Album not found' });
      return res.json({ success: true, album: updated });
    }

    const store = getStore();
    const list = store.albums || [];
    const idx = list.findIndex((a) => String(a.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false, message: 'Album not found' });
    list[idx] = { ...list[idx], ...req.body };
    saveStore();
    res.json({ success: true, album: list[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteAlbum = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await Album.findOneAndDelete({ id: String(req.params.id) });
      return res.json({ success: true, message: 'Album removed successfully' });
    }

    const store = getStore();
    store.albums = (store.albums || []).filter((a) => String(a.id) !== String(req.params.id));
    saveStore();
    res.json({ success: true, message: 'Album removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

