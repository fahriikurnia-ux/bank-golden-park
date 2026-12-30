// Service worker Bank Golden Park: tampilan app disimpan di HP supaya langsung terbuka.
// Data keuangan/listrik TIDAK disimpan di sini; data diambil dari Google Apps Script.
// Strategi: tampilkan dari cache dulu (instan), lalu perbarui cache di belakang untuk pembukaan berikutnya.
const CACHE = "bank-gp-v4";
const BASE = new URL("./", self.location).href;
const SHELL = ["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "maskable-512.png", "apple-touch-icon.png", "favicon-48.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(f => new Request(BASE + f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("bank-gp") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(BASE)) return;   // panggilan ke Google tidak disentuh
  const file = url.pathname.endsWith("/") ? BASE + "index.html" : url.origin + url.pathname;
  e.respondWith(caches.open(CACHE).then(c => c.match(file).then(hit => {
    const net = fetch(new Request(file, { cache: "no-cache" })).then(r => { if (r && r.ok) c.put(file, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
