const Settings = require('../models/Settings');

/**
 * GET /api/settings
 */
async function getSettings(req, res, next) {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    return res.json({ success: true, settings });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/settings
 */
async function updateSettings(req, res, next) {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    const {
      warehouseName,
      warehouseCode,
      defaultLowStockThreshold,
      currency,
      lowStockAlertsEnabled,
      autoReorderNotification,
      managerEmail,
    } = req.body;

    if (warehouseName !== undefined && !String(warehouseName).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Warehouse name cannot be empty.',
      });
    }
    if (warehouseCode !== undefined && !String(warehouseCode).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Facility code cannot be empty.',
      });
    }
    if (defaultLowStockThreshold !== undefined) {
      const parsedThreshold = Number(defaultLowStockThreshold);
      if (
        String(defaultLowStockThreshold).trim() === '' ||
        Number.isNaN(parsedThreshold) ||
        !Number.isInteger(parsedThreshold) ||
        parsedThreshold < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Default low stock threshold must be a non-negative whole number.',
        });
      }
    }

    if (warehouseName !== undefined) settings.warehouseName = warehouseName.trim();
    if (warehouseCode !== undefined) settings.warehouseCode = warehouseCode.trim();
    if (defaultLowStockThreshold !== undefined) {
      settings.defaultLowStockThreshold = Number(defaultLowStockThreshold);
    }
    if (currency !== undefined) settings.currency = currency;
    if (lowStockAlertsEnabled !== undefined) settings.lowStockAlertsEnabled = Boolean(lowStockAlertsEnabled);
    if (autoReorderNotification !== undefined) {
      settings.autoReorderNotification = Boolean(autoReorderNotification);
    }
    if (managerEmail !== undefined) settings.managerEmail = managerEmail.trim();

    const saved = await settings.save();
    return res.json({
      success: true,
      message: 'Warehouse settings updated successfully.',
      settings: saved,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getSettings, updateSettings };
