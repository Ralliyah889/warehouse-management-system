const Product = require('../models/Product');
const Activity = require('../models/Activity');

/**
 * GET /api/dashboard
 * Returns KPI summary, category stock breakdown, alert products, and recent activities.
 */
async function getDashboardSummary(req, res, next) {
  try {
    const [products, recentActivities] = await Promise.all([
      Product.find().sort({ updatedAt: -1 }),
      Activity.find().sort({ createdAt: -1 }).limit(10),
    ]);

    const totalProducts = products.length;
    let totalStockQuantity = 0;
    let totalInventoryValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let inStockCount = 0;

    const categoryMap = {};
    const alertProducts = [];

    products.forEach((product) => {
      totalStockQuantity += product.stockQuantity;
      totalInventoryValue += product.stockQuantity * product.price;

      if (product.stockQuantity === 0) {
        outOfStockCount += 1;
        alertProducts.push(product);
      } else if (product.stockQuantity <= product.lowStockThreshold) {
        lowStockCount += 1;
        alertProducts.push(product);
      } else {
        inStockCount += 1;
      }

      if (!categoryMap[product.category]) {
        categoryMap[product.category] = {
          category: product.category,
          productCount: 0,
          totalQuantity: 0,
          totalValue: 0,
        };
      }
      categoryMap[product.category].productCount += 1;
      categoryMap[product.category].totalQuantity += product.stockQuantity;
      categoryMap[product.category].totalValue += Number((product.stockQuantity * product.price).toFixed(2));
    });

    const categoryBreakdown = Object.values(categoryMap).sort((a, b) => b.totalQuantity - a.totalQuantity);

    return res.json({
      success: true,
      summary: {
        totalProducts,
        totalStockQuantity,
        totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
        lowStockCount,
        outOfStockCount,
        inStockCount,
      },
      categoryBreakdown,
      alertProducts: alertProducts.slice(0, 8),
      recentActivities,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboardSummary };
