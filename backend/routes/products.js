const express = require('express');
const slugify = require('slugify');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

function parseList(param) {
  if (!param) return null;
  return Array.isArray(param) ? param : String(param).split(',').filter(Boolean);
}

// GET /api/products
// Query: category, material[], occasion[], karat[], minPrice, maxPrice, sort, badge, q, page, limit
router.get('/', async (req, res) => {
  const { category, minPrice, maxPrice, sort, badge, q, page = 1, limit = 24 } = req.query;
  const material = parseList(req.query.material);
  const occasion = parseList(req.query.occasion);

  const filter = { status: 'live' };

  if (category) {
    const cat = await Category.findOne({ slug: category }).lean();
    if (cat) filter.category = cat._id;
    else return res.json({ items: [], total: 0, page: Number(page), pages: 0 });
  }

  if (material || occasion) {
    const Attribute = require('../models/Attribute');
    const slugs = [...(material || []), ...(occasion || [])];
    const attrs = await Attribute.find({ slug: { $in: slugs } }).lean();
    if (attrs.length) filter.attributes = { $in: attrs.map((a) => a._id) };
  }

  if (badge) filter.badge = badge;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (q) {
    filter.$text = { $search: q };
  }

  let sortSpec = { createdAt: -1 };
  if (sort === 'price_asc') sortSpec = { price: 1 };
  if (sort === 'price_desc') sortSpec = { price: -1 };
  if (sort === 'rating') sortSpec = { rating_avg: -1 };
  if (sort === 'bestselling') sortSpec = { rating_count: -1 };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(60, Number(limit));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'slug name_en name_bn')
      .populate('attributes', 'group slug name_en name_bn')
      .sort(sortSpec)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ items, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

// GET /api/products/bestsellers?category=slug&limit=8
router.get('/bestsellers', async (req, res) => {
  const { category, limit = 8 } = req.query;
  const filter = { status: 'live' };
  if (category && category !== 'all') {
    const cat = await Category.findOne({ slug: category }).lean();
    if (cat) filter.category = cat._id;
  }
  const items = await Product.find(filter)
    .populate('category', 'slug name_en name_bn')
    .sort({ badge: 1, rating_count: -1 })
    .limit(Number(limit))
    .lean();
  res.json(items);
});

// GET /api/products/search?q=...
router.get('/search', async (req, res) => {
  const { q = '' } = req.query;
  if (!q.trim()) return res.json({ items: [], total: 0 });
  const items = await Product.find({ status: 'live', $text: { $search: q } })
    .populate('category', 'slug name_en name_bn')
    .limit(40)
    .lean();
  res.json({ items, total: items.length, query: q });
});

// Admin listing (must be declared before the /:slug catch-all)
router.get('/admin/all', protect, restrictTo('admin'), async (req, res) => {
  const { page = 1, limit = 20, q } = req.query;
  const filter = {};
  if (q) filter.$text = { $search: q };
  const items = await Product.find(filter)
    .populate('category', 'name_en')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean();
  const total = await Product.countDocuments(filter);
  res.json({ items, total });
});

// GET /api/products/:slug - PDP
router.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate('category', 'slug name_en name_bn')
    .populate('attributes', 'group slug name_en name_bn')
    .lean();
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// ----- Admin CRUD -----

router.post('/', protect, restrictTo('admin'), async (req, res) => {
  const body = { ...req.body };
  if (!body.slug) body.slug = slugify(body.name_en, { lower: true, strict: true });
  const product = await Product.create(body);
  res.status(201).json(product);
});

router.put('/:id', protect, restrictTo('admin'), async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

router.delete('/:id', protect, restrictTo('admin'), async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.status(204).send();
});

module.exports = router;
