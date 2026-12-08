import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://crewrepublic.de';

export default function robots(): MetadataRoute.Robots {
  const allowIndexing =
    process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true' ||
    process.env.NEXT_PUBLIC_ALLOW_INDEXING === '1';

  if (allowIndexing) {
    return {
      rules: {
        userAgent: '*',
        allow: '/',
      },
      sitemap: `${BASE_URL}/sitemap.xml`,
    };
  }

  return {
    rules: {
      userAgent: '*',
      disallow: '/',
    },
  };
}
