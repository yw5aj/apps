// 小游戏 ride1：电三轮"风火轮"沿洱海跑一趟。约两分半，不会失败。
// 操作：上下（或拖动）换道，左右 加速/捏刹车，空格/铃按钮打铃。镜头只平移，不转、不晃。
// 流程：createRide(ctx) 在地图 build 时备好物件；run(game,{replay}) 开跑，resolve {score, rank, …}
import { X0, X1, LEN, HALF, roadZ, elev, height, zoneAt, zoneStart, ZONE_NAMES } from './strip.js'
import * as K from './props.js'
import { chatter } from '../_west.js'
import { h } from '../../ui/dom.js'
import { ico } from '../../ui/icons.js'
import { S, addItem } from '../../state.js'

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt))
const PT = { 0: 10, 1: 30, 2: 20 }                                 // 明信片 邮票 信
const RANKS = [[.86, '风火轮本轮', '风在后头追，没追上。'], [.62, '一路顺风', '限速二十五，表坏了。'], [.36, '平安送达', '货没洒，人没掉。'], [0, '观光车', '看了一路的湖，值。']]

/** 三轮车本体 + 座位。乘客是地图里的真 Actor，挂在车上跟着颠 */
export class Trike {
  constructor(ctx, mended) {
    const { THREE, kit } = ctx; this.ctx = ctx; this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'
    this.car = kit.fenghuolun({ canopy: false, load: false, mended }); this.root.add(this.car); this.root.userData.lights = this.car.userData.lights; this.root.userData.colliders = this.car.userData.colliders
    this.ride = []; this.x = X1; this.d = -1.2; this.yaw = Math.PI / 2; this.roll = 0; this.hop = 0; this.pitch = 0; this.box = null
    this.SEAT = { driver: [0, .73, .37, 'ride', { foot: .37, bar: [.25, 1.085, .175] }], near: [-.24, .79, -.38, 'sit', { foot: .57, nofit: true }], stand: [.2, .55, -.98, 'umbrella'] }
    ctx.add(this.root, 0, 0, 0, 1, { collide: false, y: 0 }); this.sync(0)
  }
  /** 上车：actor 接管 */
  board(a, seat) { if (!a) return; this.off(a); a.free0 = this.ctx.eng.followers.list.includes(a) ? false : a.free; const q = this.SEAT[seat]; a.stop?.(); a.free = true; a.blob0 ??= a.blob; a.blob = 0; const on = a.on; a.on = false; a.play(q[3], { loop: true, seat: q[1] - .02, ...q[4] }); this.ride.push({ a, q, on, seat }); this.sync(0) }
  off(a) { const i = this.ride.findIndex(r => r.a === a); if (i < 0) return; const r = this.ride.splice(i, 1)[0]; a.on = r.on; a.blob = a.blob0 ?? .42; a.yOff = 0; a.free = a.free0; a.obj.rotation.set(0, a.angle, 0); a.unhold() }
  empty() { for (const r of [...this.ride]) this.off(r.a) }
  sync(dt) {
    const o = this.root, y = elev(this.x) + .035; o.position.set(this.x, y + this.hop, roadZ(this.x) + this.d); o.rotation.set(this.pitch, this.yaw, this.roll); o.updateMatrixWorld()
    const v = this._v ??= new this.ctx.THREE.Vector3(), k = this._q ??= new this.ctx.THREE.Quaternion(); k.setFromEuler(o.rotation)
    for (const { a, q } of this.ride) { v.set(q[0], q[3] === 'umbrella' ? q[1] : 0, q[2]).applyMatrix4(o.matrixWorld); a.x = v.x; a.z = v.z; a.yOff = v.y - a.eng.nav.heightAt(v.x, v.z); a.want = a.angle = this.yaw; a.obj.position.copy(v); a.obj.quaternion.copy(k) }
  }
}

// ───────── 路书：米数、横向位置（负=靠湖）、东西 ─────────
function course(seed) {
  let s0 = seed; const R = () => (s0 = (s0 * 48271) % 2147483647) / 2147483647
  const L = [], it = (s, d, kind = 0) => L.push({ t: 'it', s, d, kind }), put = (t, s, d, o) => L.push({ t, s, d, ...o })
  const row = (s, d, n, kind = 0, gap = 2.6, f) => { for (let i = 0; i < n; i++) it(s + i * gap, f ? f(i / (n - 1)) : d, kind) }
  const wave = (s, n, a, k = 1, kind = 0) => row(s, 0, n, kind, 2.6, t => a * Math.sin(t * Math.PI * 2 * k))
  const f = () => R() < .5 ? 1 : -1, j = () => (R() - .5) * .3
  // 柳堤：热身
  row(34, 0, 5); put('hump', 70, 0); let a = f(); put('pud', 97, -a); put('pud', 106, a * 1.2); row(94, a, 3); row(104, -a * .9, 4); it(116, -a * .9, 1)
  a = 1; put('self', 136, a * 1.25); row(130, -a * 1.1, 4); it(146, a, 1); wave(155, 7, 1.4, .5); put('wind', 178, -1.1, { len: 24 }); row(181, -1.1, 7, 0, 3)
  put('duck', 209, 0)
  // 水杉
  a = f(); put('pud', 236, a * 1.3); put('pud', 243, -a * .4); row(233, -a * 1.5, 4, 0); it(247, a * 1.4, 1); wave(256, 11, 1.5, 1.5); it(286, 0, 2); put('dog', 303, .1 + j()); row(298, 1.5, 3); row(298, -1.5, 3); it(312, 0, 1)
  put('hat', 322, 0); put('wind', 352, 1.1, { len: 22 }); a = f(); put('pud', 392, a); row(388, -a, 5); put('self', 410, -1.3); row(405, 1, 4, 0); it(420, -1.2, 2)
  // 稻田
  wave(440, 9, 1.4, 1); put('dog', 474, 1); row(470, -1, 5); it(484, 1, 1); put('wind', 498, 0, { len: 30 }); row(501, 0, 9, 0, 3, t => .5 * Math.sin(t * 9)); it(531, 0, 1); put('duck', 556, 0); a = f(); put('pud', 583, a * 1.2); put('pud', 592, -a); put('pud', 601, a); row(582, -a * 1.1, 3); row(591, a * 1.1, 3); row(600, -a * 1.1, 3); it(611, 0, 1); put('self', 628, 1.3); row(622, -.9, 5)
  // 白墙村
  put('hump', 668, 0); it(676, 1.2, 2); put('dog', 694, -1.1); row(690, .9, 4); wave(706, 8, 1.3, 1); put('stu', 742, .9); row(745, -1.3, 9, 0, 3); it(775, -1.3, 1); put('duck', 803, 0); put('hat', 822, 0); a = f(); put('pud', 850, a)
  // 花田
  put('wind', 876, 0, { len: 40 }); wave(880, 13, 1.2, 1); it(918, 0, 1); put('self', 936, -1.2); put('self', 939, 1.4); row(931, 0, 4); a = f(); put('pud', 958, a * 1.1); put('dog', 969, -a); wave(976, 8, 1.4, .5); put('hat', 1000, 0); put('wind', 1012, a, { len: 28 }); row(1015, a, 8, 0, 3); it(1042, a, 1)
  return L.sort((p, q) => p.s - q.s)
}
const TALK = [['ride_1', 32], ['ride_5', 150], ['ride_2', 262], ['skit_ayun_phone', 336], ['ride_3', 448], ['ride_4', 540], ['ride_7', 660], ['ride_6', 728]]

export function createRide(ctx) {
  const { THREE, kit, eng } = ctx, root = new THREE.Group(); root.visible = false; root.name = 'ride'
  ctx.add(root, 0, 0, 0, 1, { y: 0, collide: false })
  const lines = K.speedLines(THREE), fl = K.floaters(THREE); root.add(lines, fl)
  const dogs = [K.dog(kit, THREE), K.dog(kit, THREE, '#e8dcc6')], ducks = Array.from({ length: 7 }, (_, i) => K.duck(kit, THREE, i === 6 ? .8 : 1)), humps = [K.hump(kit), K.hump(kit)], puds = Array.from({ length: 5 }, (_, i) => K.puddle(THREE, i * 1.7 + 1)), hats = [0, 1, 2].map(() => K.straw(kit))
  for (const o of [...dogs, ...ducks, ...humps, ...puds, ...hats]) { o.visible = false; root.add(o) }
  let people = null
  return { trike: null, run }

  /** 路人第一次开跑才造，省内存 */
  function folks() {
    if (people) return people
    const mk = (id, char, palette = 0) => { const a = ctx.npc({ id: 'ride_' + id, char, opts: { palette }, x: X0, z: -3, talk: false, solid: false }); a.visible = false; a.blob = .4; return a }
    const selves = ['tourist1', 'tourist3'].map((c, i) => { const a = mk('self' + i, c); a.char.attach('handR', K.selfie(kit)); return a })
    const stu = ['tourist2', 'child1', 'tourist4', 'child2', 'tourist2'].map((c, i) => { const a = mk('stu' + i, c, i > 3 ? 1 : 0), b = kit.bicycle({ seed: i, color: ['#c8402f', '#3f86b8', '#e0a83a', '#5d7a52', '#7a5a9a'][i] }); b.visible = false; root.add(b); return { a, b } })
    return people = { selves, stu }
  }

  async function run(game, { replay = false } = {}) {
    const { ui, audio } = game, T = this.trike, fast = game.opts.fast, auto = game.opts.autoplay, P = folks()
    const SM = innerHeight > innerWidth, V0 = SM ? 7.7 : 8.5
    const st = { s: 0, d: 0, v: 0, w: 0, vy: 0, t: 0, score: 0, streak: 0, best: 0, n: [0, 0, 0], hat: 0, let: 0, near: 0, bonk: 0, wet: 0, wind: 0, boost: 0, ax: 0, az: 0, ended: false, paused: false, sq: 0, hi: 0 }
    const L = course(replay ? 1 + (Date.now() % 9999) : 1234).map(e => ({ ...e, x: X0 + e.s, live: 0 })), items = L.filter(e => e.t === 'it').map(e => ({ ...e, kind: e.kind, ph: (e.s * .37) % 1, k: 1, got: 0 })), obs = L.filter(e => e.t !== 'it'), total = items.reduce((a, i) => a + PT[i.kind], 0)
    let di = 0, ui2 = 0, pi = 0, hpi = 0, hi = 0, wl = [], chase = null, zone = '', talkI = 0, humpWait = [], waits = [], lastTick = 0
    const sleep = sec => new Promise(r => waits.push({ t: sec, r })), chat = chatter(game, ui.root), pops = []

    // ── 界面 ──
    const sc = h('b', '0'), mul = h('i'), zn = h('span'), bar = h('div.bar', h('u')), car = h('em'), bellB = h('button.bell', { 'aria-label': '打铃' }, h('div.ring'), h('span', '铃')), tip = h('div.tip'), pause = h('button.pz', { 'aria-label': '暂停' }, '歇')
    for (const id of ['cedar', 'rice', 'village', 'flower', 'tree']) bar.append(h('s', { style: { left: zoneStart(id) / LEN * 100 + '%' } })); bar.append(car)
    const warn = [0, 1, 2].map(() => h('div.warn', '!')), hud = h('div.mini.ride', h('div.top', h('div.sc', sc, mul), bar, pause), zn, ...warn, bellB, tip); css(); ui.root.append(hud)
    const pop = (text, p, cls = '') => { const e = h('div.pp' + cls, text); hud.append(e); pops.push({ e, p, t: 0 }) }
    const keys = {}; let drag = null
    const popLayer = ui.layer('mini', { repeat: true, key: (k, e) => { if (k === 'ok') { if (!e.repeat) bell() } else if (k === 'back') menu(); else keys[k] = 1 }, keyup: k => { keys[k] = 0 } })
    const blur = () => { for (const k in keys) keys[k] = 0 }; addEventListener('blur', blur)
    hud.addEventListener('pointerdown', e => { if (e.target.closest('.bell')) return bell(); if (e.target.closest('.pz')) return menu(); if (e.pointerType === 'mouse' || e.clientX < innerWidth * .72) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() } } else bell() })
    const mv = e => { if (drag?.id !== e.pointerId) return; drag.x = e.clientX; drag.y = e.clientY; const R = 46; for (const k of ['x', 'y']) { const q = drag[k] - drag[k + '0']; if (Math.abs(q) > R) drag[k + '0'] = drag[k] - Math.sign(q) * R } }
    const upE = e => { if (drag?.id === e.pointerId) { if (performance.now() - drag.t < 220 && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 9) bell(); drag = null } }
    addEventListener('pointermove', mv); addEventListener('pointerup', upE); addEventListener('pointercancel', upE)
    const setTip = (t, sec = 5) => { tip.textContent = t; tip.classList.toggle('in', !!t); st.tipT = sec }
    async function menu() {
      if (st.paused || st.ended || fast) return; st.paused = true; hud.classList.add('hush'); blur()
      const i = await ui.choice('车停在路边。', ['接着骑', '直接到大青树'], { noLog: true }); st.paused = false; hud.classList.remove('hush'); if (i === 1) { chat.clear(); st.skip = true; finish() }
    }

    // ── 上车 ──
    const p = eng.player, f = id => game.stage.find(id), extra = []
    let driver = f('xiaoman'); if (!driver && !replay) { driver = ctx.npc({ id: 'xiaoman', char: 'xiaoman', x: X0, z: 0, talk: false }); extra.push(driver) }
    T.x = X0; T.d = 0; T.yaw = Math.PI / 2; T.roll = T.hop = T.pitch = 0; T.empty()
    if (driver) { T.board(driver, 'driver'); T.board(p, 'near') } else T.board(p, 'driver')          // 小满不在的时候，周逸自己骑
    T.board(f('ayun'), 'stand'); const zy = p.char, xm = driver?.char, ay = f('ayun')?.char
    // ── 镜头 ──
    const cam = eng.cam, keepB = cam.bounds, tgt = { position: new THREE.Vector3() }, asp = eng.w / eng.h
    cam.config({ dist: SM ? 20.5 : 14.8, pitch: 35, horizon: SM ? .3 : .275 }); cam.setBounds(null)
    const lead0 = SM ? 3.0 : clamp(asp * 1.95, 2.4, 4.2)
    const aim = () => { tgt.position.set(T.x + lead0 - (st.v - V0) * .3 * (SM ? .5 : 1), elev(T.x + 2) * .6 + .25, roadZ(T.x + 3) * .85 + .15) }
    game.stage.setLift?.(false)                                       // 剧情里开跑时画面还抬着（给信纸让位），骑车不需要，放下来
    aim(); cam.follow(tgt, true); root.visible = true; const visP = [...P.selves, ...P.stu.map(s => s.a)]
    audio.sfx('ebike_start'); if (ui.isBlack()) await ui.fade('in', .5)
    if (!S.flags.ride_known) setTip(matchMedia('(hover:none)').matches ? '左边上下拖：换道　左右拖：快慢　右边：打铃' : '↑↓ 换道　→ 快　← 刹车　空格 打铃', 9)

    const scr = (x, d, y = .8) => eng.project({ x, y: elev(x) + y, z: roadZ(x) + d })
    const add = (n, text, x, d, cls) => { const m = 1 + Math.min(2, Math.floor(st.streak / 10) * .5); st.score += Math.round(n * m); if (text) pop(text, [x, d], cls) }
    const lose = () => { if (st.streak >= 10) pop('顺风断了', [T.x, st.d - .6], '.bad'); st.streak = 0 }
    const face = (c, e, sec = 1.6) => { if (!c) return; c.face(e); st['f' + c.id] = [c, sec] }
    function bell() {
      if (st.paused || st.ended || st.t - (st.bt ?? -9) < .22) return; st.bt = st.t; audio.sfx('bell_bike', { vol: .8 }); bellB.classList.remove('hit'); void bellB.offsetWidth; bellB.classList.add('hit')
      eng.fx.burst('ring', { x: T.x + 1.1, y: elev(T.x) + 1.1, z: roadZ(T.x) + st.d }, { n: 1, scale: 1.4 })
      for (const o of obs) if (o.live === 1 && !o.clr && o.x - T.x > -1 && o.x - T.x < 15) {
        if (o.t === 'dog' || o.t === 'self' || o.t === 'duck') { o.clr = 1; o.ct = 0; st.let++; add(20, '让道 +20', o.x, o.d, '.ok'); if (o.t === 'duck') audio.sfx('cormorant', { rate: 1.7, vol: .5 }) }
        else if (o.t === 'stu') { const q = o.kids?.find(k => !k.hi && Math.abs(k.x - T.x) < 5); if (q) { q.hi = 1; st.hi++; q.a.play('wave', {}); add(20, '你好——', q.x, o.d - .4, '.ok') } }
      }
    }
    function collect(i) {
      i.got = .001; st.n[i.kind]++; st.streak++; st.best = Math.max(st.best, st.streak); add(PT[i.kind], i.kind === 1 ? '邮票 +30' : i.kind === 2 ? '一封信 +20' : '', i.x, i.d)
      audio.sfx(i.kind ? 'item' : 'coin', { vol: i.kind ? .6 : .45, rate: 1 + Math.min(12, st.streak % 13) * .055 }); eng.fx.burst('spark', { x: i.x, y: elev(i.x) + .9, z: roadZ(i.x) + i.d }, { n: i.kind ? 9 : 4, scale: .8 })
      if (st.streak === 10 || st.streak === 20) { pop(`顺风 ×${1 + st.streak / 20}`, [T.x, st.d - .8], '.big'); if (ay) { ay.play('cast', {}).then(() => ay.play('umbrella', { loop: true })); st.gust = 3.2; audio.sfx('gust', { vol: .6 }) } }
    }
    function bump(o, soft) { // 没有真的撞上谁：对方跳开，小满捏闸
      if (o.hit) return; o.hit = 1; o.clr = 1; o.ct = 0; st.bonk++; lose(); st.v *= .42; st.vy = 1.5; audio.sfx('brake', { vol: .7 }); face(xm, 'angry'); face(zy, 'surprised'); eng.fx.burst('dust', { x: T.x + .9, y: elev(T.x) + .1, z: roadZ(T.x) + st.d }, { n: 12 })
      pop({ dog: '汪！', self: '哎哎哎！', duck: '嘎！', stu: '小心——' }[o.t], [o.x, o.d], '.bad')
    }

    // ── 每帧 ──
    let resolve; const over = new Promise(r => resolve = r)
    function tick(dt) {
      if (st.paused) return
      st.t += dt; for (let i = waits.length - 1; i >= 0; i--) if ((waits[i].t -= dt) <= 0) waits.splice(i, 1)[0].r()
      // 操作
      let ax = (keys.right || 0) - (keys.left || 0), az = (keys.down || 0) - (keys.up || 0)
      if (drag) { const q = (v, dz = .16) => { const a = Math.abs(v) / 40; return a < dz ? 0 : Math.sign(v) * Math.min(1, (a - dz) / (1 - dz) * 1.25) }; ax = q(drag.x - drag.x0); az = q(drag.y - drag.y0) }
      if (auto) [ax, az] = ai()
      const parking = st.s > LEN - 40
      if (parking) { ax = 0; az = clamp((-1.2 - st.d) * 1.2, -1, 1) }
      st.az = damp(st.az, az, 14, dt)
      const onWind = wl.find(q => T.x > q.x && T.x < q.x + q.len && Math.abs(st.d - q.d) < .95); if (onWind) { st.boost = damp(st.boost, 1, 5, dt); if (!onWind.used) { onWind.used = 1; st.wind++; audio.sfx('gust', { vol: .55 }); face(xm, 'laugh', 2.4); face(zy, 'surprised', 1.4) } add(dt * 24) } else st.boost = damp(st.boost, 0, .9, dt)
      if (st.gust > 0) { st.gust -= dt; st.boost = Math.max(st.boost, .55) }
      let vT = V0 + (ax > 0 ? 2.8 * ax : 4.6 * ax) + st.boost * 4.4 - (Math.abs(st.d) > HALF - .55 ? 1.2 : 0) + clamp((elev(T.x) - elev(T.x + 3)) * 5, -.8, .8)
      if (parking) vT = Math.max(.35, Math.min(vT, Math.sqrt(Math.max(0, LEN - st.s) * 2 * 1.5)))
      if (st.t < .5) vT = 0
      st.v = damp(st.v, vT, vT < st.v ? (parking ? 5 : 2.6) : 1.5, dt)
      const wT = st.az * 4.7 * clamp(st.v / 7, .25, 1), acc = wT - st.w; st.w = damp(st.w, wT, 7.5, dt); st.d += st.w * dt; const lim = HALF - .42; if (Math.abs(st.d) > lim) { st.d = damp(st.d, Math.sign(st.d) * lim, 18, dt); st.w *= .7 }
      st.s += st.v * dt; T.x = X0 + st.s; T.d = st.d
      const slope = (roadZ(T.x + .6) - roadZ(T.x - .6)) / 1.2, yaw = Math.atan2(st.v + .01, st.w * .85 + st.v * slope); T.yaw = damp(T.yaw, yaw, 12, dt); T.roll = damp(T.roll, clamp(acc * .035, -.13, .13), 9, dt); T.pitch = damp(T.pitch, -Math.atan(elev(T.x + .7) - elev(T.x - .7)) / 1.4 * -1 + (vT - st.v) * -.008, 8, dt)
      st.vy -= 17 * dt; T.hop += st.vy * dt; if (T.hop <= 0) { T.hop = 0; if (st.vy < -1.6) { st.vy *= -.28; audio.sfx('step_wood', { vol: .5, rate: .7 }) } else st.vy = 0 }
      const rough = Math.sin(st.s * 5.1) * .006 + Math.sin(st.s * 8.7) * .004; T.hop += Math.max(0, rough) * 0 
      T.car.userData.roll(st.v * dt); T.car.userData.steer(clamp(st.az * .4, -.5, .5)); T.sync(dt)
      const wv = eng.wind; eng.setWind(1, .12, .45 + st.boost * .75); void wv
      lines.material.uniforms.uK.value = clamp((st.v - 9.2) / 4, 0, 1); lines.material.uniforms.uC.value.set(T.x, elev(T.x), roadZ(T.x) - .5)
      aim()
      // 表情还原
      for (const k in st) if (k[0] === 'f' && Array.isArray(st[k])) { const q = st[k]; if ((q[1] -= dt) <= 0) { q[0].face(q[0] === zy ? (st.s > 860 ? 'smile' : 'normal') : q[0] === xm ? 'smile' : 'normal'); delete st[k] } }
      // 飘的
      const vis = []
      for (const i of items) {
        const dx = i.x - T.x; if (dx < -9 || dx > 30) continue
        if (i.got) { i.got += dt * 4; if (i.got > 1) continue; vis.push({ x: lerp(i.x, T.x, i.got), y: elev(i.x) + .75 + i.got * .9, z: roadZ(i.x) + lerp(i.d, st.d, i.got), ph: i.ph, kind: i.kind, k: 1 - i.got * .8, gy: -5 }); continue }
        const mag = st.gust > 0 ? 1.7 : .92; if (Math.abs(dx - .3) < .95 && Math.abs(i.d - st.d) < mag) { collect(i); continue }
        if (dx < -1.2 && !i.mis) { i.mis = 1; if (i.kind) st.streak = Math.max(0, st.streak - 1) }
        vis.push({ x: i.x, y: elev(i.x) + .78, z: roadZ(i.x) + i.d, ph: i.ph, kind: i.kind, k: i.kind ? 1.25 : 1, gy: elev(i.x) })
      }
      if (chase) hatTick(dt, vis)
      fl.userData.write(vis)
      for (const o of obs) obstacle(o, dt)
      // 预警：还没进画面的，在右缘先亮个"!"
      let wi = 0; const edge = eng.w; for (const o of obs) { if (wi > 2 || o.clr || o.hit || !'puddogselfduck'.includes(o.t)) continue; const dx = o.x - T.x; if (dx < 3 || dx > 24) continue; const q = scr(o.x, o.t === 'duck' ? 0 : o.d, .3); if (q.x < edge - 14) continue; const e = warn[wi++]; e.style.display = ''; e.style.transform = `translate(${edge - 44}px,${(q.y - 20).toFixed(0)}px)`; e.style.opacity = clamp(1.4 - dx / 24, .3, 1) } for (; wi < 3; wi++) warn[wi].style.display = 'none'
      for (let i = pops.length - 1; i >= 0; i--) { const q = pops[i]; q.t += dt; if (q.t > 1) { q.e.remove(); pops.splice(i, 1); continue } const s = scr(q.p[0], q.p[1], 1.5 + q.t * .9); q.e.style.transform = `translate(${clamp(s.x, 50, eng.w - 50).toFixed(0)}px,${s.y.toFixed(0)}px)`; q.e.style.opacity = q.t > .7 ? (1 - q.t) / .3 : 1 }
      // 段落、闲聊、天气
      const z = zoneAt(st.s); if (z !== zone) { zone = z; zn.textContent = ZONE_NAMES[z]; zn.classList.remove('in'); void zn.offsetWidth; zn.classList.add('in'); eng.fx.weather('leaves', z === 'cedar' ? .7 : 0, 2.5); eng.fx.weather('petals', z === 'flower' ? .75 : 0, 2.5); if (z === 'flower') { face(zy, 'smile', 99) } }
      if (!replay && talkI < TALK.length && st.s > TALK[talkI][1]) { const id = TALK[talkI++][0]; if (id !== 'skit_ayun_phone' || ay) chat.play(id, { sleep }) }
      if (replay && !st.hello && st.s > 726) { st.hello = 1; chat.play('ride_leave', { sleep }) }
      if (st.tipT > 0 && (st.tipT -= dt) <= 0) tip.classList.remove('in')
      if (!S.flags.ride_known && st.s > 112 && !st.t2) { st.t2 = 1; setTip('前面有人举着杆子。打铃！', 4) }
      if (!S.flags.ride_known && st.s > 168 && !st.t3) { st.t3 = 1; setTip('骑进风里，蹭一段', 4) }
      if ((lastTick += dt) > .1) { lastTick = 0; sc.textContent = Math.round(st.score); const m = 1 + Math.min(2, Math.floor(st.streak / 10) * .5); mul.textContent = m > 1 ? `顺风 ×${m}` : st.streak > 2 ? `连 ${st.streak}` : ''; const k = st.s / LEN * 100; car.style.left = k + '%'; bar.firstChild.style.width = k + '%' }
      if (st.s >= LEN - .25 || (parking && st.v < .36 && st.s > LEN - .6)) finish()
    }
    function obstacle(o, dt) {
      const dx = o.x - T.x
      if (!o.live) { if (dx > 34) return; o.live = 1
        if (o.t === 'pud') { o.o = puds[pi++ % puds.length]; o.o.material.uniforms.uHit.value = 9; K.place(o.o, o.x, o.d, .03) }
        else if (o.t === 'hump') { o.o = humps[hpi++ % 2]; K.place(o.o, o.x, 0, 0) }
        else if (o.t === 'dog') { o.o = dogs[di++ % 2]; K.place(o.o, o.x, o.d); o.o.rotation.y = o.d > 0 ? 2.6 : .5; o.o.userData.pose('lie', 0) }
        else if (o.t === 'duck') { o.o = ducks[0]; o.k = ducks.map((m, i) => ({ m, d: HALF + 1.3 + i * .62, x: o.x + Math.sin(i * 2.1) * .28, v: .62 })); o.d = 0 }
        else if (o.t === 'self') { const a = o.a = P.selves[ui2++ % 2]; a.visible = true; a.teleport(o.x, roadZ(o.x) + o.d, o.d > 0 ? 'n' : 's'); a.play('phone', { loop: true }); a.char.face('smile') }
        else if (o.t === 'stu') { o.kids = P.stu.map((s, i) => { s.a.visible = s.b.visible = true; s.a.on = false; s.a.play('ride', { loop: true, seat: .9 }); s.a.char.face('laugh'); return { ...s, x: o.x + 14 + i * 3.4, i } }) }
        else if (o.t === 'wind') { const m = K.windLane(THREE, o.len); m.position.set(o.x + o.len / 2, 0, 0); bendLane(m, o); root.add(m); o.o = m; wl.push(o) }
        else if (o.t === 'hat') { o.live = 9; if (!chase) { chase = { x: T.x + 9, d: 0, v: V0 + .6, t: 0, m: hats[hi++ % 3] }; root.add(chase.m); chase.m.scale.setScalar(1.35); chat.say(null, '远处有人', '帽子！我的帽子——！', 2.4, sleep); audio.sfx('gust', { vol: .5 }); if (!S.flags.ride_known) setTip('加把劲，追那顶帽子', 4) } return }
        if (o.o) o.o.visible = true
      }
      if (o.live === 9) return
      if (dx < -16 && o.live === 1 && (o.t !== 'wind' || dx < -o.len - 14) && (o.t !== 'stu' || o.kids[4].x < T.x - 14)) { o.live = 9; if (o.o && o.t !== 'wind') o.o.visible = false; if (o.t === 'wind') { o.o.removeFromParent(); o.o.geometry.dispose(); o.o.material.dispose(); wl = wl.filter(q => q !== o) } if (o.t === 'duck') ducks.forEach(m => m.visible = false); if (o.a) o.a.visible = false; o.kids?.forEach(k => { k.a.visible = k.b.visible = false }); return }
      const dd = Math.abs(o.d - st.d)
      if (o.t === 'pud') { const u = o.o.material.uniforms.uHit; u.value += dt; if (!o.hit && Math.abs(dx) < 1.05 && dd < .8) { o.hit = 1; st.wet++; lose(); st.v *= .72; u.value = 0; audio.sfx('splash', { vol: .7 }); for (let i = 0; i < 3; i++) eng.fx.burst('splash', { x: T.x + .6 - i * .5, y: elev(T.x) + .15, z: roadZ(T.x) + st.d + (i - 1) * .5 }, { n: 12, scale: 1.7, speed: 1.5 }); face(zy, 'deadpan', 2.4); face(xm, 'laugh'); pop('湿了', [T.x, st.d], '.bad') } else if (!o.hit && !o.nr && Math.abs(dx) < .5 && dd < 1.25) { o.nr = 1; st.near++; add(15, '擦边 +15', o.x, o.d) } }
      else if (o.t === 'hump') { if (!o.hit && dx < .55) { o.hit = 1; st.vy = 2.3 + st.v * .12; audio.sfx('brake', { vol: .2 }); humpWait.splice(0).forEach(r => r()); eng.fx.burst('dust', { x: T.x, y: elev(T.x) + .1, z: roadZ(T.x) + st.d }, { n: 10 }); face(zy, 'surprised', 1.2) } }
      else if (o.t === 'dog') {
        if (o.clr) { o.ct += dt; const dir = o.d >= st.d || o.hit && o.d > 0 ? 1 : -1; o.dir ??= dir; o.d += o.dir * 3.1 * dt * (Math.abs(o.d) < HALF + 1.2 ? 1 : 0); const go = Math.abs(o.d) < HALF + 1.2; o.o.userData.pose(go ? 'run' : 'stand', dt); o.o.rotation.y = o.dir > 0 ? .25 : Math.PI - .25; K.place(o.o, o.x, o.d) }
        else { if (!o.saw && dx < 8) { o.saw = 1; o.o.userData.pose('stand', 0) } if (Math.abs(dx) < 1.15 && dd < .8) bump(o) }
      }
      else if (o.t === 'self') { const a = o.a; if (o.clr) { if (!o.mv) { o.mv = 1; o.to = o.d + (o.d > st.d ? 1 : -1) * 1.5; a.play('surprised', {}); a.char.face('surprised'); audio.sfx('shutter', { vol: .5 }) } o.d = damp(o.d, o.to, 5, dt); a.x = o.x; a.z = roadZ(o.x) + o.d; if (o.ct !== undefined && (o.ct += dt) > 1 && !o.wv) { o.wv = 1; a.play('wave', {}); a.char.face('laugh') } } else if (Math.abs(dx) < 1.05 && dd < .82) bump(o); else if (!o.nr && Math.abs(dx) < .4 && dd < 1.45) { o.nr = 1; st.near++; add(15, '入镜 +15', o.x, o.d - .3); audio.sfx('camera', { vol: .5 }) } }
      else if (o.t === 'duck') {
        const run = o.clr ? 3.4 : dx < 22 ? .85 : 0; for (const k of o.k) { k.v = damp(k.v, run, 5, dt); k.d -= k.v * dt; k.m.visible = k.d > -HALF - 2.4; K.place(k.m, k.x, k.d); k.m.rotation.y = Math.PI; k.m.userData.waddle(st.t * (5 + k.v * 4) + k.x * 9, k.v); if (!o.hit && Math.abs(k.x - T.x) < .95 && Math.abs(k.d - st.d) < .6) { o.d = k.d; bump(o); audio.sfx('cormorant', { rate: 1.7, vol: .6 }) } }
      }
      else if (o.t === 'stu') { for (const k of o.kids) { k.x -= 3.6 * dt; const d = o.d + .25 * Math.sin(k.i * 2 + st.t * .8), z = roadZ(k.x) + d; k.b.position.set(k.x, elev(k.x) + .03, z); k.b.rotation.y = -Math.PI / 2; k.b.userData.roll(3.6 * dt); k.a.x = k.x + .16; k.a.z = z; k.a.yOff = 0; k.a.angle = k.a.want = -Math.PI / 2; if (k.b.position.x - T.x < 3 && !k.hi && !k.sd) { k.sd = 1; pop('你好——', [k.x, d - .3], '.hi') } if (!o.hit && Math.abs(k.x - T.x) < .9 && Math.abs(d - st.d) < .6) { o.x = k.x; bump(o); o.clr = 0 } } }
      else if (o.t === 'wind') o.o.material.uniforms.uOn.value = o.used ? 1 : 0
    }
    /** 风道贴着弯路起伏 */
    function bendLane(m, o) { const g = m.geometry, q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = m.position.x + q.getX(i); q.setY(i, elev(x) + .03); q.setZ(i, q.getZ(i) + roadZ(x) + o.d) } g.computeBoundingSphere() }
    function hatTick(dt) {
      const c = chase; c.t += dt; const lead = c.x - T.x; if (!c.got) { c.v = damp(c.v, c.t > 9 ? 15 : lead > 11 ? st.v - 1 : V0 + .9 + .8 * Math.sin(c.t * 1.3), 2, dt); c.x += c.v * dt; c.dT = 1.45 * Math.sin(c.t * 1.05 + .6); c.d = damp(c.d, c.t > 9 ? -9 : c.dT, 2.2, dt); const y = .7 + .35 * Math.abs(Math.sin(c.t * 2.6)) + (c.t > 9 ? (c.t - 9) * 1.2 : 0); K.place(c.m, c.x, c.d, y); c.m.rotation.set(.5 * Math.sin(c.t * 3), c.t * 3.2, .5 * Math.cos(c.t * 2.3)); c.m.visible = true
        if (Math.abs(lead - .3) < 1.25 && Math.abs(c.d - st.d) < 1.05 && c.t > .6) { c.got = 1; st.hat++; st.streak += 3; add(100, '帽子 +100', T.x, st.d - .3, '.big'); audio.sfx('levelup', { vol: .5 }); eng.fx.burst('confetti', { x: T.x, y: 1.8, z: roadZ(T.x) + st.d }, { n: 26 }); const k = st.hat - 1; c.m.position.set(0, -.05 + k * .13, 0); c.m.rotation.set(-.08, k, .05 * (k % 2 ? 1 : -1)); c.m.scale.setScalar(1.12); zy.attach('head', c.m); face(zy, 'deadpan', 3); chase = null; return }
        if (c.t > 13 || lead < -8) { c.m.visible = false; if (c.t > 9) pop('飞了', [T.x + 3, -2], '.bad'); chase = null } }
    }
    function ai() { // 测试用：躲坑、吃票、打铃
      let ax = .4, want = 0, bs = 1e9; for (const i of items) { const dx = i.x - T.x; if (!i.got && dx > .5 && dx < 9 && dx < bs) { bs = dx; want = i.d } } if (chase && !chase.got) { want = chase.d; ax = 1 }
      for (const o of obs) { const dx = o.x - T.x; if (o.live === 1 && !o.clr && dx > 0 && dx < 7) { if (o.t === 'pud' && Math.abs(o.d - want) < 1) want = o.d > 0 ? o.d - 1.4 : o.d + 1.4; if (o.t !== 'pud' && dx < 6) bell() } if (o.t === 'stu' && o.live === 1) { want = Math.min(want, -1); bell() } } return [ax, clamp((want - st.d) * 2.2 - st.w * .25, -1, 1)]
    }

    game.ride = st; st.peek = () => [...items.filter(i => !i.got), ...obs.filter(o => o.live !== 9), ...(chase ? [{ t: 'hat', x: chase.x, d: chase.d }] : [])].map(o => ({ t: o.t, dx: o.x - T.x, d: o.d, clr: o.clr })).filter(o => o.dx > -2 && o.dx < 14)   // 调试用
    let run1 = false; const off = eng.onUpdate(dt => { if (run1) return; if (fast) { run1 = true; for (let i = 0; i < 90 && !st.ended; i++) tick(1 / 30); run1 = false } else tick(Math.min(dt, .05)) })
    // 坎：台词"刚才那个"等车真的过了坎才说
    const pl = chat.play.bind(chat); chat.play = (id, o) => id === 'ride_1' ? hump1() : pl(id, o)
    async function hump1() { const ops = game.story.scenes.get('ride_1')?.ops.filter(o => o.t === 'say') || []; S.seen.ride_1 = 1; if (ops.length < 3) return; const t = i => ops[i]; await chat.say('xiaoman', t(0).who, t(0).text, 2.1, sleep); chat.say('zhouyi', t(1).who, t(1).text, 3, sleep); await new Promise(r => humpWait.push(r)); await sleep(.35); await chat.say('xiaoman', t(2).who, t(2).text, 2.4, sleep, 'smile') }

    async function finish() {
      if (st.ended) return; st.ended = true; off(); waits.splice(0).forEach(w => w.r()); chat.remove(); T.x = X1; T.d = -1.2; T.yaw = Math.PI / 2; T.roll = T.hop = T.pitch = 0; T.sync(0); lines.material.uniforms.uK.value = 0; audio.sfx('brake', { vol: .4 })
      eng.fx.weather('leaves', 0, 1); eng.fx.weather('petals', 0, 2); tip.classList.remove('in'); resolve()
    }
    await over
    // ── 结算 ──
    const score = clamp(st.score / (total * 1.8 + 500), 0, 1), rk = RANKS.find(r => score >= r[0]), old = S.flags.ride_best || 0, money = st.skip ? 0 : Math.round(st.score / 80), rec = !st.skip && st.score > old
    if (!st.skip) { S.flags.ride_best = Math.max(old, st.score); S.flags.ride_hats = Math.max(S.flags.ride_hats || 0, st.hat) } S.flags.ride_known = 1
    popLayer(); hud.classList.add('hush')
    if (!st.skip && !fast) await result(ui, { st, rk, money, old, rec, items }); if (money) S.money += money
    if (!st.skip && score >= .62) { const g = score >= .86 ? 'xianhuabing' : 'guazi'; addItem(g, 1); await ui.gotItem(g, 1) }
    // 收场
    await ui.fade('out', fast ? 0 : .45)
    removeEventListener('pointermove', mv); removeEventListener('pointerup', upE); removeEventListener('pointercancel', upE); removeEventListener('blur', blur); hud.remove()
    for (const m of hats) { m.removeFromParent(); m.visible = false; root.add(m) } T.empty(); for (const a of visP) a.visible = false; for (const s of P.stu) s.b.visible = false; root.visible = false; wl.forEach(o => o.o.removeFromParent()); extra.forEach(a => a.remove())
    for (const c of [zy, xm, ay]) c?.face('normal'); game.ride = null
    if (game.story.running) game.stage.setLift?.(true)
    const m = game.mapDef.camera; cam.config(m); cam.setBounds(keepB); cam.follow(p.obj, true); eng.setWind(1, 0, .5)
    return { score, rank: rk[1], money, hats: st.hat }
  }
}

/** 成绩单：做成一张过路的面单 */
function result(ui, { st, rk, money, old, rec, items }) {
  const all = k => items.filter(i => i.kind === k).length, r = (a, b) => h('p', h('span', a), h('i'), h('b', String(b))), body = [r('明信片', `${st.n[0]} / ${all(0)}`), r('邮票', `${st.n[1]} / ${all(1)}`), r('信', `${st.n[2]} / ${all(2)}`), r('追回的帽子', st.hat ? `${st.hat} 顶（周逸戴着）` : '0'), r('让道、你好', st.let + st.hi), r('擦边', st.near), st.wet ? r('水坑', st.wet) : null, st.bonk ? r('急刹', st.bonk) : null]
  return ui.card('.ridecard', h('div.lift', h('div.sheet.rcd', h('h3', '骑行单'), h('div.rows', body), h('div.sum', h('div', h('small', rec && old ? `新纪录（原先 ${old}）` : old ? `最好 ${Math.max(old, st.score)}` : '第一趟'), h('strong', st.score)), h('div.rk', rk[1])), h('em', rk[2]), money ? h('small.m', `一路上捡的卖了 ${money} 块`) : null)), { minMs: 700, hint: '停车' })
}

let styled = false
function css() {
  if (styled) return; styled = true
  document.head.append(h('style', { html: `
.ride{background:none;font-family:var(--font);color:var(--ink);transition:opacity .25s}.ride.hush{opacity:0;pointer-events:none}
.ride .top{position:absolute;left:calc(16px + var(--sl));right:calc(14px + var(--sr));top:calc(12px + var(--st));display:flex;align-items:center;gap:16px}
.ride .sc{min-width:120px;color:#fff8e6;text-shadow:0 1px 0 #1c1a1a,0 0 7px rgba(20,14,8,.75);line-height:1.05;position:relative}.ride .sc b{font-size:30px;font-variant-numeric:tabular-nums}.ride .sc i{position:absolute;left:2px;top:32px;font-style:normal;font-size:16px;font-weight:700;color:#ffe08a;white-space:nowrap}
.ride .bar{flex:1;height:7px;background:rgba(247,240,223,.6);box-shadow:0 0 0 1.5px rgba(28,26,26,.65);position:relative;border-radius:4px}.ride .bar u{position:absolute;left:0;top:0;bottom:0;background:var(--red);border-radius:4px}.ride .bar s{position:absolute;top:-3px;width:2px;height:13px;background:rgba(28,26,26,.6)}.ride .bar em{position:absolute;top:-6px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--red);box-shadow:0 0 0 2px #f7f0df,0 0 0 3.5px rgba(28,26,26,.75)}
.ride .pz{width:48px;height:48px;border-radius:50%;background:var(--tx-paper),#f3ecdc;box-shadow:0 0 0 1.5px rgba(28,26,26,.7);text-align:center;font-weight:700;pointer-events:auto;flex:none}
.ride>span{position:absolute;left:50%;top:27%;transform:translateX(-50%);font-size:34px;font-weight:700;letter-spacing:.3em;text-indent:.3em;color:#fffaf0;text-shadow:0 2px 0 rgba(28,26,26,.55),0 0 16px rgba(20,14,8,.45);opacity:0;pointer-events:none;white-space:nowrap}.ride>span.in{animation:rz 2.6s}@keyframes rz{0%{opacity:0;letter-spacing:.7em}18%{opacity:1;letter-spacing:.3em}72%{opacity:1}100%{opacity:0}}
.ride .bell{position:absolute;right:calc(24px + var(--sr));bottom:calc(26px + var(--sb));width:92px;height:92px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#f7d98c,#d99a35 62%,#a86f22);box-shadow:0 0 0 3px #f7f0df,0 0 0 5px rgba(28,26,26,.8),0 8px 18px rgba(20,12,5,.4);text-align:center;font-size:27px;font-weight:700;color:#4a2f10;pointer-events:auto}.ride .bell .ring{position:absolute;inset:0;border-radius:50%;border:4px solid #fff4cf;opacity:0}.ride .bell.hit{animation:bl .3s}.ride .bell.hit .ring{animation:br .5s}@keyframes bl{30%{transform:rotate(-9deg) scale(.94)}65%{transform:rotate(7deg)}}@keyframes br{from{opacity:.9}to{opacity:0;transform:scale(1.9)}}
.ride .tip{position:absolute;left:50%;bottom:calc(30px + var(--sb));transform:translateX(-50%);background:rgba(28,26,26,.72);color:#f7f0df;padding:5px 18px 6px;font-size:18px;opacity:0;transition:opacity .3s;max-width:calc(100vw - 250px);width:max-content;text-align:center;border-radius:3px}.ride .tip.in{opacity:1}
.ride .warn{position:absolute;left:0;top:0;width:34px;height:34px;border-radius:50% 0 50% 50%;background:var(--red);color:#fff8e6;font-weight:700;font-size:22px;line-height:32px;text-align:center;box-shadow:0 0 0 2px #f7f0df}
.ride .pp{position:absolute;left:0;top:0;white-space:nowrap;font-size:19px;font-weight:700;color:#fff8e6;text-shadow:0 1.5px 0 #1c1a1a,0 0 6px rgba(20,14,8,.8);pointer-events:none;margin-left:-34px}.ride .pp.ok{color:#c9f0b8}.ride .pp.bad{color:#ffb9a6}.ride .pp.big{font-size:27px;color:#ffe08a}.ride .pp.hi{color:#fff}
@media (max-width:560px){.ride .tip{bottom:calc(140px + var(--sb));max-width:92vw}.ride .sc{min-width:84px}.ride .sc b{font-size:26px}.ride .bell{width:104px;height:104px}}
.rcd{width:min(430px,92vw);padding:22px 30px 20px}.rcd h3{margin:0 0 8px;font-size:26px;letter-spacing:.3em;text-align:center;color:var(--indigo)}.rcd .rows{border-top:2px solid var(--ink);border-bottom:2px solid var(--ink);padding:8px 0}.rcd p{margin:0;display:flex;align-items:baseline;gap:8px;line-height:1.62;font-size:18px}.rcd p i{flex:1;border-bottom:1.5px dotted rgba(28,26,26,.4)}.rcd .sum{display:flex;align-items:center;justify-content:space-between;padding:10px 0 2px}.rcd .sum small{display:block;color:var(--fade);font-size:15px;line-height:1.2}.rcd strong{font-size:40px;line-height:1.1;color:var(--ink)}.rcd .rk{color:var(--red);border:3px solid var(--red);padding:2px 12px 4px;font-size:25px;font-weight:700;transform:rotate(-5deg);letter-spacing:.08em;animation:stp .35s .35s both}@keyframes stp{from{opacity:0;transform:rotate(-5deg) scale(2)}}.rcd em{font-style:normal;color:#5a4f40;font-size:18px}.rcd .m{display:block;color:var(--fade);font-size:15px}` }))
}
