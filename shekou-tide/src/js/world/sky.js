// SKY: time of day, weather, key light with two shadow cascades, sky dome, haze, reflections, night street light, rain and the far shore.
//   update(dt)  setWeather(name, secs, {lock})  weather  uniforms  look  exposure  addGlow(x,z,r,color,i)  rebuildGlow()  glsl.sky  setQuality(name)
import * as THREE from 'three';
import { clamp, smooth } from '../core/util.js';
import { computeLook, makeLook, sunElevation } from './sky_palette.js';
import { createWeather } from './sky_weather.js';
import { ATM_VEC4, SKY_FN, SKY_FRAG, SKY_VERT, patchChunks } from './sky_shaders.js';
import { autoLamps, createGlow, hardMask, stampFacades } from './sky_glow.js';
import { createBackdrop } from './sky_backdrop.js';
import { createRain } from './sky_rain.js';
import { noiseTex } from './tex.js';

const SHADOW = {                                   // half-extent of each cascade in metres and map sizes
  low:    { near: 62, map: 1024, far: 0, farMap: 0, env: 64, envEvery: 9 },
  medium: { near: 40, map: 1536, far: 250, farMap: 1024, env: 128, envEvery: 6 },
  high:   { near: 36, map: 3072, far: 330, farMap: 2048, env: 128, envEvery: 3.5 },
  ultra:  { near: 44, map: 4096, far: 460, farMap: 4096, env: 256, envEvery: 2.5 },
};

export function createSky(ctx) {
  const { scene, camera, renderer, MAP } = ctx, look = makeLook(), atm = new Float32Array(ATM_VEC4 * 4); let Q = SHADOW[ctx.quality?.name] || SHADOW.high;

  // night light map
  const B = MAP?.bounds || { minX: -960, maxX: 940, minZ: -1050, maxZ: 1406 }, extra = []; let glow = createGlow(B), glowDirty = false, glowFrom = 'none';
  const glowTex = new THREE.DataTexture(glow.data, glow.w, glow.h, THREE.RGBAFormat); glowTex.magFilter = glowTex.minFilter = THREE.LinearFilter; glowTex.name = 'nightLight';
  const shared = patchChunks(atm, glowTex);
  function rebuildGlow() {
    glow = createGlow(B); const lamps = ctx.props?.lamps?.length ? ctx.props.lamps : MAP ? autoLamps(MAP) : []; glowFrom = ctx.props?.lamps?.length ? 'props' : 'auto';
    for (const l of lamps) if (!l.off) glow.add(l.x, l.z, (l.r || 14) * 1.5, l.color, l.i ?? 1); for (const l of extra) glow.add(...l); if (MAP) stampFacades(glow, MAP);
    glow.encode(); hardMask(glow, MAP); glowTex.image.data = glow.data; glowTex.needsUpdate = true; atm.set(glow.rect, 20); glowDirty = false;
  }

  const noise = noiseTex(256, { channels: 4, freq: 4, octaves: 6, gain: 0.54, seed: 9, contrast: 1.55, aniso: 4 });
  const V3 = () => new THREE.Vector3(), U = (value) => ({ value });
  const uniforms = { uNight: U(0), uWet: U(0), uTime: U(0), uSunDir: U(V3()), uSunColor: U(new THREE.Color()), uRain: U(0), uNoise: U(noise), uAtm: shared.uAtm, uGlowMap: shared.uGlowMap, uZen: U(V3()), uMid: U(V3()), uBelt: U(new THREE.Vector4()) };
  const dome = { ...uniforms, uClS: U(V3()), uClA: U(V3()), uClD: U(V3()), uSunC: U(V3()), uGround: U(V3()), uMoonDir: U(V3()), uCloud: U(new THREE.Vector4()), uBody: U(new THREE.Vector4()) };
  const domeMat = (u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false });
  const domeGeo = new THREE.SphereGeometry(1, 40, 24), domeMesh = new THREE.Mesh(domeGeo, domeMat(dome)); domeMesh.frustumCulled = false; domeMesh.renderOrder = 1000; domeMesh.name = 'sky'; scene.add(domeMesh);
  const envScene = new THREE.Scene(), envU = { ...dome, uBody: U(new THREE.Vector4(0, 0, 0, 1)) }; envScene.add(new THREE.Mesh(domeGeo, domeMat(envU)));

  // lights
  const near = new THREE.DirectionalLight(0xffffff, 1), far = new THREE.DirectionalLight(0x000000, 0), hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); near.name = 'key'; far.name = 'keyFar';
  scene.add(near, near.target, far, far.target, hemi); scene.fog = new THREE.FogExp2(0xa0b0c0, 0.0004); scene.background = null;
  const lookU = { uKeyDir: U(V3()), uKeyC: U(V3()), uHemiS: U(V3()), uHemiG: U(V3()) }, backdrop = createBackdrop(scene, uniforms, lookU), rain = createRain(scene, uniforms, ctx.quality?.name || 'high');

  function setupShadow() {
    const cfg = (l, half, size, on) => { l.castShadow = on; if (!on) { l.shadow.map?.dispose(); l.shadow.map = null; return; } const s = l.shadow, c = s.camera; if (s.mapSize.x !== size) { s.map?.dispose(); s.map = null; s.mapSize.set(size, size); } c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = 1700; c.updateProjectionMatrix(); const texel = 2 * half / size; s.bias = -(0.035 + texel * 0.5) / 1700; s.normalBias = texel * 1.7; };
    const on = ctx.quality?.shadow !== false; cfg(near, Q.near, Q.map, on); cfg(far, Q.far || 1, Q.farMap || 16, on && Q.far > 0); far.shadow.autoUpdate = false; far.visible = on && Q.far > 0; farC.set(1e9, 0, 0);
  }
  const right = V3(), up = V3(), dir = V3(), shDir = new THREE.Vector3(0, 1, 0), anchor = new THREE.Vector3(1e9, 0, 0), farC = new THREE.Vector3(1e9, 0, 0), farDir = V3(), tmp = V3(), fwd = V3(), Y = new THREE.Vector3(0, 1, 0);
  // Park a light so that its shadow texels stay glued to the world while the focus moves.
  function park(light, cx, cz, half, size) {
    const t = 2 * half / size; tmp.set(cx - anchor.x, 0, cz - anchor.z); const a = Math.round(tmp.dot(right) / t) * t, b = Math.round(tmp.dot(up) / t) * t, c = tmp.dot(shDir);
    light.target.position.copy(anchor).addScaledVector(right, a).addScaledVector(up, b).addScaledVector(shDir, c); light.position.copy(light.target.position).addScaledVector(shDir, 850); light.target.updateMatrixWorld(); light.updateMatrixWorld();
  }
  const muted = []; const mute = (root) => root?.traverse?.((o) => { if (o.castShadow) { o.castShadow = false; muted.push(o); } });
  let farWait = 0, farDue = false, farCount = 0;
  function shadows(dt) {
    if (!near.castShadow) { near.position.copy(dir); near.target.position.set(0, 0, 0); near.target.updateMatrixWorld(); return; }
    if (shDir.dot(dir) < 0.9999997) { shDir.copy(dir); right.crossVectors(Y, shDir).normalize(); up.crossVectors(shDir, right); }               // ~0.045° steps
    const f = ctx.focus; if (Math.hypot(f.x - anchor.x, f.z - anchor.z) > 90) anchor.set(Math.round(f.x), 0, Math.round(f.z));
    camera.getWorldDirection(fwd); const fl = Math.hypot(fwd.x, fwd.z) || 1, k = Q.near * 0.5; park(near, f.x + fwd.x / fl * k, f.z + fwd.z / fl * k, Q.near, Q.map); near.shadow.autoUpdate = true;
    if (!far.castShadow) return; farWait -= dt; const moved = Math.hypot(f.x - farC.x, f.z - farC.z);
    if (moved > Q.far * 0.14 || farDir.dot(shDir) < 0.99997 || farWait <= 0) { if (far.shadow.map && moved < Q.far && ctx.clock.frame % 2) return; const jump = farDir.dot(shDir) < 0.9995; farC.set(f.x, 0, f.z); farDir.copy(shDir); park(far, f.x, f.z, Q.far, Q.farMap); far.shadow.needsUpdate = true; near.shadow.autoUpdate = !near.shadow.map || moved > 60 || jump; farWait = 5; farDue = true; farCount++; }
  }
  // The far map holds only things that stand still. On its (rare) refresh the near map keeps last frame's picture, so moving casters can be hidden from both.
  scene.onBeforeRender = () => { if (!farDue || !far.shadow.needsUpdate) return; if (!near.shadow.autoUpdate) { ctx.buildings?.fine?.(mute); for (const v of ctx.vehicles?.list || []) mute(v.group); mute(ctx.player?.group); for (const p of ctx.peds?.list || []) mute(p.group || p.char?.group); } };
  scene.onAfterRender = () => { farDue = false; for (const o of muted) o.castShadow = true; muted.length = 0; };

  // reflections
  let pmrem = null, envRT = null, envWait = 0, envSig = null, envCount = 0;
  function sig(out) { out[0] = Math.sqrt(look.zen[2]); out[1] = Math.sqrt(look.hor[1]); out[2] = Math.sqrt(look.horS[0]); out[3] = Math.sqrt(look.mid[1]); out[4] = look.overcast * 0.7; out[5] = clamp(ctx.weather.cloud) * 0.4; out[6] = Math.sqrt(look.ground[0]); out[7] = Math.atan2(look.sunDir[0], look.sunDir[2]) * (look.el > -8 ? 0.35 : 0); return out; }
  const s0 = new Float32Array(8), s1 = new Float32Array(8);
  function refreshEnv(dt) {
    envWait -= dt; sig(s1); let d = envSig ? 0 : 9; if (envSig) for (let i = 0; i < 8; i++) d += Math.abs(s1[i] - s0[i]); if (d < 0.09 || (d < 0.5 && envWait > 0)) return;
    if (renderer.getContext().isContextLost()) return; pmrem ||= new THREE.PMREMGenerator(renderer);
    envU.uBody.value.set(dome.uBody.value.x, dome.uBody.value.y, 0, 1); const old = envRT; envRT = pmrem.fromScene(envScene, 0, 0.1, 10, { size: Q.env }); scene.environment = envRT.texture; old?.dispose(); s0.set(s1); envSig = s0; envWait = Q.envEvery; envCount++;
  }
  const lost = () => { envSig = null; envRT = null; pmrem = null; near.shadow.map = far.shadow.map = null; farC.set(1e9, 0, 0); glowTex.needsUpdate = true; noise.needsUpdate = true; }; ctx.dom?.addEventListener('webglcontextrestored', lost);

  // weather
  ctx.weather ||= { rain: 0, cloud: 0.25, wet: 0 }; const wantW = ctx.flags?.get?.('weather'), auto = !ctx.flags?.has?.('auto') && !wantW, weather = createWeather(ctx.weather, ctx.rng((ctx.flags?.get?.('seed') | 0) + 5 || Date.now() % 1e6), { auto }); if (wantW) weather.set(wantW, 0, { lock: true });
  const tunnels = (MAP?.roads || []).filter((r) => r.tunnel);
  function covered(x, y, z) { if (y > 7) return false; for (const r of tunnels) for (let i = 1; i < r.pts.length; i++) { const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r.width / 2 + 2 && t > 0.01 && t < 0.99) return true; } return false; }

  let phase = 0.2, head = 0, see = 0;
  function apply(dt) {
    const w = ctx.weather, L = computeLook(ctx.tod, w.cloud, w.rain, look), gloom = ctx.seasons?.gloom || 0, low = ctx.quality?.name === 'low';
    if (gloom > 0) { L.exposure *= 1 - 0.3 * gloom; L.haze *= 1 + 0.9 * gloom; }                                      // typhoon: dark at noon, the next block already gone
    dir.fromArray(L.keyDir); ctx.sun.dir.copy(dir); ctx.sun.color.setRGB(...L.keyC); ctx.sun.intensity = L.keyI; ctx.sun.night = L.night; ctx.sun.isMoon = L.isMoon; ctx.sun.elevation = L.el;
    near.color.setRGB(...L.keyC); near.intensity = L.keyI; hemi.color.setRGB(...L.hemiSky); hemi.groundColor.setRGB(...L.hemiGround); hemi.intensity = L.hemi * 2.1; scene.environmentIntensity = L.env;
    atm.set(L.hor, 0); atm[3] = L.haze * (low ? 1.5 : 1); atm.set(L.horS, 4); atm[7] = 420; atm.set(L.sunDir, 8); const mie = smooth(-6, 1, L.el) * (1 - L.overcast * 0.9); atm[11] = mie; atm.set(L.sunC, 12); for (let i = 12; i < 15; i++) atm[i] *= 0.55; atm[15] = 1;
    atm.set(L.glow, 16); atm[19] = L.night * 12.5; atm[31] = w.wet;
    // headlight of the car being driven
    const v = ctx.player?.vehicle, on = v && v.lights !== false && (v.lights === true || L.night > 0.3 || w.rain > 0.3 || covered(v.pos.x, v.pos.y, v.pos.z)); head += ((on ? 1 : 0) - head) * Math.min(1, dt * 9 + (dt === 0 ? 1 : 0));
    if (v && head > 0.02) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), hl = (v.halfL || 2.2) - 0.25; atm[24] = v.pos.x + s * hl; atm[25] = v.pos.y + Math.min(1.1, (v.h || 1.4) * 0.5); atm[26] = v.pos.z + c * hl; atm[27] = 13 * head * (0.45 + 0.55 * L.night); const n = Math.hypot(1, 0.055); atm[28] = s / n; atm[29] = -0.055 / n; atm[30] = c / n; } else atm[27] = 0;
    const sf = ctx.cam?.sight, cp = camera.position, want = ctx.food?.play?.game ? 0 : sf?.r || 0; see += (want - see) * Math.min(1, dt * 6 + (want ? 0 : 1));   /* behind a counter there is no player to reveal */ atm[39] = see < 0.05 ? 0 : see; if (sf) { atm[36] = sf.x; atm[37] = sf.y; atm[38] = sf.z; } atm[40] = cp.x; atm[41] = cp.y; atm[42] = cp.z;   // see-through props (sky_shaders)
    uniforms.uNight.value = L.night; uniforms.uWet.value = w.wet; uniforms.uRain.value = w.rain; uniforms.uTime.value = ctx.clock.t; uniforms.uSunDir.value.copy(dir); uniforms.uSunColor.value.setRGB(L.keyC[0] * L.keyI, L.keyC[1] * L.keyI, L.keyC[2] * L.keyI);
    uniforms.uZen.value.fromArray(L.zen); uniforms.uMid.value.fromArray(L.mid); uniforms.uBelt.value.set(0.30, 0.10, 0.13, L.belt);
    dome.uClS.value.fromArray(L.clS); dome.uClA.value.fromArray(L.clA); dome.uClD.value.fromArray(L.clD); dome.uSunC.value.fromArray(L.sunC); dome.uGround.value.fromArray(L.ground); dome.uMoonDir.value.fromArray(L.moonDir);
    phase += dt * 0.0011 * (1 + w.cloud + 2 * w.rain); dome.uCloud.value.set(w.cloud, L.overcast, phase, 0); dome.uBody.value.set((11 + 14 * smooth(0, 12, L.el)) * smooth(-2.5, 0.5, L.el) * (1 - L.overcast), L.moonVis, L.stars, 0);
    lookU.uKeyDir.value.copy(dir); lookU.uKeyC.value.set(L.keyC[0] * L.keyI, L.keyC[1] * L.keyI, L.keyC[2] * L.keyI); lookU.uHemiS.value.fromArray(L.hemiSky).multiplyScalar(5.2); lookU.uHemiG.value.fromArray(L.hemiGround).multiplyScalar(5.2);
    scene.fog.color.setRGB(...L.hor); scene.fog.density = Math.sqrt(atm[3] / 900);
  }

  const api = {
    uniforms, look, weather, backdrop, glsl: { sky: SKY_FN }, lights: { key: near, far, hemi },
    get exposure() { return look.exposure; }, get stats() { return { env: envCount, farShadow: farCount, glow: glowFrom, backdropTris: backdrop.tris }; },
    glowAt: (x, z) => { if (glowDirty) rebuildGlow(); return glow.at(x, z); }, sunElevation,
    /** Missions: ctx.sky.setWeather('rain', 20, {lock:true}); later ctx.sky.weather.unlock(). */
    setWeather: (name, secs = 20, opts) => weather.set(name, secs, opts),
    addGlow(x, z, r = 12, color = '#ffb566', i = 1) { extra.push([x, z, r, color, i]); if (glowDirty || glowFrom !== 'props') { glowDirty = true; return; } glow.add(x, z, r, color, i); glow.encodeAt(x, z, r + 3); glowTex.needsUpdate = true; }, rebuildGlow,   // later pools are stamped in place: a full rebuild costs a visible hitch
    covered,
    /** Switch one of ctx.props.lamps off (knocked over) or on again: its pool on the ground goes with it. */
    setLamp(l, on) { if (!!l.off === !on) return; l.off = !on; if (glowDirty || glowFrom !== 'props') { glowDirty = true; return; } const r = (l.r || 14) * 1.5; glow.add(l.x, l.z, r, l.color, (on ? 1 : -1) * (l.i ?? 1)); glow.encodeAt(l.x, l.z, r + 3); glowTex.needsUpdate = true; },
    setQuality(name) { Q = SHADOW[name] || Q; setupShadow(); rain.setQuality(name); envSig = null; },
    update(dt) {
      if (dt > 0) weather.update(dt); apply(dt); if (glowDirty) rebuildGlow(); const below = !!ctx.metro?.relight?.(api, dir, atm);   // METRO replaces the day while the camera is below ground
      const c = camera.position, h = renderer.domElement.height; domeMesh.position.copy(c); backdrop.update(camera, h); shadows(dt); if (!below) refreshEnv(dt);
      const fx = ctx.focus.x, fz = ctx.focus.z, fy = ctx.ground?.standHeight?.(fx, fz, ctx.focus.y + 1) ?? 0; rain.setWind(ctx.seasons?.wind); { const s = ctx.buses?.ride?.s; rain.under(s && s.view !== 'outside' && !(s.v.model?.bus?.two && s.ly > 1.6) ? s.v : null); } rain.update(dt, below ? 0 : ctx.weather.rain, camera, look, ctx.weather.rain > 0.02 ? Math.max(0, Number.isFinite(fy) ? fy : 0) - (fy > 0.05 && fy < 0.3 ? 0.15 : 0) : 0, covered(c.x, c.y, c.z), h);
    },
    dispose() { for (const m of [domeMesh, near, near.target, far, far.target, hemi]) scene.remove(m); backdrop.dispose(); rain.dispose(); envRT?.dispose(); pmrem?.dispose(); ctx.dom?.removeEventListener('webglcontextrestored', lost); },
  };
  setupShadow(); ctx.sky = api; atm.set(glow.rect, 20); glowDirty = true; apply(0); ctx.bus?.once('game:ready', () => { if (ctx.props?.lamps?.length && glowFrom !== 'props') glowDirty = true; });
  return api;
}
