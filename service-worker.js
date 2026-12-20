/* Service worker: makes the admin app work offline after the first visit.
   Strategy: serve from cache instantly, and refresh the cache in the background
   ("stale-while-revalidate"), so a new deploy shows up on the next open.
   Bump CACHE_VERSION if you ever need to force-clear old files. */
const CACHE_VERSION = 'bh15-admin-v1';
const PRECACHE = ['/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if(req.method !== 'GET' || url.origin !== self.location.origin) return;   // only our own files
  event.respondWith(
    caches.open(CACHE_VERSION).then(async cache => {
      const cached = await cache.match(req, {ignoreSearch: true});
      const network = fetch(req).then(res => {
        // only cache good, same-origin responses (not Cloudflare Access login redirects)
        if(res && res.status === 200 && res.type === 'basic' && !res.redirected) cache.put(req, res.clone());
        return res;
      }).catch(() => null);
      if(cached) { event.waitUntil(network); return cached; }
      const res = await network;
      if(res) return res;
      if(req.mode === 'navigate') return (await cache.match('/index.html')) || Response.error();
      return Response.error();
    })
  );
});
