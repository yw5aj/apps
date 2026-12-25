// FOOD life: the people of a place. Cooks with their own rhythm (body, pan and steam share one phase), a queue that really moves, eaters on the
// stools, calls to the street, regulars remembered, and the sound of oil. Bodies come from PEDS; nothing here outlives the detail of its place.
import { TAKE, HAND_POSE } from './food_poses.js';
import { QUEUE_LINES, EATER_LINES } from './food_data.js';
import { makeRng, clamp } from '../core/util.js';
const { sin, cos, PI, abs, max, min } = Math, TAU = PI * 2, sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Seconds of one working cycle per craft. */
const CYCLE = { pull: 3.6, chop: 1.7, stir: 2.3, fry: 2.8, grill: 5.2, shake: 3.4, pound: 2.4, press: 2.6, wok: 2.1, flipiron: 4.4, push: 4 };
const PACE = { cheung: 7, soy: 6, dimsum: 14, coffee: 8, pork: 8, beef: 8, wonton: 9, tea: 8, bingji: 9, lemon: 9, egg: 11, coconut: 16, dai: 13, claypot: 15, bbq: 10, oyster: 9 };
/** How long the queue is over the day: breakfast, lunch, tea, dinner, supper. */
export function rush(P, tod) { const [a, b] = P.hours, t = tod < a ? tod + 24 : tod, k = clamp((t - a) / (b - a)), peak = { cheung: 0.4, soy: 0.45, dimsum: 0.5, coffee: 0.15, pork: 0.16, beef: 0.14, wonton: 0.15, tea: 0.42, bingji: 0.75, lemon: 0.4, egg: 0.35, coconut: 0.4, dai: 0.35, claypot: 0.55, bbq: 0.5, oyster: 0.5 }[P.id] ?? 0.4; return clamp(1.05 - abs(k - peak) * 1.5, 0.25, 1); }

export function createLife(ctx, sites) {
  const rng = makeRng(4711), low = ctx.quality?.name === 'low', bags = new Map(), peds = () => ctx.peds, live = new Set(); let T = 0, callT = 6, lastSay = -9;
  const pick = (key, list) => { let b = bags.get(key); if (!b?.length) { b = [...list].sort(() => rng() - 0.5); bags.set(key, b); } return b.pop(); };
  /** Speak as the cook (mouth, murmur and subtitle). minor lines give way to story lines. */
  function say(s, kind, o = {}) { const list = Array.isArray(kind) ? kind : s.P[kind] || [kind], text = typeof kind === 'string' && !s.P[kind] ? kind : pick(s.id + kind, list), who = s.v?.name || s.P.who, dur = Math.min(4.2, 1.3 + text.length * 0.14); s.v?.npc?.char?.say?.(Math.min(dur, 0.5 + text.length * 0.12)); if (o.major) ctx.ui?.subtitle?.(who, text, dur); else ctx.bus.emit('subtitle', { who, text, dur }); lastSay = T; return text; }

  // ---- cooks ------------------------------------------------------------------------------------------------------------------------------------
  function hire(s) {
    const P = s.P, busy = s.id === 'bingji' && !!ctx.missions?.active, i = s.info; if (!peds()?.spawnNPC || (ctx.characters?.free?.() ?? 9) < 5) return null; const o = busy ? { role: 'vendor', name: '阿莲', seed: 7, outfit: { variant: 0 } } : { role: P.role, name: P.who, seed: P.seed, outfit: P.variant !== undefined ? { variant: P.variant } : undefined }, yaw = s.yaw + (P.act === 'press' ? PI : 0), at = P.act === 'press' ? s.F.to(-1.45, 0.12) : s.vendor;
    const npc = peds().spawnNPC({ ...o, x: at.x, z: at.z, y: s.y, yaw }); npc.setProp(null); npc.shop = true; const v = { npc, name: o.name, busy, phase: rng(), act: P.act, mode: 'work', t: 0, n: 0, base: { x: at.x, z: at.z, yaw } }; if (P.act === 'press' && !low && (ctx.characters?.free?.() ?? 9) > 8) { const h = peds().spawnNPC({ role: 'vendor', outfit: { variant: 3 }, seed: 52, name: null, x: s.vendor.x, z: s.vendor.z, y: s.y, yaw: s.yaw }); h.setOverlay('fd_stir'); h.shop = true; v.helper = h; } void i; return v;
  }
  function fire(s) { if (!s.v) return; peds()?.remove?.(s.v.npc); if (s.v.helper) peds()?.remove?.(s.v.helper); s.v = null; }
  const M = (s, n) => s.movers[n], H = (o) => o.userData.home;
  /** Tools follow the same phase as the arms. */
  const TOOLS = {
    pull(s, p, v) { const out = sm(0.08, 0.3, p) * sm(0.86, 0.66, p); for (let i = 0; i < 5; i++) { const d = M(s, 'drawer' + i); if (d) d.position.x = H(d).x + (i === v.n % 5 ? out * 0.42 : 0); } const a = v.npc.char.anim?.st; if (a) a.fdY = 0.06 + (v.n % 5) * 0.185; const k = out > 0.25 ? 1 : 0.12; if (v.k !== k) { v.k = k; const d = M(s, 'drawer' + (v.n % 5)); if (d) for (const q of s.puffs) if (q.key === 'show') q.y = s.y + H(d).y + 0.12; sites.puff(s, 'show', k); } },
    chop(s, p) { const c = M(s, 'cleaver'); if (!c) return; const hit = abs(sin(p * PI * 5)) * (p < 0.8 ? 1 : 0.15); c.position.y = H(c).y + hit * 0.17; c.rotation.x = -hit * 0.35; },
    stir(s, p) { const l = M(s, 'ladle'), a = p * TAU; if (l) { l.position.x = H(l).x + sin(a) * 0.06; l.position.z = H(l).z + cos(a) * 0.05; } for (let i = 0; i < 3; i++) { const b = M(s, 'strainer' + i); if (b) { b.position.y = H(b).y + 0.05 * max(0, sin(T * 1.7 + i * 2.1)) ** 3; b.rotation.x = -0.25 * max(0, sin(T * 1.7 + i * 2.1)) ** 3; } } },
    press(s, p) { const o = M(s, 'pole'); if (o) { o.rotation.x = 0.015 - 0.05 * abs(sin(p * TAU)); } TOOLS.stir(s, (T * 0.4) % 1); },
    fry(s, p) { const o = M(s, 'oil'); if (o) { o.rotation.y = 0.25 * sin(T * 0.5); o.position.y = H(o).y + 0.004 * sin(T * 5); } void p; },
    grill(s, p, v) { for (let i = 0; i < 4; i++) { const o = M(s, 'skewers' + i); if (!o) continue; const on = i === v.n % 4 ? 1 : 0; o.position.y = H(o).y + on * 0.02 * abs(sin(p * TAU * 4)) * (p < 0.55 ? 1 : 0); o.position.x = H(o).x + on * 0.006 * sin(p * TAU * 8); } },
    shake(s, p, v) { const o = M(s, 'shaker'); if (!o) return; const on = sm(0, 0.1, p) * sm(0.85, 0.7, p), q = sin(p * TAU * 14) * on, h = H(o), [vx, vz] = s.info.vendor; o.position.set(h.x + (vx - 0.04 + 0.05 * q - h.x) * on, h.y + (1.32 + 0.07 * q - h.y) * on, h.z + (vz + 0.3 - h.z) * on); o.rotation.z = 0.5 * q; void v; },
    pound(s, p) { const o = M(s, 'pestle'); if (o) o.position.y = H(o).y + 0.2 * (0.5 - 0.5 * cos(p * TAU * 5)); },
    wok(s, p, v) { const o = M(s, 'wok'), a = p * TAU * 2, up = max(0, sin(a)); if (!o) return; o.position.y = H(o).y + 0.12 * up; o.position.z = H(o).z - 0.07 * cos(a) + 0.03; o.rotation.x = -0.35 * up; const k = up > 0.5 ? 1 : 0.6; if (v.k !== k) { v.k = k; sites.puff(s, 'wokfire', k); } },
    flipiron(s, p, v) { const o = M(s, 'iron' + (v.n % 2)); if (!o) return; const f = sm(0.42, 0.6, p); o.rotation.z = PI * f; o.position.y = H(o).y + 0.12 * sin(f * PI); if (p > 0.97) o.rotation.z = 0; },
    push() {},
  };
  /** The dim sum trolley: pushes up the aisle, waits, turns round. */
  function trolley(s, v, dt) {
    const c = M(s, 'cart') , o = v.cart ||= { u: 0.2, dir: 1, yaw: 0, wait: 3 }, npc = v.npc; if (!c) return; let walk = 0; if (v.mode !== 'work') { /* serving: stand still */ } else if (o.wait > 0) { o.wait -= dt; } else { const want = o.dir > 0 ? 0 : PI; if (abs(o.yaw - want) > 0.02) { o.yaw += clamp(want - o.yaw, -1.1 * dt, 1.1 * dt); walk = 0.8; } else { o.u += o.dir * dt * 0.19; walk = 0.5; if (o.u > 1 || o.u < 0) { o.u = clamp(o.u); o.dir = -o.dir; o.wait = 6 + rng() * 5; } } }
    const x = 0.25, z = 0.3 + o.u * 2.35, f = [sin(o.yaw), cos(o.yaw)]; c.position.set(x, 0.03, z); c.rotation.y = o.yaw; const a = s.F.to(x - f[0] * 0.86, z - f[1] * 0.86); npc.pos.x = a.x; npc.pos.z = a.z; npc.pos.y = s.y + 0.03; npc.setYaw(s.yaw + o.yaw); npc.setAnim(walk ? 'walk' : 'idle', walk); const w = s.F.to(x, z); for (const p of s.puffs) if (p.on === 'cart') { if (Math.hypot(p.x - w.x, p.z - w.z) > 0.05) { p.x = w.x; p.z = w.z; v.touch = true; } } const q = s.F.to(x + 0.95, z); s.serve.x = q.x; s.serve.z = q.z; s.serve.yaw = s.yaw - PI / 2; const ps = s.F.to(x + 0.2, z); s.pass.x = ps.x; s.pass.z = ps.z; s.cook.x = w.x; s.cook.z = w.z;
  }
  function work(s, dt) {
    const v = s.v, npc = v.npc, st = npc.char.anim?.st; if (npc.removed) { s.v = null; return; } if (npc.mode === 'down') return; v.t += dt;
    const c = CYCLE[v.act] || 3; if (v.mode === 'work' || v.mode === 'cook') { v.phase += dt / c * (v.mode === 'cook' ? 1.25 : 1); if (v.phase >= 1) { v.phase -= 1; v.n++; } if (v.act !== 'push') npc.setOverlay('fd_' + v.act); else npc.setOverlay('fd_push'); if (v.mode === 'work') npc.lookAt(null); } else if (v.mode === 'serve') { npc.setOverlay('fd_serve'); if (st) st.fdS = min(1, v.t / 0.35); npc.lookAt(ctx.player); if (v.t > 2.2) mode(s, 'work'); } else if (v.mode === 'talk') { npc.setOverlay(null); npc.lookAt(ctx.player); if (v.t > (v.hold ?? 2.6)) mode(s, 'work'); }
    if (st) st.fd = v.phase; if (v.act === 'push') trolley(s, v, dt); else { if (Math.hypot(npc.pos.x - v.base.x, npc.pos.z - v.base.z) > 0.04) { npc.pos.x = v.base.x; npc.pos.z = v.base.z; } npc.pos.y = s.y + (s.info.lift || 0); npc.setYaw(v.mode === 'work' || v.mode === 'cook' || v.act === 'press' ? v.base.yaw : v.base.yaw); TOOLS[v.act]?.(s, v.phase, v); } if (v.helper && !v.helper.removed) { const h = v.helper.char.anim?.st; if (h) h.fd = (T * 0.4) % 1; } if (v.touch) { v.touch = false; if ((v.tk = (v.tk || 0) + 1) % 4 === 0) sites.touch?.(); }
    if (s.id === 'bingji' && v.busy !== !!ctx.missions?.active) { fire(s); s.v = hire(s); }
  }
  const mode = (s, m, hold) => { if (s.v) { s.v.mode = m; s.v.t = 0; s.v.hold = hold; } };

  // ---- the queue ------------------------------------------------------------------------------------------------------------------------------------
  /** Standing place i of the queue, in world space. */
  function spotAt(s, i) { const q = s.info, x = (q.queueX ?? q.serve[0]) + (q.queueX !== undefined ? -0.0 : 0) + 0.10 * sin(i * 2.3), z = (q.queueZ ?? q.serve[1]) + 0.12 + i * 0.68; const w = s.F.to(x + (i > 3 ? (i - 3) * 0.6 : 0), i > 3 ? z - (i - 3) * 0.45 : z); return { x: w.x, z: w.z, yaw: s.yaw + PI + 0.12 * sin(i * 5), anim: i === 0 ? 'idle' : i % 3 === 1 ? 'listen' : 'idle', prop: i % 3 === 2 ? 'phone' : null }; }
  function seated(s, seat) { return { x: seat.x, z: seat.z, yaw: seat.yaw, anim: 'eat', prop: s.id === 'bingji' ? 'fd_spoon' : ['coffee', 'tea', 'bbq'].includes(s.id) ? null : 'fd_chop' }; }
  function open(s) {
    if (s.people || !peds()?.addSpot) return; const P = s.P, N = low ? 3 : 5, o = s.people = { t: 2 + rng() * 4, join: 4, spots: [] };
    if (!s.info.noQueue && P.id !== 'dimsum') { const q = o.queue = { kind: 'queue', x: s.serve.x, z: s.serve.z, n: Math.max(1, Math.round((low ? 2 : 4) * rush(P, ctx.tod))), r: 72, who: [], cool: 0, make: (i) => ({ ...spotAt(s, i), bark: 'queue' }), when: () => s.open, food: s }; o.spots.push(q); peds().addSpot(q); }
    const free = s.seats.filter((e) => !e.who), n = Math.min(free.length - 2, Math.round((low ? 2 : N) * rush(P, ctx.tod) * (free.length > 9 ? 1.5 : 1))); if (n > 0) { const pickd = []; const byT = [...new Set(free.map((e) => e.table))].slice(0, -1); for (const t of byT) for (const e of free) if (e.table === t && pickd.length < n && rng() < 0.85) pickd.push(e); if (pickd.length) { const q = o.eat = { kind: 'queue', x: s.x, z: s.z, n: pickd.length, r: 72, who: [], cool: 0, food: s, make: (i) => { pickd[i].who = 'ped'; return { ...seated(s, pickd[i]), bark: null, item: { state: 0 }, seatH: P.id === 'coffee' ? 0.45 : 0.44 }; }, when: () => s.open }; o.eatSeats = pickd; o.spots.push(q); peds().addSpot(q); } }
    if (s.dist > 28 || s.instant) for (const q of [...o.spots].reverse()) peds().fillSpot?.(q); s.instant = false;
  }
  function close(s) { if (!s.people) return; for (const q of s.people.spots) { peds()?.removeSpot?.(q); } for (const e of s.seats) if (e.who === 'ped') e.who = null; s.people = null; }
  function queue(s, dt) {
    const o = s.people, q = o?.queue; if (o?.eat && o.eatSeats) { for (const e of o.eatSeats) if (e.who === 'ped' && !o.eat.who.length) e.who = null; if (rng() < dt * 0.02 && s.dist < 16 && o.eat.who.length) { const p = o.eat.who[Math.floor(rng() * o.eat.who.length)]; if (T - lastSay > 7) { p.say?.(pick('eat', EATER_LINES)); lastSay = T - 3; } } } if (!q) return;
    q.who = q.who.filter((p) => !p.removed); for (let i = 0; i < q.who.length; i++) { const p = q.who[i], h = spotAt(s, i + (s.playerFirst ? 1 : 0)); if (p.home) { p.home.x = h.x; p.home.z = h.z; p.home.yaw = h.yaw; } }
    if ((o.t -= dt) <= 0) { o.t = (PACE[s.id] || 9) * (0.75 + rng() * 0.6); const p = q.who[0]; if (p && p.mode === 'spot' && !s.playerFirst && Math.hypot(p.pos.x - p.home.x, p.pos.z - p.home.z) < 0.5) { const t = TAKE[s.id] || 'cup'; p.home.anim = 'idle'; p.prop = t; p.char.setProp(t, HAND_POSE[t] || undefined); if (s.v && s.v.mode === 'work') mode(s, 'serve'); if (s.dist < 15 && T - lastSay > 6 && rng() < 0.5) { if (rng() < 0.6) say(s, 'pay'); else { p.say?.(pick('q', QUEUE_LINES)); lastSay = T - 2; } } ctx.audio?.play?.('beep', { x: s.serve.x, z: s.serve.z, vol: 0.25, pitch: 1.3 }); peds().leave?.(p); } }
    if ((o.join -= dt) <= 0) { o.join = 3 + rng() * 4; const want = Math.round((low ? 2.4 : 4.6) * rush(s.P, ctx.tod) * (1 - 0.5 * (ctx.weather?.rain || 0))); if (q.who.length < want) { const p = peds().nearest?.(s.x, s.z, 24, (e) => !e.npc && e.mode === 'walk' && !e.follow && !e.pal && !e.kid && !['jogger', 'rider', 'patrol', 'kid'].includes(e.role) && !e.fed); if (p) { p.fed = true; peds().joinSpot?.(p, q, { ...spotAt(s, q.who.length), bark: 'queue' }); } } }
  }

  // ---- oil, bubbles and the cleaver ----------------------------------------------------------------------------------------------------------------------
  let snd = null; const KIND = { cheung: [0.25, 0.7], soy: [1, 0.1], dimsum: [0.05, 0.6], coffee: [0.1, 0.35], pork: [0.15, 0.6], beef: [0.1, 0.9], wonton: [0.1, 0.9], tea: [0, 0.12], bingji: [0, 0.5], lemon: [0, 0.05], egg: [0.6, 0.1], coconut: [0.05, 0.9], dai: [1.25, 0.3], claypot: [0.15, 1], bbq: [0.95, 0.05], oyster: [1, 0.35] };
  function sound(s) {
    const ac = ctx.audio?.context, N = ctx.audio?.nodes?.(); if (!ac || !N?.amb) return; if (!snd) { const L = ac.sampleRate * 3, mk = (fn) => { const b = ac.createBuffer(1, L, ac.sampleRate), d = b.getChannelData(0); fn(d); const X = 4000; for (let i = 0; i < X; i++) { const k = i / X; d[i] = d[i] * k + d[L - X + i] * (1 - k); } const g = ac.createGain(); g.gain.value = 0; const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.loopEnd = (L - X) / ac.sampleRate; src.connect(g); g.connect(N.amb); src.start(); return g; }; snd = { fry: mk((d) => { let e = 0, h = 0, y = 0; for (let i = 0; i < L; i++) { if (Math.random() < 0.006) e = 0.3 + Math.random() * 0.9; e *= 0.982; const w = Math.random() * 2 - 1; h = 0.75 * (h + w - y); y = w; d[i] = h * (0.16 + 0.05 * sin(i / 9000)) + h * e * 0.7; } }), boil: mk((d) => { let p = 0, f = 0, e = 0; for (let i = 0; i < L; i++) { if (Math.random() < 0.0011) { e = 0.25 + Math.random() * 0.5; f = 180 + Math.random() * 420; } e *= 0.9984; f *= 1.00022; p += f / ac.sampleRate * TAU; d[i] = sin(p) * e * 0.55 + (Math.random() * 2 - 1) * 0.02; } }) }; }
    const k = s ? clamp(1 - s.dist2 / 20) ** 2 : 0, [a, b] = s ? KIND[s.id] : [0, 0], t = ac.currentTime; snd.fry.gain.setTargetAtTime(k * a * 0.85, t, 0.25); snd.boil.gain.setTargetAtTime(k * b * 0.8, t, 0.25);
  }

  const api = {
    say, mode, live, spotAt, get T() { return T; },
    onChange(s, isOpen) { if (isOpen && s.built) { if (!s.v && !ctx.budget) s.v = hire(s); /* else update() hires a frame later: stall, queue and cook must not land together */ open(s); live.add(s); } else { fire(s); close(s); live.delete(s); } },
    update(dt) {
      T += dt; const p = ctx.player?.pos || ctx.focus, onFoot = !ctx.player?.vehicle; let near = null; for (const s of live) { s.dist2 = Math.hypot(s.cook.x - p.x, s.cook.z - p.z); if (!s.v && s.dist < 60) s.v = hire(s); if (s.v) work(s, dt); queue(s, dt); if (!near || s.dist2 < near.dist2) near = s; } api.near = near; sound(near);
      if (near && near.v?.act === 'chop' && near.dist2 < 16 && near.v.mode !== 'talk') { const h = Math.floor(near.v.phase * 5); if (h !== near.v.hh && near.v.phase < 0.8) ctx.audio?.play?.('step_wood', { x: near.cook.x, z: near.cook.z, vol: 0.9 * clamp(1 - near.dist2 / 16), pitch: 1.5 }); near.v.hh = h; }
      if ((callT -= dt) <= 0) { callT = 11 + rng() * 9; const quiet = ctx.missions?.active || ctx.state.mode !== 'play' || api.hush; if (near && near.v && onFoot && !quiet && near.dist2 < 10 && T - lastSay > 6) say(near, near.regular ? 'regular' : rng() < 0.6 ? 'greet' : 'work'); }
    },
  };
  return api;
}
