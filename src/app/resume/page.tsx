// Resume page for Kasidit Wansudon
import { pageMeta } from '@/lib/meta';
import ResumeClient from './ResumeClient';

export const metadata = pageMeta(
  '/resume',
  'Resume | Kasidit Wansudon',
  'Full-stack developer & PM in Mexico City — Laravel, Vue.js, Go, Flutter, cloud infra, and the Kasidit AI coding framework.',
);

const builtAt = Date.now();

export default function ResumePage() {
  return <ResumeClient builtAt={builtAt} />;
}
