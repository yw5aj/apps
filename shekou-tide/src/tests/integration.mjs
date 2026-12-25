// Whole-game smoke + soak. node tests/integration.mjs [seconds of soak]
import assert from 'node:assert/strict'; import { launch } from './lib.mjs';
const SOAK = +(process.argv[2] || 120);
const g = await launch({ query: 'q=medium&auto=1&notitle=1&seed=7&norender=1' }); const { page } = g; let bad = 0;
const check = (n, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + n, extra); if (!ok) bad++; };
try {
  const boot = await g.info(); check('boot without errors', !boot.errors.length, boot.errors.slice(0, 5).join('\n')); console.log('boot ms', JSON.stringify(boot.perf));
  const present = await page.evaluate(() => { const c = __game.ctx; return ['sky','ground','water','buildings','landmarks','props','characters','vehicles','player','peds','traffic','cam','wanted','save','missions','ui','audio','pipeline'].filter((k) => !c[k]); });
  check('all systems present', !present.length, present.join());
  // enter a car and drive it around the graph with the reusable driver
  const drive = await page.evaluate(() => {
    const c = __game.ctx, P = c.player; __game.step(1 / 60, 30);
    const p = P.pos || { x: 0, z: 0 }; const v = c.vehicles.spawn('sedan', { x: p.x + 2.2, z: p.z, yaw: P.yaw || 0 });
    __game.step(1/60,10); c.input.tap('enter'); let f = 0; while (!P.vehicle && f < 600) { __game.step(1 / 60, 1); f++; } if (P.vehicle) P.vehicle.autopilot = true; return { inCar: !!P.vehicle, frames: f, id: v?.id };
  }); check('player can enter a car', drive.inCar, JSON.stringify(drive));
  const soak = await page.evaluate((S) => {
    const c = __game.ctx, out = { samples: [], nan: 0, under: 0, maxSpeed: 0, dist: 0, stuck: 0 }; let last = null, idle = 0;
    const pois = c.MAP.pois; let r = null, i = 0;
    const t0 = performance.now();
    for (let s = 0; s < S; s++) {
      const v = c.player.vehicle; if (v && (!r || s % 45 === 0)) { const a = pois[(i += 5) % pois.length]; const rt = c.mapq.route(v.pos.x, v.pos.z, a.x, a.z); if (rt?.length > 1) { c.traffic.drive(v, rt, { speed: 22, mode: 'race' }); r = rt; } }
      __game.step(1 / 60, 60); const q = c.player.pos; if (!isFinite(q.x + q.y + q.z)) out.nan++; if (q.y < -12) out.under++;
      if (last) { const d = Math.hypot(q.x - last.x, q.z - last.z); out.dist += d; idle = d < 0.5 ? idle + 1 : 0; out.stuck = Math.max(out.stuck, idle); } last = { x: q.x, z: q.z }; if (v) out.maxSpeed = Math.max(out.maxSpeed, Math.abs(v.speed));
      if (performance.now() - t0 > 400000) { out.cut = s; break; }
    }
    out.ms = Math.round((performance.now() - t0) / (S * 60) * 100) / 100; out.cars = c.vehicles.list.length; out.errors = c.errors.slice(0, 8); delete out.samples; return out;
  }, SOAK);
  check('soak: finite, above ground, no errors', !soak.nan && !soak.under && !soak.errors.length, JSON.stringify(soak)); check('soak: kept moving', soak.dist > SOAK * 4 && soak.stuck < 25, `${Math.round(soak.dist)} m, idle ${soak.stuck}s`);
  if (g.logs.length) console.log('console:\n' + [...new Set(g.logs)].slice(0, 12).join('\n'));
} finally { await g.close(); }
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
