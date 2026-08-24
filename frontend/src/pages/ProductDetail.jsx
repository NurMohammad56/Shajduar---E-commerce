import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import ImageSlot from '../components/ImageSlot';
import { formatBDT } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [gal, setGal] = useState(0);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState('');
  const { addLine } = useCart();
  const { savedIds, toggle } = useWishlist();

  useEffect(() => {
    setProduct(null);
    api.get(`/products/${slug}`).then((r) => {
      setProduct(r.data);
      setSize(r.data.variants?.[0]?.size || '');
    });
  }, [slug]);

  if (!product) return <div className="px-14 py-24 text-center text-muted">Loading…</div>;

  const saved = savedIds.includes(product._id);
  const variant = product.variants?.find((v) => v.size === size);
  const thumbs = [1, 2, 3, 4];

  function handleAdd() {
    addLine(product, variant?._id || null, qty);
  }

  return (
    <div className="px-6 md:px-14 py-8 pb-28 md:pb-16">
      <div className="text-[12px] text-muted mb-6">
        Home / {product.category?.name_en} / <span className="text-ink">{product.name_en}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Gallery */}
        <div>
          <ImageSlot label={product.name_en} ratio="4/5" className="w-full mb-3" />
          <div className="hidden md:grid grid-cols-4 gap-3">
            {thumbs.map((i) => (
              <button
                key={i}
                onClick={() => setGal(i)}
                className={`border ${gal === i ? 'border-ink' : 'border-line'}`}
              >
                <ImageSlot label={`Angle ${i}`} ratio="1/1" />
              </button>
            ))}
          </div>
          <div className="flex md:hidden gap-1 mt-3 justify-center">
            {thumbs.map((i) => (
              <span key={i} className={`h-[3px] w-[22px] ${gal === i ? 'bg-ink' : 'bg-line'}`} />
            ))}
          </div>
        </div>

        {/* Buy box */}
        <div className="flex flex-col gap-4">
          <div className="text-[10px] tracking-[0.18em] uppercase text-muted">{product.category?.name_en}</div>
          <h1 className="font-display font-semibold text-[28px] md:text-[44px] tracking-[-0.03em] leading-[1.04]">
            {product.name_en}
          </h1>
          <div className="flex items-baseline gap-3">
            <span className="font-display font-semibold text-[26px] md:text-[34px]">{formatBDT(product.price)}</span>
            {product.compare_at_price > product.price && (
              <span className="text-[14px] text-faint line-through">{formatBDT(product.compare_at_price)}</span>
            )}
          </div>

          <p className="text-[14px] text-muted-2 leading-[1.8]">{product.description_en}</p>

          {/* Spec grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px] border-t border-b border-line py-4 my-2">
            <Spec label="Purity" value={product.purity} />
            <Spec label="Gross weight" value={`${product.gross_weight_g} g`} />
            <Spec label="Making charge" value={formatBDT(product.making_charge)} />
            <Spec label="SKU" value={product.sku} />
          </div>

          {product.variants?.length > 1 && (
            <div>
              <div className="text-[12px] uppercase tracking-[0.1em] text-muted mb-2">Size</div>
              <div className="flex gap-2 flex-wrap">
                {product.variants.map((v) => (
                  <button
                    key={v._id}
                    onClick={() => setSize(v.size)}
                    className={`px-4 py-2 text-[13px] border ${
                      size === v.size ? 'bg-ink text-white border-ink' : 'border-border-input'
                    }`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center border border-border-input">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 text-[16px]">
                −
              </button>
              <span className="w-10 text-center text-[14px]">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="w-10 h-10 text-[16px]">
                +
              </button>
            </div>
            <button
              onClick={() => toggle(product)}
              className="w-12 h-12 border border-border-input flex items-center justify-center text-[16px]"
              style={{ color: saved ? '#C4623C' : '#5C544C' }}
            >
              {saved ? '♥' : '♡'}
            </button>
          </div>

          {/* Desktop buy button */}
          <button
            onClick={handleAdd}
            className="hidden md:block w-full bg-ink text-white text-[13px] tracking-[0.16em] uppercase py-4 hover:bg-terracotta transition-shajduar mt-2"
          >
            Add to bag · {formatBDT(product.price * qty)}
          </button>

          <a
            href={`https://wa.me/8801XXXXXXXXX?text=${encodeURIComponent(`I'm interested in ${product.name_en} — ${window.location.href}`)}`}
            className="text-[13px] underline text-muted-2 hover:text-terracotta mt-1"
          >
            Ask about this piece on WhatsApp →
          </a>

          <div className="text-[12px] text-muted mt-4 leading-relaxed">
            7-day exchange on unworn pieces · Free polish for life at our Gulshan studio.
          </div>
        </div>
      </div>

      {/* Mobile sticky bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-bone border-t border-line px-[18px] py-[14px] flex gap-3 z-30">
        <button
          onClick={() => toggle(product)}
          className="w-[52px] h-[52px] border border-border-input flex items-center justify-center text-[18px] flex-shrink-0"
          style={{ color: saved ? '#C4623C' : '#5C544C' }}
        >
          {saved ? '♥' : '♡'}
        </button>
        <button onClick={handleAdd} className="flex-1 bg-ink text-white text-[13px] uppercase tracking-[0.1em]">
          Add to bag · {formatBDT(product.price * qty)}
        </button>
      </div>
    </div>
  );
}

function Spec({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
