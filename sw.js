/* Ghawy Games service worker — offline app shell.
   Bump CACHE when the file list changes; the list is generated at build time. */
const CACHE = 'ghawy-colors-v5';
const ASSETS = [
  "./2048.html",
  "./404.html",
  "./OFL.txt",
  "./about.html",
  "./account.js",
  "./bird.html",
  "./breakout.html",
  "./cairo-arabic.woff2",
  "./cairo-latin.woff2",
  "./common.js",
  "./contact.html",
  "./domino.html",
  "./extras.js",
  "./firebase-boot.js",
  "./firebase-config.js",
  "./digits.html",
  "./frogs.html",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./index.html",
  "./manifest.js",
  "./manifest.webmanifest",
  "./memory.html",
  "./mines.html",
  "./polish.css",
  "./privacy.html",
  "./quickmath.html",
  "./pwa.js",
  "./balloons.html",
  "./dodge.html",
  "./pong.html",
  "./reaction.html",
  "./robots.txt",
  "./runner.html",
  "./shell.css",
  "./shell.js",
  "./simon.html",
  "./rps.html",
  "./site.js",
  "./stroop.html",
  "./snake.html",
  "./sudoku.html",
  "./store.js",
  "./styles.css",
  "./tower.html",
  "./terms.html",
  "./tetris.html",
  "./tokens.css",
  "./whack.html",
  "./word.html",
  "./xo.html"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS.map((path) => new Request(new URL(path, self.registration.scope), { cache: 'reload' })))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ghawy-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' && url.pathname === new URL(self.registration.scope).pathname) {
    event.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => req.mode === 'navigate'
        ? caches.match('./index.html')
        : Response.error());
    })
  );
});
