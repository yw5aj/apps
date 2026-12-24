// 第一章纸境【循环巷】。谜题规则在 _maze_logic.js（node tools/maze/verify.mjs 穷举验证）。
//
// 结构（每个地方是空白大纸上的一座「岛」，之间用翻页相连；只画主角所在的那座）：
//   A  street 一条东西向的长巷，无缝首尾相接：走过 13 米悄悄搬回 -13 米，画面看不出来 → 阿云教逆风 → 墙上撕开的口子
//   B1 倒挂的巷子（北）  B2 大钟（东）                      ← 两个岔口
//   rest 纸茶摊：小板凳上的听众、歇脚存档
//   C1 空调外机（西） C2 两台轮流吹（北） C3 吹风机（南，来的那头） ← 会骗人的风
//   end 从前的乐队、留声机
// 存档旗标：c1_loop 绕了几圈，c1_loop_c 遇见情侣时是第几圈，c1_room 在哪，c1_plug_c1/c2 拔了插头，c1_seen_<room><dir> 走错过
import { handCalls } from './_hand.js'
import { WIND_ROOMS, leaveRoom, misprinted, blowTo, DIRS } from './_maze_logic.js'
import { G, say, clamp, card, cardChar, folk, folkNpc, foe, hookFoes, chest, chestRules, flip, hints, swingers, groundLeaves, inkGusts, rest, skits } from './_maze.js'
import { S, setFlag } from '../state.js'
import { signRect, brushText } from '../kit/signs.js'
import { ornament } from '../art/index.js'

const F = S => S.flags
const L = 26                                                         // 长巷一节的长度
const POS = { street: [0, 52], b1: [-44, 18], b2: [0, 18], rest: [44, 18], c1: [-44, -22], c2: [0, -22], c3: [44, -22], end: [0, -66] }
const HALF = { x: 12.4, w: 1.9, px: 5.6, pz: 3.6, n: 11.5, s: 9 }     // 岔口：臂长、半宽、中庭半宽…
let cur = null                                                       // 本次 build 的现场

// ── 可走区域 ──
const rects = []
for (const id in WIND_ROOMS) { const [x, z] = POS[id], H = HALF; rects.push([id, x - H.px, x + H.px, z - H.pz, z + H.pz], [id, x - H.x, x + H.x, z - H.w, z + H.w], [id, x - H.w, x + H.w, z - H.n, z + H.s]) }
rects.push(['street', -40, 60, 49.7, 54.3], ['rest', 38, 50.4, 14.6, 21.6], ['rest', 42.2, 45.8, 21, 27], ['rest', 42.2, 45.8, 7.4, 15],
  ['end', -2.3, 2.3, -62, -44], ['end', -7.4, -2, -56.6, -51.4], ['end', -7.6, 7.6, -74, -61.4])
const zoneAt = (x, z) => { let b = null, bd = 9; for (const [id, x0, x1, z0, z1] of rects) { const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); if (d < bd) { bd = d; b = id } } return b }

// ── 真风：灯笼只听它的 ──
function trueWind(z = cur?.zone) {
  if (z === 'street') return { x: 1, z: 0, s: F(S).c1_maze_ayun ? 1 : .5 }
  if (WIND_ROOMS[z]) { const [x, zz] = blowTo(WIND_ROOMS[z].from); return { x, z: zz, s: 1 } }
  if (z === 'rest') return { x: .3, z: 1, s: .22 }
  return { x: 0, z: 1, s: F(S).c1_boss_pre ? .3 : .75 }
}
/** 贴地的风：没被骗时等于真风 */
function lowWind() {
  const z = cur?.zone, R = WIND_ROOMS[z]
  if (!R?.fake || F(S)['c1_plug_' + z]) return trueWind(z)
  const i = R.fake.length > 1 ? Math.floor(cur.eng.clock.t / 5) % 2 : 0, [x, zz] = blowTo(R.fake[i]); return { x, z: zz, s: 1.15, i }
}

// 每间屋子的门口
const ROOM_AT = { b1: { x: -34.5, z: 18, face: 'w' }, b2: { x: 0, z: 25, face: 'n' }, rest: { x: 44, z: 24.6, face: 'n' }, c1: { x: -44, z: -15, face: 'n' }, c2: { x: 9.5, z: -22, face: 'w' }, c3: { x: 44, z: -15, face: 'n' }, end: { x: 0, z: -45.4, face: 'n' } }
export default {
  id: 'maze_wind', name: '循环巷', sub: '纸境', maze: true, battleBg: 'paper:风',
  size: [136, 140], center: [4, -10], bounds: null,
  tod: 'paper:风', wind: [1, 0, .5], music: 'maze_wind', amb: ['wind'], camera: { dist: 16.5, pitch: 38, horizon: .235 },
  /** start/default 跟着走到哪间算：打输了退回来，站在这间的门口，不用从街口重绕 */
  get spawns() { const h = ROOM_AT[S.flags.c1_room] || { x: -18.6, z: 52.4, face: 'e' }; return { ...ROOM_AT, start: h, default: h } },
  points: { wall_in: [-18.6, 50.2, 'n'], boss: { x: 0, z: -72.2 }, stage: { x: -4.6, z: -54 }, stage_cam: { x: -4.5, z: -53.6 }, fan_cam: { x: 47.2, z: 17.4 }, fan_zy: { x: 47.6, z: 17.5, face: 2.2 } },

  build(ctx) {
    const { THREE, eng, kit, env, scene } = ctx, P = kit.place, f = S.flags
    const zones = {}, my = cur = { eng, ctx, zone: null, zones, stageSpin: 0 }
    hookFoes(eng)
    ctx.height(() => 0)
    const inside = (x, z) => rects.some(([, x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1)
    ctx.walkable(inside)
    // 白纸 + 石板：路就是印出来的，没印的地方是空白
    const drawn = [...rects]; for (const id in WIND_ROOMS) { const [x, z] = POS[id], H = HALF; drawn.push([id, x - 21, x + 21, z - H.w, z + H.w], [id, x - H.w, x + H.w, z - 19, z + 16]) }   // 路画得比能走的长：尽头不是断口，是还有路
    const near = (x, z) => { let d = 81; for (let i = 0; i < drawn.length; i++) { const q = drawn[i], a = x < q[1] ? q[1] - x : x > q[2] ? x - q[2] : 0, b = z < q[3] ? q[3] - z : z > q[4] ? z - q[4] : 0, e = a * a + b * b; if (e < d) d = e } return Math.sqrt(d) }   // 每个像素都要问，别用 hypot
    scene.add(env.makeGround({ size: [170, 176], center: [4, -10], seg: 4, layers: ['paper', 'bluestone'], tint: { paper: '#f4ecd9', bluestone: '#d6dbe2' }, splat: (x, z) => { const d = near(x, z); return { bluestone: 1 - env.smoothstep(.1, .5, d), paper: env.smoothstep(.0, .5, d) } }, apron: 300, warp: .25, splatRes: 4 }))
    scene.add(env.makeSky(), env.makeMountains({ layers: 3, near: -210, far: -520, width: 1400, height: [16, 78], snow: 0, seed: 21 }))

    // ── 岛的登记：静态件合批；只有主角所在的岛可见（灯也跟着关） ──
    const Z = id => zones[id] ||= { g: Object.assign(new THREE.Group(), { name: 'zone:' + id }), items: [], lamps: [] }
    const put = (id, o, x, z, r = 0, y = 0, s = 1) => { Z(id).items.push(P(o, x, z, r, y, s)); return o }
    const live = (id, o, x, z, r = 0, s = 1, opt = {}) => ctx.add(o, x, z, r, s, { parent: Z(id).g, ...opt })

    // ── 灯笼：全岛共用两批实例（灯笼身、飘带） ──
    const hang = [], tails = [], lan = kit.paperLantern({ hang: true, seed: 3 }); lan.geometry.translate(0, -1.3, 0)
    const tail = (() => { const c = new kit.Clay(4); c.grid((u, v) => [(u - .5) * .2 * (1 - .15 * (1 - v)), -(1 - v) * 1.85, .02 * Math.sin(v * 9)], 1, 9, { c: '#d2553f', l: 'pplain', fl: (x, y) => clamp(-y * .07, 0, .1) }); c.grid((u, v) => [.16 + (u - .5) * .09, -(1 - v) * 1.4, .03 + .02 * Math.sin(v * 9)], 1, 7, { c: '#e6b655', l: 'pplain', fl: (x, y) => clamp(-y * .08, 0, .1) }); return c.build('tail') })()
    const lantern = (id, x, z, y = 3.5, s = 1, o = {}) => { hang.push({ id, x, y, z, s, ...o }); tails.push({ id, x, y: y - 1.22 * s, z, s: s * 1.05, k: 1.5, ...o }) }
    // 飘带挂在灯笼底下：位置每帧由灯笼的姿势推出来（swingers 的 follow）

    // ── 街景积木 ──
    let seed = 5; const R = n => ((Math.imul(seed = seed * 1103515245 + 12345 & 0x7fffffff, 1) >> 8) % 1000) / 1000 * n
    const roofs = { a: ['indigo', 'indigo', 'red'], b: ['red', 'indigo', 'red'], c: ['moss', 'indigo', 'moss'], d: ['indigo', 'red', 'moss'] }
    /** 沿 x0→x1 一排朝南的纸房子，门脸在 z */
    const row = (id, x0, x1, z, { tall = .4, pal = 'a', d = 2.6 } = {}) => { let x = x0; while (x < x1 - 1.6) { const w = Math.min(x1 - x, 2.9 + R(1.3)), two = R(1) < tall; put(id, kit.paperHouse({ w: w - .3, d, h: two ? 2.35 : 2.5 + R(.5), floors: two ? 2 : 1, color: R(1) < .22 ? 'yellow' : 'cream', roof: roofs[pal][R(3) | 0], lit: R(1) < .75 ? .9 : .15, lean: (R(1) - .5) * .06, seed: 1 + R(90) | 0 }), x + w / 2, z - d / 2 - R(.35)); x += w } }
    const lowWall = (id, x0, z0, x1, z1, o = {}) => put(id, kit.paperWall({ len: Math.hypot(x1 - x0, z1 - z0), h: .62, kind: 'wave', color: 'indigo', torn: true, seed: 1 + R(50) | 0, ...o }), (x0 + x1) / 2, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0))
    const post = (id, x, z, h = 3.5, side = 1) => { const c = new kit.Clay(2); c.tube([[0, 0, 0], [.03, h * .5, 0], [0, h, 0]], .07, 6, { c: '#3a3634', l: 'pwood', uv: .8 }); c.tube([[0, h - .12, 0], [side * .75, h + .04, 0]], .045, 5, { c: '#3a3634' }); c.tube([[0, h - .6, 0], [side * .45, h - .02, 0]], .03, 5, { c: '#3a3634' }); c.box(.3, .2, .3, { c: '#d9cfba', l: 'pface', fit: true }); put(id, c.build('post'), x, z); lantern(id, x + side * .68, z, h) }
    const line = (id, x0, x1, z, y = 3.7, n = 3) => { const c = new kit.Clay(3); c.tube(Array.from({ length: 9 }, (_, i) => [(x1 - x0) * (i / 8 - .5), -.35 * Math.sin(i / 8 * Math.PI), 0]), .014, 4, { c: '#3a3634' }); put(id, c.build('line'), (x0 + x1) / 2, z, 0, y); for (let i = 0; i < n; i++) { const u = (i + .5) / n; lantern(id, x0 + (x1 - x0) * u, z, y - .35 * Math.sin(u * Math.PI), .92) } }
    /** 立在路口的大灯笼。bad = 左下角错版 */
    const bigLantern = (text, bad, color = 'red') => {
      const c = new kit.Clay(6); c.box(.62, .34, .62, { c: '#cfc4ac', l: 'pface', fit: true, bev: .01 }); c.at([0, .34, 0], 1.75, () => {
        const n = 6, prof = [[.18, 0], [.34, .16], [.34, .5], [.18, .66]]
        for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a0 = (i - .5) / n * 6.283, a1 = (i + .5) / n * 6.283, [r0, y0] = prof[j], [r1, y1] = prof[j + 1]; c.mesh([Math.sin(a0) * r0, y0, Math.cos(a0) * r0, Math.sin(a1) * r0, y0, Math.cos(a1) * r0, Math.sin(a0) * r1, y1, Math.cos(a0) * r1, Math.sin(a1) * r1, y1, Math.cos(a1) * r1], [0, 0, 1, 0, 0, 1, 1, 1], [0, 1, 2, 1, 3, 2], { l: 'pface', rect: [0, 0, 1, 1], c: color === 'red' ? '#d2553f' : '#e6b655', e: .5, facet: true }) }
        for (const y of [-.03, .64]) c.lathe([[.2, 0], [.2, .07]], n, { p: [0, y, 0], c: '#3a3634', a0: 0 })
        const zf = .34 * Math.cos(Math.PI / 6) + .008; c.quad(.31, .33, { p: [0, .165, zf], l: 'sign', e: .35, rect: glyph(text) })
        if (bad) { // 错版：左下角的红没对上——露出一块白，红墨跑到了外头
          c.extrude([[-.172, .0], [-.055, .0], [-.085, .1], [-.172, .17]], .01, { p: [0, .155, zf + .006], c: '#f6efdf', e: .5 }); c.extrude([[-.172, .0], [-.055, .0], [-.085, .1], [-.172, .17]], .012, { p: [-.085, .075, zf + .012], c: '#a8351f', e: .3 }); c.extrude([[-.172, -.0], [-.055, .0], [-.052, .014], [-.172, .014]], .012, { p: [-.03, .13, zf + .014], c: '#2c2622' })
        }
      }); c.light(0, 1, .5, '#ffb060', 1.3, 5); c.hit('circle', 0, 0, .42); return c.build('bigLantern')
    }
    const paperNote = (t, w = 1, h = .5, bg = '#f3ecdc') => { const c = new kit.Clay(1), n = [...t].length; c.box(w, h, .03, { c: bg, l: 'pplain' }); c.quad(w * .94, h * .9, { p: [0, h * .05, .02], l: 'sign', rect: kitSign(kit, t, bg, Math.round(w * 120), Math.round(h * 120), Math.min(h * 84, w * 112 / n)) }); return c.build('note') }

    // ═════ A 长巷 ═════
    const zs = 52
    { // 一节 26 米：局部 x ∈ [-13,13]。half 是起点那半节（x>3.4），西头要露出撕纸墙
      const H = [[-11.4, 3, 1, 'cream', 'indigo'], [-8.2, 3.1, 2, 'cream', 'red'], [-4.7, 3.4, 1, 'yellow', 'indigo'], [-1.1, 3.2, 2, 'cream', 'indigo'], [2.4, 3.2, 1, 'cream', 'moss'], [7.9, 3.3, 2, 'cream', 'indigo'], [11.3, 3, 1, 'cream', 'red']]
      const mk = (x0) => { const o = []
        H.forEach(([x, w, fl, col, roof], i) => { if (x > x0) o.push(P(kit.paperHouse({ w, d: 2.6, h: fl > 1 ? 2.4 : 2.8, floors: fl, color: col, roof, lit: i % 3 ? .9 : .2, lean: [.02, -.02, .03, 0][i % 4], seed: 20 + i }), x, zs - 3.95)) })
        for (let i = 0; i < 6; i++) { const x = -11 + i * 4.4; if (x > x0) o.push(P(kit.paperHouse({ w: 3.4, d: 2.4, h: 2.5, floors: 2 + i % 2, color: 'cream', roof: ['indigo', 'red', 'indigo'][i % 3], lit: .4, seed: 40 + i }), x, zs - 7.9 - i % 2)) }
        const sig = [[-8.2, '酒吧', 2], [-4.7, '唱片', 1.7], [-1.1, '乳扇', 1.7], [7.9, '民宿', 2]]; for (const [x, t] of sig) if (x > x0) o.push(P(kit.banner({ text: t, w: .5, h: 1.25, y: 2.5, pole: true, color: '#f3ecdc' }), x + 1.45, zs - 2.45))
        if (5.2 > x0) o.push(P(kit.paperTree({ h: 4.4, color: 'moss' }), 5.1, zs - 4.3), P(kit.paperTree({ h: 3.4, kind: 'pine', color: 'indigo' }), 6, zs - 5.6))
        for (let i = 0; i < 6; i++) { const x = -10.8 + i * 4.33; if (x > x0) o.push(P(kit.paperWall({ len: 4.2, h: .62, kind: 'wave', color: 'indigo', seed: 30 + i }), x, zs + 2.75)) }
        for (let i = 0; i < 3; i++) { const x = -8.6 + i * 8.7; if (x > x0) o.push(P(kit.woodcutWave({ len: 8.6, h: .8, layers: 2, seed: i }), x, zs + 4.5)) }
        if (-6.4 > x0) o.push(P(kit.basket({ fill: 'plum' }), -6.4, zs - 2.2)); if (10 > x0) o.push(P(kit.guitarCase({}), 9.9, zs - 2.35, .3)), 0
        return o }
      const full = kit.mergeStatic(mk(-99), { name: 'cell' }), hf = kit.mergeStatic(mk(3.4), { name: 'half' }); full.userData.colliders = hf.userData.colliders = []
      const cells = my.cells = {}; Z('street')
      for (const k of [-1, 0, 1, 2]) { const o = k ? full.clone() : full; o.traverse(q => { q.matrixAutoUpdate = true }); if (k) o.userData = { lights: full.userData.lights }; cells[k] = live('street', o, k * L, 0) }
      my.half = live('street', hf, -L, 0); full.userData.windy = 1
      for (const k of [-1, 0, 1, 2]) for (const [x, z, y] of [[-10, -1.9, 3.3], [-5.9, -1.9, 3.5], [-2.9, -1.9, 3.2], [.6, -1.9, 3.5], [4, -1.9, 3.3], [9.6, -1.9, 3.5]]) lantern('street', k * L + x, zs + z, y, z > 0 ? .8 : 1, { when: k < 0 ? () => !my.annex || x > 3.6 : undefined })
      // 主角认出来的那盏：左下角错版
      my.hero = [-1, 0, 1, 2].map(k => { const o = live('street', bigLantern('歌', true), k * L + 3.95, zs - 2.15, .06, 1.12); return o })
      ctx.collider({ type: 'circle', x: 3.95, z: zs - 2.15, r: .4 }); for (const k of [-1, 1, 2]) ctx.collider({ type: 'circle', x: k * L + 3.95, z: zs - 2.15, r: .4 })
      // 墙上的「正」字：每绕一圈多一笔
      my.tally = []; for (const k of [-1, 0, 1, 2]) { const g = new THREE.Group(); [[0, .5, .62, .07], [.02, .27, .07, .5], [.17, .27, .34, .07], [-.18, .2, .07, .34], [0, .02, .74, .07]].forEach(([x, y, w, h], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .02), my.ink ||= new THREE.MeshStandardMaterial({ color: '#1c1a1a', roughness: 1 })); m.position.set(x, y, 0); m.rotation.z = (i * 37 % 9 - 4) * .012; g.add(m) }); live('street', g, k * L - 6.45, zs - 2.62, 0, 1, { y: 1.05 }); my.tally.push(g) }
    }
    // 西头：来时那张纸折出来的墙；学会逆风以后，风把它撕开一道口子
    { const build = torn => { const c = new kit.Clay(9), sheet = (w, h, p, ry, jag) => { const pts = [[-w / 2, 0], [w / 2, 0]], n = 14; if (jag > 0) for (let i = 0; i <= n; i++) pts.push([w / 2 - (i % 2 ? .28 : 0) - .22 * Math.sin(i * 1.9), h * i / n]); else pts.push([w / 2, h]); if (jag < 0) for (let i = n; i > 0; i--) pts.push([-w / 2 + (i % 2 ? .28 : 0) + .2 * Math.sin(i * 2.3), h * i / n]); else pts.push([-w / 2, h]); c.at(p, [0, ry, 0], () => { c.extrude(pts, .07, { c: '#f1e8d4', l: 'pplain', bev: .006 }); c.extrude(pts.map(([x, y]) => [x * 1.02, y * 1.012]), .03, { p: [0, 0, -.03], c: '#3a3634' }); for (let i = 1; i < 4; i++) c.tube([[-w / 2, h * i / 4, .045], [w / 2, h * i / 4, .045]], .012, 4, { c: '#b9ab8e' }) }) }
        if (!torn) { sheet(6.4, 6.6, [-1.3, 0, -1.2], .82, 0); sheet(3.4, 3.1, [-4.1, 0, 2.6], .35, 0) }
        else { sheet(4.4, 6.4, [-1.2, 0, -3.1], .75, 1); c.at([-2.2, 0, 2.6], [0, 0, .5], () => sheet(2.6, 3.4, [0, 0, 0], 2.2, -1)); c.grid((u, v) => [-1.6 + (u - .5) * 1.0, v * 4.4, 1.6 - u * 3.4], 4, 6, { m: 'glow', c: '#ffe9b8', a: .55, e: .6, sh: (x, y) => clamp(1 - y / 4.6) }); for (let i = 0; i < 9; i++) c.mesh([0, 0, 0, .3 + i % 3 * .12, .1, .1, .1, .35, .05], [0, 0, 1, 0, 0, 1], [0, 1, 2], { p: [-.6 + (i % 4) * .5, .03, -1.6 + i * .42], r: [i, i * 2, 0], c: '#f1e8d4', l: 'pplain' }); c.light(-.8, 1.4, 0, '#ffe2a8', 2, 9) }
        return c.build('pageWall') }
      my.fold = live('street', build(false), -21.6, zs); my.torn = live('street', build(true), -21.6, zs)
      const w1 = new THREE.Group(); [[-28, 0], [-28, 4.6], [-25, -5.5], [-31, -3]].forEach(([x, z], i) => w1.add(P(kit.woodcutWave({ len: 8, h: 1 + i * .15, layers: 2, seed: i + 3 }), x, zs + z)), 0); my.sea = live('street', w1, 0, 0) }
    my.isAnnex = () => !(f.c1_loop > 0) || !!f.c1_maze_ayun
    my.applyStreet = () => { const a = my.annex = my.isAnnex(), t = !!f.c1_maze_ayun; my.cells[-1].visible = !a; my.half.visible = a; my.fold.visible = a && !t; my.torn.visible = a && t; my.sea.visible = a; my.hero[0].visible = my.tally[0].visible = !a || true; my.leftOnly?.forEach(o => { o.visible = !a }); my.tally[0].visible = !a; my.wallOff?.(); my.wallOff = null; if (a && !t) my.wallOff = ctx.collider({ type: 'box', x: -22.6, z: zs, w: 2, d: 8 }); const n = f.c1_loop || 0; my.tally.forEach(g => g.children.forEach((m, i) => { m.visible = i < n })) }

    // ═════ 岔口（B1 B2 C1 C2 C3 同一套骨架，换景） ═════
    const cross = (id, pal, o = {}) => {
      const [x, z] = POS[id], H = HALF
      row(id, x - 21, x - H.px + .2, z - 2.15, { pal, tall: o.low ? .15 : .35 }); row(id, x + H.px - .2, x + 21, z - 2.15, { pal, tall: o.low ? .15 : .35 })
      { row(id, x - H.px + .1, x - 2.1, z - 3.9, { pal, tall: o.low ? .3 : .8 }); row(id, x + 2.1, x + H.px - .1, z - 3.9, { pal, tall: o.low ? .3 : .8 }) }
      const back = o.back ?? 2; if (back) { row(id, x - 13, x - 2.2, z - 7.6, { pal, tall: back > 1 ? .9 : .1 }); row(id, x + 2.2, x + 13, z - 7.6, { pal, tall: back > 1 ? .9 : .1 }) } if (back > 1) { row(id, x - 9, x - 2.4, z - 11.4, { pal, tall: 1 }); row(id, x + 2.4, x + 9, z - 11.4, { pal, tall: 1 }) }
      for (const s of [-1, 1]) { lowWall(id, x + s * H.px, z + 2.3, x + s * H.x, z + 2.3); lowWall(id, x + s * H.x, z + 2.3, x + s * 20, z + 2.3); lowWall(id, x + s * 2.3, z + H.pz + .4, x + s * H.px, z + H.pz + .4); lowWall(id, x + s * 2.3, z + H.pz + .6, x + s * 2.3, z + H.s); put(id, kit.woodcutWave({ len: 7.4, h: .85, layers: 2, seed: s + 4 }), x + s * 7.2, z + 6.2); put(id, kit.woodcutWave({ len: 9, h: .95, layers: 1, seed: s + 7 }), x + s * 8.6, z + 8.6) }
      line(id, x - 2, x + 2, z - 4.1, 3.9, 2); line(id, x - 11.6, x - 6, z - 1.75, 3.5, 2); line(id, x + 6, x + 11.6, z - 1.75, 3.5, 2); post(id, x - 5.4, z + 3.5, 3.3, 1); post(id, x + 5.4, z + 3.5, 3.3, -1); post(id, x - 3.5, z - 2.5, 2.8, -1); post(id, x + 4.1, z - 1.9, 2.8, 1); post(id, x - 2.35, z + 8.2, 3, -1); post(id, x + 2.35, z + 8.2, 3, 1)
      // 四个口子各一盏大灯笼：死路的左下角错版，活路的是好的
      const at = { n: [x + 2.9, z - 3.2], s: [x - 2.95, z + 2.55], w: [x - 6.3, z - 1.45], e: [x + 6.3, z - 1.45] }
      for (const d in at) { put(id, bigLantern({ n: '又', s: '回', w: '来', e: '了' }[d], misprinted(id, d), d === 'n' || d === 's' ? 'red' : 'yellow'), ...at[d], 0, 0, .82); ctx.interact({ id: `lan_${id}_${d}`, x: at[d][0], z: at[d][1], r: 1, label: '看看', h: 1.5 }) }
      const T = 1.5; ctx.trigger({ id: `x_${id}_w`, x: x - H.x + T / 2, z, w: T, d: 4 }); ctx.trigger({ id: `x_${id}_e`, x: x + H.x - T / 2, z, w: T, d: 4 }); ctx.trigger({ id: `x_${id}_n`, x, z: z - H.n + T / 2, w: 4, d: T }); ctx.trigger({ id: `x_${id}_s`, x, z: z + H.s - T / 2, w: 4, d: T })
    }
    const look = (id, x, z, text, name = '', r = 1.2, o = {}) => ctx.interact({ id: 'lk_' + id, x, z, r, label: '看看', text, name, turn: false, ...o })

    // —— B1 倒挂的巷子 ——
    { const [x, z] = POS.b1; cross('b1', 'b', { back: 0, low: 1 })
      const c = my.upside = kit.mergeStatic([0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [P(kit.paperHouse({ w: 4, d: 3, h: 3, floors: 1 + (i * 7 % 3), roof: ['red', 'indigo', 'indigo'][i % 3], color: i % 4 === 1 ? 'yellow' : 'cream', lit: 1.2, seed: 60 + i }), -17 + i * 4.9, (i % 2) * -1.6), P(kit.paperTree({ h: 4, color: i % 2 ? 'moss' : 'indigo', seed: i }), -14.6 + i * 4.9, 1.8)]).concat([P(kit.paperWall({ len: 42, h: .5, kind: 'plain', color: 'cream' }), 0, 0, Math.PI / 2 * 0, -.45)])), g = new THREE.Group(); g.add(c); c.userData.colliders = []; g.scale.set(1, -1, 1); g.rotation.x = .12
      live('b1', g, x, z - 25, 0, 1.15, { y: 11.4 }); my.upG = g
      chest(ctx, { id: 'b1', parent: Z('b1').g, x: x - 9.4, z: z - .9, items: { huangzhi: 2, songyan: 1 }, money: 12 })
      look('up', x + 9.2, z - 1.1, '头顶上还有一条巷子，倒着的。那边也有三个人，正抬头看他们。', '倒着的巷子')
      foe(ctx, { id: 'e2', troop: 'feng_2', art: 'jidan', x: x - 8, z: z + .6, ai: 'dash', path: [[x + 8.6, z + .5], [x - 8.6, z + .5]], v: 4.6, rest: .8 }) }
    // —— B2 大钟 ——
    { const [x, z] = POS.b2; cross('b2', 'a', { back: 0, low: 1 })
      my.clock = kit.giantClock({ r: 1.55, speed: .22 }); live('b2', my.clock, x - 1.6, z - .7, .18)
      const big = kit.giantClock({ r: 7, stand: false, speed: -.03 }); live('b2', big, x + 1, z - 27, 0, 1, { y: 6.4, collide: false })
      chest(ctx, { id: 'b2', parent: Z('b2').g, x: x + .9, z: z - 9.2, items: { rushan: 1, kucha: 1 } })
      folkNpc(ctx, 'walker', { id: 'walker', name: '纸片路人', x: x - 8.6, z: z - .8, face: 'e', lines: ['我找出口。走到第八圈了，感觉快到了。', '你们也是第八圈？……第一圈？哦，那你们还早。', '我不累。停下来才累。'] })
      foe(ctx, { id: 'e3', troop: 'feng_3', art: 'xunhuan', x: x - .2, z: z + .5, ai: 'circle', r: 3.2, ry: .72, w: .75 })
      look('clock', x - 1.6, z + .3, '三个指针都在走，走得很卖力。时间一直是差一点到。', '', 1.1) }
    // —— 纸茶摊 ——
    { const [x, z] = POS.rest; row('rest', x - 7.5, x - 2.1, z - 3.6, { pal: 'c', tall: .3 }); row('rest', x + 2.1, x + 7.5, z - 3.6, { pal: 'c', tall: .3 }); row('rest', x - 11, x - 2.4, z - 7.4, { pal: 'c', tall: .9 }); row('rest', x + 2.4, x + 11, z - 7.4, { pal: 'c', tall: .9 })
      put('rest', kit.paperTree({ h: 6.2, planes: 4 }), x - 5.4, z - 2.5); put('rest', kit.brazier({}), x - 3.4, z - 1.2); put('rest', kit.table({ w: 1.3, d: .8, props: 'tea' }), x - 4.4, z - .2, .1); put('rest', kit.bench({ len: 1.8, style: 'wood' }), x - 3.1, z + .9, Math.PI)
      for (let i = 0; i < 5; i++) put('rest', kit.strawStool({ s: 1.05 }), x + 1.9 + i * .82, z - 1.7 + Math.sin(i) * .1)
      for (const s of [-1, 1]) { lowWall('rest', x + s * 2.1, z + 3.9, x + s * 6.6, z + 3.9); lowWall('rest', x + s * 6.7, z - 3, x + s * 6.7, z + 3.9); lowWall('rest', x + s * 2.1, z + 4, x + s * 2.1, z + 9); put('rest', kit.woodcutWave({ len: 8, h: .9, seed: s + 5 }), x + s * 7, z + 6.6); post('rest', x + s * 6.1, z + 3.3, 3.2, -s) }
      line('rest', x - 6, x + 6, z - 3, 3.8, 5); put('rest', kit.signpost({ texts: [['茶', 'l'], ['前头还远', 'r']] }), x + 2.6, z + 2.7)
      my.listener = folkNpc(ctx, 'listener', { id: 'listener', name: '纸片听众', x: x + 5.25, z: z - 1.45, h: 1.62, solid: true, r: .35, lines: ['嘘。', '我鞋带长。'] })
      folkNpc(ctx, 'auntie', { id: 'cha', name: '纸片嬢嬢', x: x - 5.2, z: z + .4, lines: ['坐一下嘛。水开了我喊你。', '那条巷子啊？我在这儿摆摊，看你们一拨一拨绕过去，也不好意思喊。', '后头有几个会吹风的，吹得凶。它们个子矮，吹不高的。'] })
      ctx.interact({ id: 'sit', x: x - 3.1, z: z + .92, face: 'n', r: 1.2, label: '歇歇', name: '长凳', view: { x: x - 1, z: z - 2, pull: .55 }, turn: false })
      chest(ctx, { id: 'rest', parent: Z('rest').g, x: x + 5.9, z: z + 2.7, items: { xianhuabing: 1, mianzhi: 2 } })
      ctx.trigger({ id: 'fan', x: x + 1.5, z: z - .9, w: 8, d: 3.8 }); ctx.trigger({ id: 'rest_n', x, z: z - 9.6, w: 4, d: 1.6 }); ctx.trigger({ id: 'rest_s', x, z: z + 8.4, w: 4, d: 1.2 }) }
    // —— 会骗人的风 ——
    const acUnit = () => { const c = new kit.Clay(4); c.box(2.2, 1.6, .8, { c: '#e9e0cb', l: 'pface', fit: true, bev: .04 }); c.cyl(.66, .66, .06, 20, { p: [-.32, .8, .41], r: [Math.PI / 2, 0, 0], c: '#2c3a4c' }); for (let i = 0; i < 5; i++) c.lathe([[.14 + i * .12, 0], [.155 + i * .12, .02]], 18, { p: [-.32, .8, .47], r: [Math.PI / 2, 0, 0], c: '#f3ecdc' }); c.quad(.5, .3, { p: [.72, 1.05, .41], l: 'sign', rect: kitSign(kit, '制冷', '#f3ecdc', 90, 54, 36) }); for (let i = 0; i < 5; i++) c.box(.5, .035, .02, { p: [.72, .35 + i * .11, .41], c: '#2c2622' }); for (const s of [-1, 1]) c.box(.12, .3, .7, { p: [s * .8, -.3, 0], c: '#3a3634' }); const g = new THREE.Group(), b = c.build('ac'); g.add(b); const k = new kit.Clay(5); for (let i = 0; i < 4; i++) k.at([0, 0, 0], [0, 0, i * 1.571], () => k.extrude([[-.05, .08], [.05, .08], [.24, .54], [-.02, .58]], .03, { c: '#c8402f', l: 'pwood' })); const fan = k.build('fan'); fan.position.set(-.32, .8, .5); g.add(fan); g.userData = { fan, colliders: [{ type: 'box', x: 0, z: 0, w: 2.2, d: .9 }] }; return g }
    const blower = (zone, i, x, z, rot, s = 1) => { const g = acUnit(); live(zone, g, x, z, rot, s, { y: .3 * s }); (my.blow ||= []).push({ zone, i, fan: g.userData.fan, g }); return g }
    const flags = [], flagGeo = (() => { const c = new kit.Clay(8); c.grid((u, v) => [(u - .5) * .26, -(1 - v) * .8, .03 * Math.sin(v * 8)], 2, 6, { c: '#e6b655', l: 'pplain', fl: (x, y) => clamp(-y * .1, 0, .08) }); return c.build('flag') })()
    const lowFlag = (zone, x, z) => { const c = new kit.Clay(1); c.tube([[0, 0, 0], [0, 1.02, 0]], .028, 5, { c: '#8a6a4c' }); put(zone, c.build('stick'), x, z); flags.push({ id: zone, x, y: 1, z, s: 1, k: 1.5 }) }
    const plug = (zone, x, z) => { const c = new kit.Clay(3); c.box(.5, .62, .14, { c: '#f3ecdc', l: 'pface', fit: true }); c.box(.3, .22, .2, { p: [0, .2, .1], c: '#2c2622', bev: .03 }); c.tube([[.1, .3, .2], [.5, .05, .5], [1.2, .04, .3], [2.2, .04, .1]], .035, 5, { c: '#2c2622' }); put(zone, c.build('plug'), x, z); ctx.interact({ id: 'plug_' + zone, x, z: z + .2, r: 1, label: '拔掉', verb: '拔掉', name: '插头', on: !f['c1_plug_' + zone], turn: false }) }
    { const [x, z] = POS.c1; cross('c1', 'c', { back: 1 })
      blower('c1', 0, x + 10.6, z - 1.2, -1.05, 1.1); blower('c1', 0, x + 8.1, z - 1.35, -.6, .9); for (const [a, b] of [[-3.4, 2.9], [3.4, 2.9], [-7, 1.6], [7.4, 1.6], [-3.6, -2.9], [1.2, 6]]) lowFlag('c1', x + a, z + b)
      plug('c1', x + 4.4, z - 3.35); chest(ctx, { id: 'c1', parent: Z('c1').g, x: x - .8, z: z + 6.8, items: { bingfen: 1, yingguang: 1 } })
      foe(ctx, { id: 'e4', troop: 'feng_4', art: 'xunhuan', x: x - 3.6, z: z + .2, ai: 'circle', r: 2.2, ry: .6, w: -.95 })
      look('ac', x + 8, z - .2, '一台空调外机，纸糊的，吹得理直气壮。风只到膝盖那么高。', '', 1.3) }
    { const [x, z] = POS.c2; cross('c2', 'd')
      blower('c2', 0, x - 10.4, z - 1.3, .95, 1.1); blower('c2', 1, x + 10.4, z - 1.3, -.95, 1.1); for (const [a, b] of [[-3.4, 2.9], [3.4, 2.9], [-7.4, 1.6], [7.4, 1.6], [3.8, -2.9], [-1.2, 6.2]]) lowFlag('c2', x + a, z + b)
      plug('c2', x - 4.6, z - 3.35); chest(ctx, { id: 'c2', parent: Z('c2').g, x: x + 8.2, z: z - .2, items: { zhusha: 1, fengche: 1 }, money: 18 }); put('c2', kit.giantBubble({ text: '往这边', side: 'r' }), x - 7.6, z - 1.5, .1, 0, .8); put('c2', kit.giantBubble({ text: '往这边', side: 'l' }), x + 7.0, z - 1.6, -.1, 0, .8)
      foe(ctx, { id: 'e5', troop: 'feng_5', art: 'duiqi', h: 2, x, z: z - 2.4, ai: 'mirror', axis: 'x', range: 3.4, see: 8, v: 2.9 }) }
    { const [x, z] = POS.c3; cross('c3', 'b', { back: 0, low: 1 })
      my.dryer = (() => { const c = new kit.Clay(7); c.at([0, 2.9, 0], [.18, 0, 0], () => { c.lathe([[0, -2.6], [1.0, -2.5], [1.55, -1.7], [1.6, -.4], [1.15, 1.0], [1.05, 2.4], [1.35, 2.9], [1.2, 2.95], [.9, 2.3]], 12, { r: [Math.PI / 2, 0, 0], c: '#d2553f', l: 'pwood', uv: .6, facet: true }); c.cyl(.95, .95, .05, 16, { p: [0, 0, 2.3], r: [Math.PI / 2, 0, 0], c: '#2c2622' }); for (let i = 0; i < 4; i++) c.lathe([[.2 + i * .2, 0], [.23 + i * .2, .03]], 14, { p: [0, 0, 2.38], r: [Math.PI / 2, 0, 0], c: '#e6b655' }); for (const s of [-1, 1]) { c.blob(.3, .34, .12, { p: [s * .62, .75, 1.25], c: '#f3ecdc' }); c.blob(.12, .16, .08, { p: [s * .6, .7, 1.36], c: '#1c1a1a' }); c.box(.62, .12, .1, { p: [s * .62, 1.12, 1.24], r: [0, 0, s * -.35], c: '#1c1a1a' }) } }); c.extrude([[-.55, 0], [.55, 0], [.42, 2.2], [-.42, 2.2]], .8, { p: [0, 0, -.7], c: '#e6b655', l: 'pwood' }); c.quad(.8, .5, { p: [0, .8, -.28], l: 'sign', rect: kitSign(kit, '热风', '#e6b655', 120, 72, 52) }); return c.build('dryer') })(); live('c3', my.dryer, x, z - 9.6, 0, 1.15); ctx.collider({ type: 'box', x, z: z - 12.3, w: 4, d: 2.4 })
      for (const [a, b] of [[-3.4, 2.9], [3.4, 2.9], [-7.4, 1.6], [7.4, 1.6], [-3.2, -2.8], [3.6, -2.8], [1.3, 6]]) lowFlag('c3', x + a, z + b)
      chest(ctx, { id: 'c3', parent: Z('c3').g, x: x - 9.4, z: z - .6, items: { huiweicha: 1, taihua: 1 }, jiama: 'zhuihun', big: true }); foe(ctx, { id: 'e6', troop: 'feng_6', art: 'fupan', x: x + 4.2, z: z - 1.4, ai: 'trail', lag: 30, v: 2.9 })
      look('dryer', x, z - 6.6, '一台吹风机，两层楼高，对着他们吹，吹得满脸通红。它自己大概也热。', '', 1.4) }

    // ═════ 尽头：从前的乐队、留声机 ═════
    { const [x, z] = POS.end; for (let i = 0; i < 3; i++) row('end', 3.2, 13, -46.6 - i * 4.4, { pal: 'd', tall: i ? .1 : .4 }); row('end', -15, -7.2, -45.6, { pal: 'd', tall: .1 }); row('end', -18, -8.6, -51, { pal: 'd', tall: .6 }); row('end', -18, -8.6, -55.6, { pal: 'd', tall: .6 }); row('end', -13, -9, -59.4, { pal: 'd', tall: 0 })
      for (let i = 0; i < 4; i++) { post('end', -2.6, -47.5 - i * 4.4 + (i > 1 ? -1.6 : 0), 3.2, 1); post('end', 2.6, -47.5 - i * 4.4, 3.2, -1) } for (const s of [-1, 1]) { put('end', kit.woodcutWave({ len: 8, h: 1, seed: s + 3 }), s * 11.8, -61.5); put('end', kit.woodcutWave({ len: 10, h: 1.5, layers: 3, seed: s + 8 }), s * 12.6, -71); lowWall('end', s * 2.6, -61.3, s * 7.8, -61.3) }
      // 转台小舞台
      const st = (() => { const c = new kit.Clay(3); c.lathe([[0, 0], [2.05, 0], [2.1, .3], [2.0, .34], [0, .34]], 24, { c: '#d2553f', l: 'pwood', uv: .6 }); return c.build('disc') })(), g = my.stage = new THREE.Group(); g.add(st)
      const a = card(folk('bandA'), 1.75, .04), b = my.drummer = card(folk('bandB'), 1.75, .04), d = my.drumOnly = card(folk('drums'), 1.75, .04); a.position.set(-.75, .34, .45); b.position.set(.7, .34, -.1); d.position.set(.7, .34, -.1); d.visible = false; my.akunCard = a; g.add(a, b, d); live('end', g, -5.3, -54.4, 0, 1); ctx.collider({ type: 'circle', x: -5.3, z: -54.4, r: 1.75 })
      const bk = new kit.Clay(4); bk.extrude([[-2.6, 0], [2.6, 0], [2.6, 2.6], [1.6, 3.3], [0, 3.6], [-1.6, 3.3], [-2.6, 2.6]], .1, { c: '#4f7aa8', l: 'pwave', uv: .4 }); bk.quad(2.4, .6, { p: [0, 2.35, .07], l: 'sign', rect: kitSign(kit, '再等两天', '#f3ecdc', 260, 66, 50) }); for (let i = 0; i < 9; i++) bk.cyl(.07, .07, .05, 8, { p: [-2.3 + i * .575, .5 + 2.1 * Math.abs(Math.cos(i * .4)), .1], r: [Math.PI / 2, 0, 0], c: '#ffd98a', e: 1.2 }); put('end', bk.build('back'), -5.3, -56.7)
      ctx.trigger({ id: 'band', x: -1, z: -54, w: 5, d: 3.5 }); look('band', -3.2, -53.6, '鼓面上写着一个「慢」字。落了灰。', '', 1.3, { on: !!f.c1_maze_band })
      // 留声机
      const c = new kit.Clay(12); c.box(5.4, 1.5, 3, { c: '#8a5a38', l: 'pwood', uv: .5, bev: .06 }); c.box(5.7, .2, 3.3, { p: [0, 1.45, 0], c: '#d2553f', l: 'pwood', bev: .04 }); c.box(5.7, .25, 3.3, { c: '#3a3634', bev: .04 }); c.lathe([[0, 0], [1.25, 0], [1.25, .07], [0, .07]], 26, { p: [-1.1, 1.68, .35], c: '#22252c' }); for (let i = 1; i < 5; i++) c.lathe([[.25 * i, 0], [.25 * i + .02, .01]], 24, { p: [-1.1, 1.75, .35], c: '#6b7280' }); c.lathe([[0, 0], [.3, 0]], 12, { p: [-1.1, 1.762, .35], c: '#d2553f' }); c.tube([[2.2, .7, 1.2], [2.95, .7, 1.2], [2.95, .25, 1.2], [3.3, .25, 1.2]], .06, 6, { c: '#3a3634' })
      c.tube([[1.6, 1.6, -.9], [1.7, 2.6, -1.1], [1.1, 3.4, -1.2], [.4, 3.5, -.9]], .17, 8, { c: '#e6b655', l: 'pwood' })
      c.at([.35, 3.5, -.95], [Math.PI / 2 - .42, 0, 0], () => { const prof = [[.16, 0], [.34, .7], [.66, 1.3], [1.3, 1.9], [2.2, 2.3], [2.75, 2.42]], n = 12; for (let i = 0; i < n; i++) for (let j = 0; j < prof.length - 1; j++) { const w = q => q * (j === prof.length - 2 ? 1 : 1), a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283, am = (a0 + a1) / 2, [r0, y0] = prof[j], [r1, y1] = prof[j + 1], pt = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; c.mesh([...pt(a0, r0, y0), ...pt(a1, r0, y0), ...pt(a0, w(r1), y1), ...pt(a1, w(r1), y1)], [0, 0, 1, 0, 0, 1, 1, 1], [0, 1, 2, 1, 3, 2], { l: 'pface', rect: [0, 0, 1, 1], c: i % 2 ? '#e6b655' : '#d2553f', facet: true }) } })
      const T = ['大理的朋友', '再来一首', '三十块', '那年', '三十一首', '点歌', '来都来了', '不会唱']; for (let i = 0; i < 26; i++) { const w = .62, h = .34, u = i % 13, r = i / 13 | 0; c.at([-2.45 + u * .41, .32 + r * .55 + (i * 7 % 5) * .04, 1.53 + (i * 5 % 26) * .0045], [0, 0, (i * 37 % 11 - 5) * .06], () => c.quad(w, h, { l: 'sign', rect: kitSign(kit, T[i % 8], ['#f3ecdc', '#f0dfb0', '#e9c9b8'][i % 3], 110, 60, 110 / [...T[i % 8]].length * .86) })) }
      put('end', c.build('gramo'), 0, -74.4); my.akun = ctx.npc({ id: 'akun', char: 'akun', name: '阿坤', x: .35, z: -73.1, y: 3.05, face: 's', talk: false, solid: false })
      my.notes = Array.from({ length: 16 }, (_, i) => { const m = card(noteCv(i), .7, 0); m.castShadow = false; m.position.set((i * 5.3 % 15) - 7.5, 1 + i * 1.7 % 6, -73 - i * 2.9 % 8); Z('end').g.add(m); return m }) ; ctx.trigger({ id: 'boss_pre', x: 0, z: -66.6, w: 15, d: 2.6 }); ctx.collider({ type: 'box', x: 0, z: -74, w: 6, d: 3 }) }

    // ── 收拢合批、灯笼 ──
    for (const id in zones) { const q = zones[id]; if (q.items.length) { const g = kit.mergeStatic(q.items, { name: id, chunk: 40 }); q.items = null; if (id === 'street') g.userData.colliders = []; q.g.add(g); g.updateMatrixWorld(true); g.userData.colliders.forEach(c => ctx.collider(c)); g.userData.colliders = null } scene.add(q.g); ctx.scene.updateMatrixWorld(true) }
    const seen = l => l.id === my.zone && (l.w0 ? l.w0() : true); for (const l of [...hang, ...tails]) { l.w0 = l.when; l.when = () => seen(l) }
    my.tw = my.lw = trueWind('street'); const tw = () => my.tw
    my.lan = swingers(ctx, lan, hang, tw, { amt: 1.05, max: 1.0, name: 'lanterns', color: l => l.id === my.zone ? '#fff' : '#fff' })
    my.tail = swingers(ctx, tail, tails, tw, { amt: 1.6, max: 1.42, name: 'tails', lag: 4, follow: my.lan, off: -1.27 })
    my.flag = swingers(ctx, flagGeo, flags.map(l => (l.when = () => l.id === my.zone, l)), () => my.lw, { amt: 1.5, max: 1.4, name: 'flags', lag: 7 })
    scene.add(my.lan, my.tail, my.flag)
    for (const l of hang) if (l.id !== 'street' || Math.abs(l.x) < 60) ctx.lamp({ x: l.x, y: l.y - 1, z: l.z, color: '#ffb060', intensity: .8, range: 5, halo: .5, zone: l.id })
    my.leaves = groundLeaves(ctx, () => my.lw, { n: 90, on: () => my.zone !== 'rest' })
    my.gusts = inkGusts(ctx, () => my.tw, { on: () => !!f.c1_maze_ayun && my.zone !== 'rest' })
    // 月亮是一个圆圆的戳
    const moon = my.moon = card(moonCv(), 13); moon.material.alphaTest = .3; moon.castShadow = false; moon.frustumCulled = false; scene.add(moon)

    // ── 长巷里的人：循环空间，永远在主角前后 13 米以内 ──
    const loopers = my.loopers = []
    const cm = folkNpc(ctx, 'coupleM', { id: 'coupleM', name: '纸片男', x: 7, z: zs - .5, h: 1.8, solid: true, lines: ['来都来了。', '再来一张。'] }), cf = folkNpc(ctx, 'coupleF', { id: 'coupleF', name: '纸片女', x: 8.3, z: zs + .3, h: 1.75, solid: true, lines: ['刚才那张我闭眼了。', '来都来了。'] })
    my.couple = [cm, cf]; loopers.push(cm, cf)
    my.e1 = foe(ctx, { id: 'e1', troop: 'feng_1', art: 'zaima', x: -4.5, z: zs - .6, ai: 'stand' }); loopers.push(my.e1)
    if (!f.c1_maze_ayun) { my.ayun = ctx.npc({ id: 'ayun', char: 'ayun', name: '阿云', x: 5.4, z: zs - .7, face: 'w', talk: false }); loopers.push(my.ayun) }
    // 出场都在画面外：走的方向前头 12 米；退场也等走出画面
    const ahead = (a, k = 1) => { const p = eng.player, d = p.dir.x < -.1 ? -1 : 1; a.x = p.x + d * 12.2 * k; a.sync(0, true); if (a.home) a.home.x = a.x }
    const show = (a, on, k) => { if (on && !a._in) { a._in = true; ahead(a, k); if (a === cf) a.x += 1.3 } if (!on) a._in = false; a.visible = a.on = on }
    my.applyLoop = () => {
      if (my.zone && my.zone !== 'street') return; const n = f.c1_loop || 0, met = !!f.c1_maze_ayun, c = !!f.c1_maze_couple, ag = !!f.c1_maze_again, gone = met || ag && n > (f.c1_loop_a || 2)
      my.couple.forEach(p => { if (gone && p._in && !met) p._bye = true; else show(p, !gone && n >= 1); if (p.it) p.it.on = p.visible && ag })
      if (my.e1.alive) { show(my.e1, c, -1); my.e1.on = false; my.e1.awake = c; my.e1.cool = c ? Math.min(my.e1.cool, 1) : 9 }
      if (my.ayun) show(my.ayun, ag)
    }
    /** 整个画面平移一节，看不出来 */
    my.shift = dx => { const p = eng.player, C = eng.cam; p.x += dx; p.obj.position.x += dx; p.trail.forEach(q => { q.x += dx }); if (p.path) p.path.forEach(q => { q.x += dx }); for (const a of eng.followers.list) { a.x += dx; a.obj.position.x += dx; a.path?.forEach(q => { q.x += dx }) } C.pos.x += dx; C.cur.x += dx; my.leaves.shift(dx, 0); eng.fx.ps.forEach(q => { q.x += dx }); if (eng.fx._mk.visible) eng.fx._mk.position.x += dx }
    const wrapNear = a => { const px = eng.player.x; if (a.path) return; while (a.x - px > L / 2) { a.x -= L; a.obj.position.x -= L; if (a.home) a.home.x -= L } while (a.x - px < -L / 2) { a.x += L; a.obj.position.x += L; if (a.home) a.home.x += L } }
    my.applyStreet(); my.applyLoop()

    // ── 每帧 ──
    my.go = (z) => { my.zone = z; for (const a of [...eng.npcs.values(), ...eng.enemies.values()]) { a._z ||= zoneAt(a.x, a.z); a.visible = a._z === z } my.applyLoop(); for (const id in zones) zones[id].g.visible = id === z; for (const l of eng.lights.lamps) { if (l._i === undefined) { l._i = l.intensity; l._h = l.halo } let id = l.zone, o = l.obj; while (!id && o) { if (o.name?.startsWith('zone:')) id = o.name.slice(5); o = o.parent } const on = !id || id === z; l.intensity = on ? l._i : 0; l.halo = on ? l._h : 0 } const [x, zz] = POS[z]; my.moonAt = [z === 'street' ? null : x, zz]; my.tw = trueWind(z); eng.setWind(my.tw.x, my.tw.z, my.tw.s * .9, 0) }
    ctx.onUpdate((dt, t) => {
      const p = eng.player, z = zoneAt(p.x, p.z) || 'street'; if (z !== my.zone) my.go(z)
      my.tw = eng._wTo || z === 'street' && G()?.story?.running ? { x: eng.wind.x, z: eng.wind.z, s: eng.wind.strength * (f.c1_maze_ayun || eng.wind.strength > .7 ? 1.1 : 1) } : trueWind(z); my.lw = lowWind()
      moon.position.set((my.moonAt?.[0] ?? p.x) + 11, 3.2, (my.moonAt?.[1] ?? 52) - 46)
      if (z === 'street') {
        const g = G(), free = g?.mode === 'explore' && g.world?.free()
        if (!f.c1_maze_ayun) {
          if (p.x > 13 || (f.c1_loop > 0 && p.x < -13)) { setFlag('c1_loop', (f.c1_loop || 0) + 1); my.shift(p.x > 0 ? -L : L); my.applyStreet(); my.applyLoop() }
          loopers.forEach(wrapNear); for (const q of my.couple) if (q._bye && Math.abs(q.x - p.x) > 10.5) { q._bye = false; show(q, false) }
          if (free) { const c = my.couple[0]; if (c.visible && !f.c1_maze_couple && Math.abs(c.x + .6 - p.x) < 2.9) eng.emit('trigger', 'couple'); else if (c.visible && f.c1_maze_couple && !f.c1_maze_again && (f.c1_loop || 0) > (f.c1_loop_c || 1) && Math.abs(c.x + .6 - p.x) < 2.6) eng.emit('trigger', 'again'); if (my.ayun?.visible && Math.abs(my.ayun.x - p.x) < 4.2) eng.emit('trigger', 'ayun') }
        } else { if (my.e1.alive) wrapNear(my.e1); if (free && p.x > 39) eng.emit('trigger', 'street_e') ; if (free && p.x < -20.9) eng.emit('trigger', 'street_w'); if ((my._ps = (my._ps || 0) + dt) > .22 && p.x < 4) { my._ps = 0; eng.fx.burst('paper', { x: -21.4, y: .8 + Math.random() * 1.6, z: zs + Math.random() * 2 - 1 }, { n: 2, dir: [3.4, .4, 0], scale: .8 }) } }
      }
      for (const b of my.blow || []) if (b.zone === z) { const on = !f['c1_plug_' + z] && (WIND_ROOMS[z].fake.length < 2 || my.lw.i === b.i); b.v = (b.v || 0) + ((on ? 16 : 0) - (b.v || 0)) * Math.min(1, dt * 3); b.fan.rotation.z -= b.v * dt; b.g.position.x += Math.sin(t * 40) * .002 * b.v / 16 }
      if (z === 'c3') my.dryer.scale.set(1.15 + Math.sin(t * 17) * .006, 1.15 + Math.sin(t * 13) * .008, 1.15)
      if (z === 'end') { if (my.stageSpin) { const k = Math.min(1, my.stageSpin += dt / 1.7); my.stage.rotation.y = 6.283 * k * k * (3 - 2 * k); if (k > .5) { my.drummer.visible = false; my.drumOnly.visible = true } if (k >= 1) { my.stageSpin = 0; my.stage.rotation.y = 0 } } else my.stage.rotation.y = Math.sin(t * .8) * .06; my.akunCard.rotation.z = Math.sin(t * 2.2) * .05; if (my.drummer.visible) my.drummer.position.y = .34 + Math.abs(Math.sin(t * 4.4)) * .05; my.notes.forEach((m, i) => { m.position.y = 1.2 + i * 1.7 % 6 + Math.sin(t * .7 + i) * .4; m.rotation.set(Math.sin(t * .6 + i) * .5, Math.sin(t * .4 + i * 2) * .8, Math.sin(t * .9 + i) * .3) }) }
    })
    if (f.c1_maze_band) { my.drummer.visible = false; my.drumOnly.visible = true }

    // ── 提示：60 秒 / 120 秒（会骗人的那几间给得更直白），再久就让活路的灯笼自己亮一下 ──
    hints(ctx, () => {
      const z = my.zone, R = WIND_ROOMS[z]; if (f.c1_boss_pre) return null
      if (z === 'street') return !f.c1_maze_ayun ? ['loop' + (f.c1_loop || 0), [[45, '往前走走看。反正这条巷子没有第二条路。']]] : ['tear', [[30, '风是从西边来的。西边原来是堵墙。'], [70, '往西（左）走到头，墙上撕开了一道口子。']]]
      if (!R) return null; const plugged = f['c1_plug_' + z], name = { n: '北边（上）', s: '南边（下），就是来的那头', e: '东边（右）', w: '西边（左）' }[R.from]
      if (!R.fake) return [z, [[60, '阿云：看高处的灯笼。它往哪边歪，风就往哪边去。'], [120, `风从${name}来。迎着走。`, () => my.wink(z)]]]
      return [z + plugged, [[45, '小满：地上的叶子和灯笼，怎么各走各的？'], [80, '矮的风吹不到高处。看灯笼上的飘带。'], [120, `真的风从${name}来。`, () => my.wink(z)]]]
    })
    my.wink = z => { const [x, zz] = POS[z], [a, b] = DIRS[WIND_ROOMS[z].from]; for (let i = 0; i < 5; i++) setTimeout(() => eng.fx.burst('star', { x: x + a * (4 + i * 1.5), y: 1.2, z: zz + b * (3 + i * 1.5) }, { n: 4 }), i * 260) }
    skits(ctx, [['skit_wrench', S => S.flags.c1_maze_ayun && my.zone === 'b1' && S.flags['won:maze_wind:e1'], 'xiaoman'], ['skit_badge', S => S.flags.c1_maze_ayun && ['b2', 'rest', 'c1'].includes(my.zone), 'xiaoman']])
  },

  on: {
    enter: [{ scene: 'ch1_maze_in', if: '!c1_maze_in' }],
    trigger: {
      couple: { if: '!c1_maze_couple', once: false, do: async g => { await g.startScene('ch1_maze_couple'); setFlag('c1_loop_c', S.flags.c1_loop || 1); cur.applyLoop() } },
      again: { if: 'c1_maze_couple && !c1_maze_again', once: false, do: async g => { await g.startScene('ch1_maze_again'); setFlag('c1_loop_a', S.flags.c1_loop || 2); cur.applyLoop() } },
      ayun: { if: '!c1_maze_ayun', once: false, do: meetAyun },
      street_e: { once: false, do: g => flip(g, 'e', () => { g.eng.player.teleport(2, 52.4, 'e'); g.eng.cam.snap(); say('又是这盏灯笼。') }) },
      street_w: { once: false, do: async g => { await enter(g, 'b1', 'e', 'w'); if (!S.flags.c1_tail) { setFlag('c1_tail'); setTimeout(() => say('阿云：飘带冲着我们来。风在上头那边。', 4200), 900) } } },
      ...Object.fromEntries(Object.keys(WIND_ROOMS).flatMap(r => Object.keys(DIRS).map(d => [`x_${r}_${d}`, { once: false, do: g => leave(g, r, d) }]))),
      fan: { scene: 'ch1_maze_fan', if: 'c1_maze_ayun' },
      rest_n: { once: false, do: g => enter(g, 'c1', 's', 'n') },
      rest_s: { once: false, do: g => enter(g, 'b2', 'e', 's') },
      band: { if: '!c1_maze_band', once: false, do: async g => { await g.startScene('ch1_maze_band') } },
      boss_pre: { scene: 'ch1_boss_pre', if: 'c1_maze_ayun && !c1_boss', once: false },
    },
    interact: {
      ...chestRules(['b1', 'b2', 'rest', 'c1', 'c2', 'c3']),
      sit: { once: false, do: (g, it) => rest(g, it, '茶是画的，杯子也是画的。手捧上去，倒真有一点热。') },
      ...Object.fromEntries(['c1', 'c2'].map(z => ['plug_' + z, { once: false, do: async (g, it) => { setFlag('c1_plug_' + z); it.on = false; g.ui.snd('confirm'); g.audio.sfx?.('silence'); await g.ui.dialog.narrate('他把插头拔了。地上的叶子愣了一下，转了个方向。'); await g.ui.dialog.close() } }])),
      ...Object.fromEntries(Object.keys(WIND_ROOMS).flatMap(r => Object.keys(DIRS).map(d => [`lan_${r}_${d}`, { once: false, do: lookLantern(r, d) }]))),
    },
  },
  calls: {
    ...handCalls,
    /** 她走过来，两边都进画面 */
    ayun_near: async g => { const a = cur?.ayun, p = g.eng.player; if (!a) return; const x = p.x + (a.x > p.x ? 1.9 : -1.9); g.eng.cam.focus({ x: (x + p.x) / 2, z: p.z - .2 }, { dist: 12.5, time: g.skipping() ? .01 : 1.3 }); const go = a.moveTo(x, p.z - .25, { direct: true, speed: 1.9 }); await g.hold(3, { until: go }); if (Math.abs(a.x - x) > .4) a.teleport(x, p.z - .25); a.lookAt(p); p.lookAt(a) },
    /** 凑近看那盏错版的灯笼：左下角的红没对上 */
    look_lantern: g => { const h = cur?.hero; if (!h) return; const p = g.eng.player, o = [...h].sort((a, b) => Math.abs(a.position.x - p.x) - Math.abs(b.position.x - p.x))[0]; g.eng.cam.focus({ x: o.position.x - .4, y: .5, z: 50.6 }, { dist: 8, time: g.skipping() ? .01 : 1.1 }); g.audio.sfx('gust', { vol: .4 }); return g.hold(1) },
    /** 舞台转一圈，转过去的时候鼓手不见了（剧本 ch1_maze_band） */
    band_turn: g => { if (cur) { cur.stageSpin = .001; g.audio.sfx?.('record_scratch', { vol: .4 }) } return g.wait(1.8) },
  },
}

// ───────── 流程 ─────────
async function meetAyun(g) {
  const a = cur.ayun; await g.startScene('ch1_maze_ayun'); if (!S.flags.c1_maze_ayun) return
  const at = { x: a.x, z: a.z }; a.remove(); cur.ayun = null; cur.loopers = cur.loopers.filter(q => q !== a); g.onParty()
  const fo = g.eng.followers.list.find(q => q.id === 'ayun'); if (fo) fo.teleport(at.x, at.z, 'w')
  if (g.eng.player.x < -4) { cur.shift(L); if (fo) wrapFix(fo, g) }                 // 离西头远一点再换景，看不见接缝
  cur.applyStreet(); cur.applyLoop(); g.world.autosave()
}
const wrapFix = (f, g) => { while (g.eng.player.x - f.x > L / 2) f.teleport(f.x + L, f.z) }
const ENTRY = { e: [HALF.x - 3, 0, 'w'], w: [-HALF.x + 3, 0, 'e'], n: [0, -HALF.n + 3.4, 's'], s: [0, HALF.s - 3, 'n'] }
/** 翻页进某间；side = 从哪一侧进场 */
async function enter(g, room, side, dir) {
  await flip(g, dir, async () => {
    const [x, z] = POS[room], [dx, dz, face] = room === 'end' ? [0, 20.6, 'n'] : room === 'rest' ? [0, 6.4, 'n'] : ENTRY[side]
    g.eng.player.teleport(x + dx, z + dz, face); g.eng.cam.snap(); setFlag('c1_room', room); g.eng.step?.(1 / 60, false)
  })
}
const WRONG = { b1w: '走着走着，又从右边走回来了。', b1e: '他们从右边出去，从左边进来。', b1s: '往回走，也是往前走。', b2w: '钟还是差一点到。', b2n: '又是这口钟。', b2s: '又是这口钟。', c1e: '叶子跑得最快的那边，绕一圈，还是这儿。', c1n: '空调还在吹。', c1s: '空调还在吹。', c2w: '左边那台吹过来的。', c2e: '右边那台吹过来的。', c2s: '两边都说往这边。', c3n: '从吹风机底下钻过去，出来还是对着吹风机。', c3w: '吹风机还在。', c3e: '吹风机还在。' }
async function leave(g, room, dir) {
  const r = leaveRoom(room, dir); if (!r.ok) S.flags['c1_wrong_' + room] = (S.flags['c1_wrong_' + room] || 0) + 1
  await enter(g, r.to, r.enter, dir)
  if (r.ok) { g.audio.sfx?.('gust', { vol: .5 }); g.world.autosave(); return }
  const n = S.flags['c1_wrong_' + room]; say(n === 3 ? '小满：周一，你那个右手法则是不是还没卸载。' : WRONG[room + dir])
}
/** 细看灯笼：错版的是绕回来的，没错版的是真的 */
function lookLantern(r, d) {
  return async g => { const bad = misprinted(r, d); await g.ui.dialog.narrate(bad ? '左下角错版了，红的跑到黑线外头。跟前头那盏一模一样。' : '这盏没有错版。边是边，角是角，像是头一回印。'); await g.ui.dialog.close(); if (!bad && !S.flags.c1_lan) { setFlag('c1_lan') } }
}

// ───────── 小画 ─────────
/** 灯笼上的大字：没有框，笔画粗，远处也认得出 */
const glyph = t => signRect('gl|' + t, 160, 170, (x, W, H) => { x.fillStyle = '#f3e2b4'; x.fillRect(-3, -3, W + 6, H + 6); brushText(x, t, W / 2, H / 2 + 2, 150, '#1c1a1a', { dry: 0 }) })
function kitSign(kit, t, bg, w, h, sz) { return signRect(`mz|${t}|${bg}|${w}`, w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(-3, -3, W + 6, H + 6); x.strokeStyle = '#1c1a1a'; x.lineWidth = 4; x.strokeRect(3, 3, W - 6, H - 6); brushText(x, t, W / 2, H / 2 + 1, sz, '#1c1a1a', { maxW: W * .92 }) }) }


const moonCv = () => ornament('postmark', { place: '大理·古城', date: '夜', foot: '循环', color: '#c8402f', waves: false, scale: 1.6 })
function noteCv(i) { const c = document.createElement('canvas'); c.width = 96; c.height = 128; const x = c.getContext('2d'); x.fillStyle = ['#f3ecdc', '#f0dfb0', '#e9c9b8'][i % 3]; x.fillRect(4, 4, 88, 120); x.strokeStyle = '#1c1a1a'; x.lineWidth = 5; x.strokeRect(6, 6, 84, 116); x.fillStyle = '#1c1a1a'; x.font = '700 30px WenKai,serif'; x.textAlign = 'center'; [...['点歌单', '三十块', '再来'][i % 3]].forEach((q, k) => x.fillText(q, 48, 40 + k * 34)); return c }
