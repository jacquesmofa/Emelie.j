import { useLang } from '../lib/i18n';

export type Status = 'idle' | 'busy' | 'sent' | 'mail' | 'error';

export default function FormStatus({ status }: { status: Status }) {
  const { L } = useLang();
  if (status === 'sent') return <p role="status" className="mt-4 border border-olive p-4 text-olive">{L('Thank you. Your message has reached us; we reply within 1 to 2 business days.', 'Merci. Votre message nous est parvenu ; nous répondons sous 1 à 2 jours ouvrables.')}</p>;
  if (status === 'mail') return <p role="status" className="mt-4 border border-linen-line p-4 text-ink-soft">{L('Your email app has opened with your message ready. Just press send.', 'Votre application courriel s’est ouverte avec votre message prêt. Il ne reste qu’à l’envoyer.')}</p>;
  if (status === 'error') return <p role="alert" className="mt-4 border border-kola p-4 text-kola">{L('Something went wrong. Please try again, or email us directly.', 'Un problème est survenu. Réessayez, ou écrivez-nous directement.')}</p>;
  return null;
}
