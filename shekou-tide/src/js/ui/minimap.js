// Rotating HUD minimap. Tiles are pre-rasterised by mapdraw.js; each frame only blits them and draws route, cones and markers.
import { sprite, kindOf, drawPlayer } from './mapdraw.js';
import { damp } from '../core/util.js';
const CLAMP = new Set(['mission', 'target', 'waypoint', 'passenger', 'enemy', 'delivery', 'food', 'item']);
export function createMinimap(ctx, ui, art, canvas) {
  const g = canvas.getContext('2d'), layer = art.layer('night', 1.6, 14); let size = 0, dpr = 1, R = 90, offY = 0, tick = 0;
  function resize() { const s = canvas.clientWidth || 200; dpr = Math.min(2.5, window.devicePixelRatio || 1); size = s; canvas.width = canvas.height = Math.round(s * dpr); }
  function draw(dt) {
    if (!size) resize(); if (ctx.metro?.inside) { ctx.metro.drawMini(g, size, dpr, ui.pose()); return; } const p = ui.pose(), veh = p.vehicle, sp = veh ? Math.abs(p.speed) : 0;
    R = damp(R, veh ? 105 + Math.min(95, sp * 2.6) : 72, 2.2, dt); offY = damp(offY, veh ? 0.3 : 0.12, 3, dt);
    const rot = ctx.settings.mapNorth ? 0 : p.camYaw + Math.PI, half = size / 2, sc = half / R, cy = half * (1 + offY), reach = R * (1.05 + offY);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); g.beginPath(); g.arc(half, half, half, 0, 7); g.clip();
    g.fillStyle = '#0a3440'; g.fillRect(0, 0, size, size); g.save(); g.translate(half, cy); g.rotate(rot); g.scale(sc, sc); g.translate(-p.x, -p.z);
    art.blit(g, layer, p.x - reach, p.z - reach, p.x + reach, p.z + reach);
    const w = ctx.wanted, area = w?.search || w?.area; if (area?.r && ui.stars > 0) { g.beginPath(); g.arc(area.x, area.z, area.r, 0, 7); g.fillStyle = 'rgba(255,91,31,.16)'; g.fill(); g.lineWidth = 2 / sc; g.strokeStyle = 'rgba(255,91,31,.75)'; g.stroke(); }
    const route = ui.gps.line; if (route && route.length > 1) {
      g.lineJoin = g.lineCap = 'round'; g.beginPath(); route.forEach(([x, z], i) => i ? g.lineTo(x, z) : g.moveTo(x, z)); g.lineWidth = 7.5 / sc; g.strokeStyle = '#07242b'; g.stroke(); g.lineWidth = 4.5 / sc; g.strokeStyle = ui.gps.user ? '#f0b23c' : '#ff5b1f'; g.stroke();
    }
    const units = ui.patrols(); for (const u of units) {
      const x = u.pos?.x ?? u.x, z = u.pos?.z ?? u.z, a = Math.PI / 2 - (u.yaw || 0), L = 46, s = 0.55; if ((x - p.x) ** 2 + (z - p.z) ** 2 > (reach + 50) ** 2) continue;
      g.beginPath(); g.moveTo(x, z); g.arc(x, z, L, a - s, a + s); g.closePath(); g.fillStyle = u.alert || ui.stars > 0 ? 'rgba(255,110,60,.34)' : 'rgba(120,235,225,.3)'; g.fill();
    }
    g.restore();
    const cos = Math.cos(rot), sin = Math.sin(rot), put = (x, z) => { const dx = (x - p.x) * sc, dz = (z - p.z) * sc; return [half + dx * cos - dz * sin, cy + dx * sin + dz * cos]; };
    for (const u of units) { const [x, y] = put(u.pos?.x ?? u.x, u.pos?.z ?? u.z); if (Math.hypot(x - half, y - half) < half) icon('patrol', x, y, 15); }
    const pins = []; for (const m of ui.markers()) {
      if (m.hidden || m.bigOnly || m.next) continue; const K = kindOf(m.kind); if (!m.big && ui.filters[K.g] === false) continue; let [x, y] = put(m.x, m.z); const d = Math.hypot(x - half, y - half), s = K.big ? 21 : K.small ? 14 : 18, lim = half - s / 2 - 1;
      if (d > lim) { if (!(m.clamp ?? (CLAMP.has(m.kind) && K.g !== 'fun')) && !m.goal) continue; if (!m.goal && (m.x - p.x) ** 2 + (m.z - p.z) ** 2 > 700 ** 2) continue; pins.push([m, half + (x - half) / d * lim, half + (y - half) / d * lim, s * 0.86]); } else pins.push([m, x, y, s]);
    }
    for (const [m, x, y, s] of pins) icon(m.kind, x, y, s, m.css || m.color);
    drawPlayer(g, half, cy, ctx.settings.mapNorth ? Math.PI - p.yaw : p.camYaw - p.yaw, veh ? 10.5 : 8.5); g.restore();
    const nx = half + Math.sin(rot) * (half - 9), ny = half - Math.cos(rot) * (half - 9);     // north buoy
    g.fillStyle = '#ff5b1f'; g.beginPath(); g.arc(nx, ny, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 10.5px ' + ui.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('北', nx, ny + 0.5);
  }
  function icon(kind, x, y, s, color) { const c = sprite(kind, s, dpr, color), q = c.width / dpr; g.drawImage(c, x - q / 2, y - q / 2, q, q); }
  return { resize, draw(dt) { tick++; if (tick % 3 === 0) art.pump(); if (!(ui.touch && tick & 1)) draw(ui.touch ? dt * 2 : dt); } };
}
