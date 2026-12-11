const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['CREATED', 'UPDATED', 'STOCK_INCREASED', 'STOCK_DECREASED', 'STOCK_UPDATED', 'DELETED'],
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productName: {
      type: String,
      required: true,
    },
    sku: {
      type: String,
      required: true,
    },
    quantityChange: {
      type: Number,
      default: 0,
    },
    previousStock: {
      type: Number,
      default: null,
    },
    newStock: {
      type: Number,
      default: null,
    },
    performedBy: {
      type: String,
      default: 'System Admin',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
