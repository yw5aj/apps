// 慢慢号 at work: timetable, tickets, walking about on a moving deck, the guide, photo stops, dolphins, and coming home.
import { THREE, sin, cos, PI, hypot, atan2, min, max, abs, floor, Geo, M, mat, Signs, mesh, PAT, vary, el } from './seaside_kit.js';
import { BOAT, SPOTS, buildBoat, floorAt, onBoard, resolve, rayBoxes, half } from './seaside_boat_model.js';
import { BERTH, GATE, KIOSK, Q, quay, LEN, STOPS, SAILINGS, PRICE, nextSailing, clock, createHelm, speedAt } from './seaside_route.js';
import { GUIDE, LINES, TALK, CHATTER, dirWord } from './seaside_guide.js';
import { createDolphins } from './seaside_dolphins.js';
import { bench, planter } from '../world/landmarks/furniture.js';
const wrap = (a) => atan2(sin(a), cos(a)), damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);

export function createBoatTrip(K, zones, sea, P) {
  const { ctx, rng } = K, B = buildBoat(K), helm = createHelm(), dol = createDolphins(K), pose = { x: BERTH.x, y: -1.6, z: BERTH.z, yaw: BERTH.yaw, p: 0, r: 0 }, old = { ...pose }, L = { x: 0, y: 0, z: 0 }, W = { x: 0, y: 0, z: 0 }; K.group.add(B.group);
  const T = { helm, pose, model: B, dolphins: dol, ticket: null, kind: 'day', aboard: false, riding: false, plank: 1, cards: 0, said: new Set(), count: 0, log: [], hold: 0, photo: null, dist: 0, sat: null };
  let prevTod = ctx.tod, gapT = 0, people = [], guide = null, captain = null, crew = null, quayFolk = [], boardT = 0, look = null, lookP = new THREE.Vector3(), dolAt = 0, chug = 0, slap = 0, baseTod = null, welcomed = 0, lastPhoto = 0, busyAsk = false, wakeT = 0, clockKeep = null, blown = 0, quiet = 0, murmurT = 0, chat = floor(rng() * 14), dolShot = false;

  // ───────────────────────────── geometry of a moving floor ─────────────────────────────
  const toLocal = (x, z, q = pose, o = L) => { const s = sin(q.yaw), c = cos(q.yaw), dx = x - q.x, dz = z - q.z; o.x = dx * c - dz * s; o.z = dx * s + dz * c; return o; }, toWorld = (x, z, q = pose, o = W) => { const s = sin(q.yaw), c = cos(q.yaw); o.x = q.x + x * c + z * s; o.z = q.z - x * s + z * c; return o; };
  const lift = (x, z, q = pose) => q.y + x * q.r - z * q.p;                                // height of the boat's y = 0 plane at a local point
  const near = (x, z, r = 17) => abs(x - pose.x) < r && abs(z - pose.z) < r;
  T.standHeight = (x, z, yHint = 1e3) => { if (!near(x, z)) return -Infinity; const q = toLocal(x, z), l = lift(q.x, q.z), f = floorAt(q.x, q.z, yHint - l, T.plank > 0.6); return f === null ? -Infinity : f + l; };
  /** Keep a walker inside rails and out of walls. pos: world Vector3, vel optional. */
  T.resolve = (pos, vel, r = 0.29) => { if (!near(pos.x, pos.z)) return false; const q = toLocal(pos.x, pos.z), l = lift(q.x, q.z), y = pos.y - l; if (y < 1.2 || !(onBoard(q.x, q.z) || (T.plank > 0.6 && q.z > BOAT.gate[0] && q.z < BOAT.gate[1] && q.x > -5.2 && q.x < 0))) return false; const a = q.x, b = q.z; q.y = y; if (!resolve(q, r, T.plank > 0.6)) return true; const w = toWorld(q.x, q.z); pos.x = w.x; pos.z = w.z; if (vel) { const s = sin(pose.yaw), c = cos(pose.yaw), nx = q.x - a, nz = q.z - b, n = hypot(nx, nz); if (n > 1e-5) { const wx = (nx * c + nz * s) / n, wz = (-nx * s + nz * c) / n, vn = vel.x * wx + vel.z * wz; if (vn < 0) { vel.x -= wx * vn; vel.z -= wz * vn; } } } return true; };
  const ra = { x: 0, y: 0, z: 0 }, rb = { x: 0, y: 0, z: 0 };
  T.ray = (a, bx, by, bz) => { if (!T.aboard && !near(a.x, a.z, 24)) return null; let q = toLocal(a.x, a.z); ra.x = q.x; ra.z = q.z; ra.y = a.y - lift(q.x, q.z); q = toLocal(bx, bz); rb.x = q.x; rb.z = q.z; rb.y = by - lift(q.x, q.z); const t = rayBoxes(ra, rb); return t < 1 ? t : null; };
  T.localOf = (x, z) => ({ ...toLocal(x, z) });

  // ───────────────────────────── the quay: ticket kiosk, gate, benches ─────────────────────────────
  const quayside = zones.add({ name: 'terminal', x: -52, z: 690, size: 30, r: [150, 200, 260, 320][K.tier], build: buildQuay, enter() { quayG.visible = true; staffQuay(); }, leave() { quayG.visible = false; for (const c of quayFolk) K.drop(c); quayFolk = []; kioskMan = null; }, update(dt, d) { const live = d < 80; for (const c of quayFolk) if (live) c.update(dt); fineQ.visible = d < 110; } });
  let quayG = null, fineQ = null, leafs = [], kioskMan = null, boardTex = null, gateId = null, boardKey = '';
  function* buildQuay() {
    quayG = new THREE.Group(); quayG.name = 'boat-quay'; K.group.add(quayG); const C = ctx.colliders, y0 = 0.15, lights = [], g = new Geo(lights), f = new Geo(lights), S = new Signs(1024, 512), teal = mat('#0e6f74', 0.4), org = mat('#e8672c', 0.5), cream = mat('#f3ead6', 0.55), wood = mat('#b08a5e', 0.65, 0, 0, PAT.planks, 0.5);
    yield;
    const at = (p, yaw, fn) => { const F = (x, z) => [p.x + x * cos(yaw) + z * sin(yaw), p.z - x * sin(yaw) + z * cos(yaw)]; F.m = new THREE.Matrix4().makeRotationY(yaw).setPosition(p.x, y0, p.z); for (const q of [g, f]) q.setFrame({ m: F.m }); fn(F, F.m); };
    yield;
    at(KIOSK, KIOSK.yaw, (F, m) => { // the ticket kiosk: a little boat-shaped booth
      lights.push({ p: [...F(0, 0.4).slice(0, 1), 2.3, F(0, 0.4)[1]], c: [1, 0.8, 0.52], r: 4 }, { p: [F(0, 2.2)[0], 2.4, F(0, 2.2)[1]], c: [1, 0.8, 0.52], r: 5 }); const w = 3.3, d = 2.2; g.box(0, 0, 0, w, 1.02, d, teal); g.box(0, 1.02, 0.32, w + 0.24, 0.07, d + 0.1, wood); g.box(0, 0.04, d / 2 + 0.02, w - 0.2, 0.1, 0.03, org); for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) for (const z of [-d / 2 + 0.06, d / 2 - 0.06]) g.box(x, 1.05, z, 0.11, 1.35, 0.11, cream); g.box(0, 1.05, -d / 2 + 0.05, w, 1.35, 0.08, cream); g.box(-w / 2 + 0.05, 1.05, -0.35, 0.06, 1.35, 1.35, cream); g.box(w / 2 - 0.05, 1.05, -0.35, 0.06, 1.35, 1.35, cream);
      g.grid(10, 8, (u, v) => { const x = (u - 0.5) * (w + 0.9), z = (v - 0.5) * (d + 1.3) + 0.15; return [x, 2.45 + 0.42 * (1 - (2 * u - 1) ** 2) + 0.1 * v, z]; }, (u, v) => (Math.floor(u * 10) % 2 ? cream : org), { inside: true }); g.grid(10, 2, (u, v) => { const x = (u - 0.5) * (w + 0.9), z = (v - 0.5) * (d + 1.3) + 0.15; return [x, 2.39 + 0.42 * (1 - (2 * u - 1) ** 2) + 0.1 * v, z]; }, vary(cream, { k: 0.75 })); f.box(-0.9, 1.09, 0.7, 0.34, 0.26, 0.05, M.dark, { pitch: -0.25 }); f.box(0.85, 1.09, 0.78, 0.4, 0.16, 0.26, org); for (let i = 0; i < 5; i++) f.box(0.7 + i * 0.07, 1.25, 0.78, 0.045, 0.1, 0.2, [cream, teal, cream, org, teal][i]); f.box(0, 2.28, 0.55, 1.6, 0.05, 0.12, M.warm); for (const s of [-1, 1]) f.cyl(s * 1.35, 1.09, 0.95, 0.1, 0.13, 0.2, 9, M.cream);
      S.put(S.text('湾区慢船 · 售票', { h: 88, fg: '#fff6dc', bg: '#0b4f55', weight: 900, space: 0.1, padX: 0.9 }), 0, 2.36 + y0 * 0, d / 2 + 0.72, 0, 3.4, 0.5, { em: 1, day: 0.12, m }); C?.addBox(...F(0, 0), w / 2 + 0.05, d / 2 + 0.05, KIOSK.yaw, { h: 8, y0: -1, tag: 'kiosk' }); });
    yield;
    { const [x, z] = quay(32.5, -11.2); at({ x, z }, KIOSK.yaw, (F, m) => { for (const s of [-1, 1]) g.box(s * 1.32, 0, 0, 0.12, 2.75, 0.12, teal); g.box(0, 0.95, 0, 2.7, 1.8, 0.1, teal); const cv = S.tile('time', 512, 340, (c, w, h) => { c.fillStyle = '#0b3f4b'; c.fillRect(0, 0, w, h); }); boardTex = { cv, S }; S.put(cv, 0, 1.86, 0.07, 0, 2.5, 1.66, { em: 0.85, day: 0.3, m }); C?.addBox(...F(0, 0), 1.4, 0.12, KIOSK.yaw, { h: 6, y0: -1, tag: 'sign' }); }); }
    yield;
    at(GATE, GATE.yaw, (F, m) => { // the gate by the gangway: arch, two leaves, rope line
      lights.push({ p: [F(0, 1)[0], 2.6, F(0, 1)[1]], c: [1, 0.84, 0.6], r: 5 }); for (const s of [-1, 1]) { g.box(s * 1.25, 0, 0, 0.26, 2.7, 0.3, cream); g.box(s * 1.25, 0, 0.16, 0.18, 2.6, 0.03, org); C?.addBox(...F(s * 1.25, 0), 0.16, 0.18, GATE.yaw, { h: 6, y0: -1, tag: 'post' }); } g.box(0, 2.55, 0, 3.1, 0.62, 0.26, teal); for (const r of [0, PI]) S.put(S.text('登船口 · 慢慢号', { h: 80, fg: '#fff6dc', weight: 900, space: 0.12 }), 0, 2.86, r ? -0.15 : 0.15, r, 2.7, 0.46, { em: 1, day: 0.15, m });
      for (const s of [-1, 1]) { let px = s * 1.4; for (let i = 1; i <= 4; i++) { const x = s * (1.4 + i * 1.5); f.cyl(x, 0, 0, 0.16, 0.16, 0.03, 10, M.brass); f.cyl(x, 0, 0, 0.025, 0.025, 0.95, 7, M.brass); f.cyl(x, 0.95, 0, 0.05, 0.03, 0.06, 8, M.brass); const Pn = []; for (let k = 0; k <= 6; k++) { const t = k / 6; Pn.push([px + (x - px) * t, 0.88 - 0.22 * 4 * t * (1 - t) * 0.9, 0]); } f.pipe(Pn, 0.022, mat('#8a2f24', 0.9), 5); px = x; } C?.addBox(...F(s * 4.4, 0), 3, 0.06, GATE.yaw, { h: 1.1, y0: 0, tag: 'rope' }); } });
    yield;
    for (const s of [40, 45]) { const [x, z] = quay(s, -8.6); at({ x, z }, atan2(Q.nx, Q.nz), (F) => { bench(f, 0, 0, 0, 0, 1.9); C?.addBox(...F(0, 0), 0.95, 0.25, atan2(Q.nx, Q.nz), { h: 0.8, y0: 0, tag: 'bench' }); planter(f, 1.9, 0, 0, 0.7, 0.7, 0.5, M.offWhite); }); }
    yield;
    const id = { m: new THREE.Matrix4() }; for (const q of [g, f]) q.setFrame(id); const a = mesh(g.build(), K.mats.solid, { name: 'quay-body' }); fineQ = mesh(f.build(), K.mats.solid, { name: 'quay-fine', cast: false }); quayG.add(a, fineQ); paintBoard(); const sm = S.material(); boardTex.mat = sm; const sg = mesh(S.take(), sm, { name: 'quay-sign', cast: false }); quayG.add(sg);
    yield;
    for (const s of [-1, 1]) { const lg = new Geo(); lg.rail([[0, 0, 0], [-s * 1.08, 0, 0]], { h: 1.0, bars: 4, r: 0.022, s: M.steel, top: org, step: 0.5 }); const l = mesh(lg.build(), K.mats.solid, { cast: false, name: 'quay-gate' }), k = cos(GATE.yaw), q = sin(GATE.yaw); l.position.set(GATE.x + s * 1.1 * k, y0, GATE.z - s * 1.1 * q); l.rotation.y = GATE.yaw; l.userData.s = s; quayG.add(l); leafs.push(l); }
    shutGate(true); for (const [x, z, r] of [[KIOSK.x, KIOSK.z, 9], [GATE.x, GATE.z, 9]]) ctx.sky?.addGlow?.(x, z, r, '#ffcf96', 0.9);
  }
  function shutGate(on) { if (on && gateId === null && ctx.colliders) gateId = ctx.colliders.addBox(GATE.x, GATE.z, 1.15, 0.08, GATE.yaw, { h: 1.6, y0: -0.5, tag: 'gate' }); else if (!on && gateId !== null) { ctx.colliders.remove(gateId); gateId = null; } }
  function paintBoard() {
    if (!boardTex) return; const n = nextSailing(ctx.tod), key = n.t + '|' + helm.phase + '|' + (T.closed || ''); if (key === boardKey) return; boardKey = key; const { S, cv } = boardTex, c = S.g; c.save(); c.translate(cv.u0 * S.w, (1 - cv.v1) * S.h); c.fillStyle = '#0b3f4b'; c.fillRect(0, 0, cv.w, cv.h); c.fillStyle = '#ffd27a'; c.font = '900 34px "PingFang SC","Noto Sans CJK SC",sans-serif'; c.fillText('慢慢号  今日船班', 20, 44); c.font = '600 22px "PingFang SC","Noto Sans CJK SC",sans-serif';
    SAILINGS.forEach((s, i) => { const x = 20 + (i % 2) * 244, y = 88 + (i >> 1) * 40, on = s.t === n.t; c.fillStyle = on ? '#7dffb0' : '#e8f4ee'; c.fillText(`${clock(s.t)}  ${s.label}`, x, y); c.fillStyle = 'rgba(232,244,238,.6)'; c.fillText('¥' + PRICE[s.kind], x + 168, y); }); c.fillStyle = '#ffb48f'; c.fillText(T.closed || (helm.phase === 'dock' ? '船在码头。下一班 ' + clock(n.t) : '船在海上，约 5 分钟一圈'), 20, 322); c.restore(); if (S.tex) S.tex.needsUpdate = true;
  }
  function staffQuay() {
    kioskMan = K.person({ role: 'vendor', seed: 31, x: KIOSK.x - sin(KIOSK.yaw) * 0.25, z: KIOSK.z - cos(KIOSK.yaw) * 0.25, y: 0.15, yaw: KIOSK.yaw, anim: 'idle' }); if (kioskMan) quayFolk.push(kioskMan); const n = [0, 2, 3, 4][K.tier];
    for (let i = 0; i < n; i++) { const [x, z] = i < 2 ? quay(40 + i * 5, -8.45) : quay(47 + i * 1.1, -4 - (i % 2) * 0.8), sit = i < 2, c = K.person({ role: ['tourist', 'parent', 'expat', 'student'][i], seed: 400 + i, x, z, y: 0.15, yaw: sit ? atan2(Q.nx, Q.nz) : GATE.yaw + 0.4 * i, anim: sit ? 'sit' : 'idle', prop: i % 2 ? 'phone' : i ? null : 'cup' }); if (c) quayFolk.push(c); }
  }

  // ───────────────────────────── people on board ─────────────────────────────
  const ORDER = (() => { const u = SPOTS.seatsUp.map((s, i) => ({ up: 1, ...s, i })), m = SPOTS.seatsMain.map((s, i) => ({ ...s, i })), r = SPOTS.rail.map((s) => ({ ...s, rail: 1 })); return [u[2], r[0], u[5], r[2], m[2], r[3], u[8], r[4], u[7], m[5], r[1], u[0], r[5], m[0], r[8], u[4], r[9]]; })();
  function crewUp(full) {
    if (guide || !full) return; const put = (o) => K.person({ parent: B.group, ...o }); guide = put({ role: 'office', seed: 12, ...SPOTS.guide, prop: 'megaphone' }); if (guide) { guide.setPalette?.({ top: '#e8672c', top2: '#fff6dc', bottom: '#0b4f55' }); guide.priority = true; } captain = put({ role: 'sailor', seed: 5, ...SPOTS.captain, anim: 'idle' }); crew = put({ role: 'sailor', seed: 9, ...SPOTS.crew, anim: 'idle' });
    const n = min(ORDER.length, [4, 7, 12, 15][K.tier]), roles = ['tourist', 'parent', 'kid', 'expat', 'grandparent', 'student', 'youth', 'grandparent', 'tourist', 'office', 'youth', 'tourist', 'kid', 'parent', 'expat', 'student', 'tourist'];
    for (let i = 0; i < n; i++) { const s = ORDER[i], seat = !s.rail, side = i % 2 ? 0.42 : -0.42; const c = put({ role: roles[i], seed: 700 + i * 13, x: s.x + (seat ? side : 0), y: s.y, z: s.z + (seat ? 0.02 : 0), yaw: s.yaw, seatH: seat && !s.up ? 0.52 : undefined, anim: seat ? 'sit' : i % 3 ? 'lean' : 'idle' }); if (!c) break; c.spot = s; c.seatSide = side; c.phoneT = rng() * 9; people.push(c); }
  }
  function crewDown() { for (const c of [guide, captain, crew, ...people]) if (c) K.drop(c); guide = captain = crew = null; people = []; }
  function folk(dt, d) {
    if (d > 95) return; const watch = dol.active ? { x: dol.cx, y: 0, z: dol.cz } : look; captain?.update(dt); crew?.update(dt); if (guide) { guide.headLook(watch ? lookP.set(watch.x, watch.y ?? 5, watch.z) : ctx.player.pos); guide.setOverlay(watch ? 'point' : 'megaphone'); if (watch) { const w = atan2(watch.x - pose.x, watch.z - pose.z) - pose.yaw; guide.group.rotation.y += wrap(w - guide.group.rotation.y) * min(1, dt * 3); } else guide.group.rotation.y += wrap(PI - guide.group.rotation.y) * min(1, dt * 2); guide.update(dt); }
    for (const c of people) { c.phoneT -= dt; if (c.phoneT < 0) { c.phoneT = 6 + rng() * 12; const show = dol.active || T.photo || rng() < 0.45; c.setProp(show ? 'phone' : null, false); c.setOverlay(show ? (dol.active || T.photo ? 'film' : 'text') : null); if (c.spot.rail && c.animName !== 'lean') c.setAnim(show ? 'idle' : 'lean', 0); } c.headLook(watch && !(c.prop && c.anim.over === 'text') ? lookP.set(watch.x, watch.y ?? 3, watch.z) : null); c.update(dt); }
  }

  // ───────────────────────────── tickets and departures ─────────────────────────────
  const closed = () => (ctx.seasons?.mode === 'typhoon' && ctx.seasons.phase !== 'white' ? '台风天停航' : (ctx.seasons?.swell || 0) > 0.55 ? '浪大，停航' : (ctx.weather?.rain || 0) > 0.92 ? '暴雨，暂停登船' : '');
  async function buy() {
    if (busyAsk) return; busyAsk = true; try {
      const why = closed(); if (why) { K.say('售票员', `${why}。改天来，票给您留着。`, { soft: false, by: kioskMan }); return; } if (ctx.wanted?.level > 0) { K.say('售票员', '后面那几位巡防队的是跟你一起的吗？处理完再来。', { soft: false, by: kioskMan }); return; }
      const a = nextSailing(ctx.tod), opts = [{ ...a, name: `下一班 ${clock(a.t)}（${a.label}）` }]; for (const k of ['gold', 'blue', 'day', 'night']) { if (k === a.kind || opts.length > 3) continue; const s = nextSailing(ctx.tod, k); opts.push({ ...s, name: `${{ gold: '黄金时刻', blue: '蓝调时刻', day: '白天的海', night: '夜航' }[k]} ${clock(s.t)}` }); }
      const i = await (ctx.ui?.choice?.('慢慢号环湾一圈，五分多钟。坐哪一班？', [...opts.map((o, n) => ({ text: o.name, hint: `¥${PRICE[o.kind]}${o.wait > 0.3 ? ' · 在候船处等' : ''}`, value: n })), { text: '先不坐', value: -1 }], { who: '售票员', cancel: opts.length }) ?? 0); if (i < 0) return; const o = opts[i], cost = PRICE[o.kind];
      if ((ctx.state.money || 0) < cost) { K.say('售票员', `还差一点。${cost} 块，海景不打折。`, { soft: false, by: kioskMan }); return; } await T.board(o, cost);
    } finally { busyAsk = false; }
  }
  /** Sell a ticket for a sailing and make sure the boat is at the quay for it. */
  T.board = async (o, cost = 0) => {
    if (cost) K.pay(-cost, '船票'); T.ticket = { kind: o.kind, t: o.t }; T.kind = o.kind; const jump = o.wait > 0.12, away = helm.phase !== 'dock';
    if (jump || away) { await ctx.ui?.fade?.(1, 0.5); if (jump) ctx.tod = (o.t - 0.06 + 24) % 24; prevTod = ctx.tod; helm.berth(); dol.stop(); place(0); T.plank = 1; await ctx.ui?.fade?.(0, 0.7); } K.sfx('gate'); K.say('售票员', jump ? '船到了。登船口在前面，慢慢走，船等你。' : '好了。登船口就在前面，慢慢走，船等你。', { soft: false, by: kioskMan }); shutGate(false); T.held = true;
  };
  function depart(withPlayer) {
    if (helm.phase !== 'dock') return; T.riding = !!withPlayer; T.kind = T.ticket?.kind || nextSailing(ctx.tod - 0.3).kind; helm.go(); T.held = false; shutGate(true); T.said.clear(); T.count = 0; T.log.length = 0; dolAt = withPlayer && (rng() < 0.45 || (sea.data.trips || 0) % 3 === 2) ? 1250 + rng() * 1100 : 0; K.sfx('ferry_horn', { x: pose.x, z: pose.z, vol: 0.7 }); gapT = 2.5; welcomed = 0; quiet = 0; T.photos = 0;
    if (withPlayer) hire();
  }
  function hire() {
    { T.riding = true; clockKeep = clockKeep ?? ctx.todSpeed; ctx.todSpeed = clockKeep * ({ gold: 0.22, blue: 0.13 }[T.kind] || 0.3); ctx.state.transit = { kind: 'boat', line: '慢慢号', next: '环湾' }; ctx.bus.emit('zone', { name: '慢慢号' }); }
  }
  function arrive() {
    if (T.riding) { const d = sea.data; d.trips = (d.trips || 0) + 1; sea.save(); ctx.bus.emit('seaside:trip', { kind: T.kind, photos: T.photos, dolphins: T.metDolphins }); K.say(GUIDE, T.kind === 'gold' ? TALK.byeGold : TALK.bye[d.trips % 2], { soft: false, by: guide }); } restoreClock(); T.riding = false; T.ticket = null; ctx.state.transit = null; shutGate(false); T.open = 14;
  }
  function restoreClock() { if (clockKeep !== null) { ctx.todSpeed = clockKeep; clockKeep = null; } }
  /** Fade straight to the berth. */
  T.skip = async () => { if (!T.riding || T.skipping || helm.phase === 'dock') return; T.skipping = true; stand(); K.say(GUIDE, TALK.skip, { soft: false, by: guide }); try { await ctx.ui?.fade?.(1, 0.6); } catch { /* no ui */ } const p = ctx.player.pos, q = toLocal(p.x, p.z), lx = q.x, lz = q.z, y = p.y - lift(q.x, q.z); helm.berth(); dol.stop(); snapPose(); const w = toWorld(lx, lz); p.set(w.x, y + lift(lx, lz), w.z); ctx.cam?.snap?.(); arrive(); T.plank = 1; try { await ctx.ui?.fade?.(0, 0.7); } catch { /* no ui */ } T.skipping = false; };

  // ───────────────────────────── motion ─────────────────────────────
  function snapPose() { pose.x = helm.x; pose.z = helm.z; pose.yaw = helm.yaw; pose.y = -1.6; pose.p = pose.r = 0; Object.assign(old, pose); place(0); }
  function place(dt) {
    pose.x = helm.x; pose.z = helm.z; pose.yaw = helm.yaw; const s = sin(pose.yaw), c = cos(pose.yaw), h = (x, z) => K.water(pose.x + x * c + z * s, pose.z - x * s + z * c), f = h(0, 11), a = h(0, -11), l = h(3.4, 0), r = h(-3.4, 0), k = dt ? 1 - Math.exp(-dt * 1.8) : 1, docked = helm.phase === 'dock' ? 0.3 : 1; pose.y += ((f + a + l + r) / 4 * docked - 1.6 * (1 - docked) - pose.y) * k; pose.p += (atan2(a - f, 22) * 0.8 * docked - 0.0011 * max(0, helm.v) * docked - pose.p) * k; pose.r += (atan2(l - r, 6.8) * 0.42 * docked - pose.r) * k;
    const G = B.group; G.position.set(pose.x, pose.y, pose.z); G.rotation.set(pose.p, pose.yaw, pose.r, 'YXZ'); G.updateMatrixWorld(true);
  }
  function carry() { // whoever stands on the deck goes where the deck goes
    const p = ctx.player; if (!p?.pos || p.vehicle) { T.aboard = false; return; } const q = toLocal(p.pos.x, p.pos.z, old), l0 = lift(q.x, q.z, old), y = p.pos.y - l0; T.aboard = y > 1.2 && y < 9 && onBoard(q.x, q.z) && p.state !== 'swim'; if (!T.aboard) return; const lx = q.x, lz = q.z, w = toWorld(lx, lz), dx = w.x - p.pos.x, dz = w.z - p.pos.z, dy = lift(lx, lz) - l0, dw = wrap(pose.yaw - old.yaw); if (dx || dz || dy || dw) { p.pos.x += dx; p.pos.y += dy; p.pos.z += dz; p.yaw += dw; ctx.cam?.carry?.(dx, dy, dz, dw); } T.lx = lx; T.lz = lz; T.ly = y;
  }
  function pushBoats() { const V = ctx.vehicles?.list; if (!V) return; for (const v of V) { if (!v.isBoat || v.removed) continue; const dx = v.pos.x - pose.x, dz = v.pos.z - pose.z; if (dx * dx + dz * dz > 900) continue; const q = toLocal(v.pos.x, v.pos.z), ex = BOAT.halfB + (v.halfW || 1) + 0.2 - abs(q.x), ez = 15 + (v.halfL || 2) - abs(q.z); if (ex <= 0 || ez <= 0) { if (T.riding && q.z > 10 && q.z < 40 && abs(q.x) < 9 && blown <= 0) { blown = 25; K.sfx('boat_horn', { x: pose.x, z: pose.z }); K.say(GUIDE, TALK.boats[K.rng() < 0.5 ? 0 : 1], { by: guide }); } continue; } const s = sin(pose.yaw), c = cos(pose.yaw), k = Math.sign(q.x) || 1, side = ex < ez; const nx = side ? k * c : Math.sign(q.z) * s, nz = side ? -k * s : Math.sign(q.z) * c, d = side ? ex : ez; v.pos.x += nx * d; v.pos.z += nz * d; if (v.vel) { const vn = v.vel.x * nx + v.vel.z * nz; if (vn < 0) { v.vel.x -= nx * vn * 1.3; v.vel.z -= nz * vn * 1.3; } } } }

  // ───────────────────────────── the guide ─────────────────────────────
  const el0 = (l) => l.r || 1e9; function target(l) { if (l.sun) { const d = ctx.sun.dir; return { x: pose.x + d.x * 900, y: 60, z: pose.z + d.z * 900 }; } if (l.az !== undefined) { const a = l.az * PI / 180; return { x: pose.x + sin(a) * 2600, y: 90, z: pose.z - cos(a) * 2600, far: l.los || 400 }; } if (l.t) return { x: l.t[0], y: l.t[1], z: l.t[2] }; return null; }
  /** Is that thing really in sight from the upper deck? */
  T.sees = (t) => { const y = pose.y + 6.4, d = hypot(t.x - pose.x, t.z - pose.z), m = t.far ? min(1, t.far / d) : max(0.05, 1 - 24 / d), x = pose.x + (t.x - pose.x) * m, z = pose.z + (t.z - pose.z) * m; return !ctx.colliders?.ray?.(pose.x, pose.z, x, z, y, y + (t.y - y) * m, (o) => o.y0 + o.h > 7 && hypot((o.minX + o.maxX) / 2 - t.x, (o.minZ + o.maxZ) / 2 - t.z) > 60 && o.tag !== 'boat' && o.tag !== 'tree' && o.tag !== 'camera'); };
  const okNow = (l) => { if (l.only && !l.only.includes(T.kind)) return false; const e = ctx.sun?.dir?.y ?? 0.5; if (l.w === 'rain') return ctx.weather.rain > 0.25; if (l.w === 'daylight') return ctx.sun.night < 0.45; if (l.w === 'dusk') return e < 0.06; if (l.sun) return e > 0.01; return true; };
  function speak(l) { const t = target(l), text = l.text.replace('{dir}', t ? dirWord(wrap(atan2(t.x - pose.x, t.z - pose.z) - pose.yaw)) : ''); T.said.add(l.id); T.count++; T.log.push({ id: l.id, s: helm.s, x: pose.x, z: pose.z, yaw: pose.yaw, t, text }); look = t; const d = K.say(GUIDE, text, { soft: false, by: guide }); if (t && T.aboard && !T.photo) ctx.cam?.lookAtPoint?.(new THREE.Vector3(t.x, max(2, min(t.y, 60)), t.z), 2.2); gapT = d + 1.6 + rng() * 1.6 + (l.quiet || 0); }
  function narrate(dt) {
    if (murmurT > 0 && (murmurT -= dt) <= 0 && !T.photo && !dol.active) { const near = people.filter((c) => abs(c.group.position.y - T.ly) < 1.5 && hypot(c.group.position.x - T.lx, c.group.position.z - T.lz) < 7); if (near.length) { gapT = max(gapT, K.say('', CHATTER[chat++ % CHATTER.length], { by: near[floor(rng() * near.length)] }) + 0.7); } }
    gapT -= dt; if (gapT > 0) { if (gapT < 1.2) look = null; return; } if (!T.riding) return; if (welcomed < 3) { const n = ctx.sun.night > 0.6 ? TALK.welcomeNight : TALK.welcome, t = welcomed === 0 ? TALK.cast : n[welcomed - 1]; welcomed++; if (t) { gapT = K.say(GUIDE, ctx.tod < 11.5 ? t.replace('各位下午好', '各位早上好') : ctx.tod > 18 ? t.replace('各位下午好', '各位傍晚好') : t, { soft: false, by: guide }) + 0.8; return; } }
    if (helm.phase !== 'sail') return; const left = LEN - helm.s; let best = null, bs = -1e9; for (const l of LINES) { if (T.said.has(l.id) || !okNow(l) || (l.late && left > 420) || (!l.late && left < 60)) continue; const t = target(l); let k = 0; if (t) { const d = hypot(t.x - pose.x, t.z - pose.z); if (l.r && d > l.r) continue; if (!T.sees(t)) continue; k = l.az !== undefined ? 3 + rng() * 3 : 9 - d / el0(l) * 4 + (d < 260 ? 3 : 0); if (l.only) k += 3; if (l.late) k += 8; } else { k = l.only ? 7 : l.w ? 8 : rng() * 3.4; } if (k > bs) { bs = k; best = l; } } if (best) speak(best); else gapT = 2; if (best && people.length && rng() < 0.3) murmurT = gapT * 0.62;
  }

  // ───────────────────────────── taking a picture ─────────────────────────────
  const V = new THREE.Vector3(); function snapPhoto() { const s = T.photo; K.sfx('shutter'); P.flash(); lastPhoto = 1.2; V.set(...[s.look[0], s.look[2], s.look[1]]).project(ctx.camera); const inn = V.z < 1 && abs(V.x) < 0.8 && abs(V.y) < 0.85, sc = inn ? Math.round(98 - abs(abs(V.x) - 0.33) * 22 - abs(V.y) * 12) : 0; const d = sea.data; if (inn) { d.cards ||= {}; const old = d.cards[s.id]?.[0] || 0, fresh = !old; if (sc > old) d.cards[s.id] = [sc, Math.round(ctx.tod * 100) / 100]; T.photos++; T.photo.done = true; sea.save(); K.toast(`${s.name} · 构图 ${sc} 分${fresh ? '，存进「海边」明信片' : ''}`, 'camera'); ctx.bus.emit('seaside:photo', { id: s.id, score: sc }); } else K.toast('拍到了一片很好的海。再转转，' + s.name + '在另一边', 'camera'); }

  function snapDolphin() { K.sfx('shutter'); P.flash(); lastPhoto = 1; let best = 0; for (const o of dol.list) { if (!o.up) continue; V.set(o.x, o.y, o.z); const d = V.distanceTo(ctx.camera.position); V.project(ctx.camera); if (V.z < 1 && abs(V.x) < 0.85 && abs(V.y) < 0.85) best = max(best, Math.round((o.leap ? 92 : 80) + 8 * (1 - abs(V.x)) - max(0, d - 26) * 0.5)); } if (!best) { K.toast(rng() < 0.5 ? '拍到了一圈水花。它刚下去' : '拍到了一片海，海豚在取景框外面笑', 'camera'); return; } dolShot = true; const d = sea.data; d.cards ||= {}; if (best > (d.cards.dolphin?.[0] || 0)) d.cards.dolphin = [best, Math.round(ctx.tod * 100) / 100]; T.photos++; sea.save(); K.toast(`粉红色的一瞬间 · ${best} 分，存进「海边」明信片`, 'star'); ctx.bus.emit('seaside:photo', { id: 'dolphin', score: best }); }

  // ───────────────────────────── sitting down ─────────────────────────────
  function stand() { if (!T.sat) return; T.sat = null; ctx.player.pose(null); ctx.player.setControl(true); }
  function freeSeat() { if (T.ly === undefined) return null; const up = T.ly > BOAT.up - 0.6; let b = null, bd = 1.15; for (const s of up ? SPOTS.seatsUp : SPOTS.seatsMain) for (const k of [-0.42, 0.42]) { const x = s.x + k, z = s.z + 0.35, d = hypot(T.lx - x, T.lz - z); if (d > bd || people.some((c) => c.spot === undefined ? false : !c.spot.rail && abs(c.group.position.x - x) < 0.35 && abs(c.group.position.z - s.z) < 0.4 && abs(c.group.position.y - s.y) < 0.5)) continue; bd = d; b = { x, z: s.z + 0.02, y: s.y, yaw: 0, up }; } return b; }
  function sitting() { const s = T.sat, p = ctx.player, I = ctx.input.axis, w = toWorld(s.x, s.z); p.pos.set(w.x, s.y + lift(s.x, s.z) + (s.up ? 0 : 0.05), w.z); p.yaw = pose.yaw + s.yaw; T.aboard = true; if (hypot(I.moveX, I.moveY) > 0.5 || ctx.input.pressed('jump')) { const q = toWorld(s.x, s.z + 0.62); p.pos.x = q.x; p.pos.z = q.z; stand(); } }

  // ───────────────────────────── frame ─────────────────────────────
  T.update = (dt) => {
    const f = ctx.focus, cam = ctx.camera.position, d = T.dist = min(hypot(f.x - pose.x, f.z - pose.z), hypot(cam.x - pose.x, cam.z - pose.z)); Object.assign(old, pose); T.closed = closed();
    // timetable: when nobody is on board it simply lives its day; it waits for a passenger with a ticket
    const due = SAILINGS.find((s) => { const a = (s.t - prevTod + 24) % 24, b = (ctx.tod - prevTod + 24) % 24; return b > 0 && b < 2 && a <= b; }); prevTod = ctx.tod; if (due && helm.phase === 'dock' && !T.ticket && !T.aboard && !T.closed && !(T.open > 0) && !K.basin?.()) depart(false);
    if (helm.phase !== 'dock') { let k = 1; if (dol.active) k = 0.5; if (T.closed && !T.riding) k = 1; helm.step(dt, k); if (helm.done) arrive(); }
    const moving = helm.phase !== 'dock', far = d > [260, 420, 760, 1000][K.tier]; B.group.visible = !far; if (!far || T.riding) { place(dt); if (moving && helm.v > 1 && !far) { wakeT -= dt; const s = sin(pose.yaw), c = cos(pose.yaw); ctx.water?.wake?.(pose.x - s * 14.5, pose.z - c * 14.5, 0.5 + helm.v * 0.05, pose.yaw); if (wakeT < 0 && d < 140 && helm.v > 5) { wakeT = 0.42; const k = rng() < 0.5 ? 1 : -1; ctx.water?.splash?.(pose.x + s * 13.2 + c * k * 1.5, pose.z + c * 13.2 - s * k * 1.5, 0.16); } } pushBoats(); } else { pose.x = helm.x; pose.z = helm.z; pose.yaw = helm.yaw; }
    if (T.sat) sitting(); else carry(); if (blown > 0) blown -= dt;
    B.fine.visible = d < [40, 60, 100, 140][K.tier]; B.glass.visible = d < 170; B.sign.visible = d < 230; crewUp(d < [45, 60, 85, 110][K.tier]); if (guide && d > [60, 80, 110, 140][K.tier]) crewDown(); if (guide) folk(dt, d); captain?.anim && (captain.anim.st.steer = 0.2 * sin(ctx.clock.t * 0.4));
    // gangway, gate leaves
    const want = !moving && (T.ticket || T.open > 0 || T.aboard) ? 1 : 0; if (T.open > 0) { T.open -= dt; if (T.open <= 0 && !T.ticket) { if (T.aboard) T.open = 3; else shutGate(true); } } T.plank += Math.sign(want - T.plank) * min(abs(want - T.plank), dt * 0.7); B.plank.visible = T.plank > 0.02; B.plank.rotation.z = -(1 - T.plank) * 1.35; B.gate.rotation.y = T.plank * 1.5; for (const l of leafs) l.rotation.y = GATE.yaw + l.userData.s * T.plank * 1.45;
    if (quayside.on) paintBoard(); dol.update(dt, helm); if (!T.riding && !quayside.on) return;
    const pl = ctx.player, onFoot = pl && !pl.vehicle && ctx.state.mode === 'play' && !T.skipping;
    if (T.aboard && !T.riding && helm.phase === 'sail' && !T.skipping) { T.kind = nextSailing(ctx.tod - 0.6).kind; hire(); gapT = max(gapT, K.say(GUIDE, TALK.noTicket, { soft: false, by: guide })); }   // came aboard at sea, somehow
    if (T.riding) {
      narrate(dt); if (T.kind === 'gold' && ctx.tod > 18.45) ctx.tod = 18.45; if (T.kind === 'blue' && ctx.tod > 19.35) ctx.tod = 19.35; if (lastPhoto > 0) lastPhoto -= dt;
      const st = STOPS.find((s) => abs(helm.s - s.s) < 62); if (st !== T.stop) { T.stop = st || null; if (st) { T.photo = { ...st }; gapT = K.say(GUIDE, `拍照的朋友准备。${st.text}`, { soft: false, by: guide }) + 1; look = { x: st.look[0], y: st.look[2], z: st.look[1] }; ctx.cam?.lookAtPoint?.(new THREE.Vector3(st.look[0], st.look[2], st.look[1]), 3); } else T.photo = null; }
      if (dolAt && helm.s > dolAt && !dol.active && !T.stop) { dolAt = 0; dolShot = false; T.metDolphins = true; const t = toWorld(20, 0), s = ctx.mapq?.coastDist?.(t.x, t.z) < -25 ? 1 : -1; dol.start(pose, s); gapT = K.say(GUIDE, TALK.dolphin[rng() < 0.5 ? 0 : 1], { soft: false, by: guide }) + 1; T.dolSay = 0; sea.data.dolphins = (sea.data.dolphins || 0) + 1; sea.save(); K.sfx('cheer', { x: pose.x, z: pose.z, vol: 0.4 }); }
      if (dol.active && gapT <= 0 && T.dolSay < 3) gapT = K.say(GUIDE, dol.t > dol.dur - 9 ? TALK.dolphinBye : TALK.dolphin2[T.dolSay], { soft: false, by: guide }) + 2.5, T.dolSay++;
      if (helm.phase === 'spin' && !T.said.has('_spin')) { T.said.add('_spin'); K.say(GUIDE, TALK.spin, { soft: false, by: guide }); } if ((chug -= dt) < 0) { chug = 5 + rng() * 5; K.sfx('hull_slap', { x: pose.x + sin(pose.yaw) * 12, z: pose.z + cos(pose.yaw) * 12, vol: 0.35 }); }
      if (!T.aboard && !T.skipping && pl?.state === 'swim') { restoreClock(); T.riding = false; T.ticket = null; ctx.state.transit = null; K.say(GUIDE, '有人下海了！……哦，他会游。那我们继续。', { soft: false }); }
    }
    // boarding
    if (T.aboard && helm.phase === 'dock' && onFoot && !(T.open > 0)) { if (!T.ticket && !T.closed) { if (boardT === 0) { const cost = min(PRICE.day, ctx.state.money || 0); if (cost) K.pay(-cost, '上船补票'); K.say(GUIDE, TALK.noTicket, { soft: false, by: guide }); T.ticket = { kind: nextSailing(ctx.tod).kind }; T.kind = T.ticket.kind; } } if (T.ticket && T.lx > -3.2) { boardT += dt; if (boardT > 4.5) depart(true); } } else if (helm.phase !== 'dock' || !T.aboard) boardT = 0;
    if (!onFoot || K.busy()) return; if (quayside.on && !T.aboard) { const p = pl.pos, d2 = hypot(p.x - KIOSK.x - sin(KIOSK.yaw) * 1.9, p.z - KIOSK.z - cos(KIOSK.yaw) * 1.9); if (d2 < 1.9 && !T.ticket && K.offer('买船票 · 慢慢号')) buy(); }
    if (T.aboard) { if (dol.active && dol.t > 5 && !dolShot && lastPhoto <= 0) { if (K.offer('抢拍海豚')) snapDolphin(); return; } if (T.sat) { if (T.photo && !T.photo.done && lastPhoto <= 0) { if (K.offer(`拍一张 · ${T.photo.name}`)) snapPhoto(); } else if (K.offer('起身')) { const q = toWorld(T.sat.x, T.sat.z + 0.62); pl.pos.x = q.x; pl.pos.z = q.z; stand(); } return; } if (T.riding && T.photo && !T.photo.done && lastPhoto <= 0) { if (K.offer(`拍一张 · ${T.photo.name}`)) snapPhoto(); return; }
      const g = SPOTS.guide; if (T.riding && T.ly > BOAT.up - 0.6 && hypot(T.lx - g.x, T.lz - g.z) < 1.7) { if (K.offer('跟蔡姐说话')) talk(); return; } const s = freeSeat(); if (s && K.offer('坐下')) { T.sat = s; pl.setControl(false); pl.pose('sit'); sitting(); if (T.riding && !T.said.has('_sit')) { T.said.add('_sit'); gapT = max(gapT, K.say(GUIDE, TALK.sit[0], { by: guide })); } } }
  };
  async function talk() { if (busyAsk) return; busyAsk = true; try { const v = await (ctx.ui?.choice?.('蔡姐放下喇叭：「怎么啦？」', [{ text: '没事，继续看海', value: 0 }, { text: '再讲一个', value: 1 }, { text: '直接靠岸吧', hint: '跳过剩下的航程', value: 2 }], { who: GUIDE, cancel: 0 }) ?? 0); if (v === 1) gapT = 0; if (v === 2) T.skip(); } finally { busyAsk = false; } }
  T.surface = () => (T.aboard ? { x: GATE.x - sin(GATE.yaw) * 3, z: GATE.z - cos(GATE.yaw) * 3, yaw: GATE.yaw } : null); T.depart = depart; T.arrive = arrive; T.quayside = quayside; T.stand = stand; T.buy = buy; T.speedAt = speedAt; T.toWorld = (x, z) => ({ ...toWorld(x, z) }); void half; void el; void slap; void baseTod; snapPose(); K.slow = helm; return T;
}
