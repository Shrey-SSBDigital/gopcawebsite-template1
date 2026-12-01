const mongoose = require('mongoose');

const GoverningBoardSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  rawName: { type: String, default: '' },
  role: { type: String, default: 'Member' },
  designation: { type: String, default: 'Member' },
  address: { type: String, default: '' },
  contactNumber: { type: String, default: '' },
  email: { type: String, default: '' },
  photo: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('GoverningBoard', GoverningBoardSchema);
