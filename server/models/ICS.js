const mongoose = require('mongoose');

const ICSSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  registrationNumber: { type: String, required: true, index: true },
  name: { type: String, required: true },
  operatorType: { type: String, default: 'Grower Group (ICS)' },
  district: { type: String, default: 'Gujarat', index: true },
  taluka: { type: String, default: '' },
  village: { type: String, default: '' },
  address: { type: String, default: '' },
  cropTypes: [{ type: String }],
  crops: { type: String, default: '' },
  totalAreaHectares: { type: Number, default: 45 },
  farmerCount: { type: Number, default: 35 },
  status: { type: String, default: 'Certified Organic', index: true },
  validFrom: { type: String, default: '' },
  validUntil: { type: String, default: '' },
  scopeCertificateNo: { type: String, default: '' },
  contactPerson: { type: String, default: '' },
  contactNumber: { type: String, default: '' },
  email: { type: String, default: '' },
  remarks: { type: String, default: '' },
  standards: { type: String, default: 'NPOP (National Standards for Organic Production)' }
}, { timestamps: true });

module.exports = mongoose.model('ICS', ICSSchema);
