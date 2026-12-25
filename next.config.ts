import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // The career map is a static page, built from projects/career_story into public/story
  async rewrites() {
    return ['/story', '/story/how', '/story/skills', '/story/try'].map((source) => ({ source, destination: '/story/index.html' }));
  },
  async headers() {
    // Next puts its start-up scripts into the page, so inline scripts have to be allowed on static pages.
    // The guestbook API is the only other server the pages talk to; Google Fonts serves the career map.
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      `connect-src 'self' https://guestbook.kasion.dev${process.env.NODE_ENV === 'development' ? ' ws:' : ''}`,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join('; ');
    return [
      // Not on the PDF resumes: a browser may show a PDF as an embedded object, which `object-src 'none'` forbids.
      { source: '/:path((?!.*\\.pdf$).*)', headers: [{ key: 'Content-Security-Policy', value: csp }] },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
