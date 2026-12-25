// One still per new feature, from the bundle. node tests/newthings.mjs
import path from 'node:path'; import { launch } from './lib.mjs';
const g = await launch({ query: 'q=medium&auto=1&notitle=1&seed=5', width: 960, height: 540 }); const S = path.resolve(import.meta.dirname, '../shots');
const snap = async (n) => { await g.page.evaluate(() => __game.render()); await g.page.screenshot({ path: `${S}/nt_${n}.jpg`, type: 'jpeg', quality: 85 }); };
try {
  console.log(await g.page.evaluate(() => { const c = __game.ctx, k = (o) => o && Object.keys(o).slice(0, 60).join(' '); return { seasons: k(c.seasons), food: k(c.food), bikes: k(c.sharedbikes), buses: k(c.buses), sea: k(c.seaside), drones: k(c.drones), metro: k(c.metro), apps: [...(c.ui.apps?.keys?.() || c.ui.apps || [])].map((a) => a.id || a) }; }));
  // run on foot
  await g.page.evaluate(() => { __game.teleport(-46, -936, 0.6); __game.step(1 / 60, 60); }); await g.page.keyboard.down('w'); await g.page.keyboard.down('Shift'); await g.page.evaluate(() => __game.step(1 / 60, 70)); await snap('run'); await g.page.keyboard.up('w'); await g.page.keyboard.up('Shift');
  for (const m of ['spring', 'typhoon', 'normal']) { await g.page.evaluate((m) => { const c = __game.ctx; c.seasons.set(m, { instant: true }); __game.teleport(-260, -631, 0.5); __game.step(1 / 30, 200); }, m); await g.page.waitForTimeout(500); await g.page.evaluate(() => __game.step(1 / 30, 60)); await snap(m); }
  console.log((await g.info()).errors);
} finally { console.log([...new Set(g.logs)].filter((l) => !/GPU stall/.test(l)).slice(0, 8).join('\n')); await g.close(); }
