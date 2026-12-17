import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/amigo',
  title: 'Amigo FDJ en direct – Historique et simulation à 2 €',
  description:
    'Résultats Amigo, historique par minute et par jour. Comparez deux grilles à 2 €, recherchez vos numéros par couleur et explorez les profils de tirages avec l’IA.',
});

export default function AmigoLayout({ children }: { children: ReactNode }) {
  return children;
}
