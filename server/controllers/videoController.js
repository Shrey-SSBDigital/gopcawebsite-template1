const fs = require('fs');
const path = require('path');
const Video = require('../models/Video');

const VIDEOS_DIR = process.env.VERCEL
  ? '/tmp/videos'
  : path.join(__dirname, '..', 'videos');

const formatBytes = (bytes) => {
  if (!bytes || Number.isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const removeLocalVideoAsset = (assetUrl) => {
  if (!assetUrl || !String(assetUrl).startsWith('/videos/')) return;
  const filename = path.basename(String(assetUrl));
  const fullPath = path.join(VIDEOS_DIR, filename);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (e) {}
  }
};

const serializeVideo = (doc) => ({
  id: String(doc._id || doc.id),
  _id: doc._id,
  title: doc.title,
  category: doc.category || '',
  description: doc.description || '',
  duration: doc.duration || '',
  publishedDate: doc.publishedDate || '',
  videoUrl: doc.videoUrl,
  thumbnailUrl: doc.thumbnailUrl || '',
  fileSize: doc.fileSize || '',
  createdAt: doc.createdAt
});

exports.getVideos = async (req, res) => {
  try {
    const docs = await Video.find({}).sort({ createdAt: -1 }).lean();
    const videos = docs.map(serializeVideo);
    res.json({ success: true, count: videos.length, videos });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createVideo = async (req, res) => {
  const videoFile = req.files?.video?.[0];
  const thumbFile = req.files?.thumbnail?.[0];

  try {
    const title = String(req.body.title || '').trim();
    const category = String(req.body.category || '').trim();
    const description = String(req.body.description || '').trim();
    const duration = String(req.body.duration || '').trim();
    const publishedDate = String(req.body.publishedDate || '').trim();

    const videoUrl = videoFile
      ? `/videos/${videoFile.filename}`
      : String(req.body.videoUrl || '').trim();
    const thumbnailUrl = thumbFile
      ? `/videos/${thumbFile.filename}`
      : String(req.body.thumbnailUrl || '').trim();
    const fileSize =
      String(req.body.fileSize || '').trim() ||
      (videoFile ? formatBytes(videoFile.size) : '');

    if (!title || !videoUrl) {
      if (videoFile) removeLocalVideoAsset(`/videos/${videoFile.filename}`);
      if (thumbFile) removeLocalVideoAsset(`/videos/${thumbFile.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Title and video file (or static path) are required.'
      });
    }

    const created = await Video.create({
      title,
      category,
      description,
      duration,
      publishedDate,
      videoUrl,
      thumbnailUrl,
      fileSize
    });

    res.status(201).json({ success: true, video: serializeVideo(created) });
  } catch (err) {
    if (videoFile) removeLocalVideoAsset(`/videos/${videoFile.filename}`);
    if (thumbFile) removeLocalVideoAsset(`/videos/${thumbFile.filename}`);
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateVideo = async (req, res) => {
  const videoFile = req.files?.video?.[0];
  const thumbFile = req.files?.thumbnail?.[0];

  try {
    const existing = await Video.findById(req.params.id).lean();
    if (!existing) {
      if (videoFile) removeLocalVideoAsset(`/videos/${videoFile.filename}`);
      if (thumbFile) removeLocalVideoAsset(`/videos/${thumbFile.filename}`);
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const updates = {};
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.category !== undefined) updates.category = String(req.body.category).trim();
    if (req.body.description !== undefined) updates.description = String(req.body.description).trim();
    if (req.body.duration !== undefined) updates.duration = String(req.body.duration).trim();
    if (req.body.publishedDate !== undefined) updates.publishedDate = String(req.body.publishedDate).trim();
    if (req.body.fileSize !== undefined) updates.fileSize = String(req.body.fileSize).trim();

    if (videoFile) {
      updates.videoUrl = `/videos/${videoFile.filename}`;
      if (!req.body.fileSize) updates.fileSize = formatBytes(videoFile.size);
    } else if (req.body.videoUrl !== undefined) {
      updates.videoUrl = String(req.body.videoUrl).trim();
    }

    if (thumbFile) {
      updates.thumbnailUrl = `/videos/${thumbFile.filename}`;
    } else if (req.body.thumbnailUrl !== undefined) {
      updates.thumbnailUrl = String(req.body.thumbnailUrl).trim();
    }

    const updated = await Video.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (videoFile && existing.videoUrl && existing.videoUrl !== updated.videoUrl) {
      removeLocalVideoAsset(existing.videoUrl);
    }
    if (thumbFile && existing.thumbnailUrl && existing.thumbnailUrl !== updated.thumbnailUrl) {
      removeLocalVideoAsset(existing.thumbnailUrl);
    }

    res.json({ success: true, video: serializeVideo(updated) });
  } catch (err) {
    if (videoFile) removeLocalVideoAsset(`/videos/${videoFile.filename}`);
    if (thumbFile) removeLocalVideoAsset(`/videos/${thumbFile.filename}`);
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteVideo = async (req, res) => {
  try {
    const deleted = await Video.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }
    removeLocalVideoAsset(deleted.videoUrl);
    removeLocalVideoAsset(deleted.thumbnailUrl);
    res.json({ success: true, message: 'Video deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
