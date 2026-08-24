import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'shajduar_wishlist_guest';

function loadGuestIds() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]); // full product objects when logged in
  const [guestIds, setGuestIds] = useState(loadGuestIds);

  const savedIds = user ? items.map((p) => p._id) : guestIds;

  const fetchServerWishlist = useCallback(async () => {
    const { data } = await api.get('/wishlist');
    setItems(data);
  }, []);

  useEffect(() => {
    if (!user) return;
    const pending = loadGuestIds();
    (async () => {
      if (pending.length) {
        const { data } = await api.post('/wishlist/merge', { productIds: pending });
        setItems(data);
        localStorage.removeItem(STORAGE_KEY);
        setGuestIds([]);
      } else {
        await fetchServerWishlist();
      }
    })();
  }, [user, fetchServerWishlist]);

  const toggle = useCallback(
    async (product) => {
      const isSaved = user ? items.some((p) => p._id === product._id) : guestIds.includes(product._id);

      if (user) {
        if (isSaved) {
          await api.delete(`/wishlist/${product._id}`);
          setItems((prev) => prev.filter((p) => p._id !== product._id));
        } else {
          await api.post(`/wishlist/${product._id}`);
          setItems((prev) => [...prev, product]);
        }
      } else {
        setGuestIds((prev) => {
          const next = isSaved ? prev.filter((id) => id !== product._id) : [...prev, product._id];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          return next;
        });
      }
    },
    [user, items, guestIds]
  );

  return (
    <WishlistContext.Provider value={{ items, savedIds, toggle, count: savedIds.length }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
