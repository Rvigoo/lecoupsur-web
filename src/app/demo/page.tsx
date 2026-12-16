import React from 'react';
import Link from 'next/link';

export default function DemoVideoPage() {
  const videoJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'Le Coup Sûr — Démonstration 3D Studio',
    description:
      'Présentation vidéo 3D Studio de la suite multi-univers Le Coup Sûr : Turf PMU Quinté+, Football H2H, Loto Foot, Loto, EuroMillions et Salon Live VIP.',
    thumbnailUrl: ['https://lecoupsur.com/icon-512.png'],
    uploadDate: '2026-12-08T00:00:00+01:00',
    contentUrl: 'https://lecoupsur.com/videos/lecoupsur-3d-showcase.mp4',
    embedUrl: 'https://lecoupsur.com/demo',
    inLanguage: 'fr-FR',
    publisher: {
      '@type': 'Organization',
      name: 'Le Coup Sûr',
      logo: {
        '@type': 'ImageObject',
        url: 'https://lecoupsur.com/icon-512.png',
      },
    },
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />
      <div className="space-y-2">
        <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          Page de lecture vidéo • 1080p
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Le Coup Sûr — Démonstration 3D Studio
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Découvrez l’interface temps réel de nos 5 univers de pronostics IA (Turf Quinté+, Football H2H, Loto Foot, Loto, EuroMillions &amp; Keno).
        </p>
      </div>

      <div className="rounded-3xl bg-[#070d18] border border-cyan-400/30 overflow-hidden shadow-[0_24px_80px_rgba(6,182,212,0.16)]">
        <video
          src="https://lecoupsur.com/videos/lecoupsur-3d-showcase.mp4"
          poster="/icon-512.png"
          title="Le Coup Sûr — Démonstration 3D Studio"
          controls
          playsInline
          preload="metadata"
          className="w-full aspect-video object-cover block bg-[#050911]"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/turf"
          className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition"
        >
          Voir le Quinté+ du jour
        </Link>
        <Link
          href="/app"
          className="rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white hover:border-cyan-400/50 transition"
        >
          🎁 3 Mois VIP Offerts sur l’App
        </Link>
      </div>
    </div>
  );
}
