import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

const SUGGESTIONS = ['kundan choker', 'jhumka', 'gold plated hoops', 'bridal set', 'nose pin', 'under ৳2000'];

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState({ items: [], total: 0 });
  const [quickView, setQuickView] = useState(null);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
    if (!q.trim()) {
      setResults({ items: [], total: 0 });
      return;
    }
    const timeout = setTimeout(() => {
      api.get('/products/search', { params: { q } }).then((r) => setResults(r.data));
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchParams]);

  function submit(e) {
    e.preventDefault();
    setSearchParams({ q: query });
  }

  return (
    <div className="px-6 md:px-14 py-8">
      <form onSubmit={submit} className="max-w-[760px] border-b-2 border-ink pb-[14px] flex items-center gap-3">
        <span className="text-[18px] text-muted">⌕</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search jewellery…"
          className="flex-1 font-display font-semibold text-[22px] md:text-[32px] outline-none bg-transparent"
        />
        {query && (
          <button type="button" onClick={() => setSearchParams({})} className="text-[12px] uppercase text-muted">
            Clear
          </button>
        )}
      </form>

      <div className="flex gap-[10px] flex-wrap mt-5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setSearchParams({ q: s })}
            className="bg-sand px-[15px] py-[9px] rounded-pill text-[12px] text-muted-2"
          >
            {s}
          </button>
        ))}
      </div>

      {query && (
        <div className="text-[14px] text-muted-2 mt-8 mb-5">
          <strong>{results.total} pieces</strong> match "{query}" · also try browsing{' '}
          <Link to="/category/bridal-sets" className="text-terracotta">
            Bridal sets
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {results.items.map((p) => (
          <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
        ))}
      </div>

      <div className="bg-sand mt-20 mb-10 p-8 md:p-11 flex flex-col md:flex-row items-center gap-6 justify-between">
        <div>
          <div className="font-display font-semibold text-[22px] md:text-[28px] uppercase mb-2">Can't find it?</div>
          <p className="text-[14px] text-muted-2 max-w-md">
            Send us a photo on WhatsApp — we make custom pieces to order in 10–14 days, with the making charge
            quoted upfront.
          </p>
        </div>
        <a
          href="https://wa.me/8801XXXXXXXXX"
          className="bg-ink text-white px-7 py-3 text-[13px] tracking-[0.1em] uppercase hover:bg-terracotta transition-shajduar whitespace-nowrap"
        >
          Request a custom piece
        </a>
      </div>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
