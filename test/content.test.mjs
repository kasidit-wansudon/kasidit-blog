// Checks what a build does not: post headers, links between posts, and files that pages point at.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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
