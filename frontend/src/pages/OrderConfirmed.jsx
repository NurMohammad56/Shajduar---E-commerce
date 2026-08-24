import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { formatBDT } from '../utils/format';

export default function OrderConfirmed() {
  const { code } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/code/${code}`).then((r) => setOrder(r.data));
  }, [code]);

  return (
    <div className="px-6 md:px-14 py-20 max-w-[560px] mx-auto text-center">
      <div className="text-[48px] mb-4">✓</div>
      <h1 className="font-display font-semibold text-[28px] mb-2">Order confirmed</h1>
      <p className="text-muted-2 mb-6">
        Order <strong>{code}</strong> has been received. We'll message you on WhatsApp/SMS with delivery updates.
      </p>
      {order && (
        <div className="bg-paper p-6 text-left flex flex-col gap-2 mb-8">
          {order.items.map((i, idx) => (
            <div key={idx} className="flex justify-between text-[13px]">
              <span>
                {i.name_snapshot} × {i.qty}
              </span>
              <span>{formatBDT(i.price_snapshot * i.qty)}</span>
            </div>
          ))}
          <div className="border-t border-line pt-2 mt-2 flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatBDT(order.total)}</span>
          </div>
        </div>
      )}
      <Link to="/" className="bg-ink text-white px-8 py-3 text-[13px] tracking-[0.1em] uppercase inline-block">
        Continue shopping
      </Link>
    </div>
  );
}
