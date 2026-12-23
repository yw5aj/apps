// 纸：立绘 / 纸怪 / 甲马 / 图标 / 装饰。全部代码刻印，同步可取，带缓存。说明见 docs/ART.md
import { DRAW, PORTRAIT_IDS, ENEMY_IDS, JIAMA_IDS, JIAMA_NAMES, ICON_IDS, STAMP_IDS, ORNAMENT_IDS, EXPR_IDS, POSES, CAT_COLOR_IDS, foeSize } from './draw.js';
import { newCanvas, drainPool } from './press.js';
export { PORTRAIT_IDS, ENEMY_IDS, JIAMA_IDS, JIAMA_NAMES, ICON_IDS, STAMP_IDS, ORNAMENT_IDS, EXPR_IDS, POSES, CAT_COLOR_IDS, foeSize };

// —— 画幅与内存：手机默认小一号 ——
const small = typeof screen !== 'undefined' && Math.min(screen.width, screen.height) < 620;
const Q = { portrait: small ? 768 : 1024, paper: small ? 0.7 : 0.9, boss: small ? 0.7 : 1, jiama: small ? 0.75 : 1, budget: (small ? 64 : 220) * 1e6 };
/** 调画幅/缓存上限：{portrait:高, paper:倍率, boss:倍率, jiama:倍率, budget:字节} */
export function setQuality(o) { Object.assign(Q, o); cache.clear(); bytes = 0; }

// —— LRU 缓存（按字节） ——
const cache = new Map(); let bytes = 0; const size = (c) => c.width * c.height * 4;
function put(k, c) { if (!c || cache.has(k)) return c; cache.set(k, c); bytes += size(c); for (const [q, v] of cache) { if (bytes <= Q.budget || q === k) break; cache.delete(q); bytes -= size(v); } return c; }
function hit(k) { const c = cache.get(k); if (c) { cache.delete(k); cache.set(k, c); } return c; }
const key = (j) => j[0] + '|' + j[1] + '|' + (j[2] ?? '') + '|' + (j[3] ? JSON.stringify(j[3]) : '');
const get = (j) => { const k = key(j); return hit(k) || put(k, DRAW[j[0]](j[1], j[2], j[3])); };

const jobs = {
  portrait: (id, expr = 'normal', o = {}) => ['portrait', id, expr, { h: Q.portrait, ...o }],
  paper: (id, pose = 'idle', o = {}) => ['paper', id, pose, { scale: ENEMY_IDS.includes(id) && foeSize(id).boss ? Q.boss : Q.paper, ...o }],
  jiama: (id, o = {}) => ['jiama', id, '', { scale: Q.jiama, ...o }],
  icon: (id, px = 128) => ['icon', String(id).replace(/^item:/, ''), Math.round(px)],
  ornament: (id, o = {}) => ['ornament', id, '', { scale: 1, ...o }],
};
/** 半身像 canvas，透明底，宽:高=3:4。o:{h 高, variant:'postbag'(周逸)|'uniform'(阿奶，第五章), color(猫)} 没有的 id 返回 null */
export const portrait = (id, expr, o) => get(jobs.portrait(id, expr, o));
/** 纸怪 canvas，透明底，四个姿势同尺寸；脚底在离下缘 24*scale 处，水平居中，面朝画面右。o:{scale} */
export const paper = (id, pose, o) => get(jobs.paper(id, pose, o));
/** 甲马 480x720 竖幅。o:{scale} */
export const jiamaArt = (id, o) => get(jobs.jiama(id, o));
/** 图标 canvas（正方形，像素边长 px；高分屏请传 css 尺寸 x devicePixelRatio）。没有的返回 null */
export const icon = (id, px) => get(jobs.icon(id, px));
/** 装饰件。名字与参数见 docs/ART.md */
export const ornament = (id, o) => get(jobs.ornament(id, o));

// —— 预热 ——
const COMMON = ['normal', 'smile', 'surprised', 'deadpan', 'tired', 'laugh', 'sad', 'angry'];
/** 'zhouyi'（常用 8 表情）| 'zhouyi:cry' | 'zhouyi@postbag' | 'weidu'（4 姿势）| 'kailu' | 'icons' | 'jiama' | 'icon:baba' | 'ornament:title' */
function expand(id) {
  const [a, b] = String(id).split(':'), [who, variant] = a.split('@'), o = variant ? { variant } : {};
  if (a === 'icon') return [jobs.icon(b)]; if (a === 'ornament') return [jobs.ornament(b)]; if (a === 'icons') return ICON_IDS.map((i) => jobs.icon(i)); if (a === 'jiama') return (b ? [b] : JIAMA_IDS).map((i) => jobs.jiama(i));
  if (PORTRAIT_IDS.includes(who)) return (b ? [b] : who === 'cat' || who === 'shiluozi' || who === 'cormorant' || who === 'monk' ? ['normal', 'closed'] : COMMON).map((e) => jobs.portrait(who, e, o));
  if (ENEMY_IDS.includes(a)) return (b ? [b] : POSES).map((e) => jobs.paper(a, e)); if (JIAMA_IDS.includes(a)) return [jobs.jiama(a)]; return [];
}
let wk; // Promise<Worker|null>
/** 先按网址起 worker；沙盒 iframe（源是 null）不让，就用一小段 blob 引导它去 import；都不行才回主线程 */
function getWorker() {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return wk ||= Promise.resolve(null);
  const url = new URL('./worker.js', import.meta.url).href;
  const start = (src, blob) => new Promise((res) => {
    let w; const no = () => { clearTimeout(t); try { w?.terminate(); } catch {} if (blob) URL.revokeObjectURL(src); res(null); }, t = setTimeout(no, 5000);
    try { w = blob ? new Worker(src) : new Worker(src, { type: 'module' }); w.onerror = no; w.onmessage = () => { clearTimeout(t); w.onmessage = null; w.onerror = null; res(w); }; } catch { no(); }
  });
  return wk ||= start(url).then((w) => { if (w) return w; try { return start(URL.createObjectURL(new Blob([`import(${JSON.stringify(url)})`], { type: 'text/javascript' })), true); } catch { return null; } });
}
let busy = false;
/** 造地图时让路：没有 worker 的环境里，主线程先别刻版 */
export const setBusy = (b) => { busy = b; };
let seq = 0; const wait = new Map();
function viaWorker(w, job) {
  if (!w.onmessage) w.onmessage = ({ data }) => { const f = wait.get(data.n); wait.delete(data.n); f && f(data); };
  return new Promise((res) => { const n = ++seq; wait.set(n, res); w.postMessage({ n, job }); });
}
const breathe = () => new Promise((r) => (typeof requestAnimationFrame === 'undefined' || document.hidden ? setTimeout(r, 0) : requestAnimationFrame(() => setTimeout(r, 0))));
const flying = new Map();
/** 没有就在后台印好放进缓存，返回 Promise<canvas|null>；同一张不会重复印 */
export function ensure(j, w) {
  const k = key(j), c = hit(k); if (c) return Promise.resolve(c); if (flying.has(k)) return flying.get(k);
  const p = (async () => {
    let c = null; if (w === undefined) w = await getWorker();
    if (w) { const r = await viaWorker(w, j); if (r.b) { c = newCanvas(r.b.width, r.b.height); c.getContext('2d').drawImage(r.b, 0, 0); r.b.close(); } }
    if (!c) { do await breathe(); while (busy); try { c = DRAW[j[0]](j[1], j[2], j[3]); } catch (e) { console.warn('[art] ' + k, e); } }
    return put(k, c);
  })().finally(() => flying.delete(k));
  flying.set(k, p); return p;
}
/** 列表用的小甲马：印好了直接给 canvas，没印好给 Promise */
export const jiamaThumb = (id) => { const j = jobs.jiama(id, { scale: small ? 0.45 : 0.6 }); return hit(key(jobs.jiama(id))) || hit(key(j)) || ensure(j); };
/** 纸怪：后台印好再给（进战斗前用） */
export const paperLater = (id, pose) => { const j = jobs.paper(id, pose); return hit(key(j)) || ensure(j); };
export const portraitLater = (id, expr, o) => { const j = jobs.portrait(id, expr, o); return hit(key(j)) || ensure(j); };
/** 分批预热；优先走 worker，不卡帧。onProgress(0..1)。可以不 await。 */
export async function preload(ids, onProgress) {
  const seen = new Set(), todo = [].concat(ids || []).flatMap(expand).filter((j) => { const k = key(j); if (seen.has(k) || cache.has(k)) return false; seen.add(k); return true; });
  if (!todo.length) { onProgress?.(1); return; }
  const w = todo.length > 1 || wk ? await getWorker() : null; let done = 0;
  for (const j of todo) {
    await ensure(j, w);
    onProgress?.(++done / todo.length);
  }
}
/** 换章/进菜单时可放掉缓存 */
export function clearCache() { cache.clear(); bytes = 0; drainPool(); }
export const cacheInfo = () => ({ n: cache.size, mb: Math.round(bytes / 1e6) });
