const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { optionalAuth, protect, restrictTo } = require('../middleware/auth');
const { computeOrderTotals } = require('../utils/pricing');
const { sendMail, orderConfirmationHtml } = require('../utils/mailer');

const router = express.Router();

async function generateOrderCode() {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const countToday = await Order.countDocuments({
    createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
  });
  return `SHJ-${today}-${String(countToday + 1).padStart(4, '0')}`;
}

// POST /api/orders  — create order (guest or authenticated). COD needs no gateway;
// bKash/Nagad/Card are stubbed to "pending" awaiting a webhook (see /:id/pay-webhook).
router.post('/', optionalAuth, async (req, res) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const { lines = [], zone, paymentMethod, address } = req.body;

      if (!lines.length) throw new Error('Cart is empty');
      if (!address?.name || !address?.phone || !address?.line1 || !address?.city) {
        throw new Error('Delivery address is incomplete');
      }
      if (!['Inside Dhaka', 'Outside Dhaka'].includes(zone)) throw new Error('Invalid delivery zone');
      if (!['bKash', 'Nagad', 'Card', 'Cash on delivery'].includes(paymentMethod)) {
        throw new Error('Invalid payment method');
      }

      const productIds = lines.map((l) => l.productId);
      const products = await Product.find({ _id: { $in: productIds } }).session(session);
      const byId = Object.fromEntries(products.map((p) => [String(p._id), p]));

      const items = [];
      for (const line of lines) {
        const product = byId[line.productId];
        if (!product || product.status !== 'live') {
          throw new Error(`Product unavailable: ${line.productId}`);
        }

        let variant = null;
        if (product.variants?.length) {
          variant = product.variants.id(line.variantId);
          if (!variant) throw new Error(`Size not found for ${product.name_en}`);
          if (variant.stock_qty < line.qty) {
            throw new Error(`Insufficient stock for ${product.name_en} (${variant.size})`);
          }
          variant.stock_qty -= line.qty;
        }

        items.push({
          product: product._id,
          variant_id: variant?._id || null,
          name_snapshot: product.name_en,
          price_snapshot: product.price,
          size: variant?.size || '',
          qty: line.qty,
        });

        await product.save({ session });
      }

      const { subtotal, shipping, cod_fee, total } = await computeOrderTotals({
        items,
        zone,
        paymentMethod,
      });

      const code = await generateOrderCode();

      const [order] = await Order.create(
        [
          {
            code,
            user: req.user ? req.user._id : null,
            items,
            subtotal,
            shipping,
            cod_fee,
            total,
            zone,
            payment_method: paymentMethod,
            payment_status: paymentMethod === 'Cash on delivery' ? 'pending' : 'pending',
            status: 'pending_confirmation',
            address_json: address,
          },
        ],
        { session }
      );

      result = order;
    });

    const to = req.user?.email || req.body.address?.email;
    if (to) {
      await sendMail({
        to,
        subject: `Order confirmed — ${result.code}`,
        html: orderConfirmationHtml(result),
      });
    }
    if (process.env.ADMIN_NOTIFY_EMAIL) {
      await sendMail({
        to: process.env.ADMIN_NOTIFY_EMAIL,
        subject: `New order ${result.code} — ${result.payment_method}`,
        html: orderConfirmationHtml(result),
      });
    }

    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  } finally {
    session.endSession();
  }
});

// GET /api/orders/mine — account order history
router.get('/mine', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json(orders);
});

router.get('/code/:code', optionalAuth, async (req, res) => {
  const order = await Order.findOne({ code: req.params.code }).lean();
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

// Payment gateway webhook stub — wire bKash/Nagad/SSLCOMMERZ callbacks here.
router.post('/:id/pay-webhook', async (req, res) => {
  const { status, ref } = req.body; // 'paid' | 'failed'
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { payment_status: status, payment_ref: ref, ...(status === 'paid' ? { status: 'confirmed' } : {}) },
    { new: true }
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

// ----- Admin -----

router.get('/', protect, restrictTo('admin'), async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean();
  const total = await Order.countDocuments(filter);
  res.json({ items: orders, total });
});

router.put('/:id/status', protect, restrictTo('admin'), async (req, res) => {
  const { status, tracking } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { ...(status && { status }), ...(tracking && { tracking }) },
    { new: true }
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

// Simple stat cards for the admin dashboard header
router.get('/stats/summary', protect, restrictTo('admin'), async (req, res) => {
  const startOfDay = new Date(new Date().setHours(0, 0, 0, 0));

  const [todayOrders, revenueAgg, codPendingAgg, liveProducts, lowStock] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: startOfDay } }),
    Order.aggregate([
      { $match: { createdAt: { $gte: startOfDay }, status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      { $match: { payment_method: 'Cash on delivery', payment_status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]),
    Product.countDocuments({ status: 'live' }),
    Product.countDocuments({ status: 'live', 'variants.stock_qty': { $lte: 3 } }),
  ]);

  res.json({
    revenue_today: revenueAgg[0]?.total || 0,
    orders_today: todayOrders,
    live_products: liveProducts,
    low_stock: lowStock,
    cod_pending_total: codPendingAgg[0]?.total || 0,
    cod_pending_count: codPendingAgg[0]?.count || 0,
  });
});

module.exports = router;
