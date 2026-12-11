import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import site from '../content/site.json';
import { sendForm } from '../lib/forms';
import { useLang } from '../lib/i18n';
import FormStatus, { type Status } from '../components/FormStatus';

export default function Contact() {
  const { L, t, to } = useLang();
  const [status, setStatus] = useState<Status>('idle');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (f.website) return;
    delete f.website;
    setStatus('busy');
    try { setStatus(await sendForm(`${f.topic} · ${f.name}`, f)); } catch { setStatus('error'); }
  };
  const topics = [L('A question about a piece', 'Une question sur une pièce'), L('My order', 'Ma commande'), L('Returns and exchanges', 'Retours et échanges'), L('Made to measure', 'Sur mesure'), L('Wholesale or press', 'Revendeurs ou presse'), L('Something else', 'Autre chose')];
  return (
    <div className="wrap pb-24 pt-10 md:pt-14">
      <div className="grid gap-14 lg:grid-cols-12">
        <header className="lg:col-span-5">
          <p className="label text-kola">{L('Client care', 'Service client')}</p>
          <h1 className="mt-2 text-6xl leading-[0.95] md:text-8xl">{L('Write to us.', 'Écrivez-nous.')}</h1>
          <p className="mt-6 text-lg text-ink-soft">{L('Sizing advice, an order, a gift, a special event: we answer every message personally, in English or in French.', 'Conseils de taille, commande, cadeau, événement spécial : nous répondons personnellement à chaque message, en français ou en anglais.')}</p>
          <dl className="mt-10 space-y-6">
            <div><dt className="label text-ink-soft">{L('Email', 'Courriel')}</dt><dd className="mt-1"><a href={`mailto:${site.contact.email}`} className="link-u text-lg">{site.contact.email}</a></dd></div>
            {site.contact.whatsapp && <div><dt className="label text-ink-soft">WhatsApp</dt><dd className="mt-1"><a href={`https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}`} className="link-u text-lg">{site.contact.whatsapp}</a></dd></div>}
            {site.contact.phone && <div><dt className="label text-ink-soft">{L('Phone', 'Téléphone')}</dt><dd className="mt-1"><a href={`tel:${site.contact.phone.replace(/\s/g, '')}`} className="link-u text-lg">{site.contact.phone}</a></dd></div>}
            <div><dt className="label text-ink-soft">{L('Studio', 'Atelier')}</dt><dd className="mt-1 text-lg">{t(site.base)}</dd></div>
          </dl>
          <p className="mt-10 text-sm text-ink-soft">{L('Quick answers: ', 'Réponses rapides : ')}<Link to={to('faq')} className="underline">FAQ</Link> · <Link to={to('shipping')} className="underline">{L('Shipping & returns', 'Livraison et retours')}</Link> · <Link to={to('sizes')} className="underline">{L('Size guide', 'Guide des tailles')}</Link></p>
        </header>
        <form onSubmit={submit} className="space-y-6 lg:col-span-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><span className="label text-ink-soft">{L('Full name', 'Nom complet')} *</span><input name="name" required autoComplete="name" className="field mt-2" /></label>
            <label className="block"><span className="label text-ink-soft">{L('Email', 'Courriel')} *</span><input name="email" type="email" required autoComplete="email" className="field mt-2" /></label>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><span className="label text-ink-soft">{L('Subject', 'Sujet')}</span><select name="topic" className="field mt-2 cursor-pointer">{topics.map((x) => <option key={x}>{x}</option>)}</select></label>
            <label className="block"><span className="label text-ink-soft">{L('Order number (if any)', 'Numéro de commande (le cas échéant)')}</span><input name="order" className="field mt-2" /></label>
          </div>
          <label className="block"><span className="label text-ink-soft">{L('Message', 'Message')} *</span><textarea name="message" required rows={7} className="field mt-2 resize-y" /></label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <button type="submit" disabled={status === 'busy'} className="btn-ink">{status === 'busy' ? L('Sending…', 'Envoi…') : L('Send', 'Envoyer')}</button>
          <FormStatus status={status} />
        </form>
      </div>
    </div>
  );
}
