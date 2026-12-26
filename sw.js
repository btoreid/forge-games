// Forgeduko service worker: offline cache. VERSION is set by tools/pwa.py.
const VERSION = 'cb7e2b0232';
const CACHE = 'forgeduko-' + VERSION;
const FILES = [
  './',
  'index.html',
  'fonts.css',
  'manifest.webmanifest',
  'fonts/BigShouldersDisplay-latin-48e1b4.woff2',
  'fonts/BigShouldersDisplay-latin-ext-75ea2b.woff2',
  'fonts/Inter-latin-85f3b6.woff2',
  'fonts/Inter-latin-ext-8db985.woff2',
  'fonts/Outfit-latin-c8e7a7.woff2',
  'fonts/Outfit-latin-ext-f37fa5.woff2',
  'icons/apple-touch-icon.png',
  'icons/favicon-64.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/junior.webp',
  'icons/maskable-192.png',
  'icons/maskable-512.png',
  'live/quiz-solo.html',
  'live/config.js',
  'live/versjon.js',
  'live/oppdater.js',
  'live/felles.js',
  'live/meny.js',
  'live/meny.css',
  'live/logg.js',
  'live/bytt.js',
  'live/brukt.js',
  'live/smie.js',
  'live/lyd.js',
  'live/quizbank.js',
  'live/flagg.js',
  'live/quizvalg.js',
  'live/quizfelles.js',
  'live/junior.html',
  'live/juniorbank.js',
  'live/juniorvalg.js',
  'live/junior.webp',
  'live/rumble-tv.html',
  'live/rumble.js',
  'live/rumble3d.js',
  'live/rumble-alene.js',
  'live/rumble-lyd.js',
  'live/qr.js'
];
const SOLO = ['live/quiz-solo.html', 'live/config.js', 'live/versjon.js', 'live/oppdater.js', 'live/felles.js', 'live/meny.js', 'live/meny.css', 'live/logg.js', 'live/bytt.js', 'live/brukt.js', 'live/smie.js', 'live/lyd.js', 'live/quizbank.js', 'live/flagg.js', 'live/quizvalg.js', 'live/quizfelles.js', 'live/junior.html', 'live/juniorbank.js', 'live/juniorvalg.js', 'live/junior.webp', 'live/rumble-tv.html', 'live/rumble.js', 'live/rumble3d.js', 'live/rumble-alene.js', 'live/rumble-lyd.js', 'live/qr.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first for the page (so updates arrive when online), cache first for everything else.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // live/ (TV og mobiler) trenger nett uansett, og må aldri lagres over index.html. Solospillene der har en kopi til når nettet er borte.
  const sti = new URL(req.url).pathname;
  if (sti.includes('/live/')) {
    if (SOLO.some(f => sti.endsWith('/' + f))) e.respondWith(fetch(req).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
