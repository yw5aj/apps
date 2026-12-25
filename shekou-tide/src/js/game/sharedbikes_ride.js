// How a shared bike rides, for the player and for NPC cyclists alike. Turns simple wishes (go, sprint, brake, steer, hop) into input for
// the vehicle physics, keeps the cranks in step with the road, and tells the rider's body what to do. No DOM, no renderer.
import { clamp, damp, wrapPi } from '../core/util.js';
import { DIM } from './sharedbikes_model.js';

const TAU = Math.PI * 2;
export const RIDE = {
  cruise: 5.8, sprint: 9.4, tired: 4.3, limp: 4.0,                               // m/s: relaxed 21 km/h, standing on the pedals 34 km/h
  motor: 11.6, motorEco: 7.2,                                                     // electric cousin: throttle, and pushed gently
  gear: 1.28,                                                                     // radians of crank per metre: 71 rpm cruising, 115 sprinting
  drain: 0.135, rest: 0.105, coastRest: 0.19,                                     // stamina per second
  hop0: 2.55, hop1: 3.85, preload: 0.26,                                           // take-off speed of a tap / a full crouch, seconds to load it
  spin: 6.6, handsAfter: 1.7, fallAt: 4.3,                                        // air spin rad/s, coasting seconds before the hands come off, crash dv that throws you
};
/** Things that are wrong with some bikes. pull: steering drift, k: speed factor, brake: factor. */
export const FAULTS = {
  squeak: { name: '一路吱呀', k: 1, tip: '这辆会唱歌：吱——呀——吱——呀——' }, seat: { name: '座垫松了', k: 0.97, tip: '座垫在扭腰。你也得跟着扭' },
  wheel: { name: '前轮歪了', k: 0.94, pull: 0.17, tip: '前轮有自己的想法，总想往右走' }, bell: { name: '只剩铃铛是好的', k: 0.72, brake: 0.34, tip: '变速坏了，刹车软了，只有铃铛是好的' }, flat: { name: '电量 3%', k: 0.62, tip: '电量 3%。它还是个单车，踩吧', elec: true },
};

export class Ride {
  /** on(event, data): 'trick' {name, score, detail}, 'land' {v}, 'hop', 'stroke', 'fall' {why}; sound(name, opts) positional one-shots */
  constructor(v, { char = null, fault = null, on = () => {}, sound = () => {} } = {}) {
    this.v = v; this.char = char; this.fault = fault ? FAULTS[fault] : null; this.faultId = fault; this.on = on; this.sound = sound; this.elec = !!v.spec?.elec; this.t = 0; this.stam = 1; this.tired = false; this.dist = 0; this.coastT = 0; this.air = 0; this.spun = 0; this.load = -1; this.hopLock = 0; this.wob = 0; this.wobT = 0; this.freeT = 0; this.offT = 0; this.offBest = 0; this.px = v.pos.x; this.pz = v.pos.z; this.pyaw = v.yaw; this.py = v.pos.y; this.sway = 0; this.kick = 0; this.effort = 0; this.freewheel = 0; this.chain = 0;
    this.pose = { cr: 1.1, stand: 0, hands: 1, down: 1, crouch: 0, wing: 0, ang: 0, roll: 0, push: 0, jig: 0, air: 0 }; this.look = { ang: 0, spinF: 0, spinR: 0, cr: 1.1, tread: 0, stand: 1, bent: 0, seat: 0, hop: 0, look: 0 }; this.seatChar(char);
  }
  /** Tell the body where this bike has its pedals and bars, in the rider's own scale. */
  seatChar(char) {
    this.char = char; const s = this.v.seats?.[0] || this.seat; if (!char?.anim || !s) return; const ky = char.spec?.scale || 1, kx = ky * (char.spec?.girth || 1), [sy, sz] = DIM.seat;
    char.anim.st.wheel = { ...char.anim.st.wheel, L: DIM.crank / ky, px: DIM.pedalX / kx, cy: (DIM.bb[0] - sy) / ky, cz: (DIM.bb[1] - sz) / kx, y: (DIM.grip[0] - sy) / ky, z: (DIM.grip[1] - sz) / kx, az: (DIM.steer.z - 0.04 - sz) / kx, r: DIM.gripX / kx, ground: -sy / ky }; char.anim.st.bike = this.pose;
  }
  /** cmd: {thr 0..1, brk 0..1, steer -1..1 (+ right), sprint, hop (held)} */
  update(dt, cmd) {
    const v = this.v, s = v.sim, i = v.input, F = this.fault, P = this.pose, K = this.look; if (dt <= 0) return; this.t += dt;
    const S = Math.sin(s.yaw), C = Math.cos(s.yaw), vl = s.vel.x * S + s.vel.z * C, sp = Math.hypot(s.vel.x, s.vel.z), ground = s.onGround, thr = clamp(cmd.thr || 0), brk = clamp(cmd.brk || 0);
    const d = Math.hypot(v.pos.x - this.px, v.pos.z - this.pz); if (d < 4) this.dist += d; this.px = v.pos.x; this.pz = v.pos.z;
    // ---- legs and lungs
    const flat = this.elec && this.faultId === 'flat', motor = this.elec && !flat, wantSprint = !!cmd.sprint && thr > 0.1 && !motor, up = clamp(v.pitch || 0, -0.3, 0.3); if (this.stam < 0.015) { if (!this.tired) this.on('tired'); this.tired = true; } if (this.stam > 0.32) this.tired = false; const sprint = wantSprint && !this.tired;
    const pedalling = thr > 0.05 && vl > -0.4 && ground && !(motor && vl > 3.2); this.stam = clamp(this.stam + dt * (sprint ? -RIDE.drain * (1 + up * 2.2) : pedalling ? RIDE.rest * (1 - Math.max(0, up) * 1.5) : RIDE.coastRest));
    let top = motor ? (cmd.sprint ? RIDE.motor : RIDE.motor * 0.82) * (thr < 0.6 ? 0.7 : 1) : sprint ? RIDE.sprint : this.tired ? RIDE.tired : RIDE.cruise * (0.45 + 0.55 * Math.min(1, thr * 1.1)); top *= (F?.k ?? 1) * (motor ? 1 : 1 - Math.max(0, up) * 0.9); this.effort = damp(this.effort, sprint ? 1 : 0, 6, dt);
    // ---- wishes → physics input. A small gap to the wish speed is all it takes to hold it; above it the bike simply rolls.
    const gap = top - vl, hold = motor ? 0.9 : 0.75; i.throttle = thr > 0.05 && brk < 0.1 ? (gap > 0 ? clamp(gap * hold + 0.16, 0.05, 1) * (motor || vl > 1.2 ? 1 : 0.75) : 0.03) : 0; i.brake = brk * (vl > 0.5 ? (F?.brake ?? 1) : 0.8); i.boost = false; i.handbrake = false; i.hold = !!cmd.hold;
    let st = clamp(cmd.steer || 0, -1, 1); if (F?.pull) st = clamp(st + F.pull * clamp(sp / 4) + 0.05 * Math.sin(this.t * 5.3) * clamp(sp / 5), -1, 1); if (this.wobT > 0) { this.wobT -= dt; st = clamp(st + Math.sin(this.t * 13) * this.wob * clamp(this.wobT * 1.6), -1, 1); } i.steer = clamp(st * (1 - 0.32 * clamp((sp - 4) / 7)), -1, 1);
    // ---- cranks: locked to the wheel while pushing, resting level while rolling
    let w = 0; if (pedalling && gap > -0.7) { w = Math.max(1.6, vl * RIDE.gear); this.coastT = 0; } else { if (ground) this.coastT += dt; const lean = ground && Math.abs(v.roll) > 0.2 && sp > 2, goal = lean ? (v.roll > 0 ? Math.PI : 0) : sp > 0.5 || !ground ? Math.PI / 2 : 1.1, two = !lean && (sp > 0.5 || !ground) ? 2 : 1, e = wrapPi((goal - P.cr) * two) / two; w = clamp(e * 7, -4.5, 4.5); } if (pedalling && gap <= -0.7) w = 0;
    this.crw = damp(this.crw || 0, w, 9, dt); const c0 = P.cr; P.cr = (P.cr + this.crw * dt + TAU) % TAU; const working = this.crw > 1.2 && pedalling; if (working && (Math.floor((c0 + 0.6) / Math.PI) !== Math.floor((P.cr + 0.6) / Math.PI))) { this.on('stroke', { sprint }); if (this.faultId === 'squeak') this.sound('bike_squeak', { vol: 0.55 + 0.35 * this.effort, pitch: P.cr < Math.PI ? 1 : 1.17 }); }
    this.chain = working ? clamp(this.crw / 11) : 0; this.freewheel = !working && ground && vl > 0.8 ? clamp(vl / 9, 0.12, 1) : 0;
    // ---- hop: Space loads the legs, letting go (or a full crouch) springs. A tap is a small hop, at once.
    this.hopLock -= dt; const can = ground && this.hopLock <= 0 && s.sinkT === 0; if (cmd.hop && this.load < 0 && can && !this.hopHeld) this.load = 0; this.hopHeld = !!cmd.hop; if (this.load >= 0) { this.load += dt; if (!cmd.hop || this.load >= RIDE.preload) { if (can) this.hop(this.load / RIDE.preload); this.load = -1; } }
    if (!ground) this.flight(dt, st, sp); else if (this.air > 0) this.touch(sp, vl); this.pyaw = s.yaw; this.py = v.pos.y;
    // ---- hands off after a lazy while; any correction brings them back
    const lazy = ground && !working && sp > 2.6 && Math.abs(cmd.steer || 0) < 0.12 && brk < 0.05 && !cmd.hop && this.wobT <= 0 && thr < 0.05 && !F?.pull; this.freeT = lazy ? this.freeT + dt : 0; const off = this.freeT > RIDE.handsAfter; if (off) this.offT += dt; else { if (this.offT > 1.4) this.on('trick', { name: '大撒把', score: Math.round(this.offT * 30), detail: this.offT.toFixed(1) + ' 秒' }); this.offBest = Math.max(this.offBest, this.offT); this.offT = 0; }
    P.hands = damp(P.hands, off ? 0 : 1, off ? 3.2 : 11, dt); P.wing = damp(P.wing, off && this.offT > 0.9 ? 1 : 0, 2.6, dt);
    // ---- body
    const still = sp < 0.75 && thr < 0.05 && ground, creep = sp < 0.5 && ground; P.down = damp(P.down, still || (creep && thr < 0.3) ? 1 : 0, still ? 7 : 9, dt); const air = this.air > 0.07 ? 1 : 0; P.stand = damp(P.stand, clamp((sprint && working ? 1 : 0) + (this.load >= 0 ? 0.75 : 0) + air * 0.9 + (this.crash ? 0 : 0)), sprint ? 5.5 : 8, dt); P.crouch = damp(P.crouch, this.load >= 0 ? 1 : this.kick > 0 ? 0.7 : air && this.v.vel.y > 0.5 ? 0.45 : 0, 18, dt); this.kick -= dt; P.air = damp(P.air, this.air > 0.35 ? 1 : 0, 8, dt);
    P.push = damp(P.push, working ? clamp(0.25 + gap * 0.12 + Math.max(0, up) * 2) : 0, 4, dt); P.ang = -s.delta; P.roll = v.roll; const jig = this.faultId === 'seat' ? Math.sin(P.cr) * (working ? 1 : 0.35) * clamp(sp / 2) : 0; P.jig = jig;
    this.sway = damp(this.sway, sprint && working ? 1 : 0, 6, dt); s.leanAdd = 0.075 * this.sway * -Math.cos(P.cr) + P.down * -0.085 + jig * 0.02 + (this.wobT > 0 ? Math.sin(this.t * 11) * 0.09 * this.wob * clamp(this.wobT * 1.6) : 0); if (creep && P.down > 0.5) s.roll = damp(s.roll, s.leanAdd, 6, dt);
    // ---- what the bike itself shows
    K.ang = -s.delta; K.spinF = s.spinF; K.spinR = s.spin; K.cr = P.cr; K.tread = 0.12 * P.stand; K.bent = F?.pull ? 0.085 : 0; K.seat = jig * 0.13; const b = Math.abs(this.v.vel.y - (this.pvy || 0)); this.pvy = this.v.vel.y; this.bump = damp((this.bump || 0) + Math.min(0.03, b * 0.006), 0, 9, dt); K.hop = this.bump; K.look = Math.sin(this.t * 0.7) * 0.5 + s.delta * -0.6;
    if (this.char) { const a = this.char.anim?.st; if (a && a.bike !== P) a.bike = P; }
  }
  hop(k = 0) { const s = this.v.sim, u = clamp(k); s.vel.y = Math.max(s.vel.y, 0) + RIDE.hop0 + (RIDE.hop1 - RIDE.hop0) * u * u; s.y += 0.03; s.vp += 1.1; this.hopLock = 0.22; this.kick = 0.1; this.hopped = true; this.on('hop', { power: u }); }
  flight(dt, st, sp) {
    const s = this.v.sim; if (this.air === 0) { this.y0 = this.py; this.top = s.y; this.spun = 0; this.fall0 = s.y; } this.air += dt; this.top = Math.max(this.top, s.y); this.spun += wrapPi(s.yaw - this.pyaw); if (this.air < 0.05) return;
    // spinning needs height: a kerb hop only twitches, a ramp allows a full turn. Letting go of the bars' wish lines the bike up again.
    const room = clamp((this.air - 0.05) * 3) * clamp((s.y - (s.gh[0] > -40 ? s.gh[0] : s.y - 3)) / 0.9, 0.22, 1), dir = Math.atan2(s.vel.x, s.vel.z), off = sp > 1.5 ? wrapPi(dir - s.yaw) : 0; if (Math.abs(st) > 0.2) s.w = damp(s.w, -st * RIDE.spin * room, 7, dt); else { s.w = damp(s.w, Math.abs(off) < 2.2 ? off * 7 : Math.sign(this.spun || 1) * 5, 8, dt); }
  }
  touch(sp, vl) {
    const s = this.v.sim, air = this.air, drop = this.top - s.y, down = Math.max(s.landed || 0, 0); this.air = 0; const off = sp > 2.4 ? Math.abs(wrapPi(Math.atan2(s.vel.x, s.vel.z) - s.yaw)) : 0, turns = Math.abs(this.spun) / TAU, hopped = this.hopped; this.hopped = false; this.kick = 0.13; this.on('land', { v: down, air });
    if (off > 0.95 && sp > 2.8) return this.on('fall', { why: 'twist' }); if (down > 10.5) return this.on('fall', { why: 'drop' }); void vl; if (off > 0.42) this.wobble(0.7);
    if (air < 0.3) return; const up = this.top - this.y0, fell = this.y0 - s.y; let name = null, score = air * 90;
    if (turns > 0.8) { const n = Math.round(turns); name = n > 1 ? `转体 ${n * 360}°` : '转体 360°'; score += 160 * n; } else if (fell > 1.1) { name = '飞下来了'; score += fell * 45; } else if (fell > 0.35 && hopped) { name = '跳台阶'; score += fell * 50; } else if (up > 0.95) { name = '借坡起飞'; score += up * 40; } else if (hopped && up > 0.42) { name = '兔跳'; score = 20 + up * 40; } else if (air > 0.5) name = '小飞一下';
    if (name) this.on('trick', { name, score: Math.round(score), detail: air > 0.6 ? air.toFixed(1) + ' 秒' : '' });
  }
  wobble(k = 0.6) { this.wob = Math.max(this.wobT > 0 ? this.wob : 0, k); this.wobT = Math.max(this.wobT, 0.5 + k * 0.6); }
}
