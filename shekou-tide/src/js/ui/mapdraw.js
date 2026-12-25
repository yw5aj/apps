// Vector map → lazily rasterised tiles in two colour schemes: a deep "night chart" for the HUD minimap and a paper nautical chart for the full map.
import { paintIcon } from './dom.js';
import { clamp } from '../core/util.js';

export const PALETTES = {
  night: {
    sea: '#0a3440', contours: ['#0d3d4a', '#114957', '#175867'], coast: '#8fc3c1', land: '#23474d', pool: '#175867',
    area: { park: '#2c5c4c', forest: '#27523f', grass: '#2f6150', plaza: '#35555a', pitch: '#34705c', residential: '#264a50', commercial: '#2c4f55', port: '#2f4c52', school: '#2f5053', construction: '#3a4d4b', sand: '#5a6450' },
    building: '#17353c', buildingEdge: '#3b636a', landmark: '#74aaa6', casing: '#10292f', major: '#f1ede0', road: '#b9cac8', minor: '#7f9b9c', foot: '#5f8482', pier: '#56757a', tunnel: '#7f9b9c',
  },
  chart: {
    sea: '#a9d0d0', contours: ['#b6d9d7', '#c5e2de', '#d8ece6'], coast: '#24535a', land: '#efe5cd', pool: '#c5e2de',
    area: { park: '#cddcb1', forest: '#b8cf9f', grass: '#d2deb3', plaza: '#f4ecd9', pitch: '#b5d3ab', residential: '#eadfc6', commercial: '#efdcc1', port: '#ddd6c6', school: '#efe2b9', construction: '#e0d3b6', sand: '#f5e8bd' },
    building: '#d8c7a8', buildingEdge: '#a9977a', landmark: '#4b979b', casing: '#8f8a7a', major: '#ffffff', road: '#fffdf6', minor: '#fbf5e6', foot: '#b59e78', pier: '#cdbd9e', tunnel: '#8f8a7a',
  },
};
const bbox = (pts, pad = 0) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of pts) { if (x < a) a = x; if (z < b) b = z; if (x > c) c = x; if (z > d) d = z; } return [a - pad, b - pad, c + pad, d + pad]; };
const polyPath = (P, pts, close = true) => { pts.forEach(([x, z], i) => i ? P.lineTo(x, z) : P.moveTo(x, z)); if (close) P.closePath(); return P; };

export function createMapArt(MAP) {
  const B = MAP.bounds, item = (pts, x, close = true, pad = 0) => ({ p: polyPath(new Path2D(), pts, close), b: bbox(pts, pad), ...x });
  const land = (MAP.land || []).map((l) => { const p = polyPath(new Path2D(), l.outer); for (const hole of l.holes || []) polyPath(p, hole); return { p, b: bbox(l.outer, 70) }; });
  const order = { residential: 0, commercial: 1, port: 1, school: 2, construction: 2, plaza: 3, park: 4, forest: 5, sand: 5, grass: 6, pitch: 7 };
  const areas = (MAP.areas || []).filter((a) => a.poly?.length > 2).map((a) => item(a.poly, { kind: a.kind })).sort((a, b) => (order[a.kind] || 0) - (order[b.kind] || 0));
  const water = (MAP.water || []).map((a) => item(a.poly, {})), piers = (MAP.piers || []).map((a) => item(a.poly, {}));
  const paths = (MAP.paths || []).map((a) => item(a.pts, { w: a.width || 2.5, kind: a.kind }, false, 4));
  const rank = { path: 0, service: 1, street: 2, secondary: 3, primary: 4 };
  const roads = (MAP.roads || []).map((r) => item(r.pts, { w: r.width || 7, r: rank[r.cls] ?? 2, tunnel: r.tunnel }, false, 14)).sort((a, b) => a.r - b.r);
  const buildings = (MAP.buildings || []).filter((b) => b.kind !== 'canopy').map((b) => item(b.poly, { mark: !!b.landmark }));

  /** Draw world rectangle [x0,z0,x1,z1] into a 2D context whose transform already maps world metres to pixels at `ppm` px per metre. */
  function drawVector(g, x0, z0, x1, z1, ppm, C) {
    const vis = (o) => o.b[0] < x1 && o.b[2] > x0 && o.b[1] < z1 && o.b[3] > z0, px = 1 / ppm;
    g.fillStyle = C.sea; g.fillRect(x0, z0, x1 - x0, z1 - z0); g.lineJoin = g.lineCap = 'round';
    const L = land.filter(vis);
    if (ppm > 0.5) g.drawImage(seaBase(C), ox, oz, W, H); else [104, 60, 26].forEach((w, i) => { g.strokeStyle = g.fillStyle = C.contours[i]; g.lineWidth = w; for (const o of L) g.stroke(o.p); });
    g.fillStyle = C.land; for (const o of L) g.fill(o.p, 'evenodd');
    for (const o of areas) if (vis(o)) { g.fillStyle = C.area[o.kind] || C.land; g.fill(o.p); }
    g.strokeStyle = C.coast; g.lineWidth = Math.max(1.6 * px, 1.1); for (const o of L) g.stroke(o.p);
    g.fillStyle = C.pool; for (const o of water) if (vis(o)) { g.fill(o.p); g.stroke(o.p); }
    g.fillStyle = C.pier; g.lineWidth = Math.max(px, 0.5); for (const o of piers) if (vis(o)) { g.fill(o.p); g.stroke(o.p); }
    if (ppm > 0.7) { g.strokeStyle = C.foot; g.setLineDash([3, 2.5]); for (const o of paths) if (o.kind !== 'pier' && o.kind !== 'bridge' && vis(o)) { g.lineWidth = 1.1; g.stroke(o.p); } g.setLineDash([]); }
    g.strokeStyle = C.pier; for (const o of paths) if ((o.kind === 'pier' || o.kind === 'bridge') && vis(o)) { g.lineWidth = Math.max(o.w, 1.5 * px); g.stroke(o.p); }
    const R = roads.filter(vis), wide = (o) => Math.max(o.w * (o.r >= 3 ? 1.12 : 1), (o.r >= 3 ? 3.2 : 1.6) * px);
    g.fillStyle = C.building; g.strokeStyle = C.buildingEdge; g.lineWidth = Math.max(0.8 * px, 0.45);
    if (ppm > 0.3) for (const o of buildings) if (!o.mark && vis(o)) { g.fill(o.p); if (ppm > 0.9) g.stroke(o.p); }
    g.lineCap = 'butt'; for (const o of R) if (o.tunnel) { g.strokeStyle = C.tunnel; g.globalAlpha = 0.6; g.lineWidth = wide(o); g.setLineDash([5, 5]); g.stroke(o.p); g.setLineDash([]); g.globalAlpha = 1; }
    g.lineCap = 'round'; g.strokeStyle = C.casing; for (const o of R) if (!o.tunnel && o.r > 0) { g.lineWidth = wide(o) + 2 * Math.max(px, 0.8); g.stroke(o.p); }
    for (const o of R) if (!o.tunnel) { g.strokeStyle = o.r >= 3 ? C.major : o.r === 2 ? C.road : C.minor; g.lineWidth = o.r ? wide(o) : 1.4; g.stroke(o.p); }
    g.fillStyle = C.landmark; g.strokeStyle = C.casing; g.lineWidth = Math.max(px, 0.6); for (const o of buildings) if (o.mark && vis(o)) { g.fill(o.p); g.stroke(o.p); }
  }

  const layers = {};                                                                  // palette|ppm → { tiles: Map, limit }
  const TILE = 512, M = 160;                                                          // tile size in px, sea margin round the playable box in metres
  const ox = B.minX - M, oz = B.minZ - M, W = B.maxX - B.minX + 2 * M, H = B.maxZ - B.minZ + 2 * M;
  const pending = [];
  function render(L, i, j) {
    const c = document.createElement('canvas'); c.width = c.height = TILE; const g = c.getContext('2d', { alpha: false }), s = TILE / L.ppm, x0 = ox + i * s, z0 = oz + j * s;
    g.setTransform(L.ppm, 0, 0, L.ppm, -x0 * L.ppm, -z0 * L.ppm); drawVector(g, x0 - 2, z0 - 2, x0 + s + 2, z0 + s + 2, L.ppm, PALETTES[L.pal]); return c;
  }
  function layer(pal, ppm, limit) { return layers[pal + ppm] ||= { pal, ppm, limit, tiles: new Map(), use: 0 }; }
  const base = {}, seas = new Map();
  /** Sea and its depth bands once, small: stroking the whole coast 104 m wide for every tile froze the game each time the boat reached a new one. */
  function seaBase(C) {
    let c = seas.get(C); if (c) return c; const ppm = 0.45; c = document.createElement('canvas'); c.width = Math.ceil(W * ppm); c.height = Math.ceil(H * ppm); const g = c.getContext('2d', { alpha: false }); g.setTransform(c.width / W, 0, 0, c.height / H, -ox * c.width / W, -oz * c.height / H);
    g.fillStyle = C.sea; g.fillRect(ox, oz, W, H); g.lineJoin = g.lineCap = 'round'; [104, 60, 26].forEach((w, i) => { g.strokeStyle = C.contours[i]; g.lineWidth = w; for (const o of land) g.stroke(o.p); }); seas.set(C, c); return c;
  }
  function overview(pal) {
    if (base[pal]) return base[pal]; const ppm = 0.36, c = document.createElement('canvas'); c.width = Math.ceil(W * ppm); c.height = Math.ceil(H * ppm); const g = c.getContext('2d', { alpha: false });
    g.setTransform(ppm, 0, 0, ppm, -ox * ppm, -oz * ppm); drawVector(g, ox, oz, ox + W, oz + H, ppm, PALETTES[pal]); return base[pal] = c;
  }
  /** Blit the map. `g` is transformed so that 1 unit = 1 metre in world space. Missing tiles show the overview and are queued. */
  function blit(g, L, x0, z0, x1, z1) {
    g.drawImage(overview(L.pal), ox, oz, W, H);
    const s = TILE / L.ppm, nx = Math.ceil(W / s), nz = Math.ceil(H / s), i0 = clamp(Math.floor((x0 - ox) / s), 0, nx - 1), i1 = clamp(Math.floor((x1 - ox) / s), 0, nx - 1), j0 = clamp(Math.floor((z0 - oz) / s), 0, nz - 1), j1 = clamp(Math.floor((z1 - oz) / s), 0, nz - 1), e = 0.6 / L.ppm;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = i * 1000 + j, t = L.tiles.get(k); if (t) { t.used = ++L.use; if (t.c) g.drawImage(t.c, ox + i * s, oz + j * s, s + e, s + e); } else { L.tiles.set(k, { c: null, used: ++L.use }); pending.push([L, i, j, k]); }
    }
  }
  /** Rasterise at most one queued tile; returns true when something changed. */
  function pump() {
    const q = pending.pop(); if (!q) return false; const [L, i, j, k] = q, t = L.tiles.get(k); if (!t) return pump(); t.c = render(L, i, j);
    if (L.tiles.size > L.limit) { let old = null, ok = 0; for (const [key, v] of L.tiles) if (v.c && (!old || v.used < old.used)) { old = v; ok = key; } if (old && old !== t) L.tiles.delete(ok); }
    return true;
  }
  return { layer, blit, pump, overview, busy: () => pending.length > 0, bounds: B, drawVector };
}

// ── markers ──────────────────────────────────────────────────────────────────
const ORANGE = '#ff5b1f', TEAL = '#0e5563', INK = '#07242b', WHITE = '#f7f3e8', BUFF = '#f0b23c', RED = '#b8361f', GREEN = '#2f8f5b';
/** kind → icon, plate colour, filter group, Chinese name */
export const KINDS = {
  mission: { i: 'mission', c: ORANGE, g: 'mission', n: '主线任务', sq: 1, big: 1 }, target: { i: 'target', c: ORANGE, g: 'mission', n: '当前目标', sq: 1, big: 1 }, waypoint: { i: 'pin', c: BUFF, g: 'mission', n: '导航点', ink: 1 },
  gig: { i: 'gig', c: TEAL, g: 'gig', n: '接单' }, food: { i: 'gig', c: TEAL, g: 'gig', n: '外卖' }, taxi: { i: 'taxi', c: BUFF, g: 'gig', n: '打车单', ink: 1 }, passenger: { i: 'person', c: BUFF, g: 'gig', n: '乘客', ink: 1 }, delivery: { i: 'package', c: TEAL, g: 'gig', n: '送货' },
  race: { i: 'flag', c: WHITE, g: 'fun', n: '比赛', ink: 1 }, stunt: { i: 'ramp', c: WHITE, g: 'fun', n: '特技飞跃', ink: 1 }, smash: { i: 'smash', c: WHITE, g: 'fun', n: '冲摊挑战', ink: 1 }, photo: { i: 'camera', c: WHITE, g: 'fun', n: '打卡机位', ink: 1 }, cap: { i: 'cap', c: BUFF, g: 'fun', n: '汽水瓶盖', ink: 1, small: 1 },
  spray: { i: 'spray', c: GREEN, g: 'shop', n: '喷漆改色' }, garage: { i: 'garage', c: GREEN, g: 'shop', n: '车库' }, home: { i: 'home', c: GREEN, g: 'shop', n: '炳记糖水' }, shop: { i: 'gig', c: GREEN, g: 'shop', n: '店铺' }, boat: { i: 'boat', c: GREEN, g: 'shop', n: '船坞' },
  stop: { i: 'bus', c: '#3c7fa0', g: 'place', n: '车站', small: 1 }, metro: { i: 'bus', c: '#3c7fa0', g: 'place', n: '地铁口', small: 1 }, place: { i: 'dot', c: '#3c7fa0', g: 'place', n: '地点', small: 1 },
  patrol: { i: 'patrol', c: '#10a3a3', g: null, n: '巡防车' }, enemy: { i: 'car', c: RED, g: null, n: '对手' }, friend: { i: 'person', c: '#3c7fa0', g: null, n: '同伴' }, car: { i: 'car', c: '#3c7fa0', g: null, n: '车辆' }, item: { i: 'package', c: BUFF, g: null, n: '物件', ink: 1 },
};
const ALIAS = { gate: 'target', danger: 'enemy', person: 'friend', plaza: 'place', landmark: 'place', npcgoal: 'friend', delivery_drop: 'delivery', order: 'food', fare: 'passenger',  respray: 'spray', bingji: 'home', main: 'mission', story: 'mission', objective: 'target', checkpoint: 'target', dock: 'boat', depot: 'taxi', bus: 'stop', smashup: 'smash', jump: 'stunt', collectible: 'cap', bottlecap: 'cap', customer: 'passenger', chase: 'enemy', npc: 'friend', crate: 'item', tow: 'car' };
export const kindOf = (k) => KINDS[k] || KINDS[ALIAS[k]] || KINDS.place;
const sprites = new Map();
/** Cached marker sprite: signal-flag square for story, round buoy plates for everything else. */
export function sprite(kind, size, dpr = 1, color) {
  const key = kind + '|' + size + '|' + dpr + '|' + (color || ''); let c = sprites.get(key); if (c) return c;
  const K = kindOf(kind), px = Math.round((size + 6) * dpr), g = (c = document.createElement('canvas')).getContext('2d'); c.width = c.height = px; g.scale(dpr, dpr);
  const m = (size + 6) / 2, r = size / 2; g.shadowColor = '#0008'; g.shadowBlur = 3 * dpr; g.shadowOffsetY = dpr; g.fillStyle = K.ink ? INK : WHITE; g.beginPath();
  if (K.sq) g.rect(m - r, m - r, size, size); else g.arc(m, m, r, 0, 7); g.fill(); g.shadowColor = 'transparent';
  const e = Math.max(1.4, size * 0.08); g.fillStyle = color || K.c; g.beginPath(); if (K.sq) g.rect(m - r + e, m - r + e, size - 2 * e, size - 2 * e); else g.arc(m, m, r - e, 0, 7); g.fill();
  paintIcon(g, K.i, m, m, size * 0.62, K.ink ? INK : WHITE); sprites.set(key, c); return c;
}
export function drawPlayer(g, x, y, yaw, s) {                                        // yaw: canvas rotation, 0 = pointing up
  g.save(); g.translate(x, y); g.rotate(yaw); g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.72, s * 0.8); g.lineTo(0, s * 0.42); g.lineTo(-s * 0.72, s * 0.8); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = s * 0.42; g.strokeStyle = INK; g.stroke(); g.fillStyle = WHITE; g.fill(); g.restore();
}
