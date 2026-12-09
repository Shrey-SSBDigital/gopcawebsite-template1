const mongoose = require('mongoose');

const VideoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: '' },
    description: { type: String, default: '' },
    duration: { type: String, default: '' },
    publishedDate: { type: String, default: '' },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    fileSize: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Video', VideoSchema);
