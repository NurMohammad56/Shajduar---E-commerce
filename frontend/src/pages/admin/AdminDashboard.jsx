import { useEffect, useState } from 'react';
import api from '../../api/client';
import ImageSlot from '../../components/ImageSlot';
import { formatBDT } from '../../utils/format';

const TABS = ['Products', 'Orders', 'Categories', 'Customers', 'Reports'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('Products');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showAddPanel, setShowAddPanel] = useState(false);

  useEffect(() => {
    api.get('/orders/stats/summary').then((r) => setStats(r.data));
    api.get('/categories').then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    if (tab === 'Products') api.get('/products/admin/all').then((r) => setProducts(r.data.items));
    if (tab === 'Orders') api.get('/orders').then((r) => setOrders(r.data.items));
  }, [tab]);

  return (
    <div className="min-h-screen bg-admin-bg">
      <div className="px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1">Shajduar Admin</div>
            <h1 className="font-display font-semibold text-[28px]">Catalogue</h1>
          </div>
          <div className="flex gap-3">
            <button className="border border-ink px-5 py-3 text-[12px] tracking-[0.1em] uppercase hover:bg-ink hover:text-white transition-shajduar">
              Bulk upload CSV
            </button>
            <button
              onClick={() => setShowAddPanel((s) => !s)}
              className="bg-ink text-white px-5 py-3 text-[12px] tracking-[0.1em] uppercase hover:bg-terracotta transition-shajduar"
            >
              + Add product
            </button>
          </div>
        </div>

        {/* Stat cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard label="Revenue today" value={formatBDT(stats.revenue_today)} delta={`${stats.orders_today} orders`} />
            <StatCard label="Orders today" value={stats.orders_today} delta="awaiting confirmation" />
            <StatCard label="Live products" value={stats.live_products} delta={`${stats.low_stock} low stock`} />
            <StatCard
              label="COD pending"
              value={formatBDT(stats.cod_pending_total)}
              delta={`${stats.cod_pending_count} parcels out`}
            />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-[11px] text-[11px] tracking-[0.05em] uppercase ${
                tab === t ? 'bg-ink text-white' : 'bg-paper text-muted-2'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {showAddPanel && (
          <AddProductPanel categories={categories} onDone={() => { setShowAddPanel(false); api.get('/products/admin/all').then((r) => setProducts(r.data.items)); }} />
        )}

        {tab === 'Products' && <ProductTable products={products} />}
        {tab === 'Orders' && <OrdersPanel orders={orders} />}
        {tab === 'Categories' && <CategoriesPanel categories={categories} />}
        {tab === 'Customers' && <div className="bg-paper p-8 text-muted text-[14px]">Customer list — connect to /api/users for a full CRM view.</div>}
        {tab === 'Reports' && <div className="bg-paper p-8 text-muted text-[14px]">Reports — wire charts to /api/orders/stats/summary and a date-ranged aggregation endpoint.</div>}
      </div>
    </div>
  );
}

function StatCard({ label, value, delta }) {
  return (
    <div className="bg-paper p-[22px]">
      <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2">{label}</div>
      <div className="font-display font-semibold text-[30px]">{value}</div>
      <div className="text-[12px] text-muted-2 mt-1">{delta}</div>
    </div>
  );
}

function ProductTable({ products }) {
  return (
    <div className="bg-paper">
      <div className="grid grid-cols-[70px_2fr_1fr_1fr_1fr_1fr_90px] gap-4 px-[22px] py-4 border-b border-line text-[10px] tracking-[0.18em] uppercase text-muted">
        <span></span>
        <span>Product</span>
        <span>SKU</span>
        <span>Category</span>
        <span>Price</span>
        <span>Stock</span>
        <span>Status</span>
      </div>
      {products.map((p) => {
        const stock = p.variants?.reduce((s, v) => s + v.stock_qty, 0) ?? 0;
        return (
          <div
            key={p._id}
            className="grid grid-cols-[70px_2fr_1fr_1fr_1fr_1fr_90px] gap-4 px-[22px] py-[14px] border-b border-[#EEEAE4] items-center hover:bg-[#FAF8F5]"
          >
            <ImageSlot label="" className="w-[46px] h-[46px]" />
            <div>
              <div className="text-[14px] font-semibold">{p.name_en}</div>
              <div className="text-[12px] text-muted">{p.purity}</div>
            </div>
            <span className="text-[13px]">{p.sku}</span>
            <span className="text-[13px]">{p.category?.name_en}</span>
            <span className="text-[13px] font-semibold">{formatBDT(p.price)}</span>
            <span className="text-[13px]" style={{ color: stock > 0 ? '#3E6B4F' : '#C4623C' }}>
              {stock}
            </span>
            <span className="text-[12px] tracking-[0.12em] uppercase" style={{ color: stock > 0 ? '#3E6B4F' : '#C4623C' }}>
              {stock > 0 ? 'Live' : 'Out of stock'}
            </span>
          </div>
        );
      })}
      {products.length === 0 && <div className="p-10 text-center text-muted text-[14px]">No products yet — add your first one above.</div>}
    </div>
  );
}

function OrdersPanel({ orders }) {
  return (
    <div className="bg-paper">
      {orders.slice(0, 20).map((o) => (
        <div key={o._id} className="flex items-center justify-between px-[22px] py-4 border-b border-[#EEEAE4]">
          <div>
            <div className="text-[14px] font-semibold">{o.code}</div>
            <div className="text-[12px] text-muted">{o.address_json?.city}</div>
          </div>
          <span
            className="text-[12px] uppercase tracking-[0.1em]"
            style={{
              color:
                o.payment_status === 'paid' ? '#3E6B4F' : o.payment_status === 'pending' ? '#C4623C' : '#8A8178',
            }}
          >
            {o.payment_status}
          </span>
          <span className="font-display font-semibold text-[16px]">{formatBDT(o.total)}</span>
        </div>
      ))}
      {orders.length === 0 && <div className="p-10 text-center text-muted text-[14px]">No orders yet.</div>}
    </div>
  );
}

function CategoriesPanel({ categories }) {
  return (
    <div className="bg-paper">
      {categories.map((c) => (
        <div key={c._id} className="flex items-center justify-between px-[22px] py-4 border-b border-[#EEEAE4]">
          <div>
            <div className="text-[14px] font-semibold">{c.name_en}</div>
            <div className="text-[12px] text-muted">{c.slug}</div>
          </div>
          <span className="text-[12px] uppercase tracking-[0.1em] text-muted">{c.status.replace('_', ' ')}</span>
        </div>
      ))}
    </div>
  );
}

function AddProductPanel({ categories, onDone }) {
  const [form, setForm] = useState({
    name_en: '',
    name_bn: '',
    sku: '',
    category: categories[0]?._id || '',
    purity: '',
    gross_weight_g: '',
    price: '',
    making_charge: '',
    description_en: '',
    description_bn: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/products', {
        ...form,
        price: Number(form.price),
        making_charge: Number(form.making_charge) || 0,
        gross_weight_g: Number(form.gross_weight_g) || 0,
        status: 'live',
        variants: [{ size: '', stock_qty: 10 }],
        media: [],
      });
      onDone();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="bg-paper p-8 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
      <AField label="Product name" value={form.name_en} onChange={(v) => update('name_en', v)} />
      <AField label="SKU" value={form.sku} onChange={(v) => update('sku', v)} />
      <div>
        <label className="block text-[11px] uppercase tracking-[0.08em] text-muted mb-1">Category</label>
        <select
          value={form.category}
          onChange={(e) => update('category', e.target.value)}
          className="w-full border border-line bg-bone px-4 py-3 text-[14px]"
        >
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name_en}
            </option>
          ))}
        </select>
      </div>
      <AField label="Karat / material" value={form.purity} onChange={(v) => update('purity', v)} />
      <AField label="Gross weight (g)" value={form.gross_weight_g} onChange={(v) => update('gross_weight_g', v)} type="number" />
      <AField label="Price (৳)" value={form.price} onChange={(v) => update('price', v)} type="number" />
      <AField label="Making charge (৳)" value={form.making_charge} onChange={(v) => update('making_charge', v)} type="number" />
      <AField label="Description (EN)" value={form.description_en} onChange={(v) => update('description_en', v)} full />
      <AField label="Description (বাংলা)" value={form.description_bn} onChange={(v) => update('description_bn', v)} full />

      {error && <div className="text-terracotta text-[13px] md:col-span-2">{error}</div>}

      <p className="text-[12px] text-muted md:col-span-2">
        Category tree is data-driven — adding "Bags" or "Beauty" needs no code change, so future product lines
        drop straight into the same nav and filters.
      </p>

      <button
        type="submit"
        disabled={saving}
        className="md:col-span-2 bg-ink text-white py-3 text-[12px] tracking-[0.14em] uppercase hover:bg-terracotta transition-shajduar disabled:opacity-60"
      >
        {saving ? 'Saving…' : 'Save product'}
      </button>
    </form>
  );
}

function AField({ label, value, onChange, type = 'text', full }) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="block text-[11px] uppercase tracking-[0.08em] text-muted mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-line bg-bone px-4 py-3 text-[14px] outline-none focus:border-ink"
      />
    </div>
  );
}
