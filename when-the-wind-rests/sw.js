// 游戏搬到 https://yw5aj.github.io/when-the-wind-rests/ 了。这个文件只做一件事：让手机里存着的旧版退场，下次打开就会跳到新地址
self.addEventListener('install', e => e.waitUntil((async () => {
  // 正开着旧版的人不打断：和以前换版一样，等他点“有新版”，或者关掉网页以后再换。单独打鼓那页没有存档要护着，直接换
  const w = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' }); if (w.every(x => new URL(x.url).searchParams.has('play'))) self.skipWaiting()
})()))
self.addEventListener('message', e => { if (e.data === 'wind-swap') self.skipWaiting() })
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('wind-')) await caches.delete(k)
  await self.clients.claim(); await self.registration.unregister()
})()))
