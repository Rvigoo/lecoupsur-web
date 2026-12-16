import type { Metadata } from 'next';

interface RouteSeoOptions {
  path: string;
  title: string;
  description: string;
  noIndex?: boolean;
}

export function buildRouteMetadata({
  path,
  title,
  description,
  noIndex = false,
}: RouteSeoOptions): Metadata {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `https://lecoupsur.com${normalizedPath}`;

  return {
    title,
    description,
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      url,
      title: `${title} | Le Coup Sûr`,
      description,
    },
    twitter: {
      title: `${title} | Le Coup Sûr`,
      description,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
