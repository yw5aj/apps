// One shared planar reflection for wet streets and calm water. It is only drawn when a surface that uses it is actually on screen,
// at most once per frame. ultra: everything, for wet streets and all water. high: the lagoon only, every second frame, with a short list of big things. The mirror plane is y = plane.value; shaders shift their lookup for other levels.
import * as THREE from 'three';

export function createMirror(ctx) {
  const { scene, renderer } = ctx, cam = new THREE.PerspectiveCamera(), uniforms = { uMirror: { value: null }, uMirrorM: { value: new THREE.Matrix4() }, uMirrorOn: { value: 0 }, uMirrorY: { value: 0 } };
  const hidden = [], plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), size = new THREE.Vector2(), noop = () => {}; let rt = null, lastFrame = -1, busy = false, wantY = -1.6;
  const tier = ctx.quality.reflections ? { high: 1, ultra: 2 }[ctx.quality.name] || 0 : 0, enabled = () => tier > 0, streets = () => tier > 1, BIG = /^(sky|buildings|landmarks|backdrop)/;
  function resize() {
    renderer.getDrawingBufferSize(size); const k = tier > 1 ? 0.6 : 0.34, w = Math.max(64, Math.round(size.x * k)), h = Math.max(64, Math.round(size.y * k));
    if (!rt) { rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 }); rt.texture.generateMipmaps = true; rt.texture.minFilter = THREE.LinearMipmapLinearFilter; uniforms.uMirror.value = rt.texture; } else if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
  }
  const F = new THREE.Matrix4().makeScale(1, -1, 1), V = new THREE.Matrix4(), blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true; uniforms.uMirror.value = blank;
  function render(camera) {
    if (busy || !enabled() || camera !== ctx.camera || lastFrame === ctx.clock.frame || (tier < 2 && rt && ctx.clock.frame - lastFrame < 2)) return; lastFrame = ctx.clock.frame; busy = true; resize(); const y = wantY; uniforms.uMirrorY.value = y;
    // mirrored view: reflect the world through the plane, then look with the ordinary camera; flipping y keeps triangle winding right
    cam.near = camera.near; cam.far = camera.far; cam.position.set(camera.position.x, 2 * y - camera.position.y, camera.position.z);
    const m = V.copy(camera.matrixWorld), e = m.elements; e[1] = -e[1]; e[5] = -e[5]; e[9] = -e[9]; e[13] = 2 * y - e[13]; m.multiply(F); cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false; cam.matrixWorld.copy(m); cam.matrixWorldInverse.copy(m).invert();
    cam.projectionMatrix.copy(camera.projectionMatrix); uniforms.uMirrorM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // oblique near plane so nothing under the mirror shows
    plane.set(new THREE.Vector3(0, 1, 0), -y - 0.02).applyMatrix4(cam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const P = cam.projectionMatrix, p = P.elements;
    q.set((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); clip.multiplyScalar(2 / clip.dot(q)); p[2] = clip.x; p[6] = clip.y; p[10] = clip.z + 1; p[14] = clip.w; cam.projectionMatrixInverse.copy(P).invert();
    const was = []; for (const o of hidden) { was.push(o.visible); o.visible = false; } const small = []; if (tier < 2) for (const o of scene.children) if (o.visible && !o.isLight && !BIG.test(o.name) && !(o.isObject3D && !o.children.length && !o.isMesh && !o.isPoints)) { small.push(o); o.visible = false; }
    const before = scene.onBeforeRender, after = scene.onAfterRender, target = renderer.getRenderTarget(), sm = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping, info = renderer.info.autoReset; scene.onBeforeRender = noop; scene.onAfterRender = noop; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = false; uniforms.uMirrorOn.value = 0; const cull = scene.matrixWorldAutoUpdate; scene.matrixWorldAutoUpdate = false;
    uniforms.uMirror.value = blank; renderer.setRenderTarget(rt); renderer.state.buffers.depth.setMask(true); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(target);
    scene.matrixWorldAutoUpdate = cull; scene.onBeforeRender = before; scene.onAfterRender = after; renderer.shadowMap.autoUpdate = sm; renderer.toneMapping = tm; renderer.info.autoReset = info; for (const o of small) o.visible = true; hidden.forEach((o, i) => { o.visible = was[i]; }); uniforms.uMirror.value = rt.texture; uniforms.uMirrorOn.value = 1; busy = false;
  }
  return {
    uniforms, enabled, streets, hide: (o) => hidden.push(o), unhide: (o) => { const i = hidden.indexOf(o); if (i >= 0) hidden.splice(i, 1); }, setPlane(y) { wantY = y; }, get busy() { return busy; },
    /** attach to a mesh whose material samples the mirror */
    watch(mesh, when = () => true) { mesh.onBeforeRender = (r, s, camera) => { if (when()) render(camera); else if (!busy && !enabled()) uniforms.uMirrorOn.value = 0; }; },
    dispose() { rt?.dispose(); },
  };
}
export const MIRROR_GLSL = /* glsl */`
uniform sampler2D uMirror; uniform mat4 uMirrorM; uniform float uMirrorOn; uniform float uMirrorY;
/** reflection seen at world point p (any level near the mirror plane), nudged by the surface normal; a = trust */
vec4 mirrorAt( vec3 p, vec2 nudge, float lod ) {
  vec3 q = vec3( p.x + nudge.x, uMirrorY, p.z + nudge.y ); vec4 c = uMirrorM * vec4( q, 1.0 ); vec2 uv = c.xy / c.w; vec2 e = smoothstep( vec2( 0.0 ), vec2( 0.04 ), uv ) * smoothstep( vec2( 1.0 ), vec2( 0.96 ), uv );
  return vec4( min( textureLod( uMirror, clamp( uv, 0.001, 0.999 ), lod ).rgb, vec3( 12.0 ) ), uMirrorOn * e.x );
}`;
