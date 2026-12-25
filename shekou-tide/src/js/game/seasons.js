// SEASONS: the city's calendar. Ordinary days with a real rhythm, 春节空城 and 台风天.
//   mode 'normal'|'spring'|'typhoon' · phase (spring: exodus empty return; typhoon: white blue yellow orange red eye back ease after) · set(mode, {phase, instant}) → bool · skip() next part · event(id) start a seasonal job
//   wind {x,z (unit, blowing towards),strength 0..1.15,gust,beat} · swell 0..1 · crowdScale · carScale · parkScale · shut 0..1 (shops closed) · lit {home,office,shop,hotel,sign}
//   carFlow(x,z) / pedFlow(x,z) (hour × district × weekday × season) · roleWeight(role) · day, weekday, weekend, label · shopsOpen (false when a stall would sensibly be shut) · holdMess
// Emits bus `season {mode, phase, prev}`. Never starts or fades while a mission runs; a story mission folds the season away (spring comes back afterwards).
import { carFlow, pedFlow, roleWeight, districtAt, WEEK, hourLine } from './seasons_rhythm.js';
import { PHASES, LEVELS, createStormClock, createWind, createStormWorld, phaseIndex } from './seasons_storm.js';
import { DAYS, createSpringWorld } from './seasons_spring.js';
import { createDress } from './seasons_dress.js';
import { createFireworks, createSurf, createSheets } from './seasons_fx.js';
import { createSeasonGigs } from './seasons_gigs.js';
import { createCalendarApp, createChip } from './seasons_app.js';
const SPRING = { exodus: { crowd: 1, cars: 1.1, park: 0.8, shut: 0.35, amount: 0.3, lit: [0.85, 0.5, 0.8, 1, 1] }, empty: { crowd: 0.08, cars: 0.08, park: 0.3, shut: 0.9, amount: 1, lit: [0.34, 0.03, 0.12, 0.8, 0.6] }, return: { crowd: 0.9, cars: 0.85, park: 0.9, shut: 0.3, amount: 0.3, lit: [1, 0.8, 0.9, 1, 1] } };
const ONE = [1, 1, 1, 1, 1];

export function createSeasons(ctx) {
  const { bus } = ctx, rng = (ctx.rng || (() => Math.random))(4099), wind = createWind(rng), W = wind.W, dress = createDress(ctx), fw = createFireworks(ctx), surf = createSurf(ctx), sheets = createSheets(ctx); let pending = null, resume = null, resumeT = 0, prevTod = ctx.tod, autoT = 60 * (20 + ctx.rand() * 12), lastAuto = ctx.rand() < 0.5 ? 'spring' : 'typhoon', where = 'street', whereT = 0, springT = 0, playing = 0, asked = false, manual = null, bedMesh = null, lit0 = { home: 1, office: 1, shop: 1, hotel: 1, sign: 1 };
  const st = () => ctx.state.stats || (ctx.state.stats = {}), gig = () => ctx.missions?.run || null, story = () => { const r = gig(); return !!r && r.def?.kind !== 'gig'; };
  const S = {
    mode: 'normal', phase: null, wind: W, swell: 0, gloom: 0, crowdScale: 1, carScale: 1, parkScale: 1, shut: 0, tape: 0, lit: null, holdMess: false, luggage: [], packets: [], bed: null, dayIndex: 0, afterGig: null, opened: false, fresh: false, showNow: false, PHASES, LEVELS,
    get switching() { return !!pending; }, get day() { return st().day || 0; }, get weekday() { return ((st().day || 0) + 3) % 7; }, get weekend() { return S.mode === 'spring' || S.weekday > 4; },
    get label() { return S.mode === 'spring' ? S.phase === 'exodus' ? '腊月二十八' : DAYS[S.dayIndex] : WEEK[S.weekday]; }, get shopsOpen() { return S.mode === 'normal' || S.shut < 0.6; }, get hourLine() { return hourLine(ctx.tod, S.weekend); },
    carFlow(x, z) { return carFlow(ctx.tod ?? 17, S.mode === 'spring' && S.phase !== 'exodus' ? 'street' : districtAt(x, z), S.weekend && S.phase !== 'exodus') * S.carScale; }, pedFlow(x, z) { return pedFlow(ctx.tod ?? 17, districtAt(x, z), S.weekend) * S.crowdScale; }, roleWeight(r) { return roleWeight(r, ctx.tod ?? 17, where, S.weekend); },
    pay(n, why) { if (gig()) { gig().pay?.(n, why); return; } ctx.state.money = Math.max(0, (ctx.state.money || 0) + n); bus.emit('money', { delta: n, total: ctx.state.money, why }); }, set, skip, event, next: () => S.storm.phase, gigs: null, dress, fireworks: fw, surf, stats: () => dress.stats(),
    /** may a season start right now? */
    get can() { return !pending && !gig() && !(ctx.wanted?.level > 0) && ctx.state.mode !== 'title' && ctx.state.mode !== 'cutscene'; },
  };
  const storm = S.storm = createStormClock({ onPhase, hold: (next) => { const r = gig(); if (!r) return !!(next === 'after' && (ctx.wanted?.level > 0 || ctx.state.mode !== 'play')); if (next === 'after' || !next) return true; return !!r.def.phases && !r.def.phases.includes(next); } });
  const world = createStormWorld(ctx, S, surf, rng), spring = S.spring = createSpringWorld(ctx, S, dress, fw), gigs = S.gigs = createSeasonGigs(ctx, S, dress), chip = createChip(ctx, S);
  const toast = (text, icon, secs) => bus.emit('toast', { text, icon, secs }), weather = (n, s, lock = true) => { try { ctx.sky?.setWeather?.(n, s, { lock }); if (!lock) ctx.sky?.weather?.unlock?.(); } catch { /* no sky */ } }, me = () => ctx.player?.vehicle?.pos || ctx.player?.pos || ctx.focus;
  const emit = (prev) => { bus.emit('season', { mode: S.mode, phase: S.phase, prev }); ctx.missions?.refreshSpots?.(); };
  function empty() { const p = me(); ctx.traffic?.clearAround?.(p.x, p.z, 420); ctx.traffic?.refill?.(); ctx.peds?.clearAround?.(p.x, p.z, 200); if (ctx.peds) ctx.peds.fx = 1e6; }                              // fx: the crowd refills round the player as after a teleport
  function setLit(a) { lit0.home = a[0]; lit0.office = a[1]; lit0.shop = a[2]; lit0.hotel = a[3]; lit0.sign = a[4]; S.lit = a === ONE ? null : lit0; }
  const shader = () => { const u = ctx.buildings?.uniforms?.uSeason?.value; if (u) { u.x = S.shut; u.y = S.tape; } const d = ctx.buildings?.materials?.uniforms?.uShut; if (d) d.value = S.shut; };

  // ───────────────────────────── changing over ─────────────────────────────
  /** Run fn behind a short fade (or at once), then show a title card. */
  function behind(fn, instant, card) { if (instant || !ctx.ui?.fade || ctx.state.mode === 'title') { fn(); shader(); if (card) ctx.ui?.zone?.(...card); return; } pending = { t: 0.55, fn, card }; ctx.ui.fade(1, 0.45); }
  function onPhase(p, prev) {
    const go = () => {
      S.phase = p.id; const say = world.say(p.id); weather(p.weather, { white: 14, blue: 18, yellow: 18, orange: 16, red: 12, eye: 10, back: 7, ease: 16, after: 0 }[p.id]); if (p.id === 'back') wind.reverse(); if (p.id === 'eye') bus.emit('storm:eye', {});
      if (p.id === 'after') { S.holdMess = true; ctx.tod = 6.7; ctx.weather.wet = 1; dress.set('after'); dress.amount = 1; surf.stop(); empty(); mess(); S.opened = false; Object.assign(storm.S, { wind: p.wind, crowd: 0.35, cars: 0.3, shut: 0.75, swell: 0.4 }); apply(); } else if (dress.active !== 'storm') dress.set('storm');
      if (say) { toast(say.toast, 'bell', 5); if (say.msg) ctx.missions?.message?.(...say.msg); } chip.update(); emit(prev?.id || null);
    };
    if (p.id === 'after' && prev) behind(go, S.instant, ['台风过后', '清早，全城出门扫树叶']); else go();
  }
  /** Bikes on their sides, a few things where the wind left them. */
  function mess() { const P = ctx.props, p = me(); if (!P?.fall) return; let n = 0; const rows = new Set(); for (const it of P.items) { if (it.state !== 0 || it.away || (it.x - p.x) ** 2 + (it.z - p.z) ** 2 > 48400) continue; if ((it.kind === 'bike' || it.kind === 'ebike' || it.kind === 'whalee') && it.row && !rows.has(it.row)) { rows.add(it.row); if (rng() < 0.6) P.fall(it, 7, W.x, W.z); } else if (n < 26 && ['stool', 'cone', 'crate', 'boxes', 'parasol'].includes(it.kind) && rng() < 0.4) { n++; P.blow(it, 6, W.x, W.z); } } }
  function toSpring(phase, day = 0) {
    const C = SPRING[phase], prev = S.phase; S.mode = 'spring'; S.phase = phase; S.dayIndex = phase === 'return' ? DAYS.length - 1 : day; springT = 0; Object.assign(S, { crowdScale: C.crowd, carScale: C.cars, parkScale: C.park, shut: C.shut, tape: 0, swell: 0, fresh: true }); setLit(C.lit); dress.set('spring'); dress.amount = C.amount; weather(phase === 'return' ? 'clear' : 'fair', 0, phase !== 'empty'); if (phase === 'empty') { weather('fair', 0); ctx.sky?.weather?.unlock?.(); } empty(); if (phase !== 'empty') { fw.stop(); } chip.update(); emit(prev);
  }
  function toNormal(quiet) {
    const prev = S.mode; if (S.mode === 'spring') { spring.clear(); fw.stop(); } storm.stop(); world.clear(); surf.stop(); sheets.stop(); wind.reset(); S.mode = 'normal'; S.phase = null; Object.assign(S, { swell: 0, gloom: 0, crowdScale: 1, carScale: 1, parkScale: 1, shut: 0, tape: 0, holdMess: false, bed: null }); S.luggage.length = S.packets.length = 0; W.strength = 0.13; W.gust = W.mean = 0; W.beat = false; setLit(ONE); dress.set(null); ctx.weather.wet = ctx.weather.rain = 0; /* always behind a fade: a new, dry day */ weather('fair', quiet ? 6 : 0, false); const g = ctx.props?.uniforms?.uGale?.value; if (g) g.z = 0; shader(); if (!quiet) { ctx.traffic?.refill?.(); } if (ctx.peds) ctx.peds.fx = 1e6; chip.update(); emit(prev);
  }
  /** Change the season. phase: where to come in. instant: no fade (tests). Refuses while a mission runs or the patrols are after you. */
  function set(mode, { phase, instant = false, force = false } = {}) {
    if (!['normal', 'spring', 'typhoon'].includes(mode) || pending || (!force && !S.can)) return false; if (force && gig()?.def.phases) ctx.missions.quit?.(); S.instant = instant; if (mode === 'normal') { if (S.mode === 'normal') return true; behind(() => toNormal(), instant, ['平常日子', `${WEEK[S.weekday]}，${hourLine(ctx.tod, S.weekday > 4)}`]); return true; }
    if (mode === 'spring') { const ph = SPRING[phase] ? phase : 'empty'; behind(() => { if (S.mode === 'typhoon') toNormal(true); ctx.tod = { exodus: 15.8, empty: 17.1, return: 8.3 }[ph]; toSpring(ph); }, instant, { exodus: ['腊月二十八', '明天，这座城就空了'], empty: ['除夕', '城里的人都回家了'], return: ['初八', '开工大吉'] }[ph]); return true; }
    const id = phaseIndex(phase) >= 0 ? phase : 'white', begin = () => { if (S.mode === 'spring') toNormal(true); S.mode = 'typhoon'; S.parkScale = 0.8; dress.set('storm'); storm.start(id, id !== 'white'); apply(); if (id !== 'white' && id !== 'blue' && id !== 'after') empty(); chip.update(); }; const ok = ctx.tod > 9.5 && ctx.tod < 14.5;
    if (id === 'white' && ok && S.mode === 'normal') begin(); else behind(() => { if (id === 'white' || id === 'blue') ctx.tod = 12.5; else if (id !== 'after') ctx.tod = { yellow: 13.5, orange: 14.6, red: 15.8, eye: 17.7, back: 18.4, ease: 20 }[id] ?? ctx.tod; begin(); }, instant, id === 'after' ? ['台风过后', '清早，全城出门扫树叶'] : ['台风「椰子糖」', '还在海上，但风已经先到了']); return true;
  }
  /** On to the next part. */
  function skip() { if (pending || gig()) return false; if (S.mode === 'typhoon') { if (storm.next() === 'done') set('normal'); return true; } if (S.mode === 'spring') { if (S.phase === 'exodus') return set('spring', { phase: 'empty' }); if (S.phase === 'return') return set('normal'); return set('spring', { phase: 'return' }); } return false; }
  /** Start a seasonal job from the calendar, moving the calendar to where it belongs. */
  function event(id) {
    const g = gigs.all.find((q) => q.id === id); if (!g || pending || !ctx.missions || !S.can) return false; const mode = gigs.spring.includes(g) ? 'spring' : 'typhoon', start = () => ctx.missions.start(id); if (S.mode === mode && g.when()) return start();
    if (!set(mode, { phase: { ty_bikes: 'blue', ty_stalls: 'orange', ty_last: 'red', ty_clean: 'after' }[id] || g.phases[0], instant: S.instant })) return false; if (pending) pending.after = start; else start(); return true;
  }

  // ───────────────────────────── every frame ─────────────────────────────
  function apply() { const q = storm.S; S.crowdScale = q.crowd; S.carScale = q.cars; S.shut = S.phase === 'after' && S.opened ? Math.max(0.1, S.shut - 0.002) : q.shut; S.tape = q.tape; S.swell = q.swell; if (S.phase !== 'after') dress.amount = q.tape; setLit([1.05, 1 - 0.8 * q.shut, 1, 1, 1 - 0.35 * q.shut]); }
  function calendar(dt) {
    if (prevTod > 20 && ctx.tod < 4) { st().day = (st().day || 0) + 1; if (S.mode === 'spring' && S.phase === 'empty') { S.dayIndex++; if (S.dayIndex >= DAYS.length - 1) { S.dayIndex = DAYS.length - 2; S.due = true; } else { toast(`${DAYS[S.dayIndex]}。${['', '满城拜年声都在电话里', '路还是空的，想去哪去哪', '有几家店的灯亮了又关', '最后一天清静'][S.dayIndex] || ''}`, 'clock'); chip.update(); } } } prevTod = ctx.tod;
    if ((whereT -= dt) <= 0) { whereT = 1.5; where = districtAt(ctx.focus.x, ctx.focus.z); }
  }
  function springStep(dt) {
    springT += dt; spring.update(dt); const free = S.can && ctx.state.mode === 'play'; if (S.afterGig === 'empty') { if (free && springT > 4 && !ctx.ui?.topScreen?.()) { S.afterGig = null; set('spring', { phase: 'empty' }); } }
    else if (S.phase === 'exodus' && springT > 420 && free) set('spring', { phase: 'empty' }); else if (S.phase === 'empty' && S.due && ctx.tod > 7 && free) { S.due = false; set('spring', { phase: 'return' }); } else if (S.phase === 'return' && springT > 200 && free) set('normal');
  }
  /** Now and then the calendar turns by itself, after asking. */
  function auto(dt) {
    if (S.mode !== 'normal' || ctx.settings?.seasonsAuto === false || ctx.flags?.has('auto') && !S.testAuto || !S.can || ctx.state.mode !== 'play') return; autoT -= dt; if (asked && !ctx.ui?.topScreen?.() && autoT < -3) { asked = false; autoT = 900; } if (autoT > 0 || asked) return; if (!ctx.save?.get?.()?.missions?.m1 && !S.testAuto) { autoT = 300; return; }
    const sp = ctx.player?.vehicle?.speed || ctx.player?.speed || 0; if (sp > 1.5 || ctx.missions?.prompt || ctx.missions?.speaking || ctx.ui?.topScreen?.() || !ctx.ui?.choice) return; asked = true; autoT = 0; const kind = lastAuto = lastAuto === 'spring' ? 'typhoon' : 'spring';
    Promise.resolve(ctx.ui.choice(kind === 'spring' ? '明天就是除夕。同事都走光了，街上开始静下来。留在城里过个年？' : '湾区气象台：台风「椰子糖」今天傍晚从海上过来。留在外面看看？', [{ text: kind === 'spring' ? '留下来' : '看看就看看', value: 1 }, { text: '这次算了', value: 0 }, { text: '以后别问了', value: -1 }], { who: '日历', cancel: 1 })).then((v) => { asked = false; autoT = 60 * (45 + ctx.rand() * 30); if (v === 1) set(kind, { phase: kind === 'spring' ? 'exodus' : 'white' }); else if (v === -1) { if (ctx.settings) { ctx.settings.seasonsAuto = false; ctx.settings.save?.(); } toast('好。想看的时候，手机「日历」里有', 'phone'); } });
  }
  /** Loose things a job carries: suitcases on the roof, bikes on the truck, red packets in the air. */
  function carry() {
    if (S.packets.length || manual?.n) { const M = manual ||= Object.assign(dress.manual('packet'), { n: 0 }); let n = 0; const t = ctx.clock.t; for (const p of S.packets) if (n < M.cap) M.put(n++, p.x, p.y + 0.16 * Math.sin(t * 2.4 + p.x), p.z, t * 1.8 + p.z, 0, p.big ? 1.75 : 1.05, '#ffffff'); M.done(n); M.n = n; }
    const b = S.bed; if (b || bedMesh?.visible) { if (!bedMesh) { const T = ctx.THREE, src = ctx.props?.group?.children?.find((m) => m.name === 'props-bike1') || ctx.props?.group?.children?.find((m) => m.name === 'props-bike'); if (!src) return; bedMesh = new T.InstancedMesh(src.geometry, src.material, 9); bedMesh.frustumCulled = false; bedMesh.setColorAt(0, new T.Color(1, 1, 1)); for (let i = 1; i < 9; i++) bedMesh.setColorAt(i, new T.Color(1, 1, 1)); bedMesh.name = 'season-bed'; dress.group.add(bedMesh); }
      const T = ctx.THREE, v = b?.v; bedMesh.visible = !!v && !v.removed && b.n > 0; bedMesh.count = b?.n || 0; if (bedMesh.visible) { v.group.updateMatrixWorld(); const L = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); for (let i = 0; i < b.n; i++) { L.compose(new T.Vector3((i % 3 - 1) * 0.42, 0.82 + Math.floor(i / 3) * 0.42, -0.95 + (i % 2) * 0.12), q.setFromEuler(e.set(0, (i % 2) * 0.12, 1.25 * (i > 5 ? -1 : 1) * (Math.floor(i / 3) ? 1 : 0.2))), new T.Vector3(0.9, 0.9, 0.9)); bedMesh.setMatrixAt(i, L.premultiply(v.group.matrixWorld)); } bedMesh.instanceMatrix.needsUpdate = true; } }
  }
  bus.on('game:ready', () => { for (const g of gigs.all) ctx.missions?.addGig?.(g); });
  bus.on('mission:start', ({ id } = {}) => { const d = ctx.missions?.defs?.[id]; if (!d || d.kind === 'gig' || S.mode === 'normal') return; resume = S.mode === 'spring' ? { mode: 'spring', phase: S.phase } : null; const was = S.mode; if (pending) { pending = null; ctx.ui?.fade?.(0, 0.3); } toNormal(true); if (was === 'typhoon') toast('台风拐了个弯，走了', 'sun'); });
  bus.on('mission:end', ({ id } = {}) => { const d = ctx.missions?.defs?.[id]; if (d && d.kind !== 'gig' && resume) resumeT = 10; }); bus.on('save:loaded', () => { resume = null; S.afterGig = null; if (S.mode !== 'normal') toNormal(true); });
  bus.on('game:start', () => { if (S.mode !== 'normal') toNormal(true); prevTod = ctx.tod; });
  dress.onMascot = () => { playing++; if (playing % 3 === 1) toast(['桔仔晃了晃，站稳了', '桔仔：我底盘低', '桔仔祝你大吉大利'][(playing / 3 | 0) % 3], 'star', 2.4); };
  (ctx.phoneApps ||= []).push(createCalendarApp(ctx, S));

  S.update = (dt, rawDt) => {
    if (pending) { pending.t -= rawDt ?? dt; if (pending.t <= 0) { const p = pending; pending = null; try { p.fn(); shader(); } finally { ctx.ui?.fade?.(0, 0.8); } if (p.card) ctx.ui?.zone?.(...p.card); p.after?.(); } }
    if (dt <= 0) return; calendar(dt); auto(dt); if (resumeT > 0 && resume && (resumeT -= dt) <= 0) { if (S.can && !ctx.ui?.topScreen?.()) { const r = resume; resume = null; set(r.mode, { phase: r.phase }); } else resumeT = 5; }
    if (S.mode === 'typhoon') {
      const r = storm.update(dt); if (S.mode === 'typhoon' && !pending) { if (r === 'done') { if (S.can) set('normal'); } apply(); wind.update(dt, storm.S.wind); const g = ctx.props?.uniforms?.uGale?.value; if (g) g.set(W.x, W.z, W.strength); world.update(dt); surf.update(W); sheets.update(dt, W, ctx.weather.rain); S.gloom = Math.max(0, Math.min(1, (storm.S.wind - 0.25) * 1.5)) * ctx.weather.rain; shader(); }
    } else { if (S.mode === 'spring') { springStep(dt); shader(); } W.strength += (0.13 + 0.05 * Math.sin(ctx.clock.t * 0.23) + 0.03 * Math.sin(ctx.clock.t * 0.71) - W.strength) * Math.min(1, dt); W.x = Math.sin(4.07 + 0.25 * Math.sin(ctx.clock.t * 0.05)); W.z = Math.cos(4.07 + 0.25 * Math.sin(ctx.clock.t * 0.05)); }   // an ordinary sea breeze for kites and drones
    if (dress.active || dress.extra.length || S.packets.length) dress.update(dt); carry(); if (fw.busy || fw.points.visible) fw.update(); chip.tick(dt);
  };
  return S;
}
