import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import ImageSlot from '../components/ImageSlot';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

const CHIPS = ['All', 'Earrings', 'Necklaces', 'Rings', 'Under ৳3,000'];

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [chip, setChip] = useState('All');
  const [quickView, setQuickView] = useState(null);

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    const params = {};
    if (chip !== 'All' && chip !== 'Under ৳3,000') params.category = chip.toLowerCase();
    if (chip === 'Under ৳3,000') params.maxPrice = 3000;
    api.get('/products/bestsellers', { params: { limit: 8, category: params.category } }).then((r) => {
      let items = r.data;
      if (chip === 'Under ৳3,000') items = items.filter((p) => p.price <= 3000);
      setBestsellers(items);
    });
  }, [chip]);

  return (
    <div>
      {/* Hero */}
      <section className="px-6 md:px-14 pt-8 md:pt-16">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <h1 className="font-display font-semibold uppercase text-[36px] md:text-[76px] leading-[0.96] md:leading-[0.94] tracking-[-0.03em] md:tracking-[-0.035em] max-w-[820px]">
            Heirloom quality,
            <br />
            everyday wear
          </h1>
          <div className="flex items-start gap-4 md:max-w-[210px]">
            <p className="text-[13px] text-muted-2">
              Handcrafted in Dhaka. Hallmarked gold, honest making charge, lifetime polish.
            </p>
            <a
              href="https://wa.me/8801XXXXXXXXX"
              className="flex-shrink-0 w-[74px] h-[74px] rounded-full bg-terracotta hover:bg-ink transition-shajduar flex items-center justify-center text-white text-[24px]"
            >
              ↗
            </a>
          </div>
        </div>

        <div className="border-t border-line-strong my-6 md:my-[26px] mt-[34px]" />

        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr] gap-4 md:h-[430px]">
          <HeroTile label="Padma Collection" chip="New in" className="md:row-span-2" height="330px" />
          <HeroTile label="Ring Stacks" height="330px" />
          <div className="flex flex-col gap-4">
            <HeroTile label="Jhumka Edit" height="262px" />
            <div className="bg-espresso text-bone p-5 h-[150px] flex flex-col justify-center gap-2">
              <div className="text-[11px] tracking-[0.2em] uppercase opacity-70">Order on WhatsApp</div>
              <div className="font-display font-semibold text-[22px]">Ask about making charge</div>
              <a href="https://wa.me/8801XXXXXXXXX" className="text-[13px] underline decoration-white/50 underline-offset-4">
                +880 1XXX · Chat →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section className="px-6 md:px-14 pt-12 md:pt-[72px]">
        <div className="flex items-end justify-between mb-5">
          <h2 className="font-display font-semibold text-[24px] md:text-[34px] tracking-[-0.02em]">SHOP BY CATEGORY</h2>
          <span className="hidden md:block text-[13px] text-muted">Bags, apparel & beauty arriving this winter</span>
        </div>
        <div className="flex md:grid md:grid-cols-7 gap-4 overflow-x-auto md:overflow-visible pb-2">
          {categories
            .filter((c) => c.status !== 'hidden')
            .map((c) => (
              <Link
                key={c._id}
                to={c.status === 'coming_soon' ? '#' : `/category/${c.slug}`}
                className={`flex-shrink-0 w-[110px] md:w-auto flex flex-col items-center gap-2 hover:opacity-[.78] transition-shajduar ${
                  c.status === 'coming_soon' ? 'cursor-default' : ''
                }`}
              >
                <ImageSlot
                  label={c.name_en}
                  className="w-full rounded-arch"
                  ratio="3/4"
                  bg={c.status === 'coming_soon' ? 'shell' : 'clay'}
                />
                <span
                  className={`text-[13px] font-semibold tracking-[0.04em] uppercase ${
                    c.status === 'coming_soon' ? 'text-muted' : ''
                  }`}
                >
                  {c.name_en}
                </span>
                <span className="text-[11px] text-muted">
                  {c.status === 'coming_soon' ? 'Coming soon' : `${c.product_count || '—'} pieces`}
                </span>
              </Link>
            ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="px-6 md:px-14 pt-12 md:pt-[76px]">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-5">
          <h2 className="font-display font-semibold text-[24px] md:text-[34px] tracking-[-0.02em]">BESTSELLERS</h2>
          <div className="flex gap-2 flex-wrap">
            {CHIPS.map((c) => (
              <button
                key={c}
                onClick={() => setChip(c)}
                className={`px-4 py-2 rounded-pill text-[13px] transition-shajduar ${
                  chip === c ? 'bg-ink text-white' : 'border border-border-input text-muted-2'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-[18px]">
          {bestsellers.map((p) => (
            <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
          ))}
        </div>
        <div className="flex justify-center mt-10">
          <Link
            to="/category/earrings"
            className="bg-ink text-white px-9 py-[15px] text-[13px] tracking-[0.1em] uppercase hover:bg-terracotta transition-shajduar"
          >
            See all 240 pieces
          </Link>
        </div>
      </section>

      {/* Trust band */}
      <section className="bg-espresso text-white mt-16 md:mt-[76px] px-6 md:px-14 py-10 md:py-14 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-7">
        {[
          ['BSTI hallmarked', 'Every gold piece comes with a karat certificate and weight slip.'],
          ['Pay your way', 'bKash, Nagad, card, or cash on delivery anywhere in Bangladesh.'],
          ['Dhaka in 24 hrs', '৳60 inside Dhaka, ৳120 outside. Free above ৳3,000.'],
          ['7-day exchange', 'Unworn pieces, original box. Free lifetime polish at our studio.'],
        ].map(([title, body]) => (
          <div key={title} className="border-t border-white/25 pt-[18px]">
            <div className="font-display font-semibold text-[19px] mb-2">{title}</div>
            <p className="text-[13px] leading-[1.55] opacity-70">{body}</p>
          </div>
        ))}
      </section>

      {/* Bridal editorial */}
      <section className="grid grid-cols-1 md:grid-cols-2">
        <ImageSlot label="Bride in holud jewellery" height="360px" className="md:h-[560px]" />
        <div className="bg-sand flex flex-col justify-center gap-5 px-8 md:px-16 py-14">
          <span className="text-[10px] tracking-[0.2em] uppercase text-muted">The Bridal Book</span>
          <h3 className="font-display font-semibold text-[28px] md:text-[46px] leading-[1.02] tracking-[-0.03em] uppercase">
            Built for the
            <br />
            day, kept for
            <br />
            the decades
          </h3>
          <p className="text-[14px] text-muted-3 leading-[1.7] max-w-md">
            From a first fitting to the final polish, our karigars build bridal sets around your family's
            gold — with the making charge quoted upfront, before you commit.
          </p>
          <div className="flex gap-3">
            <button className="bg-ink text-white px-6 py-3 text-[12px] tracking-[0.16em] uppercase hover:bg-terracotta transition-shajduar">
              Book consultation
            </button>
            <Link
              to="/category/bridal-sets"
              className="border border-ink px-6 py-3 text-[12px] tracking-[0.16em] uppercase text-center hover:bg-ink hover:text-white transition-shajduar"
            >
              View lookbook
            </Link>
          </div>
        </div>
      </section>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}

function HeroTile({ label, chip, height, className = '' }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ height }}>
      <ImageSlot label={label} className="w-full h-full" bg="clay" />
      {chip && (
        <span className="absolute top-3 left-3 bg-white text-[11px] tracking-[0.14em] uppercase px-3 py-[6px]">
          {chip}
        </span>
      )}
      <span
        className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white font-display font-semibold text-[16px] tracking-[0.04em]"
        style={{ textShadow: '0 1px 10px rgba(0,0,0,.55)' }}
      >
        {label.toUpperCase()} <span>↗</span>
      </span>
    </div>
  );
}
