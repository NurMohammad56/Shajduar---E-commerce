const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
  return transporter;
}

function formatBDT(amount) {
  return `\u09F3${Number(amount).toLocaleString('en-US')}`;
}

async function sendMail({ to, subject, html, text }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.warn(`[mailer] SMTP not configured — skipping email "${subject}" to ${to}`);
    return { skipped: true };
  }
  try {
    const info = await getTransporter().sendMail({
      from: process.env.MAIL_FROM || '"Shajduar" <orders@shajduar.com>',
      to,
      subject,
      html,
      text,
    });
    return info;
  } catch (err) {
    console.error('[mailer] send failed:', err.message);
    return { error: err.message };
  }
}

function orderConfirmationHtml(order) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;">${i.name_snapshot}${i.size ? ` (${i.size})` : ''} × ${i.qty}</td><td style="padding:8px 0;text-align:right;">${formatBDT(
          i.price_snapshot * i.qty
        )}</td></tr>`
    )
    .join('');

  return `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1E1A17;">
    <div style="background:#2E211B;color:#F2F0EC;padding:18px 24px;font-size:20px;letter-spacing:.02em;">SHAJDUAR</div>
    <div style="padding:28px 24px;">
      <h2 style="margin:0 0 6px;">Thank you for your order</h2>
      <p style="color:#5C544C;margin:0 0 20px;">Order <strong>${order.code}</strong> has been received and is ${order.status.replace(/_/g, ' ')}.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${rows}
        <tr><td style="padding:8px 0;border-top:1px solid #DFDAD2;">Subtotal</td><td style="padding:8px 0;border-top:1px solid #DFDAD2;text-align:right;">${formatBDT(order.subtotal)}</td></tr>
        <tr><td style="padding:4px 0;">Delivery (${order.zone})</td><td style="padding:4px 0;text-align:right;">${order.shipping === 0 ? 'Free' : formatBDT(order.shipping)}</td></tr>
        ${order.cod_fee ? `<tr><td style="padding:4px 0;">COD handling fee</td><td style="padding:4px 0;text-align:right;">${formatBDT(order.cod_fee)}</td></tr>` : ''}
        <tr><td style="padding:12px 0;font-weight:bold;border-top:1px solid #1E1A17;">Total</td><td style="padding:12px 0;font-weight:bold;text-align:right;border-top:1px solid #1E1A17;">${formatBDT(order.total)}</td></tr>
      </table>
      <p style="color:#5C544C;font-size:13px;margin-top:24px;">Payment method: ${order.payment_method}. We'll message you on WhatsApp/SMS with delivery updates.</p>
    </div>
  </div>`;
}

module.exports = { sendMail, orderConfirmationHtml, formatBDT };
