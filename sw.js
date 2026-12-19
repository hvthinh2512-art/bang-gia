/* Luôn lấy bản mới khi có mạng; mất mạng thì mở bản đã lưu. Dữ liệu từ Google không đi qua đây. */
const KHO = 'bang-gia-1', TEP = ['./', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KHO).then(c => c.addAll(TEP))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('bang-gia-') && k !== KHO) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(KHO), k = r.mode === 'navigate' ? './' : r.url;
    try {
      const a = await fetch(r.url, { cache: 'no-cache' });
      if (a.ok) e.waitUntil(c.put(k, a.clone()));
      return a;
    } catch (x) { return (await c.match(k)) || Response.error(); }
  })());
});
