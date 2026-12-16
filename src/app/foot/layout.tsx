import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/foot',
  title: 'Pronostics Football H2H & Value Bets IA',
  description:
    'Analyses IA Football H2H, Ligue 1, Ligue des Champions et championnats européens : probabilités, value bets et tickets VIP.',
});

export default function FootLayout({ children }: { children: ReactNode }) {
  return children;
}
