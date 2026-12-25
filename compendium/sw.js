/* Code Compendium service worker: the app shell is kept offline; data is served from the cache and refreshed in the
   background. BUILD changes whenever the compendium is rebuilt (tools/compendium.mjs writes it), which clears old caches. */
const BUILD = 'v3-abfcdfae9f';
/* every app's compendium shares one site, so caches are named for this one's folder; only its own old ones are cleared */
const PREFIX = 'compendium:' + self.registration.scope + ':';
const CACHE = PREFIX + BUILD;
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'try.js', 'vendor/acorn.js', 'manifest.webmanifest', 'img/icon-192.png', 'data/book.json', 'data/symbols.json', 'data/shots.json', 'data/search.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* cache first: everything in a build is fixed, and a new build gets a new cache */
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    })
  );
});
