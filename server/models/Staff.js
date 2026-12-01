const mongoose = require('mongoose');

const StaffSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  designation: { type: String, required: true },
  photo: { type: String, default: '' },
  headquarter: { type: String, default: 'Ahmedabad (Head Office)' },
  contactNumber: { type: String, default: '' },
  email: { type: String, default: '' },
  rawTitle: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Staff', StaffSchema);
