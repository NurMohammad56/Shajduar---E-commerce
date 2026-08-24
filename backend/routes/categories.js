const express = require('express');
const slugify = require('slugify');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// GET /api/categories - full tree (used by nav, mega menu, filters, admin picker)
router.get('/', async (req, res) => {
  const categories = await Category.find().sort({ sort_order: 1, name_en: 1 }).lean();
  res.json(categories);
});

router.get('/:slug', async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug }).lean();
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json(category);
});

// Admin: create/update/delete
router.post('/', protect, restrictTo('admin'), async (req, res) => {
  const body = { ...req.body };
  if (!body.slug) body.slug = slugify(body.name_en, { lower: true, strict: true });
  const category = await Category.create(body);
  res.status(201).json(category);
});

router.put('/:id', protect, restrictTo('admin'), async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json(category);
});

router.delete('/:id', protect, restrictTo('admin'), async (req, res) => {
  const inUse = await Product.exists({ category: req.params.id });
  if (inUse) return res.status(400).json({ message: 'Cannot delete a category with products. Reassign products first.' });
  await Category.findByIdAndDelete(req.params.id);
  res.status(204).send();
});

module.exports = router;
