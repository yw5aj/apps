// 中华白海豚: a small pod that sometimes keeps the boat company. Pink adults, a grey calf, slow rolls and now and then a proper leap.
import { Geo, mat, instanced, setInst, TAU, sin, cos, PI, max } from './seaside_kit.js';
const SK = mat('#ffffff', 0.32, 0, 0, 0, 1), BELLY = mat('#f7e4dd', 0.36), DARK = mat('#2a2326', 0.3);
export function dolphinGeo(lo) {
  const g = new Geo(), n = lo ? 9 : 16, m = lo ? 8 : 12; // snout at +z, 2.5 m long, slight arch baked in
  const prof = [[1.25, 0.012, -0.05], [1.18, 0.035, -0.045], [1.0, 0.05, -0.035], [0.93, 0.075, -0.02], [0.84, 0.15, 0.02], [0.62, 0.225, 0.04], [0.25, 0.27, 0.05], [-0.2, 0.25, 0.04], [-0.62, 0.17, 0.01], [-0.95, 0.085, -0.03], [-1.18, 0.04, -0.07]];
  const at = (t) => { const x = t * (prof.length - 1), i = Math.min(prof.length - 2, x | 0), f = x - i, a = prof[i], b = prof[i + 1]; return a.map((v, k) => v + (b[k] - v) * f); };
  const fn = (u, v) => { const [z, r, y] = at(v), a = u * TAU, fl = v > 0.72 ? 1 - (v - 0.72) * 1.8 : 1; return [cos(a) * r * 0.86 * fl, y + sin(a) * r, z]; };
  g.grid(m, n, fn, (u, v, p) => (sin(u * TAU) < -0.45 && v > 0.12 && v < 0.75 ? BELLY : SK), { closed: true, inside: true });
  const fin = (P, s = SK) => { const V = P.map((p) => g.v3(...p)); g.quad(V[0], V[1], V[2], V[3], s); g.quad(V[3], V[2], V[1], V[0], s); };
  fin([[0, 0.27, 0.12], [0.0, 0.27, -0.42], [0, 0.44, -0.33], [0, 0.45, -0.2]]); for (const s of [-1, 1]) { fin([[s * 0.2, -0.05, 0.55], [s * 0.18, -0.1, 0.32], [s * 0.5, -0.22, 0.18], [s * 0.52, -0.2, 0.3]]); fin([[0, -0.07, -1.1], [0, -0.07, -1.24], [s * 0.36, -0.08, -1.42], [s * 0.3, -0.07, -1.25]]); if (!lo) g.box(s * 0.105, 0.05, 0.86, 0.02, 0.022, 0.03, DARK); }
  return g.build();
}
export function createDolphins(K) {
  const N = 6, im = instanced(dolphinGeo(K.tier < 1), K.mats.inst, N, { name: 'dolphins' }), pod = [], D = { active: false, t: 0, dur: 0, x: 0, z: 0, seen: false, list: pod }; im.visible = false; K.group.add(im);
  const PINK = ['#f0b2ab', '#eca79f', '#f3c1b6', '#e9b9b4', '#a9a2a6', '#efaea2'];
  /** side: +1 port, -1 starboard of the boat pose b. */
  D.start = (b, side = 1, dur = 46) => { D.active = true; D.t = 0; D.dur = dur; D.side = side; im.visible = true; im.count = N; for (let i = 0; i < N; i++) { pod[i] = { a: side * (12.5 + (i % 3) * 4.5 + K.rng() * 2.5), f: 13 + (i >> 1) * -6 + K.rng() * 4, ph: K.rng() * 6 + i * 1.1, per: 4.6 + K.rng() * 1.8, s: i === 4 ? 0.78 : 1.12 + K.rng() * 0.16, leap: i === 1 || i === 3, up: false, x: 0, y: -3, z: 0 }; im.tint(i, PINK[i]); } D.x = b.x; D.z = b.z; D.yaw = b.yaw; };
  D.stop = () => { D.active = false; im.visible = false; im.count = 0; };
  D.update = (dt, b) => {
    if (!D.active) return; D.t += dt; if (D.t > D.dur) { D.stop(); return; } const k = Math.min(1, dt * 0.8); D.x += (b.x - D.x) * k + sin(b.yaw) * b.v * dt * (1 - k); D.z += (b.z - D.z) * k + cos(b.yaw) * b.v * dt * (1 - k); let dy = b.yaw - D.yaw; dy = Math.atan2(sin(dy), cos(dy)); D.yaw += dy * Math.min(1, dt); const s = sin(D.yaw), c = cos(D.yaw), away = max(0, D.t - D.dur + 9) * 2.4, come = max(0, 6 - D.t) * 3; let cx = 0, cz = 0;
    for (let i = 0; i < N; i++) {
      const p = pod[i], u = ((D.t + p.ph) / p.per) % 1, big = p.leap && Math.floor((D.t + p.ph) / p.per) % 3 === 1, win = big ? 0.36 : 0.5, on = u < win, w = u / win, H = big ? 1.7 : 0.56, a = p.a + D.side * (away + come) + sin(D.t * 0.3 + p.ph) * 1.6, f = p.f + (on ? (w - 0.5) * (big ? 5.4 : 3) : 0) - away * 0.6 + sin(D.t * 0.21 + p.ph * 2) * 2.5; const x = D.x + a * c + f * s, z = D.z - a * s + f * c, wy = K.water(x, z); const y = on ? wy - 0.3 + sin(PI * w) * H : wy - 1.7, pitch = on ? -Math.atan2(cos(PI * w) * H * PI, big ? 5.4 : 3.4) : 0; p.x = x; p.y = y; p.z = z; cx += x; cz += z;
      setInst(im, i, x, y, z, D.yaw, pitch, sin(p.ph) * 0.12, on ? p.s : 0.001); if (on !== p.up) { p.up = on; K.ctx.water?.splash?.(x, z, big ? 0.55 : 0.12); if (big || i === 0) K.sfx(big ? 'splash' : 'splash_small', { x, z, vol: 0.5 }); }
    }
    D.cx = cx / N; D.cz = cz / N; im.instanceMatrix.needsUpdate = true;
  }; return D;
}
