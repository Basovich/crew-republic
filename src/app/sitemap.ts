import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://crewrepublic.de';

interface SitemapRoute {
  path: string;
  changeFrequency: 'weekly' | 'monthly' | 'yearly';
  priority: number;
  /** Real content modification date (YYYY-MM-DD); update only when this route's content changes */
  lastModified: string;
}

const ROUTES: SitemapRoute[] = [
  { path: '', changeFrequency: 'weekly', priority: 1.0, lastModified: '2026-12-08' },
  { path: '/drunken-sailor', changeFrequency: 'monthly', priority: 0.9, lastModified: '2026-12-08' },
  { path: '/jackpot', changeFrequency: 'monthly', priority: 0.9, lastModified: '2026-12-08' },
  { path: '/fireside', changeFrequency: 'monthly', priority: 0.9, lastModified: '2026-12-08' },
  { path: '/brand-story', changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-12-08' },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.7, lastModified: '2026-12-08' },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const route of ROUTES) {
    const enUrl = `${BASE_URL}${route.path || '/'}`;
    const deUrl = `${BASE_URL}/de${route.path}`;

    const alternates = {
      languages: {
        en: enUrl,
        de: deUrl,
        'x-default': enUrl,
      },
    };

    entries.push(
      {
        url: enUrl,
        lastModified: route.lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates,
      },
      {
        url: deUrl,
        lastModified: route.lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates,
      }
    );
  }

  return entries;
}
