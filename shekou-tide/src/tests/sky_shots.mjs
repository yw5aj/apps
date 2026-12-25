// node tests/sky_shots.mjs tag quality '[{pose}...]' [extra query] — stills with the stand-in city
import { launch } from './lib.mjs';
const [, , tag = 'a', q = 'high', poses = '[{}]', extra = ''] = process.argv, real = extra.includes('real');
const g = await launch({ query: `q=${q}&auto=1&notitle=1&seed=1${real ? '' : '&only=sky,pipeline'}&${extra}` });
if (!real) await g.page.evaluate(async () => { const m = await import('/tests/sky_fixture.js'); m.fixture(window.__game.ctx); });
for (const [i, p] of JSON.parse(poses).entries()) { await g.page.evaluate((r) => { const c = window.__game.ctx; if (r !== undefined) { c.weather.wet = r; c.weather.cloud = r ? Math.max(0.3, r) : 0.3; } c.scene.userData.fixtureWet?.(); }, p.rain ?? 0); const t = Date.now(); await g.shot(`sky_${tag}_${p.n ?? i}`, { rain: 0, ...p }); console.log(p.n ?? i, Date.now() - t, 'ms', JSON.stringify(await g.page.evaluate(() => { const c = window.__game.ctx; return { ...c.pipeline.stats, ...c.sky.stats, exp: c.sky.exposure }; }))); }
const inf = await g.info(); console.log(JSON.stringify({ calls: inf.calls, tris: inf.tris, errors: inf.errors, boot: inf.perf.boot_sky })); console.log(g.logs.slice(0, 12).join('\n').slice(0, 5000)); await g.close();
