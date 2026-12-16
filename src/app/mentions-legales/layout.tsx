import type { ReactNode } from 'react';
import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  path: '/mentions-legales',
  title: 'Mentions Légales',
  description: 'Mentions légales et informations éditeur du site Le Coup Sûr (lecoupsur.com).',
});

export default function MentionsLegalesLayout({ children }: { children: ReactNode }) {
  return children;
}
