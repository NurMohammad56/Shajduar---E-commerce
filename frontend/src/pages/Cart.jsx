import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ImageSlot from '../components/ImageSlot';
import { formatBDT } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const PAYMENT_OPTIONS = [
  { id: 'bKash', label: 'bKash', sub: 'Send money · instant' },
  { id: 'Nagad', label: 'Nagad', sub: 'Send money · instant' },
  { id: 'Card', label: 'Card', sub: 'Visa · Mastercard' },
  { id: 'Cash on delivery', label: 'Cash on delivery', sub: '৳50 handling fee' },
];

export default function Cart() {
  const { lines, setQty, removeLine, zone, setZone, paymentMethod, setPaymentMethod, quote, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: '',
    landmark: '',
    email: user?.email || '',
  });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [promo, setPromo] = useState('');

  async function placeOrder() {
    setError('');
    if (!address.name || !address.phone || !address.line1 || !address.city) {
      setError('Please fill in your name, mobile number, address, and city.');
      return;
    }
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        lines: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty })),
        zone,
        paymentMethod,
        address,
      });
      clearCart();
      navigate(`/order-confirmed/${data.code}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="px-6 md:px-14 py-24 text-center">
        <h1 className="font-display font-semibold text-[28px] mb-3">Your bag is empty</h1>
        <p className="text-muted mb-6">Browse the collection and find something to love.</p>
        <a href="/category/earrings" className="bg-ink text-white px-8 py-3 text-[13px] tracking-[0.1em] uppercase">
          Keep shopping
        </a>
      </div>
    );
  }

  return (
    <div className="px-6 md:px-14 py-8 grid grid-cols-1 md:grid-cols-[1fr_400px] gap-10">
      <div>
        <h1 className="font-display font-semibold text-[28px] md:text-[36px] tracking-[-0.03em] mb-6">YOUR BAG</h1>

        <div className="flex flex-col gap-4 mb-8">
          {lines.map((line) => {
            const quoteItem = quote.items.find(
              (i) => String(i.productId) === line.productId && (i.size || '') === ''
            );
            return (
              <div key={`${line.productId}-${line.variantId}`} className="flex gap-4 bg-paper p-3 items-center">
                <ImageSlot label={line.name} className="w-[76px] h-[76px] flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-[14px] font-semibold">{line.name}</div>
                  {line.variantId && <div className="text-[12px] text-muted">{quoteItem?.size}</div>}
                  <div className="text-[13px] text-muted-2 mt-1">{formatBDT(line.price)}</div>
                </div>
                <div className="flex items-center border border-border-input">
                  <button onClick={() => setQty(line.productId, line.variantId, line.qty - 1)} className="w-8 h-8">
                    −
                  </button>
                  <span className="w-8 text-center text-[13px]">{line.qty}</span>
                  <button onClick={() => setQty(line.productId, line.variantId, line.qty + 1)} className="w-8 h-8">
                    +
                  </button>
                </div>
                <button
                  onClick={() => removeLine(line.productId, line.variantId)}
                  className="text-[12px] text-muted hover:text-terracotta"
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>

        {/* Delivery */}
        <h2 className="font-display font-semibold text-[22px] uppercase mb-4">Delivery</h2>
        <div className="flex gap-3 mb-5">
          {['Inside Dhaka', 'Outside Dhaka'].map((z) => (
            <button
              key={z}
              onClick={() => setZone(z)}
              className={`flex-1 md:flex-none px-5 py-3 text-[13px] border ${
                zone === z ? 'bg-ink text-white border-ink' : 'border-line'
              }`}
            >
              {z}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
          <Field label="Full name" value={address.name} onChange={(v) => setAddress({ ...address, name: v })} />
          <Field label="Mobile (01XXXXXXXXX)" value={address.phone} onChange={(v) => setAddress({ ...address, phone: v })} />
          <Field
            label="House / road / area"
            value={address.line1}
            onChange={(v) => setAddress({ ...address, line1: v })}
            full
          />
          <Field label="City / district" value={address.city} onChange={(v) => setAddress({ ...address, city: v })} />
          <Field label="Landmark (optional)" value={address.landmark} onChange={(v) => setAddress({ ...address, landmark: v })} />
          <Field label="Email (for confirmation)" value={address.email} onChange={(v) => setAddress({ ...address, email: v })} full />
        </div>

        {/* Payment */}
        <h2 className="font-display font-semibold text-[22px] uppercase mb-4">Payment</h2>
        <div className="grid grid-cols-2 gap-3">
          {PAYMENT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setPaymentMethod(opt.id)}
              className={`text-left p-4 border flex items-center gap-3 ${
                paymentMethod === opt.id ? 'border-ink bg-paper' : 'border-line'
              }`}
            >
              <span
                className="w-4 h-4 rounded-full border flex-shrink-0"
                style={{
                  borderColor: paymentMethod === opt.id ? '#1E1A17' : '#DFDAD2',
                  background: paymentMethod === opt.id ? 'radial-gradient(#C4623C 40%, transparent 42%)' : 'transparent',
                }}
              />
              <div>
                <div className="text-[14px] font-medium">{opt.label}</div>
                <div className="text-[12px] text-muted">{opt.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Order summary */}
      <div className="bg-paper p-8 flex flex-col gap-4 sticky top-5 self-start">
        <h2 className="font-display font-semibold text-[20px] uppercase">Order summary</h2>
        <SummaryRow label="Subtotal" value={formatBDT(quote.subtotal)} />
        <SummaryRow label={`Delivery (${zone})`} value={quote.shipping === 0 ? 'Free' : formatBDT(quote.shipping)} />
        {quote.cod_fee > 0 && <SummaryRow label="COD handling fee" value={formatBDT(quote.cod_fee)} />}
        <SummaryRow label="VAT" value="Included" />

        <div className="flex gap-2">
          <input
            value={promo}
            onChange={(e) => setPromo(e.target.value)}
            placeholder="Promo code"
            className="flex-1 bg-sand px-3 py-2 text-[13px] outline-none"
          />
          <button className="bg-sand px-4 text-[12px] uppercase tracking-[0.1em]">Apply</button>
        </div>

        <div className="border-t border-line pt-4 flex items-center justify-between">
          <span className="text-[13px] tracking-[0.16em] uppercase">Total</span>
          <span className="font-display font-semibold text-[28px]">{formatBDT(quote.total)}</span>
        </div>

        {error && <div className="text-terracotta text-[13px]">{error}</div>}

        <button
          onClick={placeOrder}
          disabled={placing}
          className="w-full bg-ink text-white py-4 text-[13px] tracking-[0.14em] uppercase hover:bg-terracotta transition-shajduar disabled:opacity-60"
        >
          {placing ? 'Placing order…' : `Place order · ${paymentMethod}`}
        </button>

        <p className="text-[12px] text-muted">
          Free delivery above ৳3,000. Cash on delivery available nationwide; ৳50 handling fee applies.
        </p>

        <div className="border-t border-line pt-3 flex gap-2 flex-wrap">
          {['bKash', 'Nagad', 'Visa', 'Mastercard', 'COD'].map((chip) => (
            <span key={chip} className="border border-border-input rounded px-[10px] py-[5px] text-[12px]">
              {chip}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, full }) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="block text-[11px] uppercase tracking-[0.08em] text-muted mb-1">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-line bg-paper px-4 py-[14px] text-[14px] outline-none focus:border-ink"
      />
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between text-[14px]">
      <span className="text-muted-2">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
