// 战斗舞台：我方右、敌方左，侧前视固定机位。只管演，不管算；事件由 index.js 喂进来。
// 时间全走自己的钟（speed 倍速 + 顿帧），所以快进、截图模式都一致。
import * as THREE from 'three'
import { Foe, foeCanvas } from './foe.js'
import { BattleFx } from './fx.js'
import { COL, THEME, groundCanvas, flatCanvas, prop } from './props.js'

// 舞台的地和三层景片：只留最近一个主题的，同一处连着打不用重画重传
let stageT = null
const stTex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.shared = true; return t }
function stageTex(theme, i) { if (stageT?.theme !== theme) { stageT?.t.forEach(t => t?.dispose()); stageT = { theme, t: [] } } if (!stageT.t[i]) { const t = stageT.t[i] = stTex(i === 3 ? groundCanvas(theme) : flatCanvas(theme, i)); if (i === 3) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(2, 2) } } return stageT.t[i] } // 环绕方式要在上传前定好
/** 进场前一帧备一张 */
export async function warmStage(renderer, theme, frame) { theme = THEME[theme] ? theme : '风'; for (let i = 0; i < 4; i++) { const t = stageTex(theme, i); if (t.userData.up) continue; await frame(); renderer.initTexture(t); t.userData.up = 1; await frame() } }

const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const EASE = { io: t => t * t * (3 - 2 * t), out: t => 1 - (1 - t) ** 3, in: t => t * t * t, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, lin: t => t }
const LIT = { light: [214, 40], lightInt: 3.5, hemiInt: 1.9, exposure: 1.12, saturation: 1.06, contrast: 1.03, vignette: .12, fogDen: 0 }
const TOD = { // 纸境的光：在引擎 paper 预设上少压一点版画滤镜，让角色和纸怪都清楚
  风: { base: 'paper:风', paper: .2, ...LIT }, 花: { base: 'paper:花', paper: .2, ...LIT }, 雪: { base: 'paper:雪', paper: .16, ...LIT }, 梦: { base: 'paper:风', paper: .22, ...LIT, hemiSky: '#efe2ff' },
  月: { base: 'paper:月', paper: .12, ...LIT, lightInt: 2.9, hemiInt: 1.7, lightCol: '#dfe8ff', exposure: 1.05 }, 海: { base: 'paper:月', paper: .12, ...LIT, lightInt: 2.8, hemiInt: 1.7, lightCol: '#d8f0ff', hemiSky: '#9fd0dc', exposure: 1.05 },
}

export class BattleView {
  constructor(eng, { theme = '风', chars, sfx = () => { }, settings = {} }) {
    this.eng = eng; this.theme = THEME[theme] ? theme : '风'; this.charsMod = chars; this.sfx = sfx; this.settings = settings
    this.speed = 1; this.tempo = 1.15; this.rush = false; this.kick = 0; this.stop = 0; this._camOrder = eng.camera.rotation.order; this.tw = new Set(); this.t = 0; this.actors = new Map(); this.push = { x: 0, y: 0, z: 0, k: 0 }; this.trash = []
    const g = this.root = eng.setBattleStage(true, { tod: TOD[this.theme] }); this.fx = new BattleFx(); g.add(this.fx.mesh)
    this._savedWind = { ...eng.wind }; eng.setWind(this.theme === '风' ? -1 : 1, .1, .35)
    this._stage(); this.off = eng.onUpdate(dt => this.update(dt)); this._layout(); eng.cam._apply = dt => this._camera(dt) // 战斗期间镜头由这里接管
  }
  _stage() {
    const mk = (t, w, h, o = {}) => { const m = o.lit ? new THREE.MeshLambertMaterial({ map: t }) : new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, fog: false }); if (!o.lit) m.color.setScalar(1.12); const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); this.root.add(x); return x }
    const f = mk(stageTex(this.theme, 3), 30, 30, { lit: true }); f.rotation.x = -Math.PI / 2; f.position.z = -3; f.receiveShadow = true
    this.flats = [2, 1, 0].map((i, n) => { const x = mk(stageTex(this.theme, i), [34, 26, 22][n], [7.6, 3.6, 2.9][n]); x.position.set([1, -2, 2][n], [1.9, 1.5, 1.05][n], [-15.5, -11, -7.9][n]); x.userData.k = n; return x })
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshBasicMaterial({ color: THEME[this.theme].sky, fog: false })); sky.material.color.multiplyScalar(THEME[this.theme].night ? 1 : 1.3); sky.position.set(0, 8, -19); this.root.add(sky)
    this.blobs = []
  }
  // ───── 镜头 ─────
  _layout() {
    const w = this.eng.w, h = this.eng.h; this.tall = h > w * 1.05; this.w = w; this.H = h
    // 舞台要落在 UI 让出来的区域里：横屏偏上，竖屏在上半截
    const low = h < 460; this.low = low; this.view = this.tall ? { need: 5.35 * clamp(w / Math.max(200, h - 500), 1, 1.28), fov: 34, pitch: 32, shift: 119, y: .9, yaw: .07 } : { need: low ? 8.9 : 8.3, fov: 31, pitch: 12.5, shift: h * (low ? .12 : .1), y: 1.12, yaw: .17 }
    for (const a of this.actors.values()) if (a.slot) this._seat(a, a.slot, true)
  }
  _camera(dt) {
    const e = this.eng, cam = e.camera, v = this.view, D = Math.PI / 180, p = this.push, a = e.w / e.h; if (e.w !== this.w || e.h !== this.H) this._layout()
    cam.fov = v.fov; cam.aspect = a; const half = Math.tan(v.fov * D / 2) * a, dist = (v.need / 2 / half + 1.2) * (1 - p.k * .16 - this.kick), el = v.pitch * D, calm = this.settings.reduceMotion ? 0 : 1, yaw = v.yaw + Math.sin(this.t * .23) * .014 * calm
    const tx = p.x * p.k * (this.tall ? .12 : .42), ty = v.y + (p.y || 0) * p.k * .3, tz = -.4; cam.rotation.order = 'YXZ'; cam.position.set(tx + Math.sin(yaw) * Math.cos(el) * dist, ty + Math.sin(el) * dist + Math.sin(this.t * .41) * .025 * calm, tz + Math.cos(yaw) * Math.cos(el) * dist); cam.rotation.set(-el, yaw, 0)
    cam.setViewOffset(e.w, e.h, 0, v.shift, e.w, e.h); cam.updateMatrixWorld(); const E = e.cam; E.focusDist = dist; E.fogScale = 1; Object.assign(E.cur, { x: tx, y: 0, z: tz }); this.dist = dist; this.px = e.w / (2 * half * dist) // 每米多少像素
    this.clearBend()
    const sh = e.post.shake; if (E.shakeT > 0 && this.settings.shake !== false) { E.shakeT -= dt; const k = E.shakePx * Math.max(0, E.shakeT / E.shakeDur) * e.pixelRatio; sh[0] = Math.sin(E.shakeT * 190) * k; sh[1] = Math.cos(E.shakeT * 150) * k * .6 } else sh[0] = sh[1] = 0
  }
  /** 关掉引擎的「地平线弯曲」：战斗舞台是平的 */
  clearBend() { if (!this._env) { this._env = 1; import('../engine/globals.js').then(m => { this._ENV = m.ENV }).catch(() => { }) } if (this._ENV) { this._ENV[2] = 0; this._ENV[0] = -9999 } }
  /** 轻推到某人身上；k=0..1 */
  focus(uid, k = .5, sec = .35) { const a = this.actors.get(uid), p = this.push, f = { ...p }, to = a ? { x: a.obj.position.x, y: 0, k } : { x: 0, y: 0, k: 0 }; if (this.settings.reduceMotion) to.k *= .3; this._foc?.kill(); this._foc = this.tween(sec, t => { p.x = lerp(f.x, to.x, t); p.k = lerp(f.k, to.k, t) }, 'io') }
  // ───── 时间 ─────
  tween(sec, fn, ease = 'io') { let done; const p = new Promise(r => { done = r }); const o = { t: 0, sec: Math.max(sec, .001), fn, e: EASE[ease], done }; p.kill = () => { this.tw.delete(o); done() }; this.tw.add(o); fn(0); return p }
  wait(sec) { return this.tween(sec, () => { }) }
  hitstop(ms) { this.stop = Math.max(this.stop, ms / 1000) }
  update(dt) {
    if (this.stop > 0) { this.stop -= dt; dt = dt * .04 } dt *= this.speed * (this.rush ? 4 : this.tempo); this.t += dt; this.kick *= Math.exp(-dt * 13)
    for (const o of [...this.tw]) { o.t = Math.min(1, o.t + dt / o.sec); o.fn(o.e(o.t)); if (o.t >= 1) { this.tw.delete(o); o.done() } }
    for (const a of this.actors.values()) { a.char?.update?.(dt); if (a.foe) { a.foe.update(dt); const c = a.foe.card, m = a.menace || 0, w = this.t * (1.7 + a.slot.i * .23) + a.slot.i * 1.9, still = a.loose || a.gone || this.settings.reduceMotion; c.position.y = still ? 0 : Math.abs(Math.sin(w)) * .05; c.rotation.z = still ? 0 : Math.sin(w) * .022 + (m ? Math.sin(this.t * 34) * .018 * m : 0); c.position.x = !still && m ? Math.sin(this.t * 41) * .02 * m : 0 } if (a.blob) { a.blob.position.set(a.obj.position.x, .02, a.obj.position.z + .02); const s = a.br * (1 - clamp(a.obj.position.y * .3, 0, .7)); a.blob.scale.set(s, s * .55, s) } }
    this._ambient(dt); this.fx.update(dt)
  }
  _ambient(dt) { // 舞台上一直飘着点什么
    if (this.settings.reduceMotion) return; this._amb = (this._amb || 0) - dt; if (this._amb > 0) return; this._amb = .22 + Math.random() * .25; const x = (Math.random() - .5) * 12, m = { 风: ['leaf', '#7a8a5a', -1.4], 花: ['petal', '#d8705c', .6], 雪: ['snow', '#ffffff', -.3], 月: ['star', '#f0d890', .1], 海: ['ring', '#d8f0ee', .1], 梦: ['scrap', '#f6f0e4', .4] }[this.theme], up = ['月', '海'].includes(this.theme)
    this.fx.add({ kind: m[0], color: m[1], x: x - m[2] * 2, y: up ? .2 : 4.4, z: -4 + Math.random() * 4, vx: m[2], vy: up ? .35 : -.75, size: up ? .07 : .15, life: 5, rot: Math.random() * 6, vr: 1.4, g: 0, alpha: .8 })
  }
  // ───── 角色 / 纸怪 ─────
  _blob(r) { const m = new THREE.Mesh(this._bg ||= new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), this._bm ||= new THREE.MeshBasicMaterial({ color: '#1a1a26', transparent: true, opacity: .26, depthWrite: false })); m.renderOrder = 2; this.root.add(m); m.scale.setScalar(r); return m }
  addHero(u, i, n) {
    let c = null; try { c = this.charsMod?.createChar(u.id, u.id === 'zhouyi' ? { variant: this.settings.variant || 'postbag' } : {}) } catch (e) { console.warn('[battle] 角色未就绪', u.id, e.message) }
    if (!c) c = stub(u.id); const a = { uid: u.uid, side: 'p', id: u.id, char: c, obj: c.obj, br: .42, height: 1.55, h: 1.5 }; a.blob = this._blob(.42); this.root.add(c.obj); this.actors.set(u.uid, a); this._seat(a, { i, n }, true); c.obj.rotation.y = -.72 - i * .05; c.restClip = 'battle'; c.play('battle', { loop: true }); return a
  }
  addFoe(u, i, n) {
    const f = new Foe(u.id, { h: u.boss ? 2.75 : u.def.clone ? 2.1 : 1.95, maxW: u.boss ? 3.1 : this.tall ? 2.2 : [3, 2.6, 1.95, 1.62][Math.min(3, n - 1)] }), a = { uid: u.uid, side: 'e', id: u.id, foe: f, obj: f.obj, br: f.w * .4, h: f.h, boss: u.boss, clone: u.clone || u.def.clone }; a.blob = this._blob(a.br); this.root.add(f.obj); this.actors.set(u.uid, a); this._seat(a, { i, n }, true); return a
  }
  _seat(a, slot, snap) {
    a.slot = slot; const { i, n } = slot; let x, z, s = 1
    if (a.side === 'p') { const T = this.tall ? [[1.25, .9], [1.95, 2.55], [1.95, -.85]] : [[1.45, .3], [2.95, .95], [2.3, -1.5]]; s = this.tall ? 1 : 1.18; [x, z] = n === 1 ? (this.tall ? [1.45, 1.1] : [2, .35]) : T[i] }
    else {
      const T = this.tall ? { 1: [[-1.05, a.boss ? -.3 : .3]], 2: [[-1.6, 1.5], [-.35, -1.35]], 3: [[-1.7, 2.55], [-.3, .3], [-1.7, -2.3]], 4: [[-1.68, 2.85], [-.2, 1.05], [-1.72, -1.6], [-.22, -3.75]] }
        : { 1: [[a.boss && this.low ? -1.35 : -2.05, a.boss ? -.7 : -.2]], 2: [[-3.05, .3], [-1.15, -1.05]], 3: [[-3.6, .35], [-2.05, -.95], [-.45, -2.1]], 4: [[-4, .6], [-3.65, -2.3], [-1.2, .55], [-.5, -2.2]] }; [x, z] = T[clamp(n, 1, 4)][Math.min(i, clamp(n, 1, 4) - 1)]
      const fan = a.clone && a.id !== 'baokuan_fen' ? .7 : 1, small = fan * (n > 3 ? (this.tall ? .72 : .8) : this.tall ? .84 : 1); s = small; if (this.tall && n === 1) s = a.boss ? .97 : 1.15; if (a.boss && n > 1) { const c = a.id === 'baokuan' && [...this.actors.values()].find(q => q.clone && !q.gone); s = c ? c.h * small / a.h : s * .82 } // 混进分身里就一样大
    }
    a.home = { x, z, s }; if (snap) { a.obj.position.set(x, 0, z); a.obj.scale.setScalar(s) } else { const p = { x: a.obj.position.x, z: a.obj.position.z, s: a.obj.scale.x }; this.tween(.45, t => { a.obj.position.set(lerp(p.x, x, t), Math.sin(t * 3.14) * .3, lerp(p.z, z, t)); a.obj.scale.setScalar(lerp(p.s, s, t)) }) }
  }
  reseat(uids) { uids.forEach((id, i) => { const a = this.actors.get(id); if (a) this._seat(a, { i, n: uids.length }) }) }
  /** 头顶/身体中点（世界坐标） */
  point(uid, k = .55) { const a = this.actors.get(uid); if (!a) return new THREE.Vector3(0, 1, 0); const p = a.obj.position, s = a.obj.scale.x; return new THREE.Vector3(p.x, p.y + a.h * s * k, p.z) }
  screen(uid, k) { const v = this._v ||= new THREE.Vector3(); v.copy(this.point(uid, k)).project(this.eng.camera); return { x: (v.x + 1) / 2 * this.eng.w, y: (1 - v.y) / 2 * this.eng.h } }
  /** 点到了谁（屏幕坐标） */
  hitTest(x, y, side) { let best = null, bd = 1e9; for (const a of this.actors.values()) { if ((side && a.side !== side) || a.gone) continue; const p = this.screen(a.uid, .5), top = this.screen(a.uid, 1), r = Math.max(44, Math.abs(p.y - top.y) * 1.05), d = Math.hypot(p.x - x, p.y - y); if (d < r && d < bd) { bd = d; best = a.uid } } return best }

  // ───── 动作 ─────
  async lunge(uid, tuid, sec = .26, gap = 1.25) { // 冲到对方跟前
    const a = this.actors.get(uid), b = this.actors.get(tuid), p = a.obj.position, dir = a.side === 'p' ? 1 : -1, x = b.obj.position.x + dir * gap * (a.boss || b.boss ? 1.25 : 1), z = b.obj.position.z + .25, o = { x: p.x, z: p.z }; a.char?.play('run', { loop: true, fade: .08 })
    await this.tween(sec, t => { p.x = lerp(o.x, x, t); p.z = lerp(o.z, z, t); if (a.foe) p.y = Math.sin(t * 3.14) * .5 }, 'io')
  }
  async home(uid, sec = .3) { const a = this.actors.get(uid); if (!a || a.gone) return; const p = a.obj.position, o = { x: p.x, y: p.y, z: p.z }, h = a.home; if (Math.hypot(o.x - h.x, o.z - h.z) < .05) { p.y = 0; return } await this.tween(sec, t => { p.x = lerp(o.x, h.x, t); p.z = lerp(o.z, h.z, t); p.y = Math.sin(t * 3.14) * .35 + o.y * (1 - t) }, 'io') }
  anim(uid, name, o) { const a = this.actors.get(uid); return a?.char?.play(name, o) }
  /** 回到战斗待机：表情跟着局势走 */
  idle(uid, u) {
    const a = this.actors.get(uid); if (!a?.char) return; if (u.down) return a.char.play('down', { loop: true }); if (u.collapsed) { a.char.face('tired'); return a.char.play('down', { loop: true }) }
    a.char.play('battle', { loop: true, fade: .2, speed: u.bang >= 70 ? 1.5 : u.hp < u.maxHp * .3 ? .7 : 1 }); a.char.face(this.mood(a, u))
  }
  mood(a, u) {
    if (u.bang >= 70) return 'angry'; if (u.hp < u.maxHp * .3) return 'tired'; const l = [...this.actors.values()]; if (l.some(x => x.side === 'p' && x.lying)) return 'sad'; if (l.some(x => x.foe && x.loose && !x.gone)) return 'smug'
    return { zhouyi: 'deadpan', xiaoman: 'normal', ayun: 'smile' }[a.id] || 'normal'
  }
  /** 全队盯着谁看；不传就各看各正对面的 */
  gaze(uid) {
    const foes = [...this.actors.values()].filter(a => a.side === 'e' && !a.gone); for (const a of this.actors.values()) {
      if (!a.char || a.lying) { a.char?.look(null); continue } let t = uid && uid !== a.uid ? this.actors.get(uid) : null; if (!t || t.gone) t = foes.reduce((m, f) => (!m || Math.abs(f.obj.position.z - a.home.z) < Math.abs(m.obj.position.z - a.home.z) ? f : m), null)
      const p = t?.obj.position; a.char.look(p ? { get x() { return p.x }, get y() { return p.y + t.h * t.obj.scale.x * (t.foe ? .55 : .8) }, get z() { return p.z + (t.foe ? 2 : .6) } } : null) // 往镜头这边偏一点，露出脸来
    }
  }
  /** 轮到谁，谁往前站半步 */
  step(uid) { const a = this.actors.get(uid); if (!a || a.lying) return; const p = a.obj.position, x = p.x, to = a.home.x - .32; if (Math.abs(x - to) > .02) this.tween(.18, t => { p.x = lerp(x, to, t) }, 'out') }
  /** 全队换个表情（阶段变化、险情） */
  faces(x, sec = .8) { const l = [...this.actors.values()].filter(a => a.char && !a.lying); l.forEach(a => a.char.face(x)); return l }
  menace(uid, k) { const a = this.actors.get(uid); if (a) a.menace = k }
  /** 躺下 / 起来（崩、倒下、醒） */
  lie(uid, on, u) { const a = this.actors.get(uid); if (!a) return; a.lying = on; this.idle(uid, u) }
  /** 定风：颜色和风一起退下去 */
  calm(on) { this.eng.setGrade({ saturation: on ? .45 : 1 }, .6); this.eng.setWind(1, .1, on ? 0 : .35, .6) }
  /** 终战收尾：她慢慢垂下来，不化灰 */
  settle(uid) { const a = this.actors.get(uid), u = a.foe.u; a.foe.setPose('loose'); return this.tween(1.6, t => { u.crumple.value = t * .4; u.sway.value = .035 * (1 - t); u.bend.value = t * .5 }) }
  pose(uid, p) { this.actors.get(uid)?.foe?.setPose(p) }

  /** 受击：顿帧、白闪、折一下、墨点 */
  hit(uid, { heavy, weak, el, dead, crit } = {}) {
    const a = this.actors.get(uid); if (!a) return; const p = this.point(uid), dir = a.side === 'e' ? -1 : 1; const big = heavy || weak || crit; this.hitstop(dead ? 130 : big ? 95 : 55); if (this.settings.reduceMotion) ; else if (big) { this.eng.cam.shake?.(crit ? 6 : 4.5, 160); this.kick = Math.max(this.kick, crit ? .075 : .05) } else { this.eng.cam.shake?.(2, 90); this.kick = Math.max(this.kick, .018) }
    this.fx.add({ kind: 'burst', x: p.x, y: p.y, z: p.z + .4, size: big ? 1.7 : 1, life: .14, rot: Math.random() * 6, color: '#fff6e0', glow: 1.6 }); this.fx.burst('ink', p, heavy || weak ? 16 : 9, { color: ['#1c1a1a', COL[el] || '#1c1a1a'], size: .24, speed: 3.6, wx: dir * 1.6, life: .55 })
    if (a.foe) { a.foe.u.flash.value = .85; if (!a.loose) a.foe.setPose('hurt'); a.foe.u.bend.value = -.55; this.fx.burst('scrap', p, weak ? 9 : 4, { color: ['#f3ecdc', '#e4d8bd'], size: .16, speed: 3, wx: dir, life: .9 }); const u = a.foe.u; a._h?.kill?.(); a._h = this.tween(.42, t => { u.bend.value = -.55 * (1 - t) * Math.cos(t * 9); a.obj.position.x = a.obj.position.x }, 'out'); a._h.then(() => { if (!a.gone && a.foe.pose === 'hurt') a.foe.setPose(a.loose ? 'loose' : 'idle') }) }
    else { a.char.setGlow?.('#ffffff', .7); this.wait(.07).then(() => a.char.setGlow?.(null)); if (!a.lying) { a.char.play('hit'); a.char.face('surprised') } }
    const o = a.obj.position.x; if (crit) for (let i = 0; i < 9; i++) { const r = i / 9 * 6.283 + Math.random() * .3; this.fx.add({ kind: 'line', x: p.x, y: p.y, z: p.z + .45, vx: Math.cos(r) * 9, vy: Math.sin(r) * 9, face: true, size: .2, stretch: 7, life: .2, color: '#fff3c8', glow: 1.7 }) }
    this.tween(.3, t => { a.obj.position.x = o + dir * Math.sin(Math.min(1, t * 1.7) * 1.571) * (1 - t * t) * (big ? .5 : .24) }, 'lin')
  }
  /** 松动：纸一下皱掉 */
  loosen(uid) { const a = this.actors.get(uid); if (!a?.foe) return; a.loose = true; const u = a.foe.u, p = this.point(uid, .6); a.foe.setPose('loose'); this.hitstop(90); this.fx.burst('knot', p, 7, { color: '#c8402f', size: .3, speed: 3.4, life: .8 }); this.fx.add({ kind: 'ring', ...xyz(p), size: .6, grow: 5, life: .4, color: '#c8402f' }); return this.tween(.4, t => { u.crumple.value = t; u.sway.value = lerp(.035, .09, t) }, 'back') }
  tighten(uid) { const a = this.actors.get(uid); if (!a?.foe || a.gone) return; a.loose = false; a.foe.setPose('idle'); const u = a.foe.u; return this.tween(.35, t => { u.crumple.value = 1 - t; u.sway.value = lerp(.09, .035, t) }) }
  /** 解开：翻个面，从下往上化成纸灰 */
  async fall(uid, boss) {
    const a = this.actors.get(uid); if (!a?.foe || a.gone) return; a.gone = true; const u = a.foe.u; a._h?.kill?.(); this.hitstop(boss ? 200 : 100); const r0 = a.obj.rotation.y; let n = 0
    await this.tween(boss ? 1.7 : .85, t => { a.obj.rotation.y = r0 + Math.sin(Math.min(1, t * 1.6) * 3.14) * .9; a.obj.position.y = t * .35; u.burn.value = .02 + t * 1.05; if (++n % 2 === 0) { const y = a.h * a.obj.scale.x * t, x = a.obj.position.x + (Math.random() - .5) * a.foe.w * a.obj.scale.x; this.fx.add({ kind: 'ash', x, y, z: a.obj.position.z + .1, vx: (Math.random() - .5) * .6 - .3, vy: .7 + Math.random(), g: -.25, size: .09 + Math.random() * .1, life: 1.5, vr: 5, color: Math.random() < .25 ? '#ff8a3a' : '#2a2624', glow: 1.3 }) } }, 'lin'); a.obj.visible = false; a.blob.visible = false
  }
  async leave(uid, quiet) { const a = this.actors.get(uid); if (!a || a.gone) return; a.gone = true; const o = a.obj.position.x, r = a.obj.rotation.y; await this.tween(quiet ? .3 : .6, t => { a.obj.position.x = o - t * (quiet ? .5 : 5); a.obj.rotation.y = r - t * 2.4; a.foe.u.tear.value = quiet ? t : 0; if (quiet) a.foe.u.burn.value = t }, 'in'); a.obj.visible = false; a.blob.visible = false }
  spawnIn(uid) { const a = this.actors.get(uid), u = a.foe.u; this.fx.burst('scrap', this.point(uid), 8, { color: '#f3ecdc', size: .2 }); return this.tween(.4, t => { a.obj.scale.set(a.home.s * t, a.home.s, a.home.s); u.bend.value = 1 - t }, 'back') }
  /** 开场：纸怪像立体书一样从地上立起来 */
  async intro() { const l = [...this.actors.values()].filter(a => a.side === 'e'); this.push.k = -.25; this.focus(null, 0, .9); await Promise.all(l.map(async (a, i) => { a.obj.rotation.x = -1.5; await this.wait(.08 * i); this.sfx('paper_fly'); await this.tween(.5, t => { a.obj.rotation.x = -1.5 * (1 - t) }, 'back'); this.fx.burst('puff', { ...xyz(a.obj.position), y: .1 }, 5, { color: '#d8ccb4', size: .5, speed: 1.2, g: 0, life: .5 }) })) }

  // ───── 剪纸飞行物：招式的具体物件 ─────
  flyer(name, { from, to, size = .8, sec = .4, arc = .6, spin = 0, ease = 'io', o, hold = 0, grow = 1, fade = .12, rz = 0 }) {
    const ck = typeof name === 'string' ? name + (o ? JSON.stringify(o) : '') : name, T = this._ft ||= new Map(); let t = T.get(ck); if (!t) { t = new THREE.CanvasTexture(typeof name === 'string' ? prop(name, o) : name); t.colorSpace = THREE.SRGBColorSpace; T.set(ck, t) } // 同一种飞行物只传一次图
    const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: .3, transparent: true, side: THREE.DoubleSide, fog: false }), x = new THREE.Mesh(this._fg ||= new THREE.PlaneGeometry(1, 1), m); x.renderOrder = 15; this.root.add(x); x.position.copy(from)
    const p = this.tween(sec, k => { x.position.lerpVectors(from, to, k); x.position.y += Math.sin(k * 3.14) * arc; x.position.z += .3; x.rotation.z = rz + spin * k; const s = size * lerp(1, grow, k) * Math.min(1, k * 8 + .3); x.scale.set(s, s, s) }, ease)
    p.then(async () => { if (hold) await this.wait(hold); if (fade) await this.tween(fade, k => { m.opacity = 1 - k; x.scale.setScalar(size * grow * (1 + k * .3)) }); x.removeFromParent(); m.dispose() }); return p
  }
  slash(uid, col = '#1c1a1a', n = 1, big = 1) { const p = this.point(uid); for (let i = 0; i < n; i++) this.fx.add({ kind: 'arc', x: p.x, y: p.y, z: p.z + .5, size: 2.1 * big, grow: .35, life: .2, rot: -.7 + i * 1.9 + Math.random() * .3, stretch: 1.15, color: col, delay: i * .07, glow: 1.2 }) }
  gust(col = '#f6f0e0', n = 26, dir = -1) { for (let i = 0; i < n; i++) this.fx.add({ kind: 'line', x: -dir * (2 + Math.random() * 5), y: .3 + Math.random() * 2.6, z: -2 + Math.random() * 3.6, vx: dir * (13 + Math.random() * 7), size: .16 + Math.random() * .16, stretch: 9, life: .55, delay: Math.random() * .3, color: i % 3 ? col : COL.feng, alpha: .9 }) }
  aura(uid, col, kind = 'star', n = 12) { const p = this.point(uid, .1); for (let i = 0; i < n; i++) { const a = i / n * 6.283; this.fx.add({ kind, x: p.x + Math.cos(a) * .5, y: p.y, z: p.z + Math.sin(a) * .4, vy: 1.5 + Math.random() * 1.3, size: .15 + Math.random() * .1, life: .8, delay: Math.random() * .25, color: col, vr: 3 }) } this.fx.add({ kind: 'ring', x: p.x, y: p.y + .1, z: p.z, size: .4, grow: 4, life: .4, color: col, alpha: .8 }) }
  petals(p, n = 18, col = ['#c8402f', '#e58a78', '#f3d8cc']) { this.fx.burst('petal', p, n, { color: col, size: .22, speed: 3, g: 1.6, life: 1.1 }) }
  snow(p, n = 18) { this.fx.burst('snow', p, n, { color: ['#ffffff', '#bfd6e4', '#6f97b2'], size: .2, speed: 2.6, g: 1.2, life: 1.1 }) }
  moonlight(p, n = 10) { this.fx.add({ kind: 'blob', ...xyz(p), z: p.z - .3, size: 2.2, grow: .4, life: .4, color: '#f3dc96', alpha: .5, glow: 1.4 }); this.fx.burst('star', p, n, { color: ['#f3dc96', '#e0a83a'], size: .24, speed: 2.4, g: 0, life: .7 }) }
  elem(el, p, n = 14) { if (el === 'hua') this.petals(p, n); else if (el === 'xue') this.snow(p, n); else if (el === 'yue') this.moonlight(p, n * .6); else if (el === 'feng') { this.fx.burst('leaf', p, n * .6, { color: ['#5d7a52', '#8aa56a'], size: .2, speed: 3.4, g: .5, wx: -2 }); this.fx.burst('line', p, 8, { color: '#f6f0e0', size: .5, speed: 6, g: 0, life: .3, each: { face: true, stretch: 3 } }) } }

  dispose() {
    this.off(); this._ft?.forEach(t => t.dispose()); this._ft = null; this.tw.forEach(o => o.done()); this.tw.clear(); delete this.eng.cam._apply; this.eng.camera.rotation.order = this._camOrder; this.eng.camera.clearViewOffset(); for (const a of this.actors.values()) { a.char?.dispose?.(); a.foe?.dispose() } this.fx.dispose(); this.calm(false); const w = this._savedWind; this.eng.setBattleStage(false); this.eng.setWind(w.x, w.z, w.strength); this.eng.cam.snap()
  }
}
const xyz = p => ({ x: p.x, y: p.y, z: p.z })
/** chars 还没好时的替身 */
function stub(id) { const o = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: { zhouyi: '#4a5058', xiaoman: '#1f3a5f', ayun: '#f0ece2' }[id] || '#777' }), b = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .6, 6, 14), m), h = new THREE.Mesh(new THREE.SphereGeometry(.27, 18, 14), new THREE.MeshLambertMaterial({ color: '#e8c9a4' })); b.position.y = .56; h.position.y = 1.22; b.castShadow = h.castShadow = true; o.add(b, h); return { obj: o, play: () => Promise.resolve(), face() { }, look() { }, update() { }, dispose() { } } }
export { foeCanvas }
