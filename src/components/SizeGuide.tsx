import { useEffect, useState } from 'react';
import sizes from '../content/sizes.json';
import { useLang } from '../lib/i18n';

type Chart = keyof typeof sizes;

/** Size chart in centimetres or inches. Used in a dialog on product pages and on the size-guide page. */
export function SizeTable({ initial = 'women' as Chart }) {
  const { L, lang } = useLang();
  const [chart, setChart] = useState<Chart>(initial);
  const [unit, setUnit] = useState<'cm' | 'in'>(lang === 'fr' ? 'cm' : 'in');
  const c = sizes[chart];
  const v = (n: number) => (unit === 'cm' ? n : Math.round((n / 2.54) * 2) / 2);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-6" role="tablist">
          {(['women', 'men'] as Chart[]).map((k) => <button key={k} type="button" role="tab" aria-selected={chart === k} onClick={() => setChart(k)} className={`label pb-1 ${chart === k ? 'border-b border-ink' : 'text-ink-soft'}`}>{k === 'women' ? L('Women', 'Femme') : L('Men', 'Homme')}</button>)}
        </div>
        <div className="flex border border-linen-line text-xs">
          {(['in', 'cm'] as const).map((u) => <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)} className={`px-3 py-1.5 uppercase ${unit === u ? 'bg-ink text-linen' : ''}`}>{u}</button>)}
        </div>
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead><tr className="border-b border-ink"><th className="py-3 pr-4 font-medium">{L('Size', 'Taille')}</th>{c.cols.map((s) => <th key={s} className="py-3 text-center font-medium">{s}</th>)}</tr></thead>
          <tbody>{c.rows.map((r) => <tr key={r.en} className="border-b border-linen-line"><th scope="row" className="py-3 pr-4 font-normal text-ink-soft">{r[lang]}</th>{r.cm.map((n, i) => <td key={i} className="py-3 text-center">{v(n)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-ink-soft">{L('Body measurements. Between two sizes? Choose the larger one, or order made to measure.', 'Mesures du corps. Entre deux tailles ? Prenez la plus grande, ou commandez sur mesure.')}</p>
    </div>
  );
}

export default function SizeGuideDialog({ open, onClose, initial }: { open: boolean; onClose: () => void; initial: Chart }) {
  const { L } = useLang();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[75]" role="dialog" aria-modal="true" aria-label={L('Size guide', 'Guide des tailles')}>
      <button type="button" className="scrim absolute inset-0 bg-ink/50" onClick={onClose} aria-label={L('Close', 'Fermer')} />
      <div className="drawer absolute inset-y-0 right-0 w-full max-w-xl overflow-y-auto bg-linen p-6 md:p-10">
        <div className="flex items-center justify-between"><h2 className="text-4xl">{L('Size guide', 'Guide des tailles')}</h2><button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center text-2xl" aria-label={L('Close', 'Fermer')}><i className="ri-close-line" aria-hidden="true" /></button></div>
        <div className="mt-8"><SizeTable initial={initial} /></div>
      </div>
    </div>
  );
}
