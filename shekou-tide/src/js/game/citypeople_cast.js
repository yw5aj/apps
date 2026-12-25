// Extra wardrobe, moves and hand props for CITY PEOPLE. The character system reads its tables live, so a new role, clip or prop is one entry here
// and no change there. Importing this file twice is harmless.
import { CROWD } from '../actors/char_roles.js';
import { CLIPS, OVER } from '../actors/char_anim.js';
import { PROPS } from '../actors/char_props.js';
import { S, L, TAU } from '../actors/char_geo.js';
import { B, C } from '../actors/char_rig.js';
const { sin, cos, PI, abs, max, min } = Math, LA = C.lap, RA = C.rap;
const M = (o) => ({ h: 1.72, sex: 'm', ...o }), F = (o) => ({ h: 1.60, sex: 'f', shoulder: 0.150, hip: 0.092, ...o }), fF = { fem: 1, smile: 0.95, jaw: 0.90, nose: 0.88, noseW: 0.9, browT: 0.7, lips: 1.12, eye: 1.1, chin: 0.92, lidDrop: 0.16, eyeTilt: 0.1 };

// ---- roles ---------------------------------------------------------------------------------------------------------------------
Object.assign(CROWD, {
  agent: [
    { body: M({ h: 1.75 }), face: { smile: 1, browA: -0.1 }, hair: 'gel', shoe: 'leather', top: { kind: 'jacket', lapel: true, over: 'shirt', innerTuck: true, innerOpt: { slot: S.inner, collarSlot: S.inner, button: S.white, sleeve: 0.97 }, gap: 0.26, ease: 0.018, hem: -0.10, slope: 0.3 }, bottom: { kind: 'pants', belt: S.black, wide: 0.004, fold: 0.7 }, extra: ['lanyard'], c: (r) => ({ outer: r.pick(['#1d2230', '#23262d']), inner: '#f6f7f8', bottom: '#1d2230', shoe: '#141214', bag2: '#19a35a', face: [0.4, 0.15, 0] }) },
    { body: F({ h: 1.63, bust: 0.4 }), face: fF, hair: 'pony', shoe: 'leather', top: { kind: 'jacket', lapel: true, over: 'shirt', innerTuck: true, innerOpt: { slot: S.inner, collarSlot: S.inner, button: S.white, sleeve: 0.97 }, gap: 0.24, ease: 0.016, hem: -0.06, slope: 0.3 }, bottom: { kind: 'pants', wide: 0.006, fold: 0.7 }, extra: ['lanyard'], c: () => ({ outer: '#1d2230', inner: '#f6f7f8', bottom: '#1d2230', shoe: '#141214', bag2: '#19a35a', face: [0.8, 0, 0] }) },
  ],
  volunteer: [
    { old: 0.6, body: F({ h: 1.56, fat: 0.5, bust: 0.6 }), face: { ...fF, age: 0.55, round: 0.5 }, hair: 'perm', hat: 'cap', shoe: 'sneaker', top: { kind: 'vest', over: 'tee', gap: 0.06, layer: L.cotton, innerOpt: { sleeve: 0.5 }, hem: -0.02 }, bottom: { kind: 'pants', wide: 0.022 }, extra: ['badge'], c: () => ({ outer: '#d81e2c', top: '#f6f2e8', bottom: '#2b2f3a', hat: '#d81e2c', hat2: '#ffffff', metal: '#ffd45e', shoe: '#efece4', face: [0.8, 0, 0.5] }) },
    { body: M({ h: 1.74 }), face: { smile: 1, round: 0.3 }, hair: 'crop', hat: 'cap', wear: ['glasses'], shoe: 'sneaker', top: { kind: 'vest', over: 'tee', gap: 0.06, layer: L.cotton, innerOpt: { sleeve: 0.5 }, hem: -0.02 }, bottom: { kind: 'pants', layer: L.denim, wide: 0.014 }, extra: ['badge'], c: () => ({ outer: '#d81e2c', top: '#f6f2e8', bottom: '#3a4d66', hat: '#d81e2c', hat2: '#ffffff', metal: '#ffd45e', shoe: '#efece4', face: [0.4, 0.15, 0] }) },
  ],
  security: [{ old: 0.6, body: M({ h: 1.70, belly: 0.55, fat: 0.3, shoulder: 0.172 }), face: { age: 0.55, jaw: 1.04, browT: 1.2, smile: 0.7, lidDrop: 0.34 }, hair: 'crop', hat: 'cap', shoe: 'leather', top: { kind: 'shirt', tuck: true, sleeve: 0.46, wide: 0.012, pocket: true }, bottom: { kind: 'pants', belt: S.black, wide: 0.014 }, extra: ['badge', 'epaulet', 'radio'], c: () => ({ top: '#a9c1d6', top2: '#22304a', bottom: '#22304a', hat: '#22304a', hat2: '#c9d6e6', metal: '#d8dde2', shoe: '#17181b', skin: '#bf8a64', face: [0.3, 0.45, 0.5] }) }],
  cleaner: [{ old: 0.6, body: F({ h: 1.55, fat: 0.3, bust: 0.5 }), face: { ...fF, age: 0.65, round: 0.3 }, hair: 'bun', hat: 'sun', shoe: 'boot', gloves: true, top: { kind: 'vest', over: 'shirt', bands: [0.18, 0.5], gap: 0.05, innerOpt: { sleeve: 0.97 }, hem: -0.02 }, bottom: { kind: 'pants', wide: 0.022 }, c: () => ({ outer: '#ff7a1a', top: '#5b7f95', bottom: '#38424c', hat: '#e3cd9b', hat2: '#e9efe9', shoe: '#2f3b3a', skin: '#c18a63', face: [0.5, 0, 0.7] }) }],
});

// ---- moves ---------------------------------------------------------------------------------------------------------------------
const arm = (c, o, p, ab, tw, fl, gr = 0.2, pr = 0.1) => { c[o] = p; c[o + 1] = ab; c[o + 2] = tw; c[o + 3] = fl; c[o + 4] = pr; c[o + 5] = c[o + 6] = c[o + 7] = 0; c[o + 8] = gr; c[o + 9] = 0; };
const reach = (c, o, x, y, z, e = 0.5) => { c[o + 9] = 1; c[o + 10] = x; c[o + 11] = y; c[o + 12] = z; c[o + 13] = e; };
/**
 * Dance poses. l / r = arm [swing forward, raise sideways, twist, elbow]; step = weight shift to the left (+) or right (−); dip, yaw, lean for the trunk.
 * 0 groove · 1 left · 2 right · 3 arms up · 4 dip and clap low · 5 clap overhead · 6 open wide · 7 big heart · 8 fist up · 9 cross
 */
export const POSES = [
  { l: [0.55, 0.35, 0.5, 1.45], r: [0.55, 0.35, 0.5, 1.45], step: 0, dip: 0.02, yaw: 0, lean: 0 },
  { l: [0.15, 1.55, 0, 0.12], r: [1.35, -0.25, 0.4, 1.0], step: 1, dip: 0.05, yaw: 0.42, lean: 0.10 },
  { l: [1.35, -0.25, 0.4, 1.0], r: [0.15, 1.55, 0, 0.12], step: -1, dip: 0.05, yaw: -0.42, lean: -0.10 },
  { l: [2.75, 0.34, 0, 0.16], r: [2.75, 0.34, 0, 0.16], step: 0, dip: -0.012, yaw: 0, lean: 0, up: 1 },
  { l: [0.95, -0.06, 0.75, 0.75], r: [0.95, -0.06, 0.75, 0.75], step: 0, dip: 0.17, yaw: 0, lean: 0, nod: 0.18 },
  { l: [2.72, -0.10, 0, 0.28], r: [2.72, -0.10, 0, 0.28], step: 0, dip: 0.0, yaw: 0, lean: 0, up: 1 },
  { l: [0.25, 1.5, 0, 0.15], r: [0.25, 1.5, 0, 0.15], step: 0, dip: 0.03, yaw: 0, lean: 0 },
  { l: [2.35, 0.75, 0, 1.55], r: [2.35, 0.75, 0, 1.55], step: 0, dip: 0.0, yaw: 0, lean: 0 },
  { l: [0.1, 0.5, 0.9, 1.7], r: [2.75, 0.15, 0, 0.1], step: -0.6, dip: 0.03, yaw: 0.15, lean: -0.05 },
  { l: [1.0, -0.12, 1.1, 1.75], r: [1.0, -0.12, 1.1, 1.75], step: 0, dip: 0.08, yaw: 0, lean: 0, nod: 0.12 },
];
const mix = (a, b, t) => a + (b - a) * t;
/** st.mv = {a, b, k, beat, amp}: pose a melts into pose b (k 0..1); beat is the running beat so knees bounce with the music. */
const NEUTRAL = { a: 0, b: 0, k: 1, beat: 0, amp: 1 };
function danceArms(c, st) { const m = st.mv || NEUTRAL, A = POSES[m.a] || POSES[0], Z = POSES[m.b] || POSES[0], k = m.k, w = sin(m.beat * PI) * (m.b === 6 ? 0.16 : m.b === 0 ? 0.22 : 0.05); for (const [o, s] of [[LA, 'l'], [RA, 'r']]) { const p = A[s], q = Z[s], g = s === 'l' ? w : -w; arm(c, o, mix(p[0], q[0], k) + g, mix(p[1], q[1], k), mix(p[2], q[2], k), mix(p[3], q[3], k) + g * 0.6, 0.15); } }
CLIPS.square = (c, st, sk) => {
  const m = st.mv || NEUTRAL, A = POSES[m.a] || POSES[0], Z = POSES[m.b] || POSES[0], k = m.k, K = sk.k, u = (n) => mix(A[n] || 0, Z[n] || 0, k), bt = m.beat, bo = abs(sin(bt * PI)), step = u('step'), dip = u('dip'), side = Math.floor(bt) % 2 ? 1 : -1, f = bt - Math.floor(bt), tap = sin(PI * min(1, f * 1.6)) * (1 - abs(step));
  c[C.hx] = step * 0.11 * K + side * 0.018 * K * (1 - abs(step)); c[C.hy] = -(dip + 0.036 - 0.032 * bo) * K; const sp = 0.115 + max(0, dip) * 0.35;
  c[C.Lx] = (sp + max(0, step) * 0.17) * K; c[C.Rx] = -(sp + max(0, -step) * 0.17) * K; c[C.Lw] = 0.22; c[C.Rw] = -0.22; c[C.Lz] = -0.012 * K; c[C.Rz] = -0.012 * K; c[C.Lk] = c[C.Rk] = max(0, dip) * 1.4;
  if (step > 0.3) c[C.Rp] = 0.45 * step * k; else if (step < -0.3) c[C.Lp] = -0.45 * step * k; else { const o = side > 0 ? C.Rx : C.Lx; c[o + 1] += 0.05 * K * tap; c[o + 3] = 0.3 * tap; }
  c[C.hry] = u('yaw') * 0.35; c[C.cry] = u('yaw') * 0.65; c[C.hrz] = -u('lean') * 0.5 + side * 0.03 * (1 - abs(step)); c[C.srz] = u('lean') * 0.8; c[C.hrx] = max(0, dip) * 0.9; c[C.srx] = max(0, dip) * 0.4; c[C.crx] = -0.05 * u('up') - 0.02 * bo; c[C.drx] = u('nod') - 0.10 * u('up') - 0.03; c[C.dry] = u('yaw') * 0.35 * (k > 0.5 ? 1 : 0.4); c[C.smile] = 1; danceArms(c, st);
};
OVER.square = (c, st) => { danceArms(c, st); c[C.smile] = 1; };
CLIPS.sweep = (c, st, sk) => { const k = sk.k, T = st.T * 2.6 + st.u * 6, s = sin(T), q = max(0, cos(T)); c[C.Lx] = 0.13 * k; c[C.Rx] = -0.13 * k; c[C.Lz] = 0.10 * k; c[C.Rz] = -0.12 * k; c[C.Lw] = 0.2; c[C.Rw] = -0.3; c[C.hy] = -0.045 * k; c[C.hrx] = 0.20; c[C.srx] = 0.14; c[C.crx] = 0.08; c[C.cry] = 0.30 * s; c[C.hry] = 0.10 * s; c[C.nrx] = 0.10; reach(c, RA, (-0.12 + 0.05 * s) * k, 1.10 * k, 0.24 * k, 0.8); reach(c, LA, (0.06 + 0.20 * s) * k, (0.82 + 0.05 * q) * k, 0.40 * k, 0.5); c[LA + 8] = c[RA + 8] = 1.3; };
/** standing on a kick scooter: left foot on the deck, right foot pushes now and then; st.push 0..1 = how hard */
CLIPS.scoot = (c, st, sk) => { const k = sk.k, T = (st.T * 1.5 + st.u * 3) % 3.2, on = T < 1.1 ? sin(T / 1.1 * PI) : 0, y = 0.12; c[C.Lx] = 0.02 * k; c[C.Rx] = -0.05 * k; c[C.Ly] = sk.ankY + y; c[C.Lz] = 0.06 * k; c[C.Ry] = sk.ankY + mix(y, 0.02, on); c[C.Rz] = mix(-0.08, -0.26 + 0.34 * max(0, cos(T / 1.1 * PI)), on) * k; c[C.Rp] = 0.35 * on; c[C.hy] = 0.10 - 0.05 * on; c[C.hrx] = 0.08 + 0.14 * on; c[C.srx] = 0.08; c[C.nrx] = -0.12; for (const [o, s] of [[LA, 1], [RA, -1]]) { reach(c, o, s * 0.15 * k, 0.98 * k, 0.33 * k, 0.8); c[o + 8] = 1.4; c[o + 4] = 1.2; } c[C.crz] = 0.05 * sin(st.T); c[C.smile] = 1; };
CLIPS.strum = (c, st, sk) => { const k = sk.k, T = st.T * 2.1, s = sin(T * PI * 2), sw = sin(T * PI * 0.5); c[C.Lx] = 0.12 * k; c[C.Rx] = -0.13 * k; c[C.Lw] = 0.3; c[C.Rw] = -0.3; c[C.hx] = 0.025 * sw * k; c[C.hy] = -0.015 * k - 0.008 * abs(sin(T * PI)); c[C.hrz] = 0.03 * sw; c[C.crz] = -0.04 * sw; c[C.drz] = 0.08 * sw; c[C.drx] = -0.04; reach(c, RA, -0.10 * k, (1.03 + 0.055 * s) * k, 0.235 * k, 1.1); reach(c, LA, 0.42 * k, (1.20 + 0.015 * sin(T * 1.3)) * k, 0.24 * k, 0.5); c[RA + 8] = 0.7; c[LA + 8] = 1.2; c[LA + 4] = -1.0; c[C.jaw] = 0.2 + 0.35 * abs(sin(st.T * 4.2) * sin(st.T * 1.7)); c[C.brow] = 0.35 * sw; c[C.squint] = 0.35; };
/** both hands on something heavy in front, leaning in, legs working */
CLIPS.push = (c, st, sk) => { const k = sk.k, T = st.T * 5, s = sin(T); c[C.Lx] = 0.10 * k; c[C.Rx] = -0.10 * k; c[C.Lz] = (-0.34 + 0.20 * s) * k; c[C.Rz] = (-0.34 - 0.20 * s) * k; c[C.Lp] = c[C.Rp] = 0.55; c[C.hy] = -0.12 * k; c[C.hz] = -0.05 * k; c[C.hrx] = 0.55; c[C.srx] = 0.15; c[C.nrx] = -0.35; reach(c, LA, 0.18 * k, 1.05 * k, 0.52 * k, 0.8); reach(c, RA, -0.18 * k, 1.05 * k, 0.52 * k, 0.8); c[LA + 8] = c[RA + 8] = 0.05; c[LA + 5] = c[RA + 5] = -0.9; c[C.squint] = 0.7; c[C.brow] = -0.6; };
/** right hand near the mouth from time to time (cigarette, flask) */
OVER.sip = (c, st, sk) => { const k = sk.k, s = max(0, sin(st.T * 0.8 + st.u * 6.28)) ** 0.35 * (sin(st.T * 0.8 + st.u * 6.28) > 0.55 ? 1 : 0); reach(c, RA, mix(-0.19, -0.045, s) * k, mix(1.02, 1.47, s) * k + c[C.hy], mix(0.24, 0.17, s) * k, 0.7); c[RA + 8] = 0.8; };
OVER.leaflet = (c, st, sk) => { const k = sk.k, s = sin(st.T * 3 + st.u * 6); reach(c, RA, -0.20 * k, (1.18 + 0.03 * s) * k + c[C.hy], 0.46 * k, 0.6); c[RA + 4] = -0.5; c[RA + 8] = 0.9; c[C.smile] = 1; };

// ---- hand props (origin at the palm, −Y along the fingers, +Z to the thumb) ------------------------------------------------------
Object.assign(PROPS, {
  leaflet: { hand: 'R', far: true, build(m, b) { for (let i = 0; i < 3; i++) m.box(0.003 * i, -0.085 + i * 0.006, 0.03 + i * 0.012, 0.0012, 0.105, 0.075, { slot: i ? S.white : S.bag2, bone: b, n: 0.1 }); m.box(0.0085, -0.10, 0.054, 0.0006, 0.03, 0.055, { slot: S.top, bone: b, n: 0.1 }); } },
  smoke: { hand: 'R', build(m, b) { m.tube([[0, -0.075, 0.045, 0.004], [0, -0.075, 0.115, 0.004]], 6, 2, { slot: S.white, bone: b, up: [0, 1, 0] }); m.tube([[0, -0.075, 0.115, 0.0042], [0, -0.075, 0.121, 0.003]], 6, 1, { slot: S.lip, bone: b, up: [0, 1, 0] }); } },
  flask: { hand: 'R', up: true, build(m, b) { m.tube([[0, -0.11, 0.02, 0.001], [0, -0.11, 0.02, 0.034], [0, 0.07, 0.02, 0.034], [0, 0.085, 0.02, 0.028], [0, 0.09, 0.02, 0.030], [0, 0.135, 0.02, 0.029], [0, 0.138, 0.02, 0.001]], 14, 12, { slot: S.metal, bone: b, rough: -0.1 }); m.tube([[0, 0.088, 0.02, 0.0315], [0, 0.133, 0.02, 0.0305]], 14, 2, { slot: S.black, bone: b }); } },
  broom: { hand: 'R', two: true, far: true, build(m, b) { m.tube([[0, 0, 0.42, 0.012], [0, 0, -0.80, 0.013]], 7, 3, { slot: S.hat, bone: b, up: [0, 1, 0] }); m.grid(10, 5, (u, v, p) => { const a = u * TAU, w = 0.03 + 0.15 * v; p.x = cos(a) * w; p.y = sin(a) * (0.022 + 0.02 * v); p.z = -0.76 - v * 0.33; p.u = u * 4; p.v = v; p.ao = 0.75 + 0.25 * v; }, { slot: S.hat, layer: L.straw, bone: b, wrapU: true }); } },
  flag: { hand: 'R', up: true, far: true, build(m, b) { m.tube([[0, -0.08, 0.02, 0.006], [0, 0.42, 0.02, 0.005]], 6, 2, { slot: S.white, bone: b }); m.grid(8, 4, (u, v, p) => { p.x = 0.012 * sin(u * 7); p.y = 0.40 - v * 0.17 - 0.012 * u; p.z = 0.022 + u * 0.27; p.u = u; p.v = v; }, { slot: S.outer, bone: b, layer: L.nylon }); m.grid(8, 4, (u, v, p) => { p.x = 0.012 * sin(u * 7) - 0.001; p.y = 0.40 - v * 0.17 - 0.012 * u; p.z = 0.022 + u * 0.27; p.u = u; p.v = v; }, { slot: S.outer, bone: b, layer: L.nylon, flip: true }); } },
  selfie: { hand: 'R', up: true, far: true, build(m, b) { m.tube([[0, -0.10, 0.02, 0.011], [0, 0.04, 0.05, 0.010], [0, 0.46, 0.34, 0.006]], 7, 6, { slot: S.black, bone: b }); m.box(0, 0.52, 0.37, 0.078, 0.038, 0.005, { slot: S.black, bone: b, n: 0.2 }); m.box(0, 0.52, 0.3642, 0.070, 0.033, 0.0008, { slot: S.glow, bone: b, n: 0.1 }); } },
  glowstick: { hand: 'R', far: true, build(m, b) { m.tube([[0, 0.04, 0.02, 0.014], [0, -0.05, 0.02, 0.014]], 7, 2, { slot: S.white, bone: b }); m.tube([[0, -0.05, 0.02, 0.018], [0, -0.33, 0.02, 0.018], [0, -0.345, 0.02, 0.002]], 8, 3, { slot: S.glow, bone: b }); } },
  balloon: { hand: 'R', up: true, far: true, build(m, b) { m.tube([[0, 0, 0.02, 0.0022], [0.02, 0.5, 0.03, 0.0022], [0, 1.02, 0.02, 0.0022]], 4, 8, { slot: S.white, bone: b }); m.ball(0, 1.22, 0.02, 0.15, 0.19, 0.15, 18, 12, { slot: S.top, bone: b, rough: -0.5 }); m.tube([[0, 1.03, 0.02, 0.016], [0, 1.045, 0.02, 0.004]], 6, 1, { slot: S.top, bone: b }); } },
  guitar: { hand: 'R', far: true, build(m) { // worn, so it lives in body space and follows the spine, not the hand
    const bone = B.spine, T = 0.30, c = cos(T), s = sin(T), at = (x, y) => [-0.06 + x * c - y * s, 1.05 + x * s + y * c]; const body = (z, slot, flip) => m.grid(26, 4, (u, v, p) => { const a = u * TAU, r = (0.165 + 0.035 * cos(2 * a) + 0.018 * cos(a)) * v, q = at(cos(a) * r * 1.15 - 0.02, sin(a) * r * 0.95); p.x = q[0]; p.y = q[1]; p.z = z; p.u = u; p.v = v; }, { slot, bone, flip, wrapU: true, rough: -0.35 });
    body(0.235, S.hat2, true); body(0.150, S.bag, false); m.grid(26, 2, (u, v, p) => { const a = u * TAU, r = 0.165 + 0.035 * cos(2 * a) + 0.018 * cos(a), q = at(cos(a) * r * 1.15 - 0.02, sin(a) * r * 0.95); p.x = q[0]; p.y = q[1]; p.z = 0.150 + v * 0.085; p.u = u; p.v = v; }, { slot: S.bag, bone, wrapU: true });
    const h = at(0.03, 0), n0 = at(0.14, 0), n1 = at(0.60, 0), n2 = at(0.74, 0); m.ball(h[0], h[1], 0.236, 0.042, 0.042, 0.002, 14, 6, { slot: S.black, bone }); m.tube([[n0[0], n0[1], 0.236, 0.024, 0.012], [n1[0], n1[1], 0.236, 0.020, 0.010], [n2[0], n2[1], 0.224, 0.030, 0.008]], 8, 6, { slot: S.black, bone, up: [0, 0, 1] }); } },
});
