// SDF → 三角网格：surface nets + 二次误差减面(QEM) + 投影回曲面
const { abs, min, max, floor, ceil, sqrt } = Math;

export function surfaceNets(f, cell) {
  const b = f.bb, pad = cell * 2.2;
  const o = [b[0] - pad, b[1] - pad, b[2] - pad];
  const n = [0, 1, 2].map(i => ceil((b[i + 3] - b[i] + 2 * pad) / cell) + 1);
  const [nx, ny, nz] = n, G = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => i + nx * (j + ny * k);
  const S = 5, hd = S * cell * .5 * 1.7321;
  for (let k = 0; k < nz; k += S) for (let j = 0; j < ny; j += S) for (let i = 0; i < nx; i += S) {
    const c = f(o[0] + (i + S / 2 - .5) * cell, o[1] + (j + S / 2 - .5) * cell, o[2] + (k + S / 2 - .5) * cell);
    const i1 = min(i + S, nx), j1 = min(j + S, ny), k1 = min(k + S, nz);
    if (abs(c) > hd * 1.7 + .01) { if (c < 0) for (let z = k; z < k1; z++) for (let y = j; y < j1; y++) for (let x = i; x < i1; x++) G[id(x, y, z)] = -1; continue; }
    for (let z = k; z < k1; z++) for (let y = j; y < j1; y++) for (let x = i; x < i1; x++) G[id(x, y, z)] = f(o[0] + x * cell, o[1] + y * cell, o[2] + z * cell);
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1), V = [], F = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const g = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { g[c] = G[id(i + C[c][0], j + C[c][1], k + C[c][2])]; if (g[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, q = 0;
    for (const [a, d] of E) if (((m >> a) & 1) !== ((m >> d) & 1)) { const t = g[a] / (g[a] - g[d]); x += C[a][0] + (C[d][0] - C[a][0]) * t; y += C[a][1] + (C[d][1] - C[a][1]) * t; z += C[a][2] + (C[d][2] - C[a][2]) * t; q++; }
    vid[id(i, j, k)] = V.length / 3; V.push(o[0] + (i + x / q) * cell, o[1] + (j + y / q) * cell, o[2] + (k + z / q) * cell);
  }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) F.push(a, c, b, a, d, c); else F.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = G[id(i, j, k)] < 0;
    if (s !== G[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !s);
    if (s !== G[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !s);
    if (s !== G[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !s);
  }
  return { V: Float64Array.from(V), F: Int32Array.from(F) };
}

/** QEM 减面到 target 个三角形 */
export function decimate({ V, F }, target) {
  const nv = V.length / 3, nf = F.length / 3; let alive = nf;
  if (nf <= target) return { V, F };
  const Q = new Float64Array(nv * 10), vf = Array.from({ length: nv }, () => []), fa = new Uint8Array(nf).fill(1), ver = new Int32Array(nv), va = new Uint8Array(nv).fill(1);
  F = F.slice(); V = V.slice();
  const fnorm = (a, b, c) => { const ux = V[b * 3] - V[a * 3], uy = V[b * 3 + 1] - V[a * 3 + 1], uz = V[b * 3 + 2] - V[a * 3 + 2], vx = V[c * 3] - V[a * 3], vy = V[c * 3 + 1] - V[a * 3 + 1], vz = V[c * 3 + 2] - V[a * 3 + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
  for (let f = 0; f < nf; f++) {
    const a = F[f * 3], b = F[f * 3 + 1], c = F[f * 3 + 2]; vf[a].push(f); vf[b].push(f); vf[c].push(f);
    let [x, y, z] = fnorm(a, b, c); const l = sqrt(x * x + y * y + z * z) || 1e-12; x /= l; y /= l; z /= l; const d = -(x * V[a * 3] + y * V[a * 3 + 1] + z * V[a * 3 + 2]);
    const q = [x * x, x * y, x * z, x * d, y * y, y * z, y * d, z * z, z * d, d * d];
    for (const v of [a, b, c]) for (let i = 0; i < 10; i++) Q[v * 10 + i] += q[i] * l;
  }
  // 堆
  const H = []; const less = (a, b) => a[0] < b[0];
  const push = e => { let i = H.length; H.push(e); while (i) { const p = (i - 1) >> 1; if (less(H[i], H[p])) { [H[i], H[p]] = [H[p], H[i]]; i = p; } else break; } };
  const pop = () => { const r = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (; ;) { let l = 2 * i + 1, m = i; if (l < H.length && less(H[l], H[m])) m = l; if (l + 1 < H.length && less(H[l + 1], H[m])) m = l + 1; if (m === i) break; [H[i], H[m]] = [H[m], H[i]]; i = m; } } return r; };
  const evalQ = (q, x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
  const q = new Float64Array(10);
  const cand = (a, b) => {
    for (let i = 0; i < 10; i++) q[i] = Q[a * 10 + i] + Q[b * 10 + i];
    const mx = (V[a * 3] + V[b * 3]) / 2, my = (V[a * 3 + 1] + V[b * 3 + 1]) / 2, mz = (V[a * 3 + 2] + V[b * 3 + 2]) / 2;
    const L = (V[a * 3] - V[b * 3]) ** 2 + (V[a * 3 + 1] - V[b * 3 + 1]) ** 2 + (V[a * 3 + 2] - V[b * 3 + 2]) ** 2;
    const e = L * 1e-3 * 0 + 1e-7 + (q[0] + q[4] + q[7]) * .003; // 正则：偏向中点
    const A = q[0] + e, B = q[1], C = q[2], D = q[4] + e, E = q[5], G = q[7] + e, r0 = -q[3] + e * mx, r1 = -q[6] + e * my, r2 = -q[8] + e * mz;
    const det = A * (D * G - E * E) - B * (B * G - E * C) + C * (B * E - D * C);
    let x = mx, y = my, z = mz;
    if (abs(det) > 1e-30) { x = (r0 * (D * G - E * E) - B * (r1 * G - E * r2) + C * (r1 * E - D * r2)) / det; y = (A * (r1 * G - r2 * E) - r0 * (B * G - E * C) + C * (B * r2 - r1 * C)) / det; z = (A * (D * r2 - E * r1) - B * (B * r2 - r1 * C) + r0 * (B * E - D * C)) / det; if ((x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2 > L) { x = mx; y = my; z = mz; } }
    // 误差 + 少量边长惩罚，避免细长三角
    push([max(evalQ(q, x, y, z), 0) + L * L * .02, a, b, ver[a], ver[b], x, y, z]);
  };
  for (let f = 0; f < nf; f++) for (let i = 0; i < 3; i++) { const a = F[f * 3 + i], b = F[f * 3 + (i + 1) % 3]; if (a < b) cand(a, b); }
  const nb = v => { const s = new Set(); for (const f of vf[v]) if (fa[f]) for (let i = 0; i < 3; i++) if (F[f * 3 + i] !== v) s.add(F[f * 3 + i]); return s; };
  let flip = .25; for (let round = 0; alive > target && round < 4; round++) { if (round) { flip = [.25, 0, -.3, -.6][round]; for (let f = 0; f < nf; f++) if (fa[f]) for (let i = 0; i < 3; i++) { const a = F[f * 3 + i], b = F[f * 3 + (i + 1) % 3]; if (a < b) cand(a, b); } }
  while (alive > target && H.length) {
    const [, a, b, ra, rb, x, y, z] = pop(); if (!va[a] || !va[b] || ver[a] !== ra || ver[b] !== rb) continue;
    const na = nb(a), nbb = nb(b); let com = 0; for (const v of na) if (nbb.has(v)) com++; if (com !== 2 && !(flip < -.2)) continue;
    let ok = true;
    for (const [v, w] of [[a, b], [b, a]]) { for (const f of vf[v]) { if (!fa[f]) continue; const t = [F[f * 3], F[f * 3 + 1], F[f * 3 + 2]]; if (t.includes(w)) continue;
      const n0 = fnorm(...t), sx = V[v * 3], sy = V[v * 3 + 1], sz = V[v * 3 + 2]; V[v * 3] = x; V[v * 3 + 1] = y; V[v * 3 + 2] = z; const n1 = fnorm(...t); V[v * 3] = sx; V[v * 3 + 1] = sy; V[v * 3 + 2] = sz;
      const l0 = sqrt(n0[0] ** 2 + n0[1] ** 2 + n0[2] ** 2), l1 = sqrt(n1[0] ** 2 + n1[1] ** 2 + n1[2] ** 2); if (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] < flip * l0 * l1 || l1 < 1e-11) { ok = false; break; } } if (!ok) break; }
    if (!ok) continue;
    V[a * 3] = x; V[a * 3 + 1] = y; V[a * 3 + 2] = z; for (let i = 0; i < 10; i++) Q[a * 10 + i] += Q[b * 10 + i]; va[b] = 0; ver[a]++;
    for (const f of vf[b]) { if (!fa[f]) continue; const t = f * 3; if (F[t] === a || F[t + 1] === a || F[t + 2] === a) { fa[f] = 0; alive--; continue; } for (let i = 0; i < 3; i++) if (F[t + i] === b) F[t + i] = a; vf[a].push(f); }
    vf[a] = vf[a].filter(f => fa[f]); for (const v of nb(a)) cand(a, v);
  } }
  const map = new Int32Array(nv).fill(-1), V2 = [], F2 = [];
  for (let f = 0; f < nf; f++) if (fa[f]) for (let i = 0; i < 3; i++) { const v = F[f * 3 + i]; if (map[v] < 0) { map[v] = V2.length / 3; V2.push(V[v * 3], V[v * 3 + 1], V[v * 3 + 2]); } F2.push(map[v]); }
  return { V: Float64Array.from(V2), F: Int32Array.from(F2) };
}

export function grad(f, x, y, z, e) {
  const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), l = sqrt(gx * gx + gy * gy + gz * gz); if (!(l > 1e-9)) return [0, 1, 0, .4];
  return [gx / l, gy / l, gz / l, l / (2 * e)];
}
/** 完整流程：返回 {V,N,F} */
export function meshSDF(f, { cell = .01, tris = 800, eps }) {
  eps = eps || cell * .5;
  let m = decimate(surfaceNets(f, cell), tris);
  const { V, F } = m, n = V.length / 3, N = new Float32Array(V.length), V0 = V.slice();
  const fnv = (A, i) => { const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3, ux = A[b] - A[a], uy = A[b + 1] - A[a + 1], uz = A[b + 2] - A[a + 2], vx = A[c] - A[a], vy = A[c + 1] - A[a + 1], vz = A[c + 2] - A[a + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
  for (let i = 0; i < n; i++) {
    let x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2];
    for (let k = 0; k < 2; k++) { const d = f(x, y, z), g = grad(f, x, y, z, eps), s = max(min(d / max(g[3], .4), cell), -cell) * .9; x -= g[0] * s; y -= g[1] * s; z -= g[2] * s; }
    V[i * 3] = x; V[i * 3 + 1] = y; V[i * 3 + 2] = z;
  }
  // 投影造成翻面的顶点退回原位
  for (let it = 0; it < 3; it++) for (let i = 0; i < F.length; i += 3) { const a = fnv(V0, i), b = fnv(V, i); if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] <= 0) for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) V[F[i + k] * 3 + j] = V0[F[i + k] * 3 + j]; }
  for (let i = 0; i < n; i++) { const x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2], g = grad(f, x, y, z, eps); N[i * 3] = g[0]; N[i * 3 + 1] = g[1]; N[i * 3 + 2] = g[2];
  }
  return { V, N, F };
}
