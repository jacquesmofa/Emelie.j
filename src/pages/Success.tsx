import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import { Monogram } from '../components/Logo';

type Order = { number?: string; email?: string; total?: number; currency?: string; invoiceUrl?: string; invoicePdf?: string };

/** Thank-you page after Stripe: empties the bag and links the invoice when Stripe has it ready. */
export default function Success() {
  const { L, to } = useLang();
  const { clear } = useStore();
  const [params] = useSearchParams();
  const id = params.get('session_id');
  const [order, setOrder] = useState<Order | null>(null);
  useEffect(() => { clear(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!id) return;
    let tries = 0;
    const get = () =>
      fetch(`${__BASE_PATH__.replace(/\/$/, '')}/api/order?session_id=${encodeURIComponent(id)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((o: Order | null) => {
          if (o) setOrder(o);
          if (o && !o.invoiceUrl && ++tries < 4) setTimeout(get, 2500); // Stripe finishes the invoice a few seconds later
        })
        .catch(() => {});
    get();
  }, [id]);
  return (
    <div className="wrap flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <Monogram draw className="h-28 w-auto" />
      <p className="label mt-8 text-kola">{L('Order confirmed', 'Commande confirmée')}</p>
      <h1 className="mt-3 text-6xl md:text-8xl">{L('Thank you.', 'Merci.')}</h1>
      <p className="mt-5 max-w-lg text-lg text-ink-soft">
        {order?.email
          ? L(`Your receipt and invoice are on their way to ${order.email}. We will email you again when your parcel ships, with tracking.`, `Votre reçu et votre facture arrivent à ${order.email}. Nous vous écrirons à nouveau à l’expédition, avec le suivi.`)
          : L('Your receipt and invoice are on their way to your inbox. We will email you again when your parcel ships, with tracking.', 'Votre reçu et votre facture arrivent dans votre boîte courriel. Nous vous écrirons à nouveau à l’expédition, avec le suivi.')}
      </p>
      {order?.number && <p className="mt-4 text-sm">{L('Order', 'Commande')} <strong>{order.number}</strong></p>}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {order?.invoiceUrl && <a href={order.invoiceUrl} target="_blank" rel="noreferrer" className="btn-ink"><i className="ri-file-text-line" aria-hidden="true" /> {L('View my invoice', 'Voir ma facture')}</a>}
        {order?.invoicePdf && <a href={order.invoicePdf} className="btn-line"><i className="ri-download-2-line" aria-hidden="true" /> PDF</a>}
        <Link to={to('shop')} className={order?.invoiceUrl ? 'btn-ghost !border-ink !text-ink' : 'btn-ink'}>{L('Keep shopping', 'Continuer mes achats')}</Link>
      </div>
    </div>
  );
}
