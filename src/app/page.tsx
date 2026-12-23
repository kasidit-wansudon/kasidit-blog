// src/app/page.tsx — server wrapper: reads the newest posts, the UI lives in HomeClient.
import { getAllPosts } from '@/lib/blog';
import HomeClient from './HomeClient';

export default function Page() {
  return <HomeClient posts={{ th: getAllPosts('th').slice(0, 3), en: getAllPosts('en').slice(0, 3) }} />;
}
