const mongoose = require('mongoose');

const OperatorSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  registrationNumber: { type: String, required: true, index: true },
  name: { type: String, required: true },
  operatorType: {
    type: String,
    required: true,
    enum: ['Individual Farmer', 'Grower Group (ICS)'],
    index: true
  },
  district: { type: String, default: 'Gujarat', index: true },
  taluka: { type: String, default: '' },
  village: { type: String, default: '' },
  address: { type: String, default: '' },
  cropTypes: [{ type: String }],
  crops: { type: String, default: '' },
  totalAreaHectares: { type: Number, default: 0 },
  farmerCount: { type: Number },
  status: { type: String, default: 'Certified Organic', index: true },
  validFrom: { type: String, default: '' },
  validUntil: { type: String, default: '' },
  scopeCertificateNo: { type: String, default: '' },
  contactPerson: { type: String, default: '' },
  contactNumber: { type: String, default: '' },
  email: { type: String, default: '' },
  remarks: { type: String, default: '' },
  standards: { type: String, default: 'NPOP (National Standards for Organic Production)' },
  traceNetUrl: { type: String },
  cbRemarks: { type: String },
  action: { type: String },
  actionFromDate: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Operator', OperatorSchema);
