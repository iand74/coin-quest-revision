// Newest version when online. Saved copy when offline or if the signal is too slow.
const CACHE = 'coin-quest', FILES = ['./', 'index.html', 'style.css', 'app.js', 'art.js', 'dash.js', 'questions/sport.js', 'questions/psychology.js', 'questions/business.js', 'questions/add.js', 'questions/papers.js', 'questions/sport-more.js', 'questions/psychology-more.js', 'questions/business-more.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(CACHE)).put(e.request.url, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => { }));
  const slow = new Promise(ok => setTimeout(ok, 5000)).then(saved).then(r => r || fresh);
  e.respondWith(Promise.race([fresh, slow]).catch(async () => (await saved()) || Response.error()));
});
