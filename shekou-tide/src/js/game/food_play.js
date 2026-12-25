// FOOD play: walking up, choosing, paying, the short close-up, eating on a stool or on the move, small lifts, and what is remembered in the save.
import * as THREE from 'three';
import { PLACES, DISH, DISHES, BUFFS, REWARDS, PLAYER_BITES, payCue, hourText } from './food_data.js';
import { dishGroup } from './food_dishes.js';
import { B } from '../actors/char_rig.js';
import { clamp, damp, wrapPi } from '../core/util.js';
const { sin, cos, PI } = Math, sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** How a carried thing sits in the hand: offset of its origin from the palm and base rotation. */
const HOLD = { cup: [0, -0.075, 0.015, 0, 0, 0], fd_coffee: [0, -0.06, 0.015, 0, 0, 0], fd_soy: [0, -0.055, 0.015, 0, 0, 0], fd_skewer: [0.0, 0.09, 0.05, 0.35, 0, 1.45], fd_youtiao: [0, 0.055, 0.04, 0.3, 0, 1.4], fd_bao: [0, -0.01, 0.045, -0.35, 0, 0], fd_oyster: [-0.01, 0.005, 0.05, 0, 0, 0], fd_egglet: [0, -0.06, 0.03, 0, PI, 0] };

export function createPlay(ctx, { mats, steam, sites, life, ui: html }) {
  const { bus } = ctx, P = () => ctx.player, now = () => ctx.clock.t, v3 = new THREE.Vector3(); let flow = null, held = null, seat = null, hicT = 9, steerS = 0, sipT = 0, promptOn = null; const say = (s, k, o) => life.say(s, k, o), wait = (secs) => { const t = now() + secs; return () => now() >= t; };

  // ---- memory: two packed numbers in the save's stats, so the text code carries them ----------------------------------------------------------------------
  const st = () => ctx.state.stats ||= {}, bit = (id) => 1 << DISHES.findIndex((d) => d.id === id), has = (id) => ((st().fdDish || 0) & bit(id)) !== 0, tasted = () => { let n = 0, v = st().fdDish || 0; while (v) { n += v & 1; v >>>= 1; } return n; };
  const vi = (id) => 4 ** PLACES.findIndex((p) => p.id === id), visits = (id) => Math.floor((st().fdVis || 0) / vi(id)) % 4; const reward = (id) => REWARDS.find((r) => r.id === id), earned = (id) => tasted() >= reward(id).n;
  function visit(s) { const n = visits(s.id); if (n < 3) st().fdVis = (st().fdVis || 0) + vi(s.id); s.regular = visits(s.id) >= 3; ctx.save?.commit?.(); return visits(s.id); }
  function taste(id) { const fresh = !has(id), before = tasted(); if (fresh) { st().fdDish = (st().fdDish || 0) | bit(id); const n = tasted(); ctx.audio?.play?.('cap'); bus.emit('toast', { text: `食单添了一页：${DISH[id].name}（${n} / ${DISHES.length}）`, icon: 'check' }); bus.emit('food:taste', { id, n }); for (const r of REWARDS) if (before < r.n && n >= r.n) give(r); ctx.save?.commit?.(); } return fresh; }
  function give(r) { bus.emit('toast', { text: `${r.name}！${r.text}`, icon: 'medal', secs: 6 }); ctx.audio?.play?.('unlock'); if (r.money) money(r.money, '饭票'); if (r.id === 'hat') { st().fdHat = 1; api.hat?.(true); } }
  function money(n, why) { ctx.state.money = Math.max(0, (ctx.state.money || 0) + n); bus.emit('money', { delta: n, total: ctx.state.money, why }); }
  const priceOf = (n) => earned('card') ? Math.max(1, Math.round(n * 0.8)) : n;
  /** The phone speaker by the till. Short of cash never stops a meal. */
  function pay(s, n) {
    const have = ctx.state.money || 0; if (have < n) { say(s, have ? ['剩下的先记账，街里街坊的。', '不够？下次一起给，我记性差，不急。'] : ['没带钱？坐下吃，写张欠条画个笑脸。', '先吃，吃饱了才有力气赚。'], { major: true }); if (have) money(-have, s.P.name); return have; }
    money(-n, s.P.name); ctx.audio?.play?.('beep', { vol: 0.9, pitch: 1.5 }); ctx.audio?.play?.('beep', { vol: 0.8, pitch: 2, delay: 0.12 }); ctx.ui?.subtitle?.('收款音箱', payCue(n), 1.9); api.lastPay = payCue(n); return n;
  }

  // ---- small lifts ---------------------------------------------------------------------------------------------------------------------------------------------
  const buffs = () => ctx.state.buffs ||= {};
  function grant(id) { const b = BUFFS[id]; if (!b) return; buffs()[id] = { left: b.secs, secs: b.secs }; bus.emit('food:buff', { id }); if (id === 'spicy') hicT = 5; html.buffs(buffs()); }
  function lifts(dt) {
    const b = buffs(), v = P()?.vehicle, ax = ctx.input?.axis; for (const k in b) { const o = b[k]; if (!o || !Number.isFinite(o.left) || (o.left -= dt) <= 0) { delete b[k]; } }
    if (b.boost && v && !v.boosting && v.boost < 1) v.boost += dt * 0.035; if (ax) { if (b.calm && v) { steerS = damp(steerS, ax.steer, 7.5, dt); ax.steer = steerS; } else steerS = ax.steer; }
    const c = P()?.char, s = c?.anim?.st; if (s && s.fdHic > 0) { s.fdHic -= dt; if (s.fdHic <= 0) { s.fdHic = 0; if (!held && !seat) c.setOverlay(null); } } if (b.spicy && !v && !seat && P()?.state === 'foot' && (hicT -= dt) <= 0) { hicT = 8 + Math.random() * 9; if (s) { s.fdHic = 0.35; if (!held && !c.prop) c.setOverlay('fd_hic'); } P().say?.(['嗝！', '嗝——不好意思。', '嗝！辣……', '嗝！我没事。'][Math.floor(Math.random() * 4)]); ctx.audio?.play?.('yelp', { x: P().pos.x, z: P().pos.z, vol: 0.22, pitch: 1.55 }); bus.emit('food:hiccup', {}); }
    html.buffs(b, dt);
  }

  // ---- things in the hand ------------------------------------------------------------------------------------------------------------------------------------------
  function hold(id, s, opt) { drop(true); const d = DISH[id], g = dishGroup(id, mats, opt), c = P().char; c?.setProp?.(null); if (c) c.group.add(g); g.traverse((o) => { o.castShadow = o.isMesh; }); held = { d, g, left: 1, n: d.sips || 5, sips: 0, t: 0.9, sip: 0, chew: 0, drink: d.eat === 'drink', from: s, k: HOLD[d.prop] || HOLD.cup, empty: 0 }; bus.emit('food:hold', { id }); return held; }
  function drop(quiet) { if (!held) return; const h = held; held = null; h.g.dispose(); const c = P()?.char; if (c && !c.prop) c.setOverlay(null); if (c?.anim) c.anim.st.fdSip = c.anim.st.fdChew = 0; if (!quiet) bus.emit('food:drop', { id: h.d.id }); }
  const binNear = () => { const p = P().pos; for (const i of ctx.props?.items || []) if (i.kind === 'bin' && i.state === 0 && Math.abs(i.x - p.x) < 2.2 && Math.abs(i.z - p.z) < 2.2) return i; return null; }; let binT = 0;
  function carry(dt) {
    const h = held, pl = P(), c = pl?.char; if (!h || !c) return; if (pl.state === 'swim' || pl.state === 'down') { const what = h.empty ? null : h.d; ctx.audio?.play?.('brk_plastic', { x: pl.pos.x, z: pl.pos.z, vol: 0.4 }); const was = h; drop(); if (what) setTimeout(() => { if (!held) pl.say?.(was.drink ? `我的${what.name}……` : '还没吃完呢！'); }, 900); return; }
    const away = !!pl.vehicle || !!c.prop || !!seat || ctx.state.mode === 'cutscene'; h.g.visible = !away; if (away) return; const s = c.anim.st; if (!(s.fdHic > 0)) c.setOverlay(h.drink ? 'fd_hold' : 'fd_bite');
    h.t -= dt; if (h.sips < h.n && h.t <= 0) { h.sip += dt / (h.drink ? 1.5 : 1.0); const k = sm(0, 0.28, h.sip) * sm(1, 0.7, h.sip); s.fdSip = k; if (h.sip > 0.5 && !h.did) { h.did = true; h.sips++; h.left = 1 - h.sips / h.n; h.drink ? level(h) : bite(h); slurp(h.drink); if (h.sips === 1) { taste(h.d.id); if (h.d.buff) grant(h.d.buff); if (!ctx.missions?.active) pl.say?.(PLAYER_BITES[h.d.eat][Math.floor(Math.random() * 3)]); } } if (h.sip >= 1) { h.sip = 0; h.did = false; h.t = h.sips === 1 ? 3.5 : 6 + Math.random() * 6; h.chew = h.drink ? 0 : 1.8; s.fdSip = 0; } }
    if (h.chew > 0) { h.chew -= dt; s.fdChew = clamp(h.chew); } if (h.sips >= h.n) { h.empty += dt; if ((binT -= dt) <= 0) { binT = 0.3; if (h.empty > 1 && binNear()) { ctx.audio?.play?.('locked', { vol: 0.6 }); pl.say?.('进了！'); drop(true); return; } } if (h.empty > 24 || (!h.drink && h.empty > 2)) { drop(true); return; } }
    const p = c.rig.bone(B.propR, h.p ||= {}), K = h.k, a = s.fdSip || 0, sc = 1 / (c.spec?.scale || 1); h.g.position.set(p.x, p.y, p.z); h.g.rotation.set(K[3] - (h.drink ? 0.75 : 0.25) * a, K[4], K[5]); v3.set(K[0], K[1], K[2]); h.g.position.x += v3.x; h.g.position.y += v3.y + 0.02; h.g.position.z += v3.z; h.g.scale.setScalar(sc);
  }
  const level = (h) => { if (h.g.food) h.g.food.scale.y = 0.12 + 0.88 * h.left; }, bite = (h) => { const f = h.g.food; if (!f) return; const id = h.d.id; if (id === 'skewer' || id === 'youtiao') f.scale.x = Math.max(0.05, h.left); else if (id === 'egglet') f.scale.y = 0.45 + 0.55 * h.left; else f.scale.setScalar(Math.max(0.05, Math.cbrt(h.left))); f.visible = h.left > 0.02; };
  function slurp(drink) { const ac = ctx.audio?.context, N = ctx.audio?.nodes?.(); if (!ac || !N?.fx || ac.state !== 'running') return; const t = ac.currentTime, L = drink ? 0.42 : 0.16, b = ac.createBuffer(1, ac.sampleRate * L, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) { const k = i / d.length; d[i] = (Math.random() * 2 - 1) * sin(k * PI) * (drink ? 0.55 + 0.45 * sin(k * 190) : (1 - k) ** 2); } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = drink ? 2.2 : 0.9; f.frequency.setValueAtTime(drink ? 700 : 2600, t); f.frequency.exponentialRampToValueAtTime(drink ? 2100 : 1100, t + L); g.gain.value = 0.16; s.buffer = b; s.connect(f).connect(g).connect(N.fx); s.start(t); }

  // ---- sitting down --------------------------------------------------------------------------------------------------------------------------------------------------
  const freeSeat = (s) => { const p = P().pos; let b = null, bd = 1e9; for (const e of s.seats) { if (e.who) continue; const busy = s.seats.some((q) => q !== e && q.who && q.table === e.table) ? 2.5 : 0, d = Math.hypot(e.x - p.x, e.z - p.z) + busy; if (d < bd) { bd = d; b = e; } } return b; };
  function sit(s, e, id) {
    const pl = P(), d = DISH[id]; e.who = 'player'; seat = { s, e, d, t: 0, left: 1, bites: 0, n: 8, done: false, up: 0 }; const cols = s.tableCols?.[e.table]; if (cols && ctx.colliders) { seat.col = cols; ctx.colliders.remove(cols.id); cols.id = 0; } pl.teleport(e.x, e.z, e.yaw, e.y); pl.setControl(false); if (pl.char) pl.char.anim.st.seatH = 0.44; pl.pose('sit', null); pl.char?.setOverlay(null); seat.tool = ['redbean', 'doubleskin', 'mango', 'congee'].includes(id) ? 'fd_spoon' : 'fd_chop';
    const g = seat.g = dishGroup(id, mats); g.position.set(e.tx, e.ty + 0.004, e.tz); g.rotation.y = e.yaw + PI; g.scale.setScalar(1.06); ctx.scene.add(g); if (g.steamN) seat.puff = steam.add({ x: e.tx, y: e.ty + 0.06, z: e.tz, n: g.steamN, h: 0.5, r: g.r * 0.55, size: 0.085, k: 0.9 });
  }
  function eat(dt) {
    const q = seat, pl = P(); if (!q) return; q.t += dt; if (q.tool && (q.t > 2.9 || !ctx.cam?.inCutscene)) { pl.pose('eat', q.tool); q.tool = null; } /* hands stay in the lap while the dish has its close-up */ if (q.t > 3 && q.bites < q.n && q.t > 3 + q.bites * 1.05) { q.bites++; q.left = 1 - q.bites / q.n; q.g.left(q.left); slurp(q.d.ware === 'bowl' || q.d.ware === 'pot'); if (q.puff && q.bites % 3 === 0) { q.puff.k = 0.9 * q.left; steam.touch(); } if (q.bites === 1) { taste(q.d.id); if (q.d.buff) grant(q.d.buff); } if (q.bites === q.n && !ctx.missions?.active) pl.say?.(PLAYER_BITES.seat[Math.floor(Math.random() * 3)]); }
    const I = ctx.input, mv = Math.hypot(I.axis.moveX, I.axis.moveY); if (q.t > 1.2 && !ctx.cam?.inCutscene && (mv > 0.35 || I.pressed('jump') || I.pressed('interact') || I.pressed('enter'))) { if (I.pressed('interact')) I.consume('interact'); stand(); } else if (pl.state !== 'foot' || pl.vehicle || Math.hypot(pl.pos.x - q.e.x, pl.pos.z - q.e.z) > 1.2) stand(); else { pl.pos.x = q.e.x; pl.pos.z = q.e.z; pl.yaw = q.e.yaw; pl.vel.set(0, 0, 0); }
  }
  function stand() { const q = seat; if (!q) return; seat = null; const pl = P(); if (q.bites > 0 && !has(q.d.id)) taste(q.d.id); q.e.who = null; pl.pose(null); pl.setControl(true); const g = q.g, puff = q.puff; if (q.col && ctx.colliders) q.col.restore(); const f = q.s.F.inv(q.e.x, q.e.z), t = q.s.F.inv(q.e.tx, q.e.tz), k = 0.5 / (Math.hypot(f.x - t.x, f.z - t.z) || 1), w = q.s.F.to(f.x + (f.x - t.x) * k, f.z + (f.z - t.z) * k); if (pl.state === 'foot' && !pl.vehicle && Math.hypot(pl.pos.x - q.e.x, pl.pos.z - q.e.z) < 1.3) { pl.pos.x = w.x; pl.pos.z = w.z; } setTimeout(() => { g.dispose(); if (puff) steam.remove(puff); }, 9000); bus.emit('food:stand', { id: q.d.id }); }

  // ---- one order from start to finish: a generator; it yields a condition and goes on when that is true ------------------------------------------------------------------
  function* serve(s, id, o = {}) {
    const d = DISH[id], pl = P(), first = !has(id); pay(s, priceOf(o.price ?? d.price)); life.mode(s, 'cook'); s.playerFirst = true; yield wait(2.1); if (s.v) say(s, 'work'); yield wait(Math.max(0.8, s.P.cookT - 1.4));
    const far = () => Math.hypot(pl.pos.x - s.serve.x, pl.pos.z - s.serve.z); life.mode(s, 'serve'); ctx.audio?.play?.('bell', { x: s.pass.x, z: s.pass.z, vol: 0.7 }); if (far() > 5 || pl.vehicle) { say(s, ['喂！你的好了！', '靓仔，东西不要啦？', '别走远，要凉了！'], { major: true }); yield () => (far() < 3.2 && !pl.vehicle && pl.state === 'foot') || far() > 90 || !s.built; if (far() > 90 || !s.built) return; }
    const e = d.eat === 'seat' ? freeSeat(s) : null; if (e) { pl.setControl(false); ctx.ui?.fade?.(1, 0.22); yield wait(0.28); sit(s, e, id); ctx.ui?.fade?.(0, 0.3); s.playerFirst = false; closeup(s, d, first); yield wait(0.5); if (visit(s) === 3 && s.regular && !s.told) { s.told = true; } yield () => !seat; return; }
    if (d.eat === 'seat') { hold('charsiubao', s); taste(id); if (d.buff) grant(d.buff); } else { hold(id, s, o.look); } s.playerFirst = false; visit(s); html.dishCard(d, first); if (first && held) inHand(); if (s.v) say(s, 'pay'); yield wait(0.6);
  }
  /** The first cup, stick or bag gets one look from the side; before, you paid and saw only your own back. Any key ends it. */
  function inHand() {
    const p = P(), eye = p.pos.y + 1.42, stall = held?.from, rc = new THREE.Raycaster(), blocked = (a) => { if (!stall?.group) return false; const c = spot(a, 1.65); return [-0.12, 0, 0.12].some((o) => { v3.set(p.pos.x + cos(p.yaw + a) * o - c.x, -0.04, p.pos.z - sin(p.yaw + a) * o - c.z); rc.far = v3.length() - 0.35; rc.set(new THREE.Vector3(c.x, eye, c.z), v3.normalize()); return rc.intersectObject(stall.group, true).length > 0; }); }, spot = (a, q) => ({ x: p.pos.x + sin(p.yaw + a) * q, y: eye, z: p.pos.z + cos(p.yaw + a) * q }), free = (a) => !ctx.colliders?.ray?.(p.pos.x, p.pos.z, p.pos.x + sin(p.yaw + a) * 1.9, p.pos.z + cos(p.yaw + a) * 1.9, eye) && !blocked(a), a = [-1.15, 1.15, -1.6, 1.6].find(free); if (a === undefined || ctx.missions?.active) return;
    const h = held; h.show = now() + 0.5; ctx.cam?.cutscene?.([{ from: spot(a, 1.65), to: spot(a * 0.9, 1.45), look: { x: p.pos.x, y: p.pos.y + 1.32, z: p.pos.z }, fov: 42, dur: 2.5, ease: 'out' }])?.then?.(() => { h.show = 0; });
  }
  /** Two short shots: the dish, then the face of the person about to eat it. Any key ends them. */
  function closeup(s, d, first) {
    const e = seat.e, dx = e.x - e.tx, dz = e.z - e.tz, m = Math.hypot(dx, dz) || 1, ux = dx / m, uz = dz / m, r = seat.g.r, k = 0.30 + r * 1.55, at = { x: e.tx, y: e.ty + 0.035, z: e.tz }, side = 0.55; const from = (a, h, q) => ({ x: at.x + (ux * cos(a) - uz * sin(a)) * q, y: at.y + h, z: at.z + (uz * cos(a) + ux * sin(a)) * q }); html.dishCard(d, first, 4.6);
    ctx.cam?.cutscene?.([{ from: from(PI - side, k * 1.22, k * 0.66), to: from(PI + side * 0.4, k * 1.04, k * 0.56), look: at, fov: 34, dur: 3.1, ease: 'out' }, { from: from(PI - 0.55, 0.52, 1.35), to: from(PI - 0.35, 0.46, 1.2), look: { x: e.x, y: e.y + 1.02, z: e.z }, fov: 40, dur: 2.6 }]);
  }

  // ---- walking up ------------------------------------------------------------------------------------------------------------------------------------------------------
  const busy = () => !!flow || !!seat || ctx.state.mode !== 'play' || !!ctx.cam?.inCutscene || !!api.game;
  function target() { const p = P(); if (!p || p.vehicle || p.state !== 'foot') return null; let b = null, bd = 2.1; for (const s of sites.list) { if (s.dist > 20) continue; const d = Math.hypot(s.serve.x - p.pos.x, s.serve.z - p.pos.z); if (d < bd && Math.abs(p.pos.y - s.y) < 1.2) { bd = d; b = s; } } return b; }
  function start(s, id, o) { if (flow || !s || !DISH[id]) return false; flow = { g: serve(s, id, o), cond: null, s }; return true; }
  function run() { while (flow) { if (flow.cond && !flow.cond()) return; let r; try { r = flow.g.next(); } catch (e) { console.error('[food] order', e); r = { done: true }; } if (r.done) { const s = flow.s; flow = null; if (s) s.playerFirst = false; if (!seat && P()) P().setControl(true); return; } flow.cond = r.value; } }
  function talk(s) {
    s.regular = visits(s.id) >= 3; if (!s.open || !s.built) { const m = ctx.seasons?.mode, why = s.shutWhy || (m === 'typhoon' ? '「台风天，人比生意要紧。」' : m === 'spring' ? '「回老家过年啦，初八见。」' : s.P.closed); ctx.ui?.subtitle?.('门口的牌子', why, 3); return; }
    if (s.P.order === 'app') { api.tea?.counter(s); return; } life.mode(s, 'talk', 3); say(s, s.regular ? 'regular' : 'greet', { major: true }); html.menu(s, { regular: s.regular, price: priceOf, has, game: s.P.game && !ctx.missions?.active ? s.P.game : null }).then((c) => { if (!c) return; if (c.game) api.play?.(c.game, s); else start(s, c.id); });
  }

  const api = {
    get flow() { return flow; }, get held() { return held; }, get seat() { return seat; }, start, stand, hold, drop, pay, priceOf, taste, has, tasted, visits, visit, grant, give, earned, money, talk, target, slurp, game: null, busy,
    reset() { if (seat) stand(); drop(true); flow = null; html.buffs({}); for (const k in buffs()) delete buffs()[k]; for (const s of sites.list) s.regular = visits(s.id) >= 3; api.hat?.(!!st().fdHat); },
    update(dt) {
      lifts(dt); run(); carry(dt); eat(dt); if (!P()) return; const s = busy() ? null : target(), I = ctx.input, mp = ctx.missions?.prompt, text = s ? api.tea?.prompt(s) || (s.open && s.built ? `${s.regular ? '老样子？' : '点单'} · ${s.P.name}` : `${s.P.name} · 没开门`) : null; if (text !== promptOn) { promptOn = text; if (text) ctx.ui?.setPrompt?.('food', 'interact', text, 4); else ctx.ui?.clearPrompt?.('food'); }
      if (s && !mp && I.enabled !== false && P().control !== false && I.pressed('interact')) { I.consume('interact'); talk(s); } if (ctx.cam?.inCutscene && (seat ? seat.t > 0.7 : held?.show && now() > held.show) && (I.pressed('interact') || I.pressed('jump') || I.pressed('enter') || I.pressed('confirm'))) { I.consume('interact'); I.consume('jump'); ctx.cam.endCutscene(); }
    },
  };
  void wrapPi; void hourText; return api;
}
