// Small mesh builder for props: every part goes into one buffer with vertex colour, atlas uv and a material byte
// quad (aMat), so a whole object is a single draw with a single shared material.
import * as THREE from 'three';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _nm = new THREE.Matrix3();
const cache = new Map();
const shape = (key, make) => { let g = cache.get(key); if (!g) cache.set(key, g = make()); return g; };

export class Geo {
  /** white: [u,v] of a white atlas texel used by untextured parts. */
  constructor(white = [0.001, 0.001]) { this.white = white; this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.i = []; this.stack = null; this.ao = 0; }
  get tris() { return this.i.length / 3; }
  /** Prefix transform for the parts added inside fn. */
  at(x, y, z, ry, fn, rx = 0, rz = 0, s = 1) {
    const prev = this.stack; const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s));
    this.stack = prev ? prev.clone().multiply(M) : M; fn(this); this.stack = prev; return this;
  }
  /** mat = [rough, metal, emissive, tintMask] 0..1; uv = [u0,v0,u1,v1] maps the part's own 0..1 uv into the atlas. */
  add(geom, x, y, z, color, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, mat = [0.6, 0, 0, 0], uv = null, shade = null } = {}) {
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz)); if (this.stack) _m.premultiply(this.stack);
    _nm.getNormalMatrix(_m); _c.set(color);
    const P = geom.attributes.position, N = geom.attributes.normal, U = geom.attributes.uv, base = this.p.length / 3;
    const flip = _m.determinant() < 0;
    for (let k = 0; k < P.count; k++) {
      _v.fromBufferAttribute(P, k).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z);
      let f = shade ? shade(_v.x, _v.y, _v.z) : 1; if (this.ao) f *= 1 - this.ao * Math.max(0, 1 - _v.y / 0.45) ** 1.5;
      _v.fromBufferAttribute(N, k).applyMatrix3(_nm).normalize(); this.n.push(_v.x, _v.y, _v.z);
      if (uv && U) this.u.push(uv[0] + (uv[2] - uv[0]) * U.getX(k), uv[3] + (uv[1] - uv[3]) * U.getY(k)); else this.u.push(this.white[0], this.white[1]);
      this.c.push(_c.r * f, _c.g * f, _c.b * f); this.m.push(mat[0], mat[1], mat[2], mat[3] || 0);
    }
    const I = geom.index; const n = I ? I.count : P.count;
    for (let k = 0; k < n; k += 3) { const a = I ? I.getX(k) : k, b = I ? I.getX(k + 1) : k + 1, c = I ? I.getX(k + 2) : k + 2; if (flip) this.i.push(base + a, base + c, base + b); else this.i.push(base + a, base + b, base + c); }
    return this;
  }
  /** centred box */
  box(w, h, d, x, y, z, color, o = {}) { return this.add(shape('box', () => new THREE.BoxGeometry(1, 1, 1)), x, y, z, color, { ...o, sx: w, sy: h, sz: d }); }
  /** box with chamfered vertical + top edges: catches highlights, 44 tris */
  cbox(w, h, d, x, y, z, color, o = {}) {
    const b = o.bevel ?? Math.min(w, h, d) * 0.12;
    const g = shape(`cb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${b.toFixed(3)}`, () => {
      const V = [], I = [], N = [], X = w / 2, Y = h / 2, Z = d / 2;
      const ring = (yy, ix) => [[-X + ix, -Z + b + ix], [-X + b + ix, -Z + ix], [X - b - ix, -Z + ix], [X - ix, -Z + b + ix], [X - ix, Z - b - ix], [X - b - ix, Z - ix], [-X + b + ix, Z - ix], [-X + ix, Z - b - ix]].map(([a, c]) => [a, yy, c]);
      const R = [ring(-Y, 0), ring(Y - b, 0), ring(Y, b)];
      const quad = (a, b2, c, d2) => { const s = V.length / 3; const u = new THREE.Vector3(...b2).sub(new THREE.Vector3(...a)), v = new THREE.Vector3(...d2).sub(new THREE.Vector3(...a)), n = u.cross(v).normalize(); for (const q of [a, b2, c, d2]) { V.push(...q); N.push(n.x, n.y, n.z); } I.push(s, s + 1, s + 2, s, s + 2, s + 3); };
      for (let k = 0; k < 2; k++) for (let j = 0; j < 8; j++) { const j2 = (j + 1) % 8; quad(R[k][j2], R[k][j], R[k + 1][j], R[k + 1][j2]); }
      const s = V.length / 3; for (const q of R[2]) { V.push(...q); N.push(0, 1, 0); } for (let j = 1; j < 7; j++) I.push(s, s + j + 1, s + j);
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g2.setIndex(I); return g2;
    });
    return this.add(g, x, y, z, color, o);
  }
  /** cylinder/cone standing on y */
  cyl(r0, r1, h, x, y, z, color, o = {}) { const seg = o.seg || 10, open = !!o.open; return this.add(shape(`c${(r1 / (r0 || 1e-6)).toFixed(3)},${seg},${open}`, () => { const g = new THREE.CylinderGeometry(r1 / (r0 || 1e-6), 1, 1, seg, 1, open); g.translate(0, 0.5, 0); return g; }), x, y, z, color, { ...o, sx: r0 || 1e-6, sy: h, sz: r0 || 1e-6 }); }
  sph(r, x, y, z, color, o = {}) { const a = o.seg || 10, b = o.rows || 7; return this.add(shape(`s${a},${b}`, () => new THREE.SphereGeometry(1, a, b)), x, y, z, color, { sx: r, sy: r * (o.squash || 1), sz: r, ...o }); }
  dome(r, h, x, y, z, color, o = {}) { const a = o.seg || 12; return this.add(shape(`d${a}`, () => new THREE.SphereGeometry(1, a, 4, 0, Math.PI * 2, 0, Math.PI / 2)), x, y, z, color, { ...o, sx: r, sy: h, sz: r }); }
  torus(r, t, x, y, z, color, o = {}) { const a = o.rad || 5, b = o.seg || 16; return this.add(shape(`t${(t / r).toFixed(3)},${a},${b}`, () => new THREE.TorusGeometry(1, t / r, a, b)), x, y, z, color, { sx: r, sy: r, sz: r, ...o }); }
  /** textured panel facing +z before rotation */
  panel(w, h, x, y, z, uv, o = {}) { return this.add(shape('pl', () => new THREE.PlaneGeometry(1, 1)), x, y, z, o.color || '#ffffff', { ...o, uv, sx: w, sy: h, sz: 1 }); }
  /** rod from a to b */
  rod(a, b, r, color, o = {}) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const prev = this.stack, M = new THREE.Matrix4().compose(A, q, new THREE.Vector3(1, 1, 1)); this.stack = prev ? prev.clone().multiply(M) : M;
    this.cyl(r, o.r1 ?? r, L, 0, 0, 0, color, { seg: 6, open: true, ...o }); this.stack = prev; return this;
  }
  /** tapered tube through points [[x,y,z,r]..] with smooth normals */
  tube(pts, color, o = {}) {
    const seg = o.seg || 7, base = this.p.length / 3, uv = o.uv, mat = o.mat || [0.6, 0, 0, 0]; _c.set(color); const n = pts.length;
    const T = new THREE.Vector3(), A = new THREE.Vector3(1, 0, 0), B = new THREE.Vector3(), P = new THREE.Vector3(), Nn = new THREE.Vector3(); let vlen = 0;
    for (let k = 0; k < n; k++) {
      const p = pts[k], a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      if (Math.abs(T.dot(A)) > 0.9) A.set(0, 0, 1); A.addScaledVector(T, -T.dot(A)).normalize(); B.crossVectors(T, A);
      if (k) vlen += Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1], p[2] - pts[k - 1][2]);
      for (let j = 0; j <= seg; j++) {
        const t = j / seg * Math.PI * 2, lump = o.lump ? 1 + o.lump * Math.sin(t * 3 + p[0] * 2 + p[1]) : 1; Nn.set(0, 0, 0).addScaledVector(A, Math.cos(t)).addScaledVector(B, Math.sin(t));
        P.set(p[0], p[1], p[2]).addScaledVector(Nn, p[3] * lump); let f = o.shade ? o.shade(P.x, P.y, P.z) : 1; const px = P.x, py = P.y, pz = P.z; void px; void pz;
        if (this.ao) f *= 1 - this.ao * Math.max(0, 1 - py / 0.45) ** 1.5; if (this.stack) { P.applyMatrix4(this.stack); Nn.transformDirection(this.stack); }
        this.p.push(P.x, P.y, P.z); this.n.push(Nn.x, Nn.y, Nn.z);
        const v = o.vrep ? tri(vlen / o.vrep) : k / (n - 1); if (uv) this.u.push(uv[0] + (uv[2] - uv[0]) * (o.uflip ? (j <= (seg >> 1) ? j / (seg >> 1) : (seg - j) / (seg - (seg >> 1))) : j / seg), uv[1] + (uv[3] - uv[1]) * v); else this.u.push(...this.white);
        this.c.push(_c.r * f, _c.g * f, _c.b * f); this.m.push(o.sway ? o.sway(py) : mat[0], mat[1], mat[2], mat[3] || 0);
        if (k && j) { const q = base + k * (seg + 1) + j; this.i.push(q, q - seg - 2, q - 1, q, q - seg - 1, q - seg - 2); }
      }
    }
    return this;
  }
  /** raw quad (4 corner points a,b,c,d counter-clockwise; uv corners tl..) used by foliage */
  quad(P, N, UV, C, M) {
    const s = this.p.length / 3; for (let k = 0; k < 4; k++) { this.p.push(...P[k]); this.n.push(...(Array.isArray(N[0]) ? N[k] : N)); this.u.push(...UV[k]); this.c.push(...(Array.isArray(C[0]) ? C[k] : C)); this.m.push(...(Array.isArray(M[0]) ? M[k] : M)); }
    this.i.push(s, s + 1, s + 2, s, s + 2, s + 3); return this;
  }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    const n8 = new Int8Array(this.n.length / 3 * 4); for (let k = 0, j = 0; k < this.n.length; k += 3, j += 4) { n8[j] = this.n[k] * 127; n8[j + 1] = this.n[k + 1] * 127; n8[j + 2] = this.n[k + 2] * 127; }
    g.setAttribute('normal', new THREE.BufferAttribute(n8, 4, true)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); const m8 = new Uint8Array(this.m.length); for (let k = 0; k < m8.length; k++) m8[k] = Math.max(0, Math.min(255, this.m[k] * 255)); g.setAttribute('aMat', new THREE.BufferAttribute(m8, 4, true));
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
const tri = (t) => { t = ((t % 2) + 2) % 2; return t > 1 ? 2 - t : t; };
