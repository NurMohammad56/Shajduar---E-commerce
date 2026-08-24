const express = require('express');
const Product = require('../models/Product');
const { computeOrderTotals, getSettings } = require('../utils/pricing');

const router = express.Router();

// POST /api/cart/quote
// body: { lines: [{ productId, variantId?, qty }], zone, paymentMethod }
// Returns live-priced totals (server is the source of truth for price/stock — never trust client totals).
router.post('/quote', async (req, res) => {
  try {
    const { lines = [], zone = 'Inside Dhaka', paymentMethod = 'Cash on delivery' } = req.body;
    if (!lines.length) {
      const settings = await getSettings();
      return res.json({ items: [], subtotal: 0, shipping: 0, cod_fee: 0, total: 0, settings });
    }

    const productIds = lines.map((l) => l.productId);
    const products = await Product.find({ _id: { $in: productIds } }).lean();
    const byId = Object.fromEntries(products.map((p) => [String(p._id), p]));

    const items = [];
    for (const line of lines) {
      const product = byId[line.productId];
      if (!product) continue;

      let stockOk = true;
      let sizeLabel = '';
      if (line.variantId && product.variants?.length) {
        const variant = product.variants.find((v) => String(v._id) === String(line.variantId));
        if (variant) {
          stockOk = variant.stock_qty >= line.qty;
          sizeLabel = variant.size;
        }
      }

      items.push({
        productId: product._id,
        name: product.name_en,
        slug: product.slug,
        price_snapshot: product.price,
        qty: line.qty,
        size: sizeLabel,
        in_stock: stockOk && product.status === 'live',
        line_total: product.price * line.qty,
      });
    }

    const totals = await computeOrderTotals({
      items: items.map((i) => ({ price_snapshot: i.price_snapshot, qty: i.qty })),
      zone,
      paymentMethod,
    });

    res.json({ items, ...totals });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
