import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/tarifs',
  title: 'Tarifs VIP et accès gratuits',
  description: 'Comparez les durées et les prix des formules VIP. Découvrez les résultats en accès libre, les analyses pour abonnés et les crédits pour développeurs.',
});

export default function TarifsLayout({ children }: { children: ReactNode }) {
  return children;
}
