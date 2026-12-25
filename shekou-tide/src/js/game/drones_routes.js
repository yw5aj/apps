// DRONES · six routes drawn by hand through the real skyline, and the run that scores them. Points are [x, y, z] in metres; 's' marks a speed gate.
import { clamp, lerp } from '../core/util.js';
import { planCorridor } from './drones_world.js';
export const FAST = 15.5;                                                        // m/s needed for the bonus of a speed gate
export const ROUTES = [
  { id: 'first', name: '第一单', tag: '热身', desc: '从喷泉上空出发，贴着明华轮的船舷飞，落在环船广场的取餐柜顶上。', pad: 'plaza', item: '冻柠茶少冰', who: '环船广场 · 陈小姐', note: '备注：第一次点会飞的奶茶，我妈不信，请飞给她看。', wind: 0, par: 38, medals: [900, 1400, 1700],
    gates: [[120, 14, -806], [111, 15, -838], [126, 16, -874, 's'], [145, 15, -908], [160, 13, -926]], target: { kiosk: 'ring' } },
  { id: 'masts', name: '穿桅杆', tag: '精细', desc: '明华轮有两根桅、一根烟囱和一位等牛河的大副。', pad: 'plaza', item: '干炒牛河', who: '明华轮 · 大副', note: '备注：放前甲板。撞到桅杆的话，请自己刷漆。', wind: 0.05, par: 58, medals: [1200, 1800, 2150],
    gates: [[112, 20, -782], [72, 24, -788], 'ship:9.5:23:-62', 'ship:-6.5:23:-34', 'ship:-6.8:23:-10', 'ship:6:24:8', 'ship:5:23:22:s', 'ship:-4:18:36'], target: { ship: [0, 44.5] } },
  { id: 'towers', name: '双塔电梯', tag: '爬升', desc: '贴着湾区之门大厦盘旋上去，再一口气俯冲到楼下。电梯要等，你不用。', pad: 'haibin', item: '腊味煲仔饭', who: '湾区之门 · 加班的人', note: '备注：我在六十二楼看着你。看看就好，饭放楼下，我下来透透气。', wind: 0.18, par: 82, medals: [1400, 2050, 2500],
    gates: [[176, 24, -604], [96, 44, -640, 's'], [42, 62, -668], [16, 80, -706], [-34, 96, -702], [-56, 112, -662], [-68, 126, -606], [-22, 128, -566], [40, 114, -588], [66, 90, -646, 's'], [36, 62, -716, 's'], [-26, 46, -744], [-84, 42, -724]], target: { pad: 'podium' } },
  { id: 'bridges', name: '桥洞穿针', tag: '低空', desc: '五座空中连廊，从底下过。离地四米，头别抬。', pad: 'park', item: '鲜虾肠粉', who: '邮轮中心 · 值班船员', note: '备注：我赌十块钱你不敢走桥洞。请让我输。', wind: 0.04, par: 92, medals: [2200, 3500, 4500],
    gates: [[-96, 12, 172], [-176, 15, 214], [-232, 15, 246], [-284, 12, 252], [-267, 3.6, 280, 2.3], [-239, 3.6, 302, 2.3], [-203, 4, 330], [-196, 4, 362, 's'], [-209, 3.6, 392, 2.4], [-226, 3.6, 427, 2.4], [-176, 12, 478], [-170, 3.6, 496, 2.2], [-184, 5, 524, 2.2], [-160, 3.8, 543, 2.2], [-158, 3.8, 563, 2.2], [-190, 3.8, 589, 's'], [-222, 14, 634], [-272, 15, 664]], target: { kiosk: 'cruise' } },
  { id: 'bus', name: '公交顺风', tag: '移动', desc: '把司机的午饭放到正在开的巴士顶上。它不停，你也别停。', pad: 'port', item: '炒饭加蛋', who: '蛇口巴士 · 司机老梁', note: '备注：我这趟不能停站。车顶有我画的圈，辛苦了。', wind: 0.08, par: 70, medals: [850, 1300, 1650],
    gates: [[-338, 36, -34], [-312, 28, 0, 's'], [-282, 16, 40]], target: { bus: true } },
  { id: 'yacht', name: '给船长送饭', tag: '海面', desc: '贴着海面钻桅杆林，绕过灯塔，落到明珠号的船顶。船在走，浪也在走。', pad: 'park', item: '双拼糖水', who: '明珠号 · 船长', note: '备注：糖水不能洒。海已经够咸了，也够湿了。', wind: 0.3, par: 88, medals: [1000, 1550, 2000],
    gates: [[24, 12, 104], [82, 5, 78, 's'], [129, 21, 97], [196, 4, 62, 's'], [246, 6, 8], [262, 9, -46], [238, 8, -86], [306, 9, -76, 's']], target: { boat: true } },
];
export const byId = (id) => ROUTES.find((r) => r.id === id);

/** Fixed landing spots as live targets {x, y, z, vx, vz, r, hit(ref)}. */
export function makeTarget(ctx, space, sites, t) {
  const fixed = (x, y, z, r, name) => ({ x, y, z, vx: 0, vz: 0, r, long: 1, name, update() {} });
  if (t.kiosk) { const k = typeof t.kiosk === 'string' ? sites.kiosks.find((q) => q.id === t.kiosk) : t.kiosk; const o = fixed(k.x, k.top, k.z, 1.3, k.name); o.kiosk = k; return o; }
  if (t.pad) { const p = typeof t.pad === 'string' ? sites.pads.find((q) => q.id === t.pad) : t.pad; const o = fixed(p.x, p.top, p.z, 2, p.name); o.pad = p; return o; }
  if (t.ship) { const [x, z] = shipPoint(ctx, ...t.ship); return fixed(x, ctx.ground.standHeight(x, z, 9) || 6.4, z, 1.7, '前甲板'); }
  if (t.vehicle) { const v = t.vehicle, o = fixed(v.pos.x, v.pos.y + v.h, v.pos.z, t.r || 1.25, t.name || v.name); o.vehicle = v; o.long = t.long || 1.6; o.update = () => { o.x = v.pos.x; o.y = v.pos.y + v.h; o.z = v.pos.z; o.vx = v.vel.x; o.vz = v.vel.z; o.yaw = v.yaw; }; return o; }
  return fixed(t.x, t.y, t.z, t.r || 1.5, t.name || '');
}
export function shipPoint(ctx, x, z) { const f = ctx.landmarks?.sites?.find((s) => s.name === 'minghua')?.fit; if (!f) return [92, -868]; const s = Math.sin(f.yaw), c = Math.cos(f.yaw); return [f.cx + x * c + z * s, f.cz - x * s + z * c]; }
export function layGates(ctx, list) {
  const G = list.map((g) => { if (typeof g === 'string') { const [, x, y, z, s] = g.split(':'), [X, Z] = shipPoint(ctx, +x, +z); return { x: X, y: +y, z: Z, fast: s === 's' }; } return { x: g[0], y: g[1], z: g[2], fast: g[3] === 's', r: typeof g[3] === 'number' ? g[3] : 0 }; });
  G.forEach((g, i) => { const a = G[i - 1] || g, b = G[i + 1] || g; g.yaw = Math.atan2(b.x - a.x, b.z - a.z); g.r ||= g.fast ? 3.1 : 2.7; }); return G;
}

/** One delivery: gates in order (a missed one only costs its points), then the landing spot. No fail state of its own. */
export class RouteRun {
  constructor(ctx, P, { gates, target, par, start }) { Object.assign(this, { ctx, P, gates, target, par, i: 0, t: 0, points: 0, streak: 0, best: 0, passed: 0, fast: 0, missed: 0, near: 0, health: 1, result: null, fell: 0, prev: { x: P.s.x, y: P.s.y, z: P.s.z } }); void start; P.target = target; this.offs = [ctx.bus.on('drone:near', (e) => { this.near++; this.add(e.points, e.name); }), ctx.bus.on('drone:bump', (e) => { this.streak = 0; this.health = Math.max(0, this.health - clamp(e.v / 60, 0.02, 0.2)); }), ctx.bus.on('drone:wet', () => { this.streak = 0; this.health = Math.max(0.2, this.health - 0.15); this.t += 4; this.prev = { x: P.s.x, y: P.s.y, z: P.s.z }; })]; }
  get mult() { return 1 + 0.1 * Math.min(10, this.streak); }
  add(p, name, extra = '') { const v = Math.round(p * this.mult); this.streak++; this.best = Math.max(this.best, this.streak); this.points += v; if (name) this.ctx.ui?.combo?.(name, v, extra); return v; }
  dispose() { for (const f of this.offs) f(); this.offs = []; if (this.P.target === this.target) this.P.target = null; this.P.canDrop = false; }
  update(dt) {
    const { P, target: T, ctx } = this, s = P.s; if (!s || this.result) return this.result; this.t += dt; T.update(dt);
    const a = this.prev, G = this.gates; for (let k = this.i; k < Math.min(G.length, this.i + 3); k++) {
      const g = G[k], sn = Math.sin(g.yaw), cs = Math.cos(g.yaw), d0 = (a.x - g.x) * sn + (a.z - g.z) * cs, d1 = (s.x - g.x) * sn + (s.z - g.z) * cs; if (d0 * d1 > 0 || d0 === d1) continue; const u = d0 / (d0 - d1), x = lerp(a.x, s.x, u) - g.x, y = lerp(a.y, s.y, u) - g.y, z = lerp(a.z, s.z, u) - g.z; if (Math.hypot(x, y, z) > g.r + 0.45) continue;
      if (k > this.i) { this.missed += k - this.i; this.streak = 0; } this.i = k + 1; this.passed++; P.mark(); const quick = g.fast && s.speed >= FAST; if (quick) { this.fast++; s.battery = Math.min(1, s.battery + 0.03); ctx.cam?.kick?.(4); } this.add(quick ? 130 : 60, quick ? '超速门' : '过门', quick ? Math.round(s.speed * 3.6) + ' 公里/时' : ''); ctx.audio?.play?.('gate', { pitch: Math.min(1.7, 0.95 + this.streak * 0.05) }); g.done = this.t; break;
    }
    // flew past on the wrong side: let it go, keep the flow
    const g = G[this.i]; if (g) { const sn = Math.sin(g.yaw), cs = Math.cos(g.yaw), past = (s.x - g.x) * sn + (s.z - g.z) * cs; if (past > 14 && Math.hypot(s.x - g.x, s.y - g.y, s.z - g.z) < 60 || Math.hypot(T.x - s.x, T.z - s.z) < 3.5 && s.y - T.y < 4.5) { this.i++; this.missed++; this.streak = 0; } } a.x = s.x; a.y = s.y; a.z = s.z;
    const p = P.p; if (!p) { this.rest = s.landed && Math.hypot(s.x - T.x, s.z - T.z) < T.r + 0.3 ? (this.rest || 0) + dt : 0; if (this.rest > 0.6) this.result = { landed: true, score: this.points }; return this.result; } if (P.jolt > 2.2) { this.health = Math.max(0, this.health - clamp((P.jolt - 2) / 30)); } if (p.swing > 0.95) this.health = Math.max(0, this.health - dt * 0.05 * (p.swing - 0.7));
    // ---- landing: distances are measured in the frame of the target, so a bus is as fair as a pavement
    let dx = p.x - T.x, dz = p.z - T.z; if (T.yaw !== undefined) { const sn = Math.sin(T.yaw), cs = Math.cos(T.yaw), l = dx * sn + dz * cs, w = dx * cs - dz * sn; dx = w; dz = l / T.long; } const off = Math.hypot(dx, dz), up = p.y - T.y; this.off = off; P.canDrop = !P.free && off < T.r * 0.9 && up > 0 && up < 2.6;
    if (P.canDrop && ctx.input.pressed('interact') && ctx.input.enabled !== false) { ctx.input.consume?.('interact'); P.drop(); }
    if (p.ground && p.still > 0.42 && off < T.r + 0.25 && Math.abs(up) < 0.6) { const q = off < 0.32 ? 1 : clamp(1 - (off - 0.32) / (T.r - 0.1)); this.result = { off, precision: Math.round(500 * q), care: Math.round(300 * this.health), time: Math.round(clamp((this.par * 1.7 - this.t) / this.par, 0, 1.1) * 500), t: this.t, air: this.points, health: this.health }; this.result.score = this.result.precision + this.result.care + this.result.time + this.points; return this.result; }
    if (P.free) { this.fell += dt; if (this.fell > 2.4) { this.fell = 0; P.take(); P.give(); this.health = Math.max(0, this.health - 0.12); this.streak = 0; ctx.bus.emit('toast', { text: '没放准，重新挂上了', icon: 'package' }); } } else this.fell = 0; return null;
  }
  /** what to look at now */
  get goal() { return this.gates[this.i] || this.target; }
  draw(art, t) {
    const G = this.gates, T = this.target, s = this.P.s; for (let k = this.i; k < Math.min(G.length, this.i + 3); k++) { const g = G[k], n = k - this.i, pulse = n ? 1 : 1 + 0.03 * Math.sin(t * 6); art.gate(g.x, g.y, g.z, g.yaw, g.r * pulse, g.fast ? (n ? 0xb8622c : 0xff8a3c) : n ? 0x2f8f86 : 0x7ff0e0, n ? 0.25 : 0.8); if (g.fast && !n) art.gate(g.x, g.y, g.z, g.yaw, g.r * 0.72, 0xffd27a, 0); }
    if (T && s) { const last = this.i >= G.length, d = Math.hypot(T.x - s.x, T.z - s.z); if (last || d < 130) { const c = this.off < 0.5 ? 0xaaff9a : 0xffb060; art.mark(0, T.x, T.y + 0.05, T.z, T.r * 1.05, c, 1); if (d > 7) art.beam(T.x, T.y + 0.1, T.z, 10 + Math.min(40, d * 0.35), 0.35 + d * 0.004, 0xff9a4a); } }
  }
}
/** Endless shift: gates along a safe corridor between two sites. */
export function corridorGates(space, a, b, n = 3) { const L = planCorridor(space, a, b, 0).slice(1, -1), out = []; let len = 0; for (let i = 1; i < L.length; i++) len += Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2]); for (let k = 1; k <= n; k++) { let s = len * (k / (n + 1)), p = L[0]; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2]); if (s <= d) { const u = s / d; p = [lerp(L[i - 1][0], L[i][0], u), L[i][1], lerp(L[i - 1][2], L[i][2], u)]; break; } s -= d; } out.push([p[0], p[1], p[2], k % 2 ? 's' : '']); } return out; }
export const medalFor = (score, [b, s, g]) => score >= g ? 3 : score >= s ? 2 : score >= b ? 1 : 0;
