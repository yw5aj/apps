// How hard is it, for whom? Whole missions, races and three-star escapes played by three kinds of player over many seeds, on the real modules in node.
//   node tests/difficulty.mjs --levels novice,casual,good --seeds 1-10 --jobs m3,m4,race:grid,esc:tunnel [--out runs.jsonl] [--nav sedan]
//   node tests/difficulty.mjs --sum runs.jsonl      → the distribution table
// Also logs every patrol or story car that is brought in or taken away while the player could see it (pops).
import fs from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, q = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : NaN;
if (arg('sum')) {
  const R = arg('sum').split(',').flatMap((f) => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))), G = new Map(), last = new Map(); for (const r of R) last.set([r.job, r.level, r.seed].join(), r);
  for (const r of last.values()) { if (r.void) continue; const k = r.job + ' ' + r.level; if (!G.has(k)) G.set(k, []); G.get(k).push(r); }
  for (const [k, l] of [...G].sort()) { const t = l.filter((r) => r.ok).map((r) => r.secs).sort((a, b) => a - b), n = l.length, pops = l.reduce((a, r) => a + (r.pops?.length || 0), 0);
    if (k.startsWith('esc')) { console.log(k.padEnd(22), `n ${n}  escaped ${l.filter((r) => r.ok).length} (${Math.round(100 * l.filter((r) => r.ok).length / n)} %)  busted ${l.filter((r) => r.busted).length}  time p25/50/75 ${q(t, 0.25)}/${q(t, 0.5)}/${q(t, 0.75)} s  pops ${pops}`); continue; }
    const tries = [1, 2, 3].map((i) => l.filter((r) => r.ok && (i < 3 ? r.fails === i - 1 : r.fails > 1)).length), med = [0, 1, 2, 3].map((i) => l.filter((r) => (r.win?.medal ?? -1) === i).length);
    console.log(k.padEnd(22), `n ${n}  tries 1/2/3+ ${tries.join('/')}  unfinished ${l.filter((r) => !r.ok).length}  secs p10/50/90 ${q(t, 0.1)}/${q(t, 0.5)}/${q(t, 0.9)}  none/bronze/silver/gold ${med.join('/')}  pops ${pops}`); const why = {}; for (const r of l) for (const w of r.why || []) why[w[1]] = (why[w[1]] || 0) + 1; if (Object.keys(why).length) console.log('   ', JSON.stringify(why)); }
  process.exit(0);
}
const { nodePlayer } = await import('./play_bot.mjs');
const [lo, hi] = arg('seeds', '1-10').split('-').map(Number), jobs = arg('jobs', 'm4').split(','), out = arg('out'), metro = jobs.includes('esc:metro'), SPOTS = ['mall', 'hotel', 'grid', 'arts', 'square', 'culture'];
for (const level of arg('levels', 'casual').split(',')) for (let seed = lo; seed <= (hi || lo); seed++) {
  const g = await nodePlayer({ level, seed, lite: true, skip: 'food,drones,seasons,seaside,citypeople,buses,sharedbikes' + (metro ? '' : ',metro') }), G = g.G, c = G.ctx, B = globalThis.B; await g.start('自由漫游'); const pops = watch(c);
  for (const job of jobs) {
    pops.length = 0; c.state.money = 2000; B.up(); let r; const t0 = performance.now();
    try { r = job.startsWith('esc:') ? await escape(g, job.slice(4), seed) : await mission(g, job); } catch (e) { r = { ok: false, error: String(e.stack).slice(0, 300) }; }
    r = { job, level, seed, ...r, pops: pops.slice(0, 12), errors: c.errors.slice(0, 2), wall: Math.round((performance.now() - t0) / 1000) }; delete r.steps; if (r.at) delete r.at; const line = JSON.stringify(r); if (out) fs.appendFileSync(out, line + '\n'); else console.log(line);
    c.missions.stop(); c.wanted.clear(); B.plan = null; B.up();
  }
}
process.exit(0);

function mission(g, job) { if (job.startsWith('race:')) { const c = g.G.ctx, p = c.missions.places.road({ 'race:grid': 'grid', 'race:wanghai': 'square', 'race:hill': 'hotel' }[job] || 'grid'); if (!/boat|foot/.test(job)) { if (c.player.vehicle) c.missions.kit.unseat(true); const v = c.vehicles.spawn('sedan', p); c.player.seat(v); } } return g.mission(job, 1500).then((r) => ({ ...r, stages: r.steps })); }
/** chase and story cars appearing or vanishing where the camera could see them */
function watch(c) {
  const V = c.vehicles, l = [], spawn = V.spawn.bind(V), remove = V.remove.bind(V), see = (x, z) => c.state.mode === 'play' && c.traffic.visible(x, z, 0), d = (p) => Math.round(Math.hypot(p.x - (c.player.vehicle || c.player).pos.x, p.z - (c.player.vehicle || c.player).pos.z));
  V.spawn = (t, p) => { const v = spawn(t, p); if (v && (t === 'patrol' || c.wanted.level > 0 && v.color === 0xff5a2a) && see(p.x, p.z) && c.wanted.level > 0) l.push(['in', t, d(p), Math.round(B.t)]); return v; };
  V.remove = (v) => { if (v && !v.removed && v.type === 'patrol' && c.wanted.level > 0 && !c.wanted.busy && see(v.pos.x, v.pos.z)) l.push(['out', v.type, d(v.pos), Math.round(B.t)]); return remove(v); }; return l;
}
/** Three stars, a family saloon, a crew right behind: get away by one particular trick. */
async function escape(g, how, seed) {
  const c = g.G.ctx, B = globalThis.B, W = c.wanted, P = c.player, M = c.missions, pl = M.places, T = c.traffic.graph, k = M.kit; if (P.vehicle) k.unseat(true); W.clear(); const s = pl.road(SPOTS[seed % SPOTS.length]); P.teleport(s.x, s.z, s.yaw); const car = c.vehicles.spawn('sedan', s); P.seat(car); B.run(1);
  let busted = false, done = false, phase = 0, hid = 0, stopT = 0, goal = null, goalT = 0; const offs = [c.bus.on('wanted:busted', () => { busted = true; })]; B.wants = (t) => /喷漆/.test(t); B.choose = () => 1;
  const here = () => (P.vehicle || P).pos, D = (p) => Math.hypot(p.x - here().x, p.z - here().z), cop = () => W.units.reduce((m, u) => Math.min(m, D(u.pos)), 1e9);
  /** a street that leads away from the flashing lights */
  const away = (lo, hi) => { let b = null, bs = -1e9; for (let i = 0; i < 24; i++) { const a = B.rnd() * 6.28, r = lo + B.rnd() * (hi - lo), q = pl.road({ x: here().x + Math.sin(a) * r, z: here().z + Math.cos(a) * r }); if (D(q) < lo * 0.6) continue; let sc = B.rnd() * 25 - Math.abs(Math.atan2(Math.sin(a - (P.vehicle || P).yaw), Math.cos(a - (P.vehicle || P).yaw))) * 22; for (const u of W.units) sc += Math.min(150, Math.hypot(u.pos.x - q.x, u.pos.z - q.z)) / Math.max(1, W.units.length); if (sc > bs) { bs = sc; b = q; } } return b || pl.road('plaza'); };
  const flee = () => { if (!goal || D(goal) < 22 || B.t > goalT) { goal = away(120, 260); goalT = B.t + 25; } B.drive(goal, {}); };
  /** out of sight: a person stops behind something and holds their breath, until a light comes near */
  const hide = () => { if (W.searching && !W.seen) { if (cop() > 45) { hid += 0.1; B.idle(); return; } } hid = 0; flee(); };
  const lane = () => { // the narrowest street nearby that is not the one you are on
    let b = null, bs = -1e9; for (const s of T.laneSegs) { if (s.link.tunnel || s.link.edge.hill || s.len < 18) continue; const q = T.segAt(s, s.len * 0.5, {}), d = D(q); if (d < 45 || d > 230) continue; const h = Math.atan2(q.x - here().x, q.z - here().z) - (P.vehicle || P).yaw; let sc = -Math.max(3.6, s.link.half || 5) * 14 - d * 0.35 + B.rnd() * 25 - Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) * 22; for (const u of W.units) sc += Math.min(60, Math.hypot(u.pos.x - q.x, u.pos.z - q.z)) / Math.max(1, W.units.length) * 0.6; if (sc > bs) { bs = sc; b = { x: q.x, z: q.z }; } } return b || away(80, 160); };
  const alley = () => { if (!goal?.lane || D(goal) < 9 || B.t > goalT) { goal = { ...lane(), lane: true }; goalT = B.t + 22; } B.drive(goal, {}); };
  const plans = {
    alleys: () => { if (W.searching && !W.seen) return hide(); alley(); },
    tunnel: () => { const a = { x: -160, z: -329, y: 0.5 }, b = { x: -232, z: -191, y: 0.5 }; if (phase === 0) { goal = D(a) < D(b) ? [a, b] : [b, a]; phase = 1; } if (phase === 1) { if (D(goal[0]) < 14) phase = 2; else return B.drive(goal[0], {}); } if (phase === 2) { if (D(goal[1]) < 16) { phase = 3; goal = null; } else if (W.searching && !W.seen && cop() > 40) return B.idle(); else return B.drive(goal[1], {}); } hide(); },
    respray: () => { const m = M.markers.find((q) => q.kind === 'spray'); if (!m) return hide(); if (D(m) < 60 && W.seen && cop() < 30 && phase === 0 && true) phase = 1; if (phase === 1) { if (!W.seen || cop() > 45) phase = 0; return alley(); } if (D(m) < 7 && Math.abs(P.vehicle?.speed || 0) < 2) { B.up(); if (M.prompt) B.pressE(); else B.idle(); return; } B.drive(m, { stop: true }); },
    swap: () => { if (phase === 0) { const v = near(); if (v && !W.seen && W.units.length && cop() > 30) { phase = 1; goal = v; goalT = B.t + 25; } else return W.seen ? alley() : flee(); } if (phase === 1) { if (P.vehicle && P.vehicle !== car) { phase = 2; goal = null; } else if (B.t > goalT || !goal || goal.removed) { phase = 0; goal = null; return; } else { if (P.vehicle && D(goal.pos) > 16) return B.drive(goal.pos, { stop: true, top: 14 }); return B.getCar(goal); } } if (W.searching && cop() > 40) return B.drive(goal && D(goal) > 20 ? goal : (goal = away(120, 260)), { top: 12 }); hide(); },
    metro: () => { const e = c.metro.exits.reduce((b, q) => !b || D({ x: q.front[0], z: q.front[1] }) < D({ x: b.front[0], z: b.front[1] }) ? q : b, null); goal ||= e; const f = { x: goal.front[0], z: goal.front[1] }; if (c.metro.inside || P.pos.y < -4) { phase = 3; } if (phase === 3) { // like anybody in a hurry: through the gate, down to the platform, into the train
      const e = goal, M = c.metro.plan; if (c.metro.inside === 'train') return B.idle(); if (!e.way && c.metro.inside === 'station') { const h = M.HALLS[e.hall], k = Math.sign(e.D.z - h.z) || 1, lx = h.x - h.strip * 1.75 + 0.525; e.way = [e.at(-1.3, e.land + 0.4), ...e.path.slice(1), [e.D.x - e.D.nx * 2.2, e.D.z - e.D.nz * 2.2], [lx, h.z + k * 17.4], [lx, h.z + k * 12.6], [h.x + 3.4, h.z + k * 9.6], [h.x + 3.4, h.z + k * 2], [h.x - 1.36 * k, h.z + k * 1.7], [h.x - 1.36 * k, h.z + k * 14], [h.x + 3.4, h.z + k * 15.2], [h.x + 3.6, h.z + k * 6.6]]; e.i = 0; } if (!e.way) { const a = e.at(-1.36, 9); return B.walk({ x: a[0], z: a[1] }, { gap: 0.3, straight: true, run: true }); }
      const p = e.way[e.i]; if (p) { if (D({ x: p[0], z: p[1] }) < 0.8) e.i++; return B.walk({ x: p[0], z: p[1] }, { gap: 0.3, straight: true, run: true }); }
      const h = M.HALLS[e.hall], zs = M.doorZs.map((d) => h.z + d).sort((a, b) => Math.abs(a - P.pos.z) - Math.abs(b - P.pos.z))[0], tr = M.trainAt(h.id, 'n', c.metro.T); return B.walk({ x: h.x + (tr?.phase === 'stop' && tr.tau > 2 ? 6.6 : 4), z: zs }, { gap: 0.3, straight: true, run: true }); } if (P.vehicle) { const r = pl.road(f); if (D(r) < 14 && Math.abs(P.vehicle.speed) < 3) { B.up(); return B.pressF(); } return B.drive(r, { stop: true }); } if (phase === 0 && D(f) < 2) phase = 1; if (phase === 1) { const a = goal.at(-1.36, 1.6); if (D({ x: a[0], z: a[1] }) < 0.7) phase = 2; return B.walk({ x: a[0], z: a[1] }, { gap: 0.3, straight: true }); } if (phase === 2) { const a = goal.at(-1.36, 9); return B.walk({ x: a[0], z: a[1] }, { gap: 0.3, straight: true }); } B.walk(f); },
  };
  const near = () => B.nearestCar((v) => v !== car && !v.driver && v.type !== 'patrol' && !v.spec?.pedal, 45);
  // a real chase first: drive off, three stars, and the clock starts when the first crew has you in sight
  B.plan = flee; await B.run(4); for (let i = 0; i < 4 && !(W.seen && cop() < 60); i++) { W.set(3); await B.run(45, () => W.seen && cop() < 60 || W.level === 0); } if (!W.level) return { ok: false, void: true }; const t0 = B.t, seen0 = W.seen, d0 = Math.round(cop()); goal = null; phase = 0; const plan = plans[how]; B.plan = plan;
  let peak = 3, n = 0, sn = 0, tr = []; done = await B.run(200, () => { if (++n % 60 === 0) { sn += W.seen; if (process.env.TRACE && n % 120 === 0) tr.push([Math.round(B.t - t0), W.level, W.seen ? 'S' : W.searching ? 's' : 'k', Math.round(cop()), Math.round((P.vehicle || P).speed), W.units.map((u) => Math.round(u.v.speed)).join('/'), +W.evade.toFixed(2), +W.bust.toFixed(1), Math.round(here().x) + ',' + Math.round(here().z)].join(' ')); } peak = Math.max(peak, W.level); return busted || W.level === 0; }); offs.forEach((f) => f()); const secs = Math.round(B.t - t0); B.plan = null; B.wants = B.choose = null; if (tr.length) console.log(tr.join('\n'), '\n', B.wedges.slice(-8).join(' ; ')); return { ok: done && !busted, busted, secs, seenPct: Math.round(sn * 6000 / Math.max(1, n)), seen0, d0, peak, phase, near: Math.round(cop()), pos: [Math.round(here().x), Math.round(here().z)], veh: P.vehicle?.type || 'foot', wedges: B.wedges.length };
}
