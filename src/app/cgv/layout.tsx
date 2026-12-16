import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/cgv',
  title: 'Conditions Générales de Vente (CGV)',
  description: 'Conditions Générales de Vente et d’utilisation des abonnements Le Coup Sûr.',
});

export default function CgvLayout({ children }: { children: ReactNode }) {
  return children;
}
