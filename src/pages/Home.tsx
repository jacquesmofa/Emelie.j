import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import site from '../content/site.json';
import { collections, editorial, products } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import Img from '../components/Img';
import ProductCard from '../components/ProductCard';
import { Monogram } from '../components/Logo';

const COLLECTION_IMG: Record<string, string> = {
  vip: 'https://images.pexels.com/photos/29487233/pexels-photo-29487233.jpeg',
  heritage: 'https://images.pexels.com/photos/30088728/pexels-photo-30088728.jpeg',
  classic: 'https://images.pexels.com/photos/32798926/pexels-photo-32798926.jpeg',
  evening: 'https://images.pexels.com/photos/8134676/pexels-photo-8134676.jpeg',
};

/** Horizontal rail of products with arrow buttons (swipe on phones). */
function Rail({ items, label }: { items: typeof products; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:gap-6" role="region" aria-label={label} tabIndex={0}>
        {items.map((p) => <div key={p.slug} className="w-[68%] shrink-0 snap-start sm:w-[40%] lg:w-[23%]"><ProductCard p={p} sizes="(min-width:1024px) 23vw, 68vw" /></div>)}
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={() => go(-1)} className="flex h-11 w-11 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-linen" aria-label="←"><i className="ri-arrow-left-line" aria-hidden="true" /></button>
        <button type="button" onClick={() => go(1)} className="flex h-11 w-11 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-linen" aria-label="→"><i className="ri-arrow-right-line" aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export default function Home() {
  const { L, t, to } = useLang();
  const shop = to('shop');
  const [best, setBest] = useState<'women' | 'men'>('women');
  const newIn = products.filter((p) => p.new);
  const featured = products.filter((p) => p.featured && p.category === best).slice(0, 8);
  const doors = [
    { href: `${shop}?category=women`, img: editorial.hero, alt: t(editorial.heroAlt), label: L('For her', 'Pour elle') },
    { href: `${shop}?collection=vip`, img: COLLECTION_IMG.vip, alt: L('Woman in a black couture gown', 'Femme en robe couture noire'), label: L('VIP Couture', 'Couture VIP') },
    { href: `${shop}?category=men`, img: editorial.him, alt: t(editorial.himAlt), label: L('For him', 'Pour lui') },
  ];
  return (
    <>
      {/* ── Hero: three doors into the house (her, VIP, him) ── */}
      <section className="relative -mt-[4.5rem] bg-ink text-linen" aria-labelledby="hero-h">
        <div className="flex h-[100svh] min-h-[620px] flex-col md:flex-row">
          {doors.map((d, k) => (
            <Link key={d.href} to={d.href} className={`group relative overflow-hidden transition-[flex-grow] duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] flex-1 md:hover:flex-[1.6] ${k === 0 ? '' : 'hidden md:block'}`}>
              <Img src={d.img} alt={d.alt} width={1100} priority={k < 2} sizes="(min-width:768px) 40vw, 100vw" className="slow-zoom absolute inset-0 h-full w-full object-cover object-top" />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-ink/30 transition-opacity duration-700 group-hover:opacity-70" aria-hidden="true" />
              <span className="absolute bottom-10 left-8 hidden items-center gap-3 md:flex">
                <span className="label text-linen">{d.label}</span>
                <i className="ri-arrow-right-line translate-x-0 transition-transform duration-500 group-hover:translate-x-2" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <Monogram draw className="h-28 w-auto md:h-40" fill="#F3EEE7" stroke="#F3EEE7" />
          <h1 id="hero-h" className="mt-4 max-w-4xl font-display text-[clamp(2.8rem,7.5vw,7rem)] leading-[0.95] drop-shadow-[0_4px_30px_rgba(0,0,0,.45)]">
            {L('Couture for her', 'La couture pour elle')}<br /><em>{L('and for him.', 'et pour lui.')}</em>
          </h1>
          <p className="mt-5 max-w-xl text-[0.95rem] uppercase tracking-[0.22em] text-linen/90 drop-shadow">{L('Heritage · Classic · Evening · VIP', 'Héritage · Classique · Soirée · VIP')}</p>
          <div className="pointer-events-auto mt-8 flex flex-wrap justify-center gap-3">
            <Link to={`${shop}?category=women`} className="btn bg-linen text-ink hover:bg-kola hover:text-linen">{L('Shop women', 'Femme')}</Link>
            <Link to={`${shop}?category=men`} className="btn-ghost">{L('Shop men', 'Homme')}</Link>
          </div>
        </div>
      </section>

      {/* ── Runway ribbon ── */}
      <div className="marquee-wrap overflow-hidden border-b border-linen-line bg-linen py-5" aria-hidden="true">
        <div className="marquee">
          {[0, 1].map((r) => (
            <div key={r} className="flex shrink-0 items-center">
              {[L('VIP Couture', 'Couture VIP'), 'Agbada', 'Ankara', L('Evening gowns', 'Robes de soirée'), L('Tailored suits', 'Costumes ajustés'), L('Kaftans', 'Caftans'), L('Lace', 'Dentelle'), L('His & Hers', 'Pour lui et elle'), L('Made to measure', 'Sur mesure')].map((w) => (
                <span key={w + r} className="flex items-center px-6 font-display text-3xl italic md:text-4xl">{w}<span className="ml-12 text-kola">✦</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── New in ── */}
      <section className="wrap py-20 md:py-28" aria-labelledby="new-h">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="label text-kola">{L('Just landed', 'Tout juste arrivé')}</p>
            <h2 id="new-h" className="mt-3 text-5xl md:text-7xl">{L('New in', 'Nouveautés')}</h2>
          </div>
          <Link to={`${shop}?sort=new`} className="label link-u shrink-0">{L('Shop all new', 'Toutes les nouveautés')}</Link>
        </div>
        <Rail items={newIn} label={L('New in', 'Nouveautés')} />
      </section>

      {/* ── Collections ── */}
      <section className="bg-linen-2 py-20 md:py-28" aria-labelledby="col-h">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="label text-kola">{L('The collections', 'Les collections')}</p>
            <h2 id="col-h" className="mt-3 text-5xl md:text-7xl">{L('Four ways to be noticed.', 'Quatre façons d’être remarqué.')}</h2>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-12 md:gap-6">
            {collections.map((c, k) => (
              <Link key={c.id} to={`${shop}?collection=${c.id}`} className={`group relative block overflow-hidden ${k === 0 ? 'md:col-span-7 md:row-span-2' : k === 3 ? 'md:col-span-12' : 'md:col-span-5'}`} data-reveal data-reveal-delay={String(k)}>
                <Img src={COLLECTION_IMG[c.id]} alt="" width={1000} sizes="(min-width:768px) 50vw, 100vw" className={`w-full object-cover object-top transition-transform duration-[1.8s] group-hover:scale-105 ${k === 0 ? 'aspect-[4/5] md:h-full md:aspect-auto' : k === 3 ? 'aspect-[16/10] object-[center_30%] md:aspect-[21/8]' : 'aspect-[16/10]'}`} />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" aria-hidden="true" />
                <span className="absolute inset-x-0 bottom-0 p-6 text-linen md:p-8">
                  <span className="block font-display text-4xl md:text-5xl">{t(c.name)}</span>
                  <span className="mt-2 block max-w-md text-linen/85">{c.text && t(c.text)}</span>
                  <span className="label mt-4 inline-flex items-center gap-2">{L('Explore', 'Découvrir')} <i className="ri-arrow-right-line transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bestsellers ── */}
      <section className="wrap py-20 md:py-28" aria-labelledby="best-h">
        <div className="flex flex-col items-center text-center">
          <p className="label text-kola">{L('Most loved', 'Les plus aimés')}</p>
          <h2 id="best-h" className="mt-3 text-5xl md:text-7xl">{L('The signatures', 'Les signatures')}</h2>
          <div className="mt-8 flex gap-8" role="tablist">
            {(['women', 'men'] as const).map((b) => (
              <button key={b} type="button" role="tab" aria-selected={best === b} onClick={() => setBest(b)} className={`label pb-2 transition-colors ${best === b ? 'border-b border-ink' : 'text-ink-soft hover:text-ink'}`}>{b === 'women' ? L('Women', 'Femme') : L('Men', 'Homme')}</button>
            ))}
          </div>
        </div>
        <div key={best} className="page-in mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
        <div className="mt-12 text-center"><Link to={`${shop}?category=${best}`} className="btn-line">{best === 'women' ? L('Shop all women', 'Toute la collection femme') : L('Shop all men', 'Toute la collection homme')}</Link></div>
      </section>

      {/* ── His & Hers ── */}
      <section className="relative overflow-hidden bg-ink text-linen" aria-labelledby="hh-h">
        <div className="grid md:grid-cols-2">
          <Img src="https://images.pexels.com/photos/33810981/pexels-photo-33810981.jpeg" alt={L('Couple in matching blue print outfits', 'Couple en tenues assorties imprimé bleu')} width={1100} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/5] h-full w-full object-cover md:aspect-auto" />
          <div className="flex flex-col justify-center px-6 py-16 md:px-16">
            <p className="label text-kola-soft">{L('For two', 'À deux')}</p>
            <h2 id="hh-h" className="mt-4 text-5xl leading-[1] md:text-7xl">{L('His & Hers.', 'Pour lui et elle.')}<br /><em className="text-linen/70">{L('Coordinated, never identical.', 'Coordonnés, jamais identiques.')}</em></h2>
            <p className="mt-6 max-w-md text-lg text-linen/80">{L('Matching sets for weddings, introductions, anniversaries and every photo that matters. Choose both sizes in one step.', 'Des ensembles assortis pour les mariages, les dots, les anniversaires et toutes les photos qui comptent. Les deux tailles en une seule étape.')}</p>
            <Link to={`${shop}?category=his-hers`} className="btn-ghost mt-10 self-start">{L('Shop His & Hers', 'Voir pour lui et elle')}</Link>
          </div>
        </div>
      </section>

      {/* ── Made to measure ── */}
      <section className="relative overflow-hidden py-20 md:py-28" aria-labelledby="mtm-h">
        <Monogram className="pointer-events-none absolute -left-20 top-1/2 h-[42rem] w-auto -translate-y-1/2 opacity-[0.06]" fill="#151311" stroke="none" />
        <div className="wrap relative grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label text-kola">{L('Made to measure', 'Sur mesure')}</p>
            <h2 id="mtm-h" className="mt-3 text-5xl leading-[1] md:text-7xl">{L('Cut for you.', 'Coupé pour vous.')}<br /><em>{L('Only you.', 'Rien que pour vous.')}</em></h2>
            <p className="mt-6 max-w-md text-lg text-ink-soft">{L('Any piece, or a design of your own, made to your measurements: for weddings, galas and the days you will never forget.', 'N’importe quelle pièce, ou votre propre création, réalisée à vos mesures : pour les mariages, les galas et les jours inoubliables.')}</p>
            <Link to={to('custom')} className="btn-ink mt-10">{L('Start a custom order', 'Demander une création')}</Link>
          </div>
          <ol className="grid gap-px bg-linen-line sm:grid-cols-3 lg:col-span-7">
            {[[L('Tell us', 'Racontez-nous'), L('Your event, your style, your inspiration and your date.', 'Votre événement, votre style, vos inspirations et votre date.')], [L('Measure', 'Mesurez'), L('Our guide walks you through every measurement at home.', 'Notre guide vous accompagne pour chaque mesure, chez vous.')], [L('Wear it', 'Portez-la'), L('Your piece is cut, finished and shipped to your door.', 'Votre pièce est coupée, finie et livrée chez vous.')]].map(([h, d], k) => (
              <li key={h} className="bg-linen p-8" data-reveal data-reveal-delay={String(k + 1)}>
                <span className="font-display text-6xl text-kola">0{k + 1}</span>
                <h3 className="mt-4 text-3xl">{h}</h3>
                <p className="mt-2 text-ink-soft">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Lookbook teaser ── */}
      <section className="pb-20 md:pb-28" aria-labelledby="lb-h">
        <div className="wrap mb-10 flex items-end justify-between gap-6">
          <h2 id="lb-h" className="text-5xl md:text-7xl">Lookbook</h2>
          <Link to={to('lookbook')} className="label link-u">{L('See the lookbook', 'Voir le lookbook')}</Link>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 md:grid md:grid-cols-6 md:px-10">
          {editorial.lookbook.slice(0, 6).map((src, k) => (
            <Link key={src} to={to('lookbook')} className="group block w-[60%] shrink-0 overflow-hidden md:w-auto" data-reveal data-reveal-delay={String(k % 3)}>
              <Img src={src} alt="" width={500} ratio={1.4} sizes="(min-width:768px) 16vw, 60vw" className="aspect-[5/7] w-full object-cover transition-transform duration-[1.6s] group-hover:scale-105" />
            </Link>
          ))}
        </div>
      </section>

      {/* ── Promises ── */}
      <section className="border-t border-linen-line" aria-label={L('Our promises', 'Nos engagements')}>
        <ul className="wrap grid grid-cols-2 gap-px py-10 md:grid-cols-4">
          {[['ri-earth-line', L('Worldwide delivery', 'Livraison mondiale'), L('From Canada to your door', 'Du Canada jusqu’à chez vous')], ['ri-lock-line', L('Secure checkout', 'Paiement sécurisé'), L('Cards, Apple Pay, Google Pay', 'Cartes, Apple Pay, Google Pay')], ['ri-arrow-go-back-line', L(`${site.returnsDays}-day returns`, `Retours sous ${site.returnsDays} jours`), L('On ready-to-wear pieces', 'Sur le prêt-à-porter')], ['ri-scissors-cut-line', L('Made to measure', 'Sur mesure'), L('Any piece, your fit', 'Chaque pièce, à votre taille')]].map(([i, h, d]) => (
            <li key={h} className="flex items-start gap-4 p-4">
              <i className={`${i} text-2xl text-kola`} aria-hidden="true" />
              <span><span className="block font-medium">{h}</span><span className="text-sm text-ink-soft">{d}</span></span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
