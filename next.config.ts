import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import withPWAInit from '@ducanh2912/next-pwa'
import { cachePublicPage, isPrivateRequest, isPublicPageRequest, pwaCachePrefix } from './shared/pwa-cache'

const withNextIntl = createNextIntlPlugin()

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
}

const withPWA = withPWAInit({
  dest: 'public',
  reloadOnOnline: true,
  disable: process.env.NODE_ENV === 'development',
  cacheStartUrl: false,
  dynamicStartUrl: false,
  cacheOnFrontEndNav: false,
  extendDefaultRuntimeCaching: false,
  workboxOptions: {
    cacheId: pwaCachePrefix,
    disableDevLogs: true,
    runtimeCaching: [
      {
        urlPattern: isPrivateRequest,
        handler: 'NetworkOnly',
        options: { fetchOptions: { cache: 'no-store' } },
      },
      {
        urlPattern: isPublicPageRequest,
        handler: 'NetworkFirst',
        options: {
          cacheName: `${pwaCachePrefix}-pages`,
          expiration: { maxEntries: 20, maxAgeSeconds: 86400 },
          plugins: [{ cacheWillUpdate: cachePublicPage }],
        },
      },
    ],
  },
})

export default withPWA(withNextIntl(nextConfig))
