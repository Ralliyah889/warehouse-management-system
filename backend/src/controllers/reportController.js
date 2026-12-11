const Product = require('../models/Product');
const Activity = require('../models/Activity');

/**
 * GET /api/reports
 * Returns inventory valuation, stock health breakdown, reorder alerts, and movement history.
 */
async function getReports(req, res, next) {
  try {
    const [products, activities] = await Promise.all([
      Product.find().sort({ category: 1, name: 1 }),
      Activity.find().sort({ createdAt: -1 }).limit(30),
    ]);

    const categorySummary = {};
    const supplierSummary = {};
    const lowAndOutProducts = [];
    let grandTotalUnits = 0;
    let grandTotalValue = 0;

    products.forEach((p) => {
      const value = p.stockQuantity * p.price;
      grandTotalUnits += p.stockQuantity;
      grandTotalValue += value;

      if (!categorySummary[p.category]) {
        categorySummary[p.category] = {
          category: p.category,
          skuCount: 0,
          totalUnits: 0,
          totalValue: 0,
        };
      }
      categorySummary[p.category].skuCount += 1;
      categorySummary[p.category].totalUnits += p.stockQuantity;
      categorySummary[p.category].totalValue += value;

      if (!supplierSummary[p.supplier]) {
        supplierSummary[p.supplier] = {
          supplier: p.supplier,
          skuCount: 0,
          totalUnits: 0,
          totalValue: 0,
        };
      }
      supplierSummary[p.supplier].skuCount += 1;
      supplierSummary[p.supplier].totalUnits += p.stockQuantity;
      supplierSummary[p.supplier].totalValue += value;

      if (p.stockQuantity <= p.lowStockThreshold) {
        lowAndOutProducts.push(p);
      }
    });

    return res.json({
      success: true,
      totals: {
        totalSkus: products.length,
        totalUnits: grandTotalUnits,
        totalValue: Number(grandTotalValue.toFixed(2)),
        reorderCount: lowAndOutProducts.length,
      },
      categorySummary: Object.values(categorySummary).map((c) => ({
        ...c,
        totalValue: Number(c.totalValue.toFixed(2)),
      })),
      supplierSummary: Object.values(supplierSummary).map((s) => ({
        ...s,
        totalValue: Number(s.totalValue.toFixed(2)),
      })),
      lowAndOutProducts,
      recentActivities: activities,
      products,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getReports };
