const Product = require('../models/Product');
const Activity = require('../models/Activity');
const Settings = require('../models/Settings');

function validateProductPayload(body, isPartial = false) {
  const errors = {};

  const checkString = (field, label) => {
    if (!isPartial || body[field] !== undefined) {
      if (typeof body[field] !== 'string' || !body[field].trim()) {
        errors[field] = `${label} is required`;
      }
    }
  };

  checkString('name', 'Product name');
  checkString('sku', 'SKU / Product ID');
  checkString('category', 'Category');
  checkString('supplier', 'Supplier');

  if (!isPartial || body.price !== undefined) {
    if (body.price === '' || body.price === null || body.price === undefined || String(body.price).trim() === '') {
      errors.price = 'Price is required';
    } else {
      const priceNum = Number(body.price);
      if (Number.isNaN(priceNum)) {
        errors.price = 'Price must be a valid number';
      } else if (priceNum < 0) {
        errors.price = 'Price cannot be negative';
      }
    }
  }

  if (!isPartial || body.stockQuantity !== undefined) {
    if (
      body.stockQuantity === '' ||
      body.stockQuantity === null ||
      body.stockQuantity === undefined ||
      String(body.stockQuantity).trim() === ''
    ) {
      errors.stockQuantity = 'Stock quantity is required';
    } else {
      const stockNum = Number(body.stockQuantity);
      if (Number.isNaN(stockNum) || !Number.isInteger(stockNum)) {
        errors.stockQuantity = 'Stock quantity must be a whole number';
      } else if (stockNum < 0) {
        errors.stockQuantity = 'Stock quantity cannot be negative';
      }
    }
  }

  if (body.lowStockThreshold !== undefined && String(body.lowStockThreshold).trim() !== '') {
    const thresholdNum = Number(body.lowStockThreshold);
    if (Number.isNaN(thresholdNum) || !Number.isInteger(thresholdNum) || thresholdNum < 0) {
      errors.lowStockThreshold = 'Low stock threshold must be a non-negative whole number';
    }
  }

  return errors;
}

/**
 * GET /api/products
 */
async function getProducts(req, res, next) {
  try {
    const { search, category, status, sort = 'newest' } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { name: regex },
        { sku: regex },
        { category: regex },
        { supplier: regex },
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      name_asc: { name: 1 },
      stock_asc: { stockQuantity: 1 },
      stock_desc: { stockQuantity: -1 },
      price_desc: { price: -1 },
    };

    let products = await Product.find(filter).sort(sortMap[sort] || sortMap.newest);

    if (status && status !== 'all') {
      products = products.filter((item) => {
        if (status === 'out_of_stock') return item.stockQuantity === 0;
        if (status === 'low_stock') return item.stockQuantity > 0 && item.stockQuantity <= item.lowStockThreshold;
        if (status === 'in_stock') return item.stockQuantity > item.lowStockThreshold;
        return true;
      });
    }

    return res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/products/:id
 */
async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    return res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/products
 */
async function createProduct(req, res, next) {
  try {
    const errors = validateProductPayload(req.body, false);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const settings = await Settings.findOne();
    const defaultThreshold = settings ? settings.defaultLowStockThreshold : 10;

    const product = await Product.create({
      name: req.body.name.trim(),
      sku: req.body.sku.trim().toUpperCase(),
      category: req.body.category.trim(),
      description: req.body.description ? req.body.description.trim() : '',
      price: Number(req.body.price),
      stockQuantity: Number(req.body.stockQuantity),
      lowStockThreshold:
        req.body.lowStockThreshold !== undefined && req.body.lowStockThreshold !== ''
          ? Number(req.body.lowStockThreshold)
          : defaultThreshold,
      supplier: req.body.supplier.trim(),
      warehouseLocation: req.body.warehouseLocation ? req.body.warehouseLocation.trim() : 'Zone A',
    });

    await Activity.create({
      action: 'CREATED',
      productId: product._id,
      productName: product.name,
      sku: product.sku,
      quantityChange: product.stockQuantity,
      previousStock: 0,
      newStock: product.stockQuantity,
      performedBy: req.user?.name || 'Admin',
      notes: 'New product added to warehouse inventory',
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/products/:id
 */
async function updateProduct(req, res, next) {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const errors = validateProductPayload(req.body, false);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const previousStock = existing.stockQuantity;
    const nextStock = Number(req.body.stockQuantity);

    existing.name = req.body.name.trim();
    existing.sku = req.body.sku.trim().toUpperCase();
    existing.category = req.body.category.trim();
    existing.description = req.body.description ? req.body.description.trim() : '';
    existing.price = Number(req.body.price);
    existing.stockQuantity = nextStock;
    if (req.body.lowStockThreshold !== undefined && req.body.lowStockThreshold !== '') {
      existing.lowStockThreshold = Number(req.body.lowStockThreshold);
    }
    existing.supplier = req.body.supplier.trim();
    if (req.body.warehouseLocation !== undefined) {
      existing.warehouseLocation = req.body.warehouseLocation.trim() || 'Zone A';
    }

    const updated = await existing.save();

    await Activity.create({
      action: previousStock !== nextStock ? 'STOCK_UPDATED' : 'UPDATED',
      productId: updated._id,
      productName: updated.name,
      sku: updated.sku,
      quantityChange: nextStock - previousStock,
      previousStock,
      newStock: nextStock,
      performedBy: req.user?.name || 'Admin',
      notes:
        previousStock !== nextStock
          ? `Product updated; stock adjusted from ${previousStock} to ${nextStock}`
          : 'Product details updated',
    });

    return res.json({
      success: true,
      message: 'Product updated successfully.',
      product: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/products/:id/stock
 */
async function updateStock(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const { mode = 'set', stockQuantity, adjustment, notes = '' } = req.body;
    const previousStock = product.stockQuantity;
    let targetStock;

    if (mode === 'adjust') {
      const delta = Number(adjustment);
      if (adjustment === '' || adjustment === null || adjustment === undefined || Number.isNaN(delta) || !Number.isInteger(delta)) {
        return res.status(400).json({
          success: false,
          message: 'Adjustment quantity must be a whole number.',
        });
      }
      targetStock = previousStock + delta;
    } else {
      const nextVal = Number(stockQuantity);
      if (stockQuantity === '' || stockQuantity === null || stockQuantity === undefined || Number.isNaN(nextVal) || !Number.isInteger(nextVal)) {
        return res.status(400).json({
          success: false,
          message: 'Stock quantity must be a whole number.',
        });
      }
      targetStock = nextVal;
    }

    if (targetStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock quantity cannot be negative.',
      });
    }

    product.stockQuantity = targetStock;
    const updated = await product.save();
    const diff = targetStock - previousStock;

    let action = 'STOCK_UPDATED';
    if (diff > 0) action = 'STOCK_INCREASED';
    else if (diff < 0) action = 'STOCK_DECREASED';

    await Activity.create({
      action,
      productId: updated._id,
      productName: updated.name,
      sku: updated.sku,
      quantityChange: diff,
      previousStock,
      newStock: targetStock,
      performedBy: req.user?.name || 'Admin',
      notes: notes.trim() || `Stock changed from ${previousStock} to ${targetStock}`,
    });

    return res.json({
      success: true,
      message: 'Stock quantity updated successfully.',
      product: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/products/:id
 */
async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    await Product.deleteOne({ _id: product._id });

    await Activity.create({
      action: 'DELETED',
      productId: null,
      productName: product.name,
      sku: product.sku,
      quantityChange: -product.stockQuantity,
      previousStock: product.stockQuantity,
      newStock: 0,
      performedBy: req.user?.name || 'Admin',
      notes: 'Product deleted from warehouse inventory',
    });

    return res.json({
      success: true,
      message: `Product "${product.name}" deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateStock,
  deleteProduct,
};
