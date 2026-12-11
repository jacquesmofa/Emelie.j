import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import site from '../content/site.json';
import { bySlug, categories, collections, discount, oneSize, related, zoneFor, freeOverFor } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import { usePageSeo } from '../lib/seo';
import Img from '../components/Img';
import ProductCard from '../components/ProductCard';
import SizeGuideDialog from '../components/SizeGuide';
import NotFound from './NotFound';

function Fold({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group border-b border-linen-line" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 label">{title}<i className="ri-add-line text-lg transition-transform duration-300 group-open:rotate-45" aria-hidden="true" /></summary>
      <div className="pb-6 leading-relaxed text-ink-soft">{children}</div>
    </details>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const p = bySlug(slug);
  const { L, t, to } = useLang();
  const s = useStore();
  const [img, setImg] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [guide, setGuide] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [nudge, setNudge] = useState(false);
  usePageSeo(p ? { title: `${t(p.name)} | Emelie.j`, description: t(p.description), image: p.images[0] } : undefined);
  useEffect(() => { if (p) { s.seen(p.slug); setImg(0); setSize(oneSize(p) ? p.sizes[0] : null); setQty(1); } }, [p?.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return <NotFound />;

  const off = discount(p);
  const cat = categories.find((c) => c.id === p.category)!;
  const col = collections.find((c) => c.id === p.collection);
  const zone = zoneFor(s.country);
  const free = freeOverFor(zone);
  const wished = s.wishlist.includes(p.slug);
  const recent = s.recent.filter((x) => x !== p.slug).map(bySlug).filter(Boolean).slice(0, 4);
  const add = () => { if (!size) { setNudge(true); return; } s.add(p.slug, size, qty); };
  const sizeLabel = (x: string) => (x === 'One size' ? L('One size', 'Taille unique') : x === 'Made to measure' ? L('Made to measure', 'Sur mesure') : x);

  return (
    <>
      <div className="wrap pb-20 pt-6 md:pt-10">
        <nav aria-label={L('Breadcrumb', 'Fil d’Ariane')} className="mb-6 text-sm text-ink-soft">
          <Link to={to('shop')} className="hover:text-ink">{L('Shop', 'Boutique')}</Link> <span aria-hidden="true">/</span>{' '}
          <Link to={`${to('shop')}?category=${cat.id}`} className="hover:text-ink">{t(cat.name)}</Link> <span aria-hidden="true">/</span>{' '}
          <span className="text-ink" aria-current="page">{t(p.name)}</span>
        </nav>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* gallery */}
          <div className="lg:col-span-7">
            <div className="flex flex-col-reverse gap-3 md:flex-row">
              {p.images.length > 1 && (
                <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col">
                  {p.images.map((src, k) => (
                    <button key={src} type="button" onClick={() => setImg(k)} aria-label={L(`Picture ${k + 1}`, `Photo ${k + 1}`)} aria-current={img === k} className={`w-20 shrink-0 border transition-opacity ${img === k ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                      <Img src={src} alt="" width={160} ratio={4 / 3} sizes="5rem" className="aspect-[3/4] w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <div
                className="relative flex-1 cursor-zoom-in overflow-hidden bg-linen-2"
                onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
                onMouseLeave={() => setZoom(null)}
              >
                <Img src={p.images[img]} alt={t(p.alt)} width={1200} ratio={4 / 3} priority sizes="(min-width:1024px) 52vw, 100vw" className="aspect-[3/4] w-full object-cover transition-transform duration-300" />
                {zoom && <div className="pointer-events-none absolute inset-0 hidden bg-no-repeat md:block" style={{ backgroundImage: `url(${p.images[img].split('?')[0]}?auto=compress&cs=tinysrgb&w=2000)`, backgroundSize: '220%', backgroundPosition: `${zoom.x}% ${zoom.y}%` }} aria-hidden="true" />}
                <div className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-1.5">
                  {p.collection === 'vip' && <span className="bg-ink px-3 py-1 label text-linen">VIP Couture</span>}
                  {p.new && <span className="bg-linen px-3 py-1 label">{L('New', 'Nouveau')}</span>}
                  {off > 0 && <span className="bg-kola px-3 py-1 label text-linen">−{off}%</span>}
                </div>
              </div>
            </div>
          </div>

          {/* details */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              {col && <Link to={`${to('shop')}?collection=${col.id}`} className="label text-kola hover:underline">{t(col.name)}</Link>}
              <h1 className="mt-2 text-5xl leading-[1] md:text-6xl">{t(p.name)}</h1>
              <p className="mt-4 flex items-baseline gap-3 text-2xl">
                <span className={off ? 'text-kola' : ''}>{s.money(p.price)}</span>
                {off > 0 && <s className="text-lg text-ink-soft">{s.money(p.compareAt!)}</s>}
              </p>
              {s.currency.code !== 'CAD' && <p className="mt-1 text-xs text-ink-soft">{L(`Approximate. You pay CA$${p.price} at checkout; your bank converts it.`, `Montant approximatif. Vous payez ${p.price} $ CA au paiement ; votre banque fait la conversion.`)}</p>}
              <p className="mt-5 text-lg leading-relaxed text-ink-soft">{t(p.description)}</p>
              <p className="mt-5 text-sm"><span className="label text-ink-soft">{L('Colour', 'Couleur')}</span> <span className="ml-2">{t(p.colour)}</span></p>

              {!oneSize(p) && (
                <fieldset className="mt-6">
                  <div className="flex items-center justify-between">
                    <legend className="label text-ink-soft">{p.category === 'his-hers' ? L('Sizes (her / him)', 'Tailles (elle / lui)') : L('Size', 'Taille')}{size && <span className="ml-2 text-ink">{sizeLabel(size)}</span>}</legend>
                    <button type="button" onClick={() => setGuide(true)} className="text-sm underline underline-offset-4 hover:text-kola"><i className="ri-ruler-line mr-1" aria-hidden="true" />{L('Size guide', 'Guide des tailles')}</button>
                  </div>
                  <div className={`mt-3 flex flex-wrap gap-2 ${nudge && !size ? 'animate-pulse' : ''}`}>
                    {p.sizes.map((x) => (
                      <button key={x} type="button" onClick={() => { setSize(x); setNudge(false); }} aria-pressed={size === x} className={`chip ${size === x ? 'border-ink bg-ink text-linen' : 'border-linen-line hover:border-ink'}`}>{sizeLabel(x)}</button>
                    ))}
                  </div>
                  {nudge && !size && <p className="mt-2 text-sm text-kola" role="alert">{L('Please choose a size.', 'Veuillez choisir une taille.')}</p>}
                  {size === 'Made to measure' && <p className="mt-3 bg-linen-2 p-4 text-sm">{L('After your order, we send you our measurement guide by email. Your gown is cut only once we have them.', 'Après votre commande, nous vous envoyons notre guide de mesures par courriel. Votre robe n’est coupée qu’une fois vos mesures reçues.')}</p>}
                </fieldset>
              )}

              <div className="mt-6 flex gap-3">
                <div className="flex items-center border border-linen-line">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-[52px] w-11" aria-label={L('One less', 'Un de moins')}>−</button>
                  <span className="w-8 text-center" aria-live="polite">{qty}</span>
                  <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} className="h-[52px] w-11" aria-label={L('One more', 'Un de plus')}>+</button>
                </div>
                <button type="button" onClick={add} disabled={p.soldOut} className="btn-ink flex-1">{p.soldOut ? L('Sold out', 'Épuisé') : L('Add to bag', 'Ajouter au panier')}</button>
                <button type="button" onClick={() => s.toggleWish(p.slug)} aria-pressed={wished} aria-label={wished ? L('Remove from wishlist', 'Retirer des favoris') : L('Save to wishlist', 'Ajouter aux favoris')} className="flex w-[52px] items-center justify-center border border-linen-line text-xl hover:border-ink"><i className={wished ? 'ri-heart-fill text-kola' : 'ri-heart-line'} aria-hidden="true" /></button>
              </div>

              <ul className="mt-6 space-y-2.5 text-sm">
                <li className="flex gap-3"><i className="ri-truck-line text-lg text-kola" aria-hidden="true" />{L(`Delivery to ${t(zone.name)}: ${t(zone.days)}`, `Livraison (${t(zone.name)}) : ${t(zone.days)}`)}{free ? L(` · free over ${s.money(free)}`, ` · gratuite dès ${s.money(free)}`) : ''}</li>
                <li className="flex gap-3"><i className="ri-arrow-go-back-line text-lg text-kola" aria-hidden="true" />{p.madeToOrder ? L('Made to order: final sale', 'Sur commande : vente finale') : L(`Returns within ${site.returnsDays} days`, `Retours sous ${site.returnsDays} jours`)}</li>
                <li className="flex gap-3"><i className="ri-scissors-cut-line text-lg text-kola" aria-hidden="true" /><span>{L('Want it fitted to you? ', 'Vous la voulez à vos mesures ? ')}<Link to={`${to('custom')}?piece=${p.slug}`} className="underline underline-offset-4">{L('Request made to measure', 'Demander le sur-mesure')}</Link></span></li>
              </ul>

              <div className="mt-8 border-t border-linen-line">
                <Fold title={L('Details', 'Détails')} open>
                  <ul className="space-y-1.5">
                    <li>{L('Colour', 'Couleur')}: {t(p.colour)}</li>
                    <li>{L('Fabric', 'Tissu')}: {t(p.fabric)}</li>
                    <li>{L('Sizes', 'Tailles')}: {p.sizes.map(sizeLabel).join(' · ')}</li>
                    {p.madeToOrder && <li>{L('Made to order: allow 3 to 5 weeks before shipping.', 'Sur commande : comptez 3 à 5 semaines avant l’expédition.')}</li>}
                    <li className="text-xs uppercase tracking-label">{L('Ref.', 'Réf.')} {p.slug}</li>
                  </ul>
                </Fold>
                <Fold title={L('Fabric & care', 'Tissu et entretien')}>{t(p.fabric)}. {L('Dry clean or gentle hand wash in cold water. Iron inside out.', 'Nettoyage à sec ou lavage à la main à l’eau froide. Repasser sur l’envers.')}</Fold>
                <Fold title={L('Shipping & returns', 'Livraison et retours')}>{L(`We ship worldwide from Canada with tracking. Ready-to-wear pieces can be returned within ${site.returnsDays} days, unworn with tags. Made-to-order and made-to-measure pieces are final sale.`, `Nous expédions dans le monde entier depuis le Canada, avec suivi. Le prêt-à-porter peut être retourné sous ${site.returnsDays} jours, non porté et étiqueté. Les pièces sur commande et sur mesure sont en vente finale.`)} <Link to={to('shipping')} className="underline underline-offset-4">{L('Read more', 'En savoir plus')}</Link></Fold>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="border-t border-linen-line bg-linen-2 py-16 md:py-20" aria-labelledby="look-h">
        <div className="wrap">
          <h2 id="look-h" className="text-4xl md:text-6xl">{L('Complete the look', 'Complétez le look')}</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{related(p).map((x) => <ProductCard key={x.slug} p={x} />)}</div>
        </div>
      </section>
      {recent.length > 0 && (
        <section className="wrap py-16" aria-labelledby="rv-h">
          <h2 id="rv-h" className="text-3xl md:text-4xl">{L('Recently viewed', 'Vus récemment')}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{recent.map((x) => <ProductCard key={x!.slug} p={x!} />)}</div>
        </section>
      )}

      {/* phone: add-to-bag always within reach */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-linen-line bg-linen/95 px-4 py-3 md:hidden">
        <div className="min-w-0 flex-1"><p className="truncate font-display text-lg leading-tight">{t(p.name)}</p><p className="text-sm">{s.money(p.price)}{size ? ` · ${sizeLabel(size)}` : ''}</p></div>
        <button type="button" onClick={() => { if (size) add(); else { window.scrollTo({ top: 0, behavior: 'smooth' }); setNudge(true); } }} className="btn-ink !min-h-[46px] !px-5">{size ? L('Add to bag', 'Ajouter') : L('Choose size', 'Taille')}</button>
      </div>
      <SizeGuideDialog open={guide} onClose={() => setGuide(false)} initial={p.category === 'men' ? 'men' : 'women'} />
    </>
  );
}
