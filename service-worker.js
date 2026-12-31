const CACHE_NAME = 'south-king-rp-pwa-v5';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/app2.js',
  '/manifest.webmanifest',
  '/assets/icons/apple.png',
  '/assets/icons/tiktok.png',
  '/assets/icons/whatsapp.png',
  '/assets/icons/appstore.svg',
  '/assets/icons/spotify.svg',
  '/assets/icons/safari.svg',
  '/assets/icons/applepay.svg',
  '/assets/icons/x.svg',
  '/assets/icons/chatgpt.png',
  '/assets/icons/gemini.png',
  '/assets/icons/manus.png',
  '/assets/icons/grok.png',
  '/assets/icons/southking-180.png',
  '/assets/icons/southking-192.png',
  '/assets/icons/southking-512.png',
  '/south-king-banner.mp4'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
    return response;
  }).catch(() => caches.match(request).then(cached => cached || (request.mode === 'navigate' ? caches.match('/') : undefined))));
});
