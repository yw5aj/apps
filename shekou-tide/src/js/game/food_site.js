// FOOD sites: finds a free pitch for every place, builds the shell at boot and the detail when the player comes near, opens and closes shop.
import * as THREE from 'three';
import { Geo, Signs, Glows, FONT } from './food_kit.js';
import { buildPlace } from './food_places.js';
import { PLACES, DISH, isOpen, hourText } from './food_data.js';

/** Checked positions [x, z, yaw] for the current city; the finder only moves a pitch when something else has taken it. */
export const SPOTS = {
  cheung: [-481, 115.4, -2.43], soy: [-402.2, -131.9, -2.472],
  dimsum: [-101.3, 540.4, -2.459], coffee: [-254, 663.6, -2.612], pork: [-246.3, -626.5, 2.93],
  beef: [-179, 399, -2.047], wonton: [-271.6, -702.7, 1.287], tea: [28.6, -785.8, 2.73],
  lemon: [21.1, -150.6, -2.099], egg: [50, -759.6, 2.681], coconut: [-43.2, -930.2, 2.474],
  dai: [-298.5, 676.7, -2.752], claypot: [-281.3, -497.9, -2.525], bbq: [-404.7, 645.8, 2.219], oyster: [-239.6, 111.4, -2.422],
};
const SERIF = '"Noto Serif CJK SC","Songti SC","STSong",serif', KERB = 0.15;
/** Geometry sink that costs nothing: lets one description build either the shell or the detail. */
class Sink extends Geo { constructor() { super(); this.pos = this.nor = null; } vert() { return 0; } tri() {} quad() { return this; } grid() { return this; } cyl() { return this; } bar() { return this; } box() { return this; } pipe() { return this; } }

export const frameOf = (s) => { const n = Math.sin(s.yaw), c = Math.cos(s.yaw); return { to: (x, z) => ({ x: s.x + x * c + z * n, z: s.z - x * n + z * c }), inv: (X, Z) => { const dx = X - s.x, dz = Z - s.z; return { x: dx * c - dz * n, z: dx * n + dz * c }; } }; };

export function createFinder(ctx) {
  const { mapq, colliders } = ctx, out = [], g = ctx.ground, H = (x, z) => g?.standHeight ? g.standHeight(x, z, 40) : mapq.heightAt(x, z), trees = (ctx.props?.items || []).filter((i) => i.K?.tree && i.state === 0), avoid = Object.entries(ctx.landmarks?.places || {}).filter(([k, p]) => Number.isFinite(p.x) && k !== 'bingji').map(([, p]) => p);
  const cross = [...(g?.crossings || [])], park = [...(g?.parking || [])], taken = [], PAVED = new Set(['plaza', 'sidewalk']);
  let nAvoid = avoid, nCross = cross, nPark = park, nTrees = trees; const focusOn = (x, z, r) => { const f = (p) => Math.abs(p.x - x) < r && Math.abs(p.z - z) < r; nAvoid = avoid.filter(f); nCross = cross.filter(f); nPark = park.filter(f); nTrees = trees.filter(f); };   // each search only looks at its own neighbourhood
  /** 0 = unusable, else a score. */
  function score(x, z, yaw, w, d, near, strict = true) {
    const y = H(x, z); if (!Number.isFinite(y) || y > 3 || !PAVED.has(mapq.surfaceAt(x, z))) return 0; const S = Math.sin(yaw), C = Math.cos(yaw), z0 = -2.55, z1 = d - 2.45, X = (a, b) => x + a * C + b * S, Z = (a, b) => z - a * S + b * C;
    for (const t of taken) if (Math.hypot(t.x - x, t.z - z) < t.r + Math.max(w, d) * 0.62 + 3) return 0; const far2 = (7 + d / 2) ** 2; for (const p of nAvoid) if ((p.x - x) ** 2 + (p.z - z) ** 2 < far2) return 0; for (const p of nCross) if ((p.x - x) ** 2 + (p.z - z) ** 2 < far2) return 0; for (const p of nPark) { const q = Math.abs((p.x - x) * C - (p.z - z) * S), r = (p.x - x) * S + (p.z - z) * C; if (q < w / 2 + 3 && r > z0 - 3 && r < z1 + 3) return 0; }
    const test = (a, b, r) => { const px = X(a, b), pz = Z(a, b); if (!PAVED.has(mapq.surfaceAt(px, pz)) || mapq.roadAt(px, pz) || mapq.waterAt?.(px, pz) || Math.abs(H(px, pz) - y) > 0.05) return false; colliders.circle(px, pz, r, y + 0.25, out, 2.2); return out.length === 0; };
    for (const [a, b] of [[-w / 2, z0], [w / 2, z0], [-w / 2, z1], [w / 2, z1], [0, z0], [0, z1]]) if (!test(a, b, 0.3)) return 0; for (let a = -w / 2; a <= w / 2 + 0.01; a += w / Math.ceil(w / 0.8)) for (let b = z0; b <= z1 + 0.01; b += d / Math.ceil(d / 0.8)) if (!test(a, b, 0.42)) return 0;
    if (strict) for (const q of [-w / 4, w / 4]) { const px = X(q, z1 + 1.1), pz = Z(q, z1 + 1.1); colliders.circle(px, pz, 0.35, y + 0.25, out, 1.6); if (out.some((c) => !c.obj.breakable) || mapq.roadAt(px, pz) && mapq.roadAt(px, pz).width > 9) return 0; }
    let s = 100 - Math.hypot(near[0] - x, near[1] - z) * 0.55; for (const t of nTrees) { const a = Math.abs((t.x - x) * C - (t.z - z) * S), b = (t.x - x) * S + (t.z - z) * C; if (a < w / 2 + 1.4 && b > z0 - 1.2 && b < z1 + 1.2) s -= 18; } const wall = colliders.ray(x, z, X(0, z0 - 6), Z(0, z0 - 6), y + 1.4, y + 1.4, (o) => o.tag === 'building'); if (wall) s += 26 * (1 - wall.t * 0.6); const e = mapq.nearestEdge?.(x, z); if (e && e.dist < 40) { const l = Math.hypot(e.x - x, e.z - z) || 1; s += 14 * (((e.x - x) * S + (e.z - z) * C) / l); s -= Math.max(0, e.dist - 14) * 0.3; } return Math.max(1, s);
  }
  return {
    taken,
    find(P) {
      const [w, d] = P.size, fixed = SPOTS[P.id]; { const c = fixed || P.near; focusOn(c[0], c[1], 125); } if (fixed) { const s = score(fixed[0], fixed[1], fixed[2], w, d, fixed, false); if (s) return claim({ x: fixed[0], z: fixed[1], yaw: fixed[2], moved: 0 }, w, d); }
      const near = fixed || P.near; let best = null, bs = 0; for (let r = 0; r < 90; r += 1.6) { if (best && (r > 46 || 140 - r * 0.55 <= bs)) break;   /* 140 = the best any spot can score: nothing further out can win */ const n = Math.max(1, Math.round(r * 2.4)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r, x = near[0] + Math.cos(a) * r, z = near[1] + Math.sin(a) * r; if (!PAVED.has(mapq.surfaceAt(x, z)) || mapq.roadAt(x, z)) continue; colliders.circle(x, z, 1.6, 0.4, out, 2); if (out.length) continue; const e = mapq.nearestEdge?.(x, z), base = e ? Math.atan2(e.x - x, e.z - z) : 0; for (const q of [0, Math.PI / 2, -Math.PI / 2, Math.PI, Math.PI / 4, -Math.PI / 4]) { const s = score(x, z, base + q, w, d, near); if (s > bs) { bs = s; best = { x, z, yaw: base + q, moved: Math.hypot(x - near[0], z - near[1]) }; } } } }
      return best && claim(best, w, d);
    }, score,
  };
  function claim(s, w, d) { taken.push({ x: s.x, z: s.z, r: Math.max(w, d) * 0.6 }); return s; }
}

export function createSites(ctx, { mats, steam }) {
  const Q = ctx.quality?.name || 'high', NEAR = Q === 'low' ? 52 : Q === 'medium' ? 66 : 80, FAR = NEAR + 45, SHELL = Q === 'low' ? 130 : Q === 'medium' ? 190 : 260, root = new THREE.Group(); root.name = 'food'; ctx.scene.add(root); const signs = new Signs(2048, 2048), signOn = signs.material(), signOff = signs.material(), f0 = signOff.onBeforeCompile; signOff.onBeforeCompile = (sh, r) => { f0(sh, r); sh.uniforms.uNight = { value: 0 }; }; const lampMat = (() => { const g = new Glows(); g.add(0, 0, 0); g.build().geometry.dispose(); return g.mat; })();
  let making = null; const list = [], finder = createFinder(ctx), sink = new Sink(), size = new THREE.Vector2(); let tick = 0; const stats = { boot: 0, moved: {}, lost: [], build: {} };

  // ---- sign painting ------------------------------------------------------------------------------------------------------------------------
  const painter = (P) => ({
    text: (s, o) => signs.text(s, o),
    name: (o = {}) => { const long = P.name.length, W = 600, HH = 112; return signs.tile('n:' + P.id, W, HH, (g) => { const gr = g.createLinearGradient(0, 0, 0, HH); gr.addColorStop(0, P.color); gr.addColorStop(1, dim(P.color, 0.72)); g.fillStyle = gr; g.fillRect(0, 0, W, HH); g.strokeStyle = 'rgba(255,240,205,.75)'; g.lineWidth = 3; g.strokeRect(7, 7, W - 14, HH - 14); g.font = `900 ${long > 6 ? 62 : 74}px ${P.serif ? SERIF : FONT}`; g.textBaseline = 'middle'; const w = g.measureText(P.name).width, sub = P.sub, x = 26; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(P.name, x + 3, HH / 2 + 6); g.fillStyle = '#fff3d4'; g.fillText(P.name, x, HH / 2 + 3); g.font = `700 25px ${FONT}`; g.textAlign = 'right'; g.fillStyle = '#ffd98c'; const half = Math.ceil(sub.length / 2); if (W - x - w > 40 + sub.length * 25) g.fillText(sub, W - 24, HH / 2 + 4); else { g.font = `700 ${W - x - w > 120 ? 23 : 19}px ${FONT}`; g.fillText(sub.slice(0, half), W - 20, HH / 2 - 14); g.fillText(sub.slice(half), W - 20, HH / 2 + 16); } }); },
    slogan: () => { const t = SLOGAN[P.id] || P.sub; return signs.tile('s:' + P.id, 420, 64, (g, w, h) => { g.font = `800 ${Math.min(42, 400 / t.length)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d4'; g.fillText(t, w / 2, h / 2 + 3); }); },
    qr: () => signs.tile('qr', 120, 160, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b8f5a'; g.fillRect(0, 0, w, 34); g.fillStyle = '#fff'; g.font = `800 19px ${FONT}`; g.textAlign = 'center'; g.fillText('扫码付款', w / 2, 24); g.fillStyle = '#16181b'; let r = 7; const n = 21, k = 4.8, x0 = 10, y0 = 44; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { r = (r * 16807) % 2147483647; const c = (a, b) => i >= a && i < a + 7 && j >= b && j < b + 7, eye = c(0, 0) || c(14, 0) || c(0, 14); if (!eye && r % 100 < 46) g.fillRect(x0 + i * k, y0 + j * k, k, k); } for (const [a, b] of [[0, 0], [14, 0], [0, 14]]) { g.fillStyle = '#16181b'; g.fillRect(x0 + a * k, y0 + b * k, 7 * k, 7 * k); g.fillStyle = '#fff'; g.fillRect(x0 + (a + 1) * k, y0 + (b + 1) * k, 5 * k, 5 * k); g.fillStyle = '#16181b'; g.fillRect(x0 + (a + 2) * k, y0 + (b + 2) * k, 3 * k, 3 * k); } }),
    menu: () => signs.tile('m:' + P.id, 272, 340, (g, w, h) => { const paper = ['#1f3a34', '#f4ead0', '#7a1f16', '#23303a'][P.seed % 4], dark = paper !== '#f4ead0', ink = dark ? '#ffeec2' : '#7a1f16'; g.fillStyle = paper; g.fillRect(0, 0, w, h); g.strokeStyle = dark ? '#c79a4a' : '#b8412c'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = ink; g.font = `900 32px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(P.name, w / 2, 40); g.fillRect(28, 64, w - 56, 2.5); const L = P.dishes.map((d) => [DISH[d].name, DISH[d].price]), X = EXTRA[P.id] || []; [...L, ...X].slice(0, 7).forEach(([n, p], i) => { const y = 92 + i * 30; g.textAlign = 'left'; g.font = `${i < L.length ? 800 : 600} 21px ${FONT}`; g.fillStyle = i < L.length ? ink : dark ? '#d8c9a2' : '#8a5a48'; g.fillText(n, 24, y); g.textAlign = 'right'; g.fillText(typeof p === 'number' ? p + '元' : p, w - 24, y); }); g.textAlign = 'center'; g.font = `700 17px ${FONT}`; g.fillStyle = dark ? '#ffb27a' : '#b8412c'; g.fillText(`${hourText(P.hours[0])} 至 ${hourText(P.hours[1])}`, w / 2, h - 24); }),
  });

  function kit(P, site, which) { // which: 'shell' | 'open'
    const shell = which === 'shell', lights = [], K = { s: shell ? new Geo() : sink, d: shell ? sink : new Geo(), f: shell ? sink : new Geo(), gl: shell ? sink : new Geo(), movers: {}, puffs: [], lamps: shell ? null : new Glows(), ...painter(P) };
    K.flood = (p, c, r) => lights.push({ p, c, r }); K.lamp = (x, y, z, hex, s) => { if (K.lamps) K.lamps.add(x, y, z, hex, s); }; K.sign = (t, ...a) => { if (shell) signs.put(t, ...a); }; K.puff = (e) => { if (!shell) K.puffs.push(e); }; K.puffOn = (m, e) => { if (!shell) K.puffs.push({ ...e, on: m, x: 0, z: 0 }); };
    K.mover = (n, fn, x, y, z, yaw = 0) => { if (shell) return; const g = new Geo(); fn(g, g, g); const o = new THREE.Mesh(g.build(), mats.food); o.position.set(x, y, z); o.rotation.y = yaw; o.userData.home = { x, y, z, yaw }; o.name = n; o.castShadow = false; o.receiveShadow = true; K.movers[n] = o; };
    K.screen = (x, y, z, w, h) => { if (!shell) K.scr = { x, y, z, w, h }; }; const put = (x, z, a, b, yaw, h) => { if (!shell || !ctx.colliders) return; const p = site.F.to(x, z), c = { id: 0, restore() { if (!c.id) c.id = ctx.colliders.addBox(p.x, p.z, a, b, site.yaw + (yaw || 0), { y0: site.y - 0.2, h: h + 0.2, tag: 'prop', camera: false }); } }; c.restore(); return c; };
    K.box = put; K.post = (x, z) => { if (!shell || !ctx.colliders) return; const p = site.F.to(x, z); ctx.colliders.addCircle(p.x, p.z, 0.05, { y0: site.y - 0.2, h: 2.4, tag: 'prop', camera: false }); }; K.lights = lights; return K;
  }
  const place = (o, s) => { o.position.set(s.x, s.y, s.z); o.rotation.y = s.yaw; o.updateMatrixWorld(true); };

  // ---- boot: positions, shells, colliders, light pools ----------------------------------------------------------------------------------------
  const t0 = performance.now(); for (const P of PLACES) painter(P).name(); for (const P of PLACES) painter(P).menu(); for (const P of PLACES) painter(P).slogan();
  for (const P of PLACES) {
    let at; if (P.fixed) { const c = ctx.landmarks?.places?.bingji_counter, b = ctx.landmarks?.places?.bingji; if (!c || !b) { stats.lost.push(P.id); continue; } const yaw = c.yaw; at = { x: c.x - 0.6 * Math.cos(yaw) - 0.6 * Math.sin(yaw), z: c.z + 0.6 * Math.sin(yaw) - 0.6 * Math.cos(yaw), yaw, fixed: true }; } else at = finder.find(P);
    if (!at) { stats.lost.push(P.id); continue; } const y = P.fixed ? KERB : ctx.ground?.standHeight ? ctx.ground.standHeight(at.x, at.z, 20) : 0, s = { P, id: P.id, x: at.x, z: at.z, yaw: at.yaw, y: Number.isFinite(y) ? y : 0, open: false, built: false, dist: 1e9, movers: {}, puffs: [] }; s.F = frameOf(s); if (at.moved) stats.moved[P.id] = +at.moved.toFixed(1); s.group = new THREE.Group(); s.group.name = 'food:' + P.id; root.add(s.group); place(s.group, s);
    const K = kit(P, s, 'shell'); s.info = buildPlace(P, K); s.tableCols = s.info.cols; K.s.lights = K.lights; if (K.s.n) { s.shell = new THREE.Mesh(K.s.build(), mats.off); s.shell.castShadow = s.shell.receiveShadow = true; s.group.add(s.shell); } if (signs.pos.length) { s.sign = new THREE.Mesh(signs.take(), signOff); s.group.add(s.sign); }
    const w = (a, q) => { const p = s.F.to(a, q); return { x: p.x, y: s.y, z: p.z }; }; s.vendor = { ...w(...s.info.vendor), yaw: s.yaw }; s.serve = { ...w(...s.info.serve), yaw: s.yaw + Math.PI }; const pz = s.F.to(s.info.pass[0], s.info.pass[2]); s.pass = { x: pz.x, y: s.y + s.info.pass[1], z: pz.z }; const ck = s.F.to(s.info.cook[0], s.info.cook[2]); s.cook = { x: ck.x, y: s.y + s.info.cook[1], z: ck.z };
    s.seats = s.info.seats.map((q) => { const a = s.F.to(q.x, q.z), b = s.F.to(q.tx, q.tz); return { x: a.x, z: a.z, y: s.y, yaw: s.yaw + q.yaw, tx: b.x, ty: s.y + q.ty, tz: b.z, table: q.table, who: null }; });
    const night = P.hours[1] > 19 || P.hours[0] > 16; if (!P.fixed) { ctx.sky?.addGlow?.(s.x, s.z, night ? 10 : 6, '#ffb765', night ? 1.35 : 0.35); const p = s.F.to(0, 2.6); if (night) ctx.sky?.addGlow?.(p.x, p.z, 8, P.color, 0.6); } list.push(s);
  }
  signs.tex.needsUpdate = true; stats.boot = Math.round(performance.now() - t0);

  // ---- detail ----------------------------------------------------------------------------------------------------------------------------------
  const build = (s) => { const g = steps(s); while (!g.next().done); };
  function* steps(s) {                                                                   // sliced: see core/budget.js
    const t = performance.now(), K = kit(s.P, s, 'open'); buildPlace(s.P, K); yield; if (s.built) return; const g = s.detail = new THREE.Group(); s.group.add(g); const add = (geo, m, cast) => { if (!geo.n) { return null; } geo.lights = K.lights; const o = new THREE.Mesh(geo.build(), m); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
    add(K.d, mats.stall, Q !== 'low'); yield; s.food = add(K.f, mats.food, false); yield; const gl = add(K.gl, mats.glass, false); if (gl) gl.renderOrder = 4; for (const n in K.movers) { g.add(K.movers[n]); } s.movers = K.movers; if (K.lamps.p.length) { const o = new THREE.Points(lampGeo(K.lamps), lampMat); o.renderOrder = 5; g.add(o); s.lampPts = o; }
    s.puffs = K.puffs.map((e) => { const p = s.F.to(e.x, e.z); return steam.add({ ...e, x: p.x, y: s.y + e.y, z: p.z, k0: e.k ?? 1, k: e.k ?? 1 }); }); if (K.scr) screen(s, K.scr, g); s.info.grill = K.grill || s.info.grill; g.traverse((o) => { o.updateMatrixWorld(true); }); s.built = true; s.tris = 0; s.draws = 0; g.traverse((o) => { if (o.isMesh) { s.draws++; s.tris += o.geometry.index.count / 3; } else if (o.isPoints) s.draws++; }); if (s.shell) { s.draws += 2; s.tris += s.shell.geometry.index.count / 3; } stats.build[s.id] = Math.round(performance.now() - t); apply(s);
  }
  const lampGeo = (g) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('aC', new THREE.Float32BufferAttribute(g.c, 3)); b.setAttribute('aS', new THREE.Float32BufferAttribute(g.s, 2)); b.computeBoundingSphere(); return b; };
  function screen(s, q, g) { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 156; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(q.w, q.h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(q.x, q.y, q.z); g.add(m); s.screen = { cv, tex, m, show(a, b) { if (this.k === a + b) return; this.k = a + b; const c = cv.getContext('2d'); c.fillStyle = '#07343a'; c.fillRect(0, 0, 320, 156); c.fillStyle = '#8ff0e8'; c.font = `700 22px ${FONT}`; c.fillText('请取餐', 20, 34); c.fillText('制作中', 190, 34); c.fillStyle = '#ffd36b'; c.font = `900 84px ${FONT}`; c.fillText(a, 16, 122); c.fillStyle = '#e8f6f2'; c.font = `800 44px ${FONT}`; c.fillText(b, 190, 100); tex.needsUpdate = true; } }; s.screen.show('--', '--'); }
  function drop(s) { for (const p of s.puffs) steam.remove(p); s.puffs = []; s.detail.traverse((o) => { o.geometry?.dispose?.(); }); if (s.screen) { s.screen.tex.dispose(); s.screen.m.material.dispose(); s.screen = null; } s.group.remove(s.detail); s.detail = null; s.movers = {}; s.built = false; }
  function apply(s) { if (s.shell) s.shell.material = s.open ? mats.stall : mats.off; if (s.sign) s.sign.material = s.open ? signOn : signOff; if (s.detail) { s.detail.visible = s.open; for (const p of s.puffs) p.k = s.open ? p.k0 : 0; steam.touch(); } }
  const shut = (P) => { const m = ctx.seasons?.mode; if (m === 'typhoon') return !P.fixed; if (m === 'spring') return !['coffee', 'bingji', 'tea'].includes(P.id); return false; };

  const api = {
    list, root, signs, stats, finder, by: (id) => list.find((s) => s.id === id), NEAR, shut,
    nearest(x, z, r = 30, fn) { let b = null, bd = r; for (const s of list) { if (fn && !fn(s)) continue; const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; },
    puff(s, key, k) { for (const p of s.puffs) if (p.key === key) { p.k = k; steam.touch(); } },
    ensure(s) { if (making) ctx.budget.flush('food place'); if (!s.built) build(s); }, touch() { steam.touch(); },
    update(dt, onChange) {
      const c = ctx.camera?.position, f = ctx.focus, free = ctx.state?.freeCam || ctx.cam?.mode === 'cinematic', x = free && c ? c.x : f.x, z = free && c ? c.z : f.z; if (ctx.renderer) { ctx.renderer.getDrawingBufferSize(size); lampMat.uniforms.uH.value = size.y; }
      if (tick++ % 8 === 0) { let todo = null; for (const s of list) { const d0 = s.dist; s.dist = Math.hypot(s.x - x, s.z - z); s.instant = d0 < 1e8 && d0 - s.dist > 40;   /* a jump (teleport, metro exit), not the first look at the city: walking and driving always build in slices */ const v = s.dist < SHELL; if (s.group.visible !== v) s.group.visible = v; const o = isOpen(s.P.hours, ctx.tod) && !shut(s.P); if (o !== s.open || s.fresh === undefined) { s.open = o; s.fresh = true; apply(s); onChange?.(s, o); } if (s.dist < NEAR && s.open && !s.built && (!todo || s.dist < todo.dist)) todo = s; if (s.built && s.dist > FAR) { drop(s); onChange?.(s, s.open); } } if (todo) { if (ctx.budget && !todo.instant && (!ctx.flags?.has('auto') || ctx.flags.has('stream'))) { if (!making) { const s = todo; making = ctx.budget.add('food place', steps(s), { priority: 5, done: () => { making = null; onChange?.(s, s.open); }, fail: () => { making = null; } }); } } else { build(todo); onChange?.(todo, true); tick = ctx.flags?.has('auto') ? 0 : 1; } } }
    },
  };
  return api;
}
const dim = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const SLOGAN = { tea: '摇十五下 少一下重做', cheung: '皮薄馅足 现拉现吃', soy: '豆子昨晚就起床了', coffee: '船到桥头先喝一杯', pork: '肥而不腻 腻了算我的', beef: '早上四点的牛', wonton: '竹升打面 四代同堂', coconut: '一滴水都没加', dai: '生猛海鲜 随叫随炒', claypot: '不打烊到天亮', bbq: '炭火现烤 辣度自负', oyster: '现开现烤 假一赔十' };
/** Lines on the boards that are only scenery. */
const EXTRA = {
  cheung: [['斋肠', 6], ['鸡蛋肠', 8], ['牛肉肠', 14], ['加蛋', 2]], soy: [['咸豆浆', 5], ['粢饭团', 8], ['茶叶蛋', 2]], dimsum: [['凤爪', 22], ['烧卖', 26], ['马拉糕', 18], ['普洱一位', 8]], coffee: [['拿铁', 22], ['橙皮美式', 24], ['牛角包', 16]], pork: [['隆江猪脚拼蛋', 28], ['卤大肠饭', 26], ['酸菜免费', '随便加']], beef: [['牛肉丸粿条', 24], ['牛三宝', 36], ['炸豆腐', 10]], wonton: [['净云吞', 18], ['炸酱捞面', 20], ['韭黄加料', 3]], lemon: [['鸭屎香柠茶', 18], ['苦瓜柠檬茶', 18], ['多捶十下', '免费']], egg: [['朱古力味', 18], ['芝士味', 20], ['小朋友', '少一元']], tea: [['扫码点单', '排队叫号'], ['自带杯', '减两元']], bingji: [['椰汁西米露', 12], ['绿豆沙', 10], ['龟苓膏', 15]], coconut: [['竹荪一份', 28], ['沙姜小料', '自己调'], ['珍珠马蹄', 22]], dai: [['干炒牛河', 28], ['炒通菜', 22], ['白饭', 2]], claypot: [['膏蟹粥', 98], ['小鲍鱼粥', 78], ['油条段', 6]], bbq: [['烤韭菜', 8], ['烤鸡翅', 12], ['烤玉米', 8], ['冰汽水', 5]], oyster: [['扇贝粉丝', 12], ['烤花甲', 18], ['第四只', '看心情']],
};
