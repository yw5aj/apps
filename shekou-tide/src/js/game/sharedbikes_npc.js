// Other people on shared bikes: one or two rolling along the seafront and through the plazas, and the riders of the group ride.
import { clamp, wrapPi } from '../core/util.js';
import { Ride } from './sharedbikes_ride.js';

const ROLES = ['youth', 'student', 'office', 'expat', 'tourist', 'jogger', 'parent', 'grandparent'];
/** Polyline with arc length. */
export class Track {
  constructor(pts, loop = false) { this.p = pts.map((q) => [q[0], q[1]]); this.c = [0]; for (let i = 1; i < pts.length; i++) this.c.push(this.c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); this.len = this.c[this.c.length - 1]; this.loop = loop; }
  at(s, off = 0, o = {}) { s = clamp(s, 0, this.len); let a = 0, b = this.c.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.c[m] <= s) a = m; else b = m; } const l = this.c[b] - this.c[a] || 1, t = (s - this.c[a]) / l, dx = (this.p[b][0] - this.p[a][0]) / l, dz = (this.p[b][1] - this.p[a][1]) / l; o.x = this.p[a][0] + (this.p[b][0] - this.p[a][0]) * t - dz * off; o.z = this.p[a][1] + (this.p[b][1] - this.p[a][1]) * t + dx * off; o.dx = dx; o.dz = dz; o.yaw = Math.atan2(dx, dz); return o; }
  /** Closest arc length to a point, searched near `from` when given. */
  project(x, z, from, reach = 14) { let best = 0, bd = 1e18; for (let i = 1; i < this.p.length; i++) { if (from !== undefined && (this.c[i] < from - reach || this.c[i - 1] > from + reach)) continue; const [ax, az] = this.p[i - 1], ux = this.p[i][0] - ax, uz = this.p[i][1] - az, L = ux * ux + uz * uz || 1, t = clamp(((x - ax) * ux + (z - az) * uz) / L), d = (x - ax - ux * t) ** 2 + (z - az - uz * t) ** 2; if (d < bd) { bd = d; best = this.c[i - 1] + t * Math.sqrt(L); } } return { s: best, d: Math.sqrt(bd) }; }
}
/** The long seafront ride: the lighthouse breakwater end → 滨海公园 → 游艇会 → 太子湾公园. */
export function seafront(MAP) {
  const by = (id) => MAP.paths.find((p) => p.id === id)?.pts || [], a = by(0), l = by(6), b = by(7), all = [...a]; const last = () => all[all.length - 1]; for (const seg of [l, b]) { if (!seg.length) continue; const s = Math.hypot(seg[0][0] - last()[0], seg[0][1] - last()[1]) <= Math.hypot(seg[seg.length - 1][0] - last()[0], seg[seg.length - 1][1] - last()[1]) ? seg : [...seg].reverse(); all.push(...s.slice(Math.hypot(s[0][0] - last()[0], s[0][1] - last()[1]) < 0.5 ? 1 : 0)); } return all;
}

export function createCyclists(ctx, host) {
  const list = [], rng = ctx.rng ? ctx.rng(4242) : Math.random, pick = (a) => a[Math.floor(rng() * a.length)], o = {}; let t = 0, tick = 0;
  const tracks = []; if (ctx.MAP?.paths) { const sea = seafront(ctx.MAP); if (sea.length > 9) tracks.push(new Track(sea)); for (const p of ctx.MAP.paths) if ((p.kind === 'cycle' && ![0, 7].includes(p.id)) || (p.kind === 'foot' && p.width >= 3 && p.pts.length > 8 && p.id !== 6)) tracks.push(new Track(p.pts)); }
  const floor = (x, z) => ctx.ground?.standHeight?.(x, z, 1.2) ?? 0;

  class Cyclist {
    constructor({ track, s = 0, dir = 1, off = 0.75, speed = 4.8, role = pick(ROLES), elec = false, seed, keep = false, name = null }) {
      const p = track.at(s, off * dir, o), v = host.make(elec, { x: p.x, z: p.z, y: floor(p.x, p.z), yaw: dir > 0 ? p.yaw : wrapPi(p.yaw + Math.PI) }); this.v = v; this.pos = v.pos; v.driver = 'ai'; v.hasCharacter = true; this.seat = { ...v.seats[0], kind: 'pedal' }; v.seats = []; v.name = '小鲸单车'; v.rider = this;                                                  // no free seat: nobody can take a bike from under somebody
      this.char = ctx.characters?.make?.({ role, seed: seed ?? 1 + Math.floor(rng() * 9e5), outfit: { prop: false } }) || null; this.char?.setProp?.(null); this.char?.attachTo(this.seat); this.ride = host.ride(v, { char: this.char, seat: this.seat }); this.ride.look.stand = 0; this.track = track; this.s = s; this.dir = dir; this.off = off; this.speed = speed; this.keep = keep; this.name = name; this.stopT = 0; this.stuck = 0; this.go = true; this.bellT = 3 + rng() * 8; this.want = speed; this.sprint = false; v.vel.set(Math.sin(v.yaw) * speed * 0.7, 0, Math.cos(v.yaw) * speed * 0.7); list.push(this);
    }
    get bubbleY() { return 1.95; }
    say(text) { this.char?.say?.(1.4); ctx.bus.emit('ped:bark', { ped: this, text, who: this.name, dur: 1.8 }); if (this.name) ctx.bus.emit('subtitle', { who: this.name, text, dur: 1.3 + text.length * 0.12 }); }
    update(dt, focus) {
      const v = this.v; if (v.removed || v.sinking) return this.remove(); const pr = this.track.project(v.pos.x, v.pos.z, this.s, 20); this.s = pr.s; const sp = v.speed, far = this.d > 60; let want = this.stopT > 0 ? 0 : this.want; this.stopT -= dt; const look = 2.4 + sp * 0.75, end = this.dir > 0 ? this.track.len - this.s : this.s; if (end < 6) { if (this.keep) want = end < 2.5 ? 0 : 2.4; else { this.dir = -this.dir; this.turning = 2.2; } } this.turning = (this.turning || 0) - dt;
      // people and bikes ahead: ring, ease off, go round
      let dodge = 0; if ((tick + v.id) % 4 === 0 || far) { this.hold = 0; const S = Math.sin(v.yaw), C = Math.cos(v.yaw); const see = (x, z, r, bell) => { const dx = x - v.pos.x, dz = z - v.pos.z, f = dx * S + dz * C, l = dx * C - dz * S; if (f < 0.4 || f > 3 + sp * 1.5 || Math.abs(l) > r) return; this.hold = Math.max(this.hold, clamp(1 - (f - 1.2) / (2 + sp))); this.dodge = -Math.sign(l || 1) * 0.7; if (bell && this.bellT < 0) { this.bellT = 5 + rng() * 5; host.ring(v, false); } }; if (!far) { for (const p of ctx.peds?.list || []) if (!p.seat) see(p.pos.x, p.pos.z, 0.8, true); for (const q of list) if (q !== this) see(q.v.pos.x, q.v.pos.z, 0.7, false); const P = ctx.player; if (P) see(P.pos.x, P.pos.z, 0.9, true); } if (!this.hold) this.dodge = 0; } dodge = this.dodge || 0; this.bellT -= dt; want *= 1 - 0.75 * (this.hold || 0);
      const g = this.track.at(this.s + this.dir * look, this.off * this.dir + dodge, o), e = wrapPi(Math.atan2(g.x - v.pos.x, g.z - v.pos.z) - v.yaw); if (Math.abs(e) > 0.9) want = Math.min(want, 2.2); this.go = sp < want - (this.go ? -0.25 : 0.8); const brake = v.forwardSpeed > 1 && (sp > want + 1.4 || want < 0.2) ? 0.7 : 0;
      this.ride.update(dt, { thr: want > 0.2 && this.go ? clamp(want / 5.8, 0.3, 1) : 0, brk: brake, steer: clamp(-e * 1.9, -1, 1), sprint: this.sprint || want > 6.4, hop: false, hold: want < 0.2 });
      if (want > 1 && sp < 0.4) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 2); if (this.stuck > 3) { this.stuck = 0; if (this.keep || !host.seen(v.pos)) { const q = this.track.at(this.s + this.dir * 5, this.off * this.dir, o); if (!host.seen(v.pos) || this.d > 25) ctx.vehicles.place(v, q.x, q.z, this.dir > 0 ? q.yaw : wrapPi(q.yaw + Math.PI), floor(q.x, q.z)); else this.dir = this.keep ? this.dir : -this.dir; } else this.dir = -this.dir; }
      const ch = this.char; if (ch) { ch.setDrive(v.input.steer || 0, 0, 0, 0, 0); ch.update(dt); } void focus;
    }
    remove() { const i = list.indexOf(this); if (i >= 0) list.splice(i, 1); if (this.char) { this.char.attachTo(null); this.char.dispose(); this.char = null; } host.drop(this.v); this.gone = true; }
  }
  const api = {
    list, tracks, Track, spawn: (q) => new Cyclist(q), ambient: true,
    clear(all = false) { for (const c of [...list]) if (all || !c.keep) c.remove(); },
    update(dt, room) {
      t += dt; tick++; const f = ctx.focus; for (const c of [...list]) { c.d = Math.hypot(c.v.pos.x - f.x, c.v.pos.z - f.z); if (!c.keep && (c.d > 150 || (c.d > 85 && !host.seen(c.v.pos)))) { c.remove(); continue; } c.update(dt, f); }
      if (!api.ambient || t < 0.8) return; t = 0; const h = ctx.tod, cap = Math.min(room, { low: 1, medium: 2, high: 3, ultra: 3 }[ctx.quality?.name] ?? 2) * (h < 5.5 || (ctx.weather?.rain || 0) > 0.4 ? 0.34 : 1), n = list.length; if (n >= cap || (ctx.characters?.free?.() ?? 99) < 8) return;
      for (let tries = 0; tries < 6; tries++) {
        const T = pick(tracks); if (!T) return; const pr = T.project(f.x, f.z); if (pr.d > 90) continue; const s = pr.s + (rng() < 0.5 ? -1 : 1) * (34 + rng() * 60); if (s < 8 || s > T.len - 8) continue; const p = T.at(s, 0, {}), D = Math.hypot(p.x - f.x, p.z - f.z); if (D < 30 || (D < 95 && host.seen(p)) || (ctx.peds?.list || []).some((q) => Math.hypot(q.pos.x - p.x, q.pos.z - p.z) < 2) || Math.abs(floor(p.x, p.z) - 0.15) > 0.4) continue;
        new Cyclist({ track: T, s, dir: s < pr.s ? 1 : -1, speed: 3.9 + rng() * 1.6, elec: rng() < 0.12, off: 0.65 + rng() * 0.25 }); return;
      }
    },
  };
  return api;
}
