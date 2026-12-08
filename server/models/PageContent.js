const mongoose = require('mongoose');

const PageContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    eyebrow: { type: String, default: '' },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    data: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

module.exports = mongoose.model('PageContent', PageContentSchema);
