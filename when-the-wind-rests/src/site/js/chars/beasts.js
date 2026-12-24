// 猫（12 花色）/ 鸬鹚主任 / 石骡子：四足与鸟类骨架、动作、猫脸
import * as THREE from 'three';
import { CharBase } from './human.js';
import { Rig, basis, eul } from './rig.js';
import { kf, ss } from './clips.js';
import { Face, exprName } from './face.js';
const { sin, cos, PI, max, min, abs } = Math, TAU = PI * 2, V3 = THREE.Vector3, v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), q1 = new THREE.Quaternion();
const mix = (a, b, t) => a + (b - a) * t;

/** 通用 FK 动物：姿势 = 每根骨 [rx,ry,rz,px,py,pz]，外加腿 IK 目标 */
class Beast extends CharBase {
  constructor(id, o) { super(id, o); if (!this.clip) this.play('idle', { fade: 0 }); }
  build(d) {
    const h = d.head; this.head = h; this.scale = h.scale * (this.opt.scale || 1); this.inner.scale.setScalar(this.scale); this.rig = new Rig(h, this.inner); this.rig.human = false; const v = h.variants || {}, vn = v[this.opt.variant] ? this.opt.variant : 'default'; this.tags = new Set(v[vn] || []); this.makeMesh(d, this.recolor, t => t && !this.tags.has(t)); this.n = this.rig.B.length; this.P = new Float32Array(this.n * 6 + 16); this.A = this.P.slice(); this.C = this.P.slice(); this.setup?.(); this.applyOpacity(); this.face(this.expr, true); for (const [s, o] of this.pending) this.slot(s).add(o); this.pending = []; this.lidK = 0; this.blinkT = 2; this.update(0);
  }
  slot(n) { if (this.slots[n]) return this.slots[n]; const g = new THREE.Group(), I = this.rig.i; (I[n] || I[{ back: 'chest', head: 'head' }[n]] || I.head || I.hips).node.add(g); g.scale.setScalar(1 / this.scale); return this.slots[n] = g; }
  play(name, o = {}) { const T = this.clips, c = T[name] || T[this.alias?.[name]] || T.idle, loop = o.loop ?? c.loop; if (this.clip === c && loop && this.playing?.loop) { this.playing.speed = o.speed ?? 1; return Promise.resolve(); } if (this.P && this.clip) { this.A.set(this.P); this.fadeT = 0; this.fadeD = max(o.fade ?? c.fade ?? .3, 1e-3); } else this.fadeT = this.fadeD = 1; this.done?.(); this.done = null; this.clip = c; this.t = 0; this.playing = { loop, speed: o.speed ?? 1, o }; return loop ? Promise.resolve() : new Promise(r => this.done = r); }
  face(e, snap) { this.expr = exprName(e); this.faceCv?.set(this.expr, snap); return this; }
  talking(on) { this._talk = on; return this; }
  prop() { return this; }
  /** 累加某骨姿势 */
  b(n, rx = 0, ry = 0, rz = 0, px = 0, py = 0, pz = 0) { const i = this.rig.i[n].i * 6, C = this.C; C[i] += rx; C[i + 1] += ry; C[i + 2] += rz; C[i + 3] += px; C[i + 4] += py; C[i + 5] += pz; }
  update(dt) {
    this.tickFx(dt); if (!this.rig || !this.inner.visible) return; dt = min(dt, .1); this.measure(dt); if (!this.clip) this.play('idle', { fade: 0 }); const cl = this.clip, pl = this.playing; this.t += dt * pl.speed; if (!pl.loop && this.t >= cl.dur) { this.done?.(); this.done = null; if (this.clip === cl) { this.play(this.restClip || 'idle'); return this.update(0); } }
    this.C.fill(0); this.dt = dt; cl.fn(this, this.t, pl.o); if (this.fadeT < this.fadeD) { this.fadeT += dt; const k = ss(0, 1, this.fadeT / this.fadeD); for (let i = 0; i < this.P.length; i++) this.P[i] = this.A[i] + (this.C[i] - this.A[i]) * k; } else this.P.set(this.C);
    const L = this.lookAngles([70, 35]), e = 1 - Math.exp(-dt * 6), k = this.lk; const on = L && !cl.lie; k.y += ((on ? L[0] : 0) - k.y) * e; k.p += ((on ? L[1] : 0) - k.p) * e; this.applyLook(k);
    const P = this.P; for (const b of this.rig.B) { if (b.d) continue; const i = b.i * 6; if (b.p < 0) { b.sc = b.own || 1; b.mp.set(b.pos.x + P[i + 3], b.pos.y + P[i + 4], b.pos.z + P[i + 5]); eul(b.mq, P[i], P[i + 1], P[i + 2]); } else { const p = this.rig.B[b.p]; b.sc = p.sc * (b.own || 1); b.mp.copy(b.off).multiplyScalar(p.sc); b.mp.x += P[i + 3]; b.mp.y += P[i + 4]; b.mp.z += P[i + 5]; b.mp.applyQuaternion(p.mq).add(p.mp); eul(q1, P[i], P[i + 1], P[i + 2]); b.mq.copy(p.mq).multiply(q1); } }
    this.post?.(dt, cl); this.rig.springs(dt, this.obj, this.scale); this.rig.commit(); for (const b of this.rig.B) if (b.sc && b.sc !== 1) b.node.scale.setScalar(b.sc); if (this.faceCv) { this.faceCv.talk = this._talk ?? !!cl.talk; this.faceCv.forceClose += ((cl.eyes === undefined ? 0 : 1 - cl.eyes) - this.faceCv.forceClose) * min(1, dt * 7 + (dt === 0 ? 1 : 0)); if (dt) this.faceCv.update(dt); }
  }
  applyLook(k) { const p = this.P, h = this.rig.i.head.i * 6, n = (this.rig.i.neck || this.rig.i.n1).i * 6; p[h + 1] += k.y * .6; p[n + 1] += k.y * .4; p[h] += k.p * .6; p[n] += k.p * .3; }
  /** 眼皮（石骡子、鸬鹚）：自动慢眨眼 */
  lids(dt, open, amp, slow = .45) { this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = 2.5 + Math.random() * 4; this.bk = 1; } let b = 0; if (this.bk > 0) { this.bk -= dt / slow; b = sin(max(0, this.bk) * PI); } const tgt = max(1 - open, b); this.lidK += (tgt - this.lidK) * min(1, dt * 18 + (dt === 0 ? 1 : 0)); for (const [s, m] of [['L', 1], ['R', -1]]) { const l = this.rig.i['lid' + s], h = this.rig.i.head; eul(q1, 0, 0, -m * (amp[0] + (amp[1] - amp[0]) * this.lidK)); l.mq.copy(h.mq).multiply(q1); } }
}

// ───────── 猫 ─────────
export const CAT_COLORS = { // 12 种花色；a 底色 b 斑纹 c 第二色/重点色；mode 见 material.catCoat
  orange: { cn: '橘猫', a: '#e8a254', b: '#c06f2c', c: '#c06f2c', mode: 1, white: .9, iris: '#c9a23a' }, tabby: { cn: '狸花', a: '#a8957a', b: '#4d4236', c: '#4d4236', mode: 1, white: 0, iris: '#a8b84a' },
  black: { cn: '黑猫', a: '#3a383e', b: '#2a2a2e', c: '#2a2a2e', mode: 0, white: 0, iris: '#e0b83a', dark: 1 }, white: { cn: '白猫', a: '#f6f2ea', b: '#e8e2d6', c: '#e8e2d6', mode: 0, white: 0, iris: '#6fb0d8' },
  calico: { cn: '三花', a: '#f6f0e4', b: '#e09a4a', c: '#4a4240', mode: 2, white: .85, iris: '#a8b04a' }, tuxedo: { cn: '警长', a: '#3b3a41', b: '#3b3a41', c: '#2c2b30', mode: 0, white: 1, iris: '#d0c04a', dark: 1 },
  cow: { cn: '奶牛', a: '#f6f2ea', b: '#38373d', c: '#38373d', mode: 3, white: .9, iris: '#c9b84a' }, siamese: { cn: '暹罗', a: '#e9dcc6', b: '#5a4438', c: '#5a4438', mode: 0, white: 0, pts: 1, iris: '#5aa0dc' },
  tortie: { cn: '玳瑁', a: '#5a463c', b: '#c47a38', c: '#332c2c', mode: 2, white: 0, iris: '#c9a23a', dark: 1 }, cream: { cn: '奶油', a: '#f0dcb8', b: '#dcb98a', c: '#dcb98a', mode: 1, white: .8, iris: '#c98a4a' },
  blue: { cn: '蓝猫', a: '#8d97a6', b: '#7a8494', c: '#7a8494', mode: 0, white: 0, iris: '#e0a03a' }, orangewhite: { cn: '橘白', a: '#f8f3e8', b: '#e39a48', c: '#d08a3c', mode: 3, white: .9, iris: '#a8b84a' } };
export const CAT_COLOR_IDS = Object.keys(CAT_COLORS);
class CatFace extends Face {
  draw(p) {
    const g = this.g, s = this.s, W = this.cv.width, H = this.cv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const ky = H / (s.E1 - s.E0); g.setTransform(W / (2 * s.AZ), 0, 0, -ky, W / 2, H + s.E0 * ky); g.lineCap = g.lineJoin = 'round'; const line = s.dark ? '#141216' : '#3a2a28', soft = s.dark ? 'rgba(240,235,225,.85)' : 'rgba(255,255,255,.9)';
    for (const m of [-1, 1]) { const x = m * 27, y = 2, w = 12.5, h = 13.5, o = max(0, p.open) * (1 - .3 * p.lid), happy = p.smile;
      if (o > .14) { g.save(); g.beginPath(); g.moveTo(x - m * w, y - 2.5); g.bezierCurveTo(x - m * w * .7, y + h * 1.25 * o, x + m * w * .5, y + h * 1.35 * o, x + m * w * 1.05, y + 2.5); g.bezierCurveTo(x + m * w * .7, y - h * 1.1 * (1 - happy * .7), x - m * w * .5, y - h * 1.15 * (1 - happy * .7), x - m * w, y - 2.5); g.closePath(); g.fillStyle = s.iris; g.fill(); g.lineWidth = 2.4; g.strokeStyle = s.dark ? '#0d0c0f' : line; g.stroke(); g.clip(); const q = g.createLinearGradient(0, y + h, 0, y - h); q.addColorStop(0, 'rgba(20,20,10,.45)'); q.addColorStop(.6, 'rgba(255,255,220,.0)'); q.addColorStop(1, 'rgba(255,255,220,.45)'); g.fillStyle = q; g.fillRect(x - 20, y - 20, 40, 40); g.fillStyle = '#100c10'; g.beginPath(); g.ellipse(x + p.gx * 3, y + p.gy * 3, 5.8 * p.pupil, 10, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 3.2, y + 4.4, 3.2, 3.6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 3.6, y - 4.8, 1.6, 1.8, 0, 0, 7); g.fill(); g.restore(); }
      else { g.strokeStyle = s.dark ? '#cfc8bd' : line; g.lineWidth = 2.6; g.beginPath(); const u = happy > .4 ? 8 : -5; g.moveTo(x - w * .85, y - 1); g.quadraticCurveTo(x, y + u, x + w * .85, y - 1); g.stroke(); }
      g.strokeStyle = soft; g.lineWidth = .9; for (const [a, b] of [[-15, -12], [-19, -19], [-23, -26]]) { g.beginPath(); g.moveTo(m * 22, a); g.quadraticCurveTo(m * 42, a + 1.5, m * 60, b); g.stroke(); } }
    g.strokeStyle = s.dark ? '#d8cfc4' : '#5a3a36'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(0, -16); g.lineTo(0, -20); g.stroke(); const o = p.mo * 7; g.beginPath(); g.moveTo(-9, -21.5); g.quadraticCurveTo(-5.5, -26.5, 0, -20.5); g.quadraticCurveTo(5.5, -26.5, 9, -21.5); g.stroke(); if (o > .8) { g.fillStyle = '#a8484a'; g.beginPath(); g.ellipse(0, -24 - o * .4, 4, o * .7, 0, 0, 7); g.fill(); } this.tex.needsUpdate = true;
  }
}
const legSet = [['fL', 0], ['fR', 0], ['bL', 1], ['bR', 1]];
const cc = (n, dur, loop, fn, o = {}) => ({ name: n, dur, loop, fn, ...o });
const catStand = (c, t) => { const b = sin(t * 2.4); c.b('hips', 0, 0, 0, 0, b * .0008, 0); c.b('chest', b * -.6); c.b('head', -4 + sin(t * .7) * 3, sin(t * .43) * 14, sin(t * .6) * 3); c.tail(t, 1); if ((t % 5.3) < .25) c.b('earL', 0, 0, -18 * sin((t % 5.3) / .25 * PI)); if ((t % 7.1) > 6.8) c.b('earR', 0, 0, 18 * sin(((t % 7.1) - 6.8) / .3 * PI)); };
const catSit = (c, t, k = 1) => { const b = sin(t * 2.2); c.b('hips', -40 * k, 0, 0, 0, (-.082 + b * .0008) * k, .008 * k); c.b('spine', -8 * k); c.b('chest', -2 * k + b * .7); c.b('neck', 24 * k); c.b('head', 20 * k + sin(t * .7) * 3, sin(t * .37) * 16, sin(t * .5) * 3); for (const l of ['bL', 'bR']) c.paw(l, (l === 'bL' ? 1 : -1) * .014 * k, 0, .060 * k); for (const l of ['fL', 'fR']) c.paw(l, (l === 'fL' ? -1 : 1) * .006 * k, 0, -.052 * k); c.b('t0', 24 * k, 26 * k); c.b('t1', -26 * k, 40 * k); c.b('t2', -30 * k, 48 * k); c.b('t3', -27 * k, 44 * k + sin(t * 1.6) * 10 * k); if ((t % 5.3) < .25) c.b('earL', 0, 0, -18 * sin((t % 5.3) / .25 * PI)); };
const CAT = {
  idle: cc('idle', 8, true, (c, t) => catStand(c, t)), sit: cc('sit', 8, true, (c, t) => catSit(c, t), { fade: .45 }),
  walk: cc('walk', 1, true, (c, t) => c.gait(t, .42)), run: cc('run', 1, true, (c, t) => c.gait(t, 1.7)),
  sleep: cc('sleep', 6, true, (c, t) => { const b = sin(t * 1.3); c.b('hips', 4, -38, 6, .02, -.101 + b * .0016, .030); c.b('spine', 2, 34, 0); c.b('chest', 6 + b, 40, 0); c.b('neck', 30, 30, 0); c.b('head', -22, 20, -14); for (const l of ['fL', 'fR', 'bL', 'bR']) { const f = l[0] === 'f'; c.paw(l, f ? .045 : .035, .010, f ? -.02 : .055); } c.b('t0', -20, -42); c.b('t1', -26, -50); c.b('t2', -36, -50); c.b('t3', -34, -44); c.b('earL', 0, 0, -8); c.b('earR', 0, 0, 8); }, { fade: .7, eyes: 0, lie: 1 }),
  stretch: cc('stretch', 2.6, false, (c, t) => { const k = kf(t, [[0, 0], [.7, 1], [1.7, 1.04], [2.5, 0], [2.6, 0]]), s = sin(t * 40) * .4 * ss(.9, 1.2, t) * (1 - ss(1.5, 1.8, t)); c.b('hips', 24 * k, 0, 0, 0, .004 * k, -.030 * k); c.b('spine', 6 * k); c.b('chest', 2 * k + s); c.b('neck', -30 * k); c.b('head', -22 * k); c.paw('fL', 0, 0, .070 * k); c.paw('fR', 0, 0, .062 * k); c.tail(t, 1 - k); c.b('t0', -20 * k); c.b('t1', -24 * k); c.b('t2', -16 * k); }, { eyes: .15 }),
  pet: cc('pet', 3, true, (c, t) => { const a = sin(t * TAU / 1.5); c.b('hips', 5 + a * 2, 0, 0, 0, .004, .006); c.b('chest', -5 - a * 2, 0, a * 2); c.b('neck', -10 + a * 5, a * 8, 0); c.b('head', -12 + a * 7, a * 12, 16 * a); c.b('t0', 16); c.b('t1', 10); c.b('t2', -4 + sin(t * 22) * 2); c.b('t3', -20 + sin(t * 22 + 1) * 4); c.paw(a > 0 ? 'fL' : 'fR', 0, max(0, abs(a) - .3) * .014, 0); c.b('earL', 0, 0, -10); c.b('earR', 0, 0, 10); }, { eyes: 0, happy: 1 }),
  groom: cc('groom', 2.4, true, (c, t) => { catSit(c, t * .3); const a = sin(t * TAU / .8); c.b('head', 14 + a * 6, -18, 10); c.b('neck', 4, -8); c.paw('fL', -.012, .125 + a * .014, .055); }, { fade: .4, eyes: 0 }),
  roll: cc('roll', 4, true, (c, t) => { const a = sin(t * TAU / 2); c.b('hips', 0, 0, 158 + a * 12, 0, -.085, 0); c.b('spine', 0, a * 10); c.b('chest', 0, a * 12); c.b('neck', -10, a * 14); c.b('head', -10, a * 16, a * 10); c.loose = 1; for (const [l, m] of [['fL', 1], ['fR', -1]]) { c.b(l.replace('f', 'fA'), -30 + a * 12 * m); c.b(l.replace('f', 'fB'), -60); } for (const [l, m] of [['bL', 1], ['bR', -1]]) { c.b(l.replace('b', 'bA'), 20 + a * 14 * m); c.b(l.replace('b', 'bB'), 30); } }, { eyes: .3 }),
};
export class Cat extends Beast {
  constructor(o = {}) { super('cat', o); }
  get clips() { return CAT; } get alias() { return { sitGround: 'sit', rest: 'sit', laugh: 'pet', victory: 'pet', phone: 'groom', down: 'sleep', wave: 'groom' }; }
  get FaceCls() { return CatFace; }
  get cc() { const k = this.opt.color; return CAT_COLORS[k] || CAT_COLORS[CAT_COLOR_IDS[(typeof k === 'number' ? k : 0) % 12]]; }
  get recolor() { const k = this.cc, h = x => { const n = parseInt(x.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }; return { coat: { a: h(k.a), b: h(k.b), c: h(k.c), sc: k.mode, sss: k.white, trans: k.pts || 0 }, ...(k.dark ? { pink: { a: [.55, .45, .48] } } : {}) }; }
  get faceOver() { return { iris: this.cc.iris, dark: this.cc.dark }; }
  setup() { this.height = .40; this.eyeY = .27; const I = this.rig.i; I.head.own = 1.13; this.legs = {}; for (const [n, hind] of legSet) { const p = n[0], s = n[1], A = I[p + 'A' + s], B = I[p + 'B' + s], C = I[p + 'C' + s], pole = v4.set(0, 0, hind ? 1 : -1); this.legs[n] = { A, B, C, hind, l1: A.pos.distanceTo(B.pos), l2: B.pos.distanceTo(C.pos), rA: basis(new THREE.Quaternion(), v1.subVectors(B.pos, A.pos), pole).invert(), rB: basis(new THREE.Quaternion(), v1.subVectors(C.pos, B.pos), pole).invert(), o: this.n * 6 + legSet.findIndex(l => l[0] === n) * 4 }; } }
  paw(n, x, y, z, p = 0) { const o = this.legs[n].o, C = this.C; C[o] += x; C[o + 1] += y; C[o + 2] += z; C[o + 3] += p; }
  tail(t, k = 1) { const w = t * 1.7; c4(this, 't0', -18 * k + sin(w) * 5, sin(w * .7) * 12 * k); c4(this, 't1', -4 * k, sin(w * .7 - .7) * 16 * k); c4(this, 't2', 6 * k, sin(w * .7 - 1.4) * 20 * k); c4(this, 't3', 18 * k, sin(w * .7 - 2.1) * 24 * k); }
  gait(t, nom) { const v = max((this.moved && this.v > .08 ? this.v : nom) / this.scale, .15), g = ss(.7, 1.6, v), S = mix(.040 + .02 * v, .085, g), sf = mix(.64, .36, g), T = 2 * S / (sf * min(v, 3.2)); this.ph = ((this.ph || 0) + this.dt / T) % 1; const p = this.ph, off = g < .5 ? { bL: 0, fL: .25, bR: .5, fR: .75 } : { bL: 0, bR: .1, fL: .45, fR: .55 }; for (const n in off) { const q = (p + off[n]) % 1; let z, y = 0; if (q < sf) z = mix(S, -S, q / sf); else { const k = (q - sf) / (1 - sf); z = mix(-S, S, k * k * (3 - 2 * k)); y = sin(k * PI) * mix(.022, .040, g); } this.paw(n, n[1] === 'L' ? -.008 : .008, y, z, q > sf ? 30 : 0); }
    const a = p * TAU; this.b('hips', g * 14 * sin(a + .6), sin(a) * 4 * (1 - g), sin(a) * 2.5 * (1 - g), 0, -.006 + sin(a * 2) * .002 * (1 - g) + g * .012 * sin(a), 0); this.b('spine', -g * 12 * sin(a + .6), -sin(a) * 5 * (1 - g)); this.b('chest', -g * 12 * sin(a), 0, sin(a + 1.5) * 2.5 * (1 - g)); this.b('neck', 6 + g * 8 * sin(a), sin(a) * 2); this.b('head', -5 + cos(a * 2) * 2, 0, 0); this.tail(t, 1 - g * .5); this.b('t0', g * -8); }
  post(dt, cl) { const P = this.P; if (cl.name === 'roll' && this.fadeT >= this.fadeD) return; for (const n in this.legs) { const L = this.legs[n], T = v3.set(L.C.pos.x + P[L.o], L.C.pos.y + P[L.o + 1], L.C.pos.z + P[L.o + 2]), pole = v4.set(0, 0, L.hind ? 1 : -1), k = max(1, L.A.mp.distanceTo(T) / ((L.l1 + L.l2) * .998)), l1 = L.l1 * k, l2 = L.l2 * k; this.rig.ik(L.A.mp, T, l1, l2, pole, v1, v2); basis(L.A.mq, v1, pole).multiply(L.rA); L.B.mp.copy(L.A.mp).addScaledVector(v1, l1); basis(L.B.mq, v2, pole).multiply(L.rB); L.C.mp.copy(L.B.mp).addScaledVector(v2, l2); eul(L.C.mq, P[L.o + 3], 0, 0); } if (this.faceCv) { if (cl.happy) this.faceCv.tgt.smile = 1; else if (this.expr === 'normal') this.faceCv.tgt.smile = 0; } }
}
const c4 = (c, n, rx, ry) => c.b(n, rx, ry);

// ───────── 主任（鸬鹚）─────────
const birdStand = (c, t, k = 1) => { const b = sin(t * 1.7), q = t % 9; c.b('hips', -5 + b * .5, 0, sin(t * .5) * 1.5); c.b('chest', -7 + b * 1.4); c.b('n0', -6 + b); c.b('n1', 4, 0); c.b('head', 9 + 3 * sin(t * .6), kf(q, [[1, 0], [1.6, 34], [3.2, 34], [3.9, -30], [5.6, -30], [6.3, 0]]) * k, sin(t * .4) * 3); for (const [s, m] of [['L', 1], ['R', -1]]) { c.b('w' + s, 10, 0, m * (2 + b)); c.b('v' + s, 14, 0, -m * 12); } c.b('tail', 4 + b * 2); };
const BIRD = {
  idle: cc('idle', 9, true, (c, t) => birdStand(c, t)),
  walk: cc('walk', 1, true, (c, t) => { const v = max((c.moved && c.v > .06 ? c.v : .32), .12), T = min(1.1, .24 / v + .18); c.ph = ((c.ph || 0) + c.dt / T) % 1; const a = c.ph * TAU, s = sin(a), hb = c.ph * 2 % 1; birdStand(c, t, 0); c.b('hips', 0, s * 6, s * 9, s * .012, abs(cos(a)) * .008); c.b('chest', 0, -s * 4, -s * 5); c.b('n0', kf(hb, [[0, -6], [.25, 10, 'out'], [1, -6, 'lin']])); c.b('head', kf(hb, [[0, 4], [.25, -8, 'out'], [1, 4, 'lin']]), 0, -s * 4); for (const [n, m] of [['L', 1], ['R', -1]]) { const k = sin(a + (m > 0 ? 0 : PI)); c.b('leg' + n, -k * 30, 0, -s * 9); c.b('foot' + n, k * 30 + max(0, cos(a + (m > 0 ? 0 : PI))) * 24, 0, 0); } }),
  talk: cc('talk', 3, true, (c, t) => { birdStand(c, t, .3); const m = max(0, sin(t * 11) * .6 + sin(t * 17) * .5); c.b('beak', 20 * m); c.b('head', -10 + 6 * sin(t * 3.1) - m * 5, 6 * sin(t * 1.3)); c.b('n0', -5 + 3 * sin(t * 3.1)); }),
  nod: cc('nod', 1.1, false, (c, t) => { birdStand(c, t, 0); const n = kf(t, [[0, 0], [.35, 1], [.6, .1], [.8, .6], [1.1, 0]]); c.b('n1', 16 * n); c.b('head', 26 * n); }),
  shake: cc('shake', 1.2, false, (c, t) => { birdStand(c, t, 0); const n = sin(t * TAU * 3) * (1 - ss(.8, 1.2, t)); c.b('head', 0, 34 * n, 14 * n); c.b('n1', 0, 10 * n); c.b('chest', 0, 0, 4 * n); for (const [s, m] of [['L', 1], ['R', -1]]) c.b('w' + s, 0, 0, m * abs(n) * 12); }),
  spread: cc('spread', 4, true, (c, t) => { birdStand(c, t, .4); const k = min(1, t * 3), f = sin(t * 5) * 4; for (const [s, m] of [['L', 1], ['R', -1]]) { c.b('w' + s, -14 * k, m * -14 * k, m * (82 + f) * k); c.b('v' + s, -10 * k, 0, m * (26 + f) * k); } c.b('chest', -8 * k); c.b('head', -8 * k); }),
  sleep: cc('sleep', 5, true, (c, t) => { const b = sin(t * 1.2); c.b('hips', 4, 0, 0, 0, -.045); c.b('chest', 6 + b); c.b('n0', -26); c.b('n1', 44); c.b('head', 28 + b * 1.5, 24, 10); for (const [s, m] of [['L', 1], ['R', -1]]) { c.b('w' + s, 6, 0, m * 2); c.b('leg' + s, -40); c.b('foot' + s, 40); } }, { lie: 1, open: 0 }),
  surprised: cc('surprised', 1.2, false, (c, t) => { birdStand(c, t, 0); const k = kf(t, [[0, 0], [.12, 1.2, 'out'], [.9, .9], [1.2, 0]]); c.b('n0', -10 * k); c.b('n1', 6 * k, 0, 0, 0, .012 * k); c.b('beak', 22 * k); for (const [s, m] of [['L', 1], ['R', -1]]) c.b('w' + s, 0, 0, m * 46 * k); }),
};
export class Cormorant extends Beast {
  constructor(o = {}) { super('cormorant', o); } get clips() { return BIRD; } get alias() { return { run: 'walk', cast: 'spread', attack: 'spread', cheer: 'spread', victory: 'spread', sit: 'sleep', sitGround: 'sleep', rest: 'sleep', down: 'sleep', bow: 'nod', think: 'idle', laugh: 'talk' }; }
  setup() { this.height = .66; this.eyeY = .56; this.rig.i.head.own = 1.42; }
  post(dt, cl) { const e = { closed: 0, tired: .4, deadpan: .55, sad: .6, smug: .5, surprised: 1 }[this.expr] ?? .72; this.lids(dt, cl.open ?? e, [-34, 92], .32); }
}

// ───────── 石骡子 ─────────
const stoneBase = (c, t, up = 0) => { const b = sin(t * .8); c.b('chest', b * .5); c.b('n0', 9 - 17 * up + b * .7); c.b('n1', 7 - 9 * up + b * .5); c.b('head', 8 - 11 * up + sin(t * .5) * 1.4, sin(t * .23) * 3, sin(t * .31) * 1.5); const q = t % 6.5; for (const [s, m] of [['L', 1], ['R', -1]]) c.b('ear' + s, 14 - 14 * up, 0, -m * (10 - 8 * up) + (m > 0 && q < .5 ? 12 * sin(q / .5 * PI) : 0)); };
const STONE = {
  idle: cc('idle', 8, true, (c, t) => stoneBase(c, t)), raise: cc('raise', 8, true, (c, t) => stoneBase(c, t, 1), { fade: 2.2 }),
  still: cc('still', 4, true, c => { c.b('n0', 9); c.b('n1', 7); c.b('head', 8); for (const [s, m] of [['L', 1], ['R', -1]]) c.b('ear' + s, 14, 0, -m * 10); }, { open: 0, fade: 1.5 }), sleep: cc('sleep', 8, true, (c, t) => stoneBase(c, t, -.35), { open: 0, fade: 1.6 }),
  talk: cc('talk', 6, true, (c, t) => { stoneBase(c, t, .8); c.b('jaw', 5 * max(0, sin(t * 3.3)) * (sin(t * .9) > -.3 ? 1 : 0)); c.b('head', 2 * sin(t * 1.1)); }, { fade: 1.4 }),
  nod: cc('nod', 2.6, false, (c, t) => { const k = kf(t, [[0, 0], [.8, 1], [1.3, 1], [2.6, 0]]); stoneBase(c, t, .8); c.b('n1', 9 * k); c.b('head', 14 * k); }, { fade: .8 }), nuzzle: cc('nuzzle', 5, true, (c, t) => { stoneBase(c, t, .1); c.b('head', 6, 10 + 5 * sin(t * 1.2), 9 * sin(t * 1.2)); c.b('n0', 6); }, { open: .25, fade: 1.6 }),
};
export class Shiluozi extends Beast {
  constructor(o = {}) { super('shiluozi', o); } get recolor() { return this.opt.recolor || { stone: { b: [.44, .53, .43] }, weed: { sat: .75, val: .8 } }; } get clips() { return STONE; } get alias() { return { look: 'raise', cheer: 'raise', surprised: 'raise', smile: 'raise', sad: 'idle', down: 'sleep', sit: 'idle', rest: 'idle', laugh: 'talk', bow: 'nod', closed: 'still' }; }
  setup() { this.height = 1.65; this.eyeY = 1.2; this.setGlowCrack(this._gl ?? 0); }
  /** 裂缝发光 0..1，sec 渐变 */
  glow(k, sec = 1.5) { this._g = [this._gl ?? 0, k, 0, max(sec, 1e-3)]; return this; }
  setGlowCrack(k) { this._gl = k; if (this.mats) this.mats.U.uCrack.value = k; }
  post(dt, cl) { if (this._g) { const g = this._g; g[2] += dt; const k = min(1, g[2] / g[3]); this.setGlowCrack(mix(g[0], g[1], k)); if (k >= 1) this._g = null; } if (this._gl > 0) this.mats.U.uCrack.value = this._gl * (.82 + .18 * sin(this.t * 1.6)); const e = { closed: 0, sad: .55, tired: .35, smile: .6, laugh: .2, cry: .5, surprised: 1 }[this.expr] ?? .78; this.lids(dt, cl.open ?? e, [-30, 88], .9); }
}
export const BEAST_CLIPS = { cat: CAT, cormorant: BIRD, shiluozi: STONE };
