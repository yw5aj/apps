// Mesh builder for vehicles: one vertex format for everything (see vehicle_material.js), primitives with rounded edges,
// a car-body loft with real wheel arches, and conforming patches (lamps, grilles, shut lines) projected onto that body.
// Local space: +z forward, +x = left side, y = 0 at the ground. Pure arrays; `finish(THREE)` makes the BufferGeometry.

const lin = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
export const hex = (h) => [lin((h >> 16 & 255) / 255), lin((h >> 8 & 255) / 255), lin((h & 255) / 255)];
/** Lamp kinds understood by the shader. */
export const LAMP = { none: 0, head: 1, tail: 2, indL: 3, indR: 4, reverse: 5, beaconA: 6, beaconB: 7, sign: 8, cabin: 9, drl: 10, strip: 11, inside: 12, tube: 13, pane: 14 };
const M = (h, rough, metal = 0, o = {}) => ({ c: hex(h), paint: 0, rough, metal, lamp: 0, ...o });
export const MAT = {
  paint: M(0xffffff, 0.34, 0.12, { paint: 1 }), paint2: M(0xffffff, 0.34, 0.12), black: M(0x15171a, 0.55), gloss: M(0x07080a, 0.08, 0.1), plastic: M(0x1d2024, 0.72), rubber: M(0x101113, 0.92), seam: M(0x030304, 0.95),
  chrome: M(0xdfe3e8, 0.14, 1), alloy: M(0xb9bec6, 0.3, 0.9), dark: M(0x33363b, 0.42, 0.75), steel: M(0x8d939b, 0.45, 0.8), under: M(0x0c0d0f, 0.95), well: M(0x060708, 0.98),
  seat: M(0x24262b, 0.82), seatTan: M(0x7b5334, 0.7), dash: M(0x1a1c20, 0.78), liner: M(0x3b3d42, 0.95), screen: M(0x0a1626, 0.2, 0, { lamp: LAMP.cabin }),
  head: M(0xf4f7ff, 0.12, 0.1, { lamp: LAMP.head }), drl: M(0xffffff, 0.15, 0, { lamp: LAMP.drl }), tail: M(0x9c0a10, 0.16, 0, { lamp: LAMP.tail }), ind: M(0xd9730a, 0.2, 0, { lamp: LAMP.indL }), rev: M(0x8f959b, 0.14, 0, { lamp: LAMP.reverse }), tailStrip: M(0x7a060c, 0.16, 0, { lamp: LAMP.strip }),
  glass: M(0x0c1216, 0.06, 0, { glass: 1 }), glassDark: M(0x07090b, 0.05, 0.2), brake: M(0x8a8d92, 0.35, 0.9), caliper: M(0xc4342a, 0.45, 0.2), wood: M(0x6b4226, 0.6), white: M(0xe8e8e2, 0.5), red: M(0xb5251e, 0.45), teal: M(0x178a8c, 0.35, 0.1), yellow: M(0xf0b51e, 0.5),
};
export const mat = (h, rough = 0.5, metal = 0, o) => M(h, rough, metal, o);

/** Monotone cubic through [[x,y]..]; clamps at the ends. */
export function curve(P) {
  if (typeof P === 'number') return () => P;
  P = [...P].sort((a, b) => a[0] - b[0]); const n = P.length, m = []; if (n === 1) return () => P[0][1];
  const d = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return (x) => {
    if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++;
    const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => a + (b - a) * t;
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
export const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c, 0, 0, 0]; };
export const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c, 0, 0, 0]; };
export const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1, 0, 0, 0]; };
export const move = (x, y, z) => [1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z];
export const mul = (A, B) => { const r = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; for (let i = 0; i < 3; i++) r[9 + i] = A[i * 3] * B[9] + A[i * 3 + 1] * B[10] + A[i * 3 + 2] * B[11] + A[9 + i]; return r; };

export class Builder {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.m = []; this.i = []; this.T = ID; this.stack = []; this.part = 0; this.count = 0; }
  push(...ms) { this.stack.push(this.T); for (const m of ms) this.T = mul(this.T, m); return this; }
  pop() { this.T = this.stack.pop(); return this; }
  at(ms, fn) { this.push(...ms); fn(); this.pop(); return this; }
  vert(p, n, m, uv) {
    const T = this.T, k = this.count++;
    this.p.push(T[0] * p[0] + T[1] * p[1] + T[2] * p[2] + T[9], T[3] * p[0] + T[4] * p[1] + T[5] * p[2] + T[10], T[6] * p[0] + T[7] * p[1] + T[8] * p[2] + T[11]);
    this.n.push(T[0] * n[0] + T[1] * n[1] + T[2] * n[2], T[3] * n[0] + T[4] * n[1] + T[5] * n[2], T[6] * n[0] + T[7] * n[1] + T[8] * n[2]);
    if (uv) this.uv.push(uv[0], uv[1]); else this.uv.push(-1, -1);
    this.c.push(m.c[0], m.c[1], m.c[2], this.part / 255); this.m.push(m.paint, m.rough, m.metal, m.lamp / 255); return k;
  }
  /** Triangle wound so that it faces along its own vertex normals. */
  face(a, b, c) {
    if (a === b || b === c || a === c) return; const P = this.p, N = this.n, g = (k) => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]; const A = g(a), f = cross(sub(g(b), A), sub(g(c), A)); if (dot(f, f) < 1e-14) return;
    const nx = N[a * 3] + N[b * 3] + N[c * 3], ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], nz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]; if (f[0] * nx + f[1] * ny + f[2] * nz >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
  }
  quad(a, b, c, d) { this.face(a, b, c); this.face(a, c, d); }
  /** Flat polygon; hint = direction it should face. */
  flat(P, m, hint, uvs) { let n = norm(cross(sub(P[1], P[0]), sub(P[2], P[0]))); if (hint && dot(n, hint) < 0) n = n.map((v) => -v); const k = P.map((p, i) => this.vert(p, n, m, uvs && uvs[i])); for (let i = 2; i < k.length; i++) this.face(k[0], k[i - 1], k[i]); return this; }
  /** Rounded box: centre, full size, edge radius. 44 triangles, smooth highlights on every edge. taper shrinks the top. */
  box(cx, cy, cz, sx, sy, sz, r, m, taper = 0) {
    const h = [sx / 2, sy / 2, sz / 2]; r = Math.min(r, h[0] * 0.95, h[1] * 0.95, h[2] * 0.95); const V = {};
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (const u of [-1, 1]) for (const v of [-1, 1]) {
      const a1 = (ax + 1) % 3, a2 = (ax + 2) % 3, p = [0, 0, 0], sg = [0, 0, 0]; sg[ax] = s; sg[a1] = u; sg[a2] = v; p[ax] = s * h[ax]; p[a1] = u * (h[a1] - r); p[a2] = v * (h[a2] - r);
      const n = [0, 0, 0]; n[ax] = s; n[a1] = u * 0.18; n[a2] = v * 0.18; const t = 1 - taper * (p[1] / sy + 0.5); V[ax + sg.join()] = this.vert([cx + p[0] * t, cy + p[1], cz + p[2] * t], norm(n), m);
    }
    const g = (ax, a, b, c) => V[ax + [a, b, c].join()];
    for (const s of [-1, 1]) { this.quad(g(0, s, -1, -1), g(0, s, 1, -1), g(0, s, 1, 1), g(0, s, -1, 1)); this.quad(g(1, -1, s, -1), g(1, 1, s, -1), g(1, 1, s, 1), g(1, -1, s, 1)); this.quad(g(2, -1, -1, s), g(2, 1, -1, s), g(2, 1, 1, s), g(2, -1, 1, s)); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { this.quad(g(0, a, b, -1), g(0, a, b, 1), g(1, a, b, 1), g(1, a, b, -1)); this.quad(g(1, -1, a, b), g(1, 1, a, b), g(2, 1, a, b), g(2, -1, a, b)); this.quad(g(2, a, -1, b), g(2, a, 1, b), g(0, a, 1, b), g(0, a, -1, b)); for (const c of [-1, 1]) this.face(g(0, a, b, c), g(1, a, b, c), g(2, a, b, c)); }
    return this;
  }
  /** Surface of revolution. profile = [[axial, radius, mat?]..], outside on the left when walking it towards -axial. */
  lathe(profile, seg, m, { axis = 'x', arc = Math.PI * 2, from = 0, crease = 0.5 } = {}) {
    const put = (a, r, th) => axis === 'x' ? [a, r * Math.sin(th), r * Math.cos(th)] : axis === 'y' ? [r * Math.sin(th), a, r * Math.cos(th)] : [r * Math.sin(th), r * Math.cos(th), a];
    for (let k = 0; k < profile.length - 1; k++) {
      const A = profile[k], B = profile[k + 1], mm = A[2] || m, base = segN(A, B); let na = base, nb = base; const pr = profile[k - 1], nx = profile[k + 2];
      if (pr) { const o = segN(pr, A); if (o[0] * base[0] + o[1] * base[1] > crease) na = avg(base, o); } if (nx) { const o = segN(B, nx); if (o[0] * base[0] + o[1] * base[1] > crease) nb = avg(base, o); }
      let pa, pb; for (let i = 0; i <= seg; i++) { const th = from + arc * i / seg, va = this.vert(put(A[0], A[1], th), put(na[0], na[1], th), mm), vb = this.vert(put(B[0], B[1], th), put(nb[0], nb[1], th), mm); if (i) this.quad(pa, va, vb, pb); pa = va; pb = vb; }
    }
    return this;
  }
  /** Tube along a polyline. */
  tube(pts, r, m, seg = 8, cap = true) {
    let up = [0, 1, 0]; const R = []; const rr = typeof r === 'function' ? r : () => r;
    for (let i = 0; i < pts.length; i++) {
      const t = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])); if (Math.abs(dot(t, up)) > 0.95) up = Math.abs(t[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1]; const x = norm(cross(up, t)), y = cross(t, x), ring = []; up = y; const q = rr(i / (pts.length - 1));
      for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, n = [0, 1, 2].map((k) => x[k] * Math.cos(a) + y[k] * Math.sin(a)); ring.push(this.vert([0, 1, 2].map((k) => pts[i][k] + n[k] * q), n, m)); } R.push(ring);
      if (cap && (i === 0 || i === pts.length - 1)) { const n = i ? t : t.map((v) => -v), c = this.vert(pts[i], n, m); let p = null; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, v = this.vert([0, 1, 2].map((k) => pts[i][k] + (x[k] * Math.cos(a) + y[k] * Math.sin(a)) * q), n, m); if (p !== null) this.face(c, p, v); p = v; } }
    }
    for (let i = 1; i < R.length; i++) for (let j = 0; j < seg; j++) this.quad(R[i - 1][j], R[i][j], R[i][j + 1], R[i - 1][j + 1]); return this;
  }
  /** Parametric sheet fn(u,v) → point; normals by differences; faces away from point `from`, or along `dir`. */
  sheet(nu, nv, fn, m, { from = null, dir = null, uv = null, double = false } = {}) {
    const P = []; for (let i = 0; i <= nu; i++) { P.push([]); for (let j = 0; j <= nv; j++) P[i].push(fn(i / nu, j / nv)); }
    const N = []; let sgn = 0;
    for (let i = 0; i <= nu; i++) { N.push([]); for (let j = 0; j <= nv; j++) { const n = norm(cross(sub(P[Math.min(nu, i + 1)][j], P[Math.max(0, i - 1)][j]), sub(P[i][Math.min(nv, j + 1)], P[i][Math.max(0, j - 1)]))); N[i].push(n); sgn += dir ? dot(n, dir) : from ? dot(n, sub(P[i][j], from)) : 1; } }
    for (const s of double ? [1, -1] : [1]) { const q = (sgn < 0 ? -1 : 1) * s, K = P.map((r, i) => r.map((p, j) => this.vert(p, N[i][j].map((v) => v * q), m, uv && uv(i / nu, j / nv)))); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) this.quad(K[i][j], K[i + 1][j], K[i + 1][j + 1], K[i][j + 1]); }
    return this;
  }
  ellipsoid(cx, cy, cz, rx, ry, rz, m, a = 10, b = 7, e = 1) { const pw = (v) => Math.sign(v) * Math.abs(v) ** e; return this.sheet(a, b, (u, v) => { const t = u * Math.PI * 2, q = (v - 0.5) * Math.PI * 0.998; return [cx + rx * pw(Math.cos(q)) * pw(Math.cos(t)), cy + ry * pw(Math.sin(q)), cz + rz * pw(Math.cos(q)) * pw(Math.sin(t))]; }, m, { from: [cx, cy, cz] }); }
  /** Mirror everything added since vertex v0 / index i0 to the other side. Decal uvs are kept (text would be mirrored: add text per side instead). */
  mirror(v0, i0, fix) {
    const off = this.count - v0, i1 = this.i.length, n = this.count;
    for (let k = v0; k < n; k++) { this.p.push(-this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2]); this.n.push(-this.n[k * 3], this.n[k * 3 + 1], this.n[k * 3 + 2]); this.uv.push(this.uv[k * 2], this.uv[k * 2 + 1]); this.c.push(this.c[k * 4], this.c[k * 4 + 1], this.c[k * 4 + 2], fix ? fix.part / 255 : this.c[k * 4 + 3] * 255 === 1 ? 0 : this.c[k * 4 + 3]); let l = Math.round(this.m[k * 4 + 3] * 255); if (l === LAMP.indL) l = LAMP.indR; this.m.push(this.m[k * 4], this.m[k * 4 + 1], this.m[k * 4 + 2], l / 255); this.count++; }
    for (let k = i0; k < i1; k += 3) this.i.push(this.i[k] + off, this.i[k + 2] + off, this.i[k + 1] + off); return this;
  }
  /** Run fn for the left side and mirror the result. */
  sym(fn) { const v = this.count, i = this.i.length; fn(); return this.mirror(v, i); }
  finish(THREE) {
    const g = new THREE.BufferGeometry(), n = this.count, u8 = (a) => { const r = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) r[i] = Math.max(0, Math.min(255, Math.round(a[i] * 255))); return r; };
    const N = new Int8Array(n * 4); for (let i = 0; i < n; i++) { const x = this.n[i * 3], y = this.n[i * 3 + 1], z = this.n[i * 3 + 2], l = 127 / (Math.hypot(x, y, z) || 1); N[i * 4] = Math.round(x * l); N[i * 4 + 1] = Math.round(y * l); N[i * 4 + 2] = Math.round(z * l); }
    // colours keep their dark end: stored as sqrt, squared again in the shader
    const C = new Float32Array(this.c.length); for (let i = 0; i < C.length; i++) C[i] = (i & 3) === 3 ? this.c[i] : Math.sqrt(this.c[i]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('aCol', new THREE.BufferAttribute(u8(C), 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(u8(this.m), 4, true)); g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); return g;
  }
  get tris() { return this.i.length / 3; }
}
const segN = (A, B) => { const da = B[0] - A[0], dr = B[1] - A[1], l = Math.hypot(da, dr) || 1; return [dr / l, -da / l]; };
const avg = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

// ---------------------------------------------------------------------------------------------------------------- body loft
const SIDE = [[0, 0.935], [0.07, 0.975], [0.18, 0.988], [0.36, 0.978], [0.54, 0.982], [0.68, 0.999], [0.76, 1], [0.83, 0.976], [0.92, 0.95], [1, 0.922]];
const ids = new Map(); const MATID = (m) => { let i = ids.get(m); if (i === undefined) ids.set(m, i = ids.size); return i; };
/**
 * def: { L, W, sill, top:[[z,y]..], belt:[[z,y]..], wid:[[z,k]..] (× W), roofW:[[z,w]..] (metres), side:[[h,k]..], axles:[zf,zr], archR, hub,
 *        wind:[zBase,zTop], rear:[zTop,zBase]|null, dlo:[z0,z1], pillars:[z..], door:[zRear,zHinge], cabin:[z0,z1],
 *        nose/tail:{bow, bow2, prof:[[y,dz]..], len, mat(y)}, trim (height fraction painted black), open, roofGlass, roofBlack }
 * Quads go into opaque builder `b`, glazing into `g` (or into b as dark glass when g is null). Returns shape helpers.
 */
export function loftBody(b, g, def, lod = 0) {
  const { L, W, axles, archR: R, hub } = def, top = curve(def.top), belt = curve(def.belt), wid = curve(def.wid), roofW = curve(def.roofW), side = curve(def.side || SIDE), bot = curve(def.bottom || def.sill);
  const Hm = Math.max(...def.top.map((p) => p[1] - belt(p[0]))), hi = lod === 0;
  const far = lod === 2, V = far ? [0, 0.55, 1] : hi ? [0, 0.05, 0.14, 0.26, 0.4, 0.52, 0.62, 0.7, 0.77, 0.85, 0.93, 1] : [0, 0.12, 0.5, 0.78, 0.92, 1], GV = far ? [0, 0.1, 0.9, 1] : hi ? [0, 0.07, 0.36, 0.66, 0.93, 1] : [0, 0.08, 0.92, 1], RV = far ? [0.88, 0] : hi ? [0.985, 0.95, 0.9, 0.72, 0.48, 0.24, 0] : [0.94, 0.88, 0.45, 0];
  let Z = [-L, L]; const add = (...z) => { for (const v of z) if (v > -L && v < L) Z.push(v); };
  const nEnd = hi ? 6 : far ? 1 : 3; for (let i = 1; i <= nEnd; i++) { const d = 0.34 * (i / nEnd) ** 1.6; add(-L + d, L - d); }
  for (const a of axles) { add(a - R, a + R, a - R - 0.004, a + R + 0.004); const n = hi ? 12 : far ? 3 : 6; for (let i = 1; i < n; i++) add(a - R * Math.cos(Math.PI * i / n)); }
  if (def.wind) add(...def.wind); if (def.rear) add(...def.rear); if (def.dlo) add(...def.dlo); if (!far) for (const p of def.pillars || []) add(p - 0.035, p + 0.035); if (def.door) add(...def.door); for (const k of def.keys || []) add(k);
  Z.sort((x, y) => x - y); Z = Z.filter((z, i) => i === 0 || z - Z[i - 1] > 0.0035);
  const max = hi ? def.step || 0.2 : far ? 2.5 : def.step ? 1.2 : 0.55, F = []; for (let i = 0; i < Z.length; i++) { F.push(Z[i]); if (i + 1 < Z.length) { const n = Math.ceil((Z[i + 1] - Z[i]) / max); for (let k = 1; k < n; k++) F.push(lerp(Z[i], Z[i + 1], k / n)); } } Z = F;
  const nose = def.nose || {}, tail = def.tail || {}, np = curve(nose.prof || 0), tp = curve(tail.prof || 0), nl = nose.len || 0.6, tl = tail.len || 0.5;
  const deform = (p) => {
    const k = Math.max(0, (p[2] - (L - nl)) / nl), q = Math.max(0, (-L + tl - p[2]) / tl), x2 = (p[0] / W) ** 2, x6 = x2 * x2 * x2;
    if (def.wind && p[1] > belt(p[2]) - 0.02) { const [wb, wt] = def.wind, m = (wb + wt) / 2, w = Math.max(0, 1 - Math.abs(p[2] - m) / (Math.abs(wb - wt) / 2 + 0.55)); p[2] -= w * w * (def.windBow ?? 0.1) * x2; }
    if (k > 0) p[2] += k * k * (np(p[1]) - (nose.bow ?? 0.16) * x2 - (nose.bow2 ?? 0.08) * x6); if (q > 0) p[2] -= q * q * (tp(p[1]) - (tail.bow ?? 0.12) * x2 - (tail.bow2 ?? 0.08) * x6); return p;
  };
  const low = (z) => { let y = bot(z); for (const a of axles) { const d = Math.abs(z - a); if (d <= R + 1e-6) y = Math.max(y, hub + Math.sqrt(Math.max(0, R * R - d * d)) * (def.archK || 1)); } return y; };
  const ring = (z) => {
    const y0 = low(z), yb = belt(z), s0 = bot(z), w = W * wid(z), out = [], sx = (y) => w * side((y - s0) / (yb - s0));
    for (const v of V) { const y = lerp(y0, yb, v); out.push([sx(y), y, z]); }
    const xb = out[out.length - 1][0], H = Math.max(0.004, top(z) - yb), q = Math.min(1, H / Hm), yr = yb + H * (def.roofEdge ?? 0.86), xr = lerp(xb, Math.min(xb, roofW(z)), q);
    for (let i = 1; i < GV.length; i++) { const v = GV[i]; out.push([lerp(xb, xr, v) + Math.sin(v * Math.PI) * 0.022 * q, lerp(yb, yr, v), z]); }
    for (const f of RV) { const e = 1 - Math.pow(f, def.crown || 3.2); out.push([xr * f, yr + (yb + H - yr) * e, z]); } return out.map(deform);
  };
  const nS = V.length - 1, nG = GV.length - 1, rings = Z.map(ring), inR = (z, r) => r && z > Math.min(r[0], r[1]) && z < Math.max(r[0], r[1]);
  const cls = (zc, j) => {                                                       // → [material|null, part, isGlass]
    const isDoor = def.door && inR(zc, def.door);
    if (j < nS) { const v = (V[j] + V[j + 1]) / 2; return [v < (def.trim || 0) || (v < (def.trimEnds ?? 0.12) && (zc > axles[0] + R || zc < axles[axles.length - 1] - R)) ? MAT.plastic : MAT.paint, isDoor && j >= 1 ? 1 : 0, 0]; }
    if (j < nS + nG) {
      const v = (GV[j - nS] + GV[j - nS + 1]) / 2, d = isDoor ? 1 : 0; if (def.open) return [inR(zc, def.cabin) ? null : MAT.paint, 0, 0]; const tall = top(zc) - belt(zc) > 0.16;
      if (tall && inR(zc, def.dlo) && v > 0.07 && v < 0.93) return (def.pillars || []).some((p) => Math.abs(p - zc) < 0.036) ? [MAT.gloss, d, 0] : [MAT.glass, d, 1];
      return [tall && inR(zc, def.dlo) && !def.bodyPillars ? MAT.gloss : MAT.paint, d, 0];
    }
    const f = (([1, ...RV][j - nS - nG]) + RV[j - nS - nG]) / 2; if (def.open && inR(zc, def.cabin)) return [null, 0, 0]; const tall = top(zc) - belt(zc) > 0.05, scr = inR(zc, def.wind) || inR(zc, def.rear);
    if (tall && f < 0.9 && scr) return [MAT.glass, 0, 1]; if (tall && f < 0.955 && scr) return [MAT.gloss, 0, 0]; if (def.roofGlass && inR(zc, def.roofGlass) && f < 0.9) return [MAT.glassDark, 0, 0];
    if (def.roofBlack && tall && inR(zc, [def.wind[1], (def.rear || [def.dlo[0]])[0]])) return [MAT.gloss, 0, 0]; return [MAT.paint, 0, 0];
  };
  // accumulate normals per smoothing group, then emit
  const quads = [], acc = new Map(), P = [], id = (p) => { P.push(p); return P.length - 1; }, RI = rings.map((r) => r.map(id));
  const nadd = (k, grp, n) => { const key = k + grp; let a = acc.get(key); if (!a) acc.set(key, a = [0, 0, 0]); a[0] += n[0]; a[1] += n[1]; a[2] += n[2]; };
  const quad = (a, c, d, e, info, hint) => { if (!info[0]) return; const n1 = cross(sub(P[d], P[a]), sub(P[e], P[c])); if (dot(n1, hint) < 0) { n1[0] *= -1; n1[1] *= -1; n1[2] *= -1; } const grp = info[2] ? 'g' : 'p'; for (const k of [a, c, d, e]) nadd(k, grp, n1); quads.push([a, c, d, e, info, grp]); };
  for (let i = 0; i < Z.length - 1; i++) { const zc = (Z[i] + Z[i + 1]) / 2; for (let j = 0; j < rings[0].length - 1; j++) { const c = P[RI[i][j]]; if (Z[i + 1] - Z[i] < 0.0045 && j < nS && Math.abs(low(Z[i]) - low(Z[i + 1])) > 0.03) continue; quad(RI[i][j], RI[i + 1][j], RI[i + 1][j + 1], RI[i][j + 1], cls(zc, j), j >= nS + nG ? [0.05, 1, 0] : [1, 0.05, 0]); void c; } }
  const C = far ? [1, 0] : hi ? [1, 0.93, 0.82, 0.68, 0.52, 0.35, 0.17, 0] : [1, 0.8, 0.45, 0];
  for (const [z, k, s] of [[-L, 0, -1], [L, Z.length - 1, 1]]) {                 // closing faces: every ring point runs to the centre line
    const w = ring0(z), I = w.map((q, r) => C.map((c, ci) => ci === 0 ? RI[k][r] : id(deform([q[0] * c, q[1], z]))));
    for (let r = 0; r < I.length - 1; r++) { const y = w[r][1], m = (s > 0 ? nose.mat : tail.mat)?.(y) || (r < nS && (V[r] + V[r + 1]) / 2 < (def.trimEnds ?? 0.12) ? MAT.plastic : MAT.paint); for (let c = 0; c < C.length - 1; c++) quad(I[r][c], I[r][c + 1], I[r + 1][c + 1], I[r + 1][c], [m, 0, 0], [0, 0, s]); }
  }
  function ring0(z) { const y0 = low(z), yb = belt(z), s0 = bot(z), w = W * wid(z), out = V.map((v) => { const y = lerp(y0, yb, v); return [w * side((y - s0) / (yb - s0)), y]; }); const xb = out[out.length - 1][0], H = Math.max(0.004, top(z) - yb), q = Math.min(1, H / Hm), yr = yb + H * (def.roofEdge ?? 0.86), xr = lerp(xb, Math.min(xb, roofW(z)), q); for (let i = 1; i < GV.length; i++) out.push([lerp(xb, xr, GV[i]) + Math.sin(GV[i] * Math.PI) * 0.022 * q, lerp(yb, yr, GV[i])]); for (const f of RV) out.push([xr * f, yr + (yb + H - yr) * (1 - Math.pow(f, def.crown || 3.2))]); return out; }
  const emit = (B, inner) => {
    const map = new Map(), vtx = (k, grp, m, part, ins) => { const key = `${k}|${grp}|${part}|${MATID(m)}`; let v = map.get(key); if (v === undefined) { const n = norm(acc.get(k + grp)), p = P[k], o = B.part; B.part = part; v = B.vert(ins ? [p[0] - n[0] * ins, p[1] - n[1] * ins, p[2] - n[2] * ins] : p, inner ? n.map((q) => -q) : n, m); B.part = o; map.set(key, v); } return v; };
    return (q) => { const [a, c, d, e, info, grp] = q, ins = inner ? 0.035 : info[2] ? 0.008 : 0, m = inner ? (P[a][1] > belt(P[a][2]) + 0.05 ? MAT.liner : MAT.dash) : info[2] && B === b ? MAT.glassDark : info[0]; B.quad(vtx(a, grp, m, info[1], ins), vtx(c, grp, m, info[1], ins), vtx(d, grp, m, info[1], ins), vtx(e, grp, m, info[1], ins)); };
  };
  b.sym(() => { const o = emit(b), n = g && hi && def.cabin ? emit(b, true) : null; for (const q of quads) { if (q[4][2] && g) continue; o(q); if (n && !q[4][2]) { const z = (P[q[0]][2] + P[q[2]][2]) / 2; if (z > def.cabin[0] && z < def.cabin[1]) n(q); } } });
  if (g) g.sym(() => { const o = emit(g); for (const q of quads) if (q[4][2]) o(q); });
  // wheel wells, arch lips, floor
  const wellW = def.wellW || 0.36, xs = (y, z) => { const w = W * wid(z), s0 = bot(z); return w * side(Math.max(0, Math.min(1, (y - s0) / (belt(z) - s0)))); };
  b.sym(() => { for (const a of axles) {
    const n = hi ? 14 : far ? 3 : 7, x0 = W * wid(a) * 0.985, ak = def.archK || 1; const t0 = Math.asin(Math.max(-0.9, Math.min(0.5, (def.sill + 0.02 - hub) / R))); b.sheet(n, 1, (u, v) => { const t = t0 + (Math.PI - 2 * t0) * u; const wy = hub + Math.sin(t) * R * (Math.sin(t) > 0 ? ak : 1), wz = a + Math.cos(t) * R; return [lerp(Math.min(x0, xs(wy, wz) - 0.02), x0 - wellW, v), wy, wz]; }, MAT.well, { dir: [0, -1, 0] }); b.flat([[x0 - wellW, def.sill + 0.02, a - R], [x0 - wellW, def.sill + 0.02, a + R], [x0 - wellW, hub + R, a + R], [x0 - wellW, hub + R, a - R]], MAT.well, [1, 0, 0]);
    if (def.lip !== 0 && !far) { const lw = def.lip ?? 0.022, lm = def.lipMat || MAT.paint; for (const [o0, o1, d0, d1] of hi ? [[0, 0, -0.03, 0.012], [0, lw, 0.012, 0.012], [lw, lw * 1.9, 0.012, -0.004]] : [[0, lw * 1.5, 0.01, 0.004]]) b.sheet(n, 1, (u, v) => { const t = Math.PI * u, r = R + lerp(o0, o1, v), z = a + Math.cos(t) * r, y = hub + Math.sin(t) * r * ak; return deform([xs(y, z) + lerp(d0, d1, v), y, z]); }, lm, o0 === o1 ? { dir: [0, -1, 0] } : { dir: [1, 0, 0] }); }
  } });
  const fy = def.sill + 0.03, cuts = [-L + 0.12, L - 0.12]; for (const a of axles) cuts.push(a - R, a + R); const zs = cuts.map((z) => Math.max(-L + 0.12, Math.min(L - 0.12, z))).sort((p, q) => p - q);
  for (let i = 0; i < zs.length - 1; i++) { if (zs[i + 1] - zs[i] < 0.02) continue; const m = (zs[i] + zs[i + 1]) / 2, w = W * 0.93 - (axles.some((a) => Math.abs(a - m) < R) ? wellW - 0.02 : 0); b.flat([[-w, fy, zs[i]], [w, fy, zs[i]], [w, fy, zs[i + 1]], [-w, fy, zs[i + 1]]], MAT.under, [0, -1, 0]); }
  return { top, belt, wid, deform, low, side, bot, roofW, xAt: xs };
}

// ---------------------------------------------------------------------------------------------------------------- projection onto the skin
/** Binned ray caster over the triangles a builder holds right now. axis 'z': plane (x,y); 'x': plane (z,y); 'y': plane (x,z). sign = which side we look from. */
export class Skin {
  constructor(b, axis, sign) {
    this.b = b; this.sign = sign; const [u, v, w] = axis === 'z' ? [0, 1, 2] : axis === 'x' ? [2, 1, 0] : [0, 2, 1]; Object.assign(this, { u, v, w }); this.cell = 0.12; this.bins = new Map(); const P = b.p, I = b.i, c = this.cell;
    for (let k = 0; k < I.length; k += 3) {
      const A = I[k] * 3, B = I[k + 1] * 3, C = I[k + 2] * 3, ar = (P[B + u] - P[A + u]) * (P[C + v] - P[A + v]) - (P[B + v] - P[A + v]) * (P[C + u] - P[A + u]); if (Math.abs(ar) < 1e-9 || (b.n[A + w] + b.n[B + w] + b.n[C + w]) * sign < 0.01) continue;
      const u0 = Math.floor(Math.min(P[A + u], P[B + u], P[C + u]) / c), u1 = Math.floor(Math.max(P[A + u], P[B + u], P[C + u]) / c), v0 = Math.floor(Math.min(P[A + v], P[B + v], P[C + v]) / c), v1 = Math.floor(Math.max(P[A + v], P[B + v], P[C + v]) / c);
      for (let i = u0; i <= u1; i++) for (let j = v0; j <= v1; j++) { const key = i * 1000 + j; let l = this.bins.get(key); if (!l) this.bins.set(key, l = []); l.push(k); }
    }
  }
  hit(a, c) {
    const { u, v, w, b, sign } = this, P = b.p, N = b.n, I = b.i, l = this.bins.get(Math.floor(a / this.cell) * 1000 + Math.floor(c / this.cell)); if (!l) return null; let best = -1e9, bk = -1, ba = 0, bb = 0;
    for (const k of l) { const A = I[k] * 3, B = I[k + 1] * 3, C = I[k + 2] * 3, d = (P[B + u] - P[A + u]) * (P[C + v] - P[A + v]) - (P[B + v] - P[A + v]) * (P[C + u] - P[A + u]), s = ((a - P[A + u]) * (P[C + v] - P[A + v]) - (c - P[A + v]) * (P[C + u] - P[A + u])) / d, t = ((P[B + u] - P[A + u]) * (c - P[A + v]) - (P[B + v] - P[A + v]) * (a - P[A + u])) / d; if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) continue; const z = (P[A + w] + s * (P[B + w] - P[A + w]) + t * (P[C + w] - P[A + w])) * sign; if (z > best) { best = z; bk = k; ba = s; bb = t; } }
    if (bk < 0) return null; const p = [0, 0, 0], A = I[bk], B = I[bk + 1], C = I[bk + 2]; p[u] = a; p[v] = c; p[w] = best * sign; return { p, n: norm([0, 1, 2].map((q) => N[A * 3 + q] * (1 - ba - bb) + N[B * 3 + q] * ba + N[C * 3 + q] * bb)) };
  }
  /** Walks towards (a0,c0) when the point misses the body. */
  near(a, c, a0, c0) { for (let i = 0; i <= 14; i++) { const h = this.hit(lerp(a, a0, i / 14), lerp(c, c0, i / 14)); if (h) return h; } return null; }
  /** Patch by 4 view-plane corners [bl, br, tr, tl]; `round` 0..1 rounds the outline, `off` lifts it off the skin, `uv` [u0,v0,u1,v1] atlas rect. */
  patch(b, Q, m, { off = 0.004, nu = 6, nv = 3, round = 0, uv = null, bend = 0 } = {}) {
    off *= this.k || 1;
    const cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4, K = [];
    for (let i = 0; i <= nu; i++) { K.push([]); for (let j = 0; j <= nv; j++) {
      const s0 = i / nu * 2 - 1, t0 = j / nv * 2 - 1, s = s0 * Math.sqrt(1 - round * t0 * t0 / 2) / 2 + 0.5, t = t0 * Math.sqrt(1 - round * s0 * s0 / 2) / 2 + 0.5;
      const a = (Q[0][0] * (1 - s) + Q[1][0] * s) * (1 - t) + (Q[3][0] * (1 - s) + Q[2][0] * s) * t, c = (Q[0][1] * (1 - s) + Q[1][1] * s) * (1 - t) + (Q[3][1] * (1 - s) + Q[2][1] * s) * t + bend * Math.sin(s * Math.PI), h = this.near(a, c, cx, cy); if (!h) { K[i].push(-1); continue; }
      K[i].push(b.vert([h.p[0] + h.n[0] * off, h.p[1] + h.n[1] * off, h.p[2] + h.n[2] * off], h.n, m, uv && [lerp(uv[0], uv[2], s), lerp(uv[1], uv[3], t)]));
    } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [K[i][j], K[i + 1][j], K[i + 1][j + 1], K[i][j + 1]]; if (Math.min(...q) < 0) continue; const d = q.map((v) => b.p[v * 3 + this.w]); if (Math.max(...d) - Math.min(...d) < (this.k ? 0.6 : 0.2)) b.quad(...q); } return this;   // a cell that folds over an edge is dropped
  }
  /** Ribbon along a view-plane polyline (shut lines, mouldings). */
  line(b, pts, w, m, off = 0.003, step = 0.12) {
    const L = []; for (let i = 0; i < pts.length - 1; i++) { const n = Math.max(1, Math.ceil(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / step)); for (let k = 0; k < n; k++) L.push([lerp(pts[i][0], pts[i + 1][0], k / n), lerp(pts[i][1], pts[i + 1][1], k / n)]); } L.push(pts[pts.length - 1]);
    let pr = null; for (let i = 0; i < L.length; i++) { const a = L[Math.max(0, i - 1)], c = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l * w / 2, ny = (c[0] - a[0]) / l * w / 2, h1 = this.hit(L[i][0] + nx, L[i][1] + ny), h2 = this.hit(L[i][0] - nx, L[i][1] - ny); if (!h1 || !h2 || Math.abs(h1.p[this.w] - h2.p[this.w]) > w * 2.5 + 0.01 || (pr && Math.abs(h1.p[this.w] - pr[2]) > step * 2)) { pr = null; continue; } const q = [h1, h2].map((h) => b.vert(h.p.map((v, k) => v + h.n[k] * off), h.n, m)); if (pr) b.quad(pr[0], pr[1], q[1], q[0]); q[2] = h1.p[this.w]; pr = q; } return this;
  }
}
