const mongoose = require('mongoose');

// Self-referencing tree so new top-level lines (Bags, Beauty, ...) require
// zero template changes in nav / mega menu / filters / admin picker.
const categorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name_en: { type: String, required: true, trim: true },
    name_bn: { type: String, required: true, trim: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    sort_order: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'coming_soon', 'hidden'], default: 'active' },
    image_url: { type: String, default: '' },
    // Denormalised cache, recomputed whenever products change category.
    product_count: { type: Number, default: 0 },
  },
  { timestamps: true }
);

categorySchema.index({ parent: 1, sort_order: 1 });

module.exports = mongoose.model('Category', categorySchema);
