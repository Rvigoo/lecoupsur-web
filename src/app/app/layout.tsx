import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/app',
  title: 'Installer le site sur son téléphone',
  description:
    'Ajoutez Le Coup Sûr à votre écran d’accueil sur iPhone, Android ou ordinateur. Ouvrez le dernier Amigo, le Keno du soir et les courses du jour.',
});

export default function AppPageLayout({ children }: { children: ReactNode }) {
  return children;
}
