---
name: crew-seo
description: >-
  Use this skill whenever creating new pages, configuring metadata, implementing
  structured data (JSON-LD), configuring sitemaps, robots.txt, or optimizing
  Core Web Vitals and multilingual SEO in CREW Republic.
---

# Maximum SEO & Performance Guide for CREW Republic

This skill outlines the strict SEO architecture, metadata generation rules, and structured data standards for the **CREW Republic** project.

---

## 1. Multilingual Metadata (`generateMetadata`)

Every page must export a dynamic `generateMetadata` function providing complete OpenGraph, Twitter, and localized `alternates` tags.

### Standard Page Metadata Pattern

```tsx
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://crewrepublic.de';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Seo' });

  // English is at root '/', German is at '/de'
  const currentPath = locale === 'en' ? '' : '/de';

  return {
    title: t('title'),
    description: t('description'),
    metadataBase: new URL(BASE_URL),
    alternates: {
      canonical: `${BASE_URL}${currentPath}`,
      languages: {
        en: `${BASE_URL}/`,
        de: `${BASE_URL}/de`,
        'x-default': `${BASE_URL}/`,
      },
    },
    openGraph: {
      title: t('ogTitle') || t('title'),
      description: t('ogDescription') || t('description'),
      url: `${BASE_URL}${currentPath}`,
      siteName: 'CREW Republic',
      locale: locale === 'en' ? 'en_US' : 'de_DE',
      type: 'website',
      images: [
        {
          url: `${BASE_URL}/images/og-share.jpg`,
          width: 1200,
          height: 630,
          alt: 'CREW Republic - Craft Beer Revolution',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [`${BASE_URL}/images/og-share.jpg`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}
```

---

## 2. Structured Data (Schema.org / JSON-LD)

Place structured data in a `<script type="application/ld+json">` tag directly inside Server Components.

### 2.1. Organization & Brewery Schema (for Homepage / Layout)

```tsx
export function BreweryJsonLd() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Brewery',
    name: 'CREW Republic',
    url: 'https://crewrepublic.de',
    logo: 'https://crewrepublic.de/images/logo.png',
    description:
      'CREW Republic stands for craft beer revolution with bold, unfiltered taste.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Unterschleißheim / Munich',
      addressCountry: 'DE',
    },
    sameAs: [
      'https://www.instagram.com/crewrepublicbrewery',
      'https://www.facebook.com/crewrepublic',
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
```

### 2.2. Product Schema (for Beer Showcase & Detail Pages)

```tsx
interface BeerProductJsonLdProps {
  name: string;
  description: string;
  image: string;
  sku: string;
  alcoholByVolume: string; // e.g., '6.4%'
}

export function BeerProductJsonLd({
  name,
  description,
  image,
  sku,
  alcoholByVolume,
}: BeerProductJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    image,
    sku,
    brand: {
      '@type': 'Brand',
      name: 'CREW Republic',
    },
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Alcohol by Volume (ABV)',
        value: alcoholByVolume,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
```

---

## 3. Robots.txt and Sitemap.xml

Next.js App Router provides native dynamic generation files:

### `src/app/robots.ts`
```ts
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://crewrepublic.de';

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
```

### `src/app/sitemap.ts`
```ts
import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://crewrepublic.de';
  const currentDate = new Date().toISOString();

  const routes = ['', '/beers', '/story', '/contact'];
  const sitemapEntries: MetadataRoute.Sitemap = [];

  for (const route of routes) {
    // English (root)
    sitemapEntries.push({
      url: `${baseUrl}${route}`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: route === '' ? 1.0 : 0.8,
      alternates: {
        languages: {
          en: `${baseUrl}${route}`,
          de: `${baseUrl}/de${route}`,
        },
      },
    });

    // German (/de)
    sitemapEntries.push({
      url: `${baseUrl}/de${route}`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: route === '' ? 1.0 : 0.8,
      alternates: {
        languages: {
          en: `${baseUrl}${route}`,
          de: `${baseUrl}/de${route}`,
        },
      },
    });
  }

  return sitemapEntries;
}
```

---

## 4. Core Web Vitals Optimization Checklist
- [ ] **LCP**: The above-the-fold hero image has `priority`, `sizes="(max-width: 768px) 100vw, 1200px"`, and modern format (`webp`/`avif`).
- [ ] **CLS**: All images, Lottie containers, and video wrappers have explicit dimensions (`width`/`height` or aspect-ratio CSS).
- [ ] **Headings**: Exact 1 `<h1>` per page. Semantics: `<header>`, `<main>`, `<section>`, `<footer>`.
- [ ] **Accessibility**: All buttons and icon-only links have `aria-label`.
- [ ] **hreflang**: Proper `en` (root `/`) and `de` (`/de`) tags with `x-default`.
