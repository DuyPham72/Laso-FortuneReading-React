// NurtuRealm service worker: offline after the first visit. No birth data ever passes through here
// (it stays in the page and the URL fragment, which is never part of a request).
// shortcut: runtime caching only (no precache list); a build-generated precache manifest would make
// the very first offline load complete even for chunks the visitor has not opened yet.
const CACHE = 'laso-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/manifest.webmanifest', '/favicon.svg'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Pages: network first, fall back to the cached shell (the SPA routes client-side).
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('/', copy));
        return res;
      }).catch(() => caches.match(url.pathname === '/' ? '/' : url.pathname).then((hit) => hit ?? caches.match('/'))),
    );
    return;
  }

  // Hashed build assets, fonts and icons: cache first (file names change when content changes).
  if (url.pathname.startsWith('/assets/') || /\.(png|svg|woff2?)$/.test(url.pathname)) {
    event.respondWith(caches.match(req).then((hit) => hit ?? fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
