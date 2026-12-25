// Quality presets + user settings (persisted when the browser allows it).
export const PRESETS = {
  low:    { pixelRatio: 0.75, shadow: true, shadowMap: 1024, ao: false, bloom: false, viewDist: 420, pedMax: 18, carMax: 16, foliage: 0.4, reflections: false, msaa: 0 },
  medium: { pixelRatio: 1,    shadow: true, shadowMap: 1536, ao: false, bloom: true,  viewDist: 700, pedMax: 32, carMax: 26, foliage: 0.7, reflections: true,  msaa: 0 },
  high:   { pixelRatio: 1.5,  shadow: true, shadowMap: 2048, ao: true,  bloom: true,  viewDist: 1300, pedMax: 60, carMax: 44, foliage: 1, reflections: true, msaa: 4 },
  ultra:  { pixelRatio: 2,    shadow: true, shadowMap: 4096, ao: true,  bloom: true,  viewDist: 2200, pedMax: 90, carMax: 60, foliage: 1.3, reflections: true, msaa: 4 },
};
const KEY = 'chaoqi-shekou-settings';
const DEFAULTS = { quality: 'auto', music: 0.7, sfx: 0.9, sensitivity: 1, invertY: false, shake: 0.6, fovKick: 0.7, autoCam: true, subtitles: true, dynRes: true, fps: 0 };
export function createSettings(flags) {
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* storage refused */ }
  const s = { ...DEFAULTS, ...saved };
  s.save = () => { try { const { save, ...rest } = s; localStorage.setItem(KEY, JSON.stringify(rest)); } catch { /* storage refused */ } };
  s.isTouch = matchMedia('(pointer: coarse)').matches || flags.has('touch');
  return s;
}
/** Tier for the 'auto' setting: what the first-boot probe (core/probe.js) found, else a guess by device class. */
export const autoTier = (settings) => PRESETS[settings.auto?.tier] ? settings.auto.tier : settings.isTouch ? 'medium' : 'high';
/** Pixels per CSS pixel. Phones have three device pixels each: 1 looks like a blurred poster, so touch gets more and lets dynamic resolution take it back. */
export const pixelRatioFor = (name, settings) => Math.min(settings.isTouch ? { low: 1, medium: 1.5, high: 1.75, ultra: 2 }[name] : PRESETS[name].pixelRatio, Math.max(1, window.devicePixelRatio || 1));
export function resolveQuality(settings, flags) {
  const want = flags.get('q') || settings.quality; const name = PRESETS[want] ? want : autoTier(settings);
  return { name, ...PRESETS[name], pixelRatio: pixelRatioFor(name, settings) };
}
