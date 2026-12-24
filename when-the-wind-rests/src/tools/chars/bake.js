// 用法：node tools/chars/bake.js [id ...]   不带参数=全部
import { deflateRawSync } from 'node:zlib'; import { writeFileSync, readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(here, '../../site/js/chars/data');
const defs = {}; for (const f of readdirSync(path.join(here, 'defs')).filter(f => f.endsWith('.js'))) Object.assign(defs, (await import('./defs/' + f)).default);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(defs);
/** 减面之后头发会从帽子里戳出来：凡是头顶方向被帽子盖住的头发顶点，都压回头皮上 */
function tuck(c, parts) {
  const H = c.H, hats = parts.filter(p => /^(hat|cap)$/.test(p.p.name)), hair = parts.filter(p => /^hair/.test(p.p.name)); if (!H || !hats.length) return; let n = 0
  for (const h of hair) for (let i = 0; i < h.V.length; i += 3) {
    const d = [h.V[i] - H.C[0], h.V[i + 1] - H.C[1], h.V[i + 2] - H.C[2]], r = Math.hypot(...d), u = d.map(x => x / r), at = q => [H.C[0] + u[0] * q, H.C[1] + u[1] * q, H.C[2] + u[2] * q]
    let cover = false; for (let q = r - .03; q < r + .05 && !cover; q += .006) cover = hats.some(p => p.p.f(...at(q)) < .004); if (!cover) continue
    let q = r; while (q > .05 && H.base(...at(q)) > .019) q -= .003; if (q < r) { const v = at(q); for (let k = 0; k < 3; k++) h.V[i + k] = v[k]; n++ }
  }
  if (n) console.log('  帽下压发', n)
}
for (const id of ids) {
  const t0 = Date.now(), c = defs[id](); console.log(id); const quiet = ids.length > 3, parts = c.build(!quiet);
  tuck(c, parts);
  // 按 tag 分组排序，便于运行时按 variant 裁剪
  parts.sort((a, b) => (a.p.tag || '').localeCompare(b.p.tag || '')); let nv = 0, ni = 0; for (const p of parts) { nv += p.V.length / 3; ni += p.F.length; }
  const fp = c.facePatch || { V: [], N: [], UV: [], F: [] }, fv = fp.V.length / 3;
  const pos = new Int16Array(nv * 3), nor = new Int8Array(nv * 3), col = new Uint8Array(nv * 4), mat = new Uint8Array(nv), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), idx = new Uint16Array(ni);
  if (nv > 65535) throw Error('顶点过多'); let v0 = 0, i0 = 0; const groups = [];
  for (const p of parts) {
    const n = p.V.length / 3, g = groups.at(-1), tg = p.p.tag || ''; if (!g || g[0] !== tg) groups.push([tg, i0, 0]);
    for (let i = 0; i < n * 3; i++) { pos[v0 * 3 + i] = Math.round(p.V[i] * 12000); nor[v0 * 3 + i] = Math.round(p.N[i] * 127); }
    for (let i = 0; i < n * 4; i++) col[v0 * 4 + i] = Math.round(p.C[i] * 255);
    for (let i = 0; i < n; i++) { mat[v0 + i] = p.p.mat || 0; let s = 0; p.W[i].forEach(([b, w], j) => { si[(v0 + i) * 4 + j] = b; s += sw[(v0 + i) * 4 + j] = Math.round(w * 255); }); sw[(v0 + i) * 4] += 255 - s; }
    for (let i = 0; i < p.F.length; i++) idx[i0 + i] = p.F[i] + v0; v0 += n; i0 += p.F.length; groups.at(-1)[2] += p.F.length;
  }
  const fpos = Int16Array.from(fp.V, x => Math.round(x * 12000)), fnor = Int8Array.from(fp.N, x => Math.round(x * 127)), fuv = Uint16Array.from(fp.UV, x => Math.round(x * 65535)), fidx = Uint16Array.from(fp.F);
  const bufs = { pos, nor, col, mat, si, sw, idx, fpos, fnor, fuv, fidx }, lay = {}; let off = 0; const chunks = [];
  for (const k in bufs) { const b = Buffer.from(bufs[k].buffer, bufs[k].byteOffset, bufs[k].byteLength); lay[k] = [off, bufs[k].length]; chunks.push(b); off += b.length; const pad = (4 - off % 4) % 4; chunks.push(Buffer.alloc(pad)); off += pad; }
  const r = a => a && a.map(x => +x.toFixed(4));
  const head = { ...c.meta, dims: c.meta.dims === 0 ? undefined : { hipY: c.D.hipY, hipX: c.D.hipX, shY: c.D.shY, shX: c.D.shX, hc: c.D.hc && r(c.D.hc), hs: c.D.hs, ankle: c.D.ankle }, tris: ni / 3 + fp.F.length / 3, groups, layout: lay, mats: c.mats.map(m => ({ ...m, a: r(m.a), b: r(m.b), c: r(m.c) })), bones: c.bones.map(b => ({ n: b.name, p: b.parent, o: r(b.pos), ...(b.tail ? { t: r(b.tail) } : {}), ...(b.dyn ? { d: b.dyn } : {}), ...(b.prop ? { prop: 1 } : {}) })) };
  const z = deflateRawSync(Buffer.concat(chunks), { level: 9 });
  writeFileSync(path.join(OUT, id + '.js'), `// 由 tools/chars/bake.js 生成，勿手改。${id}: ${head.tris} 三角形\nexport const head = ${JSON.stringify(head)};\nexport const bin = "${z.toString('base64')}";\n`);
  console.log('  =>', id, head.tris, 'tris', nv + fv, 'verts', c.bones.length, 'bones', (z.length * 4 / 3 / 1024 | 0) + 'KB', Date.now() - t0 + 'ms');
}
