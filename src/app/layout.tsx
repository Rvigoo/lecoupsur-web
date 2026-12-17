import type { Metadata, Viewport } from 'next';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/jetbrains-mono/700.css';
import './globals.css';
import './site-public.css';
import { AccountPreferences, AccountView } from '@/components/AccountPreferences';
import SiteInstall from '@/components/SiteInstall';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AiPronoChatbot from '@/components/AiPronoChatbot';
import AdBannerSlot from '@/components/AdBannerSlot';
import CookieConsentBanner from '@/components/CookieConsentBanner';
import { MotionProvider } from '@/components/MotionProvider';

export const viewport: Viewport = {
  themeColor: '#09131f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://lecoupsur.com'),
  title: {
    default: 'Le Coup Sûr – Turf, football et résultats des loteries',
    template: '%s | Le Coup Sûr',
  },
  description:
    'Suivez le Quinté+, les matchs et les tirages Loto, EuroMillions, Keno et Amigo. Testez vos grilles sur les derniers résultats et explorez les analyses VIP.',
  keywords: [
    'Le Coup Sûr',
    'lecoupsur',
    'pronostics turf',
    'quinté plus aujourd hui',
    'pronostics PMU',
    'pronostics football',
    'loto foot 7 15',
    'résultats loto euromillions keno amigo',
    'salon pronostics VIP',
  ],
  authors: [{ name: 'Le Coup Sûr', url: 'https://lecoupsur.com' }],
  creator: 'Le Coup Sûr',
  publisher: 'Le Coup Sûr',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://lecoupsur.com',
    siteName: 'Le Coup Sûr',
    title: 'Le Coup Sûr • Pronostics IA Turf Quinté+, Football, Loto Foot & EuroMillions',
    description:
      'Salon Pronostics Live VIP, analyses IA Turf PMU Quinté+, Football H2H, Loto Foot 7-15, Loto, Keno & EuroMillions. Historique Amigo et simulation à 2 €.',
    images: [
      {
        url: '/icon-512.png',
        width: 512,
        height: 512,
        alt: 'Le Coup Sûr — Pronostics IA Turf, Foot & Loto',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Le Coup Sûr • Pronostics IA Turf Quinté+, Foot & Loto',
    description:
      'Analyses IA Turf PMU Quinté+, Football H2H, Loto Foot 7-15, Loto, Keno & EuroMillions.',
    images: ['/icon-512.png'],
  },
  manifest: '/site.webmanifest',
  applicationName: 'Le Coup Sûr',
  appleWebApp: { capable: true, title: 'Le Coup Sûr', statusBarStyle: 'default' },
  other: { copyright: '© 2026 Le Coup Sûr · Tous droits réservés' },
  icons: {
    icon: [
      { url: '/favicon.svg?v=bw2', type: 'image/svg+xml' },
    ],
    shortcut: ['/favicon.svg?v=bw2'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="dark">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});`,
          }}
        />

      </head>
      <body className="min-h-screen flex flex-col bg-[#050911] font-sans text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  '@id': 'https://lecoupsur.com/#organization',
                  name: 'Le Coup Sûr',
                  url: 'https://lecoupsur.com',
                  logo: {
                    '@type': 'ImageObject',
                    url: 'https://lecoupsur.com/icon-512.png',
                    width: 512,
                    height: 512,
                  },

                  sameAs: [
                    'https://www.youtube.com/@lecoupsur',
                    'https://www.youtube.com/channel/UCU4AGHqhLg5W-VrpUkQuZbA',
                  ],
                },
                {
                  '@type': 'WebSite',
                  '@id': 'https://lecoupsur.com/#website',
                  name: 'Le Coup Sûr',
                  url: 'https://lecoupsur.com',
                  inLanguage: 'fr-FR',
                  publisher: { '@id': 'https://lecoupsur.com/#organization' },
                },
                {
                  '@type': 'ItemList',
                  name: 'Rubriques Pronostics Le Coup Sûr',
                  itemListElement: [
                    { '@type': 'SiteNavigationElement', position: 1, name: 'Turf PMU & Quinté+', url: 'https://lecoupsur.com/turf' },
                    { '@type': 'SiteNavigationElement', position: 2, name: 'Pronostics Football H2H', url: 'https://lecoupsur.com/foot' },
                    { '@type': 'SiteNavigationElement', position: 3, name: 'Amigo', url: 'https://lecoupsur.com/amigo' },
                    { '@type': 'SiteNavigationElement', position: 4, name: 'Loto FDJ', url: 'https://lecoupsur.com/loto' },
                    { '@type': 'SiteNavigationElement', position: 5, name: 'EuroMillions', url: 'https://lecoupsur.com/euromillions' },
                    { '@type': 'SiteNavigationElement', position: 6, name: 'Keno FDJ', url: 'https://lecoupsur.com/keno' },
                    { '@type': 'SiteNavigationElement', position: 7, name: 'Salon Live VIP', url: 'https://lecoupsur.com/live' },
                    { '@type': 'SiteNavigationElement', position: 8, name: 'Tarifs VIP', url: 'https://lecoupsur.com/tarifs' },
                  ],
                },
              ],
            }),
          }}
        />
        <MotionProvider>
          <AccountPreferences>
          <SiteInstall />
          <Navbar />
          <main className="flex-1"><AccountView>{children}</AccountView></main>
          <AdBannerSlot position="bottom" />

          <AccountView><AiPronoChatbot /></AccountView>
          <CookieConsentBanner />
          <Footer />
          </AccountPreferences>
        </MotionProvider>
      </body>
    </html>
  );
}
