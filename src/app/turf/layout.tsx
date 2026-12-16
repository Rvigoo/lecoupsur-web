import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/turf',
  title: 'Pronostics Turf PMU & Quinté+ du Jour',
  description:
    'Pronostics Turf PMU Quinté+, réunions R1 à R5, bases, tocards, cotes en direct et tickets VIP calculés par IA sur Le Coup Sûr.',
});

export default function TurfLayout({ children }: { children: ReactNode }) {
  return children;
}
