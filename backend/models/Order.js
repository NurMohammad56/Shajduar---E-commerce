const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variant_id: { type: mongoose.Schema.Types.ObjectId, default: null },
    name_snapshot: { type: String, required: true },
    price_snapshot: { type: Number, required: true },
    size: { type: String, default: '' },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // human-facing order id e.g. SHJ-20260822-0001
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null for guest checkout
    items: { type: [orderItemSchema], required: true, validate: (v) => v.length > 0 },

    subtotal: { type: Number, required: true },
    shipping: { type: Number, required: true },
    cod_fee: { type: Number, default: 0 },
    total: { type: Number, required: true },

    zone: { type: String, enum: ['Inside Dhaka', 'Outside Dhaka'], required: true },
    payment_method: { type: String, enum: ['bKash', 'Nagad', 'Card', 'Cash on delivery'], required: true },
    payment_ref: { type: String, default: '' }, // gateway transaction id
    payment_status: {
      type: String,
      enum: ['pending', 'pending_confirmation', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },

    status: {
      type: String,
      enum: ['pending_confirmation', 'confirmed', 'processing', 'in_transit', 'delivered', 'cancelled'],
      default: 'pending_confirmation',
    },

    address_json: {
      name: String,
      phone: String,
      line1: String,
      city: String,
      landmark: String,
    },

    tracking: {
      courier: { type: String, default: '' }, // Pathao / Steadfast / RedX
      tracking_id: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
