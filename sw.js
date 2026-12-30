// Die App liegt komplett auf dem Handy und startet auch ohne Internet sofort.
// C ist die Version. Ändert sie sich, lädt das Handy alle Dateien neu und wechselt erst, wenn alle da sind.
// Vor jedem Hochladen "python3 version.py" ausführen, das setzt C passend zu den Dateien.
const C = 'planer-168fdab3a8', D = ['./', 'app.js', 'sync.js', 'waren.js', 'produkte-4a.webp', 'produkte-4b.webp', 'supabase.js', 'widget.js', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(D.map(x => new Request(x, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('planer-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Die Strom-App im Unterordner hat ihren eigenen Speicher
  if (u.pathname.startsWith(new URL('strom/', self.registration.scope).pathname)) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
