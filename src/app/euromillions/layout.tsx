import { PublishedOverview } from '@/components/PublishedOverview';
import { getPublicOverview } from '@/lib/publicOverview';
import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/euromillions',
  title: 'Résultats EuroMillions, étoiles et historique',
  description: 'Retrouvez les cinq numéros et les deux étoiles du dernier tirage EuroMillions. Vérifiez une grille et comparez les tirages sur la période choisie.',
});

export const revalidate = 300;

export default async function EuromillionsLayout({ children }: { children: ReactNode }) {
  const value = await getPublicOverview('euromillions');
  return <PublishedOverview value={value}>{children}</PublishedOverview>;
}
