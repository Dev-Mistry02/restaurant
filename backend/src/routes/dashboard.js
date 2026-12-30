const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

router.get('/stats', async (req, res, next) => {
  try {
    const [counts, revenue, products, customers] = await Promise.all([
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { $match: { status: 'Completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Product.countDocuments({ isAvailable: true }),
      User.countDocuments({ role: 'customer' })
    ]);
    const byStatus = Object.fromEntries(counts.map(x => [x._id, x.count]));
    res.json({
      ordersByStatus: byStatus,
      totalOrders: counts.reduce((sum, x) => sum + x.count, 0),
      revenue: revenue[0]?.total || 0,
      availableProducts: products,
      customers
    });
  } catch (e) { next(e); }
});

module.exports = router;
