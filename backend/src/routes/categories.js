const router = require('express').Router();
const { z } = require('zod');
const Category = require('../models/Category');
const validate = require('../middleware/validate');

const schema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).optional(),
  image: z.string().url().optional(),
  isActive: z.boolean().optional()
});

router.get('/', async (req, res, next) => {
  try { res.json(await Category.find().sort({ name: 1 })); } catch (e) { next(e); }
});
router.post('/', validate(schema), async (req, res, next) => {
  try { res.status(201).json(await Category.create(req.body)); } catch (e) { next(e); }
});
router.put('/:id', validate(schema.partial()), async (req, res, next) => {
  try {
    const item = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Category not found' });
    res.json(item);
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Category.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
