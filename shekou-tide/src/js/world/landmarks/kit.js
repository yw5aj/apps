// Modelling kit for the landmarks: a vertex-coloured geometry builder plus ONE procedural "uber" PBR material, so a whole
// landmark (paint, steel, teak, glazing, lamps…) costs a single draw call. All texture detail is computed in the shader from
// uv coordinates given in metres and is analytically anti-aliased.
import * as THREE from 'three';

/** Surface patterns understood by the uber shader. */
export const PAT = { plain: 0, glass: 1, planks: 2, tiles: 3, corrugated: 4, concrete: 5, hull: 6, cabins: 7, green: 8, stripes: 9, brick: 10, fins: 11, pavers: 12, screen: 13, shutter: 14, clear: 15, cork: 16 };

const C = new THREE.Color();
const colCache = new Map();
const lin = (hex) => { let c = colCache.get(hex); if (!c) { C.set(hex); colCache.set(hex, c = [C.r, C.g, C.b]); } return c; };   // sRGB hex → linear triple

/** A surface description: colour + physical response + pattern. `p` (0..1) is a per-surface pattern parameter / seed. */
export const mat = (hex, rough = 0.6, metal = 0, emis = 0, pat = 0, p = 0.5) => ({ c: lin(hex), rough, metal, emis, pat, p });

/** Named surfaces shared by every landmark, so the whole waterfront reads as one place. */
export const M = {
  white: mat('#f1efe8', 0.42), whiteHull: mat('#f0eee6', 0.36, 0, 0, PAT.hull), offWhite: mat('#dcd8cc', 0.6), cream: mat('#e9dcc0', 0.7),
  navy: mat('#17335c', 0.4), red: mat('#b3261c', 0.5), boot: mat('#7a2a20', 0.7, 0, 0, PAT.hull), teak: mat('#a9794e', 0.62, 0, 0, PAT.planks), teakDark: mat('#7d5434', 0.6, 0, 0, PAT.planks, 0.8),
  steel: mat('#b9bec2', 0.32, 0.85), dark: mat('#2b3036', 0.5, 0.3), black: mat('#15171a', 0.6), brass: mat('#c79a4a', 0.28, 0.9), galv: mat('#8f979c', 0.5, 0.6),
  concrete: mat('#b9b5ab', 0.85, 0, 0, PAT.concrete), concreteDark: mat('#8b8983', 0.9, 0, 0, PAT.concrete), pavers: mat('#c9bda9', 0.8, 0, 0, PAT.pavers), stone: mat('#d8cdb9', 0.75, 0, 0, PAT.pavers, 0.9),
  glass: mat('#5f7f8c', 0.06, 0.1, 0, PAT.glass, 0.5), glassDark: mat('#33454e', 0.05, 0.1, 0, PAT.glass, 0.35), glassWarm: mat('#6d7d80', 0.07, 0.1, 0, PAT.glass, 0.9),
  green: mat('#5c7d3a', 0.95, 0, 0, PAT.green), greenDark: mat('#3f6233', 0.95, 0, 0, PAT.green, 0.2), wood: mat('#8a5a34', 0.6, 0, 0, PAT.planks, 0.3),
  warm: mat('#ffce8a', 0.6, 0, 0.55), warmDim: mat('#ffc27a', 0.6, 0, 0.22), cool: mat('#dcebff', 0.6, 0, 0.5), redLamp: mat('#ff3020', 0.5, 0, 0.7), greenLamp: mat('#28ff7a', 0.5, 0, 0.7),
  rope: mat('#b7a27a', 0.95), rubber: mat('#1d1d1f', 0.9),
};
/** Derive a variant of a surface. */
export const vary = (m, o) => ({ ...m, ...o, c: o.hex ? lin(o.hex) : o.k ? m.c.map((v) => v * o.k) : m.c });

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _a = V(), _b = V(), _n = V(), _t = V();

/** Growable triangle soup with a transform; everything is written in local metres. */
export class Geo {
  constructor(lights = null) {
    this.n = 0; this.cap = 4096; this.alloc(this.cap); this.idx = [];
    this.m = new THREE.Matrix4(); this.nm = new THREE.Matrix3(); this.id = true; this.stack = []; this.lights = lights; this.ao = 1;
  }
  alloc(cap) {
    const grow = (A, k, old) => { const a = new A(cap * k); if (old) a.set(old); return a; };
    this.pos = grow(Float32Array, 3, this.pos); this.nor = grow(Float32Array, 3, this.nor); this.uv = grow(Float32Array, 2, this.uv);
    this.col = grow(Uint8Array, 4, this.col); this.mat = grow(Uint8Array, 4, this.mat); this.cap = cap;
  }
  /** Make a frame() the base transform of everything that follows. */
  setFrame(F) { this.m = F.m.clone(); this.nm.getNormalMatrix(this.m); this.id = false; this.flip = false; return this; }
  /** Run `fn` with an extra local transform. */
  at(x, y, z, yaw, fn, sx = 1, sy = 1, sz = 1, pitch = 0, roll = 0) {
    const old = this.m, oid = this.id; const L = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')), V(sx, sy, sz));
    this.m = old.clone().multiply(L); this.nm.getNormalMatrix(this.m); this.id = false; this.flip = this.m.determinant() < 0;
    fn(this); this.m = old; this.id = oid; this.nm.getNormalMatrix(this.m); this.flip = this.m.determinant() < 0; return this;
  }
  vert(x, y, z, nx, ny, nz, u, v, s, k = 1) {
    if (this.n >= this.cap) this.alloc(this.cap * 2); const i = this.n++;
    if (!this.id) { _a.set(x, y, z).applyMatrix4(this.m); x = _a.x; y = _a.y; z = _a.z; _n.set(nx, ny, nz).applyMatrix3(this.nm).normalize(); nx = _n.x; ny = _n.y; nz = _n.z; } if (!(nx * nx + ny * ny + nz * nz > 0.5)) { nx = 0; ny = 1; nz = 0; }
    const P = this.pos, N = this.nor, j = i * 3; P[j] = x; P[j + 1] = y; P[j + 2] = z; N[j] = nx; N[j + 1] = ny; N[j + 2] = nz; this.uv[i * 2] = u; this.uv[i * 2 + 1] = v;
    const c = this.col, q = i * 4, kk = k * this.ao; for (let e = 0; e < 3; e++) c[q + e] = Math.min(255, Math.sqrt(s.c[e] * kk) * 255); c[q + 3] = s.p * 255;   // colour stored as sqrt(linear) for precision
    const t = this.mat; t[q] = s.rough * 255; t[q + 1] = s.metal * 255; t[q + 2] = s.emis * 255; t[q + 3] = s.pat; return i;
  }
  tri(a, b, c) { if (this.flip) this.idx.push(a, c, b); else this.idx.push(a, b, c); }
  /** Quad a→b→c→d counter-clockwise seen from outside. uv in metres: u along ab, v along ad. */
  quad(a, b, c, d, s, u0 = 0, v0 = 0, k = 1) {
    _a.subVectors(b, a); const w = _a.length(); _b.subVectors(d, a); const h = _b.length(); _t.crossVectors(_a, _b); if (_t.lengthSq() < 1e-12) { _a.subVectors(c, b); _b.subVectors(d, b); _t.crossVectors(_a, _b); } _t.normalize();
    const nx = _t.x, ny = _t.y, nz = _t.z, i = this.vert(a.x, a.y, a.z, nx, ny, nz, u0, v0, s, k); this.vert(b.x, b.y, b.z, nx, ny, nz, u0 + w, v0, s, k); this.vert(c.x, c.y, c.z, nx, ny, nz, u0 + w, v0 + h, s, k); this.vert(d.x, d.y, d.z, nx, ny, nz, u0, v0 + h, s, k);
    this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3); return this;
  }
  /** Box by centre-x/z, base y. `o.skip` drops faces: any of 'tbnsew' (top, bottom, north -z, south +z, east +x, west -x). */
  box(x, y, z, w, h, d, s, o = {}) {
    if (o.yaw || o.pitch || o.roll) { const { yaw = 0, pitch = 0, roll = 0, ...r } = o; return this.at(x, y, z, yaw, () => this.box(0, 0, 0, w, h, d, s, r), 1, 1, 1, pitch, roll); }
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2, k = o.skip || '', top = o.top || s;
    const P = (a, b, c) => V(a, b, c);
    if (!k.includes('s')) this.quad(P(x0, y, z1), P(x1, y, z1), P(x1, y1, z1), P(x0, y1, z1), s);
    if (!k.includes('n')) this.quad(P(x1, y, z0), P(x0, y, z0), P(x0, y1, z0), P(x1, y1, z0), s);
    if (!k.includes('e')) this.quad(P(x1, y, z1), P(x1, y, z0), P(x1, y1, z0), P(x1, y1, z1), s);
    if (!k.includes('w')) this.quad(P(x0, y, z0), P(x0, y, z1), P(x0, y1, z1), P(x0, y1, z0), s);
    if (!k.includes('t')) this.quad(P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0), top);
    if (!k.includes('b')) this.quad(P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1), s, 0, 0, 0.7);
    return this;
  }
  /** Vertical cylinder / cone frustum. */
  cyl(x, y, z, r0, r1, h, seg, s, o = {}) {
    const a0 = o.a0 || 0, a1 = o.a1 ?? Math.PI * 2, closed = a1 - a0 > 6.28, base = this.n, sl = (r0 - r1) / h, inv = 1 / Math.hypot(1, sl), ez = o.ez || 1;
    for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg, c = Math.cos(a), q = Math.sin(a); for (let j = 0; j < 2; j++) { const r = j ? r1 : r0; this.vert(x + c * r, y + j * h, z + q * r * ez, c * inv, sl * inv, q * inv / ez, a * Math.max(r0, r1), j * h, s); } }
    for (let i = 0; i < seg; i++) { const b = base + i * 2; this.tri(b, b + 1, b + 3); this.tri(b, b + 3, b + 2); }
    const cap = (yy, r, up) => { const c = this.vert(x, yy, z, 0, up, 0, 0, 0, o.top || s), f = this.n; for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg; this.vert(x + Math.cos(a) * r, yy, z + Math.sin(a) * r * ez, 0, up, 0, Math.cos(a) * r, Math.sin(a) * r * ez, o.top || s, up < 0 ? 0.7 : 1); } for (let i = 0; i < seg; i++) up > 0 ? this.tri(c, f + i + 1, f + i) : this.tri(c, f + i, f + i + 1); };
    if (!o.open && r1 > 0.001) cap(y + h, r1, 1); if (o.bottom && r0 > 0.001) cap(y, r0, -1); void closed; return this;
  }
  /** Straight bar between two points (square or n-gon section). */
  bar(ax, ay, az, bx, by, bz, r, s, seg = 4) {
    if (this.lite && r < 0.15) return this; if (this.slim && r < 0.08) seg = 3; const d = V(bx - ax, by - ay, bz - az), L = d.length(); if (L < 1e-4) return this; d.divideScalar(L);
    const up = Math.abs(d.y) > 0.95 ? V(1, 0, 0) : V(0, 1, 0), e = V().crossVectors(up, d).normalize(), f = V().crossVectors(d, e), base = this.n, off = Math.PI / seg;
    for (let i = 0; i <= seg; i++) { const a = off + i / seg * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), nx = e.x * c + f.x * q, ny = e.y * c + f.y * q, nz = e.z * c + f.z * q; this.vert(ax + nx * r, ay + ny * r, az + nz * r, nx, ny, nz, a * r, 0, s); this.vert(bx + nx * r, by + ny * r, bz + nz * r, nx, ny, nz, a * r, L, s); }
    for (let i = 0; i < seg; i++) { const b = base + i * 2; this.tri(b, b + 3, b + 1); this.tri(b, b + 2, b + 3); } return this;
  }
  pipe(pts, r, s, seg = 4) { for (let i = 1; i < pts.length; i++) this.bar(...pts[i - 1], ...pts[i], r, s, seg); return this; }
  /** Grid surface from a function (i,j) → [x,y,z]; smooth normals; uv from arc length. `closed` in i. */
  grid(nu, nv, fn, s, o = {}) {
    const P = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(fn(i / nu, j / nv, i, j));
    const at = (i, j) => P[j * (nu + 1) + i], us = [], vs = [];
    for (let j = 0; j <= nv; j++) { let acc = 0; for (let i = 0; i <= nu; i++) { if (i) { const a = at(i - 1, j), b = at(i, j); acc += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); } us.push(acc); } }
    for (let i = 0; i <= nu; i++) { let acc = 0; for (let j = 0; j <= nv; j++) { if (j) { const a = at(i, j - 1), b = at(i, j); acc += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); } vs[j * (nu + 1) + i] = acc; } }
    const wrap = o.closed, sign = o.inside ? -1 : 1, W = nu + 1, nr = new Float32Array(W * (nv + 1) * 3);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const l = at(wrap && i === 0 ? nu - 1 : Math.max(0, i - 1), j), r = at(wrap && i === nu ? 1 : Math.min(nu, i + 1), j), d = at(i, Math.max(0, j - 1)), u = at(i, Math.min(nv, j + 1));
      const ax = r[0] - l[0], ay = r[1] - l[1], az = r[2] - l[2], bx = u[0] - d[0], by = u[1] - d[1], bz = u[2] - d[2], nx = (ay * bz - az * by) * sign, ny = (az * bx - ax * bz) * sign, nz = (ax * by - ay * bx) * sign, L = Math.hypot(nx, ny, nz), q = (j * W + i) * 3;
      if (L > 1e-9) { nr[q] = nx / L; nr[q + 1] = ny / L; nr[q + 2] = nz / L; }
    }
    for (let pass = 0; pass < 2; pass++) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { // poles and pinched ends borrow a neighbour's normal
      const q = (j * W + i) * 3; if (nr[q] || nr[q + 1] || nr[q + 2]) continue; for (const [a, b] of [[i, j + 1], [i, j - 1], [i + 1, j], [i - 1, j]]) { if (a < 0 || a > nu || b < 0 || b > nv) continue; const k = (b * W + a) * 3; if (nr[k] || nr[k + 1] || nr[k + 2]) { nr[q] = nr[k]; nr[q + 1] = nr[k + 1]; nr[q + 2] = nr[k + 2]; break; } } if (pass && !(nr[q] || nr[q + 1] || nr[q + 2])) nr[q + 1] = 1;
    }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = at(i, j), q = (j * W + i) * 3, sf = typeof s === 'function' ? s(i / nu, j / nv, p) : s; idx.push(this.vert(p[0], p[1], p[2], nr[q], nr[q + 1], nr[q + 2], o.uvw ? p[2] : us[j * W + i], o.uvw ? p[1] : vs[j * W + i], sf, o.k ? o.k(p) : 1)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = idx[j * (nu + 1) + i], b = a + 1, c = a + nu + 2, d = a + nu + 1; if (o.inside) { this.tri(a, c, b); this.tri(a, d, c); } else { this.tri(a, b, c); this.tri(a, c, d); } }
    return this;
  }
  /** Horizontal polygon face at height y; poly [[x,z]..] any winding. */
  face(poly, y, s, up = true, k = 1, holes = []) {
    const pts = poly.map(([x, z]) => new THREE.Vector2(x, z)), H = holes.map((h) => h.map(([x, z]) => new THREE.Vector2(x, z)));
    if (THREE.ShapeUtils.isClockWise(pts)) pts.reverse(); for (const h of H) if (!THREE.ShapeUtils.isClockWise(h)) h.reverse();
    const t = THREE.ShapeUtils.triangulateShape(pts, H), base = this.n, yy = typeof y === 'function' ? y : () => y;
    for (const p of [pts, ...H].flat()) this.vert(p.x, yy(p.x, p.y), p.y, 0, up ? 1 : -1, 0, p.x, p.y, s, k);
    for (const [a, b, c] of t) up ? this.tri(base + a, base + c, base + b) : this.tri(base + a, base + b, base + c); return this;
  }
  /** Walls round a polygon, uv.u continuous along the perimeter. */
  walls(poly, y0, y1, s, o = {}) {
    let P = poly; if (!o.open && area(poly) < 0) P = [...poly].reverse(); const n = P.length, f0 = typeof y0 === 'function' ? y0 : () => y0, f1 = typeof y1 === 'function' ? y1 : () => y1; let u = o.u0 || 0; // positive area = CCW seen from above with z down → outward = (dz,-dx)
    for (let i = 0; i < (o.open ? n - 1 : n); i++) {
      const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue; let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; const q = o.inside ? -1 : 1; nx *= q; nz *= q;
      const ya = f0(a[0], a[1]), yb = f0(b[0], b[1]), yA = f1(a[0], a[1]), yB = f1(b[0], b[1]); const sm = (o.smooth && normalAt(P, i, q)) || [nx, nz], sn = (o.smooth && normalAt(P, (i + 1) % n, q)) || [nx, nz];
      const i0 = this.vert(a[0], ya, a[1], sm[0], 0, sm[1], u, ya - (o.v0 || 0), s, o.k0 ?? 1); this.vert(b[0], yb, b[1], sn[0], 0, sn[1], u + L, yb - (o.v0 || 0), s, o.k0 ?? 1); this.vert(b[0], yB, b[1], sn[0], 0, sn[1], u + L, yB - (o.v0 || 0), s, o.k1 ?? 1); this.vert(a[0], yA, a[1], sm[0], 0, sm[1], u, yA - (o.v0 || 0), s, o.k1 ?? 1);
      if (o.inside) { this.tri(i0, i0 + 1, i0 + 2); this.tri(i0, i0 + 2, i0 + 3); } else { this.tri(i0, i0 + 2, i0 + 1); this.tri(i0, i0 + 3, i0 + 2); } u += L;
    } return this;
  }
  /** Extruded slab with side / top / underside surfaces. */
  prism(poly, y0, y1, side, top = side, bottom = null, o = {}) { this.walls(poly, y0, y1, side, { v0: y0, ...o }); if (top) this.face(poly, y1, top); if (bottom) this.face(poly, y0, bottom, false, 0.65); return this; }
  /** Railing following a 3-D polyline: posts, top rail and thin bars. */
  rail(pts, o = {}) {
    const h = o.h || 1.05, s = o.s || M.white, top = o.top || s, step = o.step || 1.6, n = o.bars ?? 3, r = o.r || 0.02;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (L < 0.05) continue; const k = Math.max(1, Math.round(L / step));
      this.bar(a[0], a[1] + h, a[2], b[0], b[1] + h, b[2], r * 1.7, top); for (let j = 1; j <= n; j++) { const f = j / (n + 1); this.bar(a[0], a[1] + h * f, a[2], b[0], b[1] + h * f, b[2], r * 0.6, s, 3); }
      for (let j = 0; j < k + (i === pts.length - 1 ? 1 : 0); j++) { const f = j / k; this.bar(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + h, a[2] + (b[2] - a[2]) * f, r, s); }
    } return this;
  }
  v3(x, y, z) { return new THREE.Vector3(x, y, z); }
  get tris() { return this.idx.length / 3; }
  build() {
    const g = new THREE.BufferGeometry(), n = this.n, at = (name, a, k, norm) => g.setAttribute(name, new THREE.BufferAttribute(a.slice(0, n * k), k, norm));
    at('position', this.pos, 3); at('normal', this.nor, 3); at('uv', this.uv, 2); at('aCol', this.col, 4, true); at('aMat', this.mat, 4, false);
    const w = new Uint8Array(n * 4); if (this.lights?.length) bakeWash(this.lights, this.pos, this.nor, n, w); g.setAttribute('aWash', new THREE.BufferAttribute(w, 4, true));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    this.pos = this.nor = this.uv = this.col = this.mat = null; return g;
  }
}
export const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; };
function normalAt(P, i, q) { const n = P.length, a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; let x = c[1] - a[1], z = -(c[0] - a[0]); const L = Math.hypot(x, z) || 1; void b; return [x / L * q, z / L * q]; }

/** Bake night-time floodlights into vertices: lights = [{p:[x,y,z], c:[r,g,b], r:range, d?:[x,y,z] cone axis}] in the geometry's own space. */
function bakeWash(lights, P, N, n, out) {
  for (let i = 0; i < n; i++) {
    let r = 0, g = 0, b = 0; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    for (const L of lights) {
      const dx = L.p[0] - x, dy = L.p[1] - y, dz = L.p[2] - z, d2 = dx * dx + dy * dy + dz * dz, R = L.r; if (d2 > R * R) continue; const d = Math.sqrt(d2) + 1e-3;
      const nl = (dx * nx + dy * ny + dz * nz) / d * 0.8 + 0.2; if (nl <= 0) continue; const f = (1 - d / R); const k = nl * f * f / (1 + d2 / (R * R * 0.08)) * 1.6; r += L.c[0] * k; g += L.c[1] * k; b += L.c[2] * k;
    }
    out[i * 4] = Math.min(255, Math.sqrt(Math.min(1, r)) * 255); out[i * 4 + 1] = Math.min(255, Math.sqrt(Math.min(1, g)) * 255); out[i * 4 + 2] = Math.min(255, Math.sqrt(Math.min(1, b)) * 255);
  }
}

const PATTERN_GLSL = /* glsl */`
varying vec4 vCol; varying vec4 vWash; varying vec3 vWP, vNw; varying vec2 vUvm; flat varying vec4 vMat; uniform float uNight, uTime, uWet, uPulse;
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y); }
// Coverage of a line of half-width w centred on every multiple of period p; fades to its mean when it gets sub-pixel.
float ln(float x,float p,float w,float fw){ float d=abs(fract(x/p+.5)-.5)*p; float a=1.-smoothstep(w-fw*.6,w+fw*.6,d); return mix(a, min(1.,2.*w/p), smoothstep(p*.35,p*.9,fw)); }
float bx(vec2 q,vec2 c,vec2 hs,vec2 fw){ vec2 d=abs(q-c)-hs; vec2 a=1.-smoothstep(-fw*.6,fw*.6,d); return a.x*a.y; }
struct Surf{ vec3 c; float rough; float metal; vec3 em; float bump; };
Surf surface(vec3 col,vec4 m,float p){
  Surf s; s.c=col; s.rough=m.x/255.; s.metal=m.y/255.; s.bump=0.; int id=int(m.w+.5); float e=m.z/255.; s.em=col*e*e*(id==0?14.:0.)*uNight; if(id==0&&e>0.) s.em*= .9+.35*uPulse;
  vec2 u=vUvm, fw=max(fwidth(u),vec2(1e-4)); float fm=max(fw.x,fw.y); float far=smoothstep(.25,1.4,fm);
  float g=vn(vWP.xz*.23+vWP.y*.31); 
  if(id==0){ s.c*=.94+.1*g; }
  else if(id==1){ // curtain wall: 1.5 m bays, 3.6 m floors, per-room lights
    vec2 cell=vec2(1.5,3.6), q=u/cell, i=floor(q), f=fract(q)*cell; float room=h12(floor(vec2(q.x/3.,q.y))+floor(p*91.)); float mull=max(ln(u.x,1.5,.035,fw.x), max(ln(u.y,3.6,.09,fw.y), ln(u.y-2.75,3.6,.03,fw.y)));
    float lit=step(room, .28+.5*p)*uNight; float blind=step(.72,h12(i+7.3)); float grad=mix(.45,1.15,f.y/3.6); vec3 lamp=mix(vec3(1.,.72,.42),vec3(.85,.93,1.),step(.62,h12(floor(vec2(q.x/3.,q.y))+3.1)));
    float spandrel=smoothstep(3.0,3.05,f.y)*(1.-far); s.c=mix(col*(.75+.5*h12(i+1.7)),col*.55,spandrel*.6); s.c=mix(s.c,vec3(.55,.57,.58)*.6,mull*.85); s.rough=mix(s.rough+.05*h12(i),.4,mull); s.metal=mix(s.metal,.6,mull);
    s.em=lamp*lit*(1.-mull)*(1.-spandrel*.8)*grad*mix(1.,.45,blind)*mix(1.25,.7,h12(i+9.));
    #ifdef LM_ROOMS
    vec3 Nw=vNw/max(length(vNw),1e-4); if(dot(Nw,cameraPosition-vWP)<0.) Nw=-Nw; float show=(1.-smoothstep(.06,.2,fm))*step(abs(Nw.y),.4)*(1.-mull)*(1.-spandrel);
    if(show>.01){ // rooms, shop floors and lobbies behind the glass, found by intersecting the view ray with a box
      vec3 Tw=normalize(vec3(Nw.z,0.,-Nw.x)), dX=dFdx(vWP), dY=dFdy(vWP); float sg=dot(dX,Tw)*dFdx(u.x)+dot(dY,Tw)*dFdy(u.x)<0.?-1.:1.; vec3 Vd=normalize(vWP-cameraPosition), d=vec3(dot(Vd,Tw)*sg,Vd.y,max(-dot(Vd,Nw),.06));
      bool street=vWP.y<5.; vec3 S=vec3(6.,3.6,street?6.5:5.); vec2 rid=vec2(floor(u.x/6.),i.y+floor(p*91.)); float h1=h12(rid+1.3),h2=h12(rid+8.7),h3=h12(rid*3.1+2.); vec2 rp=vec2(mod(u.x,6.),f.y);
      float tx=(d.x>0.?S.x-rp.x:rp.x)/(abs(d.x)+1e-4), ty=(d.y>0.?S.y-rp.y:rp.y)/(abs(d.y)+1e-4), tz=S.z/d.z, t=min(tz,min(tx,ty)); vec3 hp=vec3(rp,0.)+d*t;
      vec3 wall=h1<.4?vec3(.78,.74,.66):h1<.7?vec3(.62,.68,.68):vec3(.72,.55,.42), c; float glowUp=0.;
      if(t==ty){ if(d.y>0.){ c=vec3(.82); vec2 g2=fract(hp.xz/vec2(2.,1.6)); glowUp=step(abs(g2.x-.5),.32)*step(abs(g2.y-.5),.06); } else c=mix(vec3(.42,.3,.2),vec3(.5,.49,.46),step(.45,h2))*(.85+.2*h12(floor(hp.xz*vec2(5.,1.)))); }
      else { vec2 b=t==tz?hp.xy:hp.zy; c=wall; 
        if(street&&h3<.36){ // lobby: timber slats over a stone plinth, a lit cove and a round clock or logo
          float sl=step(.42,fract(b.x*5.)); c=mix(vec3(.46,.31,.19)*(.8+.35*h12(vec2(floor(b.x*5.),h2))),vec3(.13,.09,.06),1.-sl); c=mix(c,vec3(.66,.65,.62),step(b.y,.95)); glowUp+=.55*smoothstep(.16,0.,abs(b.y-2.9)); float cl=length(vec2(mod(b.x+h1*2.,6.)-3.,b.y-1.95)); c=mix(c,h2<.5?vec3(.85,.83,.78):vec3(.07,.4,.42),step(cl,.42)); }
        else if(street&&h3>.68){ float rw=floor(b.y/.42), it=h12(vec2(floor(b.x/.16),rw)+rid); float on=step(.25,b.y)*step(b.y,2.35)*step(.12,fract(b.x/1.5)); vec3 good=.18+.7*vec3(h12(vec2(it*91.,1.)),h12(vec2(it*37.,2.)),h12(vec2(it*53.,3.))); good=mix(vec3(dot(good,vec3(.33))),good,.55); c=mix(c,mix(vec3(.2,.17,.14),good,step(fract(b.y/.42),.3+.5*it)*step(.1,fract(b.x/.16))),on); }
        else { vec2 a=abs(vec2(mod(b.x,2.4)-1.2,b.y-1.75)); float fr=step(a.x,.62)*step(a.y,.46), inr=step(a.x,.56)*step(a.y,.4); c=mix(c,vec3(.12),fr); c=mix(c,mix(vec3(.75,.42,.25),vec3(.2,.42,.5),smoothstep(-.3,.4,b.y-1.75+.2*sin(b.x*5.+h2*9.))),inr); } c*=.82+.18*smoothstep(0.,1.2,b.y); }
      float tf=S.z*.42/d.z; if(tf<t){ vec3 q3=vec3(rp,0.)+d*tf; float w=1.5, k=floor(q3.x/w), r=h12(vec2(k,3.)+rid*7.), x=q3.x-(k+.5)*w; 
        if(r<.42){ if(q3.y<.78&&abs(x)<.62&&(q3.y>.7||abs(abs(x)-.55)<.04)) c=vec3(.3,.2,.13); else if(q3.y<1.02&&q3.y>.78&&abs(x+.2)<.17) c=vec3(h12(vec2(k,1.)),.4,.35)*.8; }
        else if(r<.6){ float y=q3.y; float bw=y<.82?.12:y<1.42?.2-.06*abs(y-1.2):y<1.5?.05:.1*sqrt(max(0.,1.-pow((y-1.62)/.13,2.))); if(abs(x)<bw&&y<1.75) c=y>1.5?vec3(.55,.4,.32):y<.82?vec3(.12,.13,.17):vec3(h12(vec2(k,5.)),h12(vec2(k,6.)),h12(vec2(k,7.)))*.6+.1; }
        else if(r<.75){ float y=q3.y; if(y<.4&&abs(x)<.2) c=vec3(.75,.73,.68); else if(y<1.7&&length(vec2(x*1.4,(y-1.05)*.8))<.42+.1*sin(x*23.+y*17.)) c=vec3(.08,.2,.07); } }
      float dep=1./(1.+.035*t*t); float on2=street?1.:step(h12(rid+17.),.28+.5*p); vec3 lampC=street?mix(vec3(1.,.8,.56),vec3(.95,.97,1.),step(.5,h2)):lamp;
      float lv=mix(street?.30:.16,on2*.95,uNight); vec3 inn=c*lampC*lv*dep+lampC*glowUp*mix(.6,1.6,uNight)*max(on2,.35*(1.-uNight)); 
      float cur=street?0.:step(.66,h12(vec2(i.x,i.y)+5.7)); inn=mix(inn,vec3(.7,.67,.6)*(.86+.14*sin(u.x*48.))*mix(.14,on2*.5,uNight),cur);
      s.em=mix(s.em,inn,show); s.c=mix(s.c,s.c*.25,show*(1.-cur)); s.rough=mix(s.rough,.05,show); }
    #endif
    }
  else if(id==2){ // laid boards
    float w=.12+.05*p, bi=floor(u.x/w), off=h12(vec2(bi,3.))*4.; float gap=max(ln(u.x,w,.006,fw.x),ln(u.y+off,3.2,.005,fw.y)); float t=h12(vec2(bi,floor((u.y+off)/3.2)));
    float grain=vn(vec2(u.x*60.,u.y*2.5)); s.c*=(.72+.42*t)*mix(1.,.86+.28*grain,1.-far); s.c*=1.-.6*gap*(1.-far*.7); s.c*=.9+.2*g; s.bump=-gap*.004; }
  else if(id==3){ // glazed ceramic tiles
    vec2 sz=vec2(.2,.1); float row=floor(u.y/sz.y); vec2 q=vec2(u.x+mod(row,2.)*.1*step(.5,p),u.y); float gr=max(ln(q.x,sz.x,.005,fw.x),ln(q.y,sz.y,.005,fw.y)); s.c=mix(s.c*(.86+.28*h12(floor(q/sz))),vec3(.62,.6,.55),gr*.9); s.rough=mix(.16,.8,gr); s.bump=-gr*.003; }
  else if(id==4){ // corrugated steel
    float a=abs(fract(u.x/.28)-.5)*2.; float r=smoothstep(.25,.6,a); r=mix(r,.5,smoothstep(.1,.25,fw.x)); s.c*=.72+.36*r; s.bump=r*.05; float rust=smoothstep(.62,.85,vn(u*vec2(.7,.35)+p*37.)); s.c=mix(s.c,vec3(.28,.12,.05),rust*.5); s.rough=mix(s.rough,.95,rust); }
  else if(id==5){ float j=max(ln(u.x,3.,.012,fw.x),ln(u.y,3.,.012,fw.y)); float st=vn(vec2(u.x*1.3,u.y*.12)); s.c*=(.84+.26*g)*(1.-.35*j)*(.9+.18*st); s.c*=.95+.1*vn(u*9.); s.bump=-j*.01; }
  else if(id==6){ // welded plating: soft seams, weeping stains, a little rust at the scuppers
    float j=max(ln(u.x,7.,.02,fw.x),ln(u.y,2.1,.02,fw.y)); float st=vn(vec2(u.x*2.2,u.y*.16)); float wp=smoothstep(.62,.95,st)*smoothstep(.3,.8,vn(u*vec2(.21,.3)+5.)); s.c*=1.-.1*j; s.c=mix(s.c,s.c*vec3(.86,.77,.64),wp*.45); s.c*=.95+.09*g; s.rough+=.12*wp+.06*vn(u*.8); s.bump=(vn(u*.32)-.5)*.03-j*.004; }
  else if(id==7){ // painted deckhouse with a regular band of framed cabin windows; v=0 at deck
    float pitch=1.7; float ci=floor(u.x/pitch); vec2 f=vec2(fract(u.x/pitch)*pitch-.85,u.y-1.55); float vis=1.-smoothstep(.4,1.1,fw.x); vec2 hs=vec2(.46,.42); float r=.13; vec2 d=abs(f)-hs+r; float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-r; float a=fm*.8+.002;
    float win=1.-smoothstep(-a,a,sd), frame=(1.-smoothstep(-a,a,sd-.07))-win; float seam=ln(u.x,5.1,.006,fw.x); s.c*=(.95+.08*g)*(1.-.08*seam); s.c=mix(s.c,vec3(.4,.33,.2),frame*.75); float rn=h12(vec2(ci,floor(p*77.))); vec3 gl=mix(vec3(.03,.05,.065),vec3(.3,.26,.2),step(.7,rn)*.5*step(0.,f.y+.1)); s.c=mix(s.c,gl,win); s.rough=mix(s.rough,.07,win); 
    s.em=vec3(1.,.7,.38)*win*uNight*step(rn,.78)*(.75+.5*rn)*1.15; s.bump=frame*.02-win*.02; }
  else if(id==8){ // planted roof / hedge
    float a=vn(u*1.1),b=vn(u*5.),c=vn(u*23.); s.c*=.45+.5*a+.4*b*(1.-far*.6)+.35*c*(1.-far); s.c=mix(s.c,s.c*vec3(1.5,1.15,.6),smoothstep(.6,.9,vn(u*.45+p*13.))*.5); s.bump=(b*.06+c*.03)*(1.-far);
    float nr=1.-smoothstep(.012,.045,fw.x), bl=vn(vec2(u.x*64.,u.y*21.))*vn(vec2(u.y*58.+7.,u.x*17.)), mow=smoothstep(.46,.54,abs(fract(u.x/5.2)-.5)*2.); s.c*=mix(1.,.5+1.7*bl,nr*.85)*(.93+.14*mow); s.bump+=bl*.02*nr; }   // blades and mowing stripes close by
  else if(id==9){ float k=step(.5,fract(u.x/.64)); float aa=clamp((abs(fract(u.x/.64*2.)-.5)-.5+fw.x*3.)/(fw.x*3.),0.,1.); k=mix(k,.5,max(aa*.0,smoothstep(.15,.5,fw.x))); s.c=mix(s.c,vec3(.86,.83,.74),k); s.em=s.c*uNight*e*.8; }
  else if(id==10){ vec2 sz=vec2(.24,.075); float row=floor(u.y/sz.y); vec2 q=vec2(u.x+mod(row,2.)*.12,u.y); float gr=max(ln(q.x,sz.x,.006,fw.x),ln(q.y,sz.y,.006,fw.y)); s.c=mix(s.c*(.65+.6*h12(floor(q/sz)+3.)),vec3(.5,.47,.42),gr*.8); s.bump=-gr*.006; }
  else if(id==11){ // horizontal fins over dark glass
    float per=.3+.5*p; float k=ln(u.y,per,per*.24,fw.y); vec3 gl=vec3(.05,.07,.08); s.em=vec3(1.,.76,.48)*(1.-k)*uNight*.5*step(.35,h12(floor(vec2(u.x/6.,u.y/3.6)))); s.c=mix(gl,s.c*(.93+.1*g),k); s.rough=mix(.12,s.rough,k); s.bump=k*.03; }
  else if(id==12){ vec2 sz=mix(vec2(.6,.3),vec2(1.2,.6),step(.7,p)); float row=floor(u.y/sz.y); vec2 q=vec2(u.x+mod(row,2.)*sz.x*.5,u.y); float gr=max(ln(q.x,sz.x,.006,fw.x),ln(q.y,sz.y,.006,fw.y)); s.c*=(.82+.3*h12(floor(q/sz)))*(1.-.4*gr*(1.-far)); s.c*=.88+.22*g; s.bump=-gr*.004; }
  else if(id==13){ // LED media wall: slow drifting original colour field
    vec2 q=u*vec2(.35,.5); float a=sin(q.x*2.+uTime*.7+sin(q.y*3.+uTime*.5)*1.4),b=sin(q.y*2.6-uTime*.9+q.x); vec3 k=.5+.5*cos(vec3(0.,2.1,4.2)+a*1.6+b+uTime*.25); float px=1.-.35*max(ln(u.x,.08,.01,fw.x),ln(u.y,.08,.01,fw.y)); s.c=vec3(.02); s.em=k*k*px*mix(.55,1.5,uNight)*(.7+uPulse*.6); s.rough=.3; }
  else if(id==14){ float k=ln(u.y,.11,.012,fw.y); s.c*=(1.-.45*k)*(.9+.15*g); s.bump=-k*.01; }
  else if(id==16){ s.c*=.8+.4*vn(u*40.); }
  // rain: darker, glossier on up-facing surfaces
  return s; }
vec3 bumpN(vec3 P,vec3 N,float h){ vec3 sx=dFdx(P),sy=dFdy(P); vec3 r1=cross(sy,N),r2=cross(N,sx); float det=dot(sx,r1); vec3 gr=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*N-gr); }
`;

/** Shared uniforms; re-pointed at the sky module's uniform objects when it exists. */
export const U = { uNight: { value: 0 }, uTime: { value: 0 }, uWet: { value: 0 }, uPulse: { value: 0 } };

export function makeUber({ instanced = false, transparent = false, side = THREE.FrontSide, rooms = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 1, envMapIntensity: 1, side, transparent, depthWrite: !transparent }); m.defines.SEE_THROUGH = m.defines.SEE_SLOPES = ''; m.defines.SEE_CLOTH = '( vMat.x > 200.0 && ( vMat.w < 0.5 || abs( vMat.w - 9.0 ) < 0.5 ) ? 1.0 : 0.0 )'; if (rooms) m.defines.LM_ROOMS = '';
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aCol, aMat, aWash; varying vec4 vCol; varying vec4 vWash; varying vec3 vWP, vNw; varying vec2 vUvm; flat varying vec4 vMat;${instanced ? ' attribute vec3 aTint;' : ''}`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>
 vCol=vec4(aCol.rgb*aCol.rgb,aCol.a); vWash=aWash*aWash; vMat=aMat; vUvm=uv; vec4 wpX=vec4(transformed,1.);
 ${instanced ? 'if(aCol.a>.985) vCol.rgb*=aTint; wpX=instanceMatrix*wpX;' : ''} vWP=(modelMatrix*wpX).xyz; vNw=mat3(modelMatrix)*normal;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + PATTERN_GLSL)
      .replace('#include <color_fragment>', 'Surf S=surface(vCol.rgb,vMat,vCol.a); diffuseColor.rgb=S.c;')
      .replace('#include <roughnessmap_fragment>', 'float upW=uWet*smoothstep(.4,.9,inverseTransformDirection(normalize(vNormal),viewMatrix).y); diffuseColor.rgb*=1.-.35*upW; float roughnessFactor=clamp(mix(S.rough,min(S.rough,.12),upW*.85),.04,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=S.metal;')
      .replace('#include <normal_fragment_maps>', 'if(S.bump!=0.) normal=bumpN(-vViewPosition,normal,S.bump);')
      .replace('#include <emissivemap_fragment>', 'vec3 wash=vWash.rgb*uNight*2.6; wash/=1.+.95*max(wash.r,max(wash.g,wash.b)); totalEmissiveRadiance=S.em+S.c*wash;')
      .replace('#include <opaque_fragment>', transparent ? 'if(int(vMat.w+.5)==15){ float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); diffuseColor.a=mix(.16,.75,fr); }\n#include <opaque_fragment>' : '#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `lm-uber-${instanced}-${transparent}-${rooms}`;
  return m;
}

/** Text / graphic sign atlas: call add() for every sign first, then quads can be emitted; `flush()` paints the canvas once. */
export class Signs {
  constructor(w = 2048, h = 1024) { this.w = w; this.h = h; this.x = 0; this.y = 0; this.row = 0; this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.g = this.cv.getContext('2d'); this.map = new Map(); this.pos = []; this.nor = []; this.uv = []; this.em = []; this.idx = []; }
  /** Reserve and paint a w×h pixel tile. draw(g,w,h) paints in tile space; returns the tile. */
  tile(key, w, h, draw) {
    const old = this.map.get(key); if (old) return old; const pad = 6;
    if (this.x + w + pad > this.w) { this.x = 0; this.y += this.row + pad; this.row = 0; } if (this.y + h > this.h) { console.warn('[landmarks] sign atlas full', key); return this.map.values().next().value; }
    const t = { u0: this.x / this.w, v0: 1 - (this.y + h) / this.h, u1: (this.x + w) / this.w, v1: 1 - this.y / this.h, w, h }; this.g.save(); this.g.translate(this.x, this.y); this.g.beginPath(); this.g.rect(0, 0, w, h); this.g.clip(); draw(this.g, w, h); this.g.restore();
    this.x += w + pad; this.row = Math.max(this.row, h); this.map.set(key, t); return t;
  }
  /** One-line text sign. o: {fg,bg,border,font,weight,round,h} */
  text(str, o = {}) {
    const H = o.h || 64, px = H * (o.fill || 0.66), font = `${o.weight || 700} ${px}px ${o.font || FONT}`; this.g.font = font; const sp = (o.space || 0) * px, W = o.w || Math.ceil(this.g.measureText(str).width + sp * (str.length - 1) + H * (o.padX ?? 0.6));
    return this.tile(`t:${str}:${JSON.stringify(o)}`, W, H, (g) => {
      if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(0, 0, W, H, (o.round || 0) * H); g.fill(); } if (o.border) { g.strokeStyle = o.border; g.lineWidth = H * 0.05; g.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9); }
      g.font = font; g.fillStyle = o.fg || '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; let x = (W - g.measureText(str).width - sp * (str.length - 1)) / 2; for (const ch of str) { g.fillText(ch, x, H * 0.53); x += g.measureText(ch).width + sp; }
    });
  }
  /** Vertical text. */
  textV(str, o = {}) {
    const W = o.wpx || 64, px = W * 0.72, H = Math.ceil(px * 1.12 * str.length + W * 0.3);
    return this.tile(`v:${str}:${JSON.stringify(o)}`, W, H, (g) => { if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } if (o.border) { g.strokeStyle = o.border; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8); } g.font = `${o.weight || 700} ${px}px ${o.font || FONT}`; g.fillStyle = o.fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...str].forEach((c, i) => g.fillText(c, W / 2, W * 0.15 + px * 1.12 * (i + 0.5))); });
  }
  /** Emit a quad: centre (x,y,z), facing yaw (normal = (sin,0,cos)), size w×h metres. em = night glow, day = always-on share. */
  put(t, x, y, z, yaw, w, h, o = {}) {
    const s = Math.sin(yaw), c = Math.cos(yaw), em = o.em ?? 1, day = o.day ?? 0.0, tilt = o.tilt || 0, st = Math.sin(tilt), ct = Math.cos(tilt);
    const P = [[-w / 2, -h / 2, t.u0, t.v0], [w / 2, -h / 2, t.u1, t.v0], [w / 2, h / 2, t.u1, t.v1], [-w / 2, h / 2, t.u0, t.v1]], i = this.pos.length / 3;
    const m = o.m; for (const [a, b, u, v] of P) { let p = [x + a * c - b * st * s, y + b * ct, z - a * s - b * st * c], n = [s * ct, -st, c * ct]; if (m) { const q = V(...p).applyMatrix4(m); p = [q.x, q.y, q.z]; const k = V(...n).transformDirection(m); n = [k.x, k.y, k.z]; } this.pos.push(...p); this.nor.push(...n); this.uv.push(u, v); this.em.push(em, day); }
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); return this;
  }
  /** Flat quad lying on the ground / a deck. */
  decal(t, x, y, z, yaw, w, h, o = {}) { return this.put(t, x, y, z, yaw, w, h, { ...o, tilt: -Math.PI / 2 }); }
  take() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('aEm', new THREE.Float32BufferAttribute(this.em, 2)); g.setIndex(this.idx); g.computeBoundingSphere(); this.pos = []; this.nor = []; this.uv = []; this.em = []; this.idx = []; return g; }
  material() {
    const tex = new THREE.CanvasTexture(this.cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.defines.SEE_THROUGH = '';
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aEm; varying vec2 vEm;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvEm=aEm;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vEm; uniform float uNight;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=diffuseColor.rgb*(vEm.x*uNight*1.9+vEm.y);'); };
    m.customProgramCacheKey = () => 'lm-sign'; this.tex = tex; return m;
  }
}
export const FONT = '"PingFang SC","Noto Sans CJK SC","Noto Sans SC","Microsoft YaHei","WenQuanYi Zen Hei",sans-serif';

/** All small lamps of the waterfront in one additive draw call. add(x,y,z,'#hex',size m, blink phase or -1). */
export class Glows {
  constructor() { this.p = []; this.c = []; this.s = []; }
  add(x, y, z, hex = '#ffc37a', size = 0.5, blink = -1) { const c = lin(hex); this.p.push(x, y, z); this.c.push(c[0], c[1], c[2]); this.s.push(size, blink); return this; }
  /** Catenary festoon between two points: lamps every `step` metres. Returns the points for the cable. */
  festoon(a, b, sag, step, hex, size = 0.4) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / step)), pts = []; for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; pts.push(p); const h = Array.isArray(hex) ? hex[i % hex.length] : hex; if (i && i < n) this.add(p[0], p[1] - 0.08, p[2], h, size); } return pts; }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(this.s, 2)); g.computeBoundingSphere();
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uH: { value: 540 } },
      vertexShader: 'attribute vec3 aC; attribute vec2 aS; uniform float uH,uNight,uTime,uPulse; varying vec3 vC; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; float s=aS.x*projectionMatrix[1][1]*uH*.5/max(.1,-mv.z); float k=min(1.,s/2.2); gl_PointSize=min(64.,max(s,2.2)); float b=aS.y<0.?1.:step(.5,fract(uTime*.5+aS.y)); if(aS.x<.6) b*=1.+uPulse*.8; vC=aC*k*k*b*uNight*exp(-.00045*-mv.z)*2.6; }',
      fragmentShader: 'varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-d); a=a*a*a*.55+smoothstep(.34,.12,d); gl_FragColor=vec4(vC*a,1.); }' });
    const m = new THREE.Points(g, this.mat); m.name = 'landmark-lamps'; m.renderOrder = 5; return m;
  }
}

/** Walkable surfaces above the terrain. Each: {poly, y | yAt(x,z), ramps, tag}. */
export class Decks {
  constructor() { this.list = []; this.grid = new Map(); }
  add(poly, y, o = {}) {
    const p = { poly, y: typeof y === 'number' ? y : o.y ?? y(poly[0][0], poly[0][1]), yAt: typeof y === 'function' ? y : null, ramps: o.ramps || [], tag: o.tag || 'deck', surface: o.surface || 'wood', holes: o.holes || null }; let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const [x, z] of poly) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } Object.assign(p, { minX: a, maxX: b, minZ: c, maxZ: d }); this.list.push(p);
    for (let i = Math.floor(a / 16); i <= Math.floor(b / 16); i++) for (let j = Math.floor(c / 16); j <= Math.floor(d / 16); j++) { const k = i * 4096 + j; let l = this.grid.get(k); if (!l) this.grid.set(k, l = []); l.push(p); } return p;
  }
  /** Sloped walk / stair from a (height ya) to b (height yb), width w. */
  ramp(a, ya, b, yb, w, o = {}) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L * w / 2, nz = dx / L * w / 2, r = { a, b, ya, yb, w };
    const p = this.add([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], (x, z) => { const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L))); return ya + (yb - ya) * t; }, { y: Math.max(ya, yb), ramps: [r], tag: 'ramp', ...o }); return p;
  }
  /** Highest surface not above yHint + step; null when there is none here. */
  height(x, z, yHint = 0, step = 0.75) {
    const l = this.grid.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)); if (!l) return null; let best = null;
    for (let i = 0; i < l.length; i++) { const p = l[i]; if (x < p.minX || x > p.maxX || z < p.minZ || z > p.maxZ || !inside(x, z, p.poly)) continue; if (p.holes && inside(x, z, p.holes)) continue; const y = p.yAt ? p.yAt(x, z) : p.y; if (y <= yHint + step && (best === null || y > best)) best = y; } return best;
  }
}
export function inside(x, z, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

/** Local frame helper: maps local (x,z) with yaw to world. */
export const frame = (cx, cz, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw); const f = (x, z) => [cx + x * c + z * s, cz - x * s + z * c]; f.inv = (X, Z) => { const dx = X - cx, dz = Z - cz; return [dx * c - dz * s, dx * s + dz * c]; }; f.yaw = yaw; f.cx = cx; f.cz = cz; f.poly = (p) => p.map(([x, z]) => f(x, z)); f.m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, 0, cz); return f; };
/** Minimum-area oriented rectangle of a polygon → {cx,cz,yaw (long axis = forward), len, wid}. */
export function obb(poly) {
  let best = null; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, z] of poly) { const u = x * ux + z * uz, v = -x * uz + z * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) { const uc = (u0 + u1) / 2, vc = (v0 + v1) / 2; const long = u1 - u0 >= v1 - v0; best = { A, cx: uc * ux - vc * uz, cz: uc * uz + vc * ux, yaw: long ? Math.atan2(ux, uz) : Math.atan2(-uz, ux), len: Math.max(u1 - u0, v1 - v0), wid: Math.min(u1 - u0, v1 - v0) }; } } return best;
}
/** Offset a polygon inwards (positive d) by moving edges; fine for the convex-ish shapes used here. */
export function inset(poly, d) {
  const P = area(poly) < 0 ? [...poly].reverse() : poly, n = P.length, out = []; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; const e = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; }; const m = e(a, b), k = e(b, c); let x = m[0] + k[0], z = m[1] + k[1]; const q = 1 + m[0] * k[0] + m[1] * k[1]; const s = d / Math.max(0.35, q); out.push([b[0] + x * s, b[1] + z * s]); } return out;
}
