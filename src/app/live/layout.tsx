import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/live',
  title: 'Salon Pronostics Live VIP en Direct',
  description:
    'Suivez le Salon Pronostics Live VIP en direct : courses PMU, matchs football, cotes en temps réel et alertes IA.',
});

export default function LiveLayout({ children }: { children: ReactNode }) {
  return children;
}
