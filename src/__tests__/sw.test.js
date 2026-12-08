import fs from 'node:fs'
import vm from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

function loadServiceWorker({
  initialCaches = {},
  fetchImpl = vi.fn(),
  origin = 'https://campuseats-2427845.web.app',
} = {}) {
  const store = new Map()
  for (const [name, entries] of Object.entries(initialCaches)) {
    store.set(name, new Map(Object.entries(entries)))
  }

  const cachesMock = {
    open: vi.fn(async (name) => {
      if (!store.has(name)) store.set(name, new Map())
      const bucket = store.get(name)
      return {
        addAll: vi.fn(async (urls) => {
          for (const url of urls) {
            const res = await fetchImpl(url)
            bucket.set(url, res)
          }
        }),
        match: vi.fn(async (req) => {
          const key = typeof req === 'string' ? req : new URL(req.url).pathname
          return bucket.get(key)
        }),
        put: vi.fn(async (req, res) => {
          const key = typeof req === 'string' ? req : new URL(req.url).pathname
          bucket.set(key, res)
        }),
      }
    }),
    keys: vi.fn(async () => [...store.keys()]),
    delete: vi.fn(async (name) => store.delete(name)),
    match: vi.fn(async (req) => {
      const key = typeof req === 'string' ? req : new URL(req.url).pathname
      for (const bucket of store.values()) {
        if (bucket.has(key)) return bucket.get(key)
      }
      return undefined
    }),
  }

  const listeners = {}
  const claim = vi.fn().mockResolvedValue(undefined)
  const selfMock = {
    location: { origin },
    clients: { claim },
    addEventListener: (type, handler) => {
      listeners[type] = handler
    },
  }

  const code = fs.readFileSync('public/sw.js', 'utf8')
  vm.runInNewContext(code, {
    self: selfMock,
    caches: cachesMock,
    fetch: fetchImpl,
    URL,
  })

  return { listeners, store, cachesMock, claim, fetchImpl }
}

function makeResponse(body, ok = true) {
  return {
    ok,
    body,
    text: async () => body,
    clone: () => makeResponse(body, ok),
  }
}

describe('public/sw.js lifecycle', () => {
  it('caches static shell and hashed Vite assets on install', async () => {
    const html = `
      <html><head>
        <script type="module" src="/assets/index-ABC123.js"></script>
        <link rel="stylesheet" href="/assets/index-XYZ789.css">
      </head></html>
    `
    const fetchImpl = vi.fn(async (url) =>
      url === '/index.html' ? makeResponse(html) : makeResponse(`content:${url}`)
    )

    const { listeners, store } = loadServiceWorker({ fetchImpl })

    let pending
    listeners.install({ waitUntil: (p) => { pending = p } })
    await pending

    const cached = store.get('campuseats-v1')
    expect(cached.has('/')).toBe(true)
    expect(cached.has('/index.html')).toBe(true)
    expect(cached.has('/offline.html')).toBe(true)
    expect(cached.has('/manifest.webmanifest')).toBe(true)
    expect(cached.has('/icons/pwa-192x192.png')).toBe(true)
    expect(cached.has('/icons/maskable-512x512.png')).toBe(true)
    expect(cached.has('/assets/index-ABC123.js')).toBe(true)
    expect(cached.has('/assets/index-XYZ789.css')).toBe(true)
  })

  it('deletes old caches and calls clients.claim() on activate', async () => {
    const { listeners, store, claim } = loadServiceWorker({
      initialCaches: {
        'campuseats-v0': { '/': makeResponse('old') },
        'campuseats-v1': { '/': makeResponse('new') },
      },
    })

    let pending
    listeners.activate({ waitUntil: (p) => { pending = p } })
    await pending

    expect(store.has('campuseats-v0')).toBe(false)
    expect(store.has('campuseats-v1')).toBe(true)
    expect(claim).toHaveBeenCalledTimes(1)
  })

  it('skips non-GET, cross-origin Firebase requests, and /__/ paths', () => {
    const { listeners } = loadServiceWorker()

    const cases = [
      { method: 'POST', url: 'https://campuseats-2427845.web.app/orders' },
      { method: 'GET', url: 'https://firestore.googleapis.com/v1/projects/campuseats' },
      { method: 'GET', url: 'https://campuseats-2427845.web.app/__/auth/handler' },
    ]

    for (const request of cases) {
      const respondWith = vi.fn()
      listeners.fetch({ request, respondWith })
      expect(respondWith).not.toHaveBeenCalled()
    }
  })

  it('falls back to cached /index.html and then /offline.html on offline navigation', async () => {
    const indexRes = makeResponse('<html>shell</html>')
    const offlineRes = makeResponse('<html>offline</html>')
    const fetchImpl = vi.fn().mockRejectedValue(new Error('offline'))

    const { listeners } = loadServiceWorker({
      fetchImpl,
      initialCaches: {
        'campuseats-v1': {
          '/index.html': indexRes,
          '/offline.html': offlineRes,
        },
      },
    })

    let responsePromise
    listeners.fetch({
      request: {
        method: 'GET',
        mode: 'navigate',
        url: 'https://campuseats-2427845.web.app/orders',
      },
      respondWith: (p) => { responsePromise = p },
    })

    expect(await responsePromise).toBe(indexRes)

    const { listeners: noShellListeners } = loadServiceWorker({
      fetchImpl,
      initialCaches: {
        'campuseats-v1': {
          '/offline.html': offlineRes,
        },
      },
    })

    let fallbackPromise
    noShellListeners.fetch({
      request: {
        method: 'GET',
        mode: 'navigate',
        url: 'https://campuseats-2427845.web.app/orders',
      },
      respondWith: (p) => { fallbackPromise = p },
    })

    expect(await fallbackPromise).toBe(offlineRes)
  })
})
