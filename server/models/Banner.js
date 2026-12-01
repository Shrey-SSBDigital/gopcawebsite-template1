const mongoose = require('mongoose');

const BannerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    image: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    tag: { type: String, default: 'Highlight' },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Banner', BannerSchema);
