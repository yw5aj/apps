/* 贴贴表情: offline support. Only touches caches whose names start with "tietie-". */
const SHELL = 'tietie-shell-v1';
const MEDIA = 'tietie-media-v1';
const SHELL_FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('tietie-shell-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const rel = url.pathname.slice(scope.pathname.length);

  // The page checking itself for a newer version (./?u=...) must reach the network.
  if (url.searchParams.has('u')) return;

  // The sticker list always comes from the network; the page keeps its own copy.
  if (rel === 'stickers.json') return;

  // Stickers and thumbnails have a version tag in their names, so a cached copy never goes stale.
  if (rel.startsWith('g/') || rel.startsWith('p/')) {
    e.respondWith((async () => {
      const cache = await caches.open(MEDIA);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  // The page itself: answer from the phone at once, fetch a newer copy in the background for next time.
  const isShell = req.mode === 'navigate' || rel === '' || rel === 'index.html' || SHELL_FILES.includes(rel);
  if (isShell) {
    e.respondWith((async () => {
      const cache = await caches.open(SHELL);
      const key = (req.mode === 'navigate' || rel === 'index.html') ? './' : req;
      const hit = await cache.match(key, { ignoreSearch: true });
      const update = fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) cache.put(key, res.clone()); return res; });
      if (hit) { e.waitUntil(update.catch(() => {})); return hit; }
      return update;
    })());
  }
});
