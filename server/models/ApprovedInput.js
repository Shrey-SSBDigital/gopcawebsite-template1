const mongoose = require('mongoose');

const ProductItemSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true },
    use: { type: String, default: '' },
    validity: { type: String, default: '' }
  },
  { _id: false }
);

const ApprovedInputSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    srNo: { type: String, required: true },
    producerName: { type: String, required: true },
    producerLogo: { type: String, default: '' },
    products: { type: [ProductItemSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ApprovedInput', ApprovedInputSchema);
