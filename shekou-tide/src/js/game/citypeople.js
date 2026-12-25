// CITY PEOPLE: the human texture of Shekou. Twenty staged scenes with their own hours and places, overheard talk, the slogan board and its latecomers,
// 广场舞 you can join, a ten-second photo, and twenty-five chance encounters.
//   scenes {id → {pose, on, stage}} · markers · bandLevel · square · encounters · photo · visit(id) for tests · goTo(id) → waypoint
// Crowd budget: everybody staged here counts against quality.pedMax through ctx.peds.reserved, so the street never gets fuller than it may.
import * as THREE from 'three';
import './citypeople_cast.js';
import { h, esc } from '../ui/dom.js';
import { clamp, dampAngle, makeRng } from '../core/util.js';
import { createSetDressing } from './citypeople_props.js';
import { createBubbles } from './citypeople_bubbles.js';
import { createPlacer } from './citypeople_places.js';
import { createSquare } from './citypeople_square.js';
import { createPhotoGame } from './citypeople_photo.js';
import { createEncounters } from './citypeople_encounters.js';
import { createSound } from './citypeople_sound.js';
import { SCENES, ORDER } from './citypeople_scenes.js';
import { SONGS } from './citypeople_songs.js';
import { TALKS } from './citypeople_lines.js';
const PI = Math.PI, INDOOR = new Set(['commute', 'taxi', 'late', 'guards', 'slogan']), HOLIDAY_OFF = new Set(['commute', 'coffee', 'smokers', 'taxi', 'late', 'agents', 'riders']);
export const inHours = (list, t) => list.some(([a, b]) => t >= a && t < b);
const lineSecs = (t) => clamp(1.15 + t.length * 0.135, 1.6, 4.2);

/** One live scene: people, props and colliders in a local frame (+z = where it faces, +x = its left hand). */
class Stage {
  constructor(host, id, pose) { this.host = host; this.id = id; this.def = SCENES[id]; this.pose = pose; this.x = pose.x; this.y = pose.y; this.z = pose.z; this.yaw = pose.yaw; this.s = Math.sin(pose.yaw); this.c = Math.cos(pose.yaw); this.rng = makeRng((host.seed + ORDER.indexOf(id) * 977 + host.round++) >>> 0); this.cast = []; this.talkers = []; this.stuff = []; this.solids = []; this.cars = []; this.t = 0; this.near = 99; this.hush = 0.8; this.line = null; this.dead = false; this.pq = this.sq = 0; }
  W(x, z) { return { x: this.x + x * this.c + z * this.s, z: this.z - x * this.s + z * this.c }; }
  W3(x, z, y) { const w = this.W(x, z); return { x: w.x, y: this.y + y, z: w.z }; }
  L(x, z) { const dx = x - this.x, dz = z - this.z; return { x: dx * this.c - dz * this.s, z: dx * this.s + dz * this.c }; }
  floor(x, z, y) { return this.host.place.floor(x, z, y); }
  person(o) { const w = this.W(o.x, o.z), y = o.y ?? this.host.place.floor(w.x, w.z, this.y + 1), p = this.host.npc({ ...o, x: w.x, z: w.z, y, yaw: this.yaw + (o.yaw || 0) }); if (!p) return null; p.home = { x: w.x, z: w.z, yaw: this.yaw + (o.yaw || 0), anim: o.anim || 'idle', prop: o.prop || null, pose: o.pose, over: o.over }; p.roam = !!o.roam; this.cast.push(p); if (o.talk) { if (o.ti !== undefined) this.talkers[o.ti] = p; else this.talkers.push(p); } return p; }
  drop(p) { this.cast = this.cast.filter((q) => q !== p); this.talkers = this.talkers.filter((q) => q !== p); this.host.unspawn(p); }
  prop(kind, x, y, z, yaw, o = {}) { const w = this.W(x, z), hd = this.host.dress.add(kind, { ...o, x: w.x, y: (this.def.eye ? this.y : this.host.place.floor(w.x, w.z, this.y + 1)) + y, z: w.z, yaw: this.yaw + (yaw || 0) }); this.stuff.push(hd); return hd; }
  solid(x, z, r) { const w = this.W(x, z); this.solids.push(this.host.ctx.colliders.addCircle(w.x, w.z, r, { h: 6, tag: 'cityprop', camera: false })); }
  block(x, z, hx, hz, turn = 0) { const w = this.W(x, z); this.solids.push(this.host.ctx.colliders.addBox(w.x, w.z, hx, hz, this.yaw + turn, { h: 6.4, tag: 'cityprop' })); }
  vehicle(type, x, z, yaw) { const w = this.W(x, z), v = this.host.vehicle(type, { x: w.x, z: w.z, yaw: this.yaw + yaw }); if (v) this.cars.push(v); return v; }
  vehicleAt(type, x) { const p = this.pose, dir = p.side > 0 ? 1 : -1, w = this.W(x, 0), n = this.host.ctx.mapq.nearestEdge(w.x, w.z), q = p.edge && this.host.lane(p.edge, n?.edge === p.edge ? n.t : p.s, p, dir); if (!q || (this.host.seen(q, 3, 30) && this.t > 4) || this.host.ctx.vehicles.nearest?.(q.x, q.z, 4)) return null; const v = this.host.vehicle(type, q); if (v) this.cars.push(v); return v; }
  /** a car that arrives: starts out of sight up the road and pulls in where vehicleAt would have put it → {v, h, q} */
  arriving(type, x) { const p = this.pose, H = this.host, m = H.ctx.mapq, w = this.W(x, 0), n = m.nearestEdge(w.x, w.z), s = n?.edge === p.edge ? n.t : p.s, q = p.edge && H.lane(p.edge, s, p, p.side > 0 ? 1 : -1); if (!q || !H.ctx.traffic?.drive) return null; const L = m.edgeLength(p.edge); for (const back of [85, 65, 48, 36, 26]) { const t = s - q.dir * back; if (t < 5 || t > L - 5) continue; const a = H.lane(p.edge, t, p, q.dir); if (!a || (H.seen(a, 3, 0) && back < 60 && back > 30) || H.ctx.vehicles.nearest?.(a.x, a.z, 5)) continue; const v = H.vehicle(type, a); if (!v) return null; v.driver = 'ai'; v.input.handbrake = false; v.input.brake = 0; this.cars.push(v); return { v, q, h: H.ctx.traffic.drive(v, [[a.x, a.z], [(a.x + q.x) / 2, (a.z + q.z) / 2], [q.x, q.z]], { speed: 9, mode: 'normal', arrive: 2.5 }) }; } return null; }
  say(p, text, dur, tone = '', prio = 3) { return p && !p.removed && this.host.say(p, text, dur ?? lineSecs(text), tone, prio); }
  get talking() { return !!this.line; }
  /** next exchange this cast can play, never the same twice until all are heard */
  nextTalk() { const T = TALKS[this.id]; if (!T) return null; const M = this.host.memo, k = 'q_' + this.id; if (!M[k]?.length) { M[k] = T.map((_, i) => i); for (let i = M[k].length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [M[k][i], M[k][j]] = [M[k][j], M[k][i]]; } } for (let i = 0; i < M[k].length; i++) { const L = T[M[k][i]]; if (L.every((l) => this.talkers[+l[0]] && !this.talkers[+l[0]].removed || this.id === 'slogan')) { M[k].splice(i, 1); return L; } } M[k] = null; return null; }
  script(list, then) { this.line = { L: list.map(([i, t]) => ({ i, t })), i: -1, t: 0.15, then }; }
  talk(dt) {
    if (this.hush > 0) this.hush -= dt; const N = this.line; if (!N) { if (this.id === 'slogan' || !TALKS[this.id] || this.hush > 0 || this.near > (this.def.eye || 15) || this.host.floorTaken(this) || !this.host.listening() || (this.id === 'square' && this.host.square.mode !== 'show')) return; const L = this.nextTalk(); if (!L) { this.hush = 5; return; } this.line = { L: L.map((l) => ({ i: +l[0], t: l.slice(2) })), i: -1, t: 0 }; this.host.speaker = this; return; }
    if ((N.t -= dt) > 0) return; N.i++; const l = N.L[N.i]; if (!l) { this.line = null; this.hush = 6 + this.rng() * 7; if (this.host.speaker === this) this.host.speaker = null; for (const p of this.cast) if (p.spoke) { p.spoke = false; if (!p.roam && p.mode === 'idle') p.setAnim(p.home.anim, 0); } N.then?.(); if (!N.then && this.near < 22) this.host.note(this.id); return; }
    const p = this.talkers[l.i] || this.talkers[0]; N.t = lineSecs(l.t) + 0.22; if (!p || p.removed || p.mode === 'down') return; this.say(p, l.t); for (const q of this.talkers) if (q && !q.roam && q.mode === 'idle' && ['idle', 'talk', 'listen', null].includes(q.home.anim) && this.id !== 'late') { q.setAnim(q === p ? 'talk' : 'listen', 0); q.spoke = true; }
  }
  /** people who were bumped, pushed or knocked over find their place again */
  tidy(dt) { for (const p of this.cast) { if (p.mode === 'down') { p.fell = true; continue; } if (p.roam || this.id === 'square') continue; if (p.fell) { p.fell = false; p.hand(p.home.prop, p.home.pose); if (p.home.over) p.setOverlay(p.home.over); this.say(p, ['哎哟，我的位置！', '没事没事，我自己站起来。', '下次先打声招呼嘛！'][Math.floor(this.rng() * 3)], 2.2); } const H = p.home, d = Math.hypot(p.pos.x - H.x, p.pos.z - H.z); if (d > 0.35 && !['cleaners', 'late', 'tourists'].includes(this.id)) { p.back = true; this.host.go(p, H.x, H.z, 1.3, dt); } else if (p.back) { p.back = false; p.setYaw(H.yaw); p.setAnim(H.anim, 0); if (H.seatH !== undefined) p.char.anim.st.seatH = H.seatH; } } }
  update(dt) { this.t += dt; this.def.update?.(this, dt); if (this.dead) return; this.talk(dt); this.tidy(dt); }
  clear(soft) { if (this.dead) return; this.dead = true; this.def.clear?.(this); if (this.host.speaker === this) this.host.speaker = null; for (const h of this.stuff) h.remove(); for (const id of this.solids) this.host.ctx.colliders.remove(id); for (const v of this.cars) this.host.dropCar(v); for (const p of this.cast) if (!p.boarding) { if (soft) this.host.release(p); else this.host.unspawn(p); } this.cast = []; this.talkers = []; }
}

export function createCityPeople(ctx) {
  const Q = ctx.quality, low = Q.name === 'low', place = createPlacer(ctx), dress = createSetDressing(ctx), bubbles = createBubbles(ctx, { max: low ? 4 : 6 }), sound = createSound(ctx), poi = Object.fromEntries((ctx.MAP?.pois || []).map((p) => [p.id, p])), seed = Math.floor((ctx.rand?.() ?? 0.5) * 1e6);
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(), timers = [], leaving = [], scenes = {}, live = [], memo = {}; let held = false, frame = 0, warm = 3, fx = 1e9, fz = 1e9, muted = false, cursor = 0, shown = null, meterEl = null, own = 0, promptMine = null, posing = null;
  const P = () => ctx.player, S = () => ctx.state.stats || {};
  const host = {
    ctx, poi, place, dress, memo, seed, round: 0, low, rng: makeRng(seed + 5), speaker: null, markers: [], choosing: false,
    get player() { return P(); },
    // ---- people
    npc(o) {
      if (!ctx.peds?.spawnNPC || (ctx.characters?.free && ctx.characters.free() < 3)) return null; const p = ctx.peds.spawnNPC({ role: o.role, x: o.x, z: o.z, y: o.y, yaw: o.yaw, seed: 1 + Math.floor(host.rng() * 9e5), outfit: o.v !== undefined ? { variant: o.v } : undefined, name: o.name, anim: o.anim && o.anim !== 'idle' ? o.anim : undefined }); if (!p) return null; p.char.priority = false; own++; p.cp = true;
      p.hand = (n, pose) => { p.prop = n || null; p.char.setProp(null); if (n) p.char.setProp(n, pose); else p.char.setOverlay(null); }; if (o.prop !== undefined) p.hand(o.prop, o.pose); else p.hand(null); if (o.over !== undefined) p.setOverlay(o.over); if (o.seatH !== undefined && p.char.anim) p.char.anim.st.seatH = o.seatH; return p;
    },
    unspawn(p) { if (!p || p.gone) return; p.gone = true; own--; bubbles.quiet(p); if (!p.removed) ctx.peds.remove(p); },
    /** let somebody walk off into the ordinary crowd instead of vanishing */
    release(p) { if (!p || p.gone) return; if (p.removed || p.mode === 'down' || !host.seen(p.pos, 1.5, 12)) return host.unspawn(p); p.gone = true; own--; const i = ctx.peds.npcs.indexOf(p); if (i >= 0) ctx.peds.npcs.splice(i, 1); p.hand(null); p.lookAt(null); p.npc = false; p.anim = null; p.mode = 'walk'; p.done = true; p.free = null; p.name = null; p.home = null; p.char.setVisible(true); if (p.char.anim) p.char.anim.st.seatH = undefined; const n = ctx.mapq.nearestEdge(p.pos.x, p.pos.z, (e) => !e.tunnel); if (n && n.dist < 40 && Number.isFinite(n.t)) p.walkOn = { edge: n.edge, s: n.t, side: 1, dir: 1 }; },
    /** make room for n more within pedMax: ambient walkers nobody can see leave first */
    room(n, big) { const L = ctx.peds?.list; if (!L) return false; const max = Q.pedMax || 40; if (own + n > (big ? max : Math.max(10, max * 0.72))) return false; let over = L.length + n - max; if (over > 0) { const f = ctx.focus, A = L.filter((p) => !p.npc && !p.seat).map((p) => ({ p, d: Math.hypot(p.pos.x - f.x, p.pos.z - f.z), v: host.seen(p.pos, 1.4, 0) })).sort((a, b) => (a.v - b.v) || b.d - a.d); for (const a of A) { if (over <= 0) break; if (a.v && a.d < 26 && warm <= 0) break; ctx.peds.remove(a.p); over--; } } return over <= Math.max(3, max * 0.1) && (ctx.characters.free?.() ?? 99) > n + 4; },
    board(p, v, seat) { own--; p.gone = true; p.npc = true; ctx.peds.board(p, v, seat); },
    go(p, x, z, v, dt) { if (p.mode === 'down') return 9; const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < 0.1) return 0; const m = Math.min(d, v * dt); p.pos.x += dx / d * m; p.pos.z += dz / d * m; p.pos.y += (place.floor(p.pos.x, p.pos.z, p.pos.y + 0.7) - p.pos.y) * Math.min(1, dt * 12); p.setYaw(dampAngle(p.yaw, Math.atan2(dx, dz), 9, dt)); p.setAnim('walk', v); return d - m; },
    // ---- what can be seen, who may speak
    seen(p, r = 1.5, close = 0) { const c = ctx.camera.position, d = Math.hypot(p.x - c.x, p.z - c.z); if (d < close) return true; if (d > 140) return false; sph.center.set(p.x, (p.y || 0) + 1, p.z); sph.radius = r; return fr.intersectsSphere(sph); },
    canWalk: (x, z) => place.clear(x, z, 0.3), floorTaken: (s) => host.speaker && host.speaker !== s && !host.speaker.dead && host.speaker.near < 20, listening: () => !held && ctx.state.mode === 'play' && !ctx.missions?.speaking && (!P()?.vehicle || Math.abs(P().vehicle.speed || 0) < 7),
    calm: () => !!ctx.missions?.active || (ctx.wanted?.level || 0) > 0 || held, busy: () => held || ctx.state.mode !== 'play' || !!ctx.missions?.active || (ctx.wanted?.level || 0) > 0 || !!P()?.vehicle, free: (any) => !held && ctx.state.mode === 'play' && !ctx.missions?.active && !(ctx.wanted?.level > 0) && !ctx.state.transit && !(any ? false : ctx.missions?.roam?.event) && !(ctx.player?.state === 'swim') && !ctx.metro?.inside && ctx.seasons?.mode !== 'typhoon',
    quiet: () => bubbles.clear(), hold(b) { held = b; if (b) host.prompt(null); },
    say(p, text, dur, tone, prio = 3) { if (!p || p.removed) return false; const D = Math.hypot(p.pos.x - ctx.camera.position.x, p.pos.z - ctx.camera.position.z); if (D < 40) bubbles.say(p, text, dur, tone, prio); muted = true; try { p.say(text, dur); } finally { muted = false; } return true; }, bubble(o, text, dur, tone = '', prio = 3) { if (o?.say) return host.say(o, text, dur, tone, prio); return bubbles.say(o, text, dur, tone, prio); },
    // ---- doing things
    async choice(q, opts, who) { if (!ctx.ui?.choice) return -1; host.choosing = true; host.prompt(null); try { return await ctx.ui.choice(q, opts, { who, cancel: opts.length - 1 }); } finally { host.choosing = false; } },
    toast: (t, ic = 'person') => ctx.ui?.toast ? ctx.ui.toast(t, ic) : ctx.bus.emit('toast', { text: t, icon: ic }), play: (n, o) => ctx.audio?.play?.(n, o?.x !== undefined ? { x: o.x, z: o.z } : o),
    pay(n, why) { if (!n) return; ctx.state.money = Math.max(0, (ctx.state.money || 0) + n); ctx.bus.emit('money', { delta: n, total: ctx.state.money, why }); ctx.save?.commit?.(); }, spend(n, why) { if ((ctx.state.money || 0) < n) { host.toast('钱不够，先去接个单', 'gig'); return false; } host.pay(-n, why); return true; }, drink() { ctx.player.char?.setProp?.('cup'); host.later(9, () => { if (ctx.player.char?.prop === 'cup') ctx.player.char.setProp(null); }); },
    later(t, fn) { timers.push({ t, fn }); }, waypoint: (x, z, n) => ctx.ui?.setWaypoint?.(x, z, n), pose(n) { if (posing === n) return; posing = n; P()?.pose?.(n || null); },
    prompt(text, who = 'enc') { promptMine = text ? { text, who } : who === 'enc' && promptMine?.who !== 'enc' ? promptMine : null; if (text !== shown) { shown = promptMine?.text || null; if (promptMine) ctx.ui?.setPrompt?.('citypeople', 'interact', promptMine.text, 3); else ctx.ui?.clearPrompt?.('citypeople'); } },
    pressed() { const i = ctx.input; if (!i.pressed('interact')) return false; const c = ctx.ui?.hud?.currentPrompt?.(); if (c && promptMine && c.text !== promptMine.text) return false; i.consume?.('interact'); return true; },
    meter(v) { if (v <= 0 && !meterEl) return; if (!meterEl) { meterEl = h('div', { style: 'position:absolute;left:50%;bottom:21%;width:220px;margin-left:-110px;height:12px;border-radius:7px;background:rgba(8,32,40,.7);overflow:hidden' }, h('u', { style: 'display:block;height:100%;background:#ffd35a;transform-origin:0 0' })); bubbles.layer.append(meterEl); } meterEl.style.display = v > 0 ? '' : 'none'; meterEl.firstChild.style.transform = `scaleX(${v.toFixed(3)})`; },
    /** first time you really stop for a scene it goes into the book */
    note(id) { if (id) { const b = ORDER.indexOf(id), v = Math.round(S().cpCast || 0); if (b >= 0 && Math.floor(v / 2 ** b) % 2 === 0) { ctx.state.stats.cpCast = v + 2 ** b; host.toast(`街坊录：${SCENES[id].name}`, 'star'); } } ctx.save?.commit?.(); }, photo: (s) => photo.open(s),
    // ---- vehicles
    lane(e, t, p, dir) { const m = ctx.mapq, L = m.edgeLength(e); if (!dir) { const n = m.sampleEdge?.(e, t) || m.nearestEdge(p.x, p.z), rx = -(n.dirZ ?? 0), rz = n.dirX ?? 1; dir = (p.x - n.x) * rx + (p.z - n.z) * rz > 0 ? 1 : -1; } let k = dir > 0 ? e.lanesF : e.lanesB; if (!k) { dir = -dir; k = dir > 0 ? e.lanesF : e.lanesB; } const q = m.lanePose(e, dir, Math.max(0, k - 1), dir > 0 ? t : L - t); return q && Number.isFinite(q.x) ? { x: q.x, z: q.z, yaw: q.yaw, edge: e, dir } : null; },
    vehicle(type, q) { let v = null; try { v = ctx.vehicles?.spawn?.(type, { x: q.x, z: q.z, yaw: q.yaw, y: q.y, driver: null }); } catch (e) { console.warn('[citypeople] vehicle', e); } if (v) { v.persistent = true; v.cp = true; v.input.brake = 0; v.input.handbrake = true; /* brake at a standstill means reverse */ } return v; },
    nudge(v, k) { v.input.handbrake = false; v.input.brake = 0; v.input.throttle = 0.16 + 0.1 * k; }, dropCar(v) { if (!v || v.removed || leaving.includes(v)) return; if (ctx.player?.vehicle === v || v.driver) { v.persistent = false; return; } if (host.seen(v.pos, 3, 30)) { v.persistent = false; leaving.push(v); v.cpT = 0; } else ctx.vehicles.remove(v); },
    sendOff(v) { if (!v || v.removed || v.driver === 'player') return; v.input.handbrake = false; v.input.brake = 0; v.persistent = false; v.driver = 'ai'; try { const a = v.yaw, r = ctx.mapq.route(v.pos.x, v.pos.z, v.pos.x + Math.sin(a) * 260, v.pos.z + Math.cos(a) * 260); if (r?.length > 1) ctx.traffic?.drive?.(v, r, { speed: 11, mode: 'normal', stop: false }); } catch { /* it simply stays parked */ } leaving.push(v); v.cpT = 0; },
  };
  const square = host.square = createSquare(host), photo = createPhotoGame(host), enc = createEncounters(host);
  for (const s of ['singer']) { const u = SCENES[s].update; if (!u.wrapped) { SCENES[s].update = (st, dt) => { u(st, dt); if (st.near < 45) sound.strum(st, dt); }; SCENES[s].update.wrapped = true; } }

  // ---- where everything happens ----------------------------------------------------------------------------------------------------------
  /** wardrobe cut one suit at a time while the player strolls, so no scene opens with a stutter */
  const tailor = [['dancer', 0], ['dancer', 1], ['agent', 0], ['agent', 1], ['office', 0], ['office', 1], ['office', 2], ['office', 3], ['volunteer', 0], ['volunteer', 1], ['security', 0], ['cleaner', 0], ['grandparent', 0], ['grandparent', 1], ['grandparent', 2], ['grandparent', 3], ['rider', 0], ['rider', 1], ['kid', 0], ['kid', 1], ['kid', 2]]; let tailT = 2;
  const t0 = performance.now(); for (const id of ORDER) { const d = SCENES[id]; let pose = null; try { pose = d.find(place, poi, ctx); } catch (e) { console.error('[citypeople] place', id, e); } if (!pose) { console.warn('[citypeople] no room for', id); continue; } scenes[id] = { id, def: d, pose, stage: null, cool: 0, off: 0, seenT: 0 }; if (d.glow) ctx.sky?.addGlow?.(pose.x, pose.z, d.glow[1], d.glow[0], d.glow[2]); if (d.fixture) { const f = new Stage(host, id, pose); d.fixture(f); scenes[id].fixture = f; } }
  ctx.perf.citypeople_places = Math.round(performance.now() - t0); host.scenes = scenes;

  ctx.bus.on('ped:bark', ({ ped, text, dur }) => { if (muted || !ped || !text || held) return; const c = ctx.camera.position, d = Math.hypot(ped.pos.x - c.x, ped.pos.z - c.z), v = P()?.vehicle; if (d > (v ? 13 : 16) || bubbles.count > 2 || (v && Math.abs(v.speed) > 11)) return; bubbles.say(ped, text, Math.max(1.5, dur || 0), '', 0); });
  (ctx.phoneApps ||= []).push({ id: 'neighbours', name: '街坊', tint: 'o', icon: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M2 20c.4-4.4 2.6-6.6 6-6.6s5.600 2.200 6 6.600M15.500 14.200c3.600-.6 6 1.600 6.300 5.200"/></g></svg>', open: book });
  /** the phone page: whom you have met, where the others are likely to be, dance medals */
  function book(el, nav) {
    const cast = Math.round(S().cpCast || 0), met = ORDER.filter((_, i) => Math.floor(cast / 2 ** i) % 2), M = square.medals(), md = ['—', '铜', '银', '金'], g = h('div', { class: 'cp-book' }); g.append(h('p', { class: 'ph-tip' }, `认识了 ${met.length} / ${ORDER.length} 处街坊，路上帮过 ${Math.round(S().cpHelp || 0)} 次忙（${enc.count()} / ${enc.total} 种）。`), h('h3', null, '广场舞')); SONGS.forEach((s, i) => g.append(h('div', { class: 'bk' + (M[i] ? ' on' : '') }, h('i', null, '♪'), h('span', null, h('b', null, s.name), h('small', null, s.tag + (S()['cpBest' + i] ? ` · 最高 ${Math.round(S()['cpBest' + i])}` : ''))), h('em', null, md[M[i]])))); g.append(h('h3', null, '街坊录'));
    ORDER.forEach((id, i) => { const on = Math.floor(cast / 2 ** i) % 2 === 1, d = SCENES[id], now = scenes[id] && inHours(d.h, ctx.tod), b = h('button', { class: 'ph-row', type: 'button', 'data-first': i === 0, html: `<span class="ms-i">${on ? esc(d.icon) : '？'}</span><span><b>${on ? esc(d.name) : '还没遇见'}</b><small>${esc(d.hint)}</small></span><em>${now ? '现在有' : ''}</em>` }); b.addEventListener('click', () => { api.goTo(id); nav.close(); }); g.append(b); }); el.append(g);
  }

  // ---- directing ---------------------------------------------------------------------------------------------------------------------------
  const allowed = (e) => { const m = ctx.seasons?.mode, r = ctx.weather?.rain || 0; if (m === 'typhoon' || (m === 'spring' && HOLIDAY_OFF.has(e.id)) || (r > 0.35 && !INDOOR.has(e.id)) || ctx.metro?.inside) return false; const M = ctx.missions, a = M?.active; if (a) { const g = M.objective?.target, mid = String(a.id ?? a); if (e.def.big && /^(m8|coda|m1$)/.test(mid)) return false; if (g && Math.hypot(g.x - e.pose.x, g.z - e.pose.z) < (e.def.big ? 45 : 22)) return false; } return inHours(e.def.h, ctx.tod); };  // the story always gets the stage it asked for
  const countOf = (d) => d.big ? Math.min(d.people, Math.max(12, (Q.pedMax || 40) - 2)) : Math.max(Math.min(3, d.people), Math.round(d.people * (low ? 0.55 : Q.name === 'medium' ? 0.8 : 1)));
  function open(e, force) { const n = countOf(e.def); if (!force && !host.room(n, e.def.big)) return false; const s = new Stage(host, e.id, e.pose); s.count = n; e.stage = s; live.push(s); try { e.def.build(s); } catch (err) { console.error('[citypeople] build', e.id, err); close(e); e.cool = 60; return false; } e.off = 0; return true; }
  function close(e, soft) { const s = e.stage; if (!s) return; e.stage = null; const i = live.indexOf(s); if (i >= 0) live.splice(i, 1); s.clear(soft); e.cool = 4; }
  function direct(f, dt) {
    const id = ORDER[cursor = (cursor + 1) % ORDER.length], e = scenes[id]; if (!e) return; const d = Math.hypot(e.pose.x - f.x, e.pose.z - f.z), D = e.def, s = e.stage; if (e.cool > 0) e.cool -= dt * ORDER.length;
    if (s) { const keep = D.hold?.(s) || photo.active && s.shooting; if (keep) return; if (d > D.r + 24) return close(e); if (!allowed(e)) { e.off += dt * ORDER.length; const out = !host.seen(e.pose, 6, 26); if (out || e.off > 14) close(e, !out); } else e.off = 0; return; }
    if (d > D.r || e.cool > 0 || !allowed(e) || (warm <= 0 && host.seen(e.pose, D.big ? 8 : 4, 34) && d < 52)) return; if (D.big || !live.some((q) => q.def.big && q.near < 60) || live.length < 2) { if (!open(e)) e.cool = 2; }
  }
  function prompts(me, foot) {
    if (promptMine?.who === 'enc') return; let b = null, bd = 9; if (foot && !host.busy() && !host.choosing) for (const s of live) { const D = s.def; if (!D.prompt || s.near > 16) continue; const w = D.where ? D.where(s) : D.at && s.W(D.at[0], D.at[1]); if (!w) continue; const q = Math.hypot(w.x - me.x, w.z - me.z), r = D.rr || (D.where ? 3.6 : 1.9); if (q < r && q < bd) { bd = q; b = s; } }
    host.prompt(b ? b.def.prompt : null, 'scene'); if (b && host.pressed()) { host.prompt(null, 'scene'); try { const r = b.def.act(b); r?.catch?.((e) => console.error('[citypeople] act', e)); } catch (e) { console.error('[citypeople] act', b.id, e); } }
  }
  const api = {
    below(dt) { if (dt > 0) bubbles.update(dt); }, /* the street sleeps while you are in the metro, but words still fade */ scenes, live, markers: host.markers, square, encounters: enc, photo, bubbles, dress, host, get bandLevel() { return square.level || 0; }, get people() { return own; }, order: ORDER, defs: SCENES,
    goTo(id) { const e = scenes[id]; if (!e) return false; host.waypoint(e.pose.x, e.pose.z, SCENES[id].name); return true; },
    /** tests and photographs: put the clock and the player where a scene lives and raise its curtain at once */
    visit(id, back = 6, side = 0) { const e = scenes[id]; if (!e) return null; const [a, b] = SCENES[id].h[0]; if (!inHours(SCENES[id].h, ctx.tod)) ctx.tod = (a + Math.min(b, a + 2)) / 2; const s = Math.sin(e.pose.yaw), c = Math.cos(e.pose.yaw), x = e.pose.x + s * back + c * side, z = e.pose.z + c * back - s * side; ctx.player.teleport(x, z, e.pose.yaw + PI); ctx.focus.set(x, 0, z); warm = 3; fx = x; fz = z; for (const k in scenes) if (k !== id && scenes[k].stage) close(scenes[k]); if (!e.stage) open(e); return { ...e.pose, edge: undefined, b: undefined, n: e.stage?.cast.length }; },
    update(dt) {
      if (dt <= 0) return; frame++; const cam = ctx.camera; pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const pl = ctx.player; bubbles.update(dt); if (!pl?.pos) return; const f = pl.vehicle?.pos || pl.pos, foot = !pl.vehicle; if (Math.hypot(f.x - fx, f.z - fz) > 60) warm = 2.5; fx = f.x; fz = f.z; warm -= dt;
      for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) timers.splice(i, 1)[0].fn();
      if (ctx.state.mode !== 'title' && ctx.state.mode !== 'cutscene') { direct(f, dt); if (warm > 0) for (let i = 0; i < 4; i++) direct(f, 0); }
      for (let i = live.length - 1; i >= 0; i--) { const s = live[i]; if (!s) continue; s.near = Math.hypot(s.x - f.x, s.z - f.z); try { s.update(dt); } catch (e) { console.error('[citypeople]', s.id, e); close(scenes[s.id]); scenes[s.id].cool = 90; } if (s.near < 11 && foot && !s.dead && s.id !== 'slogan') { const e = scenes[s.id]; e.seenT += dt; if (e.seenT > 5 && !e.noted) { e.noted = true; host.note(s.id); } } }
      if (tailor.length && (tailT -= dt) < 0) { tailT = 0.7; const [role, v] = tailor.shift(); try { ctx.characters?.make({ role, seed: 1, outfit: { variant: v } }).dispose(); } catch { /* full house */ } }
      photo.update(dt); enc.update(dt); prompts(f, foot); if (ctx.peds) ctx.peds.reserved = own + (square.pending || 0);
      for (let i = leaving.length - 1; i >= 0; i--) { const v = leaving[i]; v.cpT += dt; if (v.removed || v.driver === 'player') { leaving.splice(i, 1); continue; } const d = Math.hypot(v.pos.x - f.x, v.pos.z - f.z); if (d > 105 || (v.cpT > 5 && d > 35 && !host.seen(v.pos, 3, 0))) { leaving.splice(i, 1); for (const q of [...(v.passengers || [])]) ctx.peds.remove(q); ctx.vehicles.remove(v); } }
    },
  };
  return api;
}
