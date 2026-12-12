// Offline-understøttelse. Hæv VERSION, når filerne ændres.
const VERSION = "aktiekursus-v8";
const FILER = ["./", "index.html", "styles.css", "indhold.js", "app.js", "manifest.webmanifest",
  "ikoner/ikon-192.png", "ikoner/ikon-512.png", "ikoner/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILER)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Netværk først (så du får nye lektioner), cache som reserve når du er offline.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(r => {
      const kopi = r.clone();
      caches.open(VERSION).then(c => c.put(e.request, kopi));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
