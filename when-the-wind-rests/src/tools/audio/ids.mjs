// 证明全工程用到的声音 id 都有着落。扫剧本指令、audio.* 调用、地图 music/amb 字段
import fs from 'node:fs'; import path from 'node:path';
const R = new URL('../../site/js/', import.meta.url).pathname, A = await import('../../site/js/audio/index.js');
const use = { music: new Map(), amb: new Map(), sfx: new Map() }, dyn = [];
const add = (k, id, f) => { if (!id || id === 'none' || id === 'stop' || /^[\d.]+$/.test(id)) return; const m = use[k]; if (!m.has(id)) m.set(id, new Set()); m.get(id).add(f); };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'audio' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []));
const K = { music: 'music', jingle: 'music', preload: 'music', ambience: 'amb', amb: 'amb', sfx: 'sfx' };
for (const f of walk(R)) {
  const s = fs.readFileSync(f, 'utf8'), n = path.relative(R, f);
  for (const m of s.matchAll(/^[ \t]*!(music|amb|sfx)[ \t]+([^\n\r]+)/gm)) for (const w of (m[1] === 'amb' ? m[2].split(/\/\//)[0].trim().split(/[\s,+]+/) : [m[2].trim().split(/\s+/)[0]])) add(m[1], w, n);
  // 函数调用：取第一个实参里的所有字符串（含三元、数组）
  for (const m of s.matchAll(/(?:\.|\b)(music|jingle|(?<=audio\??\.)preload|ambience|amb|sfx|sound|snd)\??\.?\(([^;\n]{0,160})/g)) { let d = 1, i = 0, q = null; const a = m[2]; for (; i < a.length; i++) { const c = a[i]; if (q) { if (c === q) q = null; continue; } if ("'\"`".includes(c)) { q = c; continue; } if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (--d === 0) break; } else if (c === ',' && d === 1) break; } const arg = a.slice(0, i), ss = [...arg.matchAll(/['"`]([\w]+)['"`]/g)].map((x) => x[1]); if (ss.length) ss.forEach((x) => add(K[m[1]] || 'sfx', x, n)); if (!ss.length || /\$\{|\+/.test(arg)) if (arg.trim()) dyn.push(n + ': ' + m[0].slice(0, 90)); }
  for (const m of s.matchAll(/\b(music|bgm|amb|ambience|sfx|sound)\s*:\s*(\[[^\]]*\]|['"][\w]+['"])/g)) for (const x of m[2].matchAll(/['"](\w+)['"]/g)) add({ bgm: 'music', music: 'music', amb: 'amb', ambience: 'amb' }[m[1]] || 'sfx', x[1], n);
}
let miss = 0;
for (const k of ['music', 'amb', 'sfx']) { const L = [...use[k]].sort(), bad = L.filter(([id]) => !A.resolve(k, id)); miss += bad.length; console.log(`\n[${k}] 用到 ${L.length} 个，缺 ${bad.length}`); if (process.argv.includes('-v')) console.log(L.map(([id]) => { const r = [].concat(A.resolve(k, id) || '✗').join('+'); return r === id ? id : id + '→' + r; }).join('  ')); for (const [id, s] of bad) console.log('  ✗', id, '←', [...s].join(' ')); }
if (process.argv.includes('-v')) console.log('\n动态拼接（人工看）:\n' + dyn.join('\n'));
process.exitCode = miss ? 1 : 0;
