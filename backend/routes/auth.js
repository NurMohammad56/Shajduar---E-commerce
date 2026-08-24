const express = require('express');
const crypto = require('crypto');
const validator = require('validator');
const User = require('../models/User');
const { signToken, protect } = require('../middleware/auth');
const { sendMail } = require('../utils/mailer');

const router = express.Router();

const cookieOpts = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000,
});

router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;
    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'Name, phone and password are required' });
    }
    if (email && !validator.isEmail(email)) {
      return res.status(400).json({ message: 'Invalid email address' });
    }

    const existing = await User.findOne({ phone });
    if (existing) return res.status(409).json({ message: 'An account with this phone number already exists' });

    const user = await User.create({ name, phone, email, password_hash: password });
    const token = signToken(user);
    res.cookie(process.env.COOKIE_NAME || 'shajduar_token', token, cookieOpts());
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, phone: user.phone, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return res.status(400).json({ message: 'Phone and password are required' });

    const user = await User.findOne({ phone }).select('+password_hash');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid phone or password' });
    }

    const token = signToken(user);
    res.cookie(process.env.COOKIE_NAME || 'shajduar_token', token, cookieOpts());
    res.json({
      token,
      user: { id: user._id, name: user.name, phone: user.phone, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie(process.env.COOKIE_NAME || 'shajduar_token');
  res.json({ message: 'Logged out' });
});

router.get('/me', protect, async (req, res) => {
  res.json({
    id: req.user._id,
    name: req.user.name,
    phone: req.user.phone,
    email: req.user.email,
    role: req.user.role,
    loyalty_credit: req.user.loyalty_credit,
    addresses: req.user.addresses,
  });
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  // Always respond the same way to avoid leaking which emails are registered.
  if (!user) return res.json({ message: 'If that account exists, a reset link has been sent.' });

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  await sendMail({
    to: user.email,
    subject: 'Reset your Shajduar password',
    html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 30 minutes.</p>`,
  });

  res.json({ message: 'If that account exists, a reset link has been sent.' });
});

router.post('/reset-password/:token', async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    reset_token_hash: hashed,
    reset_token_expires: { $gt: Date.now() },
  }).select('+reset_token_hash +reset_token_expires');

  if (!user) return res.status(400).json({ message: 'Token is invalid or has expired' });

  user.password_hash = req.body.password;
  user.reset_token_hash = undefined;
  user.reset_token_expires = undefined;
  await user.save();

  res.json({ message: 'Password reset successful. Please log in.' });
});

module.exports = router;
