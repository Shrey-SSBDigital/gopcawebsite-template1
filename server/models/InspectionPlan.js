const mongoose = require('mongoose');

const InspectionRowSchema = new mongoose.Schema(
  {
    month: { type: String, required: true },
    operators: { type: String, default: '0' },
    announced: { type: String, default: '0' },
    additional: { type: String, default: '0' },
    unannounced: { type: String, default: '0' },
    samples: { type: String, default: '0' }
  },
  { _id: false }
);

const InspectionPlanSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    year: { type: String, required: true, unique: true, index: true },
    title: { type: String, default: '' },
    rows: { type: [InspectionRowSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('InspectionPlan', InspectionPlanSchema);
