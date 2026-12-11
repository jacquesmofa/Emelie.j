import { useState } from 'react';
import { Link } from 'react-router-dom';
import site from '../content/site.json';
import { countries, freeOverFor, zoneFor } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import Img from '../components/Img';
import ProductCard from '../components/ProductCard';
import { products } from '../lib/catalog';

export default function Cart() {
  const { L, t, lang, productUrl, to } = useLang();
  const s = useStore();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [fallback, setFallback] = useState(false);
  const zone = zoneFor(s.country);
  const free = freeOverFor(zone);
  const total = s.subtotal + s.shipping;
  const sizeLabel = (x: string) => (x === 'One size' ? L('One size', 'Taille unique') : x === 'Made to measure' ? L('Made to measure', 'Sur mesure') : x);

  const orderText = () =>
    [
      ...s.lines.map((l) => `• ${l.product.name[lang]} (${l.product.slug}) · ${L('size', 'taille')} ${l.size} · × ${l.qty} · CA$${l.product.price * l.qty}`),
      `${L('Subtotal', 'Sous-total')}: CA$${s.subtotal}`,
      `${L('Shipping to', 'Livraison vers')} ${s.country}: CA$${s.shipping}`,
      `${L('Total', 'Total')}: CA$${total}`,
      note ? `\n${L('Note', 'Note')}: ${note}` : '',
    ].join('\n');

  const mailOrder = () => {
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(L('Order request', 'Demande de commande') + ' · Emelie.j')}&body=${encodeURIComponent(`${L('Hello Emelie.j, I would like to order:', 'Bonjour Emelie.j, je souhaite commander :')}\n\n${orderText()}\n\n${L('My name, phone and delivery address:', 'Mon nom, téléphone et adresse de livraison :')}\n`)}`;
  };

  const checkout = async () => {
    setBusy(true);
    try {
      const r = await fetch(`${__BASE_PATH__.replace(/\/$/, '')}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines: s.lines.map(({ slug, size, qty }) => ({ slug, size, qty })), country: s.country, lang, note }),
      });
      const j = (await r.json().catch(() => ({}))) as { url?: string };
      if (r.ok && j.url) { window.location.href = j.url; return; }
      setFallback(true);
    } catch {
      setFallback(true);
    }
    setBusy(false);
  };

  if (!s.lines.length)
    return (
      <div className="wrap py-24 text-center md:py-32">
        <h1 className="text-6xl md:text-8xl">{L('Your bag is empty.', 'Votre panier est vide.')}</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-ink-soft">{L('Start with what everyone is wearing this season.', 'Commencez par les pièces les plus portées de la saison.')}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to={`${to('shop')}?category=women`} className="btn-ink">{L('Shop women', 'Femme')}</Link>
          <Link to={`${to('shop')}?category=men`} className="btn-line">{L('Shop men', 'Homme')}</Link>
        </div>
        <div className="mt-20 grid grid-cols-2 gap-x-4 gap-y-10 text-left md:gap-x-6 lg:grid-cols-4">
          {products.filter((p) => p.featured).slice(0, 4).map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </div>
    );

  return (
    <div className="wrap pb-24 pt-10 md:pt-14">
      <h1 className="text-6xl md:text-8xl">{L('Your bag', 'Votre panier')} <span className="font-sans text-2xl text-ink-soft">({s.count})</span></h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <ul className="divide-y divide-linen-line self-start border-y border-linen-line lg:col-span-7">
          {s.lines.map((l) => (
            <li key={l.slug + l.size} className="flex gap-5 py-6">
              <Link to={productUrl(l.slug)} className="w-28 shrink-0 md:w-36"><Img src={l.product.images[0]} alt={t(l.product.alt)} width={300} ratio={4 / 3} sizes="9rem" className="aspect-[3/4] w-full object-cover" /></Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link to={productUrl(l.slug)} className="font-display text-2xl leading-tight hover:text-kola md:text-3xl">{t(l.product.name)}</Link>
                    <p className="mt-1 text-sm text-ink-soft">{t(l.product.colour)} · {sizeLabel(l.size)}</p>
                    {l.product.madeToOrder && <p className="mt-1 text-xs text-kola">{L('Made to order · 3–5 weeks', 'Sur commande · 3 à 5 semaines')}</p>}
                  </div>
                  <p className="shrink-0">{s.money(l.product.price * l.qty)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <div className="flex items-center border border-linen-line">
                    <button type="button" onClick={() => s.setQty(l.slug, l.size, l.qty - 1)} className="h-10 w-10" aria-label={L('One less', 'Un de moins')}>−</button>
                    <span className="w-8 text-center">{l.qty}</span>
                    <button type="button" onClick={() => s.setQty(l.slug, l.size, l.qty + 1)} className="h-10 w-10" aria-label={L('One more', 'Un de plus')}>+</button>
                  </div>
                  <div className="flex gap-5 text-sm">
                    <button type="button" onClick={() => { if (!s.wishlist.includes(l.slug)) s.toggleWish(l.slug); s.remove(l.slug, l.size); }} className="link-u">{L('Save for later', 'Mettre de côté')}</button>
                    <button type="button" onClick={() => s.remove(l.slug, l.size)} className="link-u text-ink-soft">{L('Remove', 'Retirer')}</button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="lg:col-span-5" aria-label={L('Order summary', 'Récapitulatif')}>
          <div className="bg-linen-2 p-6 md:p-8 lg:sticky lg:top-28">
            <h2 className="text-4xl">{L('Summary', 'Récapitulatif')}</h2>
            <label className="mt-6 block">
              <span className="label text-ink-soft">{L('Ship to', 'Livrer à')}</span>
              <select value={s.country} onChange={(e) => s.setCountry(e.target.value)} className="field mt-2 cursor-pointer">
                {countries(lang).map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </label>
            <dl className="mt-6 space-y-3">
              <div className="flex justify-between"><dt>{L('Subtotal', 'Sous-total')}</dt><dd>{s.money(s.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>{L('Shipping', 'Livraison')} <span className="text-sm text-ink-soft">({t(zone.days)})</span></dt><dd>{s.shipping ? s.money(s.shipping) : L('Free', 'Offerte')}</dd></div>
              <div className="flex justify-between text-sm text-ink-soft"><dt>{L('Taxes', 'Taxes')}</dt><dd>{L('Calculated at checkout', 'Calculées au paiement')}</dd></div>
              <div className="flex justify-between border-t border-linen-line pt-4 text-xl"><dt>{L('Total', 'Total')}</dt><dd>{s.money(total)}</dd></div>
            </dl>
            {free > 0 && s.subtotal < free && <p className="mt-4 text-sm text-kola">{L(`Add ${s.money(free - s.subtotal)} for free shipping.`, `Encore ${s.money(free - s.subtotal)} pour la livraison offerte.`)}</p>}
            {s.currency.code !== 'CAD' && <p className="mt-3 text-xs text-ink-soft">{L(`You pay CA$${total} at checkout. Amounts in ${s.currency.code} are approximate.`, `Vous payez ${total} $ CA au paiement. Les montants en ${s.currency.code} sont approximatifs.`)}</p>}
            <label className="mt-6 block">
              <span className="label text-ink-soft">{L('Note for the atelier (optional)', 'Note pour l’atelier (facultatif)')}</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, 450))} rows={2} className="field mt-2 resize-none" placeholder={L('Event date, gift message…', 'Date de l’événement, message cadeau…')} />
            </label>
            <button type="button" onClick={checkout} disabled={busy} className="btn-kola mt-6 w-full">
              {busy ? <><i className="ri-loader-4-line animate-spin" aria-hidden="true" /> {L('Opening secure checkout…', 'Ouverture du paiement sécurisé…')}</> : <><i className="ri-lock-line" aria-hidden="true" /> {L('Secure checkout', 'Paiement sécurisé')}</>}
            </button>
            {fallback && (
              <div className="mt-4 border border-kola p-4 text-sm" role="alert">
                <p>{L('Online payment is not open yet. Send us your order by email and we will reply with a secure payment link and your invoice.', 'Le paiement en ligne n’est pas encore ouvert. Envoyez-nous votre commande par courriel : nous répondrons avec un lien de paiement sécurisé et votre facture.')}</p>
                <button type="button" onClick={mailOrder} className="btn-ink mt-4 w-full"><i className="ri-mail-send-line" aria-hidden="true" /> {L('Send my order by email', 'Envoyer ma commande par courriel')}</button>
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-2xl text-ink-soft" aria-label={L('Accepted payments', 'Paiements acceptés')}>
              <i className="ri-visa-line" aria-hidden="true" /><i className="ri-mastercard-line" aria-hidden="true" /><i className="ri-apple-fill" aria-hidden="true" /><i className="ri-google-fill" aria-hidden="true" />
              <span className="text-xs">{L('Cards, Apple Pay, Google Pay', 'Cartes, Apple Pay, Google Pay')}</span>
            </div>
            <ul className="mt-6 space-y-2 border-t border-linen-line pt-6 text-sm text-ink-soft">
              <li><i className="ri-file-text-line mr-2 text-kola" aria-hidden="true" />{L('An invoice is emailed with every order.', 'Une facture est envoyée par courriel à chaque commande.')}</li>
              <li><i className="ri-arrow-go-back-line mr-2 text-kola" aria-hidden="true" />{L(`${site.returnsDays}-day returns on ready-to-wear.`, `Retours sous ${site.returnsDays} jours sur le prêt-à-porter.`)} <Link to={to('shipping')} className="underline">{L('Details', 'Détails')}</Link></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
