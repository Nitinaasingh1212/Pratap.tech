/* ============================================================
   NITIN SINGH PORTFOLIO — sw.js
   Service Worker  |  PWA Caching Strategy
   ============================================================
   Strategy:
   • HTML pages        → Network-first  (always fresh, fallback to cache)
   • CSS / JS          → Stale-while-revalidate (instant + background refresh)
   • Images / Fonts    → Cache-first  (long-lived, rarely change)
   • Google Fonts CDN  → Cache-first  (max 1 year)
   • Offline fallback  → offline.html served when network + cache both miss
   ============================================================ */

const APP_VERSION   = 'v1.0.0';
const CACHE_STATIC  = `ns-static-${APP_VERSION}`;
const CACHE_DYNAMIC = `ns-dynamic-${APP_VERSION}`;
const CACHE_IMAGES  = `ns-images-${APP_VERSION}`;

/* Files pre-cached during install (app shell) */
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/script.js',
  '/offline.html',
  '/manifest.json',
  '/assets/icons/icon-192x192.png',
  '/assets/icons/icon-512x512.png',
];

/* CDN origins that get their own cache bucket */
const CDN_ORIGINS = [
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com',
  'https://cdnjs.cloudflare.com',
];

/* Max entries per dynamic cache to keep storage lean */
const CACHE_LIMITS = {
  [CACHE_DYNAMIC]: 40,
  [CACHE_IMAGES]:  60,
};

/* ── INSTALL ── */
self.addEventListener('install', (event) => {
  console.log(`[SW] Installing ${APP_VERSION}`);
  event.waitUntil(
    caches.open(CACHE_STATIC).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        /* Don't fail the install if optional assets are missing */
        console.warn('[SW] Some static assets failed to pre-cache:', err);
      });
    })
  );
  /* Take control immediately without waiting for old SW to die */
  self.skipWaiting();
});

/* ── ACTIVATE ── */
self.addEventListener('activate', (event) => {
  console.log(`[SW] Activating ${APP_VERSION}`);
  const allowedCaches = [CACHE_STATIC, CACHE_DYNAMIC, CACHE_IMAGES];

  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !allowedCaches.includes(key))
          .map((key) => {
            console.log(`[SW] Deleting old cache: ${key}`);
            return caches.delete(key);
          })
      )
    ).then(() => self.clients.claim())
  );
});

/* ── FETCH ── */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  /* Skip non-GET and browser-extension requests */
  if (request.method !== 'GET') return;
  if (url.protocol === 'chrome-extension:') return;
  if (url.protocol === 'moz-extension:') return;

  /* ── Google Fonts / CDN → Cache-first ── */
  if (CDN_ORIGINS.some((origin) => request.url.startsWith(origin))) {
    event.respondWith(cacheFirst(request, CACHE_DYNAMIC));
    return;
  }

  /* ── Images → Cache-first ── */
  if (request.destination === 'image') {
    event.respondWith(cacheFirst(request, CACHE_IMAGES));
    return;
  }

  /* ── CSS / JS → Stale-while-revalidate ── */
  if (
    request.destination === 'style' ||
    request.destination === 'script'
  ) {
    event.respondWith(staleWhileRevalidate(request, CACHE_DYNAMIC));
    return;
  }

  /* ── HTML / Navigate → Network-first with offline fallback ── */
  if (
    request.mode === 'navigate' ||
    request.destination === 'document'
  ) {
    event.respondWith(networkFirstWithOfflineFallback(request));
    return;
  }

  /* ── Everything else → Network-first ── */
  event.respondWith(networkFirst(request, CACHE_DYNAMIC));
});

/* ============================================================
   STRATEGY HELPERS
   ============================================================ */

/** Cache-first: serve from cache, fallback to network, save response */
async function cacheFirst(request, cacheName) {
  const cache  = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
      await trimCache(cacheName);
    }
    return response;
  } catch {
    return new Response('Resource unavailable offline.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain' },
    });
  }
}

/** Stale-while-revalidate: serve cache immediately, refresh in background */
async function staleWhileRevalidate(request, cacheName) {
  const cache        = await caches.open(cacheName);
  const cached       = await cache.match(request);
  const fetchPromise = fetch(request).then(async (response) => {
    if (response.ok) {
      await cache.put(request, response.clone());
      await trimCache(cacheName);
    }
    return response;
  }).catch(() => null);

  return cached || (await fetchPromise) || offlineFallback(request);
}

/** Network-first: try network, fall back to cache */
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
      await trimCache(cacheName);
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    return cached || offlineFallback(request);
  }
}

/** Network-first for HTML, serve offline.html if both fail */
async function networkFirstWithOfflineFallback(request) {
  const cache = await caches.open(CACHE_STATIC);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    const offline = await cache.match('/offline.html');
    return offline || new Response('<h1>You are offline</h1>', {
      headers: { 'Content-Type': 'text/html' },
    });
  }
}

/** Generic offline fallback response selector */
async function offlineFallback(request) {
  if (request.destination === 'image') {
    /* Return a tiny transparent 1×1 SVG */
    return new Response(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      { headers: { 'Content-Type': 'image/svg+xml' } }
    );
  }
  const offlinePage = await caches.match('/offline.html');
  return offlinePage || new Response('Offline', { status: 503 });
}

/* ── CACHE TRIMMER ── */
async function trimCache(cacheName) {
  const limit = CACHE_LIMITS[cacheName];
  if (!limit) return;
  const cache   = await caches.open(cacheName);
  const keys    = await cache.keys();
  if (keys.length > limit) {
    /* Remove the oldest entries first */
    const toDelete = keys.slice(0, keys.length - limit);
    await Promise.all(toDelete.map((k) => cache.delete(k)));
  }
}

/* ── BACKGROUND SYNC (offline form submissions) ── */
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-contact-form') {
    event.waitUntil(syncContactForm());
  }
});

async function syncContactForm() {
  try {
    const db   = await openFormStore();
    const data = await db.getAll();
    for (const entry of data) {
      /* Replace with your actual form endpoint */
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      await db.delete(entry.id);
    }
  } catch (err) {
    console.warn('[SW] Background sync failed:', err);
  }
}

/** Minimal IndexedDB wrapper for pending form data */
function openFormStore() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('ns-portfolio-forms', 1);
    req.onupgradeneeded = (e) => {
      e.target.result.createObjectStore('forms', {
        keyPath: 'id',
        autoIncrement: true,
      });
    };
    req.onsuccess = (e) => {
      const db = e.target.result;
      resolve({
        getAll: () => new Promise((res, rej) => {
          const tx = db.transaction('forms', 'readonly');
          const r  = tx.objectStore('forms').getAll();
          r.onsuccess = () => res(r.result);
          r.onerror   = () => rej(r.error);
        }),
        delete: (id) => new Promise((res, rej) => {
          const tx = db.transaction('forms', 'readwrite');
          const r  = tx.objectStore('forms').delete(id);
          r.onsuccess = () => res();
          r.onerror   = () => rej(r.error);
        }),
      });
    };
    req.onerror = () => reject(req.error);
  });
}

/* ── PUSH NOTIFICATIONS (scaffold) ── */
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {
    title: 'Nitin Singh',
    body:  'New update from the portfolio!',
    icon:  '/assets/icons/icon-192x192.png',
    badge: '/assets/icons/icon-96x96.png',
    url:   '/',
  };

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body:  data.body,
      icon:  data.icon,
      badge: data.badge,
      data:  { url: data.url },
      vibrate: [200, 100, 200],
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes(url) && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});

/* ── MESSAGE CHANNEL (skip-waiting on demand) ── */
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data?.type === 'GET_VERSION') {
    event.ports[0]?.postMessage({ version: APP_VERSION });
  }
});
