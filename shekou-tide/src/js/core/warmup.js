// Behind the loading screen: compile every shader and upload every texture and vertex buffer once, so nothing stutters on first sight.
// Modules that build meshes later put a sample into ctx.warm (array of Object3D, never added to the scene) at creation time.
// Also restores what only lived on the GPU after the browser took the graphics context away (ground, props: `rebake()`).
import * as THREE from 'three';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), tick = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
const drawable = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite;
/** Phones: painted atlases bigger than `over` pixels go to the GPU at `k` of their size (five 2048² atlases alone are 107 MB). Regions are in 0..1 units, so
 *  nothing else changes; a later `texture.needsUpdate = true` copies the painted canvas again. Opt out with texture.userData.full = true. */
function shrink(scene, renderer, over, k) {
  const seen = new Set(); let saved = 0; const fit = (t) => {
    const c = t?.image; if (!t?.isCanvasTexture || seen.has(t) || t.userData.full || t.magFilter === THREE.NearestFilter || !(c?.width * c?.height > over)) return; seen.add(t);
    const d = document.createElement('canvas'); d.width = Math.round(c.width * k); d.height = Math.round(c.height * k); const g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; const copy = () => { g.clearRect(0, 0, d.width, d.height); g.drawImage(c, 0, 0, d.width, d.height); }; copy();
    saved += c.width * c.height * (1 - k * k) * 5.33 / 1048576; t.dispose(); t.image = d; Object.defineProperty(t, 'needsUpdate', { configurable: true, set(v) { if (v) { copy(); t.version++; t.source.needsUpdate = true; } } }); t.needsUpdate = true;
  };
  scene.traverse((o) => { for (const m of [o.material].flat()) if (m) { for (const q of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'alphaMap']) fit(m[q]); for (const u of Object.values(renderer.properties.get(m).uniforms || m.uniforms || {})) if (u?.value?.isTexture) fit(u.value); } });   // after compile, so uniforms added by onBeforeCompile are there too
  return { textures: seen.size, savedMB: Math.round(saved) };
}
export async function warmup(ctx, progress = () => {}) {
  const { renderer, scene, camera, pipeline } = ctx, t0 = performance.now(), out = {}; ctx.warm ||= []; const tier = ctx.quality.name;
  const extra = new THREE.Group(); for (const o of ctx.warm) if (o && !o.parent) extra.add(o); scene.add(extra); scene.updateMatrixWorld();
  try {
    pipeline?.warm?.begin?.(); const jobs = [renderer.compileAsync(scene, camera)]; renderer.setRenderTarget(null); if (pipeline?.warm) jobs.push(...pipeline.warm.passes());
    let ready = false; const all = Promise.allSettled(jobs).then(() => { ready = true; }); const limit = performance.now() + 10000; while (!ready && performance.now() < limit) { progress(Math.min(0.7, (performance.now() - t0) / 6000)); await Promise.race([all, wait(120)]); } out.compileMs = Math.round(performance.now() - t0);
    if (tier === 'low') out.shrunk = shrink(scene, renderer, 1.5e6, 0.5); else if (tier === 'medium') out.shrunk = shrink(scene, renderer, 3e6, 0.7);
    // One draw of everything, three vertices each: uploads buffers and textures and builds the shadow variants. Small groups, so the page stays alive.
    const list = [], tops = []; scene.traverse((o) => { if (drawable(o) && o.geometry && o.material) list.push(o); else if (!o.visible) tops.push(o); }); const seen = new Set(), pick = list.filter((o) => { const k = [o.geometry.uuid, [o.material].flat().map((m) => m.uuid).join(), o.isInstancedMesh, o.castShadow].join(); if (seen.has(k)) return false; seen.add(k); return true; });
    const was = list.map((o) => o.visible); for (const o of list) o.visible = false; for (const o of tops) o.visible = true;
    const n = Math.max(24, Math.ceil(pick.length / 24)); for (let i = 0; i < pick.length; i += n) {
      const part = pick.slice(i, i + n).map((o) => { const s = [o, o.frustumCulled, o.geometry.drawRange.start, o.geometry.drawRange.count, o.count, o.onBeforeRender]; o.visible = true; o.frustumCulled = false; o.geometry.setDrawRange(s[2], Math.min(3, s[3])); if (o.isInstancedMesh) o.count = Math.min(1, o.instanceMatrix.count); return s; });
      for (const l of ctx.sky ? Object.values(ctx.sky.lights) : []) if (l.shadow) l.shadow.needsUpdate = true;
      try { pipeline?.warm ? pipeline.warm.draw() : renderer.render(scene, camera); } catch (e) { ctx.errors.push('warmup: ' + (e?.stack || e)); }
      for (const [o, cull, a, b, c, f] of part) { o.visible = false; o.frustumCulled = cull; o.geometry.setDrawRange(a, b); if (o.isInstancedMesh) o.count = c; o.onBeforeRender = f; } progress(0.7 + 0.3 * i / pick.length); await tick(); if (performance.now() - t0 > (ctx.flags?.get('warm') === 'full' ? 1e9 : 12000)) { out.cut = i + n; break; }                    // a slow device waits long enough; the rest compiles when it is seen
    }
    list.forEach((o, i) => { o.visible = was[i]; }); for (const o of tops) o.visible = false; out.objects = pick.length;
  } finally { scene.remove(extra); for (const o of [...extra.children]) extra.remove(o); pipeline?.warm?.end?.(); renderer.setRenderTarget(null); }
  out.ms = Math.round(performance.now() - t0); out.programs = renderer.info.programs?.length; return ctx.perf.warm = out;
}
/** Everything drawn into a render target once at boot is empty after the context comes back; painted canvases and buffers re-upload by themselves. */
export function guardContext(ctx) {
  ctx.dom.addEventListener('webglcontextrestored', () => { for (const k of Object.keys(ctx)) { try { if (typeof ctx[k]?.rebake === 'function') ctx[k].rebake(); } catch (e) { ctx.errors.push(`rebake ${k}: ${e?.stack || e}`); } } ctx.bus.emit('gl:restored', {}); });
}
