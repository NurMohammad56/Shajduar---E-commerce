const mongoose = require('mongoose');

// Variant and Media are modelled as sub-documents on Product (they never need
// to be queried independently), which keeps catalogue reads to one round trip.
const variantSchema = new mongoose.Schema(
  {
    size: { type: String, default: '' }, // e.g. ring size, bangle size — '' when not applicable
    stock_qty: { type: Number, default: 0, min: 0 },
    weight_override: { type: Number, default: null }, // grams, overrides Product.gross_weight_g if set
  },
  { _id: true }
);

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    alt: { type: String, default: '' },
    sort_order: { type: Number, default: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name_en: { type: String, required: true, trim: true },
    name_bn: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    attributes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Attribute' }],

    description_en: { type: String, default: '' },
    description_bn: { type: String, default: '' },

    price: { type: Number, required: true, min: 0 }, // BDT, VAT-inclusive
    compare_at_price: { type: Number, default: null }, // "was" price, for discount badge

    making_charge: { type: Number, default: 0 }, // BDT
    gross_weight_g: { type: Number, default: 0 },
    purity: { type: String, default: '' }, // e.g. "22K", "18K", "925 Silver"
    stone_detail: { type: String, default: '' },

    badge: { type: String, enum: ['none', 'new', 'bestseller', 'limited', 'gift_set'], default: 'none' },
    status: { type: String, enum: ['live', 'draft', 'out_of_stock', 'archived'], default: 'draft', index: true },

    variants: { type: [variantSchema], default: [] },
    media: { type: [mediaSchema], default: [] },

    rating_avg: { type: Number, default: 0 },
    rating_count: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name_en: 'text', name_bn: 'text', description_en: 'text', purity: 'text' });
productSchema.index({ status: 1, category: 1, price: 1 });

// Total stock across variants (0 stock => effectively out of stock even if status is 'live')
productSchema.virtual('total_stock').get(function () {
  if (!this.variants || this.variants.length === 0) return null; // not size-tracked
  return this.variants.reduce((sum, v) => sum + (v.stock_qty || 0), 0);
});
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
