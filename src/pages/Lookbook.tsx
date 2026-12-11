import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { editorial, products } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import Img from '../components/Img';

/** Editorial gallery. Each frame links to the piece it shows when there is one in the shop. */
export default function Lookbook() {
  const { L, t, productUrl, to } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const frames = editorial.lookbook.map((src) => ({ src, p: products.find((x) => x.images.some((i) => i.split('?')[0] === src.split('?')[0])) }));
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((o) => (o! + 1) % frames.length);
      if (e.key === 'ArrowLeft') setOpen((o) => (o! - 1 + frames.length) % frames.length);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, frames.length]);
  const cur = open !== null ? frames[open] : null;
  return (
    <div className="pb-24">
      <header className="wrap pb-12 pt-10 md:pt-14">
        <p className="label text-kola">{L('Season edit', 'Édition de saison')}</p>
        <h1 className="mt-2 text-7xl md:text-[9rem] md:leading-[0.9]">Lookbook</h1>
        <p className="mt-5 max-w-xl text-lg text-ink-soft">{L('Heritage prints, classic tailoring and evening silhouettes, worn the way they are meant to be.', 'Imprimés héritage, tailleur classique et silhouettes du soir, portés comme ils doivent l’être.')}</p>
      </header>
      <div className="wrap columns-2 gap-3 md:columns-3 md:gap-5 [&>*]:mb-3 md:[&>*]:mb-5">
        {frames.map((f, k) => (
          <button key={f.src} type="button" onClick={() => setOpen(k)} className="group relative block w-full overflow-hidden break-inside-avoid" data-reveal data-reveal-delay={String(k % 3)}>
            <Img src={f.src} alt={f.p ? t(f.p.alt) : L('Look from the Emelie.j edit', 'Look de l’édition Emelie.j')} width={800} sizes="(min-width:768px) 32vw, 50vw" className={`w-full object-cover transition-transform duration-[1.6s] group-hover:scale-105 ${k % 4 === 1 ? 'aspect-[4/5]' : 'aspect-[2/3]'}`} />
            {f.p && <span className="absolute inset-x-0 bottom-0 translate-y-full bg-linen/95 p-3 text-left text-sm transition-transform duration-500 group-hover:translate-y-0">{t(f.p.name)}</span>}
          </button>
        ))}
      </div>
      <div className="wrap mt-16 text-center"><Link to={to('shop')} className="btn-ink">{L('Shop the collection', 'Voir la collection')}</Link></div>
      {cur && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4" role="dialog" aria-modal="true" aria-label="Lookbook">
          <button type="button" onClick={() => setOpen(null)} className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center text-3xl text-linen" aria-label={L('Close', 'Fermer')}><i className="ri-close-line" aria-hidden="true" /></button>
          <button type="button" onClick={() => setOpen((open! - 1 + frames.length) % frames.length)} className="absolute left-2 flex h-12 w-12 items-center justify-center text-3xl text-linen md:left-8" aria-label={L('Previous', 'Précédente')}><i className="ri-arrow-left-line" aria-hidden="true" /></button>
          <figure className="flex max-h-full flex-col items-center">
            <Img src={cur.src} alt={cur.p ? t(cur.p.alt) : ''} width={1400} sizes="90vw" className="max-h-[80vh] w-auto object-contain" />
            {cur.p && <figcaption className="mt-4 text-linen"><Link to={productUrl(cur.p.slug)} className="link-u label">{t(cur.p.name)} · {L('Shop this look', 'Voir cette pièce')}</Link></figcaption>}
          </figure>
          <button type="button" onClick={() => setOpen((open! + 1) % frames.length)} className="absolute right-2 flex h-12 w-12 items-center justify-center text-3xl text-linen md:right-8" aria-label={L('Next', 'Suivante')}><i className="ri-arrow-right-line" aria-hidden="true" /></button>
        </div>
      )}
    </div>
  );
}
