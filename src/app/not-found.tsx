import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page introuvable (404)',
  description: 'La page demandée est introuvable sur Le Coup Sûr. Retrouvez nos pronostics Turf, Football et Loterie.',
  robots: {
    index: false,
    follow: true,
  },
};

const QUICK_LINKS = [
  { href: '/', label: 'Accueil' },
  { href: '/turf', label: 'Turf Quinté+' },
  { href: '/foot', label: 'Football H2H' },
  { href: '/lotofoot', label: 'Loto Foot' },
  { href: '/loto', label: 'Loto & EuroMillions' },
  { href: '/live', label: 'Salon Live VIP' },
  { href: '/tarifs', label: 'Tarifs VIP' },
];

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 py-20 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-300">
        Erreur 404
      </div>
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
        Page introuvable
      </h1>
      <p className="mt-4 max-w-xl text-base text-slate-300">
        Cette page n’existe plus ou a été déplacée. Accédez directement aux pronostics IA du jour
        sur Le Coup Sûr.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          Retour à l’accueil
        </Link>
        <Link
          href="/turf"
          className="rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-400/50 hover:text-cyan-200"
        >
          Voir le Quinté+ du jour
        </Link>
      </div>

      <nav aria-label="Navigation rapide" className="mt-10 flex flex-wrap justify-center gap-2">
        {QUICK_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:text-white"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}
