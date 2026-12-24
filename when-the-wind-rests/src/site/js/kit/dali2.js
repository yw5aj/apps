// 重点建筑：有信慢递铺、古城南门、三塔、苍山民宿、木屋、雪屋
import { Clay, lerp, clamp, mix } from './core.js';
import { PAL, MUR, WIN, DOOR, JIAMA, LETTER, POSTER, FLW, GOODS, rep, make, lanternP, boardP, jiamaString, letterString, clothP, potP, columnP, flowersOn, signRect, brushText } from './parts.js';
import { gableRoofP, slopeP, ridgeP, pentP, windowP, doorP, railP, bougainP, houseP } from './dali.js';

/** 圆筒邮筒（邮政绿）。s=1 高约 1.35 */
export function postboxP(c, { p = [0, 0, 0], r, s = 1, text = '邮政', color = '#2b8152' } = {}) {
  c.at(p, r || [0, 0, 0], s, () => {
    const sh = (x, y, z) => lerp(0.72, 1.06, clamp(y / 0.9)) * (0.94 + 0.1 * z);
    c.lathe([[0, 0], [0.3, 0], [0.31, 0.05], [0.29, 0.14], [0.25, 0.17], [0.25, 0.98], [0.3, 1.0], [0.31, 1.07], [0.27, 1.13], [0.2, 1.23], [0.1, 1.29], [0, 1.3]], 16, { c: color, ro: 0.42, sh });
    c.blob(0.05, 0.05, 0.05, { p: [0, 1.32, 0], c: PAL.gold, seg: 7, ro: 0.4 });
    for (const y of [0.2, 0.94]) c.lathe([[0.255, 0], [0.264, 0.015], [0.255, 0.03]], 16, { p: [0, y, 0], c: PAL.gold, ro: 0.4 });
    c.box(0.27, 0.075, 0.06, { p: [0, 0.8, 0.235], c: '#1d5a39', bev: 0.02, ro: 0.4 }); c.box(0.2, 0.026, 0.03, { p: [0, 0.82, 0.262], c: '#0e1a14', bev: 0 }); c.box(0.3, 0.03, 0.1, { p: [0, 0.875, 0.25], r: [0.3, 0, 0], c: color, bev: 0.01 });
    const arc = 1.25, q = signRect('pb|' + text, 128, 150, (x, w, h) => { x.fillStyle = color; x.fillRect(-3, -3, w + 6, h + 6); brushText(x, text, w / 2, 34, 44, '#f3e6b8'); x.fillStyle = '#f3ecdc'; x.fillRect(16, 66, w - 32, 66); x.strokeStyle = '#c8402f'; x.lineWidth = 3; x.strokeRect(20, 70, w - 40, 58); brushText(x, '慢信 不急', w / 2, 88, 18, '#1c1a1a', { spacing: 1.05 }); brushText(x, '取件看缘', w / 2, 112, 15, '#1c1a1a', { spacing: 1.05 }); });
    c.grid((u, v) => { const a = (u - 0.5) * arc; return [Math.sin(a) * 0.256, 0.27 + v * 0.46, Math.cos(a) * 0.256]; }, 6, 1, { l: 'sign', rect: q, ro: 0.45, sh: () => 1.05 });
  });
}
export const postbox = make('postbox', (c, o) => { postboxP(c, o); c.hit('circle', 0, 0, 0.32); });

/** 有信慢递铺：全作的家。约 9.6×5.6，正面 +Z；原点在主楼底面中心 */
export function postShop(o = {}) {
  const { seed = 7, snow = 0 } = o, c = new Clay(seed), R = c.rng, w = 6.6, d = 5, h1 = 3.05, h2 = 2.45, zf = d / 2, H = h1 + h2;
  const wsh = (h) => (x, y) => lerp(0.8, 1, clamp(y / 0.9)) * lerp(1, 0.72, clamp((y - h + 0.6) / 0.6));
  c.hit('box', 0, 0, w, d); c.hit('box', -4.55, -0.5, 2.7, 4); c.hit('box', 0.9, zf + 0.25, 3.7, 0.5);
  // —— 主楼墙体
  c.box(w, H, d - 0.7, { p: [0, 0, -0.35], c: PAL.wall, l: 'plaster', uv: 0.45, skip: 'bt', sh: wsh(H) });
  for (const s of [-1, 1]) { c.box(0.34, H, 0.95, { p: [s * (w / 2 - 0.17), 0, zf - 0.42], c: PAL.wall, l: 'plaster', skip: 'bt', sh: wsh(H) }); c.box(0.4, H - 0.7, 0.1, { p: [s * (w / 2 - 0.17), 0.7, zf + 0.03], c: PAL.brick, l: 'brick', uv: 0.55, sh: wsh(H) }); c.quad(0.26, 0.5, { p: [s * (w / 2 - 0.17), H - 0.85, zf + 0.09], l: 'mural', rect: MUR.scene }); c.quad(0.26, 0.5, { p: [s * (w / 2 - 0.17), h1 - 0.72, zf + 0.09], l: 'mural', rect: MUR.scene }); }
  c.box(w + 0.12, 0.7, d + 0.02, { c: PAL.stone, l: 'ashlar', uv: 0.5, bev: 0.04, skip: 'bt', sh: [0, 0.74, 0.7, 1.02], s: [1, 1, 0.99] });
  // —— 铺内（暖光，看得见一整面信格墙）
  const iw = w - 0.75, zi = zf - 0.62;
  c.quad(iw, h1 - 0.3, { p: [0, 0.1, zi], c: '#9b6a3b', g: 0.75, l: 'plank', uv: 0.8, sh: (x, y) => lerp(1, 0.6, y / 2.6) });
  c.quad(iw, 0.62, { p: [0, 0.12, zi + 0.6], r: [-Math.PI / 2, 0, 0], c: '#b08254', l: 'plank', uv: 0.6, g: 0.4 });
  { // 信格墙：横竖格 + 插着的信
    const gx = -0.75, gw = 3.7, y0 = 0.95, gh = 1.6, nx = 11, ny = 5; c.box(gw + 0.12, gh + 0.1, 0.05, { p: [gx + gw / 2, y0 - 0.05, zi + 0.03], c: '#4a2f1d', g: 0.25, bev: 0 });
    for (let j = 0; j <= ny; j++) c.box(gw + 0.12, 0.035, 0.2, { p: [gx + gw / 2, y0 + (j / ny) * gh, zi + 0.12], c: '#a87446', bev: 0, g: 0.35 }); for (let i = 0; i <= nx; i++) c.box(0.03, gh, 0.19, { p: [gx + (i / nx) * gw, y0, zi + 0.12], c: '#99683e', bev: 0, g: 0.3 });
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const n = R() < 0.82 ? 1 + (R() * 2 | 0) : 0; for (let k = 0; k < n; k++) c.quad(0.27, 0.19 + R() * 0.07, { p: [gx + ((i + 0.5) / nx) * gw + (R() - 0.5) * 0.05, y0 + (j / ny) * gh + 0.03, zi + 0.15 + k * 0.03], r: [-0.12, 0, (R() - 0.5) * 0.22], l: 'papers', rect: LETTER[(R() * 8) | 0], g: 0.6 }); } }
  c.light(0.8, 1.9, zf - 0.1, '#ffc27a', 2.2, 8);
  lanternP(c, { p: [1.0, h1 - 0.35, zf - 0.35], s: 0.7, color: '#f3dfae', drop: 0.12, glow: 2.2, light: false });
  // —— 一层木作：柱、梁、门、柜台窗
  for (const x of [-w / 2 + 0.42, -1.32, w / 2 - 0.42]) columnP(c, x, zf - 0.02, h1 - 0.1, { r: 0.12, color: '#8a4a30' });
  c.box(iw + 0.05, 0.26, 0.16, { p: [0, h1 - 0.36, zf - 0.02], c: PAL.wood, l: 'wood' }); c.quad(iw - 0.1, 0.2, { p: [0, h1 - 0.33, zf + 0.065], l: 'mural', rect: rep(MUR.B, 3) });
  { // 门：两扇格子门向里开，门帘
    const x0 = -2.1; for (const s of [-1, 1]) c.quad(0.62, 2.45, { p: [x0 + s * 0.68, 0.1, zf - 0.32], r: [0, s * 1.2, 0], l: 'door', rect: DOOR[1], g: 0.6 }); clothP(c, { p: [x0, h1 - 0.42, zf + 0.1], w: 1.28, h: 0.92, split: 2, color: PAL.indigo, text: '有信' });
    c.box(1.7, 0.14, 0.62, { p: [x0, -0.02, zf + 0.22], c: PAL.stone, l: 'flag', uv: 0.6, bev: 0.03 }); c.box(1.25, 0.14, 0.34, { p: [x0, 0.08, zf + 0.06], c: '#d8d1c2', l: 'flag', uv: 0.6, bev: 0.03 }); }
  { // 柜台：木板台面、投信口、称、墨台、包裹；上翻的窗扇
    const x0 = 0.86, cw = 3.7; c.box(cw, 0.92, 0.34, { p: [x0, 0, zf + 0.08], c: '#8f5d38', l: 'plank', uv: 0.6, bev: 0.025, sh: [0, 0.68, 0.9, 1.02] }); c.box(cw + 0.18, 0.08, 0.66, { p: [x0, 0.92, zf + 0.12], c: '#c4935d', l: 'wood', uv: 0.7, bev: 0.025, ro: 0.6 });
    for (let i = 0; i < 4; i++) { const x = x0 + (i - 1.5) * 0.88; c.box(0.76, 0.6, 0.03, { p: [x, 0.16, zf + 0.26], c: '#7b4d2d', l: 'wood', bev: 0.012 }); if (i === 1 || i === 2) { c.box(0.42, 0.1, 0.03, { p: [x, 0.58, zf + 0.285], c: PAL.gold, ro: 0.4, bev: 0.012 }); c.box(0.32, 0.03, 0.02, { p: [x, 0.615, zf + 0.298], c: '#1a1210', bev: 0 }); c.quad(0.4, 0.16, { p: [x, 0.36, zf + 0.29], l: 'sign', rect: signRect('slot' + i, 120, 48, (q, W, H) => { q.fillStyle = '#ecdcb4'; q.fillRect(-3, -3, W + 6, H + 6); brushText(q, i === 1 ? '寄慢信' : '更慢', W / 2, H / 2, 32, '#3a2416'); }) }); } }
    const parcel = (x, z, a, b, e, ry, y = 1.0) => c.at([x, y, z], [0, ry, 0], () => { c.box(a, b, e, { c: '#c79a66', bev: 0.012 }); c.quad(a * 0.96, b * 0.96, { p: [0, 0.005, e / 2 + 0.004], l: 'goods', rect: GOODS[0] }); c.box(0.03, b + 0.006, e + 0.012, { p: [a * 0.12, 0, 0], c: PAL.rope, bev: 0 }); });
    parcel(2.35, zf + 0.14, 0.44, 0.3, 0.34, 0.1); parcel(2.36, zf + 0.12, 0.3, 0.2, 0.26, -0.3, 1.3); parcel(-0.55, zf + 0.12, 0.3, 0.16, 0.24, 0.35);
    c.cyl(0.13, 0.11, 0.07, 10, { p: [1.6, 1.0, zf + 0.14], c: '#3f6d58', ro: 0.5 }); c.box(0.24, 0.02, 0.24, { p: [1.6, 1.13, zf + 0.14], c: '#d8d4c8', ro: 0.4, bev: 0.006 }); c.cyl(0.015, 0.015, 0.07, 5, { p: [1.6, 1.07, zf + 0.14], c: PAL.metal }); // 邮秤
    for (let i = 0; i < 5; i++) c.quad(0.26, 0.18, { p: [0.55 + (R() - 0.5) * 0.12, 1.005 + i * 0.008, zf + 0.3], r: [-Math.PI / 2, 0, (R() - 0.5) * 0.6], l: 'papers', rect: LETTER[i] }); // 台面上的信
    c.lathe([[0, 0], [0.05, 0], [0.055, 0.1], [0.04, 0.12], [0, 0.11]], 8, { p: [0.95, 1.0, zf + 0.2], c: '#28457a', ro: 0.4 }); c.tube([[0.95, 1.08, zf + 0.2], [0.99, 1.3, zf + 0.17]], 0.012, 4, { c: PAL.woodPale }); // 笔筒
    c.at([x0, h1 - 0.42, zf + 0.12], [-1.05, 0, 0], () => { for (let i = 0; i < 3; i++) { c.box(1.18, 0.05, 1.05, { p: [(i - 1) * 1.22, -0.02, -0.5], r: [Math.PI, 0, 0], c: PAL.wood, l: 'wood', bev: 0.012 }); } }); // 上翻支摘窗（背面朝下）
    for (const x of [-0.8, 2.5]) c.tube([[x, h1 - 0.9, zf + 0.02], [x, h1 - 0.02, zf + 1.0]], 0.018, 4, { c: PAL.woodDark }); }
  // —— 腰檐 + 主匾
  slopeP(c, { w: w + 0.5, run: 1.05, rise: 0.55, y: h1 + 0.02, z: zf + 1.0, lift: 0.3, ridgeLift: 0.05, nv: 3, snow }); c.box(w + 0.1, 0.16, 0.16, { p: [0, h1 + 0.52, zf - 0.02], c: '#e8e2d3', l: 'plaster' });
  c.at([0.35, h1 + 0.33, zf + 0.62], [-0.02, 0, 0], () => boardP(c, '有信慢递', { p: [0, 0, 0], w: 2.9, h: 0.78, style: 'dark', glow: 0.55, tilt: 0.2 })); for (const x of [-0.9, 1.6]) c.tube([[x, h1 + 0.3, zf + 0.5], [x, h1 + 0.98, zf + 0.44]], 0.03, 5, { c: PAL.woodDark });
  // —— 二层：木格窗带 + 小阳台晾信
  { const y2 = h1 + 0.75, zw = zf - 0.02; c.box(iw, H - y2 - 0.2, 0.1, { p: [0, y2, zw], c: PAL.woodDark, l: 'wood', skip: 'k', bev: 0.01 }); const n = 8, q = iw / n; for (let i = 0; i < n; i++) { const op = i === 5; c.box(q * 0.96, 0.36, 0.05, { p: [(i + 0.5) * q - iw / 2, y2 + 0.03, zw + 0.05], c: '#8a5735', l: 'wood', bev: 0.01 }); if (op) { c.quad(q * 0.94, 1.12, { p: [(i + 0.5) * q - iw / 2, y2 + 0.42, zw + 0.056], c: '#d79a55', g: 1.1, sh: [0, 1, 1, 0.7] }); c.quad(q * 0.94, 1.12, { p: [(i + 1) * q - iw / 2 + 0.1, y2 + 0.42, zw + 0.4], r: [0, 1.15, 0], l: 'window', rect: WIN[1], g: 0.8 }); } else c.quad(q * 0.94, 1.12, { p: [(i + 0.5) * q - iw / 2, y2 + 0.42, zw + 0.056], l: 'window', rect: WIN[i % 3 === 1 ? 1 : 0], g: i === 1 ? 0.2 : 1.4, sh: [0, 1.02, 1.1, 0.82] }); }
    potP(c, { p: [1.86, y2 + 0.4, zf + 0.2], s: 0.62, kind: 'camellia', pot: '#5f7f86' }); c.box(0.9, 0.05, 0.3, { p: [1.86, y2 + 0.34, zf + 0.18], c: PAL.wood, l: 'wood' }); }
  gableRoofP(c, { w, d, y: H, rise: 1.4, over: 0.7, lift: 0.3, ridgeLift: 0.22, snow, center: false, horn: 0.46, side: 0.22 });
  { // 屋脊风向标：一匹甲马
    const y = H + 1.66; c.tube([[0.4, y, 0], [0.4, y + 0.75, 0]], 0.022, 5, { c: PAL.dark }); c.extrude([[-0.42, 0.02], [-0.3, 0.12], [-0.22, 0.02], [-0.3, -0.18], [-0.24, -0.2], [-0.13, -0.02], [0.08, -0.03], [0.17, -0.2], [0.23, -0.17], [0.17, 0.0], [0.24, 0.12], [0.34, 0.12], [0.36, 0.18], [0.27, 0.27], [0.2, 0.26], [0.1, 0.12], [-0.2, 0.13], [-0.36, 0.2]], 0.03, { p: [0.4, y + 0.86, 0], r: [0, 0.35, 0], c: '#2a2523', ro: 0.5 }); c.tube([[0.05, y + 0.62, -0.1], [0.75, y + 0.62, 0.12]], 0.014, 4, { c: PAL.dark }); c.blob(0.05, 0.05, 0.05, { p: [0.4, y + 0.62, 0], c: PAL.gold, seg: 6 }); }
  // —— 檐下甲马、信绳、灯笼
  jiamaString(c, { p: [0.0, h1 - 0.02, zf + 0.92], w: w - 0.2, s: 0.27, sag: 0.05 }); jiamaString(c, { p: [0, H - 0.08, zf + 0.5], w: w - 0.6, s: 0.22, sag: 0.09, n: 17 });
  letterString(c, [-3.15, h1 - 0.3, zf + 0.5], [-1.35, h1 - 0.36, zf + 0.55], { n: 5, sag: 0.05, s: 0.22 });
  lanternP(c, { p: [-w / 2 - 0.02, h1 + 0.02, zf + 0.78], s: 1, text: '有', color: '#e8573a' }); lanternP(c, { p: [w / 2 + 0.02, h1 + 0.02, zf + 0.78], s: 1, text: '信', color: '#e8573a' });
  boardP(c, '收件要本人签收', { p: [w / 2 - 0.17, 0.78, zf + 0.13], w: 0.32, h: 1.5, style: 'light', vertical: true, tilt: 0 });
  // —— 左侧耳房：一层小屋，包裹间 + 绿邮筒 + 花
  c.at([-4.55, 0, -0.5], () => { const W = 2.7, D = 4, h = 2.6; c.box(W, h, D, { c: '#d9ccb6', l: 'pebble', uv: 0.5, skip: 'bt', sh: wsh(h) }); c.box(W + 0.02, 0.5, D + 0.02, { p: [0, h - 0.5, 0], c: PAL.wall, l: 'plaster', bev: 0.02, sh: () => 0.88 }); c.quad(W - 0.1, 0.34, { p: [0, h - 0.44, D / 2 + 0.022], l: 'mural', rect: MUR.A });
    c.box(1.5, 0.12, 0.14, { p: [0.1, 1.86, D / 2 + 0.02], c: PAL.woodDark, l: 'wood' }); windowP(c, { p: [0.1, 0.95, D / 2 + 0.01], w: 1.2, h: 0.9, kind: 0, shutters: 0.5 });
    slopeP(c, { w: W + 0.5, run: D + 0.75, rise: 1.15, y: h - 0.04, z: D / 2 + 0.55, lift: 0.18, ridgeLift: 0.05, nv: 4, snow }); c.box(W + 0.5, 0.2, 0.24, { p: [0, h + 1.08, -D / 2 - 0.15], c: '#e8e2d3', l: 'plaster' });
    });
  bougainP(c, { p: [-3.45, 0, zf - 0.02], h: 3.1, w: 1.5 });
  // —— 门口的家当：长凳、花盆、猫垫、扫帚、邮包
  potP(c, { p: [-5.55, 0, 1.95], s: 1.15, kind: 'camellia' }); potP(c, { p: [-5.1, 0, 2.15], s: 0.8, kind: 'succulent' }); potP(c, { p: [3.62, 0, zf + 0.2], s: 1.2, kind: 'bamboo', pot: '#3f5f7c' }); potP(c, { p: [3.3, 0, zf + 0.5], s: 0.8, kind: 'herb' });
  postboxP(c, { p: [-0.98, 0, zf + 0.72], r: [0, 0.12, 0], text: '慢递' }); c.hit('circle', -0.98, zf + 0.72, 0.32);
  c.box(1.15, 0.07, 0.34, { p: [-4.35, 0.42, 1.95], c: '#a8764a', l: 'wood', bev: 0.02 }); for (const x of [-4.8, -3.9]) c.box(0.08, 0.42, 0.28, { p: [x, 0, 1.95], c: '#8a5c38', l: 'wood' }); c.hit('box', -4.35, 1.95, 1.2, 0.4);
  c.blob(0.24, 0.06, 0.17, { p: [-4.55, 0.52, 1.95], c: '#c8583f', l: 'fabric', seg: 10 }); // 猫垫
  c.blob(0.2, 0.17, 0.1, { p: [-4.02, 0.63, 1.95], c: PAL.post, l: 'fabric', seg: 9 }); c.box(0.36, 0.14, 0.08, { p: [-4.02, 0.66, 2.02], r: [0.2, 0, 0], c: '#266b44', l: 'fabric' }); c.box(0.06, 0.04, 0.03, { p: [-4.02, 0.66, 2.07], c: PAL.gold, ro: 0.4, bev: 0.008 });
  c.box(0.62, 0.5, 0.42, { p: [1.9, 0, zf + 0.62], r: [0, -0.18, 0], c: '#c79a66' }); for (const [ry, zz, W2] of [[-0.18, 0.62, 0.6]]) c.at([1.9, 0, zf + zz], [0, ry, 0], () => c.quad(W2, 0.48, { p: [0, 0.01, 0.216], l: 'goods', rect: GOODS[0] })); c.hit('box', 1.9, zf + 0.62, 0.6, 0.4);
  const m = c.build('postShop'); m.userData.doorPos = { x: -2.1, z: zf + 0.7 }; return m;
}

/** 古城南门城楼：城墙座 + 三孔门洞（中间可走）+ 两层歇山楼。text 匾额 */
export function cityGate(o = {}) {
  const { seed = 3, text = '大理', w = 17, snow = 0 } = o, c = new Clay(seed), D = 5.2, Hb = 5, gw = 3.4, gh = 3.6;
  const wsh = (x, y) => lerp(0.72, 1.02, clamp(y / 2.4)) * lerp(1, 0.85, clamp((y - 4) / 1));
  const side = (w - gw) / 2; for (const s of [-1, 1]) c.hit('box', s * (gw / 2 + side / 2), 0, side, D);
  { // 城台：带拱门洞的整块（挤出），略收分
    const arch = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12); arch.push([Math.cos(a) * gw / 2, gh - gw / 2 + Math.sin(a) * gw / 2]); }
    c.extrude([[-w / 2 - 0.2, 0], [-gw / 2, 0], ...arch.slice().reverse(), [gw / 2, 0], [w / 2 + 0.2, 0], [w / 2, Hb], [-w / 2, Hb]], D, { c: '#b9bdb9', l: 'brick', uv: 0.42, bev: 0.04, sh: wsh });
    for (const f of [1, -1]) { for (let i = 0; i < 15; i++) { const a = Math.PI * ((i + 0.5) / 15), r = gw / 2 + 0.2; c.box((r * Math.PI) / 15 * 0.96, 0.42, 0.14, { p: [Math.cos(a) * (r - 0.18), gh - gw / 2 + Math.sin(a) * (r - 0.18), f * (D / 2 + 0.02)], r: [0, 0, a - Math.PI / 2], c: i % 2 ? '#cfd0c8' : '#a4a9a6', l: 'rock', bev: 0.02 }); }
      for (const s of [-1, 1]) c.box(0.42, gh - gw / 2, 0.14, { p: [s * (gw / 2 + 0.2), 0, f * (D / 2 + 0.02)], c: '#c4c6bf', l: 'ashlar', uv: 0.6 }); }
    for (const s of [-1, 1]) c.box(side + 0.3, 0.9, D + 0.36, { p: [s * (gw / 2 + side / 2 + 0.16), -0.02, 0], c: '#c6bda9', l: 'ashlar', uv: 0.42, bev: 0.05, skip: 'b', sh: [0, 0.7, 0.9, 1.02] }); }
  for (const s of [-1, 1]) for (const z of [D / 2 - 0.05, -D / 2 + 0.05]) c.quad(gw / 2 - 0.05, 2.9, { p: [s * (gw / 2 - 0.12), 0, z - Math.sign(z) * 0.9], r: [0, -s * 1.42, 0], c: '#c05a40', l: 'door', rect: DOOR[2] });
  // 匾 + 垛口
  c.box(2.7, 1.05, 0.14, { p: [0, gh + 0.32, D / 2 + 0.03], c: '#4b5e70', bev: 0.04 }); c.quad(2.46, 0.84, { p: [0, gh + 0.42, D / 2 + 0.105], l: 'sign', g: 0.3, rect: signRect('gate|' + text, 330, 112, (x, W, H) => { x.fillStyle = '#f4efe0'; x.fillRect(-3, -3, W + 6, H + 6); x.strokeStyle = '#24446f'; x.lineWidth = 5; x.strokeRect(7, 7, W - 14, H - 14); brushText(x, text, W / 2, H / 2 + 3, 84, '#1c1a1a', { spacing: 1.3 }); }) });
  c.box(w + 0.24, 0.2, D + 0.24, { p: [0, Hb - 0.02, 0], c: '#d2cfc4', l: 'rock', bev: 0.04 });
  const nm = Math.round(w / 0.98); for (let i = 0; i < nm; i++) for (const f of [1, -1]) c.box(0.62, 0.62, 0.34, { p: [((i + 0.5) / nm - 0.5) * w, Hb + 0.42, f * (D / 2 - 0.12)], c: '#b3b8b4', l: 'brick', uv: 0.5, bev: 0.03, skip: 'b' }); for (const f of [1, -1]) c.box(w, 0.28, 0.32, { p: [0, Hb + 0.16, f * (D / 2 - 0.12)], c: '#a9aeaa', l: 'brick', uv: 0.5 });
  // 两层木楼
  const tower = (y, W, Dd, h, n, lift, last) => {
    c.box(W - 1.1, h, Dd - 1.0, { p: [0, y, 0], c: '#8c3f2b', l: 'wood', bev: 0.02, sh: [0, 0.95, h, 0.62] });
    for (const f of [1, -1]) for (let i = 0; i <= n; i++) columnP(c, (i / n - 0.5) * (W - 0.3), f * (Dd / 2 - 0.15), h, { y, r: 0.13, color: '#a04a32', base: false });
    const q = (W - 1.3) / n; for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * (W - 1.2); for (let k = 0; k < 2; k++) c.quad(q * 0.47, h - 0.42, { p: [x + (k - 0.5) * q * 0.49, y + 0.08, Dd / 2 - 0.485], l: 'door', rect: DOOR[k], g: 1.35, sh: [0, 0.9, h, 0.75] }); }
    railP(c, { y, z: Dd / 2 - 0.12, w: W - 0.4, h: 0.62, color: '#a04a32', n: 26 }); for (const s of [-1, 1]) c.at([s * (W / 2 - 0.12), 0, 0], [0, Math.PI / 2, 0], () => railP(c, { y, w: Dd - 0.4, h: 0.62, color: '#a04a32', n: 10 }));
    c.box(W - 0.1, 0.3, Dd - 0.1, { p: [0, y + h - 0.32, 0], c: '#2f6486', l: 'wood', bev: 0.02 }); for (const f of [1]) { c.quad(W - 0.3, 0.24, { p: [0, y + h - 0.29, f * (Dd / 2 - 0.04)], l: 'mural', rect: rep(MUR.B, 5) }); }
    for (let i = 0; i < n * 3; i++) { const x = ((i + 0.5) / (n * 3) - 0.5) * (W - 0.1); c.box(0.13, 0.13, 0.34, { p: [x, y + h - 0.02, Dd / 2 + 0.06], c: i % 2 ? '#a5442f' : '#2f7d6a', bev: 0.02 }); c.box(0.24, 0.08, 0.16, { p: [x, y + h + 0.1, Dd / 2 + 0.2], c: PAL.gold, bev: 0.015 }); }
    c.box(W - 0.3, 0.26, Dd - 0.3, { p: [0, y + h - 0.02, 0], c: '#7a3a28', bev: 0.02 });
    if (!last) { hipSkirt(c, W, Dd, y + h + 0.12, 1.0, 0.62, lift, snow); } else { hipSkirt(c, W, Dd, y + h + 0.12, 1.05, 0.7, lift, snow); c.at([0, y + h + 0.74, 0], () => gableRoofP(c, { w: W - 1.3, d: Dd - 1.0, y: 0.05, rise: 1.5, over: 0.2, lift: 0, ridgeLift: 0.25, snow, horn: 0.6 })); }
  };
  c.box(11.4, 0.3, D - 0.9, { p: [0, Hb + 0.16, 0], c: '#cfc9bb', l: 'flag' }); tower(Hb + 0.42, 10.8, 4.2, 2.5, 5, 0.6, false); c.box(8.6, 0.6, 2.8, { p: [0, Hb + 3.5, 0], c: '#7a3a28', l: 'wood' }); tower(Hb + 3.9, 8.6, 3.3, 2.0, 4, 0.6, true);
  for (const x of [-4.9, -2.45, 0, 2.45, 4.9]) lanternP(c, { p: [x, Hb + 2.62, 2.35], s: 1.15, light: Math.abs(x) < 3 }); for (const s of [-1, 1]) lanternP(c, { p: [s * 2.5, gh + 0.5, D / 2 + 0.4], s: 1.6, text: '福' });
  return c.build('cityGate');
}
/** 四面披檐（歇山/重檐用），翼角高翘 */
export function hipSkirt(c, W, D, y, run, rise, lift, snow = 0) {
  for (const [a, w, dd] of [[0, W, D], [Math.PI, W, D], [Math.PI / 2, D, W], [-Math.PI / 2, D, W]]) c.at([0, 0, 0], [0, a, 0], () => {
    const big = w + run * 1.6, cols = Math.round(big / 0.25), P = big / cols, prof = [[0, 0], [0.15, 0.85], [0.35, 0.85], [0.5, 0], [0.75, -0.25]], V = [], U = [], I = [], xs = []; for (let i = 0; i < cols; i++) for (const [q, b] of prof) xs.push([(i + q) * P - big / 2, b, (i + q) / 8]); xs.push([big / 2, 0, cols / 8]); const n = xs.length, m = 3;
    const f = (x, t) => { const lim = lerp(big / 2, w / 2 - 0.6, t), e = Math.abs(x) / (big / 2); return [clamp(x, -lim, lim), y + rise * (0.65 * t + 0.35 * t * t) + lift * Math.pow(e, 6) * (1 - t) ** 2, dd / 2 + run * 0.8 - (run * 0.8 + 0.6) * t + lift * 0.4 * Math.pow(e, 8) * (1 - t)]; };
    for (let j = 0; j <= m; j++) for (const [x, b, u] of xs) { const q = f(x, j / m); V.push(q[0], q[1] + b * 0.055, q[2]); U.push(u, (j / m) * (run + 0.5) / 2); } for (let j = 0; j < m; j++) for (let i = 0; i < n - 1; i++) { const k = j * n + i; I.push(k, k + 1, k + n, k + 1, k + n + 1, k + n); }
    c.mesh(V, U, I, { l: 'roof', uv: 1, c: PAL.tile, ro: 0.72, snow });
    c.grid((u, v) => { const q = f((u - 0.5) * big, 0); return [q[0], q[1] - 0.14 * (1 - v), q[2] - 0.02]; }, 12, 1, { c: '#8c3f2b', l: 'wood' }); c.grid((u, v) => { const q = f((u - 0.5) * big, 0); return [q[0] * (1 - v * 0.12), lerp(q[1] - 0.13, y + 0.1, v), q[2] - v * run * 0.7]; }, 10, 1, { c: '#5b3324', l: 'plank', sh: () => 0.6 });
    c.tube(Array.from({ length: 5 }, (_, i) => { const t = i / 4, q = f(big / 2, t); return [q[0], q[1] + 0.1, q[2]]; }), 0.085, 5, { c: '#737c80', l: 'roof', snow }); c.blob(0.09, 0.14, 0.09, { p: [f(big / 2, 0)[0] - 0.02, f(big / 2, 0)[1] + 0.2, f(big / 2, 0)[2] - 0.02], c: '#6b7477', seg: 6, rings: 4 });
  });
}

/** 崇圣寺三塔（远景）。主塔千寻塔 16 层方形密檐，两小塔八角。s=1 时主塔高约 26 */
export function pagodas(o = {}) {
  const { seed = 1, s = 1, single = false } = o, c = new Clay(seed);
  const tower = (x, z, B, H, n, sides) => c.at([x, 0, z], [0, sides === 4 ? 0 : 0.3, 0], () => {
    const seg = sides, a0 = sides === 4 ? Math.PI / 4 : 0, base = H * 0.17, k = Math.SQRT2; let y = 0;
    c.box(B * 1.7, H * 0.02, B * 1.7, { c: PAL.stone, l: 'ashlar', uv: 0.3 }); y += H * 0.02; const R = B / 2 * (sides === 4 ? k : 1.06), prof = (t) => R * (1 - 0.1 * t - 0.42 * Math.pow(t, 2.6));
    c.lathe([[R * 0.98, y], [R, y + base]], seg, { a0, c: '#f3e7cf', l: 'plaster', uv: 0.3, sh: [0, 0.8, base, 1], flatN: true }); y += base; const lh = (H * 0.68) / n;
    for (let i = 0; i < n; i++) { const r = prof(i / n), hh = lh * (1.12 - 0.24 * (i / n)); c.lathe([[r, y], [r * 1.1, y + hh * 0.14], [r * 1.17, y + hh * 0.26], [r * 1.14, y + hh * 0.34], [prof((i + 1) / n) * 0.99, y + hh * 0.5], [prof((i + 1) / n), y + hh]], seg, { a0, c: i % 2 ? '#f0e2c6' : '#f6ebd6', l: 'plaster', uv: 0.3, sh: (X, Y) => (Y < y + hh * 0.3 && Y > y + 0.01 ? 0.8 : 1), flatN: true }); if (sides === 4) for (let q = 0; q < 4; q++) c.box(r * 0.2, hh * 0.34, 0.1, { p: [Math.sin(q * Math.PI / 2) * r / k, y + hh * 0.55, Math.cos(q * Math.PI / 2) * r / k], r: [0, (q * Math.PI) / 2, 0], c: '#5a4a3a', bev: 0, g: 0.8 }); y += hh; }
    const rt = prof(1); c.lathe([[rt * 1.15, 0], [rt * 0.7, H * 0.015], [rt * 0.3, H * 0.03], [rt * 0.42, H * 0.045], [rt * 0.2, H * 0.06], [rt * 0.3, H * 0.075], [rt * 0.12, H * 0.09], [rt * 0.16, H * 0.1], [0, H * 0.125]], 10, { p: [0, y, 0], c: '#b98e45', ro: 0.4 });
  });
  c.at([0, 0, 0], [0, 0, 0], s, () => { tower(0, 0, 4, 26, 16, 4); if (!single) { tower(-8.5, -4, 2.3, 16, 10, 8); tower(8.5, -4, 2.3, 16, 10, 8); } });
  c.hit('box', 0, 0, 7 * s, 7 * s); return c.build('pagodas');
}

/** 苍山半山腰的寺院式民宿：高台基、木廊、大屋顶。style: 'temple' */
export function mountainInn(o = {}) {
  const { seed = 5, snow = 0, w = 9, text = '云上' } = o, c = new Clay(seed), d = 4.6, b = 0.6, h = 3.5, zf = d / 2; c.hit('box', 0, -0.55, w, d - 1.1); c.deck(0, 0, w + 1.3, d + 1.3, b + 0.05, undefined, 0, 'stone'); c.deck(0, zf + 1.3, 2.2, 1.4, b + 0.05, 0, 0, 'stone');
  c.box(w + 1.2, b, d + 1.2, { c: '#cfc4b0', l: 'pebble', uv: 0.5, bev: 0.05, sh: [0, 0.72, b, 1] }); c.box(w + 1.3, 0.1, d + 1.3, { p: [0, b - 0.05, 0], c: '#d6d0c2', l: 'flag', uv: 0.5, bev: 0.03, snow: snow * 0.7 }); for (let i = 0; i < 4; i++) c.box(2.2, 0.16 * (i + 1), 0.34, { p: [0, 0, d / 2 + 0.6 + 0.17 + (3 - i) * 0.32], c: PAL.stone, l: 'flag', uv: 0.6, snow: snow * 0.5 });
  c.at([0, b, 0], () => {
    c.box(w - 0.4, h, d - 1.1, { p: [0, 0, -0.55], c: '#b04a34', l: 'plaster', uv: 0.5, skip: 'bt', sh: [0, 0.8, h, 0.8] }); const n = 5, q = (w - 0.5) / n; for (let i = 0; i <= n; i++) columnP(c, (i / n - 0.5) * (w - 0.4), zf - 0.3, h, { color: '#8a5236' });
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * (w - 0.5), mid = i === 2; c.box(q - 0.2, h - 0.5, 0.06, { p: [x, 0.02, zf - 1.07], c: PAL.woodDark, l: 'wood', bev: 0.01 }); if (mid) { for (const s of [-1, 1]) c.quad(q * 0.4, h - 0.62, { p: [x + s * q * 0.62, 0.04, zf - 0.8], r: [0, s * 1.1, 0], l: 'door', rect: DOOR[0], g: 0.7 }); c.quad(q * 0.8, h - 0.66, { p: [x, 0.04, zf - 1.03], c: '#c98a4c', g: 1 }); } else for (let k = 0; k < 3; k++) c.quad((q - 0.26) / 3, h - 0.62, { p: [x + (k - 1) * (q - 0.24) / 3, 0.04, zf - 1.03], l: 'door', rect: DOOR[k % 2], g: 1.3, sh: [0, 0.95, h, 0.7] }); }
    c.box(w - 0.3, 0.3, 0.16, { p: [0, h - 0.34, zf - 0.3], c: PAL.wood, l: 'wood' }); c.quad(w - 0.5, 0.24, { p: [0, h - 0.31, zf - 0.21], l: 'mural', rect: rep(MUR.B, 4) }); boardP(c, text, { p: [0, h - 0.5, zf - 0.1], w: 1.5, h: 0.62, style: 'dark' });
    gableRoofP(c, { w: w + 0.3, d: d + 0.2, y: h, rise: 1.5, over: 0.35, side: 0.5, lift: 0.5, ridgeLift: 0.3, snow, horn: 0.6, color: '#7b7f7c' });
    for (const s of [-1, 1]) lanternP(c, { p: [s * q, h - 0.3, zf + 0.1], s: 1, color: '#f0dcae', glow: 2 }); clothP(c, { p: [-w / 2 + 0.7 + q * 0.4, h - 0.36, zf - 0.28], w: q - 0.5, h: 0.4, split: 1, color: PAL.indigo, pattern: 'waves', rod: false });
    for (let i = 0; i < 3; i++) { c.blob(0.27, 0.09, 0.27, { p: [-w / 2 + 1.1 + i * 0.75, 0.08, zf - 0.35], c: ['#6b7f8c', '#a98a5a', '#7c8b6a'][i], l: 'fabric', seg: 10 }); } // 冥想蒲团
  });
  return c.build('mountainInn');
}
/** 小木屋：原木墙、木瓦顶、石烟囱。snow 0..1 积雪；即「雪屋」 */
export function cabin(o = {}) {
  const { seed = 4, snow = 0, w = 4.6, d = 3.3, light = true } = o, c = new Clay(seed), h = 2.5, zf = d / 2, rise = 1.45, over = 0.42; c.hit('box', 0, 0, w, d);
  c.box(w + 0.3, 0.32, d + 0.3, { p: [0, -0.02, 0], c: PAL.stoneDark, l: 'pebble', uv: 0.7, bev: 0.06 }); const n = 9, r = h / n / 2 + 0.012;
  for (let i = 0; i < n; i++) { const y = 0.3 + (i + 0.5) * (h / n), cc = mix('#8f6440', '#a97c52', c.rng()); for (const s of [-1, 1]) { c.tube([[-w / 2 - 0.16, y, s * (zf - 0.1)], [w / 2 + 0.16, y, s * (zf - 0.1)]], r, 7, { c: cc, l: 'wood', uv: 0.8 }); c.tube([[s * (w / 2 - 0.1), y + r, -zf - 0.16], [s * (w / 2 - 0.1), y + r, zf + 0.16]], r, 7, { c: cc, l: 'wood', uv: 0.8 }); } }
  const y0 = h + 0.3; for (const s of [-1, 1]) c.extrude([[-zf, y0], [zf, y0], [0, y0 + rise * (zf / (zf + over)) + 0.12]], 0.14, { p: [s * (w / 2 - 0.12), 0, 0], r: [0, Math.PI / 2, 0], c: '#8a6242', l: 'plank', uv: 0.5 });
  const slope = (a) => c.at([0, 0, 0], [0, a, 0], () => { const run = zf + over; c.grid((u, v) => [(u - 0.5) * (w + 0.9) + 0.03 * Math.sin(v * 30 + u * 4), y0 - 0.12 + rise * v + 0.02 * Math.sin(u * 19), run * (1 - v)], 10, 8, { l: 'shingle', uv: 0.55, uvw: [w, 2.8], c: '#a98c6e', snow }); c.grid((u, v) => [(u - 0.5) * (w + 0.9), y0 - 0.2 + rise * v, run * (1 - v) - 0.03], 1, 1, { c: '#5b402c', l: 'plank', sh: () => 0.6 }); c.box(w + 0.92, 0.14, 0.06, { p: [0, y0 - 0.23, run], c: '#6e4c32', l: 'wood', bev: 0.015 });
    if (snow > 0.05) c.grid((u, v) => { const e = 1 - Math.pow(Math.abs(2 * u - 1), 6), q = 0.2 * snow * Math.pow(Math.sin(Math.PI * clamp(v * 0.92 + 0.08, 0, 1)), 0.35) * (0.5 + 0.5 * e); return [(u - 0.5) * (w + 0.98), y0 - 0.1 + rise * v + q + 0.035 * Math.sin(u * 23 + v * 5) + 0.03 * Math.sin(u * 9 - v * 11), run * (1 - v) + (v < 0.06 ? 0.05 + 0.03 * Math.sin(u * 31) : 0)]; }, 26, 9, { l: 'snow', uv: 0.4, uvw: [w, 2.8], c: '#fbfdff', ro: 0.8 }); if (snow > 0.5) for (let i = 0; i < 13; i++) { const L = 0.1 + c.rng() * 0.26; c.lathe([[0, -L], [0.022, 0]], 5, { p: [(c.rng() - 0.5) * w * 1.1, y0 - 0.2, run + 0.03], c: '#cfe4f2', ro: 0.15 }); } });
  slope(0); slope(Math.PI); c.tube([[-w / 2 - 0.5, y0 + rise - 0.06, 0], [w / 2 + 0.5, y0 + rise - 0.06, 0]], 0.1, 7, { c: '#7a563a', l: 'wood', snow });
  for (let i = 0; i < 1; i++) { doorPlain(c, -w * 0.2, zf + 0.06); windowP(c, { p: [w * 0.2, 1.1, zf + 0.06], w: 1.05, h: 0.85, kind: 3, glow: 2.2, hood: true }); }
  c.box(0.62, y0 + rise + 0.55, 0.6, { p: [w / 2 - 0.7, 0, -zf + 0.35], c: '#c0b6a6', l: 'pebble', uv: 0.8, bev: 0.05, snow: snow * 0.8 }); c.box(0.74, 0.12, 0.72, { p: [w / 2 - 0.7, y0 + rise + 0.55, -zf + 0.35], c: PAL.stoneDark, l: 'rock', snow });
  for (let i = 0; i < 13; i++) { const row = i < 5 ? 0 : i < 9 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 5 + 0.5 : i - 9 + 1; if (k > 4) continue; c.tube([[w / 2 - 0.05 - k * 0.19 - 0.12, 0.42 + row * 0.165, zf + 0.12], [w / 2 - 0.05 - k * 0.19 - 0.12, 0.42 + row * 0.165, zf + 0.56]], 0.09, 7, { c: mix('#8a6544', '#c69c6c', c.rng()), l: 'wood', snow: snow * 0.6, p: [0, -0.32, 0] }); } // 柴堆
  if (snow > 0.05) for (let i = 0; i < 7; i++) c.blob(0.5 + c.rng() * 0.3, 0.17, 0.32, { p: [(i / 6 - 0.5) * (w + 0.6), 0.02, zf + 0.25 + (i % 2) * 0.1], c: '#f8fbff', l: 'snow', noise: 0.2, seg: 9, cut: -0.2 });
  if (light) lanternP(c, { p: [-w * 0.2 + 0.75, y0 - 0.1, zf + 0.38], s: 0.72, color: '#f3c46a', glow: 2.4 });
  return c.build('cabin');
}
function doorPlain(c, x, z) { c.box(1.16, 2.18, 0.1, { p: [x, 0.28, z - 0.02], c: PAL.woodDark, l: 'wood', bev: 0.02 }); c.box(0.98, 2.04, 0.08, { p: [x, 0.3, z + 0.02], c: '#a5744a', l: 'plank', uv: 0.9, bev: 0.02 }); for (const y of [0.6, 1.8]) c.box(0.9, 0.12, 0.05, { p: [x, y, z + 0.06], c: '#7a5233', l: 'wood' }); c.blob(0.04, 0.04, 0.04, { p: [x + 0.36, 1.25, z + 0.09], c: PAL.gold, seg: 6, ro: 0.4 }); c.box(1.5, 0.16, 0.6, { p: [x, 0, z + 0.3], c: PAL.stone, l: 'flag', bev: 0.03 }); }
export const snowHut = (o = {}) => cabin({ snow: 1, seed: 9, w: 4.2, ...o });
