const mongoose = require('mongoose');

const AlbumPhotoSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    src: { type: String, required: true },
    caption: { type: String, default: '' }
  },
  { _id: false }
);

const AlbumSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    coverImage: { type: String, default: '' },
    category: { type: String, default: 'Field Surveillance' },
    description: { type: String, default: '' },
    photos: { type: [AlbumPhotoSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Album', AlbumSchema);

