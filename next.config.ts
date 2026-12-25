import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // The career map is a static page, built from projects/career_story into public/story
  async rewrites() {
    return ['/story', '/story/how', '/story/skills', '/story/try'].map((source) => ({ source, destination: '/story/index.html' }));
  },
};

export default nextConfig;
