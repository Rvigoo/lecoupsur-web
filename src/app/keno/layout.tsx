import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/keno',
  title: 'Keno du soir à 20 h – Résultats et historique',
  description:
    'Consultez le tirage unique du soir, ses 16 numéros sur 56 et les résultats vers 21 h. Testez votre grille de 4 à 10 numéros.',
});

export default function KenoLayout({ children }: { children: ReactNode }) {
  return children;
}
