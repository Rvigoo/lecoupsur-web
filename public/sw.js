// Seuls le message hors connexion et son icône sont conservés.
const cacheName = 'lecoupsur-public-v1';
const fallback = '/hors-ligne.html';
const icon = '/icon-192.png';
const routes = new Set(['/','/app','/turf','/foot','/amigo','/keno','/euromillions','/loto']);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([fallback,icon])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const key of await caches.keys()) {
      if(key.startsWith('lecoupsur-public-') && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === icon && request.destination === 'image') {
    event.respondWith(caches.open(cacheName).then(c => c.match(icon)).then(r => r || fetch(request)));
    return;
  }
  if (request.mode !== 'navigate' || !routes.has(url.pathname)) return;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(fallback)) || Response.error();
  }));
});
