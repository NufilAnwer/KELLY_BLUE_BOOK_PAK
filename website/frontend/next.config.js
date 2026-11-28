/** @type {import('next').NextConfig} */
const isStreamlitExport = process.env.STREAMLIT_EXPORT === '1';

const nextConfig = {
  ...(isStreamlitExport
    ? {
        output: 'export',
        distDir: '../streamlit_frontend_raw',
        images: { unoptimized: true },
      }
    : {
        images: {
          remotePatterns: [
            { protocol: 'https', hostname: 'images.unsplash.com' },
            { protocol: 'https', hostname: 'cache1.pakwheels.com' },
            { protocol: 'https', hostname: 'cache2.pakwheels.com' },
            { protocol: 'https', hostname: 'cache3.pakwheels.com' },
            { protocol: 'https', hostname: 'cache4.pakwheels.com' },
            { protocol: 'https', hostname: 'images.olx.com.pk' },
            { protocol: 'https', hostname: 'apollo-singapore.akamaized.net' },
          ],
        },
        async rewrites() {
          return [
            {
              source: '/api/:path((?!proxy).*)',
              destination: 'http://127.0.0.1:5050/api/:path*',
            },
          ];
        },
      }),
};

module.exports = nextConfig;
