// Mesh builder for people: smooth lofted grids with skin weights, palette slots and fabric layers.
import * as THREE from 'three';
import { B } from './char_rig.js';
const { sin, cos, sqrt, abs, max, min, PI, hypot } = Math;
export const TAU = PI * 2;
export const mix = (a, b, t) => a + (b - a) * t;
export const sat = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
export const sm = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));

/** Palette slots; every person has its own row of colours. */
export const S = { skin: 0, lip: 1, hair: 2, top: 3, top2: 4, bottom: 5, shoe: 6, shoe2: 7, inner: 8, outer: 9, bag: 10, bag2: 11, iris: 12, white: 13, black: 14, metal: 15, sock: 16, hat: 17, hat2: 18, glow: 19, extra: 20 };
export const NS = 21;
/** Fabric layers in the pattern array texture. EYE and FACE are painted by the shader. */
export const L = { plain: 0, skin: 1, cotton: 2, denim: 3, knit: 4, floral: 5, stripe: 6, check: 7, nylon: 8, leather: 9, hair: 10, mesh: 11, dots: 12, wave: 13, straw: 14, reflect: 15, EYE: 30, FACE: 31 };

const pt = { x: 0, y: 0, z: 0, u: 0, v: 0, ao: 1, blush: 0, mix: 0, b: [0, 0, 0, 0], w: [1, 0, 0, 0] };
/** Growable vertex/index soup with grid lofting. */
export class MeshBuilder {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.si = []; this.sw = []; this.mat = []; this.fx = []; this.idx = []; this.n = 0; }
  /**
   * (nu × nv) quad patch. fn(u, v, p, i, j) fills p{x,y,z,u,v,ao,blush,mix,b[4],w[4]}. opt: wrapU, slot, slot2, layer, pat (use texture mask), flip, w(p).
   * Vertices on seams and poles share normals, so lofts look smooth all round.
   */
  grid(nu, nv, fn, o = {}) {
    const base = this.n, slot = o.slot ?? 0, slot2 = o.slot2 ?? slot, layer = o.layer ?? 0, rough = o.rough ?? 0, W = nu + 1; const nx = new Float64Array(W * (nv + 1) * 3), P = new Float64Array(W * (nv + 1) * 3);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      pt.ao = 1; pt.blush = 0; pt.mix = 0; pt.u = i / nu; pt.v = j / nv; pt.w[0] = 1; pt.w[1] = pt.w[2] = pt.w[3] = 0; pt.b[0] = pt.b[1] = pt.b[2] = pt.b[3] = o.bone ?? 0;
      fn(i / nu, j / nv, pt, i, j); if (o.w) o.w(pt); const k = (j * W + i) * 3; P[k] = pt.x; P[k + 1] = pt.y; P[k + 2] = pt.z;
      this.pos.push(pt.x, pt.y, pt.z); this.uv.push(pt.u, pt.v); this.si.push(pt.b[0], pt.b[1], pt.b[2], pt.b[3]); const s = pt.w[0] + pt.w[1] + pt.w[2] + pt.w[3] || 1; this.sw.push(Math.round(pt.w[0] / s * 255), Math.round(pt.w[1] / s * 255), Math.round(pt.w[2] / s * 255), Math.round(pt.w[3] / s * 255));
      this.mat.push(slot, slot2, layer, o.pat ? 255 : Math.round(sat(pt.mix) * 250)); this.fx.push(sat(pt.ao) * 255, sat(pt.blush) * 255, sat(0.5 + rough) * 255, 0); this.n++;
    }
    const face = (a, b, c) => {
      const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; if (x * x + y * y + z * z < 1e-18) return; for (const e of [a, b, c]) { nx[e * 3] += x; nx[e * 3 + 1] += y; nx[e * 3 + 2] += z; } this.idx.push(base + a, base + b, base + c);
    };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (o.skip?.(i, j)) continue; const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (o.flip) { face(a, c, b); face(b, c, d); } else { face(a, b, c); face(b, d, c); } }
    const join = (a, b) => { for (let t = 0; t < 3; t++) { const s = nx[a * 3 + t] + nx[b * 3 + t]; nx[a * 3 + t] = nx[b * 3 + t] = s; } };
    if (o.wrapU) for (let j = 0; j <= nv; j++) join(j * W, j * W + nu);
    for (const [flag, j] of [[o.pole0, 0], [o.pole1, nv]]) if (flag) { let x = 0, y = 0, z = 0; for (let i = 0; i <= nu; i++) { const k = (j * W + i) * 3; x += nx[k]; y += nx[k + 1]; z += nx[k + 2]; } for (let i = 0; i <= nu; i++) { const k = (j * W + i) * 3; nx[k] = x; nx[k + 1] = y; nx[k + 2] = z; } }
    if (o.weld) for (const [a, b] of o.weld) join(a, b);
    for (let k = 0; k < nx.length; k += 3) { const m = hypot(nx[k], nx[k + 1], nx[k + 2]) || 1; this.nor.push(nx[k] / m * 127, nx[k + 1] / m * 127, nx[k + 2] / m * 127, 0); }
    return base;
  }
  /** Round tube through centre points: pts [[x,y,z,r,rz?]..], optional flat axis. */
  tube(pts, nu, nv, o = {}) {
    const f = (t) => curve(pts, t), e = 1e-3; let px = o.up?.[0] ?? 0, py = o.up?.[1] ?? 0, pz = o.up?.[2] ?? 1;
    const frames = []; for (let j = 0; j <= nv; j++) { const t = j / nv, a = [...f(max(0, t - e))], b = f(min(1, t + e)); let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const m = hypot(dx, dy, dz) || 1; dx /= m; dy /= m; dz /= m; let k = px * dx + py * dy + pz * dz; px -= dx * k; py -= dy * k; pz -= dz * k; k = hypot(px, py, pz) || 1; px /= k; py /= k; pz /= k; frames.push([dx, dy, dz, px, py, pz, py * dz - pz * dy, pz * dx - px * dz, px * dy - py * dx]); }
    return this.grid(nu, nv, (u, v, p, i, j) => { const c = f(v), F = frames[j], a = u * TAU, capk = o.round ? sqrt(max(0, 1 - ((abs(v - 0.5) * 2) ** o.round))) : 1, r = c[3] * capk, r2 = (c[4] ?? c[3]) * capk, x = cos(a) * r, y = sin(a) * r2; p.x = c[0] + F[6] * x + F[3] * y; p.y = c[1] + F[7] * x + F[4] * y; p.z = c[2] + F[8] * x + F[5] * y; p.u = u * (o.ru ?? 1); p.v = v * (o.rv ?? 1); o.fn?.(u, v, p); }, { wrapU: true, pole0: !!o.round, pole1: !!o.round, ...o });
  }
  /** Ellipsoid patch, optional rotation about x (tilt) and partial range. */
  ball(cx, cy, cz, rx, ry, rz, nu, nv, o = {}) {
    const t = o.tilt ?? 0, ct = cos(t), st = sin(t);
    return this.grid(nu, nv, (u, v, p) => { const a = u * TAU, f = mix(o.v0 ?? 0, o.v1 ?? 1, v) * PI, s = sin(f), x = sin(a) * s * rx, y = cos(f) * ry, z = cos(a) * s * rz; p.x = cx + x; p.y = cy + y * ct - z * st; p.z = cz + y * st + z * ct; p.u = u * (o.ru ?? 1); p.v = v * (o.rv ?? 1); o.fn?.(u, v, p); }, { wrapU: true, pole0: (o.v0 ?? 0) === 0, pole1: (o.v1 ?? 1) === 1, flip: true, ...o });
  }
  /** Rounded box, axis aligned with yaw/pitch, corners softened by a superellipsoid. */
  box(cx, cy, cz, hx, hy, hz, o = {}) {
    const n = o.n ?? 0.28, nu = o.nu ?? 16, nv = o.nv ?? 8, pw = (v) => Math.sign(v) * abs(v) ** n, ry = o.yaw ?? 0, rx = o.pitch ?? 0, rz = o.roll ?? 0, cY = cos(ry), sY = sin(ry), cX = cos(rx), sX = sin(rx), cZ = cos(rz), sZ = sin(rz);
    return this.grid(nu, nv, (u, v, p) => { const a = (u + 0.5 / nu) * TAU, f = (v < 0.001 ? 0 : v > 0.999 ? 1 : v) * PI, s = pw(sin(f)); let x = pw(sin(a)) * s * hx, y = pw(cos(f)) * hy, z = pw(cos(a)) * s * hz; o.warp?.(x, y, z, p); if (o.warp) { x = p.x; y = p.y; z = p.z; }
      let t = x * cZ - y * sZ; y = x * sZ + y * cZ; x = t; t = y * cX - z * sX; z = y * sX + z * cX; y = t; t = x * cY + z * sY; z = -x * sY + z * cY; x = t; p.x = cx + x; p.y = cy + y; p.z = cz + z; p.u = u * (o.ru ?? 1); p.v = v * (o.rv ?? 1); o.fn?.(u, v, p); }, { wrapU: true, pole0: true, pole1: true, flip: true, ...o });
  }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.nor), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2));
    g.setAttribute('aSi', new THREE.BufferAttribute(new Uint8Array(this.si), 4)); g.setAttribute('aSw', new THREE.BufferAttribute(new Uint8Array(this.sw), 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(new Uint8Array(this.mat), 4)); g.setAttribute('aFx', new THREE.BufferAttribute(new Uint8Array(this.fx), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.idx), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.7); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, -0.4, -1), new THREE.Vector3(1, 2.4, 1)); return g;
  }
}
/** Catmull-Rom through rows of numbers; t 0..1 over the whole list (uniform), result reused. */
const cv = [0, 0, 0, 0, 0, 0, 0, 0];
export function curve(pts, t) {
  const n = pts.length - 1, f = min(n - 1e-6, max(0, t * n)), i = Math.floor(f), s = f - i, a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(n, i + 2)]; cv.length = b.length;
  for (let k = 0; k < b.length; k++) cv[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s * s * s);
  return cv;
}
/** Smooth lookup in a table [[key, a, b, ..]..] sorted by key (ascending); monotone cubic, result array reused per call site. */
export function table(rows, key, out) {
  const n = rows.length; if (key <= rows[0][0]) { for (let k = 1; k < rows[0].length; k++) out[k - 1] = rows[0][k]; return out; } if (key >= rows[n - 1][0]) { for (let k = 1; k < rows[0].length; k++) out[k - 1] = rows[n - 1][k]; return out; }
  let i = 0; while (rows[i + 1][0] < key) i++; const a = rows[max(0, i - 1)], b = rows[i], c = rows[i + 1], d = rows[min(n - 1, i + 2)], h = c[0] - b[0], s = (key - b[0]) / h, s2 = s * s, s3 = s2 * s;
  for (let k = 1; k < b.length; k++) { const m0 = i > 0 ? (c[k] - a[k]) / (c[0] - a[0]) * h : (c[k] - b[k]), m1 = i < n - 2 ? (d[k] - b[k]) / (d[0] - b[0]) * h : (c[k] - b[k]); out[k - 1] = (2 * s3 - 3 * s2 + 1) * b[k] + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * c[k] + (s3 - s2) * m1; }
  return out;
}
// ---- skin weights ---------------------------------------------------------------------------------------------------------------
const set2 = (p, a, b, t) => { p.b[0] = a; p.b[1] = b; p.b[2] = p.b[3] = a; p.w[0] = 1 - t; p.w[1] = t; p.w[2] = p.w[3] = 0; };
export const torsoW = (sk) => (p) => {
  const y = p.y, r = sk.rest, sp = r[B.spine * 3 + 1], ch = r[B.chest * 3 + 1], nk = r[B.neck * 3 + 1], hd = r[B.head * 3 + 1], k = sk.k;
  if (y < sp + 0.03 * k) set2(p, B.hips, B.spine, sm(sp - 0.06 * k, sp + 0.03 * k, y)); else if (y < ch + 0.05 * k) set2(p, B.spine, B.chest, sm(ch - 0.05 * k, ch + 0.05 * k, y)); else if (y < nk + 0.02 * k) set2(p, B.chest, B.neck, sm(nk - 0.05 * k, nk + 0.02 * k, y) * sm(0.13 * k, 0.07 * k, abs(p.x))); else set2(p, B.neck, B.head, sm(hd - 0.03 * k, hd + 0.03 * k, y));
  const sh = sat((abs(p.x) - sk.sh * 0.5) / (sk.sh * 0.6)) * sm(sk.shY - 0.09 * k, sk.shY + 0.02 * k, y) * 0.55; if (sh > 0) { p.b[2] = p.x > 0 ? B.clavL : B.clavR; p.w[0] *= 1 - sh; p.w[1] *= 1 - sh; p.w[2] = sh; }
  // hems below the hip joint are pushed along by the thighs, so a leg swinging back does not cut through the jacket
  const th = 0.8 * sm(sk.hipY + 0.08 * k, sk.hipY - 0.05 * k, y); if (th > 0) { const l = sm(-0.11 * k, 0.11 * k, p.x); p.b[2] = B.thighL; p.b[3] = B.thighR; p.w[0] *= 1 - th; p.w[1] *= 1 - th; p.w[2] = th * l; p.w[3] = th * (1 - l); }
};
/** Leg weights by height; near the crotch the pelvis takes over so shorts and trousers bend cleanly. */
export const legW = (sk, side) => { const th = side > 0 ? B.thighL : B.thighR; return (p) => { const y = p.y, k = sk.k, kn = sk.kneeY, an = sk.ankY, hy = sk.hipY; if (y > kn + 0.09 * k) set2(p, th, B.hips, sm(hy - 0.05 * k, hy + 0.08 * k, y)); else if (y > (kn + an) / 2) set2(p, th + 1, th, sm(kn - 0.055 * k, kn + 0.055 * k, y)); else set2(p, th + 2, th + 1, sm(an - 0.03 * k, an + 0.05 * k, y)); }; };
/** Arm weights from the distance s along the bind arm (0 shoulder → ua+fa wrist). */
export const armW = (sk, side) => { const a = side > 0 ? B.armL : B.armR, cl = side > 0 ? B.clavL : B.clavR, k = sk.k; return (p, s) => { if (s < 0.09 * k) { const t = sm(-0.05 * k, 0.045 * k, s); set2(p, cl, a, t); } else if (s < sk.ua + 0.1 * k) set2(p, a, a + 1, sm(sk.ua - 0.045 * k, sk.ua + 0.045 * k, s)); else set2(p, a + 1, a + 2, sm(sk.ua + sk.fa - 0.025 * k, sk.ua + sk.fa + 0.02 * k, s)); }; };
export { set2 };
