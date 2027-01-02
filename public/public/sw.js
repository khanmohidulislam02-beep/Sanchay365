const CACHE_NAME = 'sanchay-365-v1';
const FONT_CACHE_NAME = 'sanchay-365-fonts-v1';
const APP_SHELL_ASSETS = ['/', '/index.html', '/manifest.json', '/icon.svg', '/pwa-192x192.png', '/pwa-512x512.png', '/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME && n !== FONT_CACHE_NAME).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if ((url.hostname.includes('googleapis.com') && !url.hostname.includes('fonts.googleapis.com')) || url.hostname.includes('firebaseio.com') || url.hostname.includes('firebaseapp.com') || (url.hostname.includes('gstatic.com') && !url.hostname.includes('fonts.gstatic.com'))) return;
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(caches.open(FONT_CACHE_NAME).then(async (c) => (await c.match(request)) || fetch(request).then((r) => { if (r && (r.status === 200 || r.status === 0)) c.put(request, r.clone()); return r; })));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((r) => { caches.open(CACHE_NAME).then((c) => c.put('/index.html', r.clone())); return r; }).catch(async () => (await caches.match('/index.html')) || caches.match('/')));
    return;
  }
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((r) => { if (r && r.status === 200) caches.open(CACHE_NAME).then((c) => c.put(request, r.clone())); return r; }).catch(() => cached)));
});
