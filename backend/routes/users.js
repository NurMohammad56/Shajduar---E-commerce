const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.put('/profile', protect, async (req, res) => {
  const { name, email } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { ...(name && { name }), ...(email && { email }) },
    { new: true, runValidators: true }
  );
  res.json(user);
});

router.get('/addresses', protect, async (req, res) => {
  res.json(req.user.addresses);
});

router.post('/addresses', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.is_default) {
    user.addresses.forEach((a) => (a.is_default = false));
  }
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json(user.addresses);
});

router.put('/addresses/:addressId', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) return res.status(404).json({ message: 'Address not found' });
  if (req.body.is_default) user.addresses.forEach((a) => (a.is_default = false));
  Object.assign(address, req.body);
  await user.save();
  res.json(user.addresses);
});

router.delete('/addresses/:addressId', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.id(req.params.addressId)?.deleteOne();
  await user.save();
  res.status(204).send();
});

module.exports = router;
