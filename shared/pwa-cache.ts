export const pwaCachePrefix = 'gomicale-public-v1'

type RequestMatch = { url: URL; request: Request; sameOrigin: boolean }

// Workbox embeds these callbacks in the generated worker. Keep them self-contained.
export function isPublicPageRequest({ url, request, sameOrigin }: RequestMatch): boolean {
  return sameOrigin && request.mode === 'navigate' && !url.search &&
    /^\/(?:ja|en)\/(?:about|faq|privacy|terms|legal|contact|sitemap)\/?$/.test(url.pathname)
}

export function isPrivateRequest({ url, sameOrigin }: RequestMatch): boolean {
  return sameOrigin
    ? /^\/(?:(?:(?:ja|en)\/)?(?:dashboard|jobs|admin|login)|api|auth)(?:\/|$)/.test(url.pathname)
    : /^\/(?:auth|rest|storage|functions)\/v1(?:\/|$)/.test(url.pathname)
}

export async function cachePublicPage({ response }: { response: Response }): Promise<Response | null> {
  const directives = response.headers.get('cache-control') ?? ''
  const contentType = response.headers.get('content-type') ?? ''
  return response.status === 200 && !response.redirected &&
    !/\b(?:private|no-store)\b/i.test(directives) && /^text\/html\b/i.test(contentType)
    ? response
    : null
}

export async function removeLegacyPwaCaches(storage: CacheStorage): Promise<void> {
  // This service worker owns the application's origin-wide caches.
  const names = await storage.keys()
  await Promise.all(names.filter(name => !name.startsWith(`${pwaCachePrefix}-`)).map(name => storage.delete(name)))
}
