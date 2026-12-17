import { PublishedOverview } from '@/components/PublishedOverview';
import { getPublicOverview } from '@/lib/publicOverview';
import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/loto',
  title: 'Résultats Loto FDJ, numéro Chance et historique',
  description: 'Consultez les cinq numéros du Loto, le numéro Chance et la date du tirage. Vérifiez une grille et explorez les résultats précédents par période.',
});

export const revalidate = 300;

export default async function LotoLayout({ children }: { children: ReactNode }) {
  const value = await getPublicOverview('loto');
  return <PublishedOverview value={value}>{children}</PublishedOverview>;
}
