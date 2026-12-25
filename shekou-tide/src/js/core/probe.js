// Which quality tier suits this machine? A short CPU loop and a short GPU fill test on the first boot; the answer is remembered.
//   pickTier(renderer, settings) → {tier:'low'|'medium'|'high', gpuMs, cpuMs, why}; `settings.auto` keeps it, `ui.settingChanged('quality','auto')` reuses it.
// The GPU test costs at most ~150 ms. Phones never get more than medium by themselves (texture memory), desktops never ultra.
import * as THREE from 'three';
const VERSION = 2;
function cpuProbe() { const t0 = performance.now(), a = new Float32Array(4096); let s = 0.5; for (let k = 0; k < 120; k++) for (let i = 0; i < 4096; i++) { s = s * 0.999 + Math.sqrt(i * s + 1) * 0.001; a[i] += s; } return a[7] < -1 ? 0 : performance.now() - t0; }
/** ms the GPU needs for one full-HD layer of a moderately expensive shader (32 texture-free octaves of arithmetic). */
function gpuProbe(renderer) {
  const rt = new THREE.WebGLRenderTarget(960, 540, { depthBuffer: false }), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene(), px = new Uint8Array(4);
  const mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }', fragmentShader: 'precision highp float; varying vec2 v; uniform float uT; void main() { vec3 p = vec3( v * 3.0, uT ); float a = 0.0; for ( int i = 0; i < 32; i ++ ) { p = abs( p ) / max( dot( p, p ), 0.2 ) - vec3( 0.7, 0.62, 0.5 ); a += sin( p.x * 3.0 + a ) * 0.1; } gl_FragColor = vec4( fract( a ), p.xy, 1.0 ); }' });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; scene.add(quad); const keep = renderer.getRenderTarget(); let n = 0, ms = 0;
  try {
    const draw = () => { mat.uniforms.uT.value = n * 0.01; renderer.setRenderTarget(rt); renderer.render(scene, cam); }, sync = () => renderer.readRenderTargetPixels(rt, 0, 0, 1, 1, px);
    draw(); sync(); const t0 = performance.now(); for (let batch = 4; ms < 60 && n < 400; batch *= 2) { for (let i = 0; i < batch; i++, n++) draw(); sync(); ms = performance.now() - t0; if (ms > 60 && n <= 4) break; }
  } finally { renderer.setRenderTarget(keep); rt.dispose(); mat.dispose(); quad.geometry.dispose(); }
  return ms / Math.max(1, n) * 4;
}
export function pickTier(renderer, settings) {
  const old = settings.auto; if (old && old.v === VERSION && old.tier) return old;
  const touch = !!settings.isTouch, out = { v: VERSION, tier: touch ? 'medium' : 'high', gpuMs: null, cpuMs: null, why: 'default' };
  try {
    cpuProbe(); out.cpuMs = +Math.min(cpuProbe(), cpuProbe()).toFixed(2); out.gpuMs = +gpuProbe(renderer).toFixed(2); const mem = navigator.deviceMemory || 8, tex = renderer.capabilities.maxTextureSize;
    const weak = out.gpuMs > (touch ? 9 : 14) || out.cpuMs > 9 || mem <= 3 || tex < 4096;
    if (weak) out.tier = 'low'; else if (!touch) out.tier = out.gpuMs > 3.2 || mem < 8 && out.gpuMs > 2 ? 'medium' : 'high'; out.why = `gpu ${out.gpuMs} ms, cpu ${out.cpuMs} ms, ${mem} GB`;
  } catch (e) { out.why = 'probe failed: ' + e?.message; }
  settings.auto = out; settings.save?.(); return out;
}
/** Called by the frame loop when the lowest resolution still is not enough: next boot (and the switches that work live) use a lower tier. */
export function demote(ctx) {
  const s = ctx.settings, now = ctx.quality.name, next = { ultra: 'high', high: 'medium', medium: 'low' }[now]; if (s.quality !== 'auto' || !next) return false;
  s.auto = { v: VERSION, ...(s.auto || {}), tier: next, why: 'too slow at ' + now }; s.save?.(); ctx.pipeline?.setQuality?.(next); return true;
}
