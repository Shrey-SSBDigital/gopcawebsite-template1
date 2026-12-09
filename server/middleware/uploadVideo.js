const fs = require('fs');
const path = require('path');
const multer = require('multer');

const videosDir = process.env.VERCEL
  ? '/tmp/videos'
  : path.join(__dirname, '..', 'videos');

try {
  if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true });
  }
} catch (e) {}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, videosDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const base = path
      .basename(file.originalname || 'video', ext)
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 60);
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const uploadVideo = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }
});

module.exports = uploadVideo;
