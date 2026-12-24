// 断网也能玩：把整套文件存进手机。每个版本自成一套，绝不新旧混用；新版存齐、旧网页都关掉以后才换上
const V = '1.22-502d3fcb', FILES = ["./index.html", "./icon-192.png", "./css/base.css", "./css/battle.css", "./css/cards.css", "./css/dialog.css", "./css/hud.css", "./css/menu.css", "./css/mini.css", "./css/shell.css", "./css/stall.css", "./css/title.css", "./fonts/OFL-MaShanZheng.txt", "./fonts/OFL.txt", "./fonts/mashan-stone.woff2", "./fonts/wenkai-a.woff2", "./fonts/wenkai-b.woff2", "./fonts/wenkai-bold-a.woff2", "./fonts/wenkai-bold-b.woff2", "./g/art/worker.js", "./g/audio/worker.js", "./g/battle/index.js", "./g/c/53SF4QQG.js", "./g/c/6FMDYJ52.js", "./g/c/NMH5ZSQ6.js", "./g/chars/data/akun.js", "./g/chars/data/anai.js", "./g/chars/data/ayun.js", "./g/chars/data/cat.js", "./g/chars/data/child1.js", "./g/chars/data/child2.js", "./g/chars/data/cormorant.js", "./g/chars/data/dapeng.js", "./g/chars/data/duansanye.js", "./g/chars/data/luozong.js", "./g/chars/data/luyiming.js", "./g/chars/data/monk.js", "./g/chars/data/rider.js", "./g/chars/data/rider2.js", "./g/chars/data/shiluozi.js", "./g/chars/data/sufen.js", "./g/chars/data/tourist1.js", "./g/chars/data/tourist2.js", "./g/chars/data/tourist3.js", "./g/chars/data/tourist4.js", "./g/chars/data/villager1.js", "./g/chars/data/villager2.js", "./g/chars/data/villager3.js", "./g/chars/data/villager4.js", "./g/chars/data/worker1.js", "./g/chars/data/worker2.js", "./g/chars/data/worker3.js", "./g/chars/data/worker4.js", "./g/chars/data/xiaolin.js", "./g/chars/data/xiaoman.js", "./g/chars/data/zhouyi.js", "./g/l/3ASYJGNV.js", "./g/l/652APKL2.js", "./g/l/7BYOQVS7.js", "./g/l/7YCPNDFY.js", "./g/l/AVHGNDXX.js", "./g/l/E3P7QSJL.js", "./g/l/HPK36U6C.js", "./g/l/HQQBLXBA.js", "./g/l/KOQDL7ET.js", "./g/l/OX5VWPEI.js", "./g/l/P7YZCVCO.js", "./g/l/RVQ4RSGL.js", "./g/l/TEBYYVK6.js", "./g/l/UVK35VRE.js", "./g/l/UYS5K567.js", "./g/l/VDZOWJND.js", "./g/l/VGJINZRJ.js", "./g/l/XN3ZERJI.js", "./g/l/YR2JOXPW.js", "./g/l/ZF6VETEG.js", "./g/l/ZYN4Z33O.js", "./g/main.js", "./g/maps/cangshan.js", "./g/maps/dye/cloth.js", "./g/maps/erhai_road.js", "./g/maps/hotel.js", "./g/maps/maze_dye.js", "./g/maps/maze_fog.js", "./g/maps/maze_wind.js", "./g/maps/office.js", "./g/maps/oldtown.js", "./g/maps/pier.js", "./g/maps/plane.js", "./g/maps/seabed.js", "./g/maps/shop.js", "./g/maps/shuanglang.js", "./g/maps/zhoucheng.js", "./g/ui/mini/akun.js", "./g/ui/mini/futureletter.js", "./g/ui/mini/print.js", "./g/ui/mini/shoudao.js", "./g/ui/mini/wipe.js", "./lib/three.core.js", "./lib/three.module.js"], PRE = 'wind-'
const tell = async m => { for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage({ wind: m }) }
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(PRE + V), q = [...FILES]; let n = 0
  const one = async f => {
    if (!(await c.match(f))) for (let i = 0; ; i++) try {
      const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status + ' ' + f); await c.put(f, r); break
    } catch (err) { if (i > 3) throw err; await new Promise(r => setTimeout(r, 800 * (i + 1))) }
    tell({ n: ++n, all: FILES.length })
  }
  await Promise.all(Array.from({ length: 5 }, async () => { while (q.length) await one(q.shift()) }))
})()))
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== PRE + V) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return
  e.respondWith((async () => {
    const c = await caches.open(PRE + V)
    return (await (r.mode === 'navigate' ? c.match('./index.html') : c.match(r, { ignoreSearch: true }))) || fetch(r)
  })())
})
