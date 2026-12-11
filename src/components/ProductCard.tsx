import { useState } from 'react';
import { Link } from 'react-router-dom';
import { discount, oneSize, type Product } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import Img from './Img';

/** Shop card: second picture on hover, wishlist heart, badges, and quick-add by size (desktop). */
export default function ProductCard({ p, priority = false, sizes = '(min-width:1024px) 24vw, 48vw' }: { p: Product; priority?: boolean; sizes?: string }) {
  const { L, t, productUrl } = useLang();
  const { money, add, wishlist, toggleWish } = useStore();
  const [picked, setPicked] = useState<string | null>(null);
  const off = discount(p);
  const wished = wishlist.includes(p.slug);
  const quick = (s: string) => { setPicked(s); add(p.slug, s); };
  return (
    <article className="card group relative">
      <div className="card-media relative aspect-[3/4] overflow-hidden bg-linen-2">
        <Link to={productUrl(p.slug)} aria-label={t(p.name)} tabIndex={-1}>
          <Img src={p.images[0]} alt={t(p.alt)} width={700} ratio={4 / 3} sizes={sizes} priority={priority} className="h-full w-full object-cover" />
          {p.images[1] && <Img src={p.images[1]} alt="" width={700} ratio={4 / 3} sizes={sizes} className="h-full w-full object-cover" />}
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {p.collection === 'vip' && <span className="bg-ink px-2.5 py-1 label !text-[0.62rem] text-linen">VIP</span>}
          {p.new && <span className="bg-linen px-2.5 py-1 label !text-[0.62rem]">{L('New', 'Nouveau')}</span>}
          {off > 0 && <span className="bg-kola px-2.5 py-1 label !text-[0.62rem] text-linen">−{off}%</span>}
        </div>
        <button type="button" onClick={() => toggleWish(p.slug)} aria-pressed={wished} aria-label={wished ? L(`Remove ${t(p.name)} from wishlist`, `Retirer ${t(p.name)} des favoris`) : L(`Save ${t(p.name)} to wishlist`, `Ajouter ${t(p.name)} aux favoris`)} className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-linen/85 text-lg transition-colors hover:text-kola">
          <i className={wished ? 'ri-heart-fill text-kola' : 'ri-heart-line'} aria-hidden="true" />
        </button>
        {!p.soldOut && (
          <div className="quick absolute inset-x-0 bottom-0 hidden bg-linen/95 p-3 md:block">
            {oneSize(p) ? (
              <button type="button" onClick={() => quick(p.sizes[0])} className="btn-ink !min-h-[42px] w-full !text-[0.7rem]">{L('Add to bag', 'Ajouter au panier')}</button>
            ) : (
              <>
                <p className="label !text-[0.62rem] text-ink-soft">{L('Quick add', 'Ajout rapide')}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.sizes.filter((s) => s !== 'Made to measure').map((s) => (
                    <button key={s} type="button" onClick={() => quick(s)} className={`min-h-[34px] min-w-[38px] border px-2 text-xs transition-colors ${picked === s ? 'border-ink bg-ink text-linen' : 'border-linen-line hover:border-ink'}`}>{s}</button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
      <Link to={productUrl(p.slug)} className="mt-3 block">
        <h3 className="font-display text-[1.25rem] leading-tight md:text-[1.4rem]">{t(p.name)}</h3>
        <p className="mt-1 flex items-baseline gap-2 text-sm">
          <span className={off ? 'text-kola' : ''}>{money(p.price)}</span>
          {off > 0 && <s className="text-ink-soft">{money(p.compareAt!)}</s>}
          {p.madeToOrder && <span className="text-ink-soft">· {L('Made to order', 'Sur commande')}</span>}
        </p>
        <p className="mt-0.5 text-sm text-ink-soft">{t(p.colour)}</p>
      </Link>
    </article>
  );
}
