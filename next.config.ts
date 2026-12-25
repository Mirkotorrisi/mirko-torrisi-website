import type { NextConfig } from 'next';
import { wgslTurbopackRule } from '@vgpu/wgsl/next';

const nextConfig: NextConfig = {
  // The story's shaders (src/components/story/webgpu), prepared at build time.
  turbopack: { rules: { '*.wgsl': wgslTurbopackRule({ minify: true }) } },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.ctfassets.net' },
      { protocol: 'https', hostname: 'placehold.co' },
    ],
  },
  // The dev badge is a fixed element on the page: off, so local screenshots match production.
  devIndicators: false,
  experimental: {
    agentUpgrade: 'security',
  },
  async redirects() {
    return [
      // The site lives under /it and /en. Temporary, so the default language
      // can change without browsers caching the redirect forever.
      // Keep in sync with defaultLocale in src/i18n/config.ts.
      { source: '/', destination: '/it', permanent: false },
      // Project pages published before the language split were in English.
      {
        source: '/works/:slug',
        destination: '/en/works/:slug',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
