import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/confidentialite',
  title: 'Politique de Confidentialité (RGPD)',
  description: 'Politique de confidentialité et protection des données personnelles sur Le Coup Sûr.',
});

export default function ConfidentialiteLayout({ children }: { children: ReactNode }) {
  return children;
}
