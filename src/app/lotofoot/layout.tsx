import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/lotofoot',
  title: 'Pronostics Loto Foot 7, 8, 12, 14 et 15',
  description:
    'Grilles optimisées Loto Foot 7 et Loto Foot 15 par IA avec probabilités, doubles/triples stratégiques et suivi des résultats.',
});

export default function LotofootLayout({ children }: { children: ReactNode }) {
  return children;
}
