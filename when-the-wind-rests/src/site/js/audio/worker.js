// 后台线程里合成音色，做好把波形传回去，主线程只管画面。起不来也没关系：player.js 会退回主线程分片做。
import { SPACES, impulse, runSync } from './dsp.js';
import { INST } from './instruments.js';
import { BEDS } from './ambience.js';
import { clearSfxMemo, renderSfx } from './sfx.js';
import { convolve } from './conv.js';
const MAKE = { inst: (id, ...a) => INST[id].render(...a), ir: (space, sr) => impulse(sr, SPACES[space]), bed: (b) => BEDS[b].make(), sfx: renderSfx };
self.onmessage = ({ data: { n, job, end, conv, ir, x, far } }) => {
  if (conv) { const ch = convolve(conv, ir, x, far); return self.postMessage({ n, ch }, ch.map((c) => c.buffer)); }
  if (end) return clearSfxMemo();
  try {
    let r = MAKE[job[0]](...job.slice(1)); if (r && typeof r.next === 'function') r = runSync(r);
    const ch = (Array.isArray(r) ? r : [r]).map((c) => c.slice()); // 复制一份再传：有的波形库里还要接着用
    self.postMessage({ n, ch }, ch.map((c) => c.buffer));
  } catch (e) { self.postMessage({ n, err: String(e && e.message) }); }
};
self.postMessage({ hello: 1 });
