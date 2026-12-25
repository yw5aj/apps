// FOOD poses: arm layers for cooks and eaters, and the things held in passers-by's hands. Extends the open tables of the character system,
// so nothing in js/actors has to know about food. A cook's phase (st.fd, 0..1) is written by food_life.js and also drives the pan, drawer or cleaver.
import { OVER } from '../actors/char_anim.js';
import { PROPS } from '../actors/char_props.js';
import { C } from '../actors/char_rig.js';
import { S, L } from '../actors/char_geo.js';
import { CROWD } from '../actors/char_roles.js';
const { sin, cos, PI } = Math, TAU = PI * 2, sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/** Put a hand somewhere in front of the body (metres on a 1.72 m person). */
const hand = (c, sk, side, x, y, z, elbow = 0.6, grip = 0.9, roll = 0) => { const o = side > 0 ? C.lap : C.rap, k = sk.k; c[o + 9] = 1; c[o + 10] = x * k; c[o + 11] = y * k + c[C.hy]; c[o + 12] = z * k; c[o + 13] = elbow; c[o + 8] = grip; c[o + 4] = roll; };
const down = (c, a, b = 0) => { c[C.nrx] += a * 0.5; c[C.drx] += a * 0.5; c[C.crx] += b; };
const ph = (st) => st.fd ?? (st.T * 0.4 + st.u) % 1;

Object.assign(OVER, {
  fd_pull(c, st, sk) { const t = ph(st), out = sm(0.08, 0.3, t) * sm(0.86, 0.66, t), scr = t > 0.34 && t < 0.62 ? sin((t - 0.34) / 0.28 * TAU * 1.5) : 0, y = 0.98 + (st.fdY || 0.3); hand(c, sk, -1, mix(-0.34, -0.02, out), y, 0.52, 0.7, 1.2); hand(c, sk, 1, mix(0.2, 0.06 + scr * 0.12, out), mix(1.02, y + 0.06, out), mix(0.3, 0.46, out), 0.6, 0.9); c[C.cry] += -0.3 * (1 - out) + scr * 0.08; c[C.dry] -= 0.25 * (1 - out); c[C.crx] += 0.1; down(c, 0.35); },
  fd_chop(c, st, sk) { const t = ph(st), hit = Math.abs(sin(t * PI * 5)) * (t < 0.8 ? 1 : 0.15); hand(c, sk, -1, -0.03, 1.04 + 0.17 * hit, 0.42, 0.75, 1.2); hand(c, sk, 1, 0.13, 1.02, 0.42, 0.6, 0.8); c[C.crx] += 0.12 + 0.03 * (1 - hit); down(c, 0.45); },
  fd_stir(c, st, sk) { const a = ph(st) * TAU; hand(c, sk, -1, -0.02 + sin(a) * 0.075, 1.2, 0.40 + cos(a) * 0.05, 0.75, 1.1); hand(c, sk, 1, 0.24, 1.0, 0.2, 0.5, 0.4); c[C.cry] += sin(a) * 0.04; c[C.crx] += 0.1; down(c, 0.4); },
  fd_fry(c, st, sk) { const a = ph(st) * TAU; hand(c, sk, -1, -0.06 + sin(a) * 0.1, 1.12 + 0.05 * sin(a * 2), 0.42, 0.7, 1.1); hand(c, sk, 1, 0.2, 1.02, 0.24, 0.5, 0.4); c[C.crx] += 0.12; down(c, 0.4); },
  fd_grill(c, st, sk) { const t = ph(st), a = t * TAU, turn = sin(a * 4) * (t < 0.55 ? 1 : 0), salt = t >= 0.6 ? sin(a * 9) : 0; hand(c, sk, -1, -0.17 + 0.05 * sin(a), 1.0 + (t >= 0.6 ? 0.26 + salt * 0.03 : 0.02), 0.38 + turn * 0.02, 0.75, 1.1, turn * 0.6); hand(c, sk, 1, 0.17 + 0.05 * sin(a), 1.0 + 0.015 * turn, 0.38, 0.7, 1.0, -turn * 0.6); c[C.crx] += 0.13; c[C.cry] += 0.08 * sin(a); down(c, 0.4); },
  fd_shake(c, st, sk) { const t = ph(st), on = sm(0, 0.1, t) * sm(0.85, 0.7, t), q = sin(t * TAU * 14) * on; hand(c, sk, -1, -0.10 + 0.05 * q, mix(1.08, 1.42, on) + 0.07 * q, mix(0.36, 0.27, on), 0.9, 1.0); hand(c, sk, 1, 0.02 + 0.05 * q, mix(1.06, 1.34, on) + 0.07 * q, mix(0.36, 0.27, on), 0.9, 1.0); c[C.crz] += 0.03 * q; c[C.smile] += 0.4; },
  fd_pound(c, st, sk) { const t = ph(st), h = 0.5 - 0.5 * cos(t * TAU * 5); hand(c, sk, -1, -0.02, 1.2 + 0.2 * h, 0.38, 0.9, 1.4); hand(c, sk, 1, 0.03, 1.12 + 0.2 * h, 0.38, 0.9, 1.4); c[C.crx] += 0.14 - 0.1 * h; c[C.hy] -= 0.02 * (1 - h) * sk.k; down(c, 0.35); },
  fd_press(c, st, sk) { const b = Math.abs(sin(ph(st) * TAU)); c[C.hy] += (0.10 * b - 0.06) * sk.k; hand(c, sk, -1, -0.24, 0.98, 0.10, 0.8, 1.3); hand(c, sk, 1, 0.24, 0.98, 0.10, 0.8, 1.3); c[C.crx] += 0.12 - 0.08 * b; c[C.smile] += 0.3; },
  fd_wok(c, st, sk) { const a = ph(st) * TAU * 2, up = Math.max(0, sin(a)); hand(c, sk, 1, 0.09, 1.04 + 0.13 * up, 0.42 - 0.1 * cos(a), 0.6, 1.3); hand(c, sk, -1, -0.16, 1.14 + 0.05 * cos(a), 0.44 + 0.07 * sin(a + 1), 0.7, 1.1); c[C.crx] += 0.08 - 0.06 * up; c[C.hrz] += 0.03 * cos(a); down(c, 0.3); },
  fd_flipiron(c, st, sk) { const t = ph(st), f = sm(0.45, 0.55, t) * sm(0.7, 0.6, t); hand(c, sk, -1, -0.06, 1.1 + 0.16 * f, 0.36 - 0.05 * f, 0.7, 1.3, f * 2.4); hand(c, sk, 1, 0.16, 1.06, 0.36, 0.6, 0.9); c[C.crx] += 0.12; down(c, 0.4); },
  fd_push(c, st, sk) { hand(c, sk, -1, -0.24, 1.0, 0.36, 0.5, 1.2); hand(c, sk, 1, 0.24, 1.0, 0.36, 0.5, 1.2); c[C.crx] += 0.05; },
  fd_serve(c, st, sk) { const t = Math.min(1, st.fdS ?? 1); hand(c, sk, -1, -0.12, mix(1.0, 1.14, t), mix(0.3, 0.5, t), 0.5, 0.6, -1.0); hand(c, sk, 1, 0.12, mix(1.0, 1.12, t), mix(0.3, 0.48, t), 0.5, 0.6, -1.0); c[C.crx] += 0.1 * t; c[C.smile] += 0.7; },
  // eating and drinking on foot: st.fdSip 0 = carried at the chest, 1 = at the mouth
  fd_hold(c, st, sk) { const s = st.fdSip || 0; hand(c, sk, -1, mix(-0.17, -0.035, s), mix(1.10, 1.445, s), mix(0.27, 0.18, s), mix(0.4, 0.6, s), 1.0); c[C.drx] += -0.10 * s; c[C.jaw] += 0.12 * s; },
  fd_bite(c, st, sk) { const s = st.fdSip || 0, chew = st.fdChew || 0; hand(c, sk, -1, mix(-0.18, -0.06, s), mix(1.14, 1.42, s), mix(0.28, 0.2, s), mix(0.4, 0.55, s), 1.1); c[C.drx] += 0.10 * s; c[C.jaw] += 0.75 * sm(0.55, 0.95, s) + chew * 0.25 * Math.max(0, sin(st.T * 11)); c[C.squint] += 0.25 * chew; c[C.smile] += 0.6 * chew; },
  fd_hic(c, st) { const e = Math.max(0, 1 - (st.fdHic || 0) / 0.35), j = sin(e * PI); c[C.crx] -= 0.16 * j; c[C.drx] -= 0.2 * j; c[C.hy] += 0.03 * j; c[C.brow] += 1.3 * j; c[C.jaw] += 0.3 * j; },
});

// ---- things in other people's hands (palette colours of whoever holds them) ----------------------------------------------------------------------
const cup = (m, b, h, r, slot, far) => { m.tube([[0, -h * 0.45, 0.02, r * 0.74], [0, h * 0.5, 0.02, r], [0, h * 0.54, 0.02, r * 1.05], [0, h * 0.57, 0.02, 0.001]], 12, 6, { slot: S.white, bone: b }); m.tube([[0, -h * 0.4, 0.02, r * 0.79], [0, h * 0.28, 0.02, r * 0.99]], 12, 2, { slot, bone: b }); if (!far) m.tube([[0.004, h * 0.45, 0.02, 0.0045], [0.016, h * 0.95, 0.028, 0.0045]], 5, 2, { slot: S.lip, bone: b }); };
Object.assign(PROPS, {
  fd_tea: { hand: 'R', up: true, build(m, b, lod) { cup(m, b, 0.15, 0.044, S.bag2, lod === 2); } }, fd_soy: { hand: 'R', up: true, build(m, b, lod) { cup(m, b, 0.11, 0.036, S.white, lod === 2); } },
  fd_skewer: { hand: 'R', up: true, build(m, b) { m.tube([[0, -0.09, 0.02, 0.0022], [0, 0.21, 0.05, 0.0018]], 4, 2, { slot: S.metal, bone: b }); for (let i = 0; i < 5; i++) m.ball(0, 0.035 + i * 0.031, 0.032 + i * 0.0031, 0.0145, 0.0155, 0.0135, 8, 6, { slot: S.lip, bone: b, rough: -0.2 }); } },
  fd_bun: { hand: 'R', up: true, build(m, b) { m.ball(0, 0.02, 0.03, 0.036, 0.029, 0.036, 12, 8, { slot: S.white, bone: b }); m.ball(0, 0.047, 0.03, 0.013, 0.006, 0.013, 8, 5, { slot: S.lip, bone: b }); } },
  fd_youtiao: { hand: 'R', up: true, build(m, b) { for (const s of [-1, 1]) m.tube([[s * 0.01, -0.08, 0.02, 0.012], [s * 0.011, 0.02, 0.025, 0.014], [s * 0.01, 0.15, 0.03, 0.011]], 8, 8, { slot: S.bag, bone: b, round: 10, layer: L.straw }); } },
  fd_chop: { hand: 'R', build(m, b) { for (const s of [-1, 1]) m.tube([[s * 0.004, 0.07, 0.02, 0.0034], [s * 0.003, -0.05, 0.05, 0.003], [s * 0.0015, -0.13, 0.075, 0.0022]], 5, 3, { slot: S.bag, bone: b }); } },
  fd_spoon: { hand: 'R', build(m, b) { m.tube([[0, 0.06, 0.02, 0.0045], [0, -0.05, 0.045, 0.004], [0, -0.09, 0.055, 0.006]], 6, 4, { slot: S.white, bone: b, rough: -0.3 }); m.ball(0, -0.115, 0.062, 0.017, 0.022, 0.007, 10, 6, { slot: S.white, bone: b, rough: -0.4, tilt: -0.35 }); } },
  fd_box: { hand: 'R', up: true, far: true, build(m, b) { m.box(0, -0.13, 0.02, 0.085, 0.045, 0.06, { slot: S.white, bone: b, n: 0.22 }); m.box(0, -0.075, 0.02, 0.087, 0.01, 0.062, { slot: S.bag2, bone: b, n: 0.2 }); m.tube([[-0.05, -0.08, 0.02, 0.004], [0, 0, 0.02, 0.004], [0.05, -0.08, 0.02, 0.004]], 5, 8, { slot: S.white, bone: b, up: [0, 0, 1] }); } },
  fd_bowl: { hand: 'R', up: true, build(m, b) { m.tube([[0, 0.0, 0.03, 0.03], [0, 0.018, 0.03, 0.036], [0, 0.05, 0.03, 0.072], [0, 0.072, 0.03, 0.082], [0, 0.07, 0.03, 0.076], [0, 0.056, 0.03, 0.068]], 16, 12, { slot: S.white, bone: b, rough: -0.4 }); m.ball(0, 0.055, 0.03, 0.07, 0.008, 0.07, 14, 4, { slot: S.lip, bone: b, rough: -0.4 }); m.tube([[0.02, 0.05, 0.03, 0.003], [0.085, 0.14, 0.05, 0.003]], 4, 2, { slot: S.bag, bone: b }); } },
});
/** Arm layer that suits each carried thing. */
export const HAND_POSE = { fd_tea: 'cup', fd_soy: 'cup', fd_skewer: 'cup', fd_bun: 'cup', fd_youtiao: 'cup', fd_box: 'bag', fd_bowl: 'carry' };
export const TAKE = { cheung: 'fd_box', soy: 'fd_soy', dimsum: 'fd_bun', coffee: 'cup', pork: 'fd_box', beef: 'fd_box', wonton: 'fd_box', tea: 'fd_tea', lemon: 'fd_tea', egg: 'fd_bun', coconut: 'fd_box', dai: 'fd_box', claypot: 'fd_box', bbq: 'fd_skewer', oyster: 'fd_skewer', bingji: 'fd_bowl' };

// ---- cooks: the crowd had one apron, a street of kitchens needs more. Appended variants 1–4 of the role `vendor`.
const man = (o) => ({ h: 1.72, sex: 'm', ...o }), older = { age: 0.8, smile: 0.8, lidDrop: 0.34, ear: 1.1, nose: 1.1 };
if (CROWD.vendor.length < 2) CROWD.vendor.push(
  { body: man({ muscle: 0.7, fat: 0.35, belly: 0.35, shoulder: 0.178 }), face: { jaw: 1.06, nose: 1.1 }, hair: 'crop', shoe: 'sneaker', top: { kind: 'tank', layer: L.cotton }, bottom: { kind: 'shorts', len: 0.52, wide: 0.03 }, extra: ['apron', 'towel'], c: (r) => ({ top: '#f4f1e8', outer: r.pick(['#26344a', '#2f6b5e', '#3a2a24']), bottom: r.pick(['#2d2f36', '#403a33']), shoe: '#2a2522', bag: '#f2efe6', bag2: '#c8322b', face: [0.35, 0.45, 0.2] }) },
  { old: 0.7, body: man({ h: 1.68, belly: 0.75, fat: 0.6 }), face: { ...older, round: 0.7, jaw: 1.08 }, hair: 'buzz', wear: ['stache'], shoe: 'leather', top: { kind: 'polo', trim: S.top2, sleeve: 0.45 }, bottom: { kind: 'pants', wide: 0.02 }, extra: ['apron'], c: (r) => ({ top: r.pick(['#b8412c', '#c98f2c', '#5b7a8c']), top2: '#f4ead0', outer: '#f4f1e8', bottom: '#2d2f36', shoe: '#1f1b1b', bag2: '#c8322b', face: [0.35, 0.4, 0.75] }) },
  { body: man({ h: 1.76, muscle: 0.35 }), face: { jaw: 0.97 }, hair: 'tousled', shoe: 'sneaker', top: { kind: 'tee', sleeve: 0.46, wide: 0.02 }, bottom: { kind: 'pants', layer: L.denim }, extra: ['apron'], c: (r) => ({ top: r.pick(['#3d5a80', '#2f7a52', '#22303f']), outer: r.pick(['#b58a58', '#c22a1e', '#2b6f8c']), bottom: '#2b3a4d', shoe: '#e9e6df', bag2: '#f0b23c', face: [0.4, 0.3, 0] }) },
  { body: { h: 1.6, sex: 'f', shoulder: 0.15, hip: 0.092, bust: 0.4 }, face: { fem: 1, smile: 0.9, jaw: 0.9, nose: 0.88, browT: 0.7, lips: 1.12, eye: 1.12, lidDrop: 0.14 }, hair: 'pony', hat: 'cap', shoe: 'sneaker', top: { kind: 'tee', sleeve: 0.45 }, bottom: { kind: 'pants', wide: 0.022 }, extra: ['apron'], c: () => ({ top: '#f4f1e8', outer: '#138a8a', bottom: '#2b3a4d', hat: '#138a8a', hat2: '#f0b23c', shoe: '#f2efe6', bag2: '#f0b23c', face: [0.7, 0, 0] }) });
