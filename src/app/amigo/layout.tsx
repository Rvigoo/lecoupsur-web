import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/amigo',
  title: 'Amigo FDJ en direct – Historique et simulation à 2 €',
  description:
    'Résultats Amigo et historique. Générez une grille IA par somme, comparez deux grilles à 2 € et recherchez vos numéros par couleur.',
});

export default function AmigoLayout({ children }: { children: ReactNode }) {
  return children;
}
