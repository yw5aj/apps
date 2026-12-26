// 苍山·白天与黄昏的布局：玉带路、溪、土豆棚、民宿院子、露台。由 cangshan.js 调用
import { THREE, S, G, lerp, ss, onLeave, panel, text, pinwheels, pickup, barker, skits, stroller } from './_ch3.js'
import { LOW, sculpt, slopeForest, erhaiBelow } from './_cs_vista.js'

export const FAD = { x: 0, z: -11.6 }                              // 集体发呆那一排蒲团
export const LEVEL = 1.75                                          // 民宿院子的海拔

// ═════════════════════ 白天的山 ═════════════════════
const ROAD = [[-32, 24.5], [-26, 22.6], [-20, 21.4], [-14, 20.2], [-7, 17.4], [0, 13.4], [7, 10.6], [13, 8.6]], ROAD2 = [[13, 8.6], [8, 7.6], [2, 6.6], [-4, 6.2], [-8, 5.6]], YARD = [[-8, 5.6], [-8, 0], [-3, -4], [1, -7]]
const STREAM = [[-13, -14], [-15.5, -6], [-20.6, 2], [-20, 10], [-17.4, 16], [-17, 21], [-19, 27], [-18, 34]]
const zEdge = x => { let z = lerp(-13.4, 2.8, ss(6.6, 10.4, x)); z = lerp(z, -20, ss(-19, -25, x)); return z + Math.sin(x * .7) * .25 }

function dayHeight(env) {
  const base = (x, z) => .062 * (24 - z) + ss(-20, -34, x) * 3.2 * ss(26, 8, z) + (env.fbm2(x * .16, z * .16, 4, 3) - .5) * .5
  return (x, z) => {
    let h = base(x, z)
    const yard = ss(3.2, 0, Math.max(-20.5 - x, x - 8.2, z - 5.6)); h = lerp(h, LEVEL, yard)
    const stall = ss(3, 0, Math.hypot((x - 14) * .8, z - 6.6) - 3.4); h = lerp(h, 1.35, stall * (1 - yard))
    const ds = env.distToPath(STREAM, x, z); h -= ss(1.9, .5, ds) * .62 * (z > -12 ? 1 : 0)
    const d = zEdge(x) - z; if (d > 0) h -= d < 1.5 ? d * d * .5 : 1.125 + (d - 1.5) * lerp(.95, .72, ss(0, 30, d))
    if (z > 25) h -= (z - 25) * .12
    return Math.max(LOW - 1, h)
  }
}

/** mode: day | golden | after；返回把手 W */
export function buildDay(ctx, mode) {
  const golden = mode === 'golden', W = {}
  const { kit, env, scene, eng, rng } = ctx, K = kit.place, after = mode === 'after', snowy = after ? .34 : 0
  const h = dayHeight(env); ctx.height(h); kit.setSnow(after ? .16 : 0); onLeave(ctx, () => kit.setSnow(0))
  const dr = (x, z) => Math.min(env.distToPath(ROAD, x, z), env.distToPath(ROAD2, x, z), env.distToPath(YARD, x, z)), inYard = (x, z) => x > -20 && x < 7.4 && z < 5.2 && z > -13.6
  const deck = (x, z) => x > -7.4 && x < 7.2 && z < -5.2 && z > -13.3
  ctx.walkable((x, z) => z > zEdge(x) + .75 && z < 28.5 && x > -35 && x < 21 && (env.distToPath(STREAM, x, z) > 1.15 || z < -11) && !(x < -22 && z < 4))
  // ── 地 ──
  scene.add(env.makeGround({
    layers: ['forest', 'grass', 'dirt', 'gravel', 'planks', 'slab', 'snow'], apron: 0, seg: .6, tint: { planks: '#ead2b4', forest: '#cbbd9a' },
    splat: (x, z) => {
      if (deck(x, z)) return { planks: 1 }
      const n = env.fbm2(x * .3, z * .3, 6, 3), r = dr(x, z), s = env.distToPath(STREAM, x, z), y = inYard(x, z) ? 1 : 0, d = zEdge(x) - z
      const dirt = Math.max(ss(2.1, 1.1, r) * .9, ss(.62, .74, n) * .5), gr = ss(2, 1, s) * 1.4 + (y ? .9 * ss(.42, .6, n) : 0)
      return { gravel: gr, slab: y * .55 * (n < .5 ? 1 : 0), dirt: dirt * (1 - y * .5), forest: (.55 + ss(-8, -26, x) * .8 + ss(18, 26, z)) * ss(.36, .56, n) + (d > 1 ? 1 : 0), grass: .8 * (1 - y * .7) * ss(.7, .4, n), snow: snowy * 3 * ss(.5, .62, env.fbm2(x * .22 + 9, z * .22, 3, 3)) * (y ? .5 : 1) }
    },
  }))
  scene.add(env.makePath({ points: ROAD, width: 2.3, mat: 'slab', edge: .4 }), env.makePath({ points: ROAD2, width: 2.2, mat: 'slab', edge: .4, order: 1 }), env.makePath({ points: YARD.slice(0, 3), width: 2, mat: 'bluestone', edge: .3, order: 2 }))
  // ── 远景 ──
  const lake = erhaiBelow(ctx); scene.add(env.makeSky({ cirrus: .8 }))
  scene.add(sculpt(env.makeMountains({ layers: 4, near: -120, far: -430, width: 1000, height: [19, 56], y: LOW, snow: after ? .5 : .74, belt: true, seed: 17, x: -70, forest: '#36573a' }), (tx, i) => (1 - ss([-.34, -.26, -.16, -.06][i], [-.02, .06, .12, .2][i], tx)) * (1 + .35 * Math.exp(-Math.pow((tx + .24) / .07, 2)) * (i > 1 ? 1 : .2))))
  // 玉带云：就在脚下
  scene.add(env.makeClouds({ drift: .4, list: [{ x: -26, y: LOW + 3.4, z: -92, w: 84, h: 4.6, haze: .02 }, { x: 58, y: LOW + 2.6, z: -128, w: 96, h: 4.4, haze: .06 }, { x: -78, y: LOW + 8, z: -112, w: 90, h: 6, haze: .1 }, { x: 10, y: 24, z: -560, w: 150, h: 26, haze: .3 }, { x: 170, y: 30, z: -600, w: 170, h: 30, haze: .3 }, { x: -120, y: 34, z: -620, w: 120, h: 20, haze: .35 }] }))
  scene.add(slopeForest(h, { n: 300, z0: -34, snow: after ? .35 : 0, mask: (x, z) => { const d = zEdge(x) - z; return d > 7 && d < 20 && !(x > -9 && x < 24 && d < 10) } }))
  // ── 溪 ──
  scene.add(streamMesh(ctx, STREAM, h))
  const bridge = kit.stoneBridge({ len: 4.6, w: 2.3, rise: .5 }), by = h(-14.4, 20.3) - .02
  ctx.add(bridge, -17, 20.8, .1, 1, { y: by }); kit.addPlatforms(ctx, bridge)
  // 桥头四角各斜着挡一下：按住一个方向走也会顺着滑上桥，不会卡在栏杆外面
  for (const [a, b, c, d] of [[-22.4, 23.6, -19.4, 21.95], [-22, 18.4, -19.5, 19.75], [-11.6, 22.8, -14.5, 21.35], [-11.8, 17.6, -14.7, 19.2]]) ctx.wall(a, b, c, d, .2)
  // ── 林子 ──
  const roadSouth = (x, z) => { for (let k = 1.5; k < 9.5; k += 1) if (dr(x, z - k) < 1.6) return true; return (x > 8.5 && z > 5) || (x > -21 && x < -9 && z > 5 && z < 12) }
  const trees = [], firs = [], keep = (x, z, m) => dr(x, z) > m && env.distToPath(STREAM, x, z) > 1.7 && !(inYard(x, z)) && Math.hypot(x - 14, z - 6.5) > 4.6 && !(x > 4 && z < 8)
  for (let i = 0; i < 900 && trees.length + firs.length < 46; i++) {
    const x = lerp(-39, 26, rng()), z = lerp(-22, 25, rng()); if (z < zEdge(x) + .6 || !keep(x, z, z > 12 ? 2.5 : 2.2) || [...trees, ...firs].some(t => Math.hypot(t.x - x, t.z - z) < 2.1)) continue
    if (roadSouth(x, z)) continue                                    // 路南边不放，别挡镜头
    (rng() < .5 ? trees : firs).push({ x, z, y: h(x, z) - .05, rot: rng() * 6, s: .72 + rng() * .5 })
  }
  ctx.add(kit.instanced(kit.pine, trees, { variants: 2, args: { h: 6.2, snow: snowy } })); ctx.add(kit.instanced(kit.fir, firs, { variants: 2, args: { h: 6.6, snow: snowy } }))
  ctx.add(kit.pine({ h: 6, seed: 5, snow: snowy }), -28.02, 22.02)          // 上山头一棵：开场周逸扶着它喘气
  const az = []; for (let i = 0; i < 400 && az.length < 28; i++) { const x = lerp(-34, 20, rng()), z = lerp(-12, 26, rng()), r = dr(x, z); if (r < 2.15 || r > 6 || !keep(x, z, 2.1) || (roadSouth(x, z) && r < 2.7) || z < zEdge(x) + .5 || (x > 8.5 && z > 6)) continue; az.push({ x, z, y: h(x, z) - .1, rot: rng() * 6, s: .62 + rng() * .5 }) }
  ctx.add(kit.instanced(kit.bush, az.filter((_, i) => i % 3), { variants: 2, args: { flower: '#e0628e' } })); ctx.add(kit.instanced(kit.bush, az.filter((_, i) => !(i % 3)), { variants: 1, args: { flower: '#f6e3ea' } }))
  scene.add(env.makeGrass({ area: { x: -7, z: 8, w: 62, d: 42 }, density: 6, height: .26, colors: ['#5d7a34', '#8ea14a', '#cdc878'], mask: (x, z) => z < zEdge(x) + .2 || inYard(x, z) ? 0 : ss(1.0, 1.9, dr(x, z)) * ss(1.2, 1.9, env.distToPath(STREAM, x, z)) * (.3 + .7 * ss(.35, .55, env.fbm2(x * .3, z * .3, 12, 2))) * (after ? .5 : 1), flowers: { density: .35, colors: ['#e58ab0', '#f2d566'], height: .3 } }))
  // ── 路上的东西（合批） ──
  const st = [], at = (o, x, z, r = 0, s = 1) => st.push(K(o, x, z, r, h(x, z), s))
  for (const [x, z, s] of [[-18.9, 18.6, 1.1], [-15.2, 17.6, .8], [-19.4, 12, 1.2], [-18, 8, 1], [-24, 25, 1.3], [-3, 20.4, 1.2], [4, 14.6, 1], [-31, 20.6, 1.4], [-21, 23.9, 1], [-13, 22.9, .8], [18.6, 6.6, 1.1], [-22, 2.4, 1.6], [-18.6, 3.4, 1]]) at(kit.rock({ seed: x * 7 | 0, s, moss: .6, snow: snowy }), x, z)
  at(kit.signpost({ texts: [['玉带路', 'r'], ['古城 6.2公里', 'l']] }), -29, 21.4); at(kit.signpost({ texts: [['半山松弛', 'l'], ['玉局峰', 'r']] }), 9.6, 11.8)
  at(kit.standSign({ text: '前方慢行|您已经很慢了', sub: '半山松弛 宣', style: 'paper' }), -10.4, 16.4, .25); at(kit.standSign({ text: '笑声回收处|请轻放', style: 'paper' }), 2.6, 8.6, .1)
  at(kit.stoneLantern({}), -23.6, 24.6); at(kit.fence({ len: 4.5, snow: snowy }), 16.6, 3.8, .05); at(kit.fence({ len: 3.6, snow: snowy }), 12.3, 3.7, -.04)
  // 土豆棚
  const sx = 14, sz = 5.9
  st.push(K(stallShed(kit), sx, sz - .5, 0, h(sx, sz))); at(kit.brazier({ teapot: false, s: 1.05 }), sx + .2, sz + .15); at(kit.table({ w: 1.5, d: .6 }), sx - 1.6, sz + .1); at(kit.basket({ fill: 'plum' }), sx + 1.5, sz + .5); at(kit.basket({ fill: 'veg', flat: true }), sx + 2.1, sz - .1)
  at(kit.strawStool({}), sx - 1.3, sz + 1.5); at(kit.strawStool({}), sx - .3, sz + 1.75); at(kit.standSign({ text: '山泉水 五块|坐着喝 三块' }), sx + 2.5, sz + 1.6, -.2)
  st.push(K(potatoes(kit), sx - 1.6, sz + .1, 0, h(sx - 1.6, sz) + .74))
  // ── 民宿 ──
  st.push(K(kit.mountainInn({ w: 10.4, text: '半山松弛', snow: snowy * 1.6 }), -13.6, -6.4, 0, LEVEL - .02))
  const zf = 5.2; st.push(K(kit.wall({ len: 9.5, h: 1.05, style: 'pebble', snow: snowy }), -15, zf + .2, 0, LEVEL - .1), K(kit.wall({ len: 8.6, h: 1.05, style: 'pebble', snow: snowy }), -1.4, zf + .2, 0, LEVEL - .1))
  ctx.add(gate(kit), -8, zf + .15, 0, 1, { y: LEVEL - .02, occluder: true }); at(kit.camelliaTree({ s: .8 }), -18.6, 3.1); at(kit.bambooGrove({ n: 8, r: .8 }), -19.3, -1.4); at(kit.potRow({ n: 5, w: 3 }), -15.6, 4.4); at(kit.stoneLantern({}), -4.4, 3.8); at(kit.stoneLantern({}), -11.6, 3.8)
  at(kit.parasolSet({ color: '#f3ecdc', color2: '#9db6b2', chairs: 2 }), 4.4, -1.4); at(kit.cafeTableSet({ color: '#d8c8a8', color2: '#6f8f92' }), 3.6, 2.6, .3); at(kit.windChime({ kind: 'bamboo', y: 2.5 }), -9.4, 5.1); at(kit.pot({ kind: 'orchid' }), -5.4, -3.6)
  at(kit.pot({ kind: 'bamboo' }), -6.8, -5.4); at(kit.pot({ kind: 'herb' }), 6.4, -5)
  // 露台：矮茶桌、望远镜、复盘角
  st.push(K(kit.table({ w: 1.5, d: .8, h: .36, props: 'tea' }), 3.7, -8.2, .12, LEVEL), K(kit.rug({ w: 3, d: 2.1, pattern: 'mat' }), 3.7, -8.2, .12, LEVEL + .005)); for (const [x, z, i] of [[2.5, -8, 1], [4.8, -7.7, 2], [3.6, -9.2, 3]]) st.push(K(cushion(kit, i), x, z, 0, LEVEL + .03))
  st.push(K(scope(kit), -5.6, -11.7, 0, LEVEL), K(kit.standSign({ text: '日落复盘|十七点四十', sub: '迟到者看朝霞', style: 'black' }), -5.9, -7.2, .3, LEVEL), K(kit.potRow({ n: 4, w: 2.2 }), 5.9, -5.7, 0, LEVEL), K(kit.swing({ w: 1.5, h: 2.3 }), -4.9, -9.3, .25, LEVEL))
  if (golden) st.push(K(clay(kit, 8, c => { c.hit('box', 0, 0, 2.6, .5); c.box(2.6, .4, .5, { c: '#c9c2b4', l: 'flag', uv: .6, bev: .04 }) }, 'stone'), -2.4, -4.85, 0, LEVEL))
  // 露台栏杆
  st.push(K(rail(kit, 14.4), -.1, -12.95, 0, LEVEL)); st.push(K(rail(kit, 7.4), 7.05, -9.2, Math.PI / 2, LEVEL)); st.push(K(rail(kit, 7), 7.05, -1.9, Math.PI / 2, LEVEL))
  if (!golden && !after) { const c = ctx.collider({ type: 'box', x: 5, z: 5.3, w: 4.6, d: .5 }); void c; st.push(K(kit.standSign({ text: '此处下山|请先完成复盘', style: 'paper' }), 5, 5, 0, LEVEL)); st.push(K(rope(kit, 4), 5, 5.35, 0, LEVEL - .1)) }
  for (let i = 0; i < 9; i++) st.push(K(cushion(kit, i), FAD.x - 4.4 + i * 1.1, FAD.z, 0, LEVEL + .01))
  // 坐到蒲团上就坐在蒲团面上，不陷进去；起来再落回地板
  ctx.onUpdate(dt => { const up = a => { if (!a?.char) return; const n = a.char.clip?.name, on = !a.path && Math.abs(a.z - FAD.z) < .16 && Math.abs(a.x - FAD.x) < 4.75 && (n === 'sitGround' || n === 'rest'); if (!on && !a._cush) return; const d = Math.min(1, dt * 9), k = (a._cush || 0) + ((on ? .125 : 0) - (a._cush || 0)) * d; a.yOff += k - (a._cush || 0); a._cush = !on && k < .003 ? (a.yOff -= k, 0) : k }; up(eng.player); eng.npcs.forEach(up); eng.followers.list.forEach(up) })
  const flags = [[[-7.2, 3.2, -12.7], [-1, 3.0, -13]], [[-1, 3.0, -13], [6.9, 3.3, -12.8]]]; for (const [a, b] of flags) st.push(K(kit.prayerFlags({ a: [a[0], a[1] + LEVEL, a[2]], b: [b[0], b[1] + LEVEL, b[2]], n: 13, sag: .55, s: .34 }), 0, 0)); for (const [x, z] of [[-7.2, -12.7], [-1, -13], [6.9, -12.8]]) st.push(K(pole(kit, 3.4), x, z, 0, LEVEL))
  st.push(K(kit.prayerFlags({ a: [-12, 4.6, 18.6], b: [-3, 5.2, 13.2], n: 15, sag: .8, s: .36 }), 0, 0), K(kit.prayerFlags({ a: [10.4, 4.6, 4.4], b: [18.2, 4.9, 3.6], n: 13, sag: .5, s: .34 }), 0, 0)); st.push(K(pole(kit, 3.4), 10.4, 4.4, 0, h(10.4, 4.4)), K(pole(kit, 3.7), 18.2, 3.6, 0, h(18.2, 3.6)))
  for (const x of [-3.8, 3]) st.push(K(kit.windChime({ kind: 'brass', y: 2.9, seed: x }), x, -12.9, 0, LEVEL)); st.push(K(kit.bench({ len: 1.9 }), 1.2, 11.2, Math.PI, h(1.2, 11.2)))
  const m = kit.mergeStatic(st); ctx.add(m, 0, 0, 0, 1, { y: 0 }); kit.addPlatforms(ctx, m)
  ctx.lamp({ x: -8, y: LEVEL + 2.4, z: 5, color: '#ffc27a', intensity: .7, range: 6 }); ctx.lamp({ x: 1, y: LEVEL + 3, z: -8, color: '#ffb868', intensity: 1, range: 9, halo: 0 })
  ctx.lamp({ x: 4, y: LEVEL + 1.7, z: 1.2, color: '#ffc27a', intensity: .8, range: 7, halo: .5 }); ctx.lamp({ x: -11, y: LEVEL + 3, z: -2.4, color: '#ffb868', intensity: .9, range: 8, halo: 0 })
  // 歪脖子松（风筝）
  const lean = kit.pine({ h: 6.4, seed: 23 }); lean.rotation.z = .34; ctx.add(lean, 6.8, 13.9, .4, 1.05); ctx.collider({ type: 'circle', x: 6.8, z: 13.9, r: .35 })
  const kite = kiteMesh(); kite.position.set(4.9, h(6.8, 13.9) + 2.7, 14.3); scene.add(kite); kite.visible = !S.flags.side_kite_b; ctx.add(new THREE.Group(), 6.8, 13.9); const kit0 = kite.rotation.z; ctx.onUpdate((dt, t) => { kite.visible = !S.flags.side_kite_b; kite.rotation.z = kit0 + Math.sin(t * 2.1) * .12 * eng.wind.strength * 2 })
  ctx.interact({ id: 'look_kite', x: 6.2, z: 13, r: 1.7, h: 2.2, label: '看看', name: '歪脖子松' })
  // 纸风车
  const wheels = pinwheels(ctx, Array.from({ length: 11 }, (_, i) => ({ x: -6.4 + i * 1.28, y: LEVEL + .92, z: -12.95, h: .42 + (i % 3) * .07, c: i })).concat([{ x: 7.05, y: LEVEL + .92, z: -7, h: .5, c: 2, r: -.4 }])); ctx.add(wheels, 0, 0, 0, 1, { y: 0 })
  // ── KPI 看板 ──
  const s1 = screen('今日松弛感排行', RANK), s2 = screen('学员转化漏斗', FUNNEL), s3 = punch(); ctx.add(s1.obj, -4.2, 4.2, -.18, 1); ctx.collider({ type: 'box', x: -4.2, z: 4.2, w: 2, d: .3, rot: -.18 }); ctx.add(s2.obj, -18.3, .9, .5, .9); ctx.collider({ type: 'circle', x: -18.3, z: .9, r: .7 }); ctx.add(s3.obj, -10.2, 4.35, .15); ctx.collider({ type: 'circle', x: -10.2, z: 4.35, r: .35 })
  if (after || S.flags.c3_letter) { s1.obj.rotation.x = -Math.PI / 2; s1.obj.position.y = LEVEL + .62; s1.obj.scale.setScalar(.8) }                         // 后来他把屏幕放倒当桌子了
  if (golden) s1.redraw((c, w, hh) => { RANK(c, w, hh, true) })
  ctx.interact({ id: 'look_paihang', x: -4.2, z: 3.7, r: 1.4, h: 1.5, label: '看看', name: '排行榜' }); ctx.interact({ id: 'cs_punch', x: -10.2, z: 4.3, r: 1.2, h: 1.2, label: '看看', name: '打卡机' }); ctx.interact({ id: 'cs_funnel', x: -18, z: 1.4, r: 1.3, h: 1.4, label: '看看', name: '漏斗图' })
  ctx.interact({ id: 'look_shanbei', x: 9.6, z: 11.8, r: 1.3, h: 1.6, label: '看看', name: '路碑' }); ctx.interact({ id: 'cs_box', x: 17.4, z: 7.4, r: 1.2, h: .7, label: '看看', name: '黄箱子' }); ctx.interact({ id: 'cs_stream', x: -15.2, z: 19.4, r: 1.3, h: .3, label: '听听', name: '溪' })
  ctx.interact({ id: 'cs_laugh', x: 2.6, z: 8.6, r: 1.1, h: .9, label: '看看', name: '回收处' }); ctx.interact({ id: 'cs_porridge', x: 3.6, z: 2.2, r: 1.2, h: .9, label: '看看', name: '早餐' })
  ctx.add(deliveryBox(kit), 17.4, 7.4, -.5)
  // 摇椅
  const chair = rocker(kit); ctx.add(chair, -9.6, 1.2, .5); if (S.ch < 5) ctx.interact({ id: 'look_yaoyi', x: -9.6, z: 1.4, r: 1.2, h: .8, label: '看看', name: '摇椅' })
  // ── 人 ──
  const N = {}, npc = o => N[o.id] = ctx.npc(o)
  const story = !after
  if (golden) npc({ id: 'luyiming', char: 'luyiming', name: '陆一鸣', x: -2.4, z: -4.55, face: .35, idle: 'sit' }).onSit = 1, ctx.onUpdate(() => { const a = N['luyiming']; if (a && !W.leaving && !a.hold && !a.path) a.play('sit', { loop: true }) })
  else { const lu = npc({ id: 'luyiming', char: 'luyiming', name: '陆一鸣', x: -9.6, z: 1.25, face: .5, idle: 'sit' }); lu.on = false; ctx.onUpdate((dt, t) => { const k = Math.sin(t * 1.5) * .11; chair.userData.rock.rotation.x = k; if (lu.char?.obj && !lu.hold) { lu.char.obj.rotation.x = -.16 + k } else if (lu.char?.obj) lu.char.obj.rotation.x = 0 }) }
  npc({ id: '审计员', char: 'tourist3', opts: { palette: 1 }, name: '审计员', x: -6.6, z: -3.2, face: 'e', idle: 'work' }); npc({ id: '三号客人', char: 'tourist2', opts: { palette: 2 }, name: '三号客人', x: golden ? 1.4 : .4, z: golden ? -11.5 : -3.6, face: golden ? 'n' : 'w', idle: golden ? 'idle' : 'think' })
  { const t = new THREE.Mesh(new THREE.BoxGeometry(.25, .012, .17), new THREE.MeshStandardMaterial({ color: '#232a33', roughness: .4 })), s = new THREE.Mesh(new THREE.PlaneGeometry(.22, .14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#bfe0ea' })); s.position.y = .008; t.add(s); t.position.set(0, -.075, .25); t.rotation.x = .5; N['审计员'].char?.attach?.('chest', t) }   // 抱着的平板
  if (!golden) npc({ id: '土豆奶奶', char: 'villager2', name: '土豆奶奶', x: sx + .3, z: sz - .55, face: 's', idle: 'idle' }); else N['审计员'].teleport(-5.8, -5.6, 'e')
  // 集体发呆的一排：平时散在各处，发呆时才坐过去（演出里 @点）
  const row = [['g1', 'tourist1', 0], ['g2', 'tourist4', 0], ['g4', 'tourist2', 1], ['g5', 'tourist1', 2], ['g6', 'tourist4', 2], ['g7', 'villager4', 1]]
  const SPOT = golden ? [[-5.4, -11.9, 'n'], [-4.2, -11.7, 'n'], [-2.2, -11.9, 'n'], [-1.1, -11.6, 'n'], [.2, -11.9, 'n'], [-6.6, -11.3, 'n']] : [[-3.3, -11.6, 'n'], [-2.2, -11.6, 'n'], [3.4, -11.6, 'n'], [5.33, -1.28, 'w'], [2.76, 2.86, Math.PI / 2 + .3], [-15.6, -3.2, 's']]
  row.forEach(([id, c, pal], i) => { const [x, z, f] = SPOT[i]; const a = npc({ id, char: c, opts: { palette: pal }, x, z, face: f, talk: false, solid: !golden && i > 2, r: .28, idle: golden ? 'idle' : i < 3 ? 'sitGround' : i === 5 ? 'sleepSit' : 'sit' }); if (i === 5 && !golden) a.yOff = .65 })
  if (golden && (!S.flags.c3_letter || S.flags.c3_dingfeng)) for (const id of ['g1', 'g2', 'g4', 'g5', 'g6', 'g7', '三号客人', ...(S.flags.c3_dingfeng ? ['审计员', 'luyiming'] : [])]) N[id] && (N[id].visible = false)   // 都去厨房了；定风那会儿再出来
  npc({ id: 'cat_chanding', char: 'cat', opts: { color: 'siamese' }, x: -12.2, z: 2.4, face: .6, idle: 'sleep', solid: false })
  if (!golden) { stroller(ctx, { id: 's1', char: 'tourist1', opts: { palette: 1 } }, [[-24, 23.4], [-12, 20.4], [-5, 17.2]]); stroller(ctx, { id: 's2', char: 'tourist3', opts: { palette: 2 } }, [[1, 13.8], [8, 11.2], [-4, 17.8]], { speed: .95 }) }
  barker(ctx, 'bark_cangshan', () => ['s1', 's2'].map(i => eng.npcs.get(i)), { every: 9 }); if (!golden) barker(ctx, 'bark_inn', () => ['三号客人', 'g5', 'g6', 'g1'].map(i => eng.npcs.get(i)), { every: 8 })
  // 背景里的客人不投真影子（脚下有接触阴影），省三角形
  let sh = 0; ctx.onUpdate(() => { if (sh++ % 40) return; for (const id of ['g1', 'g2', 'g4', 'g5', 'g6', 'g7', 's1', 's2', '三号客人', '审计员']) eng.npcs.get(id)?.obj.traverse(o => { if (o.isMesh) o.castShadow = false }) })
  const hawk = birds(ctx); ctx.add(hawk, 0, 0, 0, 1, { y: 0 })
  // ── 触发 ──
  if (story && !golden) {
    ctx.trigger({ id: 'stall', x: 12.6, z: 8.6, w: 4.6, d: 4.6 }); ctx.trigger({ id: 'inn_door', x: -8, z: 5.9, w: 2.6, d: 2.2 })
  }
  ctx.trigger({ id: 'down', x: -33.6, z: 24.6, w: 2, d: 5 }); if (after) { ctx.trigger({ id: 'to_hut', x: 18.4, z: 9.6, w: 2.4, d: 3 }); scene.add(env.makePath({ points: [[13, 8.6], [16, 9.6], [20.5, 9.8]], width: 1.6, mat: 'slab', edge: .5, order: -1 })) }
  ctx.bench({ id: 'banshan', x: 1.2, z: 11.05, face: 'n', y: 0, view: { pull: .9, x: 1.2, z: 6, horizon: .3 } })
  pickup(ctx, { id: 'cs1', x: -24.6, z: 17.4, give: { item: 'taihua', n: 2 }, say: '石头背面一层苔，绿得很认真。周逸刮了一点，照阿奶说的，跟石头道了谢。' }); pickup(ctx, { id: 'cs2', x: -11.6, z: 23.4, give: { money: 8 } }); pickup(ctx, { id: 'cs3', x: -18.2, z: -9.6, give: { item: 'songyan', n: 2 } }); pickup(ctx, { id: 'cs4', x: 6.1, z: -11.9, give: { item: 'kudingcha' }, say: '栏杆角上放着一杯没人认领的苦丁茶。杯底贴着：本杯已计入今日修行。' })
  skits(ctx, [{ id: 'skit_breath', x: -9, z: 18.4, r: 5, who: 'xiaoman', if: () => S.flags.c3_up && !S.flags.c3_stall }, { id: 'skit_stream', x: -18, z: 21, r: 4.5, who: 'ayun', if: () => S.flags.c3_up }, { id: 'skit_wrist', x: 3, z: 6.6, r: 5, who: 'ayun', if: () => S.flags.c3_stall }])
  scene.children.forEach(o => { if (!/^(water|plain|towns|farshore|mountains|clouds|sky)$/.test(o.name)) o.traverse(q => q.layers.set(1)) })   // 近处的东西倒映不到山下的湖里，省一遍绘制
  Object.assign(W, { lake, wheels, N, chair, hawk })
  if (golden) ctx.trigger({ id: 'rail', x: 0, z: -10.2, w: 12, d: 1.6 })
  if (golden) block(ctx, { xiaoman: [.4, -6.1, -1.9], ayun: [3.1, -10.9, 'n'] })
  return W
}

/** 进场那一刻把队友摆到位（剧本一开场他们就该在那儿） */
export function block(ctx, map) {
  let done = false; ctx.onUpdate(() => { if (done || !ctx.eng.followers.list.length) return; done = true; for (const f of ctx.eng.followers.list) { const p = map[f.id]; if (p) { f.free = true; f.teleport(p[0], p[1], p[2]) } } })
}

// ───── 看板内容 ─────
const dark = (c, w, h, t) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#173142'); g.addColorStop(1, '#0f2230'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#e0a83a'; c.fillRect(w * .05, h * .1, 8, h * .1); text(c, t, w * .08, h * .15, h * .1, '#f3ecdc', { align: 'left' }) }
function RANK(c, w, h, eve) {
  dark(c, w, h, '今日松弛感排行'); const L = [['1', '禅定（猫）', eve ? '100' : '98', '#e0a83a'], ['2', '陆一鸣', eve ? '—' : '87', '#dfe6ea'], ['3', '七号', '81', '#c9945a'], ['…', '', '', '#7d94a2'], ['14', '三号', eve ? '19' : '61', '#d98a78']]
  L.forEach(([a, b, s, col], i) => { const y = h * (.32 + i * .135); c.fillStyle = i % 2 ? '#ffffff08' : '#ffffff14'; c.fillRect(w * .05, y - h * .058, w * .9, h * .116); text(c, a, w * .11, y, h * .075, col); text(c, b, w * .2, y, h * .075, '#f3ecdc', { align: 'left', bold: false }); if (+s) { c.fillStyle = '#ffffff22'; c.fillRect(w * .56, y - 5, w * .24, 10); c.fillStyle = col; c.fillRect(w * .56, y - 5, w * .24 * s / 100, 10) } text(c, s, w * .92, y, h * .075, col, { align: 'right' }) })
}
function FUNNEL(c, w, h) { dark(c, w, h, '学员漏斗'); const L = [['来了', '100%', .84], ['坐下了', '71%', .64], ['放空了', '38%', .42], ['还想来', '4%', .13]]; L.forEach(([a, b, k], i) => { const y = h * (.36 + i * .16); c.fillStyle = ['#3f7fa0', '#4e9a94', '#c9a24a', '#c8503c'][i]; c.beginPath(); c.moveTo(w * (.42 - k * .4), y - h * .06); c.lineTo(w * (.42 + k * .4), y - h * .06); c.lineTo(w * (.42 + k * .33), y + h * .06); c.lineTo(w * (.42 - k * .33), y + h * .06); c.fill(); text(c, a, w * .42, y, h * .07, '#fff'); text(c, b, w * .9, y, h * .08, '#f3ecdc', { align: 'right' }) }) }
function screen(name, draw) { const p = panel(1.9, 1.2, 720, (c, w, h) => draw(c, w, h), { glow: .55, frame: '#2b2a2c', foot: .75 }); for (const x of [-.6, .6]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.07, .8, .07), new THREE.MeshStandardMaterial({ color: '#2b2a2c' })); l.position.set(x, .4, 0); l.castShadow = true; p.obj.add(l) } p.obj.name = name; return p }
function punch() { const p = panel(.46, .62, 300, (c, w, h) => { c.fillStyle = '#e9e4d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#12303c'; c.fillRect(w * .1, h * .08, w * .8, h * .3); text(c, '06:00', w / 2, h * .23, h * .17, '#9be0c0'); text(c, '冥想打卡', w / 2, h * .5, h * .1, '#1f3a5f'); c.fillStyle = '#c8402f'; c.beginPath(); c.arc(w / 2, h * .76, w * .16, 0, 7); c.fill(); text(c, '松', w / 2, h * .765, h * .13, '#f3ecdc') }, { glow: .25, frame: '#57646a', depth: .16, foot: .78 }); const l = new THREE.Mesh(new THREE.CylinderGeometry(.05, .16, .8, 8), new THREE.MeshStandardMaterial({ color: '#57646a' })); l.position.y = .4; l.castShadow = true; p.obj.add(l); return p }

// ───── 自己捏的小件 ─────
const clay = (kit, seed, fn, name) => { const c = new kit.Clay(seed); fn(c); return c.build(name) }
const pole = (kit, h) => clay(kit, 3, c => { c.hit('circle', 0, 0, .1); c.cyl(.055, .04, h, 7, { c: '#8a6a4a', l: 'wood' }) }, 'pole')
const rail = (kit, len) => clay(kit, 5, c => { c.hit('box', 0, 0, len, .2); const n = Math.round(len / 1.45); for (let i = 0; i <= n; i++) c.box(.11, .98, .11, { p: [(i / n - .5) * len, 0, 0], c: '#8a6242', l: 'wood', bev: .012 }); for (const y of [.42, .86]) c.box(len + .12, y > .5 ? .09 : .05, y > .5 ? .13 : .05, { p: [0, y, 0], c: '#a57a52', l: 'wood', bev: .012 }); for (let i = 0; i < n; i++) for (const k of [-1, 1]) { const x = (i + .5) / n * len - len / 2; c.box(.035, .42, .035, { p: [x + k * .24, .45, 0], c: '#a57a52', l: 'wood' }) } }, 'rail')
const rope = (kit, w) => clay(kit, 4, c => { for (const s of [-1, 1]) c.cyl(.05, .04, .85, 7, { p: [s * w / 2, 0, 0], c: '#b9905a', l: 'wood' }); const p = []; for (let i = 0; i <= 10; i++) p.push([(i / 10 - .5) * w, .76 - Math.sin(i / 10 * 3.14) * .22, 0]); c.tube(p, .022, 5, { c: '#c8402f', l: 'fabric' }) }, 'rope')
const scope = kit => clay(kit, 6, c => { c.hit('circle', 0, 0, .25); for (let i = 0; i < 3; i++) c.tube([[Math.cos(i * 2.1) * .32, 0, Math.sin(i * 2.1) * .32], [0, 1.05, 0]], .025, 5, { c: '#8a6242', l: 'wood' }); c.tube([[0, 1.0, .34], [0, 1.22, -.42]], (t => .06 + t * .025), 9, { c: '#b8863c', ro: .4 }) }, 'scope')
const cushion = (kit, i) => clay(kit, 9 + i, c => { c.blob(.33, .085, .33, { p: [0, .06, 0], c: ['#7c95a2', '#c9a878', '#8fa382', '#b98a80'][i % 4], l: 'fabric', seg: 12 }); c.blob(.04, .02, .04, { p: [0, .145, 0], c: '#f3ecdc', seg: 6 }) }, 'cushion')
const gate = kit => clay(kit, 7, c => { for (const s of [-1, 1]) { c.hit('box', s * 1.5, 0, .3, .5); c.box(.2, 2.75, .2, { p: [s * 1.5, 0, 0], c: '#8a5a3a', l: 'wood', bev: .02 }); c.box(.34, .95, .5, { p: [s * 1.24, 0, .06], c: '#d9d5ca', l: 'plaster', bev: .03 }); c.quad(.2, .2, { p: [s * 1.24, .66, .32], c: '#7fe0b0', e: .8 }) } c.box(3.7, .16, .26, { p: [0, 2.62, 0], c: '#8a5a3a', l: 'wood', bev: .02, j: .01 }); c.box(3.2, .1, .18, { p: [0, 2.3, 0], c: '#a5744a', l: 'wood' }); kit.boardP?.(c, '进门请先呼气', { p: [0, 1.98, .1], w: 1.9, h: .42, style: 'paper' }) }, 'inngate')
const stallShed = kit => clay(kit, 11, c => { for (const x of [-2.3, 2.3]) for (const z of [-1, 1]) { c.hit('circle', x, z, .1); c.cyl(.06, .05, 2.5 - z * .14, 7, { p: [x, 0, z], c: '#8d6b4a', l: 'wood' }) } c.grid((u, v) => [(u - .5) * 5.4, 2.72 - v * .34 + Math.sin(u * 25) * .02, -1.3 + v * 2.7], 14, 5, { l: 'shingle', uv: .5, uvw: [5, 2.6], c: '#a98f68' }); c.box(5.2, .1, .1, { p: [0, 2.28, 1.02], c: '#7a583a', l: 'wood' }); c.box(4.4, .8, .08, { p: [0, .35, -1], c: '#b08a5c', l: 'plank' }); kit.boardP?.(c, '烤土豆', { p: [0, 2.62, 1.28], w: 1.6, h: .52, style: 'wood' }); kit.lanternP?.(c, { p: [-1.9, 2.2, 1.1], s: .7, color: '#e8b45a', glow: 2 }) }, 'stall')
const potatoes = kit => clay(kit, 13, c => { for (let i = 0; i < 9; i++) { const x = (i % 5 - 2) * .17, y = .045 + (i > 4 ? .07 : 0), z = (i > 4 ? 0 : .06) + (i % 2) * .05; c.blob(.06, .046, .1, { p: [x, y, z], r: [0, i, 0], c: ['#a9783f', '#8c5f33', '#b98a4c'][i % 3], noise: .1, seg: 14 }); for (let k = 0; k < 2; k++) { const q = i * 1.7 + k * 2.1; c.blob(.024, .004, .012, { p: [x + Math.cos(q) * .022, y + .043, z + Math.sin(q) * .034], r: [Math.sin(q) * .5, q, -Math.cos(q) * .5], c: '#6b4626', seg: 8 }) } if (i === 6 || i === 8) c.blob(.032, .01, .066, { p: [x, y + .042, z], r: [0, i, 0], c: '#f6dd92', seg: 10 }) }   // 烤焦的疤；有两个掰开了，露着黄的
  c.lathe([[0, .004], [.09, .004], [.125, .022], [.13, .026], [.12, .03], [.088, .014], [0, .012]], 22, { p: [.52, 0, -.06], c: '#f3ecdc', ro: .35 }); c.blob(.066, .026, .06, { p: [.52, .014, -.06], c: '#b8341c', noise: .22, seg: 12 }); for (let i = 0; i < 8; i++) c.blob(.008, .005, .008, { p: [.52 + Math.cos(i * 2.4) * .05, .034, -.06 + Math.sin(i * 2.4) * .045], c: i % 2 ? '#f0d58a' : '#6e1c10', seg: 5 }) }, 'potato')
const deliveryBox = kit => clay(kit, 15, c => { c.hit('box', 0, 0, .55, .5); c.box(.52, .46, .48, { c: '#f0b92c', bev: .04 }); c.box(.56, .05, .52, { p: [0, .44, 0], c: '#d99f1f', bev: .02 }); kit.boardP?.(c, '快到', { p: [0, .12, .25], w: .36, h: .2, style: 'paper' }); c.leaves(0, .72, 0, .2, .26, .18, 26, .3, { l: 'grass', c: '#3f7a35', c2: '#b7e07a', bendK: .05 }) }, 'box')
function rocker(kit) { const g = new THREE.Group(), r = clay(kit, 17, c => { const w = '#a5744a'; c.box(.62, .06, .6, { p: [0, .42, 0], r: [-.12, 0, 0], c: w, l: 'wood' }); c.box(.62, .95, .05, { p: [0, .42, -.32], r: [-.42, 0, 0], c: '#c79a68', l: 'weave', uv: 2 }); for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - .5) * 1.5; pts.push([s * .3, .62 - Math.cos(a) * .6, Math.sin(a) * .95]) } c.tube(pts, .035, 6, { c: w, l: 'wood' }); c.box(.05, .42, .05, { p: [s * .3, .05, .26], c: w, l: 'wood' }); c.box(.05, .42, .05, { p: [s * .3, .05, -.26], c: w, l: 'wood' }); c.box(.07, .04, .6, { p: [s * .34, .66, 0], c: w, l: 'wood' }) } }, 'rocker'); g.add(r); g.userData.rock = r; g.userData.colliders = [{ type: 'circle', x: 0, z: 0, r: .5 }]; return g }
function kiteMesh() { const g = new THREE.Group(), s = (pts, c, z = 0) => { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: .9 })); m.position.z = z; m.castShadow = true; g.add(m) }; s([[0, .3], [.2, .1], [.95, .28], [.7, -.05], [.2, -.12], [.34, -.72], [.08, -.4], [0, -.45], [-.08, -.4], [-.22, -.6], [-.2, -.12], [-.7, -.05], [-.95, .28], [-.2, .1]], '#26364f'); s([[0, .2], [.13, .02], [.1, -.28], [0, -.36], [-.1, -.28], [-.13, .02]], '#4d8fd0', .012); s([[.35, .1], [.68, .16], [.52, .02]], '#e0a83a', .012); s([[-.35, .1], [-.68, .16], [-.52, .02]], '#c8402f', .012); g.rotation.set(-.3, .2, .5); return g }
function streamMesh(ctx, pts, hf) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1]))), n = 70, Q = [], U = [], I = []; for (let i = 0; i <= n; i++) { const p = cv.getPointAt(i / n), t = cv.getTangentAt(i / n), nx = -t.z, nz = t.x, y = hf(p.x, p.z) + .3; for (let j = 0; j <= 4; j++) { const s = (j / 4 - .5) * 2.7; Q.push(p.x + nx * s, y, p.z + nz * s); U.push(j / 4, i / n * 22) } if (i) for (let j = 0; j < 4; j++) { const a = (i - 1) * 5 + j; I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I)
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tN: { value: ctx.env.noiseTex() } }, vertexShader: '#include <common>\nvarying vec2 vUv; varying vec3 vW; varying float vD; void main(){ vUv=uv; vec3 transformed=position;\n#include <project_vertex>\nvW=envWorld; vD=-mvPosition.z; }',
    fragmentShader: ctx.env.ENV_GLSL + 'uniform sampler2D tN; varying vec2 vUv; varying vec3 vW; varying float vD; void main(){ float t=eTime; float a=texture2D(tN,vec2(vUv.x*.35,vUv.y*.13-t*.22)).r, b=texture2D(tN,vec2(vUv.x*.9+.3,vUv.y*.3-t*.4)).b; float e=min(vUv.x,1.-vUv.x)*2.; vec3 c=mix(eDeep*.8+vec3(.02,.06,.06),eShallow,.35+a*.4); c=c*.6+eHorizon*.32*b; float f=smoothstep(.62,.8,a*.55+b*.6+(1.-e)*.12); c=mix(c,eAmb*2.1+eLightCol*.22,f*.85); c=envFog(c,vD,vW,vW-cameraPosition); gl_FragColor=vec4(c,smoothstep(.1,.45,e)*(.72+f*.28)); }' }))
  m.name = 'stream'; m.renderOrder = -8; m.frustumCulled = false; return m
}
/** 远处盘着的几只鹰：靠风吊着。定风时翅膀一僵，往下沉 */
function birds(ctx) {
  const g = new THREE.Group(), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .25, 0, 0, -.3, 1.15, .12, .05, 0, 0, .25, -1.15, .12, .05, 0, 0, -.3], 3)); geo.computeVertexNormals(); const m = new THREE.MeshBasicMaterial({ color: '#2f3840', side: THREE.DoubleSide }), B = []
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(geo, m); b.scale.setScalar(.8 + i % 3 * .25); b.frustumCulled = false; g.add(b); B.push({ b, r: 6 + i * 2.4, k: .22 + i * .03, a: i * 1.7, y: 1 + i * 1.1, x: 8 + i * 9, z: -44 - i * 9 }) }
  g.userData.sink = 0; g.userData.update = (dt, t) => { const s = g.userData.sink; for (const q of B) { q.a += dt * q.k * (1 - s); q.fall = (q.fall || 0) + s * dt * 1.3; q.b.position.set(q.x + Math.cos(q.a) * q.r, q.y - q.fall, q.z + Math.sin(q.a) * q.r * .6); q.b.rotation.set(0, -q.a, .3 * (1 - s)); q.b.scale.y = (.8 + .5 * Math.max(0, Math.sin(t * 5 + q.a * 9) - .6)) * (1 - s * .7) } }; return g
}
