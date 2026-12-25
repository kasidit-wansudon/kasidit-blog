// Shown for every unknown address: says so in both languages and leads back to the pages that exist.
import type { Metadata } from 'next';

import NotFoundClient from './NotFoundClient';

export const metadata: Metadata = { title: 'Page not found | Kasidit Wansudon' };

export default function NotFound() {
  return <NotFoundClient />;
}
