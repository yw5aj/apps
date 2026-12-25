// Lighting logic without a GPU, then one short browser pass for the parts that need one. `node tests/sky.test.mjs [--nogl]`
import assert from 'node:assert/strict';
import { computeLook, makeLook, sunElevation, moonElevation, sunAzimuth } from '../js/world/sky_palette.js';
import { createWeather, WEATHERS } from '../js/world/sky_weather.js';
import { createDynRes } from '../js/world/render_dynres.js';
import { autoLamps, createGlow, stampFacades, walk } from '../js/world/sky_glow.js';
import { makeRng } from '../js/core/util.js';
import { MAP } from '../js/data/map.js';
let n = 0; const test = async (name, fn) => { await fn(); n++; console.log('ok', name); };
const lum = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;

await test('sun path: up by day, down at night, sets in the south-west', () => {
  assert.ok(sunElevation(12.4) > 45 && sunElevation(0) < -40); assert.ok(sunElevation(17.4) > 5 && sunElevation(17.4) < 13, 'game starts in golden hour'); assert.ok(sunElevation(19) < -2 && sunElevation(19) > -6, 'blue hour');
  for (let t = 6.5; t < 12; t += 0.1) assert.ok(sunElevation(t + 0.1) >= sunElevation(t)); for (let t = 13; t < 23; t += 0.1) assert.ok(sunElevation(t + 0.1) <= sunElevation(t) + 1e-9);
  assert.ok(Math.abs(sunElevation(23.999) - sunElevation(0)) < 0.2, 'no jump at midnight'); const az = sunAzimuth(18.5); assert.ok(az > 225 && az < 255); assert.ok(moonElevation(22) > 20);
});
await test('look: finite and free of jumps through 24 h in every weather', () => {
  const a = makeLook(), b = makeLook(), keys = ['zen', 'mid', 'hor', 'horS', 'clS', 'hemiSky', 'hemiGround', 'gain'];
  for (const w of Object.values(WEATHERS)) for (let t = 0; t < 24; t += 0.02) {
    computeLook(t, w.cloud, w.rain, a); computeLook(t + 0.02, w.cloud, w.rain, b); for (const k of keys) for (let i = 0; i < 3; i++) { assert.ok(Number.isFinite(a[k][i]) && a[k][i] >= 0, `${k} ${t}`); assert.ok(Math.abs(a[k][i] - b[k][i]) < 0.09, `${k} jumps at ${t.toFixed(2)}`); }
    assert.ok(Math.abs(a.keyI - b.keyI) < 0.35); assert.ok(Math.abs(a.exposure - b.exposure) < 0.02); if (a.isMoon !== b.isMoon) assert.ok(a.keyI < 0.02 && b.keyI < 0.02, 'sun hands over to the moon in the dark');
    assert.ok(a.keyDir[1] >= 0.0749 && Math.abs(Math.hypot(...a.keyDir) - 1) < 1e-6);
  }
});
await test('light: warm sun against cool sky at golden hour, night still drivable', () => {
  const l = computeLook(17.4, 0.3, 0, makeLook()); assert.ok(l.sunC[0] > l.sunC[2] * 2.5); assert.ok(l.hemiSky[2] > l.hemiSky[0]); assert.ok(l.night < 0.05);
  const d = computeLook(12.5, 0.3, 0, makeLook()), nt = computeLook(23, 0.3, 0, makeLook()), rn = computeLook(23, 1, 0.8, makeLook()); assert.equal(nt.night, 1);
  for (const k of [nt, rn]) { const fill = lum(k.hemiSky) * k.hemi * 2.1 + lum(k.glow); assert.ok(fill > 0.15, `night fill ${fill}`); } assert.ok(lum(nt.zen) < lum(d.zen) / 5); assert.ok(computeLook(13, 1, 0.8, makeLook()).sunI < d.sunI * 0.15);
});
await test('weather: ramps, puddles outlive the rain, locks hold', () => {
  const s = { rain: 0, cloud: 0.2, wet: 0 }, w = createWeather(s, makeRng(3)); assert.ok(w.set('rain', 10, { lock: true })); assert.equal(w.set('no such weather'), false); let first = 0; for (let i = 0; i < 600; i++) { w.update(0.1); if (!first && s.rain > 0) first = s.cloud; }
  assert.ok(first > 0.5, 'clouds come before rain'); assert.ok(s.rain > 0.79 && s.wet > 0.95); for (let i = 0; i < 9000; i++) w.update(0.1); assert.equal(w.name, 'rain'); w.unlock(); w.set('clear', 5); for (let i = 0; i < 100; i++) w.update(0.1); assert.ok(s.rain === 0 && s.wet > 0.8); for (let i = 0; i < 1100; i++) w.update(0.1); assert.ok(s.wet < 0.1);
  const seen = {}, z = createWeather(s, makeRng(8)); for (let i = 0; i < 60000; i++) { z.update(0.5); seen[z.name] = (seen[z.name] || 0) + 1; } const wetShare = ((seen.rain || 0) + (seen.drizzle || 0)) / 60000; assert.ok(wetShare > 0.03 && wetShare < 0.35, `rain share ${wetShare}`); assert.ok(Object.keys(seen).length >= 5);
});
await test('dynamic resolution: falls under load, recovers, does not oscillate, respects the floor', () => {
  const run = (d, cost, sec, gpu) => { let c = 0; for (let t = 0; t < sec * 1000;) { const g = cost * d.scale ** 2, f = Math.max(16.7, Math.ceil(g / 16.7) * 16.7); if (d.push(f, gpu ? g : null)) c++; t += f; } return c; };
  let d = createDynRes({ target: 60 }); run(d, 9, 20); assert.equal(d.scale, 1); run(d, 24, 15); assert.ok(d.scale < 0.9 && d.scale >= 0.6); const ch = run(d, 24, 60); assert.ok(ch <= 6, `${ch} changes a minute`); run(d, 6, 80); assert.equal(d.scale, 1);
  d = createDynRes({ target: 60 }); run(d, 200, 30); assert.equal(d.scale, 0.6); d = createDynRes({ target: 60 }); for (let i = 0; i < 900; i++) d.push(33, 4); assert.equal(d.scale, 1, 'CPU-bound frames must not cost sharpness');
});
await test('night light map: pools on the streets, dark on the water', () => {
  const g = createGlow(MAP.bounds), lamps = autoLamps(MAP); for (const l of lamps) g.add(l.x, l.z, l.r, l.color, l.i); assert.ok(stampFacades(g, MAP) > 1000); g.encode(); assert.ok(lamps.length > 500);
  const s = lamps.reduce((a, l) => a + (lum(g.at(l.x, l.z)) > 0.12), 0) / lamps.length; assert.ok(s > 0.95, `lit lamps ${s}`); assert.ok(lum(g.at(700, 900)) < 0.001); assert.deepEqual(g.at(5000, 0), [0, 0, 0]);
  let k = 0; walk([[0, 0], [10, 0], [10, 10]], 5, () => k++); assert.equal(k, 4);
});

if (!process.argv.includes('--nogl')) await test('browser: every tier renders, resizes, survives a lost context', async () => {
  const { launch } = await import('./lib.mjs'), g = await launch({ query: 'q=high&auto=1&notitle=1&seed=1&only=sky,pipeline&tod=17.6', width: 480, height: 270 });
  try {
    const r = await g.page.evaluate(async () => {
      const G = window.__game, c = G.ctx, out = {}, cv = c.dom; await (await import('/tests/sky_fixture.js')).fixture(c); c.focus.set(0, 0, -600); c.camera.position.set(0, 3, -600);
      const mean = () => { const gl = c.renderer.getContext(); G.step(1 / 60, 1); G.render(); const w = cv.width, h = cv.height, b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); let s = 0; for (let i = 0; i < b.length; i += 4) s += b[i] + b[i + 1] + b[i + 2]; return s / (w * h * 765); };
      for (const q of ['low', 'medium', 'high']) { c.pipeline.setQuality(q); out[q] = mean(); out[q + 'Pass'] = c.pipeline.stats.passCalls; }
      c.tod = 23; out.night = mean(); c.pipeline.fx.fade = 1; out.fade = mean(); c.pipeline.fx.fade = 0; c.pipeline.fx.flash = 1; out.flash = mean(); c.pipeline.fx.flash = 0;
      c.renderer.setSize(300, 200, false); c.pipeline.resize(300, 200); out.small = mean(); out.w = c.pipeline.stats.w; out.env0 = c.sky.stats.env; G.step(1 / 60, 30); out.env1 = c.sky.stats.env;
      const x = c.renderer.getContext().getExtension('WEBGL_lose_context'); x.loseContext(); await new Promise((r) => setTimeout(r, 200)); G.render(); x.restoreContext(); await new Promise((r) => setTimeout(r, 500)); G.step(1 / 60, 2); out.back = mean(); out.err = c.errors; return out;
    }); console.log(JSON.stringify(r));
    for (const q of ['low', 'medium', 'high']) assert.ok(r[q] > 0.15 && r[q] < 0.9, q); assert.equal(r.lowPass, 1, 'low tier: tonemapping only'); assert.ok(Math.abs(r.low - r.high) < 0.12); assert.ok(r.night > 0.04 && r.night < r.high); assert.ok(r.fade < 0.01 && r.flash > 0.97); assert.equal(r.w, 300); assert.ok(r.env1 - r.env0 <= 1); assert.ok(Math.abs(r.back - r.small) < 0.05, 'same picture after context loss'); assert.deepEqual(r.err, []);
    const bad = g.logs.filter((l) => !/ReadPixels|CONTEXT_LOST|Context Lost|Context Restored/i.test(l)); assert.deepEqual(bad, []);
  } finally { await g.close(); }
});
console.log(`${n} sky/render tests passed`);
