// 烘焙数据加载：data/<id>.js 是 deflate+base64 的 JS 模块（动态 import，不走 fetch，沙盒里也稳）
import * as THREE from 'three';
import { grab } from '../net.js';
const cache = new Map(), jobs = new Map();
export const cached = id => cache.get(id);
export function load(id) { if (!jobs.has(id)) jobs.set(id, grab(new URL(`./data/${id}.js`, import.meta.url).href).then(decode).then(d => { cache.set(id, d); return d; }).catch(e => { jobs.delete(id); throw e; })); return jobs.get(id); }
async function decode({ head, bin }) {
  const s = atob(bin), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const buf = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(), L = head.layout, A = (T, k) => new T(buf, L[k][0], L[k][1]);
  const pos = q => { const a = A(Int16Array, q), f = new Float32Array(a.length); for (let i = 0; i < a.length; i++) f[i] = a[i] / 12000; return f; }, B = (a, n, z) => new THREE.BufferAttribute(a, n, z);
  const nor = q => { const a = A(Int8Array, q), n = a.length / 3, o = new Int8Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = a[i * 3]; o[i * 4 + 1] = a[i * 3 + 1]; o[i * 4 + 2] = a[i * 3 + 2]; } const ib = new THREE.InterleavedBuffer(o, 4); return new THREE.InterleavedBufferAttribute(ib, 3, 0, true); };
  const mat = A(Uint8Array, 'mat'), n = mat.length, m4 = new Float32Array(n); m4.set(mat);
  const d = { head, attr: { position: B(pos('pos'), 3), normal: nor('nor'), aCol: B(A(Uint8Array, 'col'), 4, true), aMat: B(m4, 1), skinIndex: B(A(Uint8Array, 'si'), 4), skinWeight: B(A(Uint8Array, 'sw'), 4, true) } };
  const idx = A(Uint16Array, 'idx'); const ix = [idx, ...(head.lods || []).map((_, i) => A(Uint16Array, 'idx' + (i + 1)))]; d.levels = ix.length;
  /** lv: 0 原样 1 远看 2 影子/倒影 */
  d.indexFor = (hide, lv = 0) => { const idx = ix[lv], g = (lv ? head.lods[lv - 1] : head.groups).filter(([t]) => !hide?.(t)), o = new Uint16Array(g.reduce((a, b) => a + b[2], 0)); let k = 0; for (const [, s, c] of g) { o.set(idx.subarray(s, s + c), k); k += c; } return new THREE.BufferAttribute(o, 1); };
  if (L.fpos[1]) { const g = d.face = new THREE.BufferGeometry(), p = pos('fpos'), fn = p.length / 3, hb = head.bones.findIndex(b => b.n === 'head'), si = new Uint8Array(fn * 4), sw = new Uint8Array(fn * 4); for (let i = 0; i < fn; i++) { si[i * 4] = hb; sw[i * 4] = 255; } g.setAttribute('position', B(p, 3)); g.setAttribute('normal', nor('fnor')); g.setAttribute('uv', B(A(Uint16Array, 'fuv'), 2, true)); g.setAttribute('skinIndex', B(si, 4)); g.setAttribute('skinWeight', B(sw, 4, true)); g.setIndex(B(A(Uint16Array, 'fidx'), 1)); }
  return d;
}
