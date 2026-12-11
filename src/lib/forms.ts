import site from '../content/site.json';

/**
 * Sends a form to the shop's inbox. With a Web3Forms key the message arrives directly;
 * without one, the visitor's own email app opens with everything filled in.
 */
export async function sendForm(subject: string, fields: Record<string, string>): Promise<'sent' | 'mail'> {
  const key = site.forms.web3formsKey;
  const body = Object.entries(fields).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
  if (key) {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject, from_name: 'Emelie.j website', ...fields }),
    });
    const j = (await r.json().catch(() => ({}))) as { success?: boolean };
    if (r.ok && j.success) return 'sent';
    throw new Error('send failed');
  }
  window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return 'mail';
}
