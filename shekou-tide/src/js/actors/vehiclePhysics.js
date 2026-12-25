// Vehicle physics: arcade-sim bicycle model + 4 point suspension, drift state machine, planing boats, oriented-box collisions.
// Pure logic (no three.js, no DOM) so tests can run thousands of simulated seconds in node.
//
// Conventions: forward = (sin yaw, cos yaw), right = (-cos yaw, sin yaw), local +x = the car's LEFT side (driver side).
// `steer`, lateral speed, `w` below are positive to the RIGHT; sim.w (published as v.yawRate) is positive to the left like yaw.
import { clamp, lerp, smooth, wrapPi } from '../core/util.js';
import { G, TUNE, SPECS, SHIFT, engineAccel, dragAccel, gearTop, tyre, surfaceOf } from './vehicle_specs.js';
export { SPECS, TUNE };

const NOFLOOR = -50;
export function makeSim(spec, { x = 0, y = 0, z = 0, yaw = 0, vel } = {}) {
  return {
    spec, x, y, z, yaw, w: 0, pitch: 0, roll: 0, vp: 0, vroll: 0, vel: vel || { x: 0, y: 0, z: 0 },
    input: { throttle: 0, brake: 0, steer: 0, handbrake: false, boost: false },
    steer: 0, delta: 0, gear: 0, cut: 0, rpm: 0.2, load: 0, spin: 0, spinF: 0, spinRate: 0, wheelspin: 0, slip: 0, beta: 0, ax: 0, ay: 0,
    gh: [y, y, y, y], ghRate: [0, 0, 0, 0], comp: [0, 0, 0, 0], contacts: 4, onGround: true, airT: 0, airPeak: 0, landed: 0,
    drift: { on: false, out: false, d: 0, t: 0, sw: 0, s: 0, a: 0, peak: 0 }, boost: 0.5, boosting: false,
    surface: 'road', surfT: 0, flipped: false, flipT: 0, inWater: false, sinkT: 0, stun: 0, wallT: 0, tick: 0, ignore: new Map(), crashT: 0, donut: 0, seaT: 0,
  };
}

/** env: { ground(x,z,yHint)→y, surface(x,z)→name, water(x,z)→surface height, wet 0..1, colliders, coast(x,z)→metres (+land), onCrash(sim,dv,x,z,nx,nz,other), onSplash(sim,power), onLand(sim,v,air), onBreak(sim,obj,speed) } */
export function step(sim, h, env) {
  const s = sim.spec; sim.tick++; sim.crashT = Math.max(0, sim.crashT - h); sim.stun = Math.max(0, sim.stun - h); sim.wallT = Math.max(0, sim.wallT - h);
  if (s.isBoat) stepBoat(sim, h, env); else stepCar(sim, h, env);
  sim.x += sim.vel.x * h; sim.z += sim.vel.z * h; sim.yaw = wrapPi(sim.yaw + sim.w * h);
  if (!s.isBoat || env.colliders) collideWorld(sim, env, h);
}

// ---------------------------------------------------------------- suspension (shared by cars and boats)
const WX = [1, -1, 1, -1], WZ = [1, 1, -1, -1];                                 // FL FR RL RR (+x is left)
function suspend(sim, h, env, floorAt, travel, stiff) {
  const s = sim.spec, sy = Math.sin(sim.yaw), cy = Math.cos(sim.yaw), hw = s.track / 2, sp = Math.hypot(sim.vel.x, sim.vel.z), om2 = s.omega * s.omega, c = 2 * s.damp * s.omega;
  let sum = 0, tp = 0, tr = 0, n = 0, over = 0; const bike = s.isBike;
  for (let i = 0; i < 4; i++) {
    if (bike && (i & 1)) { sim.gh[i] = sim.gh[i - 1]; sim.comp[i] = sim.comp[i - 1]; continue; }
    const lx = bike ? 0 : WX[i] * hw, lz = WZ[i] > 0 ? s.a : -s.b, wx = sim.x + lx * cy + lz * sy, wz = sim.z - lx * sy + lz * cy;
    const yi = sim.y + lz * Math.sin(sim.pitch) + lx * Math.sin(sim.roll), prev = sim.gh[i]; let g = floorAt(wx, wz, yi + 0.45), rate;
    if (!s.isBoat && g - yi > 0.62 && prev > NOFLOOR) {                          // a ledge, not a kerb: behaves like a wall
      const dx = wx - sim.x, dz = wz - sim.z, L = Math.hypot(dx, dz) || 1, vn = (sim.vel.x * dx + sim.vel.z * dz) / L;
      if (vn > 0) { sim.vel.x -= dx / L * vn * 1.15; sim.vel.z -= dz / L * vn * 1.15; sim.x -= dx / L * 0.02; sim.z -= dz / L * 0.02; if (vn > TUNE.crashMin) env.onCrash?.(sim, vn, wx, wz, -dx / L, -dz / L, null); }
      g = prev;
    }
    if (g > prev && !s.isBoat && prev > NOFLOOR) g = Math.min(g, Math.max(prev, yi - travel) + (sp * 0.8 + 1) * h);  // the tyre rolls up a kerb over its radius
    rate = clamp((g - prev) / h, -6, 6); if (prev <= NOFLOOR || g < yi - travel * 3) rate = 0; sim.gh[i] = g; sim.ghRate[i] = rate;
    const vy = sim.vel.y + lz * sim.vp + lx * sim.vroll, comp = g - yi; sim.comp[i] = clamp(comp, -travel, travel);
    if (comp < -travel) continue;
    let a = G + om2 * comp + c * ((s.isBoat ? 0.35 : 0.75) * rate - vy); if (comp > travel) a += om2 * stiff * (comp - travel);
    a = clamp(a, 0, G * 7) * 0.25 * (bike ? 2 : 1); n += bike ? 2 : 1; sum += a; tp += a * lz; tr += a * lx; over = Math.max(over, comp - travel - 0.08);
  }
  sim.contacts = n; sim.vel.y += (sum - G) * h; sim.y += sim.vel.y * h;
  if (over > 0 && !s.isBoat) { sim.y += over; if (sim.vel.y < 0) sim.vel.y *= -0.12; }
  if (!s.isBoat) { sim.vp += tp / s.kp2 * h; if (!bike) sim.vroll += tr / s.kr2 * h; }
  return n;
}
/** Body lean caused by acceleration: ax forward, ay to the right (m/s²). */
function lean(sim, h, ax, ay) {
  const s = sim.spec, om2 = s.omega * s.omega;
  sim.vp += ax / G * 0.042 * s.pitchK * om2 * (s.wb * s.wb * 0.25 / s.kp2) * h;
  if (!s.isBike) sim.vroll -= ay / G * 0.066 * s.rollK * om2 * (s.track * s.track * 0.25 / s.kr2) * h;
}

// ---------------------------------------------------------------- cars and bikes
function stepCar(sim, h, env) {
  const s = sim.spec, inp = sim.input, vel = sim.vel, D = sim.drift; if (sim.flips > 0) sim.flips = Math.max(0, sim.flips - h / 7);   // tumbling again and again = a slope it cannot stand on
  let thr = clamp(inp.throttle || 0), brk = clamp(inp.brake || 0), st = clamp(inp.steer || 0, -1, 1), hb = !!inp.handbrake;
  const sy = Math.sin(sim.yaw), cy = Math.cos(sim.yaw), sp = Math.hypot(vel.x, vel.z);
  if (sim.sinkT > 0 || sim.dead) { thr = 0; brk = 0; hb = false; }
  // surface under the car, sampled at 20 Hz
  sim.surfT -= h; if (sim.surfT <= 0) { sim.surfT = 0.05; sim.surface = env.surface ? env.surface(sim.x, sim.z) : 'road'; }
  const surf = surfaceOf(sim.surface), mu = surf[0] * lerp(1, TUNE.wetGrip, env.wet || 0) * (sim.stun > 0 ? 0.55 : 1), aG = s.grip * G * mu * lerp(1.17, 1, smooth(14, 27, sp));   // street corners get a little extra bite

  // rack: fast on, faster off; analogue inputs pass straight through
  const k = Math.sign(st) !== Math.sign(sim.steer) || Math.abs(st) < Math.abs(sim.steer) ? TUNE.steerOut : lerp(TUNE.steerIn, TUNE.steerInFast, clamp(sp / 42));
  sim.steer += clamp(st - sim.steer, -k * h, k * h);

  // vertical motion
  const was = sim.onGround, n = suspend(sim, h, env, env.ground, s.travel, 8); sim.onGround = n > 0;
  if (sim.flipped) return stepFlipped(sim, h, env);
  const grip = clamp(n / 3);                                                    // two wheels on the ground still steer
  if (!sim.onGround) return stepAir(sim, h, env, thr, brk);
  let vl = vel.x * sy + vel.z * cy, vr = -vel.x * cy + vel.z * sy, w = -sim.w;          // after suspend(): a ledge may have stopped us
  if (!was) { if (sim.airT > 0.12) land(sim, env); }
  sim.airT = 0; sim.pitch += sim.vp * h; sim.roll += sim.vroll * h;
  if (s.isBike) {
    const t = Math.atan2(clamp(-sim.w * vl, -aG, aG), G) * 0.95 + (D.on ? D.d * 0.12 : 0) + (sim.leanAdd || 0), o = 13; sim.vroll += ((t - sim.roll) * o * o - sim.vroll * 2 * 0.8 * o) * h;
  } else if (Math.abs(sim.roll) > 1.0) { sim.flipped = true; sim.flipT = 0; sim.flips = (sim.flips || 0) + 1; D.on = D.out = false; }

  // grade from the wheel heights
  const gf = sim.gh[0] > NOFLOOR && sim.gh[2] > NOFLOOR ? clamp((sim.gh[0] + sim.gh[1] - sim.gh[2] - sim.gh[3]) / (2 * s.wb), -0.6, 0.6) : 0;
  const gr = s.isBike ? 0 : clamp((sim.gh[1] + sim.gh[3] - sim.gh[0] - sim.gh[2]) / (2 * s.track), -0.5, 0.5);

  // engine
  const wantBoost = inp.boost && thr > 0.1 && vl > -1 && sim.sinkT <= 0; if (!wantBoost || sim.boost <= 0) sim.boosting = false; else if (sim.boost > TUNE.boostMinStart || sim.boosting) sim.boosting = true;
  if (sim.boosting) sim.boost = Math.max(0, sim.boost - TUNE.boostDrain * h); else sim.boost = Math.min(1, sim.boost + TUNE.boostIdle * h);
  sim.cut = Math.max(0, sim.cut - h);
  if (s.gears > 1) { const v = Math.abs(vl); if (v > gearTop(s, sim.gear) && !D.on) { sim.gear++; sim.cut = SHIFT; } else if (sim.gear > 0 && v < gearTop(s, sim.gear - 1) * 0.82) sim.gear--; }
  const top = s.vmax * (sim.boosting ? TUNE.boostTop : 1);
  let push = engineAccel(s, Math.abs(vl)) * (sim.cut > 0 ? 0.35 : 1) * lerp(0.7, 1, mu > 1 ? 1 : mu); if (sim.boosting) push += TUNE.boostAccel * s.boostK * clamp((top - vl) / 6);
  const drag = dragAccel(s, vl) / (sim.boosting ? 1.35 : 1);
  sim.load += ((thr > 0.05 ? thr : brk > 0 && vl < 0.5 ? brk * 0.6 : 0) - sim.load) * Math.min(1, 9 * h);
  const loG = sim.gear > 0 ? gearTop(s, sim.gear - 1) * 0.62 : 0, hiG = Math.min(gearTop(s, sim.gear), s.vmax * 1.05), r0 = s.gears > 1 ? 0.24 + 0.74 * clamp((Math.abs(vl) - loG) / (hiG - loG)) : 0.12 + 0.86 * Math.abs(vl) / s.vmax;
  sim.rpm += (clamp(r0 + sim.wheelspin * 0.35 + (D.on ? 0.12 : 0) - (sim.cut > 0 ? 0.12 : 0), 0.1, 1.05) - sim.rpm) * Math.min(1, 14 * h);

  let ax = 0, spinT = 0; const dir = vl < -0.3 ? -1 : 1;
  if (thr > 0.02) ax += vl > -0.6 ? push * thr : (s.brake * 0.9) * thr;
  if (brk > 0.02) ax -= vl > 0.6 ? s.brake * Math.min(1, mu * 1.02) * brk : clamp(s.launch, 4, 5.2) * brk * clamp((s.reverse + Math.min(0, vl)) / 2);
  const coast = thr < 0.02 && brk < 0.02;
  if (coast) ax -= dir * Math.min(Math.abs(vl) * 2.2, sim.input.hold ? 6 : (s.coast ?? 0.75) + 0.012 * Math.abs(vl));
  ax -= dir * (drag + surf[1] * clamp(Math.abs(vl) / 2)) * Math.min(1, Math.abs(vl));
  ax *= grip;

  // ------------------------------------------------ drift state machine
  const beta = sp > 1.5 ? Math.atan2(vr, vl) : 0; sim.beta = beta;                // + = sliding to the right of the nose
  const canDrift = grip > 0.5 && vl > 0 && sim.sinkT <= 0;
  if (!D.on && canDrift && hb && sp > TUNE.driftMinSpeed && Math.abs(st) > 0.22 && Math.abs(beta) < 1.4) { D.on = true; D.out = false; D.d = Math.sign(st); D.t = 0; D.sw = 0; D.a = Math.max(0, -beta * D.d); D.peak = 0; sim.driftStart = true; }
  if (D.on || D.out) { driftStep(sim, h, { thr, brk, st, hb, sp, vl, vr, w, beta, mu, push, drag, surf, gf, canDrift, aG, env }); finishWheels(sim, h, vl, hb, thr, spinT); lean(sim, h, sim.ax, sim.ay); return; }

  // ------------------------------------------------ handbrake on the spot: burnout / doughnut
  if (hb && thr > 0.45 && sp < TUNE.driftMinSpeed + 0.4 && grip > 0.5) {
    const kk = 1 - Math.exp(-4.5 * h), tgt = 3.4 * Math.abs(sim.steer); sim.donut = 1; spinT = 1;
    w += (sim.steer * 2.5 * Math.min(1.25, s.agility) - w) * kk; vl += (tgt - vl) * kk; vr += (-sim.steer * 1.5 - vr) * kk; put(sim, sy, cy, vl, vr, w); sim.wheelspin = 1; sim.ax = push * 0.4; sim.ay = 0; lean(sim, h, sim.ax, 0); finishWheels(sim, h, vl, false, 1, 1); return;
  }
  sim.donut = 0;
  if (hb && Math.abs(vl) > 0.4) ax -= dir * 5.2 * mu * grip;

  // ------------------------------------------------ steering angle: full lock on the keyboard = just past the best the tyres can do
  const v2 = Math.max(vl * vl, 1), dMax = Math.min(s.lock, Math.atan(s.wb * aG / v2) + TUNE.slipPeak * lerp(0.75, 0.42, clamp(sp / 45)));
  let delta = sim.steer * dMax; const ab = Math.abs(beta);
  if (vl > 4 && ab > 0.1) delta += Math.sign(beta) * (ab - 0.1) * TUNE.counterSteer; delta = clamp(delta, -s.lock, s.lock); sim.delta = delta;

  // ------------------------------------------------ tyres
  const tr = clamp(sim.ax * s.cg / (s.wb * G), -0.2, 0.2) * 0.45, nf = s.b / s.wb - tr, nb = s.a / s.wb + tr, av = Math.max(Math.abs(vl), 2.5);
  const af = Math.atan2(vr + s.a * w, av) - delta * dir, ar = Math.atan2(vr - s.b * w, av);
  let muR = aG * 1.13; if (hb) muR *= 0.62; else muR *= 1 - 0.1 * thr * (1 - s.awd) * clamp(1 - sp / 30);
  const fy = -aG * nf * tyre(af) * grip, fr = -muR * nb * tyre(ar) * grip;
  const kb = smooth(2.2, 6.5, Math.abs(vl)); let ay = fy + fr;
  let wNew = w + ((s.a * fy - s.b * fr) / s.kz2 * (0.8 + 0.2 * s.agility) * kb - (w - vl * Math.tan(delta) / s.wb * 0.9) * TUNE.yawDamp * s.agility * grip) * h;
  let vrNew = vr + (ay * kb - G * gr * 0.35 * kb) * h;
  // below ~20 km/h the wheels simply roll where they point
  const kk = (1 - Math.exp(-20 * (1 - kb) * h)) * grip, wk = vl * Math.tan(delta) / s.wb; wNew += (wk - wNew) * kk;
  vrNew += clamp(wk * s.b - vrNew, -aG * 1.6 * h / Math.max(kk, 1e-6), aG * 1.6 * h / Math.max(kk, 1e-6)) * kk;
  ax -= G * gf * 0.62;                                                           // hills matter, but nobody stalls on one
  let vlNew = vl + ax * h;
  if (vl * vlNew < 0 && (brk > 0 || coast) && thr < 0.02 && !(brk > 0 && vl <= 0.6)) vlNew = 0;
  if (coast && Math.abs(vlNew) < 0.35 && Math.abs(gf) < 0.45) { vlNew *= 1 - Math.min(1, 14 * h); wNew *= 1 - Math.min(1, 10 * h); }
  sim.ax += (clamp(ax, -14, 14) - sim.ax) * Math.min(1, 16 * h); sim.ay += (clamp(kb > 0.5 ? ay : w * vl, -16, 16) - sim.ay) * Math.min(1, 16 * h);
  put(sim, sy, cy, vlNew, vrNew, clamp(wNew, -4.5, 4.5));
  const traction = aG * nb * (s.awd > 0.3 ? 1.5 : 1.05); spinT = thr > 0.6 && !s.isBike && push > traction * 0.92 && sp < 14 ? clamp((push - traction * 0.8) / 4) : 0;
  sim.wheelspin += (spinT - sim.wheelspin) * Math.min(1, 8 * h);
  const over = Math.max(Math.abs(ar), Math.abs(af) - 0.05) / TUNE.slipPeak;
  sim.slip = grip * clamp(Math.max((over - 1.05) * 0.8 * kb, hb && Math.abs(vl) > 2 ? 0.8 : 0, brk > 0.9 && vl > 6 ? 0.25 : 0, sim.wheelspin * 0.9));
  lean(sim, h, sim.ax, sim.ay); finishWheels(sim, h, vl, hb, thr, spinT);
}
function put(sim, sy, cy, vl, vr, w) { sim.vel.x = vl * sy - vr * cy; sim.vel.z = vl * cy + vr * sy; sim.w = -w; }

function finishWheels(sim, h, vl, hb, thr) {
  const R = sim.spec.wheelR; sim.spinF += vl / R * h; sim.spinRate = hb && !sim.donut ? 0 : (vl + sim.wheelspin * 16 + (sim.drift.on && thr > 0.1 ? 7 : 0)) / R; sim.spin += sim.spinRate * h;
  if (sim.spin > 1e4) sim.spin -= 1e4; if (sim.spinF > 1e4) sim.spinF -= 1e4;
}

/** Controlled slide. The angle is a target the driver shapes with the wheel; the path bends with that angle. Always recoverable. */
function driftStep(sim, h, c) {
  const s = sim.spec, D = sim.drift, d = D.d; let { st, thr, hb, sp, vl } = c;
  const into = st * d; let ang = -c.beta * d;                                    // + = nose points inside the path
  if (D.on) {
    D.t += h;
    if (into < -0.5 && ang > -0.2) { D.sw += h; if (D.sw > TUNE.driftSwitch) { if (hb) { D.d = -d; D.a = ang * -1; D.sw = 0; D.flick = true; } else D.on = false, D.out = true; } } else D.sw = 0;
    const hold = hb || (into > 0.2 && thr > 0.2);
    if (!hold || !c.canDrift || sp < TUNE.driftKeepSpeed || c.brk > 0.6) { D.on = false; D.out = true; }
    if (D.out) { D.o = 0; if (D.t > 0.7 && thr > 0.1 && ang > 0.12) { sim.kick = Math.min(TUNE.driftExitKickMax, D.t * TUNE.driftExitKick); } sim.driftEnd = D.t; D.t = 0; }
  }
  const dd = D.d, into2 = st * dd; ang = -c.beta * dd; let goal = 0;
  if (D.on) goal = hb ? (into2 >= 0 ? lerp(s.driftA0, s.driftA1, into2) : lerp(s.driftA0, s.driftA0 * 0.62, -into2)) : lerp(s.driftA0 * 0.75, s.driftA0 * 1.12, into2);
  D.a += clamp(goal - D.a, -9 * h, TUNE.driftBuild * 0.62 * h * (0.7 + 0.3 * s.agility)); D.s = ang; D.peak = Math.max(D.peak, ang);
  // path: how hard the velocity bends towards the nose
  const sf = clamp(ang / 0.42, -0.6, 1.1), wet = lerp(1, c.mu, 0.7); let aT = dd * s.driftG * wet * sf * (D.on ? lerp(0.62, 1.12, (into2 + 1) / 2) : 1.45);
  const spd = Math.max(sp, 5), om = aT / spd;
  // heading: follow the path plus whatever closes the angle error (critically damped feel)
  const kA = D.on ? 5.5 : TUNE.driftSnap, wT = om + dd * kA * (D.a - ang) + (D.on ? 0 : c.st * 0.35), lim = D.on ? 3.4 : 5; let w = c.w; w += (clamp(wT, -lim, lim) - w) * (1 - Math.exp(-(D.on ? 9.5 : 16) * (0.75 + 0.25 * s.agility) * h));
  // speed along the path
  let al = 0; if (thr > 0.02) al += (c.push + (sim.boosting ? 1.5 : 0)) * thr; al -= s.driftLoss * (0.35 + 0.65 * sp / s.driftV) * clamp(Math.abs(ang) / 0.5) * (thr > 0.05 ? 1 : 0.75) + c.drag * 0.8 + c.surf[1] * 0.6;
  if (hb && thr < 0.05) al -= 2.6; if (c.brk > 0.02) al -= s.brake * 0.75 * c.brk; if (!D.on) al = thr > 0.02 ? Math.max(al, c.push * thr * 0.6) : Math.max(al, -3);
  al -= G * c.gf * 0.5; let kick = 0; if (sim.kick > 0) { kick = Math.min(sim.kick, 9 * h); sim.kick -= kick; }
  const ns = Math.max(0, sp + al * h + kick), va = Math.atan2(sim.vel.x, sim.vel.z) - om * h; sim.vel.x = Math.sin(va) * ns; sim.vel.z = Math.cos(va) * ns; sim.w = -w;
  sim.ax += (clamp(al, -10, 10) - sim.ax) * Math.min(1, 12 * h); sim.ay += (clamp(aT, -13, 13) - sim.ay) * Math.min(1, 12 * h);
  sim.delta += (clamp(D.on ? c.beta * 0.85 + st * 0.12 : st * 0.15 + c.beta * 0.5, -s.lock, s.lock) - sim.delta) * Math.min(1, 14 * h);
  sim.slip = clamp(Math.abs(ang) / 0.38); sim.wheelspin *= 1 - Math.min(1, 5 * h);
  if (D.on && ang > 0.2) sim.boost = Math.min(1, sim.boost + TUNE.boostDrift * h * (0.6 + ang));
  if (D.out) { D.o += h; if (Math.abs(ang) < 0.06 || D.o > 0.7 || sp < 3) { D.out = false; D.a = 0; sim.kick = 0; } }
}

function stepAir(sim, h, env, thr, brk) {
  const s = sim.spec; sim.airT += h; sim.slip = 0; sim.drift.on = sim.drift.out = false; sim.contacts = 0;
  // gentle attitude control: gas = nose down, brake = nose up, steer = yaw; the body also follows its flight path so jumps land well
  const sp = Math.hypot(sim.vel.x, sim.vel.z), path = Math.atan2(sim.vel.y, Math.max(sp, 6)) * 0.55, ctl = clamp(sim.airT * 4);
  sim.vp += ((path - sim.pitch) * 7 - sim.vp * 2.6 + (brk - thr * 0.25) * 2.2 * ctl) * h; sim.vroll += (-Math.sin(sim.roll) * 7 - sim.vroll * 2.4) * h * (Math.abs(sim.roll) < 1.2 ? 1 : 0.15);
  sim.w += (-sim.steer * 1.5 * ctl - sim.w * 0.9) * h; sim.pitch = clamp(sim.pitch + sim.vp * h, -1.1, 1.1); sim.roll = wrapPi(sim.roll + sim.vroll * h);
  if (sim.airT > 0.3) sim.boost = Math.min(1, sim.boost + TUNE.boostAir * h);
  sim.spin += sim.spinRate * h; sim.rpm += (0.5 + 0.5 * thr - sim.rpm) * Math.min(1, 6 * h); sim.ax *= 1 - 5 * h; sim.ay *= 1 - 5 * h;
  // sea
  if (env.water && sim.y < env.water(sim.x, sim.z) + 0.1 && !floorNear(sim)) {
    if (sim.sinkT <= 0) { env.onSplash?.(sim, clamp(-sim.vel.y / 8 + sp / 30, 0.3, 2)); sim.sinkT = 1e-4; }
    sim.sinkT += h; sim.inWater = true; const drag = 1 - Math.min(1, 2.2 * h); sim.vel.x *= drag; sim.vel.z *= drag; sim.w *= drag;
    const wl = env.water(sim.x, sim.z), float = sim.sinkT < 2.2 ? wl - 0.55 : wl - 0.55 - (sim.sinkT - 2.2) * 0.9; sim.vel.y += ((float - sim.y) * 9 - sim.vel.y * 4) * h;
    sim.vp += ((-0.32 * clamp(sim.sinkT / 2) - sim.pitch) * 4 - sim.vp) * h; sim.y += sim.vel.y * h; sim.airT = 0; return;
  }
}
const floorNear = (sim) => { for (let i = 0; i < 4; i++) if (sim.gh[i] > sim.y - 0.4) return true; return false; };
function land(sim, env) {
  const v = Math.max(0, -sim.vel.y), air = sim.airT; sim.landed = v; env.onLand?.(sim, v, air);
  if (Math.abs(wrapPi(sim.roll)) > 0.9 && !sim.spec.isBike) { sim.flipped = true; sim.flipT = 0; }
}
/** On its side or roof: slides, then hops back onto its wheels by itself. */
function stepFlipped(sim, h) {
  sim.flipT += h; const f = 1 - Math.min(1, 2.4 * h); sim.slip = 0; sim.load = 0; sim.drift.on = sim.drift.out = false;
  if (sim.contacts || sim.y <= sim.gh[0] + 0.4) { sim.vel.x *= f; sim.vel.z *= f; sim.w *= f; }
  if (sim.flipT < TUNE.flipRight) { const side = Math.sign(sim.roll) || 1, t = side * (Math.abs(sim.roll) > 2.3 ? Math.PI : 1.5); sim.vroll = (t - sim.roll) * 6; sim.roll += sim.vroll * h; sim.pitch *= f; sim.vp = 0; }
  else { if (!sim.hop) { sim.hop = true; sim.vel.y = 3.6; sim.y += 0.05; } sim.roll += (0 - sim.roll) * (1 - Math.exp(-7 * h)); sim.pitch *= f; sim.vroll = 0; sim.vp = 0; if (Math.abs(sim.roll) < 0.05) { sim.flipped = false; sim.hop = false; sim.roll = 0; } }
}

// ---------------------------------------------------------------- boats
const soft = (v, m) => v > m ? m : v < -m ? -m : v;
function stepBoat(sim, h, env) {
  const s = sim.spec, inp = sim.input, vel = sim.vel, thr = clamp(inp.throttle || 0), brk = clamp(inp.brake || 0), st = clamp(inp.steer || 0, -1, 1), hb = !!inp.handbrake;
  const sy = Math.sin(sim.yaw), cy = Math.cos(sim.yaw); let vl = vel.x * sy + vel.z * cy, vr = -vel.x * cy + vel.z * sy, w = -sim.w; const sp = Math.hypot(vel.x, vel.z);
  sim.steer += clamp(st - sim.steer, -5 * h, 5 * h);
  const planing = smooth(s.plane * 0.55 / 3.6, s.plane * 1.5 / 3.6, vl), lift = planing * s.draft * 0.62, was = sim.onGround;
  sim.lift = lift; if (!sim.floorFn) sim.floorFn = (x, z) => env.water(x, z) + sim.lift;                  // the hull rises onto the plane
  const n = suspend(sim, h, env, sim.floorFn, s.plane < 500 ? 0.26 : 0.9, 1.5);
  sim.onGround = n > 0; sim.pitch = soft(sim.pitch + sim.vp * h, 0.5); sim.roll = soft(sim.roll + sim.vroll * h, 0.75); const wet = clamp(n / 2);
  if (!was && n > 0 && sim.airT > 0.1) { const v = Math.max(0, -vel.y); env.onSplash?.(sim, clamp(v / 5, 0.15, 1.6)); sim.landed = v; env.onLand?.(sim, v, sim.airT); }
  if (n > 0) sim.airT = 0; else { sim.airT += h; w *= 1 - 3.2 * h; sim.vp -= (sim.pitch * 9 + sim.vp * 2.5) * h; sim.vroll -= (sim.roll * 9 + sim.vroll * 3) * h; if (sim.airT > 0.35) sim.boost = Math.min(1, sim.boost + TUNE.boostAir * h); }
  const want = inp.boost && thr > 0.1; sim.boosting = want && sim.boost > (sim.boosting ? 0 : TUNE.boostMinStart); if (sim.boosting) sim.boost = Math.max(0, sim.boost - TUNE.boostDrain * h); else sim.boost = Math.min(1, sim.boost + TUNE.boostIdle * h);
  const hump = 1 - 0.35 * Math.exp(-(((vl * 3.6 - s.plane * 0.7) / (s.plane * 0.35)) ** 2)) * (s.plane < 500 ? 1 : 0);  // pushing over the bow wave
  let ax = thr * Math.min(s.launch, s.power / Math.max(vl, 1)) * hump * wet; if (sim.boosting) ax += 5 * s.boostK * wet * clamp((s.vmax * 1.15 - vl) / 6);
  ax -= brk * (vl > 0.5 ? s.launch * 0.62 : s.launch * 0.4 * clamp((vl + s.vmax * 0.16) / 2)) * wet; ax -= (s.dragK * vl * Math.abs(vl) + 0.026 * s.launch * vl * (1 - planing * 0.75) + (hb ? vl * 0.55 : 0)) * wet;
  const bite = (hb ? 0.32 : 1) * s.bite * lerp(0.75, 1, planing) * wet, rud = sim.steer * s.turn * clamp(Math.abs(vl) / 7 + thr * 0.35) * (vl < -0.5 ? -0.7 : 1) * lerp(1, 0.72, clamp(vl / 32)) * (hb ? 1.5 : 1);
  w += (rud - w) * (1 - Math.exp(-(1.6 + s.turn * 1.4) * h)) * (wet || 0.15); const dvr = -vr * bite; vl += ax * h; vr += dvr * h;
  vl += Math.abs(vr) * bite * 0.3 * h * (vl > 3 ? 1 : 0);                                                // a carving hull keeps most of its way on
  put(sim, sy, cy, vl, vr, w); sim.ax += (ax - sim.ax) * Math.min(1, 6 * h); sim.ay = w * vl; sim.beta = sp > 2 ? Math.atan2(vr, vl) : 0; sim.slip = clamp(Math.abs(vr) / 6) * wet;
  // attitude: follow the slope of the water under the hull, bow up while climbing onto the plane, lean into turns
  const g = sim.gh, bow = s.plane < 500 ? 0.15 * Math.exp(-(((vl * 3.6 - s.plane * 0.8) / (s.plane * 0.5)) ** 2)) + 0.045 * planing : 0, o = s.omega * 1.25, oz = 2 * 0.55 * o;
  const pT = Math.atan2(g[0] + g[1] - g[2] - g[3], 2 * s.wb) * lerp(1, 0.6, planing) + bow + clamp(ax, -4, 8) * 0.006, rT = Math.atan2(g[0] + g[2] - g[1] - g[3], 2 * s.track) * lerp(1, 0.5, planing) + s.bank * clamp(w * vl / 13, -1.1, 1.1);
  sim.vp += ((pT - sim.pitch) * o * o - sim.vp * oz) * h * wet; sim.vroll += ((rT - sim.roll) * o * o - sim.vroll * oz) * h * wet;
  sim.load += (thr - sim.load) * Math.min(1, 6 * h); sim.rpm += (clamp(0.16 + 0.55 * thr + 0.3 * Math.abs(vl) / s.vmax + (n ? 0 : 0.25 * thr), 0.1, 1.05) - sim.rpm) * Math.min(1, 6 * h); sim.spin += (4 + 40 * thr) * h;
  // the shore is solid: slide along the coastline
  if (env.coast) for (let i = -1; i <= 1; i++) {
    const px = sim.x + sy * i * (s.halfL - s.halfW), pz = sim.z + cy * i * (s.halfL - s.halfW), c = env.coast(px, pz), pen = c + s.halfW; if (pen <= 0) continue;
    const e = 0.8; let nx = env.coast(px - e, pz) - env.coast(px + e, pz), nz = env.coast(px, pz - e) - env.coast(px, pz + e); const L = Math.hypot(nx, nz); if (L < 1e-4) continue; nx /= L; nz /= L;
    const m = Math.min(pen, 0.6); sim.x += nx * m; sim.z += nz * m; hit(sim, px - nx * s.halfW, pz - nz * s.halfW, nx, nz, 0.25, 0.1, env, null);
  }
}

// ---------------------------------------------------------------- collisions
/** Impulse against something immovable. Returns the normal speed that was removed. */
function hit(sim, px, pz, nx, nz, e, mu, env, obj) {
  const s = sim.spec, rx = px - sim.x, rz = pz - sim.z, ux = sim.vel.x + sim.w * rz, uz = sim.vel.z - sim.w * rx, vn = ux * nx + uz * nz; if (vn >= 0) return 0;
  const cr = rz * nx - rx * nz, j = -(1 + e) * vn / (s.invMass + cr * cr * s.invIz), tx = -nz, tz = nx, vt = ux * tx + uz * tz, ct = rz * tx - rx * tz;
  const jt = clamp(-vt / (s.invMass + ct * ct * s.invIz), -mu * j, mu * j), ix = j * nx + jt * tx, iz = j * nz + jt * tz;
  sim.vel.x += ix * s.invMass; sim.vel.z += iz * s.invMass; sim.w = clamp(sim.w + (j * cr + jt * ct) * s.invIz, -5, 5);
  const dv = j * s.invMass; sim.wallT = 0.25; if (dv > TUNE.crashMin && sim.crashT <= 0) { sim.crashT = 0.12; env.onCrash?.(sim, dv, px, pz, nx, nz, obj); } else if (dv < TUNE.crashMin && Math.abs(vt) > 3) env.onScrape?.(sim, Math.abs(vt), px, pz, nx, nz);
  return dv;
}
const contacts = [];
function collideWorld(sim, env, h) {
  const C = env.colliders; if (!C) return; const s = sim.spec, sy = Math.sin(sim.yaw), cy = Math.cos(sim.yaw), y = sim.y + 0.22;
  if (sim.ignore.size) for (const [o, t] of sim.ignore) { if (t < h) sim.ignore.delete(o); else sim.ignore.set(o, t - h); }
  for (let i = 0; i < s.circles.length; i++) {
    const off = s.circles[i], cx = sim.x + sy * off, cz = sim.z + cy * off; C.circle(cx, cz, s.halfW, y, contacts, Math.max(0.6, s.h - 0.3));
    for (const c of contacts) {
      const o = c.obj; if (sim.ignore.has(o) || o.tag === 'player' || (s.isBoat && o.landOnly)) continue;
      const vn = -(sim.vel.x * c.nx + sim.vel.z * c.nz), sp = Math.hypot(sim.vel.x, sim.vel.z);
      if (o.breakable) {
        const need = o.breakSpeed ?? 2.4, imp = Math.max(vn, 0) * (o.mass > 200 ? Math.min(1, s.mass / 1500) : 1);
        if (imp > need || (vn > 0.4 && sp > need * 1.8)) {
          sim.ignore.set(o, 0.8); const keep = s.mass / (s.mass + (o.mass ?? 25) * 1.4); sim.vel.x *= keep; sim.vel.z *= keep; const L = sp || 1; env.onBreak?.(sim, o, sp, cx - c.nx * s.halfW, cz - c.nz * s.halfW); o.onHit?.(sp, sim.vel.x / L, sim.vel.z / L, sim); continue;
        }
      }
      if (o.type === 1 && o.r < 0.6 && i && !s.isBoat) {                          // a trunk or post off the centre line throws the nose aside instead of stopping the car dead
        const f = c.nx * sy + c.nz * cy, l = (c.nx * cy - c.nz * sy) * TUNE.postDeflect, L = Math.hypot(f, l); c.nx = (f * sy + l * cy) / L; c.nz = (f * cy - l * sy) / L;
      }
      const px = cx - c.nx * s.halfW, pz = cz - c.nz * s.halfW, m = Math.min(c.depth, 0.5); sim.x += c.nx * m; sim.z += c.nz * m;
      const dv = hit(sim, px, pz, c.nx, c.nz, TUNE.wallBounce, TUNE.wallFriction, env, o);
      // glance off: turn the nose along the wall so a scrape never becomes a dead stop
      const inp = sim.input; if (dv > 0 && !sim.flipped && (inp.throttle > 0.1 || sp > 5)) {
        const tx = -c.nz, tz = c.nx, along = sy * tx + cy * tz; if (Math.abs(along) > 0.25 && off >= 0) { const sg = Math.sign(along), cross = sg * (cy * tx - sy * tz); sim.w += clamp(cross * 9 - sim.w, -3, 3) * Math.min(1, 10 * h); }
      }
      if (sim.drift.on && dv > 3) { sim.drift.on = false; sim.drift.out = true; sim.drift.o = 0; sim.drift.t = 0; sim.kick = 0; sim.driftEnd = 0; }
    }
  }
}

const ax4 = new Float64Array(8);
/** Oriented box against oriented box, with mass, spin and a little friction. `bias` > 1 makes a shovier. */
export function collidePair(a, b, env, biasA = 1, biasB = 1) {
  const sa = a.spec, sb = b.spec, dx = b.x - a.x, dz = b.z - a.z, R = sa.radius + sb.radius; if (dx * dx + dz * dz > R * R) return false;
  if (a.y > b.y + sb.h * 0.85 || b.y > a.y + sa.h * 0.85) return false;
  const as = Math.sin(a.yaw), ac = Math.cos(a.yaw), bs = Math.sin(b.yaw), bc = Math.cos(b.yaw);
  ax4[0] = as; ax4[1] = ac; ax4[2] = ac; ax4[3] = -as; ax4[4] = bs; ax4[5] = bc; ax4[6] = bc; ax4[7] = -bs;
  let best = 1e9, nx = 0, nz = 0;
  for (let i = 0; i < 4; i++) {
    const ux = ax4[i * 2], uz = ax4[i * 2 + 1], ra = Math.abs(as * ux + ac * uz) * sa.halfL + Math.abs(ac * ux - as * uz) * sa.halfW, rb = Math.abs(bs * ux + bc * uz) * sb.halfL + Math.abs(bc * ux - bs * uz) * sb.halfW;
    const d = dx * ux + dz * uz, o = ra + rb - Math.abs(d); if (o <= 0) return false; if (o < best) { best = o; const sg = d < 0 ? -1 : 1; nx = ux * sg; nz = uz * sg; }
  }
  // contact point: average of corners of one box inside the other
  let px = 0, pz = 0, n = 0;
  for (let k = 0; k < 2; k++) {
    const p = k ? b : a, q = k ? a : b, sp = p.spec, sq = q.spec, ps = k ? bs : as, pc = k ? bc : ac, qs = k ? as : bs, qc = k ? ac : bc;
    for (let i = 0; i < 4; i++) {
      const lx = WX[i] * sp.halfW, lz = WZ[i] * sp.halfL, x = p.x + lx * pc + lz * ps, z = p.z - lx * ps + lz * pc, ex = x - q.x, ez = z - q.z;
      if (Math.abs(ex * qs + ez * qc) <= sq.halfL + 0.06 && Math.abs(ex * qc - ez * qs) <= sq.halfW + 0.06) { px += x; pz += z; n++; }
    }
  }
  if (n) { px /= n; pz /= n; } else { px = (a.x + b.x) / 2; pz = (a.z + b.z) / 2; }
  const ia = a.fixed ? 0 : sa.invMass / biasA, ib = b.fixed ? 0 : sb.invMass / biasB, ja = a.fixed ? 0 : sa.invIz / biasA, jb = b.fixed ? 0 : sb.invIz / biasB, tot = ia + ib; if (tot === 0) return false;
  const push = Math.min(best, 0.7); a.x -= nx * push * ia / tot; a.z -= nz * push * ia / tot; b.x += nx * push * ib / tot; b.z += nz * push * ib / tot;
  const ax = px - a.x, az = pz - a.z, bx = px - b.x, bz = pz - b.z;
  const ux = b.vel.x + b.w * bz - a.vel.x - a.w * az, uz = b.vel.z - b.w * bx - a.vel.z + a.w * ax, vn = ux * nx + uz * nz; if (vn >= 0) return true;
  const ca = az * nx - ax * nz, cb = bz * nx - bx * nz, den = tot + ca * ca * ja + cb * cb * jb, j = -(1 + TUNE.carBounce) * vn / den;
  const tx = -nz, tz = nx, vt = ux * tx + uz * tz, da = az * tx - ax * tz, db = bz * tx - bx * tz, jt = clamp(-vt / (tot + da * da * ja + db * db * jb), -TUNE.carFriction * j, TUNE.carFriction * j);
  const ix = j * nx + jt * tx, iz = j * nz + jt * tz;
  a.vel.x -= ix * ia; a.vel.z -= iz * ia; a.w = clamp(a.w - (j * ca + jt * da) * ja, -4.5, 4.5); b.vel.x += ix * ib; b.vel.z += iz * ib; b.w = clamp(b.w + (j * cb + jt * db) * jb, -4.5, 4.5);
  const va = j * ia, vb = j * ib;
  // the body rocks away from a side hit; light cars can go over when a heavy one sweeps them
  for (let k = 0; k < 2; k++) {
    const p = k ? b : a, dv = k ? vb : va, sg = k ? 1 : -1; if (dv < 1.5) continue; const lat = sg * (nx * Math.cos(p.yaw) - nz * Math.sin(p.yaw)), lon = sg * (nx * Math.sin(p.yaw) + nz * Math.cos(p.yaw));
    if (!p.spec.isBike) { p.vroll -= lat * Math.min(dv, 14) * 0.16 * (p.spec.cg / 0.55); if (Math.abs(lat) > 0.6 && dv > (p.isPlayer ? 15 : 10.5) && p.onGround) { p.vroll = -Math.sign(lat) * (3.2 + dv * 0.14); p.vel.y += 2.6; p.y += 0.12; p.airT = 0.2; } }
    else if (dv > 3.2 && !p.isPlayer) { p.flipped = true; p.flipT = -2.5; p.roll = -Math.sign(lat || 1) * 0.6; }
    p.vp -= lon * Math.min(dv, 12) * 0.05; if (!p.isPlayer) p.stun = Math.max(p.stun, Math.min(1.1, dv * 0.12));
  }
  const big = Math.max(va, vb); if (big > TUNE.crashMin * 0.7 && (a.crashT <= 0 || b.crashT <= 0)) { a.crashT = b.crashT = 0.15; env.onCrash?.(a, va, px, pz, -nx, -nz, b, vb); }
  return true;
}
