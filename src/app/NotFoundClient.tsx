'use client';

import LuxButton from '@/components/LuxButton';
import SiteNav from '@/components/SiteNav';
import { useLanguage } from '@/components/LanguageProvider';

const T = {
  th: {
    h1: 'ไม่พบหน้านี้',
    lead: 'ลิงก์อาจพิมพ์ผิดหรือหน้านี้ถูกย้ายไปแล้ว ลองเริ่มจากหน้าแรก หรือค้นหาในบทความครับ',
    home: 'กลับหน้าหลัก',
    blog: 'ค้นหาบทความ',
  },
  en: {
    h1: 'This page does not exist',
    lead: 'The link may be mistyped, or the page has moved. Start from the home page or search the posts.',
    home: 'Back to home',
    blog: 'Search the posts',
  },
};

export default function NotFoundClient() {
  const { lang } = useLanguage();
  const t = T[lang];
  return (
    <main className="min-h-screen overflow-x-hidden bg-black text-white">
      <SiteNav />
      <section className="relative px-4 pb-28 pt-36 md:pt-40">
        <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-5xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#8fb0ff]">404</p>
          <h1 className="mt-4 text-4xl font-medium leading-[1.15] tracking-[-0.04em] md:text-6xl">{t.h1}</h1>
          <p className="mt-6 max-w-xl text-white/60 md:text-lg">{t.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LuxButton href="/" icon="back" iconSide="left">
              {t.home}
            </LuxButton>
            <LuxButton href={lang === 'en' ? '/en/blog' : '/blog'}>{t.blog}</LuxButton>
          </div>
        </div>
      </section>
    </main>
  );
}
