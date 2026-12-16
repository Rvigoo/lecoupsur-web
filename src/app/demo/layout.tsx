import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/demo',
  title: 'Démonstration Vidéo 3D Studio Le Coup Sûr',
  description:
    'Regardez la démonstration vidéo 3D Studio de la plateforme Le Coup Sûr : pronostics IA Turf Quinté+, Football H2H, Loto Foot, Loto et EuroMillions.',
});

export default function DemoLayout({ children }: { children: ReactNode }) {
  return children;
}
