import catalog from '../content/catalog.json';
import site from '../content/site.json';
import type { Lang, T } from './i18n';

export type Product = {
  slug: string;
  category: string;
  collection: string;
  type: string;
  name: T;
  price: number;
  compareAt?: number;
  images: string[];
  description: T;
  colour: T;
  fabric: T;
  sizes: string[];
  tags: string[];
  featured?: boolean;
  new?: boolean;
  soldOut?: boolean;
  madeToOrder?: boolean;
  alt: T;
};
export type Named = { id: string; name: T; text?: T };

export const products = catalog.products as Product[];
export const categories = catalog.categories as Named[];
export const collections = catalog.collections as Named[];
export const types = catalog.types as Named[];
export const editorial = catalog.editorial as { hero: string; heroAlt: T; her: string; herAlt: T; him: string; himAlt: T; lookbook: string[] };

export const bySlug = (slug?: string) => products.find((p) => p.slug === slug);
export const discount = (p: Product) => (p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0);
export const oneSize = (p: Product) => p.sizes.length === 1;

/** Products that look good next to this one: same collection first, then same category. */
export function related(p: Product, n = 4) {
  const others = products.filter((x) => x.slug !== p.slug);
  const score = (x: Product) => (x.collection === p.collection ? 2 : 0) + (x.category === p.category ? 1 : 0);
  return [...others].sort((a, b) => score(b) - score(a) || a.price - b.price).slice(0, n);
}

// ── Money ──────────────────────────────────────────────────────────────
export type Currency = (typeof site.currencies)[number];
export const currencies = site.currencies;
/** Prices are set in CAD; other currencies are shown as approximate conversions (checkout charges CAD). */
export function formatMoney(cad: number, cur: Currency, lang: Lang) {
  const v = cad * cur.rate;
  const n = new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { minimumFractionDigits: 0, maximumFractionDigits: cur.code === 'CAD' ? 2 : 0 }).format(cur.code === 'CAD' ? v : Math.round(v));
  if (cur.code === 'EUR') return lang === 'fr' ? `${n} €` : `€${n}`;
  if (cur.code === 'GBP') return `£${n}`;
  if (cur.code === 'USD') return lang === 'fr' ? `${n} $ US` : `US$${n}`;
  return lang === 'fr' ? `${n} $` : `$${n}`;
}

// ── Shipping ───────────────────────────────────────────────────────────
export type Zone = (typeof site.shipping.zones)[number] & { freeOver?: number };
export const zones = site.shipping.zones as Zone[];
export const zoneFor = (country: string) => zones.find((z) => z.countries.includes(country)) ?? zones[zones.length - 1];
export const freeOverFor = (z: Zone) => (z.id === 'CA' ? site.shipping.freeOver : z.freeOver ?? 0);
export const shippingFor = (z: Zone, subtotal: number) => {
  const free = freeOverFor(z);
  return free && subtotal >= free ? 0 : z.rate;
};

const COUNTRY_NAMES: Record<string, T> = {
  CA: { en: 'Canada', fr: 'Canada' }, US: { en: 'United States', fr: 'États-Unis' }, GB: { en: 'United Kingdom', fr: 'Royaume-Uni' }, FR: { en: 'France', fr: 'France' },
  BE: { en: 'Belgium', fr: 'Belgique' }, DE: { en: 'Germany', fr: 'Allemagne' }, NL: { en: 'Netherlands', fr: 'Pays-Bas' }, IT: { en: 'Italy', fr: 'Italie' }, ES: { en: 'Spain', fr: 'Espagne' },
  PT: { en: 'Portugal', fr: 'Portugal' }, IE: { en: 'Ireland', fr: 'Irlande' }, CH: { en: 'Switzerland', fr: 'Suisse' }, AT: { en: 'Austria', fr: 'Autriche' }, SE: { en: 'Sweden', fr: 'Suède' },
  NO: { en: 'Norway', fr: 'Norvège' }, DK: { en: 'Denmark', fr: 'Danemark' }, FI: { en: 'Finland', fr: 'Finlande' }, LU: { en: 'Luxembourg', fr: 'Luxembourg' }, PL: { en: 'Poland', fr: 'Pologne' },
  NG: { en: 'Nigeria', fr: 'Nigeria' }, GH: { en: 'Ghana', fr: 'Ghana' }, CM: { en: 'Cameroon', fr: 'Cameroun' }, CI: { en: "Côte d'Ivoire", fr: "Côte d'Ivoire" }, SN: { en: 'Senegal', fr: 'Sénégal' },
  KE: { en: 'Kenya', fr: 'Kenya' }, ZA: { en: 'South Africa', fr: 'Afrique du Sud' }, RW: { en: 'Rwanda', fr: 'Rwanda' }, TG: { en: 'Togo', fr: 'Togo' }, BJ: { en: 'Benin', fr: 'Bénin' },
  GA: { en: 'Gabon', fr: 'Gabon' }, CD: { en: 'DR Congo', fr: 'RD Congo' }, AU: { en: 'Australia', fr: 'Australie' }, NZ: { en: 'New Zealand', fr: 'Nouvelle-Zélande' },
  AE: { en: 'United Arab Emirates', fr: 'Émirats arabes unis' }, SA: { en: 'Saudi Arabia', fr: 'Arabie saoudite' }, QA: { en: 'Qatar', fr: 'Qatar' }, JP: { en: 'Japan', fr: 'Japon' },
  SG: { en: 'Singapore', fr: 'Singapour' }, HK: { en: 'Hong Kong', fr: 'Hong Kong' }, BR: { en: 'Brazil', fr: 'Brésil' }, MX: { en: 'Mexico', fr: 'Mexique' }, JM: { en: 'Jamaica', fr: 'Jamaïque' },
  TT: { en: 'Trinidad and Tobago', fr: 'Trinité-et-Tobago' }, BB: { en: 'Barbados', fr: 'Barbade' }, HT: { en: 'Haiti', fr: 'Haïti' },
};
export const countries = (lang: Lang) =>
  zones.flatMap((z) => z.countries).map((c) => ({ code: c, name: COUNTRY_NAMES[c]?.[lang] ?? c })).sort((a, b) => a.name.localeCompare(b.name, lang));
