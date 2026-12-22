// Online-first. Do not cache authenticated API requests or responses.
const CACHE = 'wasit-projects-shell-v3';
const ASSETS = ['index.html','config.js','manifest.webmanifest','icon-192.png','icon-512.png'];
const urls = ASSETS.map(path => new URL(path, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(urls)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('wasit-projects-shell-') && k !== CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  if(url.origin !== scope.origin || event.request.headers.has('Authorization') || event.request.headers.has('apikey')) return;
  if(event.request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === scope.pathname+'index.html')) {
    event.respondWith(fetch(event.request).catch(()=>caches.open(CACHE).then(c=>c.match(urls[0]))));
  } else if(urls.includes(url.href)) {
    event.respondWith(fetch(event.request).catch(()=>caches.open(CACHE).then(c=>c.match(event.request))));
  }
});
