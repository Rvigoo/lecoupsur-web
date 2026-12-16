import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/client',
  title: 'Espace Client & Compte VIP',
  description:
    'Accédez à votre espace client Le Coup Sûr pour gérer votre abonnement VIP, votre profil et vos accès.',
});

export default function ClientLayout({ children }: { children: ReactNode }) {
  return children;
}
