// 静音楼（罗荃半岛）。一张图里放五块地方：花园、一层、二层、三层、顶楼，上下楼=黑场换位置。
// 一层：走慢、避开空心砖；二层：转镜子引月光（照到管家他会睡着）；三层：敲一下铃，把人引开；顶楼：罗荃。
import { S } from '../state.js'
import * as art from '../art/index.js'
import { h } from '../ui/dom.js'
import { THREE, lerp, clamp, ss, addTod, stagecraft, hold, shader, mesh, lump, G, glowDot, textTex, FONT, rngOf, fitDist } from './_lake.js'
import { Stealth, Moonbeams } from './_stealth.js'
import { hand, poseHand } from './_hand.js'
import { fadeAyun } from './shuanglang.js'

addTod('hotel', {
  base: 'moon', light: [196, 58], lightCol: '#c9dcff', lightInt: 1.15, shadowSoft: 4, shadowInt: .75, hemiSky: '#7f9ad2', hemiGround: '#5d5a70', hemiInt: 1.15, fog: '#0c1530', fogDen: .004, fogStart: 30, mist: 0, lamp: 1,
  exposure: 1.04, saturation: 1, contrast: 1.08, vignette: .34, bloom: .6, bloomThr: .85, shTint: '#4a62a0', hiTint: '#fff3dc', split: .18,
})
addTod('moonwild', { base: 'moon', lightInt: 2.6, hemiInt: 2, glowInt: .9, exposure: 1.16, bloom: .75, saturation: 1.12, fog: '#5c80b4', mist: .5 })
const Z = { garden: { x: -40, z: 36, n: '花园' }, f1: { x: -40, z: 0, n: '一层　大堂' }, f2: { x: 0, z: 0, n: '二层　月光走廊' }, f3: { x: 40, z: 0, n: '三层　听力展厅' }, top: { x: 0, z: -44, n: '顶楼' }, room: { x: -40, z: -44, n: '102' } }
const HW = 10, HD = 9, done = () => S.flags.c4_done, LAKE = -11

const def = {
  id: 'hotel', get name() { return done() ? '罗荃半岛' : '静音楼' }, sub: '罗荃半岛', place: 'luoquan', size: [112, 106], center: [0, -4], seed: 5,
  tod: () => done() ? 'moon' : 'hotel', wind: () => done() ? [1, 0, .5] : [0, 0, 0], music: () => done() ? 'shuanglang' : 'maze_moon', amb: () => done() ? ['lake', 'night'] : [],
  get maze() { return !done() }, get noTravel() { return !done() }, battleBg: 'paper:月',
  camera: { dist: 15.5, pitch: 40, vista: 0 }, bounds: null,
  /** 顶楼打输了退回来，站在已经走到的那层楼梯边，不用从大堂重来 */
  get spawns() { const f = S.flags, home = done() ? { x: -40, z: 41, face: 'n' } : f.c4_ledger ? { x: 47.5, z: -4.7, face: 'e' } : f.c4_mirror ? { x: 48, z: 7, face: 'w' } : f.c4_guest ? { x: -8, z: 6.8, face: 'e' } : { x: -44, z: 7.2, face: 'n' }; return { default: home, lobby: home } },
  points: { luo_desk: [-.4, -45.2] },
  build(ctx) { return def._build(ctx) },
  _build(ctx) {
    const { eng, scene, env } = ctx; this.ctx = ctx; this.zone = null; this._bright = false; this.wound = 0; this.off = 0; this.segs = []; this.cl = new ctx.kit.Clay(7); this.items = []; this.r = rngOf(6)
    ctx.height(() => 0); eng.nav.surf = () => 'carpet'
    this.st = new Stealth(ctx, this.segs); this.mb = new Moonbeams(ctx, this.st); this.screens = []
    this._garden(ctx); this._f1(ctx); this._f2(ctx); this._f3(ctx); this._top(ctx); if (!S.flags.c4_guest) this._room(ctx)
    const w = this.cl.build('walls'); this.items.push(w); ctx.add(ctx.kit.mergeStatic(this.items), 0, 0, 0, 1, { y: 0 })
    // 顶楼窗外：被定住的洱海；花园也看得见一角天
    this.water = env.makeWater({ rect: { x: 0, z: -90, w: 130, d: 60 }, level: LAKE, height: () => LAKE - 6, swell: done() ? 1 : .22, foam: done() ? 1 : .1 }); eng.nav.waterLevel = -Infinity
    this.out = new THREE.Group(); this.out.add(this.water, env.makeMountains({ layers: 4, near: -560, y: LAKE, height: [20, 96], snow: .5 }), env.makeFarShore({ z: -430, y: LAKE, villages: 6, houses: 12, trees: 170 })); scene.add(this.out, env.makeSky())
    const cl = env.makeClouds({ list: [{ x: 40, y: 52, z: -700, w: 300, h: 60 }, { x: -260, y: 44, z: -700, w: 240, h: 48 }] }); this.out.add(cl)
    if (!done()) fadeAyun(ctx)
    ctx.onUpdate((dt, t) => this._tick(dt, t))
  },
  // ───── 工具 ─────
  /** 矮隔断（挡视线，不挡镜头）。局部坐标 */
  _part(zn, x0, z0, x1, z1, o = {}) {
    const q = Z[zn], c = this.cl, L = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), X = q.x + (x0 + x1) / 2, D = q.z + (z0 + z1) / 2, H = o.h || 1.18, T = o.t || .22
    c.at([X, 0, D], [0, a, 0], () => { c.box(L, H, T, { c: o.c || '#efeee9', bev: .035, ro: .45, sh: [0, .8, .5, 1] }); c.box(L - .06, .035, T + .05, { p: [0, .05, 0], c: '#ffe9c4', e: 1.5, bev: .008 }); c.box(L + .02, .05, T + .06, { p: [0, H, 0], c: '#fbfaf6', bev: .015, ro: .25 }) })
    const col = this.ctx.collider({ type: 'box', x: X, z: D, w: L + .05, d: T, rot: a }), s = [q.x + x0, q.z + z0, q.x + x1, q.z + z1]; if (!o.see) this.segs.push(s); return { col, s }
  },
  /** 一层楼的壳：地板、北墙（带高窗）、东西矮墙、南边一条踢脚线 */
  _shell(zn, o = {}) {
    const q = Z[zn], { ctx } = this, { scene, kit } = ctx, W = o.w || HW, D = o.d || HD, c = this.cl
    const fl = mesh(new THREE.PlaneGeometry(W * 2, D * 2, 20, 18).rotateX(-Math.PI / 2), floorMat(o.tint || '#b9bcc4', o.carpet)); fl.position.set(q.x, 0, q.z); fl.receiveShadow = true; scene.add(fl)
    c.box(W * 2 + .8, 1.2, D * 2 + .8, { p: [q.x, -1.23, q.z], c: '#d9d8d2', bev: .04 })
    if (!o.open) { c.at([q.x, 0, q.z - D - .15], () => { c.box(W * 2 + .6, 3.5, .3, { c: '#f3f2ed', bev: .03, sh: [0, .82, 1.4, 1] }); c.box(W * 2 + .6, .05, .36, { p: [0, .05, .02], c: '#ffe9c4', e: 1.5 }); for (const x of o.win || [-6, 0, 6]) { c.box(1.7, 2.3, .06, { p: [x, .8, .14], c: '#dfe3e6', bev: .02 }); c.grid((u, v) => [x + (u - .5) * 1.5, .9 + v * 2.1, .185], 1, 4, { cf: (X, y) => mixHex('#24427e', '#9cc0f0', (y - .9) / 2.1), e: .6, ro: .1 }); c.box(.05, 2.1, .04, { p: [x, .9, .19], c: '#e9e8e2' }) } }) ; ctx.collider(q.x, q.z - D - .1, W * 2 + 1, .5) }
    for (const s of [-1, 1]) { const x = q.x + s * (W + .14); c.box(.28, 1.3, D * 2 + .4, { p: [x, 0, q.z], c: '#eceae4', bev: .03, sh: [0, .82, .8, 1] }); ctx.collider(x, q.z, .4, D * 2 + 1) } ctx.collider(q.x, q.z + D + .2, W * 2 + 1, .4); void kit
  },
  /** 悬着的月亮灯：一颗素白的球，地上有它模糊的倒影 */
  _moons(zn, L) { const q = Z[zn]; for (const [x, z, y = 2.75, s = 1] of L) { const o = this.ctx.kit.pendant({ kind: 'moon', y }); o.scale.setScalar(1); this.ctx.add(o, q.x + x, q.z + z, 0, s, { y: 0, collide: false }); const g = glowDot('#ffe6bd', 2.6 * s, .32); g.position.set(q.x + x, y * s, q.z + z + .1); const m = mesh(new THREE.PlaneGeometry(1.5, 4.6, 1, 10).rotateX(-Math.PI / 2), refl, { renderOrder: 4 }); m.position.set(q.x + x, .028, q.z + z + .9); this.ctx.scene.add(g, m) } },
  _put(zn, o, x, z, a = 0, y = 0, s = 1) { this.items.push(this.ctx.kit.place(o, Z[zn].x + x, Z[zn].z + z, a, y, s)); return o },
  _at(zn, o) { return { ...o, x: Z[zn].x + o.x, z: Z[zn].z + o.z } },
  /** 墙上的分贝屏（真的会跳） */
  _screen(zn, x, z, y = 1.9, s = 1) {
    let v = 11, big = ''; const t = textTex(320, 180, (g, w, h2) => { const bad = v > 55; g.fillStyle = bad ? '#3a1512' : '#0f1c2c'; g.fillRect(0, 0, w, h2); g.fillStyle = '#8fb2c8'; g.font = `22px ${FONT}`; g.textAlign = 'left'; g.fillText('当前环境', 22, 38); g.fillStyle = bad ? '#ff9a7a' : '#e6f3f6'; g.font = `700 82px ${FONT}`; g.fillText(v, 20, 122); g.font = `24px ${FONT}`; g.fillText('分贝', 30 + String(v).length * 46, 120); g.fillStyle = bad ? '#ff7a5a' : '#8fe0c2'; g.font = `700 34px ${FONT}`; g.textAlign = 'right'; g.fillText(v < 26 ? '优' : v < 45 ? '良' : v < 58 ? '尚可' : '不体面', w - 22, 50); g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 24; i++) g.fillRect(22 + i * 11.6, 160 - Math.min(26, 3 + Math.abs(Math.sin(i * 1.7)) * v * .34), 7, Math.min(26, 3 + Math.abs(Math.sin(i * 1.7)) * v * .34)) })
    const m = mesh(new THREE.PlaneGeometry(1.75 * s, .98 * s), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(Z[zn].x + x, y, Z[zn].z + z); this.ctx.scene.add(m); this.screens.push(n => { if (n !== v) { v = n; t.userData.redraw() } }); void big; return m
  },
  /** 墙上的字牌 */
  _plaque(zn, x, y, z, text, o = {}) { const L = text.split('|'), w = o.w || 1.6, hh = o.h || .5, t = textTex(w * 160 | 0, hh * 160 | 0, (g, W, H2) => { g.fillStyle = o.bg || '#f7f5ef'; g.fillRect(0, 0, W, H2); g.fillStyle = o.c || '#5f6b72'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((s, i) => { g.font = `${i ? '' : '700 '}${(i ? .20 : L.length > 1 ? .30 : .46) * H2 * (o.k || 1) | 0}px ${FONT}`; g.fillText(s, W / 2, H2 * (i + .75) / (L.length + .5)) }) }), m = mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: t, fog: false, color: o.lum || '#cfd3dc' })); m.position.set(Z[zn].x + x, y, Z[zn].z + z); if (o.rx) m.rotation.x = o.rx; this.ctx.scene.add(m); return m },

  // ═════════ 花园（后门、塔、无边水池） ═════════
  _garden(ctx) {
    const { kit, scene, env } = ctx, q = Z.garden; this._shell('garden', { open: true, w: 11, d: 8, tint: '#7f8a90' }); const c = this.cl, P = (...a) => this._put('garden', ...a)
    c.box(22.6, 4.4, .4, { p: [q.x, 0, q.z - 8.3], c: '#f0f0ec', bev: .04, sh: [0, .8, 2, 1] }); ctx.collider(q.x, q.z - 8.2, 23, .6); for (let i = 0; i < 6; i++) c.grid((u, v) => [q.x - 9.4 + i * 3.7 + u * 1.7, 1 + v * 2.4, q.z - 8.08], 1, 2, { c: '#cfe4ee', e: done() ? .75 : .35 })
    // 无边水池：月亮在里头，一动不动
    const pool = mesh(new THREE.PlaneGeometry(9, 5.4, 12, 14).rotateX(-Math.PI / 2), shader({ u: { w: { value: done() ? 1 : 0 } }, f: `uniform float w; void main(){ vec2 p=vW.xz-vec2(${(q.x + 3).toFixed(1)},${(q.z - 1.6).toFixed(1)}); vec2 n=(texture2D(tW,p*.12+eTime*.02).xy-.5)*w*.9; p+=n; vec3 c=mix(vec3(.02,.05,.12),vec3(.10,.19,.36),smoothstep(3.,-3.,p.y)); vec2 m=p-vec2(-1.2,.35); m.y*=1.35; float d=length(m); c+=vec3(.95,.97,1.)*smoothstep(.62,.58,d)*(.85+.25*texture2D(tN,m*.3).r)+vec3(.35,.5,.8)*exp(-d*1.1)*.6; vec2 s=floor(p*5.); float h=fract(sin(dot(s,vec2(12.9,78.2)))*4375.); c+=step(.965,h)*smoothstep(.16,.0,length(fract(p*5.)-.5))*.7; gl_FragColor=vec4(c,1.); }` })); pool.position.set(q.x + 3, .06, q.z - 1.6); scene.add(pool); for (const [x, z, w, d] of [[3, -4.45, 9.4, .24], [3, 1.25, 9.4, .24], [-1.6, -1.6, .24, 5.7], [7.6, -1.6, .24, 5.7]]) c.box(w, .16, d, { p: [q.x + x, 0, q.z + z], c: '#e3e2dc', bev: .02 }); ctx.collider(q.x + 3, q.z - 1.6, 9.4, 5.6)
    P(kit.pagodas({ s: .2, single: true }), -7.4, -4.4); ctx.collider({ type: 'circle', x: q.x - 7.4, z: q.z - 4.4, r: 1.5 }); P(kit.bench({ style: 'stone' }), -4.2, -3.2, .25); P(kit.bambooGrove({ n: 8 }), 9.6, -6.4); P(kit.bambooGrove({ n: 6, seed: 4 }), -10, -6.8); P(kit.silentSign({ text: '请勿出声' }), -9.2, 2.8); P(kit.rocks({ s: .5, n: 4 }), 9.4, 3.4); P(kit.stoneLantern({}), -1.9, 3.2)
    ctx.bench(this._at('garden', { id: 'luoquan', x: -4.2, z: -3.2, face: .5, view: { pull: .5 } })); ctx.npc(this._at('garden', { id: 'cat_fuzong', char: 'cat', opts: { color: 'black' }, x: -8.5, z: 3.1, face: .6, idle: 'sit', solid: false, blob: .24 }))
    ctx.interact(this._at('garden', { id: 'garden_in', x: -1, z: -7.5, r: 1.3, label: '进去', name: '后门' })); this._plaque('garden', -1, 2.9, -8.05, done() ? '（牌子拆了）' : '静音楼|请勿惊扰您自己', { w: 2.6, h: .7 }); c.box(1.7, 2.35, .1, { p: [q.x - 1, 0, q.z - 8.08], c: '#8fa6b4', ro: .15 })
    if (S.flags.c5_shore) ctx.npc(this._at('garden', { id: 'luozong', char: 'luozong', name: '罗总', x: 1.2, z: -6.9, face: .3 })); void env
  },

  // ═════════ 一层：大堂 + 展廊（走慢点） ═════════
  _f1(ctx) {
    const { kit } = ctx, z = 'f1', P = (...a) => this._put(z, ...a), I = o => ctx.interact(this._at(z, o)); this._shell(z, { win: [-8, 1, 5], tint: '#aab0bd', carpet: 1 })
    // 大堂
    this._part(z, -10, 3, 4.6, 3); this._part(z, 7.6, 3, 10, 3)
    P(kit.hotelCounter({ w: 3.2 }), -7, 4.3); P(kit.hotelColumn({ h: 1.6 }), -2.2, 4.3); P(kit.hotelBench({}), 8.4, 6.9, -1.57); P(kit.pot({ kind: 'orchid' }), 9.2, 4); P(kit.robotVacuum({}), 3, 7.6)
    ctx.add(buffet(), Z.f1.x - .2, Z.f1.z + 4.5); I({ id: 'look_wuyin', x: -.2, z: 4.6, r: 1.5, label: '看看', name: '自助台' }); I({ id: 'look_fangka', x: -7.8, z: 5, r: 1.4, label: '拿起', name: '房卡套' })
    this._screen(z, 2.4, 3.13, 1.72, .9); this._plaque(z, -7, 1.7, 3.13, '满意度　98.6%|未填写问卷者计为满意', { w: 2.4, h: .8, bg: '#14263c', c: '#e8f0ea', lum: '#ffffff' }); I({ id: 'look_manyi', x: -4.9, z: 3.9, r: 1.3, label: '看看', name: '满意度大屏' })
    const box = lump([[G.box(.5, 1.1, .36), '#efece4', { p: [0, .55, 0] }], [G.box(.52, .05, .38), '#c9c5ba', { p: [0, 1.1, 0] }]]); ctx.add(box, Z.f1.x + 9.3, Z.f1.z + 5.3, -1.2); I({ id: 'look_yijianxiang', x: 9.2, z: 5.3, r: 1.3, label: '看看', name: '意见箱' })
    const di = diffuser(ctx); ctx.add(di, Z.f1.x + 4.1, Z.f1.z + 3.6); I({ id: 'diffuser', x: 4.1, z: 3.9, r: 1.2, label: '看看', name: '香薰机' })
    this._moons(z, [[-7, 6.6], [.6, 6.2], [7.4, 5.6, 2.5, .8], [-7.6, .6, 2.6], [3.4, .4, 2.6], [-6, -5.8], [4.6, -5.8]])
    // 展廊：空心砖 + 一个来回走的管家
    this._part(z, -5.4, -2.4, 10, -2.4); this._part(z, 1.2, 3, 1.2, .9); this._part(z, -2.8, -2.4, -2.8, -.6)
    for (const [k, x, t] of [['bell', -9.2, '铃铛（已去舌）'], ['drum', -.6, '鼓（请用眼睛听）'], ['bird', 9.2, '鸟（纸制，免喂）']]) { P(kit.exhibit({ kind: k, label: t }), x, k === 'drum' ? 2.1 : 1.9); I({ id: 'ex_' + k, x, z: 1.6, r: 1.25, label: '看看', name: t.split('（')[0] }) }
    this._tiles(z, [[6.1, 1.6], [6.1, .7], [5, 1.6], [3.4, -.6], [3.4, .3], [2.4, -1.5], [-.2, -.2], [-1.2, -.9], [-1.2, .1], [-4, .5], [-5.2, -.3], [-5.2, -1.2], [-7.1, .4]])
    // 客房走廊
    const c = this.cl, dx = Z.f1.x; for (const x of [-4.6, -1.7, 7.4]) { c.box(1.2, 2.3, .08, { p: [dx + x, 0, Z.f1.z - 8.96], c: '#d8d3c6', bev: .02 }); this._plaque(z, x, 2.55, -8.8, ({ '-4.6': '101 放松', '-1.7': '102 非常放松', 7.4: '楼梯' })[x], { w: 1.1, h: .26 }) } c.grid((u, v) => [dx - 1.22 + u * .16, .06 + v * 2.2, -8.9 + Z.f1.z], 1, 1, { c: '#ffd9a0', e: 1.2 }); ctx.lamp({ x: dx - 1.2, y: 1.4, z: Z.f1.z - 8.2, color: '#ffc98a', intensity: .5, range: 4, always: 1, halo: .3 })
    P(kit.hotelBench({}), 2.4, -8.2); P(kit.pot({ kind: 'bamboo' }), -9.2, -8.1); const tank = fishTank(); ctx.add(tank, Z.f1.x - 7.2, Z.f1.z - 8); I({ id: 'skit_hotel_fish', x: -7.2, z: -7.6, r: 1.4, label: '看看', name: '金鱼' }); this._plaque(z, 3.4, 2.75, -8.8, '自然', { w: .7, h: .26 }); I({ id: 'look_niaoming', x: 3.4, z: -8, r: 1.2, label: '听听', name: '小喇叭' })
    if (!done()) { this._g({ id: 'g1', path: [[-8.4, .2], [7.6, .2], [7.6, -1.2], [-8.4, -1.2]], troop: 'yue_1' }, z); this._g({ id: 'g2', path: [[8.4, -5.4], [-.4, -5.4]], troop: 'yue_2', wait: 2.4, len: 4.2 }, z) }
    if (!S.flags.c4_guest) ctx.trigger(this._at(z, { id: 'guest', x: -2.2, z: -6.6, w: 3.4, d: 4.2 }))
    I({ id: 'up1', x: 7.4, z: -8.1, r: 1.3, label: '上楼', name: '楼梯' }); I({ id: 'skit_lamp', x: 2.4, z: -7.6, r: 1.1, label: '坐下', verb: '歇歇', name: '长凳' })
  },
  _tiles(zn, L) { const q = Z[zn], n = L.length, im = new THREE.InstancedMesh(new THREE.BoxGeometry(.96, .05, .86), new THREE.MeshStandardMaterial({ color: '#4c5d80', roughness: .35 }), n), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(); L.forEach(([x, z], i) => { im.setMatrixAt(i, M.compose(new THREE.Vector3(q.x + x, .012, q.z + z), Q.setFromEuler(E.set(.012 * (i % 3 - 1), .02 * (i % 2), .016 * (i % 3 - 1))), new THREE.Vector3(1, 1, 1))); if (!done()) this.st.tile(q.x + x, q.z + z, .92, .84) }); im.receiveShadow = true; this.ctx.scene.add(im) },
  _g(o, zn) { if (S.flags['won:hotel:' + o.id]) return; const q = Z[zn]; return this.st.guard({ ...o, path: o.path.map(([x, z]) => [q.x + x, q.z + z]) }) },
  /** 会升降的门：一道发光的矮栅，zn 内从 x0 到 x1 */
  _gate(zn, flag, x0, x1, z, vertical) { const q = Z[zn], p = vertical ? this._gateGeo(q.x + z, q.z + (x0 + x1) / 2, x1 - x0, 1.57) : this._gateGeo(q.x + (x0 + x1) / 2, q.z + z, x1 - x0, 0), col = this.ctx.collider({ type: 'box', x: p.position.x, z: p.position.z, w: vertical ? .3 : x1 - x0, d: vertical ? x1 - x0 : .3 }), open = quick => { S.flags[flag] = 1; col(); if (quick) p.visible = false; else { const y = p.position.y; let t = 0; const off = this.ctx.eng.onUpdate(dt => { t = Math.min(1, t + dt / 1.3); p.position.y = y - 1.7 * ss(0, 1, t); if (t >= 1) { p.visible = false; off() } }) } }; if (S.flags[flag] || done()) open(true); return open },
  _gateGeo(x, z, w, a) { const g = lump([...Array.from({ length: Math.round(w / .28) }, (_, i) => [G.box(.05, 1.3, .05), '#dfe6ea', { p: [-w / 2 + .14 + i * .28, .65, 0] }]), [G.box(w, .07, .09), '#c9b27a', { p: [0, 1.3, 0] }], [G.box(w, .07, .09), '#c9b27a', { p: [0, .12, 0] }]]); g.position.set(x, 0, z); g.rotation.y = a; this.ctx.scene.add(g); return g },

  /** 102 房：只在那场戏里用的小布景 */
  _room(ctx) {
    const { kit } = ctx, z = 'room', P = (...a) => this._put(z, ...a); this._shell(z, { w: 3.4, d: 2.6, win: [1.3], tint: '#b7a894', carpet: 1 }); P(kit.hotelBed({}), -1.7, -1.1); P(kit.table({ w: .7, d: .5, props: 'letters' }), .1, -1.9); this._plaque(z, .1, 1.75, -2.36, '您此刻放松吗？|□ 非常放松　□ 放松', { w: 1.5, h: .56, bg: '#fbf8ef', lum: '#ffffff' })
    ctx.lamp({ x: Z.room.x - .3, y: 2.1, z: Z.room.z - .6, color: '#ffcf96', intensity: .85, range: 6, always: 1, halo: .3 })
  },

  // ═════════ 二层：月光走廊（转镜子） ═════════
  _f2(ctx) {
    const { kit } = ctx, z = 'f2', P = (...a) => this._put(z, ...a), I = o => ctx.interact(this._at(z, o)); this._shell(z, { win: [-3.4, 2.6], tint: '#9fa8ba' }); const W = [[-10, -9, 10, -9], [10, -9, 10, 9], [10, 9, -10, 9], [-10, 9, -10, -9]]
    // 前厅：一面镜子，教学
    this._part(z, -10, 2.6, -1.4, 2.6); this._part(z, 1.4, 2.6, 10, 2.6); const g1 = this._gate(z, 'hot_g1', -1.4, 1.4, 2.6)
    this._window(z, -10, 5.6, 1); this.mb.source({ x: -9.8, z: 5.6, dx: 1, dz: 0, walls: W, on: true }); const T = S.flags
    this.mb.mirror({ id: 'm1', x: 3.6, z: 5.6, k: T.hot_g1 ? 5 : 2 }); this.mb.goal({ id: 'r1', x: 3.6, z: 3.35, on: () => { g1(); this._chime('月光照到石莲，矮栅自己落下去了') } }); if (T.hot_g1 || done()) this.mb.goals.at(-1).done = true
    P(kit.hotelColumn({ h: 1.5 }), -6.4, 3.6); P(kit.hotelBench({}), 7.6, 8.1, 3.14); P(kit.pot({ kind: 'orchid' }), -9.2, 8); this._screen(z, -5.6, 2.74, 1.72, .9); this._plaque(z, 7.4, 1.6, 2.74, '本层照明由月亮赞助|如需关灯，请联系月亮', { w: 2.6, h: .7 })
    this._moons(z, [[-7.4, 7.2, 2.7, .8], [8.2, 6.4, 2.7, .8], [-1, .2, 2.7, .8], [1.2, -5.2, 2.7, .7]])
    // 长廊：三面镜子，光要拐三个弯；拐弯的那一段正好扫过管家的路
    this._part(z, -4.6, -1.2, 6.4, -1.2); this._window(z, 10, -5.6, -1); this.mb.source({ x: 9.8, z: -5.6, dx: -1, dz: 0, walls: W })
    this.mb.mirror({ id: 'm2', x: 7.6, z: -5.6, k: T.hot_g2 ? 1 : 0 }); this.mb.mirror({ id: 'm3', x: 7.6, z: .8, k: T.hot_g2 ? 1 : 3 }); this.mb.mirror({ id: 'm4', x: -7, z: .8, k: T.hot_g2 ? 3 : 2 })
    const g2 = this._gate(z, 'hot_g2', -8.8, -6, -5.2, true); this._part(z, -5.2, -6, -5.2, -4.4); this._part(z, -10, -4.4, -5.2, -4.4)
    this.mb.goal({ id: 'r2', x: -7, z: -3.6, on: () => { g2(); this._chime('楼梯口的栅栏也落下去了') } }); if (T.hot_g2 || done()) this.mb.goals.at(-1).done = true
    if (!done()) { this._g({ id: 'g3', path: [[4.6, .7], [-4.6, .7]], troop: 'yue_3', len: 5 }, z); this._g({ id: 'g4', path: [[5.2, -7.4], [-3.6, -7.4], [-3.6, -3], [5.2, -3]], troop: 'yue_4', len: 4.2, speed: 1 }, z) }
    if (!S.flags.c4_steward) ctx.trigger(this._at(z, { id: 'steward', x: 0, z: 1.2, w: 3.4, d: 1.8 }))
    P(kit.exhibit({ kind: 'chime', label: '风铃（风已停用）' }), 9, 1.7); I({ id: 'ex_chime', x: 9, z: 1.5, r: 1.2, label: '看看', name: '风铃' }); I({ id: 'skit_hotel_slippers', x: -9, z: 1.6, r: 1.2, label: '看看', name: '拖鞋' }); ctx.add(slippers(), Z.f2.x - 9.2, Z.f2.z + 1.7)
    this.cl.box(1.2, 2.3, .08, { p: [Z.f2.x - 7.4, 0, Z.f2.z - 8.96], c: '#d8d3c6', bev: .02 }); this._plaque(z, -7.4, 2.55, -8.8, '楼梯', { w: .8, h: .26 }); I({ id: 'up2', x: -7.4, z: -8.1, r: 1.3, label: '上楼', name: '楼梯' }); I({ id: 'down2', x: -9.2, z: 6.8, r: 1.1, label: '下楼', name: '楼梯' }); this.cl.box(.08, 1.25, 1.2, { p: [Z.f2.x - 9.96, 0, 6.8], c: '#c9c3b4', bev: .02 })
  },
  _window(zn, x, z, s) { const q = Z[zn], c = this.cl; c.box(.34, .7, 1.5, { p: [q.x + x + s * -.02, 1.2, q.z + z], c: '#e9edf2', bev: .03 }); c.box(.36, .5, 1.2, { p: [q.x + x, 1.3, q.z + z], c: '#dbeaff', e: 1.5, bev: .01 }) },
  _chime(t) { const g = window.game; g.audio.sfx('timing_perfect'); g.ui.toast(t); this.st.level = 34 },

  // ═════════ 三层：镜廊 → 听力展厅（敲铃引人）→ 罗总的本子 ═════════
  _f3(ctx) {
    const { kit } = ctx, z = 'f3', P = (...a) => this._put(z, ...a), I = o => ctx.interact(this._at(z, o)), W = [[-10, -9, 10, -9], [10, -9, 10, 9], [10, 9, -10, 9], [-10, 9, -10, -9]].map(([a, b, c, d]) => [a + 40, b, c + 40, d]); this._shell(z, { win: [], tint: '#98a2b8' })
    // 镜廊
    this._part(z, -10, 4.2, 7, 4.2); this.wallMirrors = []; for (let i = 0; i < 6; i++) { const m = kit.mirror({ w: 1.7, h: 2.1 }); ctx.add(m, Z.f3.x - 8.4 + i * 2.7, Z.f3.z + 4.52, 0, 1, { y: 0 }) }
    this._skylights(z, [[-7, 6.6], [-3, 7.2], [1.4, 6.6], [5.4, 7.2]])
    this.mirS = { x: 10, z: 6.3, dx: -1, dz: 0, walls: W, on: false }; this.mirS.x = Z.f3.x + 9.8; this.mb.source(this.mirS); this.mm = this.mb.mirror({ id: 'mm', x: Z.f3.x + 1.6, z: 6.3, k: 1, fixed: true }); ctx.trigger(this._at(z, { id: 'mirror', x: 0, z: 6.4, w: 2, d: 5.2 }))
    // 展厅：正中的过道有两个面对面站着的管家，一步不挪
    this._part(z, -10, -2.6, -1.5, -2.6); this._part(z, 1.5, -2.6, 10, -2.6); this._part(z, -4.6, 4.2, -4.6, 1.9); this._part(z, 4.2, 1.2, 4.2, -.9)
    if (!done()) { this._g({ id: 'g5', path: [[-1.7, -1.5]], face: 'e', troop: 'yue_5', len: 5.4, half: .62 }, z); this._g({ id: 'g6', path: [[1.7, -.7]], face: 'w', troop: 'yue_3', len: 5.4, half: .62 }, z) }
    for (const [i, x, zz, k, t] of [[0, -8.6, .6, 'bell', '撞钟体验（请想象）'], [1, 8.4, .2, 'drum', '战鼓体验（请想象）']]) { P(kit.exhibit({ kind: k, label: t }), x, zz); I({ id: 'ring', x, z: zz + .3, r: 1.65, label: '敲一下', verb: '拧发条', name: t.split('（')[0], k: i }) }
    this._screen(z, 7.2, -2.47, 1.72, .9); this._plaque(z, -6, 1.6, -2.47, '听力展厅|展品均已消音，如发出声音，属展品自愿', { w: 3.6, h: .76, k: .9 })
    this._moons(z, [[-7.4, .2, 2.6, .9], [7, 1.4, 2.6, .9], [0, -.8, 2.9, .7]])
    // 本子墙
    for (let i = 0; i < 6; i++) P(kit.shelf({ w: 2.6, h: 2.9, rows: 6, fill: i < 1 ? 'jars' : 'books', seed: i + 3 }), -7.6 + i * 2.72, -8.55); const tb = lump([[G.box(.5, .36, .03), '#1b2028', { p: [0, 1.15, 0], r: [-.3, 0, 0] }], [G.box(.44, .3, .034), '#bfe6e2', { p: [0, 1.15, .002], r: [-.3, 0, 0] }], [G.cyl(.05, .2, 1, 10), '#e4e1d8', { p: [0, .5, 0] }]]); ctx.add(tb, Z.f3.x + 9, Z.f3.z - 6.9); ctx.lamp({ x: Z.f3.x + 9, y: 1.4, z: Z.f3.z - 6.4, color: '#a9e6e0', intensity: .5, range: 3.4, always: 1, halo: .2 }); ctx.lamp({ x: Z.f3.x - 2, y: 2.6, z: Z.f3.z - 6, color: '#ffd29a', intensity: .9, range: 8, always: 1, halo: 0 })
    P(kit.chair({}), -3, -6.3, 2.6); P(kit.table({ w: 1.3, d: .7, props: 'letters' }), -3.4, -5.2); if (!S.flags.c4_ledger) ctx.trigger(this._at(z, { id: 'ledger', x: 0, z: -4.4, w: 6, d: 2.4 }))
    I({ id: 'books', x: -.6, z: -7.6, r: 1.6, label: '翻翻', name: '一千二百年的本子' }); I({ id: 'up3', x: 8.4, z: -5, r: 1.3, label: '上楼', name: '顶楼' }); this.cl.box(.08, 1.3, 1.2, { p: [Z.f3.x + 9.96, 0, -5], c: '#c9b27a', bev: .02 }); I({ id: 'down3', x: 9.1, z: 7.6, r: 1.1, label: '下楼', name: '楼梯' }); this.cl.box(.08, 1.25, 1.2, { p: [Z.f3.x + 9.96, 0, 7.6], c: '#c9c3b4', bev: .02 })
  },
  _skylights(zn, L) { const q = Z[zn]; for (const [x, z] of L) { const m = mesh(new THREE.PlaneGeometry(1.7, 1.5).rotateX(-Math.PI / 2), shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, v: 'varying vec2 vU;', vm: 'vU=uv;', f: 'varying vec2 vU; void main(){ vec2 e=min(vU,1.-vU); float a=smoothstep(0.,.12,min(e.x,e.y))*step(.03,abs(vU.x-.5)); gl_FragColor=vec4(vec3(.45,.62,.95)*a*.42,1.); }' }), { renderOrder: 6 }); m.position.set(q.x + x, .03, q.z + z); this.ctx.scene.add(m); this.ctx.eng.fx.godrays({ x: q.x + x - .3, z: q.z + z, h: 4.6, count: 2, width: 1, tilt: .18, color: '#a9c8ff', intensity: .16 }) } },

  // ═════════ 顶楼 ═════════
  _top(ctx) {
    const { kit, scene, eng } = ctx, z = 'top', q = Z.top, c = this.cl, P = (...a) => this._put(z, ...a); this._shell(z, { open: true, w: 9, d: 5.4, tint: '#a9afbf' })
    ctx.collider(q.x, q.z - 5.5, 20, .5)
    // 整面玻璃：七扇，能一起开；竖框细得像没有
    this.panes = []; const gm = new THREE.MeshStandardMaterial({ color: '#cfe4ff', transparent: true, opacity: .10, roughness: .05, side: THREE.DoubleSide, depthWrite: false })
    for (let i = 0; i < 7; i++) { const g = new THREE.Group(), w = 18 / 7, p = mesh(new THREE.PlaneGeometry(w - .08, 4.2).translate(w / 2, 2.1, 0), gm, { renderOrder: 15 }), f = lump([[G.box(.07, 4.3, .08), '#e6e4dc', { p: [.03, 2.15, 0] }], [G.box(.07, 4.3, .08), '#e6e4dc', { p: [w - .03, 2.15, 0] }], [G.box(w, .07, .08), '#e6e4dc', { p: [w / 2, 4.27, 0] }], [G.box(w, .07, .08), '#e6e4dc', { p: [w / 2, .05, 0] }]]); g.add(p, f); g.position.set(q.x - 9 + i * w, 0, q.z - 5.4); scene.add(g); this.panes.push(g); if (done()) g.rotation.y = 1.25 + (i % 3) * .1 }
    // 白纱
    const cm = shader({ transparent: true, side: THREE.DoubleSide, depthWrite: false, u: this.cu = { gust: { value: done() ? .3 : 0 } }, v: 'uniform float gust; varying vec2 vU; varying float vS;', vm: 'vU=uv; float k=1.-uv.y; float t=eTime; float w=sin(uv.x*22.+position.x)*.09; transformed.z+=w+gust*k*(1.6+.9*sin(t*5.+uv.x*4.+modelMatrix[3].x)+.5*sin(t*9.+uv.y*8.)); transformed.y+=gust*k*k*(1.+.4*sin(t*6.+modelMatrix[3].x)); transformed.x+=gust*k*.5*sin(t*4.+modelMatrix[3].x*2.); vS=w+gust*.25*sin(t*5.+uv.x*14.);', f: 'varying vec2 vU; varying float vS; void main(){ float s=.62+vS*2.4; vec3 c=(eAmb*2.2+eLightCol*.22)*s+vec3(.05,.07,.12); gl_FragColor=vec4(c,.62+.2*vS*3.); }' })
    for (const x of [-8.3, -5.9, 5.9, 8.3]) { const m = mesh(new THREE.PlaneGeometry(1.7, 4.1, 14, 16), cm, { renderOrder: 16 }); m.position.set(q.x + x, 2.15, q.z - 5.05); scene.add(m) }
    // 机器：不大，一直在轻轻呼气
    this.mach = kit.windStopper({ h: 2.7, active: !done() }); this.dead = kit.windStopper({ h: 2.7, active: false }); this.dead.position.set(q.x + 5.4, 0, q.z - 2.6); this.dead.visible = false; scene.add(this.dead); ctx.add(this.mach, q.x + 5.4, q.z - 2.6, 0, 1, { y: 0 }); this.mg = glowDot('#9ff0e4', 3.2, done() ? 0 : .3); this.mg.position.set(q.x + 5.4, 1.6, q.z - 2); scene.add(this.mg); this._plaque(z, 5.4, .52, -1.55, '定风|Powered by 快到', { w: .95, h: .34, bg: '#1b2c2f', c: '#a9e6da', lum: '#ffffff', rx: -.2 })
    // 三把椅子、三杯茶
    for (const [x, zz, a] of [[-2.3, .2, .5], [-.4, .75, 0 + Math.PI], [1.5, .2, -.5]]) P(armchair(kit), x, zz, a); ctx.add(teaTable(), q.x - .4, q.z - .75); this.cup = new THREE.Vector3(q.x - .4, .60, q.z - .6)
    P(kit.pot({ kind: 'bamboo' }), -8.3, 3.6); this._screen(z, -8.6, 1.2, 1.3, .8).rotation.y = 1.2; P(kit.rug({ w: 6, d: 3.6, pattern: 'mat' }), -.4, 0); if (!done()) P(kit.chair({}), -.4, -2.05, 0)
    if (!done()) { this.luo = ctx.npc({ id: 'luozong', char: 'luozong', name: '罗总', x: q.x - .4, z: q.z - 2.02, face: 0, idle: 'idle', talk: false }) }
    ctx.lamp({ x: q.x - .4, y: 2.6, z: q.z + 1.4, color: '#ffdcae', intensity: .7, range: 8, always: 1, halo: 0 }); ctx.interact({ id: 'down4', x: q.x + 8.2, z: q.z + 3.8, r: 1.2, label: '下楼', name: '楼梯' }); void eng; void c
  },

  // ───── 每帧 ─────
  _tick(dt, t) {
    const { eng } = this.ctx, p = eng.player; let zn = null; for (const k in Z) { const q = Z[k]; if (Math.abs(p.x - q.x) < 14 && Math.abs(p.z - q.z) < 14) { zn = k; break } }
    if (zn && zn !== this.zone) { this.zone = zn; const q = Z[zn], open = zn === 'top', g = zn === 'garden', hw = 15.5 * .268 * Math.min(1.8, innerWidth / innerHeight), bx = Math.max(4.2, 10.4 - hw), tx = Math.max(3, 8.6 - hw); /* 竖屏看得窄，镜头要能跟到墙边，不然主角半个身子在画外 */ eng.cam.config(open ? { dist: 15, pitch: 35, horizon: .3, bendLen: 5, lift: 5 } : g ? { dist: 15.5, pitch: 38, horizon: .16 } : { dist: 15.5, pitch: 41, vista: 0 }); eng.cam.setBounds(open ? { x0: q.x - tx, x1: q.x + tx, z0: q.z - 2, z1: q.z + 4 } : { x0: q.x - bx, x1: q.x + bx, z0: q.z - 5, z1: q.z + 5.6 }); eng.cam.snap(); this.out.visible = open; if (this.ENTRY[zn]) this.st.cp = this._cp(zn) /* 换层就换检查点。别用 ||=：载图第一帧主角还停在上一张图的坐标，会记错楼层 */ }
    if (zn === 'f3' && !this.hintR && !this.wound && !done() && S.flags.c4_mirror && !S.flags.c4_ledger && this.st.live && p.z < 4 && p.z > -2.6) { if ((this._hr = (this._hr || 0) + dt) > 9) { this.hintR = 1; window.game.ui.toast('那口钟和那面鼓，底座上好像有发条', 4200) } }
    if ((this._s = (this._s || 0) + dt) > .18) { this._s = 0; const v = Math.round(this.st.level + Math.sin(t * 3) * .8); for (const s of this.screens) s(done() ? 52 + (Math.sin(t) * 6 | 0) : v) }
    if (this.mg && !this.off) this.mg.material.opacity = done() ? 0 : .22 + .12 * Math.sin(t * 1.6)
  },
  ENTRY: { f1: [-4, 7.2, 'n'], f2: [-8, 6.8, 'e'], f3: [8, 7, 'w'], top: [6.6, 3.6, 'w'], garden: [-1, -6.4, 's'] },
  _cp(zn) { const [x, z, f] = this.ENTRY[zn]; return { x: Z[zn].x + x, z: Z[zn].z + z, f } },
  async floor(g, zn, at) { // 上下楼
    const e = g.eng; g.audio.sfx('door_auto', { vol: .5 }); await g.ui.fade('out', .4); this.st.cp = this._cp(zn); const c = at ? { x: Z[zn].x + at[0], z: Z[zn].z + at[1], f: at[2] } : this.st.cp; e.player.teleport(c.x, c.z, c.f); this.zone = null; this._tick(0, 0); if (!g.story.running) { await g.ui.fade('in', .5); g.ui.place(Z[zn].n, '') ; g.world.autosave() }
  },

  on: {
    enter: [{ scene: 'ch4_lobby', if: 'c4_boat && !c4_lobby' }],
    trigger: {
      guest: { scene: 'ch4_guest', if: 'c4_lobby' }, steward: { scene: 'ch4_steward', if: 'c4_lobby' }, mirror: { scene: 'ch4_mirror', if: 'c4_lobby' }, ledger: { scene: 'ch4_ledger', if: 'c4_mirror' },
    },
    talk: Object.assign({ luozong: 'npc_luozong_5' }, Object.fromEntries(['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map(id => [id, async g => { // 从背后拍肩：先手；睡着的别吵醒
      const q = def.st.guards.find(x => x.id === id); if (!q) return; if (q.asleep) return g.ui.toast('睡着了。嘴还是微笑的'); def.st.busy = true; const r = await g.battle(q.troop, { ambush: 'pre' }); def.st.busy = false; if (r.win) { S.flags['won:hotel:' + id] = 1; q.remove(); g.ui.toast('他把牌子翻过去垫在屁股底下，坐了') } else q.reset()
    }]))),
    interact: {
      mirror: (g, it) => def.mb.turn(it.m),
      up1: g => S.flags.c4_guest || done() ? def.floor(g, 'f2') : g.ui.toast('102 的门缝里，有人在朝这边招手'), up2: g => def.floor(g, 'f3'), down2: g => def.floor(g, 'f1', [7.4, -7, 's']), down3: g => def.floor(g, 'f2', [-7.4, -7.2, 's']), down4: g => def.floor(g, 'f3', [8, -5.2, 'w']),
      up3: async g => { if (done()) return def.floor(g, 'top'); if (!S.flags.c4_mirror) { await def.floor(g, 'f3'); return g.ui.toast('镜子那边，好像有什么没看清') } if (!S.flags.c4_ledger) return g.ui.toast('先看看那一墙的本子'); await def.floor(g, 'top', [-2.4, 3.4, 'n']); return g.story.run('ch4_luo') },
      garden_in: g => done() ? def.floor(g, 'f1') : g.ui.toast('锁着'),
      ring: async (g, it) => { // 展品底座上有个发条：拧上，五秒后自己响
        const T = stagecraft(g); if (def.wound) return g.ui.toast('发条正走着'); g.eng.player.play('give', {}); T.sfx('mouse'); await T.wait(.35); def.wound = def.hintR = 1; g.ui.toast('底座上有个发条。拧上了，五秒以后它自己响。走')
        const map = g.eng.mapRoot; T.wait(5).then(() => { def.wound = 0; if (g.eng.mapRoot !== map) return; T.sfx(it.k ? 'hit_heavy' : 'bell_temple', { vol: .8 }); def.st.noise(it.x, it.z, 13, 1.6, 10) })
      },
      diffuser: g => g.ui.toast('松弛感香薰。前调：不催。中调：不急。尾调：发票另开', 3600), books: g => g.ui.toast('冬月初三。冬月初三。冬月初三。每一年的冬月初三'),
      ex_bell: g => g.ui.toast('标签：铃铛。舌头已由本馆代为保管'), ex_drum: g => g.ui.toast('标签：鼓。请用眼睛听'), ex_bird: g => g.ui.toast('标签：鸟。它同意了'), ex_chime: g => g.ui.toast(done() ? '叮。叮叮。叮叮叮。' : '标签：风铃。风已停用，敬请谅解'),
    },
  },
  calls: {},
}
const refl = shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, v: 'varying vec2 vU;', vm: 'vU=uv*2.-1.;', f: 'varying vec2 vU; void main(){ float d=length(vU*vec2(1.,1.)); float a=pow(max(0.,1.-d),1.8); gl_FragColor=vec4(vec3(1.,.86,.62)*a*.34,1.); }' }); refl.userData.shared = true
const mixHex = (a, b, t) => { const c = new THREE.Color(a).lerp(new THREE.Color(b), clamp(t)); return '#' + c.getHexString() }
/** 光洁的地：石材的淡纹 + 假反射（窗光拖成长条） */
function floorMat(tint, carpet) {
  const m = new THREE.MeshStandardMaterial({ color: tint, roughness: carpet ? .9 : .35 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', carpet ? 'vec2 P=vFogW.xz; float h=fract(sin(dot(floor(P*26.),vec2(12.9,78.2)))*4375.); vec2 q=abs(fract(P*.5)-.5); diffuseColor.rgb*=(.86+.14*h)*(.93+.07*smoothstep(.02,.03,abs(q.x-q.y)));' : 'vec2 P=vFogW.xz; vec2 q=abs(fract(P/2.)-.5); float j=smoothstep(.496,.488,max(q.x,q.y)); float v=sin(P.x*1.7+sin(P.y*1.1)*1.6+sin(P.x*.6+P.y*2.3))*.5+.5; diffuseColor.rgb*=(.80+.20*j)*(.90+.10*v+.05*fract(sin(dot(floor(P/2.),vec2(12.9,78.2)))*43.));').replace('#include <opaque_fragment>', carpet ? '#include <opaque_fragment>' : 'float gr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.); outgoingLight+=vec3(.30,.42,.66)*gr*(.16+.3*smoothstep(.2,1.,sin(vFogW.x*.9)*.5+.5)); \n#include <opaque_fragment>') }; m.customProgramCacheKey = () => 'hotelfloor' + (carpet ? 1 : 0); return m
}
const buffet = () => { const g = lump([[G.box(2.6, .9, .7), '#efece4', { p: [0, .45, 0] }], [G.box(2.7, .05, .8), '#fbfaf5', { p: [0, .92, 0] }], ...[-.9, 0, .9].map((x, i) => [G.cyl(.26, .2, .05, 18), '#f8f7f2', { p: [x, .97, 0] }]), ...Array.from({ length: 15 }, (_, i) => [G.cyl(.07, .07, .012, 9), ['#e6c98a', '#c9b79a', '#d8c4a4'][i / 5 | 0], { p: [-.9 + (i / 5 | 0) * .9 + Math.cos(i * 2.4) * .1, 1 + (i % 5) * .012, Math.sin(i * 2.4) * .1], r: [.3 * Math.sin(i), 0, .3 * Math.cos(i)] }])]); g.userData.colliders = [{ type: 'box', x: 0, z: 0, w: 2.7, d: .8 }]; return g }
const diffuser = ctx => { const g = lump([[G.lathe([[0, 0], [.2, 0], [.22, .1], [.12, .5], [.05, .62]]), '#f2f0ea', { p: [0, .7, 0] }], [G.box(.4, .7, .4), '#dedbd0', { p: [0, .35, 0] }]]); let t = 0; g.userData.colliders = [{ type: 'circle', x: 0, z: 0, r: .28 }]; g.userData.update = dt => { if ((t += dt) > .7) { t = 0; if (Math.abs(ctx.eng.player.x - g.position.x) < 14) ctx.eng.fx.burst('smoke', { x: g.position.x, y: 1.4, z: g.position.z }, { n: 1, scale: .5, color: '#dfe8f4' }) } }; return g }
const fishTank = () => { const g = lump([[G.box(1.3, .7, .5), '#e6e3da', { p: [0, .35, 0] }], [G.box(1.3, .04, .5), '#fbfaf5', { p: [0, 1.34, 0] }]]), w = mesh(new THREE.BoxGeometry(1.24, .6, .44).translate(0, 1.02, 0), new THREE.MeshStandardMaterial({ color: '#7fc4dc', transparent: true, opacity: .4, roughness: .05, emissive: '#2a6a8a', emissiveIntensity: .7, depthWrite: false })), F = [0, 1, 2].map(i => { const f = lump([[G.ball(.06, 8), '#f0803a', { s: [1.5, .9, .6] }], [G.box(.06, .08, .01), '#f8b06a', { p: [-.11, 0, 0], r: [0, 0, .78] }]]); g.add(f); f.userData.i = i; return f }); g.add(w); g.userData.colliders = [{ type: 'box', x: 0, z: 0, w: 1.3, d: .5 }]; g.userData.update = (dt, t) => F.forEach((f, i) => { const s = Math.sin(t * .5 + i * 2); f.position.set(s * .42, 1 + .14 * Math.sin(t * .7 + i), .05 * i - .05); f.rotation.y = Math.cos(t * .5 + i * 2) > 0 ? 0 : Math.PI }); return g }
const slippers = () => lump([-.09, .09].flatMap(x => [[G.box(.13, .03, .3), '#f6f4ee', { p: [x, .02, 0], r: [0, x, 0] }], [G.ball(.075, 10), '#ffffff', { p: [x, .05, .06], s: [1, .7, 1.1] }]]))
const armchair = kit => { const c = new kit.Clay(3); c.hit('circle', 0, 0, .42); c.box(.78, .3, .7, { p: [0, .16, 0], c: '#ece7da', l: 'fabric', bev: .09 }); c.box(.78, .62, .16, { p: [0, .4, -.32], c: '#e6e0d1', l: 'fabric', bev: .07 }); for (const s of [-1, 1]) c.box(.13, .3, .68, { p: [s * .39, .34, 0], c: '#e2dccb', l: 'fabric', bev: .06 }); for (const x of [-.3, .3]) for (const z of [-.26, .26]) c.cyl(.025, .03, .17, 6, { p: [x, 0, z], c: '#8a6a48', l: 'wood' }); return c.build('armchair') }
/** 住店客人：草帽摘了，换成一条包头的白毛巾（浴袍是把花裙子、披肩洗成素白） */
function towel(c) {
  const g = c.mesh?.geometry, M = g?.attributes.aMat; if (!M || c._towel) return; c._towel = 1; const hat = c.head.mats.map(m => m.name === 'straw' || m.name === 'cloth'), I = g.index.array, out = []; for (let k = 0; k < I.length; k += 3) if (!hat[Math.round(M.getX(I[k]))]) out.push(I[k], I[k + 1], I[k + 2])
  g.setIndex(out); c.setLod = () => {}; c.attach('head', lump([[G.ball(.215, 18), '#f4f1ea', { p: [0, -.02, -.03], s: [1.02, .8, 1.04] }], [G.torus(.19, .04, 20), '#ffffff', { p: [0, -.035, -.02], r: [1.42, 0, 0] }], [G.ball(.1, 12), '#ece8df', { p: [0, .12, -.1], s: [1.1, .8, 1.2] }]]))
}
const teaTable = () => { const g = lump([[G.cyl(.48, .48, .045, 26), '#d9cfb8', { p: [0, .5, 0] }], [G.cyl(.07, .24, .48, 12), '#cfc4aa', { p: [0, .24, 0] }], [G.ball(.1, 12), '#7a5a48', { p: [-.05, .6, -.14], s: [1.1, .85, 1.1] }], [G.cyl(.015, .02, .12, 6), '#7a5a48', { p: [.09, .62, -.14], r: [0, 0, -1] }], ...[[-.24, .08], [.02, .2], [.27, .06]].flatMap(([x, z]) => [[G.cyl(.055, .038, .06, 12), '#f6f3ea', { p: [x, .555, z] }], [G.cyl(.048, .048, .006, 12), '#b0762c', { p: [x, .58, z] }]])]); g.userData.colliders = [{ type: 'circle', x: 0, z: 0, r: .45 }]; return g }

// ═════════ 演出 ═════════
/** 灰衣人手里的牌子：真的写着字 */
function sign(a, text, pen) {
  if (!a?.char) return; a.sign?.removeFromParent(); if (!text) return void (a.sign = null); const k = Math.ceil(text.length / Math.ceil(text.length / 6)), L = /　/.test(text) ? text.split(/　+/) : []; if (!L.length) for (let i = 0; i < text.length; i += k) L.push(text.slice(i, i + k)); const big = Math.min(46, 216 / Math.max(...L.map(q => q.length)))
  const t = textTex(256, 176, (g, w, h2) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h2); g.strokeStyle = '#b9b3a2'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h2 - 10); g.fillStyle = pen ? '#2b4f9c' : '#2c3a44'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (pen) { g.translate(w / 2, h2 / 2); g.rotate(-.05); g.translate(-w / 2, -h2 / 2) } g.font = `700 ${big}px ${FONT}`; L.forEach((q, i) => g.fillText(q, w / 2, h2 * (i + .5) / L.length * .86 + h2 * .07)) })
  const o = a.sign = new THREE.Group(), f = mesh(new THREE.PlaneGeometry(.62, .43), new THREE.MeshBasicMaterial({ map: t, fog: false })); f.position.z = .012; const b = lump([[G.box(.66, .47, .018), '#d8d3c4'], [G.box(.03, .4, .02), '#b8a67c', { p: [0, -.36, -.01] }]]); o.add(b, f); o.scale.setScalar(1.18); o.position.set(0, .82, .36); o.rotation.x = -.12; a.obj.add(o)
}
/** 临时叫一个灰衣人出来演戏（不参加巡逻）。at 是层内坐标 */
function extra(id, zn, x, z, f) { const e = def.ctx.eng, q = Z[zn]; e.npcs.get(id)?.remove?.(); const a = e.addNpc({ id, char: 'monk', name: '静音管家', x: q.x + x, z: q.z + z, face: f, talk: false, solid: false }); a._keep = true; a.speed = 2; return a }
const at = (zn, x, z) => ({ x: Z[zn].x + x, z: Z[zn].z + z })
Object.assign(def.calls, {
  // —— 102：想打喷嚏的客人 ——
  async guest_in(g) { // 门缝里伸出一只手，把人拽进去
    const T = stagecraft(g), e = T.eng, p = e.player, d = at('f1', -1.5, -8.15); if (!T.fast) { await Promise.race([p.moveTo(d.x, d.z + .25, { direct: true, speed: 2 }), T.wait(1.6)]); p.stop(); p.face(Math.PI * .8); T.cam({ x: d.x, z: d.z }, { dist: fitDist(e, 2.4, 5), pitch: 27, time: .9 }); await T.wait(.9); T.sfx('cloth'); p.char.face('surprised'); T.tween(.28, k => { p.x = lerp(d.x, d.x + .32, k); p.z = lerp(d.z + .25, d.z - .55, k); p.sync?.(0) }); await T.wait(.24) } T.sfx('door_shut', { vol: .5 }); await g.ui.fade('out', .15)
    const q = Z.room, put = (id, x, z, f) => { const a = hold(g, id); if (a) { a.stop(); a.teleport(q.x + x, q.z + z, f); a._keep = true } }; put('zhouyi', -.45, .35, .95); put('xiaoman', -1.2, .75, 1.1); put('ayun', -1.9, .25, .9); e.npcs.get('guest')?.remove(); const k = def.guest = e.addNpc({ id: 'guest', char: 'tourist1', opts: { recolor: { dress: { pat: 0, sat: .05, val: 1.7 }, shawl: { pat: 0, sat: .05, val: 5 } } }, name: '客人', x: q.x + .75, z: q.z + .2, face: -.75, talk: false, solid: false }); k._keep = true; k.char.face('tired'); k.char.ready.then(() => towel(k.char))
    def.zone = null; def._tick(0, 0); p.char.face('normal'); T.cut({ x: q.x - .2, z: q.z + .35 }, { dist: fitDist(e, 3.6, 6), pitch: 27 }); if (!T.fast) await T.wait(.4); await g.ui.fade('in', .4)
  },
  guest_face(g) { const T = stagecraft(g), k = def.guest; T.cam({ x: k.x - .2, z: k.z }, { dist: fitDist(T.eng, 2, 4.2), pitch: 21, time: 1.4 }); k.char.face('cry'); return T.wait(.6) },
  async guest_sneeze(g) { // 啊——啊——嚏！
    const T = stagecraft(g), k = def.guest; if (T.fast) return; const c = k.char; c.face('surprised'); T.tween(1.1, v => { k.obj.rotation.x = 0; c.obj.rotation.x = -.32 * v }); await T.wait(1.25); c.face('closed'); T.tween(.12, v => { c.obj.rotation.x = lerp(-.32, .55, v) }); T.eng.cam.shake?.(3, 120); for (let i = 0; i < 3; i++) T.eng.fx.burst('splash', { x: k.x - .3, y: 1.1, z: k.z + .4 }, { n: 10, scale: .9, dir: [-2.4, .3, 1.8] }); for (const id of ['zhouyi', 'xiaoman']) T.find(id)?.play('hit', {}); T.wait(.5).then(() => T.tween(.5, v => { c.obj.rotation.x = .55 * (1 - v) }))
  },
  async guest_corridor(g) { // 走廊里：灰衣人举着牌子跑来跑去，不知道先给谁看
    const T = stagecraft(g), e = T.eng; if (T.fast) return; await g.ui.fade('out', .3); const p0 = { x: e.player.x, z: e.player.z }, c = at('f1', 1, -6.4), M = [0, 1, 2].map(i => extra('run' + i, 'f1', -6 + i * 5, -6.8 + i * .7, 1.57)); for (const q of def.st.guards) { q._on = q.on; q.on = q.fan.visible = q.n.visible = q.n.obj.visible = false } ['嘘', '请轻声　请轻声', '满意吗'].forEach((t, i) => sign(M[i], t)); e.setGrade({ exposure: 1.12 }, .1); e.lights.lampFactor = 1.6
    def.zone = null; e.player.visible = e.player.obj.visible = false; e.player.teleport(c.x, c.z - 1); def._tick(0, 0); T.cut(c, { dist: fitDist(e, 7.5, 9.5), pitch: 33 }); let t = 0; const off = e.onUpdate(dt => { t += dt; M.forEach((m, i) => { if (!m.obj.parent) return off(); const w = 2.6 + i * .5, u = Math.sin(t * w * .5 + i * 2.1), v = Math.cos(t * w * .5 + i * 2.1); m.x = c.x + u * (3.4 - i * .5); m.z = c.z + (i - 1) * .75; m.want = m.angle = v > 0 ? 1.3 : -1.3; m._play?.('run'); m.sync?.(0) }) }); await g.ui.fade('in', .3); T.sfx('crowd_laugh', { vol: .7 }); def.runners = () => { off(); M.forEach(m => m.remove()); e.player.visible = e.player.obj.visible = true; e.player.teleport(p0.x, p0.z); for (const q of def.st.guards) { q.on = q._on; if (q.on) q.n.visible = q.n.obj.visible = true } e.setGrade({ exposure: 1 }, .6); e.lights.lampFactor = 1; def.runners = null }; await T.wait(1.6)
  },
  async guest_out(g) { // 溜出来，站在楼梯这边
    const T = stagecraft(g), e = T.eng; await g.ui.fade('out', .35); def.runners?.(); def.guest?.remove(); def.guest = null; for (const [id, x, z] of [['zhouyi', -.4, -7.7], ['xiaoman', -1.1, -7.9], ['ayun', -1.8, -7.7]]) { const a = hold(g, id), p = at('f1', x, z); if (a) { a._keep = false; a.unhold(); a.teleport(p.x, p.z, 1.57) } } for (const q of def.st.guards) q.reset(); def.zone = null; def._tick(0, 0); e.cam.release(.01); await T.wait(.1); await g.ui.fade('in', .5)
  },
  // —— 二层转角：会写字的管家 ——
  async stew_place(g) { // 堵了个正着：他在中间，三个人围着一块牌子
    const T = stagecraft(g), e = T.eng; for (const q of def.st.guards) q.n.visible = q.n.obj.visible = false
    const m = def.host = extra('host', 'f2', 0, .1, 0); T.sfx('step_stone', { rate: .7 }); for (const [id, x, z, f] of [['zhouyi', -.95, .75, 1.75], ['xiaoman', .95, .8, -1.8], ['ayun', 1.75, 1.25, -2.1]]) { const a = hold(g, id), p = at('f2', x, z); if (!a) continue; a._keep = true; if (T.fast) { a.teleport(p.x, p.z, f); continue } Promise.race([a.moveTo(p.x, p.z, { direct: true, speed: 2.6 }), T.wait(1.1)]).then(() => { a.stop(); a.teleport(p.x, p.z, f) }) }
    e.player.char.face('surprised'); T.find('xiaoman')?.char.face('surprised'); T.cam(at('f2', .1, .5), { dist: fitDist(e, 3, 5.6), pitch: 25, time: .9 }); await T.wait(1.2); T.sfx('page', { vol: .5 }); sign(m, '请出示您的安静'); await T.wait(.3)
  },
  async stew_write(g, n) { // 牌子递过来递过去，谁写的字谁拿着看
    const T = stagecraft(g), m = def.host, by = { 1: 'xiaoman', 4: 'zhouyi', 7: 'xiaoman' }[n], a = by && T.find(by), L = { 1: ['你累不累？'], 2: ['不可以问工作人员私人问题'], 3: ['累。'], 4: ['你以前做什么的？'], 5: ['说书。'], 6: ['在茶馆', '一天三场', '讲望夫云', '惊堂木一拍！', '后排老头站起来骂！'], 7: ['那你怎么来这儿了？'], 8: ['茶馆关了', '嗓子闲着　这里给钱'], 9: ['你们往左走　右边那位　比较严格'] }[n]; if (!m) return
    if (!T.fast) { for (const id of ['zhouyi', 'xiaoman']) T.find(id)?.char.face('normal'); hand(g, a ? by : 'host', 'none', 1.8, 'keep'); (a || m).play('give', { speed: 1.3 }); T.sfx('write', { vol: .6 }); await T.wait(+n === 6 ? .3 : .6) }
    for (const [i, t] of L.entries()) { sign(m, t, true); if (T.fast) continue; if (i) T.sfx('page', { vol: .45 }); m.char.face(+n === 6 ? 'happy' : +n === 3 ? 'tired' : 'normal'); if (+n === 6) { m.play(i === 3 ? 'cheer' : 'nod', { speed: 1.4 }); if (i === 3) { T.sfx('wood', { vol: .9 }); T.find('xiaoman')?.char.face('happy') } } await T.wait(i < L.length - 1 ? .75 : .3) }
  },
  async stew_ayun(g) { // 他看不见她，可是他抬起头来
    const T = stagecraft(g), m = def.host, y = hold(g, 'ayun'), p = at('f2', .55, 1.15); if (!m || !y || T.fast) return; sign(m, '讲望夫云', true); T.find('xiaoman')?.moveTo(...Object.values(at('f2', -1.75, .95)), { direct: true, speed: 2.6 }).then(() => T.find('xiaoman')?.face(1.4)); await Promise.race([y.moveTo(p.x, p.z, { direct: true, speed: 1.2 }), T.wait(1.6)]); y.stop(); y.lookAt(m); y.play('nod', {}); T.cam(at('f2', .1, .5), { dist: fitDist(T.eng, 2.5, 4.8), pitch: 21, time: 1.6 }); await T.wait(1)
  },
  stew_look(g) { const T = stagecraft(g), m = def.host, y = T.find('ayun'); if (!m || T.fast) return; m.char.face('surprised'); m.lookAt(y); m.char.look?.({ x: y.x, y: 1.05, z: y.z }); return T.wait(1.4).then(() => m.char.face('smile')) },
  async stew_go(g) { // 让开，走出几步，又滑回来
    const T = stagecraft(g), m = def.host; if (!m || T.fast) return; m.char.look?.(null); const a = at('f2', 0, .1), b = at('f2', 2.9, -.5); sign(m, ''); T.cam(at('f2', .5, .4), { dist: fitDist(T.eng, 4, 6.6), pitch: 27, time: 1.2 }); m.face(1.57); await T.tween(1.3, k => m.teleport(lerp(a.x, b.x, k), lerp(a.z, b.z, k), 1.57)); await T.wait(.7); const c = at('f2', .02, -.05); m.face(-1.57); await T.tween(.55, k => m.teleport(lerp(b.x, c.x, k), lerp(b.z, c.z, k), -1.2)); m.face(0); T.sfx('page', { vol: .5 }); sign(m, '哪天能大声说话了　叫我一声', true); m.char.face('smile'); await T.wait(.6)
  },
  async stew_end(g) { const T = stagecraft(g), m = def.host; if (m && !T.fast) { sign(m, ''); const x = m.x, z = m.z; m.face(1.57); T.tween(1.6, k => m.teleport(x + 6 * k, z, 1.57)); await T.wait(1.5) } m?.remove(); def.host = null; for (const id of ['zhouyi', 'xiaoman', 'ayun']) { const a = T.find(id); if (a) { a._keep = false; a.unhold?.() } } for (const q of def.st.guards) { q.reset(); q.w = q.id === 'g3' ? 3.5 : q.w; if (q.on) q.n.visible = q.n.obj.visible = true } T.eng.cam.release(1) },
  // —— 三层：一墙的本子 ——
  ledger_look(g) { const T = stagecraft(g), e = T.eng, x = hold(g, 'xiaoman'), y = hold(g, 'ayun'), p = hold(g, 'zhouyi'), q = Z.f3; if (T.fast) return; const go = (a, x, z) => a && Promise.race([a.moveTo(q.x + x, q.z + z, { speed: 2.2 }), T.wait(3)]).then(() => { a.stop(); a.face('n') }); go(p, .3, -7); go(x, 1.5, -6.9); go(y, 2.6, -6.5); T.cam({ x: q.x + 1.1, y: .4, z: q.z - 7.2 }, { dist: fitDist(e, 3.4, 6), pitch: 20, time: 3 }); return T.wait(1.6) },
  async ledger_page(g, n) { // 翻开的那一页。纸一本比一本新，最后是平板
    const T = stagecraft(g), K = +n; if (T.fast) return; const P = { 1: ['#c9ae7c', '#2b2018', 1], 2: ['#d9c69c', '#2b2018', 1], 3: ['#f7f4ea', '#2b4f9c', 0], 4: ['#e9f0f6', '#33424e', 0] }[K], c = document.createElement('canvas'); c.width = 560; c.height = 620; const q = c.getContext('2d'); q.fillStyle = P[0]; q.fillRect(0, 0, 560, 620); q.textBaseline = 'middle'; q.textAlign = 'center'
    if (P[2]) { q.strokeStyle = 'rgba(120,50,30,.35)'; q.lineWidth = 2; for (let i = 0; i <= 7; i++) { q.beginPath(); q.moveTo(35 + i * 70, 30); q.lineTo(35 + i * 70, 590); q.stroke() } q.fillStyle = P[1]; const L = K === 1 ? ['冬月初三　起风', '她今年比去年早两日', '冬月十九　咳', '腊月初八　念经', '无用'] : Array(7).fill('下水　搬石　未动'); q.font = `600 40px ${FONT}`; L.forEach((t, i) => { q.globalAlpha = K === 2 ? 1 - i * .06 : 1; [...t].forEach((ch, j) => q.fillText(ch, 490 - i * 70, 68 + j * (K === 1 ? 54 : 60))) }) } else { q.strokeStyle = 'rgba(70,110,160,.22)'; q.lineWidth = 2; for (let i = 1; i < 9; i++) { q.beginPath(); q.moveTo(30, i * 68); q.lineTo(530, i * 68); q.stroke() } q.fillStyle = P[1]; q.textAlign = 'left'; q.font = `600 34px ${FONT}`; (K === 3 ? ['八月廿一', '落雨，约一刻钟。', '她自己吓了一跳，', '赶紧收回去了。', '', '不知为何，想笑。'] : ['定风启动。她可以歇了。', '', '第二日。她没有坐。', '', '第三日。', '椅子搬近了一些。', '没有坐。']).forEach((t, i) => q.fillText(t, 48, 38 + 68 * (i + 1))) }
    const old = def.card, fr = h('div', { style: { position: 'absolute', left: '50%', top: '36%', width: 'min(44vh, 74vw)', aspectRatio: '560/620', transform: 'translate(-50%,-44%) rotate(3deg)', opacity: 0, borderRadius: K === 4 ? '16px' : '4px', overflow: 'hidden', boxShadow: K === 4 ? '0 0 0 10px #22303a, 0 18px 40px rgba(0,0,0,.5)' : '0 18px 40px rgba(0,0,0,.45)', transition: 'opacity .5s, transform .7s cubic-bezier(.2,.8,.3,1)', pointerEvents: 'none', zIndex: 20 } }); c.style.cssText = 'width:100%;height:100%;display:block'; fr.append(c); g.ui.root.append(fr); def.card = fr; void fr.offsetWidth; T.sfx('page', { vol: .8 }); fr.style.opacity = 1; fr.style.transform = `translate(-50%,-50%) rotate(${[0, -1.6, 1.2, -1, 0][K]}deg)`; if (old) { old.style.opacity = 0; setTimeout(() => old.remove(), 700) } await T.wait(1)
  },
  ledger_close(g) { const d = def.card; def.card = null; if (d) { d.style.opacity = 0; setTimeout(() => d.remove(), 700) } return stagecraft(g).wait(.5) },
  // —— 大堂 ——
  lobby_place(g) { // 黑场里站好：小满在左，周逸在中，阿云在后头探着脑袋
    const T = stagecraft(g), put = (id, x, z, f) => { const a = hold(g, id), p = at('f1', x, z); if (a) { a.teleport(p.x, p.z, f); a._keep = true } }; def._tick(0, 0); put('zhouyi', -4.1, 6.3, .5); put('xiaoman', -5.0, 6.45, 1.1); put('ayun', -3.3, 5.1, .2); const c = at('f1', -3.6, 6); T.cut({ ...c }, { dist: fitDist(T.eng, 7, 11), pitch: 33 }); T.cam(c, { dist: fitDist(T.eng, 3.6, 6.4), pitch: 27, time: 5 })
  },
  lobby_shh(g) { const T = stagecraft(g), x = T.find('xiaoman'), p = T.eng.player; if (!x || T.fast) return; p.char.talking?.(true); return T.wait(.45).then(() => { p.char.talking?.(false); const q = at('f1', -4.62, 6.35); x.moveTo(q.x, q.z, { direct: true, speed: 2.4 }).then(() => { x.lookAt(p); hand(g, 'xiaoman', 'none', 2, 'keep'); x.play('give', { speed: 1.2 }) }); T.sfx('cloth', { vol: .5 }); p.char.face('surprised'); return T.wait(1) }) },
  async lobby_monk(g) { // 从走廊那头滑过来，脚底没有声音
    const T = stagecraft(g), m = def.host = extra('host', 'f1', 5.8, 6.2, -1.57); if (T.fast) return; m.setIdle('idle'); const q = at('f1', -2.55, 6.15); T.cam(at('f1', -3.3, 6), { dist: fitDist(T.eng, 3.8, 6.6), pitch: 27, time: 1.8 }); let t = 0; await T.tween(2.6, k => { t = k; m.teleport(lerp(Z.f1.x + 5.8, q.x, k), q.z, -1.57) }); m.face(-.75); T.eng.player.face(1.2); T.eng.player.char.face('normal'); await T.wait(.3)
  },
  lobby_sign(g, n) { const T = stagecraft(g), m = def.host; T.sfx('page', { vol: .5 }); sign(m, +n === 1 ? '您刚才的呼吸　４２分贝' : '请像云　一样呼吸'); m?.char.face(+n === 1 ? 'smile' : 'smile'); return T.wait(.8) },
  lobby_cloud(g) { const T = stagecraft(g), a = T.find('ayun'); if (!a || T.fast) return; T.cam(at('f1', -3.2, 5.6), { dist: fitDist(T.eng, 2.6, 4.8), pitch: 23, time: 1.2 }); a.face(.25); a.play('nod', {}); return T.wait(1.3) },
  async lobby_off(g) { const T = stagecraft(g), m = def.host; if (!m) return; sign(m, ''); T.cam(at('f1', -3.6, 6), { dist: fitDist(T.eng, 3.4, 6), pitch: 27, time: 1.4 }); if (!T.fast) { const x0 = m.x, z0 = m.z; m.face(1.57); await T.tween(2, k => m.teleport(lerp(x0, Z.f1.x + 7.5, k), z0, 1.57)) } m.remove(); def.host = null },
  lobby_phone(g) { const T = stagecraft(g), x = T.find('xiaoman'), p = T.eng.player; x?.play('phone', { loop: true }); p.play('phone', { loop: true }); const a = hold(g, 'ayun'), q = at('f1', -.25, 5.35); a?.moveTo(q.x, q.z, { speed: 1.6 }).then(() => a.face(Math.PI)) },
  async lobby_chips(g) { const T = stagecraft(g), x = T.find('xiaoman'), p = T.eng.player; for (const a of [x, p]) { a?.unhold(); a?.lookAt?.(at('f1', -.2, 5)) } T.cam(at('f1', -.3, 5.1), { dist: fitDist(T.eng, 2.8, 5), pitch: 25, time: 1.4 }); await T.wait(1.2) },
  lobby_growl(g) { const T = stagecraft(g), a = T.find('ayun'), q = at('f1', -.25, 5.35); def.st.noise(q.x, q.z, 5, .95); def.st.level = 62; a?.face(-.3); a?.char.face('blush'); return T.wait(.9) },
  lobby_end(g) { const T = stagecraft(g); for (const id of ['zhouyi', 'xiaoman', 'ayun']) { const a = T.find(id); if (a) a._keep = false } T.find('ayun')?.char.face('normal'); T.eng.cam.release(1.6) },
  async mirror_place(g) { // 三个人在镜子前站开，中间给她留着
    const T = stagecraft(g), e = T.eng, q = Z.f3; for (const k of def.st.guards) k.n.stop(); const go = (id, x, z) => { const a = hold(g, id); if (!a) return; a._keep = true; const f = () => { a.stop(); a.teleport(q.x + x, q.z + z, Math.PI) }; if (T.fast) return f(); return Promise.race([a.moveTo(q.x + x, q.z + z, { direct: true, speed: 2 }), T.wait(1.8)]).then(f) }; go('zhouyi', -2.05, 5.75); go('xiaoman', -4.35, 5.75); go('ayun', -3.2, 6.55); T.cam({ x: q.x - 3.2, y: .35, z: q.z + 5.6 }, { dist: fitDist(e, 3.7, 6.4), pitch: 23, time: 2.2 }); await T.wait(1.9)
  },
  async mirror_teeth(g) { const T = stagecraft(g), x = T.find('xiaoman'), p = T.eng.player; if (T.fast || !x) return; x.char.face('happy'); await T.wait(.8); x.lookAt(p); p.lookAt(x) },
  async mirror_gap(g) { // 镜子里：左边小满，右边周逸，中间空着
    const T = stagecraft(g); for (const id of ['xiaoman', 'zhouyi']) T.find(id)?.face(Math.PI); if (T.fast) return; const c = document.createElement('canvas'); c.width = 760; c.height = 560; const k = c.getContext('2d'), bg = k.createLinearGradient(0, 0, 300, 560); bg.addColorStop(0, '#8fb0d8'); bg.addColorStop(1, '#23395f'); k.fillStyle = bg; k.fillRect(0, 0, 760, 560)
    for (const [id, x] of [['xiaoman', 5], ['zhouyi', 475]]) { const src = art.portrait(id, 'normal', id === 'zhouyi' ? { variant: S.flags.outfit || 'postbag' } : undefined), w = 280, h2 = w * src.height / src.width; k.save(); k.translate(x + w, 0); k.scale(-1, 1); k.globalAlpha = .92; k.drawImage(src, 0, 560 - Math.min(h2, 470), w, h2); k.restore() } k.fillStyle = 'rgba(60,100,170,.22)'; k.fillRect(0, 0, 760, 560); k.strokeStyle = 'rgba(255,255,255,.28)'; k.lineWidth = 26; k.beginPath(); k.moveTo(300, 0); k.lineTo(170, 560); k.stroke(); k.lineWidth = 9; k.beginPath(); k.moveTo(350, 0); k.lineTo(220, 560); k.stroke()
    const el = def.card = h('div', { style: { position: 'absolute', left: '50%', top: '34%', transform: 'translate(-50%,-50%)', width: 'min(66vh, 88vw)', aspectRatio: '760/560', zIndex: 20, pointerEvents: 'none', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 0 0 7px #ece7da, 0 0 0 9px #b9ad90, 0 18px 50px rgba(0,0,0,.5)', opacity: 0, transition: 'opacity 1.2s' } }); c.style.cssText = 'width:100%;height:100%;display:block'; el.append(c); g.ui.root.append(el); void el.offsetWidth; el.style.opacity = 1; await T.wait(1.3)
  },
  async mirror_none(g) { const T = stagecraft(g), y = hold(g, 'ayun'), q = Z.f3; if (def.card) { const d = def.card; def.card = null; d.style.opacity = 0; setTimeout(() => d.remove(), 1300) } if (!y || T.fast) return; await Promise.race([y.moveTo(q.x - 3.2, q.z + 5.7, { direct: true, speed: 1 }), T.wait(1.6)]); y.stop(); y.face(Math.PI); T.cam({ x: q.x - 3.2, y: .4, z: q.z + 5.6 }, { dist: fitDist(T.eng, 3, 5.4), pitch: 21, time: 2.4 }) },
  async mirror_moon(g) { // 月光折过去，镜子里慢慢有了一个人；左边眉毛里一颗痣
    const T = stagecraft(g), e = T.eng, q = Z.f3, y = hold(g, 'ayun'); if (T.fast) return
    e.player.moveTo(q.x + 2.5, q.z + 6.9, { speed: 2.4 }).then(() => e.player.lookAt(def.mm)); hold(g, 'xiaoman')?.moveTo(q.x - 1.4, q.z + 6.4, { speed: 1.8 }).then(() => T.find('xiaoman').face('n')); y?.moveTo(q.x + 1.6, q.z + 5.35, { direct: true, speed: 1.6 }).then(() => y.face('n')); T.cam({ x: q.x + 1.4, y: .4, z: q.z + 6.4 }, { dist: 9, pitch: 36, time: 2 }); await T.wait(1.6)
    def.mirS.on = true; await T.wait(.5); def.mm.to = Math.PI * .75; T.sfx('step_stone', { rate: .6 }); await T.wait(1); y?.char?.setOpacity?.(.75, 1.5); y?.char?.setGlow?.('#cfe2ff', .35)
    // 镜面特写：左右是反的，所以她的左眉在镜子左边
    const src = art.portrait('ayun', 'surprised'), c = document.createElement('canvas'); c.width = 520; c.height = 660; const k = c.getContext('2d'), W = src.width, H = src.height, sx = W * .22, sy = H * .10, sw = W * .52, sh = sw * 660 / 520; k.save(); k.translate(520, 0); k.scale(-1, 1); k.drawImage(src, sx, sy, sw, sh, 0, 0, 520, 660)
    const mx = (W * .553 - sx) / sw * 520, my = (H * .270 - sy) / sh * 660; k.fillStyle = '#1c1310'; k.beginPath(); k.ellipse(mx + 6, my - 8, 8.5, 7.8, .3, 0, 7); k.fill(); k.restore()
    const el = def.card = h('div', { style: { position: 'absolute', inset: 0, zIndex: 20, display: 'grid', placeItems: 'center', pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 38%, rgba(20,34,66,.30), rgba(6,10,24,.72))', opacity: 0, transition: 'opacity 1.6s' } }), fr = h('div', { style: { position: 'relative', width: 'min(40vh, 66vw)', aspectRatio: '520/660', marginBottom: '27vh', borderRadius: '50%', overflow: 'hidden', background: 'linear-gradient(160deg,#8fb0d8,#23395f 70%)', boxShadow: '0 0 0 7px #ece7da, 0 0 0 9px #b9ad90, 0 0 70px rgba(170,205,255,.55)' } }); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;filter:blur(10px);transition:opacity 3.4s, filter 3.8s, transform 7s;transform-origin:34% 24%'
    const sheen = h('div', { style: { position: 'absolute', inset: 0, background: 'linear-gradient(115deg,transparent 32%,rgba(255,255,255,.34) 42%,transparent 50%,transparent 60%,rgba(255,255,255,.16) 66%,transparent 72%)' } }); fr.append(c, sheen); el.append(fr); g.ui.root.append(el); void el.offsetWidth; el.style.opacity = 1; T.sfx('skill_moon', { vol: .5 }); await T.wait(1); c.style.opacity = 1; c.style.filter = 'none'; await T.wait(3)
  },
  async mirror_mole(g) { const c = def.card?.querySelector('canvas'); if (c) { c.style.transform = 'scale(2.1)'; c.style.transition = 'transform 2.6s cubic-bezier(.4,0,.2,1)' } await stagecraft(g).wait(1.8) },
  async mirror_dark(g) { // 云过来，月光移开了。镜子里又空了一块
    const T = stagecraft(g), y = T.find('ayun'); const c = def.card?.querySelector('canvas'); if (c) { c.style.transition = 'opacity 1.8s, filter 1.8s'; c.style.opacity = 0; c.style.filter = 'blur(12px)' } def.mirS.on = false; y?.char?.setOpacity?.(.36, 1.8); y?.char?.setGlow?.(null); await T.wait(1.8); if (def.card) { def.card.style.opacity = 0; const d = def.card; def.card = null; setTimeout(() => d.remove(), 1700) }
    if (T.fast) return; const q = Z.f3, p = T.eng.player, x = hold(g, 'xiaoman'); p.face(1.2); x?.moveTo(q.x + 3.6, q.z + 7.15, { direct: true, speed: 2.6 }).then(() => x.lookAt(p)); y?.moveTo(q.x + 3.3, q.z + 5.7, { direct: true, speed: 1.6 }).then(() => y.lookAt(p)); T.cam({ x: q.x + 2.9, y: .4, z: q.z + 6.6 }, { dist: fitDist(T.eng, 3.6, 6), pitch: 25, time: 2 })
  },
  ayun_circle(g) { // 绕着他走半圈，看他头顶
    const T = stagecraft(g), y = hold(g, 'ayun'), l = def.luo; if (!y || !l || T.fast) return; const P = [[1, .7], [1.05, -.4], [.2, -1.05], [-.8, -.7]].map(([a, b]) => [l.x + a, l.z + b]); (async () => { for (const [x, z] of P) { await y.moveTo(x, z, { direct: true, speed: 1.5 }); y.lookAt(l); y.char?.look?.({ x: l.x, y: 1.75, z: l.z }) } })(); return T.wait(2.6)
  },
  luo_place(g) { // 各就各位（黑场里）
    const e = g.eng, q = Z.top; def.zone = null; if (Math.abs(e.player.z - q.z) > 9) e.player.teleport(q.x - 2.4, q.z + 3.4, 'n'); def._tick(0, 0); const put = (id, x, z, f) => { const a = hold(g, id); if (a) { a.teleport(q.x + x, q.z + z, f); a._keep = true } }; put('zhouyi', -1.45, 2.0, 2.75); put('xiaoman', -2.75, 1.75, 2.4); put('ayun', .75, 1.8, 3.5); const l = hold(g, 'luozong'); if (l) { l._keep = true; l.teleport(q.x - .4, q.z - 2.02, 0); l.play('sit', { loop: true, seat: .45 }); l.char.face('smile') }
  },
  /** 顶楼对峙的机位。固定朝向，只推拉平移 */
  luo_shot(g, k) {
    const T = stagecraft(g), e = T.eng, q = Z.top, l = def.luo, y = T.find('ayun'), [x, z, w, min, pitch, time, h2] = { all: [-.7, .1, 5.4, 8.5, 27, 3], tea: [-.4, -1.2, 3, 5.4, 25, 2.2], him: [-.4, -1.7, 2.1, 4.1, 19, 1.8, .5], slow: [-.4, -1.75, 1.7, 3.6, 17, 24, .55], two: [-2.1, 1.7, 2.9, 5, 21, 1.4, .3], me: [-1.45, 1.8, 2, 4.2, 19, 1.8, .4], lake: [-.4, -2.6, 6.4, 10, 20, 9, .9], hands: [.84, -.75, 1.6, 2.9, 10, 3, .30], beads: [-.4, -.9, 3.6, 5.8, 38, 1.6], seat: [-.5, .4, 2.8, 4.8, 25, 1.8, .3], mach: [4.9, -2.3, 3, 5.2, 21, 1.6, .7], her: [.62, .1, 2.3, 4.3, 14, 2, 1], palm: [-2.2, 1.9, 2.4, 4.4, 20, 1.4, .5], both: [-.8, 1, 5.6, 8.6, 21, 2, .9] }[k]
    if (T.fast) return; if (k === 'him' || k === 'slow') l?.char.look?.(null); if (k === 'hands') return void T.cam({ x: q.x + x, y: h2, z: q.z + z }, { dist: fitDist(e, w, min), pitch, time }); if (k === 'her' && y) return void T.cam({ x: y.x, y: .75 + (y.yOff || 0), z: y.z }, { dist: fitDist(e, w, min), pitch, time }); T.cam({ x: q.x + x, y: h2 || 0, z: q.z + z }, { dist: fitDist(e, w, min), pitch, time })
  },
  luo_act(g, k) {
    const T = stagecraft(g), l = def.luo, p = T.eng.player, x = T.find('xiaoman'), y = T.find('ayun'), q = Z.top; if (!l || T.fast) return
    if (k === 'beads') { l.char.face('normal'); l.play('rub_wrist', { seat: .45 }); return T.wait(1.2) }
    if (k === 'hair') { l.char.face('surprised'); return T.wait(.7).then(() => l.char.face('smug')) }
    if (k === 'sad') { l.char.face('sad'); l.char.look?.({ x: l.x + .3, y: .4, z: l.z + 2 }); return T.wait(.5) }
    if (k === 'tired') { l.char.face('tired'); return }
    if (k === 'look') { l.char.face('normal'); l.char.look?.({ x: p.x, y: .9, z: p.z }); return }
    if (k === 'push') { hand(g, 'luozong', 'cup', 1.7, 'keep'); l.play('give', { seat: .45 }); l.char.face('smile'); T.sfx('step_stone', { vol: .25, rate: 1.5 }); return T.wait(.8) }
    if (k === 'whisper') { x?.lookAt(p); p.lookAt(x); x?.char.face('sad'); return T.wait(.3) }
    if (k === 'down') { p.face(3.0); p.char.face('sad'); x?.face(2.6); return }
    if (k === 'see') { p.lookAt(y); x?.lookAt(y); p.char.face('sad'); return T.wait(.6) }
    if (k === 'hers') { l.char.face('sad'); l.char.look?.({ x: y.x, y: .8, z: y.z }); return T.wait(.6) }
    if (k === 'shout') { l.char.face('angry'); l.char.look?.({ x: y.x, y: .9, z: y.z }); l.play('idle', { loop: true }); def.st.level = 88; T.sfx('stone_crack', { vol: .35 }); return T.wait(.15) }
    if (k === 'press1' || k === 'press2') { const a = k === 'press1' ? x : hold(g, 'zhouyi'), P = [[2.2, 2.4], [4.15, -1.6]]; if (!a) return; a._keep = true; (async () => { for (const [u, v] of P) await Promise.race([a.moveTo(q.x + u, q.z + v, { speed: 2.7 }), T.wait(2.4)]); a.stop(); a.teleport(q.x + 4.15, q.z - 1.7, 2.4); a.lookAt(def.mach.position) })(); return T.wait(2.2) }
    if (k === 'pressed') { for (const a of [x, p]) if (a && Math.abs(a.x - q.x - 4.15) < .4) { hand(g, a === p ? 'zhouyi' : 'xiaoman', 'none', 2.1, 'keep'); a.play('give', {}) } return T.wait(.7) }
    if (k === 'home') { for (const [a, u, v] of [[x, -2.75, 1.75], [p, -1.45, 2]]) if (a && Math.abs(a.x - q.x - 4.15) < .6) Promise.race([a.moveTo(q.x + 2.2, q.z + 2.4, { speed: 3 }).then(() => a.moveTo(q.x + u, q.z + v, { speed: 3 })), T.wait(3.6)]).then(() => { a.stop(); a.teleport(q.x + u, q.z + v, 2.7) }); return }
    if (k === 'palm') { for (const a of [x, p]) a?.lookAt(y); x.play('wave', {}); x.char.face('cry'); p.char.face('sad'); return T.wait(.5) }
    if (k === 'stand') { l.char.face('closed'); l.char.look?.(null); l.play('rub_wrist', {}); return T.wait(1.4) }
    void q
  },
  ayun_hands(g) { // 从罗总背后绕过去，站到椅子中间。伞柄夹在肩窝里，两只手空出来，朝着湖抬着，一直在抖。手和脸比身子实一点
    const T = stagecraft(g), y = hold(g, 'ayun'), q = Z.top, l = def.luo; if (!y || def.handsOff) return; const c = y.char, P = [[-.3, -3.15], [1.3, -2.75], [1.45, -1.6], [.72, -.75]]
    if (T.fast) y.teleport(q.x + .72, q.z - .75, 1.05)
    ;(async () => {
      if (!T.fast) { if (l && y.x > l.x) P.shift(); for (const [x, z] of P) { const d = Math.hypot(q.x + x - y.x, q.z + z - y.z); await Promise.race([y.moveTo(q.x + x, q.z + z, { direct: true, speed: 1.9 }), T.wait(d / 1.9 + .6)]) } } y.stop(); y.face(1.05); y.setIdle('idle'); y.play('idle', { loop: true }); c._lean = 1; c.face('sad'); c.look?.({ x: q.x + 4, y: 1.0, z: q.z + .6 })
      const L = poseHand(y, 'L'), R = poseHand(y, 'R'), A = { L: [.085, .185, .285], R: [.12, .10, .285] }; for (const H of [L, R]) { H.wx = -52; H.g = 6 } const sk = c.mats?.U?.uSkin, i0 = c.head?.mats?.findIndex(m => m.name === 'skin') ?? -1; if (sk) sk.value.y = i0; let t = 0, k = 0, on = true
      const off = T.eng.onUpdate(dt => { t += dt; k = clamp(k + (on ? dt : -dt) * 1.3); if (sk) sk.value.x = .58 * k; for (const [H, B, f] of [[L, A.L, 0], [R, A.R, 1.7]]) { const j = .0065 * Math.sin(t * 31 + f) + .004 * Math.sin(t * 47 + f * 2), sag = .022 * Math.sin(t * .9 + f); H.p = [B[0], B[1] + j - Math.abs(sag), B[2] + j * .5]; H.wz = 5 * Math.sin(t * 37 + f); H.k = k * k * (3 - 2 * k) } if ((!on && k <= 0) || !y.obj.parent) off() })
      def.handsOff = () => { on = false; def.handsOff = null; c._lean = 0; y.setIdle('umbrella'); c.look?.(null) }
    })()
  },
  beads_break(g) { // 手串断了，珠子滚了一地
    const T = stagecraft(g), e = T.eng, l = def.luo || { x: Z.top.x - 3, z: Z.top.z - 2 }, n = 24, im = def.beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshStandardMaterial({ color: '#7a4a2c', roughness: .3 }), n), B = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + Math.random() * .3, v = 1.4 + Math.random() * 2.2; return { x: l.x, y: .9, z: l.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 1 + Math.random() } }), M = new THREE.Matrix4(); im.castShadow = true; im.frustumCulled = false; def.ctx.scene.add(im); def.bb = B
    e.onUpdate(dt => { if (!im.parent) return; B.forEach((b, i) => { b.vy -= 9 * dt; b.y += b.vy * dt; if (b.y < .05 && !b.fly) { b.y = .05; b.vy = Math.abs(b.vy) > .5 ? -b.vy * .4 : 0 } const f = b.fly ? 1 : Math.exp(-dt * .9); b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.z += b.vz * dt; if (!b.fly) { if (Math.abs(b.x - Z.top.x) > 8.6) b.vx *= -1; b.z = clamp(b.z, Z.top.z - 5, Z.top.z + 5) } im.setMatrixAt(i, M.makeTranslation(b.x, b.y, b.z)) }); im.instanceMatrix.needsUpdate = true })
    if (l.moveTo) hold(g, 'luozong'); return T.wait(.6)
  },
  async luo_sit(g) { const l = def.luo; if (!l) return; const T = stagecraft(g), q = Z.top; if (T.fast) l.teleport(q.x - .4, q.z + .7, Math.PI); else { await Promise.race([l.moveTo(q.x - .4, q.z + .72, { speed: 1.3, seat: { x: q.x - .4, z: q.z + .72, face: Math.PI } }), T.wait(6)]); l.teleport(q.x - .4, q.z + .72, Math.PI) } l._keep = true; l.play('sit', { loop: true, seat: .46 }) },
  async dingfeng_off(g) { // 真的等三秒，什么都不发生；然后茶杯里起一个圈
    const T = stagecraft(g), e = T.eng, m = def.mach; def.off = 1; const up = m.userData.update; let k = 1; m.userData.update = (dt, t, w) => up?.(dt * k, t * 0 + (def._mt = (def._mt || 0) + dt * k), w); T.tween(1.6, v => { k = 1 - v; def.mg.material.opacity = .3 * (1 - v) }).then(() => { m.visible = false; def.dead.visible = true; for (const l of e.lights.lamps) if (l.obj === m) l.intensity = l.halo = 0 }); T.sfx('silence'); await T.wait(1.6)
    await T.wait(3); T.cam({ x: def.cup.x, y: .5, z: def.cup.z + .2 }, { dist: 5.2, pitch: 40, horizon: .1, time: 2.2 }); await T.wait(2.4)
    const r = mesh(new THREE.PlaneGeometry(.11, .11).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: '#include <common>\nvarying vec2 vU; void main(){ vU=uv*2.-1.; vec3 transformed=position;\n#include <project_vertex>\n}', fragmentShader: 'varying vec2 vU; uniform float k; void main(){ float r=length(vU); float a=smoothstep(.12,.0,abs(r-k*.9))+.5*smoothstep(.1,.0,abs(r-k*.55)); gl_FragColor=vec4(1.,.95,.8,a*(1.-k)*step(r,.92)); }' }), { renderOrder: 12 }); r.position.set(def.cup.x + .02, .588, def.cup.z + .05); def.ctx.scene.add(r); for (let i = 0; i < 2; i++) { T.sfx('drip', { vol: .4 }); await T.tween(1.1, v => { r.material.uniforms.k.value = v }, x => x) } r.removeFromParent(); T.cam({ x: Z.top.x, z: Z.top.z + .6 }, { dist: 15, pitch: 33, horizon: .34, time: 2.4 })
  },
  async wind_returns(g) { // 一千二百年的风，一次全回来
    const T = stagecraft(g), e = T.eng, q = Z.top; if (T.fast) { def.panes.forEach(p => { p.rotation.y = 1.3 }); return }
    T.cam({ x: q.x, y: .6, z: q.z - .4 }, { dist: 13.5, pitch: 25, horizon: .42, time: 3.2 }); T.tween(2.6, k => def.water.userData.set({ swell: lerp(.22, .6, k), foam: .5 * k })); await T.wait(1.1)
    // 先是远处湖面上的一条白线，朝这边跑过来
    const front = mesh(new THREE.PlaneGeometry(420, 26, 60, 2).rotateX(-Math.PI / 2), shader({ transparent: true, depthWrite: false, v: 'varying vec2 vU;', vm: 'vU=uv; transformed.y+=.6+.8*sin(position.x*.13+eTime*5.)*sin(uv.y*3.14);', f: 'varying vec2 vU; void main(){ float n=texture2D(tN,vec2(vU.x*14.,vU.y*.8-eTime*.8)).b, m=texture2D(tN,vec2(vU.x*4.,eTime*.3)).r; float a=smoothstep(0.,.6,vU.y)*smoothstep(1.,.85,vU.y)*smoothstep(.35,.62,n*.6+m*.6); gl_FragColor=vec4(vec3(.86,.94,1.),a*.95); }' }), { renderOrder: 3, frustumCulled: false }); front.position.set(0, LAKE + .5, -330); def.out.add(front)
    await T.tween(2.6, k => { front.position.z = lerp(-330, -60, k); front.scale.set(1, 1 + k * 1.5, 1); def.water.userData.set({ swell: lerp(.6, 1.5, k), foam: lerp(.5, 1.3, k) }) }, x => x * x); front.removeFromParent(); def.water.userData.set({ swell: 1.8, foam: 1.5 })
    // 到了
    T.sfx('gust', { vol: 1.2 }); T.sfx('hit_heavy', { vol: .8 }); e.setGrade({ exposure: 1.9 }, .06); T.wait(.12).then(() => e.setGrade({ exposure: 1 }, 1.4)); e.setTimeOfDay('moonwild', 1.6); def.panes.forEach((p, i) => { const to = (i < 3 ? 1 : -1) * (1.75 + .2 * (i % 3)), px = p.position.x, w = 18 / 7; void px; void w; T.wait(Math.abs(i - 3) * .05).then(() => T.tween(.7, k => { p.rotation.y = to * k + Math.sin(k * 9) * .16 * (1 - k) }, x => 1 - (1 - x) ** 3)) }); T.tween(.6, k => { def.cu.gust.value = 2.1 * k }).then(() => T.tween(8, k => { def.cu.gust.value = 2.1 - 1 * k }))
    for (const b of def.bb || []) { b.fly = 1; b.vy = 3 + Math.random() * 4; b.vx = (Math.random() - .5) * 6; b.vz = 2 + Math.random() * 6 }
    for (const id of ['zhouyi', 'xiaoman']) { const a = T.find(id); a?.play('guard', { loop: true }); a?.char?.face('surprised') }
    // 纸、花瓣、水雾迎面穿过屋子
    let n = 0, t0 = 0; const map = e.mapRoot, off = def._storm = e.onUpdate(dt => { if (e.mapRoot !== map) return off(); t0 += dt; if ((n += dt) < .028) return; n = 0; const x = q.x + (Math.random() - .5) * 17, k = Math.max(.25, 1 - t0 / 14); if (Math.random() > k) return; const d = [(Math.random() - .5) * 3, 1.4 * Math.random(), 7 + Math.random() * 5]; e.fx.burst('paper', { x, y: .6 + Math.random() * 3, z: q.z - 5.6 }, { n: 3, scale: 1.25, spread: .7, speed: .7, dir: d, color: ['#f6f1e4', '#e9edf6', '#cfe0ff'][Math.random() * 3 | 0] }); e.fx.burst('splash', { x, y: 1 + Math.random() * 3, z: q.z - 5.4 }, { n: 3, scale: 1.4, dir: [d[0], 1, d[2] * .8] }); if (Math.random() < .3) e.fx.burst('petal', { x, y: 2, z: q.z - 5.5 }, { n: 3, dir: d }) })
    const st = streaks(); def.ctx.scene.add(st.o); st.o.position.set(q.x, 0, q.z); T.tween(12, (k, dt) => { st.u.k.value = Math.min(1, k * 14) * (1 - .55 * k) }).then(() => st.o.removeFromParent()); await T.wait(2.6)
  },
  async ayun_bright(g) { // 手、袖子、脸，一样一样回来，越来越白，越来越亮
    const T = stagecraft(g), y = hold(g, 'ayun'), q = Z.top; def._bright = true; S.flags.c4_bright = 1; if (!y) return; def.handsOff?.(); const c = y.char; if (T.fast) { c.setOpacity?.(1); return } y._keep = true; y.stop(); y.solid = y.on = false; if (Math.hypot(y.x - q.x, y.z - q.z) > 4) y.teleport(q.x - .4, q.z - 2.2, Math.PI); y.face(Math.PI); y.play('umbrella', { loop: true }); c.face('closed'); T.cam({ x: y.x, y: .5, z: y.z + .5 }, { dist: 8.6, pitch: 24, horizon: .3, time: 2.4 }); await T.wait(1.2); y.face(.0)
    const gl = def.yg = glowDot('#dcebff', 4, 0); y.obj.add(gl); gl.position.y = .9; c.setOpacity?.(1, 2.4); await T.tween(3, k => { c.setGlow?.('#e6f1ff', .15 + .75 * k); gl.material.opacity = .55 * k; gl.scale.setScalar(4 + 3 * k); if (Math.random() < .3) T.eng.fx.burst('star', { x: y.x, y: .4 + Math.random() * 1.2, z: y.z }, { n: 1 }) }); c.face('normal'); T.tween(6, k => { y.yOff = .55 * k + .05 * Math.sin(k * 20) })
  },
  async ayun_rises(g) { // 她升起来，不看人；成了一朵云，往湖心去
    const T = stagecraft(g), y = hold(g, 'ayun'), q = Z.top; if (!y || T.fast) { if (y) y.visible = false; return } const c = y.char; c.look?.(null); y.face(Math.PI); c.face('closed'); T.sfx('skill_wind'); const z0 = y.z, x0 = y.x, y0 = y.yOff; T.cam({ x: q.x, y: 1.4, z: q.z - 1.2 }, { dist: 17, pitch: 20, horizon: .5, time: 4 })
    const cu = def.ctx.env.makeClouds({ list: [{ x: 0, y: 0, z: 0, w: 1, h: .5, haze: 0 }], drift: 0 }); cu.renderOrder = 14; def.ctx.scene.add(cu); const ap = cu.geometry.attributes.aP, aw = cu.geometry.attributes.aW, set = (x, yy, z, w, hh) => { ap.setXYZW(0, x, yy, z, .0); aw.setXYZ(0, w, hh, .37); ap.needsUpdate = aw.needsUpdate = true }; set(0, -50, 0, 1, 1)
    T.wait(2.2).then(() => c.toCloud?.(2.6)); await T.tween(4.8, k => { y.yOff = y0 + 4.2 * k; y.z = z0 - 5.4 * k * k; y.x = x0 + .4 * Math.sin(k * 3); if (def.yg) { def.yg.scale.setScalar(7 + 7 * k); def.yg.material.opacity = .55 + .25 * k } if (k > .45) { const j = (k - .45) / .55; set(y.x, y.yOff - 1 + 1.2 * j, y.z - .5, 1.5 + 5 * j, .8 + 2.4 * j) } }, x => x * x * (3 - 2 * x)); y.visible = false; if (def.yg) def.yg.removeFromParent()
    const a = { x: y.x, y: y.yOff, z: y.z }; T.tween(16, k => { const e = 1 - (1 - k) ** 2; set(lerp(a.x, -26, e), lerp(a.y, 26, e), lerp(a.z, -300, e * e), lerp(6.5, 210, e * e), lerp(3.2, 62, e * e)); def.water.userData.set({ swell: 1.8, foam: 1.5 }) }, x => x); await T.wait(2)
  },
})
/** 风的痕迹：迎面掠过屋子的一根根亮丝 */
function streaks() { const n = 420, r = rngOf(4), A = []; for (let i = 0; i < n; i++) A.push((r() - .5) * 19, .15 + r() * 5, r(), r()); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = n; const u = { k: { value: 0 } }, o = mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: '#include <common>\nattribute vec4 a; varying vec2 vP; varying float vA; void main(){ float s=fract(eTime*(.7+a.w*.7)+a.z*7.); vP=position.xy; float z=mix(-16.,15.,s), L=1.6+2.6*a.w; vec3 transformed=vec3(a.x+position.x*.016+sin(z*.5+a.z*20.)*.35, a.y+sin(z*.7+a.w*30.)*.2, z+position.y*L); vA=sin(s*3.1416);\n#include <project_vertex>\n}', fragmentShader: 'varying vec2 vP; varying float vA; uniform float k; void main(){ float e=max(0.,1.-abs(vP.x))*sin(clamp(vP.y,0.,1.)*3.1416); gl_FragColor=vec4(vec3(.7,.85,1.)*e*vA*k*.95,1.); }' }), { frustumCulled: false, renderOrder: 30 }); return { o, u } }
export default def
export { Z }
