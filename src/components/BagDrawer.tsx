import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { freeOverFor, zoneFor } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import Img from './Img';

/** Slide-in bag: lines, quantities, free-shipping progress and the way to checkout. */
export default function BagDrawer() {
  const { L, t, to, productUrl } = useLang();
  const s = useStore();
  const zone = zoneFor(s.country);
  const free = freeOverFor(zone);
  const left = free ? Math.max(0, free - s.subtotal) : 0;
  useEffect(() => {
    if (!s.bagOpen) return;
    document.body.style.overflow = 'hidden';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && s.closeBag();
    window.addEventListener('keydown', k);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', k); };
  }, [s.bagOpen, s]);
  if (!s.bagOpen) return null;
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={L('Shopping bag', 'Panier')}>
      <button type="button" className="scrim absolute inset-0 bg-ink/50" onClick={s.closeBag} aria-label={L('Close bag', 'Fermer le panier')} />
      <aside className="drawer absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-linen">
        <div className="flex h-16 items-center justify-between border-b border-linen-line px-5">
          <h2 className="font-display text-2xl">{L('Your bag', 'Votre panier')} <span className="text-ink-soft">({s.count})</span></h2>
          <button type="button" onClick={s.closeBag} className="flex h-11 w-11 items-center justify-center text-2xl" aria-label={L('Close bag', 'Fermer le panier')}><i className="ri-close-line" aria-hidden="true" /></button>
        </div>
        {s.lines.length > 0 && free > 0 && (
          <div className="border-b border-linen-line px-5 py-4">
            <p className="text-sm">{left > 0 ? L(`You are ${s.money(left)} away from free shipping to ${t(zone.name)}.`, `Plus que ${s.money(left)} pour la livraison gratuite (${t(zone.name)}).`) : L(`Free shipping to ${t(zone.name)} unlocked.`, `Livraison gratuite débloquée (${t(zone.name)}).`)}</p>
            <div className="mt-2 h-1 bg-linen-3"><div className="h-full bg-kola transition-all duration-700" style={{ width: `${Math.min(100, (s.subtotal / free) * 100)}%` }} /></div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-5">
          {s.lines.length === 0 ? (
            <div className="py-20 text-center">
              <i className="ri-shopping-bag-3-line text-5xl text-ink-soft" aria-hidden="true" />
              <p className="mt-4 font-display text-3xl">{L('Your bag is empty', 'Votre panier est vide')}</p>
              <Link to={to('shop')} onClick={s.closeBag} className="btn-ink mt-8">{L('Discover the collection', 'Découvrir la collection')}</Link>
            </div>
          ) : (
            <ul>
              {s.lines.map((l) => (
                <li key={l.slug + l.size} className={`flex gap-4 border-b border-linen-line py-5 ${s.justAdded === l.slug ? 'page-in' : ''}`}>
                  <Link to={productUrl(l.slug)} onClick={s.closeBag} className="w-24 shrink-0 bg-linen-2"><Img src={l.product.images[0]} alt={t(l.product.alt)} width={200} ratio={4 / 3} sizes="6rem" className="aspect-[3/4] w-full object-cover" /></Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link to={productUrl(l.slug)} onClick={s.closeBag} className="font-display text-xl leading-tight">{t(l.product.name)}</Link>
                    <p className="mt-1 text-sm text-ink-soft">{L('Size', 'Taille')}: {l.size} · {t(l.product.colour)}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-linen-line">
                        <button type="button" onClick={() => s.setQty(l.slug, l.size, l.qty - 1)} className="h-9 w-9" aria-label={L('One less', 'Un de moins')}>−</button>
                        <span className="w-8 text-center text-sm" aria-live="polite">{l.qty}</span>
                        <button type="button" onClick={() => s.setQty(l.slug, l.size, l.qty + 1)} className="h-9 w-9" aria-label={L('One more', 'Un de plus')}>+</button>
                      </div>
                      <p className="text-sm">{s.money(l.product.price * l.qty)}</p>
                    </div>
                    <button type="button" onClick={() => s.remove(l.slug, l.size)} className="mt-2 self-start text-xs uppercase tracking-[0.16em] text-ink-soft underline-offset-4 hover:underline">{L('Remove', 'Retirer')}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {s.lines.length > 0 && (
          <div className="border-t border-linen-line px-5 py-5">
            <div className="flex justify-between font-display text-2xl"><span>{L('Subtotal', 'Sous-total')}</span><span>{s.money(s.subtotal)}</span></div>
            <p className="mt-1 text-xs text-ink-soft">{L('Shipping and taxes are calculated at checkout.', 'Livraison et taxes calculées au paiement.')}</p>
            <Link to={to('cart')} onClick={s.closeBag} className="btn-ink mt-4 w-full">{L('View bag & checkout', 'Voir le panier et payer')} <i className="ri-lock-line" aria-hidden="true" /></Link>
            <button type="button" onClick={s.closeBag} className="mt-3 w-full text-center text-xs uppercase tracking-[0.16em] text-ink-soft hover:text-ink">{L('Continue shopping', 'Continuer vos achats')}</button>
          </div>
        )}
      </aside>
    </div>
  );
}
