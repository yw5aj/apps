// Dressing the city: works out where notices, lanterns, orange trees, sandbags and fallen branches go, and draws whatever is near with one instanced draw per kind.
// Nothing exists until a season first needs it, and out of season nothing is drawn, collided with or updated.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';
import { seasonAtlas, rectOf, NOTICES } from './seasons_tex.js';
import { MODELS } from './seasons_models.js';
import { propMaterial } from '../world/props_mat.js';
const CELL = 48, UP = new THREE.Vector3(0, 1, 0), RED = ['#ffffff', '#fff4ea', '#ffe9df'];
const SEE = { card: 75, lantern: 130, pair: 230, orange: 95, mascot: 300, stallA: 170, stallB: 170, arch: 320, sandbags: 100, branch: 130, suitcase: 90, packet: 200 }, CAP = { card: 460, lantern: 300, pair: 90, orange: 170, mascot: 8, stallA: 24, stallB: 24, arch: 4, sandbags: 120, branch: 90, suitcase: 40, packet: 40 };

export function createDress(ctx) {
  const { scene, mapq, MAP, colliders } = ctx, low = ctx.quality?.name === 'low', hi = ctx.quality?.name === 'high' || ctx.quality?.name === 'ultra', scale = low ? 0.6 : hi ? 1 : 0.8;
  const group = new THREE.Group(); group.name = 'seasons'; let mats = null, atlas = null; const layers = new Map(), sets = {}, dummy = new THREE.Object3D(), col = new THREE.Color(), q1 = new THREE.Quaternion();
  let active = null, live = null, last = { x: 1e9, z: 1e9 }, dirty = false, tick = 0; const wobble = new Set(), hits = [];

  function materials() {
    if (mats) return mats; const U = ctx.sky?.uniforms || { uNight: { value: 0 }, uWet: { value: 0 } }; atlas = seasonAtlas(low ? 2 : 4, low ? 0.5 : 1);
    const card = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.85, metalness: 0, alphaTest: 0.45, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    card.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aRect;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = aRect.xy + uv * aRect.zw;'); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { vec2 dx = max( abs( dFdx( vMapUv ) ), abs( dFdy( vMapUv ) ) ) * 1024.0; diffuseColor.a *= 1.0 + 0.55 * max( 0.0, log2( max( 1.0, max( dx.x, dx.y ) ) ) ); }'); }; card.customProgramCacheKey = () => 'season-card';
    scene.add(group); return mats = { prop: propMaterial(atlas, U), card };
  }
  function layer(kind) {
    let l = layers.get(kind); if (l) return l; const M = materials(), cap = Math.round(CAP[kind] * scale); let geo, mat = M.prop, rect = null;
    if (kind === 'card') { geo = new THREE.PlaneGeometry(1, 1); const u = geo.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, 1 - u.getY(i)); rect = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aRect', rect); mat = M.card; } else geo = MODELS[kind]();
    const m = new THREE.InstancedMesh(geo, mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, col.set('#fff')); m.frustumCulled = false; m.count = 0; m.visible = false; m.receiveShadow = true; m.castShadow = hi && ['mascot', 'stallA', 'stallB', 'arch', 'orange', 'pair', 'branch'].includes(kind); m.name = 'season-' + kind; group.add(m); layers.set(kind, l = { m, rect, cap }); return l;
  }

  // ───────────────────────────── where things go ─────────────────────────────
  const free = (x, z, r, y = 0.3) => { colliders.circle(x, z, r, y, hits, 1.6); return !hits.length; }, okGround = (x, z) => { const s = mapq.surfaceAt(x, z); return s !== 'road' && s !== 'water' && mapq.isLand(x, z) && !mapq.waterAt?.(x, z); };
  const floor = (x, z) => { const h = ctx.ground?.standHeight?.(x, z, 3); return Number.isFinite(h) ? h : 0; }, poi = (id) => (MAP.pois || []).find((p) => p.id === id);
  const fronts = () => ctx.buildings?.fronts || [];
  const flat = (out, x, y, z, yaw, w, h, rect, o) => out.push({ kind: 'card', x, y, z, yaw, sx: w, sy: h, sz: 1, rect: rectOf(rect), ...o });
  const onWall = (f, u, y, d) => [f.x + f.nz * u + f.nx * d, f.y + y, f.z - f.nx * u + f.nz * d];                                  // u to the reader's right

  const paved = (x, z) => { const s = mapq.surfaceAt(x, z); return (s === 'plaza' || s === 'pier' || s === 'sidewalk') && mapq.isLand(x, z) && !mapq.waterAt?.(x, z); };
  /** Longest clear strip of paving near the busy places, for the flower market. */
  function marketSite() {
    let best = null, bs = 0; for (const id of ['haishangshijie', 'chuantou', 'huanchuan', 'chuanwei', 'metro_square', 'arts', 'park_haibin', 'mall_coast', 'culture', 'cruise', 'pier3', 'park_taiziwan']) {
      const p = poi(id); if (!p) continue; for (let k = 0; k < 40; k++) { const a = k * 2.4, d = Math.sqrt(k / 40) * 75, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (!paved(x, z)) continue;
        for (let j = 0; j < 8; j++) { const y = j * Math.PI / 8, s = Math.sin(y), c = Math.cos(y); let n = 0; const run = (g) => { let r = 0; for (let t = 2; t <= 36; t += 2) { for (const w of [-5, -2.5, 0, 2.5, 5]) { const X = x + s * t * g + c * w, Z = z + c * t * g - s * w; if (!paved(X, Z) || !free(X, Z, 1.3) || Math.abs(floor(X, Z) - floor(x, z)) > 0.25) return r; } r = t; } return r; }; const f = run(1), b = run(-1); n = f + b; if (n > bs) { bs = n; best = { x: x + s * (f - b) / 2, z: z + c * (f - b) / 2, yaw: y, len: n }; } if (n >= 68) return best; } } }
    return bs >= 24 ? best : null;
  }
  function open(p, r0, r1, need) { for (let q = r0; q < r1; q += 2) for (let a = 0; a < 12; a++) { const x = p.x + Math.cos(a * 0.5236 + q) * q, z = p.z + Math.sin(a * 0.5236 + q) * q; if (okGround(x, z) && okGround(x + need, z) && okGround(x - need, z) && okGround(x, z + need) && okGround(x, z - need) && free(x, z, need)) return { x, z, y: floor(x, z) }; } return null; }

  function buildSpring() {
    const out = [], r = makeRng(2027), F = fronts();
    F.forEach((f, i) => {
      const yaw = Math.atan2(f.nx, f.nz), shut = f.closed || f.rank < 0.9; if (f.w < 1.6) return;
      if (shut) { const n = (i * 7 + (r() * 3 | 0)) % NOTICES.length, u = (r() - 0.5) * f.w * 0.3, [x, y, z] = onWall(f, u, 1.62, 0.03); if (r() < 0.86) flat(out, x, y, z, yaw, 0.7, 1.0, 'red' + n, { roll: (r() - 0.5) * 0.09, season: 'shut' }); if (r() < 0.4) { const [a, b, c] = onWall(f, u + (r() < 0.5 ? -1 : 1) * 1.05, 1.8, 0.03); flat(out, a, b, c, yaw, 0.72, 0.72, 'fu'); } }
      if (r() < 0.55) { const c = (r() * 3 | 0) * 2, h = Math.min(1.95, f.h - 0.7); for (const s of [-1, 1]) { const [x, y, z] = onWall(f, s * (f.w / 2 + 0.11), 1.55, 0.03); flat(out, x, y, z, yaw, 0.28, h, 'cp' + (s < 0 ? c + 1 : c)); } const [x, y, z] = onWall(f, 0, f.h - 0.16, 0.14); flat(out, x, y, z, yaw, 1.35, 0.32, 'hp' + (c >> 1)); }
      if (r() < 0.5) for (const s of [-1, 1]) { const [x, y, z] = onWall(f, s * (f.w / 2 - 0.35), f.h - 0.52, 0.62); out.push({ kind: 'lantern', x, y, z, yaw, s: 1, sway: 1 }); }
      if (r() < 0.36) { const s = r() < 0.5 ? -1 : 1; for (const k of r() < 0.4 ? [-1, 1] : [s]) { const [x, , z] = onWall(f, k * (f.w / 2 - 0.3), 0, 0.62); if (free(x, z, 0.3)) out.push({ kind: 'orange', x, y: floor(x, z), z, yaw: r() * 6, s: 0.85 + r() * 0.35, hit: 0.33 }); } }
    });
    for (const it of ctx.props?.items || []) { if (it.kind !== 'lamp' || it.state === 3) continue; const s = Math.sin(it.yaw), c = Math.cos(it.yaw), k = it.id % 2; out.push({ kind: 'pair', x: it.x, y: it.y + 4.5, z: it.z, yaw: it.yaw + Math.PI, s: 1, sway: 0.4, post: it }); for (const f of [1, -1]) flat(out, it.x + s * 0.5 + c * 0.012 * f, it.y + 4.25, it.z + c * 0.5 - s * 0.012 * f, it.yaw + f * Math.PI / 2, 0.62, 1.95, k ? 'flagA' : 'flagB', { see: 210, post: it }); }
    for (const id of ['haishangshijie', 'mall_coast', 'cruise', 'metro_taiziwan', 'metro_square', 'culture']) { const p = poi(id), a = p && open(p, 8, 60, 2.4); if (a) out.push({ kind: 'mascot', ...a, yaw: Math.atan2(p.x - a.x, p.z - a.z), s: 1.25, hit: 1.3, bounce: true, id }); }
    const m = marketSite(); if (m) { out.market = m; const s = Math.sin(m.yaw), c = Math.cos(m.yaw), n = Math.floor((m.len - 5) / 4.2), y = floor(m.x, m.z); for (const e of [-1, 1]) out.push({ kind: 'arch', x: m.x + s * e * m.len / 2, y, z: m.z + c * e * m.len / 2, yaw: m.yaw, s: 1 }); for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const t = (i - (n - 1) / 2) * 4.2, x = m.x + s * t + c * 4 * e, z = m.z + c * t - s * 4 * e; out.push({ kind: (i + (e > 0 ? 1 : 0)) % 2 ? 'stallA' : 'stallB', x, y, z, yaw: m.yaw - e * Math.PI / 2, s: 1, hit: 1.25, stall: true }); } }
    return out;
  }
  function buildStorm() {
    const out = [], r = makeRng(1807); fronts().forEach((f, i) => { if (f.w < 1.6) return; const yaw = Math.atan2(f.nx, f.nz); if (r() < 0.62) { const [x, y, z] = onWall(f, (r() - 0.5) * f.w * 0.4, 1.55, 0.05); flat(out, x, y, z, yaw, 0.92, 0.62, 'ty' + (i * 5 + (r() * 2 | 0)) % 4, { roll: (r() - 0.5) * 0.1, from: 0.2 + r() * 0.5 }); } if (r() < 0.42) { const [x, , z] = onWall(f, (r() - 0.5) * (f.w - 2.4), 0, 0.42); if (free(x, z, 0.35)) out.push({ kind: 'sandbags', x, y: floor(x, z), z, yaw, s: 1, hit: 0.5, soft: true, from: 0.25 + r() * 0.5 }); } }); return out;
  }
  /** The morning after: branches and leaf litter under the trees, some of it on the road. */
  function buildAfter() {
    const out = [], r = makeRng(77); let k = 0; for (const it of ctx.props?.items || []) { if (!it.K?.tree || it.state === 3 || it.zone === 'forest') continue; k++; const a = r() * 6.283, d = 2 + r() * 3.4, x = it.x + Math.cos(a) * d, z = it.z + Math.sin(a) * d; if (!mapq.isLand(x, z) || mapq.waterAt?.(x, z)) continue; const y = floor(x, z); if (y > 3 || Math.abs(y - it.y) > 0.4) continue; if (k % 2) out.push({ kind: 'card', x, y: y + 0.02, z, yaw: r() * 6.28, sx: 2.6 + r() * 1.8, sy: 2.6 + r() * 1.8, sz: 1, lay: true, rect: rectOf('litter'), see: 80, mess: 1 }); if (k % 3 === 0 && free(x, z, 0.8)) out.push({ kind: 'branch', x, y, z, yaw: r() * 6.28, s: 0.8 + r() * 0.7, hit: 0.8, soft: true, mess: 3 }); }
    for (const e of MAP.edges) { if (e.tunnel) continue; for (let s = 9; s < e.len - 8; s += 6 + r() * 7) { const q = mapq.lanePose(e, r() < 0.5 && e.lanesB ? -1 : 1, 0, s), o = (r() - 0.35) * e.width * 0.42, x = q.x - Math.cos(q.yaw) * o, z = q.z + Math.sin(q.yaw) * o, y = floor(x, z); if (!Number.isFinite(x) || y > 3 || y < -0.3 || !mapq.isLand(x, z)) continue; out.push({ kind: 'card', x, y: y + 0.025, z, yaw: r() * 6.28, sx: 2.2 + r() * 2.4, sy: 2.2 + r() * 2.4, sz: 1, lay: true, rect: rectOf('litter'), see: 85, mess: 1 }); if (r() < 0.2 && free(x, z, 0.8)) out.push({ kind: 'branch', x, y, z, yaw: r() * 6.28, s: 0.75 + r() * 0.6, hit: 0.8, soft: true, mess: 3 }); } }
    return out;
  }
  const BUILD = { spring: buildSpring, storm: buildStorm, after: buildAfter };

  // ───────────────────────────── life of a set ─────────────────────────────
  function index(list) { const g = new Map(); for (const o of list) { const k = Math.floor(o.x / CELL) * 8192 + Math.floor(o.z / CELL), c = g.get(k); if (c) c.push(o); else g.set(k, [o]); } list.grid = g; return list; }
  function collide(on) { for (const o of active || []) { if (!o.hit) continue; if (on && !o.cid && !o.gone) o.cid = colliders.addCircle(o.x, o.z, o.hit * (o.s || 1), { y0: o.y - 0.1, h: o.kind === 'mascot' ? 3.4 : o.kind === 'orange' ? 1.2 : o.stall ? 2.4 : 0.55, tag: 'prop', kind: 'season', breakable: true, breakSpeed: o.bounce ? 0.6 : 1.4, mass: o.bounce ? 6 : o.stall ? 70 : 14, ref: o, onHit: struck }); else if (!on && o.cid) { colliders.remove(o.cid); o.cid = 0; } } }
  function struck(speed, dx, dz) {
    const o = this.ref, fx = ctx.props?.fx; if (o.gone) return; o.cid && !o.bounce && (colliders.remove(o.cid), o.cid = 0); const v = { vx: dx * speed * 0.4, vz: dz * speed * 0.4, floor: o.y };
    if (o.bounce) { o.lean = Math.min(1.1, 0.25 + speed * 0.05); o.ldx = dx; o.ldz = dz; o.lt = 0; wobble.add(o); ctx.audio?.play?.('hull_slap', { x: o.x, z: o.z, vol: 0.5, pitch: 1.5 }); api.onMascot?.(o); return; }
    o.gone = true; dirty = true; const S = ctx.props?.spawnBody, K = ctx.props?.kinds;
    if (o.kind === 'branch' || o.kind === 'sandbags') { fx?.emit(o.kind === 'branch' ? 'leaf' : 'dust', o.x, o.y + 0.4, o.z, o.kind === 'branch' ? 26 : 8, { ...v, vy: 3, spread: 2.6, box: 0.7, colors: o.kind === 'branch' ? ['#5d8a35', '#7da844', '#3f6a2b'] : ['#b9ad98'] }); fx?.emit('chip', o.x, o.y + 0.3, o.z, 8, { ...v, vy: 2.5, spread: 2.4, color: o.kind === 'branch' ? '#6b5138' : '#cbbf9f' }); }
    else { if (S && K?.fruit) for (let i = 0; i < (o.stall ? 16 : 9); i++) S({ kind: 'fruit', K: K.fruit, x: o.x + (Math.random() - 0.5) * 0.6, y: o.y + 0.6 + Math.random() * 0.6, z: o.z + (Math.random() - 0.5) * 0.6, tint: col.clone().set('#f08318'), vx: v.vx + (Math.random() - 0.5) * 5, vz: v.vz + (Math.random() - 0.5) * 5, vy: 2 + Math.random() * 3 }); fx?.emit('leaf', o.x, o.y + 0.8, o.z, 22, { ...v, vy: 3, spread: 2.6, box: 0.5, colors: ['#2f6b2a', '#4d8f36'] }); if (o.stall) fx?.emit('petal', o.x, o.y + 1, o.z, 50, { ...v, vy: 3.4, spread: 3, box: 1, colors: ['#f27a9c', '#f9a5bb', '#c14fae'] }); fx?.emit('chip', o.x, o.y + 0.4, o.z, 10, { ...v, vy: 2.5, spread: 2.5, color: '#b3261e' }); }
    ctx.bus.emit('prop:break', { kind: o.kind === 'orange' ? 'planter' : o.stall ? 'fruitstall' : 'boxes', family: 'misc', x: o.x, z: o.z, y: o.y, speed, mass: 14, season: o });
  }
  const pose = (o) => {
    dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(0, o.yaw || 0, 0); if (o.lay) dummy.rotation.set(-Math.PI / 2, 0, o.yaw); const s = o.s || 1; dummy.scale.set(o.sx ?? s, o.sy ?? s, o.sz ?? s); if (o.roll) dummy.rotateZ(o.roll);
    if (o.lean) { q1.setFromAxisAngle(new THREE.Vector3(o.ldz, 0, -o.ldx), o.lean * Math.cos((o.lt || 0) * 5.2) * Math.exp(-(o.lt || 0) * 1.1)); dummy.quaternion.premultiply(q1); }
    dummy.updateMatrix(); return dummy.matrix;
  };
  function refill() {
    const c = ctx.camera.position, F = new THREE.Vector3(); ctx.camera.getWorldDirection(F); const fl = Math.hypot(F.x, F.z) || 1, fx = F.x / fl, fz = F.z / fl, wide = Math.abs(F.y) > 0.75; last.x = c.x; last.z = c.z; last.fx = fx; last.fz = fz; for (const l of layers.values()) if (!l.manual) l.m.count = 0; const near = [];
    if (active) { const R = 330, i0 = Math.floor((c.x - R) / CELL), i1 = Math.floor((c.x + R) / CELL), j0 = Math.floor((c.z - R) / CELL), j1 = Math.floor((c.z + R) / CELL); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const o of active.grid.get(i * 8192 + j) || []) { if (o.gone || (o.from !== undefined && o.from > amount) || (o.season === 'shut' && amount < 0.5) || (o.post && o.post.state)) continue; const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz), S = (o.see || SEE[o.kind]) * (low ? 0.6 : hi ? 1 : 0.8); if (d > S || (!wide && d > 14 && dx * fx + dz * fz < d * 0.2 - 4)) continue; o.d = d; near.push(o); } }
    near.sort((a, b) => a.d - b.d); for (const o of [...extra, ...near]) { if (o.hidden) continue; const l = layer(o.kind), i = l.m.count; if (i >= l.cap) continue; l.m.count++; l.m.setMatrixAt(i, pose(o)); l.m.setColorAt(i, col.set(o.tint || '#ffffff')); if (l.rect) l.rect.array.set(o.rect, i * 4); }
    for (const l of layers.values()) { if (l.manual) continue; l.m.visible = l.m.count > 0; if (!l.m.count) continue; l.m.instanceMatrix.needsUpdate = true; l.m.instanceColor.needsUpdate = true; if (l.rect) l.rect.needsUpdate = true; } dirty = false;
  }
  let amount = 1; const extra = [];                                                                                      // loose things a gig carries about: suitcases, packets
  const api = {
    group, layers, extra, onMascot: null, get active() { return live; }, get list() { return active; }, get market() { return sets.spring?.market || null; }, set(name) { if (name === live) return; collide(false); live = name; if (name && !sets[name]) sets[name] = index(BUILD[name]()); active = name ? sets[name] : null; for (const o of active || []) o.gone = false; if (active) collide(true); dirty = true; if (!active) for (const l of layers.values()) { l.m.count = 0; l.m.visible = false; } },
    /** how far along the preparations are, 0..1 (notices and sandbags go up one by one) */
    set amount(v) { if (Math.abs(v - amount) > 0.02 || (v !== amount && (v === 0 || v === 1))) { amount = v; dirty = true; } }, get amount() { return amount; },
    /** a layer somebody else fills every frame: put(i, x, y, z, yaw, pitch, scale, tint) then done(n) */
    manual(kind) { const l = layer(kind); l.manual = true; return { cap: l.cap, put(i, x, y, z, yaw, pitch, s, tint) { dummy.position.set(x, y, z); dummy.rotation.set(pitch, yaw, 0, 'YXZ'); dummy.scale.setScalar(s); dummy.updateMatrix(); dummy.rotation.order = 'XYZ'; l.m.setMatrixAt(i, dummy.matrix); l.m.setColorAt(i, col.set(tint)); }, done(n) { if (!n && !l.m.count) return; l.m.count = n; l.m.visible = n > 0; l.m.instanceMatrix.needsUpdate = true; l.m.instanceColor.needsUpdate = true; } }; },
    touch() { dirty = true; }, add(o) { extra.push(o); dirty = true; return o; }, drop(o) { const i = extra.indexOf(o); if (i >= 0) extra.splice(i, 1); dirty = true; }, warm(name) { if (!sets[name]) sets[name] = index(BUILD[name]()); },
    near(x, z, r, fn) { if (!active) return; const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((z - r) / CELL), j1 = Math.floor((z + r) / CELL); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const o of active.grid.get(i * 8192 + j) || []) if (!o.gone && (o.x - x) ** 2 + (o.z - z) ** 2 < r * r) fn(o); },
    /** take one thing away for good (swept up, driven off) */
    clear(o) { if (o.gone) return false; o.gone = true; if (o.cid) { colliders.remove(o.cid); o.cid = 0; } dirty = true; return true; },
    update(dt) {
      if (!live && !extra.length) { if (dirty) refill(); return; } if (wobble.size) { for (const o of wobble) { o.lt += dt; if (o.lt > 4) { wobble.delete(o); o.lean = 0; } } dirty = true; }
      const c = ctx.camera.position; tick -= dt; const e = ctx.camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; if (dirty || (c.x - last.x) ** 2 + (c.z - last.z) ** 2 > 64 || (-e[8] / l) * last.fx + (-e[10] / l) * last.fz < 0.93) refill();
    },
    stats() { let calls = 0, tris = 0; for (const l of layers.values()) if (l.m.visible) { calls++; tris += l.m.count * l.m.geometry.index.count / 3; } return { calls, tris: Math.round(tris), items: active?.length || 0 }; },
  };
  return api;
}
