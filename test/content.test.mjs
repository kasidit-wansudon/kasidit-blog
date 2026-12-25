// Checks what a build does not: post headers, links between posts, and files that pages point at.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import pathRules from 'next/dist/compiled/path-to-regexp/index.js'; // the matcher Next uses for the addresses in next.config.ts

const root = path.join(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const mdFiles = (dir) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.md')).sort();
const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });

const TH = 'content/blog';
const EN = 'content/blog/en';
const posts = [TH, EN].flatMap((dir) => mdFiles(dir).map((f) => path.join(dir, f)));

test('every post exists in Thai and in English', () => {
  assert.deepEqual(mdFiles(EN), mdFiles(TH));
});

test('every post has a usable header and file name', () => {
  for (const p of posts) {
    assert.match(path.basename(p), /^[a-z0-9-]+\.md$/, p);
    const head = read(p).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const field = (k) => head.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1] ?? '';
    assert.ok(field('title') && field('excerpt'), `${p}: title or excerpt missing`);
    assert.ok(!Number.isNaN(Date.parse(field('date').replace(/["']/g, ''))), `${p}: date`);
    const tags = JSON.parse(field('tags') || 'null');
    assert.ok(Array.isArray(tags) && tags.length > 0, `${p}: tags`);
  }
});

test('links from one post to another reach a post', () => {
  for (const p of posts) {
    for (const [, en, slug] of read(p).matchAll(/\]\((?:https:\/\/kasidit-wans\.com)?(\/en)?\/blog\/([^)#?\s]+)/g)) {
      assert.ok(fs.existsSync(path.join(root, en ? EN : TH, `${slug}.md`)), `${p} -> ${slug}`);
    }
  }
});

test('images and files named in the pages are in public/', () => {
  const missing = [];
  for (const p of walk('src').filter((f) => /\.(tsx?|css)$/.test(f))) {
    for (const [, file] of read(p).matchAll(/["'`}](\/[\w./-]+\.(?:png|jpe?g|webp|svg|pdf|html|mp4))["'`]/g)) {
      if (!fs.existsSync(path.join(root, 'public', file))) missing.push(`${p} -> ${file}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('every site in the quick links has a note in Thai and English and is listed once', async () => {
  const { quickLinks } = await import('../src/lib/i18n.ts');
  for (const q of quickLinks) assert.ok(q.title && q.note.th && q.note.en, q.url);
  assert.equal(new Set(quickLinks.map((q) => q.url)).size, quickLinks.length);
});

test('the share image has the size the pages announce', () => {
  const png = fs.readFileSync(path.join(root, 'public/og-image.png'));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

test('resume dates follow the language, the visitor clock, and never make up a month', async () => {
  const { formatDateRange, formatExperienceDuration, yearsSince } = await import('../src/lib/resumeUtils.ts');
  assert.equal(formatDateRange('2026-11', undefined, 'en'), 'Nov 2026 - Present');
  assert.equal(formatDateRange('2026-11', undefined, 'th'), 'พ.ย. 2026 - ปัจจุบัน');
  assert.equal(formatDateRange('2020', '2023', 'en'), '2020 - 2023');
  const job = { role: '', company: '', highlights: [], start: '2025-11' };
  const at = (iso, lang) => formatExperienceDuration(job, new Date(iso), lang);
  assert.equal(at('2027-01-01T00:00:00Z', 'en'), '1 year 2 months');
  assert.equal(at('2027-01-01T00:00:00Z', 'th'), '1 ปี 2 เดือน');
  assert.equal(at('2025-11-30T23:00:00Z', 'th'), 'ไม่ถึงหนึ่งเดือน');
  assert.equal(yearsSince('2021-02', new Date('2027-01-31T23:00:00Z')), 5);
  assert.equal(yearsSince('2021-02', new Date('2027-02-01T00:00:00Z')), 6);
});

// The pages are built once. A clock read while rendering gives another text in the browser
// than in the HTML as soon as the month changes, and React reports an error.
test('no page reads the clock while it renders', () => {
  for (const p of ['src/app/HomeClient.tsx', 'src/app/resume/ResumeClient.tsx', 'src/data/resume.ts']) {
    assert.doesNotMatch(read(p), /new Date\(\)|Date\.now\(\)/, p);
  }
});

test('every page names its own address, not the home page', () => {
  assert.doesNotMatch(read('src/app/layout.tsx'), /canonical/);
  for (const page of ['resume', 'guestbook', 'cascade']) {
    assert.match(read(`src/app/${page}/page.tsx`), new RegExp(`metadata = pageMeta\\(\\s*'/${page}'`), page);
  }
});

test('every answer carries the safety headers, and the guestbook may still be reached', async () => {
  const { default: config } = await import('../next.config.ts');
  const rules = await config.headers();
  const headersOf = (address) =>
    Object.fromEntries(rules.filter((r) => pathRules.pathToRegexp(r.source).test(address)).flatMap((r) => r.headers.map((x) => [x.key, x.value])));
  for (const address of ['/', '/resume', '/en/blog', '/story', '/Resume_Kasidit_Wansudon_2026.pdf']) {
    const h = headersOf(address);
    assert.equal(h['X-Content-Type-Options'], 'nosniff', address);
    assert.ok(h['Referrer-Policy'] && h['X-Frame-Options'], address);
    // A PDF opens in the browser's own viewer, which the policy could block.
    assert.equal('Content-Security-Policy' in h, !address.endsWith('.pdf'), address);
  }
  const h = headersOf('/guestbook');
  const api = new URL(read('src/app/guestbook/GuestbookClient.tsx').match(/const API = '([^']+)'/)[1]).origin;
  assert.ok(h['Content-Security-Policy'].match(/connect-src[^;]+/)[0].includes(api));
});
