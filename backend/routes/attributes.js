const express = require('express');
const Attribute = require('../models/Attribute');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// GET /api/attributes?group=material  -> used by mega menu columns + listing filters
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.group) filter.group = req.query.group;
  const attributes = await Attribute.find(filter).sort({ group: 1, sort_order: 1 }).lean();
  res.json(attributes);
});

router.post('/', protect, restrictTo('admin'), async (req, res) => {
  const attribute = await Attribute.create(req.body);
  res.status(201).json(attribute);
});

router.put('/:id', protect, restrictTo('admin'), async (req, res) => {
  const attribute = await Attribute.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!attribute) return res.status(404).json({ message: 'Attribute not found' });
  res.json(attribute);
});

router.delete('/:id', protect, restrictTo('admin'), async (req, res) => {
  await Attribute.findByIdAndDelete(req.params.id);
  res.status(204).send();
});

module.exports = router;
