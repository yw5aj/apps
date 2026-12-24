// node tools/perf/pace_test.mjs —— 模拟慢帧，验证自动降档会触发、会停、不来回跳；验证各种刷新率下的帧间隔
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import path from 'node:path'; import { tmpdir } from 'node:os'; import { fileURLToPath } from 'node:url'; import assert from 'node:assert'
const src = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../site/js/engine/pace.js'), 'utf8'), f = path.join(mkdtempSync(tmpdir() + '/pace-'), 'pace.mjs'); writeFileSync(f, src)
const { Pacer, AutoQuality, LADDER } = await import(f)
/** GPU 模型：耗时 = 固定 + 像素比例；垂直同步取整 */
function sim(name, start, cost, secs, hz = 60, noise = .06) {
  const a = new AutoQuality(start), v = 1000 / hz; let t = 0, log = [], r = 1; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647
  while (t < secs * 1000) { const [q, s] = a.cur, ms = Math.ceil(cost(q, s, t) * (1 + (rnd() - .5) * noise) / v - .02) * v; t += ms; const c = a.tick(ms, 1000 / 60); if (c) log.push(`${(t / 1000).toFixed(1)}s→${c[0]}×${c[1]}`) }
  console.log(name.padEnd(26), log.join('  ') || '（不动）', ' 终:', a.cur.join('×')); return { a, log }
}
const px = { high: 3.7, medium: 1.3, low: .75 }, C = (fix, per) => (q, s) => fix[q] + per * px[q] * s * s
let r = sim('够快', 'medium', C({ high: 5, medium: 4, low: 2 }, 4), 120); assert.equal(r.log.length, 0)
r = sim('略慢(差一点)', 'medium', C({ medium: 6, low: 3 }, 10), 240); assert(r.log.length >= 1 && r.log.length < 8 && r.a.cur[0] === 'medium')
r = sim('很慢', 'medium', C({ medium: 20, low: 8 }, 14), 120); assert.equal(r.a.cur[0], 'low'); assert(r.log.length < 8)
r = sim('极慢(到底)', 'high', C({ high: 90, medium: 70, low: 50 }, 10), 120); assert.deepEqual(r.a.cur, LADDER.at(-1))
r = sim('幻灯片(每帧 0.6 秒)', 'medium', () => 600, 40); assert.deepEqual(r.a.cur, LADDER.at(-1))
r = sim('发热：60 秒后变慢', 'medium', (q, s, t) => (t > 6e4 ? 1.8 : 1) * (3 + 6 * px[q] * s * s), 240); assert(r.log.length >= 1 && r.log.length < 9)
r = sim('临时卡顿 5 秒', 'medium', (q, s, t) => t > 2e4 && t < 2.5e4 ? 40 : 9, 120); assert(r.log.length <= 6); assert.equal(r.a.cur[0], LADDER[r.a.i][0])
for (const [hz, cap, want] of [[60, 60, 60], [120, 60, 60], [90, 60, 90], [144, 60, 72], [60, 30, 30], [120, 30, 30], [90, 30, 30]]) {
  const p = new Pacer(cap); let n = 0, now = 1, last = 0, gaps = []; for (let i = 0; i < hz * 6; i++) { now += 1000 / hz + (i % 3 - 1) * .3; if (p.due(now)) { n++; if (i > hz * 2) gaps.push(now - last); last = now } }
  const fps = 1000 / (gaps.reduce((a, b) => a + b) / gaps.length), jit = Math.max(...gaps) - Math.min(...gaps); console.log(`屏 ${hz}Hz 上限 ${cap} → ${fps.toFixed(1)} fps，间隔抖动 ${jit.toFixed(1)}ms`); assert(Math.abs(fps - want) < 1.5); assert(jit < 2)
}
console.log('全部通过')
