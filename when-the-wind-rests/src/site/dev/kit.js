// kit 查看器：?item=名字&tod=noon|golden|night|dusk&dist=17&yaw=0&args={json}；?set=分类 总览；?scene=street 样板街；?shot=1 停循环
import * as THREE from 'three';
import * as kit from '../js/kit/index.js';
const Q = new URLSearchParams(location.search), g = (k, d) => Q.get(k) ?? d, shot = Q.has('shot');
const cv = document.getElementById('c'), W = innerWidth, H = innerHeight;
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.setPixelRatio(shot ? 1 : Math.min(2, devicePixelRatio));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 300);
const TOD = {
  noon: { sky: '#a9cbe0', hs: '#dcebf6', hg: '#b8a88c', hi: 1.9, sun: '#fff0d4', si: 3.6, dir: [-8, 12, 10], night: 0, exp: 0.98 },
  golden: { sky: '#ecd0a6', hs: '#c3c6e0', hg: '#c09a78', hi: 1.5, sun: '#ffc88a', si: 4.0, dir: [-12, 7.5, 9], night: 0.35, exp: 0.98 },
  dusk: { sky: '#5d6a96', hs: '#7384bd', hg: '#5d5468', hi: 1.15, sun: '#e08a78', si: 0.8, dir: [-13, 5, 3], night: 0.8, exp: 1.0 },
  night: { sky: '#18213c', hs: '#4a5f9c', hg: '#2c2c3c', hi: 0.85, sun: '#8fa9ea', si: 0.7, dir: [6, 12, 6], night: 1, exp: 1.05 },
};
const T = TOD[g('tod', 'noon')]; scene.background = new THREE.Color(T.sky); scene.fog = new THREE.Fog(T.sky, 45, 130); R.toneMappingExposure = T.exp;
scene.add(new THREE.HemisphereLight(T.hs, T.hg, T.hi)); const sun = new THREE.DirectionalLight(T.sun, T.si); scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
kit.setNight(+g('night', T.night)); kit.setSnow(+g('snow', 0));
const root = new THREE.Group(); scene.add(root); let ground;
function floor(size, col = '#b9ad98', layer = 'flag') { const c = new kit.Clay(1); c.grid((u, v) => [(u - 0.5) * size, 0, (0.5 - v) * size], 1, 1, { uvw: [size, size], uv: 0.36, l: layer, c: col }); ground = c.build('g', { cast: false }); ground.position.y = -0.025; scene.add(ground); }
/** 1.55 米小人参照 */
function dummy(x, z) { const c = new kit.Clay(1); c.lathe([[0, 0], [0.2, 0], [0.24, 0.3], [0.17, 0.85], [0.1, 0.95]], 10, { c: '#4b4f58' }); c.blob(0.27, 0.28, 0.27, { p: [0, 1.27, 0], c: '#e9c4a0' }); c.blob(0.29, 0.2, 0.29, { p: [0, 1.38, -0.04], c: '#2a2422' }); const m = c.build('dummy'); m.position.set(x, 0, z); return m; }
let info = '', radius = 6, look = [0, 1.2, 0], dist = +g('dist', 0), ups = [], pitch = +g('pitch', 38), yaw = +g('yaw', 0) * Math.PI / 180;
function lightsFor(o) { if (T.night < 0.3) return; let n = 0; for (const l of (o.userData.lights || []).slice(0, 8)) { const p = new THREE.PointLight(l.color, l.intensity * 5 * T.night, l.range * 1.4, 1.7); p.position.set(l.x, l.y, l.z); root.add(p); n++; } }
const { CATALOG = [], SCENES = {} } = await import('./kit-catalog.js');
const t0 = performance.now();
if (g('layers')) { document.body.innerHTML = '<div style="display:grid;grid-template-columns:repeat(10,1fr);gap:3px;background:#8a9">' + '</div>'; const n = kit.LAYERS.length, d = document.body.firstChild, [a, b] = g('layers').split('-').map(Number); for (let i = Math.max(1, a || 1); i < Math.min(n, b || n); i++) { const c = kit.layerPreview(i); c.style.width = '100%'; const w = document.createElement('div'); w.append(c, i + ' ' + kit.LAYERS[i]); w.style.fontSize = '11px'; d.append(w); } window.__ready = true; }
else if (g('scene')) { const s = await SCENES[g('scene')]({ kit, THREE, scene, root, floor, dummy, lightsFor, g }); look = s.look || look; dist ||= s.dist || 24; radius = s.radius || 16; ups = s.ups || []; info = JSON.stringify(kit.stats(root)); }
else if (g('set')) { // 总览：同类排开
  const L = CATALOG.filter((c) => c.set === g('set')); let x = 0, z = 0, rowH = 0, maxX = 0; const maxW = +g('row', 22);
  for (const it of L) { const o = it.fn(it.args || {}); const bb = new THREE.Box3().setFromObject(o), w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z; if (x + w > maxW && x > 0) { z += rowH + 1.3; x = 0; rowH = 0; } o.position.set(x - bb.min.x, 0, z - bb.min.z); x += w + 0.7; maxX = Math.max(maxX, x); rowH = Math.max(rowH, d + (it.gap || 0)); root.add(o); if (o.userData.update) ups.push(o.userData.update); }
  root.position.set(-maxX / 2, 0, -(z + rowH) / 2); floor(120, g('floor', '#cfc6b4'), 'plaster'); radius = Math.max(maxX, z + rowH) * 0.6; dist ||= Math.max(maxX * 1.05 / (W / H) * 1.75, (z + rowH) * 1.6) + 3; look = [0, 0.8, 0]; info = JSON.stringify(kit.stats(root)); }
else { const it = CATALOG.find((c) => c.name === g('item', 'house')) || { fn: kit[g('item')] }; const o = it.fn({ ...(it.args || {}), ...JSON.parse(g('args', '{}')) }); root.add(o); o.rotation.y = +g('rot', 0) * Math.PI / 180; const bb = new THREE.Box3().setFromObject(o), s = bb.getSize(new THREE.Vector3()); floor(80, g('floor', '#cfc6b4'), g('gl', 'flag')); look = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2]; dist ||= Math.max(s.y * 2.6, s.x * 1.3, s.z * 1.5, 1.2) * 1.08; radius = Math.max(s.x, s.y, s.z) * 0.9 + 1; if (!Q.has('nod')) root.add(dummy(bb.max.x + 0.5, Math.min(bb.max.z, 3) + 0.2)); lightsFor(o); if (o.userData.update) ups.push(o.userData.update); info = JSON.stringify({ item: g('item'), ...kit.stats(o), size: [s.x, s.y, s.z].map((v) => +v.toFixed(2)), col: o.userData.colliders.length, lights: o.userData.lights.length }); }
const p = pitch * Math.PI / 180, L = new THREE.Vector3(...(g('look') ? g('look').split(',').map(Number) : look)); cam.position.set(L.x + Math.sin(yaw) * Math.cos(p) * dist, L.y + Math.sin(p) * dist, L.z + Math.cos(yaw) * Math.cos(p) * dist); cam.lookAt(L);
const S = new THREE.Vector3(...T.dir).normalize(); sun.position.copy(L).addScaledVector(S, 60); sun.target.position.copy(L); Object.assign(sun.shadow.camera, { left: -radius - 2, right: radius + 2, top: radius + 2, bottom: -radius - 2, near: 1, far: 140 }); sun.shadow.camera.updateProjectionMatrix();
const wind = { x: +g('wx', 1), z: +g('wz', 0.3), strength: +g('wind', 0.5) }; let t = +g('t', 1);
window.__step = (dt) => { t += dt; kit.update(dt, t, wind); for (const f of ups) f(dt, t, wind); R.render(scene, cam); };
if (!g('layers')) { window.__step(0.016); console.log('KIT ' + info + ' build ' + Math.round(performance.now() - t0) + 'ms'); window.__ready = true; }
document.getElementById('ui') && (document.getElementById('ui').textContent = info); if (shot && document.getElementById('ui')) document.getElementById('ui').remove();
if (!shot) { document.getElementById('ui').innerHTML += '<br>' + CATALOG.map((c) => `<a href="?item=${c.name}">${c.name}</a>`).join(''); let l = performance.now(); (function loop(n) { const dt = Math.min(0.05, (n - l) / 1000); l = n; window.__step(Math.max(0, dt)); requestAnimationFrame(loop); })(l); }
