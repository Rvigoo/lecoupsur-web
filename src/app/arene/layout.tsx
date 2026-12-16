import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/arene',
  title: 'Arène Pronos — Jeu Gratuit 1 000 Points (Hors Turf)',
  description:
    'Démarrez avec 1 000 points gratuits, choisissez vos pronostics Football, Tennis et Basket, comparez vos tickets avec la communauté et rechargez vos crédits.',
});

export default function AreneLayout({ children }: { children: ReactNode }) {
  return children;
}
