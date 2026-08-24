import { Link } from 'react-router-dom';
import { useState } from 'react';
import ImageSlot from './ImageSlot';
import { formatBDT } from '../utils/format';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

const BADGE_LABEL = {
  new: 'New',
  bestseller: 'Bestseller',
  limited: 'Limited',
  gift_set: 'Gift set',
};

export default function ProductCard({ product, onQuickView }) {
  const { savedIds, toggle } = useWishlist();
  const { addLine } = useCart();
  const [hover, setHover] = useState(false);

  const saved = savedIds.includes(product._id);
  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(100 - (product.price / product.compare_at_price) * 100)
      : null;

  const badgeText = discount ? `−${discount}%` : BADGE_LABEL[product.badge];
  const badgeAccent = discount || product.badge === 'gift_set';

  return (
    <div
      className="bg-paper flex flex-col gap-3 p-[14px] pb-[18px] transition-shajduar"
      style={{ boxShadow: hover ? '0 18px 40px rgba(30,26,23,.10)' : 'none' }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative aspect-square bg-shell overflow-hidden">
        <Link to={`/product/${product.slug}`}>
          <ImageSlot label={product.name_en} className="w-full h-full" />
        </Link>

        {badgeText && (
          <span
            className={`absolute top-2 left-2 bg-white text-[10px] tracking-[0.14em] uppercase px-[9px] py-[5px] ${
              badgeAccent ? 'text-terracotta' : 'text-ink'
            }`}
          >
            {badgeText}
          </span>
        )}

        <button
          onClick={(e) => {
            e.preventDefault();
            toggle(product);
          }}
          className="absolute top-2 right-2 w-[30px] h-[30px] rounded-full bg-white/90 flex items-center justify-center text-[13px]"
          style={{ color: saved ? '#C4623C' : '#5C544C' }}
          aria-label="Save"
        >
          {saved ? '♥' : '♡'}
        </button>

        <button
          onClick={(e) => {
            e.preventDefault();
            onQuickView?.(product);
          }}
          className="absolute left-[10px] right-[10px] bottom-[10px] bg-ink text-white text-[11px] tracking-[0.16em] uppercase py-[10px] transition-shajduar"
          style={{ opacity: hover ? 1 : 0 }}
        >
          Quick view
        </button>
      </div>

      <div>
        <div className="text-[10px] tracking-[0.18em] uppercase text-muted">{product.category?.name_en}</div>
        <Link to={`/product/${product.slug}`} className="block text-[15px] font-semibold hover:text-terracotta transition-shajduar">
          {product.name_en}
        </Link>
        <div className="text-[12px] text-muted">{product.purity}</div>
      </div>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-baseline gap-2">
          <span className="font-display font-semibold text-[17px]">{formatBDT(product.price)}</span>
          {product.compare_at_price > product.price && (
            <span className="text-[12px] text-faint line-through">{formatBDT(product.compare_at_price)}</span>
          )}
        </div>
        {product.rating_count > 20 ? (
          <span className="text-[11px] text-muted-2">
            ★ {product.rating_avg?.toFixed(1)} ({product.rating_count})
          </span>
        ) : (
          <button
            onClick={() => addLine(product)}
            className="text-[11px] tracking-[0.12em] uppercase border-b border-ink hover:text-terracotta hover:border-terracotta transition-shajduar"
          >
            Add
          </button>
        )}
      </div>
    </div>
  );
}
