// Keeps Nag working offline. Always tries the newest files first, so there is
// no version number to bump after an edit. If you add a file, list it here.
const CACHE = 'nag';
const FILES = ['./', 'index.html', 'style.css', 'nags.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(res => {
      if (res.ok) e.waitUntil(cache.put(e.request.url.split('?')[0], res.clone()));
      return res;
    });
    if (!saved) return fresh;
    // Slow or no internet: use the saved copy after 2.5 seconds.
    const slow = new Promise(r => setTimeout(() => r(saved), 2500));
    return Promise.race([fresh.then(r => (r.ok ? r : saved)).catch(() => saved), slow]);
  })());
});
