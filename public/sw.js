// Paths are relative because the toolbox also serves Pipkin at /pipkin/, next to other apps' caches.
const CACHE = 'pipkin-v3';
const SHELL = [
  "./",
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "css/app.css",
  "fonts/geist-sans-latin-400-normal.woff2",
  "fonts/geist-sans-latin-500-normal.woff2",
  "fonts/geist-sans-latin-600-normal.woff2",
  "fonts/jersey-15-latin-400-normal.woff2",
  "fonts/jetbrains-mono-latin-400-normal.woff2",
  "fonts/jetbrains-mono-latin-700-normal.woff2",
  "fonts/silkscreen-latin-700-normal.woff2",
  "js/app.js",
  "js/art.js",
  "js/course.js",
  "js/extra.js",
  "js/farm.js",
  "js/later.js",
  "js/more.js",
  "js/pixels.js",
  "js/play.js",
  "js/pwa.js",
  "js/python.js",
  "js/scene.js",
  "js/town.js",
  "js/traces.js",
  "js/world.js",
  "vendor/skulpt-stdlib.js",
  "vendor/skulpt.min.js"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pipkin-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).catch(() => caches.match('./'))); return; }
  // network first, so a new version always shows up; the saved copy works offline
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy))); }
      return res;
    }).catch(() => caches.match(req))
  );
});
