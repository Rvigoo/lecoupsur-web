'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { PublicOverview } from '@/lib/publicOverview';

const Published = createContext<PublicOverview | null>(null);
export function PublishedOverview({ value, children }: { value: PublicOverview; children: ReactNode }) {
  return <Published.Provider value={value}>{children}</Published.Provider>;
}
export function usePublished() { return useContext(Published); }

export function FixtureList({failed = false}: {failed?: boolean}) {
  const snapshot = usePublished();
  if (!snapshot?.matches?.length) return <p className="pub-hint" role="status">{failed ? 'Programme indisponible. Utilisez le bouton d’actualisation pour réessayer.' : 'Recherche du programme des matchs…'}</p>;
  return <section className="pub-overview" aria-label="Programme publié">
    <h2>Quelques matchs du {snapshot.day}</h2>
    <ul>{snapshot.matches.map(m =>
      <li key={[m.time, m.home, m.away, m.league].join('/')}>
        <strong>{m.time}</strong><span>{m.home} <span aria-hidden="true">–</span> {m.away}</span><small>{m.league}</small>
      </li>)}</ul>
    <p>{failed ? 'Actualisation indisponible. Dernier programme publié.' : 'Les filtres et le suivi en direct deviennent disponibles après l’actualisation.'}</p>
  </section>;
}

export function LatestFootGrids() {
  const snapshot = usePublished();
  if (!snapshot?.grids?.length) return <p className="pub-hint" role="status">Recherche des résultats Loto Foot…</p>;
  return <section className="pub-overview" aria-label="Résultats Loto Foot publiés">
    <h2>Dernières grilles publiées</h2>
    <ul>{snapshot.grids.map(row =>
      <li key={[row.iso, row.format, row.id].join('/')}>
        <time dateTime={row.iso}>{row.iso.split('-').reverse().join('/')}</time>
        <span>Loto Foot {row.format} · n° {row.id}</span>
        <strong className="pub-results">{row.result.split('').join(' ')}</strong>
      </li>)}</ul>
  </section>;
}
