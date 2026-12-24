// 手里递的到底是什么：give 动作自带一封信，递别的东西时把信收起来，换成真东西。
// 剧本里：!call hand 角色 东西 [秒] [动作]　　例：!call hand dapeng rushan 6
// 东西：rushan 乳扇　erkuai 饵块　letter 信（坐着拿在手里用）　mobile 手机　card 明信片　cup 小盅　bowl 碗　cloth 蓝布　white 白布　phones 耳机　pot 茶壶　dish 一盘菜　pear 半个梨　veg 一把香菜　pile 阿云怀里那一捧　brush 墨刷　bag 邮包　drum 不用（有 drum_on）　none 空手
import { THREE, lump, G } from './_lake.js'
import { Clay } from '../kit/index.js'
import { DISHES } from './_dishes.js'

const LIFT = new THREE.Vector3(), LEVEL_ = { dish: [0, .06, .09], bowl: [0, .045, .05], cup: [0, .03, .03] }   // 要端平的
const THINGS = {
  rushan: () => lump([[G.cyl(.007, .007, .26, 6), '#b98a52', { p: [0, .02, 0] }], [G.cyl(.036, .03, .15, 9), '#f3dfae', { p: [0, .13, 0] }], [G.cyl(.024, .024, .158, 8), '#c0455a', { p: [0, .13, 0] }], [G.box(.075, .02, .05), '#d9a45a', { p: [0, .17, 0] }]]),
  erkuai: () => lump([[G.cyl(.062, .062, .02, 14), '#f2e6cc', { r: [1.2, 0, 0] }], [G.cyl(.045, .045, .024, 12), '#9a4a24', { r: [1.2, 0, 0] }]]),
  letter: () => lump([[G.box(.15, .1, .006), '#e9dcc0', { p: [0, .03, .02], r: [-.7, 0, 0] }], [G.box(.026, .03, .008), '#b5473a', { p: [.05, .052, .008], r: [-.7, 0, 0] }]]),
  page: () => lump([[G.box(.23, .17, .004), '#fffaf0', { p: [0, .06, .03], r: [-.7, 0, 0] }], ...[0, 1, 2].map(i => [G.box(.16, .006, .005), '#8d8678', { p: [0, .095 - i * .03, .0 + i * .026], r: [-.7, 0, 0] }])]),
  mobile: () => lump([[G.box(.075, .15, .012), '#1d2126', { p: [0, .05, .02], r: [-.7, 0, 0] }], [G.box(.066, .136, .004), '#dff0ea', { p: [0, .056, .0145], r: [-.7, 0, 0] }]]),
  card: () => lump([[G.box(.17, .115, .005), '#fbf6ea', { p: [0, .04, .02], r: [-.7, 0, 0] }], [G.box(.15, .05, .006), '#5b93b8', { p: [0, .058, .006], r: [-.7, 0, 0] }], [G.box(.15, .03, .006), '#6f9a5c', { p: [0, .029, .031], r: [-.7, 0, 0] }]]),
  cup: () => lump([[G.cyl(.034, .022, .042, 12), '#6b3a26'], [G.cyl(.028, .028, .004, 12), '#2a1810', { p: [0, .021, 0] }]]),
  bowl: () => lump([[G.cyl(.085, .045, .065, 16), '#e9e2cf'], [G.cyl(.075, .075, .03, 14), '#fbf6e6', { p: [0, .03, 0] }], [G.box(.05, .02, .03), '#7a9a4a', { p: [.02, .05, .01] }]]),
  pear: () => lump([[G.ball(.042, 10), '#d9c25a', { s: [1, 1, .55] }], [G.ball(.026, 8), '#d9c25a', { p: [0, .042, 0], s: [1, 1, .6] }], [G.cyl(.004, .004, .03, 5), '#6b4a2a', { p: [0, .08, 0] }]]),
  veg: () => lump([...[-2, -1, 0, 1, 2].map(i => [G.cyl(.006, .008, .13, 5), '#6f9a4a', { p: [i * .012, .02, 0], r: [0, 0, -i * .12] }]), ...[-2, -1, 0, 1, 2].map(i => [G.ball(.034, 8), i % 2 ? '#4c7f36' : '#5f9440', { p: [i * .028, .1, 0], s: [1, .8, .8] }])]),
  pile: () => lump([[G.box(.1, .035, .08), '#fbf6ea', { p: [-.03, 0, 0] }], [G.box(.1, .035, .08), '#f6eeda', { p: [-.02, .036, .005], r: [0, .3, 0] }], [G.cyl(.018, .018, .24, 8), '#5b8a3a', { p: [.02, .03, .05], r: [0, .3, 1.45] }], [G.ball(.04, 10), '#d9c25a', { p: [.07, .03, 0], s: [1, 1, .6] }], [G.cyl(.012, .008, .17, 7), '#4a3b2c', { p: [.04, -.05, .06], r: [.2, 0, .5] }]]),
  white: () => lump([[G.box(.16, .014, .15), '#fbfaf4', { r: [.5, .4, 0] }], [G.box(.13, .013, .12), '#f1efe6', { p: [.02, -.05, .01], r: [1.1, .2, .1] }]]),
  brush: () => lump([[G.box(.05, .035, .17), '#a8754a', { p: [0, .02, 0], r: [-.5, 0, 0] }], [G.box(.052, .03, .1), '#1f1a18', { p: [0, 0, .03], r: [-.5, 0, 0] }]]),
  bag: () => lump([[G.box(.24, .17, .07), '#3f7a4e'], [G.box(.25, .08, .078), '#356a43', { p: [0, .05, 0] }], [G.torus(.13, .009, 16), '#b9c4a0', { p: [0, .12, 0], s: [1, 1.25, 1] }]]),
  cloth: () => lump([[G.box(.13, .012, .13), '#2f5b96', { r: [.5, .4, 0] }], [G.box(.05, .014, .05), '#e6edf2', { r: [.5, .4, 0] }], [G.box(.10, .012, .10), '#3f74b5', { p: [.02, -.05, .01], r: [1.1, .2, .1] }]]),
  phones: () => lump([[new THREE.TorusGeometry(.085, .011, 6, 16, Math.PI), '#2b2f36', { p: [0, .02, 0] }], ...[-1, 1].map(s => [G.cyl(.036, .036, .03, 12), '#2b2f36', { p: [s * .085, .01, 0], r: [0, 0, 1.57] }])]),
  pot: () => lump([[G.ball(.062, 12), '#7a4a2c', { s: [1.1, .85, 1.1] }], [G.cyl(.03, .036, .02, 10), '#5a3420', { p: [0, .05, 0] }], [G.cyl(.01, .014, .09, 7), '#7a4a2c', { p: [0, .01, .085], r: [1.0, 0, 0] }], [G.torus(.036, .007, 12), '#5a3420', { p: [0, .005, -.075], r: [0, 1.57, 0] }]]),
  dish: () => { const c = new Clay(4), g = new THREE.Group(); DISHES.erkuai(c, c.rng); const m = c.build('dish'); m.scale.setScalar(.56); m.position.y = -.012; g.add(m); return g },
}

/** 伸手递东西。不等：戏接着往下演，过几秒东西自己收走 */
export function hand(g, who, what = 'none', sec = 2.1, anim = 'give') {
  const a = g.stage.find(g.charId(who)), c = a?.char; if (!a || !c) return
  c._handOff?.()
  const P = c.props, o = THINGS[what]?.()
  const had = !!P && 'letter' in P; if (had) delete P.letter                          // 这一下不亮信封
  if (o) { o.position.set(0, -.02, .05); c.attach?.(c.mirrorArms?.has('give') ? 'handL' : 'handR', o) }
  let t = +sec, off = null
  const done = c._handOff = () => { if (!off) return; off(); off = null; c._handOff = null; o?.removeFromParent(); if (o?.geometry) { o.geometry.dispose(); o.material.dispose() } else o?.traverse(m => m.geometry?.dispose()); if (had && c.props === P) P.letter = 0 }
  off = g.eng.onUpdate(dt => { if ((t -= dt) <= 0) return done(); if (LEVEL_[what] && o?.parent) { o.parent.getWorldQuaternion(o.quaternion).invert(); o.position.set(0, 0, 0).add(LIFT.set(...LEVEL_[what]).applyQuaternion(o.quaternion)) } })   // 盘子要端平
  if (anim !== 'keep') g.stage.anim(g.charId(who), anim)
}
/** !call hand_off 角色：马上收走 */
export const handOff = (g, who) => { g.stage.find(g.charId(who))?.char?._handOff?.() }
export const handCalls = { hand, hand_off: handOff }

// ── 两只手捧着一样东西：手先摆好，东西每帧贴到两只手中间，不会自己浮着 ──
const M0 = new THREE.Vector3(), M1 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), QX = new THREE.Quaternion(), QY = new THREE.Quaternion(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0)
const mix = (a, b, t) => a + (b - a) * t
/**
 * holdTwo(actor, obj, {w 两手各离中线多远, y,z 相对胸口（米）, tilt 绕横轴的角度, up 东西中心比手高多少, out 往外多少, turn 往镜头转多少弧度, look 低头度数})
 * obj 放在 scene 下。返回控制柄 h：h.k 0..1 拿起程度；改 h.o 里的数就跟着动；h.drop() 放手
 */
export function holdTwo(a, obj, o = {}) {
  const c = a?.char; if (!c?.rig) return null
  if (!c._two) {
    c._two = { k: 0 }; const h = c.hook, p = c.postSolve
    c.hook = (P, dt, cl) => { h?.(P, dt, cl); const H = c._two.h; if (!H || H.k < .01) return; const { w, y, z, look = 0, g = 54, wx = 14 } = H.o, k = H.k
      for (const s of 'LR') { P['k' + s] = mix(P['k' + s], 1, k); P['t' + s + 'x'] = mix(P['t' + s + 'x'], w, k); P['t' + s + 'y'] = mix(P['t' + s + 'y'], y, k); P['t' + s + 'z'] = mix(P['t' + s + 'z'], z, k); P['p' + s + 'x'] = 1; P['p' + s + 'y'] = -.6; P['p' + s + 'z'] = -.3; P['g' + s] = mix(P['g' + s], g, k); P['w' + s + 'x'] = mix(P['w' + s + 'x'], wx, k); P['w' + s + 'y'] = mix(P['w' + s + 'y'], 0, k) }
      P.dx += look * .6 * k; P.nx += look * .4 * k }
    c.postSolve = (P, dt, cl) => { p?.(P, dt, cl); const H = c._two.h; if (!H?.obj) return; const I = c.rig, L = I.cL.G.mp, R = I.cR.G.mp, { tilt = 0, up = 0, out = 0, turn = 0 } = H.o; c.inner.updateWorldMatrix(true, false)
      M0.addVectors(L, R).multiplyScalar(.5).applyMatrix4(c.inner.matrixWorld); c.inner.getWorldQuaternion(Q0); Q1.copy(Q0).multiply(QY.setFromAxisAngle(AY, turn)).multiply(QX.setFromAxisAngle(AX, tilt)); M1.set(0, up, out).applyQuaternion(Q0); M0.add(M1)
      if (H.from && H.k < 1) { H.obj.position.lerpVectors(H.from.p, M0, H.k); H.obj.quaternion.slerpQuaternions(H.from.q, Q1, H.k) } else { H.obj.position.copy(M0); H.obj.quaternion.copy(Q1) } }
  }
  const H = c._two.h = { obj, o: { w: .1, y: -.08, z: .24, ...o }, k: 0, from: obj.visible ? { p: obj.position.clone(), q: obj.quaternion.clone() } : null, drop() { this.obj = null; this.k = 0; if (c._two.h === this) c._two.h = null } }
  return H
}
/** 单手摆到胸口坐标 [外,上,前]：返回 {k,p:[x,y,z],wx,wy,g,look}，改里头的数就动；k=0 即放手。用在伸手接雨这类没有现成动作的地方 */
export function poseHand(a, s = 'R') {
  const c = a?.char; if (!c?.rig) return { k: 0, p: [0, 0, 0] }; const H = { k: 0, p: [.1, 0, .25], wx: 0, wy: 0, wz: 0, g: 10, look: 0, lean: 0 }
  if (!c._ph) { c._ph = {}; const h = c.hook; c.hook = (P, dt, cl) => { h?.(P, dt, cl); for (const s in c._ph) { const H = c._ph[s], k = H.k; if (k < .01) continue; 'xyz'.split('').forEach((n, i) => { P['t' + s + n] = mix(P['k' + s] > .01 ? P['t' + s + n] : H.p[i], H.p[i], k); P['p' + s + n] = [1, -.7, -.2][i]; P['w' + s + n] = mix(P['w' + s + n], H['w' + n], k) }); P['k' + s] = mix(P['k' + s], 1, k); P['g' + s] = mix(P['g' + s], H.g, k); P.dx += H.look * k; P.sx += H.lean * k } } }
  return c._ph[s] = H
}
