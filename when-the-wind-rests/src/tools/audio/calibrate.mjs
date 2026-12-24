// 量每件乐器的 K 加权响度，写回 loudness.js 的 TRIM；顺便报告渲染耗时、音准、异常值
import fs from 'node:fs';
import { INST } from '../../site/js/audio/instruments.js';
import { Biquad, runSync } from '../../site/js/audio/dsp.js';
import * as L from '../../site/js/audio/loudness.js';
const R = { bass: [38, 43], ebass: [38, 43], cello: [50, 57], drone: [43, 50], bowl: [62, 67], crystal: [74, 79], musicbox: [74, 79], celesta: [74, 79], dizi: [74, 79], xiao: [64, 69], hum: [66, 71], blip: [60, 72] };
function kloud(bufs, sr) { // 取最响 400ms 块的平均（前 1.2 秒）
  let e = 0, n = 0;
  for (const b0 of bufs) { const b = b0.slice(0, Math.floor(sr * 1.2)); new Biquad('hs', 1680, .7, sr, 4).run(b); new Biquad('hp', 38, .5, sr).run(b); let best = 0; const w = Math.floor(sr * .3); for (let s = 0; s + w <= Math.max(b.length, w); s += w >> 2) { let q = 0; for (let i = s; i < s + w; i++) q += (b[i] || 0) ** 2; best = Math.max(best, q / w); } e += best; n++; }
  return -0.691 + 10 * Math.log10(e / n + 1e-12);
}
const out = {}; let bad = 0;
for (const [id, I] of Object.entries(INST)) {
  const t0 = performance.now(); let bufs = [], cnt = 0;
  const push = (r) => { cnt++; if (Array.isArray(r)) bufs.push(...r); else bufs.push(r); };
  const [a, b] = R[id] || [55, 67];
  if (I.kind === 'phrase') push(runSync(I.render([{ t: 0, d: .8, midi: a, vel: .8 }, { t: .8, d: .8, midi: b, vel: .8 }])));
  else if (I.kind === 'drum') for (let v = 0; v < I.vars; v++) push(I.render(v)); else for (const m of [a, b]) push(runSync(I.render(m, 1)));
  const ms = (performance.now() - t0) / cnt; let dc = 0, nan = false;
  for (const x of bufs) { let s = 0; for (const v of x) { if (!Number.isFinite(v)) nan = true; s += v; } dc = Math.max(dc, Math.abs(s / x.length)); }
  const l = kloud(bufs, I.sr); out[id] = +(-20 - l).toFixed(1); if (nan || dc > .01) bad++;
  console.log(id.padEnd(10), I.kind.padEnd(7), 'LUFS', l.toFixed(1), 'ms', ms.toFixed(1), 'dc', dc.toFixed(4), nan ? 'NaN!' : '');
}
fs.writeFileSync(new URL('../../site/js/audio/loudness.js', import.meta.url), `// 自动生成：tools/audio/calibrate.mjs（乐器）与 tools/audio/render.mjs（曲目）\nexport const TRIM = ${JSON.stringify(out)};\nexport const SONG_GAIN = ${JSON.stringify(L.SONG_GAIN)};\n`);
console.log('bad', bad);
