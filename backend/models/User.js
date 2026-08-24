const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const addressSchema = new mongoose.Schema(
  {
    is_default: { type: Boolean, default: false },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true }, // house / road / area
    city: { type: String, required: true },
    landmark: { type: String, default: '' },
    zone: { type: String, enum: ['Inside Dhaka', 'Outside Dhaka'], default: 'Inside Dhaka' },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    password_hash: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    loyalty_credit: { type: Number, default: 0 },
    addresses: { type: [addressSchema], default: [] },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

    // password reset
    reset_token_hash: { type: String, select: false },
    reset_token_expires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password_hash')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password_hash = await bcrypt.hash(this.password_hash, salt);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password_hash);
};

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.reset_token_hash = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.reset_token_expires = Date.now() + 30 * 60 * 1000; // 30 min
  return resetToken;
};

module.exports = mongoose.model('User', userSchema);
