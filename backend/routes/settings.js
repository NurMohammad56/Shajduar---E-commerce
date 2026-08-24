const express = require('express');
const Setting = require('../models/Setting');
const { protect, restrictTo } = require('../middleware/auth');
const { getSettings } = require('../utils/pricing');

const router = express.Router();

router.get('/', async (req, res) => {
  res.json(await getSettings());
});

router.put('/', protect, restrictTo('admin'), async (req, res) => {
  const updates = req.body; // { free_delivery_threshold, dhaka_fee, outside_fee, cod_fee }
  const ops = Object.entries(updates).map(([key, value]) =>
    Setting.findOneAndUpdate({ key }, { key, value }, { upsert: true, new: true })
  );
  await Promise.all(ops);
  res.json(await getSettings());
});

module.exports = router;
