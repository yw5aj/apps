// Built things that belong to the ground: the 微波山 tunnel with its portals, seafront railings and ladders, lagoon footbridges, quay edges.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';
import { canvasTex, grain, normalFromHeight } from './tex.js';
import { KERB, M } from './ground_field.js';

/** Growing triangle soup with position / normal / uv, one per material and chunk. */
class Soup {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  quad(a, b, c, d, n, ua = [0, 0], ub = [1, 0], uc = [1, 1], ud = [0, 1]) {   // a→b→c→d counter-clockwise seen from n
    const k = this.p.length / 3, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], g = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], ok = g[0] * n[0] + g[1] * n[1] + g[2] * n[2] >= 0;
    this.p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) this.n.push(...n); this.u.push(...ua, ...ub, ...uc, ...ud); ok ? this.i.push(k, k + 1, k + 2, k, k + 2, k + 3) : this.i.push(k, k + 2, k + 1, k, k + 3, k + 2);
  }
  /** beam from A to B with cross-section w (sideways) × h; uv in metres */
  beam(A, B, w, h, caps = true) {
    const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz) || 1, d = [dx / L, dy / L, dz / L], hl = Math.hypot(d[0], d[2]); const r = hl > 0.01 ? [-d[2] / hl, 0, d[0] / hl] : [1, 0, 0], up = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]]; if (up[1] < 0) { up[0] = -up[0]; up[1] = -up[1]; up[2] = -up[2]; }
    const at = (P, a, b) => [P[0] + r[0] * a * w / 2 + up[0] * b * h / 2, P[1] + r[1] * a * w / 2 + up[1] * b * h / 2, P[2] + r[2] * a * w / 2 + up[2] * b * h / 2], neg = (v) => [-v[0], -v[1], -v[2]];
    for (const [a, b, c, e, n, s] of [[-1, 1, 1, 1, up, w], [1, 1, 1, -1, r, h], [1, -1, -1, -1, neg(up), w], [-1, -1, -1, 1, neg(r), h]]) this.quad(at(A, a, b), at(B, a, b), at(B, c, e), at(A, c, e), n, [0, 0], [L, 0], [L, s], [0, s]);
    if (caps) { this.quad(at(A, -1, -1), at(A, 1, -1), at(A, 1, 1), at(A, -1, 1), neg(d), [0, 0], [w, 0], [w, h], [0, h]); this.quad(at(B, -1, -1), at(B, 1, -1), at(B, 1, 1), at(B, -1, 1), d, [0, 0], [w, 0], [w, h], [0, h]); }
  }
  tube(A, B, r, seg = 6) {
    const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), s = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), u = s.cross(d).normalize(), v = d.clone().cross(u), k = this.p.length / 3;
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), n = [u.x * x + v.x * y, u.y * x + v.y * y, u.z * x + v.z * y]; for (const [P, t] of [[A, 0], [B, 1]]) { this.p.push(P[0] + n[0] * r, P[1] + n[1] * r, P[2] + n[2] * r); this.n.push(...n); this.u.push(i / seg, t); } }
    for (let i = 0; i < seg; i++) { const a = k + i * 2; this.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); return g; }
}

export function createStructures(ctx, F, groundMat, yards = []) {
  const { MAP, mapq, scene, colliders } = ctx, group = new THREE.Group(); group.name = 'groundStructures'; scene.add(group); const rng = makeRng(4711), disposables = [];
  const mats = {
    steel: new THREE.MeshStandardMaterial({ color: 0x9aa3a8, metalness: 0.85, roughness: 0.34 }), dark: new THREE.MeshStandardMaterial({ color: 0x2c3338, metalness: 0.5, roughness: 0.5 }),
    stone: null, wood: null, tile: null, strip: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.75, 2.3) }), sign: null, soil: new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 }), leaf: null, exit: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 1.5, 0.55) }), stripe: null,
  };
  const stoneCan = canvasTex(256, 256, (g) => {
    g.fillStyle = '#a39c90'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const v = 146 + rng() * 34; g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(c * 128 + (r % 2) * 64 + 1.5, r * 64 + 1.5, 125, 61); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = rng() < 0.5 ? '#0001' : '#fff2'; g.fillRect(rng() * 256, rng() * 256, 1 + rng() * 2, 1 + rng() * 2); } const s = g.createLinearGradient(0, 0, 0, 256); void s; grain(g, 256, 256, 0.10, 3);
  }, { repeat: [1 / 2.4, 1 / 2.4] });
  mats.stone = new THREE.MeshStandardMaterial({ map: stoneCan, normalMap: normalFromHeight(stoneCan, 1.6, { repeat: [1 / 2.4, 1 / 2.4] }), roughness: 0.82 });
  mats.wood = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { for (let i = 0; i < 16; i++) { const v = rng(); g.fillStyle = `rgb(${118 + v * 34},${84 + v * 28},${58 + v * 22})`; g.fillRect(0, i * 16, 256, 15); g.fillStyle = '#1d130c'; g.fillRect(0, i * 16 + 15, 256, 1.4); for (let k = 0; k < 9; k++) { g.fillStyle = '#0000001c'; g.fillRect(rng() * 200, i * 16 + rng() * 14, 40 + rng() * 90, 1); } } grain(g, 256, 256, 0.08, 5); }, { repeat: [0.4, 0.4] }), roughness: 0.75 });
  mats.stripe = new THREE.MeshStandardMaterial({ map: canvasTex(128, 32, (g) => { g.fillStyle = '#c9971c'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#23231f'; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 64, 32); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 + 64, 0); g.lineTo(i * 64 + 32, 32); g.fill(); } grain(g, 128, 32, 0.12, 8); }, { repeat: [0.8, 2] }), roughness: 0.7 });
  const add = (soup, mat, { cast = true, receive = true, name } = {}) => { if (!soup.i.length) return null; const m = new THREE.Mesh(soup.geometry(), mat); m.castShadow = cast; m.receiveShadow = receive; m.matrixAutoUpdate = false; m.name = name || ''; group.add(m); disposables.push(m.geometry); return m; };
  const CH = 384, cells = new Map(), soupAt = (x, z, mat) => { const k = `${Math.floor(x / CH)},${Math.floor(z / CH)},${mat}`; let s = cells.get(k); if (!s) cells.set(k, s = new Soup()); return s; };

  // ------------------------------------------------------------------ tunnel
  const T = F.tunnel, TL = T.len, W = T.half, at = (t, c, y) => [T.a[0] + T.dx * t - T.dz * c, y, T.a[1] + T.dz * t + T.dx * c], cx = [-T.dz, 0, T.dx], ax = [T.dx, 0, T.dz], SPRING = 3.3, RISE = 3.3;
  const prof = [[W, KERB], [W, SPRING]]; for (let i = 1; i <= 20; i++) { const a = i / 20 * Math.PI; prof.push([W * Math.cos(a), SPRING + RISE * Math.sin(a)]); } prof.push([-W, KERB]);
  {
    // floor in the ground material so tyres meet the same asphalt
    const pos = [], nor = [], idx = [], push = (P, n, mat) => { pos.push(...P); nor.push(n[0] * 127, n[1] * 127, n[2] * 127, mat); return pos.length / 3 - 1; }, face = (a, b, c, d, n, mat) => { const k = [a, b, c, d].map((p) => push(p, n, mat)); const e = new THREE.Vector3().subVectors(new THREE.Vector3(...b), new THREE.Vector3(...a)).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...c), new THREE.Vector3(...a))); if (e.x * n[0] + e.y * n[1] + e.z * n[2] > 0) idx.push(k[0], k[1], k[2], k[0], k[2], k[3]); else idx.push(k[0], k[2], k[1], k[0], k[3], k[2]); };
    const up = [0, 1, 0], N = 16; for (let i = 0; i < N; i++) { const a = TL * i / N, b = TL * (i + 1) / N; face(at(a, -9, 0), at(a, 9, 0), at(b, 9, 0), at(b, -9, 0), up, M.TUNNEL); for (const s of [1, -1]) { face(at(a, 9 * s, KERB), at(a, (W + 0.4) * s, KERB), at(b, (W + 0.4) * s, KERB), at(b, 9 * s, KERB), up, M.CONCRETE); face(at(a, 9 * s, KERB), at(b, 9 * s, KERB), at(b, 9 * s, -0.02), at(a, 9 * s, -0.02), [-cx[0] * s, 0, -cx[2] * s], M.GRANITE); } }
    const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(new Int8Array(nor), 4); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('aMat', new THREE.InterleavedBufferAttribute(ib, 1, 3, false)); g.setIndex(idx); const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; m.name = 'tunnelFloor'; group.add(m); disposables.push(g);
    // lining: enamel panels with a blue band, dark acoustic vault; the light of the strips is baked into the emissive map
    const total = prof.reduce((s, p, i) => i ? s + Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]) : 0, 0);
    const paint = (lit) => (g, w, h) => {                                      // x = along (6 m), y = up the section, mirrored
      for (let y = 0; y < h; y++) { const s = Math.abs(1 - 2 * (y + 0.5) / h), d = (1 - s) * total / 2; let c = d < 0.45 ? [92, 94, 95] : d < 2.55 ? [214, 211, 198] : d < 3.0 ? [30, 104, 148] : d < 3.15 ? [226, 224, 214] : [104, 107, 110]; const L = lit ? 0.16 + 0.62 * Math.exp(-(((d - 7.2) / 3.4) ** 2)) + (d < 3.2 ? 0.16 : 0) : 1; g.fillStyle = `rgb(${c.map((v) => Math.round(v * L)).join()})`; g.fillRect(0, y, w, 1); }
      if (lit) { const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#0005'); k.addColorStop(0.5, '#0000'); k.addColorStop(1, '#0005'); g.fillStyle = k; g.fillRect(0, 0, w, h); }
      g.fillStyle = '#0006'; for (let i = 0; i < 4; i++) for (const y of [0, 1]) g.fillRect(i * w / 4, y ? h - h * 3.15 / total : 0, 1.5, h * 3.15 / total); for (const d of [0.45, 1.5, 2.55]) for (const y of [d / total, 1 - d / total]) g.fillRect(0, y * h, w, 1.2);
      for (let i = 0; i < 46; i++) { const x = rng() * w, l = (0.4 + rng() * 1.6) / total * h, b = rng() < 0.5; const s = g.createLinearGradient(0, b ? 0 : h, 0, b ? l : h - l); s.addColorStop(0, '#2a241c44'); s.addColorStop(1, '#2a241c00'); g.fillStyle = s; g.fillRect(x, b ? 0 : h - l, 1 + rng() * 5, l); } grain(g, w, h, 0.05, 9);
    };
    mats.tile = new THREE.MeshStandardMaterial({ map: canvasTex(256, 512, paint(false)), emissiveMap: canvasTex(256, 512, paint(true)), emissive: new THREE.Color(0.95, 0.88, 0.76), roughness: 0.42, envMapIntensity: 0.12, side: THREE.DoubleSide }); mats.tile.color.setScalar(0.35);
    const lining = new Soup(); let acc = 0; for (let i = 1; i < prof.length; i++) { const [c0, y0] = prof[i - 1], [c1, y1] = prof[i], l = Math.hypot(c1 - c0, y1 - y0), mx = -(c0 + c1), my = 2 * SPRING - (y0 + y1), wall = Math.abs(c0 - c1) < 0.01, nl = Math.hypot(mx, my) || 1, n = wall ? [cx[0] * -Math.sign(c0), 0, cx[2] * -Math.sign(c0)] : [cx[0] * mx / nl, my / nl, cx[2] * mx / nl]; const v0 = acc / total, v1 = (acc + l) / total; acc += l;
      for (let k = 0; k < 13; k++) { const a = TL * k / 13, b = TL * (k + 1) / 13; { const q0 = lining.n.length; lining.quad(at(a, c0, y0), at(b, c0, y0), at(b, c1, y1), at(a, c1, y1), n, [a / 6, v0], [b / 6, v0], [b / 6, v1], [a / 6, v1]); if (!wall) [[c0, y0], [c0, y0], [c1, y1], [c1, y1]].forEach(([c, y], q) => { const e = Math.hypot(c * RISE / W, (y - SPRING) * W / RISE) || 1, nc = -c * RISE / W / e, ny = -(y - SPRING) * W / RISE / e; lining.n.splice(q0 + q * 3, 3, cx[0] * nc, ny, cx[2] * nc); }); } } } add(lining, mats.tile, { cast: false, name: 'tunnelLining' });
    const strips = new Soup(), rig = new Soup(), exits = new Soup();
    for (const c of [-4.2, 4.2]) { const y = SPRING + RISE * Math.sqrt(1 - (c / W) ** 2) - 0.16; for (let t = 1.2; t < TL - 2; t += 3) { strips.beam(at(t, c, y - 0.06), at(t + 2.3, c, y - 0.06), 0.22, 0.05); rig.beam(at(t - 0.1, c, y + 0.04), at(t + 2.4, c, y + 0.04), 0.34, 0.12); } for (const s of [-1, 1]) rig.beam(at(0.5, c + 0.55 * s, y + 0.08), at(TL - 0.5, c + 0.55 * s, y + 0.08), 0.08, 0.08); }
    for (let t = 22; t < TL - 10; t += 37) for (const c of [-1.5, 1.5]) { const y = 5.75; rig.tube(at(t, c, y), at(t + 3.2, c, y), 0.42, 14); rig.tube(at(t - 0.25, c, y), at(t + 0.2, c, y), 0.47, 14); rig.tube(at(t + 3, c, y), at(t + 3.45, c, y), 0.47, 14); rig.beam(at(t + 0.6, c, y + 0.6), at(t + 0.6, c, y + 0.3), 0.1, 0.1); rig.beam(at(t + 2.6, c, y + 0.6), at(t + 2.6, c, y + 0.3), 0.1, 0.1); }
    for (let t = 12; t < TL; t += 24) for (const s of [-1, 1]) exits.beam(at(t, (W - 0.06) * s, 1.15), at(t + 0.75, (W - 0.06) * s, 1.15), 0.06, 0.3); for (let t = 0; t < TL - 6; t += 6) for (const s of [-1, 1]) rig.beam(at(t, (W - 0.12) * s, 3.05), at(t + 6, (W - 0.12) * s, 3.05), 0.12, 0.10);
    add(strips, mats.strip, { cast: false, receive: false, name: 'tunnelLights' }); add(rig, mats.dark, { cast: false, name: 'tunnelRig' }); add(exits, mats.exit, { cast: false, receive: false });

    // portals: stone headwall with an arched opening, coping, name in gilt characters, wing walls
    mats.sign = new THREE.MeshStandardMaterial({ map: canvasTex(1024, 192, (g) => { g.fillStyle = '#20373f'; g.fillRect(0, 0, 1024, 192); g.strokeStyle = '#c9a45a'; g.lineWidth = 5; g.strokeRect(12, 12, 1000, 168); g.font = '700 126px "Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Songti SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ecc779'; [...'微波山隧道'].forEach((ch, i) => g.fillText(ch, 152 + i * 180, 101)); grain(g, 1024, 192, 0.05, 2); }, { aniso: 8 }), roughness: 0.5, metalness: 0.2 }); mats.sign.emissive = new THREE.Color(1, 0.86, 0.6); mats.sign.emissiveMap = mats.sign.map; mats.sign.emissiveIntensity = 0;
    const wall = new Soup(), cope = new Soup(), sign = new Soup();
    for (const [t0, dir] of [[0, -1], [TL, 1]]) {
      const n = [ax[0] * dir, 0, ax[2] * dir], back = [-n[0], 0, -n[2]], t1 = t0 + 0.9 * dir, tb = t0 - 0.5 * dir, inner = (c) => { const q = 1 - (c / W) ** 2; return q > 0 ? SPRING + RISE * Math.sqrt(q) : 0; };
      const ground = (c) => { let h = 0; for (const d of [0.2, 1.3, 2.4]) { const p = at(t0 - d * dir, c, 0); h = Math.max(h, F.topHeight(p[0], p[2]) + KERB); } return h; }; let lo = -14, hi = 14; while (lo > -27 && ground(lo) > 0.4) lo -= 1; while (hi < 27 && ground(hi) > 0.4) hi += 1;
      const held = (c) => { let g = 1.1; for (let k = Math.abs(c); k <= 27; k += 1) g = Math.max(g, Math.min(15, ground(k * Math.sign(c || 1)) + 0.6)); return g; }, top = (c) => Math.abs(c) < 13.5 ? Math.max(10.1, held(13.5 * Math.sign(c || 1)) - (13.5 - Math.abs(c)) * 0.8) : Math.max(held(c), 10.1 - (Math.abs(c) - 13.5) * 1.35);
      const cs = []; for (let c = lo; c <= hi; c += 1) cs.push(c); for (let i = -20; i <= 20; i++) cs.push(W * Math.sin(i / 20 * Math.PI / 2)); cs.sort((a, b) => a - b); for (let i = cs.length - 1; i > 0; i--) if (cs[i] - cs[i - 1] < 0.05) cs.splice(Math.abs(Math.abs(cs[i]) - W) < 1e-6 ? i - 1 : i, 1);
      for (let i = 1; i < cs.length; i++) { const a = cs[i - 1], b = cs[i]; if (b - a < 0.01) continue; const m = (a + b) / 2, hole = Math.abs(m) < W, ya = hole ? inner(a) : -0.1, yb = hole ? inner(b) : -0.1, ta = top(a), tbb = top(b);
        wall.quad(at(t1, a, ya), at(t1, b, yb), at(t1, b, tbb), at(t1, a, ta), n, [a, ya], [b, yb], [b, tbb], [a, ta]); wall.quad(at(tb, a, ya), at(tb, b, yb), at(tb, b, tbb), at(tb, a, ta), back, [a, ya], [b, yb], [b, tbb], [a, ta]); cope.beam(at((t1 + tb) / 2, a, ta + 0.12), at((t1 + tb) / 2, b, tbb + 0.12), 1.75, 0.3, false);
        if (hole) { const k = Math.hypot(b - a, yb - ya), nx = -(a + b) / 2, ny = -(ya + yb) / 2 + SPRING, q = Math.hypot(nx, ny) || 1, nn = [cx[0] * nx / q, ny / q, cx[2] * nx / q]; wall.quad(at(t1, a, ya), at(t1, b, yb), at(tb, b, yb), at(tb, a, ya), nn, [0, 0], [k, 0], [k, 1.4], [0, 1.4]); cope.beam(at(t1 + 0.06 * dir, a, ya + 0.22), at(t1 + 0.06 * dir, b, yb + 0.22), 0.16, 0.5, false); } }
      for (const s of [1, -1]) { // jambs, then a wing wall holding back the slope beside the road
        wall.quad(at(t1, W * s, 0), at(tb, W * s, 0), at(tb, W * s, SPRING), at(t1, W * s, SPRING), [-cx[0] * s, 0, -cx[2] * s], [0, 0], [1.4, 0], [1.4, SPRING], [0, SPRING]); cope.beam(at(t1 + 0.06 * dir, (W + 0.22) * s, 0), at(t1 + 0.06 * dir, (W + 0.22) * s, SPRING + 0.1), 0.5, 0.16, false);
        const h = (d) => { let g = 0; for (const c of [12, 13, 14.5]) { const p = at(t0 + d * dir, c * s, 0); g = Math.max(g, F.topHeight(p[0], p[2])); } return g; }; let len = 1; while (len < 9 && h(len) > 0.25) len++;
        for (let d = 0.6; d < len + 1; d += 1) { const a = Math.max(1.1, h(d) + 0.9), b = Math.max(1.1, h(d + 1) + 0.9), f = t0 + d * dir, g = f + dir, c0 = (W + 0.4) * s, c1 = (W + 1.0) * s, inn = [-cx[0] * s, 0, -cx[2] * s], o = [cx[0] * s, 0, cx[2] * s]; wall.quad(at(f, c0, -0.1), at(g, c0, -0.1), at(g, c0, b), at(f, c0, a), inn, [d, 0], [d + 1, 0], [d + 1, b], [d, a]); wall.quad(at(f, c1, -0.1), at(g, c1, -0.1), at(g, c1, b), at(f, c1, a), o, [d, 0], [d + 1, 0], [d + 1, b], [d, a]); cope.beam(at(f, (c0 + c1) / 2, a + 0.08), at(g, (c0 + c1) / 2, b + 0.08), 0.8, 0.2, d + 1 >= len + 1); }
        const m0 = at(t0 + (len / 2 + 0.5) * dir, (W + 0.7) * s, 0); colliders.addBox(m0[0], m0[2], 0.3, len / 2 + 0.6, Math.atan2(ax[0], ax[2]), { y0: -1, h: 5, tag: 'tunnel' });
        const hw = (hi - W) / 2, p = at(t0 + 0.2 * dir, (W + hw) * s, 0); colliders.addBox(p[0], p[2], hw, 0.7, Math.atan2(ax[0], ax[2]), { y0: -1, h: 7.5, tag: "tunnel" });
      }
      sign.quad(at(t1 + 0.07 * dir, 4.6 * dir, 7.35), at(t1 + 0.07 * dir, -4.6 * dir, 7.35), at(t1 + 0.07 * dir, -4.6 * dir, 9.05), at(t1 + 0.07 * dir, 4.6 * dir, 9.05), n);
    }
    add(wall, mats.stone, { name: 'portal' }); add(cope, mats.stone, { name: 'portalCoping' }); add(sign, mats.sign, { cast: false, name: 'portalSign' });
    for (const s of [1, -1]) { const p = at(TL / 2, (W + 0.6) * s, 0); colliders.addBox(p[0], p[2], 0.6, TL / 2, Math.atan2(ax[0], ax[2]), { y0: -1, h: 7.4, tag: 'tunnel' }); }
  }

  // ------------------------------------------------------------------ seafront railing with ladders
  const railTo = (A, B, y = KERB, h = 1.08) => {
    const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz); if (L < 0.4) return; const s = soupAt((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 'steel'), n = Math.max(1, Math.round(L / 1.8));
    for (let i = 0; i <= n; i++) { const x = A[0] + dx * i / n, z = A[1] + dz * i / n; s.beam([x, y - 0.02, z], [x, y + h, z], 0.05, 0.09, false); } s.beam([A[0], y + h + 0.02, A[1]], [B[0], y + h + 0.02, B[1]], 0.09, 0.05); for (const k of [0.16, 0.36, 0.56, 0.76, 0.92]) s.beam([A[0], y + h * k, A[1]], [B[0], y + h * k, B[1]], 0.018, 0.018, false);
    colliders.addBox((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0.07, L / 2, Math.atan2(dx, dz), { y0: y - 0.2, h: h + 0.2, tag: 'rail', breakable: false });
  };
  const B0 = MAP.bounds, ladders = []; let run = 0;
  for (const l of MAP.land) for (const ring of [l.outer, ...l.holes]) {
    let ar = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) ar += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]; const sg = ar > 0 ? 1 : -1;
    for (let i = 0; i < ring.length; i++) {
      const [ax0, az0] = ring[i], [bx0, bz0] = ring[(i + 1) % ring.length], L = Math.hypot(bx0 - ax0, bz0 - az0); if (L < 0.8) continue; const dx = (bx0 - ax0) / L, dz = (bz0 - az0) / L, nx = -dz * sg, nz = dx * sg;      // n points inland
      const ok = (s) => { const x = ax0 + dx * s, z = az0 + dz * s, ix = x + nx * 1.2, iz = z + nz * 1.2; if (x < B0.minX + 4 || x > B0.maxX - 4 || z < B0.minZ + 4 || z > B0.maxZ - 4) return false; if (mapq.pierAt(x - nx * 1.5, z - nz * 1.5) || F.waterDist(x - nx * 2.5, z - nz * 2.5) > 0) return false; if (mapq.buildingAt(ix, iz) || mapq.waterAt(ix, iz) || F.roadDist(x + nx * 0.5, z + nz * 0.5) < 0.1) return false; const a = mapq.areaAt(x + nx * 4, z + nz * 4); return !(a && a.kind === 'port'); };
      const step = 3.2, n = Math.max(1, Math.round(L / step)); let open = null; const flush = (s) => { if (open !== null && s - open > 0.6) railTo([ax0 + dx * open + nx * 0.42, az0 + dz * open + nz * 0.42], [ax0 + dx * s + nx * 0.42, az0 + dz * s + nz * 0.42]); open = null; };
      for (let k = 0; k < n; k++) { const s0 = L * k / n, s1 = L * (k + 1) / n; run += s1 - s0; if (!ok((s0 + s1) / 2)) { flush(s0); continue; } if (run > 58 && s1 - s0 > 1.6) { run = 0; flush(s0); const m = (s0 + s1) / 2; ladders.push({ x: ax0 + dx * m, z: az0 + dz * m, nx, nz, dx, dz }); continue; } if (open === null) open = s0; } flush(L);
    }
  }
  for (const q of ladders) { const s = soupAt(q.x, q.z, 'steel'); for (const k of [-0.27, 0.27]) { const x = q.x + q.dx * k - q.nx * 0.12, z = q.z + q.dz * k - q.nz * 0.12; s.tube([x, -2.6, z], [x, 0.95, z], 0.026, 6); s.tube([x, 0.95, z], [x + q.nx * 0.6, 0.95, z + q.nz * 0.6], 0.026, 6); s.tube([x + q.nx * 0.6, 0.95, z + q.nz * 0.6], [x + q.nx * 0.6, KERB, z + q.nz * 0.6], 0.026, 6); } for (let y = -2.4; y < 0.1; y += 0.3) s.tube([q.x - q.dx * 0.27 - q.nx * 0.12, y, q.z - q.dz * 0.27 - q.nz * 0.12], [q.x + q.dx * 0.27 - q.nx * 0.12, y, q.z + q.dz * 0.27 - q.nz * 0.12], 0.02, 5); }

  // ------------------------------------------------------------------ cruise quays
  for (const p of MAP.piers) {
    if (p.kind !== 'cruise') continue;                                          // marina and breakwater dressing is LANDMARKS'
    let ar = 0; const r = p.poly; for (let i = 0, j = r.length - 1; i < r.length; j = i++) ar += r[j][0] * r[i][1] - r[i][0] * r[j][1]; const sg = ar > 0 ? 1 : -1; let acc = 0;
    for (let i = 0; i < r.length; i++) {
      const [ax0, az0] = r[i], [bx0, bz0] = r[(i + 1) % r.length], L = Math.hypot(bx0 - ax0, bz0 - az0); if (L < 0.3) continue; const dx = (bx0 - ax0) / L, dz = (bz0 - az0) / L, nx = -dz * sg, nz = dx * sg;
      const step = 6;
      for (acc = Math.min(acc, step); acc < L; acc += step) {
        const x = ax0 + dx * acc, z = az0 + dz * acc; if (F.waterDist(x - nx * 2.2, z - nz * 2.2) > 0) continue;
        { const s = soupAt(x, z, 'stripe'), m = 2.3; s.beam([x + nx * 0.25 - dx * m, KERB + 0.13, z + nz * 0.25 - dz * m], [x + nx * 0.25 + dx * m, KERB + 0.13, z + nz * 0.25 + dz * m], 0.28, 0.26); const f = soupAt(x, z, 'dark'); f.tube([x - nx * 0.22 + dx * 2.9, -2.6, z - nz * 0.22 + dz * 2.9], [x - nx * 0.22 + dx * 2.9, 0.05, z - nz * 0.22 + dz * 2.9], 0.24, 10); const bx = x + nx * 0.9 + dx * 2.95, bz = z + nz * 0.9 + dz * 2.95; f.tube([bx, KERB, bz], [bx, KERB + 0.42, bz], 0.15, 10); f.tube([bx, KERB + 0.36, bz], [bx, KERB + 0.5, bz], 0.23, 10); f.quad([bx - 0.2, KERB + 0.5, bz - 0.2], [bx + 0.2, KERB + 0.5, bz - 0.2], [bx + 0.2, KERB + 0.5, bz + 0.2], [bx - 0.2, KERB + 0.5, bz + 0.2], [0, 1, 0]); }
      }
      acc -= L;
    }
  }
  // ------------------------------------------------------------------ planting beds: granite seat walls, soil, clipped hedges and flowering cover
  const planters = [], leaves = [];
  for (const y of yards) if (y.kind === 'bed') {
    const r2 = makeRng(y.seed), long = r2() < 0.6, beds = long ? [[0, -3.4, 7.6, 1.15], [0, 3.4, 7.6, 1.15]] : [[-4.6, 0, 2.6, 2.6], [4.6, 0, 2.6, 2.6]], yaw = Math.atan2(-y.dz, y.dx);
    for (const [u, v, a, b] of beds) {
      const cx1 = y.x + y.dx * u - y.dz * v, cz1 = y.z + y.dz * u + y.dx * v, P = (p, q, h) => [cx1 + y.dx * p - y.dz * q, KERB + h, cz1 + y.dz * p + y.dx * q], st = soupAt(cx1, cz1, 'stone'), so = soupAt(cx1, cz1, 'soil'), T0 = 0.38, H = 0.44;
      st.beam(P(-a, -b + T0 / 2, H / 2), P(a, -b + T0 / 2, H / 2), T0, H); st.beam(P(-a, b - T0 / 2, H / 2), P(a, b - T0 / 2, H / 2), T0, H); st.beam(P(-a + T0 / 2, -b + T0, H / 2), P(-a + T0 / 2, b - T0, H / 2), T0, H, false); st.beam(P(a - T0 / 2, -b + T0, H / 2), P(a - T0 / 2, b - T0, H / 2), T0, H, false);
      so.quad(P(-a + T0, -b + T0, 0.36), P(a - T0, -b + T0, 0.36), P(a - T0, b - T0, 0.36), P(-a + T0, b - T0, 0.36), [0, 1, 0], [0, 0], [a, 0], [a, b], [0, b]);
      const step = long ? 0.95 : 1.05, na = Math.max(1, Math.floor((a - T0) * 2 / step)), nb = long ? 1 : 3, flower = r2() < 0.35 ? (r2() < 0.5 ? 1 : 2) : 0; for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const q = P(-(a - T0) + ((a - T0) * 2 / na) * (i + 0.5), nb > 1 ? (j - 1) * 1.25 : 0, 0.36), edge = nb > 1 && (i === 0 || i === na - 1 || j !== 1); leaves.push([q[0], q[1], q[2], yaw + (r2() - 0.5) * 0.4, (long ? 0.62 : 0.72) * (0.92 + r2() * 0.18), edge && !long ? 0.42 : long ? 0.55 : 0.85, flower && (long ? i % 3 === 1 : edge) ? flower : 0]); }
      colliders.addBox(cx1, cz1, a, b, yaw, { y0: 0, h: 0.95, tag: 'planter' }); planters.push({ x: cx1, z: cz1, yaw, hw: a, hl: b, r: Math.hypot(a, b) });
    }
  }
  if (leaves.length) {
    const rich = ctx.quality.name === 'high' || ctx.quality.name === 'ultra', g = new THREE.IcosahedronGeometry(1, rich ? 2 : 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), box = 1 / Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), k = (0.62 + 0.38 * Math.min(1.35, box) / 1.35 * 1.18) * (1 + 0.07 * Math.sin(x * 9 + z * 5) * Math.cos(y * 8 + x * 4)); P.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); disposables.push(g);
    const leafTex = canvasTex(256, 256, (c) => { c.fillStyle = '#1d2c10'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const v = rng(), x = rng() * 256, y = rng() * 256; c.save(); c.translate(x, y); c.rotate(rng() * 6.3); c.fillStyle = `hsl(${78 + v * 28},${38 + v * 16}%,${17 + v * 25 + i / 1500 * 8}%)`; c.beginPath(); c.ellipse(0, 0, 4 + v * 5, 2 + v * 2.2, 0, 0, 7); c.fill(); c.restore(); } });
    mats.leaf = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.78 }); mats.leaf.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vLp; varying vec3 vLn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLp = ( modelMatrix * instanceMatrix * vec4( position, 1.0 ) ).xyz; vLn = abs( normal );'); s.fragmentShader = 'varying vec3 vLp; varying vec3 vLn;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec3 lw = pow( vLn, vec3( 4.0 ) ); lw /= lw.x + lw.y + lw.z; diffuseColor.rgb *= texture2D( map, vLp.zy * 0.9 ).rgb * lw.x + texture2D( map, vLp.xz * 0.9 ).rgb * lw.y + texture2D( map, vLp.xy * 0.9 ).rgb * lw.z;'); };
    const by = new Map(), o = new THREE.Object3D(), tint = [new THREE.Color(1, 1, 1), new THREE.Color(3.4, 0.55, 1.7), new THREE.Color(3.6, 1.9, 0.5)]; for (const l of leaves) { const k = Math.floor(l[0] / CH) + ',' + Math.floor(l[2] / CH); if (!by.has(k)) by.set(k, []); by.get(k).push(l); }
    for (const [k, list] of by) { const m = new THREE.InstancedMesh(g, mats.leaf, list.length), bb = new THREE.Box3(); list.forEach((l, i) => { o.position.set(l[0], l[1] + l[5] * 0.55, l[2]); o.rotation.set(0, l[3], 0); o.scale.set(l[4], l[5] * 0.78, l[4]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, tint[l[6]]); bb.expandByPoint(o.position); }); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; m.name = 'edge-hedge ' + k; m.userData.sphere = bb.getBoundingSphere(new THREE.Sphere()); group.add(m); }
  }

  // ------------------------------------------------------------------ lagoon footbridges
  const bridges = [];
  for (const p of MAP.paths) if (p.kind === 'bridge' && (p.id === 23 || p.id === 24)) {
    const [A, B] = [p.pts[0], p.pts[p.pts.length - 1]], L0 = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L0, dz = (B[1] - A[1]) / L0; let s0 = 0, s1 = L0; while (s0 > -6 && F.waterDist(A[0] + dx * s0, A[1] + dz * s0) < 1.2) s0 -= 0.5; while (s1 < L0 + 6 && F.waterDist(A[0] + dx * s1, A[1] + dz * s1) < 1.2) s1 += 0.5;
    while (s0 < L0 / 2 && F.waterDist(A[0] + dx * (s0 + 0.5), A[1] + dz * (s0 + 0.5)) > 1.2) s0 += 0.5; while (s1 > L0 / 2 && F.waterDist(A[0] + dx * (s1 - 0.5), A[1] + dz * (s1 - 0.5)) > 1.2) s1 -= 0.5;
    const L = s1 - s0, x0 = A[0] + dx * s0, z0 = A[1] + dz * s0, w = p.width, rise = 0.55, y = (s) => KERB + rise * Math.sin(Math.PI * Math.min(1, Math.max(0, s / L))), N = 12, dk = new Soup(), fr = new Soup(), rx = -dz, rz = dx, P = (s, c, h) => [x0 + dx * s + rx * c, h, z0 + dz * s + rz * c];
    for (let i = 0; i < N; i++) { const a = L * i / N, b = L * (i + 1) / N; dk.quad(P(a, -w / 2, y(a) + 0.02), P(b, -w / 2, y(b) + 0.02), P(b, w / 2, y(b) + 0.02), P(a, w / 2, y(a) + 0.02), [0, 1, 0], [0, a], [0, b], [w, b], [w, a]);
      for (const s of [1, -1]) { const c = s * w / 2; fr.beam(P(a, c, y(a) - 0.12), P(b, c, y(b) - 0.12), 0.16, 0.34, false); fr.beam(P(a, c, y(a) + 1.08), P(b, c, y(b) + 1.08), 0.08, 0.06, false); fr.beam(P(a, c, y(a)), P(a, c, y(a) + 1.08), 0.05, 0.08, false); for (const k of [0.25, 0.5, 0.75]) fr.beam(P(a, c, y(a) + k), P(b, c, y(b) + k), 0.02, 0.02, false); if (i === N - 1) fr.beam(P(b, c, y(b)), P(b, c, y(b) + 1.08), 0.05, 0.08, false); } }
    add(dk, mats.wood, { name: 'bridgeDeck' }); add(fr, mats.steel, { name: 'bridgeRail' }); for (const s of [1, -1]) { const m = P(L / 2, s * w / 2, 0); colliders.addBox(m[0], m[2], 0.08, L / 2, Math.atan2(dx, dz), { y0: 0, h: 1.8, tag: 'rail' }); } bridges.push({ x0, z0, dx, dz, L, w: w / 2, y });
  }
  for (const [k, s] of cells) add(s, mats[k.split(',')[2]], { name: 'edge-' + k, cast: !k.endsWith('stripe') });
  return { group, mats, planters, bridges, ladders, prof,
    bridgeHeight(x, z) { for (const b of bridges) { const px = x - b.x0, pz = z - b.z0, s = px * b.dx + pz * b.dz; if (s < 0 || s > b.L || Math.abs(pz * b.dx - px * b.dz) > b.w) continue; return b.y(s) + 0.02; } return -Infinity; },
    dispose() { scene.remove(group); disposables.forEach((d) => d.dispose()); for (const k in mats) { mats[k]?.map?.dispose(); mats[k]?.dispose(); } } };
}
