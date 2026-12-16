'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error?.digest || error?.message);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-300">
        Incident temporaire
      </div>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        Une erreur est survenue
      </h1>
      <p className="mt-4 max-w-lg text-base text-slate-300">
        Le chargement de cette page a rencontré un problème momentané. Vous pouvez réessayer ou
        revenir à l’accueil.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="cursor-pointer rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          Réessayer
        </button>
        <Link
          href="/"
          className="rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-400/50 hover:text-cyan-200"
        >
          Retour à l’accueil
        </Link>
        <Link
          href="/support"
          className="rounded-xl border border-slate-800 bg-slate-900/50 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white"
        >
          Contacter le support
        </Link>
      </div>
    </section>
  );
}
