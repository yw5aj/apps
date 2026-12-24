"""性能普查。  python3 tools/perf/measure.py [-q low,medium,high] [-m 图名子串] [-o 输出.json] [--leak] [--sweep]
每个变体：载入 → 真渲一帧（建程序/传贴图）→ 关掉真绘制 → 站在出生点 + 沿地图走一圈取最大值。竖屏 412x915 的比例（小视口）。"""
import sys, json, argparse, time, subprocess, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(__file__)); from variants import V
A = argparse.ArgumentParser(); A.add_argument('-q', default='low,medium,high'); A.add_argument('-m', default=''); A.add_argument('-o', default='/tmp/perf/measure.json'); A.add_argument('--port', default='8138'); A.add_argument('--sweep', type=int, default=1); A.add_argument('--land', action='store_true'); A.add_argument('--top', type=int, default=0); A.add_argument('--root', default='/home/claude/apps/when-the-wind-rests/src/site'); a = A.parse_args()
LOAD = '''async ([map, spawn, ch, flags, party, sweep, top]) => {
  const g = window.game, e = g.eng, S = g.S, st = await import('./js/state.js')
  st.resetState(); S.ch = ch; S.flags = { ch, ...flags }; for (const p of party) st.join(p); S.map = map
  g.setOutfit(ch > 0 ? 'postbag' : 'work'); g.world.lock(true); g.mode = 'explore'
  window.__gpu.nodraw = true
  const v = (f, ...a) => typeof f === 'function' ? f(S, ...a) : f, def = await g.world.mapDef(map)
  const d = { ...def, tod: v(def.tod, spawn), music: null, wind: v(def.wind, spawn), name: '', amb: null }; g.mapDef = d
  const t0 = performance.now(); await e.loadMap(d, spawn); const load = performance.now() - t0
  g.onParty(); await Promise.all(e.followers.list.map(f => f.char?.ready)).catch(() => {})
  await new Promise(r => setTimeout(r, 300))
  for (let i = 0; i < 6; i++) e.step(1 / 60, i > 3)
  const one = () => { e._fresh = 0; e.clock.frame |= 1; e.step(1e-4, true); const a = e.passStats(); e.step(1e-4, true); const b = e.passStats(), o = {}; for (const k in a) o[k] = Math.max(a[k], b[k]); o.avg = (a.tris + b.tris) / 2; return o } // 连取两帧的较大值（反射/阴影可能隔帧）
  const spawnS = one(); let max = spawnS, at = [e.player.x, e.player.z], P0 = [e.player.x, e.player.z], n = 0
  if (sweep) { const b = e.cam.bounds || { x0: e.nav.x0 + 6, x1: e.nav.x1 - 6, z0: e.nav.z0 + 6, z1: e.nav.z1 - 6 }
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const x = b.x0 + (b.x1 - b.x0) * i / 6, z = b.z0 + (b.z1 - b.z0) * j / 4; if (!e.nav.walkable(x, z)) continue
      e.player.x = x; e.player.z = z; e.player.sync(0, true); e.followers.snap(); e.cam.snap(); const s = one(); n++; if (s.tris > max.tris) { max = s; at = [Math.round(x), Math.round(z)] } }
    e.player.x = P0[0]; e.player.z = P0[1]; e.player.sync(0, true); e.cam.snap(); one() }
  let big = []
  if (top) { const F = {}; e.scene.traverseVisible(o => { if (!o.isMesh && !o.isPoints) return; const G = o.geometry, k = (G.index ? G.index.count : G.attributes.position?.count || 0) / 3 * (o.isInstancedMesh ? o.count : G.instanceCount !== undefined && G.instanceCount < 1e9 ? G.instanceCount : 1); let nm = o.name, p = o; while (!nm && (p = p.parent)) nm = p.name + '/'; const id = (nm || '?').replace(/\\d+$/, '') + (o.castShadow ? '*' : ''); const q = F[id] ||= [0, 0]; q[0] += k; q[1]++ }); big = Object.entries(F).sort((a, b) => b[1][0] - a[1][0]).slice(0, top).map(([k, v]) => [k, Math.round(v[0]), v[1]]) }
  const G = window.__gpu
  return { load: Math.round(load), spawn: spawnS, max, at, n, progs: e.renderer.info.programs.length, tex: G.tex, buf: G.buf, rb: G.rb, nTex: G.nTex, nBuf: G.nBuf, big }
}'''
UNLOAD = '''() => { const e = game.eng, G = window.__gpu; e.unloadMap(); e.followers.set([]); return { tex: G.tex, buf: G.buf, rb: G.rb, nTex: G.nTex, nBuf: G.nBuf, geo: e.renderer.info.memory.geometries, t: e.renderer.info.memory.textures, progs: e.renderer.info.programs.length } }'''
srv = subprocess.Popen(['python3', '-m', 'http.server', a.port, '-d', a.root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.6)
out = {}
try:
  with sync_playwright() as p:
    for q in a.q.split(','):
      b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
      vp = {'width': 458, 'height': 206} if a.land else {'width': 440, 'height': 275} if q == 'high' else {'width': 206, 'height': 458}
      c = b.new_context(viewport=vp, device_scale_factor=1, has_touch=q != 'high', is_mobile=q != 'high'); # low/medium 当手机测，high 当电脑测
      c.add_init_script(path=os.path.join(os.path.dirname(__file__), 'hook.js')); pg = c.new_page(); pg.set_default_timeout(240000)
      errs = []; pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None); pg.on('pageerror', lambda x: errs.append('PAGEERR ' + str(x)[:300]))
      pg.goto(f'http://localhost:{a.port}/?shot=1&fast=1&stub=0&q={q}&map=_none'); pg.wait_for_function('window.__ready && window.game.world')
      pg.wait_for_timeout(500)
      for name, m, sp, ch, fl, pt in V:
        if a.m and not any(x in name for x in a.m.split(',')): continue
        try: r = pg.evaluate(LOAD, [m, sp, ch, fl, pt, a.sweep, a.top]); r['after'] = pg.evaluate(UNLOAD)
        except Exception as x: print(q, name, 'FAIL', str(x)[:400]); continue
        out[f'{q}|{name}'] = r; s, k = r['spawn'], r['max']; f = lambda z: f"{z['tris']/1e3:6.0f}k={z['main']/1e3:.0f}+影{z['shadow']/1e3:.0f}+反{z['refl']/1e3:.0f} 均{z['avg']/1e3:.0f} dc{z['calls']}({z['cMain']}/{z['cShadow']}/{z['cRefl']})"
        print(f"{q:6} {name:18} 出生 {f(s)} | 最大 {f(k)} @{r['at']} | 程序{r['progs']} 贴图{r['tex']/1e6:.0f}M 几何{r['buf']/1e6:.0f}M | 卸后 {r['after']['nTex']}t {r['after']['nBuf']}b {r['after']['tex']/1e6:.0f}M {r['after']['buf']/1e6:.1f}M", flush=True)
        for t in r['big']: print('        ', t)
      for e in dict.fromkeys(errs): print('  ERR', e)
      b.close()
finally: srv.terminate()
old = json.load(open(a.o)) if os.path.exists(a.o) and a.m else {}
old.update(out); json.dump(old, open(a.o, 'w'), ensure_ascii=False)
