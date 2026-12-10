const mongoose = require('mongoose');

const TrainingMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const TrainingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    date: { type: String, required: true, trim: true, index: true },
    time: { type: String, required: true, trim: true },
    place: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    members: { type: [TrainingMemberSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Training', TrainingSchema);
