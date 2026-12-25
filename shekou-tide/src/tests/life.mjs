// City-life playthrough with real key events, stills and a hitch recorder. node tests/life.mjs <group> [quality]   groups: see GROUPS → shots/life_<name>.jpg
// The recorder wraps every system's update(): each frame above LIMIT ms is kept with the system that caused it and the action that was going on ("first use").
import { launch } from './lib.mjs';
const [group = 'food1', quality = 'medium'] = process.argv.slice(2), T0 = Date.now();
const g = await launch({ query: `q=${quality}&auto=1&notitle=1&seed=7&nopad=1&stream=1${process.env.WARM ? '&warm=1' : ''}`, width: 960, height: 540 }), { page } = g, E = (f, a) => page.evaluate(f, a), boot = Date.now() - T0;
await E(() => {
  const G = __game, c = G.ctx, L = window.LIFE = { act: 'boot', slow: [], n: 0, sum: {}, cur: {} };
  for (const k of Object.keys(c)) { const m = c[k]; if (!m || typeof m.update !== 'function' || k === 'input') continue; const u = m.update.bind(m); try { m.update = (a, b) => { const t = performance.now(); u(a, b); const d = performance.now() - t; L.cur[k] = d; L.sum[k] = (L.sum[k] || 0) + d; }; } catch { /* frozen */ } }
  const s0 = G.step; G.step = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) { L.cur = {}; const t = performance.now(); s0(dt, 1); const d = performance.now() - t; L.n++; if (d > 16) { const top = Object.entries(L.cur).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', '); L.slow.push([+d.toFixed(0), L.act, top, 'bg ' + c.budget.stats.frameMs.toFixed(0)]); } } };
});
const act = (a) => E((a) => { LIFE.act = a; }, a), step = (s, hz = 30) => E(([s, hz]) => { for (let i = 0; i < s * hz; i++) __game.step(1 / hz); }, [s, hz]);
const snap = async (n, extra) => { await E(() => { __game.step(1 / 60); __game.render(); }); await page.screenshot({ path: `shots/life_${n}.jpg`, type: 'jpeg', quality: 80 }); console.log(((Date.now() - T0) / 1000 | 0) + 's', n, extra ? JSON.stringify(extra).slice(0, 400) : ''); };
const down = (k) => page.keyboard.down(k), up = (k) => page.keyboard.up(k), key = async (k, d = 0.06) => { await down(k); await step(d); await up(k); await step(0.06); };
const ui = () => E(() => ({ prompt: document.querySelector('.prompt')?.textContent, mode: __game.ctx.state.mode, err: __game.ctx.errors.length }));
const lib = { g, page, E, act, step, snap, down, up, key, ui };
try { const m = await import('./life_groups.mjs'); await m.GROUPS[group](lib); } catch (e) { console.log('FAILED', e.stack.slice(0, 900)); } finally {
  const r = await E(() => ({ n: LIFE.n, avg: Object.fromEntries(Object.entries(LIFE.sum).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => [k, +(v / LIFE.n).toFixed(2)])), slow: LIFE.slow.sort((a, b) => b[0] - a[0]).slice(0, 22), bg: [...__game.ctx.budget.slow].sort((a, b) => b[1] - a[1]).slice(0, 14), mem: __game.ctx.renderer.info.memory, err: __game.ctx.errors.slice(0, 6) })).catch((e) => String(e));
  console.log('boot', boot, 'total', Date.now() - T0, '\n' + JSON.stringify(r).replace(/\],\[/g, '],\n[').slice(0, 5000)); console.log([...new Set(g.logs)].filter((l) => !/GPU stall|GL Driver/.test(l)).slice(0, 6).join('\n').slice(0, 1200)); await g.close();
}
