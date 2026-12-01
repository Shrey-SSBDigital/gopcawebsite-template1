const mongoose = require('mongoose');

const FAQSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    questionNumber: { type: Number, required: true },
    question: { type: String, required: true },
    answer: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('FAQ', FAQSchema);
