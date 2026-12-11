# Emelie.j: what still needs Hope's real information

Visitors see none of these notes. The site works today with stand-ins; replace each item when Hope sends it.

## Catalogue (src/content/catalog.json)
- **All 59 products are a demo catalogue**: names, prices, sizes, colours, fabrics and descriptions were written to show the range (VIP couture, heritage, classic suits and dresses, evening gowns, His & Hers, head wraps). Replace with her real pieces.
- **All photos are licence-free Pexels stand-ins** (hotlinked from images.pexels.com). Replace with her own product photos (front, back, detail; same framing, portrait 3:4).
- `turkish-kaftan` ($200) comes from her real invoice; its photo is a stand-in.
- Stock: there is no stock count yet. A piece can be marked `"soldOut": true`.
- Size chart (src/content/sizes.json) uses common body measurements; confirm with her own pattern sizes.

## Money and orders
- **Stripe account in Hope's name** (identity + bank). Then add the secret `STRIPE_SECRET_KEY` in Cloudflare. Until then, "Secure checkout" offers "Send my order by email" instead.
- Taxes: HST/GST number if she is registered; then turn on Stripe Tax and set the variable `STRIPE_AUTOMATIC_TAX=on`.
- Shipping rates in src/content/site.json are **proposals**: Canada $15 (free over $250), USA $25, Europe/UK $45, Africa $55, rest of world $55, with delivery times. Confirm with her real courier costs.
- Returns: 14 days on ready-to-wear; made-to-order, made-to-measure, VIP, head wraps and sale are final sale. **Proposal**: confirm.
- Other currencies (USD 0.73, EUR 0.67, GBP 0.57) are display estimates only; checkout is always in CAD.
- Privacy and terms pages are a sensible starting draft; she should read and approve them.

## Contact and brand
- Web3Forms key tied to her email (forms then arrive straight in her inbox; today they open the visitor's email app).
- Phone / WhatsApp (hidden until filled in site.json).
- Instagram, TikTok, Facebook links (socials list is empty, so nothing shows).
- Her story and a portrait for the About page (current text is brand-level only, no invented facts).
- Domain name (e.g. emeliej.com). Site URL is set to https://emelie-j.jacquesmofa.workers.dev in site.json, seo.json and index.html.

Never publish her home address or bank details from the invoice.
