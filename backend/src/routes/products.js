const router = require('express').Router();
const { z } = require('zod');
const Product = require('../models/Product');
const validate = require('../middleware/validate');

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional(),
  price: z.number().finite().nonnegative(),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/),
  image: z.string().url().optional(),
  isAvailable: z.boolean().optional()
});

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.available === 'true') filter.isAvailable = true;
    res.json(await Product.find(filter).populate('category', 'name').sort({ name: 1 }));
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const item = await Product.findById(req.params.id).populate('category', 'name');
    if (!item) return res.status(404).json({ message: 'Product not found' });
    res.json(item);
  } catch (e) { next(e); }
});
router.post('/', validate(schema), async (req, res, next) => {
  try { res.status(201).json(await Product.create(req.body)); } catch (e) { next(e); }
});
router.put('/:id', validate(schema.partial()), async (req, res, next) => {
  try {
    const item = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Product not found' });
    res.json(item);
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Product.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
