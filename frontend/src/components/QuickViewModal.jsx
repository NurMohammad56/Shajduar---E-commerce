import { Link } from 'react-router-dom';
import ImageSlot from './ImageSlot';
import { formatBDT } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function QuickViewModal({ product, onClose }) {
  const { addLine } = useCart();
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(30,26,23,.55)' }}
      onClick={onClose}
    >
      <div className="bg-paper max-w-[820px] w-full grid grid-cols-1 md:grid-cols-2 relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 text-[20px] z-10" aria-label="Close">
          ×
        </button>
        <ImageSlot label={product.name_en} ratio="1/1" className="w-full" />
        <div className="p-8 flex flex-col gap-3">
          <div className="text-[10px] tracking-[0.18em] uppercase text-muted">{product.category?.name_en}</div>
          <h3 className="font-display font-semibold text-[22px]">{product.name_en}</h3>
          <div className="text-[13px] text-muted">{product.purity}</div>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-semibold text-[26px]">{formatBDT(product.price)}</span>
            {product.compare_at_price > product.price && (
              <span className="text-[13px] text-faint line-through">{formatBDT(product.compare_at_price)}</span>
            )}
          </div>
          <p className="text-[13px] text-muted-2">Hallmarked, with a full weight slip and karat certificate included.</p>
          <div className="flex gap-3 mt-2">
            <button
              onClick={() => {
                addLine(product);
                onClose();
              }}
              className="flex-1 bg-ink text-white text-[12px] tracking-[0.16em] uppercase py-3 hover:bg-terracotta transition-shajduar"
            >
              Add to bag
            </button>
            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="flex-1 border border-ink text-center text-[12px] tracking-[0.16em] uppercase py-3 hover:bg-ink hover:text-white transition-shajduar"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
