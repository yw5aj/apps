// 云雾径的平面图与谜题答案（纯数据，不碰 three，tools/maze/fog_check.mjs 直接拿来验证可解）
export const SHAPES = [
  // 一、松林：三岔口跟着光脚印走
  { c: [0, 54], r: 3.6 }, { a: [0, 54], b: [0, 45], w: 1.7 }, { c: [0, 45], r: 2.7 },
  { a: [0, 45], b: [-7.5, 40], w: 1.5 }, { a: [-7.5, 40], b: [-9.5, 33], w: 1.5 }, { c: [-9.5, 33], r: 2.6 }, { a: [-9.5, 33], b: [-15.5, 28.5], w: 1.4 }, { c: [-15.5, 28], r: 2.1 }, { a: [-9.5, 33], b: [0, 25], w: 1.6 },
  { a: [0, 45], b: [0, 36.6], w: 1.4 }, { a: [0, 45], b: [8, 40.5], w: 1.5 }, { a: [8, 40.5], b: [11.5, 34.5], w: 1.5 }, { c: [11.5, 34], r: 2.5 },
  { c: [0, 23.5], r: 4.9 }, { a: [0, 23.5], b: [0, 12], w: 1.9 },
  // 二、羊道 + 星石
  { c: [0, 12], r: 3.7 }, { a: [0, 12], b: [0, 3], w: 1.7 }, { c: [0, 3], r: 4 }, { a: [0, 3], b: [-7.2, -1.4], w: 1.4 }, { a: [0, 3], b: [0, -4.4], w: 1.4 }, { a: [0, 3], b: [7.2, -1.4], w: 1.4 },
  { c: [0, -9.6], r: 2.9 }, { c: [0, -25.6], r: 3.7 }, { a: [0, -25.6], b: [0, -37], w: 1.9 }, { c: [0, -32], r: 2.9 },
  // 三、木头人广场
  { box: [0, -46], w: 22, d: 17 }, { c: [-8, -55], r: 1.6 }, { c: [0, -55], r: 1.6 }, { c: [8, -55], r: 1.6 },
  { c: [0, -63], r: 3.4 }, { a: [0, -63], b: [0, -71], w: 2 }, { c: [0, -73.5], r: 5.4 },
]
const seg = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); const u = ax + dx * t - x, v = az + dz * t - z; return Math.sqrt(u * u + v * v) }
/** 到可走区域边缘的距离：<0 在路上 */
export function sdf(x, z) {
  let m = 99
  for (const s of SHAPES) { const d = s.c ? Math.sqrt((x - s.c[0]) ** 2 + (z - s.c[1]) ** 2) - s.r : s.a ? seg(x, z, s.a, s.b) - s.w : (() => { const a = Math.abs(x - s.box[0]) - s.w / 2, b = Math.abs(z - s.box[1]) - s.d / 2; return Math.max(a, b) < 0 ? Math.max(a, b) : Math.hypot(Math.max(0, a), Math.max(0, b)) })(); if (d < m) m = d }
  return m
}
// 羊：上一只说它是第 4022 只。每轮三只，跟着数往下走。[左,中,右]
export const SHEEP = [[4032, 4023, 4203], [4024, 4042, 4204], [4502, 4205, 4025]]
export const sheepRight = r => SHEEP[r].indexOf(4023 + r)
// 星石：6 排 5 列，真的石头连成一条路，其余踩上去是云
export const PADS = { x0: 0, z0: -13.6, step: 1.72, rows: 6, cols: 5, real: [[0, 2], [1, 2], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [4, 1], [5, 1], [5, 2]], none: [[0, 0], [0, 4], [2, 1], [4, 4], [5, 4]] }
export const padPos = ([r, c]) => ({ x: PADS.x0 + (c - 2) * PADS.step, z: PADS.z0 - r * PADS.step })
export const isReal = (r, c) => PADS.real.some(q => q[0] === r && q[1] === c)
export const hasPad = (r, c) => r >= 0 && c >= 0 && r < PADS.rows && c < PADS.cols && !PADS.none.some(q => q[0] === r && q[1] === c)
export const GATES = [-8, 0, 8], BELL = 2                           // 钟在右边那扇门后面
export const CHECK = [{ x: 0, z: -36.6 }, { x: 0, z: -41.8 }, { x: 0, z: -47.4 }]   // 木头人：被看见了退回最近一条线
