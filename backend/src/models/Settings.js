const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    warehouseName: {
      type: String,
      default: 'Apex Central Fulfillment Hub',
      trim: true,
    },
    warehouseCode: {
      type: String,
      default: 'WH-NORTH-01',
      trim: true,
    },
    defaultLowStockThreshold: {
      type: Number,
      default: 10,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD', 'EUR', 'GBP'],
    },
    lowStockAlertsEnabled: {
      type: Boolean,
      default: true,
    },
    autoReorderNotification: {
      type: Boolean,
      default: true,
    },
    managerEmail: {
      type: String,
      default: 'admin@wms.com',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
