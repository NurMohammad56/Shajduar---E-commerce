import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import ImageSlot from '../components/ImageSlot';
import { formatBDT } from '../utils/format';

const TABS = ['Orders', 'Addresses', 'Payment', 'Profile'];

export default function Account() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState('Orders');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (user) api.get('/orders/mine').then((r) => setOrders(r.data));
  }, [user]);

  if (loading) return <div className="px-14 py-24 text-center text-muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="px-6 md:px-14 py-8">
      <h1 className="font-display font-semibold text-[28px] md:text-[36px] uppercase tracking-[-0.03em]">
        Hello, {user.name?.split(' ')[0]}
      </h1>
      <p className="text-[13px] text-muted mt-1 mb-8">
        {user.phone} · {user.email || 'no email on file'} · Member since 2026
      </p>

      <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-11">
        <aside className="flex md:flex-col gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-[18px] py-[13px] text-[13px] text-left whitespace-nowrap ${
                tab === t ? 'bg-ink text-white' : 'border border-border-input'
              }`}
            >
              {t}
            </button>
          ))}
          <div className="bg-sand p-5 mt-4 hidden md:block">
            <div className="text-[10px] tracking-[0.2em] uppercase text-muted mb-1">Loyalty</div>
            <div className="font-display font-semibold text-[26px] mb-1">{formatBDT(user.loyalty_credit || 0)}</div>
            <div className="text-[12px] text-muted-2">credit available on your next order</div>
          </div>
        </aside>

        <div>
          {tab === 'Orders' && (
            <div className="flex flex-col gap-[14px]">
              {orders.length === 0 && <div className="text-muted text-[14px]">No orders yet.</div>}
              {orders.map((o) => (
                <div key={o._id} className="bg-paper p-[22px] flex flex-col md:flex-row items-start md:items-center gap-4">
                  <ImageSlot label="order" className="w-[78px] h-[78px] flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-[15px] font-semibold">{o.code}</div>
                    <div className="text-[13px] text-muted">
                      {new Date(o.createdAt).toLocaleDateString()} · {o.items.length} items
                    </div>
                  </div>
                  <span
                    className="text-[12px] tracking-[0.12em] uppercase"
                    style={{ color: ['delivered', 'confirmed'].includes(o.status) ? '#3E6B4F' : '#C4623C' }}
                  >
                    {o.status.replace(/_/g, ' ')}
                  </span>
                  <div className="font-display font-semibold text-[18px] w-[110px] text-right">{formatBDT(o.total)}</div>
                  <div className="flex flex-col gap-1 text-[12px] items-end">
                    <button className="underline">Track</button>
                    <button className="underline">Invoice</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'Addresses' && (
            <div className="grid md:grid-cols-2 gap-5">
              {(user.addresses || []).map((a) => (
                <AddressCard key={a._id} address={a} />
              ))}
              {(!user.addresses || user.addresses.length === 0) && (
                <div className="text-muted text-[14px]">No saved addresses yet.</div>
              )}
            </div>
          )}

          {tab === 'Payment' && (
            <div className="bg-paper p-6 max-w-sm">
              <div className="text-[13px] text-muted mb-2">No saved payment methods.</div>
              <button className="text-[12px] underline">Manage</button>
            </div>
          )}

          {tab === 'Profile' && (
            <div className="bg-paper p-6 max-w-sm flex flex-col gap-3">
              <div className="text-[13px]">
                <span className="text-muted">Name:</span> {user.name}
              </div>
              <div className="text-[13px]">
                <span className="text-muted">Phone:</span> {user.phone}
              </div>
              <div className="text-[13px]">
                <span className="text-muted">Email:</span> {user.email || '—'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddressCard({ address }) {
  return (
    <div className="bg-paper p-6">
      <div className="text-[14px] font-semibold mb-1">{address.name}</div>
      <div className="text-[13px] text-muted-2">
        {address.line1}, {address.city}
      </div>
      <div className="text-[13px] text-muted-2">{address.phone}</div>
      <button className="text-[12px] underline mt-3">Edit</button>
    </div>
  );
}
