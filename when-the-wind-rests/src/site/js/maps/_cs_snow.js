// 苍山·雪：夜里往上走的山道、采药人的小屋（外景 + 屋内）、第二天早上的玉局峰。由 cangshan.js 调用
import { THREE, S, G, lerp, clamp, ss, onLeave, panel, text, footprints, pickup, tween, rngOf } from './_ch3.js'
import { LOW, sculpt } from './_cs_vista.js'

export const TRAIL = [[2, 28], [1.6, 24], [-2.6, 19.4], [-3.4, 15], [1.4, 10.6], [5.2, 6.4], [4.4, 1.6], [.2, -3], [-3.6, -6.6], [-5.6, -10]]
export const HUT = { x: -6.2, z: -13.4, r: .32 }, ROOM = { x: 27, z: 20 }      // 屋内搭在同一张图的角落，进屋时把外景整个藏起来
const TOP = 2.1
const zEdge = x => -18.6 + Math.sin(x * .4) * .6 + ss(8, 20, x) * 9 + ss(-14, -24, x) * -6
export const hutLocal = (lx, lz) => { const c = Math.cos(HUT.r), s = Math.sin(HUT.r); return { x: HUT.x + lx * c + lz * s, z: HUT.z - lx * s + lz * c } }

/** mode: snow 那一夜 | hut 以后白天再来 */
export function buildSnow(ctx, mode) {
  const { kit, env, eng, rng } = ctx, K = kit.place, W = {}, out = new THREE.Group(), night = mode === 'snow'; out.name = 'outdoor'; ctx.scene.add(out)
  const inRoom = (x, z) => Math.abs(x - ROOM.x) < 4.5 && Math.abs(z - ROOM.z) < 4.5
  const dt = (x, z) => env.distToPath(TRAIL, x, z)
  const h = (x, z) => {
    if (inRoom(x, z)) return 0
    let y = .058 * (28 - z) + (env.fbm2(x * .14, z * .14, 7, 3) - .5) * 1.1 * ss(1.4, 4, dt(x, z)) + ss(5, 13, dt(x, z)) * 1.1 * ss(-12, 0, z); const yard = ss(3.5, 0, Math.hypot((x + 1.6) * .8, z + 11.6) - 6.2); y = lerp(y, TOP, yard)
    const d = zEdge(x) - z; if (d > 0) y -= d < 1.5 ? d * d * .4 : .9 + (d - 1.5) * lerp(.7, .8, ss(0, 30, d)); if (z > 29) y -= (z - 29) * .1
    return Math.max(LOW, y - ss(1.25, .5, dt(x, z)) * .07)                // 路中间被人踩低一点
  }
  ctx.height(h); kit.setSnow(night ? .75 : 1); onLeave(ctx, () => kit.setSnow(0))
  ctx.walkable((x, z) => (Math.abs(x - ROOM.x) < 2.4 && z > ROOM.z - 1.7 && z < ROOM.z + 3) || (!inRoom(x, z) && z > zEdge(x) + .9 && z < 28.6 && (dt(x, z) < 3.4 || Math.hypot((x + 1.6) * .8, z + 11.6) < 6.4)))
  const add = (o, ...a) => { const r = ctx.add(o, ...a); out.add(r); return r }, scene = { add: (...l) => out.add(...l) }
  // ── 雪地：山脚斑驳，越往上越厚 ──
  scene.add(env.makeGround({ layers: ['snow', 'dirt', 'forest', 'gravel'], seg: .5, apron: 0, tint: { snow: '#fcfdff' }, splat: (x, z) => { const k = night ? ss(26, 8, z) : 1, n = env.fbm2(x * .35, z * .35, 6, 3), r = dt(x, z); return { snow: .35 + k * 2.4 + ss(.42, .6, n), dirt: ss(1.5, .7, r) * (1.5 - k * 1.42), forest: ss(.52, .66, n) * 1.4 * (1 - k), gravel: ss(1.4, .6, r) * ss(.5, .6, n) * (1 - k) } } }))
  scene.add(env.makePath({ points: TRAIL, width: 1.25, mat: 'snow', edge: .55, tint: night ? '#cbd6f0' : '#dbe5f6' }))
  // ── 树：两边压着雪 ──
  const south = (x, z) => { for (let k = 1; k < 9; k++) if (dt(x, z - k) < 1.7) return true; return Math.hypot((x + 1.6) * .8, z - 4 + 11.6) < 6.4 }
  const T = []; for (let i = 0; i < 1400 && T.length < 66; i++) { const x = lerp(-26, 24, rng()), z = lerp(-20, 29, rng()), d = dt(x, z); if (inRoom(x, z) || d < 2.3 || z < zEdge(x) + .4 || Math.hypot((x + 1.6) * .8, z + 11.6) < 6.6 || (z < -11 && x > -10 && x < 14)) continue; if (south(x, z) || (z < -5 && x > -13 && x < 15 && Math.hypot(x - 12, z + 9) > 2.5)) continue; if (T.some(t => Math.hypot(t.x - x, t.z - z) < 2.2)) continue; T.push({ x, z, y: h(x, z) - .08, rot: rng() * 6, s: .7 + rng() * .62 }) }
  const south_ = W.south = new THREE.Group(); south_.name = 'southtrees'; out.add(south_)
  for (const far of [0, 1]) { const L = T.filter(q => (q.z < -11) == far), f = L.filter((_, i) => i % 3), p = L.filter((_, i) => !(i % 3)); for (const o of [f.length && add(kit.instanced(kit.fir, f, { variants: 2, args: { h: 6.8, snow: .95 } })), p.length && add(kit.instanced(kit.pine, p, { variants: 1, args: { h: 6.6, snow: .95 } }))]) if (o && !far) south_.add(o) }
  const st = [], at = (o, x, z, r = 0, s = 1) => st.push(K(o, x, z, r, h(x, z) - .03, s))
  for (const [x, z, s] of [[-1, 23.4, .8], [-6.4, 17.2, 1.1], [4.6, 12.6, 1], [7.8, 3.4, 1.2], [1.2, -.4, .8], [-6.8, -4.4, 1], [6.2, -14.6, 1.1], [5, -8.4, .7]]) at(kit.rock({ seed: x * 5 | 0, s, snow: 1 }), x, z)
  for (const [x, z] of [[-5.6, 21], [2.6, 16.6], [7.4, 8.6], [-1.8, -6.6], [3.6, -12.2], [-9.8, -8.6]]) { const s = .8 + (x & 1) * .4; at(kit.snowPile({ seed: x * 3 | 0, s }), x, z); ctx.collider({ type: 'circle', x, z, r: .85 * s }) }   // 雪堆得绕着走
  at(kit.signpost({ texts: [['玉局峰', 'r'], ['下山', 'l']] }), 3.9, 22.6, 0); at(kit.stoneLantern({}), -5.7, 14.2); at(kit.stoneLantern({}), 6.9, .9); at(kit.stoneLantern({}), 4.2, 10.8); at(kit.fence({ len: 4, snow: 1 }), -7.6, -4.1 - 3.2, -.5); at(kit.fence({ len: 3.4, snow: 1 }), 2.6, -4.9, .6)
  at(kit.deadTree({ snow: 1, h: 4.4 }), 5.4, -11.4, .4); at(kit.basket({ fill: 'empty' }), -8.7, -10.4)
  at(kit.bench({ len: 1.8 }), -1.2, -12.6, Math.PI); st.push(K(kit.snowPile({ s: .34 }), -.75, -12.62, 0, h(-1, -12.6) + .4))
  for (const [x, z] of [[-5.7, 14.2], [6.9, .9], [4.2, 10.8]]) out.add(Object.assign(new THREE.Group(), { userData: { lights: [{ x, y: h(x, z) + .85, z: z + .1, color: '#ffb566', intensity: .5, range: 6 }] } }))
  const m = kit.mergeStatic(st); add(m, 0, 0, 0, 1, { y: 0 })
  const hut = add(kit.snowHut({}), HUT.x, HUT.z, HUT.r, 1, { y: h(HUT.x, HUT.z) - .1 }); W.hut = hut
  // 门缝和窗里的光，铺在雪上
  const dp = hutLocal(-.4, 2.6), wp = hutLocal(1, 2.5); out.add(Object.assign(new THREE.Group(), { userData: { lights: [{ x: dp.x, y: TOP + 1.5, z: dp.z, color: '#ffae58', intensity: 1.15, range: 8, halo: 0 }, { x: wp.x, y: TOP + 1.3, z: wp.z, color: '#ffc27a', intensity: .8, range: 6, halo: .5 }] } })); eng._scan(out)
  smoke(ctx, W, hutLocal(1.4, -1.3), TOP + 5)
  // ── 玉局峰 ──
  scene.add(env.makeSky({ cirrus: night ? .5 : .35 }))
  const Y = -14, mts = sculpt(env.makeMountains({ layers: 4, near: -95, far: -330, width: 1100, height: [20, 92], y: Y, snow: .36, belt: true, seed: 44, forest: '#44606e', rock: '#7f8fa4' }), (tx, i) => i === 3 ? .46 + .6 * Math.exp(-Math.pow((tx - .10) / .15, 2)) + .3 * Math.exp(-Math.pow((tx + .17) / .1, 2)) + .24 * Math.exp(-Math.pow((tx - .4) / .1, 2)) : i === 2 ? .62 + .3 * Math.exp(-Math.pow((tx + .2) / .16, 2)) : .8); scene.add(mts)
  // 雪山要有骨头：压低天光、加强侧光，雾也收一收
  mts.children.forEach(m => { const q = m.material; if (m.name.startsWith('ridge')) { q.fragmentShader = q.fragmentShader.replace('eAmb*3.0+eLightCol*(L*.36+.10)', night ? 'eAmb*2.2+eLightCol*(L*.4+.08)' : 'eAmb*.8+eLightCol*(L*.4+.0)'); q.uniforms.uHaze.value *= night ? .8 : .55 } else q.uniforms.uA.value *= .6 })
  const F2 = []; for (let i = 0; i < 400 && F2.length < 26; i++) { const x = lerp(-26, 30, rng()), d = 1.6 + rng() * 11, z = zEdge(x) - d; if (F2.some(q => Math.hypot(q.x - x, q.z - z) < 2.4) || (x > 1 && x < 9 && d < 9)) continue; F2.push({ x, z, y: h(x, z) - .4, rot: rng() * 6, s: .5 + rng() * .4 }) }
  const far = kit.instanced(kit.fir, F2, { variants: 1, args: { h: 6.6, snow: 1 } }); far.userData.colliders = []; add(far, 0, 0, 0, 1, { y: 0 })
  scene.add(valleyFloor(Y))
  // 望夫云：峰顶上，小小一片，很薄
  W.cloud = env.makeClouds({ drift: 0, list: [{ x: 33, y: 63, z: -320, w: 58, h: 19, haze: 0, seed: .81 }] }); scene.add(W.cloud)
  scene.add(env.makeClouds({ drift: .25, list: [{ x: -50, y: Y + 3, z: -72, w: 110, h: 8, haze: .05 }, { x: 60, y: Y + 4, z: -86, w: 120, h: 9, haze: .08 }, { x: 0, y: Y + 9, z: -130, w: 170, h: 11, haze: .2 }] }))
  W.cloud.visible = !night
  // ── 脚印（只有他的；阿云走过去，雪上什么都没有） ──
  W.prints = footprints(ctx, 460, { color: night ? '#5f7cba' : '#9db4dc', a: night ? .5 : .42 }); out.add(W.prints.mesh); W.prints.track(eng.player)
  // 树上的雪，隔一会儿噗的一声
  let tt = 6; ctx.onUpdate(d => { if (!out.visible || (tt -= d) > 0) return; tt = 5 + rng() * 8; const p = eng.player, L = T.filter(q => Math.hypot(q.x - p.x, q.z - p.z) < 11 && q.z < p.z + 3); if (!L.length) return; const q = L[rng() * L.length | 0]; for (let i = 0; i < 3; i++) eng.fx.burst('snow', { x: q.x + (rng() - .5) * 1.2, y: q.y + 3.4 - i * .8, z: q.z + .6 }, { n: 9, speed: .35, scale: 1.2, spread: .5, life: 1.6 }); try { G().audio.sfx('step_snow', { vol: .5, rate: .6, pan: clamp((q.x - p.x) / 12, -1, 1) }) } catch { } })
  W.room = buildRoom(ctx, night); W.room.g.visible = false; W.out = out
  /** 进屋/出屋：换可见的一半、换镜头 */
  W.enter = inside => {
    out.visible = !inside; W.room.g.visible = inside
    kit.setSnow(inside ? 0 : W.after ? 1 : night ? .75 : 1); if (inside) { eng.cam.setBounds(null); eng.cam.config({ vista: 0, dist: 11.5, pitch: 36, fov: 30 }) } else { eng.cam.config(CAM); eng.cam.setBounds({ x0: -14, x1: 14, z0: -13, z1: 25 }) }
    eng.fx.clear(); eng.cam.snap(); if (inside) eng.cam.focus({ x: ROOM.x + .1, y: .35, z: ROOM.z + .1 }, { dist: 11.5, time: .001 })
  }
  eng.cam.setBounds({ x0: -14, x1: 14, z0: -13, z1: 25 })
  ctx.trigger({ id: 'hut', ...hutLocal(-.84, 2.7), w: 2, d: 1.7 }); if (!night) ctx.trigger({ id: 'leave_hut', x: 2, z: 27.6, w: 5, d: 1.6 })
  ctx.bench({ id: 'xuewu', x: -1.2, z: -12.72, face: 'n', view: { pull: .9, x: -.6, z: -15, horizon: .4 } })
  ctx.npc({ id: 'cat_xuebing', char: 'cat', opts: { color: 'white' }, x: 1.9, z: -9.4, face: -.6, idle: 'sleep', solid: false }); ctx.interact({ id: 'look_shanbei', x: 3.9, z: 22.7, r: 1.3, h: 1.6, label: '看看', name: '路碑' })
  pickup(ctx, { id: 'cs5', x: 7.6, z: 5.8, give: [{ item: 'mianzhi', n: 2 }, { jiama: 'shanshen' }], say: '石灯后面压着一沓纸，被雪盖得整整齐齐，一点没湿。' })
  if (!night) ctx.interact({ id: 'cs_hutdoor', ...hutLocal(-.84, 2), r: 1.2, h: 1.4, label: '看看', name: '小屋' })
  return W
}
export const CAM = { dist: 17, pitch: 38, horizon: .3 }

function valleyFloor(Y) { const g = new THREE.PlaneGeometry(700, 130, 1, 1).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#dfe8f4' })); m.position.set(0, Y - .6, -100); m.frustumCulled = false; return m }
/** 烟囱里的烟，直直的 */
function smoke(ctx, W, p, y) { let t = 0; ctx.onUpdate(dt => { if (!W.out?.visible || (t -= dt) > 0) return; t = .5; ctx.eng.fx.burst('smoke', { x: p.x, y, z: p.z }, { n: 1, scale: .8, speed: .7, life: 1.5, color: '#c9d2e2' }) }) }

// ───── 屋内 ─────
function buildRoom(ctx, night) {
  const { kit, eng } = ctx, K = kit.place, g = new THREE.Group(), w = 5.4, d = 3.8; g.name = 'hutroom'
  const clay = (seed, fn, n) => { const c = new kit.Clay(seed); fn(c); return c.build(n) }
  const door = clay(3, c => { // 门框 + 半截前墙：剖开给镜头看
    for (const x of [1.15, 2.25]) c.box(.12, 2.1, .14, { p: [x, 0, 0], c: '#7a5233', l: 'wood', bev: .02 }); c.box(1.3, .14, .16, { p: [1.7, 2.06, 0], c: '#7a5233', l: 'wood' }); c.box(1.1, .06, .3, { p: [1.7, 0, .02], c: '#b9b1a1', l: 'rock' })
    c.box(3.85, .26, .16, { p: [-.78, 0, 0], c: '#8a6242', l: 'plank' }); c.box(.4, .26, .16, { p: [2.5, 0, 0], c: '#8a6242', l: 'plank' }); c.box(.05, 2.0, .95, { p: [2.27, .04, .5], c: '#a5744a', l: 'plank' })
  }, 'hutdoor')
  const iron = clay(5, c => { const k = '#4a4644'; c.hit('circle', 0, 0, .45); for (let i = 0; i < 4; i++) c.box(.05, .2, .05, { p: [(i & 1 ? 1 : -1) * .22, 0, (i & 2 ? 1 : -1) * .2], c: k }); c.lathe([[0, .18], [.32, .18], [.36, .26], [.36, .72], [.4, .76], [.4, .8], [0, .82]], 16, { c: k, l: 'metal', ro: .6 }); c.box(.26, .2, .04, { p: [0, .32, .345], c: '#2a2422' }); c.quad(.2, .13, { p: [0, .35, .372], c: '#ff7a2a', e: 2.6 }); c.tube([[0, .8, -.1], [0, 1.9, -.1], [0, 2.3, -.5], [0, 2.8, -.55]], .075, 9, { c: k, ro: .5 }); c.lathe([[0, 0], [.13, 0], [.15, .1], [.1, .18], [.03, .2], [.03, .24], [0, .24]], 12, { p: [.1, .82, .05], c: '#6b7f86', ro: .4 }) }, 'ironstove')
  const quilt = clay(7, c => { c.grid((u, v) => { const x = (u - .5) * 1.5, z = (v - .5) * 1.12, b = Math.exp(-Math.pow(z / .27, 2)) * .2 * ss(-.75, -.3, x) + .02 * Math.sin(x * 9 + z * 5); return [x, b - .3 * Math.pow(Math.abs(v - .5) * 2, 10), z] }, 18, 14, { l: 'dye:flowers', c: '#2f5a8a', uv: 1.2 }); c.box(.22, .05, 1.04, { p: [-.76, .02, 0], c: '#f3ecdc', l: 'fabric', bev: .02 }) }, 'quilt')
  const list = [K(kit.room({ w, d, h: 2.7, wall: 'cabin', floor: 'plank', windows: 1, door: '', beams: true, night }), 0, 0), K(kit.bed({ w: 1.15, d: 2.1, color: '#f0e6d2', pattern: 'plain' }), -1.45, -1.05, Math.PI / 2), K(iron, 1.35, -1.1), K(door, 0, d / 2 + .02), K(kit.basket({ fill: 'empty' }), 2.2, .5), K(kit.strawStool({}), .75, -.35), K(kit.rug({ w: 1.7, d: 1.1, pattern: 'mat' }), -.3, .6), K(kit.wallDecor({ type: 'cloth', w: .6, y: 2 }), 1.9, -d / 2 + .03)]
  for (let i = 0; i < 7; i++) list.push(K(clay(20 + i, c => c.tube([[-.24, 0, 0], [.24, 0, 0]], .055, 7, { c: ['#8a6544', '#a97c52'][i & 1], l: 'wood' }), 'log'), 2.2, .06 + (i > 3 ? .1 : 0), 0, 0)); list.slice(-7).forEach((o, i) => { o.position.set(2.15, .06 + (i > 3 ? .1 : 0), -.75 + (i % 4) * .115 + (i > 3 ? .05 : 0)) })
  const m = kit.mergeStatic(list); g.add(m); g.position.set(ROOM.x, 0, ROOM.z); ctx.add(g, ROOM.x, ROOM.z, 0, 1, { y: 0, collide: false })
  m.userData.colliders?.forEach(c => c.w < 4 && ctx.eng.nav.addCollider({ ...c, x: c.x + ROOM.x, z: c.z + ROOM.z }))
  const cal = panel(.5, .7, 240, (c, W, H) => { c.fillStyle = '#efe4cc'; c.fillRect(0, 0, W, H); c.fillStyle = '#b5432f'; c.fillRect(0, 0, W, H * .2); text(c, '二〇〇八年', W / 2, H * .105, 32, '#f3ecdc'); text(c, '十一月', W / 2, H * .32, 44, '#7a2a1c'); for (let i = 0; i < 30; i++) { const x = W * (.12 + (i % 7) * .127), y = H * (.48 + (i / 7 | 0) * .105); text(c, i + 1, x, y, 19, i % 7 > 4 ? '#b5432f' : '#4a3a30', { bold: false }) } c.strokeStyle = '#5a5a5a'; c.lineWidth = 2; c.beginPath(); c.arc(W * .5, H * .69, 17, 0, 6.6); c.stroke() }, { frame: null, depth: .01 }).obj; cal.position.set(-1.75, 1.35, -d / 2 + .05); g.add(cal)
  // 门外一小块雪
  const sg = new THREE.PlaneGeometry(9, 4, 18, 8).rotateX(-Math.PI / 2), sp = sg.attributes.position, sc = []; for (let i = 0; i < sp.count; i++) sc.push(.86, .9, .98, ss(1, .35, Math.hypot(sp.getX(i) / 4.3, Math.max(0, sp.getZ(i) + 1.2) / 3))); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 4))
  const sn = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 1 })); sn.position.set(0, -.03, d / 2 + 2.05); sn.receiveShadow = true; g.add(sn)
  const q = quilt; q.position.set(-1.3, .56, -1.05); q.visible = false; g.add(q)
  const fire = { x: 1.35, y: .62, z: -.55, color: '#ff8c3c', intensity: 1.5, range: 6.5, halo: .5, flicker: 5, always: 1 }, dawn = { x: -.6, y: 1.9, z: -1.2, color: '#e6f0ff', intensity: 0, range: 7, halo: 0, always: 1 }
  g.userData.lights = [fire, dawn]; g.userData._scanned = false; eng._scan(g); const L = eng.lights.lamps.slice(-2)
  return { g, quilt: q, fire: L[0], dawn: L[1], bed: { x: ROOM.x - 1.45, z: ROOM.z - 1.05 } }
}
