// Shared geometry helpers (owner: BUILDINGS). Everything returns plain THREE.BufferGeometry with position / normal / uv, UVs in metres.
import * as THREE from 'three';

/** Key of the static-geometry chunk that contains (x, z). */
export const chunkKey = (x, z, size = 160) => `${Math.floor(x / size)}_${Math.floor(z / size)}`;

/** Signed area of [[x,z]..]; positive = counter-clockwise when x points right and z points up the page. */
export function polyArea(p) { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; }

/** Copy of the polygon wound so that walking a→b keeps the outside of the building in front of you left→right (outward normal = (-dz, dx)/L). */
export function orient(p) { const q = polyArea(p) > 0 ? [...p].reverse() : [...p]; return q; }

export function polyCentroid(p) {
  let x = 0, z = 0, a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const c = p[j][0] * p[i][1] - p[i][0] * p[j][1]; a += c; x += (p[j][0] + p[i][0]) * c; z += (p[j][1] + p[i][1]) * c; }
  if (Math.abs(a) < 1e-6) return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
  return [x / (3 * a), z / (3 * a)];
}

/** Drop duplicate and collinear points. */
export function cleanPoly(p, eps = 0.05) {
  let q = p.filter((a, i) => { const b = p[(i + p.length - 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > eps; });
  q = q.filter((b, i) => {
    const a = q[(i + q.length - 1) % q.length], c = q[(i + 1) % q.length]; const ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1];
    return Math.abs(ux * vz - uz * vx) > 0.004 * Math.hypot(ux, uz) * Math.hypot(vx, vz) || ux * vx + uz * vz < 0;
  });
  return q.length >= 3 ? q : p;
}

/** Minimum-area oriented box: {cx,cz,yaw,hx,hz,ux,uz} – (ux,uz) is the long axis, hx its half length, hz the half depth. */
export function polyOBB(p) {
  let best = null;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const [x, z] of p) { const u = x * ux + z * uz, v = -x * uz + z * ux; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    const A = (u1 - u0) * (v1 - v0);
    if (!best || A < best.A) best = { A, ux, uz, u0, u1, v0, v1 };
  }
  if (!best) return { cx: p[0][0], cz: p[0][1], yaw: 0, hx: 1, hz: 1, ux: 1, uz: 0 };
  let { ux, uz, u0, u1, v0, v1 } = best; const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, cx = cu * ux - cv * uz, cz = cu * uz + cv * ux; let hx = (u1 - u0) / 2, hz = (v1 - v0) / 2;
  if (hz > hx) { [hx, hz] = [hz, hx]; [ux, uz] = [-uz, ux]; }
  return { cx, cz, yaw: Math.atan2(ux, uz), hx, hz, ux, uz };
}

/** Miter offset. d > 0 shrinks. Works for either winding; returns null when the polygon collapses. */
export function insetPoly(p, d) {
  const s = polyArea(p) > 0 ? 1 : -1, n = p.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n]; const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n1x = -(b[1] - a[1]) / l1 * s, n1z = (b[0] - a[0]) / l1 * s, n2x = -(c[1] - b[1]) / l2 * s, n2z = (c[0] - b[0]) / l2 * s;
    let mx = n1x + n2x, mz = n1z + n2z; const k = 1 + n1x * n2x + n1z * n2z; if (k < 0.12) { mx = n1x; mz = n1z; } else { const q = 1 / Math.max(k, 0.3); mx *= q; mz *= q; }
    out.push([b[0] + mx * d, b[1] + mz * d]);
  }
  if (d > 0) { const A = polyArea(out) * s; if (A < Math.abs(polyArea(p)) * 0.05) return null; for (let i = 0; i < n; i++) { const b = p[i], c = p[(i + 1) % n], q = out[i], r = out[(i + 1) % n]; if ((c[0] - b[0]) * (r[0] - q[0]) + (c[1] - b[1]) * (r[1] - q[1]) < 0) return null; } }
  return out;
}

/** Round convex corners of a polygon: returns [[x,z]..] with `seg` points per corner. */
export function roundPoly(p, r, seg = 4) {
  const n = p.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, l1 * 0.45, l2 * 0.45);
    const p0 = [b[0] + (a[0] - b[0]) / l1 * q, b[1] + (a[1] - b[1]) / l1 * q], p1 = [b[0] + (c[0] - b[0]) / l2 * q, b[1] + (c[1] - b[1]) / l2 * q];
    for (let k = 0; k <= seg; k++) { const t = k / seg, u = 1 - t; out.push([u * u * p0[0] + 2 * u * t * b[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * b[1] + t * t * p1[1]]); }
  }
  return out;
}

/** Triangulate [[x,z]..] (plus optional holes). Returns {pts, idx}; triangles face +y. */
export function triangulate(poly, holes = []) {
  const V = (q) => q.map(([x, z]) => new THREE.Vector2(x, z)); const c = V(poly), h = holes.map(V); if (THREE.ShapeUtils.isClockWise(c)) c.reverse(); for (const q of h) if (!THREE.ShapeUtils.isClockWise(q)) q.reverse();
  const f = THREE.ShapeUtils.triangulateShape(c, h), pts = [...c, ...h.flat()].map((v) => [v.x, v.y]), idx = [];
  for (const [a, b, d] of f) idx.push(a, d, b);                                  // ccw in (x,z) faces -y, so flip
  return { pts, idx };
}

const geom = (pos, nor, uv, idx) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
};

/** Prism from a footprint. opts: {y0=0, top=true, bottom=false, sides=true, uv=1 (uv units per metre), holes, smooth=false} */
export function extrudePoly(poly, h, { y0 = 0, top = true, bottom = false, sides = true, uv = 1, holes = [], smooth = false } = {}) {
  const pos = [], nor = [], uvs = [], idx = [], y1 = y0 + h;
  const ring = (p, hole) => {
    let q = orient(p); if (hole) q = q.reverse(); const n = q.length; let run = 0;
    const N = q.map((a, i) => { const b = q[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L, L]; });
    for (let i = 0; i < n; i++) {
      const a = q[i], b = q[(i + 1) % n], [nx, nz, L] = N[i], P = N[(i + n - 1) % n], Q = N[(i + 1) % n], o = pos.length / 3; let na = [nx, nz], nb = [nx, nz];
      if (smooth) { if (nx * P[0] + nz * P[1] > 0.6) na = [nx + P[0], nz + P[1]]; if (nx * Q[0] + nz * Q[1] > 0.6) nb = [nx + Q[0], nz + Q[1]]; for (const v of [na, nb]) { const l = Math.hypot(v[0], v[1]); v[0] /= l; v[1] /= l; } }
      pos.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]); nor.push(na[0], 0, na[1], nb[0], 0, nb[1], nb[0], 0, nb[1], na[0], 0, na[1]);
      uvs.push(run * uv, y0 * uv, (run + L) * uv, y0 * uv, (run + L) * uv, y1 * uv, run * uv, y1 * uv); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); run += L;
    }
  };
  if (sides) { ring(poly, false); for (const q of holes) ring(q, true); }
  if (top || bottom) {
    const t = triangulate(poly, holes);
    for (const [on, y, s] of [[top, y1, 1], [bottom, y0, -1]]) { if (!on) continue; const o = pos.length / 3; for (const [x, z] of t.pts) { pos.push(x, y, z); nor.push(0, s, 0); uvs.push(x * uv, z * uv); } for (let i = 0; i < t.idx.length; i += 3) s > 0 ? idx.push(o + t.idx[i], o + t.idx[i + 1], o + t.idx[i + 2]) : idx.push(o + t.idx[i], o + t.idx[i + 2], o + t.idx[i + 1]); }
  }
  return geom(pos, nor, uvs, idx);
}

/** Box w×h×d whose base centre sits at (x,y,z), rotated by yaw, UVs in metres so textures never stretch. */
export function boxGeo(w, h, d, { x = 0, y = 0, z = 0, yaw = 0, uv = 1 } = {}) {
  const g = new THREE.BoxGeometry(w, h, d), t = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < 24; i++) t.setXY(i, t.getX(i) * dims[i >> 2][0] * uv, t.getY(i) * dims[i >> 2][1] * uv);
  g.translate(0, h / 2, 0); if (yaw) g.rotateY(yaw); g.translate(x, y, z); g.clearGroups(); return g;
}

/**
 * Merge many pieces into one geometry per material.
 * list: [{geometry, material, matrix?}] or Meshes. Returns [{geometry, material}], ready for `new THREE.Mesh(...)`.
 * Attributes missing from some pieces are filled with zeros (white for `color`).
 */
export function mergeByMaterial(list) {
  const groups = new Map(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const it of list) {
    if (it.isObject3D) it.updateMatrixWorld(); const geometry = it.geometry, material = it.material, matrix = it.matrixWorld || (it.isObject3D ? it.matrix : it.matrix) || null;
    if (!geometry) continue; if (!groups.has(material)) groups.set(material, []); groups.get(material).push({ geometry, matrix });
  }
  const out = [];
  for (const [material, items] of groups) {
    const names = new Map(); let nv = 0, ni = 0;
    for (const { geometry: g } of items) { for (const k in g.attributes) if (!names.has(k)) names.set(k, g.attributes[k].itemSize); nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const res = new THREE.BufferGeometry(), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), arrays = {};
    for (const [k, s] of names) { arrays[k] = new Float32Array(nv * s); if (k === 'color') arrays[k].fill(1); }
    let vo = 0, io = 0;
    for (const { geometry: g, matrix } of items) {
      const cnt = g.attributes.position.count, flip = matrix && matrix.determinant() < 0; if (matrix) n3.getNormalMatrix(matrix);
      for (const [k, s] of names) {
        const a = g.attributes[k]; if (!a) continue; const dst = arrays[k];
        if (matrix && (k === 'position' || k === 'normal')) { for (let i = 0; i < cnt; i++) { v.fromBufferAttribute(a, i); if (k === 'position') v.applyMatrix4(matrix); else v.applyMatrix3(n3).normalize(); dst[(vo + i) * 3] = v.x; dst[(vo + i) * 3 + 1] = v.y; dst[(vo + i) * 3 + 2] = v.z; } }
        else for (let i = 0; i < cnt; i++) for (let c = 0; c < s; c++) dst[(vo + i) * s + c] = a.getComponent(i, c);
      }
      const m = g.index ? g.index.count : cnt;
      for (let i = 0; i < m; i += 3) { const A = g.index ? g.index.getX(i) : i, B = g.index ? g.index.getX(i + 1) : i + 1, C = g.index ? g.index.getX(i + 2) : i + 2; idx[io++] = vo + A; idx[io++] = vo + (flip ? C : B); idx[io++] = vo + (flip ? B : C); }
      vo += cnt;
    }
    for (const [k, s] of names) res.setAttribute(k, new THREE.BufferAttribute(arrays[k], s));
    res.setIndex(new THREE.BufferAttribute(idx, 1)); res.computeBoundingSphere(); res.computeBoundingBox(); out.push({ geometry: res, material });
  }
  return out;
}

/** Growable typed vertex buffer for hand-written builders. spec: {name:[itemSize, TypedArray, normalized?]}; `position` must exist. */
export class GeoBuf {
  constructor(spec, cap = 1024) { this.spec = spec; this.names = Object.keys(spec); this.cap = cap; this.icap = cap * 2; this.n = 0; this.ni = 0; this.a = {}; for (const k of this.names) this.a[k] = new spec[k][1](cap * spec[k][0]); this.idx = new Uint32Array(this.icap); }
  need(nv, ni) {
    if (this.n + nv > this.cap) { while (this.n + nv > this.cap) this.cap *= 2; for (const k of this.names) { const b = new this.spec[k][1](this.cap * this.spec[k][0]); b.set(this.a[k]); this.a[k] = b; } }
    if (this.ni + ni > this.icap) { while (this.ni + ni > this.icap) this.icap *= 2; const b = new Uint32Array(this.icap); b.set(this.idx); this.idx = b; }
  }
  get tris() { return this.ni / 3; }
  /** Sphere round the bounding box: one pass over the raw numbers, ten times cheaper than computeBoundingSphere on a big chunk. */
  sphere() {
    const P = this.a.position; let a = Infinity, b = Infinity, c = Infinity, d = -Infinity, e = -Infinity, f = -Infinity;
    for (let i = 0, n = this.n * 3; i < n; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y; if (z < c) c = z; if (z > f) f = z; }
    return new THREE.Sphere(new THREE.Vector3((a + d) / 2, (b + e) / 2, (c + f) / 2), Math.hypot(d - a, e - b, f - c) / 2);
  }
  toGeometry() {
    const g = new THREE.BufferGeometry(); for (const k of this.names) { const [s, , norm] = this.spec[k]; g.setAttribute(k, new THREE.BufferAttribute(this.a[k].slice(0, this.n * s), s, !!norm)); }
    g.setIndex(new THREE.BufferAttribute(this.n > 65535 ? this.idx.slice(0, this.ni) : new Uint16Array(this.idx.subarray(0, this.ni)), 1)); g.boundingSphere = this.sphere(); return g;
  }
}
