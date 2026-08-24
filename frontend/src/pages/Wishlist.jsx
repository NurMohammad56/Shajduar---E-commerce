import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import ImageSlot from '../components/ImageSlot';
import { formatBDT } from '../utils/format';

export default function Wishlist() {
  const { items, toggle, count } = useWishlist();
  const { addLine } = useCart();

  if (count === 0) {
    return (
      <div className="px-6 md:px-14 py-24 text-center">
        <h1 className="font-display font-semibold text-[28px] mb-3">Saved pieces</h1>
        <p className="text-muted mb-6">Nothing saved yet — tap the heart on any piece to keep it here.</p>
        <Link to="/category/earrings" className="bg-ink text-white px-8 py-3 text-[13px] tracking-[0.1em] uppercase">
          Browse the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 md:px-14 py-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-semibold text-[28px] md:text-[36px] uppercase tracking-[-0.03em]">
            Saved pieces
          </h1>
          <p className="text-[13px] text-muted mt-1">{count} saved · we'll email you if the price drops or stock runs low.</p>
        </div>
        <Link to="/category/earrings" className="border border-ink px-6 py-3 text-[12px] tracking-[0.14em] uppercase text-center hover:bg-ink hover:text-white transition-shajduar">
          Keep shopping
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((p) => (
          <div key={p._id} className="bg-paper p-[14px] pb-[18px] flex flex-col gap-3">
            <div className="relative aspect-square bg-shell">
              <Link to={`/product/${p.slug}`}>
                <ImageSlot label={p.name_en} className="w-full h-full" />
              </Link>
              <button
                onClick={() => toggle(p)}
                className="absolute top-2 right-2 w-[30px] h-[30px] rounded-full bg-white/90 flex items-center justify-center text-terracotta text-[13px]"
              >
                ♥
              </button>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted">{p.category?.name_en}</div>
              <div className="text-[15px] font-semibold">{p.name_en}</div>
              <div className="text-[12px] text-muted">{p.purity}</div>
            </div>
            <div className="font-display font-semibold text-[17px]">{formatBDT(p.price)}</div>
            <button
              onClick={() => addLine(p)}
              className="w-full bg-ink text-white text-[12px] tracking-[0.14em] uppercase py-3 hover:bg-terracotta transition-shajduar"
            >
              Add to bag
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
