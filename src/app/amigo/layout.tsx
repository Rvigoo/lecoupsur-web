import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/amigo',
  title: 'Amigo FDJ en direct – Historique et simulation à 2 €',
  description:
    'Retrouvez les derniers tirages Amigo et simulez votre grille à 2 € sur 24 h, 48 h ou 100 tirages. Consultez chaque gain et le bilan net.',
});

export default function AmigoLayout({ children }: { children: ReactNode }) {
  return children;
}
