// 大理古城建筑：民居、照壁、门楼、城门、店铺、慢递铺、院墙、桥、三塔……
import { Clay, lerp, clamp, mix, smooth } from './core.js';
import { PAL, MUR, WIN, DOOR, JIAMA, LETTER, POSTER, HUA, FLW, rep, make, lanternP, boardP, jiamaString, letterString, clothP, potP, columnP, flowersOn, signRect, brushText } from './parts.js';

// ───────── 屋顶 ─────────
const sag = (t) => 0.7 * t + 0.3 * t * t;               // 举折：下缓上陡
/** 一面坡。原点在檐口正下方地面，坡朝 +Z；run 水平进深 rise 高 y 檐高；lift 翼角起翘 */
export function slopeP(c, { w, run, rise, y, lift = 0.22, ridgeLift = 0.16, pitch = 0.25, nv = 4, fine = true, color = PAL.tile, wadang = true, snow = 0, z = 0 }) {
  const cols = Math.max(4, Math.round(w / pitch)), P = w / cols, prof = fine ? [[0, 0], [0.12, 0.8], [0.25, 1], [0.38, 0.8], [0.5, 0], [0.75, -0.3]] : [[0, 0], [0.25, 1], [0.5, 0]];
  const amp = 0.06, H = (x, t) => y + rise * sag(t) + lift * Math.pow(Math.abs((2 * x) / w), 5) * (1 - t) * (1 - t) + ridgeLift * Math.pow(Math.abs((2 * x) / w), 3) * t;
  const xs = []; for (let i = 0; i < cols; i++) for (const [a, b] of prof) xs.push([i * P + a * P - w / 2, b, (i + a) / 8]); xs.push([w / 2, 0, cols / 8]);
  const n = xs.length - 1, len = Math.hypot(run, rise), vs = nv;
  const at = (i, t) => { const [x, b] = xs[i]; return [x, H(x, t) + b * amp, z - run * t + (lift * 0.7) * Math.pow(Math.abs((2 * x) / w), 6) * (1 - t) * (1 - t)]; };
  const V = [], U = [], I = [];
  for (let j = 0; j <= vs; j++) for (let i = 0; i <= n; i++) { V.push(...at(i, j / vs)); U.push(xs[i][2], (j / vs) * len / 2); }
  for (let j = 0; j < vs; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
  c.mesh(V, U, I, { l: 'roof', uv: 1, c: color, ro: 0.72, snow, cf: (x, yy, zz) => { const t = (z - zz) / run, q = Math.sin(x * 1.3 + 2) * Math.sin(zz * 1.7 + x * 0.4); return mix(color, q > 0 ? '#cfc8b4' : '#8f999c', Math.abs(q) * 0.4 + (t < 0.12 ? 0.08 : 0)); } });
  // 檐口：封檐板 + 瓦当滴水 + 望板
  const N = 8, edge = (f, yo, zo) => { const x = (f - 0.5) * w, p = at(Math.round(f * n), 0); return [x, H(x, 0) + yo, p[2] + zo]; };
  c.grid((u, v) => edge(u, v ? -0.01 : -0.15, v ? -0.01 : -0.05), N, 1, { c: PAL.woodDark, l: 'wood', sh: () => 0.8 });
  c.grid((u, v) => { const e = edge(u, -0.13, -0.04); return [e[0], lerp(e[1], e[1] + rise * 0.3, v), lerp(e[2], z - run * 0.45, v)]; }, N, 1, { c: '#6b4a34', l: 'plank', sh: () => 0.5 });
  if (wadang) for (let i = 0; i < cols; i++) {
    const x = (i + 0.25) * P - w / 2, q = edge((x + w / 2) / w, 0, 0.012), r = P * 0.3, V2 = [q[0], q[1] + 0.005, q[2] + 0.012], U2 = [0, 0], I2 = []; // 圆瓦当
    for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283; V2.push(q[0] + Math.sin(a) * r, q[1] + 0.005 + Math.cos(a) * r, q[2]); U2.push(0, 0); I2.push(0, 1 + ((k + 1) % 7), 1 + k); } c.mesh(V2, U2, I2, { c: '#c3c4bd', ro: 0.7 });
    const x2 = (i + 0.75) * P - w / 2, e = edge((x2 + w / 2) / w, 0, 0.01); c.mesh([e[0] - P * 0.24, e[1] - 0.005, e[2], e[0] + P * 0.24, e[1] - 0.005, e[2], e[0], e[1] - 0.11, e[2] + 0.01], [0, 0, 0, 0, 0, 0], [0, 2, 1], { c: '#b2b5b0', ro: 0.7 });
  }
  return { H, at };
}
/** 正脊：白灰脊身 + 瓦条 + 两端起翘的鼻子 */
export function ridgeP(c, { w, y, z = 0, ridgeLift = 0.16, h = 0.26, horn = 0.34, center = true, snow = 0 }) {
  const N = 12, W = w / 2 + 0.06, f = (x) => ridgeLift * Math.pow(Math.abs(x / W), 3), top = [], bot = [], cap = [];
  for (let i = 0; i <= N; i++) { const x = (i / N - 0.5) * 2 * W, k = horn * Math.pow(Math.abs(x / W), 9); bot.push([x, y + f(x) - 0.06]); top.push([x, y + f(x) + h + k]); cap.push([x * 1.03, y + f(x) + h + k * 1.25 + 0.09]); }
  c.extrude([...bot, ...top.slice().reverse()], 0.2, { p: [0, 0, z], c: '#ebe5d6', l: 'plaster', uv: 0.7, bev: 0.02, snow, sh: (x, yy) => lerp(0.75, 1, clamp((yy - y) / 0.15)) });
  c.extrude([...top.map(([x, q]) => [x * 1.015, q - 0.01]), ...cap.reverse()], 0.28, { p: [0, 0, z], c: '#8b9395', l: 'roof', uv: 0.5, bev: 0.025, snow });
  if (center) { c.lathe([[0, 0], [0.13, 0.02], [0.09, 0.1], [0.15, 0.2], [0.08, 0.32], [0.05, 0.42], [0, 0.5]], 8, { p: [0, y + h + 0.05, z], c: '#7d8689', ro: 0.6 }); }
}
/** 双坡硬山顶（含垂脊、山尖墙）。y 檐高 */
export function gableRoofP(c, { w, d, y, rise, over = 0.55, side = 0.18, lift = 0.22, ridgeLift = 0.16, snow = 0, color, fineBack = false, center = true, nv = 4, gable = true, horn = 0.34 }) {
  const W = w + side * 2, run = d / 2 + over, o = { w: W, run, rise, y, lift, ridgeLift, color, snow, nv };
  let H;
  c.at([0, 0, 0], () => { H = slopeP(c, { ...o, z: run }).H; });
  c.at([0, 0, 0], [0, Math.PI, 0], () => slopeP(c, { ...o, z: run, nv: 2, fine: fineBack, wadang: fineBack }));
  ridgeP(c, { w: W - 0.1, y: y + rise, ridgeLift, center, snow, horn });
  for (const s of [-1, 1]) { // 垂脊
    for (const f of [1, -1]) c.tube(Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [s * (W / 2 - 0.05), H(W / 2, t) + 0.09, f * run * (1 - t) + f * lift * 0.6 * (1 - t) ** 2]; }), 0.095, 6, { c: '#a3aaab', l: 'roof', uv: 0.6, snow });
    if (gable) { // 山尖（白墙三角）+ 山花
      const X = w / 2, pr = []; for (let i = 0; i <= 8; i++) { const zz = (i / 8 - 0.5) * d, t = 1 - Math.abs(zz) / run; pr.push([zz, y + rise * sag(t) - 0.04]); }
      c.at([s * (X - 0.085), 0, 0], [0, s * Math.PI / 2, 0], () => { /* 比山墙多探出 1.5 厘米：同一个面会来回闪 */
        c.extrude([[-d / 2, y - 0.3], [d / 2, y - 0.3], ...pr.map(([a, b]) => [a, b]).reverse()], 0.2, { c: PAL.wall, l: 'plaster', bev: 0.01 });
        const g = Math.min(1.5, rise * 1.1); c.quad(g, g, { p: [0, y + rise * 0.3 - g * 0.32, 0.115], l: 'mural', rect: MUR.gable });
      });
    }
  }
  return H;
}
/** 单坡小檐（门头、腰檐、照壁檐）。朝 +Z；两端可起翘 */
export function pentP(c, { w, run = 0.7, rise = 0.4, y, z = 0, lift = 0.12, snow = 0, brackets = 0, color }) {
  slopeP(c, { w, run, rise, y, z: z + run, lift, ridgeLift: lift * 0.4, nv: 2, snow, color });
  c.box(w - 0.04, 0.14, 0.14, { p: [0, y + rise - 0.03, z + 0.04], c: '#e4ded0', l: 'plaster', bev: 0.03, snow });
  for (let i = 0; i < brackets; i++) { const x = ((i + 0.5) / brackets - 0.5) * (w - 0.5); c.extrude([[0, -0.42], [0.07, -0.42], [0.12, -0.2], [run * 0.8, 0.02], [run * 0.8, 0.1], [0, 0.1]], 0.09, { p: [x, y + 0.05, z], r: [0, -Math.PI / 2, 0], c: PAL.wood, l: 'wood' }); }
}

// ───────── 墙面装饰 ─────────
const wallShade = (h) => (x, y) => lerp(0.8, 1, smooth(0, 0.9, y)) * lerp(1, 0.74, smooth(h - 0.55, h, y));
/** 白墙一段：石脚 + 粉墙 + 两端青砖墀头 */
function wallBox(c, w, h, d, { y = 0, foot = 0.65, footL = 'ashlar', pier = true, color = PAL.wall, band = true, back = false } = {}) {
  c.box(w, h, d, { p: [0, y, 0], c: color, l: 'plaster', uv: 0.45, bev: 0.03, skip: 'bt', sh: wallShade(h) });
  if (foot) c.box(w + 0.1, foot, d + 0.1, { p: [0, y - 0.02, 0], c: footL === 'pebble' ? '#cfc3b0' : PAL.stone, l: footL, uv: 0.5, bev: 0.04, skip: 'b', sh: [0, 0.74, foot, 1.02] });
  if (pier) for (const s of [-1, 1]) c.box(0.36, h - foot, d + 0.07, { p: [s * (w / 2 - 0.15), y + foot - 0.02, 0], c: PAL.brick, l: 'brick', uv: 0.55, bev: 0.02, skip: 'bt', sh: (x, yy) => wallShade(h)(x, yy + foot) });
  if (band) { // 檐下彩绘带：前后左右一圈
    const bh = 0.44, iw = w - 0.7; c.quad(iw, bh, { p: [0, y + h - bh - 0.38, d / 2 + 0.012], l: 'mural', rect: rep(MUR.A, Math.max(1, Math.round(iw / 2.2))), sh: () => 0.93 });
    c.quad(iw, 0.13, { p: [0, y + h - bh - 0.53, d / 2 + 0.014], l: 'mural', rect: rep(MUR.C, Math.max(1, Math.round(iw / 1.7))) });
    for (const s of [-1, 1]) c.at([s * (w / 2), 0, 0], [0, s * Math.PI / 2, 0], () => { c.quad(d - 0.1, bh, { p: [0, y + h - bh - 0.38, 0.012], l: 'mural', rect: rep(MUR.A, Math.max(1, Math.round(d / 2.2))), sh: () => 0.93 }); c.quad(d - 0.1, 0.13, { p: [0, y + h - bh - 0.53, 0.014], l: 'mural', rect: rep(MUR.C, Math.max(1, Math.round(d / 1.7))) }); });
  }
}
/** 木格窗：带窗台、窗楣 */
export function windowP(c, { p = [0, 0, 0], r, w = 1.1, h = 1.1, kind = 0, glow = 1.5, sill = true, hood = false, shutters = 0, flower = false }) {
  c.at(p, r || [0, 0, 0], () => {
    c.box(w + 0.16, h + 0.16, 0.08, { p: [0, -0.08, 0], c: PAL.woodDark, l: 'wood', bev: 0.015, skip: 'k' });
    c.quad(w, h, { p: [0, 0, 0.046], l: 'window', rect: WIN[kind], g: glow, sh: [0, 1.02, h, 0.86] });
    if (sill) c.box(w + 0.34, 0.09, 0.2, { p: [0, -0.16, 0.05], c: PAL.stone, l: 'rock', bev: 0.02 });
    if (hood) c.box(w + 0.34, 0.1, 0.18, { p: [0, h + 0.07, 0.05], c: PAL.wood, l: 'wood', bev: 0.02 });
    if (shutters) for (const s of [-1, 1]) c.box(w * 0.5, h, 0.045, { p: [s * (w * 0.5 + w * 0.25 * Math.cos(shutters)), 0, 0.06 + w * 0.25 * Math.sin(shutters)], r: [0, -s * shutters, 0], c: '#4b7186', l: 'plank', uv: 0.6, bev: 0.01 });
    if (flower) { c.box(w * 0.92, 0.16, 0.2, { p: [0, -0.1, 0.17], c: '#8a5a3a', l: 'plank', uv: 1 }); c.leaves(0, 0.13, 0.18, w * 0.42, 0.13, 0.13, 9, 0.3, { l: 'leafS', c: '#3f6a35', c2: '#8fb055' }); flowersOn(c, 0, 0.13, 0.2, w * 0.4, 0.17, 9, 0.055, ['#e2607a', '#c8402f', '#f4e9e2', '#e0a83a'], true, 0.16); }
  });
}
/** 一排格子门 n 扇 */
function latticeDoors(c, { x = 0, y = 0, z = 0, w, h, n, glow = 1.4, kind = 0, open = -1 }) {
  const q = w / n; for (let i = 0; i < n; i++) { const cx = x + (i + 0.5) * q - w / 2; if (i === open) { c.box(q, h, 0.05, { p: [cx - q / 2, y, z - q / 2], r: [0, 1.4, 0], c: PAL.wood, l: 'wood', bev: 0.01 }); c.quad(q, h, { p: [cx, y, z - 0.6], c: '#6b4a30', g: 0.7 }); continue; }
    c.quad(q * 0.985, h, { p: [cx, y, z + (i % 2) * 0.02], l: 'door', rect: DOOR[(kind + (i % 2 ? 0 : 0)) % 4], g: glow, sh: [0, 0.86, h, 0.9] }); }
}
/** 白族门楼式门：双扇板门 + 门框 + 石阶；headed 加小飞檐门头 */
export function doorP(c, { p = [0, 0, 0], r, w = 1.5, h = 2.25, head = true, leaf = 2, couplet = '', step = true, z = 0, glow = 0.2, lantern = false }) {
  c.at(p, r || [0, 0, 0], () => {
    c.box(w + 0.5, h + 0.28, 0.16, { p: [0, 0, 0], c: PAL.brick, l: 'brick', uv: 0.55, bev: 0.02, skip: 'k' });
    c.box(w + 0.18, h + 0.12, 0.2, { p: [0, 0, 0.02], c: PAL.woodDark, l: 'wood', bev: 0.02, skip: 'k' });
    for (const s of [-1, 1]) c.quad(w / 2 - 0.012, h, { p: [s * w / 4, 0, 0.128], s: [s < 0 ? 1 : -1, 1, 1], l: 'door', rect: DOOR[leaf], g: leaf === 2 ? 0 : glow * 5, sh: [0, 0.8, h, 0.92] });
    if (step) for (let i = 0; i < 2; i++) c.box(w + 0.9 - i * 0.3, 0.1, 0.5 - i * 0.22, { p: [0, i * 0.1 - 0.02, 0.36 - i * 0.1], c: PAL.stone, l: 'flag', uv: 0.6, bev: 0.025 });
    for (const s of [-1, 1]) c.lathe([[0, 0], [0.13, 0], [0.15, 0.1], [0.1, 0.16], [0.14, 0.24], [0.15, 0.32], [0.08, 0.42], [0, 0.44]], 8, { p: [s * (w / 2 + 0.12), 0, 0.24], c: PAL.stone, l: 'rock', uv: 1, sh: [0, 0.7, 0.3, 1] });
    if (couplet) { const [a, b, t] = couplet.split('|'); [[a, 1], [b, -1]].forEach(([q, s]) => q && c.quad(0.2, 1.35, { p: [s * (w / 2 + 0.17), 0.62, 0.135], l: 'sign', rect: signRect('cp|' + q, 44, 300, (x, W, H) => { x.fillStyle = '#b9352a'; x.fillRect(-3, -3, W + 6, H + 6); for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(255,190,120,${0.05 * (i % 3)})`; x.fillRect(0, i * 10, W, 2); } brushText(x, q, W / 2, H / 2, Math.min(36, 280 / [...q].length), '#1d1210', { vertical: true }); }) })); if (t) c.quad(1.0, 0.22, { p: [0, h + 0.03, 0.135], l: 'sign', rect: signRect('cpt|' + t, 200, 44, (x, W, H) => { x.fillStyle = '#b9352a'; x.fillRect(-3, -3, W + 6, H + 6); brushText(x, t, W / 2, H / 2, 34, '#1d1210', { spacing: 1.25 }); }) }); }
    if (head) { pentP(c, { w: w + 1.05, run: 0.55, rise: 0.36, y: h + 0.42, lift: 0.2, brackets: 2 }); c.quad(w + 0.4, 0.26, { p: [0, h + 0.26, 0.1], l: 'mural', rect: MUR.B }); }
    if (lantern) for (const s of [-1, 1]) lanternP(c, { p: [s * (w / 2 + 0.28), h + 0.42, 0.55], s: 0.85 });
  });
}
/** 美人靠/栏杆 */
export function railP(c, { x = 0, y = 0, z = 0, w, h = 0.8, color = PAL.woodRed, n = 0 }) {
  const N = n || Math.round(w / 0.22); c.box(w, 0.07, 0.09, { p: [x, y + h - 0.07, z], c: color, l: 'wood', bev: 0.02 }); c.box(w, 0.06, 0.06, { p: [x, y + 0.1, z], c: color, l: 'wood', bev: 0 }); c.box(w, 0.05, 0.05, { p: [x, y + h * 0.62, z], c: color, bev: 0 });
  for (let i = 0; i <= N; i++) c.box(0.04, h - 0.1, 0.04, { p: [x + (i / N - 0.5) * (w - 0.05), y + 0.05, z], c: color, bev: 0, sh: () => 0.92 });
}

// ───────── 民居 ─────────
/**
 * 白族民居。原点=底面中心，正面 +Z。
 * w 面宽 d 进深 floors 1|2  style: 'wall' 临街白墙开门窗 | 'wood' 前廊格子门 | 'shop' 一层铺面
 * shop: 招牌文字（自动 style=shop）
 */
export function houseP(c, o = {}) {
  const { w = 6, d = 4.4, floors = 1, shop = '', snow = 0, lantern = true, couplet = '', bougain = false, foot = 'ashlar', door = true, old = false } = o;
  const style = o.style || (shop ? 'shop' : 'wall'), R = c.rng, h1 = 3.1, h2 = floors > 1 ? 2.5 : 0, H = h1 + h2 + (floors > 1 ? 0 : 0.25), rise = d * 0.25, bays = Math.max(2, Math.round(w / 2.1));
  const wall = old ? PAL.wallOld : PAL.wall, zf = d / 2;
  c.hit('box', 0, 0, w, d);
  const porch = style === 'wood' ? 0.95 : 0;
  if (!porch) wallBox(c, w, H, d, { footL: foot, color: wall });
  else { // 主体后退，廊柱撑檐
    c.at([0, 0, -porch / 2], () => wallBox(c, w, H, d - porch, { footL: foot, color: wall, band: false }));
    for (const s of [-1, 1]) { c.box(0.3, H, porch + 0.1, { p: [s * (w / 2 - 0.15), 0, zf - porch / 2], c: wall, l: 'plaster', skip: 'bt', sh: wallShade(H) }); c.box(0.36, H - 0.6, 0.12, { p: [s * (w / 2 - 0.15), 0.6, zf], c: PAL.brick, l: 'brick', uv: 0.55 }); c.box(0.42, 0.62, porch + 0.14, { p: [s * (w / 2 - 0.15), 0, zf - porch / 2], c: PAL.stone, l: 'ashlar', uv: 0.5 }); }
    c.box(w + 0.1, 0.16, porch + 0.2, { p: [0, 0, zf - porch / 2 + 0.05], c: PAL.stone, l: 'flag', uv: 0.5, bev: 0.03 });
    for (let i = 1; i < bays; i++) columnP(c, (i / bays - 0.5) * (w - 0.5), zf - 0.12, H - 0.12, { y: 0.12 });
    c.box(w - 0.4, 0.24, 0.12, { p: [0, H - 0.34, zf - 0.12], c: PAL.wood, l: 'wood' }); c.quad(w - 0.6, 0.22, { p: [0, H - 0.33, zf - 0.05], l: 'mural', rect: rep(MUR.B, Math.round(w / 2.2)) });
    for (let i = 0; i < bays; i++) { const bw = (w - 0.5) / bays, x = ((i + 0.5) / bays - 0.5) * (w - 0.5); c.extrude([[-bw / 2, 0], [-bw / 2, -0.4], [-bw / 2 + 0.12, -0.36], [-bw / 2 + 0.3, -0.1], [bw / 2 - 0.3, -0.1], [bw / 2 - 0.12, -0.36], [bw / 2, -0.4], [bw / 2, 0]], 0.05, { p: [x, H - 0.34, zf - 0.1], c: '#a5744a', l: 'wood' }); } // 花牙子
  }
  const zw = zf - porch, inner = w - 0.75;
  // —— 一层正面
  if (style === 'wood') {
    for (let i = 0; i < bays; i++) { const bw = inner / bays, x = ((i + 0.5) / bays - 0.5) * inner; c.box(bw - 0.02, 2.62, 0.08, { p: [x, 0.14, zw + 0.02], c: PAL.woodDark, l: 'wood', bev: 0.01, skip: 'k' }); latticeDoors(c, { x, y: 0.16, z: zw + 0.075, w: bw - 0.16, h: 2.4, n: Math.max(3, Math.round(bw / 0.52)), kind: i % 2 }); }
  } else if (style === 'shop') shopFrontP(c, { w: inner, h: 2.5, z: zf, sign: shop, kind: o.kind, open: o.open ?? true, signStyle: o.signStyle, banner: o.banner, awning: o.awning, goods: o.goods, seed: o.seed });
  else {
    const dx = o.doorX ?? (w > 5 ? -w * 0.2 : 0); if (door) doorP(c, { p: [dx, 0, zf], couplet, lantern: false });
    const spots = w > 5 ? [w * 0.24] : door ? [] : [0]; if (w > 8) spots.push(w * 0.4);
    if (!door) spots.push(-w * 0.24);
    spots.forEach((x, i) => windowP(c, { p: [x, 1.05, zf + 0.02], w: 1.25, h: 1.05, kind: (i + (o.seed || 0)) % 3, hood: true, flower: R() < 0.55 }));
    if (lantern && door) lanternP(c, { p: [dx + 1.12, 2.55, zf + 0.42], s: 0.9 });
  }
  // —— 二层正面
  if (floors > 1) {
    const y2 = h1 + 0.12;
    if (style !== 'wood') { c.box(w + 0.06, 0.16, d + 0.06, { p: [0, h1 - 0.1, 0], c: PAL.brick, l: 'brick', uv: 0.6, bev: 0.02 }); if (style !== 'shop') pentP(c, { w: w - 0.2, run: 0.5, rise: 0.3, y: h1 - 0.12, z: zf, lift: 0.1, snow }); }
    else { c.box(w - 0.4, 0.2, porch, { p: [0, h1 - 0.18, zf - porch / 2], c: PAL.wood, l: 'wood' }); railP(c, { w: w - 0.5, y: h1, z: zf - 0.12 }); }
    const n2 = style === 'wall' ? Math.max(2, bays - 1) : bays, W2 = style === 'wall' ? w - 1.2 : inner;
    if (style === 'wall') for (let i = 0; i < n2; i++) windowP(c, { p: [((i + 0.5) / n2 - 0.5) * W2, y2 + 0.42, zf + 0.02], w: 1.15, h: 0.95, kind: (i + (o.seed || 0)) % 3, flower: R() < 0.35, glow: R() < 0.75 ? 1.5 : 0.1 });
    else { c.box(W2, 1.5, 0.08, { p: [0, y2 + 0.12, zw + 0.02], c: PAL.woodDark, l: 'wood', bev: 0.01, skip: 'k' }); c.box(W2, 0.4, 0.06, { p: [0, y2 + 0.12, zw + 0.05], c: PAL.wood, l: 'plank', uv: 0.8, bev: 0.01 }); const k = Math.round(W2 / 0.72), q = W2 / k; for (let i = 0; i < k; i++) c.quad(q * 0.95, 1.05, { p: [((i + 0.5) / k - 0.5) * W2, y2 + 0.54, zw + 0.075], l: 'window', rect: WIN[(Math.floor(i / 2) + (o.seed || 0)) % 2], g: R() < 0.7 ? 1.4 : 0.15, sh: [0, 1, 1, 0.85] }); }
  }
  gableRoofP(c, { w, d, y: H, rise, over: 0.45, snow, color: old ? PAL.tileOld : PAL.tile, horn: floors > 1 ? 0.4 : 0.32 });
  if (style !== 'wall') for (let i = 0; i < (lantern ? 2 : 0); i++) lanternP(c, { p: [(i ? 1 : -1) * w * 0.33, (style === 'shop' && floors > 1 ? h1 - 0.02 : H - 0.05), zf + 0.4], s: 0.95 });
  if (bougain) bougainP(c, { p: [w / 2 - 0.5, 0, zf + 0.1], h: H - 0.2, w: 2.2 });
}
export const house = make('house', houseP);

// ───────── 店铺门脸 ─────────
/** kind: cafe tea noodle dye silver craft book bar grocery rice */
export function shopFrontP(c, { w = 5, h = 2.5, z = 0, sign = '小店', kind = 'tea', open = true, signStyle = 'dark', banner = '', awning = '', goods = true, sub = '' } = {}) {
  const R = c.rng;
  c.at([0, 0, z], () => {
    // 暖色店堂（凹进去的盒子）
    const dep = 0.02; c.box(w, h + 0.14, 0.1, { p: [0, 0, -0.02], c: PAL.woodDark, l: 'wood', bev: 0.02, skip: 'k' });
    const dw = 1.35, wx = -w / 2 + dw + 0.2, ww = w - dw - 0.4; // 左门右窗
    c.quad(dw - 0.1, h - 0.12, { p: [-w / 2 + 0.1 + dw / 2, 0, 0.035 + dep], c: '#c08a52', g: 0.9, l: 'plank', uv: 0.8, sh: (x, y) => lerp(0.42, 0.95, y / h) });
    for (let i = 0; i < 3; i++) c.box(dw * 0.8, 0.04, 0.02, { p: [-w / 2 + 0.1 + dw / 2, 0.7 + i * 0.5, 0.05], c: '#6b4528', bev: 0 }); // 屋里的架子剪影
    for (let i = 0; i < 10; i++) shelfItem(c, kind, -w / 2 + 0.28 + R() * (dw - 0.4), 0.74 + (i % 3) * 0.5, 0.09, R.range(0.1, 0.17), R.range(0.14, 0.28));
    if (open) c.quad(0.62, h - 0.12, { p: [-w / 2 + 0.12, 0, 0.36], r: [0, 1.25, 0], l: 'door', rect: DOOR[1], g: 0.4 }); else c.quad(dw - 0.1, h - 0.12, { p: [-w / 2 + 0.1 + dw / 2, 0, 0.07], l: 'door', rect: DOOR[3], g: 1 });
    clothP(c, { p: [-w / 2 + 0.1 + dw / 2, h - 0.12, 0.12], w: dw - 0.16, h: 0.62, split: 3, color: kind === 'dye' ? PAL.indigo : R.pick(['#8e3b2a', PAL.indigo, '#46624a', '#7a5a3a']), pattern: 'dots' });
    // 大窗/柜台
    c.box(ww, 0.86, 0.18, { p: [wx + ww / 2, 0, 0.06], c: PAL.wood, l: 'plank', uv: 0.7, bev: 0.02, sh: [0, 0.7, 0.8, 1] });
    c.quad(ww - 0.1, h - 1.02, { p: [wx + ww / 2, 0.9, 0.035 + dep], c: '#c08a4c', g: 1.05, sh: (x, y) => lerp(0.95, 0.5, y / 1.4) });
    c.box(ww + 0.1, 0.07, 0.42, { p: [wx + ww / 2, 0.86, 0.12], c: PAL.woodPale, l: 'wood', bev: 0.02 });
    for (let j = 0; j < 2; j++) { c.box(ww - 0.2, 0.035, 0.03, { p: [wx + ww / 2, 1.3 + j * 0.42, 0.07], c: '#5f3d25', bev: 0 }); for (let i = 0; i < Math.round(ww * 3.2); i++) { const q = R.range(0.06, 0.15), hh = R.range(0.09, 0.26); shelfItem(c, kind, wx + 0.18 + R() * (ww - 0.36), 1.335 + j * 0.42, 0.08, q, hh); } }
    const nb = Math.max(2, Math.round(ww / 0.8)); for (let i = 0; i <= nb; i++) c.box(0.07, h - 0.92, 0.09, { p: [wx + 0.02 + (i / nb) * (ww - 0.04), 0.9, 0.09], c: PAL.woodDark, l: 'wood', bev: 0.012 });
    if (goods) for (let i = 0; i < Math.round(ww * 2.2); i++) shelfItem(c, kind, wx + 0.15 + R() * (ww - 0.3), 0.93, 0.2 + R() * 0.08, R.range(0.09, 0.17), R.range(0.08, 0.22));
    c.box(w + 0.1, 0.13, 0.2, { p: [0, h + 0.05, 0.04], c: PAL.wood, l: 'wood', bev: 0.02 });
    boardP(c, sign, { p: [wx + ww / 2 - (w - ww) * 0.18, h - 0.14, 0.3], w: Math.min(ww * 0.96, 0.62 * [...sign].length + 0.5), h: 0.56, style: signStyle, sub, tilt: 0.16 });
    if (awning) c.grid((u, v) => [(u - 0.5) * (ww + 0.3) + wx + ww / 2, h - 0.2 - (1 - v) * 0.5 - (v < 0.2 ? 0.1 : 0), 0.18 + (1 - v) * 1.0 + (v < 0.2 ? 0.02 : 0)], 6, 5, { l: 'goods', rect: [0, 0, 0.5 * Math.round(ww), 0.5], c: awning === true ? '#fff' : awning, fl: (x, y) => (y < h - 0.6 ? 0.05 : 0.012), ro: 0.95 });
    if (banner) { const bx = w / 2 + 0.12; c.tube([[bx - 0.1, h + 0.25, 0.1], [bx - 0.1, h + 0.25, 0.86]], 0.025, 5, { c: PAL.woodDark }); clothP(c, { p: [bx - 0.1, h + 0.23, 0.52], r: [0, Math.PI / 2 - 0.5, 0], w: 0.42, h: 1.25, text: banner, color: R.pick([PAL.cream, PAL.indigo, PAL.ochre]) , fg: PAL.ink, rod: false }); }
    c.box(w + 0.2, 0.12, 0.5, { p: [0, -0.02, 0.2], c: PAL.stone, l: 'flag', uv: 0.6, bev: 0.03 });
  });
}
function shelfItem(c, kind, x, y, z, w, h) {
  const R = c.rng, P = { tea: ['#8f5a34', '#d9c69a', '#5f7a4c', '#b5452f'], cafe: ['#f1ead9', '#7a4a2c', '#c98a4a', '#5b7f86'], noodle: ['#e9e3d2', '#3f6d8c', '#c8402f'], dye: [PAL.indigo, '#5f86b5', '#e6edf2', '#2f5688'], silver: ['#dfe4e6', '#b9c3c8', '#8fa0a8'], craft: ['#c8402f', '#e0a83a', '#3f7d6a', '#24446f'], book: ['#8e3b2a', '#24446f', '#5d7a52', '#e0c890', '#5a4a6a'], bar: ['#2f6a4c', '#7a3a24', '#c79a3e', '#d9e4e0'], grocery: ['#c8402f', '#e0a83a', '#4f8a4a', '#f1ead9'], rice: ['#f1ead9', '#c79a66', '#9a6a3c'] }[kind] || ['#c98a4a', '#9a4a34', '#e6cfa0'], col = R.pick(P);
  if (kind === 'book') return c.box(w * 0.5, h * 1.1, 0.12, { p: [x, y, z], c: col, bev: 0, g: 0.35 });
  if (kind === 'dye') return c.box(w * 1.7, h * 0.5, 0.14, { p: [x, y, z], c: col, l: R() < 0.5 ? 'dye:dots' : 'dye:flowers', uv: 2, bev: 0.02, g: 0.3 });
  if (R() < 0.5) c.lathe([[0, 0], [w * 0.35, 0], [w * 0.5, h * 0.4], [w * 0.42, h * 0.75], [w * 0.22, h * 0.85], [w * 0.26, h], [0, h]], 6, { p: [x, y, z], c: col, ro: 0.5, g: 0.35 }); else c.box(w, h * 0.8, w * 0.7, { p: [x, y, z], c: col, bev: 0, g: 0.35 });
}
/** 单独的铺面（贴在自己的墙上用）：自带一层屋身和腰檐 */
export const shopFront = make('shopFront', (c, o) => { const { w = 5.2, d = 3.2 } = o; houseP(c, { w, d, floors: 1, ...o, shop: o.sign || '小店' }); });

// ───────── 三角梅爬墙 ─────────
export function bougainP(c, { p = [0, 0, 0], h = 3, w = 2, color = '#c22f7c', color2 = '#f07ab4', dens = 1 } = {}) {
  const R = c.rng; c.at(p, () => {
    for (let i = 0; i < 3; i++) { const x = R.range(-0.18, 0.18), dir = i - 1, pts = [[x, 0, 0.12]]; for (let k = 1; k <= 5; k++) pts.push([x + dir * w * 0.36 * Math.pow(k / 5, 1.6) + R.range(-0.08, 0.08), (h * 0.86 * k) / 5, 0.1 + R() * 0.06]); c.tube(pts, (t) => 0.055 * (1 - t * 0.7), 5, { c: PAL.bark, l: 'bark', div: 8 }); }
    const n = Math.round(12 * dens * Math.sqrt(w * h / 6)); // 上宽下窄的一片，外沿垂下几缕
    for (let i = 0; i < n; i++) {
      const t = Math.sqrt((i + 0.6) / n), hang = i % 5 === 4, y = h * (hang ? R.range(0.35, 0.6) : 0.4 + t * 0.58), x = hang ? R.sign() * w * R.range(0.36, 0.5) : (R() - 0.5) * w * (0.25 + t * 0.85), s = (hang ? 0.26 : R.range(0.34, 0.48)) * (0.8 + t * 0.3);
      c.leaves(x, y - 0.06, 0.14, s * 1.1, s * 0.8, 0.2, 5, 0.5, { l: 'leafS', c: '#3a6632', c2: '#86ab50', bendK: 0.06, hemi: true });
      c.leaves(x, y + 0.03, 0.22, s * 1.1, s * 0.8, 0.26, 8, 0.38, { l: 'bougain', c: mix(color, color2, R() * 0.5), c2: color2, bendK: 0.08, hemi: true, in: 0.55 });
    }
  });
}
export const bougainvillea = make('bougainvillea', bougainP);

// ───────── 照壁 ─────────
/** 三坊一照壁的照壁：中高侧低三叠水。text 四字题词 */
export function zhaobiP(c, { w = 8, h = 4.2, text = '清白传家', snow = 0, plants = true, art = 'text' } = {}) {
  const mw = w * 0.52, sw = (w - mw) / 2, sh = h * 0.72, D = 0.5;
  c.hit('box', 0, 0, w, D + 0.2);
  const panel = (x, W, Hh, mid) => c.at([x, 0, 0], () => {
    c.box(W, Hh, D, { c: PAL.wall, l: 'plaster', uv: 0.45, skip: 'bt', sh: wallShade(Hh) });
    c.box(W + 0.12, 0.62, D + 0.22, { c: PAL.stone, l: 'ashlar', uv: 0.55, bev: 0.05, skip: 'b', sh: [0, 0.72, 0.6, 1.03] }); c.box(W + 0.16, 0.1, D + 0.3, { p: [0, 0.6, 0], c: '#d9d3c6', l: 'rock', bev: 0.03 });
    for (const s of mid ? [-1, 1] : [Math.sign(x)]) c.box(0.3, Hh - 0.7, D + 0.1, { p: [s * (W / 2 - 0.13), 0.68, 0], c: PAL.brick, l: 'brick', uv: 0.55, skip: 'bt', sh: (X, y) => wallShade(Hh)(X, y + 0.7) });
    for (const f of [1, -1]) c.at([0, 0, 0], [0, f > 0 ? 0 : Math.PI, 0], () => { // 前后都画
      const z = D / 2 + 0.014, fw = W - (mid ? 0.72 : 0.5), y1 = Hh - 0.2;
      c.quad(fw, 0.5, { p: [0, y1 - 0.5, z], l: 'mural', rect: rep(MUR.A, Math.max(1, Math.round(fw / 2.4))) }); c.quad(fw, 0.16, { p: [0, y1 - 0.68, z], l: 'mural', rect: rep(MUR.C, Math.max(1, Math.round(fw / 2))) });
      const ph = y1 - 0.68 - 0.95, py = 0.86; // 画心
      if (mid) {
        const pw = fw - 0.1; c.quad(pw, ph, { p: [0, py, z], c: '#3a5674' }); c.quad(pw - 0.1, ph - 0.1, { p: [0, py + 0.05, z + 0.004], c: '#fbf8ef', l: 'plaster', uv: 0.5 });
        for (const a of [-1, 1]) for (const b of [0, 1]) c.quad(0.34, 0.34, { p: [a * (pw / 2 - 0.24), py + (b ? ph - 0.41 : 0.07), z + 0.012], l: 'mural', rect: MUR.gable });
        if (art === 'marble') { c.lathe([[0, 0], [ph * 0.42, 0], [ph * 0.42, 0.05], [ph * 0.37, 0.06], [0, 0.03]], 24, { p: [0, py + ph / 2, z], r: [Math.PI / 2, 0, 0], c: '#4b5e70', ro: 0.6 }); c.grid((u, v) => { const a = u * 6.2832, r = v * ph * 0.37; return [Math.sin(a) * r, Math.cos(a) * r, 0]; }, 20, 1, { p: [0, py + ph / 2, z + 0.065], l: 'marble', uv: 1, uvf: (u, v) => [0.5 + Math.sin(u * 6.283) * v * 0.48, 0.5 + Math.cos(u * 6.283) * v * 0.48], ro: 0.35 }); }
        else c.quad(pw - 0.1, ph - 0.1, { p: [0, py + 0.05, z + 0.006], l: 'sign', rect: signRect(`zb|${text}|${pw.toFixed(1)}`, Math.round(pw * 150), Math.round(ph * 150), (x, W2, H2) => { // 题词直接写在画心上
          x.fillStyle = '#fbf8ee'; x.fillRect(-3, -3, W2 + 6, H2 + 6); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${i % 2 ? '190,176,150' : '255,255,255'},.09)`; x.beginPath(); x.ellipse((i * 97.3) % W2, (i * 53.7) % H2, 60, 22, i, 0, 7); x.fill(); }
          brushText(x, text, W2 / 2, H2 * 0.52, H2 * 0.62, '#22282e', { spacing: 1.14, maxW: W2 * 0.8 }); }) });
        } else { const q = Math.min(fw - 0.1, ph * 0.86); c.quad(fw, ph, { p: [0, py, z], c: '#4b5e70' }); c.quad(fw - 0.09, ph - 0.09, { p: [0, py + 0.045, z + 0.004], c: '#f4f0e4', l: 'plaster' }); c.quad(q, q, { p: [0, py + (ph - q) / 2, z + 0.008], l: 'mural', rect: x * f < 0 ? MUR.round1 : MUR.round2 }); }
    });
    for (const f of [0, Math.PI]) c.at([0, 0, 0], [0, f, 0], () => slopeP(c, { w: W + (mid ? 0.7 : 0.35), run: D / 2 + 0.5, rise: 0.5, y: Hh - 0.02, z: D / 2 + 0.5, lift: mid ? 0.42 : 0.26, ridgeLift: mid ? 0.2 : 0.1, nv: 3, snow, fine: f === 0, pitch: 0.22 }));
    ridgeP(c, { w: W + (mid ? 0.6 : 0.25), y: Hh + 0.46, ridgeLift: mid ? 0.2 : 0.1, h: 0.18, horn: mid ? 0.42 : 0.26, center: mid, snow });
  });
  panel(-mw / 2 - sw / 2 + 0.02, sw, sh, false); panel(mw / 2 + sw / 2 - 0.02, sw, sh, false); panel(0, mw, h, true);
  if (plants) { // 花台
    c.box(w * 0.8, 0.42, 0.7, { p: [0, 0, D / 2 + 0.45], c: '#d5cbb8', l: 'pebble', uv: 0.8, bev: 0.05, sh: [0, 0.7, 0.4, 1] }); c.box(w * 0.8 - 0.16, 0.06, 0.54, { p: [0, 0.38, D / 2 + 0.45], c: '#6b563f', l: 'soil', bev: 0 }); c.hit('box', 0, D / 2 + 0.45, w * 0.8, 0.7);
    for (let i = 0; i < 5; i++) { const x = (i / 4 - 0.5) * w * 0.7, s = i % 2 ? 0.34 : 0.26; c.leaves(x, 0.44 + s * 0.9, D / 2 + 0.5, s * 1.15, s, s, 9, 0.44, { l: 'leafS', c: '#2f5a35', c2: '#7ba04c' }); if (i % 2) flowersOn(c, x, 0.44 + s * 0.9, D / 2 + 0.5, s * 1.1, s, 7, 0.075, [PAL.cinnabar, '#e2607a']); else flowersOn(c, x, 0.44 + s, D / 2 + 0.5, s, s, 7, 0.055, ['#e0a83a', '#f4e9e2']); }
  }
}
export const zhaobi = make('zhaobi', zhaobiP);

// ───────── 门楼 / 院墙 ─────────
/** 白族门楼：斗拱飞檐、彩绘堆花，门洞可走（open=true 门开着） */
export function gateHouseP(c, { w = 4.2, h = 4.4, text = '有风小院', open = true, snow = 0, lantern = true } = {}) {
  const gw = 1.9, gh = 2.55, D = 0.9, pw = (w - gw) / 2;
  for (const s of [-1, 1]) {
    c.hit('box', s * (gw / 2 + pw / 2), 0, pw, D);
    c.at([s * (gw / 2 + pw / 2), 0, 0], () => {
      c.box(pw, h - 0.6, D, { c: PAL.wall, l: 'plaster', skip: 'bt', sh: wallShade(h - 0.6) }); c.box(pw + 0.08, 0.7, D + 0.12, { c: PAL.stone, l: 'ashlar', uv: 0.6, bev: 0.04, sh: [0, 0.72, 0.7, 1] });
      c.box(0.24, h - 1.3, D + 0.08, { p: [s * (pw / 2 - 0.1), 0.7, 0], c: PAL.brick, l: 'brick', uv: 0.55 }); const q = pw - 0.42; for (let i = 0; i < 3; i++) { c.box(q + 0.1, 0.72, 0.05, { p: [-s * 0.08, 0.9 + i * 0.86, D / 2], c: '#52667a', bev: 0.012 }); c.quad(q, 0.62, { p: [-s * 0.08, 0.95 + i * 0.86, D / 2 + 0.03], l: 'mural', rect: [MUR.scene, MUR.round2, MUR.scene][i] }); }
      if (!open) return; c.quad(gw / 2 - 0.02, gh, { p: [-s * (pw / 2 + 0.02), 0, -0.05], r: [0, -s * 1.35, 0], l: 'door', rect: DOOR[2], sh: [0, 0.8, gh, 0.95] });
    });
  }
  if (!open) { for (const s of [-1, 1]) c.quad(gw / 2, gh, { p: [s * gw / 4, 0, 0], s: [s < 0 ? 1 : -1, 1, 1], l: 'door', rect: DOOR[2] }); c.hit('box', 0, 0, gw, 0.3); }
  c.box(gw + 0.1, h - 0.6 - gh, D - 0.1, { p: [0, gh, 0], c: PAL.woodRed, l: 'wood', bev: 0.02 }); c.quad(gw, 0.3, { p: [0, gh + 0.05, D / 2 - 0.03], l: 'mural', rect: rep(MUR.B, 1) }); if (text) boardP(c, text, { p: [0, gh + 0.42, D / 2 + 0.06], w: gw * 0.86, h: 0.5, style: 'dark' });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { // 斗拱两踩
    const x = (i / 8 - 0.5) * (w - 0.3); c.box(0.13, 0.14, 0.2 + r * 0.2, { p: [x, h - 0.6 + r * 0.17, D / 2 + 0.02 + r * 0.1], c: r ? '#2f6486' : '#a5442f', bev: 0.02 }); c.box(0.26, 0.07, 0.12, { p: [x, h - 0.5 + r * 0.17, D / 2 + 0.14 + r * 0.18], c: r ? '#d9ae58' : '#3f7d6a', bev: 0.015 }); }
  c.box(w, 0.36, D, { p: [0, h - 0.6, 0], c: '#7a3a28', l: 'wood', bev: 0.02 });
  gableRoofP(c, { w: w - 0.1, d: D, y: h - 0.22, rise: 0.75, over: 0.75, side: 0.4, lift: 0.62, ridgeLift: 0.24, snow, gable: false, horn: 0.55, nv: 4, fineBack: true });
  if (lantern) for (const s of [-1, 1]) lanternP(c, { p: [s * (gw / 2 + 0.05), h - 0.5, D / 2 + 0.55], s: 1.05, text: s < 0 ? '有' : '信' });
  c.box(gw + 0.6, 0.12, D + 0.7, { p: [0, -0.03, 0.05], c: PAL.stone, l: 'flag', uv: 0.6, bev: 0.03 });
}
export const gateHouse = make('gateHouse', gateHouseP);

/** 院墙：len 长 h 高；win 花窗数；style 'plaster' | 'pebble' */
export function wallP(c, { len = 4, h = 2.2, win = 0, style = 'plaster', cap = true, vine = false, snow = 0, band = true, d = 0.36 } = {}) {
  c.hit('box', 0, 0, len, d + 0.1); const peb = style === 'pebble';
  const seg = (x, w, y, H, foot) => c.box(w, H, d, { p: [x, y, 0], c: peb ? '#d8cdb9' : PAL.wall, l: peb ? 'pebble' : 'plaster', uv: peb ? 0.55 : 0.45, bev: 0.025, skip: 'bt', sh: (X, Y) => wallShade(h)(X, Y + y) });
  if (win) { const q = 0.95, y0 = 0.95; seg(0, len, 0, y0); seg(0, len, y0 + q, h - y0 - q); let x = -len / 2; for (let i = 0; i < win; i++) { const cx = ((i + 0.5) / win - 0.5) * len, a = cx - q / 2; seg((x + a) / 2, a - x, y0, q); x = a + q; c.box(q + 0.14, 0.07, d + 0.08, { p: [cx, y0 - 0.07, 0], c: PAL.brick }); c.box(q + 0.14, 0.07, d + 0.08, { p: [cx, y0 + q, 0], c: PAL.brick }); for (const s of [-1, 1]) c.box(0.09, q, d + 0.08, { p: [cx + s * (q / 2 + 0.03), y0, 0], c: PAL.brick }); for (const z of [-0.035, 0.035]) c.quad(q, q, { p: [cx, y0, z], l: 'huachuang', rect: HUA[(i + (c.rng() * 4 | 0)) % 4], c: '#e9e4d6', nfn: () => [0, 0.2, 1] }); } seg((x + len / 2) / 2, len / 2 - x, y0, q); }
  else seg(0, len, 0, h);
  if (!peb) c.box(len + 0.02, 0.45, d + 0.1, { c: PAL.stone, l: 'ashlar', uv: 0.55, bev: 0.03, skip: 'b', sh: [0, 0.72, 0.45, 1] });
  if (band && !peb) c.quad(len, 0.2, { p: [0, h - 0.24, d / 2 + 0.012], l: 'mural', rect: rep(MUR.B, Math.max(1, Math.round(len / 1.8))) });
  if (cap) { for (const f of [0, Math.PI]) c.at([0, 0, 0], [0, f, 0], () => slopeP(c, { w: len, run: d / 2 + 0.2, rise: 0.24, y: h - 0.02, z: d / 2 + 0.2, lift: 0, ridgeLift: 0, nv: 1, fine: false, wadang: f === 0, snow, pitch: 0.24 })); c.box(len, 0.13, 0.16, { p: [0, h + 0.2, 0], c: '#7a8386', l: 'roof', bev: 0.04, snow }); }
  if (vine) bougainP(c, { p: [len * 0.2, 0, d / 2], h: h + 0.15, w: Math.min(len * 0.7, 3), color: vine === true ? undefined : vine });
}
export const wall = make('wall', wallP);
/** 花窗围墙 */
export const windowWall = (o = {}) => wall({ win: 2, len: 5, ...o });
/** 墙垛/院门柱 */
export const wallPost = make('wallPost', (c, { h = 2.4 } = {}) => { c.hit('box', 0, 0, 0.55, 0.55); c.box(0.5, h, 0.5, { c: PAL.brick, l: 'brick', uv: 0.55, sh: wallShade(h) }); c.box(0.62, 0.4, 0.62, { c: PAL.stone, l: 'ashlar' }); c.box(0.7, 0.12, 0.7, { p: [0, h, 0], c: PAL.stone, l: 'rock' }); c.box(0.6, 0.22, 0.6, { p: [0, h + 0.12, 0], tx: 0.2, tz: 0.2, c: '#7a8386', l: 'roof' }); });

// ───────── 石阶、拱桥 ─────────
/** 石阶：n 级，每级 0.16 高、0.34 深；从 +Z 往 -Z 上升，原点=最下一级前沿中点 */
export const steps = make('steps', (c, { w = 3, n = 5, rh = 0.16, rd = 0.34, side = true } = {}) => {
  for (let i = 0; i < n; i++) c.box(w, rh * (i + 1), rd + 0.02, { p: [0, 0, -rd * (i + 0.5)], c: i % 2 ? '#cbc5b8' : '#d3ccbd', l: 'flag', uv: 0.55, bev: 0.03, skip: 'bk', j: 0.012, sh: (x, y) => (y > rh * i + 0.05 ? 1.03 : 0.78) });
  c.deck(0, -rd * n / 2, w, rd * n + 0.1, rh * n, 0, 0, 'stone');
  if (side) for (const s of [-1, 1]) { c.extrude([[0.06, 0], [0.06, 0.16], [-rd * n, rh * n + 0.16], [-rd * n - 0.3, rh * n + 0.16], [-rd * n - 0.3, 0]], 0.26, { p: [s * (w / 2 + 0.12), 0, 0], r: [0, -Math.PI / 2, 0], c: PAL.stone, l: 'ashlar', uv: 0.5 }); c.hit('box', s * (w / 2 + 0.12), -rd * n / 2, 0.28, rd * n + 0.3); }
});
/** 石拱桥：沿 X 方向跨越 len，桥面宽 w，拱高 rise。userData.height(x,z) 给走路用的桥面高 */
export function stoneBridge(o = {}) {
  const { len = 8, w = 2.6, rise = 1.55, seed = 1 } = o, c = new Clay(seed), H = (x) => rise * Math.pow(Math.cos(clamp(Math.abs(x) / (len / 2)) * Math.PI / 2), 1.1), ar = len * 0.29, N = 18;
  const pts = []; for (let i = 0; i <= N; i++) { const x = (i / N - 0.5) * len; pts.push([x, H(x) + 0.04]); }
  const arch = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (i / 14); arch.push([Math.cos(a) * ar, Math.sin(a) * (rise - 0.32 + 0.5) - 0.5]); }
  c.extrude([[-len / 2, -0.6], [-ar, -0.6], ...arch.slice().reverse(), [ar, -0.6], [len / 2, -0.6], ...pts.slice().reverse()], w, { c: '#cfc6b4', l: 'ashlar', uv: 0.55, bev: 0.03, sh: (x, y) => lerp(0.66, 1, clamp((y + 0.6) / 1.4)) });
  for (const s of [-1, 1]) { for (let i = 0; i < 13; i++) { const a = Math.PI * ((i + 0.5) / 13), b = 0.26; const ry = rise + 0.18, tw = Math.hypot(Math.sin(a) * ar, Math.cos(a) * ry); c.box((tw * Math.PI) / 13 * 0.95, b, 0.1, { p: [Math.cos(a) * ar, Math.sin(a) * ry - 0.5, s * (w / 2)], r: [0, 0, Math.atan2(-Math.cos(a) * ry, Math.sin(a) * ar)], c: i % 2 ? '#dcd5c5' : '#beb6a6', l: 'rock', bev: 0.02 }); } // 拱券石
    for (let i = 0; i <= 8; i++) { const x = (i / 8 - 0.5) * (len - 0.4), y = H(x); c.box(0.18, 0.66, 0.18, { p: [x, y - 0.02, s * (w / 2 - 0.13)], c: PAL.stone, l: 'rock', bev: 0.03 }); c.blob(0.11, 0.1, 0.11, { p: [x, y + 0.7, s * (w / 2 - 0.13)], c: '#c2bbac', l: 'rock', seg: 7, rings: 4 }); if (i < 8) { const x2 = ((i + 1) / 8 - 0.5) * (len - 0.4), y2 = H(x2), L = Math.hypot(x2 - x, y2 - y), an = Math.atan2(y2 - y, x2 - x); c.box(L - 0.14, 0.34, 0.1, { p: [(x + x2) / 2 - Math.sin(an) * 0.14, (y + y2) / 2 + 0.12, s * (w / 2 - 0.13)], r: [0, 0, an], c: '#d5cebf', l: 'rock', bev: 0.02 }); } }
    c.hit('box', 0, s * (w / 2 - 0.1), len, 0.25); }
  const nS = 20; for (let i = 0; i < nS; i++) { const x = ((i + 0.5) / nS - 0.5) * len, y = H(x); c.box(len / nS - 0.02, 0.1, w - 0.44, { p: [x, y - 0.03, 0], c: i % 2 ? '#bfb8a8' : '#d0c9b9', l: 'rock', uv: 0.5, bev: 0.03, j: 0.012 }); }
  for (let i = 0; i < 10; i++) { const x0 = (i / 10 - 0.5) * len, x1 = ((i + 1) / 10 - 0.5) * len; c.deck((x0 + x1) / 2, 0, w - 0.3, len / 10 + 0.02, H(x0) + 0.07, H(x1) + 0.07, Math.PI / 2, 'stone'); }
  const m = c.build('stoneBridge'); m.userData.height = (x, z) => (Math.abs(x) < len / 2 && Math.abs(z) < w / 2 ? H(x) + 0.07 : null); return m;
}
export { flowersOn };
