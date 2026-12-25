// One voice at a time. Conversations have a priority; a stronger one cuts in and the weaker one picks up its thread again afterwards.
import { clamp } from '../../core/util.js';

// What people say when they pick up an interrupted story. Only used for banter, only after a real gap.
const RESUME = {
  小满: ['我刚说到哪了？哦对。', '接着讲啊。', '别打岔。刚才说——'],
  炳叔: ['刚才讲到哪？', '听我讲完。'],
  芳姐: ['我还没讲完。', '继续。计时也继续。'],
  老魏: ['话说一半，等于绳子断一半。', '接着说。'],
  高俊: ['刚才那段掐掉，重来。', '回到主题。'],
  高海生: ['……我接着说。', '刚才讲到——'],
};
export const lineTime = (text) => clamp(0.75 + [...text].length * 0.155, 1.25, 5.2);
export const parseLine = (l) => { if (typeof l !== 'string') return l; const [who, text, dur] = l.split('|'); return { who, text, dur: dur ? +dur : lineTime(text) }; };

export function createDialogue(ctx, rand = Math.random) {
  let cur = null, gap = 0; const stack = [], bags = new Map(), history = [];
  const show = (c) => {
    const L = c.lines[c.i]; c.t = 0; c.dur = L.dur; c.shown = true;
    history.push(L); if (history.length > 60) history.shift();
    if (ctx.ui?.subtitle && !ctx.ui.subtitleFromBus) ctx.ui.subtitle(L.who, L.text, L.dur + 0.15); else ctx.bus.emit('subtitle', { who: L.who, text: L.text, dur: L.dur + 0.15 });
    if (L.sign) ctx.bus.emit('sign', { who: L.who, sign: L.sign, text: L.text });
    ctx.audio?.blip?.(L.who); L.on?.();
  };
  const finish = (c, cut) => { c.done = true; c.cut = !!cut; if (cur === c) { cur = null; gap = 0.12; } };
  const api = {
    history, get current() { return cur; }, get busy() { return !!cur || stack.length > 0; }, get line() { return cur?.shown ? cur.lines[cur.i] : null; },
    /** prio 1 banter, 2 bark, 3 story. Weaker talk never overlaps: it is dropped, or parked when `queue` is set. */
    say(lines, { prio = 3, resume = prio === 1, queue = prio === 3, when = null, tag = '' } = {}) {
      const c = { lines: lines.map(parseLine), i: 0, t: 0, prio, resume, when, tag, done: false, shown: false };
      if (!c.lines.length) { c.done = true; return c; }
      if (!cur) cur = c;
      else if (prio > cur.prio) { const old = cur; if (old.resume && !old.done) { old.shown = false; old.parked = true; stack.push(old); } else finish(old, true); cur = c; }
      else if (queue) stack.unshift(c); else { c.done = true; c.cut = true; }
      return c;
    },
    /** one line out of a shuffle bag, so nothing repeats until everything was said */
    bark(key, pool, opts = {}) {
      let b = bags.get(key); if (!b || !b.length) { b = pool.map((_, i) => i); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } bags.set(key, b); }
      const L = pool[b.pop()]; return api.say(Array.isArray(L) ? L : [L], { prio: 2, queue: false, ...opts });
    },
    next() { if (cur) cur.t = 1e9; },
    clear(tag) { for (const c of [...stack]) if (!tag || c.tag === tag) { c.done = c.cut = true; stack.splice(stack.indexOf(c), 1); } if (cur && (!tag || cur.tag === tag)) { finish(cur, true); ctx.bus.emit('subtitle', { who: '', text: '', dur: 0 }); } },
    update(dt) {
      if (!cur) {
        if ((gap -= dt) > 0) return;
        let k = -1; for (let i = 0; i < stack.length; i++) if ((!stack[i].when || stack[i].when()) && (k < 0 || stack[i].prio >= stack[k].prio)) k = i;   // latest parked first within a priority
        if (k < 0) return; cur = stack.splice(k, 1)[0];
        if (cur.parked && cur.i > 0) { const who = cur.lines[cur.i].who, r = RESUME[who]; if (r) { const text = r[Math.floor(rand() * r.length)]; cur.lines.splice(cur.i, 0, { who, text, dur: lineTime(text) }); } }
        cur.parked = false;
      }
      if (cur.when && !cur.when()) { if (cur.resume) { cur.shown = false; cur.parked = true; stack.push(cur); cur = null; gap = 0.3; } else finish(cur, true); return; }
      if (!cur.shown) return show(cur);
      if ((cur.t += dt) >= cur.dur) { if (++cur.i >= cur.lines.length) finish(cur); else show(cur); }
    },
  };
  return api;
}
