import { useLocation } from 'react-router-dom';

export type Lang = 'en' | 'fr';

/** Every page in both languages. English lives at the root, French under /fr. */
export const ROUTES = {
  home: { en: '/', fr: '/fr' },
  shop: { en: '/shop', fr: '/fr/boutique' },
  cart: { en: '/cart', fr: '/fr/panier' },
  wishlist: { en: '/wishlist', fr: '/fr/favoris' },
  success: { en: '/checkout/success', fr: '/fr/commande/merci' },
  lookbook: { en: '/lookbook', fr: '/fr/lookbook' },
  about: { en: '/about', fr: '/fr/a-propos' },
  custom: { en: '/made-to-measure', fr: '/fr/sur-mesure' },
  sizes: { en: '/size-guide', fr: '/fr/guide-des-tailles' },
  shipping: { en: '/shipping-returns', fr: '/fr/livraison-retours' },
  faq: { en: '/faq', fr: '/fr/faq' },
  contact: { en: '/contact', fr: '/fr/contact' },
  privacy: { en: '/privacy', fr: '/fr/confidentialite' },
  terms: { en: '/terms', fr: '/fr/conditions' },
} as const;
export type RouteKey = keyof typeof ROUTES;

export const PRODUCT = { en: '/product/', fr: '/fr/produit/' } as const;

export const langOf = (pathname: string): Lang => (/^\/fr(\/|$)/.test(pathname) ? 'fr' : 'en');

export type T<V = string> = { en: V; fr: V };

export function useLang() {
  const { pathname, search } = useLocation();
  const lang = langOf(pathname);
  const other: Lang = lang === 'fr' ? 'en' : 'fr';
  const clean = pathname.replace(/\/+$/, '') || '/';
  const key = (Object.keys(ROUTES) as RouteKey[]).find((k) => ROUTES[k][lang] === clean);
  const product = clean.startsWith(PRODUCT[lang]) ? clean.slice(PRODUCT[lang].length) : null;
  const switchTo = (product ? PRODUCT[other] + product : key ? ROUTES[key][other] : ROUTES.home[other]) + search;
  return {
    lang,
    other,
    /** Pick the right language: L('Hello', 'Bonjour'). */
    L: (en: string, fr: string) => (lang === 'fr' ? fr : en),
    t: <V,>(v: T<V>) => v[lang],
    to: (k: RouteKey) => ROUTES[k][lang],
    productUrl: (slug: string) => PRODUCT[lang] + slug,
    switchTo,
  };
}
