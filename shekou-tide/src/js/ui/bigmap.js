// Full-screen nautical chart: pan, pinch/wheel zoom, legend with filters, waypoint setting. Redraws only when something changed.
import { h, icon, toggle, distText, setText } from './dom.js';
import { KINDS, kindOf, sprite, drawPlayer } from './mapdraw.js';
import { clamp, damp } from '../core/util.js';
const GROUPS = [['mission', '任务', 'mission'], ['gig', '接单', 'gig'], ['fun', '挑战与收集', 'flag'], ['shop', '店铺', 'spray'], ['place', '车站与地点', 'bus']];
export function createBigMap(ctx, ui, art) {
  const cv = h('canvas', { class: 'bm-cv' }), g = cv.getContext('2d', { alpha: false }), B = ctx.MAP.bounds, cross = h('div', { class: 'bm-cross off', html: icon('plus') });
  const infoT = h('b'), infoS = h('span'), bGo = h('button', { class: 'pbtn main', type: 'button', html: icon('pin') + '<span>设为导航</span>' }), bClear = h('button', { class: 'pbtn off', type: 'button', html: icon('close') + '<span>清除导航</span>' }), bRide = h('button', { class: 'pbtn off', type: 'button', html: icon('bus') + '<span>坐地铁去</span>' }), info = h('div', { class: 'bm-info' }, h('div', null, infoT, infoS), bRide, bGo, bClear), metroOf = (m) => m?.kind === 'metro' ? ctx.metro?.stations?.find((s) => m.label?.includes(s.name)) : null;
  const mk = (ic, label, fn, cls = '') => { const b = h('button', { class: 'xbtn ' + cls, type: 'button', 'aria-label': label, html: icon(ic) }); b.addEventListener('click', () => { ui.sound('move'); fn(); }); return b; };
  const legend = h('div', { class: 'bm-legend' }), tools = h('div', { class: 'bm-tools' }, mk('plus', '放大', () => zoomBy(1.5)), mk('minus', '缩小', () => zoomBy(1 / 1.5)), mk('target', '回到我这里', () => { const p = ui.pose(); fly = { x: p.x, z: p.z }; }));
  const el = h('div', { class: 'scr bigmap' }, cv, cross, h('div', { class: 'bm-head' }, h('h2', null, '蛇口海图'), h('small', null, '© OpenStreetMap contributors')), legend, tools, info, mk('close', '关闭地图', () => ui.back(), 'bm-x'));
  for (const [id, name, ic] of GROUPS) { const b = h('button', { class: 'lg-b g-' + id, type: 'button', role: 'switch', 'aria-checked': 'true', html: icon(ic) + `<span>${name}</span>` }); b.addEventListener('click', () => { ui.filters[id] = ui.filters[id] === false; b.setAttribute('aria-checked', ui.filters[id] !== false); ui.sound('move'); dirty = true; }); legend.append(b); }
  let W = 0, H = 0, dpr = 1, cx = 0, cz = 0, zoom = 0.6, tz = 0.6, dirty = true, fly = null, sel = null, screen = null, layerPpm = 0, anchor = null, pulse = 0;
  const minZ = () => Math.max(0.16, Math.min(W / (B.maxX - B.minX), H / (B.maxZ - B.minZ)) * 0.9), clampC = () => { const hx = W / 2 / zoom - 90 / zoom, hz = H / 2 / zoom - 110 / zoom, fit = (v, a, b, r) => b - a <= 2 * r ? (a + b) / 2 : clamp(v, a + r, b - r); cx = fit(cx, B.minX, B.maxX, hx); cz = fit(cz, B.minZ, B.maxZ, hz); };
  const toW = (x, y) => [cx + (x - W / 2) / zoom, cz + (y - H / 2) / zoom], toS = (x, z) => [(x - cx) * zoom + W / 2, (z - cz) * zoom + H / 2];
  function zoomBy(k, x = W / 2, y = H / 2) { tz = clamp(tz * k, minZ(), 7); anchor = [x, y, ...toW(x, y)]; }
  function resize() { W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; dpr = Math.min(ui.touch ? 2 : 2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); tz = zoom = clamp(zoom, minZ(), 7); dirty = true; }
  const PPM = [0.7, 1.4, 2.8, 5.6];
  // labels: one per street name along its longest stretch, plus places
  const streets = (() => { const by = new Map(); for (const r of ctx.MAP.roads || []) { if (!r.name || r.cls === 'path') continue; let L = 0; const cum = [0]; for (let i = 1; i < r.pts.length; i++) cum.push(L += Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1])); const e = by.get(r.name); if (!e || L > e.L) by.set(r.name, { L, pts: r.pts, cum, name: r.name, rank: { primary: 3, secondary: 2, street: 1 }[r.cls] || 0 }); } return [...by.values()].sort((a, b) => b.rank - a.rank || b.L - a.L); })();
  function labels(pins) {
    const used = pins.map(([, x, y, s]) => [x, y, s + 4, s + 4]), hit = (x, y, w, hh) => { for (const u of used) if (Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < (u[3] + hh) / 2) return true; used.push([x, y, w, hh]); return false; };
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (ui.filters.place !== false) for (const p of ctx.MAP.pois || []) { if (/tunnel|road/.test(p.kind)) continue; const [x, y] = toS(p.x, p.z); if (x < -60 || y < -20 || x > W + 60 || y > H + 20) continue; const w = p.name.length * 14 + 10; let y2 = y; if (hit(x, y2, w, 20) && hit(x, y2 = y + 22, w, 20) && hit(x, y2 = y - 22, w, 20)) continue; g.font = '700 13.5px ' + ui.font; g.lineWidth = 4; g.strokeStyle = 'rgba(247,243,232,.92)'; g.strokeText(p.name, x, y2); g.fillStyle = '#0b3f4b'; g.fillText(p.name, x, y2); }
    const max = zoom > 1.6 ? 0 : zoom > 0.8 ? 1 : 2; for (const s of streets) {
      if (s.rank < max || s.L * zoom < s.name.length * 15 + 16) continue; const at = (d) => { d = clamp(d, 0, s.L); let i = 1; while (i < s.cum.length - 1 && s.cum[i] < d) i++; const t = (d - s.cum[i - 1]) / (s.cum[i] - s.cum[i - 1] || 1), a = s.pts[i - 1], b = s.pts[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      const gap = 480 / zoom, n = Math.max(1, Math.floor(s.L / gap)), fs = s.rank > 1 ? 12.5 : 11.5; for (let k = 0; k < n; k++) {
        const mid = s.L * (k + 0.5) / n, m = at(mid), [x, y] = toS(m[0], m[1]); if (x < 0 || y < 0 || x > W || y > H) continue; const span = s.name.length * fs / zoom / 2 + 2, a = at(mid - span), b = at(mid + span); let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); const vert = Math.abs(Math.sin(ang)) > 0.72; if (ang > Math.PI / 2 || ang <= -Math.PI / 2) ang += Math.PI;
        const w = s.name.length * fs, ex = Math.abs(Math.cos(ang)) * w + 14, ey = Math.abs(Math.sin(ang)) * w + 14; if (hit(x, y, ex, ey)) continue; g.font = `600 ${fs}px ${ui.font}`; g.lineWidth = 3.4; g.strokeStyle = '#fffdf6'; g.fillStyle = '#4d5a55'; g.save(); g.translate(x, y);
        if (vert) { let va = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; va = Math.atan2(Math.sin(va), Math.cos(va)); if (Math.abs(va) > Math.PI / 2) va += Math.PI; g.rotate(va); [...s.name].forEach((c, i) => { const yy = (i - (s.name.length - 1) / 2) * (fs + 1.5); g.strokeText(c, 0, yy); g.fillText(c, 0, yy); }); } else { g.rotate(ang); g.strokeText(s.name, 0, 0); g.fillText(s.name, 0, 0); } g.restore();
      }
    }
  }
  function draw() {
    const want = zoom * dpr, ppm = PPM.find((p) => p >= want * 0.72) || PPM[PPM.length - 1]; layerPpm = ppm; const layer = art.layer('chart', ppm, 64), [x0, z0] = toW(0, 0), [x1, z1] = toW(W, H);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#a9d0d0'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-cx, -cz); art.blit(g, layer, x0, z0, x1, z1);
    const line = ui.gps.line; if (line?.length > 1) { g.lineJoin = g.lineCap = 'round'; g.beginPath(); line.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.lineWidth = 9 / zoom; g.strokeStyle = '#07242b'; g.stroke(); g.lineWidth = 5 / zoom; g.strokeStyle = ui.gps.user ? '#f0b23c' : '#ff5b1f'; g.stroke(); } g.restore();
    grid(); hits.length = 0; const pins = []; const s0 = ui.touch ? 28 : 25;
    for (const m of ui.markers()) { if (m.hidden || m.miniOnly) continue; const K = kindOf(m.kind); if (!m.goal && ui.filters[K.g] === false) continue; if (K.small && zoom < 0.55) continue; const [x, y] = toS(m.x, m.z); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue; const s = K.small ? s0 * 0.68 : K.big ? s0 * 1.15 : s0; pins.push([m, x, y, s]); }
    labels(pins); for (const [m, x, y, s] of pins) { const c = sprite(m.kind, s, dpr, m.css || m.color), q = c.width / dpr; g.drawImage(c, x - q / 2, y - q / 2, q, q); hits.push([x, y, s, m]); if (sel && sel.m === m) { g.strokeStyle = '#ff5b1f'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, s * 0.82, 0, 7); g.stroke(); } }
    if (sel && !sel.m) { const [x, y] = toS(sel.x, sel.z); g.strokeStyle = '#07242b'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); g.strokeStyle = '#ff5b1f'; g.lineWidth = 3; g.stroke(); }
    const p = ui.pose(), [px, py] = toS(p.x, p.z); g.strokeStyle = 'rgba(255,91,31,.55)'; g.lineWidth = 2.5; g.beginPath(); g.arc(px, py, 20, 0, 7); g.stroke(); drawPlayer(g, px, py, Math.PI - p.yaw, 12);
  }
  function grid() {                                                                   // chart graticule with a scale bar
    g.strokeStyle = 'rgba(11,63,75,.16)'; g.lineWidth = 1; g.beginPath(); const st = 500; for (let x = Math.ceil(toW(0, 0)[0] / st) * st; x < toW(W, 0)[0]; x += st) { const s = Math.round(toS(x, 0)[0]) + 0.5; g.moveTo(s, 0); g.lineTo(s, H); } for (let z = Math.ceil(toW(0, 0)[1] / st) * st; z < toW(0, H)[1]; z += st) { const s = Math.round(toS(0, z)[1]) + 0.5; g.moveTo(0, s); g.lineTo(W, s); } g.stroke();
    const [bx, by] = toS(B.minX, B.minZ), [ex, ey] = toS(B.maxX, B.maxZ); g.fillStyle = '#0b3f4b'; g.beginPath(); g.rect(-2, -2, W + 4, H + 4); g.rect(bx, by, ex - bx, ey - by); g.fill('evenodd'); g.strokeStyle = '#f7f3e8'; g.lineWidth = 5; g.strokeRect(bx - 6, by - 6, ex - bx + 12, ey - by + 12); g.lineWidth = 1.5; g.strokeRect(bx - 13, by - 13, ex - bx + 26, ey - by + 26);
  }
  const hits = [];
  function select(x, z, m) { sel = m ? { x: m.x, z: m.z, m } : { x, z }; dirty = true; showInfo(); }
  function showInfo() {
    const p = ui.pose(), t = sel, wp = ui.waypoint; toggle(bClear, 'off', !wp); toggle(bGo, 'off', !t); { const s = metroOf(t?.m); toggle(bRide, 'off', !s || !!ctx.metro.canQuick(s.id)); } if (!t) { setText(infoT, wp ? '已设导航点' : ui.device === 'touch' ? '点一下地图，设导航点' : '选一个地方，设导航点'); setText(infoS, wp ? distText(Math.hypot(wp.x - p.x, wp.z - p.z)) : ''); return; }
    const K = t.m && kindOf(t.m.kind); setText(infoT, t.m ? t.m.label || K.n : ui.placeName(t.x, t.z)); setText(infoS, (t.m && t.m.label && t.m.label !== K.n ? K.n + ' · ' : '') + distText(Math.hypot(t.x - p.x, t.z - p.z)));
  }
  const tap = (x, y) => { let b = null, bd = 26; for (const [hx, hy, s, m] of hits) { const d = Math.hypot(hx - x, hy - y); if (d < Math.max(bd === 26 ? s * 0.8 : bd, ui.touch ? 24 : 14) && d < bd) { b = m; bd = d; } } const [wx, wz] = toW(x, y); const again = sel && Math.hypot(...toS(sel.x, sel.z).map((v, i) => v - [x, y][i])) < 16; if (again) return go(); select(wx, wz, b); ui.sound('move'); };
  function go() { if (!sel) return; ui.setWaypoint(sel.x, sel.z, sel.m?.label); ui.sound('ok'); sel = null; dirty = true; showInfo(); }
  bRide.addEventListener('click', () => { const s = metroOf(sel?.m); if (s) { ui.closeAll(); ctx.metro.quick(s.id); } });
  bGo.addEventListener('click', go); bClear.addEventListener('click', () => { ui.clearWaypoint(); ui.sound('back'); dirty = true; showInfo(); });
  // pointers
  const pts = new Map(); let moved = 0, pinch = 0;
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (e.pointerType === 'touch') ui.setDevice('touch'); try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic */ } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; fly = null; toggle(cross, 'off', true); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  cv.addEventListener('pointermove', (e) => { const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); const n = pts.size; cx -= dx / zoom / n; cz -= dy / zoom / n; clampC(); if (n === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, [wx, wz] = toW(mx, my); zoom = tz = clamp(zoom * d / pinch, minZ(), 7); cx = wx - (mx - W / 2) / zoom; cz = wz - (my - H / 2) / zoom; } pinch = d; moved += 20; } dirty = true; });
  const up = (e) => { if (!pts.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && pts.size === 0 && moved < 9 && e.button <= 0) tap(e.clientX, e.clientY); if (e.button === 2) { ui.clearWaypoint(); dirty = true; showInfo(); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomBy(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022), e.clientX, e.clientY); }, { passive: false });
  const held = new Set(); addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear());
  const PAN = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  const aimAtCentre = () => { let b = null, bd = 30; for (const [hx, hy, , m] of hits) { const d = Math.hypot(hx - W / 2, hy - H / 2); if (d < bd) { bd = d; b = m; } } const [x, z] = toW(W / 2, H / 2); select(x, z, b); go(); };
  let ax = 0, ay = 0;
  return {
    el, get zoom() { return zoom; }, center: () => [cx, cz], toScreen: toS,
    open(at) {
      const p = ui.pose(); cx = at?.x ?? p.x; cz = at?.z ?? p.z; sel = at ? { x: at.x, z: at.z, m: at.kind ? at : undefined } : null; zoom = tz = Math.min(innerWidth, innerHeight) < 560 ? 0.62 : 0.95; held.clear(); ax = ay = 0; pts.clear();
      screen = ui.open({ name: 'map', el, pause: true, nofocus: true, tabCloses: false, resize, opened() { resize(); clampC(); showInfo(); }, padA: aimAtCentre, padX() { ui.clearWaypoint(); dirty = true; showInfo(); }, stick(x, y, rx, ry, t) { const dz = (v) => Math.abs(v) < 0.16 ? 0 : v; ax = dz(x); ay = dz(y); if (ax || ay) toggle(cross, 'off', false); if (t) tz = clamp(tz * (1 + t * 0.04), minZ(), 7); },
        key(c) { if (c === 'KeyM') { ui.back(); return true; } if (PAN[c]) { held.add(c); toggle(cross, 'off', false); return true; } if (c === 'KeyE' || c === 'Equal' || c === 'NumpadAdd') { zoomBy(1.4); return true; } if (c === 'KeyQ' || c === 'Minus' || c === 'NumpadSubtract') { zoomBy(1 / 1.4); return true; } if (c === 'KeyX') { ui.clearWaypoint(); dirty = true; showInfo(); return true; } if ((c === 'Enter' || c === 'Space') && !cross.classList.contains('off') && !el.contains(document.activeElement?.closest?.('button'))) { aimAtCentre(); return true; } } });
      return screen;
    },
    update(dt) {
      if (ui.topScreen() !== screen || !screen) return; let mx = ax, my = ay; for (const c of held) { mx += PAN[c][0]; my += PAN[c][1]; }
      if (mx || my) { if (held.size && document.activeElement !== document.body) document.activeElement?.blur?.(); cx += mx * 620 * dt / zoom; cz += my * 620 * dt / zoom; fly = null; clampC(); dirty = true; }
      if (fly) { cx = damp(cx, fly.x, 9, dt); cz = damp(cz, fly.z, 9, dt); const ox = cx, oz = cz; clampC(); if (Math.hypot(cx - fly.x, cz - fly.z) < 1 || Math.hypot(cx - ox, cz - oz) > 0.01) fly = null; dirty = true; }
      if (Math.abs(tz - zoom) > zoom * 0.002) { zoom = damp(zoom, tz, 14, dt); if (anchor) { cx = anchor[2] - (anchor[0] - W / 2) / zoom; cz = anchor[3] - (anchor[1] - H / 2) / zoom; } clampC(); dirty = true; } else if (zoom !== tz) { zoom = tz; anchor = null; dirty = true; }
      if (art.busy()) { art.pump(); dirty = true; } if (dirty) { dirty = false; draw(); }
    },
  };
}
export { KINDS };
