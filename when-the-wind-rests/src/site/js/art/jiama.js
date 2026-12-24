// 甲马（纸马）：单色墨 + 一个套色，印在色纸上。构图学云南民间纸马——满、拙、正面大脸、阴阳刻相间。
import { Press, C, ell, rrect, rect, poly, star, arc } from './press.js';

const W = 480, H = 720;
const PAPER = { hong: '#e6ab98', huang: '#e9cd84', lv: '#b7c79b', bai: '#ede3cc', lan: '#afc2c9', zi: '#cdb4c4', cheng: '#e8b57c' };

// ---------- 零件 ----------
const cloud = (p, x, y, s = 1, o = {}) => p.at(x, y, o.rot || 0, s * (o.flip ? -1 : 1), () => {
  p.part('M-60 20 R-80 4 -62 -14 -44 -12 -40 -36 -12 -42 4 -26 20 -40 46 -34 48 -12 70 -14 82 6 64 20 0 26 -60 20Z', { fill: o.fill === undefined ? 'tint' : o.fill, ink: 5.5, margin: 0 });
  p.ink('M-46 8 R-30 -10 -14 0 -20 12 -30 8', { w: 4.4 }); p.ink('M-6 10 R6 -18 28 -12 30 4 16 8 14 -2', { w: 4.4 }); p.ink('M40 10 R52 -6 64 4', { w: 4 }); p.ink('M-60 20 R-100 26 -120 14', { w: 5, taper: [0, 0.8] });
}, s);
const waves = (p, y0, y1, o = {}) => { let k = 0; for (let y = y0; y < y1; y += 30, k++) { const d0 = k % 2 * 30; for (let x = 20 - d0; x < 470; x += 60) { p.part(`M${x} ${y + 34} R${x + 4} ${y + 4} ${x + 30} ${y - 6} ${x + 56} ${y + 4} ${x + 60} ${y + 34}Z`, { fill: (k + ((x / 60) | 0)) % 2 ? 'tint' : [], ink: 5, margin: 0 }); p.ink(arc(x + 30, y + 32, 19, 3.3, 6.1, 24), { w: 4 }); p.ink(arc(x + 30, y + 34, 9, 3.3, 6.1, 13), { w: 3.6 }); } } };
const crest = (p, x, y, s = 1, f = 1) => p.at(x, y, 0, s * f, () => { p.part('M-60 40 R-50 -20 0 -50 40 -40 56 -16 40 -6 R22 -20 8 -8 14 14 40 40Z', { fill: 'tint', ink: 6, margin: 0 }); p.ink('M-40 36 R-30 -6 6 -30', { w: 4.4 }); p.ink('M-20 38 R-14 6 2 -10', { w: 4 }); for (const [a, b] of [[50, -32], [66, -20], [62, -2]]) p.part(ell(a, b, 5), { ink: 3.4, margin: 0 }); }, s);
const peak = (p, x, y, w, h, o = {}) => { const d = `M${x - w} ${y} L${x - w * 0.5} ${y - h * 0.56} ${x - w * 0.34} ${y - h * 0.5} ${x} ${y - h} ${x + w * 0.3} ${y - h * 0.58} ${x + w * 0.46} ${y - h * 0.62} ${x + w} ${y}Z`; p.part(d, { fill: o.fill === undefined ? 'tint' : o.fill, ink: 7, margin: 0 }); p.part(`M${x} ${y - h} L${x - w * 0.22} ${y - h * 0.66} ${x - w * 0.08} ${y - h * 0.72} ${x + 2} ${y - h * 0.58} ${x + w * 0.12} ${y - h * 0.72} ${x + w * 0.22} ${y - h * 0.68}Z`, { ink: 5, margin: 0 }); p.clip(d, () => { p.blend(`M${x + 2} ${y - h * 0.6}L${x + w * 0.1} ${y}`, `M${x + w * 0.3} ${y - h * 0.56}L${x + w * 0.9} ${y}`, 6, { w: 6, vary: 0.3 }); p.blend(`M${x - w * 0.36} ${y - h * 0.48}L${x - w * 0.6} ${y}`, `M${x - w * 0.1} ${y - h * 0.66}L${x - w * 0.1} ${y}`, 3, { w: 4.4, vary: 0.4 }); }); };
const flame = (p, x, y, s, f = 'tint') => p.at(x, y, 0, s, () => { p.part('M0 -50 R16 -22 10 -8 24 -20 R30 10 14 26 -14 26 -28 8 -18 -20 -8 -10 0 -50Z', { fill: f, ink: 5 / Math.max(0.7, s), margin: 0 }); p.ink('M0 -20 R8 4 0 20', { w: 4 }); });
const camel = (p, x, y, r) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + x; p.part(ell(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.5, r * 0.4, a), { fill: 'tint', ink: 4.4, margin: 0 }); } p.part(ell(x, y, r * 0.36), { ink: 4.4, margin: 0 }); for (let i = 0; i < 6; i++) p.fill('key', ell(x + Math.cos(i * 1.05) * r * 0.2, y + Math.sin(i * 1.05) * r * 0.2, 2.2)); };
const leaf = (p, x, y, a, s, f = 'key') => p.at(x, y, a, s, () => { p.part('M0 0 R14 -18 44 -20 64 0 44 16 14 14 0 0Z', { fill: f, ink: 4, margin: 0 }); if (f === 'key') { p.white('M6 0L56 -1', 4); for (const i of [18, 32, 44]) { p.white(`M${i} 0L${i + 9} -11`, 3); p.white(`M${i} 0L${i + 9} 10`, 3); } } else p.ink('M6 0L56 -1', { w: 3.4 }); });
const letter = (p, x, y, s, a) => p.at(x, y, a, s, () => { p.part(rrect(-34, -22, 68, 44, 2), { ink: 5, margin: 0 }); p.ink('M-32 -20L0 6 32 -20', { w: 4.4 }); p.fill('tint', ell(0, 4, 7)); });

/** 脸：杏眼、直鼻、小口。民间纸马的神气全在眉眼 */
const gface = (p, o = {}) => {
  p.part('M-48 -30 R-50 -66 0 -72 50 -66 48 -30 50 10 34 46 0 60 -34 46 -50 10 -48 -30Z', { ink: 6, margin: 0, fill: o.fill || [] }); for (const s of [-1, 1]) { p.part(`M${s * 48} -20 R${s * 64} -26 ${s * 64} 4 ${s * 50} 22 ${s * 48} 10Z`, { ink: 4.6, margin: 0 }); }
  const e = o.eye || 'open'; for (const s of [-1, 1]) {
    if (!o.lady) p.ink(`M${s * 6} -22 R${s * 22} -36 ${s * 42} -26`, { w: 8, taper: [0.1, 0.6] }); else p.ink(`M${s * 8} -24 R${s * 24} -34 ${s * 38} -26`, { w: 4.4 });
    if (e === 'open') { p.part(`M${s * 7} -6 R${s * 22} -19 ${s * 40} -8 ${s * 24} 3 ${s * 7} -6Z`, { ink: 4.4, margin: 0 }); p.fill('key', ell(s * 23, -8, 6, 6.6)); } else p.ink(`M${s * 8} -8 R${s * 23} ${e === 'happy' ? -18 : 2} ${s * 40} -8`, { w: 6 });
    if (o.cheek !== 0) p.fill('tint', ell(s * 30, 16, 11, 9));
  }
  p.ink('M-4 -16 R-6 6 -10 14 -2 20 8 16', { w: 4.6 }); if (o.mouth === 'blow') p.part(ell(0, 36, 8, 9), { fill: 'key', ink: 4, margin: 0 }); else { p.fill('tint', 'M-13 32 R0 24 13 32 0 44 -13 32Z'); p.ink('M-13 32 R0 36 13 32', { w: 4.4 }); }
};
const beard = (p, l = 90, o = {}) => { for (const [x0, x1, w] of [[-30, -46, 12], [-10, -16, 14], [10, 14, 14], [30, 46, 12]]) p.ink(`M${x0} 40 R${(x0 + x1) / 2 + (o.sway || 0) * 0.4} ${40 + l * 0.5} ${x1 + (o.sway || 0)} ${40 + l}`, { w, taper: [0.05, 0.7] }); p.ink('M-3 26 R-20 26 -34 44', { w: 7, taper: [0.1, 0.7] }); p.ink('M3 26 R20 26 34 44', { w: 7, taper: [0.1, 0.7] }); };
const HAT = {
  guan: (p) => { p.part('M-52 -40 L-46 -92 R0 -112 46 -92 L52 -40 R0 -58 -52 -40Z', { fill: 'key', ink: 5, margin: 0 }); p.white('M-40 -62 R0 -78 40 -62', 5); for (const s of [-1, 1]) { p.part(`M${s * 46} -62 L${s * 116} -78 ${s * 118} -58 ${s * 48} -48Z`, { fill: 'key', ink: 4, margin: 0 }); } p.part(ell(0, -80, 11), { fill: 'tint', ink: 4, margin: 0 }); },
  crown: (p) => { p.part('M-54 -44 L-62 -112 -34 -86 -18 -124 0 -92 18 -124 34 -86 62 -112 54 -44 R0 -62 -54 -44Z', { fill: 'tint', ink: 6, margin: 0 }); for (const x of [-36, 0, 36]) p.part(ell(x, -68, 7), { ink: 4, margin: 0 }); },
  mian: (p) => { p.part('M-50 -40 L-44 -86 44 -86 50 -40 R0 -56 -50 -40Z', { fill: 'key', ink: 5, margin: 0 }); p.part('M-82 -104 L82 -104 74 -84 -74 -84Z', { fill: 'tint', ink: 5.5, margin: 0 }); for (const x of [-68, -54, 54, 68]) for (let i = 0; i < 5; i++) p.fill('key', ell(x, -76 + i * 10, 3.6)); },
  helm: (p) => { p.part('M-56 -34 R-56 -92 0 -112 56 -92 56 -34 R30 -54 0 -46 -30 -54 -56 -34Z', { fill: 'key', ink: 5, margin: 0 }); p.part('M-7 -108L0 -160 7 -108Z', { fill: 'tint', ink: 5, margin: 0 }); p.white('M-44 -60 R0 -88 44 -60', 6); p.part(ell(0, -76, 9), { fill: 'tint', ink: 4, margin: 0 }); for (const s of [-1, 1]) flame(p, s * 34, -112, 0.5); },
  bun: (p) => { p.part('M-54 -20 R-66 -84 0 -92 66 -84 54 -20 R40 -54 0 -56 -40 -54 -54 -20Z', { fill: 'key', ink: 5, margin: 0 }); p.part(ell(0, -106, 28, 24), { fill: 'key', ink: 5, margin: 0 }); p.blend('M-10 -84 R-46 -76 -50 -34', 'M10 -84 R46 -76 50 -34', 7, { cut: true, w: 4 }); p.white('M-16 -112 R0 -122 14 -112', 4); },
  leaf: (p) => { for (let i = 0; i < 9; i++) leaf(p, -48 + i * 12, -44 - Math.sin(i / 8 * 3.14) * 18, -2.6 + i * 0.27, 0.9, i % 2 ? 'tint' : 'key'); },
};
/** 正面神像。(x,y)=胸口。o:{hat,lady,beard,fill,hold(p),face,sit} */
function god(p, x, y, s, o = {}) {
  p.at(x, y, 0, s, () => {
    if (o.back) o.back(p);
    p.part('M-50 -40 R-110 -20 -146 60 -156 128 L-112 150 R-116 200 -130 252 L130 252 R116 200 112 150 L156 128 R146 60 110 -20 50 -40Z', { fill: o.fill || [], ink: 7.5, margin: 0 });
    p.part('M-112 150 R-60 120 -36 70 L-60 20 R-80 80 -112 150Z', { fill: 'key', ink: 4, margin: 0 }); p.part('M112 150 R60 120 36 70 L60 20 R80 80 112 150Z', { fill: 'key', ink: 4, margin: 0 });   // 袖里的黑
    p.white('M-100 142 R-66 116 -48 76', 4); p.white('M100 142 R66 116 48 76', 4);
    p.blend('M-72 -14 R-110 30 -140 116', 'M-52 0 R-80 50 -122 136', 4, { w: 5 }); p.blend('M72 -14 R110 30 140 116', 'M52 0 R80 50 122 136', 4, { w: 5 });
    p.part('M-20 96 L20 96 26 252 -26 252Z', { fill: 'tint', ink: 5.5, margin: 0 }); for (let i = 0; i < 4; i++) p.ink(`M-18 ${126 + i * 32}L0 ${114 + i * 32} 18 ${126 + i * 32}`, { w: 5 });
    p.blend('M-40 110 R-46 180 -62 250', 'M-96 160 R-100 200 -114 250', 5, { w: 5.4, vary: 0.15 }); p.blend('M40 110 R46 180 62 250', 'M96 160 R100 200 114 250', 5, { w: 5.4, vary: 0.15 });
    p.ink('M-130 236L130 236', { w: 7 }); p.ink('M-30 -36L0 14 30 -36', { w: 9 }); p.ink('M-44 -36L0 34 44 -36', { w: 4.4 }); p.part('M-62 78 R0 100 62 78 L60 104 R0 124 -60 104Z', { fill: 'tint', ink: 5.5, margin: 0 });
    p.at(0, -98, 0, 1, () => { gface(p, { lady: o.lady, ...(o.face || {}) }); if (o.hat) HAT[o.hat](p); if (o.beard) beard(p, o.beard, { sway: o.sway }); });
    const hands = () => p.part('M-28 46 R-6 34 0 40 6 34 28 46 32 66 14 78 -14 78 -32 66Z', { ink: 5, margin: 0 });
    if (o.hold) o.hold(p, hands); else { p.part('M-12 -6 L12 -6 15 62 -15 62Z', { ink: 5, margin: 0 }); hands(); }
  });
}
/** 奔马（朝右）。(x,y)=马背中心 */
function horse(p, x, y, s, o = {}) {
  p.at(x, y, o.rot || 0, (o.flip ? -1 : 1) * s, () => {
    const f = o.fill === undefined ? 'key' : o.fill, dark = f === 'key';
    p.ink('M-124 -20 R-180 -50 -200 -10 -240 -30', { w: 34, taper: [0, 0.8] }); p.ink('M-124 -20 R-180 -20 -196 24 -230 30', { w: 26, taper: [0, 0.8] });
    if (!o.stand) { p.part('M60 20 L116 60 170 52 180 66 116 84 40 46Z', { fill: 'tint', ink: 5.5, margin: 0 }); p.part('M-100 10 L-120 70 -176 100 -180 84 -146 60 -134 0Z', { fill: 'tint', ink: 5.5, margin: 0 }); }
    else { p.part('M52 20 L56 128 36 128 26 24Z', { fill: 'tint', ink: 5.5, margin: 0 }); p.part('M-70 20 L-64 128 -84 128 -100 20Z', { fill: 'tint', ink: 5.5, margin: 0 }); }
    const legs = o.stand ? 'L106 40 100 132 78 132 76 50 R20 46 -40 36 -76 40 L-104 74 -96 132 -118 132 -130 70 -140 20' : 'L112 20 L176 6 190 18 124 48 96 50 72 36 R10 40 -40 28 L-60 50 -50 116 -68 122 -92 60 -110 36';
    const d = `M-140 0 R-130 -44 -90 -58 -20 -44 40 -56 L72 -112 R86 -152 122 -172 L122 -196 138 -174 R164 -156 184 -120 190 -100 L176 -84 148 -92 R124 -84 118 -50 112 0 ${legs} R-136 20 -140 0Z`;
    p.part(d, { fill: f, ink: 7, margin: 0 });
    const L = (q, w = 5) => p.ink(q, dark ? { w, cut: true } : { w });
    L('M-120 -10 R-100 -44 -60 -40', 6); L('M-112 10 R-90 -10 -66 0 -60 26', 5); L('M90 -40 R76 -10 88 24', 6); L('M100 -90 R92 -60 100 -34', 5); L('M-20 26 R20 20 60 24', 5); p.blend('M-90 -46 R-84 -10 -92 20', 'M-60 -44 R-52 -10 -60 20', 3, dark ? { cut: true, w: 5 } : { w: 5 });
    p.part(ell(142, -138, 8, 7), { ink: 4, margin: 0 }); p.fill('key', ell(144, -138, 3.4)); L('M176 -100L166 -96', 5); L('M172 -84 R160 -92 150 -92', 4); p.ink('M126 -166 R150 -130 156 -92', { w: 7, plate: 'tint', cut: false }); if (dark) p.ink('M126 -166 R150 -130 156 -92', { w: 7, cut: true });
    for (let i = 0; i < 8; i++) { const t = i / 7; p.ink(`M${118 - t * 62} ${-168 + t * 96} R${92 - t * 62} ${-176 + t * 96} ${70 - t * 66} ${-150 + t * 96}`, { w: 15, taper: [0, 0.75], plate: 'key' }); }
    if (o.saddle !== 0) { p.part('M-44 -54 R-4 -36 30 -58 L36 0 R0 14 -44 0Z', { fill: 'tint', ink: 6, margin: 0 }); p.ink('M-36 -34 R0 -20 28 -38', { w: 4.4 }); for (let i = 0; i < 5; i++) p.part(ell(-34 + i * 15, 0, 5), { ink: 3.6, margin: 0 }); if (o.load) o.load(p); }
  }, s);
}
/** 小人（剪影感） */
function mini(p, x, y, s, o = {}) { p.at(x, y, o.rot || 0, s, () => { p.ink('M-10 60L-18 104', { w: 13, taper: [0, 0] }); p.ink('M12 60L22 102', { w: 13, taper: [0, 0] }); p.ink(o.up ? 'M-16 10L-52 -26' : 'M-16 10L-44 40', { w: 12, taper: [0, 0.2] }); p.ink(o.up || o.wave ? 'M16 10L54 -30' : 'M16 10L44 40', { w: 12, taper: [0, 0.2] }); p.part('M-20 -2 L20 -2 30 70 -30 70Z', { fill: o.fill || 'tint', ink: 5.5, margin: 0 }); p.ink('M-24 46L24 46', { w: 4.4 }); p.part(ell(0, -26, 24, 24), { ink: 5.5, margin: 0 }); p.part('M-26 -26 R-24 -56 0 -56 24 -56 26 -26 R0 -42 -26 -26Z', { fill: 'key', ink: 3, margin: 0 }); p.fill('key', ell(-8, -22, 3)); p.fill('key', ell(8, -22, 3)); p.ink('M-7 -11 R0 -7 7 -11', { w: 3.4 }); }); }

const D = {   // id: [名, 纸色, 套色, 画]
  // 第一张印的就是它：一匹小马，四条腿都在跑，跑得不太齐；第三条腿错版了（剧本点名，别改成别的）
  kailu: ['开路', 'huang', '#b8402c', (p) => {
    for (const s of [-1, 1]) for (const [x, y, k] of [[196, 600, 1.15], [150, 556, 0.8], [206, 520, 0.7]]) p.part(`M${240 + s * x - 44 * k} ${y + 34} L${240 + s * x - 22 * k} ${y - 26 * k} ${240 + s * x + 14 * k} ${y - 40 * k} ${240 + s * x + 46 * k} ${y + 34}Z`, { fill: s > 0 ? 'key' : [], ink: 6, margin: 0 });
    p.part('M120 690 R250 650 170 606 250 566 300 540 L350 540 R330 580 280 606 330 650 370 690Z', { ink: 6.5, margin: 0 }); for (const [x, y] of [[236, 668], [226, 634], [232, 604], [282, 572]]) p.part(ell(x, y, 12, 6), { fill: 'tint', ink: 4, margin: 0 });
    for (let i = 0; i < 5; i++) p.ink(`M${34 + (i % 2) * 14} ${330 + i * 30} Q${70} ${322 + i * 30} ${104 + (i % 2) * 22} ${332 + i * 30}`, { w: 8 });
    horse(p, 226, 412, 0.92, { rot: -0.09, load: (q) => { q.part('M-30 -40 L26 -46 28 -4 -28 2Z', { ink: 5.5, margin: 0 }); q.ink('M-30 -40 L0 -20 26 -46', { w: 5 }); q.ink('M-2 -48L-6 -168', { w: 8, taper: [0, 0] }); q.part('M-6 -166 R-46 -182 -92 -156 L-78 -134 -96 -110 R-52 -124 -6 -112Z', { fill: 'tint', ink: 6, margin: 0 }); q.text('信', -46, -140, { size: 36 }); } });
    p.at(226, 412, -0.09, 0.92, () => { p.part('M-86 22 L-108 84 -162 116 -166 98 -132 72 -120 12Z', { fill: 'tint', ink: 0, margin: 0 }); p.ink('M-92 34 L-112 90 -164 118', { w: 5 }); });   // 错版的第三条腿
    cloud(p, 92, 196, 0.72); cloud(p, 396, 186, 0.66, { flip: 1 }); cloud(p, 60, 268, 0.4);
  }],
  zhuihun: ['追魂马', 'hong', '#2f5f8a', (p) => {
    for (const [x, y, k, f] of [[110, 210, 0.8, 0], [380, 250, 0.7, 1], [80, 610, 0.8, 1], [390, 620, 0.9, 0], [240, 640, 0.8, 0]]) cloud(p, x, y, k, { flip: f });
    for (let i = 0; i < 6; i++) p.ink(`M40 ${380 + i * 26} Q${90} ${372 + i * 26} ${120 + (i % 2) * 30} ${384 + i * 26}`, { w: 8 });
    horse(p, 236, 440, 1.02, { rot: -0.12, load: (q) => { q.ink('M-10 -56L-16 -210', { w: 9, taper: [0, 0] }); q.part('M-16 -208 R-60 -226 -110 -196 L-96 -170 -116 -142 R-70 -160 -16 -146Z', { fill: 'tint', ink: 6, margin: 0 }); q.text('急', -58, -180, { size: 42 }); letter(q, 20, -84, 1.1, -0.15); } });
    mini(p, 392, 160, 0.62, { up: 1, fill: [] });
  }],
  fengbo: ['风伯', 'lan', '#c4472f', (p) => {
    god(p, 200, 380, 0.92, { hat: 'bun', beard: 110, sway: 40, face: { mouth: 'blow' }, hold: (q) => { q.part('M20 60 R110 0 170 40 190 120 130 190 40 170 10 120Z', { fill: 'tint', ink: 7.5, margin: 0 }); q.blend('M30 70 R100 40 160 70', 'M30 150 R100 180 160 150', 6, { w: 5 }); q.part('M168 46 R196 20 216 26 L212 62 186 74Z', { fill: 'key', ink: 5, margin: 0 }); q.part(ell(30, 78, 20, 16), { ink: 5, margin: 0 }); q.part(ell(150, 140, 20, 16), { ink: 5, margin: 0 }); } });
    for (const [y, l, w] of [[214, 1, 13], [262, 1.1, 10], [310, 1, 13], [360, 0.9, 10]]) p.ink(`M${280} ${y + 60} R${340} ${y + 10} ${390 * l * 0.98} ${y} ${420} ${y - 34} ${390} ${y - 50} ${372} ${y - 34} ${386} ${y - 24}`, { w, taper: [0.3, 0.3] });
    for (const [x, y, a] of [[330, 170, 0.6], [80, 200, -0.5], [420, 420, 1.2], [380, 560, 0.4]]) leaf(p, x, y, a, 0.8, 'tint'); cloud(p, 110, 650, 0.9); cloud(p, 270, 664, 0.8, { flip: 1 }); cloud(p, 400, 640, 0.8);
  }],
  huashen: ['花神', 'bai', '#c8402f', (p) => {
    for (const [x, y, r] of [[84, 200, 34], [396, 200, 34], [70, 330, 28], [410, 330, 28], [80, 450, 34], [402, 450, 34], [78, 620, 40], [402, 620, 40], [170, 650, 30], [310, 650, 30], [240, 660, 34]]) { for (const a of [0.6, 2.4, 4.2]) leaf(p, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, a, r / 46); camel(p, x, y, r); }
    god(p, 240, 370, 0.94, { lady: 1, hat: 'bun', hold: (q, hands) => { q.ink('M0 70 R6 30 30 0', { w: 7, taper: [0, 0.2] }); leaf(q, 6, 34, -2.6, 0.8); leaf(q, 30, 10, 0.5, 0.7); camel(q, 34, -6, 30); hands(); } });
    p.at(240, 206, 0, 1, () => { for (const [x, y, r] of [[-44, 18, 18], [-22, 4, 20], [22, 4, 20], [44, 18, 18], [0, -4, 24]]) camel(p, x, y, r); });
  }],
  xueshan: ['雪山太子', 'lan', '#f4efe2', (p) => {
    for (let i = 0; i < 26; i++) { const x = 50 + p.r() * 380, y = 130 + p.r() * 220; p.at(x, y, p.r(), 0.5 + p.r() * 0.6, () => { for (let k = 0; k < 3; k++) p.ink(`M${Math.cos(k * 1.047) * -13} ${Math.sin(k * 1.047) * -13}L${Math.cos(k * 1.047) * 13} ${Math.sin(k * 1.047) * 13}`, { w: 5 }); }); }
    peak(p, 100, 560, 110, 260); peak(p, 386, 560, 120, 280); peak(p, 240, 600, 190, 440);
    p.at(240, 420, 0, 1.15, () => { gface(p, { eye: 'closed', cheek: 0, fill: 'tint' }); }); p.at(240, 330, 0, 1.1, () => { p.part('M-58 8 L-66 -40 -34 -20 0 -70 34 -20 66 -40 58 8 R0 -14 -58 8Z', { ink: 6, margin: 0 }); }); for (const [x, l] of [[190, 50], [214, 74], [240, 90], [266, 74], [290, 50]]) p.part(`M${x - 11} 478L${x + 11} 478 ${x} ${478 + l}Z`, { ink: 5, margin: 0 });
    for (const [x, y, s] of [[80, 640, 1], [140, 668, 0.8], [400, 640, 1], [340, 668, 0.8], [240, 664, 0.9]]) p.at(x, y, 0, s, () => { for (let i = 0; i < 4; i++) p.part(`M0 ${-90 + i * 24} L${18 + i * 9} ${-52 + i * 24} L${-18 - i * 9} ${-52 + i * 24}Z`, { fill: 'key', ink: 4, margin: 0 }), p.white(`M${-10 - i * 6} ${-58 + i * 24}L0 ${-80 + i * 24}`, 5); p.ink('M0 20L0 36', { w: 12, taper: [0, 0] }); });
  }],
  yuegong: ['月宫', 'zi', '#e3b04a', (p) => {
    p.part(ell(240, 340, 186), { fill: 'tint', ink: 8, margin: 0 }); p.part(ell(240, 340, 164), { ink: 5, margin: 0 });
    p.clip(ell(240, 340, 162), () => {
      p.part('M150 300 L330 300 330 420 150 420Z', { ink: 6, margin: 0 }); p.part('M120 304 R160 280 176 240 L304 240 R320 280 360 304Z', { fill: 'key', ink: 6, margin: 0 }); p.blend('M190 248L160 296', 'M290 248L320 296', 9, { cut: true, w: 5 }); p.part('M176 242 R196 226 206 200 L274 200 R284 226 304 242Z', { fill: 'key', ink: 5, margin: 0 }); p.part(rrect(214, 330, 52, 90, 2), { fill: 'key', ink: 5, margin: 0 }); p.white('M240 336L240 416', 4); for (const x of [180, 300]) { p.part(rrect(x - 20, 330, 40, 44, 1), { fill: 'tint', ink: 5, margin: 0 }); p.ink(`M${x} 330L${x} 374`, { w: 4 }); p.ink(`M${x - 20} 352L${x + 20} 352`, { w: 4 }); }
      p.ink('M376 470 R350 380 372 300 340 240', { w: 18, taper: [0, 0.5] }); for (let i = 0; i < 18; i++) leaf(p, 350 + p.r() * 50 - 30, 210 + p.r() * 90, p.r() * 6, 0.5); for (let i = 0; i < 12; i++) p.fill('tint', ell(330 + p.r() * 70, 220 + p.r() * 90, 5)); p.fill('key', 'M70 440L420 430 420 540 70 540Z'); for (let i = 0; i < 6; i++) p.white(`M${90 + i * 20} ${452 + i * 9}L${370 - i * 24} ${450 + i * 9}`, 5);
    });
    // 玉兔捣药
    p.at(180, 560, 0, 1.05, () => { p.part('M-30 60 R-60 20 -30 -20 -10 -40 20 -34 34 0 50 40 30 64Z', { ink: 6.5, margin: 0 }); p.part('M-6 -30 R-26 -100 -10 -110 4 -70 6 -36 R14 -100 30 -104 30 -60 20 -30Z', { ink: 5.5, margin: 0 }); p.part(ell(8, -26, 25, 22), { ink: 6, margin: 0 }); p.fill('key', ell(16, -30, 4)); p.fill('tint', ell(6, -18, 7, 5)); p.ink('M-16 30 R0 10 24 14', { w: 5 }); }); p.at(262, 590, 0, 1.05, () => { p.part('M-34 -10L34 -10 24 40 -24 40Z', { fill: 'tint', ink: 6.5, margin: 0 }); p.ink('M-34 6L30 6', { w: 5 }); p.at(-6, -20, -0.35, 1, () => p.part('M-9 -80L9 -80 6 -20 13 14 -13 14 -6 -20Z', { fill: 'key', ink: 4, margin: 0 })); });
    cloud(p, 90, 650, 0.8); cloud(p, 380, 640, 0.9, { flip: 1 }); cloud(p, 86, 170, 0.6); cloud(p, 400, 168, 0.6, { flip: 1 });
  }],
  benzhu: ['本主之神', 'huang', '#b8402c', (p) => {
    p.part('M96 200 R240 130 384 200 L384 560 96 560Z', { ink: 6, margin: 0 }); p.hatch('M96 200 R240 130 384 200 L384 560 96 560Z', { ang: 0.785, gap: 26, w: 4, brk: 0 }); p.hatch('M96 200 R240 130 384 200 L384 560 96 560Z', { ang: -0.785, gap: 26, w: 4, brk: 0 });
    for (const s of [-1, 1]) { p.at(240 + s * 168, 330, 0, 1, () => { p.part('M-24 -160L24 -160 24 200 -24 200Z', { fill: 'tint', ink: 6, margin: 0 }); p.text(s < 0 ? '风调雨顺' : '四季平安', 0, -150, { size: 40, v: true, gap: 0.8, cut: true, plate: 'tint' }); }); }
    god(p, 240, 350, 0.95, { hat: 'mian', beard: 70, fill: [] });
    for (const s of [-1, 1]) mini(p, 240 + s * 164, 580, 0.86, { fill: 'tint' });
    p.part('M180 600 L300 600 310 640 290 676 190 676 170 640Z', { fill: 'key', ink: 5, margin: 0 }); p.white('M186 620L294 620', 5); p.text('敬', 240, 646, { size: 34, cut: true }); for (const x of [214, 240, 266]) { p.ink(`M${x} 600L${x} 560`, { w: 6, taper: [0, 0] }); p.fill('tint', ell(x, 556, 6)); }
  }],
  zaojun: ['灶君', 'cheng', '#b53a29', (p) => {
    god(p, 160, 290, 0.66, { hat: 'guan', beard: 50 }); god(p, 324, 290, 0.66, { lady: 1, hat: 'bun', fill: [] });
    p.part('M70 470 L410 470 420 684 60 684Z', { fill: 'key', ink: 7, margin: 0 }); for (let r = 0; r < 5; r++) { p.white(`M66 ${510 + r * 38}L414 ${510 + r * 38}`, 4, { taper: [0, 0] }); for (let i = 0; i < 6; i++) p.white(`M${100 + i * 56 + (r % 2) * 28} ${474 + r * 38}L${100 + i * 56 + (r % 2) * 28} ${508 + r * 38}`, 4, { taper: [0, 0] }); }
    p.part('M180 684 L180 590 R240 530 300 590 L300 684Z', { ink: 7, margin: 0 }); for (const [x, s] of [[210, 0.9], [240, 1.3], [270, 0.9]]) flame(p, x, 650, s); 
    for (const x of [140, 340]) { p.part(`M${x - 62} 462 L${x + 62} 462 R${x + 50} 496 ${x} 500 ${x - 50} 496 ${x - 62} 462Z`, { fill: 'tint', ink: 6, margin: 0 }); p.part(ell(x, 460, 66, 13), { ink: 6, margin: 0 }); } for (const x of [110, 140, 170]) p.ink(`M${x} 444 R${x - 12} 424 ${x + 4} 408 ${x - 6} 390`, { w: 5 }); for (const x of [320, 344, 366]) p.part(ell(x, 448, 19, 15), { ink: 5, margin: 0 });
  }],
  caomasheng: ['草马神', 'lv', '#c4512f', (p) => {
    cloud(p, 100, 190, 0.7); cloud(p, 380, 180, 0.75, { flip: 1 }); horse(p, 220, 400, 1.06, { stand: 1, fill: [], load: (q) => { for (let i = 0; i < 9; i++) q.ink(`M${-44 + i * 9} -44 R${-60 + i * 14} -90 ${-70 + i * 17} -118`, { w: 9, taper: [0, 0.7], plate: i % 2 ? 'tint' : 'key' }); q.ink('M-46 -62 R0 -48 34 -66', { w: 9 }); } });
    p.at(414, 330, 0, 1, () => { for (let i = 0; i < 6; i++) p.ink(`M0 0 R${6 + i * 5} ${20 + i * 3} ${-10 + i * 9} ${50 + i * 3}`, { w: 7, taper: [0, 0.8] }); });
    for (let i = 0; i < 34; i++) { const x = 40 + i * 12, h = 44 + p.r() * 60; p.ink(`M${x} 684 R${x + 4} ${684 - h * 0.5} ${x + (p.r() - 0.5) * 50} ${684 - h}`, { w: 12, taper: [0, 0.8], plate: i % 3 === 1 ? 'tint' : 'key' }); } for (const [x, y] of [[90, 590], [250, 596], [400, 584]]) camel(p, x, y, 20);
  }],
  longwang: ['龙王', 'lan', '#c4472f', (p) => {
    // 盘龙：身子从浪里绕上来
    const body = 'M90 600 R40 480 120 400 250 430 380 400 400 280 300 210'; p.ink(body, { w: 96, taper: [0, 0], nib: 0 }); p.ink(body, { w: 82, taper: [0, 0], nib: 0, cut: true }); for (const [x, y, a] of [[86, 560, -1.9], [72, 520, -1.7], [76, 480, -1.3], [92, 442, -0.9], [124, 416, -0.4], [164, 408, 0.1], [204, 418, 0.2], [246, 428, 0], [288, 426, -0.15], [328, 418, -0.3], [364, 400, -0.8], [386, 366, -1.2], [396, 326, -1.6], [388, 288, -2.0], [362, 252, -2.4]]) p.at(x, y, a, 1, () => { p.part(arc(0, 0, 38, 1.75, 4.55, 38) + 'Z', { fill: 'tint', ink: 5, margin: 0 }); p.ink(arc(4, 0, 22, 1.9, 4.4, 22), { w: 4 }); p.part('M-26 -36L-16 -62 -4 -38Z', { fill: 'key', ink: 3, margin: 0 }); });
    waves(p, 560, 690); crest(p, 120, 590, 1.1); crest(p, 370, 590, 1.1, -1);
    p.at(230, 250, 0, 1.12, () => {   // 龙头正面
      for (const s of [-1, 1]) { p.ink(`M${s * 34} -70 R${s * 50} -120 ${s * 90} -130 ${s * 96} -110`, { w: 17, taper: [0, 0.6] }); p.ink(`M${s * 56} -112 R${s * 56} -138 ${s * 66} -150`, { w: 11, taper: [0, 0.6] }); for (const [a, b, c] of [[70, -30, 118], [76, -4, 124], [66, 20, 110]]) p.ink(`M${s * a} ${b} R${s * (a + 24)} ${b - 10} ${s * c} ${b + 8}`, { w: 16, taper: [0, 0.8] }); }
      p.part('M-70 -40 R-70 -86 0 -92 70 -86 70 -40 R78 0 58 40 R60 70 30 84 0 88 -30 84 -60 70 -58 40 R-78 0 -70 -40Z', { fill: 'tint', ink: 7.5, margin: 0 }); for (const s of [-1, 1]) { p.part(ell(s * 34, -24, 21, 19), { ink: 6.5, margin: 0 }); p.fill('key', ell(s * 32, -21, 9)); p.ink(`M${s * 10} -40 R${s * 34} -66 ${s * 66} -44`, { w: 12, taper: [0.1, 0.5] }); p.part(ell(s * 17, 24, 13, 10), { ink: 5.5, margin: 0 }); p.fill('key', ell(s * 17, 26, 5)); p.ink(`M${s * 34} 30 R${s * 90} 30 ${s * 110} 80 ${s * 90} 110`, { w: 8, taper: [0, 0.7] }); }
      p.part('M-50 44 R0 34 50 44 R40 74 0 76 -40 74 -50 44Z', { fill: 'key', ink: 5, margin: 0 }); for (let i = -3; i <= 3; i++) p.part(`M${i * 13 - 6} 40L${i * 13 + 6} 40 ${i * 13} 56Z`, { ink: 2.6, margin: 0 }); for (const x of [-16, 0, 16]) p.ink(`M${x} 84 R${x * 1.3} 104 ${x * 1.6} 126`, { w: 11, taper: [0, 0.8] }); p.text('王', 0, -66, { size: 32 });
    });
  }],
  qiaolu: ['桥路二神', 'hong', '#3b6a48', (p) => {
    god(p, 150, 300, 0.66, { hat: 'guan', beard: 40 }); god(p, 330, 300, 0.66, { hat: 'helm', beard: 40, fill: [] });
    p.part('M40 560 R240 380 440 560 L440 600 40 600Z', { fill: 'key', ink: 7, margin: 0 }); const br = 'M40 560 R240 380 440 560'; for (let i = 0; i < 15; i++) { const t = i / 14, x = 50 + t * 380, y = 560 - Math.sin(t * 3.1416) * 86; p.white(`M${x} ${y + 8}L${x + (t - 0.5) * -20} ${y + 44}`, 5); } p.part('M130 640 L130 600 R240 480 350 600 L350 640Z', { ink: 7, margin: 0 }); p.ink('M44 548 R240 366 436 548', { w: 9, taper: [0, 0] }); for (let i = 0; i < 9; i++) { const t = i / 8, x = 60 + t * 360, y = 536 - Math.sin(t * 3.1416) * 84; p.part(rrect(x - 7, y - 30, 14, 34, 2), { fill: 'tint', ink: 5, margin: 0 }); }
    waves(p, 612, 690); p.at(240, 596, 0, 0.8, () => { p.part('M-60 0 R-30 24 30 24 60 0Z', { fill: 'tint', ink: 6, margin: 0 }); p.part('M-24 -2 R0 -36 24 -2Z', { fill: 'key', ink: 5, margin: 0 }); });
  }],
  jiaohun: ['叫魂', 'bai', '#c4472f', (p) => {
    p.part('M52 640 L52 260 230 260 230 640Z', { ink: 7, margin: 0 }); p.part('M30 268 R60 240 72 200 L210 200 R222 240 252 268Z', { fill: 'key', ink: 6, margin: 0 }); p.blend('M86 206L56 260', 'M196 206L226 260', 9, { cut: true, w: 5 }); p.part(rrect(76, 300, 130, 340, 2), { fill: 'key', ink: 5, margin: 0 }); p.text('归来', 141, 330, { size: 70, v: true, cut: true, gap: 0.3 });
    god(p, 250, 440, 0.7, { lady: 1, hat: 'bun', face: { mouth: 'blow' }, hold: (q, hands) => { q.part('M-44 30 L44 30 R34 70 0 74 -34 70 -44 30Z', { fill: 'tint', ink: 6, margin: 0 }); q.part(ell(0, 24, 17, 21), { ink: 5, margin: 0 }); hands(); } });
    p.ink('M286 470 R350 500 330 420 380 380 400 320 370 270', { w: 6, plate: 'tint', taper: [0.1, 0.1] }); p.ink('M290 468 R354 498 334 420 384 380 404 320 374 270', { w: 3 }); mini(p, 366, 230, 0.72, { fill: [], up: 1, rot: 0.2 }); for (const [x, y, k] of [[330, 180, 0.5], [410, 260, 0.5], [316, 280, 0.45]]) cloud(p, x, y, k);
    [['回', 400, 460, 44], ['来', 420, 520, 38], ['哟', 396, 580, 32]].forEach(([c, x, y, s]) => p.text(c, x, y, { size: s, rot: 0.2 })); for (let i = 0; i < 7; i++) p.part(rrect(36 + i * 60, 646, 56, 34, 3), { fill: i % 2 ? 'tint' : [], ink: 5, margin: 0 });
  }],
  mabo: ['马伯', 'huang', '#2f5f8a', (p) => {
    cloud(p, 380, 170, 0.7, { flip: 1 }); cloud(p, 90, 180, 0.6); p.ink('M340 330 R300 320 262 380', { w: 7, taper: [0, 0] }); horse(p, 196, 440, 0.92, { stand: 1 }); god(p, 368, 420, 0.58, { hat: 'bun', beard: 50, hold: (q, hands) => { q.at(10, 50, 0.3, 1, () => { q.ink('M0 80L0 -170', { w: 11, taper: [0, 0] }); q.ink('M0 -168 R-60 -180 -80 -120', { w: 7, taper: [0, 0.7] }); }); hands(); } });
    p.part('M50 590 L200 590 190 640 60 640Z', { fill: 'tint', ink: 6.5, margin: 0 }); for (let i = 0; i < 9; i++) p.ink(`M${66 + i * 15} 592 R${60 + i * 16} 570 ${58 + i * 17} 552`, { w: 8, taper: [0, 0.8] }); for (let i = 0; i < 24; i++) p.ink(`M${40 + i * 17} 684L${46 + i * 17} ${660 - p.r() * 14}`, { w: 9, taper: [0, 0.8] });
  }],
  shuishen: ['水神', 'lv', '#2f5f8a', (p) => {
    god(p, 240, 340, 0.92, { lady: 1, hat: 'crown', hold: (q, hands) => { q.part('M-26 10 L26 10 R44 40 24 70 -24 70 -44 40Z', { fill: 'tint', ink: 6, margin: 0 }); q.part(ell(0, 10, 28, 8), { ink: 5, margin: 0 }); hands(); } }); for (const s of [-1, 1]) p.ink(`M${240 + s * 14} 340 R${240 + s * 80} 300 ${240 + s * 150} 380 ${240 + s * 130} 470`, { w: 15, plate: 'tint', taper: [0.1, 0.6] }), p.ink(`M${240 + s * 14} 346 R${240 + s * 78} 308 ${240 + s * 144} 384 ${240 + s * 126} 470`, { w: 5 });
    waves(p, 520, 690); const fish = (x, y, s, f, a = 0) => p.at(x, y, a, s * f, () => { p.part('M-60 0 R-20 -34 34 -12 L70 -32 62 0 70 32 34 12 R-20 34 -60 0Z', { ink: 6, margin: 0 }); p.part(ell(-36, -5, 6), { fill: 'key', ink: 3, margin: 0 }); p.ink('M-22 -20 R-12 0 -22 20', { w: 5 }); for (const x2 of [-6, 10, 24]) p.ink(`M${x2} -12 R${x2 + 9} 0 ${x2} 12`, { w: 4 }); p.ink('M44 -8L62 -18', { w: 4 }); p.ink('M44 8L62 18', { w: 4 }); }, s); fish(120, 610, 0.92, 1, -0.2); fish(366, 620, 0.92, -1, -0.2); fish(80, 240, 0.6, 1, 0.5); fish(404, 236, 0.6, -1, 0.5); crest(p, 240, 640, 0.8);
  }],
  shushen: ['树神', 'cheng', '#4d7340', (p) => {
    p.part('M170 660 R190 560 160 440 110 350 L150 340 R190 390 210 380 L200 280 260 280 256 390 R300 380 340 320 L376 340 R320 440 300 540 330 670 L370 690 100 690Z', { ink: 8, margin: 0 }); p.blend('M170 420 R200 520 184 660', 'M300 430 R280 540 310 660', 7, { w: 6, vary: 0.35 });
    for (let i = 0; i < 74; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 74), x = 240 + Math.cos(a) * r * 176, y = 256 + Math.sin(a) * r * 116; leaf(p, x, y, a + (p.r() - 0.5), 0.66 + p.r() * 0.3, i % 3 ? 'key' : 'tint'); }
    p.at(238, 480, 0, 1.0, () => { gface(p, { eye: 'closed', cheek: 0 }); beard(p, 90); }); for (const [x, y] of [[130, 250], [340, 220], [250, 180], [200, 310], [320, 320]]) p.part(ell(x, y, 15), { fill: 'tint', ink: 5, margin: 0 }); p.ink('M150 610 R240 640 330 610', { w: 11, plate: 'tint' }); mini(p, 84, 610, 0.62); mini(p, 400, 610, 0.62); 
  }],
  lushen: ['路神', 'zi', '#c8622f', (p) => {
    p.part('M60 690 R200 620 380 640 420 560 300 520 180 500 140 440 200 400 L260 400 R200 440 260 470 400 490 470 560 440 660 300 690Z', { ink: 6.5, margin: 0 }); for (const [x, y] of [[150, 664], [220, 650], [300, 654], [380, 640], [420, 590], [370, 536], [290, 508], [210, 480]]) p.ink(`M${x - 12} ${y}L${x + 12} ${y - 2}`, { w: 6, plate: 'tint', taper: [0, 0] });
    god(p, 230, 320, 0.8, { hat: 'guan', beard: 60, hold: (q, hands) => { q.at(120, 60, 0.05, 1, () => { q.ink('M0 180L0 -150', { w: 11, taper: [0, 0] }); q.ink('M0 -148 R40 -160 50 -130', { w: 7, taper: [0, 0] }); q.part('M26 -128 L74 -128 82 -76 70 -46 30 -46 18 -76Z', { fill: 'tint', ink: 6, margin: 0 }); flame(q, 50, -80, 0.6, []); }); hands(); } });
    for (const [x, y, t] of [[88, 540, '古城'], [400, 440, '喜洲']]) { p.ink(`M${x} ${y + 70}L${x} ${y - 20}`, { w: 11, taper: [0, 0] }); p.part(`M${x - 48} ${y - 34} L${x + 34} ${y - 34} ${x + 56} ${y - 12} ${x + 34} ${y + 10} ${x - 48} ${y + 10}Z`, { fill: 'tint', ink: 6, margin: 0 }); p.text(t, x - 4, y - 13, { size: 32 }); } cloud(p, 90, 190, 0.6); cloud(p, 396, 180, 0.6, { flip: 1 });
  }],
  mishen: ['谜', 'lan', '#c4472f', (p) => {
    god(p, 240, 370, 1.0, { fill: 'key', face: { cheek: 0 }, hold: (q, hands) => { q.part(rrect(-34, -20, 68, 84, 3), { ink: 6, margin: 0 }); q.text('？', 6, 20, { size: 62, plate: 'tint' }); hands(); } });
    p.at(240, 272, 0, 1.15, () => { p.part('M-54 -30 R-56 -72 0 -80 56 -72 54 -30 56 14 38 50 0 66 -38 50 -56 14 -54 -30Z', { ink: 7, margin: 0 }); let q = 'M0 -6'; for (let i = 1; i < 46; i++) { const a = i * 0.45, r = 2 + i * 1.02; q += (i === 1 ? 'R' : ' ') + (Math.cos(a) * r).toFixed(1) + ' ' + (-6 + Math.sin(a) * r * 1.12).toFixed(1); } p.ink(q, { w: 6, taper: [0.05, 0.1] }); }); p.at(240, 262, 0, 1.15, () => HAT.mian(p));
    for (let i = 0; i < 9; i++) p.text(['谜', '？', '山', '月', '水', '？', '人', '云', '风'][i], [70, 410, 66, 414, 70, 410, 120, 360, 240][i], [190, 190, 300, 300, 420, 420, 660, 660, 664][i], { size: [44, 54, 38, 38, 38, 54, 40, 40, 40][i], rot: 0.4, plate: i % 3 === 1 ? 'tint' : 'key' });
  }],
  shanshen: ['山神', 'lv', '#d08a2e', (p) => {
    peak(p, 110, 420, 130, 230, { fill: [] }); peak(p, 370, 420, 130, 250, { fill: [] }); god(p, 240, 320, 0.8, { hat: 'crown', beard: 90 });
    p.at(240, 540, 0, 1.12, () => {   // 虎
      p.ink('M-150 10 R-200 -20 -190 -80 -160 -90', { w: 24, taper: [0, 0.3] }); for (const [x, k] of [[-120, 0], [-60, 1], [60, 0], [120, 1]]) p.part(`M${x - 24} 30 L${x + 20} 30 ${x + 16} 108 R${x + 34} 112 ${x + 36} 126 L${x - 22} 126Z`, { fill: k ? 'tint' : 'tint', ink: 6.5, margin: 0 });
      p.part('M-160 0 R-140 -50 -60 -44 60 -50 130 -40 150 0 140 54 0 66 -150 54 -160 0Z', { fill: 'tint', ink: 7.5, margin: 0 }); for (let i = 0; i < 7; i++) if (i < 5) p.ink(`M${-140 + i * 32} ${-42 + (i % 2) * 6} R${-128 + i * 32} -10 ${-142 + i * 32} 24`, { w: 13, taper: [0, 0.8] });
      p.at(104, -14, 0, 1.05, () => { for (const s of [-1, 1]) p.part(ell(s * 48, -48, 19), { fill: 'key', ink: 4, margin: 0 }); p.part('M-66 -10 R-66 -60 0 -64 66 -60 66 -10 58 44 0 58 -58 44 -66 -10Z', { fill: 'tint', ink: 7.5, margin: 0 }); p.text('王', 0, -36, { size: 38 }); for (const s of [-1, 1]) { p.part(ell(s * 28, -6, 15, 13), { ink: 5.5, margin: 0 }); p.fill('key', ell(s * 27, -5, 6)); for (const y of [8, 22]) p.ink(`M${s * 64} ${y}L${s * 42} ${y + 2}`, { w: 7, taper: [0, 0.8] }); } p.part('M-24 18 R0 6 24 18 34 40 0 48 -34 40 -24 18Z', { ink: 5, margin: 0 }); p.fill('key', 'M-11 16L11 16 0 28Z'); p.ink('M-18 38 R-8 44 0 32 8 44 18 38', { w: 5 }); });
    });
  }],
  xiaoren: ['小人', 'hong', '#e6b44c', (p) => {
    const mush = (x, y, s, f, face) => p.at(x, y, 0, s, () => { p.part('M-26 0 R-20 50 -34 110 L34 110 R20 50 26 0Z', { ink: 6.5, margin: 0 }); if (face) { p.fill('key', ell(-10, 50, 4)); p.fill('key', ell(10, 50, 4)); p.ink('M-9 66 R0 74 9 66', { w: 4.4 }); } p.blend('M-14 90L-18 108', 'M14 90L18 108', 4, { w: 4 }); p.part('M-96 6 R-90 -70 0 -96 90 -70 96 6 R50 20 0 20 -50 20 -96 6Z', { fill: f, ink: 7.5, margin: 0 }); p.blend('M-70 10L-20 18', 'M70 10L20 18', 7, { w: 4.4 }); for (const [a, b, r] of [[-46, -34, 15], [2, -58, 18], [46, -30, 15], [-8, -16, 10], [72, -8, 8]]) p.part(ell(a, b, r, r * 0.84), { ink: 4.6, margin: 0 }); });
    mush(240, 340, 1.5, 'tint', 1); mush(98, 520, 0.92, 'key'); mush(390, 510, 1, 'key');
    for (const [x, y, s, r, f] of [[240, 200, 0.5, 0.1, 'tint'], [150, 270, 0.42, -0.5, []], [334, 268, 0.42, 0.5, []], [180, 590, 0.62, -0.2, 'tint'], [250, 600, 0.66, 0.1, []], [316, 596, 0.6, 0.25, 'tint'], [90, 410, 0.4, 0, []], [400, 396, 0.42, 0.1, []]]) mini(p, x, y, s, { up: 1, rot: r, fill: f }); for (let i = 0; i < 14; i++) p.ink(star(60 + p.r() * 360, 140 + p.r() * 120, 9, 3, 4), { w: 4 });
  }],
  jinma: ['金马', 'hong', '#e2a833', (p) => {
    p.part(ell(240, 330, 150), { ink: 7, margin: 0 }); p.hatch(ell(240, 330, 130), { ang: 0, gap: 15, w: 5, plate: 'tint' }); p.ink(ell(240, 330, 134), { w: 4.4 }); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; p.part(`M${240 + Math.cos(a - 0.07) * 158} ${330 + Math.sin(a - 0.07) * 158} L${240 + Math.cos(a) * (i % 2 ? 182 : 196)} ${330 + Math.sin(a) * (i % 2 ? 182 : 196)} ${240 + Math.cos(a + 0.07) * 158} ${330 + Math.sin(a + 0.07) * 158}Z`, { fill: i % 2 ? 'key' : [], ink: 4, margin: 0 }); }
    horse(p, 236, 400, 1.0, { rot: -0.2, fill: 'tint', load: (q) => { for (let i = 0; i < 5; i++) q.part(`M${-30 + i * 6} ${-46 - i * 3} R${-90 + i * 8} ${-66 - i * 20} ${-128 + i * 22} ${-96 - i * 22} R${-66 + i * 14} ${-104 - i * 14} ${-6 + i * 4} ${-54 - i * 4}Z`, { fill: i % 2 ? 'key' : [], ink: 5.5, margin: 0 }); } }); for (const [x, y, k, f] of [[100, 620, 0.9, 0], [240, 640, 0.9, 1], [384, 616, 0.9, 0]]) cloud(p, x, y, k, { flip: f });
  }],
  biji: ['碧鸡', 'huang', '#3f7f6b', (p) => {
    cloud(p, 96, 190, 0.6); cloud(p, 392, 200, 0.6, { flip: 1 }); for (let i = 0; i < 8; i++) p.ink(`M190 400 R${110 - i * 6} ${300 + i * 20} ${60 + i * 3} ${210 + i * 42} ${96 + i * 8} ${190 + i * 46}`, { w: 26, taper: [0, 0.35], min: 0.3, plate: i % 2 ? 'key' : 'tint' }), p.ink(`M190 400 R${110 - i * 6} ${300 + i * 20} ${60 + i * 3} ${210 + i * 42}`, { w: 4, cut: !!(i % 2) });
    p.part('M160 400 R200 340 260 330 L290 250 R300 210 340 206 376 220 380 260 370 330 372 400 R340 490 260 500 190 480 160 400Z', { fill: [], ink: 8, margin: 0 }); for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) { const x = 296 + i * 17 - r * 4, y = 290 + r * 34; p.ink(arc(x, y, 9, 0.2, 2.9, 12), { w: 5 }); }
    p.part('M180 390 R240 360 320 400 R310 450 230 460 190 440 180 390Z', { fill: 'tint', ink: 7, margin: 0 }); p.blend('M200 396 R250 384 306 408', 'M210 440 R250 452 290 440', 5, { w: 6 });
    p.part('M296 214 R290 170 312 178 R316 150 336 166 R350 142 362 172 R384 164 374 214 R340 200 296 214Z', { fill: 'key', ink: 5, margin: 0 }); p.part('M376 236 L416 246 378 260Z', { fill: 'tint', ink: 6, margin: 0 }); p.part(ell(348, 236, 11), { ink: 5, margin: 0 }); p.fill('key', ell(350, 236, 5)); p.part('M362 262 R380 290 366 306 352 290 362 262Z', { fill: 'key', ink: 4, margin: 0 });
    for (const x of [236, 296]) { p.ink(`M${x} 494L${x + 6} 590`, { w: 12, taper: [0, 0] }); for (const d of [-30, 0, 30]) p.ink(`M${x + 6} 584L${x + 6 + d} 612`, { w: 9, taper: [0, 0.6] }); } peak(p, 120, 690, 120, 110); peak(p, 370, 690, 130, 100); peak(p, 246, 690, 110, 70);
  }],
  yudai: ['玉带云', 'lan', '#f2ecdc', (p) => {
    for (const [x, w, h] of [[80, 90, 300], [400, 90, 310], [160, 90, 380], [320, 90, 370], [240, 110, 450]]) peak(p, x, 600, w, h, { fill: [] }); p.fill('key', rect(40, 600, 400, 90)); 
    const b = 'M20 430 R60 400 100 414 130 390 170 410 210 384 250 408 290 382 330 410 370 388 410 412 462 400 L462 460 R410 474 370 456 330 478 290 454 250 476 210 456 170 480 130 460 90 480 20 470Z'; p.part(b, { fill: 'tint', ink: 8, margin: 0 }); p.blend('M30 446 R100 430 170 440 250 428 330 444 460 424', 'M30 462 R100 452 170 462 250 456 330 464 460 446', 3, { w: 5 }); for (const x of [70, 150, 230, 310, 390]) p.ink(`M${x - 24} 436 R${x - 8} 408 ${x + 14} 416 ${x + 14} 434 ${x} 436`, { w: 6 });
    for (let i = 0; i < 6; i++) { const x = 70 + i * 66; p.part(`M${x - 22} 600L${x - 22} 566 ${x + 22} 566 ${x + 22} 600Z`, { ink: 5, margin: 0 }); p.part(`M${x - 34} 570 R${x - 20} 556 ${x - 14} 540 L${x + 14} 540 R${x + 20} 556 ${x + 34} 570Z`, { fill: 'key', ink: 4, margin: 0 }); } for (let i = 0; i < 5; i++) p.white(`M${60 + i * 14} ${618 + i * 14}L${420 - i * 20} ${616 + i * 14}`, 6); p.part(ell(390, 180, 34), { fill: 'tint', ink: 6.5, margin: 0 }); cloud(p, 110, 180, 0.6);
  }],
  wangfu: ['望夫云', 'zi', '#f4efe2', (p) => {
    peak(p, 130, 560, 150, 220, { fill: [] }); peak(p, 380, 560, 120, 180, { fill: [] }); peak(p, 270, 560, 90, 120, { fill: [] });
    // 云身的女子，俯身往下望
    p.part('M96 356 R60 300 110 270 130 210 190 200 220 170 290 180 320 220 380 230 400 280 440 310 410 360 330 380 280 350 220 400 150 390 96 356Z', { fill: 'tint', ink: 8, margin: 0 }); for (const [x, y, s, f] of [[140, 330, 0.6, 1], [330, 320, 0.7, -1], [200, 250, 0.6, 1], [380, 290, 0.5, 1]]) p.at(x, y, 0, s * f, () => p.ink('M-60 20 R-30 30 10 20 30 0 16 -20 -8 -14 -6 4 6 4', { w: 9 }), s);
    p.at(244, 290, 0.32, 0.86, () => { p.part('M-60 -40 R-70 -100 0 -110 70 -100 60 -30 70 40 90 100 40 80 L-40 80 R-100 120 -80 40 -60 -40Z', { fill: 'key', ink: 5, margin: 0 }); p.blend('M-40 -90 R-70 -20 -74 80', 'M-50 0 R-56 40 -60 90', 3, { cut: true, w: 5 }); gface(p, { lady: 1, eye: 'closed', fill: 'tint' }); p.part('M-52 -20 R-58 -72 0 -80 58 -72 52 -20 R30 -52 0 -60 -30 -52 -52 -20Z', { fill: 'key', ink: 4, margin: 0 }); p.part(ell(0, -100, 24, 20), { fill: 'key', ink: 4, margin: 0 }); });
    for (let i = 0; i < 8; i++) p.ink(`M${180 + i * 26} ${410 + (i % 3) * 14}L${172 + i * 26} ${448 + (i % 3) * 14}`, { w: 6 }); waves(p, 566, 690); p.part('M200 640 L212 600 206 578 220 590 232 578 236 602 270 606 284 640Z', { fill: 'key', ink: 5, margin: 0 }); p.white('M222 612L262 616', 4); p.at(60, 400, 0, 1, () => {});
  }],
  shiluo: ['石骡', 'bai', '#2f5f8a', (p) => {
    cloud(p, 240, 176, 1.0, { fill: [] }); for (let i = 0; i < 7; i++) p.ink(`M${180 + i * 20} ${212 + (i % 2) * 10}L${176 + i * 20} ${244 + (i % 2) * 10}`, { w: 6 }); { let d = 'M34 276R'; for (let i = 1; i < 11; i++) d += `${34 + i * 41} ${276 + (i % 2 ? -13 : 9)} `; p.ink(d, { w: 9, taper: [0, 0] }); }
    p.fill('tint', rect(32, 290, 416, 396)); for (let r = 0; r < 11; r++) { let d = `M34 ${312 + r * 34}R`; for (let i = 1; i < 11; i++) d += `${34 + i * 41} ${312 + r * 34 + (i % 2 ? -9 : 7)} `; p.ink(d, { w: 5, cut: true, plate: 'tint', taper: [0.05, 0.05] }); }
    // 仰着头的石骡子
    p.part('M120 640 L128 520 R110 470 150 440 230 446 280 420 L296 350 R300 320 318 312 L296 240 334 290 348 232 362 312 R392 340 410 380 400 396 L380 398 352 384 R346 440 340 480 350 540 L352 640 316 640 308 550 R250 560 180 550 L164 640Z', { ink: 9, margin: 0 });  p.ink('M316 326 R300 380 290 430', { w: 6 }); for (let i = 0; i < 6; i++) p.part(ell(300 - i * 3, 336 + i * 18, 13, 10, 0.5), { ink: 5, margin: 0 }); p.ink('M340 338 R352 328 364 338', { w: 6 }); p.ink('M350 384 R330 380 322 366', { w: 5 }); p.fill('key', ell(394, 380, 4)); p.gouges('M130 440L340 440 340 560 130 560Z', 26, { cut: false, len: 18, w: 5, dir: 0.8 });
    for (const [x, k] of [[70, 1], [94, -1], [410, 1], [430, -1]]) p.ink(`M${x} 680 R${x + 18 * k} 620 ${x - 10 * k} 570 ${x + 12 * k} 510`, { w: 15, taper: [0, 0.7] }); for (const [x, y, f] of [[90, 400, 1], [220, 370, -1], [410, 470, -1]]) p.at(x, y, 0, 0.6 * f, () => { p.part('M-44 0 R-10 -26 30 -8 L56 -24 50 0 56 24 30 8 R-10 26 -44 0Z', { ink: 7, margin: 0 }); p.fill('key', ell(-24, -4, 5)); }, 0.6); p.part('M36 684 L70 656 130 668 200 650 280 670 360 654 444 684Z', { fill: 'key', ink: 5, margin: 0 });
  }],
};
export const JIAMA_IDS = Object.keys(D);
export const JIAMA_NAMES = Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v[0]]));

export function drawJiama(id, o = {}) {
  const [name, pap, tint, fn] = D[id], i = JIAMA_IDS.indexOf(id);
  const p = new Press(W, H, { scale: o.scale || 1, seed: 100 + i * 7, colors: { tint }, paper: PAPER[pap], margin: 0, off: 4.2, rough: 1.7, keyColor: '#211c1b' });
  // 手裁的纸边
  let d = 'M'; const N = 40, e = [], q = (v) => (v * (1 - 0.012) + 3).toFixed(1); for (let k = 0; k < N; k++) { const t = k / N * 4, s = t | 0, u = t - s, j = () => p.r() * 5; e.push(s === 0 ? [u * W, j()] : s === 1 ? [W - j(), u * H] : s === 2 ? [W - u * W, H - j()] : [j(), H - u * H]); } d += e.map(([x, y]) => q(x) + ' ' + q(y)).join('L') + 'Z'; p.sheet(d, 0);
  const top = 116; p.clip(rect(26, 26, W - 52, H - 52), () => fn(p));
  // 框与题名
  p.ink(rect(24, 24, W - 48, H - 48), { w: 10 }); p.ink(rect(34, 34, W - 68, H - 68), { w: 3.6 });
  const n = [...name].length, w = n * 74 + 40; p.part(rect(240 - w / 2, 30, w, 88), { fill: 'key', ink: 6, margin: 0 }); p.ink(rect(240 - w / 2 + 9, 38, w - 18, 72), { w: 3.6, cut: true }); p.text(name, 240, 73, { size: 62, cut: true, gap: 0.14, rot: 0.04 });
  for (const s of [-1, 1]) { const x = 240 + s * (w / 2 + (206 - w / 2) / 2), room = 206 - w / 2; if (room > 34) { p.ink(`M${x - s * room * 0.36} 74 R${x} 52 ${x + s * room * 0.3} 74 ${x} 92 ${x - s * 8} 76`, { w: 6 }); } }
  return p.print();
}
