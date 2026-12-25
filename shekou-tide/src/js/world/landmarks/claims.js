// Paved areas that LANDMARKS lays out itself. Pure data without imports, so GROUND can read it before the landmarks exist.
// Oriented rectangles: centre, heading (yaw, forward = +l), half width, half length.
export const CLAIMS = [
  { name: '邮轮中心前广场', x: -245.7, z: 680.9, yaw: -2.7355, hw: 88, hl: 30 },
  { name: '炳记糖水', x: -225.3, z: -638.1, yaw: -0.168, hw: 8, hl: 9 },
  { name: '喷漆店', x: -459.8, z: -127.3, yaw: 0.684, hw: 9.5, hl: 11 },
  { name: '海鸥车队', x: -246.9, z: 55.1, yaw: -0.93, hw: 21, hl: 16 },
  { name: '车库', x: -139.2, z: -138.2, yaw: 2.963, hw: 8.5, hl: 9.5 },
  { name: '旧海岸线', x: 116.5, z: -791, yaw: 0, hw: 5, hl: 5 },
];
/** Is (x,z) inside a claimed area, grown by m metres? */
export function claimed(x, z, m = 0) {
  for (const c of CLAIMS) { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.yaw), k = Math.cos(c.yaw); if (Math.abs(dx * k - dz * s) < c.hw + m && Math.abs(dx * s + dz * k) < c.hl + m) return true; } return false;
}
