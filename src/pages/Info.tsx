import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import site from '../content/site.json';
import { zones } from '../lib/catalog';
import { ROUTES, useLang, type RouteKey } from '../lib/i18n';
import { useStore } from '../lib/store';
import { SizeTable } from '../components/SizeGuide';

type Block = { h: string; p: (string | ReactNode)[] };

/** Help pages: size guide, shipping and returns, FAQ, privacy, terms. */
export default function Info() {
  const { pathname } = useLocation();
  const { L, t, lang, to } = useLang();
  const { money } = useStore();
  const clean = pathname.replace(/\/+$/, '') || '/';
  const key = (['sizes', 'shipping', 'faq', 'privacy', 'terms'] as RouteKey[]).find((k) => ROUTES[k][lang] === clean) ?? 'faq';
  const r = site.returnsDays;
  const email = <a key="m" href={`mailto:${site.contact.email}`} className="underline">{site.contact.email}</a>;

  const pages: Record<string, { title: string; kicker: string; intro?: string; top?: ReactNode; blocks: Block[] }> = {
    sizes: {
      kicker: L('Fit', 'Coupe'),
      title: L('Size guide', 'Guide des tailles'),
      intro: L('Our sizes follow body measurements. Measure yourself with a soft tape and compare with the chart below.', 'Nos tailles suivent les mesures du corps. Mesurez-vous avec un mètre ruban souple et comparez avec le tableau ci-dessous.'),
      top: <div className="bg-linen-2 p-6 md:p-8"><SizeTable /></div>,
      blocks: [
        { h: L('How to measure', 'Comment mesurer'), p: [L('Bust or chest: around the fullest part, keeping the tape level. Waist: around the narrowest part. Hips: around the fullest part, feet together. Neck: around the base, one finger under the tape.', 'Poitrine : au point le plus fort, ruban bien horizontal. Taille : au point le plus fin. Hanches : au point le plus fort, pieds joints. Cou : à la base, un doigt sous le ruban.')] },
        { h: L('His & Hers sets', 'Ensembles pour lui et elle'), p: [L('Sizes are shown as her size / his size, for example “M/L”. If you need a different combination, write the sizes in the note at checkout or contact us.', 'Les tailles sont indiquées taille elle / taille lui, par exemple « M/L ». Pour une autre combinaison, indiquez les tailles dans la note au paiement ou écrivez-nous.')] },
        { h: L('Between two sizes?', 'Entre deux tailles ?'), p: [L('Choose the larger size, or ', 'Prenez la plus grande, ou '), <Link key="c" to={to('custom')} className="underline">{L('order made to measure', 'commandez sur mesure')}</Link>, '.'] },
      ],
    },
    shipping: {
      kicker: L('Delivery', 'Livraison'),
      title: L('Shipping & returns', 'Livraison et retours'),
      intro: L('Every order ships from Canada with tracking. Rates are shown in your bag before you pay.', 'Chaque commande part du Canada avec suivi. Les tarifs s’affichent dans votre panier avant le paiement.'),
      top: (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead><tr className="border-b border-ink"><th className="py-3 pr-4 font-medium">{L('Destination', 'Destination')}</th><th className="py-3 pr-4 font-medium">{L('Rate', 'Tarif')}</th><th className="py-3 font-medium">{L('Delivery time', 'Délai')}</th></tr></thead>
            <tbody>
              {zones.map((z) => (
                <tr key={z.id} className="border-b border-linen-line">
                  <td className="py-4 pr-4">{t(z.name)}</td>
                  <td className="py-4 pr-4">{money(z.rate)}{z.id === 'CA' ? L(` · free over ${money(site.shipping.freeOver)}`, ` · offerte dès ${money(site.shipping.freeOver)}`) : ''}</td>
                  <td className="py-4 text-ink-soft">{t(z.days)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
      blocks: [
        { h: L('Processing time', 'Délai de préparation'), p: [L('Ready-to-wear pieces leave the studio within 1 to 3 business days. Made-to-order and VIP couture pieces need 3 to 5 weeks before shipping; we confirm the date by email.', 'Le prêt-à-porter quitte l’atelier sous 1 à 3 jours ouvrables. Les pièces sur commande et la couture VIP demandent 3 à 5 semaines avant l’expédition ; nous confirmons la date par courriel.')] },
        { h: L('Duties and taxes', 'Droits et taxes'), p: [L('Canadian sales taxes are added at checkout when they apply. Outside Canada, your country may charge import duties or taxes on delivery; these are paid by the receiver.', 'Les taxes de vente canadiennes s’ajoutent au paiement lorsqu’elles s’appliquent. Hors du Canada, votre pays peut percevoir des droits ou taxes d’importation à la livraison ; ils sont à la charge du destinataire.')] },
        { h: L('Returns', 'Retours'), p: [L(`Ready-to-wear pieces can be returned within ${r} days of delivery, unworn, unwashed and with their tags. Write to us first at `, `Le prêt-à-porter peut être retourné sous ${r} jours après la livraison, non porté, non lavé et étiqueté. Écrivez-nous d’abord à `), email, L(' with your order number. Refunds go back to the original payment method once the piece is received and checked. Return shipping is paid by the customer unless the piece arrived damaged or incorrect.', ' avec votre numéro de commande. Le remboursement se fait sur le moyen de paiement initial dès réception et vérification. Les frais de retour sont à la charge du client, sauf pièce abîmée ou erronée.')] },
        { h: L('Final sale', 'Vente finale'), p: [L('Made-to-order, made-to-measure and VIP couture pieces, head wraps and sale items are final sale. Exchanges for size are possible on ready-to-wear when stock allows.', 'Les pièces sur commande, sur mesure et couture VIP, les foulards de tête et les articles soldés sont en vente finale. L’échange de taille est possible sur le prêt-à-porter selon le stock.')] },
      ],
    },
    faq: {
      kicker: L('Help', 'Aide'),
      title: L('Questions', 'Questions'),
      blocks: [
        { h: L('Do you ship worldwide?', 'Livrez-vous partout dans le monde ?'), p: [L('Yes. We ship from Canada to North America, Europe, the United Kingdom, Africa, the Caribbean, the Middle East, Asia and Oceania, with tracking. ', 'Oui. Nous expédions du Canada vers l’Amérique du Nord, l’Europe, le Royaume-Uni, l’Afrique, les Caraïbes, le Moyen-Orient, l’Asie et l’Océanie, avec suivi. '), <Link key="s" to={to('shipping')} className="underline">{L('See rates', 'Voir les tarifs')}</Link>] },
        { h: L('Which currency will I pay in?', 'Dans quelle devise vais-je payer ?'), p: [L('All payments are in Canadian dollars. The currency selector shows an approximate price in USD, EUR or GBP; your bank converts the final amount.', 'Tous les paiements sont en dollars canadiens. Le sélecteur de devise affiche un prix approximatif en USD, EUR ou GBP ; votre banque convertit le montant final.')] },
        { h: L('How do I pay?', 'Comment payer ?'), p: [L('Through a secure checkout: Visa, Mastercard, American Express, Apple Pay and Google Pay. We never see or store your card number.', 'Par un paiement sécurisé : Visa, Mastercard, American Express, Apple Pay et Google Pay. Nous ne voyons ni ne conservons jamais votre numéro de carte.')] },
        { h: L('Will I get an invoice?', 'Vais-je recevoir une facture ?'), p: [L('Yes. Every order comes with a receipt and an invoice by email, which you can also download as a PDF from the confirmation page.', 'Oui. Chaque commande est accompagnée d’un reçu et d’une facture par courriel, que vous pouvez aussi télécharger en PDF depuis la page de confirmation.')] },
        { h: L('Can I order a piece in my own measurements?', 'Puis-je commander une pièce à mes mesures ?'), p: [L('Yes, any piece or your own idea. ', 'Oui, n’importe quelle pièce ou votre propre idée. '), <Link key="c" to={to('custom')} className="underline">{L('Start a made-to-measure request', 'Faire une demande sur mesure')}</Link>] },
        { h: L('Can I change or cancel my order?', 'Puis-je modifier ou annuler ma commande ?'), p: [L('Write to us within 24 hours at ', 'Écrivez-nous dans les 24 heures à '), email, L('. Once a made-to-order piece is cut, it can no longer be cancelled.', '. Une fois une pièce sur commande coupée, elle ne peut plus être annulée.')] },
        { h: L('How do I care for my pieces?', 'Comment entretenir mes pièces ?'), p: [L('Dry clean embellished, lace and silk pieces. Wash prints by hand in cold water, inside out, and dry in the shade so colours stay bright.', 'Nettoyage à sec pour les pièces brodées, en dentelle et en soie. Lavez les imprimés à la main à l’eau froide, sur l’envers, et séchez à l’ombre pour garder l’éclat des couleurs.')] },
      ],
    },
    privacy: {
      kicker: L('Legal', 'Mentions'),
      title: L('Privacy', 'Confidentialité'),
      blocks: [
        { h: L('What we collect', 'Ce que nous recueillons'), p: [L('Only what is needed to deliver your order and answer you: your name, email, phone, delivery address and the pieces you buy. Payment details are handled by our payment provider, Stripe; we never see your full card number.', 'Seulement ce qui est nécessaire pour livrer votre commande et vous répondre : nom, courriel, téléphone, adresse de livraison et pièces achetées. Les données de paiement sont traitées par notre prestataire, Stripe ; nous ne voyons jamais votre numéro de carte complet.')] },
        { h: L('Your bag and wishlist', 'Panier et favoris'), p: [L('Your bag, wishlist, currency and recently viewed pieces are saved only in your own browser, so they are still there when you come back. We do not use advertising trackers.', 'Votre panier, vos favoris, votre devise et les pièces vues récemment sont enregistrés uniquement dans votre navigateur, pour les retrouver à votre retour. Nous n’utilisons aucun traceur publicitaire.')] },
        { h: L('How we use it', 'Utilisation'), p: [L('To process and ship your order, send your invoice and updates, and answer your messages. We never sell your information. We send news only if you sign up for it, and you can unsubscribe at any time.', 'Pour traiter et expédier votre commande, envoyer votre facture et vos suivis, et répondre à vos messages. Nous ne vendons jamais vos informations. Nous envoyons des nouvelles seulement si vous vous inscrivez, et vous pouvez vous désinscrire à tout moment.')] },
        { h: L('Your rights', 'Vos droits'), p: [L('You can ask to see, correct or delete your information at ', 'Vous pouvez demander à consulter, corriger ou supprimer vos informations à '), email, '.'] },
      ],
    },
    terms: {
      kicker: L('Legal', 'Mentions'),
      title: L('Terms of sale', 'Conditions de vente'),
      blocks: [
        { h: L('Prices', 'Prix'), p: [L('Prices are in Canadian dollars. Taxes and shipping are shown before payment. Amounts in other currencies are estimates only.', 'Les prix sont en dollars canadiens. Taxes et livraison sont indiquées avant le paiement. Les montants dans d’autres devises sont indicatifs.')] },
        { h: L('Orders', 'Commandes'), p: [L('Your order is confirmed once payment is accepted and you receive our confirmation email. If a piece turns out to be unavailable, we contact you and refund it in full.', 'Votre commande est confirmée dès l’acceptation du paiement et la réception de notre courriel de confirmation. Si une pièce n’est plus disponible, nous vous contactons et la remboursons intégralement.')] },
        { h: L('Colours and pictures', 'Couleurs et photos'), p: [L('We photograph our pieces as faithfully as possible. Screens differ, and handmade prints can vary slightly from one piece to another; this is part of their character.', 'Nous photographions nos pièces aussi fidèlement que possible. Les écrans varient, et les imprimés artisanaux peuvent légèrement différer d’une pièce à l’autre ; cela fait partie de leur caractère.')] },
        { h: L('Returns', 'Retours'), p: [L('Our returns policy is part of these terms. ', 'Notre politique de retour fait partie de ces conditions. '), <Link key="s" to={to('shipping')} className="underline">{L('Read it here', 'La lire ici')}</Link>] },
        { h: L('Governing law', 'Droit applicable'), p: [L('These terms are governed by the laws of Ontario and of Canada.', 'Ces conditions sont régies par les lois de l’Ontario et du Canada.')] },
      ],
    },
  };
  const pg = pages[key];
  return (
    <div className="wrap pb-24 pt-10 md:pt-14">
      <header className="max-w-3xl">
        <p className="label text-kola">{pg.kicker}</p>
        <h1 className="mt-2 text-6xl md:text-8xl">{pg.title}</h1>
        {pg.intro && <p className="mt-5 text-lg text-ink-soft">{pg.intro}</p>}
      </header>
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="min-w-0 space-y-12 lg:col-span-8">
          {pg.top}
          {key === 'faq' ? (
            <div className="border-t border-linen-line">
              {pg.blocks.map((b, k) => (
                <details key={b.h} className="group border-b border-linen-line" open={k === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-2xl md:text-3xl">{b.h}<i className="ri-add-line shrink-0 text-xl transition-transform duration-300 group-open:rotate-45" aria-hidden="true" /></summary>
                  <p className="max-w-2xl pb-6 text-lg leading-relaxed text-ink-soft">{b.p}</p>
                </details>
              ))}
            </div>
          ) : (
            pg.blocks.map((b) => (
              <section key={b.h}>
                <h2 className="text-3xl md:text-4xl">{b.h}</h2>
                <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">{b.p}</p>
              </section>
            ))
          )}
        </div>
        <aside className="lg:col-span-4">
          <nav className="bg-linen-2 p-6 lg:sticky lg:top-28" aria-label={L('Help', 'Aide')}>
            <p className="label text-ink-soft">{L('Help', 'Aide')}</p>
            <ul className="mt-4 space-y-3">
              {(['sizes', 'shipping', 'faq', 'contact', 'privacy', 'terms'] as RouteKey[]).map((k) => (
                <li key={k}><Link to={to(k)} aria-current={k === key ? 'page' : undefined} className={k === key ? 'text-kola' : 'hover:text-kola'}>{{ sizes: L('Size guide', 'Guide des tailles'), shipping: L('Shipping & returns', 'Livraison et retours'), faq: 'FAQ', contact: L('Contact', 'Contact'), privacy: L('Privacy', 'Confidentialité'), terms: L('Terms of sale', 'Conditions de vente') }[k as string]}</Link></li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
