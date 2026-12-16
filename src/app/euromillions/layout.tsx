import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/euromillions',
  title: 'Pronostics EuroMillions & Étoiles IA',
  description:
    'Analyses statistiques EuroMillions, fréquences numéros et étoiles, écarts et grilles générées par IA sur Le Coup Sûr.',
});

export default function EuromillionsLayout({ children }: { children: ReactNode }) {
  return children;
}
