// Forgeduko service worker: offline cache. VERSION is set by tools/pwa.py.
const VERSION = '__VERSION__';
const CACHE = 'forgeduko-' + VERSION;
const FILES = [
  __FILES__
];
const BILDER = 'forge-bilder'; // bildene i ForgeQuiz blir liggende når spillet oppdateres
const SOLO = [__SOLO__];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== BILDER).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first for the page (so updates arrive when online), cache first for everything else.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // live/ (TV og mobiler) trenger nett uansett, og må aldri lagres over index.html. Solospillene der har en kopi til når nettet er borte, men sjekken i oppdater.js (no-store) skal aldri få kopien.
  const sti = new URL(req.url).pathname;
  if (/\/live\/bilder\/\w+\.webp$/.test(sti)) { // lagres når de vises, så solospillet har dem uten nett
    e.respondWith(caches.open(BILDER).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r }))));
    return;
  }
  if (sti.includes('/live/')) {
    if (req.cache !== 'no-store' && SOLO.some(f => sti.endsWith('/' + f))) e.respondWith(fetch(req).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
