// The colour script of the day: where the sun is, and what every light, haze and cloud colour should be.
// Pure functions on plain arrays (linear RGB) so they can be tested without WebGL. Colours are authored as sRGB hex × gain and already "exposed":
// a value of 1 is roughly display white, so lamps and windows of other modules keep the same meaning at noon and at midnight.
import { clamp, lerp, smooth } from '../core/util.js';

const lin = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
export const hex = (h, k = 1) => [lin(parseInt(h.slice(0, 2), 16) / 255) * k, lin(parseInt(h.slice(2, 4), 16) / 255) * k, lin(parseInt(h.slice(4, 6), 16) / 255) * k];

// Sun elevation by the clock. A real winter day in Shenzhen, bent so that golden hour and blue hour last longer than they should.
const ELEV = [[0, -52], [4.6, -20], [5.5, -9], [6.0, -4.5], [6.5, 0], [7.2, 6.5], [8.6, 21], [10.4, 40], [12.4, 50], [14.4, 40], [16, 22], [17, 12.5], [17.8, 5.6], [18.3, 1.6], [18.6, -0.9], [19.1, -4.4], [19.7, -8.5], [20.6, -15], [22, -30], [24, -52]];
const slopes = ELEV.map((p, i) => { if (!i || i === ELEV.length - 1) return 0; const a = (p[1] - ELEV[i - 1][1]) / (p[0] - ELEV[i - 1][0]), b = (ELEV[i + 1][1] - p[1]) / (ELEV[i + 1][0] - p[0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
export function sunElevation(tod) {
  tod = ((tod % 24) + 24) % 24; let i = 0; while (i < ELEV.length - 2 && tod > ELEV[i + 1][0]) i++;
  const [x0, y0] = ELEV[i], [x1, y1] = ELEV[i + 1], h = x1 - x0, t = (tod - x0) / h, t2 = t * t, t3 = t2 * t;
  return y0 * (2 * t3 - 3 * t2 + 1) + slopes[i] * h * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + slopes[i + 1] * h * (t3 - t2);
}
const D = Math.PI / 180;
/** Direction towards a body at compass azimuth `az` and elevation `el` (degrees). North is -z, east is +x. */
export const dirFrom = (az, el, out = [0, 0, 0]) => { const c = Math.cos(el * D); out[0] = Math.sin(az * D) * c; out[1] = Math.sin(el * D); out[2] = -Math.cos(az * D) * c; return out; };
export const sunAzimuth = (tod) => 117 + (tod - 6.5) / 12.1 * 125;                      // rises ESE over the bay, sets WSW over 伶仃洋
export const moonElevation = (tod) => { const h = ((tod - 18 + 24) % 24); return h < 12.6 ? 9 + 47 * Math.sin(Math.PI * clamp(h / 12.4)) : -20; };
export const moonAzimuth = (tod) => 104 + ((tod - 18 + 24) % 24) / 12.4 * 150;

//        el   zenith          mid             horizon away     horizon at sun    cloud lit @sun    cloud lit away   cloud shade      sunlight        I     hemi I  env   haze     expo  belt
const K = [
  [-18, 'zen', '0c1a3c', 1.0, '182c56', 1.0, '35466f', 1.0, '4b4668', 1.0, '37406a', 1.0, '2c3760', 1.0, '141d3a', 1.0, 'ff6a2c', 0.0, 0.86, 1.0, 3.4e-4, 1.12, 0.0],
  [-9, 'zen', '10265a', 1.0, '20407c', 1.0, '44608f', 1.0, '7a6184', 1.0, '5a4f7e', 1.0, '3a4878', 1.0, '1b2a50', 1.0, 'ff6a2c', 0.0, 0.84, 1.0, 3.3e-4, 1.12, 0.1],
  [-4.5, 'zen', '1a4288', 1.0, '3a70b6', 1.0, '7a8fc0', 1.0, 'ffa866', 1.05, 'f58a78', 1.0, '7f78b0', 1.0, '37497e', 1.0, 'ff6a2c', 0.0, 0.85, 1.1, 3.3e-4, 1.1, 0.4],
  [-1.2, 'zen', '30589a', 1.0, '6f8fc4', 1.0, 'ae98b8', 1.0, 'ff8f4c', 1.25, 'ff7d62', 1.35, 'd890a6', 1.0, '5c679a', 1.0, 'ff6d34', 0.35, 1.0, 1.1, 3.4e-4, 1.08, 1.0],
  [2, 'zen', '3d6cae', 1.0, '8fa9cc', 1.0, 'cbaab2', 1.0, 'ff9c4c', 1.25, 'ffa05c', 1.7, 'f0b4a4', 1.05, '7d7fa4', 1.0, 'ff7c3a', 2.0, 1.26, 1.05, 3.6e-4, 1.04, 0.55],
  [6.5, 'zen', '467bbf', 1.0, '9dbcd8', 1.0, 'd8c4b8', 1.0, 'ffba70', 1.2, 'ffd09a', 1.7, 'f6d6c0', 1.1, '98a0b8', 1.0, 'ffa05a', 3.6, 1.3, 1.0, 3.0e-4, 1.06, 0.15],
  [14, 'zen', '3b7cc8', 1.0, '8cbbe0', 1.0, 'cfd9d8', 1.0, 'ffdfb0', 1.1, 'ffeccc', 1.5, 'fbf0e4', 1.2, 'a9b6c8', 1.0, 'ffc88e', 4.4, 1.02, 0.95, 2.3e-4, 1.06, 0.0],
  [30, 'zen', '2c70c4', 1.0, '78b2e2', 1.0, 'c3dbe4', 1.0, 'eaf0ea', 1.15, 'ffffff', 1.4, 'ffffff', 1.25, 'b0c2d4', 1.0, 'ffe9ce', 4.7, 0.95, 0.92, 1.9e-4, 1.06, 0.0],
  [55, 'zen', '276ac0', 1.0, '70aee0', 1.0, 'bbd9e6', 1.0, 'd6e8ec', 1.1, 'ffffff', 1.45, 'ffffff', 1.3, 'b4c6d8', 1.0, 'fff3e4', 4.8, 0.95, 0.9, 1.7e-4, 1.06, 0.0],
].map((r) => ({ el: r[0], zen: hex(r[2], r[3]), mid: hex(r[4], r[5]), hor: hex(r[6], r[7]), horS: hex(r[8], r[9]), clS: hex(r[10], r[11]), clA: hex(r[12], r[13]), clD: hex(r[14], r[15]), sunC: hex(r[16]), sunI: r[17], hemi: r[18], env: r[19], haze: r[20], exposure: r[21], belt: r[22] }));

const mix3 = (o, a, b, t) => { o[0] = lerp(a[0], b[0], t); o[1] = lerp(a[1], b[1], t); o[2] = lerp(a[2], b[2], t); return o; };
const COL = ['zen', 'mid', 'hor', 'horS', 'clS', 'clA', 'clD', 'sunC'], NUM = ['sunI', 'hemi', 'env', 'haze', 'exposure', 'belt'];
const OVER = { zen: hex('7f929a'), mid: hex('9fb0b4'), hor: hex('bccac9'), horS: hex('cbd1c9'), clS: hex('d2dad8'), clA: hex('c3cfcf'), clD: hex('6c7d86') };   // teal-grey rain day
const OVERN = { zen: hex('1a2138'), mid: hex('262d48'), hor: hex('3c4260'), horS: hex('454562'), clS: hex('48465f'), clA: hex('3b4160'), clD: hex('1b2136') };   // low cloud lit by the city
const MOON = hex('a8c0ff'), GREY = [1, 1, 1];

export function makeLook() {
  const o = { sunDir: [0, 1, 0], moonDir: [0, 1, 0], keyDir: [0, 1, 0], keyC: [1, 1, 1], keyI: 0, isMoon: false, hemiSky: [0, 0, 0], hemiGround: [0, 0, 0], ground: [0, 0, 0], el: 0, night: 0, overcast: 0, stars: 0, moonVis: 0, lift: [0, 0, 0], gain: [1, 1, 1], sat: 1, contrast: 1, glow: [0, 0, 0] };
  for (const c of COL) o[c] = [0, 0, 0]; for (const n of NUM) o[n] = 0; return o;
}
const lum = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
/** Fill `o` (from makeLook) for a time of day and a weather state. No allocation. */
export function computeLook(tod, cloud, rain, o) {
  const el = sunElevation(tod); let i = 0; while (i < K.length - 2 && el > K[i + 1].el) i++;
  const a = K[i], b = K[i + 1], t = smooth(0, 1, (el - a.el) / (b.el - a.el)) * 0.5 + clamp((el - a.el) / (b.el - a.el)) * 0.5;
  for (const c of COL) mix3(o[c], a[c], b[c], t); for (const n of NUM) o[n] = lerp(a[n], b[n], t);
  o.el = el; o.night = 1 - smooth(-5.5, 1.2, el); dirFrom(sunAzimuth(tod), el, o.sunDir); dirFrom(moonAzimuth(tod), moonElevation(tod), o.moonDir);
  const day = smooth(-9, 14, el), am = tod < 12 ? smooth(-9, -1, el) * (1 - smooth(4, 16, el)) : 0;
  if (am > 0) { o.horS[1] *= 1 - 0.06 * am; o.horS[2] *= 1 + 0.35 * am; o.sunC[2] *= 1 + 0.3 * am; o.haze *= 1 + 0.5 * am; }       // mornings are rosier and mistier than evenings

  // Overcast: everything slides to a soft grey that keeps the brightness of the hour.
  const oc = clamp(Math.max(smooth(0.55, 1, cloud) * 0.85, rain > 0.02 ? 0.55 + 0.45 * smooth(0, 0.6, rain) : 0)); o.overcast = oc;
  if (oc > 0) {
    const dayl = 0.05 + 0.75 * day; for (const c of COL) { if (c === 'sunC') continue; const d = OVER[c], n = OVERN[c], q = o[c], hue = c === 'horS' || c === 'clS' ? 0.62 : 0.86; for (let j = 0; j < 3; j++) q[j] = lerp(q[j], n[j] * (1 - day) + d[j] * dayl * 1.12, oc * hue); }
  }
  o.haze *= 1 + 1.1 * oc + 3.2 * rain; o.sunI *= 1 - 0.93 * oc; o.hemi *= 1 + 0.5 * oc * day; mix3(o.sunC, o.sunC, GREY, oc * 0.6); o.belt *= 1 - oc;
  o.stars = (1 - smooth(-12, -5, el)) * (1 - oc); o.moonVis = smooth(-3, 6, o.moonDir[1] * 57.3) * (1 - smooth(-6, 0, el)) * (1 - oc);

  // One key light: the sun, then (after a dip to nothing in the blue hour) the moon.
  o.isMoon = el < -3; const src = o.isMoon ? o.moonDir : o.sunDir; for (let j = 0; j < 3; j++) { o.keyDir[j] = src[j]; o.keyC[j] = o.isMoon ? MOON[j] : o.sunC[j]; }
  o.keyI = o.isMoon ? 0.62 * (1 - smooth(-9, -3.2, el)) * (1 - 0.75 * oc) * smooth(0, 6, moonElevation(tod)) : o.sunI * smooth(-2.6, 0.4, el);
  // a grazing sun still has to light the ground: keep the light itself above the horizon so shadows stay finite
  const minY = 0.075; if (o.keyDir[1] < minY) { const s = Math.sqrt((1 - minY * minY) / Math.max(1e-6, o.keyDir[0] ** 2 + o.keyDir[2] ** 2)); o.keyDir[0] *= s; o.keyDir[1] = minY; o.keyDir[2] *= s; }

  for (let j = 0; j < 3; j++) {
    const direct = o.keyC[j] * o.keyI * Math.max(0, o.keyDir[1]) / Math.PI, sky = o.zen[j] * 0.35 + o.mid[j] * 0.45 + (o.hor[j] + o.horS[j]) * 0.1;
    o.ground[j] = [0.2, 0.19, 0.175][j] * (direct + sky) + o.night * [0.03, 0.018, 0.008][j]; o.hemiSky[j] = sky;
    o.hemiGround[j] = o.ground[j] * 1.5 + o.night * [0.055, 0.032, 0.02][j];
  }
  const hl = lum(o.hemiSky), target = lerp(0.075, 0.42, day); for (let j = 0; j < 3; j++) { o.hemiSky[j] = lerp(o.hemiSky[j] / Math.max(hl, 1e-4) * target, target, 0.38); }
  // City glow that hugs the streets after dark (added by the shader patch, fades out with height).
  const g = o.night * (0.85 + 0.3 * rain); o.glow[0] = 0.26 * g; o.glow[1] = 0.145 * g; o.glow[2] = 0.08 * g;

  // Grade: cool shadows / warm lights at dusk, teal-cream by day, slightly crushed blue at night.
  const dusk = smooth(-8, 0, el) * (1 - smooth(8, 20, el)) * (1 - 0.7 * oc), nt = 1 - smooth(-10, -4, el), dy = smooth(8, 20, el) * (1 - oc);
  o.lift[0] = -0.004 * dusk - 0.003 * nt - 0.003 * dy - 0.004 * oc; o.lift[1] = 0.0005 * dy + 0.002 * oc; o.lift[2] = 0.010 * dusk + 0.008 * nt + 0.004 * dy + 0.004 * oc;
  o.gain[0] = 1 + 0.045 * dusk + 0.012 * dy - 0.02 * oc; o.gain[1] = 1 - 0.005 * dusk; o.gain[2] = 1 - 0.05 * dusk - 0.03 * dy + 0.02 * nt;
  o.sat = 1 + 0.10 * dusk + 0.08 * dy + 0.12 * nt - 0.10 * oc * day; o.contrast = 1 + 0.05 * dusk + 0.04 * dy + 0.02 * oc;
  return o;
}
