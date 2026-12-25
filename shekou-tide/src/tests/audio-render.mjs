// Offline renderer for listening and analysis: node tests/audio-render.mjs songs|sfx|engines [filter] → /tmp/audio/*.wav
import fs from 'node:fs';
import { dspFactory } from '../js/audio/dsp.js'; import { instrumentsFactory } from '../js/audio/instruments.js'; import { sequencerFactory } from '../js/audio/sequencer.js'; import { songsFactory } from '../js/audio/songs.js';
export const SR = 48000; export const OUT = '/tmp/audio'; fs.mkdirSync(OUT, { recursive: true });
export function wav(file, chans, sr = SR) {
  const n = chans[0].length, c = chans.length, b = Buffer.alloc(44 + n * c * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * c * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * c * 2, 28); b.writeUInt16LE(c * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * c * 2, 40);
  let o = 44; for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) { b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(chans[k][i] * 32767))), o); o += 2; } fs.writeFileSync(file, b);
}
export function renderSong(id, { sr = SR, seconds = 400, seed = 1, stems = false, startBar = 0 } = {}) {
  const D = dspFactory(), I = instrumentsFactory(D, sr), Q = sequencerFactory(D, I, sr), M = songsFactory(), song = M.songs[id]; const p = new Q.Player(song, { seed, startBar, loop: false }); const parts = p.stems.map(() => [[], []]), marks = []; let done = false, t = 0;
  while (!done && t < seconds) { const r = p.render(sr); r.stems.forEach(([L, R], i) => { parts[i][0].push(L); parts[i][1].push(R); }); for (const m of r.marks) marks.push({ ...m, t: t + m.at / sr }); done = r.done; t++; }
  const cat = (a) => { const o = new Float32Array(a.length * sr); a.forEach((x, i) => o.set(x, i * sr)); return o; }; const S = parts.map(([l, r]) => [cat(l), cat(r)]); if (stems) return { stems: S, marks, seconds: t, names: p.stems };
  const L = S[0][0], R = S[0][1]; for (let k = 1; k < S.length; k++) for (let i = 0; i < L.length; i++) { L[i] += S[k][0][i]; R[i] += S[k][1][i]; } return { L, R, marks, seconds: t };
}
if (process.argv[1] === import.meta.filename) {
  const [, , what = 'songs', filter = ''] = process.argv;
  if (what === 'songs') { const M = songsFactory(); for (const id in M.songs) { if (filter && !filter.split(',').includes(id)) continue; const a = performance.now(), r = renderSong(id); wav(`${OUT}/song_${id}.wav`, [r.L, r.R]); fs.writeFileSync(`${OUT}/song_${id}.json`, JSON.stringify(r.marks)); console.log(id, r.seconds + 's', 'render x' + (r.seconds / ((performance.now() - a) / 1000)).toFixed(1)); } }
  if (what === 'sfx') { const { sfxFactory } = await import('../js/audio/sfxlib.js'); const D = dspFactory(), X = sfxFactory(D, SR); for (const k in X.defs) { if (filter && !k.startsWith(filter)) continue; const n = X.defs[k].n || 1; for (let i = 0; i < n; i++) { const a = performance.now(), b = X.render(k, i); wav(`${OUT}/sfx_${k}_${i}.wav`, b); console.log(k, i, (b[0].length / SR).toFixed(2) + 's', Math.round(performance.now() - a) + 'ms'); } } }
  if (what === 'engines') { const { engineFactory } = await import('../js/audio/enginelib.js'); const E = engineFactory(); for (const k in E.types) { if (filter && k !== filter) continue; const a = performance.now(), o = E.sweep(k, SR); wav(`${OUT}/eng_${k}.wav`, [o]); console.log(k, (o.length / SR).toFixed(1) + 's', 'x' + (o.length / SR / ((performance.now() - a) / 1000)).toFixed(0)); } }
}
