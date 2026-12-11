import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categories, collections, discount, products, types, type Product } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import ProductCard from '../components/ProductCard';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', 'One size'];
const PRICES = [[0, 100], [100, 250], [250, 500], [500, 99999]] as const;

/** The shop: every filter lives in the address, so any view can be shared or bookmarked. */
export default function Shop() {
  const { L, t } = useLang();
  const { money } = useStore();
  const [params, setParams] = useSearchParams();
  const [panel, setPanel] = useState(false);
  const get = (k: string) => params.get(k) ?? '';
  const list = (k: string) => (params.get(k) ?? '').split(',').filter(Boolean);
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v); else n.delete(k);
    setParams(n, { replace: true });
  };
  const toggle = (k: string, v: string) => {
    const cur = list(k);
    set(k, (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(','));
  };

  const category = get('category'), collection = get('collection'), q = get('q'), sort = get('sort') || 'featured';
  const typeSel = list('type'), sizeSel = list('size'), priceSel = list('price');
  const sale = get('sale') === '1';

  const shown = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    let r = products.filter((p: Product) =>
      (!category || p.category === category) && (!collection || p.collection === collection) && (!typeSel.length || typeSel.includes(p.type)) &&
      (!sizeSel.length || p.sizes.some((s) => sizeSel.includes(s) || (s.includes('/') && s.split('/').some((x) => sizeSel.includes(x))))) &&
      (!priceSel.length || priceSel.some((i) => { const [a, b] = PRICES[+i]; return p.price >= a && p.price < b; })) &&
      (!sale || discount(p) > 0) &&
      (!words.length || words.every((w) => norm(`${p.name.en} ${p.name.fr} ${p.colour.en} ${p.colour.fr} ${p.type} ${p.collection} ${p.description.en} ${p.description.fr}`).includes(w))),
    );
    if (sort === 'new') r = [...r].sort((a, b) => Number(!!b.new) - Number(!!a.new));
    if (sort === 'price-asc') r = [...r].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') r = [...r].sort((a, b) => b.price - a.price);
    if (sort === 'featured') r = [...r].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return r;
  }, [category, collection, q, sort, typeSel.join(), sizeSel.join(), priceSel.join(), sale]); // eslint-disable-line react-hooks/exhaustive-deps

  const title = category ? t(categories.find((c) => c.id === category)!.name) : collection ? t(collections.find((c) => c.id === collection)!.name) : sale ? L('Sale', 'Soldes') : sort === 'new' && !q ? L('New in', 'Nouveautés') : q ? `“${q}”` : L('The collection', 'La collection');
  const intro = collection ? collections.find((c) => c.id === collection)?.text : undefined;
  const active = [category, collection, sale ? '1' : '', ...typeSel, ...sizeSel, ...priceSel, q].filter(Boolean).length;

  const Filters = (
    <div className="space-y-8">
      <fieldset>
        <legend className="label text-ink-soft">{L('Shop', 'Rayon')}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => set('category', '')} aria-pressed={!category} className={`chip ${!category ? 'border-ink bg-ink text-linen' : 'border-linen-line hover:border-ink'}`}>{L('All', 'Tout')}</button>
          {categories.map((c) => <button key={c.id} type="button" onClick={() => set('category', category === c.id ? '' : c.id)} aria-pressed={category === c.id} className={`chip ${category === c.id ? 'border-ink bg-ink text-linen' : 'border-linen-line hover:border-ink'}`}>{t(c.name)}</button>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label text-ink-soft">{L('Collection', 'Collection')}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {collections.map((c) => <button key={c.id} type="button" onClick={() => set('collection', collection === c.id ? '' : c.id)} aria-pressed={collection === c.id} className={`chip ${collection === c.id ? 'border-ink bg-ink text-linen' : 'border-linen-line hover:border-ink'}`}>{t(c.name)}</button>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label text-ink-soft">{L('Category', 'Catégorie')}</legend>
        <ul className="mt-3 space-y-2">
          {types.map((c) => (
            <li key={c.id}><label className="flex cursor-pointer items-center gap-3"><input type="checkbox" checked={typeSel.includes(c.id)} onChange={() => toggle('type', c.id)} className="h-4 w-4 accent-[#151311]" />{t(c.name)} <span className="text-sm text-ink-soft">({products.filter((p) => p.type === c.id).length})</span></label></li>
          ))}
        </ul>
      </fieldset>
      <fieldset>
        <legend className="label text-ink-soft">{L('Size', 'Taille')}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {SIZES.map((s) => <button key={s} type="button" onClick={() => toggle('size', s)} aria-pressed={sizeSel.includes(s)} className={`chip !min-w-[48px] ${sizeSel.includes(s) ? 'border-ink bg-ink text-linen' : 'border-linen-line hover:border-ink'}`}>{s === 'One size' ? L('One size', 'Taille unique') : s}</button>)}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label text-ink-soft">{L('Price', 'Prix')}</legend>
        <ul className="mt-3 space-y-2">
          {PRICES.map(([a, b], i) => (
            <li key={i}><label className="flex cursor-pointer items-center gap-3"><input type="checkbox" checked={priceSel.includes(String(i))} onChange={() => toggle('price', String(i))} className="h-4 w-4 accent-[#151311]" />{b > 9999 ? `${money(a)}+` : `${money(a)} – ${money(b)}`}</label></li>
          ))}
        </ul>
      </fieldset>
      <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" checked={sale} onChange={() => set('sale', sale ? '' : '1')} className="h-4 w-4 accent-[#9E4426]" /><span className="text-kola">{L('On sale', 'En solde')}</span></label>
      {active > 0 && <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="label link-u text-ink-soft">{L('Clear all filters', 'Effacer les filtres')}</button>}
    </div>
  );

  return (
    <div className="wrap pb-24 pt-10 md:pt-14">
      <header className="max-w-3xl">
        <p className="label text-kola">Emelie.j</p>
        <h1 className="mt-2 text-6xl md:text-8xl">{title}</h1>
        {intro && <p className="mt-4 text-lg text-ink-soft">{t(intro)}</p>}
      </header>
      <div className="sticky top-[4.5rem] z-20 -mx-5 mt-8 flex items-center justify-between gap-4 border-y border-linen-line bg-linen/95 px-5 py-3 md:mx-0 md:px-0">
        <button type="button" onClick={() => setPanel(true)} className="label flex items-center gap-2 lg:hidden"><i className="ri-equalizer-line text-lg" aria-hidden="true" />{L('Filter', 'Filtrer')}{active > 0 && ` (${active})`}</button>
        <p className="hidden text-sm text-ink-soft lg:block" aria-live="polite">{shown.length} {L('pieces', 'pièces')}</p>
        <label className="flex items-center gap-2 text-sm">
          <span className="label text-ink-soft">{L('Sort', 'Trier')}</span>
          <select value={sort} onChange={(e) => set('sort', e.target.value === 'featured' ? '' : e.target.value)} className="cursor-pointer bg-transparent py-2 outline-none">
            <option value="featured">{L('Featured', 'En vedette')}</option>
            <option value="new">{L('Newest', 'Nouveautés')}</option>
            <option value="price-asc">{L('Price: low to high', 'Prix croissant')}</option>
            <option value="price-desc">{L('Price: high to low', 'Prix décroissant')}</option>
          </select>
        </label>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block" aria-label={L('Filters', 'Filtres')}><div className="sticky top-40">{Filters}</div></aside>
        <div>
          <p className="mb-6 text-sm text-ink-soft lg:hidden" aria-live="polite">{shown.length} {L('pieces', 'pièces')}</p>
          {shown.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
              {shown.map((p, k) => <ProductCard key={p.slug} p={p} priority={k < 3} sizes="(min-width:1024px) 26vw, 48vw" />)}
            </div>
          ) : (
            <div className="py-24 text-center">
              <p className="font-display text-4xl">{L('No pieces match these filters.', 'Aucune pièce ne correspond à ces filtres.')}</p>
              <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="btn-line mt-8">{L('Clear filters', 'Effacer les filtres')}</button>
            </div>
          )}
        </div>
      </div>
      {panel && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={L('Filters', 'Filtres')}>
          <button type="button" className="scrim absolute inset-0 bg-ink/50" onClick={() => setPanel(false)} aria-label={L('Close filters', 'Fermer les filtres')} />
          <div className="drawer-left absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-linen">
            <div className="flex h-16 items-center justify-between border-b border-linen-line px-5"><p className="font-display text-2xl">{L('Filters', 'Filtres')}</p><button type="button" onClick={() => setPanel(false)} className="flex h-11 w-11 items-center justify-center text-2xl" aria-label={L('Close filters', 'Fermer les filtres')}><i className="ri-close-line" aria-hidden="true" /></button></div>
            <div className="flex-1 overflow-y-auto p-5">{Filters}</div>
            <div className="border-t border-linen-line p-5"><button type="button" onClick={() => setPanel(false)} className="btn-ink w-full">{L(`Show ${shown.length} pieces`, `Voir ${shown.length} pièces`)}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
