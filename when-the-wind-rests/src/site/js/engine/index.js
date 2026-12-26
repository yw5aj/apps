// 引擎入口。用法见 docs/TECH.md 第 1 节。
import { addSolids } from '../maps/_solids.js'
import { grab } from '../net.js'
import * as THREE from 'three'
import { ENV, E, bend, unbend, clamp, lerp, damp, smooth, rngOf } from './globals.js'
import { LightRig, TOD } from './lighting.js'
import { Post } from './post.js'
import { CamRig } from './camera.js'
import { Nav } from './nav.js'
import { Input } from './input.js'
import { Player, Actor, Enemy, Followers, placeholderChar, faceAngle, markActor, offSeat } from './actors.js'
import { Fx, FX_KINDS } from './fx.js'
import { Emitter } from './emitter.js'
import * as env from './env.js'
import { Lod, MASK } from './lod.js'
import { Pacer, AutoQuality, LADDER, isPhone } from './pace.js'
import { rebakeGround } from './groundtex.js'

export { TOD, FX_KINDS, placeholderChar, Actor }

// 画质档。预算（竖屏最坏处）：medium 总三角 ≤45 万、draw ≤200；low ≤25 万（隔帧更新后的平均）。数据见 docs/PERF.md
//  pr/maxPx 分辨率上限（倍率、总像素取小的）  samples MSAA  reflect 倒影分辨率  *Every 隔几帧更新  shadowR 影子范围  lodPx 人高过多少像素用全模  detail 造件精细度
const QUALITY = {
  high: { name: 'high', pr: 2, maxPx: 3.7e6, samples: 4, ao: true, dof: true, shadow: 2048, shadowR: 1, shadowEvery: 1, lights: 8, reflect: 0.5, reflEvery: 1, grass: 1, fx: 1, bloomLevels: 5, lodPx: 260, detail: 1 },
  medium: { name: 'medium', pr: 1.75, maxPx: 1.3e6, samples: isPhone ? 2 : 4, ao: false, dof: true, shadow: 1536, shadowR: 1, shadowEvery: isPhone ? 2 : 1, lights: 4, reflect: 0.33, reflEvery: 2, grass: 0.7, fx: 0.7, bloomLevels: 4, lodPx: 300, detail: 1 },
  low: { name: 'low', pr: 1.25, maxPx: 0.75e6, samples: 0, ao: false, dof: false, shadow: 1024, shadowR: 0.72, shadowEvery: 2, lights: 2, reflect: 0, reflEvery: 1, grass: 0.42, fx: 0.45, bloomLevels: 3, lodPx: 430, detail: 0.5 },
  mini: { name: 'mini', pr: 1, maxPx: 0.42e6, samples: 0, ao: false, dof: false, shadow: 512, shadowR: 0.6, shadowEvery: 3, lights: 1, reflect: 0, reflEvery: 1, grass: 0.2, fx: 0.25, bloomLevels: 2, lodPx: 600, detail: 0.5 },   // 只给掉过两回画面的手机
}
const guess = () => isPhone || (navigator.hardwareConcurrency || 8) <= 4 ? 'medium' : 'high'

class Engine extends Emitter {
  constructor(o) {
    super()
    this.canvas = o.canvas; this.noShadow = !!o.noShadow
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: false, alpha: false, powerPreference: o.power || 'high-performance', stencil: false, preserveDrawingBuffer: !!o.preserve })
    r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false; r.setClearColor(0x000000, 1); r.info.autoReset = false
    r.outputColorSpace = THREE.LinearSRGBColorSpace // 调色在 post 里自己做 sRGB
    // 分通道统计：阴影在 three 的 render() 里面画，只能包一层来量
    this._ps = { shadow: [0, 0], refl: [0, 0], post: [0, 0] }; this._wrapShadow()
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog(0xffffff, 1, 100) // 只用来开 USE_FOG，真正的雾在 globals.js
    this.clock = { t: 0, dt: 0, frame: 0 }
    this.wind = { x: 1, z: 0, strength: 0.35, at: (x, z) => this._windAt(x, z) }; this._wTo = null
    this.auto = false; this.scaleStep = 1; this.pixelRatio = 1; this.pacer = new Pacer(o.fps || 60)
    this.nav = new Nav(this)
    this.post = new Post(r)
    this.cam = new CamRig(this); this.camera = this.cam.camera; this.camera.layers.mask = MASK.main
    this.lod = new Lod(this)
    this.lights = new LightRig(this); this.scene.add(this.lights.root)
    this.fx = new Fx(this); this.scene.add(this.fx.root)
    this.actorRoot = new THREE.Group(); this.actorRoot.name = 'actors'; this.scene.add(this.actorRoot)
    this.input = new Input(this)
    this.player = new Player(this); this.actorRoot.add(this.player.obj)
    this.followers = new Followers(this)
    this.blobs = this._makeBlobs(); this.scene.add(this.blobs)
    this.map = null; this.mapRoot = null; this.npcs = new Map(); this.enemies = new Map(); this.interactables = []; this.triggerList = []; this.near = null
    this.triggers = { list: () => this.triggerList, on: (t, f) => this.on(t, f) }
    this._ups = new Set(); this._objUps = []; this.paused = false
    this.reflCam = new THREE.PerspectiveCamera(); this.reflCam.matrixAutoUpdate = false; this.reflCam.layers.mask = MASK.refl
    this.cam.follow(this.player.obj, true)
    env.bindEngine(this)
    this._mods = {}
    this.useChars = o.chars !== false; this.useKit = o.kit !== false
    this.qMem = o.qMem; this.setQuality(o.quality || 'auto')
    this.lights.set('noon')
    // 地址栏伸缩：等它停下来再重建缓冲，免得一路卡
    this._ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { const c = o.canvas, small = c.clientWidth === this.w && Math.abs(c.clientHeight - this.h) < this.h * 0.18; this._resizeAt = performance.now() + (small && this.h ? 160 : 0) }) : null; this._ro?.observe(o.canvas)
    this.resize()
    this._loop = this._loop.bind(this)
    document.addEventListener('visibilitychange', this._vis = () => { this._last = 0; this.pacer.reset(); this.autoQ?.hold() })
    // 显卡上下文丢了（手机切后台久了、内存紧）：three 会自己重建程序和网格，我们补上 GPU 里算出来的贴图
    o.canvas.addEventListener('webglcontextlost', this._lostFn = e => { e.preventDefault(); this.lost = true; this.emit('contextlost') })
    o.canvas.addEventListener('webglcontextrestored', this._backFn = () => { setTimeout(() => { try { this.lost = false; this._wrapShadow(); rebakeGround(r); this._mods.kit?.restoreTextures?.(); this._mods.chars?.restoreFaces?.(); this.post.setSize(this.post.w, this.post.h, true); this._refl?.dispose(); this._refl = null; const s = this.lights.key.shadow; s.map?.dispose(); s.map = null; this._fresh = 3; this._last = 0; this.autoQ?.hold(120); this.emit('contextrestored') } catch (e) { console.error('[engine] 画面恢复失败', e); this.lost = true; this.emit('contextdead', e) } }, 0) })
  }

  // ---------- 画质 / 尺寸 ----------
  /** 上下文丢了再回来，three 会换一个全新的 shadowMap 和 info，要重新包 */
  _wrapShadow() {
    const r = this.renderer, ps = this._ps, ri = r.info.render, sr = r.shadowMap.render
    r.shadowMap.render = (ls, sc, cam) => { const t = ri.triangles, c = ri.calls, m = cam.layers.mask; if (ls.length) this.lod.beforeShadow(); cam.layers.mask = MASK.shadow; sr.call(r.shadowMap, ls, sc, cam); cam.layers.mask = m; ps.shadow[0] += ri.triangles - t; ps.shadow[1] += ri.calls - c }
  }
  setQuality(q) {
    this.auto = q === 'auto'; const name = this.auto ? guess() : (QUALITY[q] ? q : 'medium')
    this.autoQ = this.auto ? new AutoQuality(name) : null
    this.scaleStep = 1
    const k = this.auto ? LADDER.findIndex(l => l.join() === this.qMem?.get()) : -1                 // 上次在这台设备上自动降到哪一档，这次直接从那档开始，不用每回先卡几秒
    if (k > this.autoQ?.i) { this.autoQ.i = k; this.scaleStep = LADDER[k][1]; return this._applyQ(LADDER[k][0]) }
    this._applyQ(name)
  }
  /** 有的手机显卡一算影子就崩（见 ui/shell.js 的 noShadow）：关掉以后，脚底那圈影子画重一点 */
  setShadows(on) { this.noShadow = !on; this.blobs.material.uniforms.k.value = on ? 1 : 1.5; this.lights.setShadow(on ? this.Q.shadow : 0) }
  /** 帧率上限：60（默认）/ 30（省电） */
  setFps(cap) { this.pacer = new Pacer(cap || 60); this.autoQ?.hold() }
  /** live=自动换挡：灯的数量会牵动所有材质重新编译（卡一大下），留到换地图时再改 */
  _applyQ(name, live) {
    const Q = this.Q = QUALITY[name]; this.quality = name
    if (!live || !this.map) this.lights.setPool(Q.lights); this.lights.setShadow(this.noShadow ? 0 : Q.shadow); this.fx.q = Q.fx
    this.post.configure(Q); this.mapRoot?.traverse(o => o.userData.quality?.(Q.grass))
    if (!Q.reflect && this._refl) { this._refl.dispose(); this._refl = null }
    this.resize(true); this.emit('quality', name)
  }
  resize(force) {
    const c = this.canvas, w = c.clientWidth || c.width || 960, h = c.clientHeight || c.height || 540
    const pr = Math.min(window.devicePixelRatio || 1, this.Q.pr, Math.sqrt(this.Q.maxPx / Math.max(1, w * h))) * this.scaleStep
    if (!force && this.w === w && this.h === h && this.pixelRatio === pr) return
    this.w = w; this.h = h; this.pixelRatio = pr
    this.renderer.setPixelRatio(1); this.renderer.setSize(Math.round(w * pr), Math.round(h * pr), false)
    this.post.pr = pr; this.post.setSize(w * pr, h * pr); this.camera.aspect = w / h; this.camera.updateProjectionMatrix()
    this._refl?.dispose(); this._refl = null; this._fresh = 2
  }
  _shift([q, k]) { // 自动换挡：先改分辨率再画这一帧，同一次 rAF 里完成，不会闪
    this.scaleStep = k; if (q !== this.quality) this._applyQ(q, true); else this.resize(true); this.qMem?.set([q, k].join()); this.emit('autoquality', { q, k })
  }

  // ---------- 循环 ----------
  start() { if (this.running) return; this.running = true; this._last = 0; this._raf = requestAnimationFrame(this._loop) }
  stop() { this.running = false; cancelAnimationFrame(this._raf) }
  _loop(now) {
    if (!this.running) return; this._raf = requestAnimationFrame(this._loop)
    if (this.lost || !this.pacer.due(now)) return
    const ms = this._last ? now - this._last : 16.7; this._last = now; this.frameMs = ms
    if (this.autoQ && !document.hidden && this._built) { const c = this.autoQ.tick(ms, this.pacer.target); if (c) { if (this.stage) { this.scaleStep = c[0] === this.quality ? c[1] : Math.min(this.scaleStep, .74); this.resize(true); this._late = c } else this._shift(c) } }   // 战斗里只改清晰度；要重建影子、灯、材质的换挡，等打完再说
    if (this._loading) return // 黑场里不白画，把时间让给造地图
    const t0 = performance.now(); this.step(Math.min(ms / 1000, 0.05)); this.cpuMs = performance.now() - t0
  }
  onUpdate(fn) { this._ups.add(fn); return () => this._ups.delete(fn) }
  /** 推进一帧并渲染；render=false 只推进逻辑 */
  step(dt = 1 / 60, render = true) {
    if (this._resizeAt && performance.now() >= this._resizeAt) { this._resizeAt = 0; this.resize() }
    const C = this.clock; C.dt = dt; C.t += dt; C.frame++
    this._updateWind(dt)
    ENV[E.misc + 1] = C.t % 7200
    this.input.update(dt)
    if (!this.paused && !this.stage) {
      this.player.update(dt); this.followers.update(dt)
      for (const n of this.npcs.values()) n.update(dt)
      for (const e of this.enemies.values()) e.update(dt)
      this._triggers()
    } else if (!this.stage) { // 世界暂停：人还在喘气
      this.player.char?.update?.(dt); for (const n of this.npcs.values()) n.char?.update?.(dt); for (const f of this.followers.list) f.char?.update?.(dt)
    }
    for (const f of [...this._ups]) { try { f(dt, C.t) } catch (e) { console.error('[engine] onUpdate', e) } }
    for (const o of this._objUps) { try { o.userData.update(dt, C.t, this.wind) } catch (e) { if (!o.userData._err) { o.userData._err = 1; console.error('[engine] 物件 update 出错', o.name, e) } } }
    this.cam.update(dt)
    const f = this._focus ??= new THREE.Vector3(); f.set(this.cam.cur.x, this.cam.cur.y, this.cam.cur.z)
    this.lights.update(dt, f, clamp(this.cam.focusDist * 1.12 + 2.5, 13, 30) * this.Q.shadowR)
    this.fx.update(dt, f); this.post.update(dt); this._blobs(); this._occluders(dt)
    if (render) this.render()
  }
  render(target = null) {
    const ri = this.renderer.info.render, ps = this._ps; this.renderer.info.reset(); ps.shadow[0] = ps.shadow[1] = 0; this.scene.updateMatrixWorld()
    this.reflecting = !!(this._water?.visible && this.Q.reflect && this._water.userData.water.reflect && !this.stage); this.lod.update()
    this._reflect(); if (this.Q.shadowEvery > 1) { this.renderer.shadowMap.autoUpdate = false; this.renderer.shadowMap.needsUpdate = this._fresh > 0 || this.clock.frame % this.Q.shadowEvery === 1 } else this.renderer.shadowMap.autoUpdate = true // 隔帧更新影子（省电档）
    if (this._fresh > 0) this._fresh--
    ps.refl[0] = ri.triangles; ps.refl[1] = ri.calls
    this.lights.halo.material.uniforms.uPx.value = this.post.h / (2 * Math.tan(this.camera.fov * Math.PI / 360))
    this.post.render(this.scene, this.camera, this.lights.cur, this.cam.focusDist, target); ps.post[0] = this.post.nPass; ps.post[1] = this.post.nPass
  }
  /** 平面反射：同一台相机、把世界按水面上下镜像后再渲一遍（弯曲后依然严丝合缝） */
  _reflect() {
    const w = this._water; if (!w || !w.visible) return
    const u = w.material.uniforms; u.uRes.value.set(this.post.w, this.post.h)
    if (!this.Q.reflect || !w.userData.water.reflect || this.stage) { u.uRefOn.value = 0; return }
    const r = this.renderer, c = this.reflCam
    if (this._refl && !this._fresh && this.clock.frame % this.Q.reflEvery) return // 倒影隔帧更新：本来就被波纹揉碎了，看不出来
    if (!this._refl) this._refl = new THREE.WebGLRenderTarget(Math.round(this.post.w * this.Q.reflect), Math.round(this.post.h * this.Q.reflect), { type: THREE.HalfFloatType, generateMipmaps: false })
    c.projectionMatrix.copy(this.camera.projectionMatrix); c.projectionMatrix.elements[0] *= -1; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.matrixWorld.copy(this.camera.matrixWorld); c.matrixWorldInverse.copy(this.camera.matrixWorldInverse); c.matrixWorldAutoUpdate = false
    ENV[3] = w.userData.water.level + 1000; u.uRefOn.value = 0
    const sa = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; const ms = this.scene.matrixWorldAutoUpdate; this.scene.matrixWorldAutoUpdate = false
    r.setRenderTarget(this._refl); r.clear(); r.render(this.scene, c)
    r.shadowMap.autoUpdate = sa; this.scene.matrixWorldAutoUpdate = ms; ENV[3] = 0
    u.tRef.value = this._refl.texture; u.uRefOn.value = 1
  }

  // ---------- 风 / 光 / 调色 ----------
  setTimeOfDay(name, sec = 0) { this.lights.set(name, sec); this._fresh = 2; this.emit('tod', name) }
  setGrade(o, sec = 0) { this.post.setGrade(o, sec) }
  setWind(dx, dz, strength, sec = 0) {
    const l = Math.hypot(dx, dz) || 1, to = { x: dx / l, z: dz / l, s: strength ?? this.wind.strength }
    if (sec <= 0) { this.wind.x = to.x; this.wind.z = to.z; this.wind.strength = to.s; this._wTo = null } else this._wTo = { a: Math.atan2(this.wind.z, this.wind.x), b: Math.atan2(to.z, to.x), s0: this.wind.strength, s1: to.s, t: 0, sec }
  }
  _updateWind(dt) {
    const w = this.wind, T = this._wTo
    if (T) { T.t = Math.min(1, T.t + dt / T.sec); const k = smooth(T.t), d = ((T.b - T.a) % 6.28319 + 9.42478) % 6.28319 - 3.14159, a = T.a + d * k; w.x = Math.cos(a); w.z = Math.sin(a); w.strength = lerp(T.s0, T.s1, k); if (T.t >= 1) this._wTo = null }
    ENV[E.wind] = w.x; ENV[E.wind + 1] = w.z; ENV[E.wind + 2] = w.strength; ENV[E.wind + 3] = (ENV[E.wind + 3] + dt * (1.2 + w.strength * 1.6)) % 6283.1853
    const D = E.drift; ENV[D] += w.x * dt; ENV[D + 1] += w.z * dt; ENV[D + 2] += w.x * w.strength * dt; ENV[D + 3] += w.z * w.strength * dt
    w.phase = ENV[E.wind + 3]; w.gust = w.strength * (0.8 + 0.45 * Math.sin(-w.phase) + 0.2 * Math.sin(this.clock.t * 0.9))
  }
  _windAt(x, z) { const w = this.wind, t = this.clock.t, g = 0.55 + 0.45 * Math.sin((x * w.x + z * w.z) * 0.32 - w.phase) + 0.28 * Math.sin((-x * w.z + z * w.x) * 0.55 + t * 0.9) + 0.12 * Math.sin(t * 3.1 + x * 1.7 + z * 2.3); return { x: w.x * w.strength * g, z: w.z * w.strength * g } }

  // ---------- 地图 ----------
  async loadMap(mod, spawnId = 'default') {
    const map = mod.default || mod, t0 = performance.now(), log = this.loadLog = {}; this.unloadMap(); const tk = this._loading = {}; try { this._mods.kit?.resetSigns?.()
    const token = this._tok = {}
    if (this.useKit && !this._mods.kit) this._mods.kit = await grab(new URL('../kit/index.js', import.meta.url).href, { must: true }).catch(e => (console.warn('[engine] kit 未就绪', e.message), {}))
    if (this.useChars && !this._mods.chars) this._mods.chars = await grab(new URL('../chars/index.js', import.meta.url).href, { must: true }).catch(e => (console.warn('[engine] chars 未就绪', e.message), {}))
    if (token !== this._tok) return // 又切了别的图
    const K = this._mods.kit; if (K?.config) { K.config.detail = this.Q.detail; if (isPhone || this.quality === 'low' || this.quality === 'mini') K.setTexSize?.(this.quality === 'mini' ? 256 : 384)
      const lo = this.quality === 'low' || this.quality === 'mini'; if (this._kq !== lo) { this._kq = lo; K.setQuality?.(lo ? 'low' : this.quality) } }
    this.map = map; this.mapId = map.id
    { const c = this.autoQ?.onMap(); if (c) this._shift(c) } this.lights.setPool(this.Q.lights)
    this.nav.reset(map.size || [40, 40], map.center); this.nav.addDynamic(this.player)
    const root = this.mapRoot = new THREE.Group(); root.name = 'map:' + map.id; this.scene.add(root)
    this.setTimeOfDay(map.tod || 'noon'); const w = map.wind || [1, 0, 0.35]; this.setWind(w[0], w[1], w[2]); this.fx.clear()
    this.cam.config({ ...map.camera, ...(map.indoor && map.camera?.vista === undefined ? { vista: 0 } : {}) })
    if (map.bounds !== null) { const b = map.bounds || { x0: this.nav.x0 + 6, x1: this.nav.x1 - 6, z0: this.nav.z0 + 3, z1: this.nav.z1 - 4 }; this.cam.setBounds(b) } else this.cam.setBounds(null)
    const ctx = this.ctx = this._ctx(map, root)
    log.pre = performance.now() - t0; await map.build?.(ctx); addSolids(this.nav, map.id); log.build = performance.now() - t0 - log.pre
    if (token !== this._tok) { this._disposeTree(root); root.removeFromParent(); return }
    // 人物网格是异步到的：等齐再亮屏，免得开场时路人一个个蹦出来（最多等 5 秒）
    await Promise.race([Promise.all([...this.npcs.values()].map(n => n.char?.ready)), new Promise(r => setTimeout(r, 5000))]).catch(() => { })
    if (token !== this._tok) { this._disposeTree(root); root.removeFromParent(); return }
    log.chars = performance.now() - t0 - log.pre - log.build
    this._scan(root); this.lod.install(root); this._built = true
    const s = map.spawns?.[spawnId] || map.spawns?.default || { x: 0, z: 0 }
    this.player.teleport(s.x, s.z, s.face ?? 's'); this.cam.follow(this.player.obj, true); this.cam.snap()
    for (const t of this.triggerList) t.inside = inRect(t, this.player.x, this.player.z) // 出生点在触发区里不算进入
    this.nav._build(); this._fresh = 3; this.step(1 / 60, false)
    const t1 = performance.now(); await this.warm(); if (token !== this._tok) return; log.warm = performance.now() - t1; log.total = performance.now() - t0
    this._loading = null; this.emit('map', map.id); return map
    } finally { if (this._loading === tk) this._loading = null }
  }
  /** 空闲时先把场景件的贴图画好、模块载好（标题页调用） */
  async prepare() { const k = this._mods.kit ||= await grab(new URL('../kit/index.js', import.meta.url).href, { must: true }); if (isPhone || this.quality === 'low' || this.quality === 'mini') k.setTexSize?.(this.quality === 'mini' ? 256 : 384); await k.prepare?.() }
  /** 标题页空闲时把最常用的几种着色器先编了（场景件、实例化件、草、石板路、角色），进第一张图时少等一两秒。chars：已载好网格的角色 id */
  async prewarm(chars = []) {
    const k = this._mods.kit, C = this._mods.chars; if (this._warm || this.lost || !k?.Clay) return; const g = this._warm = new THREE.Group() // 留着别释放：材质一销毁程序也跟着没了
    const cube = m => new k.Clay(1).box(.1, .1, .1, m ? { m } : {}).build('warm'); g.add(cube(), cube('glass'), cube('glow'), k.instanced(() => cube(), [{ x: 0 }, { x: 1 }]))
    g.add(env.makePath({ points: [[0, 0], [1, 0]], height: () => 0, surface: false }), env.makeGrass({ area: { x: 0, z: 0, w: 2, d: 2 }, y: () => 0, flowers: {} }))
    for (const id of chars) { try { const c = C?.createChar(id); if (c) { await c.ready; g.add(c.obj); markActor(c.obj) } } catch { } }
    const r = this.renderer; try { r.setRenderTarget(this.post.rts.main); const p = r.compileAsync(g, this.camera, this.scene); r.setRenderTarget(null); await p } catch (e) { r.setRenderTarget(null); console.warn('[engine] 预热', e) }
  }
  /** 黑场里先把着色器编好（驱动支持的话在别的线程编）、贴图传好，亮屏第一帧不卡。最多等 6 秒 */
  async warm() {
    if (this.lost || this.noWarm) return; const r = this.renderer
    try { r.setRenderTarget(this.post.rts.main); const p = r.compileAsync(this.scene, this.camera); r.setRenderTarget(null); await Promise.race([p, new Promise(f => setTimeout(f, 6000))]) } catch (e) { console.warn('[engine] 预编译', e) }
    if (this.map) this._dryRun()
    if (this.map && this.running) { this.step(1 / 60); await new Promise(f => requestAnimationFrame(f)) } this._last = 0; this.autoQ?.hold(60)
  }
  /** 黑场里把整张图不剔除地画一遍：镜头外的东西也把着色器、网格、影子版本备齐，走过去时不用现编（手机上每编一个能卡一两百毫秒） */
  _dryRun() {
    const w = new THREE.Mesh(new THREE.BoxGeometry(.01, .01, .01), this._warm ||= new THREE.MeshStandardMaterial({ shadowSide: THREE.DoubleSide })); w.castShadow = w.receiveShadow = true; w.layers.enableAll(); this.scene.add(w)   // 有的小件是进图以后才摆上的，素面网格的影子版本也先编好
    const L = [], H = []; this.scene.traverse(o => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; L.push(o) } }); this.mapRoot?.traverse(o => { if (!o.visible && !o.userData.proxyOf) { o.visible = true; H.push(o) } })   // 先藏着、演到才露面的也算
    const occ = this._occ || [], swap = on => { for (const o of occ) if (o.a >= 1) for (const q of o.mats || []) q.m.material = on ? q.cl : q.org }   // 挡住主角时会换成半透明的那套材质，也先编好
    try { this._fresh = Math.max(1, this._fresh); this.render(); if (occ.length) { occ.forEach(o => this._occMats(o)); swap(true); this._fresh = 1; this.render() } } catch (e) { console.warn('[engine] 预画', e) } finally { swap(false); w.removeFromParent(); w.geometry.dispose(); for (const o of L) o.frustumCulled = true; for (const o of H) o.visible = false; this._fresh = 3 }
  }
  unloadMap() {
    this._tok = null; this._built = false; if (!this.map && !this.mapRoot) return
    this.setBattleStage(false); this.player.stop(); if (this.player.hold) this.player.unhold()
    for (const n of this.npcs.values()) { n.stop(); n.obj.removeFromParent(); this._disposeChar(n) } for (const e of this.enemies.values()) { e.stop(); e.obj.removeFromParent(); this._disposeChar(e) }
    this.npcs.clear(); this.enemies.clear(); this.interactables.length = 0; this.triggerList.length = 0; this._setNear(null); this._pending = null
    this._ctxUps?.forEach(f => this._ups.delete(f)); this._ctxUps = null; this._objUps.length = 0; this._occ = []; this.lights.clearLamps(); this.fx.clear(); this.lod.clear()
    if (this.mapRoot) { this._disposeTree(this.mapRoot); this.mapRoot.removeFromParent() }
    this._water = null; this._refl?.dispose(); this._refl = null; this.mapRoot = null; const id = this.map?.id; this.map = null; this.ctx = null; this.nav.reset(); this.nav.addDynamic(this.player); this.emit('unmap', id)
  }
  _disposeChar(a) { a.char?.dispose ? a.char.dispose() : this._disposeTree(a.obj) }
  _disposeTree(root) {
    const T = new Set()
    root.traverse(o => {
      o.userData.dispose?.(); if (o.geometry && !o.geometry.userData?.shared) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose()
      for (const m of [].concat(o.material || [])) { for (const k in m) { const v = m[k]; if (v?.isTexture && !v.userData?.shared) T.add(v) } for (const k in m.uniforms || {}) { const v = m.uniforms[k]?.value; if (v?.isCanvasTexture && !v.userData?.shared) T.add(v) } if (!m.userData?.shared) m.dispose() }
    }); T.forEach(t => t.dispose())
  }
  /** 收集动画件、灯、水、反射层。运行时后加的物件用 ctx.add 会自动走这里 */
  _scan(root) {
    root.traverse(o => {
      const u = o.userData; if (u._scanned) return; u._scanned = true
      if (u.update) this._objUps.push(o)
      if (u.lights) for (const l of u.lights) this.lights.addLamp(l, o)
      if (u.water) this._water = o
      if (u.noReflect || u.sky) o.layers.set(1)
      if (u.quality) u.quality(this.Q.grass)
    })
  }
  _ctx(map, root) {
    const eng = this, ups = this._ctxUps = [], seed = map.seed ?? [...(map.id || 'm')].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)
    const place = (obj, x, z, rot, sc, o) => { obj.position.set(x, (o.y ?? 0) + (o.y === undefined || o.ground ? eng.nav.heightAt(x, z) : 0), z); if (rot) obj.rotation.y = rot; if (sc !== 1) typeof sc === 'number' ? obj.scale.multiplyScalar(sc) : obj.scale.multiply(new THREE.Vector3(...sc)) }
    const ctx = {
      THREE, eng, scene: root, kit: this._mods.kit || {}, env, rng: rngOf(seed),
      /** add(obj, x, z, rotY=0, scale=1, {y, collide=true, occluder=false, shadow}) 自动贴地、登记碰撞/灯/动画；返回 obj */
      add(obj, x = 0, z = 0, rot = 0, sc = 1, o = {}) {
        place(obj, x, z, rot, sc, o); (o.parent || root).add(obj); obj.updateMatrixWorld(true)
        if (o.collide !== false && obj.userData.colliders) { const k = typeof sc === 'number' ? sc : sc[0], c = Math.cos(rot), s = Math.sin(rot); obj.userData._rm = obj.userData.colliders.map(q => { const lx = (q.x || 0) * k, lz = (q.z || 0) * k; return eng.nav.addCollider({ ...q, x: x + lx * c + lz * s, z: z - lx * s + lz * c, w: (q.w || 0) * k, d: (q.d || 0) * k, r: (q.r || 0) * k, rot: (q.rot || 0) + rot }) }) }
        if (o.occluder || obj.userData.occluder) eng.addOccluder(obj)
        eng._scan(obj); if (eng._built) eng.lod.install(obj); return obj
      },
      remove(obj) { eng.lod.forget(obj); obj.userData._rm?.forEach(f => f()); eng._objUps = eng._objUps.filter(q => { let p = q; while (p) { if (p === obj) return false; p = p.parent } return true }); eng.lights.lamps = eng.lights.lamps.filter(l => { let p = l.obj; while (p) { if (p === obj) return false; p = p.parent } return true }); obj.removeFromParent() },
      collider: (c, z, w, d, rot) => eng.nav.addCollider(typeof c === 'object' ? c : { type: 'box', x: c, z, w, d, rot }),
      wall: (x0, z0, x1, z1, t = 0.3) => eng.nav.addCollider({ type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: Math.hypot(x1 - x0, z1 - z0) + t, d: t, rot: -Math.atan2(z1 - z0, x1 - x0) }),
      height: fn => { eng.nav.base = fn; eng.nav.dirty = true }, heightAt: (x, z) => eng.nav.heightAt(x, z),
      walkable: fn => { eng.nav.mask = fn; eng.nav.dirty = true },
      platform: p => eng.nav.addPlatform(p),
      lamp: l => eng.lights.addLamp(l),
      npc: o => eng.addNpc(o), enemy: o => eng.addEnemy(o),
      interact: o => eng.addInteract({ kind: 'thing', r: 1.1, ...o }),
      trigger: o => { const t = { once: false, ...o, w: o.w || 2, d: o.d || 2 }; eng.triggerList.push(t); return () => { const i = eng.triggerList.indexOf(t); if (i >= 0) eng.triggerList.splice(i, 1) } },
      bench: o => eng.addInteract({ kind: 'bench', r: 1.3, label: '坐一会儿', ...o }),
      onUpdate: fn => { ups.push(fn); return eng.onUpdate(fn) },
    }
    return ctx
  }
  addNpc(o) {
    const make = this._mods.chars?.createChar; let char = typeof o.char === 'object' && o.char?.obj ? o.char : null
    if (!char) { try { char = make ? make(o.char || o.id, o.opts || (o.variant ? { variant: o.variant } : undefined)) : placeholderChar(o.color) } catch (e) { console.warn('[engine] 角色创建失败', o.char, e.message); char = placeholderChar(o.color) } }
    const a = new Actor(this, char, { r: 0.32, ...o, id: o.id }); a.name = o.name; if (o.expr) char.face?.(o.expr)
    this.npcs.set(o.id, a); this.actorRoot.add(a.obj); this.nav.addDynamic(a)
    if (o.talk !== false) a.it = this.addInteract({ id: o.id, kind: 'npc', label: o.label || o.name || '', r: o.talkR || 1.35, npc: a })
    a.remove = () => { a.stop(); if (a.visible !== false && a.obj.parent) (this._gone ||= {})[o.id] = { x: a.x, z: a.z, a: a.angle }; a.obj.removeFromParent(); this.npcs.delete(o.id); this.nav.dyn.delete(a); if (a.it) a.it.remove() }
    return a
  }
  addEnemy(o) {
    let char = o.char?.obj ? o.char : null
    if (!char && typeof o.char === 'string' && this._mods.chars?.createChar) char = this._mods.chars.createChar(o.char)
    if (!char) char = o.obj ? { obj: o.obj, play() { }, update: o.obj.userData.update ? undefined : () => { } } : placeholderChar('#8a2f22')
    const e = new Enemy(this, char, o); this.enemies.set(o.id, e); this.actorRoot.add(e.obj); if (o.obj) this._scan(o.obj)
    e.remove = () => { e.alive = false; e.obj.removeFromParent(); this.enemies.delete(o.id) }
    return e
  }
  addInteract(it) { it.on = it.on !== false; it.remove = () => { const i = this.interactables.indexOf(it); if (i >= 0) this.interactables.splice(i, 1); if (this.near === it) this._setNear(null) }; it.pos = () => it.npc ? it.npc : it.obj ? it.obj.position : it; this.interactables.push(it); return it }
  _triggers() {
    if (this._loading) return                                    // 新图还在搭，主角坐标是上一张图的：别拿它去踩新图的触发区
    const p = this.player
    for (const t of [...this.triggerList]) { const i = inRect(t, p.x, p.z); if (i !== !!t.inside) { t.inside = i; this.emit(i ? 'trigger' : 'triggerExit', t.id); if (i && t.once) this.triggerList.splice(this.triggerList.indexOf(t), 1) } }
    // 最近的可互动物；面朝的优先；当前的有一点粘性，提示不闪
    let best = null, bs = 1e9
    if (p.enabled) for (const it of this.interactables) {
      if (!it.on || (it.npc && !it.npc.visible)) continue; const q = it.pos(), dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), R = it.r + (it === this.near ? 0.25 : 0); if (d > R) continue
      const s = d - 0.45 * ((dx * Math.sin(p.angle) + dz * Math.cos(p.angle)) / (d || 1)) - (it === this.near ? 0.2 : 0); if (s < bs) { bs = s; best = it }
    }
    this._setNear(best)
  }
  _setNear(it) { if (this.near !== it) { this.near = it; this.emit('near', it) } }

  // ---------- 点地 ----------
  _tapWorld(x, y, hold) {
    const p = this.player; if (!p.enabled || this.paused || this.stage || !this.map) return
    if (!hold) { // 点到人/物：走过去并自动互动
      let hit = null, hd = 46
      for (const it of this.interactables) { if (!it.on) continue; const q = it.pos(), s = this.project({ x: q.x, y: this.nav.heightAt(q.x, q.z) + (it.npc ? 0.8 : it.h ?? 0.4), z: q.z }); if (!s.visible) continue; const d = Math.hypot(s.x - x, s.y - y); if (d < hd) { hd = d; hit = it } }
      if (hit && hd > 24 && !hit.npc) { const g = this.pick(x, y), q = hit.pos(); if (g && Math.hypot(g.x - q.x, g.z - q.z) > hit.r + .3) hit = null }   // 点的是旁边的空地，不是它
      if (hit) {
        const q = hit.pos(); if (hit === this.near) { p.stop(); p.lookAt(q); return this.input.emit('interact', hit) }
        const d = Math.hypot(q.x - p.x, q.z - p.z), k = Math.max(0, d - hit.r * 0.72) / d; this._pending = hit
        const go = hit.npc || hit.stop !== undefined ? { x: p.x + (q.x - p.x) * k, z: p.z + (q.z - p.z) * k } : q
        p.moveTo(go.x, go.z, { run: d > 6 }).then(() => { if (this._pending !== hit) return; this._pending = null; const a = hit.pos(); if (Math.hypot(a.x - p.x, a.z - p.z) < hit.r + 0.35) { p.lookAt(a); this._setNear(hit); this.input.emit('interact', hit) } }); return
      }
    }
    const g = this.pick(x, y); if (!g) return; this._pending = null
    if (hold && Math.hypot(g.x - p.x, g.z - p.z) < 0.5) return
    p.moveTo(g.x, g.z, { run: Math.hypot(g.x - p.x, g.z - p.z) > 6.5 }); if (!hold) this.fx.marker(g.x, g.z)
  }
  /** 屏幕 CSS 坐标（相对画布左上）→ 地面点 {x,y,z} 或 null */
  pick(sx, sy) {
    const c = this.camera, o = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld), d = new THREE.Vector3(sx / this.w * 2 - 1, 1 - sy / this.h * 2, 0.5).unproject(c).sub(o).normalize(), v = new THREE.Vector3()
    const f = t => { v.copy(d).multiplyScalar(t).add(o); unbend(v); return v.y - Math.max(this.nav.heightAt(v.x, v.z), this.nav.waterLevel) }
    let a = 1; for (let t = 1.5; t < 90; t += 0.35) { if (f(t) < 0) { let b = t; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; f(m) < 0 ? b = m : a = m } f(b); return { x: v.x, y: v.y, z: v.z } } a = t } return null
  }
  /** 世界点 → 画布 CSS 坐标 */
  project(p) { const v = bend(new THREE.Vector3(p.x, p.y ?? 0, p.z)).project(this.camera); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, visible: v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 } }

  /** 这个点是不是一张椅子（发呆点、歇脚凳） */
  seatNear(x, z, r = .75) { for (const i of this.interactables) if (i.kind === 'bench' || i.id === 'sit') { const q = i.pos(); if (Math.hypot(q.x - x, q.z - z) < r && i.anim !== 'sitGround' && !i.open) return { x, z, face: i.face ?? 'n' } } return null }

  pauseWorld(b) { this.paused = !!b; if (b) this.player.stop() }
  /** 发呆点：走过去坐下，镜头慢慢拉远。返回 stand()（站起来） */
  async sit(b, { time = 6 } = {}) {
    const p = this.player; p.enabled = false
    const flat = b.anim === 'sitGround' || b.open; if (flat) await p.moveTo(b.x, b.z, { direct: Math.hypot(p.x - b.x, p.z - b.z) < 2 }); else await p.seatAt(b); p.x = b.x; p.z = b.z; p.yOff = b.y || 0; p.face(b.face ?? 'n'); p.play(b.anim || 'sit', { loop: true })
    if (b.view?.x !== undefined) this.cam.focus(b.view, { dist: b.view.dist, pitch: b.view.pitch, horizon: b.view.horizon, time }); this.cam.pullBack(b.view?.pull ?? 1, time)
    return async () => { const L = flat ? [] : offSeat(this.nav, b); p.unhold(); p.yOff = 0; const cam = this.cam.release(1.6); p._seat = null
      for (const q of L) await Promise.race([p.moveTo(q.x, q.z, { direct: true, speed: 1.9 }), new Promise(r => setTimeout(r, 2500))]); p.stop(); p.enabled = true; await cam }
  }

  /** 战斗舞台：藏起地图，给一块干净场地。setBattleStage(true,{tod}) → THREE.Group（往里加东西）；setBattleStage(false) 恢复 */
  setBattleStage(on, o = {}) {
    if (on && !this.stage) {
      const g = this.stage = new THREE.Group(); g.name = 'battleStage'; this.scene.add(g); if (this.mapRoot) this.mapRoot.visible = false; this.actorRoot.visible = false; this.blobs.visible = false; this.lights.lampsKeep = this.lights.lamps; this.lights.lamps = []
      this._stage = { tod: this.lights.name, cur: this.lights.to || this.lights.cur, cam: { ...this.cam.base }, foc: this.cam.foc, tgt: this.cam.target, bounds: this.cam.bounds, input: this.input.enabled }
      this.input.enabled = false; this.cam.setBounds(null); this.cam.target = { x: 0, y: 0, z: 0 }; this.cam.foc = null; this.cam.tw = null; if (o.camera) this.cam.config(o.camera); this.cam.snap(); if (o.tod) this.setTimeOfDay(o.tod)
      return g
    }
    if (!on && this.stage) {
      this._disposeTree(this.stage); this.stage.removeFromParent(); this.stage = null; const s = this._stage; if (this.mapRoot) this.mapRoot.visible = true; this.actorRoot.visible = true; this.blobs.visible = true; this.lights.lamps = this.lights.lampsKeep
      this.lights.cur = s.cur; this.lights.to = null; this.lights.name = s.tod; this.cam.base = s.cam; this.cam.foc = s.foc; this.cam.target = s.tgt; this.cam.bounds = s.bounds; this.cam.snap(); this.input.enabled = s.input
      const c = this._late; this._late = null; if (c && this.auto) this._shift(this.autoQ?.cur || c)
    }
    return this.stage
  }

  // ---------- 遮挡淡出 ----------
  /** 登记可能挡住主角的物件（主角南边的屋顶、树冠）：挡住时变半透明 */
  addOccluder(obj) { obj.updateMatrixWorld(true); (this._occ ??= []).push({ obj, box: new THREE.Box3().setFromObject(obj), a: 1 }) }
  _occMats(o) { if (o.mats) return; o.mats = []; o.obj.traverse(m => { if (m.isMesh) { const org = m.material, cl = [].concat(org).map(q => { const n = q.clone(); n.onBeforeCompile = q.onBeforeCompile; n.customProgramCacheKey = q.customProgramCacheKey; n.transparent = true; n.userData.o = q.opacity; return n }); o.mats.push({ m, org, cl: Array.isArray(org) ? cl : cl[0] }) } }) }
  _occluders(dt) {
    if (!this._occ?.length) return; const c = this.camera.position, p = this.player.pos, ray = this._ray ??= new THREE.Ray(), h = this._hv ??= new THREE.Vector3()
    ray.origin.set(p.x, p.y + 0.9, p.z); ray.direction.copy(c).sub(ray.origin).normalize()
    for (const o of this._occ) {
      const want = (o.box.min.z + o.box.max.z) / 2 > p.z && ray.intersectBox(o.box, h) ? 0.22 : 1; if (o.a === want) continue
      o.a = Math.abs(o.a - want) < 0.02 ? want : damp(o.a, want, 9, dt)
      this._occMats(o)
      for (const q of o.mats) { q.m.material = o.a >= 1 ? q.org : q.cl; for (const n of [].concat(q.cl)) n.opacity = n.userData.o * o.a }
    }
  }
  // ---------- 脚底接触阴影 ----------
  _makeBlobs() {
    const N = 64, m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { k: { value: this.noShadow ? 1.5 : 1 } },
      vertexShader: '#include <common>\nvarying vec2 vP; void main(){ vP=position.xz; vec3 transformed=position;\n#include <project_vertex>\n}',
      fragmentShader: 'uniform float k; varying vec2 vP; void main(){ float r=length(vP); gl_FragColor=vec4(.03,.03,.07,.5*k*pow(max(0.,1.-r),1.5)); }',
    }), g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), b = new THREE.InstancedMesh(g, m, N); b.frustumCulled = false; b.renderOrder = 5; b.name = 'blobs'; b.layers.set(1); return b
  }
  _blobs() {
    const b = this.blobs, M = this._bm ??= new THREE.Matrix4(); let n = 0
    const put = a => { if (n < 64 && a.visible && a.blob && a.obj.visible) { const s = a.blob; M.makeScale(s, 1, s); M.setPosition(a.x, a.obj.position.y - a.yOff + 0.025, a.z); b.setMatrixAt(n++, M) } }
    put(this.player); this.followers.list.forEach(put); this.npcs.forEach(put); this.enemies.forEach(put); b.count = n; b.instanceMatrix.needsUpdate = true
  }
  /** 上一帧按通道拆开的三角/draw call（性能面板、tools/perf 用） */
  passStats() { const i = this.renderer.info.render, P = this._ps, r = P.refl, h = P.shadow, p = P.post; return { tris: i.triangles, calls: i.calls, shadow: h[0], refl: r[0], post: p[0], main: i.triangles - h[0] - r[0] - p[0], cShadow: h[1], cRefl: r[1], cPost: p[1], cMain: i.calls - h[1] - r[1] - p[1] } }
  stats() { const i = this.renderer.info; return { calls: i.render.calls, tris: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, programs: i.programs?.length, quality: this.quality, pr: this.pixelRatio } }
  dispose() { this.stop(); this.unloadMap(); this.input.dispose(); this._ro?.disconnect(); document.removeEventListener('visibilitychange', this._vis); this.canvas.removeEventListener('webglcontextlost', this._lostFn); this.canvas.removeEventListener('webglcontextrestored', this._backFn); this.post.dispose(); this.renderer.dispose() }
}
const inRect = (t, x, z) => Math.abs(x - t.x) < t.w / 2 && Math.abs(z - t.z) < t.d / 2

export async function createEngine(o) { const e = new Engine(o); if (!e.player.char) e.player.setModel(placeholderChar('#4a5058')); return e }
export { faceAngle }
