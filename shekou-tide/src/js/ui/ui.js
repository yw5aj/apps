// UI root: owns the screen stack, routes input between game and menus, and wires bus events to HUD, cards, phone, map and touch controls.
import { h, toggle, setVar } from './dom.js';
import { createNav } from './nav.js';
import { createHud } from './hud.js';
import { createMapArt } from './mapdraw.js';
import { createMinimap } from './minimap.js';
import { createBigMap } from './bigmap.js';
import { createMenus } from './menus.js';
import { createPhone } from './phone.js';
import { createPhoto } from './photo.js';
import { createTouch } from './touch.js';
import { createTutorial } from './tutorial.js';
import { createStats } from './stats.js';
import { zoneAt } from './zones.js';
import { PRESETS, autoTier } from '../core/settings.js';
import { clamp } from '../core/util.js';

export function createUI(ctx) {
  const root = ctx.uiRoot || document.getElementById('ui') || document.body.appendChild(h('div', { id: 'ui' })), { bus, input, settings } = ctx, stack = [], layer = h('div', { class: 'screens' }), black = h('div', { class: 'fade off' }), bars = h('div', { class: 'bars' }, h('i'), h('i'));
  const ui = {
    ctx, root, w: innerWidth, h: innerHeight, stars: 0, filters: {}, waypoint: null, gps: { line: null, goal: null, user: false }, nearCar: null, touch: !!settings.isTouch, device: settings.isTouch ? 'touch' : 'kb', driving: false,
    font: '"PingFang SC","HarmonyOS Sans SC","MiSans","Noto Sans SC","Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei",sans-serif', numFont: '"DIN Condensed","DIN Alternate","Avenir Next Condensed","Bahnschrift SemiCondensed","Roboto Condensed","sans-serif-condensed","Liberation Sans Narrow","Arial Narrow",sans-serif',
  };
  if (ui.touch) input.device = 'touch';
  const SOUND = { move: 'ui_move', ok: 'ui_ok', back: 'ui_back', open: 'ui_open', tip: 'ui_tip' }; ui.sound = (n) => ctx.audio?.play?.(SOUND[n] || n);

  // ── player pose, reused object ──
  const P = { x: 0, y: 0, z: 0, yaw: 0, camYaw: 0, speed: 0, vehicle: null }, F = new ctx.THREE.Vector3();
  function readPose() { const pl = ctx.player, v = pl?.vehicle || null, dr = ctx.drones?.flying, s = dr?.pos || v?.pos || pl?.pos || ctx.focus; P.x = s.x; P.y = s.y || 0; P.z = s.z; P.yaw = dr ? dr.yaw : v ? v.yaw : pl?.yaw || 0; P.vehicle = v; P.speed = dr ? dr.speed : v ? v.speed ?? Math.hypot(v.vel?.x || 0, v.vel?.z || 0) : pl?.speed || 0; ctx.camera.getWorldDirection(F); P.camYaw = Math.atan2(F.x, F.z); ui.driving = !!v; return P; }
  ui.pose = () => P;

  // ── screens ──
  let after = null; ui.afterMenu = (f) => { after = f; };
  let resumeMode = null, inputWas = true, rearm = false, uiAt = -1e4;
  ui.topScreen = () => stack[stack.length - 1] || null;
  ui.open = (s) => {
    uiAt = performance.now();
    s.focus0 = document.activeElement; if (!stack.length) { inputWas = rearm ? inputWas : input.enabled; rearm = false; input.unlockPointer?.(); touch.releaseAll(); }
    if (s.pause && ctx.state.mode !== 'pause' && ctx.state.mode !== 'title') { resumeMode = ctx.state.mode; ctx.state.mode = 'pause'; }
    input.enabled = false; stack.push(s); s.el.classList.remove('leave'); layer.append(s.el); toggle(root, 'menu', true); s.opened?.(); nav.sync();
    const f = s.el.querySelector('[data-first]:not([disabled])') || s.el.querySelector('button:not([disabled])'); if (!s.nofocus) f?.focus({ preventScroll: true }); if (s.name !== 'title') ui.sound('open'); bus.emit('ui:open', { name: s.name }); return s;
  };
  ui.close = (s = ui.topScreen()) => {
    uiAt = performance.now();
    const i = stack.indexOf(s); if (i < 0) return; stack.splice(i, 1); s.onClose?.(); s.el.remove(); bus.emit('ui:close', { name: s.name });
    if (!stack.some((x) => x.pause) && resumeMode) { if (ctx.state.mode === 'pause') ctx.state.mode = resumeMode; resumeMode = null; }
    if (!stack.length) { toggle(root, 'menu', false); rearm = true; document.activeElement?.blur?.(); ctx.dom?.focus?.({ preventScroll: true }); if (!ui.touch && ui.device === 'kb' && ctx.state.mode === 'play') input.lockPointer?.(); }
    else { const t = ui.topScreen(); if (s.focus0 && t.el.contains(s.focus0)) s.focus0.focus({ preventScroll: true }); t.reopened?.(); }
  };
  ui.closeAll = () => { while (stack.length) ui.close(); };
  ui.back = (all) => { const s = ui.topScreen(); if (!s) return; ui.sound('back'); if (s.back) s.back(all); else ui.close(s); };
  const busyMode = () => ctx.state.mode !== 'play' && ctx.state.mode !== 'pause';
  ui.pause = () => { if (ctx.state.mode === 'title' || stack.some((s) => s.pause)) return; menus.pause(); }; ui.resume = () => { while (stack.length && ui.topScreen().name !== 'title') ui.close(); };
  ui.openMap = (at) => { if (stack.some((s) => s.name === 'map') || busyMode()) return; readPose(); bigmap.open(at); }; ui.openPhone = (page) => { if (stack.some((s) => s.name === 'phone') || busyMode()) return; readPose(); phone.open(page); }; ui.openPhoto = () => { if (stack.some((s) => s.name === 'photo') || busyMode()) return; readPose(); photo.open(); };

  // ── device ──
  ui.setDevice = (d) => { input.device = d; if (ui.device === d) return; ui.device = d; ui.touch = d === 'touch'; root.dataset.device = d; toggle(root, 'touchy', ui.touch); hud.relabel(); tutorial.relabel(); for (const s of stack) s.device?.(d); ui.resize(); };

  // ── save facade: tolerant of the exact names the save module settles on ──
  const S = () => ctx.save, call = (names, ...a) => { const s = S(); for (const n of names) if (typeof s?.[n] === 'function') return s[n](...a); };
  ui.save = {
    has() { try { const r = call(['has', 'exists', 'hasSave']); if (r !== undefined) return !!r; const g = call(['get']); return !!(g && (g.t || g.time || g.savedAt || g.started || g.done?.length || g.money)); } catch { return false; } },
    summary() { try { const r = call(['summary']); if (r) return typeof r === 'string' ? r : r.text || r.name || ''; } catch { /* none */ } return '接着上次的地方'; },
    exportCode() { try { return call(['exportCode', 'export', 'exportText', 'toCode']) || ''; } catch { return ''; } }, async importCode(c) { try { const r = await call(['importCode', 'import', 'importText', 'fromCode'], c); return !!r && r.ok !== false; } catch { return false; } },
  };
  ui.copyText = async (text, ta) => { try { await navigator.clipboard.writeText(text); return true; } catch { try { ta?.focus(); ta?.select(); return !!document.execCommand('copy'); } catch { return false; } } };

  // ── missions helpers ──
  ui.activeId = () => { const a = ctx.missions?.active; return a ? (typeof a === 'string' ? a : a.id) : null; };
  const listed = () => { try { return ctx.missions?.list?.() || []; } catch { return []; } };
  const find = (id) => listed().find((m) => m.id === id);
  ui.missionName = (a) => { if (!a) return ''; const id = typeof a === 'string' ? a : a.id; return (typeof a === 'object' && (a.name || a.title || a.def?.name || a.def?.title)) || find(id)?.name || find(id)?.title || ''; };
  ui.missionCount = () => { const l = listed().filter((m) => !m.gig && (!m.type || ['main', 'mission', 'story'].includes(m.type))); return l.filter((m) => m.done || m.state === 'done').length + ' / ' + (l.length || 8); };
  ui.abandon = () => { const M = ctx.missions; for (const n of ['abort', 'quit', 'cancel', 'abandon', 'stop']) if (typeof M?.[n] === 'function') return M[n](); bus.emit('mission:abandon', {}); };
  ui.startGame = (kind) => { ui.closeAll(); ctx.state.mode = 'play'; if (settings.isTouch || ui.touch) goFull(); if (kind === 'new') tutorial.reset(); bus.emit('game:start', { kind }); if (kind === 'new') ctx.missions?.newGame?.(); else if (kind === 'continue') ctx.missions?.continueGame?.(); else ctx.missions?.freeRoam?.(); };
  function goFull() { try { const p = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); p?.then?.(() => screen.orientation?.lock?.('landscape')?.catch?.(() => {}))?.catch?.(() => {}); } catch { /* refused */ } }
  ui.toTitle = () => { try { ctx.save?.commit?.(); } catch { /* storage refused */ } if (ui.activeId()) ui.abandon(); ui.closeAll(); ui.showTitle(); };
  ui.showTitle = () => { if (stack.some((s) => s.name === 'title')) return; ui.closeAll(); hud.clearSubs(); ctx.state.mode = 'title'; menus.title(); };

  // ── settings that take effect at once ──
  ui.settingChanged = (k, v) => {
    if (k === 'quality') { const name = PRESETS[v] ? v : autoTier(settings); if (ctx.pipeline?.setQuality) ctx.pipeline.setQuality(name); else Object.assign(ctx.quality, PRESETS[name], { name }); }
    if (k === 'fps') ctx.pacer?.retarget();
    if (k === 'hudScale') { scale(); hud.resize(); mini.resize(); } if (k === 'music' || k === 'sfx') ctx.audio?.setVolume?.(k, v); bus.emit('settings', { key: k, value: v });
  };
  const scale = () => { ui.zoom = (settings.hudScale || 1) * (ui.touch ? 1 : ui.h < 560 ? 0.74 : clamp(ui.h / 900, 1, 1.5)); setVar(root, '--hs', ui.zoom.toFixed(3)); };

  // ── public surface for other modules ──
  let fadeV = 0, fadeTo = 0, fadeRate = 0, fadeDone = null, wantBars = null;
  ui.fade = (to, secs = 0.5) => { fadeDone?.(); fadeDone = null; fadeTo = clamp(+to); if (secs <= 0 || Math.abs(fadeTo - fadeV) < 0.001) { fadeV = fadeTo; paintFade(); return Promise.resolve(); } fadeRate = Math.abs(fadeTo - fadeV) / secs; return new Promise((r) => { fadeDone = r; }); };
  const paintFade = () => { toggle(black, 'off', fadeV <= 0.002); black.style.opacity = fadeV.toFixed(3); };
  ui.letterbox = (on) => { wantBars = on; }; ui.subtitle = (who, text, dur) => hud.subtitle(who, text, dur); ui.choice = (q, o, x) => menus.choice(q, o, x); ui.confirm = (q, y, n) => menus.confirm(q, y, n); ui.closeChoice = () => { const s = stack.find((x) => x.name === 'choice'); if (s) ui.close(s); };
  ui.toast = (t, i, s) => hud.toast(t, i, s); ui.combo = (...a) => hud.addCombo(...a); ui.zone = (n, s) => hud.zoneCard(n, s); ui.card = (o) => { hud.dismiss(); return menus.comic(o); }; ui.result = (o) => menus.resultCard(o); ui.fail = (o) => menus.failCard(o); ui.missionCard = (o) => menus.missionCard(o); ui.busyCard = () => menus.busy();
  ui.setPrompt = (id, a, t, p) => hud.setPrompt(id, a, t, p); ui.clearPrompt = (id) => hud.setPrompt(id, null); ui.clearSubtitles = () => hud.clearSubs();
  ui.station = () => { const a = ctx.audio; return a?.station ?? a?.current ?? stationNow; }; let stationNow = -1;
  ui.setWaypoint = (x, z, label) => { ui.waypoint = ctx.state.waypoint = { x, z, label, kind: 'waypoint', big: true, goal: true, clamp: true }; replan = 0; bus.emit('waypoint', ui.waypoint); }; ui.clearWaypoint = () => { ui.waypoint = ctx.state.waypoint = null; replan = 0; bus.emit('waypoint', null); };
  ui.placeName = (x, z) => { const zn = zoneAt(x, z, ctx.mapq); let r = null; try { r = ctx.mapq?.nearestEdge?.(x, z); } catch { /* map not ready */ } const nm = r && r.dist < 22 ? ctx.MAP.roads?.[r.edge.road]?.name : ''; return zn && nm ? `${zn} · ${nm}` : zn || nm || '蛇口'; };

  // ── markers and patrols for both maps; rebuilt once per frame at most ──
  const marks = []; let markFrame = -1, goalMark = { x: 0, z: 0, kind: 'target', big: true, goal: true };
  const stops = (ctx.MAP.pois || []).filter((p) => p.kind === 'metro').map((p) => ({ x: p.x, z: p.z, kind: 'metro', label: p.name, bigOnly: true })).concat((ctx.MAP.stops || []).map((p) => ({ x: p.x, z: p.z, kind: 'stop', label: p.name, bigOnly: true }))).concat((ctx.food?.places || []).filter((q) => !q.P.fixed).map((q) => ({ x: q.serve.x, z: q.serve.z, kind: 'shop', label: q.P.name, bigOnly: true })));
  ui.markers = () => {
    if (markFrame === ctx.clock.frame && marks.length) return marks; markFrame = ctx.clock.frame; marks.length = 0; for (const m of stops) marks.push(m); for (const m of ctx.citypeople?.markers || []) marks.push(m); const o = ctx.missions?.objective?.target; let has = false;
    for (const m of ctx.missions?.markers || []) { if (typeof m.color === 'number') m.css ||= '#' + m.color.toString(16).padStart(6, '0'); if (m === o || (o && Math.abs(m.x - o.x) < 0.5 && Math.abs(m.z - o.z) < 0.5)) { has = true; if (m.hidden) continue; m.goal = true; m.big = true; } else if (m.goal) m.goal = false; marks.push(m); }
    if (o && !has) { goalMark.x = o.x; goalMark.z = o.z; goalMark.label = o.label; marks.push(goalMark); } if (ui.waypoint) marks.push(ui.waypoint); return marks;
  };
  const pat = []; ui.patrols = () => { const w = ctx.wanted, u = w?.units || w?.patrols; if (Array.isArray(u)) return u; pat.length = 0; for (const v of ctx.vehicles?.list || []) if (v.type === 'patrol' && v.driver === 'ai') pat.push(v); return pat; };

  // ── GPS ──
  let replan = 0, gx = 0, gz = 0;
  function gps(dt) {
    const o = ctx.missions?.objective?.target, t = ui.waypoint || o; ui.gps.goal = t && !t.hidden ? t : null; ui.gps.user = !!ui.waypoint; if (ui.waypoint && Math.hypot(ui.waypoint.x - P.x, ui.waypoint.z - P.z) < 14) { ui.clearWaypoint(); hud.toast('到了', 'pin'); return; }
    if (!t || t.water || P.vehicle?.isBoat || t.noRoute?.()) { ui.gps.line = null; return; } const d = Math.hypot(t.x - P.x, t.z - P.z); if (d < 25) { ui.gps.line = null; return; } let L = ui.gps.line, off = 1e9, at = 0;
    if (L) { for (let i = 1; i < Math.min(L.length, 14); i++) { const [ax, az] = L[i - 1], ux = L[i][0] - ax, uz = L[i][1] - az, k = clamp(((P.x - ax) * ux + (P.z - az) * uz) / (ux * ux + uz * uz || 1)), q = Math.hypot(P.x - ax - ux * k, P.z - az - uz * k); if (q < off) { off = q; at = i; } } if (off < 26) { if (at > 1) L.splice(0, at - 1); L[0][0] = P.x; L[0][1] = P.z; } }
    replan -= dt; if (((!L || off >= 26) && replan <= 0) || Math.hypot(t.x - gx, t.z - gz) > 18 && replan <= 0) { replan = 1.2; gx = t.x; gz = t.z; try { const r = t.path?.() || ctx.missions?.places?.route?.(P, t) || ctx.mapq?.route?.(P.x, P.z, t.x, t.z); ui.gps.line = r?.length ? [[P.x, P.z], ...r.map((p) => [p[0], p[1]]), [t.x, t.z]] : null; } catch { ui.gps.line = null; } }
  }

  // ── slow scan: zone, road name, nearby car ──
  let slow = 0, zoneNow = '', zoneFor = 0, zonePend = '', zoneSeen = new Map(), external = false;
  function scan(dt) {
    slow -= dt; if (slow > 0) return; slow = 0.3; let e = null; try { e = ctx.mapq?.nearestEdge?.(P.x, P.z); } catch { /* map not ready */ } hud.setRoad(ctx.metro?.placeName || (e && !ctx.player?.mount && e.dist < (P.vehicle ? 16 : 14) ? ctx.MAP.roads?.[e.edge.road]?.name : '')); if (ctx.metro?.inside) { hud.setPrompt('car', null); ui.nearCar = null; return; }
    const zn = zoneAt(P.x, P.z, ctx.mapq); if (zn !== zonePend) { zonePend = zn; zoneFor = 0; } else zoneFor += 0.3; if (zn && zn !== zoneNow && zoneFor > 1.1) { zoneNow = zn; if (!external && ctx.clock.t - (zoneSeen.get(zn) ?? -999) > 150) { zoneSeen.set(zn, ctx.clock.t); showZone(zn); } }
    ui.nearCar = null; if (!P.vehicle && !ctx.player?.mount && !ctx.drones?.flying) { let c = null; try { c = ctx.player && 'nearCar' in ctx.player ? ctx.player.nearCar : ctx.vehicles?.nearest?.(P.x, P.z, 5.5, (v) => v.seats?.length); } catch { /* not ready */ } if (c && !c.wrecked) ui.nearCar = c; }
    const inService = ui.nearCar?.service && ui.nearCar.openT > 0.5;   // doors open for passengers: F still works, but nobody is told to steal it
    hud.setPrompt('car', ui.nearCar && !inService ? 'enter' : null, ui.nearCar ? (ui.nearCar.isBoat ? '上船' : ui.nearCar.isBike ? '骑上去' : ui.nearCar.service ? '开走' : '上车') + (ui.nearCar.spec?.name ? ' ' + ui.nearCar.spec.name : '') : '', 0);
  }
  const PART = ['深夜', '凌晨', '清晨', '上午', '中午', '下午', '傍晚', '夜里'], part = (t) => PART[t < 3 ? 0 : t < 5.5 ? 1 : t < 8 ? 2 : t < 11.5 ? 3 : t < 13.5 ? 4 : t < 17 ? 5 : t < 19.5 ? 6 : 7]; const showZone = (n) => hud.zoneCard(n, part(ctx.tod) + (ctx.weather.rain > 0.25 ? '，下着雨' : ''));

  // ── build ──
  const art = createMapArt(ctx.MAP), nav = createNav(ui), hud = createHud(ctx, ui), menus = createMenus(ctx, ui), mini = createMinimap(ctx, ui, art, hud.mapCanvas), bigmap = createBigMap(ctx, ui, art), phone = createPhone(ctx, ui), photo = createPhoto(ctx, ui), touch = createTouch(ctx, ui), tutorial = createTutorial(ctx, ui, hud.tut), stats = createStats(ctx);
  ui.registerApp = (app) => phone.register(app); Object.assign(ui, { hud, menus, phone, bigmap, photo, touchPad: touch, tutorial, art }); art.overview('night'); root.classList.add('ui-root'); root.dataset.device = ui.device; toggle(root, 'touchy', ui.touch); root.append(bars, hud.root, touch.root, menus.layer, hud.stage, black, layer); scale();
  ui.resize = () => { ui.w = innerWidth; ui.h = innerHeight; toggle(root, 'portrait', ui.h > ui.w); toggle(root, 'short', ui.h < 560); scale(); hud.resize(); mini.resize(); for (const s of stack) s.resize?.(); };

  // ── bus ──
  bus.on('toast', (e) => { if (e.big) hud.bigCount(e.text); else hud.toast(e.text, e.icon, e.secs); }); bus.on('subtitle', (e) => hud.subtitle(e.who, e.text, e.dur, { minor: true })); ui.subtitleFromBus = false;
  bus.on('phone:message', (e) => { hud.toast(`${e.who}发来一条消息`, 'phone'); }); bus.on('sign', (e) => hud.sign(e)); bus.on('credits:start', (e) => hud.crawl(e.lines || []));
  bus.on('money', (e) => hud.addMoney(e)); bus.on('wanted', (e) => { ui.stars = e.level || 0; }); bus.on('zone', (e) => { external = true; zoneNow = e.name; showZone(e.name); });
  bus.on('radio', (e) => { const i = e.station, s = typeof i === 'object' ? i : ctx.audio?.stations?.[i]; stationNow = typeof i === 'number' ? i : ctx.audio?.stations?.indexOf?.(i) ?? -1; if (ctx.state.mode === 'play') hud.radioCard(s ? { ...s, track: e.track, dj: e.dj } : {}); });
  bus.on('near:miss', (e) => hud.addCombo('near', 40 + (e.speed || 0) * 2)); bus.on('drift', (e) => { if (!e.live && e.score > 60) hud.addCombo('drift', e.score); }); bus.on('air', (e) => { if (e.time > 0.55) hud.addCombo('air', e.time * 150, e.time.toFixed(1) + ' 秒'); }); let smashN = 0, smashT = 0; bus.on('prop:break', () => { if (!P.vehicle) return; smashN = ctx.clock.t - smashT < 2.4 ? smashN + 1 : 1; smashT = ctx.clock.t; if (smashN > 1) hud.addCombo('smash', 15, '×' + smashN); });
  bus.on('mission:start', (e) => { hud.dismiss(); menus.missionCard({ ...find(e.id), ...e }); }); bus.on('mission:win', (e) => { hud.dismiss(); menus.resultCard({ ...find(e.id), ...e }); }); bus.on('mission:fail', (e) => { if (!e.silent && !stack.some((s) => s.name === 'fail')) menus.failCard({ ...find(e.id), ...e }); });
  let lastCard = '', lastCardT = -9; for (const [ev, kind] of [['busted', 'busted'], ['wanted:busted', 'busted'], ['wasted', 'down'], ['sunk', 'sunk'], ['wrecked', 'wrecked'], ['wanted:escaped', 'escaped']]) bus.on(ev, (e) => { if (lastCard === kind && ctx.clock.t - lastCardT < 3) return; lastCard = kind; lastCardT = ctx.clock.t; ui.card({ kind, title: e?.title, sub: e?.sub }); });
  // Esc leaves pointer lock without a key event, so losing the lock while playing means "pause"; changes caused by our own menus are ignored.
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { if (stack.length) input.unlockPointer?.(); return; } if (stack.length || performance.now() - uiAt < 600 || ctx.food?.play?.game) return; if (ctx.state.mode === 'play' && document.hasFocus()) ui.pause(); });

  // ── frame ──
  let barsV = false, rotTold = false, cost = 0;
  ui.update = (dt, rawDt = dt) => {
    const t0 = performance.now(), mode = ctx.state.mode; if (!stack.length && input.device !== ui.device) ui.setDevice(input.device); readPose(); if (ctx.wanted?.level !== undefined) ui.stars = ctx.wanted.level; nav.pad(rawDt);
    if (rearm && !stack.length) { const gp = ui.device === 'pad' && [...(navigator.getGamepads?.() || [])].find(Boolean); if (!gp || !gp.buttons.some((b) => b.pressed)) { rearm = false; input.enabled = inputWas; const f = after; after = null; f?.(); } }
    if (!stack.length && !rearm) { if (input.pressed('pause') && mode !== 'title') ui.pause(); else if (mode === 'play') { if (input.pressed('map')) ui.openMap(); else if (input.pressed('phone')) ui.openPhone(); } }
    const live = mode === 'play' && !stack.length, showHud = mode === 'play' || (mode === 'pause' && stack.every((s) => ['choice', 'fail'].includes(s.name))); toggle(hud.root, 'hide', !showHud); toggle(hud.stage, 'hide', mode === 'title' || mode === 'pause' && !showHud);
    if (showHud) { const mp = ctx.missions?.prompt; hud.setPrompt('mission', mp ? mp.key || mp.action || 'interact' : null, mp?.text, 5); const pp = ctx.player?.prompt; hud.setPrompt('player', pp ? pp.key || pp.action || 'interact' : null, pp?.text, 2); if (live) { gps(dt); scan(dt); tutorial.update(dt, P); stats.update(dt, P); } hud.update(dt, rawDt, P, ctx.missions?.objective); mini.draw(rawDt); }
    if (mode !== 'pause') { hud.updateSubs(rawDt); menus.update(rawDt); } touch.update(live, P); bigmap.update(rawDt); photo.update(rawDt); if (ui.topScreen()?.name === 'phone') phone.update();
    if (fadeV !== fadeTo) { const s = fadeRate * rawDt; fadeV = Math.abs(fadeTo - fadeV) <= s ? fadeTo : fadeV + Math.sign(fadeTo - fadeV) * s; paintFade(); if (fadeV === fadeTo) { const f = fadeDone; fadeDone = null; f?.(); } }
    const b = wantBars ?? (mode === 'cutscene' || mode === 'play' && !!ctx.missions?.scene); if (b !== barsV) { barsV = b; toggle(bars, 'on', b); toggle(root, 'boxed', b); }
    if (live && ui.touch && ui.h > ui.w && !rotTold) { rotTold = true; hud.toast('横过来玩更爽，竖着也行', 'rotate', 5); }
    cost = cost * 0.95 + (performance.now() - t0) * 0.05; ctx.perf.uiMs = cost;
  };
  toggle(hud.root, 'hide', true); ui.resize(); return ui;
}
