const mongoose = require('mongoose');

const DownloadSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  category: {
    type: String,
    enum: ['Application Form', 'Guideline & Standard', 'Other'],
    default: 'Application Form'
  },
  filesize: { type: String, default: '' },
  fileUrl: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Download', DownloadSchema);
