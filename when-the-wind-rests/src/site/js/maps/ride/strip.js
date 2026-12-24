// 环洱海骑行道：一条 1.1 公里的窄条世界，自西向东五段风景（柳堤→水杉→稻田→村口白墙→花田），尽头是大青树停车点。
// 这里只管"长什么样"；玩法在 game.js，停车点的人和事在 ../erhai_road.js。
// 坐标：x 是里程方向。路中线 z=roadZ(x)，北边(-z)是湖，南边(+z)贴着镜头，只放矮东西。
import { goldRice, cedar } from '../_west.js'
export const X0 = -1096, X1 = -5, LEN = X1 - X0          // 骑行起点 / 停车位
export const HALF = 2.4                                  // 半个路宽
const ZONES = [['willow', 0], ['cedar', 212], ['rice', 430], ['village', 652], ['flower', 868], ['tree', 1058]]
export const ZONE_NAMES = { willow: '柳堤', cedar: '水杉林', rice: '稻田', village: '白墙村', flower: '花田', tree: '大青树' }
export const zoneAt = s => { let z = ZONES[0]; for (const q of ZONES) if (s >= q[1]) z = q; return z[0] }
export const zoneStart = id => ZONES.find(z => z[0] === id)[1]

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const taper = x => ss(X0 - 10, X0 + 50, x) * (1 - ss(-70, -24, x))
/** 路中线：缓缓地弯 */
export const roadZ = x => taper(x) * (1.7 * Math.sin(x * .0212) + .8 * Math.sin(x * .047 + 1))
/** 路面高度：两三处缓坡，骑起来有起伏 */
export const elev = x => .34 + taper(x) * .62 * (.5 + .5 * Math.sin(x * .0165 + 2.2)) 
// 每一段：路边到水边的距离
const SHORE = { willow: 2.4, cedar: 3.4, rice: 8.5, village: 11.5, flower: 6.5, tree: 7.2 }
export const shoreD = x => {
  const s = x - X0; let d = SHORE.willow
  for (let i = 1; i < ZONES.length; i++) d += (SHORE[ZONES[i][0]] - SHORE[ZONES[i - 1][0]]) * ss(ZONES[i][1] - 16, ZONES[i][1] + 14, s)
  return d + .7 * Math.sin(x * .13) * ss(2.6, 5, d)
}
export function height(x, z) {
  const d = z - roadZ(x), e = elev(x), H = HALF + .7
  if (Math.abs(d) <= H) return e
  if (d > 0) return e - .34 * ss(H, H + 1.3, d) + (d > 8 ? .02 * Math.sin(x * .7 + z) : 0)
  const out = -d - H, sh = shoreD(x)
  return out < sh ? e + (-.1 - e) * ss(sh * .15, sh, out) : Math.max(-2.7, -.1 - (out - sh) * .42)
}

/** 场景散布器：同一种件只造一次几何，按 36 米一段（外接球 <25 米才会被引擎剔除）切成 InstancedMesh，交给视锥剔除 */
export class Scatter {
  constructor(ctx) { this.ctx = ctx; this.kinds = new Map(); this.n = 0 }
  def(id, fn, args = {}, variants = 2, cast = true) { this.kinds.set(id, { fn, args, variants, cast, list: [] }); return this }
  put(id, x, z, o = {}) { const k = this.kinds.get(id); k.list.push({ x, z, y: o.y ?? height(x, z) + (o.dy || 0), rot: o.rot || 0, s: o.s ?? 1, tint: o.tint }) }
  build(root) {
    const { THREE } = this.ctx, M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), g = new THREE.Group()
    for (const [id, k] of this.kinds) {
      if (!k.list.length) continue
      const proto = Array.from({ length: k.variants }, (_, i) => { const p = k.fn({ seed: 11 + i * 7, ...k.args }); p.updateMatrixWorld(true); return p }), cells = {}
      k.list.forEach((t, i) => (cells[Math.floor(t.x / 36) + '|' + i % k.variants] ||= []).push(t))
      for (const key in cells) {
        const T = cells[key]; proto[+key.split('|')[1]].traverse(n => {
          if (!n.isMesh) return
          const im = new THREE.InstancedMesh(n.geometry, n.material, T.length)
          T.forEach((t, i) => { M.compose(new THREE.Vector3(t.x, t.y, t.z), q.setFromAxisAngle(up, t.rot), new THREE.Vector3(t.s, t.s, t.s)); im.setMatrixAt(i, M2.multiplyMatrices(M, n.matrixWorld)); if (T.some(a => a.tint)) im.setColorAt(i, c.set(t.tint || '#fff').convertLinearToSRGB()) })
          im.castShadow = k.cast && n.castShadow; im.receiveShadow = n.receiveShadow; im.customDepthMaterial = n.customDepthMaterial; im.renderOrder = n.renderOrder; im.name = 'strip:' + id
          im.computeBoundingSphere(); im.boundingSphere.radius += .8; im.userData.cull = true; g.add(im)
        })
      }
    }
    root.add(g); return g
  }
}

export function buildStrip(ctx) {
  const { THREE, kit, env, scene, eng } = ctx, { fbm2, smoothstep } = env, R = kit.makeRng(77), S = new Scatter(ctx)
  ctx.height(height)
  const D = (x, z) => z - roadZ(x), at = s => X0 + s, rr = (a, b) => a + (b - a) * R()

  // ── 地面：每 36 米一块 ──
  const splat = (x, z) => {
    const d = D(x, z), a = Math.abs(d), s = x - X0, n = fbm2(x * .4, z * .4, 6, 3), out = -d - HALF - .7, sh = shoreD(x), sand = d < 0 ? smoothstep(sh - 1.5, sh - .1, out + (n - .5) * 1.4) : 0
    const zn = zoneAt(s + (n - .5) * 12), verge = 1 - smoothstep(HALF + .1, HALF + .9, a), f = d > HALF + 1.5
    const w = { grass: 0, dirt: 0, sand: 0, gravel: 0, paddy: 0, forest: 0, slab: 0 }
    if (zn === 'cedar') { w.forest = .9; w.grass = .35 } else if (zn === 'rice') { w[f ? 'paddy' : 'grass'] = 1 } else if (zn === 'village' && d < 0) { w.slab = 1; w.dirt = .12 } else if (zn === 'flower') { w.grass = 1; w.dirt = .3 } else w.grass = 1
    for (const k in w) w[k] *= (1 - sand) * (1 - verge * .8)
    w.gravel += verge * .7 + sand * (zn === 'willow' ? .9 : .35); w.sand += sand * .8; w.dirt += (n > .62 ? .4 : 0) * (1 - sand)
    return w
  }
  const CH = 36
  for (let x = X0 - 66; x < 84; x += CH) scene.add(env.makeGround({ size: [CH, 32], center: [x + CH / 2, -2.5], seg: .8, layers: ['grass', 'dirt', 'sand', 'gravel', 'paddy', 'forest', 'slab'], outer: 'grass', splat, splatRes: 2.5 }))
  // ── 路面：暖灰沥青 + 路边石 + 湖蓝骑行线 ──
  const tex = asphaltTex(THREE), roadM = new THREE.MeshStandardMaterial({ map: tex, roughness: .86, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
  const asphalt = (a, b) => {
    const P = [], U = [], I = [], n = Math.round((b - a) / 1.5), W = [-HALF - .12, -HALF * .5, 0, HALF * .5, HALF + .12]
    for (let i = 0; i <= n; i++) for (let j = 0; j < 5; j++) { const x = a + (b - a) * i / n; P.push(x, elev(x) + .03 - (j % 4 ? 0 : .05), roadZ(x) + W[j]); U.push(x / 6, j / 4); if (i && j) { const q = i * 5 + j; I.push(q - 6, q - 1, q - 5, q - 5, q - 1, q) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals() }
    const m = new THREE.Mesh(g, roadM); m.receiveShadow = true; m.name = 'road'; scene.add(m)
  }
  const mark = new THREE.MeshStandardMaterial({ color: '#f4efe0', roughness: .8, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), blue = mark.clone(); blue.color.set('#3f86b8')
  const ribbon = (off, w, a, b, mat, dash = 0) => { // 地面标线：贴着路起伏的细带子
    const P = [], I = []; let k = 0
    for (let x = a; x < b; x += dash ? dash * 2 : 2) { const x2 = Math.min(b, x + (dash || 2)); for (const [u, v] of [[x, -1], [x, 1], [x2, -1], [x2, 1]]) P.push(u, elev(u) + .045, roadZ(u) + off + v * w / 2); I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); k += 4 }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m)
  }
    for (let x = X0 - 60; x < 80; x += 36) {
    const b = Math.min(80, x + 36)
asphalt(x, b)
    ribbon(0, .1, x, b, mark, 1.5); ribbon(-HALF + .28, .1, x, b, mark); ribbon(HALF - .28, .16, x, b, blue)
  }

  // ── 水、山、天 ──
  const W = 84 - X0 + 70, cx = (84 + X0 - 70) / 2
  scene.add(env.makeWater({ rect: { x: cx, z: -14, w: W, d: 34 }, level: -.25, seg: 1.6, clarity: 1.1 }))
  scene.add(env.makeSky(), env.makeMountains({ width: 3400, x: cx, height: [16, 122], snow: .56 }), ...Array.from({ length: 6 }, (_, i) => farPiece(ctx, X0 - 190 + i * 300)))
  scene.add(env.makeClouds({ count: 16, x: [-1750, 720] }))
  // 对岸的三塔：骑到稻田那段正好在正前方
  const pg = kit.mergeStatic([kit.place(kit.pagodas({ s: .78 }), at(500), -186, 0, 1.6), kit.place(kit.pagodas({ s: .42, single: true }), at(1010), -192, 0, 1.6)]); pg.traverse(o => { o.castShadow = false; o.frustumCulled = false }); scene.add(pg)

  // ── 件 ──
  const clayDef = (id, fn, v = 1) => S.def(id, o => { const c = new kit.Clay(o.seed); fn(c); return c.build(id) }, {}, v)
  S.def('willow', kit.willow, {}, 3).def('wtree', o => cedar({ kit, ...o }), {}, 4).def('bench', kit.bench, {}, 1).def('lamp', kit.streetLamp, { style: 'old' }, 1).def('reeds', kit.reeds, {}, 3).def('cosmos', kit.cosmos, {}, 3)
    .def('rocks', kit.rocks, {}, 3).def('ottelia', kit.ottelia, {}, 2, false).def('cherry', kit.cherry, {}, 3).def('leaf', kit.leafPile, {}, 2, false).def('bush', kit.bush, {}, 3).def('daisy', kit.daisies, {}, 2)
    .def('rice', o => goldRice(kit, o), { w: 6, d: 3.4 }, 3).def('veg', kit.crop, { kind: 'veg', w: 5, d: 2.6 }, 2).def('rape', kit.crop, { kind: 'rape', w: 6, d: 3.4, ridge: false, dens: 1.15 }, 3).def('rapeN', kit.crop, { kind: 'rape', w: 6, d: 2.6, ridge: false }, 2)
    .def('pole', kit.utilityPole, { h: 5.6 }, 1).def('stream', kit.streamer, { h: 4.2 }, 1).def('buoy', kit.buoy, {}, 2)
  clayDef('rail', c => { for (const x of [-1.5, 1.5]) { c.box(.24, .72, .24, { p: [x, 0, 0], c: '#dcd6c6', l: 'rock', bev: .03 }); c.box(.3, .1, .3, { p: [x, .7, 0], c: '#c9c2b0', l: 'rock', bev: .03 }); c.blob(.1, .11, .1, { p: [x, .86, 0], c: '#d9d2c2', seg: 8 }) } for (const y of [.26, .52]) c.box(2.8, .09, .1, { p: [0, y, 0], c: '#e4decf', l: 'rock', bev: .02 }) })
  clayDef('bollard', c => { c.cyl(.09, .08, .62, 9, { c: '#7a5a3e', l: 'wood' }); c.cyl(.095, .095, .09, 9, { p: [0, .5, 0], c: '#f3ecdc' }); c.tube([[0, .4, 0], [1.2, .26, 0], [2.4, .4, 0]], .02, 5, { c: '#c9b184' }) })
  clayDef('sheaf', c => { for (let i = 0; i < 9; i++) { const a = i * .7; c.tube([[Math.cos(a) * .3, 0, Math.sin(a) * .3], [Math.cos(a) * .07, .62, Math.sin(a) * .07], [Math.cos(a) * .24, 1.05, Math.sin(a) * .24]], .075, 5, { c: i % 2 ? '#d9b354' : '#c79a3c', l: 'weave', uv: 2 }) } c.lathe([[.1, .56], [.14, .6], [.1, .66]], 9, { c: '#8a6a2c' }) }, 1)
  clayDef('scare', c => { c.tube([[0, 0, 0], [0, 1.5, 0]], .035, 5, { c: '#8a6a48' }); c.tube([[-.6, 1.12, 0], [.6, 1.12, 0]], .03, 5, { c: '#8a6a48' }); c.grid((u, v) => [(u - .5) * (1.05 - .3 * v), .5 + v * .72, .05 + .04 * Math.sin(u * 9)], 8, 3, { l: 'dye:flowers', c: '#34699f', rect: [0, 0, 1, .7], fl: (x, y) => y < 1 ? .1 : 0 }); c.blob(.17, .18, .16, { p: [0, 1.42, 0], c: '#e6cf9a', l: 'weave', seg: 10 }); c.lathe([[.38, 0], [.16, .1], [.05, .26], [0, .28]], 14, { p: [0, 1.52, 0], c: '#d9b560', l: 'weave' }) })
  // 白鹭：站着的
  clayDef('egret', c => { c.tube([[.02, 0, 0], [.02, .34, 0]], .009, 4, { c: '#3a3a34' }); c.blob(.19, .1, .1, { p: [0, .42, 0], r: [0, 0, .35], c: '#ffffff', seg: 10 }); c.tube([[.13, .48, 0], [.2, .6, 0], [.14, .7, 0], [.2, .78, 0]], .025, 6, { c: '#fff' }); c.blob(.05, .035, .035, { p: [.21, .785, 0], c: '#fff', seg: 7 }); c.tube([[.24, .785, 0], [.36, .765, 0]], t => .011 * (1 - t * .8), 4, { c: '#e0a83a' }) })

  // 柳堤
  for (let s = -52; s < 226; s += 3) S.put('rail', at(s), roadZ(at(s)) - HALF - 1.5)
  for (let s = -46; s < 220; s += rr(13, 18)) { const x = at(s); S.put('willow', x, roadZ(x) - HALF - 2.6, { rot: R() * 6, s: rr(.82, 1.05) }) }
  for (let s = 8; s < 220; s += 27) { const x = at(s); S.put('lamp', x, roadZ(x) - HALF - .75); S.put('bench', x + 6, roadZ(x + 6) - HALF - .95, { rot: 0 }) }
  for (let s = -50; s < 214; s += rr(5, 9)) { const x = at(s); S.put(R() < .5 ? 'veg' : 'cosmos', x, roadZ(x) + HALF + rr(3, 4.6), { s: rr(.9, 1.1) }) }
  for (let s = -40; s < 215; s += rr(9, 20)) S.put('ottelia', at(s), roadZ(at(s)) - HALF - rr(7, 14), { y: -.23 })
  // 水杉林：一半站在水里，十一月正红
  for (let s = 216; s < 440; s += rr(2.6, 4.6)) { const x = at(s), far = R(), d = far < .3 ? rr(2.4, 3.6) : rr(6.4, 19); S.put('wtree', x, roadZ(x) - HALF - d, { rot: R() * 6, s: rr(.85, 1.25), y: d < 4 ? undefined : -.3 }) }
  for (let s = 214; s < 440; s += rr(4, 8)) { const x = at(s); S.put('leaf', x, roadZ(x) + (R() < .5 ? -HALF - rr(.9, 1.8) : HALF + rr(1.2, 4.6)), { rot: R() * 6, s: rr(.7, 1.3) }) }
  for (let s = 212; s < 446; s += 2.4) S.put('bollard', at(s), roadZ(at(s)) - HALF - .55)
  for (let s = 220; s < 440; s += rr(7, 12)) { const x = at(s); S.put('bush', x, roadZ(x) + HALF + rr(3.2, 5), { s: rr(.5, .75), rot: R() * 6 }) }
  // 稻田
  for (let s = 437; s < 652; s += 6.05) for (let k = 0; k < 2; k++) { const x = at(s); S.put('rice', x, roadZ(x) + HALF + 3.6 + k * 3.7, { dy: -.02 }) }
  for (let s = 447; s < 648; s += 6.05) { if (s % 48 < 7) continue; const x = at(s); S.put('rice', x, roadZ(x) - HALF - 3.2) }
  for (let s = 440; s < 655; s += 31) { const x = at(s); S.put('pole', x, roadZ(x) - HALF - 1.05) }
  for (let s = 444; s < 650; s += rr(3, 7)) { const x = at(s); S.put('reeds', x, roadZ(x) - HALF - .7 - shoreD(x) - rr(-1, 1.6), { rot: R() * 6, s: rr(.8, 1.2) }) }
  for (const s of [462, 508, 560, 611]) { const x = at(s); S.put('scare', x, roadZ(x) - HALF - 3.4) }
  for (const s of [448, 451, 496, 543, 590, 593, 640]) { const x = at(s); S.put('sheaf', x, roadZ(x) - HALF - 5.9, { s: .95 }) }
  for (const s of [470, 473, 520, 551, 575, 604, 607, 610, 633]) { const x = at(s); S.put('egret', x, roadZ(x) + (s % 2 ? HALF + 1.55 : -HALF - 1.5), { rot: R() * 6, s: 1.15 }) }
  // 花田 + 冬樱
  for (let s = 872; s < 1052; s += 6.05) { const x = at(s); S.put('rape', x, roadZ(x) + HALF + 4.2, { dy: -.02 }); if (s < 1040) S.put('rapeN', x, roadZ(x) - HALF - 4) }
  for (let s = 868; s < 1064; s += rr(1.5, 2.6)) { const x = at(s); S.put('cosmos', x, roadZ(x) - HALF - rr(1.0, 1.9), { rot: R() * 6, s: rr(.7, 1) }); if (R() < .8) S.put('cosmos', x, roadZ(x) + HALF + rr(1.1, 1.9), { rot: R() * 6, s: rr(.6, .85) }) }
  for (let s = 874; s < 1052; s += rr(11, 15)) { const x = at(s); S.put('cherry', x, roadZ(x) - HALF - 5.9, { rot: R() * 6, s: rr(.85, 1.1) }) }
  for (let s = 880; s < 1050; s += 34) { const x = at(s); S.put('stream', x, roadZ(x) - HALF - 1.4) }
  // 湖面零碎
  for (let s = 20; s < 1060; s += rr(24, 48)) S.put('buoy', at(s), -rr(24, 40), { y: -.25 })
  for (let s = 430; s < 1060; s += rr(8, 15)) { const x = at(s); S.put('rocks', x, roadZ(x) - HALF - .9 - shoreD(x), { rot: R() * 6, s: rr(.5, .9), y: -.3 }) }

  // 白墙村：房子在路和湖之间，巷口漏出一条一条的湖
  const H = [], P = (o, s, d, rot = 0, sc = 1) => { const x = at(s), z = roadZ(x) - HALF - d; H.push(kit.place(o, x, z, rot, height(x, z) - .02, sc)) }
  const SHOPS = [['海边小卖部', 'grocery'], ['三道茶', 'tea'], ['老李渔具', 'grocery'], ['稻香书屋', 'book'], ['豌豆粉', 'noodle'], ['白族刺绣', 'dye']]; let k = 0
  for (const [s, w, o] of [[662, 6, {}], [672.5, 5.4, { shop: 0 }], [689, 6.4, { floors: 2 }], [699, 5.4, { shop: 1 }], [715, 6, { bougain: true }], [725, 5.2, {}], [742, 6.4, { shop: 2 }], [753, 6, { floors: 2, bougain: true }], [770, 5.4, { shop: 3 }], [781, 6.2, {}], [797.5, 6, { floors: 2, shop: 4 }], [808, 5.4, {}], [824, 6, { shop: 5 }], [834.5, 6, { bougain: true }], [851, 5.6, {}]]) {
    const q = { ...o, w, seed: 3 + k++ }; if (o.shop !== undefined) { q.shop = SHOPS[o.shop][0]; q.kind = SHOPS[o.shop][1] } P(kit.house(q), s, 5.1)
  }
  P(kit.zhaobi({ w: 6.4, text: '清白传家' }), 680.8, 4.2); P(kit.zhaobi({ w: 5.4, art: 'marble' }), 789.5, 4.2)
  for (const s of [707, 733.6, 762, 816, 842.6]) P(kit.windowWall({ len: 5, vine: s % 2 ? true : '#e0609a', win: 1 }), s, 3.4)
  for (const s of [667, 694, 720, 747.6, 775.4, 803, 829]) P(kit.potRow({ n: 4, w: 2, seed: s }), s, 2.6)
  P(kit.postbox({}), 676.5, 1.6); P(kit.jiamaStall({}), 710, 2); P(kit.rushanStall({}), 765, 2); P(kit.ebike({}), 685, 1.5, 1.4); P(kit.ebike({ color: '#7fb0a4', seed: 3 }), 757.6, 1.5, 1.7); P(kit.stoneTable({ chess: true }), 736.4, 1.6); P(kit.noticeBoard({ title: '村务公开' }), 819, 1.5); P(kit.basket({ fill: 'chili', flat: true }), 779, 1.6); P(kit.basket({ fill: 'chili', flat: true, seed: 4 }), 780.2, 1.5); P(kit.basket({ fill: 'plum', flat: true }), 781.5, 1.6)
  for (const s of [703, 792, 846]) P(kit.lanternString({ w: 7, h: 3.4 }), s, 1.2)
  for (const s of [669, 738, 812]) P(kit.dyeRack({ n: 3, seed: s }), s, 1.9)
  const v = kit.mergeStatic(H, { chunk: 32, name: 'village' }); ctx.add(v, 0, 0, 0, 1, { collide: false, y: 0 })
  for (let s = 656; s < 864; s += rr(5, 8)) { const x = at(s); S.put(R() < .6 ? 'daisy' : 'cosmos', x, roadZ(x) + HALF + rr(1.4, 4.4), { s: rr(.7, 1), rot: R() * 6 }) }
  for (let s = 660; s < 862; s += 11) { const x = at(s); S.put('veg', x + 3, roadZ(x) + HALF + 4.6) }

  // 草
  const gm = (x, z) => { const d = D(x, z), a = Math.abs(d), s = x - X0, zn = zoneAt(s); if (a < HALF + .5) return 0; const out = -d - HALF - .7; if (d < 0 && out > shoreD(x) - 1.2) return 0; if (zn === 'village' && d < 0) return 0; if (zn === 'rice' && a > HALF + 1.7) return 0; if (zn === 'flower' && a > HALF + 2.4) return 0; return smoothstep(HALF + .5, HALF + 1.2, a) * (zn === 'cedar' ? .35 : .9) * (.4 + .6 * smoothstep(.3, .55, fbm2(x * .3, z * .3, 12, 2))) }
  scene.add(env.makeGrass({ area: { x: (X0 + 30) / 2, z: 0, w: 90 - X0, d: 22 }, chunk: 20, density: 4.6, height: .3, mask: gm, flowers: { density: .35, colors: ['#f0a9c4', '#f6efdc'] } }))
  S.build(scene)

  // 船：慢慢漂
  const boats = []
  for (const [s, z, c, r] of [[26, -13, '#3f6d7c', .3], [92, -11, '#a8553c', -.5], [170, -17, '#3f6d7c', 1.2], [300, -30, '#c79a3c', .2], [520, -26, '#3f6d7c', -.2], [705, -23, '#a8553c', .5], [905, -17, '#3f6d7c', .4], [1010, -22, '#c79a3c', -.6]]) { const b = kit.fishingBoat({ color: c, seed: s, canopy: s % 4 < 2 }); ctx.add(b, at(s), z, r, 1, { y: -.25, collide: false }); boats.push(b) }
  // 水鸟：排成一条线，散开，又排成一条线
  const bird = birds(ctx, 15)
  kit.update(0, 0, eng.wind)
  return { bird }
}

/** 一队水鸟。follow(x) 让它们一直陪在画面远处 */
export function birds(ctx, n, { z = -26, y = 5.5, color = '#fbfaf4' } = {}) {
  const { THREE } = ctx, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .1, .02, 0, -.14, .36, 0, -.03, 0, 0, .1, -.36, 0, -.03, -.02, 0, -.14, 0, .03, .12, .03, 0, -.16, -.03, 0, -.16], 3)); g.computeVertexNormals()
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false
  // 拍翅膀在顶点里做：|x| 越大抬得越高
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position; transformed.y+=abs(position.x)*sin(uEnv[1].y*7.+instanceMatrix[3].x*.7+float(gl_InstanceID)*1.3)*.75;') }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), st = { x: 0, k: 0, im }
  im.userData.update = (dt, t) => {
    st.k = .5 + .5 * Math.sin(t * .16)                             // 0=排成线 1=散开
    const k = st.k * st.k * (3 - 2 * st.k)
    for (let i = 0; i < n; i++) { const u = i - n / 2, a = i * 2.4; e.set(0, Math.PI / 2 + .1 * Math.sin(t + i), .15 * Math.sin(t * .8 + i)); M.compose(new THREE.Vector3(st.x + u * .95 + k * Math.sin(a + t * .3) * 2.6, y + u * .06 + k * Math.cos(a * 1.7 + t * .4) * 1.5, z + k * Math.sin(a * 3.1) * 4), q.setFromEuler(e), new THREE.Vector3(1.15, 1.15, 1.15)); im.setMatrixAt(i, M) }
    im.instanceMatrix.needsUpdate = true
  }
  ctx.add(im, 0, 0, 0, 1, { y: 0, collide: false }); return st
}

/** 对岸切成 300 米一段，只留眼前的，省一大半三角形 */
function farPiece(ctx, x) { const o = ctx.env.makeFarShore({ width: 330, x: x + 150, villages: 3, trees: 190, houses: 15, z: -190, seed: 21 + Math.abs(x | 0) % 97 }); o.userData.update = () => { o.visible = Math.abs(ctx.eng.cam.cur.x - x - 150) < 330 }; return o }

/** 骑行道的沥青：细石子 + 两道被轮子磨亮的印 + 几处补丁 */
function asphaltTex(THREE) {
  const W = 1024, H = 768, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  g.fillStyle = '#8f8788'; g.fillRect(0, 0, W, H)
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, R = 60 + r() * 170; for (const dx of [-W, 0, W]) { const q = g.createRadialGradient(x + dx, y, 0, x + dx, y, R); q.addColorStop(0, i % 2 ? 'rgba(170,158,152,.22)' : 'rgba(98,92,102,.2)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x + dx - R, y - R, 2 * R, 2 * R) } }
  for (const y of [.24, .4, .62, .78]) { const q = g.createLinearGradient(0, y * H - 34, 0, y * H + 34); q.addColorStop(0, 'rgba(190,180,174,0)'); q.addColorStop(.5, 'rgba(190,180,174,.3)'); q.addColorStop(1, 'rgba(190,180,174,0)'); g.fillStyle = q; g.fillRect(0, y * H - 34, W, 68) }
  for (let i = 0; i < 15000; i++) { const v = r(); g.fillStyle = v < .5 ? 'rgba(70,64,70,.34)' : v < .92 ? 'rgba(205,196,188,.34)' : 'rgba(240,226,200,.5)'; const z = .8 + r() * 1.9; g.fillRect(r() * W, r() * H, z, z) }
  g.strokeStyle = 'rgba(66,60,66,.5)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { let x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += 10 + r() * 22, y += (r() - .5) * 26); g.stroke() }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
