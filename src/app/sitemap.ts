import { operations } from '@/lib/developerCatalog';
import { comparisons } from '@/lib/developerComparisons';
import type { MetadataRoute } from 'next';

const BASE_URL = 'https://lecoupsur.com';

export default function sitemap(): MetadataRoute.Sitemap {
  // For live pages the last publication date is unknown at build time.
  const amended = new Date('2026-12-17T00:00:00Z');

  const docs=['','/n8n','/mcp','/comparatifs',...operations.map(op=>'/'+op.id),...comparisons.map(c=>'/comparatifs/'+c.slug)];
  return [
    ...docs.map(path=>({url:BASE_URL+'/developpeurs'+path,lastModified:new Date('2026-12-17T09:30:00Z'),changeFrequency:'monthly' as const,priority:path?0.7:0.85})),
    { url: `${BASE_URL}/`, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${BASE_URL}/turf`, changeFrequency: 'hourly', priority: 0.95 },
    { url: `${BASE_URL}/foot`, changeFrequency: 'hourly', priority: 0.95 },
    { url: `${BASE_URL}/lotofoot`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/loto`, changeFrequency: 'daily', priority: 0.85 },
    { url: `${BASE_URL}/euromillions`, changeFrequency: 'daily', priority: 0.85 },
    { url: `${BASE_URL}/keno`, changeFrequency: 'daily', priority: 0.85 },
    { url: `${BASE_URL}/amigo`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE_URL}/live`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE_URL}/arene`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE_URL}/tarifs`, lastModified: amended, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/app`, lastModified: amended, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/demo`, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/client`, lastModified: amended, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/support`, lastModified: amended, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/mentions-legales`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE_URL}/cgv`, lastModified: amended, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE_URL}/confidentialite`, lastModified: amended, changeFrequency: 'monthly', priority: 0.3 },
  ];
}
