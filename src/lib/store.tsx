import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { bySlug, currencies, formatMoney, shippingFor, zoneFor, type Currency, type Product } from './catalog';
import { useLang } from './i18n';

export type Line = { slug: string; size: string; qty: number };
type Store = {
  lines: (Line & { product: Product })[];
  count: number;
  subtotal: number;
  add: (slug: string, size: string, qty?: number) => void;
  setQty: (slug: string, size: string, qty: number) => void;
  remove: (slug: string, size: string) => void;
  clear: () => void;
  wishlist: string[];
  toggleWish: (slug: string) => void;
  currency: Currency;
  setCurrency: (code: string) => void;
  country: string;
  setCountry: (c: string) => void;
  shipping: number;
  bagOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  justAdded: string | null;
  recent: string[];
  seen: (slug: string) => void;
  money: (cad: number) => string;
};

const Ctx = createContext<Store | null>(null);

// Browser storage can be off (private mode) or full: never let that break the shop.
const read = <V,>(k: string, d: V): V => {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as V) : d; } catch { return d; }
};
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

export function StoreProvider({ children }: { children: ReactNode }) {
  const { lang } = useLang();
  const [raw, setRaw] = useState<Line[]>(() => read('ej.bag', []));
  const [wishlist, setWish] = useState<string[]>(() => read('ej.wish', []));
  const [code, setCode] = useState<string>(() => read('ej.cur', 'CAD'));
  const [country, setCountryState] = useState<string>(() => read('ej.ship', 'CA'));
  const [recent, setRecent] = useState<string[]>(() => read('ej.recent', []));
  const [bagOpen, setBagOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  useEffect(() => write('ej.bag', raw), [raw]);
  useEffect(() => write('ej.wish', wishlist), [wishlist]);
  useEffect(() => write('ej.cur', code), [code]);
  useEffect(() => write('ej.ship', country), [country]);
  useEffect(() => write('ej.recent', recent), [recent]);

  const lines = useMemo(() => raw.map((l) => ({ ...l, product: bySlug(l.slug)! })).filter((l) => l.product), [raw]);
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const currency = currencies.find((c) => c.code === code) ?? currencies[0];

  const add = useCallback((slug: string, size: string, qty = 1) => {
    setRaw((r) => {
      const i = r.findIndex((l) => l.slug === slug && l.size === size);
      if (i >= 0) { const n = [...r]; n[i] = { ...n[i], qty: Math.min(10, n[i].qty + qty) }; return n; }
      return [...r, { slug, size, qty }];
    });
    setJustAdded(slug);
    setBagOpen(true);
  }, []);
  const setQty = useCallback((slug: string, size: string, qty: number) => setRaw((r) => r.map((l) => (l.slug === slug && l.size === size ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l))), []);
  const remove = useCallback((slug: string, size: string) => setRaw((r) => r.filter((l) => !(l.slug === slug && l.size === size))), []);
  const toggleWish = useCallback((slug: string) => setWish((w) => (w.includes(slug) ? w.filter((s) => s !== slug) : [slug, ...w])), []);
  const seen = useCallback((slug: string) => setRecent((r) => [slug, ...r.filter((s) => s !== slug)].slice(0, 12)), []);

  const value: Store = {
    lines, count, subtotal, add, setQty, remove, clear: () => setRaw([]),
    wishlist, toggleWish,
    currency, setCurrency: setCode,
    country, setCountry: setCountryState,
    shipping: lines.length ? shippingFor(zoneFor(country), subtotal) : 0,
    bagOpen, openBag: () => setBagOpen(true), closeBag: () => { setBagOpen(false); setJustAdded(null); },
    justAdded, recent, seen,
    money: (cad: number) => formatMoney(cad, currency, lang),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
