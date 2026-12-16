import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/loto',
  title: 'Pronostics Loto FDJ & Statistiques IA',
  description:
    'Statistiques avancées Loto FDJ, numéros chauds et froids, écarts et combinaisons optimisées par IA sur Le Coup Sûr.',
});

export default function LotoLayout({ children }: { children: ReactNode }) {
  return children;
}
