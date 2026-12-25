// Sound factory: turns the synthesis libraries into buffers without touching the frame. Two workers (effects, music) made from blob URLs;
// when a sandbox refuses workers the same code runs here in small slices inside a millisecond budget.
import { dspFactory } from './dsp.js'; import { instrumentsFactory } from './instruments.js'; import { sequencerFactory } from './sequencer.js';
import { songsFactory } from './songs.js'; import { sfxFactory } from './sfxlib.js'; import { engineFactory } from './enginelib.js';

/** Runs in the worker and, as the fallback, on the page. handle(message) → reply with transferable buffers. */
export function brainFactory(dsp, instruments, sequencer, songs, sfx, engine) {
  const D = dsp(), M = songs(), cache = {}, players = {};
  const at = (sr) => cache[sr] ||= (() => { const I = instruments(D, sr); return { S: sfx(D, sr), Q: sequencer(D, I, sr) }; })();
  const songOf = (m) => { const s = M.songs[m.song]; return m.bpm ? { ...s, bpm: m.bpm } : s; };
  function open(m) { players[m.key] = new (at(m.sr).Q.Player)(songOf(m), m.opts || {}); }
  function handle(m) {
    if (m.cmd === 'sfx') return { bufs: at(m.sr).S.render(m.name, m.take) };
    if (m.cmd === 'engine') return { bufs: [engine().loop(m.type, m.sr, m.rpm, m.load)] };
    if (m.cmd === 'ir') { const n = Math.floor(m.sr * m.secs), i = new Float32Array(n), L = new Float32Array(n), R = new Float32Array(n); i[0] = 1; new D.Verb(m.sr, { t60: m.secs * 0.8, damp: m.damp, pre: 0.006, size: 1.35 }).add(i, L, R, n, 0.5); let e = 0; for (let k = 0; k < n; k++) e += L[k] * L[k]; const g = 1 / Math.sqrt(e + 1e-9); for (let k = 0; k < n; k++) { L[k] *= g; R[k] *= g; } return { bufs: [L, R] }; }
    if (m.cmd === 'whole') { const p = new (at(m.sr).Q.Player)(songOf(m), { seed: 3, loop: false }), L = [], R = []; let n = 0, r; do { r = p.render(m.sr >> 1); L.push(r.stems[0][0]); R.push(r.stems[0][1]); n += m.sr >> 1; } while (!r.done && n < m.sr * 30); const j = (a) => { const o = new Float32Array(n); a.forEach((x, i) => o.set(x, i * (m.sr >> 1))); return o; }; return { bufs: [j(L), j(R)] }; }
    if (m.cmd === 'open') { open(m); return {}; }
    if (m.cmd === 'close') { delete players[m.key]; return {}; }
    if (m.cmd === 'pull') { const p = players[m.key]; if (!p) return { gone: true }; const r = p.render(m.n); return { bufs: r.stems.flat(), marks: r.marks, done: r.done }; }
    return {};
  }
  return { handle, players };
}

const LIBS = [dspFactory, instrumentsFactory, sequencerFactory, songsFactory, sfxFactory, engineFactory];
const source = () => `const brain=(${brainFactory})(${LIBS.map((f) => `(${f})`).join(',')});
let q=[],busy=false;const run=()=>{const m=q.shift();if(!m){busy=false;return;}let r;try{r=brain.handle(m);}catch(e){r={error:String(e&&e.stack||e)};}r.id=m.id;postMessage(r,(r.bufs||[]).map(b=>b.buffer));setTimeout(run,0);};
onmessage=e=>{const m=e.data;if(m.cmd==='pull'||m.cmd==='open'||m.cmd==='close')q.unshift(m),q.sort((a,b)=>(a.pri??5)-(b.pri??5)||a.id-b.id);else{q.push(m);q.sort((a,b)=>(a.pri??5)-(b.pri??5)||a.id-b.id);}if(!busy){busy=true;setTimeout(run,0);}};postMessage({ready:true});`;

export function createFarm({ forceLocal = false } = {}) {
  let nextId = 1, local = null, url = null; const waiting = new Map(), slow = []; const stats = { local: false, errors: [] };
  const boxes = {};
  function box(kind) {
    if (boxes[kind]) return boxes[kind]; const b = { w: null, sent: [], ok: false }; boxes[kind] = b;
    if (!forceLocal) try { url ||= URL.createObjectURL(new Blob([source()], { type: 'text/javascript' })); b.w = new Worker(url); b.w.onmessage = (e) => { if (e.data.ready) { b.ok = true; return; } settle(e.data); }; b.w.onerror = (e) => { e.preventDefault?.(); goLocal(b); }; setTimeout(() => { if (!b.ok) goLocal(b); }, 9000); } catch { b.w = null; }
    return b;
  }
  /** the worker never came up: replay what it was asked on this thread */
  function goLocal(b) { if (b.ok || !b.w) return; try { b.w.terminate(); } catch { /* already dead */ } b.w = null; for (const m of b.sent) if (waiting.has(m.id)) slow.push(m); }
  function settle(r) { const p = waiting.get(r.id); if (!p) return; waiting.delete(r.id); if (r.error) { if (stats.errors.length < 20) stats.errors.push(r.error); p(null); } else p(r); }
  function ask(kind, m) { m.id = nextId++; return new Promise((res) => { waiting.set(m.id, res); const b = box(kind); if (b.w) { if (!b.ok) b.sent.push(m); b.w.postMessage(m); } else { stats.local = true; slow.push(m); } }); }
  const HEAVY = new Set(['crowd', 'cicada', 'sea', 'cheer', 'horn_ferry', 'city', 'tunnel']);     // long renders: only while nobody is driving
  /** fallback pump: call once per frame with a budget in ms; calm = a hitch would not be noticed (title, pause, cutscene) */
  function pump(ms, calm = false) {
    if (!slow.length) return; local ||= brainFactory(...LIBS); const t0 = performance.now(), ok = () => performance.now() - t0 < ms; slow.sort((a, b) => (a.pri ?? 5) - (b.pri ?? 5) || a.id - b.id);
    let i = 0; while (i < slow.length && ok()) { const m = slow[i]; if (!calm && (m.cmd === 'whole' || HEAVY.has(m.name))) { i++; continue; } if (m.cmd === 'pull') { const p = local.players[m.key]; if (p && !p.prepare(m.n, ok)) return; } slow.splice(i, 1); let r; try { r = local.handle(m); } catch (e) { r = { error: String(e?.stack || e) }; } r.id = m.id; settle(r); }
  }
  return { ask, pump, stats, get isLocal() { return stats.local; }, dispose() { for (const k in boxes) boxes[k].w?.terminate(); if (url) URL.revokeObjectURL(url); } };
}
