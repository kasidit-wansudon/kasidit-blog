// src/app/page.tsx — server wrapper: reads the newest posts, the UI lives in HomeClient.
import type { Metadata } from 'next';
import { getAllPosts, SITE_URL } from '@/lib/blog';
import HomeClient from './HomeClient';

// Only here: in the layout every page without its own address would point search engines at the home page.
export const metadata: Metadata = { alternates: { canonical: SITE_URL } };

const builtAt = Date.now();

export default function Page() {
  return <HomeClient builtAt={builtAt} posts={{ th: getAllPosts('th').slice(0, 3), en: getAllPosts('en').slice(0, 3) }} />;
}
