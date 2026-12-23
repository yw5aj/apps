// 两座纸境的谜题规则。纯逻辑：不碰 three / DOM / 存档，地图和 tools/maze/verify.mjs 共用同一份，验证的就是真跑的。

// ═════════ 循环巷 ═════════
export const DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }
export const OPP = { n: 's', s: 'n', e: 'w', w: 'e' }
export const CN_DIR = { n: '北', s: '南', e: '东', w: '西' }
/**
 * 每间巷口：from 真风从哪边来（= 唯一的活路，走这边进下一间 next）；
 * fake 贴地的假风从哪边来（空调外机、吹风机），null = 没有。假风只吹得动叶子和矮布幌，吹不到高处的灯笼。
 * 其余三个口子首尾相接：从东边出去，会从西边走回来。
 */
export const WIND_ROOMS = {
  b1: { from: 'n', fake: null, next: 'b2', seg: 2 },
  b2: { from: 'e', fake: null, next: 'rest', seg: 2 },
  c1: { from: 'w', fake: ['e'], next: 'c2', seg: 3 },
  c2: { from: 'n', fake: ['w', 'e'], next: 'c3', seg: 3 },     // 两台轮流吹
  c3: { from: 's', fake: ['n'], next: 'end', seg: 3 },         // 活路在来的那头
}
/** 走出 room 的 dir 口。返回 {ok, to, enter}：enter = 从哪一侧进场 */
export function leaveRoom(room, dir) {
  const R = WIND_ROOMS[room], ok = dir === R.from
  if (!ok) return { ok, to: room, enter: OPP[dir] }
  return { ok, to: R.next, enter: R.next === 'end' || R.next === 'rest' ? 's' : OPP[dir] }
}
/** 灯笼往哪边歪（吹向） */
export const blowTo = from => { const [x, z] = DIRS[from]; return [-x || 0, -z || 0] }
/** 出口灯笼：死路的那盏左下角错版 */
export const misprinted = (room, dir) => dir !== WIND_ROOMS[room].from

// ═════════ 染布阵 ═════════
export const V_NAMES = ['素', '月白', '天青', '缸青', '深蓝', '藏青'], NUM = ['素', '一', '二', '三', '四', '五']
export const VAT_MAX = 4, AIR_MAX = 5, WASH_MIN = 1
/** 手里那块布 {v:0..5 几道, wet:刚出水, p:扎住的花几道|null} */
export const CLOTH0 = { v: 0, wet: false, p: null }
export const OPS = {
  /** 染缸：深一道。这缸只能浸到四道 */
  dip: c => ({ ...c, v: Math.min(VAT_MAX > c.v ? c.v + 1 : c.v, AIR_MAX), wet: true }),
  /** 清水缸：淡一道。染过的布洗不回素的 */
  wash: c => ({ ...c, v: c.v > WASH_MIN ? c.v - 1 : c.v, wet: true }),
  /** 晾杆：湿布见风再深一道，只有一次 */
  air: c => (c.wet ? { ...c, v: Math.min(c.v + 1, AIR_MAX), wet: false } : { ...c }),
  /** 扎线：把现在的颜色留住 */
  tie: c => (c.v > 0 ? { ...c, p: c.v } : { ...c }),
  /** 剪线：花没了，重来 */
  cut: c => ({ ...c, p: null }),
}
/** 同伴身上的颜色是固定的：小满的围裙三道，阿云永远素 */
export const WHO = { zhouyi: '周逸手里那块', xiaoman: '小满的围裙', ayun: '阿云的袖口' }
export const FIXED = { xiaoman: { v: 3, p: null }, ayun: { v: 0, p: null } }
/** 门：need = 一层或几层 {v, p?}。几层的门一个人只能贴一层 */
export const DOORS = {
  d4: { need: [{ v: 4 }], main: true },
  d2: { need: [{ v: 2 }], main: true },
  o3: { need: [{ v: 3 }] },
  d5: { need: [{ v: 5 }], main: true },
  o1: { need: [{ v: 1 }] },
  dw: { need: [{ v: 0 }], main: true },
  dp: { need: [{ v: 4, p: 1 }], main: true },
  df: { need: [{ v: 0 }, { v: 3 }, { v: 5, p: 2 }], main: true },
}
export const fits = (c, n) => c.v === n.v && (n.p === undefined || c.p === n.p)
/** 某人能贴上门的哪一层（done = 已贴好的层序号→谁）。返回层序号或 -1 */
export function layerFor(door, who, cloth, done = {}) {
  if (Object.values(done).includes(who) && DOORS[door].need.length > 1) return -1
  const c = who === 'zhouyi' ? cloth : FIXED[who]
  return DOORS[door].need.findIndex((n, i) => done[i] === undefined && fits(c, n))
}
/** 院子：里头有什么家什、通向哪些门（门开了才通） */
export const YARDS = {
  y0: { tools: ['dip', 'wash'], doors: { d4: 'y1' } },
  y1: { tools: ['wash'], doors: { d2: 'y2', o3: 'n3' } },
  y2: { tools: ['dip', 'air'], doors: { d5: 'y3', o1: 'n1' } },
  y3: { tools: [], doors: { dw: 'y4' } },
  y4: { tools: ['dip', 'wash', 'tie'], doors: { dp: 'y5' } },
  y5: { tools: ['dip', 'wash', 'tie', 'air'], doors: { df: 'boss' } },
}
