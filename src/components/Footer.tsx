import { useState } from 'react';
import { Link } from 'react-router-dom';
import site from '../content/site.json';
import { useLang } from '../lib/i18n';
import { useShopLinks, CurrencyLang } from './Header';
import { Monogram, Wordmark } from './Logo';

export default function Footer() {
  const { L, t, to } = useLang();
  const { cats, cols, shop } = useShopLinks();
  const [joined, setJoined] = useState(false);
  const mail = site.contact.email;
  const join = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    // Until a newsletter tool is connected, the sign-up reaches Emelie.j by email.
    window.location.href = `mailto:${mail}?subject=${encodeURIComponent(L('Newsletter sign-up', 'Inscription à l’infolettre'))}&body=${encodeURIComponent(String(email))}`;
    setJoined(true);
  };
  const help: [Parameters<typeof to>[0], string][] = [['shipping', L('Shipping & returns', 'Livraison et retours')], ['sizes', L('Size guide', 'Guide des tailles')], ['custom', L('Made to measure', 'Sur mesure')], ['faq', 'FAQ'], ['contact', 'Contact']];
  return (
    <footer className="relative overflow-hidden bg-ink text-linen">
      <Monogram className="pointer-events-none absolute -right-24 -top-10 h-[34rem] w-auto opacity-[0.07]" fill="#F3EEE7" stroke="none" />
      <div className="wrap relative grid gap-12 border-b border-ink-line py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-4xl leading-tight md:text-5xl">{L('Be first to see', 'Soyez les premiers à voir')}<br /><em className="text-kola-soft">{L('every new collection.', 'chaque nouvelle collection.')}</em></p>
          {joined ? (
            <p className="mt-6 text-linen/80">{L('Thank you. Your email app is open: press send to confirm.', 'Merci. Votre application courriel est ouverte : appuyez sur envoyer pour confirmer.')}</p>
          ) : (
            <form onSubmit={join} className="mt-6 flex max-w-md border-b border-linen/60">
              <label htmlFor="nl" className="sr-only">Email</label>
              <input id="nl" name="email" type="email" required placeholder={L('Your email', 'Votre courriel')} className="w-full bg-transparent py-3 text-linen outline-none placeholder:text-linen/50" />
              <button type="submit" className="label shrink-0 px-2 hover:text-kola-soft">{L('Join', 'S’inscrire')} <i className="ri-arrow-right-line" aria-hidden="true" /></button>
            </form>
          )}
        </div>
        <nav className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-3" aria-label={L('Footer', 'Pied de page')}>
          <div>
            <h2 className="label text-linen/60">{L('Shop', 'Boutique')}</h2>
            <ul className="mt-4 space-y-2.5 text-[0.95rem]">
              <li><Link to={shop} className="link-u">{L('Everything', 'Tout voir')}</Link></li>
              {cats.map((c) => <li key={c.id}><Link to={c.href} className="link-u">{c.label}</Link></li>)}
              {cols.map((c) => <li key={c.id}><Link to={c.href} className="link-u">{c.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2 className="label text-linen/60">{L('Help', 'Aide')}</h2>
            <ul className="mt-4 space-y-2.5 text-[0.95rem]">{help.map(([k, label]) => <li key={k}><Link to={to(k)} className="link-u">{label}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className="label text-linen/60">{L('The house', 'La maison')}</h2>
            <ul className="mt-4 space-y-2.5 text-[0.95rem]">
              <li><Link to={to('about')} className="link-u">{L('Our story', 'Notre histoire')}</Link></li>
              <li><Link to={to('lookbook')} className="link-u">Lookbook</Link></li>
              <li><Link to={to('wishlist')} className="link-u">{L('Wishlist', 'Favoris')}</Link></li>
              <li><a href={`mailto:${mail}`} className="link-u break-all">{mail}</a></li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="wrap relative flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5"><Wordmark light className="h-8 w-auto" /><p className="text-sm text-linen/60">{t(site.base)}</p></div>
        <div className="flex flex-wrap items-center gap-5 text-2xl text-linen/70" aria-label={L('Accepted payments', 'Paiements acceptés')}>
          <i className="ri-visa-line" aria-hidden="true" /><i className="ri-mastercard-line" aria-hidden="true" /><i className="ri-apple-fill" aria-hidden="true" /><i className="ri-google-fill" aria-hidden="true" />
          <span className="sr-only">Visa, Mastercard, Apple Pay, Google Pay</span>
          <CurrencyLang dark />
        </div>
      </div>
      <div className="wrap relative flex flex-wrap gap-x-6 gap-y-2 pb-8 text-xs text-linen/50">
        <p>© {new Date().getFullYear()} Emelie.j</p>
        <Link to={to('privacy')} className="hover:text-linen">{L('Privacy', 'Confidentialité')}</Link>
        <Link to={to('terms')} className="hover:text-linen">{L('Terms of sale', 'Conditions de vente')}</Link>
      </div>
    </footer>
  );
}
