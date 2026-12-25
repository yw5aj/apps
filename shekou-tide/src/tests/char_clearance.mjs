// How deep do arms sink into the body? Skins the real LOD1 mesh on the CPU, carries every sleeve / hand vertex back into the torso's (or the
// thigh's) bind space and measures its distance under the outermost garment, bag or strap there. Depths in cm.
// CLI: node tests/char_clearance.mjs [rows|clips] [role filter] [clip filter]
import { buildPerson } from '../js/actors/char_outfits.js'; import { CAST, CROWD, personSpec } from '../js/actors/char_roles.js'; import { Rig, B, NB, ROW } from '../js/actors/char_rig.js'; import { Animator } from '../js/actors/char_anim.js'; import { torsoW } from '../js/actors/char_geo.js'; import { PROPS } from '../js/actors/char_props.js';
export const everyone = () => [...Object.keys(CAST).map((k) => personSpec(k)), ...Object.entries(CROWD).flatMap(([k, l]) => l.map((_, i) => personSpec(k, 1, { variant: i })))];
const NA = 72, DY = 0.01, TAU = Math.PI * 2, TORSO = new Set([B.hips, B.spine, B.chest, B.coat]), SIDE = { L: [B.armL, B.foreL, B.handL, B.finL], R: [B.armR, B.foreR, B.handR, B.finR] };
/** Outer radius map of a set of triangles around a vertical axis at (ax, az). */
class Hull {
  constructor(y0, y1, ax = 0, az = 0) { this.y0 = y0; this.ax = ax; this.az = az; this.ny = Math.ceil((y1 - y0) / DY) + 1; this.r = new Float32Array(NA * this.ny); }
  add(P, a, b, c) { const n = 14; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v, x = P[a] * u + P[b] * v + P[c] * w - this.ax, y = P[a + 1] * u + P[b + 1] * v + P[c + 1] * w, z = P[a + 2] * u + P[b + 2] * v + P[c + 2] * w - this.az, q = Math.round((y - this.y0) / DY); if (q < 0 || q >= this.ny) continue; const s = Math.round((Math.atan2(x, z) / TAU + 1) * NA) % NA, k = q * NA + s, r = Math.hypot(x, z); if (r > this.r[k]) this.r[k] = r; } }
  /** Depth of a point below the surface (0 outside). */
  depth(x, y, z) { x -= this.ax; z -= this.az; const q = Math.round((y - this.y0) / DY); if (q < 1 || q >= this.ny - 1) return 0; const s = Math.round((Math.atan2(x, z) / TAU + 1) * NA) % NA, R = Math.hypot(x, z), r = this.r[q * NA + s]; if (!r || R >= r) return 0; let m = (r - R) ** 2; for (let j = -7; j <= 7; j++) { const Y = q + j; if (Y < 0 || Y >= this.ny) continue; for (let i = -14; i <= 14; i++) { const A = (s + i + NA) % NA, g = this.r[Y * NA + A]; if (!g) continue; const a = A / NA * TAU, dx = Math.sin(a) * g - x, dz = Math.cos(a) * g - z, d = dx * dx + dz * dz + (Y * DY + this.y0 - y) ** 2; if (d < m) m = d; } } return Math.sqrt(m); }
}
export class Body {
  constructor(spec, lod = 1) {
    const p = buildPerson(spec, lod), g = p.geometry, P = g.attributes.position.array, si = g.attributes.aSi.array, sw = g.attributes.aSw.array, ix = g.index.array, n = P.length / 3, sk = this.sk = buildPerson(spec, 2).sk; this.spec = spec; this.P = P; this.si = si; this.sw = sw; this.arm = { L: [], R: [] }; this.leg = { L: [], R: [] }; this.w = torsoW(sk);
    const dom = new Int16Array(n); for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let j = 0; j < 4; j++) if (sw[i * 4 + j] > w) { w = sw[i * 4 + j]; b = si[i * 4 + j]; } dom[i] = b; }
    for (let i = 0; i < n; i++) for (const [s, l] of Object.entries(SIDE)) { if (l.includes(dom[i])) { const g2 = s === 'L' ? 1 : -1, d = [P[i * 3] - g2 * sk.sh, P[i * 3 + 1] - sk.shY], t = d[0] * g2 * Math.sin(0.66) - d[1] * Math.cos(0.66); this.arm[s].push([i, t]); } if (dom[i] === B['thigh' + s] || dom[i] === B['shin' + s]) if (P[i * 3 + 1] < sk.hipY - 0.12 * sk.k) this.leg[s].push(i); }
    this.torso = new Hull(sk.hipY - 0.12 * sk.k, sk.y(0.80)); this.th = { L: new Hull(sk.kneeY, sk.hipY - 0.1 * sk.k, sk.hip, 0), R: new Hull(sk.kneeY, sk.hipY - 0.1 * sk.k, -sk.hip, 0) };
    for (let t = 0; t < ix.length; t += 3) { const a = ix[t], b = ix[t + 1], c = ix[t + 2]; if (TORSO.has(dom[a]) && TORSO.has(dom[b]) && TORSO.has(dom[c])) this.torso.add(P, a * 3, b * 3, c * 3); for (const s of ['L', 'R']) if (dom[a] === B['thigh' + s] && dom[b] === B['thigh' + s] && dom[c] === B['thigh' + s]) this.th[s].add(P, a * 3, b * 3, c * 3); }
    this.rig = new Rig(sk); this.m = new Float32Array(ROW * 4);
  }
  pose(c) { this.rig.solve(c); this.rig.write(this.m, 0); }
  skin(i, o) { const P = this.P, m = this.m; let X = 0, Y = 0, Z = 0, S = 0; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; for (let j = 0; j < 4; j++) { const w = this.sw[i * 4 + j]; if (!w) continue; const b = this.si[i * 4 + j] * 12; S += w; X += w * (m[b] * x + m[b + 1] * y + m[b + 2] * z + m[b + 3]); Y += w * (m[b + 4] * x + m[b + 5] * y + m[b + 6] * z + m[b + 7]); Z += w * (m[b + 8] * x + m[b + 9] * y + m[b + 10] * z + m[b + 11]); } o[0] = X / S; o[1] = Y / S; o[2] = Z / S; return o; }
  /** Undo the skinning of bone blend (b0·(1−t) + b1·t). */
  back(p, b0, b1, t, o) { const m = this.m, M = []; for (let i = 0; i < 12; i++) M[i] = m[b0 * 12 + i] * (1 - t) + m[b1 * 12 + i] * t; const x = p[0] - M[3], y = p[1] - M[7], z = p[2] - M[11]; o[0] = M[0] * x + M[4] * y + M[8] * z; o[1] = M[1] * x + M[5] * y + M[9] * z; o[2] = M[2] * x + M[6] * y + M[10] * z; return o; }
  toTorso(p, o) { const q = { x: 0, y: 0, z: 0, b: [0, 0, 0, 0], w: [0, 0, 0, 0] }; this.back(p, B.chest, B.chest, 0, o); for (let i = 0; i < 4; i++) { q.x = o[0]; q.y = o[1]; this.w(q); this.back(p, q.b[0], q.b[1], q.w[1], o); } return o; }
  /** → {fore, upper, thigh, legs}: worst depth in cm of forearm+hand and lower upper-arm in the torso (with bags), hand in a thigh, leg in leg. */
  measure() {
    const r = { fore: 0, upper: 0, thigh: 0, legs: 0, at: null }, p = [0, 0, 0], o = [0, 0, 0], sk = this.sk;
    for (const s of ['L', 'R']) for (const [i, t] of this.arm[s]) { if (t < sk.ua * 0.55) continue; this.skin(i, p); this.toTorso(p, o); const d = this.torso.depth(o[0], o[1], o[2]) * 100, f = t > sk.ua * 0.98 ? 'fore' : 'upper'; if (d > r[f]) { r[f] = d; if (f === 'fore') r.at = [s, +(t / (sk.ua + sk.fa)).toFixed(2), ...o.map((v) => +v.toFixed(2))]; } if (t > sk.ua * 0.98) for (const g of ['L', 'R']) { this.back(p, B['thigh' + g], B['thigh' + g], 0, o); const e = this.th[g].depth(o[0], o[1], o[2]) * 100; if (e > r.thigh) r.thigh = e; } }
    for (const [s, g] of [['L', 'R'], ['R', 'L']]) for (const i of this.leg[s]) { this.skin(i, p); this.back(p, B['thigh' + g], B['thigh' + g], 0, o); const e = this.th[g].depth(o[0], o[1], o[2]) * 100; if (e > r.legs) r.legs = e; }
    return r;
  }
}
const W = { y: 0.36, z: 0.42, r: 0.17, tilt: 0.45 }, RIDE = { y: 0.33, z: 0.52, r: 0.28, tilt: 0, floor: -0.42, feet: 0.36, ground: -0.74 };
/** [label, clip, speed, opts]; opts.over adds an arm layer, opts.lean a turn lean, opts.back walks backwards. */
export const CASES = [['stroll', 'walk', 0.9], ['walk', 'walk', 1.5], ['fast walk', 'walk', 2.2], ['jog', 'run', 3], ['run', 'run', 3.9], ['fast run', 'run', 5.4], ['sprint', 'run', 7.1], ['turn', 'run', 4.5, { lean: 0.28, acc: 0.12 }], ['brake', 'run', 3.5, { lean: -0.28, acc: -0.16 }], ['backward', 'walk', 1.2, { back: true }],
  ['idle', 'idle', 0], ['jump', 'jump', 0], ['fall', 'fall', 0], ['land', 'land', 0], ['tumble', 'tumble', 0], ['getup', 'getup', 0], ['climb', 'climb', 0], ['open', 'open', 0], ['sit', 'sit', 0], ['drive', 'drive', 0, { steer: 1 }], ['passenger', 'passenger', 0], ['ride', 'ride', 0, { steer: 0.6 }], ['helm', 'helm', 0, { wheel: { y: 1.02, z: 0.46, r: 0.22 } }], ['swim', 'swim', 1.2],
  ['walk+phone', 'walk', 1.3, { over: 'phone' }], ['walk+text', 'walk', 1.2, { over: 'text' }], ['walk+carry', 'walk', 1.3, { over: 'carry' }], ['walk+umbrella', 'walk', 1.3, { over: 'umbrella' }], ['run+umbrella', 'run', 3.6, { over: 'umbrella' }], ['walk+bag', 'walk', 1.3, { over: 'bag' }], ['walk+cup', 'walk', 1.3, { over: 'cup' }], ['walk+fan', 'walk', 1, { over: 'fan' }], ['idle+film', 'idle', 0, { over: 'film' }], ['idle+camera', 'idle', 0, { over: 'camera' }],
  ['talk', 'talk', 0], ['listen', 'listen', 0], ['clap', 'clap', 0], ['lean', 'lean', 0], ['shocked', 'shocked', 0], ['shout', 'shout', 0], ['crouch', 'crouch', 0], ['cower', 'cower', 0], ['dance', 'dance', 0], ['wave', 'wave', 0]];
const DUR = { jump: 0.7, fall: 1.2, land: 0.5, tumble: 1.1, getup: 2, climb: 0.7, open: 0.55 };
export function run(body, [label, clip, speed, o = {}], n = 8) {
  const worst = { fore: 0, upper: 0, thigh: 0, legs: 0, at: null }, an = new Animator(body.sk, body.spec.gait || 'easy', 0.4), st = an.st; an.set(clip, speed); an.blend = 1; if (o.over) { an.setOverlay(o.over); an.ow = 1; } st.steer = o.steer || 0; st.turnLean = o.lean || 0; st.accLean = o.acc || 0; st.backward = !!o.back; if (o.wheel) st.wheel = { ...W, ...o.wheel }; if (clip === 'ride') st.wheel = { ...W, ...RIDE }; const loco = clip === 'walk' || clip === 'run';
  for (let i = 0; i < n; i++) { if (loco) { st.phase = i / n; st.t = st.T = i * 0.37; an.ow = o.over ? 1 : 0; body.pose(an.update(0)); } else { if (o.steer) st.steer = o.steer * (i % 2 ? 1 : -1); body.pose(an.update(DUR[clip] ? DUR[clip] / n : 0.43)); } const r = body.measure(); for (const k of ['fore', 'upper', 'thigh', 'legs']) if (r[k] > worst[k]) { worst[k] = r[k]; if (k === 'fore') worst.at = [i, ...r.at]; } }
  return { label, ...worst };
}
void PROPS; void NB;
if (process.argv[1] === import.meta.filename) {
  const [, , mode = 'clips', rf = '', cf = ''] = process.argv, who = everyone().filter((s) => s.key.match(rf)), cs = CASES.filter((c) => c[0].match(cf)), all = []; for (const s of who) { const b = new Body(s); for (const c of cs) all.push({ who: s.key, ...run(b, c) }); }
  const f = (v) => v.toFixed(1).padStart(5); if (mode === 'rows') for (const r of all) console.log(r.who.padEnd(14), r.label.padEnd(14), f(r.fore), f(r.upper), f(r.thigh), f(r.legs), JSON.stringify(r.at));
  else for (const [key, l] of [['label', cs.map((c) => c[0])], ['who', who.map((s) => s.key)]]) { console.log('\n' + key.padEnd(14), ' fore upper thigh  legs   (worst cm over the rest)'); for (const k of l) { const R = all.filter((r) => r[key] === k), m = (q) => R.reduce((a, r) => r[q] > a[q] ? r : a); const w = m('fore'); console.log(k.padEnd(14), f(w.fore), f(m('upper').upper), f(m('thigh').thigh), f(m('legs').legs), '  ', key === 'label' ? w.who : w.label, JSON.stringify(w.at)); } }
}
