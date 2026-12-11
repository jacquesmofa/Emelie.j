// Product pages for share previews, the sitemap and search engines (Product rich results).
import fs from 'node:fs';
import path from 'node:path';

export function catalogPages(root, seo) {
  const file = path.join(root, 'src/content/catalog.json');
  if (!fs.existsSync(file)) return [];
  const { products } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const url = seo.site.url.replace(/\/$/, '');
  const pages = [];
  for (const p of products) {
    for (const lang of ['en', 'fr']) {
      const pathEn = `/product/${p.slug}`;
      const pathFr = `/fr/produit/${p.slug}`;
      const own = lang === 'en' ? pathEn : pathFr;
      const name = p.name[lang];
      const desc = p.description[lang];
      const price = lang === 'fr' ? `${p.price} $ CA` : `CA$${p.price}`;
      pages.push({
        path: own,
        lang: lang === 'en' ? 'en-CA' : 'fr-CA',
        locale: lang === 'en' ? 'en_CA' : 'fr_CA',
        alternate: { lang: lang === 'en' ? 'fr-CA' : 'en-CA', path: lang === 'en' ? pathFr : pathEn },
        title: `${name} | ${price} | Emelie.j`,
        description: `${desc} ${lang === 'fr' ? 'Livraison au Canada et dans le monde.' : 'Shipping across Canada and worldwide.'}`.slice(0, 300),
        image: p.images[0],
        imageAlt: p.alt?.[lang] || name,
        type: 'product',
        jsonld: {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name,
          description: desc,
          image: p.images.map((i) => i.split('?')[0] + '?auto=compress&cs=tinysrgb&w=1200'),
          sku: p.slug,
          brand: { '@type': 'Brand', name: 'Emelie.j' },
          color: p.colour?.[lang],
          material: p.fabric?.[lang],
          offers: { '@type': 'Offer', url: url + own, priceCurrency: 'CAD', price: String(p.price), availability: p.soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition' },
        },
      });
    }
  }
  return pages;
}
