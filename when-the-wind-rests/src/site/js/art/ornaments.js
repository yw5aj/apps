// 装饰件：信封边、面单条码、火漆、邮戳、退件戳、云水纹、可拉伸木刻框、纸纹、标题字标。
// 能九宫格拉伸的件，返回的 canvas 上带 .slice（像素，四边相同）→ css: border-image: url(...) slice / width。
import { Press, newCanvas, C, ell, rect, rrect, star, arc, poly } from './press.js';

const mk = (w, h, colors, o, k = {}) => new Press(w, h, { scale: o.scale || 1, seed: o.seed || 3, colors, margin: 0, off: 2, rough: 1.1, ...k });
// 印章专用：满是没沾到油墨的白斑
const worn = (p, plate, w, h, n = 60) => { for (let i = 0; i < n; i++) { const x = p.r() * w, y = p.r() * h, r = 0.6 + p.r() ** 3 * 5; p.cut(plate, ell(x, y, r, r * (0.4 + p.r() * 0.6), p.r() * 3)); } };
// 没有纸底、只有油墨的件（邮戳等）：把某块版直接当成不透明的墨输出
const inkOnly = (p, plate, color) => { const src = p.plates[plate]; p.plates.paper.drawImage(src.canvas, 0, 0, p.w, p.h); p.o.paper = color; const keep = p.colors; p.colors = {}; const out = p.print(); p.colors = keep; return out; };
/** 字沿圆弧排 */
const arcText = (p, str, cx, cy, r, mid, o) => { const cs = [...str], st = (o.size * (o.sp || 1.25)) / r * (o.inner ? -1 : 1); cs.forEach((c, i) => { const a = mid + (i - (cs.length - 1) / 2) * st; p.at(cx + Math.cos(a) * r, cy + Math.sin(a) * r, a + (o.inner ? -1.5708 : 1.5708), 1, () => p.text(c, 0, 0, { ...o, rot: 0.02 })); }); };

const O = {
  /** 圆邮戳 {place 上弧, date 中, foot 下弧, color, waves} */
  postmark(o) {
    const W = o.waves === false ? 260 : 440, p = mk(W, 260, { m: C.dian }, o, { rough: 1.6 }), n = { plate: 'm' };
    for (const [r, w] of [[120, 8], [80, 4]]) p.ink(ell(130, 130, r), { w, nib: 0.2, ...n });
    arcText(p, o.place || '大理·有信慢递', 130, 130, 100, -1.5708, { size: (o.place || '').length > 8 ? 22 : 27, ...n }); arcText(p, o.foot || '云南', 130, 130, 100, 1.5708, { size: 24, inner: 1, ...n });
    const ds = String(o.date ?? '慢'), sz = Math.min(40, 146 / [...ds].reduce((a, c) => a + (c.codePointAt(0) > 0x2e80 ? 1.03 : 0.56), 0.01)); p.ink('M56 106L204 106', { w: 4, ...n }); p.ink('M56 154L204 154', { w: 4, ...n }); p.text(ds, 130, 130, { size: sz, gap: 0.02, ...n }); p.text(o.time || '', 130, 172, { size: 18, ...n });
    p.fill('m', star(130, 84 + 6, 8, 3.4));
    if (W > 300) for (let i = 0; i < 6; i++) { const y = 66 + i * 26; p.ink(`M246 ${y} R270 ${y - 11} 294 ${y} 318 ${y + 11} 342 ${y} 366 ${y - 11} 390 ${y} 412 ${y + 9} 430 ${y + 3}`, { w: 6, ...n, taper: [0.05, 0.1] }); }
    worn(p, 'm', W, 260, 90); return inkOnly(p, 'm', o.color || C.dian);
  },
  /** 退件戳：收件人正忙 */
  returned(o) {
    const p = mk(430, 210, { m: C.zhu }, o, { rough: 1.8 }), n = { plate: 'm' }; p.ink(rect(12, 12, 406, 186), { w: 10, ...n }); p.ink(rect(25, 25, 380, 160), { w: 4, ...n });
    p.text(o.text || '收件人正忙', 215, 82, { size: 66, gap: 0.06, bold: 3, ...n }); p.ink('M38 126L392 126', { w: 4, ...n }); p.text(o.sub || '改日再投', 170, 154, { size: 36, gap: 0.24, ...n }); p.text('退', 356, 154, { size: 42, ...n }); p.ink(ell(356, 154, 26, 25), { w: 4, ...n });
    worn(p, 'm', 430, 210, 150); return inkOnly(p, 'm', o.color || C.zhu);
  },
  /** 收到戳 */
  received(o) { const p = mk(260, 180, { m: C.zhu }, o, { rough: 1.8 }), n = { plate: 'm' }; p.ink(rrect(12, 12, 236, 156, 14), { w: 12, ...n }); p.text(o.text || '收到', 130, 88, { size: 104, bold: 4, ...n }); worn(p, 'm', 260, 180, 110); return inkOnly(p, 'm', o.color || C.zhu); },
  /** 方形朱文/白文小印 {text 四字以内} */
  chop(o) { const p = mk(160, 160, { m: C.zhu }, o, { rough: 1.7 }), t = [...(o.text || '有信慢递')], n = { plate: 'm' }; p.fill('m', 'M10 14L80 8 150 13 154 80 148 150 78 154 12 149 7 78Z'); if (t.length <= 1) p.text(t[0] || '信', 80, 80, { size: 124, cut: true, ...n }); else if (t.length === 2) t.forEach((c, i) => p.text(c, 80, 46 + i * 68, { size: 70, cut: true, ...n })); else t.forEach((c, i) => p.text(c, i < 2 ? 115 : 46, 46 + (i % 2) * 68, { size: 68, cut: true, ...n })); p.ink(rect(16, 16, 128, 128), { w: 4, cut: true, ...n }); worn(p, 'm', 160, 160, 60); return inkOnly(p, 'm', o.color || C.zhu); },
  /** 火漆 {text 一个字, color} */
  seal(o) {
    const p = mk(220, 220, { m: o.color || '#b5382a', dk: '#c98a7e' }, o, { rough: 0.8, wood: 0.3 }); let e = 'O'; for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283, r = 92 + (p.r() - 0.4) * 17; e += `${(110 + Math.cos(a) * r).toFixed(0)} ${(110 + Math.sin(a) * r).toFixed(0)} `; }
    p.part(e, { fill: 'm', ink: 7 }); p.fill('dk', `${e}`); p.cut('dk', 'O104 104 180 60 190 110 150 176 100 186 44 150 34 96 60 44 110 28'); p.ink(ell(110, 110, 68), { w: 6 }); p.fill('dk', ell(110, 110, 66)); p.cut('dk', ell(113, 114, 60)); p.ink(ell(110, 110, 58), { w: 3 });
    p.text(o.text || '信', 113, 112, { size: 82, plate: 'dk' }); p.text(o.text || '信', 110, 109, { size: 82 }); p.ink('M36 92 R46 54 86 32', { w: 8, cut: true, plate: 'all' }); p.ink('M186 128 R180 152 164 168', { w: 5, cut: true, plate: 'all' }); return p.print();
  },
  /** 面单条码 {w,h,text} 竖条由 text 决定，同一单号永远一样 */
  barcode(o) { const W = o.w || 420, H = o.h || 110, t = o.text || '0000001', p = mk(W, H, {}, { ...o, seed: 1 }, {}); let x = 8; const s = [...(t + '有信慢递' + t)]; let i = 0; while (x < W - 10) { const c = s[i++ % s.length].codePointAt(0) + i * 7, b = 2 + (c % 4) * 2.2; p.fill('key', rect(x, 6, Math.min(b, W - 8 - x), H - 36)); x += b + 2.4 + (c >> 2) % 3 * 2.2; } p.text(t, W / 2, H - 14, { size: 21, gap: 0.5 }); return inkOnly(p, 'key', C.mo); },
  /** 云纹分隔线 */
  divider_cloud(o) { const W = o.w || 640, p = mk(W, 56, {}, o), m = W / 2; const sw = (x, f, k) => p.bend(([a, b]) => [x + a * f * k, 28 + b * k], () => { p.ink('M-6 12 R-26 14 -34 0 -22 -14 -4 -10 -2 4 -14 6', { w: 6.5 }); p.ink('M-30 -6 R-42 -18 -58 -10 -58 4 -46 8', { w: 6 }); }, k); sw(m - 6, 1, 1.1); sw(m + 6, -1, 1.1); p.fill('key', poly(m, 16, m + 9, 28, m, 40, m - 9, 28)); for (const s of [-1, 1]) { p.ink(`M${m + s * 78} 34 R${m + s * 130} 38 ${m + s * 200} 26 ${m + s * (m - 14)} 29`, { w: 7, taper: [0.03, 0.6] }); p.ink(`M${m + s * 90} 22 R${m + s * 140} 24 ${m + s * 200} 17`, { w: 4 }); } return inkOnly(p, 'key', o.color || C.mo); },
  /** 水纹分隔线（横向可平铺） */
  divider_water(o) { const W = 480, p = mk(W, 48, {}, o); for (let r = 0; r < 3; r++) { let d = `M-40 ${12 + r * 12}R`; for (let i = 1; i <= 14; i++) d += `${-40 + i * 40} ${12 + r * 12 + ((i + r) % 2 ? -7 : 6)} `; p.ink(d, { w: [6, 4.4, 3][r], taper: [0, 0], chip: 0.05 }); } return inkOnly(p, 'key', o.color || C.dian); },
  /** 木刻边框，九宫格。{fill:true 带纸底} */
  frame(o) {
    const S = 300, p = mk(S, S, { m: o.accent || C.zhu }, o); if (o.fill !== false) p.sheet('M4 7L70 3 150 6 230 3 296 6 293 80 297 150 294 230 296 296 220 293 150 297 70 294 5 296 7 220 3 150 6 70Z', 0); p.ink(rect(14, 14, S - 28, S - 28), { w: 10 }); p.ink(rect(27, 27, S - 54, S - 54), { w: 3.4 });
    for (const [x, y, a] of [[14, 14, 0], [S - 14, 14, 1.5708], [S - 14, S - 14, 3.1416], [14, S - 14, -1.5708]]) p.at(x, y, a, 1, () => { const cn = 'M-5 -5L58 -5 58 12 40 20 20 40 12 58 -5 58Z'; if (o.fill === false) { p.cut('key', cn); p.ink(cn, { w: 5 }); } else p.part(cn, { ink: 5 }); p.fill('m', 'M4 4L42 4 34 14 14 34 4 42Z'); p.ink('M8 48 R10 22 24 24 22 34 14 30', { w: 5 }); p.ink('M48 8 R22 10 24 24', { w: 5 }); });
    const c = o.fill === false ? inkOnly(p, 'key', o.color || C.mo) : p.print(); c.slice = Math.round(74 * p.s); return c;
  },
  /** 航空信封斜纹边，九宫格 */
  envelope(o) {
    const S = 336, b = 22, p = mk(S, S, { r: C.zhu, b: C.dian }, o, { off: 1.4 }); p.sheet(rect(3, 3, S - 6, S - 6), 0); p.clip(`M3 3L${S - 3} 3 ${S - 3} ${S - 3} 3 ${S - 3}Z`, () => { const n = S / 28; for (let i = -1; i < n + 1; i++) { const x = i * 28, f = i % 2 ? 'r' : 'b'; for (const y of [3, S - b - 3]) p.fill(f, `M${x + 10} ${y}L${x + 24} ${y} ${x + 14} ${y + b} ${x} ${y + b}Z`); for (const y of [3, S - b - 3]) p.fill(f, `M${y} ${x + 10}L${y} ${x + 24} ${y + b} ${x + 14} ${y + b} ${x}Z`); } for (const x of [3, S - b - 3]) for (const y of [3, S - b - 3]) p.part(rect(x, y, b, b), { fill: 'b', ink: 4 }); });
    p.ink(rect(b + 8, b + 8, S - b * 2 - 16, S - b * 2 - 16), { w: 3 }); p.ink(rect(4, 4, S - 8, S - 8), { w: 4 }); const c = p.print(); c.slice = Math.round(56 * p.s); return c;
  },
  /** 纸纹底图，可平铺 512 */
  paper(o) { const p = mk(512, 512, {}, o, { ground: true, paper: o.color || C.bai, rough: 0 }); return p.print(); },
  title: (o) => title(o), title_v: (o) => title({ ...o, v: true }),
};

// ---------- 《等风停》字标：自己起的稿，一刀一刀刻 ----------
// 每笔 [路径, 宽, 类型] 类型 h横 v竖 p撇(起重收轻) n捺/点(起轻收重) g带钩
const GL = {
  deng: [['M262 40 R224 150 120 262', 84, 'p'], ['M206 168 R330 160 470 138', 58, 'h'], ['M318 176 R352 214 372 272', 74, 'n'], ['M640 20 R606 130 520 236', 84, 'p'], ['M584 142 R720 134 930 98 1040 60', 58, 'w'], ['M700 156 R738 194 762 252', 74, 'n'],
    ['M236 372 R480 362 790 340', 62, 'h'], ['M506 292L510 488', 98, 'v'], ['M60 520 R300 514 640 494 980 462 1120 416', 72, 'w'], ['M110 690 R420 680 760 660 960 640', 62, 'h'], ['M668 562 R676 760 672 884 636 968 520 896', 100, 'g'], ['M286 742 R346 788 392 872', 92, 'n']],
  feng: [['M226 118 R246 420 214 690 40 976', 108, 'p'], ['M180 128 R420 116 776 88', 66, 'h'], ['M752 84 R738 330 752 560 812 800 930 930 1040 936 1096 836 1080 742', 112, 'k'], ['M622 262 R556 470 440 640 296 782', 84, 'p'], ['M318 330 R440 440 560 580 668 756', 92, 'n']],
  ting: [['M276 40 R222 220 140 350 28 470', 104, 'p'], ['M190 310L190 972', 110, 'v'], ['M348 208 R620 198 984 172', 62, 'h'], ['M470 300L486 446', 66, 'v'], ['M470 302 R640 294 812 286', 50, 'h'], ['M806 282L792 440', 70, 'v'], ['M482 432 R640 426 800 420', 48, 'h'], ['M378 500 R372 566 336 640', 74, 'p'], ['M380 528 R660 516 962 496', 60, 'h'], ['M956 488 R944 556 884 622', 74, 'p'], ['M446 680 R640 672 900 656', 60, 'h'], ['M668 672 R676 820 672 896 636 974 536 904', 104, 'g']],
};
const PROF = { h: (t) => (t < 0.12 ? 1.25 - t * 3 : t > 0.86 ? 0.88 + (t - 0.86) * 6 : 0.88), v: (t) => (t < 0.12 ? 1.12 : t > 0.9 ? 1.08 : 0.94), p: (t) => 1.08 * Math.pow(1 - t, 0.62) + 0.05, n: (t) => 0.2 + 1.0 * Math.pow(Math.min(1, t * 1.15), 0.7) * (t > 0.92 ? 0.8 : 1), g: (t) => (t < 0.74 ? 0.95 : Math.max(0.04, 0.95 - (t - 0.74) * 3.7)), k: (t) => (t < 0.5 ? 0.98 : t < 0.78 ? 0.98 + (t - 0.5) * 0.5 : Math.max(0.03, 1.12 - (t - 0.78) * 5)), w: (t) => (t < 0.08 ? 1.2 : Math.max(0.03, 1.0 - Math.pow(Math.max(0, t - 0.45) / 0.55, 1.5))) };
/** 字标 {v 竖排, light 反白(放在暗画面上), seal:false 去掉小印, color} */
function title(o = {}) {
  const v = o.v, W = v ? 620 : 1560, H = v ? 1500 : 640, light = o.light;
  const p = new Press(W, H, { scale: o.scale || 1, seed: 8, colors: { m: light ? '#7fa3bd' : '#9db7c6', zhu: C.zhu }, margin: light ? 0 : 15, off: 0, rough: 1.5, keyColor: o.color || C.mo });
  const at = v ? [[128, 84, 0.42], [92, 540, 0.46], [138, 1024, 0.42]] : [[92, 96, 0.44], [560, 62, 0.5], [1064, 96, 0.44]];
  const draw = (plate, dx, dy, m) => ['deng', 'feng', 'ting'].forEach((g, i) => { const [x, y, k] = at[i]; p.at(x + dx, y + dy, 0, k, () => { for (const [d, w, t] of GL[g]) p.ink(d, { w: w * 1.12, prof: PROF[t], plate, nib: 0.18, chip: 0.16, margin: m, taper: [0, 0.01], ang: -0.5 }); }); });
  // 风：从左到右穿过三个字，到「停」前面就没了
  const wind = v ? [['M20 520 R160 470 330 520 520 480 600 380', 12], ['M10 760 R140 720 330 770 540 720 604 640', 9], ['M30 980 R180 940 360 990 560 940', 11]] : [['M12 300 R230 250 470 330 760 270 1010 250 1090 300 1050 340 1010 316', 13], ['M30 452 R270 410 520 480 800 420 1020 430', 9], ['M120 560 R380 520 640 592 900 548 1000 520', 12], ['M330 60 R520 20 760 60 980 30', 9]];
  for (const [d, w] of wind) p.ink(d, { w, plate: 'm', taper: [0.4, 0.4], margin: light ? 0 : 9 });
  if (!light) draw('m', 9, 11, 13); draw('key', 0, 0, light ? 0 : 12);
  // 刀口：顺风的白线，越靠「停」越少
  const cuts = v ? [[60, 380, 9], [500, 940, 12]] : [[70, 560, 8], [560, 1040, 13]];
  for (const [a, b, n] of cuts) for (let i = 0; i < n; i++) { const u = a + (b - a) * p.r(), l = 50 + p.r() * 90; const [x, y] = v ? [90 + p.r() * 380, u] : [u, 110 + p.r() * 420]; p.ink(`M${x} ${y} Q${x + l * 0.5} ${y - 7} ${x + l} ${y - 3}`, { w: 4.4, cut: true, taper: [0.5, 0.5] }); }
  // 「停」头上那一点：风卷到这儿，收成一个朱红的旋儿
  const [tx, ty, tk] = at[2]; p.at(tx + 660 * tk, ty + 52 * tk, 0, v ? 0.6 : 0.64, () => { const d = 'M128 44 R70 58 -10 58 -70 36 -86 -14 -48 -56 6 -52 34 -14 14 22 -22 16 -26 -10'; p.ink(d, { w: 46, taper: [0.35, 0.12], min: 0.1, plate: 'zhu', margin: light ? 0 : 12, chip: 0 }); if (!light) p.ink('M100 46 R50 54 0 50', { w: 6, cut: true, plate: 'zhu', taper: [0.4, 0.4] }); });
  if (o.seal !== false) { const [sx, sy] = v ? [520, 1330] : [1492, 470]; p.at(sx, sy, 0.03, 1, () => { p.part(rect(-31, -62, 62, 124), { fill: 'zhu', ink: 0, margin: light ? 0 : 10 }); [...'大理'].forEach((c, i) => p.text(c, 0, -29 + i * 57, { size: 52, cut: true, plate: 'zhu' })); }); }
  if (!light) return p.print();
  // 反白：墨版直接印成纸色，套色保留
  p.colors = { m: '#7fa3bd', zhu: C.zhu, key: C.mo }; return printLight(p);
}
function printLight(p) { const K = p.plates.key, Z = p.plates.zhu, M = p.plates.m, w = p.w, h = p.h; const layer = (x, c) => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, p.W, p.H); return x.canvas; }; Z.save(); const out = newCanvas(p.W, p.H), g = out.getContext('2d'); g.globalAlpha = 0.75; g.drawImage(layer(M, '#a9c3d2'), 0, 0); g.globalAlpha = 1; g.drawImage(layer(K, C.bai), 0, 0); g.drawImage(layer(Z, C.zhu), 0, 0); return out; }

export const ORNAMENT_IDS = Object.keys(O);
export function drawOrnament(name, o = {}) { return O[name] ? O[name](o) : null; }
