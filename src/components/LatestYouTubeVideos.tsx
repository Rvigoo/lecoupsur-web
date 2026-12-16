'use client';

import React, { useEffect, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';

interface YtVideo {
  videoId: string;
  title: string;
  publishedAt: string;
  thumbnailUrl: string;
  embedUrl: string;
  watchUrl: string;
}

export default function LatestYouTubeVideos() {
  const [videos, setVideos] = useState<YtVideo[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/youtube/latest')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.videos)) setVideos(d.videos);
      })
      .catch(() => {});
  }, []);

  if (videos.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
      {/* JSON-LD VideoObject pour Google Vidéos & SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': videos.map((v) => ({
              '@type': 'VideoObject',
              name: v.title,
              description: `${v.title} — Analyses IA Quinté+, Foot & Loto sur Le Coup Sûr (lecoupsur.com).`,
              thumbnailUrl: [v.thumbnailUrl],
              uploadDate: v.publishedAt,
              embedUrl: v.embedUrl,
              contentUrl: v.watchUrl,
            })),
          }),
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white">
            Dernières Vidéos Pronostics • YouTube @lecoupsur
          </h2>
          <p className="text-xs text-slate-400">
            Synchronisées automatiquement avec la chaîne officielle — cliquez pour lancer la lecture
          </p>
        </div>
        <a
          href="https://www.youtube.com/@lecoupsur"
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          <span>S’abonner @lecoupsur</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {videos.map((v) => {
          const isPlaying = playingId === v.videoId;
          return (
            <div
              key={v.videoId}
              className="spotlight-card rounded-2xl overflow-hidden border border-white/10 flex flex-col justify-between"
            >
              <div className="relative aspect-video bg-[#040914]">
                {isPlaying ? (
                  <iframe
                    src={`${v.embedUrl}?autoplay=1`}
                    title={v.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayingId(v.videoId)}
                    aria-label={`Lire ${v.title}`}
                    className="group relative w-full h-full cursor-pointer block"
                  >
                    <img
                      src={v.thumbnailUrl}
                      alt={v.title}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-rose-600/95 group-hover:scale-110 transition-transform flex items-center justify-center shadow-[0_0_24px_rgba(225,29,72,0.6)]">
                        <Play className="w-5 h-5 text-white fill-white ml-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                )}
              </div>
              <div className="p-3.5 space-y-1">
                <h3 className="text-xs sm:text-sm font-extrabold text-white line-clamp-2 leading-snug">
                  {v.title}
                </h3>
                <a
                  href={v.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-cyan-300 hover:text-cyan-200 font-semibold inline-flex items-center gap-1"
                >
                  <span>Voir sur YouTube</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
