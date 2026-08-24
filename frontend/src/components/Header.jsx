import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import MegaMenu from './MegaMenu';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLang } from '../context/LangContext';

const NAV_ITEMS = [
  { label: 'Jewellery', mega: true },
  { label: 'Bags', to: '/category/bags', muted: true },
  { label: 'Beauty', to: '/category/beauty', muted: true },
  { label: 'Bridal', to: '/category/bridal-sets' },
  { label: 'New In', to: '/category/earrings?sort=new' },
  { label: 'Our Story', to: '/story' },
  { label: 'Sale', to: '/search?q=sale', accent: true },
];

export default function Header() {
  const [megaOpen, setMegaOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef(null);
  const navigate = useNavigate();
  const { bagCount } = useCart();
  const { count: savedCount } = useWishlist();
  const { lang, setLang } = useLang();

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data));
    api.get('/attributes?group=material').then((r) => setMaterials(r.data));
    api.get('/attributes?group=occasion').then((r) => setOccasions(r.data));
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') setMegaOpen(false);
    }
    function onClick(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) setMegaOpen(false);
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  return (
    <header ref={headerRef} className="relative bg-bone border-b border-line">
      {/* Desktop */}
      <div className="hidden md:flex items-center justify-between px-14 py-[22px]">
        <Link to="/" className="flex items-baseline gap-[10px]">
          <span className="font-display font-bold text-[26px] tracking-[-0.02em] text-ink">SHAJDUAR</span>
          <span className="text-[10px] tracking-[0.28em] uppercase text-muted">DHAKA</span>
        </Link>

        <nav className="flex items-center gap-7">
          {NAV_ITEMS.map((item) =>
            item.mega ? (
              <button
                key={item.label}
                onClick={() => setMegaOpen((o) => !o)}
                className={`text-[13px] font-medium tracking-[0.06em] uppercase pb-1 border-b-2 transition-shajduar ${
                  megaOpen ? 'border-terracotta text-terracotta' : 'border-transparent hover:text-terracotta'
                }`}
              >
                Jewellery ▾
              </button>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className={`text-[13px] font-medium tracking-[0.06em] uppercase transition-shajduar hover:text-terracotta ${
                  item.muted ? 'text-muted' : item.accent ? 'text-terracotta' : 'text-ink'
                }`}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-4.5">
          <div className="flex border border-border-input rounded-pill p-[3px] text-[11px] uppercase">
            {['en', 'bn'].map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-2 py-1 rounded-pill transition-shajduar ${
                  lang === l ? 'bg-ink text-bone' : 'text-muted'
                }`}
              >
                {l === 'en' ? 'EN' : 'বাং'}
              </button>
            ))}
          </div>
          <button onClick={() => navigate('/search')} className="text-[13px] hover:text-terracotta transition-shajduar" aria-label="Search">
            ⌕
          </button>
          <Link to="/wishlist" className="text-[13px] hover:text-terracotta transition-shajduar">
            Saved ({savedCount})
          </Link>
          <Link
            to="/cart"
            className="bg-ink text-bone rounded-pill px-4 py-[9px] text-[13px] font-medium hover:bg-terracotta transition-shajduar"
          >
            Bag ({String(bagCount).padStart(2, '0')})
          </Link>
        </div>

        {megaOpen && (
          <MegaMenu
            categories={categories}
            materials={materials}
            occasions={occasions}
            onClose={() => setMegaOpen(false)}
          />
        )}
      </div>

      {/* Mobile */}
      <div className="flex md:hidden items-center justify-between px-[18px] py-3">
        <button onClick={() => setMobileOpen((o) => !o)} className="text-[20px]" aria-label="Menu">
          ☰
        </button>
        <Link to="/" className="font-display font-bold text-[18px]">
          SHAJDUAR
        </Link>
        <div className="flex items-center gap-3 text-[12px]">
          <button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}>{lang === 'en' ? 'বাং' : 'EN'}</button>
          <Link to="/cart" className="bg-ink text-bone rounded-pill px-3 py-1">
            Bag {bagCount}
          </Link>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-paper border-b border-line shadow-mega z-40 px-5 py-4 flex flex-col gap-3">
          {categories
            .filter((c) => c.status !== 'hidden')
            .map((c) => (
              <Link key={c._id} to={`/category/${c.slug}`} onClick={() => setMobileOpen(false)} className="text-[14px]">
                {c.name_en}
              </Link>
            ))}
          <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="text-[14px]">
            Saved ({savedCount})
          </Link>
          <Link to="/account" onClick={() => setMobileOpen(false)} className="text-[14px]">
            Account
          </Link>
        </div>
      )}
    </header>
  );
}
