// SDF 基元与组合。每个 SDF 是函数 f(x,y,z)->距离，挂 f.bb=[x0,y0,z0,x1,y1,z1] 供网格化取范围。
const { sqrt, abs, min, max, sin, cos, PI, hypot } = Math;
export const D2R = PI / 180;
const tag = (f, bb) => { f.bb = bb; return f; };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function sphere([cx, cy, cz], r) {
  return tag((x, y, z) => hypot3(x - cx, y - cy, z - cz) - r, [cx - r, cy - r, cz - r, cx + r, cy + r, cz + r]);
}
const hypot3 = (x, y, z) => sqrt(x * x + y * y + z * z);

export function ellipsoid([cx, cy, cz], [rx, ry, rz]) {
  const ix = 1 / rx, iy = 1 / ry, iz = 1 / rz, m = min(rx, ry, rz);
  return tag((x, y, z) => {
    const a = (x - cx) * ix, b = (y - cy) * iy, c = (z - cz) * iz;
    const k0 = sqrt(a * a + b * b + c * c);
    if (k0 < 1e-4) return -m;
    const k1 = hypot3(a * ix, b * iy, c * iz);
    return k0 * (k0 - 1) / k1;
  }, [cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz]);
}

/** 锥形胶囊；flat=[sx,sz] 可在 X/Z 压扁（近似） */
export function capsule(a, b, r1, r2 = r1) {
  const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, L = dx * dx + dy * dy + dz * dz;
  const R = max(r1, r2);
  return tag((x, y, z) => {
    const px = x - ax, py = y - ay, pz = z - az;
    const t = clamp((px * dx + py * dy + pz * dz) / L, 0, 1);
    return hypot3(px - dx * t, py - dy * t, pz - dz * t) - (r1 + (r2 - r1) * t);
  }, [min(a[0], b[0]) - R, min(a[1], b[1]) - R, min(a[2], b[2]) - R, max(a[0], b[0]) + R, max(a[1], b[1]) + R, max(a[2], b[2]) + R]);
}

export function box([cx, cy, cz], [hx, hy, hz], r = 0) {
  const ax = hx - r, ay = hy - r, az = hz - r;
  return tag((x, y, z) => {
    const qx = abs(x - cx) - ax, qy = abs(y - cy) - ay, qz = abs(z - cz) - az;
    return hypot3(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - r;
  }, [cx - hx, cy - hy, cz - hz, cx + hx, cy + hy, cz + hz]);
}

/** 沿 Y 的椭圆截面柱，rows=[[y,rx,rz,cx?,cz?],...] 平滑插值：衣身、裙子、裤腿都靠它 */
export function loft(rows, r = 0.01) {
  const n = rows.length, y0 = rows[0][0], y1 = rows[n - 1][0];
  let mx = 0, x0 = 9, x1 = -9, z0 = 9, z1 = -9;
  for (const w of rows) { x0 = min(x0, (w[3] || 0) - w[1]); x1 = max(x1, (w[3] || 0) + w[1]); z0 = min(z0, (w[4] || 0) - w[2]); z1 = max(z1, (w[4] || 0) + w[2]); }
  const at = (y, k) => { // Catmull-Rom
    y = clamp(y, y0, y1);
    let i = 0; while (i < n - 2 && y > rows[i + 1][0]) i++;
    const p1 = rows[i][k] || 0, p2 = rows[i + 1][k] || 0, h = rows[i + 1][0] - rows[i][0];
    const p0 = i > 0 ? rows[i - 1][k] || 0 : p1, p3 = i < n - 2 ? rows[i + 2][k] || 0 : p2;
    const h0 = i > 0 ? rows[i][0] - rows[i - 1][0] : h, h1 = i < n - 2 ? rows[i + 2][0] - rows[i + 1][0] : h;
    const m1 = i > 0 ? h * (p2 - p0) / (h + h0) : p2 - p1, m2 = i < n - 2 ? h * (p3 - p1) / (h + h1) : p2 - p1;
    const t = (y - rows[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2 + (t3 - t2) * m2;
  };
  const f = tag((x, y, z) => {
    const rx = at(y, 1), rz = at(y, 2), a = (x - at(y, 3)) / rx, c = (z - at(y, 4)) / rz;
    const k0 = sqrt(a * a + c * c), k1 = sqrt(a * a / rx / rx + c * c / rz / rz);
    let d = k0 < 1e-4 ? -min(rx, rz) : k0 * (k0 - 1) / k1;
    d += r; const dy = max(y0 - y, y - y1) + r;
    return min(max(d, dy), 0) + sqrt(max(d, 0) ** 2 + max(dy, 0) ** 2) - r;
  }, [x0 - .02, y0, z0 - .02, x1 + .02, y1, z1 + .02]);
  f.at = at; return f;
}

/** 扫掠带：点列 + 每点半宽 w、半厚 t、法线 n。头发束、背带、辫子、围巾都用它 */
export function sweep(pts, { sub = 4, sharp = 1 } = {}) {
  // pts:[{p:[x,y,z], w, t, n:[..]}]
  const P = [];
  const N = pts.length;
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  for (let i = 0; i < N - 1; i++) for (let s = 0; s < sub + (i === N - 2 ? 1 : 0); s++) {
    const t = s / sub, a = pts[max(i - 1, 0)], b = pts[i], c = pts[i + 1], d = pts[min(i + 2, N - 1)];
    const g = k => [0, 1, 2].map(j => cr(a[k][j], b[k][j], c[k][j], d[k][j], t));
    P.push({ p: g('p'), n: g('n'), w: max(.0015, cr(a.w, b.w, c.w, d.w, t)), t: max(.0015, cr(a.t, b.t, c.t, d.t, t)) });
  }
  const M = P.length, X = new Float64Array(M * 12);
  let bb = [9, 9, 9, -9, -9, -9];
  for (let i = 0; i < M; i++) {
    const q = P[i], T = nrm(sub3(P[min(i + 1, M - 1)].p, P[max(i - 1, 0)].p));
    let S = nrm(cross(T, q.n)); const NN = cross(S, T);
    X.set([...q.p, ...S, ...NN, q.w, q.t, 0], i * 12);
    const R = max(q.w, q.t);
    for (let j = 0; j < 3; j++) { bb[j] = min(bb[j], q.p[j] - R); bb[j + 3] = max(bb[j + 3], q.p[j] + R); }
  }
  const cx = (bb[0] + bb[3]) / 2, cy = (bb[1] + bb[4]) / 2, cz = (bb[2] + bb[5]) / 2;
  const hx = (bb[3] - bb[0]) / 2, hy = (bb[4] - bb[1]) / 2, hz = (bb[5] - bb[2]) / 2;
  const f = tag((x, y, z) => {
    // 包围盒外远处直接返回保守距离
    const ox = max(abs(x - cx) - hx, 0), oy = max(abs(y - cy) - hy, 0), oz = max(abs(z - cz) - hz, 0);
    const od = ox * ox + oy * oy + oz * oz; if (od > .0036) return sqrt(od) + .004;
    let best = 1e9, bi = 0, bt = 0;
    for (let i = 0; i < M - 1; i++) {
      const o = i * 12, e = o + 12;
      const dx = X[e] - X[o], dy = X[e + 1] - X[o + 1], dz = X[e + 2] - X[o + 2];
      const px = x - X[o], py = y - X[o + 1], pz = z - X[o + 2];
      const L = dx * dx + dy * dy + dz * dz + 1e-12;
      const t = clamp((px * dx + py * dy + pz * dz) / L, 0, 1);
      const qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t;
      const rr = X[o + 9] + (X[e + 9] - X[o + 9]) * t;
      const d = sqrt(qx * qx + qy * qy + qz * qz) - rr * .6;
      if (d < best) { best = d; bi = i; bt = t; }
    }
    const o = bi * 12, e = o + 12, g = k => X[o + k] + (X[e + k] - X[o + k]) * bt;
    const px = x - g(0), py = y - g(1), pz = z - g(2), w = g(9), th = g(10);
    const s = px * g(3) + py * g(4) + pz * g(5), n = px * g(6) + py * g(7) + pz * g(8);
    const tt = max(px * px + py * py + pz * pz - s * s - n * n, 0);
    const a = s / w, b = n / th, m2 = min(w, th) ** 2, k0 = sqrt(a * a + b * b + tt / m2);
    if (k0 < 1e-4) return -min(w, th);
    const k1 = sqrt(a * a / w / w + b * b / th / th + tt / m2 / m2);
    return k0 * (k0 - 1) / k1;
  }, bb);
  return f;
}
export const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const nrm = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export function torus([cx, cy, cz], R, r, axis = 'y', sq = 1) { // sq 压扁另一方向
  return tag((x, y, z) => {
    x -= cx; y -= cy; z -= cz; if (axis === 'x') [x, y] = [y, x]; else if (axis === 'z') [z, y] = [y, z];
    const q = sqrt(x * x + z * z / sq / sq) - R; return sqrt(q * q + y * y) - r;
  }, [cx - R - r, cy - R - r, cz - R - r, cx + R + r, cy + R + r, cz + R + r]);
}
const ubb = (fs, k = 0) => { const b = [9, 9, 9, -9, -9, -9]; for (const f of fs) for (let j = 0; j < 3; j++) { b[j] = min(b[j], f.bb[j] - k); b[j + 3] = max(b[j + 3], f.bb[j + 3] + k); } return b; };
export function union(...fs) { fs = fs.flat().filter(Boolean); const n = fs.length; if (n === 1) return fs[0];
  return tag((x, y, z) => { let d = 1e9; for (let i = 0; i < n; i++) { const e = fs[i](x, y, z); if (e < d) d = e; } return d; }, ubb(fs)); }
export function sU(k, ...fs) { fs = fs.flat().filter(Boolean); const n = fs.length; if (n === 1) return fs[0];
  return tag((x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < n; i++) { const e = fs[i](x, y, z), h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * k * .25; } return d; }, ubb(fs, k * .25)); }
export function sSub(k, f, ...gs) { gs = gs.flat().filter(Boolean); const n = gs.length;
  return tag((x, y, z) => { let d = f(x, y, z); if (d > .1) return d; for (let i = 0; i < n; i++) { const e = -gs[i](x, y, z), h = max(k - abs(d - e), 0) / k; d = max(d, e) + h * h * k * .25; } return d; }, f.bb); }
export function sI(k, f, g) { return tag((x, y, z) => { const d = f(x, y, z), e = g(x, y, z), h = max(k - abs(d - e), 0) / k; return max(d, e) + h * h * k * .25; }, f.bb && g.bb ? f.bb.map((v, i) => i < 3 ? max(v, g.bb[i]) : min(v, g.bb[i])) : f.bb || g.bb); }
/** 任意判定函数（>0 外 <0 内），无 bb，用于裁切 */
export const half = (nx, ny, nz, d) => { const f = (x, y, z) => nx * x + ny * y + nz * z - d; f.bb = [-3, -3, -3, 3, 3, 3]; return f; };
export const fn = (f, bb = [-3, -3, -3, 3, 3, 3]) => tag(f, bb);
export const grow = (f, r) => tag((x, y, z) => f(x, y, z) - r, f.bb.map((v, i) => i < 3 ? v - r : v + r));
export const shell = (f, t) => tag((x, y, z) => abs(f(x, y, z)) - t, f.bb.map((v, i) => i < 3 ? v - t : v + t));
/** 位移：d + g(p)，g 小幅 */
export const disp = (f, g, a = .01) => tag((x, y, z) => { const d = f(x, y, z); return d > .06 ? d : d + g(x, y, z); }, f.bb.map((v, i) => i < 3 ? v - a : v + a));
export const mirror = f => tag((x, y, z) => f(abs(x), y, z), [-f.bb[3], f.bb[1], f.bb[2], f.bb[3], f.bb[4], f.bb[5]]);
export const flipX = f => tag((x, y, z) => f(-x, y, z), [-f.bb[3], f.bb[1], f.bb[2], -f.bb[0], f.bb[4], f.bb[5]]);
export function eulerM(rx, ry, rz) { // 角度；R = Ry*Rx*Rz
  rx *= D2R; ry *= D2R; rz *= D2R; const a = cos(rx), b = sin(rx), c = cos(ry), d = sin(ry), e = cos(rz), f = sin(rz);
  return [c * e + d * b * f, -c * f + d * b * e, d * a, a * f, a * e, -b, -d * e + c * b * f, d * f + c * b * e, c * a];
}
export const mApply = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
/** 先在原点建模，再旋转(角度)+平移 */
export function place(f, [tx, ty, tz], r = [0, 0, 0], s = 1) {
  const m = eulerM(...r), bb = [9, 9, 9, -9, -9, -9];
  for (let i = 0; i < 8; i++) { const v = mApply(m, [f.bb[i & 1 ? 3 : 0] * s, f.bb[i & 2 ? 4 : 1] * s, f.bb[i & 4 ? 5 : 2] * s]); const w = [v[0] + tx, v[1] + ty, v[2] + tz]; for (let j = 0; j < 3; j++) { bb[j] = min(bb[j], w[j]); bb[j + 3] = max(bb[j + 3], w[j]); } }
  const is = 1 / s;
  return tag((x, y, z) => { x -= tx; y -= ty; z -= tz; return s * f((m[0] * x + m[3] * y + m[6] * z) * is, (m[1] * x + m[4] * y + m[7] * z) * is, (m[2] * x + m[5] * y + m[8] * z) * is); }, bb);
}
export const noise3 = (() => { // 值噪声
  const h = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const s = t => t * t * (3 - 2 * t);
  return (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = s(x - i), v = s(y - j), w = s(z - k);
    return mix(mix(mix(h(i, j, k), h(i + 1, j, k), u), mix(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), mix(mix(h(i, j, k + 1), h(i + 1, j, k + 1), u), mix(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; };
})();
