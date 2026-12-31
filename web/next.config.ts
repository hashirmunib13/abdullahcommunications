import type { NextConfig } from 'next';

const STRAPI_URL = (process.env.STRAPI_URL || '').replace(/\/$/, '');

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // yoursite.com/admin → the Strapi admin panel (hosted separately, e.g. cms.yoursite.com).
  async redirects() {
    if (!STRAPI_URL) return [];
    return [
      { source: '/admin', destination: `${STRAPI_URL}/admin`, permanent: false },
      { source: '/admin/:path*', destination: `${STRAPI_URL}/admin/:path*`, permanent: false },
    ];
  },
};

export default nextConfig;