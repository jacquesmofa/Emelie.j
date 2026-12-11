import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import site from '../content/site.json';
import { categories, collections, currencies, editorial } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import Img from './Img';
import { Wordmark } from './Logo';

/** Shop links: categories and collections both open the shop with a filter. */
export function useShopLinks() {
  const { to, t } = useLang();
  const shop = to('shop');
  return {
    cats: categories.map((c) => ({ id: c.id, label: t(c.name), href: `${shop}?category=${c.id}` })),
    cols: collections.map((c) => ({ id: c.id, label: t(c.name), href: `${shop}?collection=${c.id}` })),
    shop,
  };
}

export function CurrencyLang({ dark = false }: { dark?: boolean }) {
  const { lang, switchTo, L } = useLang();
  const { currency, setCurrency } = useStore();
  const tone = dark ? 'text-linen/80 hover:text-linen' : 'text-ink-soft hover:text-ink';
  return (
    <div className="flex items-center gap-4 text-[0.72rem] uppercase tracking-[0.16em]">
      <label className="sr-only" htmlFor={`cur-${dark ? 'd' : 'l'}`}>{L('Currency', 'Devise')}</label>
      <select id={`cur-${dark ? 'd' : 'l'}`} value={currency.code} onChange={(e) => setCurrency(e.target.value)} className={`cursor-pointer bg-transparent py-1 uppercase outline-none ${tone}`}>
        {currencies.map((c) => <option key={c.code} value={c.code} className="text-ink">{c.code}</option>)}
      </select>
      <Link to={switchTo} lang={lang === 'fr' ? 'en' : 'fr'} className={tone} aria-label={lang === 'fr' ? 'English' : 'Français'}>{lang === 'fr' ? 'EN' : 'FR'}</Link>
    </div>
  );
}

export default function Header({ onSearch }: { onSearch: () => void }) {
  const { L, to, t } = useLang();
  const { count, wishlist, openBag } = useStore();
  const { pathname, search } = useLocation();
  const { cats, cols, shop } = useShopLinks();
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tick, setTick] = useState(0);
  const home = pathname === to('home');

  useEffect(() => { setMenu(false); setMega(false); }, [pathname, search]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => (n + 1) % site.announcements.length), 4500);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (!menu) return;
    document.body.style.overflow = 'hidden';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', k);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', k); };
  }, [menu]);

  // Over the home hero the bar is transparent with light text, until the page scrolls.
  const clear = home && !scrolled && !mega;
  const tone = clear ? 'text-linen' : 'text-ink';
  const NAV = [...cats.slice(0, 2), { id: 'new', label: L('New in', 'Nouveautés'), href: `${shop}?sort=new` }, cols[0], { id: 'sale', label: L('Sale', 'Soldes'), href: `${shop}?sale=1` }];

  return (
    <>
      <div className="relative z-50 flex h-9 items-center justify-center overflow-hidden bg-ink px-4 text-center text-[0.7rem] uppercase tracking-[0.2em] text-linen">
        <p key={tick} className="page-in" aria-live="polite">{t(site.announcements[tick])}</p>
      </div>
      <header className={`sticky top-0 z-40 transition-colors duration-500 ${clear ? 'bg-transparent' : 'border-b border-linen-line bg-linen/95 backdrop-saturate-150'}`} onMouseLeave={() => setMega(false)}>
        <div className={`wrap grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center gap-4 ${tone}`}>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => setMenu(true)} className="-ml-2 flex h-11 w-11 items-center justify-center text-2xl lg:hidden" aria-label={L('Open menu', 'Ouvrir le menu')} aria-expanded={menu} aria-controls="m-menu"><i className="ri-menu-2-line" aria-hidden="true" /></button>
            <nav aria-label={L('Main', 'Principal')} className="hidden items-center gap-7 lg:flex">
              <button type="button" onMouseEnter={() => setMega(true)} onFocus={() => setMega(true)} onClick={() => setMega((v) => !v)} aria-expanded={mega} className="label link-u">{L('Shop', 'Boutique')}</button>
              {NAV.map((n) => <NavLink key={n.id} to={n.href} className="label link-u">{n.label}</NavLink>)}
            </nav>
          </div>
          <Link to={to('home')} aria-label="Emelie.j" className="justify-self-center"><Wordmark light={clear} className="h-9 w-auto md:h-10" /></Link>
          <div className="flex items-center justify-end gap-1 md:gap-3">
            <div className="hidden xl:block"><CurrencyLang dark={clear} /></div>
            <button type="button" onClick={onSearch} className="flex h-11 w-11 items-center justify-center text-xl" aria-label={L('Search', 'Rechercher')}><i className="ri-search-line" aria-hidden="true" /></button>
            <Link to={to('wishlist')} className="relative hidden h-11 w-11 items-center justify-center text-xl sm:flex" aria-label={`${L('Wishlist', 'Favoris')} (${wishlist.length})`}>
              <i className={wishlist.length ? 'ri-heart-fill' : 'ri-heart-line'} aria-hidden="true" />
            </Link>
            <button type="button" onClick={openBag} className="relative flex h-11 w-11 items-center justify-center text-xl" aria-label={`${L('Shopping bag', 'Panier')} (${count})`}>
              <i className="ri-shopping-bag-3-line" aria-hidden="true" />
              {count > 0 && <span className="absolute right-0.5 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-kola px-1 text-[0.65rem] font-semibold text-linen">{count}</span>}
            </button>
          </div>
        </div>

        {/* mega menu */}
        {mega && (
          <div className="absolute inset-x-0 top-full hidden border-b border-linen-line bg-linen shadow-[0_30px_60px_-40px_rgba(21,19,17,.5)] lg:block" onMouseEnter={() => setMega(true)}>
            <div className="wrap grid grid-cols-12 gap-10 py-10">
              <div className="col-span-3">
                <p className="label text-ink-soft">{L('Shop by', 'Acheter par')}</p>
                <ul className="mt-5 space-y-3">
                  <li><Link to={shop} className="font-display text-3xl hover:text-kola">{L('Everything', 'Tout voir')}</Link></li>
                  {cats.map((c) => <li key={c.id}><Link to={c.href} className="font-display text-3xl hover:text-kola">{c.label}</Link></li>)}
                </ul>
              </div>
              <div className="col-span-3">
                <p className="label text-ink-soft">{L('Collections', 'Collections')}</p>
                <ul className="mt-5 space-y-3">
                  {cols.map((c) => <li key={c.id}><Link to={c.href} className="font-display text-3xl hover:text-kola">{c.label}</Link></li>)}
                  <li><Link to={to('custom')} className="font-display text-3xl italic hover:text-kola">{L('Made to measure', 'Sur mesure')}</Link></li>
                </ul>
              </div>
              <Link to={`${shop}?category=women`} className="group relative col-span-3 block overflow-hidden">
                <Img src={editorial.her} alt={t(editorial.herAlt)} width={500} ratio={1.25} sizes="20vw" className="aspect-[4/5] w-full object-cover transition-transform duration-[1.6s] group-hover:scale-105" />
                <span className="absolute bottom-4 left-4 bg-linen px-4 py-2 label">{L('For her', 'Pour elle')}</span>
              </Link>
              <Link to={`${shop}?category=men`} className="group relative col-span-3 block overflow-hidden">
                <Img src={editorial.him} alt={t(editorial.himAlt)} width={500} ratio={1.25} sizes="20vw" className="aspect-[4/5] w-full object-cover transition-transform duration-[1.6s] group-hover:scale-105" />
                <span className="absolute bottom-4 left-4 bg-linen px-4 py-2 label">{L('For him', 'Pour lui')}</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* phone menu */}
      {menu && (
        <div className="fixed inset-0 z-[60] lg:hidden" id="m-menu" role="dialog" aria-modal="true" aria-label={L('Menu', 'Menu')}>
          <button type="button" className="scrim absolute inset-0 bg-ink/50" onClick={() => setMenu(false)} aria-label={L('Close menu', 'Fermer le menu')} />
          <nav className="drawer-left absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-linen" aria-label={L('Mobile', 'Mobile')}>
            <div className="flex h-16 items-center justify-between border-b border-linen-line px-5">
              <Wordmark className="h-8 w-auto" />
              <button type="button" onClick={() => setMenu(false)} className="flex h-11 w-11 items-center justify-center text-2xl" aria-label={L('Close menu', 'Fermer le menu')}><i className="ri-close-line" aria-hidden="true" /></button>
            </div>
            <ul className="px-5 py-4">
              {[{ id: 'all', label: L('Shop everything', 'Toute la boutique'), href: shop }, ...cats, ...cols, { id: 'new', label: L('New in', 'Nouveautés'), href: `${shop}?sort=new` }, { id: 'sale', label: L('Sale', 'Soldes'), href: `${shop}?sale=1` }].map((n) => (
                <li key={n.id} className="border-b border-linen-line"><Link to={n.href} className="flex items-center justify-between py-4 font-display text-[1.7rem]">{n.label}<i className="ri-arrow-right-line text-base text-ink-soft" aria-hidden="true" /></Link></li>
              ))}
            </ul>
            <ul className="space-y-3 px-5 pb-6 text-sm">
              {(['custom', 'lookbook', 'wishlist', 'about', 'sizes', 'shipping', 'contact'] as const).map((k) => (
                <li key={k}><Link to={to(k)} className="label text-ink-soft">{{ custom: L('Made to measure', 'Sur mesure'), lookbook: 'Lookbook', wishlist: L('Wishlist', 'Favoris'), about: L('Our story', 'Notre histoire'), sizes: L('Size guide', 'Guide des tailles'), shipping: L('Shipping & returns', 'Livraison et retours'), contact: 'Contact' }[k]}</Link></li>
              ))}
            </ul>
            <div className="mt-auto border-t border-linen-line px-5 py-5"><CurrencyLang /></div>
          </nav>
        </div>
      )}
    </>
  );
}
