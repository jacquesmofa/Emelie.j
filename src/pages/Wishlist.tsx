import { Link } from 'react-router-dom';
import { bySlug } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const { L, to } = useLang();
  const { wishlist } = useStore();
  const items = wishlist.map(bySlug).filter(Boolean);
  return (
    <div className="wrap pb-24 pt-10 md:pt-14">
      <h1 className="text-6xl md:text-8xl">{L('Wishlist', 'Favoris')}</h1>
      {items.length ? (
        <>
          <p className="mt-4 text-ink-soft">{L('Saved on this device. Tap the heart again to remove a piece.', 'Enregistrés sur cet appareil. Touchez à nouveau le cœur pour retirer une pièce.')}</p>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{items.map((p) => <ProductCard key={p!.slug} p={p!} />)}</div>
        </>
      ) : (
        <div className="py-20">
          <p className="max-w-md text-lg text-ink-soft">{L('Nothing saved yet. Tap the heart on any piece to keep it here.', 'Rien d’enregistré pour l’instant. Touchez le cœur d’une pièce pour la garder ici.')}</p>
          <Link to={to('shop')} className="btn-ink mt-8">{L('Explore the collection', 'Découvrir la collection')}</Link>
        </div>
      )}
    </div>
  );
}
