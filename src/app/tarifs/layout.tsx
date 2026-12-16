import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/tarifs',
  title: 'Tarifs & Abonnement VIP — 3 Mois Offerts',
  description:
    'Découvrez les formules VIP Le Coup Sûr : accès complet Turf Quinté+, Football H2H, Loto Foot, Loto, EuroMillions et Keno.',
});

export default function TarifsLayout({ children }: { children: ReactNode }) {
  return children;
}
