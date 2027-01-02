const CACHE_NAME = 'sanchay-365-v2';
const FONT_CACHE_NAME = 'sanchay-365-fonts-v1';

const APP_SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

// 1. Install: pre-cache core shell assets and activate immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL_ASSETS);
    })
  );
  self.skipWaiting();
});

// 2. Activate: remove outdated caches and take control of open tabs
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name !== FONT_CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// 3. Fetch: smart caching that keeps Firebase auth/Firestore live while supporting offline shell
self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache Firebase Auth/Firestore/Google APIs
  if (
    url.hostname.includes('googleapis.com') &&
    !url.hostname.includes('fonts.googleapis.com')
  ) {
    return;
  }
  if (
    url.hostname.includes('firebaseio.com') ||
    url.hostname.includes('firebaseapp.com') ||
    url.hostname.includes('gstatic.com') && !url.hostname.includes('fonts.gstatic.com')
  ) {
    return;
  }

  // Cache-first for Google Fonts (Hind Siliguri & Inter)
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.open(FONT_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response && (response.status === 200 || response.status === 0)) {
          cache.put(request, response.clone());
        }
        return response;
      })
    );
    return;
  }

  // Only handle same-origin requests beyond fonts
  if (url.origin !== self.location.origin) return;

  // Never cache Vite dev modules or source files so live updates always appear immediately
  const path = url.pathname;
  if (
    path.startsWith('/src/') ||
    path.startsWith('/@') ||
    path.startsWith('/node_modules/') ||
    path.endsWith('.tsx') ||
    path.endsWith('.ts')
  ) {
    return;
  }

  // Navigation requests (HTML SPA routes): network-first, fallback to cached index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(async () => {
          return (await caches.match('/index.html')) || (await caches.match('/'));
        })
    );
    return;
  }

  // Same-origin static assets (JS/CSS/images): stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
