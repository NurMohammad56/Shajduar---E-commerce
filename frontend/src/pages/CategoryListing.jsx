import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import api from '../api/client';
import ImageSlot from '../components/ImageSlot';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

const CATEGORY_FILTERS = ['Earrings', 'Necklaces', 'Rings', 'Bangles & Bracelets', 'Nose Pins', 'Bridal Sets'];
const MATERIAL_FILTERS = ['22K Gold', '18K Gold', 'Gold Plated', 'Sterling Silver', 'Kundan & Polki', 'Freshwater Pearl'];
const OCCASION_FILTERS = ['Everyday', 'Eid Edit', 'Bridal & Holud', 'Gifting'];

export default function CategoryListing() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState(null);
  const [quickView, setQuickView] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const materials = searchParams.getAll('material');
  const occasions = searchParams.getAll('occasion');
  const sort = searchParams.get('sort') || 'newest';

  useEffect(() => {
    api.get(`/categories/${slug}`).then((r) => setCategory(r.data)).catch(() => setCategory(null));
  }, [slug]);

  const fetchProducts = useCallback(() => {
    const params = { category: slug, sort };
    if (materials.length) params.material = materials.join(',');
    if (occasions.length) params.occasion = occasions.join(',');
    api.get('/products', { params }).then((r) => {
      setProducts(r.data.items);
      setTotal(r.data.total);
    });
  }, [slug, sort, materials.join(','), occasions.join(',')]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function toggleParam(key, value) {
    const next = new URLSearchParams(searchParams);
    const values = next.getAll(key);
    if (values.includes(value)) {
      next.delete(key);
      values.filter((v) => v !== value).forEach((v) => next.append(key, v));
    } else {
      next.append(key, value);
    }
    setSearchParams(next);
  }

  function clearAll() {
    setSearchParams({});
  }

  const materialSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  return (
    <div>
      <div className="px-6 md:px-14 pt-6 text-[12px] text-muted">
        Home / Jewellery / <span className="text-ink">{category?.name_en || slug}</span>
      </div>

      <div className="px-6 md:px-14 pt-5 flex flex-col md:flex-row justify-between gap-6">
        <div>
          <h1 className="font-display font-semibold text-[28px] md:text-[52px] tracking-[-0.03em] uppercase">
            {category?.name_en || 'The Jewellery Edit'}
          </h1>
          <p className="text-[14px] text-muted-2 leading-[1.7] max-w-[560px] mt-2">
            Hallmarked pieces, honest making charges, and a 7-day exchange on everything unworn.
          </p>
        </div>
        <ImageSlot label="Edit banner" className="hidden md:block flex-shrink-0" ratio="320/140" />
      </div>

      <div className="md:hidden px-6 pt-4 flex gap-3">
        <button
          onClick={() => setMobileFiltersOpen((o) => !o)}
          className="flex-1 border border-border-input py-2 text-[12px] tracking-[0.1em] uppercase"
        >
          Filter
        </button>
        <button className="flex-1 border border-border-input py-2 text-[12px] tracking-[0.1em] uppercase">Sort</button>
      </div>

      <div className="px-6 md:px-14 pt-8 grid grid-cols-1 md:grid-cols-[250px_1fr] gap-10">
        {/* Sidebar */}
        <aside className={`flex-col gap-6 sticky top-5 self-start ${mobileFiltersOpen ? 'flex' : 'hidden md:flex'}`}>
          <div className="flex items-center justify-between">
            <span className="font-display font-semibold text-[15px] tracking-[0.1em] uppercase">Filters</span>
            <button onClick={clearAll} className="text-[11px] tracking-[0.1em] uppercase text-terracotta">
              Clear all
            </button>
          </div>

          <FilterGroup
            title="Category"
            options={CATEGORY_FILTERS}
            selected={[]}
            toSlug={(n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
            linkPrefix="/category/"
          />

          <FilterGroup
            title="Material"
            options={MATERIAL_FILTERS}
            selected={materials}
            toSlug={materialSlug}
            onToggle={(v) => toggleParam('material', v)}
          />

          <FilterGroup
            title="Occasion"
            options={OCCASION_FILTERS}
            selected={occasions}
            toSlug={materialSlug}
            onToggle={(v) => toggleParam('occasion', v)}
          />

          <div className="bg-espresso text-white p-[22px] flex flex-col gap-2">
            <span className="text-[10px] tracking-[0.2em] uppercase opacity-70">Not sure of size?</span>
            <span className="font-display font-semibold text-[19px]">Message us on WhatsApp</span>
            <a href="https://wa.me/8801XXXXXXXXX" className="text-[13px] underline decoration-white/50 underline-offset-4">
              Chat now →
            </a>
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <span className="text-[13px] text-muted-2">
              Showing {products.length} of {total}
            </span>
            <select
              value={sort}
              onChange={(e) => setSearchParams((prev) => ({ ...Object.fromEntries(prev), sort: e.target.value }))}
              className="hidden md:block text-[13px] border border-border-input px-3 py-2"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Top rated</option>
              <option value="bestselling">Bestselling</option>
            </select>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
            ))}
          </div>

          {products.length === 0 && (
            <div className="text-center py-20 text-muted">No pieces match these filters yet.</div>
          )}
        </div>
      </div>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}

function FilterGroup({ title, options, selected, toSlug, onToggle, linkPrefix }) {
  return (
    <div className="border-b border-line pb-[22px] flex flex-col gap-3">
      <div className="text-[13px] font-semibold uppercase">{title}</div>
      {options.map((opt) => {
        const slug = toSlug(opt);
        const checked = selected.includes(slug);
        if (linkPrefix) {
          return (
            <Link key={opt} to={`${linkPrefix}${slug}`} className="flex items-center gap-2 text-[13px] hover:text-terracotta">
              <span className="w-4 h-4 border border-border-input inline-block" />
              {opt}
            </Link>
          );
        }
        return (
          <label key={opt} className="flex items-center gap-2 text-[13px] cursor-pointer">
            <input type="checkbox" className="chk" checked={checked} onChange={() => onToggle(slug)} />
            <span className={checked ? 'font-semibold' : ''}>{opt}</span>
          </label>
        );
      })}
    </div>
  );
}
