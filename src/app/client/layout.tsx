import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/client',
  title: 'Mon espace client, connexion et préférences',
  description: 'Connectez-vous pour retrouver vos grilles enregistrées, personnaliser votre affichage et consulter vos droits VIP. Accédez aussi à la récupération de compte.',
});

export default function ClientLayout({ children }: { children: ReactNode }) {
  return children;
}
