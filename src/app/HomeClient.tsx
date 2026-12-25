'use client';

// src/app/HomeClient.tsx — home, dark "growth" style: floating pill nav, dot-grid hero,
// stack marquee, shipped work with real screens, two pillars, stats, posts, story, links, contact.
import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { LanguageToggle } from '@/components/LanguageToggle';
import { useLanguage } from '@/components/LanguageProvider';
import { CAREER_START, resumeDataEN, resumeDataTH } from '@/data/resume';
import { productShots, productsContent, quickLinks, storyChapters, t, ui } from '@/lib/i18n';
import { formatMonth, getTopSkills, yearsSince } from '@/lib/resumeUtils';
import { useNow } from '@/lib/useNow';

import McpOverview from './McpOverview';
import { PinIcon } from '@/components/Icons';
import LuxButton from '@/components/LuxButton';
import { blogPath, type BlogLang, type PostMeta } from '@/lib/blog-shared';

const links = {
  github: 'https://github.com/kasidit-wansudon',
  linkedin: 'https://www.linkedin.com/in/kasidit-wansudon/',
  youtube: 'https://www.youtube.com/@Kasidit_Wansudon',
  tiktok: 'https://www.tiktok.com/@kasidit.wans',
  x: 'https://x.com/KasiditWans',
  email: 'mailto:kasidit.wans@gmail.com',
  kasidit: 'https://kasi.kasion.dev',
};

const STACK = [
  'Laravel', 'Vue.js', 'Go', 'Flutter', 'Node.js', 'Next.js', 'MySQL', 'Docker',
  'AWS', 'Cloudflare', 'Claude Code', 'Kubernetes', 'Firebase', 'MQTT',
];

const NAV = [
  { href: '/blog', label: { th: 'บทความ', en: 'Blog' } },
  { href: '/resume', label: { th: 'Resume', en: 'Resume' } },
  { href: '/guestbook', label: { th: 'สมุดเยี่ยม', en: 'Guestbook' } },
  { href: '/cascade', label: { th: 'Cascade', en: 'Cascade' } },
  { href: 'https://tools.kasidit-wans.com', label: { th: 'Tools ↗', en: 'Tools ↗' } },
];

export default function HomeClient({ posts, builtAt }: { posts: Record<BlogLang, PostMeta[]>; builtAt: number }) {
  const { lang } = useLanguage();
  const now = useNow(builtAt);
  const years = yearsSince(CAREER_START, now);
  const [mcpOpen, setMcpOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { skills } = resumeDataEN;
  const { profile } = lang === 'en' ? resumeDataEN : resumeDataTH;
  const topSkills = getTopSkills(skills, 16);
  const storyOrigin = storyChapters[0];
  const storyLatest = storyChapters.slice(1).reverse();
  const h = ui.home;
  const featured = Object.keys(productShots).flatMap((name) => productsContent.filter((p) => p.title === name));
  const moreWork = productsContent.filter((p) => !(p.title in productShots));
  // Blog has an English edition at /en/blog.
  const localHref = (u: string) => (lang === 'en' && u === '/blog' ? '/en/blog' : u);

  return (
    <main className="min-h-screen overflow-x-hidden bg-black text-white" aria-labelledby="page-title">
      {/* Floating pill nav */}
      <header
        className="fixed inset-x-0 top-3 z-50 px-3"
        onKeyDown={(e) => {
          if (e.key !== 'Escape' || !menuOpen) return;
          setMenuOpen(false);
          menuButton.current?.focus();
        }}
      >
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-white/10 bg-black/60 py-2 pl-5 pr-2 backdrop-blur-xl">
          <Link href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-white text-[11px] font-bold text-black">
              K
            </span>
            kasidit
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={localHref(n.href)}
                className="rounded-full px-2.5 py-1.5 text-sm text-white/70 lg:px-3.5 transition hover:bg-white/5 hover:text-white"
              >
                {t(n.label, lang)}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <LanguageToggle />
            </span>
            <PillCta href={links.email} label={t(h.ctaPrimary, lang)} small />
            <button
              type="button"
              ref={menuButton}
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Menu"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/10 md:hidden"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h10" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </nav>
        {menuOpen ? (
          <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-white/10 bg-black/90 p-3 backdrop-blur-xl md:hidden">
            {NAV.map((n) => (
              <Link key={n.href} href={localHref(n.href)} className="block rounded-2xl px-4 py-3 text-white/80 hover:bg-white/5">
                {t(n.label, lang)}
              </Link>
            ))}
            <div className="px-4 py-3">
              <LanguageToggle />
            </div>
          </div>
        ) : null}
      </header>

      {/* Hero */}
      <section className="relative px-4 pb-16 pt-36 md:pt-44">
        <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden />
        <div
          className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] max-w-full -translate-x-1/2 rounded-full bg-[#2f6bff]/20 blur-[120px]"
          aria-hidden
        />
        <div className="relative mx-auto max-w-4xl text-center">
          <a
            href={links.kasidit}
            target="_blank"
            rel="noreferrer"
            className="animate-rise inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80 transition hover:border-white/25"
          >
            <span className="flex -space-x-2">
              {['K', '8', 'AI'].map((x) => (
                <span
                  key={x}
                  className="grid h-6 w-6 place-items-center rounded-full border border-black bg-linear-to-br from-white/90 to-white/50 text-[9px] font-bold text-black"
                >
                  {x}
                </span>
              ))}
            </span>
            {t(h.badge, lang)}
            <span aria-hidden>→</span>
          </a>

          <h1
            id="page-title"
            className="animate-rise mt-8 text-[40px] font-medium leading-[1.05] tracking-[-0.05em] sm:text-6xl md:text-7xl"
            style={{ animationDelay: '80ms' }}
          >
            {t(h.headline1, lang)}
            <br />
            <span className="bg-linear-to-r from-white via-white to-[#8fb0ff] bg-clip-text text-transparent">
              {t(h.headline2, lang)}
            </span>
          </h1>

          <p
            className="animate-rise mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/60 md:text-lg"
            style={{ animationDelay: '160ms' }}
          >
            {t(h.sub, lang)}
          </p>

          <div
            className="animate-rise mt-10 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: '240ms' }}
          >
            <PillCta href={links.email} label={t(h.ctaPrimary, lang)} />
            <LuxButton href="#work" icon="down">
              {t(h.ctaSecondary, lang)}
            </LuxButton>
          </div>

          <p className="mt-8 flex items-center justify-center gap-2 text-sm text-white/60">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px] shadow-emerald-400" />
            {profile.location}
          </p>
        </div>
      </section>

      {/* Stack marquee */}
      <section className="border-y border-white/[0.06] py-8">
        <p className="mb-6 text-center text-sm text-white/60">{t(h.stackNote, lang)}</p>
        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div className="animate-marquee flex w-max gap-14 pr-14">
            {[...STACK, ...STACK].map((s, i) => (
              <span
                key={`${s}-${i}`}
                className="whitespace-nowrap text-2xl font-semibold tracking-tight text-white/45 md:text-3xl"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-6xl flex-col gap-24 px-4 py-24">
        {/* Shipped work: real screens first, the rest as a compact list */}
        <section id="work" className="scroll-mt-28">
          <SectionHead title={t(ui.products.title, lang)} lead={t(ui.products.lead, lang)} />
          <div className="mt-10 grid gap-4 md:grid-cols-12">
            {featured.map((p, i) => {
              const shot = productShots[p.title];
              return (
                <a
                  key={p.title}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0a0b0f] transition duration-300 hover:border-white/30 ${
                    i % 4 === 0 || i % 4 === 3 ? 'md:col-span-7' : 'md:col-span-5'
                  }`}
                >
                  <WorkShot {...shot} title={p.title} />
                  <div className="flex flex-1 flex-col p-6 md:p-7">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-2xl font-medium tracking-[-0.03em]">{p.title}</h3>
                      <ArrowDot />
                    </div>
                    <span className="mt-2 block text-[15px] leading-relaxed text-white/65">{t(p.description, lang)}</span>
                    <span className="mt-auto flex flex-wrap gap-1.5 pt-5">
                      {p.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-full border border-white/15 px-2.5 py-0.5 text-xs text-white/65">
                          {tag}
                        </span>
                      ))}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>

          <h3 className="mt-14 text-xl font-medium tracking-tight">{t(h.moreWork, lang)}</h3>
          <ul className="mt-4 grid border-t border-white/10 md:grid-cols-2 md:gap-x-10">
            {moreWork.map((p) => (
              <li key={p.title} className="border-b border-white/10">
                <a href={p.url} target="_blank" rel="noreferrer" className="group flex items-start justify-between gap-5 py-5">
                  <span className="min-w-0">
                    <span className="block text-[17px] font-medium tracking-tight transition group-hover:text-[#8fb0ff]">{p.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-white/60">{t(p.description, lang)}</span>
                  </span>
                  <ArrowDot />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Two pillars */}
        <section className="grid gap-4 md:grid-cols-2">
          <Pillar
            eyebrow={t(h.pillarDayEyebrow, lang)}
            title={t(h.pillarDayTitle, lang)}
            body={t(h.pillarDayBody, lang)}
            tags={['Laravel', 'Vue.js', 'Zend → Laravel', 'MySQL', 'DingTalk']}
            href="/resume"
            cta={t(h.learnMore, lang)}
            icon="building"
          />
          <Pillar
            eyebrow={t(h.pillarOssEyebrow, lang)}
            title={t(h.pillarOssTitle, lang)}
            body={t(h.pillarOssBody, lang)}
            tags={['Claude Code', '8 agents', 'Runbooks', 'MIT']}
            href={links.kasidit}
            cta={t(h.learnMore, lang)}
            icon="spark"
            external
          />
        </section>

        {/* Big stats */}
        <section className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 lg:grid-cols-4">
          <BigStat value={`${years}+`} label={t(h.statYears, lang)} />
          <BigStat value="5" label={t(h.statTeam, lang)} />
          <BigStat value="130+" label={t(h.statRepos, lang)} />
          <BigStat value="75%" label={t(h.statBench, lang)} />
        </section>

        {/* Latest posts */}
        <section id="posts" className="scroll-mt-28">
          <SectionHead
            title={t(h.postsTitle, lang)}
            lead={t(h.postsLead, lang)}
            action={
              <Link href={blogPath(lang)} className="text-sm font-medium text-[#8fb0ff] transition hover:text-white">
                {t(h.postsAll, lang)}
              </Link>
            }
          />
          <ul className="mt-8 grid gap-x-8 border-t border-white/10 md:grid-cols-3 md:border-t-0">
            {posts[lang].map((post) => (
              <li key={post.slug} className="border-b border-white/10 md:border-b-0 md:border-t">
                <Link href={blogPath(lang, post.slug)} className="group block py-6">
                  <time dateTime={post.date} className="text-sm text-white/60">
                    {new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(post.date))}
                  </time>
                  <span className="mt-2 block text-lg font-medium leading-snug tracking-tight transition group-hover:text-[#8fb0ff]">{post.title}</span>
                  <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/60">{post.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Story: latest first, with a small "where it started" note at the bottom */}
        <section id="story" className="scroll-mt-28">
          <SectionHead
            title={t(h.storyTitle, lang).replace('{n}', String(years))}
            lead={t(h.storyLead, lang)}
            action={
              <Link href="/resume" className="text-sm text-white/60 transition hover:text-white">
                {t(ui.selectedWork.seeAll, lang)} →
              </Link>
            }
          />

          {/* Journey pill: origin → now */}
          <a
            href="#story-origin"
            className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-3 pr-4 text-xs text-white/60 transition hover:border-white/25"
          >
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/80">{storyOrigin.start.slice(0, 4)}</span>
            {t(storyOrigin.place, lang)}
            <span className="text-[#8fb0ff]">→</span>
            <span className="rounded-full bg-[#2f6bff]/20 px-2 py-0.5 text-[#b9ccff]">{lang === 'th' ? 'ตอนนี้' : 'Now'}</span>
            {t(storyLatest[0].role, lang)}
          </a>

          <ol className="relative mt-10">
            <span
              className="absolute bottom-0 left-[7px] top-2 w-px bg-linear-to-b from-[#2f6bff] via-white/20 to-white/5 md:left-[calc(9rem+7px)]"
              aria-hidden
            />
            {storyLatest.map((c) => (
              <li key={c.start} className="relative grid gap-3 pb-10 pl-10 md:grid-cols-[9rem_1fr] md:gap-10 md:pl-0">
                <div className="md:pt-1 md:text-right">
                  <p className={`text-3xl font-medium tracking-[-0.05em] md:text-4xl ${c.now ? 'text-[#8fb0ff]' : 'text-white/80'}`}>
                    {c.now ? (lang === 'th' ? 'ตอนนี้' : 'Now') : c.start.slice(0, 4)}
                  </p>
                  <p className="mt-1 text-xs text-white/60">{formatMonth(c.start, lang)}</p>
                </div>
                <span
                  className={`absolute left-0 top-2.5 grid h-[15px] w-[15px] place-items-center rounded-full border md:left-[9rem] ${
                    c.now ? 'border-[#2f6bff] bg-[#2f6bff]/30' : 'border-white/25 bg-black'
                  }`}
                  aria-hidden
                >
                  <span className={`h-[5px] w-[5px] rounded-full ${c.now ? 'animate-ping bg-[#8fb0ff]' : 'bg-white/50'}`} />
                </span>
                <div
                  className={`rounded-3xl border p-6 md:ml-10 ${
                    c.now
                      ? 'border-[#2f6bff]/50 bg-linear-to-br from-[#2f6bff]/15 to-[#0a0b0f] shadow-[0_20px_60px_-30px_#2f6bff]'
                      : 'border-white/10 bg-[#0a0b0f]'
                  }`}
                >
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/60">
                    {String(storyChapters.indexOf(c) + 1).padStart(2, '0')} · {t(c.place, lang)}
                  </p>
                  <h3 className="mt-2 text-xl font-medium tracking-tight md:text-2xl">{t(c.role, lang)}</h3>
                  <p className="mt-2 leading-relaxed text-white/60">{t(c.body, lang)}</p>
                </div>
              </li>
            ))}

            {/* Origin: small note, the "where it all started" moment */}
            <li id="story-origin" className="relative scroll-mt-28 pl-10 md:grid md:grid-cols-[9rem_1fr] md:gap-10 md:pl-0">
              <div className="hidden md:block" />
              <span
                className="absolute left-[3px] top-3 h-[9px] w-[9px] rounded-full border border-dashed border-white/40 md:left-[calc(9rem+3px)]"
                aria-hidden
              />
              <div className="rounded-2xl border border-dashed border-white/15 px-5 py-4 md:ml-10">
                <p className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                  <PinIcon className="h-3.5 w-3.5 text-[#8fb0ff]" /> {lang === 'th' ? 'จุดเริ่มต้น' : 'Where it all started'} · {formatMonth(storyOrigin.start, lang)} ·{' '}
                  {t(storyOrigin.place, lang)}
                </p>
                <p className="mt-1.5 text-sm font-medium text-white/80">{t(storyOrigin.role, lang)}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/60">{t(storyOrigin.body, lang)}</p>
              </div>
            </li>
          </ol>
        </section>

        {/* Skills */}
        <section>
          <SectionHead title={t(ui.skills.title, lang)} lead={t(ui.skills.lead, lang)} />
          <div className="mt-8 flex flex-wrap gap-2">
            {topSkills.map((s) => (
              <span
                key={s.name}
                className={`rounded-full border px-3.5 py-1.5 text-sm ${
                  s.level === 'expert' ? 'border-[#2f6bff]/50 bg-[#2f6bff]/10 text-white' : 'border-white/10 text-white/65'
                }`}
              >
                {s.name}
                <span className="ml-2 text-[11px] text-white/60">{s.years ?? 1}y</span>
              </span>
            ))}
          </div>
        </section>

        {/* MCP overview */}
        <section className="rounded-3xl border border-white/10 bg-[#0a0b0f] p-6 md:p-10">
          <SectionHead
            title={t(ui.mcp.title, lang)}
            lead={t(ui.mcp.lead, lang)}
            action={
              <LuxButton href="/cascade" icon="doc" size="sm">
                {t(ui.mcp.cta, lang)}
              </LuxButton>
            }
          />
          <button
            type="button"
            onClick={() => setMcpOpen((prev) => !prev)}
            aria-expanded={mcpOpen}
            aria-controls="mcp-overview-panel"
            className="mt-6 text-sm text-[#8fb0ff] transition hover:text-white"
          >
            {mcpOpen ? '−' : '+'} {lang === 'th' ? 'ดู MCP overview' : 'Show MCP overview'}
          </button>
          <div
            id="mcp-overview-panel"
            className={`mt-6 overflow-hidden rounded-2xl border border-white/10 bg-black ${mcpOpen ? '' : 'hidden'}`}
          >
            <McpOverview />
          </div>
        </section>

        {/* Quick links to other systems */}
        <section id="links" className="scroll-mt-28">
          <SectionHead
            title={t(h.linksTitle, lang)}
            lead={t(h.linksLead, lang)}
          />
          <div className="mt-8 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {quickLinks.map((q) => (
              <a
                key={q.url}
                href={localHref(q.url)}
                target={q.url.startsWith('http') ? '_blank' : undefined}
                rel={q.url.startsWith('http') ? 'noreferrer' : undefined}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0a0b0f] px-4 py-3.5 max-sm:[&>span:last-child]:hidden transition hover:border-[#2f6bff]/60 hover:bg-[#2f6bff]/[0.06]"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-medium tracking-tight">{q.title}</span>
                  <span className="block truncate text-xs text-white/60">{t(q.note, lang)}</span>
                  <span className="mt-1 block truncate font-mono text-[11px] text-white/60 group-hover:text-[#8fb0ff]">
                    {q.url.startsWith('/') ? `kasidit-wans.com${q.url}` : q.url.replace(/^https?:\/\//, '')}
                  </span>
                </span>
                <ArrowDot />
              </a>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="relative overflow-hidden rounded-[32px] border border-white/10 px-6 py-16 text-center md:py-24">
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
          <div
            className="pointer-events-none absolute bottom-0 left-1/2 h-60 w-[600px] max-w-full -translate-x-1/2 translate-y-1/2 rounded-full bg-[#2f6bff]/30 blur-[100px]"
            aria-hidden
          />
          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60">{t(h.contactEyebrow, lang)}</p>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-medium leading-tight tracking-[-0.04em] md:text-5xl">
              {t(h.contactTitle, lang)}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-white/60">{t(h.contactBody, lang)}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <PillCta href={links.email} label={t(h.ctaPrimary, lang)} />
              <LuxButton href={links.x} icon="arrow" external>
                X / @KasiditWans
              </LuxButton>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] px-4 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 text-sm text-white/60 md:flex-row">
          <p>© {now.getUTCFullYear()} {profile.fullName}</p>
          <nav className="flex flex-wrap justify-center gap-5" aria-label="Social profiles">
            {(
              [
                ['GitHub', links.github],
                ['LinkedIn', links.linkedin],
                ['X', links.x],
                ['YouTube', links.youtube],
                ['TikTok', links.tiktok],
                ['Email', links.email],
              ] as const
            ).map(([label, href]) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('mailto') ? undefined : '_blank'}
                rel="noreferrer"
                className="transition hover:text-white"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </main>
  );
}

/** White pill CTA with blue arrow dot and blue under-glow (ref style). */
function PillCta({ href, label, small = false }: { href: string; label: string; small?: boolean }) {
  return (
    <a
      href={href}
      className={`group inline-flex items-center rounded-full bg-white font-semibold tracking-tight text-[#0a0b0f] shadow-[0_18px_40px_-18px_rgba(47,107,255,0.85),0_4px_14px_-4px_rgba(0,0,0,0.55)] transition hover:shadow-[0_18px_50px_-12px_rgba(47,107,255,1)] ${
        small ? 'gap-2 py-1 pl-4 pr-1 text-sm' : 'gap-3 py-1.5 pl-6 pr-1.5 text-[15px]'
      }`}
    >
      <span className="whitespace-nowrap">{label}</span>
      <span
        className={`grid place-items-center rounded-full bg-[#2f6bff] text-white transition group-hover:rotate-45 ${
          small ? 'h-7 w-7' : 'h-10 w-10'
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  );
}

function ArrowDot() {
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-white/60 transition group-hover:border-[#2f6bff] group-hover:bg-[#2f6bff] group-hover:text-white">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
        <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function SectionHead({
  title,
  lead,
  action,
}: {
  title: string;
  lead?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-medium tracking-[-0.04em] md:text-4xl">{title}</h2>
        {lead ? <p className="mt-3 text-white/60">{lead}</p> : null}
      </div>
      {action}
    </div>
  );
}

function Pillar({
  eyebrow,
  title,
  body,
  tags,
  href,
  cta,
  icon,
  external = false,
}: {
  eyebrow: string;
  title: string;
  body: string;
  tags: string[];
  href: string;
  cta: string;
  icon: 'building' | 'spark';
  external?: boolean;
}) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel="noreferrer"
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0a0b0f] p-7 transition hover:border-white/25 md:p-9"
    >
      <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-48 opacity-40" aria-hidden />
      <p className="relative flex items-center gap-2 text-sm text-white/60">
        {icon === 'building' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 21V5l8-3v19M12 9l8 3v9M2 21h20M8 8v.01M8 12v.01M8 16v.01M16 15v.01M16 18v.01" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" strokeLinecap="round" />
          </svg>
        )}
        {eyebrow}
      </p>
      <h3 className="relative mt-5 text-2xl font-medium leading-snug tracking-[-0.03em] md:text-[28px]">{title}</h3>
      <p className="relative mt-4 flex-1 leading-relaxed text-white/60">{body}</p>
      <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/60">
              {tag}
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-2 text-sm font-medium text-white/80 group-hover:text-white">
          {cta}
          <ArrowDot />
        </span>
      </div>
    </a>
  );
}

function BigStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-black p-6 md:p-8">
      <p className="text-4xl font-medium tracking-[-0.05em] md:text-6xl">{value}</p>
      <p className="mt-2 text-sm text-white/60">{label}</p>
    </div>
  );
}

/** Product screen(s) sitting on a tint taken from the product itself. */
function WorkShot({ screen, phone, tint, title }: { screen?: string; phone?: string; tint: string; title: string }) {
  return (
    <span
      className="relative block h-64 shrink-0 overflow-hidden border-b border-white/10 md:h-80"
      style={{ background: `radial-gradient(ellipse 80% 90% at 50% 100%, ${tint}40, transparent), #0c0d12` }}
    >
      {screen ? (
        <Image
          src={`/shots/${screen}.webp`}
          alt={title}
          width={1200}
          height={750}
          sizes="(min-width: 768px) 600px, 90vw"
          className={`absolute top-9 h-auto max-w-none rounded-xl border border-white/20 shadow-2xl shadow-black ${phone ? 'left-[6%] w-[84%]' : 'left-[7%] w-[86%]'}`}
        />
      ) : null}
      {phone ? (
        <Image
          src={`/shots/${phone}.webp`}
          alt={screen ? '' : title}
          width={520}
          height={1125}
          sizes="220px"
          className={`absolute h-auto max-w-none rounded-3xl border border-white/20 shadow-2xl shadow-black ${
            screen ? 'right-[5%] top-20 w-28 md:w-36' : 'left-1/2 top-9 w-48 -translate-x-1/2 md:w-56'
          }`}
        />
      ) : null}
    </span>
  );
}
