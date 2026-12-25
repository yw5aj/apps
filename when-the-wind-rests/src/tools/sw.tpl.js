// 断网也能玩：把整套文件存进手机。每个版本自成一套，绝不新旧混用；每个文件核对指纹，正赶上换版时宁可不存。新版存齐、旧网页都关掉以后才换上
const V = '__V__', FILES = __FILES__, PRE = 'wind-'
const tell = async m => { for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage({ wind: m }) }
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(PRE + V), q = [...FILES]; let n = 0
  const one = async ([f, h]) => {
    if (!(await c.match(f))) for (let i = 0; ; i++) try {
      const r = await fetch(f, { cache: 'no-cache', integrity: 'sha256-' + h }); if (!r.ok) throw new Error(r.status + ' ' + f); await c.put(f, r); break
    } catch (err) { if (i > 3) throw err; await new Promise(r => setTimeout(r, 800 * (i + 1))) }
    tell({ n: ++n, all: FILES.length })
  }
  await Promise.all(Array.from({ length: 5 }, async () => { while (q.length) await one(q.shift()) }))
  // 开着的全是单独打鼓那页（?play=，没有存档要护着）：不用等人点，直接换，刷新就是新的
  const w = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' }); if (w.length && w.every(x => new URL(x.url).searchParams.has('play'))) self.skipWaiting()
})()))
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== PRE + V) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('message', e => { if (e.data === 'wind-swap') self.skipWaiting() })   // 玩家点了“换上”
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return
  e.respondWith((async () => {
    const c = await caches.open(PRE + V)
    return (await (r.mode === 'navigate' ? c.match('./index.html') : c.match(r, { ignoreSearch: true }))) || fetch(r)
  })())
})
