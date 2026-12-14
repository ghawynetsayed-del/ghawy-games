/* Ghawy Games service worker — offline app shell.
   Bump CACHE when the file list changes; the list is generated at build time. */
const CACHE = 'ghawy-8d60b0d6';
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
  "./pwa.js",
  "./robots.txt",
  "./shell.css",
  "./shell.js",
  "./simon.html",
  "./site.js",
  "./snake.html",
  "./store.js",
  "./styles.css",
  "./terms.html",
  "./tetris.html",
  "./tokens.css",
  "./whack.html",
  "./word.html",
  "./xo.html"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
