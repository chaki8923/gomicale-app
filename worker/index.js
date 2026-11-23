import { removeLegacyPwaCaches } from '../shared/pwa-cache'

self.addEventListener('activate', (event) => {
  event.waitUntil(removeLegacyPwaCaches(caches))
})
