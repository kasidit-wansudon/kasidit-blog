import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // The career map is a static page, built from projects/career_story into public/story
  async rewrites() {
    return [{ source: '/story', destination: '/story/index.html' }];
  },
};

export default nextConfig;
