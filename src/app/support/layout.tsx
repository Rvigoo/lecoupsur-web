import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/support',
  title: 'Support & Assistance Client',
  description:
    'Contactez le support Le Coup Sûr pour toute question sur votre abonnement VIP, l’application mobile ou nos pronostics.',
});

export default function SupportLayout({ children }: { children: ReactNode }) {
  return children;
}
