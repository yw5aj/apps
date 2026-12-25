// Weather: named states, slow drift between them, and puddles that take their time to dry. Pure logic.
import { clamp } from '../core/util.js';
export const WEATHERS = {
  clear:    { cloud: 0.12, rain: 0 },
  fair:     { cloud: 0.32, rain: 0 },
  cloudy:   { cloud: 0.58, rain: 0 },
  overcast: { cloud: 0.9, rain: 0 },
  drizzle:  { cloud: 0.88, rain: 0.3 },
  rain:     { cloud: 1, rain: 0.8 },
  storm:    { cloud: 1, rain: 1 },                                              // typhoon only (game/seasons.js locks it); never drifts here by itself
};
const NEXT = { clear: { clear: 2, fair: 5, cloudy: 1 }, fair: { clear: 4, fair: 2, cloudy: 3 }, cloudy: { fair: 5, overcast: 2, drizzle: 1.2 }, overcast: { drizzle: 3, cloudy: 3, rain: 1.5 }, drizzle: { rain: 2, cloudy: 4 }, rain: { drizzle: 3, cloudy: 2, fair: 1 }, storm: { rain: 1 } };
const HOLD = { clear: [150, 330], fair: [150, 330], cloudy: [110, 220], overcast: [70, 140], drizzle: [70, 140], rain: [100, 200], storm: [30, 60] };

export function createWeather(state, rng, { auto = true, start = 'fair' } = {}) {
  let name = start, left = rng.range(...HOLD[start]), rate = 1 / 40, locked = !auto, tc = state.cloud, tr = state.rain;
  const go = (n, secs) => { name = n; tc = WEATHERS[n].cloud + (n === 'fair' || n === 'cloudy' ? rng.range(-0.06, 0.06) : 0); tr = WEATHERS[n].rain; rate = 1 / Math.max(0.05, secs); left = rng.range(...HOLD[n]); };
  const pick = () => { const o = NEXT[name]; let s = 0; for (const k in o) s += o[k]; let r = rng() * s; for (const k in o) { r -= o[k]; if (r <= 0) return k; } return 'fair'; };
  const toward = (v, t, step) => v < t ? Math.min(t, v + step) : Math.max(t, v - step);
  return {
    get name() { return name; }, get locked() { return locked; }, get target() { return { cloud: tc, rain: tr }; },
    /** set(name, seconds of transition, {lock}): missions lock the sky, unlock() lets it drift again. */
    set(n, secs = 20, { lock = false } = {}) { if (!WEATHERS[n]) return false; go(n, secs); if (lock) locked = true; if (secs <= 0) { state.cloud = tc; state.rain = tr; state.wet = tr > 0 ? 1 : state.wet; } return true; },
    lock(v = true) { locked = v; }, unlock() { locked = false; },
    update(dt) {
      if (!locked && (left -= dt) <= 0) go(pick(), rng.range(30, 60));
      state.cloud = toward(state.cloud, tc, dt * rate); state.rain = toward(state.rain, state.cloud > 0.5 || tr < state.rain ? tr : 0, dt * rate);   // clouds first, then rain
      const wt = clamp(state.rain * 2.2); state.wet = wt > state.wet ? Math.min(wt, state.wet + dt / 22) : Math.max(wt, state.wet - dt / 110);
    },
  };
}
