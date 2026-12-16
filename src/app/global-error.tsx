'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fr" className="dark">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#050911] px-6 text-center text-slate-100 antialiased">
        <div className="max-w-lg">
          <span className="inline-block rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-rose-300">
            Erreur critique
          </span>
          <h1 className="mt-5 text-3xl font-extrabold text-white">
            Service momentanément indisponible
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Veuillez recharger la page ou revenir dans quelques instants sur Le Coup Sûr.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="cursor-pointer rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Recharger
            </button>
            <a
              href="/"
              className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:border-cyan-400/50"
            >
              Accueil
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
