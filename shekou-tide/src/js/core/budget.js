// Time-sliced background work, so that no module has to build something big inside one frame.
//   ctx.budget.add(name, work, {priority, done, fail}) → job {cancel(), state}
//     work = generator (function*): `yield` wherever stopping is safe, every ~1 ms or less; the return value goes to done(value)
//     work = plain function: runs in one go in the next free slot, for things that are short but must not pile up in the same frame
//   priority: higher first (0 = whenever, 5 = will be on screen soon, 9 = under the player's feet)
//   ctx.budget.every(n, phase) → true on one frame in n; give each user another phase and periodic work never lands together
//   ctx.budget.flush(name?) finishes jobs now (behind a black screen, or in tests)
// main.js calls run() once per frame after every system has updated. `slow` keeps the worst single steps: anything over 4 ms needs more yields.
export function createBudget(ctx, { ms = 2.5 } = {}) {
  const jobs = [], stats = { frameMs: 0, peakMs: 0, done: 0, waiting: 0 }, slow = new Map(); let order = 0, boostUntil = 0;
  const note = (name, t) => { if (t > 4 && t > (slow.get(name) || 0)) slow.set(name, +t.toFixed(1)); };
  const drop = (j) => { const i = jobs.indexOf(j); if (i >= 0) jobs.splice(i, 1); };
  function step(j) {
    const t0 = performance.now(); let end = false;
    try {
      if (j.run) { const v = j.run(); if (v && typeof v.next === 'function') { j.gen = v; j.run = null; } else { end = true; j.value = v; } }
      else { const r = j.gen.next(); if (r.done) { end = true; j.value = r.value; } }
      if (end) { j.state = 'done'; drop(j); stats.done++; j.opts.done?.(j.value); }
    } catch (e) { j.state = 'failed'; drop(j); if (ctx.errors?.length < 50) ctx.errors.push(`job ${j.name}: ${e?.stack || e}`); console.error('[budget]', j.name, e); j.opts.fail?.(e); }
    note(j.name, performance.now() - t0);
  }
  const api = {
    ms, stats, slow, jobs,
    add(name, work, opts = {}) {
      const j = { name, opts, priority: opts.priority || 0, order: order++, state: 'waiting', run: typeof work === 'function' ? work : null, gen: typeof work === 'function' ? null : work, value: undefined, cancel() { if (j.state === 'waiting') { j.state = 'cancelled'; j.gen?.return?.(); drop(j); } } };
      let i = jobs.length; while (i > 0 && jobs[i - 1].priority < j.priority) i--; jobs.splice(i, 0, j); return j;
    },
    every: (n, phase = 0) => (ctx.clock.frame + phase) % n === 0,
    /** Spend more per frame for a moment: after a teleport, behind a fade, while a menu covers the world. */
    boost(secs = 0.5) { boostUntil = performance.now() + secs * 1000; },
    run(limit) {
      stats.waiting = jobs.length; if (!jobs.length) { stats.frameMs = 0; return; }
      const t0 = performance.now(), hidden = ctx.state?.mode === 'title' || ctx.state?.mode === 'pause' || t0 < boostUntil, end = t0 + (limit ?? (hidden ? Math.max(8, api.ms) : api.ms));
      do step(jobs[0]); while (jobs.length && performance.now() < end);
      stats.frameMs = performance.now() - t0; stats.peakMs = Math.max(stats.peakMs, stats.frameMs);
    },
    flush(name) { for (let guard = 0; guard < 1e6; guard++) { const j = name ? jobs.find((q) => q.name === name) : jobs[0]; if (!j) return; step(j); } },
  };
  return api;
}
