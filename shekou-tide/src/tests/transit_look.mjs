// Stills from really played transit rides. node tests/transit_look.mjs scene,scene [quality] [w] [h] → shots/tr_<name>.jpg  (scenes: tests/transit_scenes.js)
import fs from 'node:fs'; import path from 'node:path'; import { launch } from './lib.mjs';
const [, , want, q = 'medium', w = 960, h = 540] = process.argv, dir = path.resolve(import.meta.dirname, '..');
const g = await launch({ query: `q=${q}&auto=1&notitle=1&seed=7&tod=${process.env.TOD || 17.2}`, width: +w, height: +h }); const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
await g.page.exposeFunction('__snap', async (n) => { await g.page.screenshot({ path: path.join(dir, 'shots', `tr_${n}.jpg`), type: 'jpeg', quality: 86 }); console.log(at(), 'still', n); });
await g.page.exposeFunction('__log', (t) => console.log(at(), t));
await g.page.addScriptTag({ content: fs.readFileSync(path.join(import.meta.dirname, 'metro_walk.js'), 'utf8').replace(/export /g, '') + fs.readFileSync(path.join(import.meta.dirname, 'transit_scenes.js'), 'utf8') });
for (const n of want.split(',')) { const t = Date.now(); try { await g.page.evaluate((n) => SCENES[n](), n); console.log(n, 'done', ((Date.now() - t) / 1000).toFixed(0) + 's'); } catch (e) { console.log(n, 'FAILED', String(e).slice(0, 500)); try { await g.page.evaluate(() => snap('fail')); } catch { /* gone */ } } }
console.log((await g.page.evaluate(() => W.log.splice(0))).join('\n')); console.log('errors', (await g.info()).errors.slice(0, 6).join('\n')); console.log([...new Set(g.logs)].filter((x) => !/ReadPixels|GL Driver/.test(x)).slice(0, 8).join('\n').slice(0, 2000)); await g.close();
