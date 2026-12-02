const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadsDir = process.env.VERCEL
  ? '/tmp/uploads'
  : path.join(__dirname, '..', 'uploads');
try {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
} catch (e) {}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const base = path
      .basename(file.originalname || 'document', ext)
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 60);
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const uploadDocument = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }
});

module.exports = uploadDocument;
