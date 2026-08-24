const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'slug name_en name_bn' },
  });
  res.json(user.wishlist);
});

router.post('/:productId', protect, async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  await User.findByIdAndUpdate(req.user._id, { $addToSet: { wishlist: product._id } });
  res.status(201).json({ message: 'Added to wishlist' });
});

router.delete('/:productId', protect, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $pull: { wishlist: req.params.productId } });
  res.status(204).send();
});

// Merge a guest's localStorage wishlist (array of product ids) into the account on login.
router.post('/merge', protect, async (req, res) => {
  const { productIds = [] } = req.body;
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { wishlist: { $each: productIds } } });
  const user = await User.findById(req.user._id).populate('wishlist');
  res.json(user.wishlist);
});

module.exports = router;
