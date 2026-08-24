import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import api from '../api/client';

const CartContext = createContext(null);
const STORAGE_KEY = 'shajduar_cart';

function loadLines() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadLines); // [{ productId, variantId, qty, name, price, slug, image }]
  const [zone, setZone] = useState('Inside Dhaka');
  const [paymentMethod, setPaymentMethod] = useState('bKash');
  const [quote, setQuote] = useState({ items: [], subtotal: 0, shipping: 0, cod_fee: 0, total: 0, settings: {} });
  const [quoting, setQuoting] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  const refreshQuote = useCallback(async () => {
    if (!lines.length) {
      setQuote({ items: [], subtotal: 0, shipping: 0, cod_fee: 0, total: 0, settings: {} });
      return;
    }
    setQuoting(true);
    try {
      const { data } = await api.post('/cart/quote', {
        lines: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty })),
        zone,
        paymentMethod,
      });
      setQuote(data);
    } finally {
      setQuoting(false);
    }
  }, [lines, zone, paymentMethod]);

  useEffect(() => {
    refreshQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.length, zone, paymentMethod]);

  const addLine = useCallback((product, variantId = null, qty = 1) => {
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.productId === product._id && l.variantId === variantId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [
        ...prev,
        {
          productId: product._id,
          variantId,
          qty,
          name: product.name_en,
          price: product.price,
          slug: product.slug,
        },
      ];
    });
  }, []);

  const setQty = useCallback((productId, variantId, qty) => {
    setLines((prev) => {
      if (qty <= 0) return prev.filter((l) => !(l.productId === productId && l.variantId === variantId));
      return prev.map((l) => (l.productId === productId && l.variantId === variantId ? { ...l, qty } : l));
    });
  }, []);

  const removeLine = useCallback((productId, variantId) => {
    setLines((prev) => prev.filter((l) => !(l.productId === productId && l.variantId === variantId)));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const bagCount = useMemo(() => lines.reduce((sum, l) => sum + l.qty, 0), [lines]);

  return (
    <CartContext.Provider
      value={{
        lines,
        addLine,
        setQty,
        removeLine,
        clearCart,
        bagCount,
        zone,
        setZone,
        paymentMethod,
        setPaymentMethod,
        quote,
        quoting,
        refreshQuote,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
