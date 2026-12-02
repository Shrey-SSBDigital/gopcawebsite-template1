const mongoose = require('mongoose');

const OperatorStatusRecordSchema = new mongoose.Schema({
  listType: {
    type: String,
    enum: ['suspended', 'terminated', 'discontinued'],
    required: true,
    index: true
  },
  srNo: { type: Number },
  operatorName: { type: String, required: true },
  registrationNo: { type: String, default: '' },
  district: { type: String, default: '' },
  operatorType: { type: String, default: '' },
  scopeCertificateNo: { type: String, default: '' },
  action: { type: String, default: '' },
  actionFromDate: { type: String, default: '' },
  actionToDate: { type: String, default: '' },
  dateOfRegistration: { type: String, default: '' },
  address: { type: String, default: '' },
  cbRemarks: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('OperatorStatusRecord', OperatorStatusRecordSchema);
