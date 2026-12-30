const router = require('express').Router();
const { z } = require('zod');
const Product = require('../models/Product');
const Order = require('../models/Order');
const validate = require('../middleware/validate');

const createSchema = z.object({
  items: z.array(z.object({
    product: z.string().regex(/^[0-9a-fA-F]{24}$/),
    quantity: z.number().int().min(1).max(100)
  })).min(1).max(50),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(7).max(30),
  tableNumber: z.number().int().min(1).max(999),
  customerNote: z.string().trim().max(500).optional(),
  paymentMethod: z.literal('COD').default('COD')
});

const transitions = {
  Pending: ['Accepted', 'Rejected'],
  Accepted: ['Preparing', 'Rejected'],
  Preparing: ['Ready', 'Rejected'],
  Ready: ['Completed'],
  Completed: [],
  Rejected: []
};

router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const ids = req.body.items.map(i => i.product);
    const products = await Product.find({ _id: { $in: ids }, isAvailable: true });
    if (products.length !== new Set(ids).size) {
      return res.status(400).json({ message: 'One or more products are unavailable' });
    }
    const byId = new Map(products.map(p => [p._id.toString(), p]));
    const items = req.body.items.map(i => {
      const product = byId.get(i.product);
      return { product: product._id, name: product.name, price: product.price, quantity: i.quantity };
    });
    const order = await Order.create({
      customerName: req.body.customerName,
      customerPhone: req.body.customerPhone,
      tableNumber: req.body.tableNumber,
      items,
      totalAmount: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      customerNote: req.body.customerNote,
      paymentMethod: req.body.paymentMethod
    });
    req.app.get('io').to('staff').emit('order:new', order);
    res.status(201).json(order);
  } catch (e) { next(e); }
});

router.get('/', async (req, res, next) => {
  try {
    res.json(await Order.find({}).sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (e) { next(e); }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const status = req.body.status;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!transitions[order.status]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot transition ${order.status} to ${status}`,
        allowedStatuses: transitions[order.status]
      });
    }
    if (status === 'Rejected' && !req.body.rejectionReason) {
      return res.status(400).json({ message: 'rejectionReason is required' });
    }
    order.status = status;
    if (status === 'Rejected') order.rejectionReason = req.body.rejectionReason;
    await order.save();
    const io = req.app.get('io');
    io.to('staff').emit('order:updated', order);
    io.to(`order-${order._id}`).emit('order:updated', order);
    res.json(order);
  } catch (e) { next(e); }
});

module.exports = router;
