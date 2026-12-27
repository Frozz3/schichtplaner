// Hält die App ohne Internet nutzbar. Mit Internet kommt immer die neueste Version.
const C = 'planer-10', D = ['./', 'app.js', 'sync.js', 'waren.js', 'produkte-4a.webp', 'produkte-4b.webp', 'supabase.js', 'widget.js', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(D)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('planer-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), key = e.request.mode === 'navigate' ? './' : e.request;
    const netz = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    netz.catch(() => {});
    const alt = await c.match(key);
    if (!alt) return netz;
    return Promise.race([netz.catch(() => alt), new Promise(r => setTimeout(() => r(alt), 3000))]);
  })());
});
