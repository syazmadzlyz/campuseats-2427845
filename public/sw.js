// Hand-written service worker for CampusEats (Week 9).
const VERSION = 'campuseats-v1'
const APP_SHELL = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/pwa-192x192.png',
  '/icons/pwa-512x512.png',
  '/icons/maskable-512x512.png',
  '/icons/apple-touch-icon.png',
]

// 1. INSTALL: cache static shell files and Vite's hashed /assets/... files from index.html.
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION)
      await cache.addAll(APP_SHELL)

      const indexResponse = await cache.match('/index.html', { ignoreVary: true })
      if (indexResponse) {
        const html = await indexResponse.text()
        const assets = [
          ...new Set(
            [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(
              (match) => match[1]
            )
          ),
        ]
        if (assets.length > 0) {
          await cache.addAll(assets)
        }
      }
    })()
  )
})

// 2. ACTIVATE: remove older cache versions and claim open tabs.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key !== VERSION)
          .map((key) => caches.delete(key))
      )
      await self.clients.claim()
    })()
  )
})

// 3. FETCH: skip non-GET, cross-origin (Firebase), and /__/ paths.
//    Pages use network-first with cached /index.html fallback.
//    Other same-origin assets use cache-first with network fallback.
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/__/')) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cachedShell = await caches.match('/index.html', {
          ignoreVary: true,
        })
        if (cachedShell) return cachedShell
        return caches.match('/offline.html', { ignoreVary: true })
      })
    )
    return
  }

  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) return cached

      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(VERSION).then((cache) => cache.put(request, copy))
        }
        return response
      })
    })
  )
})
