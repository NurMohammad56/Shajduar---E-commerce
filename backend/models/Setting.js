const mongoose = require('mongoose');

// Simple key/value settings store so pricing rules (free-delivery threshold,
// zone fees, COD fee) are configurable, not hardcoded constants.
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Setting', settingSchema);
