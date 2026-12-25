// Adapter between mission scripts and the actor modules. Everything that touches a peer goes through here, so a missing or changed peer never breaks a script.
import { wrapPi, clamp } from '../../core/util.js';
// script names → people in js/actors/char_roles.js
const ROLE = { bing: 'bingshu', fang: 'fangjie', wei: 'laowei', hai: 'gaohaisheng', jun: 'gaojun', man: 'xiaoman', chen: 'laochen', runner: 'jogger' };
const guess = (n = '') => /保安/.test(n) ? 'patrol' : /爷爷|阿伯|阿姨|大叔|老两口/.test(n) ? 'grandparent' : /小孩/.test(n) ? 'kid' : /先生|白领|生意/.test(n) ? 'office' : /学生|女孩|姑娘/.test(n) ? 'student' : /演员/.test(n) ? 'dancer' : 'tourist';
const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h % 9973 + 1; };
export function createKit(ctx, places) {
  const released = [];                                                          // mission cars handed back to the city; tidied up once out of sight
  const list = () => ctx.vehicles?.list || [];
  const kit = {
    places,
    get car() { return ctx.player?.vehicle || null; },
    get pos() { const v = ctx.player?.vehicle; return ctx.drones?.flying?.pos || (v ? v.pos : ctx.player?.pos) || ctx.focus; },
    get yaw() { const v = ctx.player?.vehicle; return v ? v.yaw : ctx.player?.yaw || 0; },
    get speed() { if (ctx.drones?.flying) return ctx.drones.flying.speed; const v = ctx.player?.vehicle; if (v) return Math.abs(v.speed ?? Math.hypot(v.vel?.x || 0, v.vel?.z || 0)); const p = ctx.player; return p?.speed ?? (p?.vel ? Math.hypot(p.vel.x, p.vel.z) : 0); },
    get stars() { return ctx.wanted?.level ?? ctx.wanted?.stars ?? 0; },
    dist(p) { const a = kit.pos; return Math.hypot(a.x - p.x, a.z - p.z, ctx.metro?.inside && !(p.y < -8) ? 28 : 0); /* a metro platform is not "there", however close on the map */ },
    spawn(type, pose, o = {}) {
      if (!/boat|jetski/.test(type)) pose = kit.gap(pose);
      let v = null; try { v = ctx.vehicles?.spawn?.(type, { x: pose.x, z: pose.z, yaw: pose.yaw || 0, y: pose.y, color: o.color, driver: o.driver ?? null }); } catch (e) { console.warn('[missions] spawn', type, e); }
      if (!v) return null; v.mission = true; v.persistent = true; if (o.locked !== undefined) v.locked = o.locked; if (o.name) v.name = o.name; return v;
    },
    /** never drop a car on top of another one: slide along the lane to the nearest gap */
    gap(p) { const s = Math.sin(p.yaw || 0), c = Math.cos(p.yaw || 0); for (const d of [0, -7, 7, -14, 14, -21]) { const x = p.x + s * d, z = p.z + c * d; if (!list().some((o) => !o.isBoat && Math.hypot(o.pos.x - x, o.pos.z - z) < 5 && Math.abs((o.pos.y || 0) - (p.y ?? o.pos.y ?? 0)) < 4)) return d ? { ...p, x, z } : p; } return p; },
    /** the player's own parked car of this type near `pose`, moved there; null when there is none */
    claim(type, pose, o = {}) { const v = list().find((q) => q.type === type && q.owned && !q.driver && !q.mission && kit.alive(q) && Math.hypot(q.pos.x - pose.x, q.pos.z - pose.z) < 60); if (!v) return null; try { ctx.vehicles.place?.(v, pose.x, pose.z, pose.yaw || 0, pose.y); } catch { return null; } v.mission = v.persistent = true; v.health = 100; if (o.locked !== undefined) v.locked = o.locked; if (o.name) v.name = o.name; return v; },
    alive: (v) => !!v && !v.removed && !v.wrecked && (v.health ?? 100) > 0 && (!ctx.vehicles?.list || list().includes(v)),
    remove(v) { if (!v) return; if (ctx.player?.vehicle === v) { kit.unseat(true); } try { ctx.traffic?.stopDriving?.(v); ctx.vehicles?.remove?.(v); } catch { /* gone already */ } },
    /** give a car back to the world: it stays while the player can see it, then disappears */
    release(v) { if (!v) return; v.mission = false; v.persistent = false; released.push(v); if (v.driver === 'ai' && ctx.traffic?.release) ctx.traffic.release(v); else kit.halt(v); },
    released, tidy() { for (let i = released.length - 1; i >= 0; i--) { const v = released[i]; if (v.owned || !list().includes(v)) { released.splice(i, 1); continue; } if (ctx.player?.vehicle !== v && kit.dist(v.pos) > 130) { kit.remove(v); released.splice(i, 1); } } },
    drive(v, route, opts) { if (!v) return null; try { return ctx.traffic?.drive?.(v, route, opts); } catch (e) { console.warn('[missions] drive', e); return null; } },
    /** chase something that moves; `direct` ignores the road graph */
    hunt(v, p, o = {}) { if (!kit.alive(v)) return; if (v.isBoat || !ctx.traffic?.drive) return kit.steer(v, p.x, p.z, o.speed || 20); const h = v.hunt && !v.hunt.done ? v.hunt : (v.hunt = kit.drive(v, null, { mode: o.mode || 'chase', speed: o.speed || 20, stop: false })); if (h?.setGoal) h.setGoal(p.x, p.z, { direct: o.direct, vx: o.vx, vz: o.vz, speed: o.speed }); else kit.steer(v, p.x, p.z, o.speed || 20); },
    /** tiny pure-pursuit pilot for boats and for a world without traffic; keeps boats off the shore */
    steer(v, x, z, speed) {
      const i = v.input; if (!i) return; let want = Math.atan2(x - v.pos.x, z - v.pos.z); const sp = Math.hypot(v.vel?.x || 0, v.vel?.z || 0) || Math.abs(v.speed || 0);
      if (v.isBoat && ctx.mapq?.coastDist) { const L = 14 + sp; const free = (a) => ctx.mapq.coastDist(v.pos.x + Math.sin(a) * L, v.pos.z + Math.cos(a) * L) < -4; if (!free(want)) for (const d of [0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3]) if (free(want + d)) { want += d; break; } }
      const e = wrapPi(want - v.yaw); i.steer = clamp(-e * 1.7, -1, 1); i.handbrake = false; i.throttle = sp < speed * (Math.abs(e) > 1.2 ? 0.45 : 1) ? 1 : 0; i.brake = sp > speed * 1.25 ? 0.5 : 0;
    },
    halt(v) { if (!v) return; try { ctx.traffic?.stopDriving?.(v); } catch { /* none */ } if (v.input) { v.input.throttle = 0; v.input.brake = 1; v.input.steer = 0; v.input.handbrake = true; } },
    /** put the player at the wheel at once (checkpoints, cutscene ends) */
    seat(v) {
      const p = ctx.player; if (!p || !v) return false; if (p.vehicle === v) return true; if (p.vehicle) kit.unseat(true);
      for (const f of ['seat', 'forceEnter', 'enterNow', 'putIn']) if (typeof p[f] === 'function') { p[f](v); if (p.vehicle === v) return true; }
      if (typeof p.enter === 'function') { p.enter(v, { instant: true }); if (p.vehicle === v) return true; }
      if (typeof p.enterVehicle === 'function') { p.enterVehicle(v, { instant: true }); if (p.vehicle === v) return true; }
      return false;
    },
    unseat(now = false) { const p = ctx.player; if (!p?.vehicle) return; for (const f of ['unseat', 'forceExit', 'exitNow', 'exit', 'exitVehicle', 'leave']) if (typeof p[f] === 'function') { p[f]({ instant: now }); if (!p.vehicle) return; } },
    place(x, z, yaw) { ctx.player?.teleport?.(x, z, yaw); ctx.focus?.set?.(x, 0, z); },
    control(on) { ctx.player?.setControl?.(on); },
    npc(o) { let n = null; const role = ROLE[o.role] || (o.role === 'customer' ? guess(o.name) : o.role); try { n = ctx.peds?.spawnNPC?.({ ...o, role, seed: hash(o.name || role) }); } catch (e) { console.warn('[missions] npc', e); } return n; },
    npcGone(n) { if (n) try { (ctx.peds?.removeNPC || ctx.peds?.remove)?.call(ctx.peds, n); } catch { /* none */ } },
    npcPos: (n) => n?.pos || n?.group?.position || null,
    anim(n, name) { try { (n?.setAnim || n?.char?.setAnim)?.call(n?.setAnim ? n : n.char, name); } catch { /* cosmetic */ } },
    board(n, v, seat = 1) { try { if (ctx.peds?.board) return ctx.peds.board(n, v, seat); if (n?.attachTo) return n.attachTo(v, seat); } catch { /* cosmetic */ } kit.npcGone(n); return null; },
    play(name, o) { ctx.audio?.play?.(name, o); },
    face: (a, b) => Math.atan2(b.x - a.x, b.z - a.z),
    /** lateral / longitudinal position of the player seen from v: {ahead, side, dist, rel} */
    seenFrom(v, p = kit.pos) { const dx = p.x - v.pos.x, dz = p.z - v.pos.z, s = Math.sin(v.yaw), c = Math.cos(v.yaw); return { ahead: dx * s + dz * c, side: dx * c - dz * s, dist: Math.hypot(dx, dz), rel: wrapPi(Math.atan2(dx, dz) - v.yaw) }; },
    setWanted(n) { try { if (ctx.wanted) { ctx.wanted.enabled = true; ctx.wanted.set?.(n); } } catch { /* none */ } },
    clearWanted() { try { ctx.wanted?.clear?.(); } catch { /* none */ } },
    weather(name, secs = 6) { try { ctx.sky?.setWeather?.(name, secs); } catch { /* none */ } },
    clamp,
  };
  return kit;
}
