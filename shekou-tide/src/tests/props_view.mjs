// Close-ups of single props. node tests/props_view.mjs name '{"kinds":["bike"]}' ['{...}' ...]  → shots/props_<name>_<i>.jpg
import fs from 'node:fs'; import { launch } from './lib.mjs';
const [, , name, ...specs] = process.argv, g = await launch({ query: 'q=low&auto=1&notitle=1&seed=1&norender=1&only=none' }); const p = await g.browser.newPage({ viewport: { width: 1280, height: 720 } }); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 900))); p.on('pageerror', (e) => console.log(e.stack));
await p.goto(g.url.split('/index.html')[0] + '/tests/props_page.html'); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
for (const [i, s] of specs.entries()) { const [u, info] = s.startsWith('atlas') ? [await p.evaluate((w) => window.atlasURL(w), s.slice(6)), {}] : await p.evaluate((q) => window.show(q), JSON.parse(s)); fs.writeFileSync(new URL(`../shots/props_${name}_${i}.jpg`, import.meta.url), Buffer.from(u.split(',')[1], 'base64')); console.log(i, JSON.stringify(info)); }
await g.close();
