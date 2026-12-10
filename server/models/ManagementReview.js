const mongoose = require('mongoose');

const MeetingMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const ManagementReviewSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    subject: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true, index: true },
    time: { type: String, required: true, trim: true },
    reminder: { type: String, default: 'None', trim: true },
    result: { type: String, default: 'Scheduled', trim: true },
    minutesOfMeeting: { type: String, default: '', trim: true },
    members: { type: [MeetingMemberSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ManagementReview', ManagementReviewSchema);
