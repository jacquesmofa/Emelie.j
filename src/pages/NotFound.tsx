import { Link } from 'react-router-dom';
import { useLang } from '../lib/i18n';
import { Monogram } from '../components/Logo';

export default function NotFound() {
  const { L, to } = useLang();
  return (
    <div className="wrap flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <Monogram className="h-24 w-auto opacity-40" fill="#151311" stroke="none" />
      <h1 className="mt-8 text-6xl md:text-8xl">{L('This page has left the runway.', 'Cette page a quitté le défilé.')}</h1>
      <p className="mt-5 text-lg text-ink-soft">{L('The piece may be sold out, or the link has changed.', 'La pièce est peut-être épuisée, ou le lien a changé.')}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to={to('home')} className="btn-ink">{L('Home', 'Accueil')}</Link>
        <Link to={to('shop')} className="btn-line">{L('Shop', 'Boutique')}</Link>
      </div>
    </div>
  );
}
