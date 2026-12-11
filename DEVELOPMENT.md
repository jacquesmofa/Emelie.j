# Emelie.j: development notes

Studio engine: Vite + React 19 + TypeScript + Tailwind 3 + React Router 7. English at `/`, French under `/fr`.

## Commands
```
npm ci
npm run dev        # local preview
npm run build      # vite build + share pages/sitemap (scripts/social-pages.mjs) + prerender (scripts/prerender.mjs)
npx tsc --noEmit -p . && npx tsc --noEmit -p worker
```

## Where things live
- `src/content/catalog.json`: products, categories, collections, types, editorial photos.
- `src/content/site.json`: contact, currencies, shipping zones and rates, returns days, announcement bar.
- `src/content/seo.json`: titles/descriptions of static pages. Product pages are added automatically (scripts/catalog-seo.mjs), with Product rich-result data.
- `src/lib/store.tsx`: bag, wishlist, currency, ship-to country, recently viewed (saved in the visitor's browser).
- `worker/index.ts`: Cloudflare Worker for `/api/checkout` (Stripe Checkout, prices re-checked server-side, invoice created) and `/api/order` (thank-you page invoice links).
- `wrangler.jsonc`: static assets from `./out`, worker runs first only on `/api/*`.

## Hosting (Cloudflare Workers)
Build command `npm run build`, deploy command `npx wrangler deploy`. Secret `STRIPE_SECRET_KEY`; optional variable `STRIPE_AUTOMATIC_TAX=on`.

## Adding a product
Copy one product block in catalog.json, give it a new unique `slug`, set `category` (women, men, his-hers, accessories), `collection` (vip, heritage, classic, evening), `type`, both languages, `price` in CAD, optional `compareAt` (shows the sale tag), `sizes`, `images` (first = card, second = hover), `alt`. `new: true` puts it in New in; `featured: true` in The signatures.
