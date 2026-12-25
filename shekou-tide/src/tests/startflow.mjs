import { launch } from './lib.mjs'; import path from 'node:path';
const g = await launch({ query: 'q=medium&auto=1&seed=3', width: 1280, height: 720 }); const { page } = g; const S = path.resolve(import.meta.dirname, '../shots');
const st = (n) => page.evaluate((n) => __game.step(1 / 60, n), n); const snap = async (n) => { await page.evaluate(() => __game.render()); await page.screenshot({ path: `${S}/flow_${n}.jpg`, type: 'jpeg', quality: 85 }); };
try {
  await st(60); await snap('title'); console.log('buttons', await page.evaluate(() => [...document.querySelectorAll('#ui button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim()).slice(0, 20)));
  await page.getByText('自由漫游').first().click(); for (let i = 0; i < 6; i++) { await st(30); await page.waitForTimeout(300); }
  console.log(await page.evaluate(() => ({ mode: __game.ctx.state.mode, pos: __game.ctx.player.pos, prompt: __game.ctx.player.prompt, m: __game.ctx.missions.active }))); await snap('free');
  await page.keyboard.press('f'); await st(150); console.log('veh', await page.evaluate(() => __game.ctx.player.vehicle?.type)); await page.keyboard.down('w'); await st(240); await snap('drive'); await page.keyboard.up('w');
  console.log(await page.evaluate(() => ({ sp: __game.ctx.player.vehicle?.speed, pos: __game.ctx.player.pos })));
  await page.keyboard.press('Tab'); await st(30); await page.waitForTimeout(400); await snap('phone'); await page.keyboard.press('Escape'); await st(10); await page.keyboard.press('m'); await st(10); await page.waitForTimeout(400); await snap('map');
} finally { const i = await g.info(); console.log(i.errors, i.calls, i.tris); console.log([...new Set(g.logs)].slice(0, 5).join('\n').slice(0, 800)); await g.close(); }
