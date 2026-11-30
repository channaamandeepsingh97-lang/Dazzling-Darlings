import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { canonicalProductHandle, canonicalProductHandles } from '@/lib/product-aliases';

export type CartLine = {
  key: string;
  productId: number;
  handle: string;
  name: string;
  price: number;
  finish: string;
  imageKind: string;
  size: string | null;
  qty: number;
  stackId: string | null;
};

type AddInput = Omit<CartLine, 'key' | 'qty' | 'stackId'> & { qty?: number; stackId?: string | null };

type Store = {
  cart: CartLine[];
  wishlist: string[];
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (item: AddInput, open?: boolean) => void;
  updateQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  toggleWish: (handle: string) => void;
  isWished: (handle: string) => boolean;
  count: number;
  subtotal: number;
};

const Ctx = createContext<Store | null>(null);

function load<T>(k: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>(() => load('dd-cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => canonicalProductHandles(load('dd-wishlist', [])));
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => localStorage.setItem('dd-cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('dd-wishlist', JSON.stringify(wishlist)), [wishlist]);

  const addToCart = useCallback((item: AddInput, open = true) => {
    const stackId = item.stackId ?? null;
    const key = `${item.handle}|${item.size ?? '-'}|${stackId ?? '-'}`;
    setCart((c) => {
      const found = c.find((l) => l.key === key);
      if (found) return c.map((l) => (l.key === key ? { ...l, qty: Math.min(9, l.qty + (item.qty ?? 1)) } : l));
      return [...c, { ...item, key, qty: item.qty ?? 1, stackId }];
    });
    if (open) setCartOpen(true);
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? { ...l, qty: Math.min(9, qty) } : l))));
  }, []);
  const removeLine = useCallback((key: string) => setCart((c) => c.filter((l) => l.key !== key)), []);
  const clearCart = useCallback(() => setCart([]), []);
  const toggleWish = useCallback(
    (handle: string) => { const h = canonicalProductHandle(handle); setWishlist((w) => (w.includes(h) ? w.filter((x) => x !== h) : [...w, h])); },
    [],
  );

  const value = useMemo<Store>(
    () => ({
      cart,
      wishlist,
      cartOpen,
      setCartOpen,
      addToCart,
      updateQty,
      removeLine,
      clearCart,
      toggleWish,
      isWished: (h) => wishlist.includes(canonicalProductHandle(h)),
      count: cart.reduce((a, l) => a + l.qty, 0),
      subtotal: cart.reduce((a, l) => a + l.qty * l.price, 0),
    }),
    [cart, wishlist, cartOpen, addToCart, updateQty, removeLine, clearCart, toggleWish],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside provider');
  return s;
}

/** Preview stack saving: applies only to stacks whose three pieces are all still in the cart. */
export function stackSaving(cart: CartLine[], pct: number) {
  const groups = new Map<string, CartLine[]>();
  cart.forEach((l) => l.stackId && groups.set(l.stackId, [...(groups.get(l.stackId) ?? []), l]));
  let total = 0;
  groups.forEach((lines) => {
    if (lines.length === 3) {
      const sets = Math.min(...lines.map((l) => l.qty));
      total += lines.reduce((a, l) => a + l.price, 0) * sets;
    }
  });
  return Math.round((total * pct) / 100);
}

export const inr = (n: number) => '\u20B9' + n.toLocaleString('en-IN');
