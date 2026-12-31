'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { deliveryFee, maxQty } from '@/lib/catalog';
import type { CartLine, Product, Settings } from '@/lib/types';

interface CartItem {
  p: Product;
  qty: number;
}
interface StoreCtx {
  products: Product[];
  settings: Settings;
  byId: (id: string) => Product | undefined;
  cart: CartItem[];
  count: number;
  subtotal: number;
  delivery: number;
  total: number;
  ready: boolean;
  inCart: (id: string) => boolean;
  add: (p: Product, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  toast: (msg: string) => void;
}

const Ctx = createContext<StoreCtx | null>(null);
const KEY = 'ac-cart-v1';

export function StoreProvider({
  products,
  settings,
  children,
}: {
  products: Product[];
  settings: Settings;
  children: React.ReactNode;
}) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const map = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const byId = useCallback((id: string) => map.get(id), [map]);

  // Load the saved cart once (localStorage may be blocked – then the cart just isn't remembered).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) setLines(saved.filter((l) => typeof l?.id === 'string'));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  // Products removed or sold in Strapi drop out of the cart automatically; quantities are capped.
  const cart = useMemo(
    () =>
      lines
        .map((l) => {
          const p = map.get(l.id);
          return p ? { p, qty: Math.min(maxQty(p), Math.max(1, l.qty)) } : null;
        })
        .filter(Boolean) as CartItem[],
    [lines, map],
  );

  const toast = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 3000);
  }, []);

  const add = useCallback(
    (p: Product, qty = 1) => {
      setLines((ls) => {
        const e = ls.find((l) => l.id === p.id);
        const n = Math.min(maxQty(p), (e?.qty || 0) + qty);
        return e ? ls.map((l) => (l.id === p.id ? { ...l, qty: n } : l)) : [...ls, { id: p.id, qty: n }];
      });
      toast('Added to cart ✓');
    },
    [toast],
  );
  const setQty = useCallback(
    (id: string, qty: number) => {
      const p = map.get(id);
      if (!p || qty < 1) return;
      setLines((ls) => ls.map((l) => (l.id === id ? { ...l, qty: Math.min(maxQty(p), qty) } : l)));
    },
    [map],
  );
  const remove = useCallback((id: string) => setLines((ls) => ls.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const subtotal = cart.reduce((s, i) => s + i.p.price * i.qty, 0);
  const delivery = deliveryFee(
    cart.map((i) => i.p),
    settings,
  );

  const value: StoreCtx = {
    products,
    settings,
    byId,
    cart,
    count: cart.reduce((s, i) => s + i.qty, 0),
    subtotal,
    delivery,
    total: subtotal + delivery,
    ready,
    inCart: (id) => cart.some((i) => i.p.id === id),
    add,
    setQty,
    remove,
    clear,
    toast,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore must be used inside <StoreProvider>');
  return c;
}
