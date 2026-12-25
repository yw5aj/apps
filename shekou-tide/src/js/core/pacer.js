// Frame pacing: optional 30/45/60 fps cap, slow drawing while a menu covers a frozen world, nothing at all while the page is hidden.
export function createPacer(ctx, step, draw) {
  let last = performance.now(), due = 0, lastDraw = 0, stopped = false, low = 0; const listeners = [];
  const cap = () => { const f = +ctx.settings.fps; return f > 0 ? f : 0; };
  const api = {
    fps: 0, cap,
    /** Call after changing settings.fps: dynamic resolution must not chase a rate that the cap forbids. */
    retarget() { const want = ctx.settings.isTouch ? 45 : 60, c = cap(); ctx.pipeline?.dyn?.configure({ target: c ? Math.min(want, c) * 0.98 : want }); due = 0; },
    onSlow: (f) => listeners.push(f), /** draw the next frame even in a menu (after a resize the canvas is empty) */ redraw() { lastDraw = -1e9; }, stop() { stopped = true; },
    frame(now) {
      if (stopped) return false; const c = cap(); if (c) { const gap = 1000 / c; if (now < due - 2.5) return false; due = Math.max(due + gap, now + gap * 0.25); if (due > now + gap * 1.5) due = now + gap; }
      const ms = now - last; last = now; const dt = Math.min(0.05, Math.max(0.001, ms / 1000)); if (ms < 250) api.fps += (1000 / Math.max(1, ms) - api.fps) * 0.05;
      step(dt); const mode = ctx.state.mode, top = ctx.ui?.topScreen?.()?.name, still = mode === 'pause' && top !== 'photo'; if (still && now - lastDraw < 250) return true; lastDraw = now; draw();
      // twelve seconds below the comfortable minimum at the lowest resolution: this tier is too much for the device
      if (mode === 'play' && !document.hidden) { const D = ctx.pipeline?.dyn, floor = (ctx.settings.isTouch ? 24 : 34); low = D && D.avg > 1000 / Math.min(floor, (c || 99) * 0.8) && (!ctx.settings.dynRes || D.scale <= D.floor + 0.01) ? low + dt : Math.max(0, low - dt * 2); if (low > 12) { low = -30; for (const f of listeners) f(); } }
      return true;
    },
    start() { api.retarget(); const loop = (now) => { if (stopped) return; requestAnimationFrame(loop); if (!document.hidden) api.frame(now); }; requestAnimationFrame(loop); document.addEventListener('visibilitychange', () => { last = performance.now(); due = 0; }); },
  };
  return api;
}
