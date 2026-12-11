/**
 * Emelie.j shop server (Cloudflare Worker). Static pages come from ./out; only /api/* runs here.
 *
 *   POST /api/checkout   bag -> Stripe Checkout page (prices are always re-read from catalog.json,
 *                        never trusted from the browser). Stripe emails the receipt and the invoice.
 *   GET  /api/order      ?session_id=... -> order number, email, total and invoice links for the
 *                        thank-you page.
 *
 * Secret (Cloudflare > Workers > emelie-j > Settings > Variables and Secrets):
 *   STRIPE_SECRET_KEY    sk_live_... (or sk_test_... while testing). Without it, checkout answers
 *                        503 and the bag offers to send the order by email instead.
 * Optional variable:
 *   STRIPE_AUTOMATIC_TAX "on" once Stripe Tax is set up (adds HST/GST and other taxes).
 */
import catalog from '../src/content/catalog.json';
import site from '../src/content/site.json';

type Env = { ASSETS: { fetch: (r: Request) => Promise<Response> }; STRIPE_SECRET_KEY?: string; STRIPE_AUTOMATIC_TAX?: string };
type Line = { slug: string; size: string; qty: number };

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const stripe = async (env: Env, path: string, body?: URLSearchParams) => {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded', 'stripe-version': '2024-06-20' },
    body,
  });
  const data = (await r.json()) as Record<string, any>;
  if (!r.ok) throw new Error(data?.error?.message || `Stripe ${r.status}`);
  return data;
};

async function checkout(req: Request, env: Env) {
  if (!env.STRIPE_SECRET_KEY) return json({ error: 'checkout-not-configured' }, 503);
  let body: { lines?: Line[]; country?: string; lang?: string; note?: string };
  try { body = await req.json(); } catch { return json({ error: 'bad-request' }, 400); }
  const lang = body.lang === 'fr' ? 'fr' : 'en';
  const lines = (Array.isArray(body.lines) ? body.lines : []).slice(0, 30);
  if (!lines.length) return json({ error: 'empty-bag' }, 400);

  const p = new URLSearchParams();
  let subtotal = 0;
  const summary: string[] = [];
  for (const [i, l] of lines.entries()) {
    const prod = (catalog.products as any[]).find((x) => x.slug === l?.slug);
    const qty = Math.min(10, Math.max(1, Math.floor(Number(l?.qty) || 1)));
    if (!prod || prod.soldOut || !prod.sizes.includes(l.size)) return json({ error: 'unknown-item', slug: l?.slug }, 400);
    subtotal += prod.price * qty;
    summary.push(`${prod.slug}|${l.size}|${qty}`);
    const k = `line_items[${i}]`;
    p.set(`${k}[quantity]`, String(qty));
    p.set(`${k}[price_data][currency]`, 'cad');
    p.set(`${k}[price_data][unit_amount]`, String(Math.round(prod.price * 100)));
    p.set(`${k}[price_data][product_data][name]`, `${prod.name[lang]} · ${l.size}`);
    p.set(`${k}[price_data][product_data][images][0]`, `${String(prod.images[0]).split('?')[0]}?auto=compress&cs=tinysrgb&w=800`);
    p.set(`${k}[price_data][product_data][metadata][slug]`, prod.slug);
    p.set(`${k}[price_data][product_data][metadata][size]`, l.size);
    if (prod.madeToOrder) p.set(`${k}[price_data][product_data][description]`, lang === 'fr' ? 'Sur commande : 3 à 5 semaines avant expédition' : 'Made to order: ships in 3–5 weeks');
  }

  // Shipping: the zone of the country chosen in the bag. Only that zone's countries can be entered at Stripe.
  const zones = site.shipping.zones as any[];
  const zone = zones.find((z) => z.countries.includes(body.country)) ?? zones[zones.length - 1];
  const free = zone.id === 'CA' ? site.shipping.freeOver : zone.freeOver ?? 0;
  const rate = free && subtotal >= free ? 0 : zone.rate;
  zone.countries.forEach((c: string, i: number) => p.set(`shipping_address_collection[allowed_countries][${i}]`, c));
  p.set('shipping_options[0][shipping_rate_data][type]', 'fixed_amount');
  p.set('shipping_options[0][shipping_rate_data][fixed_amount][amount]', String(rate * 100));
  p.set('shipping_options[0][shipping_rate_data][fixed_amount][currency]', 'cad');
  p.set('shipping_options[0][shipping_rate_data][display_name]', rate ? `${lang === 'fr' ? 'Livraison suivie' : 'Tracked shipping'} · ${zone.days[lang]}` : lang === 'fr' ? 'Livraison offerte' : 'Free shipping');

  const origin = new URL(req.url).origin;
  const fr = lang === 'fr';
  p.set('mode', 'payment');
  p.set('locale', fr ? 'fr' : 'en');
  p.set('success_url', `${origin}${fr ? '/fr/commande/merci' : '/checkout/success'}?session_id={CHECKOUT_SESSION_ID}`);
  p.set('cancel_url', `${origin}${fr ? '/fr/panier' : '/cart'}`);
  p.set('allow_promotion_codes', 'true');
  p.set('phone_number_collection[enabled]', 'true');
  p.set('billing_address_collection', 'auto');
  // Invoices: Stripe numbers the order, emails the invoice and keeps it in the dashboard.
  p.set('invoice_creation[enabled]', 'true');
  p.set('invoice_creation[invoice_data][footer]', fr ? `Merci de votre commande. Emelie.j · ${site.contact.email}` : `Thank you for your order. Emelie.j · ${site.contact.email}`);
  p.set('invoice_creation[invoice_data][metadata][items]', summary.join(', ').slice(0, 490));
  if (env.STRIPE_AUTOMATIC_TAX === 'on') p.set('automatic_tax[enabled]', 'true');
  p.set('metadata[items]', summary.join(', ').slice(0, 490));
  if (body.note) p.set('metadata[note]', String(body.note).slice(0, 490));
  p.set('payment_intent_data[description]', `Emelie.j order: ${summary.join(', ')}`.slice(0, 990));
  const session = await stripe(env, 'checkout/sessions', p);
  return json({ url: session.url });
}

async function order(req: Request, env: Env) {
  if (!env.STRIPE_SECRET_KEY) return json({ error: 'not-configured' }, 503);
  const id = new URL(req.url).searchParams.get('session_id') || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return json({ error: 'bad-session' }, 400);
  const s = await stripe(env, `checkout/sessions/${id}?expand[]=invoice`);
  if (s.payment_status !== 'paid') return json({ error: 'not-paid' }, 404);
  const inv = s.invoice && typeof s.invoice === 'object' ? s.invoice : null;
  return json({
    number: inv?.number ?? undefined,
    email: s.customer_details?.email ?? undefined,
    total: s.amount_total / 100,
    currency: String(s.currency || 'cad').toUpperCase(),
    invoiceUrl: inv?.hosted_invoice_url ?? undefined,
    invoicePdf: inv?.invoice_pdf ?? undefined,
  });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    try {
      if (pathname === '/api/checkout' && req.method === 'POST') return await checkout(req, env);
      if (pathname === '/api/order' && req.method === 'GET') return await order(req, env);
      if (pathname.startsWith('/api/')) return json({ error: 'not-found' }, 404);
    } catch (e) {
      return json({ error: 'checkout-failed', message: e instanceof Error ? e.message : 'error' }, 502);
    }
    return env.ASSETS.fetch(req);
  },
};
