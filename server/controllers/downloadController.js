const fs = require('fs');
const path = require('path');
const Download = require('../models/Download');

const VALID_CATEGORIES = ['Application Form', 'Guideline & Standard', 'Other'];
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

const formatBytes = (bytes) => {
  if (!bytes || Number.isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const removeUploadedFileIfLocal = (fileUrl) => {
  if (!fileUrl || !String(fileUrl).startsWith('/uploads/')) return;
  const filename = path.basename(String(fileUrl));
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (e) {}
  }
};

const normalizeCategory = (val) => {
  const str = String(val || '').trim();
  if (!str) return '';
  const match = VALID_CATEGORIES.find((c) => c.toLowerCase() === str.toLowerCase());
  return match || '';
};

const serializeDownload = (doc) => ({
  id: String(doc.id || doc._id),
  _id: doc._id,
  title: doc.title,
  subtitle: doc.subtitle || '',
  category: doc.category || '',
  filesize: doc.filesize || '',
  fileUrl: doc.fileUrl,
  createdAt: doc.createdAt
});

exports.getDownloads = async (req, res) => {
  try {
    const docs = await Download.find({}).sort({ createdAt: -1 }).lean();
    const downloads = docs.map(serializeDownload);
    res.json({ success: true, count: downloads.length, downloads });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createDownload = async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const subtitle = String(req.body.subtitle || '').trim();
    const category = normalizeCategory(req.body.category);
    const fileUrl = req.file
      ? `/uploads/${req.file.filename}`
      : String(req.body.fileUrl || req.body.fileData || '').trim();
    const filesize =
      String(req.body.filesize || req.body.fileSize || '').trim() ||
      (req.file ? formatBytes(req.file.size) : '');

    if (!title || !fileUrl) {
      if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
      return res.status(400).json({ success: false, message: 'Title and document file are required.' });
    }

    const created = await Download.create({ title, subtitle, category, filesize, fileUrl });
    res.status(201).json({ success: true, download: serializeDownload(created) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateDownload = async (req, res) => {
  try {
    const updates = {};
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.subtitle !== undefined) updates.subtitle = String(req.body.subtitle).trim();
    if (req.body.category !== undefined) updates.category = normalizeCategory(req.body.category);
    if (req.body.filesize !== undefined || req.body.fileSize !== undefined) {
      updates.filesize = String(req.body.filesize ?? req.body.fileSize ?? '').trim();
    }
    if (req.file) {
      updates.fileUrl = `/uploads/${req.file.filename}`;
      if (!updates.filesize) updates.filesize = formatBytes(req.file.size);
    } else if (req.body.fileUrl !== undefined || req.body.fileData !== undefined) {
      updates.fileUrl = String(req.body.fileUrl || req.body.fileData || '').trim();
    }

    const existing = await Download.findById(req.params.id).lean();
    if (!existing) {
      if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
      return res.status(404).json({ success: false, message: 'Document not found' });
    }
    const updated = await Download.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    ).lean();
    if (req.file && existing.fileUrl !== updated.fileUrl) {
      removeUploadedFileIfLocal(existing.fileUrl);
    }
    res.json({ success: true, download: serializeDownload(updated) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteDownload = async (req, res) => {
  try {
    const deleted = await Download.findByIdAndDelete(req.params.id).lean();
    if (deleted?.fileUrl) removeUploadedFileIfLocal(deleted.fileUrl);
    res.json({ success: true, message: 'Document removed' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
