// Dynamic resolution as a pure controller: feed it frame times, it answers with a render scale. Slow to change, quick to rescue, and it remembers what failed.
export function createDynRes({ target = 60, floor = 0.6, step = 0.1, start = 1 } = {}) {
  let scale = start, avg = 0, n = 0, bad = 0, good = 0, cool = 0, ceiling = 1, ceilWait = 0; const budget = () => 1000 / target;
  const api = {
    get scale() { return scale; }, get avg() { return avg; }, get floor() { return floor; }, get target() { return target; },
    configure(o) { if (o.target) target = o.target; if (o.floor) floor = o.floor; scale = Math.max(floor, scale); }, reset() { scale = start; avg = n = bad = good = cool = 0; ceiling = 1; },
    /** frameMs: wall time between frames; gpuMs: measured GPU time or null. Returns true when the scale changed. */
    push(frameMs, gpuMs = null) {
      if (!(frameMs > 0) || frameMs > 250) return false; n++; avg = n < 8 ? (avg * (n - 1) + frameMs) / n : avg + (Math.min(frameMs, avg * 3) - avg) * 0.08; if (n < 40) return false;   // let shaders compile first
      cool -= frameMs; if (ceilWait > 0 && (ceilWait -= frameMs) <= 0) ceiling = 1; const late = avg > budget() * 1.14, cpuBound = gpuMs !== null && gpuMs < budget() * 0.55;
      if (late && !cpuBound) { bad += frameMs; good = 0; } else { good += frameMs; bad = Math.max(0, bad - frameMs * 2); }
      if (cool > 0) return false;
      if (bad > (avg > budget() * 1.6 ? 350 : 900) && scale > floor + 1e-3) { ceiling = Math.max(floor, scale - step); ceilWait = 30000; scale = Math.max(floor, +(scale - (avg > budget() * 1.8 ? 2 : 1) * step).toFixed(2)); bad = good = 0; cool = 1200; return true; }
      const room = gpuMs !== null ? gpuMs * ((scale + step) / scale) ** 2 < budget() * 0.82 : avg < budget() * 1.06; if (!room) good = Math.min(good, 1500);
      if (good > (gpuMs !== null ? 2500 : 6000) && room && scale < ceiling - 1e-3) { scale = Math.min(1, +(scale + step).toFixed(2)); good = 0; cool = 2500; return true; }
      return false;
    },
  };
  return api;
}
