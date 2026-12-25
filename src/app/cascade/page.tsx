// /cascade — Cascade + MCP setup notes (TH/EN via the site language)
import { pageMeta } from '@/lib/meta';
import CascadeClient from './CascadeClient';

export const metadata = pageMeta(
  '/cascade',
  'Cascade Setup & MCP Customizations',
  'Cascade setup notes, MCP customizations and a usage-history template / สรุปการ setup Cascade และ MCP',
);

export default function CascadeSetupPage() {
  return <CascadeClient />;
}
