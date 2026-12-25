// Headless world for mission tests: the real map and query code, simple kinematic actors and a bot that sees only what a player sees.
import { createBus } from '../js/core/events.js'; import { makeRng, wrapPi, clamp } from '../js/core/util.js'; import { createSave } from '../js/game/save.js'; import { createMissions } from '../js/game/missions.js';
import { MAP } from '../js/data/map.js'; import { createMapQuery } from '../js/data/mapq.js';
const mapq = createMapQuery(MAP); export { mapq, MAP };
const SPEC = { speedboat: 1, jetski: 1, oldboat: 1 };
export function memoryStorage(refuse = false) { const m = new Map(); return { getItem: (k) => { if (refuse) throw new Error('refused'); return m.get(k) ?? null; }, setItem: (k, v) => { if (refuse) throw new Error('refused'); m.set(k, String(v)); }, m }; }
export function makeWorld({ seed = 7, storage = memoryStorage(), choose = null, ui = false } = {}) {
  const bus = createBus(), log = { subs: [], toasts: [], events: [], choices: [], money: 0 }; const pressed = new Set();
  const ctx = { mapq, MAP, bus, rng: makeRng, rand: makeRng(seed), tod: 17.4, clock: { t: 0, dt: 0, frame: 0, scale: 1 }, state: { mode: 'play', money: 0, stats: {} }, focus: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } }, sun: { night: 0 }, weather: { rain: 0 }, errors: [], settings: {} };
  ctx.input = { device: 'kb', axis: { steer: 0 }, pressed: (n) => pressed.has(n), down: () => false, consume: (n) => pressed.delete(n), tap: (n) => pressed.add(n) };
  let id = 1; const list = [];
  ctx.vehicles = { list, spawn(type, o) { const v = { id: id++, type, pos: { x: o.x, y: o.y ?? 0, z: o.z }, vel: { x: 0, y: 0, z: 0 }, yaw: o.yaw || 0, speed: 0, input: { throttle: 0, brake: 0, steer: 0, handbrake: false }, driver: o.driver || null, health: 100, boost: 1, onGround: true, isBoat: !!SPEC[type], halfW: 1, halfL: 2.2, lights: true, color: o.color ?? 0 }; list.push(v); return v; }, remove(v) { const i = list.indexOf(v); if (i >= 0) list.splice(i, 1); v.removed = true; if (ctx.player.vehicle === v) ctx.player.vehicle = null; }, respray(v, c) { v.color = c; } };
  const pl = ctx.player = { pos: { x: 0, y: 0, z: 0 }, yaw: 0, vehicle: null, speed: 0, control: true, setControl(b) { this.control = b; }, teleport(x, z, y = 0) { this.pos.x = x; this.pos.z = z; this.yaw = y; if (this.vehicle) { this.vehicle.pos.x = x; this.vehicle.pos.z = z; } }, seat(v) { this.vehicle = v; v.driver = 'player'; }, exit() { const v = this.vehicle; if (!v) return; this.vehicle = null; v.driver = null; this.pos.x = v.pos.x + 2; this.pos.z = v.pos.z; } };
  const npcs = new Set(); ctx.peds = { npcs, spawnNPC(o) { const n = { ...o, pos: { x: o.x, y: 0, z: o.z }, setAnim() {} }; npcs.add(n); return n; }, remove(n) { npcs.delete(n); } };
  ctx.traffic = { handles: new Map(), drive(v, route, o = {}) { const h = { v, o, route, i: 1, done: !route, setGoal(x, z, q = {}) { h.goal = { x, z, speed: q.speed }; h.done = false; } }; if (!route) h.done = false; ctx.traffic.handles.set(v, h); return h; }, stopDriving(v) { ctx.traffic.handles.delete(v); } };
  ctx.wanted = { level: 0, enabled: true, t: 0, set(n) { const p = this.level; this.level = n; this.t = 0; bus.emit('wanted', { level: n, prev: p }); }, clear() { this.set(0); } };
  if (ui) ctx.ui = { choice: (q, o) => Promise.resolve(0) };
  for (const n of ['subtitle']) bus.on(n, (e) => { if (e.text) log.subs.push(e); }); bus.on('toast', (e) => log.toasts.push(e.text)); for (const n of ['mission:start', 'mission:win', 'mission:fail', 'mission:end', 'mission:step', 'sign', 'hinge', 'credits:start', 'unlock', 'collect', 'gate']) bus.on(n, (e) => log.events.push([n, e]));
  ctx.save = createSave(ctx, { storage }); const M = ctx.missions = createMissions(ctx); bus.on('choice:open', (c) => { log.choices.push(c); });
  const aim = (v, x, z, sp, dt) => { const a = Math.atan2(x - v.pos.x, z - v.pos.z); const w = Math.min(2.4, 8.5 / Math.max(3, v.speed)); v.yawRate = (v.yawRate || 0) + (clamp(wrapPi(a - v.yaw) * 3, -w, w) - (v.yawRate || 0)) * Math.min(1, dt * 7); v.yaw = wrapPi(v.yaw + v.yawRate * dt); v.speed += clamp(sp - v.speed, -6.5 * dt, 4.5 * dt); };
  const move = (v, dt) => { v.vel.x = Math.sin(v.yaw) * v.speed; v.vel.z = Math.cos(v.yaw) * v.speed; v.pos.x += v.vel.x * dt; v.pos.z += v.vel.z * dt; v.pos.y = v.isBoat ? -1.6 : mapq.heightAt(v.pos.x, v.pos.z, v.pos.y + 2.5) || 0; };
  const W = { ctx, M, log, pressed, list, npcs, dt: 1 / 20, botSpeed: 15, noBot: false, choose, footSpeed: 4.6, stunts: 11, bot: null,
    actors(dt) { for (const v of [...list]) { if (v === pl.vehicle) continue; const h = ctx.traffic.handles.get(v); if (h) { if (h.goal) { const d = Math.hypot(h.goal.x - v.pos.x, h.goal.z - v.pos.z); aim(v, h.goal.x, h.goal.z, d < 6 ? 0 : h.o.speed || 15, dt); } else if (h.route) { const p = h.route[h.i]; if (!p) { v.speed = 0; continue; } if (Math.hypot(p[0] - v.pos.x, p[1] - v.pos.z) < 7) h.i++; else aim(v, p[0], p[1], (h.o.speed || 13) * (Math.abs(wrapPi(Math.atan2(p[0] - v.pos.x, p[1] - v.pos.z) - v.yaw)) > 0.9 ? 0.3 : 0.85) * ((h.o.rubber?.() || 0) > 45 ? 0.7 : 1), dt); } move(v, dt); } else if (v.isBoat) { v.yaw -= v.input.steer * 1.4 * dt; v.speed += ((v.input.throttle > 0 ? 16 : 0) - v.speed) * dt; move(v, dt); } else v.speed = 0; } },
    /** drive or walk toward a point like a sensible player */
    go(t, dt, { gap = 0, speed } = {}) {
      const v = pl.vehicle; if (!t) { if (v) { v.speed *= 1 - dt * 2; move(v, dt); } else pl.speed = 0; return; } const p = v ? v.pos : pl.pos, d = Math.hypot(t.x - p.x, t.z - p.z);
      if (!v) { pl.pos.y = mapq.heightAt(pl.pos.x, pl.pos.z, pl.pos.y + 2.5) || 0; pl.speed = Math.min(W.footSpeed, d / dt); if (d > 0.05) { pl.yaw = Math.atan2(t.x - p.x, t.z - p.z); p.x += (t.x - p.x) / d * pl.speed * dt; p.z += (t.z - p.z) / d * pl.speed * dt; } return; }
      let a = t; if (!v.isBoat && d > 45) { if (!W.path || W.pathFor !== v || Math.hypot(W.goal.x - t.x, W.goal.z - t.z) > 25) { W.path = M.places.route(p, t); W.pathFor = v; W.goal = { x: t.x, z: t.z }; W.pi = 1; } while (W.path[W.pi] && Math.hypot(W.path[W.pi][0] - p.x, W.path[W.pi][1] - p.z) < 9) W.pi++; const q = W.path[W.pi]; if (q) a = { x: q[0], z: q[1] }; } else W.path = null;
      const turn = Math.abs(wrapPi(Math.atan2(a.x - p.x, a.z - p.z) - v.yaw)), top = speed ?? W.botSpeed; aim(v, a.x, a.z, gap && d < gap ? 0 : Math.min(top, turn > 0.7 ? 8 : top, d < 60 && t.kind !== 'gate' && t.kind !== 'danger' ? Math.max(d * 0.45 - 1.6, d > 6 ? 2.5 : 0) : top), dt); if (d < 5 && !gap) v.speed = Math.min(v.speed, 1); move(v, dt);
    },
    tick(dt = W.dt) {
      ctx.clock.t += dt; ctx.clock.frame++; if (ctx.wanted.level > 0 && (ctx.wanted.t += dt) > 22) ctx.wanted.set(ctx.wanted.level - 1); M.update(dt); ctx.save.update(dt); pressed.clear(); W.actors(dt); const c = M.choice; if (c) { c.pick(W.choose ? W.choose(c.q, c.opts, log) : 0); return; } if (!W.noBot) (W.bot || bot)(W, dt);
    },
    run(secs, until) { for (let t = 0; t < secs; t += W.dt) { if (until?.()) return t; W.tick(); } return until ? -1 : secs; },
  };
  return W;
}
/** default bot: obeys the objective, the prompt and the marker kind */
export function bot(W, dt) {
  const { ctx, M, pressed } = W, pl = ctx.player, o = M.objective; if (M.active?.state !== 'run') return; if (M.prompt) pressed.add('interact');
  const run = M.run, t = o.target; if (pl.vehicle && !pl.vehicle.isBoat && pl.vehicle.speed > 8 && W.stunts && (W.st = (W.st || 0) + dt) > W.stunts) { W.st = 0; ctx.bus.emit('drift', { score: 220 }); ctx.bus.emit('near:miss', { dist: 0.6, speed: 15 }); } if (!pl.control) { W.go(null, dt); return; }
  if (M.dialogue.current?.prio === 3) pressed.add('confirm');
  if (t?.kind === 'car') { const v = Object.values(run.cars).find((c) => c && Math.hypot(c.pos.x - t.x, c.pos.z - t.z) < 1); if (pl.vehicle && pl.vehicle !== v) pl.exit(); else if (v && !pl.vehicle) { if (Math.hypot(v.pos.x - pl.pos.x, v.pos.z - pl.pos.z) < 3 || v.isBoat && Math.hypot(v.pos.x - pl.pos.x, v.pos.z - pl.pos.z) < 60) { pl.seat(v); return; } } W.go(t, dt); return; }
  const wantsFoot = /下车|走过去|走上|找.*说话|找芳姐|找老魏|炳叔|四片海图|慢慢走近/.test(o.text) && !/开|赶|第.碗/.test(o.text); if (wantsFoot && t && pl.vehicle && !(Math.hypot(t.x - pl.vehicle.pos.x, t.z - pl.vehicle.pos.z) > 25)) { pl.exit(); return; }
  if (t?.kind === 'danger') { const v = W.list.find((c) => c !== pl.vehicle && Math.hypot(c.pos.x - t.x, c.pos.z - t.z) < 1.5); if (/跟着/.test(o.text)) { W.go(t, dt, { gap: 38 }); return; }
    if (/按喇叭/.test(o.text) && v) { const g = { x: v.pos.x + Math.sin(v.yaw) * 16, z: v.pos.z + Math.cos(v.yaw) * 16 }; W.go(g, dt, { speed: 21 }); pressed.add('horn'); return; }
    if (v && pl.vehicle) { W.go(t, dt, { speed: Math.min(24, v.speed + 1 + Math.hypot(v.pos.x - pl.vehicle.pos.x, v.pos.z - pl.vehicle.pos.z) * 0.35), gap: 0.1 }); W.hit = (W.hit || 0) - dt; if (Math.hypot(v.pos.x - pl.vehicle.pos.x, v.pos.z - pl.vehicle.pos.z) < 7 && W.hit <= 0) { W.hit = 1.2; ctx.bus.emit('vehicle:crash', { v: pl.vehicle, other: v, impulse: 9 }); } return; } }
  if (/斜板/.test(o.text) && t && pl.vehicle) { W.go(t, dt); pl.vehicle.speed = 16; return; }
  if (/带进修路/.test(o.text)) { W.go(t, dt, { speed: 11 }); return; }
  if (/铁盒|就是这里|很近|提示音|慢慢走，/.test(o.text)) { const m = o.meters[0]?.v || 0; W.ang ??= 0; W.best = Math.max((W.best || 0) * 0.999, m); if (m < (W.lastM || 0)) W.ang += 1.1; W.lastM = m; const p = pl.pos; const g = { x: p.x + Math.sin(W.ang) * 3, z: p.z + Math.cos(W.ang) * 3 }; if (Math.hypot(p.x - t.x, p.z - t.z) > 24) W.go(t, dt); else W.go(g, dt); if (m <= 0.88) pressed.delete('interact'); return; }
  if (t && /躲在圈外|听他说/.test(o.text) && !pl.vehicle) { const d = Math.hypot(t.x - pl.pos.x, t.z - pl.pos.z); W.footSpeed = 2.4; if (d > 9) W.go(t, dt); else W.go(null, dt); W.footSpeed = 4.6; return; }
  W.go(t && !t.hidden ? t : null, dt);
}
/** answers a careful player would give */
export const smart = (q, opts) => { const pick = (s) => { const i = opts.findIndex((o) => o.includes(s)); return i < 0 ? null : i; }; if (/金句/.test(q)) return pick('慢就是快'); if (/看你|注意/.test(q)) return pick('举过头'); if (/斗放/.test(q)) return pick('掌心朝下'); if (/叫他停/.test(q)) return pick('握拳'); return 0; };
