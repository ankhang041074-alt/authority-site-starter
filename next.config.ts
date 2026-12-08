import type { NextConfig } from 'next';

const exportBasePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const isStaticExport = Boolean(exportBasePath);

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? {
        output: 'export',
        distDir: 'out',
        basePath: exportBasePath,
        trailingSlash: true,
      }
    : {
        async redirects() {
          return [
            {
              source: '/guides&:rest',
              destination: '/guides',
              permanent: true,
            },
            {
              source: '/reviews&:rest',
              destination: '/reviews',
              permanent: true,
            },
            {
              source: '/compare&:rest',
              destination: '/compare',
              permanent: true,
            },
            {
              source: '/blog&:rest',
              destination: '/blog',
              permanent: true,
            },
            {
              source: '/dispatch&:rest',
              destination: '/dispatch',
              permanent: true,
            },
            {
              source: '/tools&:rest',
              destination: '/tools',
              permanent: true,
            },
          ];
        },
        async headers() {
          return [
            {
              source: '/:path*',
              headers: [
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
              ],
            },
            {
              source:
                '/((?!api(?:/|$)|images(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|.*\\.(?:png|jpe?g|webp|svg|ico|xml|txt|md|json|css|js|mjs|map|woff2?)$).*)',
              headers: [
                { key: 'Vary', value: 'Accept' },
                { key: 'Link', value: '</llms.txt>; rel="llms-txt"' },
              ],
            },
            {
              source: '/images/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
          ];
        },
      }),
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
