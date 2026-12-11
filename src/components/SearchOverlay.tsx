import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { categories, collections, products, types } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import Img from './Img';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Full-screen search across names, colours, fabrics, types and collections, in both languages. */
export default function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { L, t, productUrl, to } = useLang();
  const { money } = useStore();
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 50);
    document.body.style.overflow = 'hidden';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', k); };
  }, [open, onClose]);
  const hits = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return products.filter((p) => {
      const hay = norm([p.name.en, p.name.fr, p.colour.en, p.colour.fr, p.fabric.en, p.fabric.fr, p.description.en, p.description.fr,
        ...[categories.find((c) => c.id === p.category), collections.find((c) => c.id === p.collection), types.find((c) => c.id === p.type)].flatMap((x) => (x ? [x.name.en, x.name.fr] : []))].join(' '));
      return words.every((w) => hay.includes(w));
    }).slice(0, 12);
  }, [q]);
  if (!open) return null;
  const ideas = [L('Agbada', 'Agbada'), L('Evening gown', 'Robe de soirée'), L('Ankara', 'Ankara'), L('Suit', 'Costume'), L('Kaftan', 'Caftan'), L('Head wrap', 'Foulard')];
  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-linen" role="dialog" aria-modal="true" aria-label={L('Search', 'Rechercher')}>
      <div className="wrap py-6">
        <div className="flex items-center gap-4 border-b border-ink pb-3">
          <i className="ri-search-line text-2xl" aria-hidden="true" />
          <label htmlFor="s-q" className="sr-only">{L('Search the shop', 'Rechercher dans la boutique')}</label>
          <input id="s-q" ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('What are you looking for?', 'Que cherchez-vous ?')} className="w-full bg-transparent font-display text-3xl outline-none placeholder:text-ink-soft/60 md:text-5xl" />
          <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center text-2xl" aria-label={L('Close search', 'Fermer la recherche')}><i className="ri-close-line" aria-hidden="true" /></button>
        </div>
        {!q && (
          <div className="mt-8 flex flex-wrap gap-2">
            {ideas.map((i) => <button key={i} type="button" onClick={() => setQ(i)} className="chip border-linen-line hover:border-ink">{i}</button>)}
          </div>
        )}
        {q && (
          <p className="mt-6 label text-ink-soft" aria-live="polite">{hits.length ? L(`${hits.length} results`, `${hits.length} résultats`) : L('No pieces match. Try another word.', 'Aucune pièce ne correspond. Essayez un autre mot.')}</p>
        )}
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:grid-cols-6">
          {hits.map((p) => (
            <li key={p.slug}>
              <Link to={productUrl(p.slug)} onClick={onClose} className="group block">
                <div className="aspect-[3/4] overflow-hidden bg-linen-2"><Img src={p.images[0]} alt={t(p.alt)} width={360} ratio={4 / 3} sizes="16vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
                <p className="mt-2 font-display text-lg leading-tight">{t(p.name)}</p>
                <p className="text-sm text-ink-soft">{money(p.price)}</p>
              </Link>
            </li>
          ))}
        </ul>
        {q && hits.length > 0 && <Link to={`${to('shop')}?q=${encodeURIComponent(q)}`} onClick={onClose} className="btn-line mt-10">{L('See all results', 'Voir tous les résultats')}</Link>}
      </div>
    </div>
  );
}
