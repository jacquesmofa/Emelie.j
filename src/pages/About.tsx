import { Link } from 'react-router-dom';
import { editorial } from '../lib/catalog';
import { useLang } from '../lib/i18n';
import Img from '../components/Img';
import { Monogram } from '../components/Logo';

export default function About() {
  const { L, t, to } = useLang();
  return (
    <>
      <section className="wrap grid items-end gap-10 pb-20 pt-10 md:pt-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label text-kola">{L('The house', 'La maison')}</p>
          <h1 className="mt-3 text-6xl leading-[0.95] md:text-[8.5rem]">{L('Dressed for', 'Habillés pour')}<br /><em>{L('the moments', 'les moments')}</em><br />{L('that matter.', 'qui comptent.')}</h1>
        </div>
        <p className="text-xl leading-relaxed text-ink-soft lg:col-span-5">{L('Emelie.j is a fashion house for women and men: heritage prints, classic tailoring, evening gowns and VIP couture, designed in Canada and shipped to the world.', 'Emelie.j est une maison de mode pour femmes et hommes : imprimés héritage, tailleur classique, robes du soir et couture VIP, imaginés au Canada et expédiés dans le monde entier.')}</p>
      </section>
      <section className="grid md:grid-cols-2">
        <Img src={editorial.her} alt={t(editorial.herAlt)} width={1200} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/5] w-full object-cover" />
        <Img src={editorial.him} alt={t(editorial.himAlt)} width={1200} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/5] w-full object-cover" />
      </section>
      <section className="relative overflow-hidden py-24 md:py-32">
        <Monogram className="pointer-events-none absolute -right-24 top-10 h-[36rem] w-auto opacity-[0.06]" fill="#151311" stroke="none" />
        <div className="wrap relative grid gap-12 md:grid-cols-3">
          {[
            [L('Class', 'Classe'), L('Silhouettes that stay elegant long after the trend has passed: clean lines, true proportions, nothing unnecessary.', 'Des silhouettes qui restent élégantes bien après la tendance : lignes nettes, justes proportions, rien de superflu.')],
            [L('Quality', 'Qualité'), L('Fabrics chosen for how they fall and how they last, finished with care, seam by seam.', 'Des tissus choisis pour leur tombé et leur tenue, finis avec soin, couture après couture.')],
            [L('For everyone', 'Pour tous'), L('Her, him, the two of you. Sizes from XS to 4XL, and made to measure when standard sizes are not enough.', 'Elle, lui, vous deux. Des tailles du XS au 4XL, et le sur-mesure quand les tailles standard ne suffisent pas.')],
          ].map(([h, d], k) => (
            <div key={h} data-reveal data-reveal-delay={String(k)}>
              <span className="font-display text-6xl text-kola">0{k + 1}</span>
              <h2 className="mt-4 text-4xl">{h}</h2>
              <p className="mt-3 text-lg text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-ink py-24 text-center text-linen">
        <div className="wrap">
          <h2 className="mx-auto max-w-3xl text-5xl leading-[1] md:text-7xl">{L('Have an event coming?', 'Un événement à venir ?')} <em className="text-kola-soft">{L('Let us dress you for it.', 'Laissez-nous vous habiller.')}</em></h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to={to('custom')} className="btn bg-linen text-ink hover:bg-kola hover:text-linen">{L('Made to measure', 'Sur mesure')}</Link>
            <Link to={to('contact')} className="btn-ghost">{L('Contact us', 'Nous écrire')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
