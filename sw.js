// Burrow Bug service worker.
// IMPORTANT: raise CACHE (burrow-bug-v9 -> v10 ...) every time any file changes, or phones keep the old version.
const CACHE = 'burrow-bug-v9';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
// 'reload' always asks the website itself, not a copy the browser saved minutes ago.
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// Only clear this game's own old copies: every game on this site shares one storage area.
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('burrow-bug-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.open(CACHE).then(c => c.match('index.html')) : Response.error())));
});
