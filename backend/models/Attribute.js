const mongoose = require('mongoose');

const attributeSchema = new mongoose.Schema(
  {
    group: { type: String, enum: ['material', 'occasion', 'karat'], required: true, index: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    name_en: { type: String, required: true },
    name_bn: { type: String, required: true },
    sort_order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

attributeSchema.index({ group: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model('Attribute', attributeSchema);
