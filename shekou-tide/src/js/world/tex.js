// Procedural texture helpers shared by every module (owned by GROUND). No assets, no network: canvases and typed arrays only.
//   canvasTex(w, h, draw(ctx2d, w, h), {repeat:[u,v]|n, srgb:true, aniso:8, mip:true, wrap})  → THREE.CanvasTexture (texture.image is the canvas)
//   noiseTex(size, {freq, octaves, gain, seed, contrast, bias, channels:1|4, srgb:false, repeat}) → tileable fbm DataTexture (grey in rgb, alpha 1; channels:4 → 4 independent noises)
//   normalFromHeight(canvas | {data:Float32Array,w,h}, strength, {repeat, aniso, wrapEdge:true})   → tangent-space normal map (red/any grey channel is the height)
//   tileNoise(size, freq, seed) / fbmTile(size, opts) → Float32Array 0..1 that tiles
//   grain(ctx2d, w, h, amount, seed) → film-like speckle over a finished drawing, takes the plastic look off flat fills
import * as THREE from 'three';
import { makeRng } from '../core/util.js';

export function makeCanvas(w, h) {
  if (typeof document === 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
function finish(t, { repeat, srgb = true, aniso = 8, wrap, mip = true } = {}) {
  t.wrapS = t.wrapT = wrap ?? THREE.RepeatWrapping;
  if (repeat) Array.isArray(repeat) ? t.repeat.set(repeat[0], repeat[1]) : t.repeat.set(repeat, repeat);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso;
  t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export function canvasTex(w, h, draw, opts = {}) {
  const c = makeCanvas(w, h), g = c.getContext('2d', { willReadFrequently: !!opts.read }); draw(g, w, h);
  return finish(new THREE.CanvasTexture(c), opts);
}
/** One octave of tileable value noise with quintic easing. */
export function tileNoise(size, freq, seed = 1, out = new Float32Array(size * size)) {
  freq = Math.max(1, Math.round(freq)); const rng = makeRng(seed * 7919 + freq), lat = new Float32Array(freq * freq); for (let i = 0; i < lat.length; i++) lat[i] = rng();
  const i0 = new Int32Array(size), i1 = new Int32Array(size), f = new Float32Array(size);
  for (let x = 0; x < size; x++) { const p = x / size * freq, i = Math.floor(p), t = p - i; i0[x] = i % freq; i1[x] = (i + 1) % freq; f[x] = t * t * t * (t * (t * 6 - 15) + 10); }
  for (let y = 0, k = 0; y < size; y++) {
    const a = i0[y] * freq, b = i1[y] * freq, v = f[y];
    for (let x = 0; x < size; x++, k++) { const u = f[x], p = lat[a + i0[x]], q = lat[b + i0[x]], r = p + (lat[a + i1[x]] - p) * u, s = q + (lat[b + i1[x]] - q) * u; out[k] = r + (s - r) * v; }
  }
  return out;
}
export function fbmTile(size, { freq = 4, octaves = 5, gain = 0.5, seed = 1, contrast = 1, bias = 0 } = {}) {
  const out = new Float32Array(size * size), tmp = new Float32Array(size * size); let amp = 1, sum = 0;
  for (let o = 0; o < octaves && freq <= size; o++, freq *= 2, amp *= gain) { tileNoise(size, freq, seed + o * 31, tmp); for (let i = 0; i < out.length; i++) out[i] += tmp[i] * amp; sum += amp; }
  for (let i = 0; i < out.length; i++) { const v = (out[i] / sum - 0.5) * contrast + 0.5 + bias; out[i] = v < 0 ? 0 : v > 1 ? 1 : v; }
  return out;
}
export function noiseTex(size = 256, opts = {}) {
  const four = opts.channels === 4, seed = opts.seed ?? 1, L = [0, 1, 2, 3].slice(0, four ? 4 : 1).map((i) => fbmTile(size, { ...opts, seed: seed + i * 101 })), d = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) { const a = L[0][i] * 255; d[i * 4] = a; d[i * 4 + 1] = four ? L[1][i] * 255 : a; d[i * 4 + 2] = four ? L[2][i] * 255 : a; d[i * 4 + 3] = four ? L[3][i] * 255 : 255; }
  return finish(new THREE.DataTexture(d, size, size, THREE.RGBAFormat), { srgb: false, ...opts });
}
export function normalFromHeight(src, strength = 2, opts = {}) {
  let w, h, at;
  if (src.data && src.w) { w = src.w; h = src.h; const s = src.data; at = (i) => s[i]; }
  else { const c = src.image || src; w = c.width; h = c.height; const p = c.getContext('2d').getImageData(0, 0, w, h).data; at = (i) => p[i * 4] / 255; }
  const d = new Uint8Array(w * h * 4), edge = opts.wrapEdge !== false;
  for (let y = 0, k = 0; y < h; y++) {
    const yu = (edge ? (y + h - 1) % h : Math.max(0, y - 1)) * w, yd = (edge ? (y + 1) % h : Math.min(h - 1, y + 1)) * w, yc = y * w;
    for (let x = 0; x < w; x++, k += 4) {
      const xl = edge ? (x + w - 1) % w : Math.max(0, x - 1), xr = edge ? (x + 1) % w : Math.min(w - 1, x + 1);
      const nx = (at(yc + xl) - at(yc + xr)) * strength, ny = (at(yd + x) - at(yu + x)) * strength, l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1);
      d[k] = nx * l + 127.5; d[k + 1] = ny * l + 127.5; d[k + 2] = l + 127.5; d[k + 3] = 255;
    }
  }
  const t = finish(new THREE.DataTexture(d, w, h, THREE.RGBAFormat), { ...opts, srgb: false }); t.flipY = false;
  if (!src.data) { // CanvasTexture flips vertically on upload; bake the same flip so albedo and normal line up
    const row = new Uint8Array(w * 4); for (let y = 0; y < h >> 1; y++) { const a = y * w * 4, b = (h - 1 - y) * w * 4; row.set(d.subarray(a, a + w * 4)); d.copyWithin(a, b, b + w * 4); d.set(row, b); }
  }
  return t;
}
export function grain(g, w, h, amount = 0.06, seed = 1) {
  const im = g.getImageData(0, 0, w, h), d = im.data, rng = makeRng(seed), k = amount * 255;
  for (let i = 0; i < d.length; i += 4) { const n = (rng() - 0.5) * k; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(im, 0, 0);
}
