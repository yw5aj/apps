// 在后台线程印版，印好把 ImageBitmap 传回去。起不来也没关系，index.js 会退回主线程。
import { DRAW } from './draw.js';
self.onmessage = ({ data: { n, job } }) => {
  try { const c = job ? DRAW[job[0]](job[1], job[2], job[3]) : null, b = c && c.transferToImageBitmap(); self.postMessage({ n, b }, b ? [b] : []); } catch (e) { self.postMessage({ n, err: String(e && e.message) }); }
};
self.postMessage({ hello: 1 });
