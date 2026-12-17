import { PublishedOverview } from '@/components/PublishedOverview';
import { getPublicOverview } from '@/lib/publicOverview';
import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/lotofoot',
  title: 'Loto Foot, résultats 1N2 et réducteur de grilles',
  description: 'Consultez les combinaisons parues au Loto Foot 7, 8, 12, 14 et 15. Filtrez les archives, préparez une grille et vérifiez les doublons.',
});

export const revalidate = 300;

export default async function LotofootLayout({ children }: { children: ReactNode }) {
  const value = await getPublicOverview('lotofoot');
  return <PublishedOverview value={value}>{children}</PublishedOverview>;
}
