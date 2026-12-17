import { PublishedOverview } from '@/components/PublishedOverview';
import { getPublicOverview } from '@/lib/publicOverview';
import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/foot',
  title: 'Matchs de football et programme multisport',
  description: 'Parcourez les matchs par sport, date et championnat. Recherchez une équipe, consultez les horaires publiés et suivez les rencontres signalées en direct.',
});

export const revalidate = 300;

export default async function FootLayout({ children }: { children: ReactNode }) {
  const value = await getPublicOverview('foot');
  return <PublishedOverview value={value}>{children}</PublishedOverview>;
}
