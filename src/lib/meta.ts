import type { Metadata } from 'next';

import { SITE_URL } from './blog';

/** Head of a single page. Search engines and share cards must see this page, not the home page. */
export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, siteName: 'Kasidit Wansudon', title, description, images: ['/og-image.png'] },
    twitter: { card: 'summary_large_image', site: '@KasiditWans', title, description, images: ['/og-image.png'] },
  };
}
