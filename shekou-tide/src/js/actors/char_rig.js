// Bone rig shared by every person: skeleton proportions, a flat "control vector" that clips write, and the solver that turns it
// into skinning matrices (forward kinematics for the spine, two-bone IK for legs, FK/IK mix for arms).
// Bind pose: facing +z, legs straight down, arms in an A-pose. All bind rotations are identity, so skin = R, t = p - R*bind.
const NAMES = ['hips', 'spine', 'chest', 'neck', 'head', 'jaw', 'lids', 'brows', 'eyeL', 'eyeR',
  'clavL', 'armL', 'foreL', 'handL', 'finL', 'clavR', 'armR', 'foreR', 'handR', 'finR',
  'thighL', 'shinL', 'footL', 'toeL', 'thighR', 'shinR', 'footR', 'toeR', 'hair', 'coat', 'propR', 'propL', 'propHead', 'tips'];
export const B = Object.fromEntries(NAMES.map((n, i) => [n, i]));
export const NB = NAMES.length, ROW = NB * 3;                                       // texels per skeleton (3 vec4 = one 3×4 matrix)
export const A_POSE = 0.66;                                                         // bind arm angle away from straight down

// ---- control vector ---------------------------------------------------------------------------------------------------------
const CN = ['hx', 'hy', 'hz', 'hrx', 'hry', 'hrz', 'srx', 'sry', 'srz', 'crx', 'cry', 'crz', 'nrx', 'nry', 'nrz', 'drx', 'dry', 'drz',
  'Lx', 'Ly', 'Lz', 'Lp', 'Lw', 'Lk', 'Lt', 'Rx', 'Ry', 'Rz', 'Rp', 'Rw', 'Rk', 'Rt', 'legLocal',
  'lap', 'laa', 'lat', 'laf', 'lpr', 'lwx', 'lwz', 'lcl', 'lgr', 'liw', 'lix', 'liy', 'liz', 'lie',
  'rap', 'raa', 'rat', 'raf', 'rpr', 'rwx', 'rwz', 'rcl', 'rgr', 'riw', 'rix', 'riy', 'riz', 'rie', 'jaw', 'brow', 'squint', 'smile'];
/** Indices into the control vector. h* hips, s* spine, c* chest, n* neck, d* head; L/R feet (x,y,z,pitch,yaw,knee-out,toe); la.. and ra.. arms. */
export const C = Object.fromEntries(CN.map((n, i) => [n, i]));
export const NC = CN.length;
export const LEG = 7, ARM = 14;                                                      // strides between the left and right blocks

const { sin, cos, sqrt, max, min, abs, PI, atan2, acos } = Math;

/** Trunk fraction → fraction of hip-to-skull height; the upper trunk is stretched so the neck stays short. */
export const warpF = (f) => f < 0.5 ? f : 0.5 + (f - 0.5) * 1.13;
export const unwarpF = (f) => f < 0.5 ? f : 0.5 + (f - 0.5) / 1.13;
const SH = 0.965;                                                                     // shoulder joint as a share of the nominal shoulder: wide enough for the arm to hang beside the ribs
/** Build bone rest positions from body proportions (metres). */
export function makeSkeleton(p = {}) {
  const h = p.h ?? 1.72, k = h / 1.72, kid = p.kid ?? 0, sh = (p.shoulder ?? 0.168) * SH * k, hip = (p.hip ?? 0.09) * k;
  const legs = (p.legs ?? 1) * (1 - 0.06 * kid), hs = (p.headScale ?? 1) * 1.13 * (kid ? 1 : k ** 0.6);
  const hipY = 0.915 * k * legs, kneeY = 0.49 * k * legs, ankY = 0.085 * k * (1 + kid * 0.15), top = h;
  const headH = 0.236 * hs, headY = top - headH * 0.87;                               // `head` bone sits at the skull base
  const tor = headY - hipY, r = new Float64Array(NB * 3), set = (b, x, y, z) => { r[b * 3] = x; r[b * 3 + 1] = y; r[b * 3 + 2] = z; };
  const y = (f) => hipY + tor * warpF(f), clY = y(0.80), shY = y(0.742), arm = (p.arms ?? 1) * k * (1 - 0.05 * kid), ua = 0.272 * arm, fa = 0.238 * arm, hl = 0.088 * k;
  set(B.hips, 0, hipY + 0.02 * k, 0); set(B.spine, 0, y(0.19), -0.005 * k); set(B.chest, 0, y(0.43), -0.01 * k); set(B.neck, 0, y(0.86), -0.022 * k); set(B.head, 0, headY, -0.008 * k);
  set(B.hair, 0, headY + headH * 0.5, -0.09 * hs); set(B.coat, 0, y(0.05), -0.08 * k); set(B.propHead, 0, headY, 0);
  const s = sin(A_POSE), c = cos(A_POSE);
  for (const [side, g] of [['L', 1], ['R', -1]]) {
    set(B['clav' + side], g * 0.022 * k, clY, 0.0); set(B['arm' + side], g * sh, shY, -0.012 * k);
    const e = [g * (sh + s * ua), shY - c * ua], w = [e[0] + g * s * fa, e[1] - c * fa], f = [w[0] + g * s * hl, w[1] - c * hl], m = [w[0] + g * s * hl * 0.86, w[1] - c * hl * 0.86];
    set(B['fore' + side], e[0], e[1], -0.012 * k); set(B['hand' + side], w[0], w[1], -0.012 * k); set(B['fin' + side], f[0], f[1], -0.012 * k); set(B['prop' + side], m[0], m[1], -0.012 * k);
    set(B['thigh' + side], g * hip, hipY, 0); set(B['shin' + side], g * hip, kneeY, 0); set(B['foot' + side], g * hip, ankY, -0.012 * k); set(B['toe' + side], g * hip, 0.025 * k, 0.118 * k);
  }
  return { rest: r, k, h, sh, hip, hipY, kneeY, ankY, headY, headH, hs, kid, ua, fa, hl, clY, shY, L1: hipY - kneeY, L2: sqrt((kneeY - ankY) ** 2 + (0.012 * k) ** 2), y, ball: 0.118 * k + 0.012 * k, heel: 0.05 * k, sex: p.sex ?? 'm' };
}

// ---- quaternion helpers on flat arrays ----------------------------------------------------------------------------------------
const Q = new Float64Array(4), Q2 = new Float64Array(4), Q3 = new Float64Array(4), V = new Float64Array(3);
function eulerQ(o, x, y, z) {                                                          // YXZ order: yaw, then pitch, then roll
  const cx = cos(x / 2), sx = sin(x / 2), cy = cos(y / 2), sy = sin(y / 2), cz = cos(z / 2), sz = sin(z / 2);
  o[0] = sx * cy * cz + cx * sy * sz; o[1] = cx * sy * cz - sx * cy * sz; o[2] = cx * cy * sz - sx * sy * cz; o[3] = cx * cy * cz + sx * sy * sz; return o;
}
function mulQ(o, oi, a, ai, b, bi) {
  const ax = a[ai], ay = a[ai + 1], az = a[ai + 2], aw = a[ai + 3], bx = b[bi], by = b[bi + 1], bz = b[bi + 2], bw = b[bi + 3];
  o[oi] = aw * bx + ax * bw + ay * bz - az * by; o[oi + 1] = aw * by - ax * bz + ay * bw + az * bx; o[oi + 2] = aw * bz + ax * by - ay * bx + az * bw; o[oi + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
function rotV(o, q, i, x, y, z) {
  const qx = q[i], qy = q[i + 1], qz = q[i + 2], qw = q[i + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
  o[0] = x + qw * tx + qy * tz - qz * ty; o[1] = y + qw * ty + qz * tx - qx * tz; o[2] = z + qw * tz + qx * ty - qy * tx; return o;
}
/** Quaternion of the limb frame whose -Y runs along d and whose Z is f made perpendicular to d. */
function limbQ(o, dx, dy, dz, fx, fy, fz) {
  const k = fx * dx + fy * dy + fz * dz; fx -= dx * k; fy -= dy * k; fz -= dz * k; let L = sqrt(fx * fx + fy * fy + fz * fz); if (L < 1e-6) { fx = 0; fy = -dz; fz = dy; L = sqrt(fy * fy + fz * fz) || 1; } fx /= L; fy /= L; fz /= L;
  const yx = -dx, yy = -dy, yz = -dz, xx = yy * fz - yz * fy, xy = yz * fx - yx * fz, xz = yx * fy - yy * fx;       // x = y × z
  const t = xx + yy + fz;
  if (t > 0) { const s = sqrt(t + 1) * 2; o[3] = s / 4; o[0] = (yz - fy) / s; o[1] = (fx - xz) / s; o[2] = (xy - yx) / s; }
  else if (xx > yy && xx > fz) { const s = sqrt(1 + xx - yy - fz) * 2; o[3] = (yz - fy) / s; o[0] = s / 4; o[1] = (yx + xy) / s; o[2] = (fx + xz) / s; }
  else if (yy > fz) { const s = sqrt(1 + yy - xx - fz) * 2; o[3] = (fx - xz) / s; o[0] = (yx + xy) / s; o[1] = s / 4; o[2] = (fy + yz) / s; }
  else { const s = sqrt(1 + fz - xx - yy) * 2; o[3] = (xy - yx) / s; o[0] = (fx + xz) / s; o[1] = (fy + yz) / s; o[2] = s / 4; }
  return o;
}
const N = new Float64Array(3), LEGS = [B.thighL, B.thighR], soft = (d) => d > 0.006 ? d : d < -0.006 ? 0 : (d + 0.006) * (d + 0.006) / 0.024;
const invV = (o, q, i, x, y, z) => { const qx = -q[i], qy = -q[i + 1], qz = -q[i + 2], qw = q[i + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x); o[0] = x + qw * tx + qy * tz - qz * ty; o[1] = y + qw * ty + qz * tx - qx * tz; o[2] = z + qw * tz + qx * ty - qy * tx; };
const conj = (q) => { q[0] = -q[0]; q[1] = -q[1]; q[2] = -q[2]; return q; };
const BINDL = conj(limbQ(new Float64Array(4), sin(A_POSE), -cos(A_POSE), 0, 0, 0, 1)), BINDR = conj(limbQ(new Float64Array(4), -sin(A_POSE), -cos(A_POSE), 0, 0, 0, 1));
const HALF = new Float64Array(4), D1 = new Float64Array(3), F1 = new Float64Array(3), D2 = new Float64Array(3), F2 = new Float64Array(3), T = new Float64Array(3), P = new Float64Array(3);

/** Per-person solver state. `face` = {blink, gazeX, gazeY, lookYaw, lookPitch}; `scale[b]` hides (0) or breathes (≈1.02) a bone. */
export class Rig {
  constructor(sk) { this.sk = sk; this.q = new Float64Array(NB * 4); this.p = new Float64Array(NB * 3); this.scale = new Float64Array(NB).fill(1); this.scale[B.propL] = this.scale[B.propR] = this.scale[B.propHead] = 1; this.c = new Float32Array(NC); this.hairX = 0; this.hairZ = 0; this.coatX = 0; this.blink = 0; this.gazeX = 0; this.gazeY = 0; this.lookY = 0; this.lookP = 0; this.uprightR = 0; this.uprightL = 0; this.breath = 0; }
  _child(b, par, x, y, z) {                                                            // position + rotation of bone b under par with local euler
    const r = this.sk.rest, p = this.p, q = this.q, i = b * 3, j = par * 3; rotV(V, q, par * 4, r[i] - r[j], r[i + 1] - r[j + 1], r[i + 2] - r[j + 2]);
    p[i] = p[j] + V[0]; p[i + 1] = p[j + 1] + V[1]; p[i + 2] = p[j + 2] + V[2];
    if (x || y || z) { eulerQ(Q, x, y, z); mulQ(q, b * 4, q, par * 4, Q, 0); } else { const a = b * 4, c = par * 4; q[a] = q[c]; q[a + 1] = q[c + 1]; q[a + 2] = q[c + 2]; q[a + 3] = q[c + 3]; }
  }
  solve(c = this.c) {
    const sk = this.sk, r = sk.rest, p = this.p, q = this.q, k = sk.k;
    p[0] = c[C.hx]; p[1] = r[1] + c[C.hy]; p[2] = c[C.hz]; eulerQ(Q, c[C.hrx], c[C.hry], c[C.hrz]); q[0] = Q[0]; q[1] = Q[1]; q[2] = Q[2]; q[3] = Q[3];
    this._child(B.spine, B.hips, c[C.srx], c[C.sry], c[C.srz]); this._child(B.chest, B.spine, c[C.crx] - this.breath * 0.012, c[C.cry], c[C.crz]);
    const ly = this.lookY, lp = this.lookP;
    this._child(B.neck, B.chest, c[C.nrx] + lp * 0.35, c[C.nry] + ly * 0.4, c[C.nrz]); this._child(B.head, B.neck, c[C.drx] + lp * 0.55, c[C.dry] + ly * 0.5, c[C.drz]);
    const bl = max(this.blink, c[C.squint]); this._child(B.jaw, B.head, c[C.jaw] * 0.3, 0, 0); this._eye(bl);
    this._child(B.hair, B.head, this.hairX, 0, this.hairZ); this._child(B.tips, B.hair, this.hairX * 1.2, 0, this.hairZ * 1.3); this._child(B.coat, B.hips, this.coatX, 0, 0); this._child(B.propHead, B.head, 0, 0, 0);
    this._leg(B.thighL, C.Lx, 1, c); this._leg(B.thighR, C.Rx, -1, c); this._arm(B.clavL, C.lap, 1, c, B.propL, this.uprightL); this._arm(B.clavR, C.rap, -1, c, B.propR, this.uprightR);
    return k;
  }
  _eye(bl) {                                                                            // lids/brows/eyes: pivots live in rest[], filled by the head builder
    const c = this.c; this._child(B.lids, B.head, bl, 0, 0); this._child(B.brows, B.head, 0, 0, 0);
    const o = c[C.brow] * 0.006 * this.sk.hs; if (o) { rotV(V, this.q, B.head * 4, 0, o, 0); const i = B.brows * 3; this.p[i] += V[0]; this.p[i + 1] += V[1]; this.p[i + 2] += V[2]; }
    this._child(B.eyeL, B.head, this.gazeY, this.gazeX, 0); this._child(B.eyeR, B.head, this.gazeY, this.gazeX, 0);
  }
  _leg(b, ci, g, c) {
    const sk = this.sk, p = this.p, q = this.q, loc = c[C.legLocal], i = b * 3; this._child(b, B.hips, 0, 0, 0);
    const jx = p[i], jy = p[i + 1], jz = p[i + 2]; let tx = c[ci], ty = c[ci + 1], tz = c[ci + 2];
    if (loc > 0) { rotV(V, q, 0, tx - g * sk.hip, ty - sk.hipY, tz); tx += (jx + V[0] - tx) * loc; ty += (jy + V[1] - ty) * loc; tz += (jz + V[2] - tz) * loc; }
    let dx = tx - jx, dy = ty - jy, dz = tz - jz, L = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const L1 = sk.L1, L2 = sk.L2, mx = (L1 + L2) * 0.9985, mn = abs(L1 - L2) + 0.05;
    dx /= L; dy /= L; dz /= L; L = max(mn, min(mx, L)); tx = jx + dx * L; ty = jy + dy * L; tz = jz + dz * L;
    const kn = c[ci + 4] * 0.75 + g * c[ci + 5]; rotV(P, q, 0, sin(kn), 0, cos(kn)); if (loc < 1 && c[C.hrx] > 0) { /* bending forward must not tip the knee pole into the ground */ const yy = P[1] * loc; const m = sqrt(P[0] * P[0] + P[2] * P[2] + yy * yy) || 1; P[0] /= m; P[2] /= m; P[1] = yy / m; }
    let e = P[0] * dx + P[1] * dy + P[2] * dz, px = P[0] - dx * e, py = P[1] - dy * e, pz = P[2] - dz * e, m = sqrt(px * px + py * py + pz * pz); if (m < 1e-4) { px = 0; py = -dz; pz = dy; m = sqrt(py * py + pz * pz) || 1; } px /= m; py /= m; pz /= m;
    const ca = max(-1, min(1, (L1 * L1 + L * L - L2 * L2) / (2 * L1 * L))), sa = sqrt(1 - ca * ca), ux = dx * ca + px * sa, uy = dy * ca + py * sa, uz = dz * ca + pz * sa;
    limbQ(Q, ux, uy, uz, px, py, pz); q.set(Q, b * 4); const kx = jx + ux * L1, ky = jy + uy * L1, kz = jz + uz * L1, a = i + 3; p[a] = kx; p[a + 1] = ky; p[a + 2] = kz;
    limbQ(Q, (tx - kx) / L2, (ty - ky) / L2, (tz - kz) / L2, px, py, pz); q.set(Q, (b + 1) * 4); p[a + 3] = tx; p[a + 4] = ty; p[a + 5] = tz;
    eulerQ(Q2, c[ci + 3], c[ci + 4], 0); if (loc > 0) { mulQ(Q3, 0, q, 0, Q2, 0); nlerp(Q2, Q3, loc); } q.set(Q2, (b + 2) * 4); this._child(b + 3, b + 2, c[ci + 6], 0, 0);
  }
  _arm(b, ci, g, c, prop, upright) {
    const sk = this.sk, p = this.p, q = this.q, ua = b + 1, bind = g > 0 ? BINDL : BINDR, ch = B.chest * 4; this._child(b, B.chest, 0, -g * c[ci + 7] * 0.25, g * c[ci + 7]); this._child(ua, b, 0, 0, 0);
    const i = ua * 3, jx = p[i], jy = p[i + 1], jz = p[i + 2], A = c[ci], cA = cos(A), sA = sin(A), ab = g * c[ci + 1] * max(-1, min(1, cA * 2.5 + 0.25)), tw = c[ci + 2], cb = cos(ab), sb = sin(ab);
    // direction (0,-cA,sA) abducted about z; elbow flexion direction (0,sA,cA) twisted inward about the arm
    const dx = cA * sb, dy = -cA * cb, dz = sA, f0x = -sA * sb, f0y = sA * cb, f0z = cA, sx = -g * cb, sy = -g * sb, ct = cos(tw), st = sin(tw);
    rotV(D1, q, ch, dx, dy, dz); rotV(F1, q, ch, f0x * ct + sx * st, f0y * ct + sy * st, f0z * ct);
    const fl = c[ci + 3], cf = cos(fl), sf = sin(fl); for (let a = 0; a < 3; a++) { D2[a] = D1[a] * cf + F1[a] * sf; F2[a] = F1[a] * cf - D1[a] * sf; }
    const iw = c[ci + 9];
    if (iw > 0.001) {
      T[0] = c[ci + 10]; T[1] = c[ci + 11]; T[2] = c[ci + 12]; let ex = T[0] - jx, ey = T[1] - jy, ez = T[2] - jz, L = sqrt(ex * ex + ey * ey + ez * ez) || 1e-6; const L1 = sk.ua, L2 = sk.fa; ex /= L; ey /= L; ez /= L; L = max(abs(L1 - L2) + 0.03, min((L1 + L2) * 0.998, L));
      const ea = c[ci + 13]; rotV(P, q, ch, g * sin(ea), -cos(ea), -0.25); let kd = P[0] * ex + P[1] * ey + P[2] * ez, px = P[0] - ex * kd, py = P[1] - ey * kd, pz = P[2] - ez * kd; const m = sqrt(px * px + py * py + pz * pz) || 1; px /= m; py /= m; pz /= m;
      const ca = max(-1, min(1, (L1 * L1 + L * L - L2 * L2) / (2 * L1 * L))), sa = sqrt(1 - ca * ca), ux = ex * ca + px * sa, uy = ey * ca + py * sa, uz = ez * ca + pz * sa, lx = (ex * L - ux * L1) / L2, ly = (ey * L - uy * L1) / L2, lz = (ez * L - uz * L1) / L2;
      for (const [D, a0, a1, a2] of [[D1, ux, uy, uz], [D2, lx, ly, lz], [F1, -px, -py, -pz], [F2, -px, -py, -pz]]) { D[0] += (a0 - D[0]) * iw; D[1] += (a1 - D[1]) * iw; D[2] += (a2 - D[2]) * iw; if (D === D1 || D === D2) { const n = sqrt(D[0] * D[0] + D[1] * D[1] + D[2] * D[2]) || 1; D[0] /= n; D[1] /= n; D[2] /= n; } }
    }
    if (sk.clear) this._clear(jx, jy, jz, g, iw);
    limbQ(Q, D1[0], D1[1], D1[2], F1[0], F1[1], F1[2]); mulQ(q, ua * 4, Q, 0, bind, 0);
    const fo = ua + 1, ha = ua + 2, fi = ua + 3; p[fo * 3] = jx + D1[0] * sk.ua; p[fo * 3 + 1] = jy + D1[1] * sk.ua; p[fo * 3 + 2] = jz + D1[2] * sk.ua;
    limbQ(Q, D2[0], D2[1], D2[2], F2[0], F2[1], F2[2]); const pr = g * c[ci + 4]; eulerQ(HALF, 0, pr * 0.4, 0); mulQ(Q2, 0, Q, 0, HALF, 0); mulQ(q, fo * 4, Q2, 0, bind, 0);
    p[ha * 3] = p[fo * 3] + D2[0] * sk.fa; p[ha * 3 + 1] = p[fo * 3 + 1] + D2[1] * sk.fa; p[ha * 3 + 2] = p[fo * 3 + 2] + D2[2] * sk.fa;
    eulerQ(HALF, c[ci + 5], pr, g * c[ci + 6]); mulQ(Q2, 0, Q, 0, HALF, 0); mulQ(q, ha * 4, Q2, 0, bind, 0);                                              // Q2 = hand frame: -Y fingers, +Z thumb
    rotV(V, Q2, 0, 0, -sk.hl, 0); p[fi * 3] = p[ha * 3] + V[0]; p[fi * 3 + 1] = p[ha * 3 + 1] + V[1]; p[fi * 3 + 2] = p[ha * 3 + 2] + V[2];
    eulerQ(HALF, 0, 0, -g * c[ci + 8]); mulQ(Q3, 0, Q2, 0, HALF, 0); mulQ(q, fi * 4, Q3, 0, bind, 0);
    rotV(V, Q2, 0, -g * 0.032 * sk.k, -sk.hl * 0.95, 0.004); p[prop * 3] = p[ha * 3] + V[0]; p[prop * 3 + 1] = p[ha * 3 + 1] + V[1]; p[prop * 3 + 2] = p[ha * 3 + 2] + V[2];
    if (upright === 2) {                                                                // two-handed tool: its long axis runs from the lower (left) hand to this one
      const h = B.handL * 3; let zx = p[ha * 3] - p[h], zy = p[ha * 3 + 1] - p[h + 1], zz = p[ha * 3 + 2] - p[h + 2]; const n = sqrt(zx * zx + zy * zy + zz * zz) || 1; zx /= n; zy /= n; zz /= n; const dl = sqrt(max(1e-6, 1 - zy * zy)); limbQ(Q2, zy * zx / dl, (-1 + zy * zy) / dl, zy * zz / dl, zx, zy, zz); let m = sqrt(Q2[0] ** 2 + Q2[1] ** 2 + Q2[2] ** 2 + Q2[3] ** 2) || 1; for (let i = 0; i < 4; i++) Q2[i] /= m;
    } else if (upright) { eulerQ(Q2, c[C.crx] * 0.3 * upright, c[C.hry] + c[C.cry], 0); } q.set(Q2, prop * 4);
  }
  /**
   * Keep an arm out of the body: elbow, forearm and hand are pushed off the clothed trunk (bags included, sk.clear, measured when the person was
   * built) and off the thighs, then the limb is re-straightened. Works on D1/D2/F1/F2. FK hands follow their elbow, IK hands hold their target.
   */
  _clear(jx, jy, jz, g, iw) {
    const K = this.sk.clear, L1 = this.sk.ua, L2 = this.sk.fa, fk = 1 - iw, hl = this.sk.hl * 1.4; let ex = jx + D1[0] * L1, ey = jy + D1[1] * L1, ez = jz + D1[2] * L1, wx = ex + D2[0] * L2, wy = ey + D2[1] * L2, wz = ez + D2[2] * L2, any = false;
    for (let it = 0; it < 4; it++) {
      let hit = false, d;
      if ((d = this._pen(jx + (ex - jx) * 0.62, jy + (ey - jy) * 0.62, jz + (ez - jz) * 0.62, K.ru, false)) > 0) { if (d > 0.004) hit = true; any = true; d *= 1.3; ex += N[0] * d; ey += N[1] * d; ez += N[2] * d; wx += N[0] * d * fk; wy += N[1] * d * fk; wz += N[2] * d * fk; }
      if ((d = this._pen(ex, ey, ez, K.re, false)) > 0) { if (d > 0.004) hit = true; any = true; ex += N[0] * d; ey += N[1] * d; ez += N[2] * d; wx += N[0] * d * fk; wy += N[1] * d * fk; wz += N[2] * d * fk; }
      if ((d = this._pen((ex + wx) / 2, (ey + wy) / 2, (ez + wz) / 2, K.rf + 0.004, true)) > 0) { if (d > 0.004) hit = true; any = true; const a = d * (0.8 + 0.8 * iw), b = d * (1.2 * fk + 0.5 * iw); ex += N[0] * a; ey += N[1] * a; ez += N[2] * a; wx += N[0] * b; wy += N[1] * b; wz += N[2] * b; }
      if ((d = this._pen(wx, wy, wz, K.rw, true)) > 0) { if (d > 0.004) hit = true; any = true; wx += N[0] * d; wy += N[1] * d; wz += N[2] * d; }
      const hx = (wx - ex) / L2 * hl, hy = (wy - ey) / L2 * hl, hz = (wz - ez) / L2 * hl; if ((d = this._pen(wx + hx, wy + hy, wz + hz, K.rh, true)) > 0) { if (d > 0.004) hit = true; any = true; wx += N[0] * d; wy += N[1] * d; wz += N[2] * d; }
      if (!any) return; if (iw > 0) { let x = ex - wx, y = ey - wy, z = ez - wz; const m = L2 / (sqrt(x * x + y * y + z * z) || 1); ex += (wx + x * m - ex) * iw; ey += (wy + y * m - ey) * iw; ez += (wz + z * m - ez) * iw; }
      let x = ex - jx, y = ey - jy, z = ez - jz, m = L1 / (sqrt(x * x + y * y + z * z) || 1); ex = jx + x * m; ey = jy + y * m; ez = jz + z * m; x = wx - ex; y = wy - ey; z = wz - ez; m = L2 / (sqrt(x * x + y * y + z * z) || 1); wx = ex + x * m; wy = ey + y * m; wz = ez + z * m; if (!hit) break;
    }
    D1[0] = (ex - jx) / L1; D1[1] = (ey - jy) / L1; D1[2] = (ez - jz) / L1; D2[0] = (wx - ex) / L2; D2[1] = (wy - ey) / L2; D2[2] = (wz - ez) / L2; const cf = D1[0] * D2[0] + D1[1] * D2[1] + D1[2] * D2[2], sf = sqrt(max(0, 1 - cf * cf)), t = min(1, max(0, (sf - 0.15) / 0.2));       // keep the elbow hinge in the plane of the bend
    if (t > 0) for (let a = 0; a < 3; a++) { const d1 = D1[a], d2 = D2[a]; F1[a] += ((d2 - d1 * cf) / sf - F1[a]) * t; F2[a] += ((d2 * cf - d1) / sf - F2[a]) * t; } void g;
  }
  /** Depth of a ball of radius r inside the trunk (and thighs); leaves the way out in N. Soft within ±6 mm so arms glide on instead of snapping. */
  _pen(x, y, z, r, thighs) {
    const sk = this.sk, K = sk.clear, R = sk.rest, p = this.p, q = this.q, k = sk.k; let best = 0;
    let b = B.chest * 3; invV(V, q, B.chest * 4, x - p[b], y - p[b + 1], z - p[b + 2]); let lx = V[0] + R[b], ly = V[1] + R[b + 1], lz = V[2] + R[b + 2], fr = B.chest * 4; const c0 = R[B.chest * 3 + 1], s0 = R[B.spine * 3 + 1];
    if (ly < c0 + 0.05 * k) { b = B.spine * 3; invV(V, q, B.spine * 4, x - p[b], y - p[b + 1], z - p[b + 2]); let t = min(1, (c0 + 0.05 * k - ly) / (0.1 * k)); lx += (V[0] + R[b] - lx) * t; ly += (V[1] + R[b + 1] - ly) * t; lz += (V[2] + R[b + 2] - lz) * t; if (t > 0.5) fr = B.spine * 4;
      if (ly < s0 + 0.04 * k) { invV(V, q, 0, x - p[0], y - p[1], z - p[2]); t = min(1, (s0 + 0.04 * k - ly) / (0.1 * k)); lx += (V[0] + R[0] - lx) * t; ly += (V[1] + R[1] - ly) * t; lz += (V[2] + R[2] - lz) * t; if (t > 0.5) fr = 0; } }
    const Y = (ly - K.y0) / K.dy; if (Y > 0 && Y < K.ny - 1) {
      const ro = sqrt(lx * lx + lz * lz); if (ro < K.max + r) {
        const na = K.na, A = (atan2(lx, lz) / (2 * PI) + 1) * na, i = Math.floor(A), f = A - i, a0 = i % na, a1 = (i + 1) % na, j = Math.floor(Y), h = Y - j, o = j * na, M = K.r, u0 = M[o + a0] + (M[o + na + a0] - M[o + a0]) * h, u1 = M[o + a1] + (M[o + na + a1] - M[o + a1]) * h, rad = u0 + (u1 - u0) * f, sl = max(-0.8, min(0.8, (u1 - u0) * na / (2 * PI) / rad)), c = 1 / sqrt(1 + sl * sl), d = soft((rad - ro) * c + r) * min(1, (K.ny - 1 - Y) * K.dy / (0.05 * k));
        if (d > 0) { const nx = lx / (ro || 1), nz = lz / (ro || 1); rotV(N, q, fr, (nx - sl * nz) * c, 0, (nz + sl * nx) * c); best = d; }
      }
    }
    if (thighs && ly < sk.hipY + 0.34 * k) for (let l = 0; l < 2; l++) { const t = LEGS[l]; const a = t * 3, x0 = p[a], y0 = p[a + 1], z0 = p[a + 2], ux = p[a + 3] - x0, uy = p[a + 4] - y0, uz = p[a + 5] - z0, s = ((x - x0) * ux + (y - y0) * uy + (z - z0) * uz) / (ux * ux + uy * uy + uz * uz); if (s < 0.08 || s > 1.05) continue; const vx = x - x0 - ux * s, vy = y - y0 - uy * s, vz = z - z0 - uz * s, L = sqrt(vx * vx + vy * vy + vz * vz) || 1e-6, d = soft(K.t0 + (K.t1 - K.t0) * s + r - L) * min(1, (s - 0.08) * 6); if (d > best) { best = d; N[0] = vx / L; N[1] = vy / L; N[2] = vz / L; } }
    return best;
  }
  /** World-of-character position of a bone (after solve). */
  bone(b, out) { const i = b * 3; out.x = this.p[i]; out.y = this.p[i + 1]; out.z = this.p[i + 2]; return out; }
  /** Write skin matrices (row-major 3×4) into a float texture row. Prop bones keep geometry in bone space, so no bind offset. */
  write(out, o) {
    const q = this.q, p = this.p, r = this.sk.rest, s = this.scale;
    for (let b = 0; b < NB; b++, o += 12) {
      const a = b * 4, i = b * 3, x = q[a], y = q[a + 1], z = q[a + 2], w = q[a + 3], k = s[b];
      const m00 = (1 - 2 * (y * y + z * z)) * k, m01 = 2 * (x * y - z * w) * k, m02 = 2 * (x * z + y * w) * k, m10 = 2 * (x * y + z * w) * k, m11 = (1 - 2 * (x * x + z * z)) * k, m12 = 2 * (y * z - x * w) * k, m20 = 2 * (x * z - y * w) * k, m21 = 2 * (y * z + x * w) * k, m22 = (1 - 2 * (x * x + y * y)) * k;
      let bx = r[i], by = r[i + 1], bz = r[i + 2]; if (b === B.propL || b === B.propR) bx = by = bz = 0;
      out[o] = m00; out[o + 1] = m01; out[o + 2] = m02; out[o + 3] = p[i] - (m00 * bx + m01 * by + m02 * bz);
      out[o + 4] = m10; out[o + 5] = m11; out[o + 6] = m12; out[o + 7] = p[i + 1] - (m10 * bx + m11 * by + m12 * bz);
      out[o + 8] = m20; out[o + 9] = m21; out[o + 10] = m22; out[o + 11] = p[i + 2] - (m20 * bx + m21 * by + m22 * bz);
    }
  }
}
function nlerp(a, b, t) { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1; let L = 0; for (let i = 0; i < 4; i++) { a[i] += (b[i] * s - a[i]) * t; L += a[i] * a[i]; } L = sqrt(L) || 1; for (let i = 0; i < 4; i++) a[i] /= L; }

/** Neutral standing pose: feet under the hips, arms hanging with a natural bend. */
export function restPose(c, sk) {
  c.fill(0); const k = sk.k, w = sk.hip + 0.012 * k; c[C.Lx] = w; c[C.Rx] = -w; c[C.Ly] = c[C.Ry] = sk.ankY; c[C.Lz] = c[C.Rz] = -0.012 * k; c[C.Lw] = 0.14; c[C.Rw] = -0.14; c[C.hy] = -0.006 * k;
  for (const a of [C.lap, C.rap]) { c[a] = 0.05; c[a + 1] = 0.13; c[a + 2] = 0.25; c[a + 3] = 0.24; c[a + 4] = 0.15; c[a + 8] = 0.35; c[a + 13] = 0.5; }
  return c;
}
void acos;
