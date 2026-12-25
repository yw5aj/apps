// RENDER: HDR scene → AO → wet reflections → bloom → sun shafts → filmic grade → FXAA/finish, each only where the quality tier pays for it.
//   render()  resize(w,h)  setQuality(name)  fx {speed, damage, fade, flash, letterbox, exposure}  stats {calls,tris,scale,ms,gpu}
import * as THREE from 'three';
import { PRESETS, pixelRatioFor } from '../core/settings.js';
import { clamp, smooth } from '../core/util.js';
import { createDynRes } from './render_dynres.js';
import { AO, AO_BLUR, COMPOSITE, DOWN, FINAL, SHAFT, SSR, SSR_BLUR, UP, VERT } from './render_shaders.js';

const TIERS = { low: { bloom: 0, ao: false, ssr: false, shaft: false, two: false }, medium: { bloom: 4, ao: false, ssr: false, shaft: false, two: true }, high: { bloom: 6, ao: true, ssr: true, shaft: true, two: true }, ultra: { bloom: 6, ao: true, ssr: true, shaft: true, two: true } };

export function createRender(ctx) {
  const { renderer, scene, camera, settings } = ctx, gl = renderer.getContext(), fx = { speed: 0, damage: 0, fade: 0, flash: 0, letterbox: 0, exposure: 1 };
  renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = false;
  const half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')), HDR = half ? THREE.HalfFloatType : THREE.UnsignedByteType;
  let T = TIERS[ctx.quality.name] || TIERS.high, W = 1, H = 1, lost = false, frame = 0, last = 0, bars = 0;
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(tri), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad); qs.matrixAutoUpdate = false;
  const v2 = () => new THREE.Vector2(), U = (value) => ({ value }), proj = U(new THREE.Vector4()), full = U(new THREE.Vector2()), fxU = { uFx: U(new THREE.Vector4()), uFx2: U(new THREE.Vector4()), uSeed: U(0) };
  const gradeU = { uExposure: U(1), uSat: U(1), uContrast: U(1), uLift: U(new THREE.Vector3()), uGain: U(new THREE.Vector3(1, 1, 1)) };
  const mat = (frag, uniforms, defines = {}, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, ...extra });
  const sk = ctx.sky?.uniforms, black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); black.needsUpdate = true;
  const M = {
    ao: mat(AO, { tDepth: U(null), uProj: proj, uFull: full, uPx: U(v2()) }), aoBlur: mat(AO_BLUR, { tSrc: U(null), uDir: U(v2()) }),
    ssr: mat(SSR, { tDepth: U(null), tScene: U(null), uProj: proj, uFull: full, uPx: U(v2()), uNoise: sk?.uNoise || U(black), uGlowMap: sk?.uGlowMap || U(black), uAtm: sk?.uAtm || U(new Float32Array(36)), uCamW: U(new THREE.Matrix4()), uView: U(new THREE.Matrix4()), uWet: U(0), uRain: U(0), uTime: U(0) }), ssrBlur: mat(SSR_BLUR, { tSrc: U(null), uDir: U(v2()) }),
    down: mat(DOWN, { tSrc: U(null), uPx: U(v2()), uKnee: U(v2()) }), up: mat(UP, { tSrc: U(null), uPx: U(v2()), uGain: U(1) }, {}, { blending: THREE.AdditiveBlending, transparent: true }), shaft: mat(SHAFT, { tSrc: U(null), uSun: U(v2()) }),
    comp: null, final: mat(FINAL, { tSrc: U(null), uPx: U(v2()), ...fxU }),
  };
  const compU = { tScene: U(null), tBloom: U(black), tAO: U(black), tSSR: U(black), tShaft: U(black), uPx: U(v2()), uMix: U(new THREE.Vector4()), uShaftC: U(new THREE.Vector3()), ...gradeU, ...fxU }, comps = new Map();
  // one program per combination of features actually used
  function compMat(ao, ssr, shaft) { const key = `${T.two | 0}${T.bloom > 0 | 0}${ao | 0}${ssr | 0}${shaft | 0}`; let m = comps.get(key); if (!m) { const d = {}; if (!T.two) d.FINAL = 1; if (T.bloom) d.USE_BLOOM = 1; if (ao) d.USE_AO = 1; if (ssr) d.USE_SSR = 1; if (shaft) d.USE_SHAFT = 1; comps.set(key, m = mat(COMPOSITE, compU, d)); } return m; }

  const rt = {}; const target = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: HDR, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }); return t; };
  function free() { for (const k in rt) { const t = rt[k]; for (const q of Array.isArray(t) ? t : [t]) { q.depthTexture?.dispose(); q.dispose(); } delete rt[k]; } }
  function alloc() {
    free(); const s = v2(); renderer.getDrawingBufferSize(s); const k = dyn.scale, w = W = Math.max(64, Math.round(s.x * k)), h = H = Math.max(64, Math.round(s.y * k));
    rt.scene = target(w, h, { depthBuffer: true, samples: ctx.quality.msaa || 0 }); if (T.ao || T.ssr) { rt.scene.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); rt.scene.depthTexture.minFilter = rt.scene.depthTexture.magFilter = THREE.NearestFilter; }
    if (T.two) rt.ldr = target(w, h, { type: THREE.UnsignedByteType }); const hw = w >> 1, hh = h >> 1;
    if (T.ao) { const o = { format: THREE.RGFormat }; rt.ao = target(hw, hh, o); rt.ao2 = target(hw, hh, o); } if (T.ssr) { rt.ssr = target(hw, hh); rt.ssr2 = target(hw, hh); }
    if (T.bloom) { rt.bloom = []; for (let i = 0, a = hw, b = hh; i < T.bloom && Math.min(a, b) >= 6; i++, a >>= 1, b >>= 1) rt.bloom.push(target(a, b)); if (T.shaft) rt.shaft = target(w >> 2, h >> 2); }
  }
  const pass = (m, to, clear = false) => { quad.material = m; renderer.setRenderTarget(to); renderer.autoClear = clear; renderer.render(qs, qc); };

  // GPU timer, if the browser hands one out
  const tq = gl.getExtension('EXT_disjoint_timer_query_webgl2'); let query = null, pending = null, gpu = null;
  const pollGpu = () => { if (!pending) return; if (gl.getQueryParameter(pending, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(tq.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(pending, gl.QUERY_RESULT) / 1e6; gpu = gpu === null ? ms : gpu * 0.8 + ms * 0.2; } gl.deleteQuery(pending); pending = null; } };
  const dyn = createDynRes({ target: settings?.isTouch ? 45 : 60, floor: settings?.isTouch ? 0.5 : 0.6 }), stats = { calls: 0, tris: 0, scale: 1, ms: 0, gpu: null, w: 0, h: 0 };

  function grade() {
    const L = ctx.sky?.look; gradeU.uExposure.value = (L?.exposure ?? 1) * fx.exposure; if (!L) return;
    gradeU.uSat.value = L.sat; gradeU.uContrast.value = L.contrast; gradeU.uLift.value.fromArray(L.lift); gradeU.uGain.value.fromArray(L.gain);
  }
  const sun = new THREE.Vector3(), size = v2(), fwd = new THREE.Vector3();
  function render() {
    if (lost || gl.isContextLost()) return; renderer.getDrawingBufferSize(size); if (!rt.scene || Math.round(size.x * dyn.scale) !== W || Math.round(size.y * dyn.scale) !== H) { if (size.x < 2 || size.y < 2) return; alloc(); }
    const now = performance.now(), live = settings?.dynRes && !ctx.flags?.has?.('auto'), ms = now - last; last = now; pollGpu(); if (live && dyn.push(ms, gpu)) alloc();
    renderer.info.reset(); frame++; const timed = tq && !pending && frame % 5 === 0; if (timed) { query = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, query); }
    const below = ctx.metro?.viewing, L = ctx.sky?.look, wet = below ? 0 : ctx.weather?.wet || 0, night = below ? 0.35 : ctx.sun?.night || 0; grade(); ctx.metro?.prepass?.(renderer);
    renderer.setRenderTarget(rt.scene); renderer.autoClear = true; renderer.render(scene, camera); stats.calls = renderer.info.render.calls; stats.tris = renderer.info.render.triangles;
    const tan = Math.tan(camera.fov * Math.PI / 360) / (camera.zoom || 1); proj.value.set(tan * camera.aspect, tan, camera.near, camera.far); full.value.set(W, H); const hw = 1 / (W >> 1), hh = 1 / (H >> 1), depth = rt.scene.depthTexture, src = rt.scene.texture;

    if (T.ao) { M.ao.uniforms.tDepth.value = depth; M.ao.uniforms.uPx.value.set(hw, hh); pass(M.ao, rt.ao); const b = M.aoBlur.uniforms; b.tSrc.value = rt.ao.texture; b.uDir.value.set(hw, 0); pass(M.aoBlur, rt.ao2); b.tSrc.value = rt.ao2.texture; b.uDir.value.set(0, hh); pass(M.aoBlur, rt.ao); compU.tAO.value = rt.ao.texture; }
    const mu = ctx.mirror?.uniforms, planar = mu && mu.uMirrorOn.value > 0.5 && Math.abs(mu.uMirrorY.value) < 0.5 && wet > 0.12, ssr = T.ssr && wet > 0.06 && !!ctx.sky && !planar;   // GROUND's planar mirror already covers the streets
    if (ssr) { const u = M.ssr.uniforms; u.tDepth.value = depth; u.tScene.value = src; u.uPx.value.set(hw, hh); u.uCamW.value.copy(camera.matrixWorld); u.uView.value.copy(camera.matrixWorldInverse); u.uWet.value = wet; u.uRain.value = ctx.weather.rain; u.uTime.value = ctx.clock.t; pass(M.ssr, rt.ssr);
      const b = M.ssrBlur.uniforms; b.tSrc.value = rt.ssr.texture; b.uDir.value.set(0, hh * 1.3); pass(M.ssrBlur, rt.ssr2); b.tSrc.value = rt.ssr2.texture; b.uDir.value.set(hw * 0.45, 0); pass(M.ssrBlur, rt.ssr); compU.tSSR.value = rt.ssr.texture; }
    let shaft = false;
    if (T.bloom && rt.bloom.length) {
      const B = rt.bloom, d = M.down.uniforms, u = M.up.uniforms; d.uKnee.value.set(1.05 - 0.35 * night, 1); d.tSrc.value = src; d.uPx.value.set(1 / W, 1 / H); pass(M.down, B[0]); d.uKnee.value.y = 0;
      for (let i = 1; i < B.length; i++) { d.tSrc.value = B[i - 1].texture; d.uPx.value.set(1 / B[i - 1].width, 1 / B[i - 1].height); pass(M.down, B[i]); }
      if (T.shaft && L && L.el > -2 && L.el < 40 && L.overcast < 0.7) { sun.fromArray(L.sunDir); camera.getWorldDirection(fwd); const f = fwd.dot(sun); if (f > 0.25) { sun.multiplyScalar(1000).add(camera.position).project(camera); M.shaft.uniforms.uSun.value.set(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5); M.shaft.uniforms.tSrc.value = B[Math.min(1, B.length - 1)].texture; pass(M.shaft, rt.shaft); const g = smooth(0.25, 0.75, f) * (1 - smooth(16, 40, L.el)) * (1 - L.overcast) * 0.5; compU.uShaftC.value.set(g, g * 0.86, g * 0.68); compU.tShaft.value = rt.shaft.texture; shaft = true; } }
      for (let i = B.length - 1; i > 0; i--) { u.tSrc.value = B[i].texture; u.uPx.value.set(0.5 / B[i].width, 0.5 / B[i].height); u.uGain.value = 0.92; pass(M.up, B[i - 1]); } compU.tBloom.value = B[0].texture;
    }
    compU.tScene.value = src; compU.uPx.value.set(1 / W, 1 / H); compU.uMix.value.set(0.10 + 0.05 * night, 0.95, 0, 0);
    bars += ((ctx.state?.mode === 'cutscene' ? 1 : 0) - bars) * 0.12; if (bars < 0.002) bars = 0; const lb = Math.max(bars, fx.letterbox) * 0.085;
    fxU.uFx.value.set(clamp(fx.speed) * (settings?.shake ?? 0.6) * 1.5, clamp(fx.damage), clamp(fx.fade), clamp(fx.flash)); fxU.uFx2.value.set(lb, 0.20 + 0.08 * night, 0.016 + 0.012 * night, 0.10 + 0.35 * (1 - dyn.scale)); fxU.uSeed.value = frame % 64;
    if (T.two) { pass(compMat(T.ao, ssr, shaft), rt.ldr); M.final.uniforms.tSrc.value = rt.ldr.texture; M.final.uniforms.uPx.value.set(1 / W, 1 / H); pass(M.final, null); } else pass(compMat(false, false, false), null);
    renderer.autoClear = true; if (timed) { gl.endQuery(tq.TIME_ELAPSED_EXT); pending = query; query = null; }
    stats.scale = dyn.scale; stats.ms = dyn.avg; stats.gpu = gpu; stats.w = W; stats.h = H; stats.passCalls = renderer.info.render.calls - stats.calls;
  }
  const onLost = (e) => { e.preventDefault(); lost = true; ctx.bus?.emit('toast', { text: '画面走神了，马上回来…', icon: 'warn' }); }, onBack = () => { lost = false; pending = null; gpu = null; for (const k in rt) delete rt[k]; black.needsUpdate = true; };
  ctx.dom?.addEventListener('webglcontextlost', onLost); ctx.dom?.addEventListener('webglcontextrestored', onBack);
  return {
    fx, stats, dyn, render, update() {}, resize() { free(); },
    /** Used by core/warmup.js: programs depend on the target they are drawn into, so compile against the real ones. */
    warm: {
      begin() { alloc(); renderer.setRenderTarget(rt.scene); },
      draw() { if (!rt.scene) alloc(); const t = rt.scene; t.viewport.set(0, 0, 64, 64); renderer.setRenderTarget(t); renderer.autoClear = true; renderer.render(scene, camera); t.viewport.set(0, 0, t.width, t.height); },   // uploads and compiles; the picture is thrown away
      passes() {
        const jobs = [], go = (m, to) => { quad.material = m; renderer.setRenderTarget(to); jobs.push(renderer.compileAsync(qs, qc)); }, mid = rt.ssr || rt.ao || rt.bloom?.[0]; if (T.ao) { go(M.ao, rt.ao); go(M.aoBlur, rt.ao); } if (T.ssr) { go(M.ssr, mid); go(M.ssrBlur, mid); } if (T.bloom) { go(M.down, mid); go(M.up, mid); } if (T.shaft) go(M.shaft, mid);
        if (T.two) { for (const s of T.ssr ? [false, true] : [false]) for (const g of T.shaft ? [false, true] : [false]) go(compMat(T.ao, s, g), rt.ldr); go(M.final, null); } else go(compMat(false, false, false), null); renderer.setRenderTarget(null); return jobs;
      },
      end() { dyn.reset(); },
    },
    setQuality(name) {
      if (!PRESETS[name]) return false; const q = ctx.quality; Object.assign(q, PRESETS[name], { name }); q.pixelRatio = settings ? pixelRatioFor(name, settings) : PRESETS[name].pixelRatio; T = TIERS[name];
      renderer.shadowMap.enabled = q.shadow; renderer.setPixelRatio(q.pixelRatio); camera.far = Math.max(6000, q.viewDist * 3); camera.updateProjectionMatrix(); dyn.reset(); free(); ctx.sky?.setQuality?.(name); ctx.buildings?.setQuality?.(name); ctx.bus?.emit('quality', q); return true;
    },
    dispose() { free(); ctx.dom?.removeEventListener('webglcontextlost', onLost); ctx.dom?.removeEventListener('webglcontextrestored', onBack); },
  };
}
