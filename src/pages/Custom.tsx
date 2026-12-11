import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bySlug, countries } from '../lib/catalog';
import { sendForm } from '../lib/forms';
import { useLang } from '../lib/i18n';
import { useStore } from '../lib/store';
import Img from '../components/Img';
import FormStatus, { type Status } from '../components/FormStatus';

export default function Custom() {
  const { L, t, lang } = useLang();
  const { country } = useStore();
  const [params] = useSearchParams();
  const piece = bySlug(params.get('piece') ?? undefined);
  const [who, setWho] = useState<'her' | 'him' | 'both'>(piece?.category === 'men' ? 'him' : piece?.category === 'his-hers' ? 'both' : 'her');
  const [unit, setUnit] = useState<'cm' | 'in'>(lang === 'fr' ? 'cm' : 'in');
  const [status, setStatus] = useState<Status>('idle');
  const measures = who === 'him'
    ? [['chest', L('Chest', 'Poitrine')], ['waist', L('Waist', 'Taille')], ['neck', L('Neck', 'Cou')], ['shoulder', L('Shoulder width', 'Largeur d’épaules')], ['sleeve', L('Sleeve length', 'Longueur de manche')], ['height', L('Height', 'Taille (hauteur)')]]
    : [['bust', L('Bust', 'Poitrine')], ['waist', L('Waist', 'Taille')], ['hips', L('Hips', 'Hanches')], ['shoulder', L('Shoulder width', 'Largeur d’épaules')], ['length', L('Desired length', 'Longueur souhaitée')], ['height', L('Height', 'Taille (hauteur)')]];

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (f.website) return; // spam trap
    delete f.website;
    setStatus('busy');
    try {
      setStatus(await sendForm(`Made-to-measure request · ${f.name}`, { ...f, for: who, unit, piece: piece ? `${piece.name.en} (${piece.slug})` : f.piece ?? '' }));
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="wrap pb-24 pt-10 md:pt-14">
      <div className="grid gap-12 lg:grid-cols-12">
        <header className="lg:col-span-5">
          <p className="label text-kola">{L('Made to measure', 'Sur mesure')}</p>
          <h1 className="mt-2 text-6xl leading-[0.95] md:text-8xl">{L('Cut for you.', 'Coupé pour vous.')}</h1>
          <p className="mt-6 text-lg text-ink-soft">{L('Choose a piece from the shop or describe your own idea. Send your measurements now or later: we reply with a quote, fabric options and a delivery date before anything is cut.', 'Choisissez une pièce de la boutique ou décrivez votre idée. Envoyez vos mesures maintenant ou plus tard : nous répondons avec un devis, des choix de tissus et une date de livraison avant toute coupe.')}</p>
          {piece && (
            <div className="mt-8 flex gap-4 bg-linen-2 p-4">
              <Img src={piece.images[0]} alt={t(piece.alt)} width={200} ratio={4 / 3} sizes="6rem" className="aspect-[3/4] w-24 object-cover" />
              <div><p className="label text-ink-soft">{L('Your piece', 'Votre pièce')}</p><p className="mt-1 font-display text-2xl">{t(piece.name)}</p></div>
            </div>
          )}
          <ol className="mt-10 space-y-5">
            {[[L('Measure with a soft tape, over light clothing.', 'Mesurez avec un mètre ruban souple, sur des vêtements légers.')], [L('Bust or chest: around the fullest part, tape level.', 'Poitrine : au point le plus fort, ruban bien horizontal.')], [L('Waist: around the narrowest part, usually above the navel.', 'Taille : au point le plus fin, en général au-dessus du nombril.')], [L('Hips: around the fullest part, feet together.', 'Hanches : au point le plus fort, pieds joints.')]].map(([x], k) => (
              <li key={k} className="flex gap-4"><span className="font-display text-3xl leading-none text-kola">{k + 1}</span><span className="text-ink-soft">{x}</span></li>
            ))}
          </ol>
        </header>

        <form onSubmit={submit} className="space-y-8 lg:col-span-7" noValidate={false}>
          <fieldset>
            <legend className="label text-ink-soft">{L('For', 'Pour')}</legend>
            <div className="mt-3 flex gap-2">
              {(['her', 'him', 'both'] as const).map((w) => <button key={w} type="button" aria-pressed={who === w} onClick={() => setWho(w)} className={`chip ${who === w ? 'border-ink bg-ink text-linen' : 'border-linen-line hover:border-ink'}`}>{w === 'her' ? L('Her', 'Elle') : w === 'him' ? L('Him', 'Lui') : L('Both of us', 'Nous deux')}</button>)}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><span className="label text-ink-soft">{L('Full name', 'Nom complet')} *</span><input name="name" required autoComplete="name" className="field mt-2" /></label>
            <label className="block"><span className="label text-ink-soft">{L('Email', 'Courriel')} *</span><input name="email" type="email" required autoComplete="email" className="field mt-2" /></label>
            <label className="block"><span className="label text-ink-soft">{L('Phone or WhatsApp', 'Téléphone ou WhatsApp')}</span><input name="phone" type="tel" autoComplete="tel" className="field mt-2" /></label>
            <label className="block"><span className="label text-ink-soft">{L('Country', 'Pays')}</span>
              <select name="country" defaultValue={country} className="field mt-2 cursor-pointer">{countries(lang).map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select>
            </label>
            <label className="block"><span className="label text-ink-soft">{L('Occasion', 'Occasion')}</span><input name="occasion" className="field mt-2" placeholder={L('Wedding, gala, birthday…', 'Mariage, gala, anniversaire…')} /></label>
            <label className="block"><span className="label text-ink-soft">{L('Date needed', 'Date souhaitée')}</span><input name="date" type="date" className="field mt-2" /></label>
          </div>
          {!piece && <label className="block"><span className="label text-ink-soft">{L('Piece or idea', 'Pièce ou idée')}</span><input name="piece" className="field mt-2" placeholder={L('A piece from the shop, or your own design', 'Une pièce de la boutique, ou votre propre création')} /></label>}
          <fieldset>
            <div className="flex items-center justify-between">
              <legend className="label text-ink-soft">{L('Measurements (optional)', 'Mesures (facultatif)')}</legend>
              <div className="flex border border-linen-line text-xs">{(['in', 'cm'] as const).map((u) => <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)} className={`px-3 py-1.5 uppercase ${unit === u ? 'bg-ink text-linen' : ''}`}>{u}</button>)}</div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {measures.map(([k, label]) => <label key={k} className="block"><span className="text-sm">{label} ({unit})</span><input name={`${who === 'both' ? 'her_' : ''}${k}`} inputMode="decimal" className="field mt-1" /></label>)}
            </div>
            {who === 'both' && <p className="mt-3 text-sm text-ink-soft">{L('For his measurements, add them in the notes below or send them later.', 'Pour ses mesures à lui, ajoutez-les dans les notes ou envoyez-les plus tard.')}</p>}
          </fieldset>
          <label className="block"><span className="label text-ink-soft">{L('Notes and inspiration', 'Notes et inspirations')}</span><textarea name="message" rows={5} className="field mt-2 resize-y" placeholder={L('Colours, fabric, links to pictures you love, budget…', 'Couleurs, tissu, liens vers des photos que vous aimez, budget…')} /></label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <button type="submit" disabled={status === 'busy'} className="btn-ink w-full sm:w-auto">{status === 'busy' ? L('Sending…', 'Envoi…') : L('Send my request', 'Envoyer ma demande')}</button>
          <FormStatus status={status} />
        </form>
      </div>
    </div>
  );
}
