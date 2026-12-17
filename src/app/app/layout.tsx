import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/app',
  title: 'Installer Le Coup Sûr sur iPhone, Android ou PC',
  description: 'Ajoutez Le Coup Sûr à votre écran d’accueil. Suivez les étapes pour Safari, Chrome ou Edge et retrouvez vos matchs, courses et tirages sur mobile.',
});

export default function AppPageLayout({ children }: { children: ReactNode }) {
  return children;
}
