// 乐谱体检：能否编译、长度、旋律与和弦的关系、旋律之间的撞音、音域
import { SONGS, getSong } from '../../site/js/audio/songs/index.js';
import { INST } from '../../site/js/audio/instruments.js';
const only = process.argv[2]; let bad = 0; const NM = ['1', '#1', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7'];
const RNG = { dizi: [64, 93], xiao: [57, 88], hulusi: [58, 88], harmonica: [59, 91], cello: [36, 79], hum: [55, 84], sanxian: [48, 86], nylon: [38, 88], steel: [38, 88], zheng: [48, 91], piano: [30, 96], bass: [28, 60], ebass: [28, 60] };
for (const id of Object.keys(SONGS)) {
  if (only && id !== only) continue; let c; try { c = getSong(id); } catch (e) { console.log('✗', id, e.message); bad++; continue; }
  const msg = [], M = c.meter, at = (b) => c.harmony.find((h) => b >= h.b - 1e-6 && b < h.b + h.d - 1e-6);
  const bar = (b) => { for (const s of c.secs) if (b >= s.b - 1e-6 && b < s.b + s.bars * s.meter - 1e-6) return s.s + ':' + (Math.floor((b - s.b) / s.meter + 1e-6) + 1) + '.' + ((b - s.b) % s.meter + 1).toFixed(1); return b; };
  let strong = 0, ok = 0; const seen = new Set();
  const say = (s) => { if (!seen.has(s)) { seen.add(s); msg.push(s); } };
  for (const n of c.melody) {
    const h = at(n.b); if (!h) continue; const pc = ((n.midi - h.key - h.ch.root) % 12 + 12) % 12, tones = h.ch.pcs.map((p) => ((p - h.ch.root) % 12 + 12) % 12);
    const longN = n.d >= 1, onBeat = Math.abs(n.b - Math.round(n.b)) < 1e-6, st = (n.b % M < 1e-6) || (M === 4 && Math.abs(n.b % M - 2) < 1e-6); if (!(longN || (st && onBeat))) continue; strong++;
    const isT = tones.includes(pc), ten = (pc === 2) || (pc === 9) || (pc === 11 && !h.ch.dom && !tones.includes(10)) || (pc === 5 && h.ch.minor) || (pc === 10 && h.ch.minor);
    if (isT || ten) ok++; const clash = tones.some((t) => (pc - t + 12) % 12 === 1) && !isT;
    if (!isT && (clash || !ten)) say(`${bar(n.b)} ${n.tid} ${NM[((n.midi - h.key) % 12 + 12) % 12]}/${h.ch.name}`);
  }
  const mel = c.melody.filter((n) => n.lead !== false);
  for (let i = 0; i < mel.length; i++) for (let j = i + 1; j < mel.length; j++) { const a = mel[i], b = mel[j]; if (a.tid === b.tid) continue; const o = Math.min(a.b + a.d, b.b + b.d) - Math.max(a.b, b.b); if (o < 0.9) continue; const iv = Math.abs(a.midi - b.midi); if (iv === 1 || iv === 13) say(`${bar(Math.max(a.b, b.b))} ${a.tid}×${b.tid} 小二/小九度 ${o}拍`); }
  for (const [tid, T] of Object.entries(c.song.tracks)) { const ms = c.melody.filter((n) => n.tid === tid).map((n) => n.midi); const ev = c.events.filter((e) => e.tid === tid && e.midi).map((e) => e.midi); const all = ms.concat(ev); if (!all.length) continue; const lo = Math.min(...all), hi = Math.max(...all), r = RNG[T.inst]; if (r && (lo < r[0] || hi > r[1])) say(`音域 ${tid}(${T.inst}) ${lo}-${hi} 超 ${r}`); }
  for (const tid of Object.keys(c.song.tracks)) if (!c.events.some((e) => e.tid === tid)) say('空轨 ' + tid);
  const used = new Set(c.events.map((e) => e.tid)); for (const s of Object.values(c.song.sections)) for (const k of Object.keys(s)) if (!['bars', 'dyn', 'chords', 'rit', 'bpm', 'meter'].includes(k) && !c.song.tracks[k]) say('未知轨 ' + k);
  let mx = 0; for (let t = 0; t < c.length; t += 2) mx = Math.max(mx, c.events.filter((e) => e.t >= t && e.t < t + 2).length);
  console.log(`${id.padEnd(15)} ${c.length.toFixed(0)}s loop ${(c.length - c.loopStart).toFixed(0)}s ev ${c.events.length} 密度 ${(mx / 2).toFixed(0)}/s 合和弦 ${(100 * ok / strong).toFixed(0)}% ${msg.length ? '\n   ' + msg.join(' | ') : ''}`);
}
process.exitCode = bad ? 1 : 0;
