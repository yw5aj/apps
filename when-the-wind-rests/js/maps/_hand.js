// 手里递的到底是什么：give 动作自带一封信，递别的东西时把信收起来，换成真东西。
// 剧本里：!call hand 角色 东西 [秒] [动作]　　例：!call hand dapeng rushan 6
// 东西：rushan 乳扇　erkuai 饵块　letter 信（坐着拿在手里用）　mobile 手机　card 明信片　cup 小盅　bowl 碗　cloth 蓝布　white 白布　phones 耳机　pot 茶壶　dish 一盘菜　pear 半个梨　veg 一把香菜　pile 阿云怀里那一捧　brush 墨刷　bag 邮包　drum 不用（有 drum_on）　none 空手
import { THREE, lump, G } from './_lake.js'

const LIFT = new THREE.Vector3()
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
  dish: () => lump([[G.cyl(.13, .08, .035, 18), '#f3efe4'], [G.cyl(.11, .11, .02, 16), '#b5532f', { p: [0, .02, 0] }], [G.box(.12, .03, .04), '#e9d9ae', { p: [.01, .036, 0], r: [0, .5, 0] }], [G.box(.05, .02, .03), '#5f8f4a', { p: [-.05, .036, .03] }]]),
}

/** 伸手递东西。不等：戏接着往下演，过几秒东西自己收走 */
export function hand(g, who, what = 'none', sec = 2.1, anim = 'give') {
  const a = g.stage.find(g.charId(who)), c = a?.char; if (!a || !c) return
  c._handOff?.()
  const P = c.props, o = THINGS[what]?.()
  const had = !!P && 'letter' in P; if (had) delete P.letter                          // 这一下不亮信封
  if (o) { o.position.set(0, -.02, .05); c.attach?.(c.mirrorArms?.has('give') ? 'handL' : 'handR', o) }
  let t = +sec, off = null
  const done = c._handOff = () => { if (!off) return; off(); off = null; c._handOff = null; o?.removeFromParent(); o?.geometry.dispose(); o?.material.dispose(); if (had && c.props === P) P.letter = 0 }
  off = g.eng.onUpdate(dt => { if ((t -= dt) <= 0) return done(); if (what === 'dish' && o?.parent) { o.parent.getWorldQuaternion(o.quaternion).invert(); o.position.set(0, 0, 0).add(LIFT.set(0, .06, .09).applyQuaternion(o.quaternion)) } })   // 盘子要端平
  if (anim !== 'keep') g.stage.anim(g.charId(who), anim)
}
/** !call hand_off 角色：马上收走 */
export const handOff = (g, who) => { g.stage.find(g.charId(who))?.char?._handOff?.() }
export const handCalls = { hand, hand_off: handOff }
