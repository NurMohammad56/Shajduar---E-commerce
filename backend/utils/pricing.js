const Setting = require('../models/Setting');

const DEFAULTS = {
  free_delivery_threshold: Number(process.env.FREE_DELIVERY_THRESHOLD || 3000),
  dhaka_fee: Number(process.env.DHAKA_DELIVERY_FEE || 60),
  outside_fee: Number(process.env.OUTSIDE_DHAKA_DELIVERY_FEE || 120),
  cod_fee: Number(process.env.COD_HANDLING_FEE || 50),
};

async function getSettings() {
  const rows = await Setting.find({ key: { $in: Object.keys(DEFAULTS) } }).lean();
  const map = { ...DEFAULTS };
  rows.forEach((r) => {
    map[r.key] = r.value;
  });
  return map;
}

/**
 * subtotal  = Σ (unit price × qty)
 * shipping  = subtotal >= threshold ? 0 : zone === 'Inside Dhaka' ? dhaka_fee : outside_fee
 * codFee    = method === 'Cash on delivery' ? cod_fee : 0
 * total     = subtotal + shipping + codFee     // VAT is inclusive in listed prices
 */
async function computeOrderTotals({ items, zone, paymentMethod }) {
  const settings = await getSettings();

  const subtotal = items.reduce((sum, item) => sum + item.price_snapshot * item.qty, 0);

  const shipping =
    subtotal >= settings.free_delivery_threshold
      ? 0
      : zone === 'Inside Dhaka'
      ? settings.dhaka_fee
      : settings.outside_fee;

  const cod_fee = paymentMethod === 'Cash on delivery' ? settings.cod_fee : 0;

  const total = subtotal + shipping + cod_fee;

  return { subtotal, shipping, cod_fee, total, settings };
}

module.exports = { getSettings, computeOrderTotals, DEFAULTS };
