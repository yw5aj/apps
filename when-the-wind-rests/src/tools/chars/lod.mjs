// 给烘焙好的角色加两级精简索引（共用同一份顶点，只多一段索引）：
//   lod1 约 35%：手机上/远处的人；lod2 约 10%：影子和水面倒影。
// 用法：node tools/chars/lod.mjs [id ...]   可反复跑（会先去掉旧的 lod）。bake.js 重新烘焙后要再跑一次。
import { MeshoptSimplifier as S } from 'meshoptimizer'
import { inflateRawSync, deflateRawSync } from 'node:zlib'; import { readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../site/js/chars/data')
await S.ready; S.useExperimentalFeatures = true
const LV = [{ k: 'idx1', ratio: .30, err: .012 }, { k: 'idx2', ratio: .09, err: .035 }]
const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(DIR).map(f => f.replace('.js', ''))
/** 减面会留下叠在一起的同一个三角（半透明时一处画好几遍，成了黑点）：位置、朝向都一样的只留一个；压扁成一条线的也去掉 */
function dedupe(r, p) {
  const seen = new Set(), o = []; let n = 0
  for (let i = 0; i < r.length; i += 3) { const k = [r[i], r[i + 1], r[i + 2]].map(v => p[v * 3] + ',' + p[v * 3 + 1] + ',' + p[v * 3 + 2]); if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) { n++; continue } const m = k.indexOf([...k].sort()[0]), q = k[m] + '|' + k[(m + 1) % 3] + '|' + k[(m + 2) % 3]; if (seen.has(q)) { n++; continue } seen.add(q); o.push(r[i], r[i + 1], r[i + 2]) }
  return [Uint32Array.from(o), n]
}
for (const id of ids) {
  const { head, bin } = await import(path.join(DIR, id + '.js') + '?t=' + Date.now()), buf = inflateRawSync(Buffer.from(bin, 'base64')), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), L = head.layout, A = (T, k) => new T(ab, L[k][0], L[k][1])
  const p16 = A(Int16Array, 'pos'), n8 = A(Int8Array, 'nor'), col = A(Uint8Array, 'col'), mat = A(Uint8Array, 'mat'), idx = A(Uint16Array, 'idx'), nv = p16.length / 3
  const pos = Float32Array.from(p16, v => v / 12000), at = new Float32Array(nv * 7); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { at[i * 7 + k] = n8[i * 3 + k] / 127; at[i * 7 + 3 + k] = col[i * 4 + k] / 255 } at[i * 7 + 6] = mat[i] }
  const out = {}; let msg = ''
  for (const l of LV) {
    const parts = [], groups = []; let at0 = 0
    for (const [tag, s, c] of head.groups) {
      const src = Uint32Array.from(idx.subarray(s, s + c)), tgt = Math.max(3, Math.floor(c * l.ratio / 3) * 3)
      const [r] = S.simplifyWithAttributes(src, pos, 3, at, 7, l.k === 'idx1' ? [.12, .12, .12, .3, .3, .3, .5] : [.05, .05, .05, .02, .02, .02, .02], null, tgt, l.err, l.k === 'idx2' ? ['Prune'] : [])
      const [q, dup] = dedupe(r, p16); if (dup) msg += ` 去重${dup}`; parts.push(q); groups.push([tag, at0, q.length]); at0 += q.length
    }
    const all = new Uint16Array(at0); let o = 0; for (const r of parts) { all.set(r, o); o += r.length } out[l.k] = { all, groups }; msg += ` ${l.k}=${at0 / 3}`
  }
  // 重新打包：原有各段照抄，后面接 idx1/idx2
  const lay = {}, ch = []; let off = 0; const push = (k, b, n) => { lay[k] = [off, n]; ch.push(b); off += b.length; const pad = (4 - off % 4) % 4; ch.push(Buffer.alloc(pad)); off += pad }
  for (const k in L) if (!/^idx[12]$/.test(k)) { const T = { pos: 2, nor: 1, idx: 2, fpos: 2, fnor: 1, fuv: 2, fidx: 2 }[k] || 1; push(k, buf.subarray(L[k][0], L[k][0] + L[k][1] * T), L[k][1]) }
  for (const k in out) push(k, Buffer.from(out[k].all.buffer), out[k].all.length)
  const h2 = { ...head, lods: LV.map(l => out[l.k].groups), layout: lay }, z = deflateRawSync(Buffer.concat(ch), { level: 9 })
  writeFileSync(path.join(DIR, id + '.js'), `// 由 tools/chars/bake.js + lod.mjs 生成，勿手改。${id}: ${head.tris} 三角形\nexport const head = ${JSON.stringify(h2)};\nexport const bin = "${z.toString('base64')}";\n`)
  console.log(id.padEnd(12), 'full=' + idx.length / 3 + msg, (z.length * 4 / 3 / 1024 | 0) + 'KB (原', (bin.length / 1024 | 0) + 'KB)')
}
