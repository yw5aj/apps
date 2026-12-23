// 杨素芬：扎染匠人，盘发、靛蓝围腰、暗红领褂，十个手指永远是蓝的。
// variant 'young'（= id sufen_young）：二十五年前，同一张脸，黑辫子搭在肩上，背带里背着孩子
import { ell } from '../press.js';
import { face } from '../face.js';
import { fist } from '../hands.js';
import { headAt, ear, wrinkles, dyeFlower } from './parts.js';

export const sufen = {
  seed: 55, colors: { skin: '#f0cfa9', shade: '#cf9872', main: '#2a5180', grey: '#b9c2be', vest: '#a24a3e', tint: '#7fa6d0', accent: '#c8402f' },
  head: [384, 334, 1.12], neck: [384, 500], tiltK: 0.35,
  F: {
    contour: 'M-86 -140 L-95 -100 R-100 -40 -99 4 -94 48 -78 88 -48 122 -14 141 10 146 30 141 56 122 79 88 92 48 96 4 97 -40 92 -100 85 -140 Z',
    shade: 'M-112 -112L-112 160 0 160 R-40 138 -72 104 -82 62 -84 20 -90 -24 -76 -70 0 -88 60 -84 93 -66 L93 -112Z',
    under(p) { p.blend('M-102 36 R-94 80 -58 116', 'M-80 64 R-70 90 -46 114', 5, { w: 3.6, vary: 0.4 }); },
    mid: 10, sweatAt: [-66, -60], cheekTone: 0.8, mouth: { sym: 1, x: 10, y: 94, w: 55, lip: 0.6, plate: 'shade' }, nose: { x: -13, y: 57, big: 1 },
    eye: { near: [-44, 0, 62], far: [54, 0, 53], h: 19.5, ir: 12, tilt: 0.03, th: 7.5, lash: 0.8, bag: 0.6, open: 0.86, crease: 1.4 },
    brow: { th: 7.5, arch: 7, y: -38, nw: 68, fw: 58, slope: 0.0 },
    marks(p) { wrinkles(p, [['M-33 58 R-47 72 -49 92', 3.8], ['M49 54 R57 68 54 84', 3.6], ['M-85 0 R-93 2 -99 0', 2.8], ['M-83 10 R-91 16 -97 18', 2.8], ['M-28 -74 R10 -82 46 -74', 3]]); },
  },
  draw(p, E, S, o = {}) {
    const h = headAt(p, E, S), young = o.variant === 'young', F = young ? YOUNG : this.F;
    if (young) { // 肩后露出孩子的头顶和背被
      p.at(-34, 4, 0.04, 0.98, () => {
        p.part('M560 640 R600 540 690 560 736 620 740 740 700 830 L600 820Z', { fill: 'accent', ink: 7 }); p.part(ell(668, 504, 68, 64), { fill: 'key', ink: 5 }); p.part(ell(666, 530, 58, 46), { fill: 'skin', ink: 5 }); p.ink('M664 444 R656 420 676 408', { w: 5 }); p.ink('M640 540 R652 548 662 540', { w: 4 }); p.ink('M686 540 R696 548 706 540', { w: 4 }); p.fill('accent', ell(654, 558, 5)); for (const [x, y] of [[620, 680], [690, 640], [700, 740], [634, 770]]) p.fill('main', ell(x, y, 9));
      });
    }
    if (!young) h(() => { p.part(ell(-92, -128, 62, 56, -0.4), { fill: 'key', ink: 5 }); p.blend('M-140 -130 R-110 -176 -60 -170', 'M-120 -90 R-80 -120 -50 -110', 6, { cut: true, w: 4.6, vary: 0.3 }); p.ink('M-150 -160L-60 -100', { w: 8, plate: 'accent', margin: 4 }); });
    p.part('M326 440L324 540 R340 600 390 610 446 580 442 530 L438 440Z', { fill: 'skin' }); p.fill('shade', 'M322 436L322 560 R356 534 404 512 440 480 L442 430Z'); p.blend('M328 500L390 484', 'M328 524L372 512', 3, { w: 3.4 });
    // 白衬衫
    p.part('M322 532 R260 560 196 584 146 636 116 760 92 1040 L690 1040 R680 860 660 740 630 640 580 590 446 526 L388 620Z', { ink: 8 });
    p.hatch('M92 1040 R116 760 146 636 180 596 L200 640 R180 800 190 1040Z', { ang: 0.55, gap: 14, w: 4.4 }); p.fill('grey', 'M92 1040 R116 760 146 636 180 596 L196 640 R170 800 176 1040Z');
    // 暗红领褂
    const V = 'M308 540 L256 562 R270 680 240 820 L232 1040 L570 1040 R570 860 550 740 536 660 548 568 L462 532 R440 640 392 700 336 640 308 540Z'; p.part(V, { fill: 'vest', ink: 7.5, margin: 0 }); p.hatch('M256 562 L280 552 R292 690 262 820 L256 1040 232 1040 240 820 R270 680 256 562Z', { ang: 0.6, gap: 13, w: 4.6 });
    p.ink('M296 548 R326 660 392 722 452 660 476 540', { w: 7, cut: true, plate: 'vest', taper: [0, 0] }); for (let i = 0; i < 16; i++) { const t = i / 15, x = 298 + t * 178, y = 552 + Math.sin(t * Math.PI) * 164; p.fill('main', ell(x, y, 4)); }
    p.part('M322 526 L300 556 R330 620 386 650 L394 616 R350 590 322 526Z', { ink: 6, margin: 0 }); p.part('M446 522 L470 550 R446 616 398 650 L390 616 R430 580 446 522Z', { ink: 6, margin: 0 });
    // 靛蓝围腰
    const ap = 'M268 740 R390 780 520 736 L560 1040 236 1040Z'; p.part(ap, { fill: 'main', ink: 7, margin: 0 }); p.clip(ap, () => { dyeFlower(p, 330, 860, 46, 7); dyeFlower(p, 330, 980, 40, 6); dyeFlower(p, 250, 930, 30, 5); });
    if (young) for (const d of ['M282 566 L318 546 R356 640 420 712 L390 742 R320 670 282 566Z', 'M494 560 L458 542 R424 640 356 712 L386 742 R458 670 494 560Z']) p.part(d, { fill: 'accent', ink: 5.5, margin: 0 }); // 背带在胸前打个叉
    // 双手拎起一匹刚染好的布，蓝手
    const cl = 'M298 806 R450 826 602 806 L620 1040 280 1040Z';
    p.part('M296 786 R450 808 604 786 L624 1040 276 1040Z', { ink: 7, margin: 0 }); p.part(cl, { fill: 'main', ink: 5.5, margin: 0 });
    p.clip(cl, () => { dyeFlower(p, 450, 934, 74, 8); dyeFlower(p, 350, 880, 30, 6); dyeFlower(p, 552, 880, 30, 6); dyeFlower(p, 330, 1000, 40, 6); dyeFlower(p, 572, 1000, 40, 6); p.blend('M340 820 R336 900 320 1040', 'M400 826 R392 920 390 1040', 3, { w: 4.4 }); });
    const blue = { finger: ['tint'] };
    for (const f of [1, -1]) p.bend(([x, y]) => [450 + (x - 450) * f, y], () => {
      p.part('M640 1040 R650 960 640 896 L712 862 R748 940 752 1040Z', { ink: 7.5 }); p.hatch('M752 1040 R748 940 712 862 L696 870 R716 950 712 1040Z', { ang: 0.4, gap: 14, w: 4.4 }); p.ink('M642 912L716 878', { w: 4 });
      p.at(616, 802, -0.06, 0.96, () => fist(p, blue));
    });
    h(() => { ear(p, { x: -103, y: 18 }); p.part(ell(-108, 78, 8), { fill: 'grey', ink: 4 }); face(p, F, E); (young ? hairYoung : this.hair)(p); });
    if (young) braid(p);
  },
  hair(p) {
    p.part('M-102 8 L-114 -10 R-126 -60 -118 -120 -82 -170 -14 -194 58 -186 104 -142 111 -90 107 -30 100 8 L95 -16 R96 -56 84 -84 R40 -110 8 -118 R-50 -106 -80 -70 L-90 -30 Z', { fill: 'key', ink: 4.6 });
    p.blend('M6 -116 R-50 -120 -100 -60 -104 -8', 'M10 -186 R-60 -180 -106 -120 -112 -50', 9, { cut: true, w: 4, vary: 0.4 }); p.blend('M12 -116 R60 -104 92 -60', 'M20 -184 R80 -160 104 -80', 6, { cut: true, w: 4, vary: 0.4 });
    p.ink('M-84 -66 R-100 -20 -92 30', { w: 5, taper: [0.1, 0.8] }); p.ink('M90 -78 R103 -30 96 26', { w: 4.6, taper: [0.1, 0.8] });
  },
};

/** 年轻二十五岁：同一张脸型，没有皱纹眼袋，眼睛睁得大些，脸颊有血色 */
const YOUNG = { ...sufen.F, cheekTone: 1, under(p) { p.blend('M-100 36 R-92 78 -58 114', 'M-78 64 R-68 88 -46 112', 4, { w: 3, vary: 0.4 }); },
  mouth: { ...sufen.F.mouth, w: 54, lip: 0.8 }, eye: { ...sufen.F.eye, h: 26, ir: 14.5, lash: 1, bag: 0, open: 0.95, crease: 1 }, brow: { ...sufen.F.brow, th: 8, arch: 8, y: -42 }, marks() {} };
/** 中分，贴着头皮梳到脑后 */
function hairYoung(p) {
  p.part('M-100 10 L-116 -8 R-128 -60 -120 -122 -82 -172 -10 -194 60 -186 106 -142 113 -88 108 -30 100 10 L95 -14 R96 -56 80 -92 R44 -112 12 -140 R-10 -108 -62 -80 -86 -58 L-92 -28Z', { fill: 'key', ink: 4.6 });
  p.blend('M8 -140 R-44 -116 -98 -56 -102 -6', 'M4 -190 R-60 -180 -110 -120 -114 -50', 5, { cut: true, w: 3.4, vary: 0.4 }); p.blend('M16 -138 R56 -110 94 -62', 'M22 -188 R78 -164 106 -82', 4, { cut: true, w: 3.4, vary: 0.4 });
  p.ink('M-90 -50 R-104 -10 -98 40', { w: 4.6, taper: [0.1, 0.8] }); p.ink('M95 -56 R106 -16 97 34', { w: 4.2, taper: [0.1, 0.8] });
}
/** 一条粗黑辫子从近侧肩头垂到胸前，红头绳 */
function braid(p) {
  const at = (t) => [262 - 34 * Math.sin(t * 2.4) + t * 16, 470 + t * 300];
  for (let i = 0; i < 9; i++) { const [x, y] = at(i / 8), k = 1 - i * 0.035, f = i % 2 ? 1 : -1; p.part(ell(x + f * 9, y, 33 * k, 25 * k, f * 0.55), { fill: 'key', ink: 5 }); p.ink(`M${x + f * 9 - 18 * k} ${y - 5} R${x + f * 9} ${y - 14 * k} ${x + f * 9 + 18 * k} ${y - 4}`, { w: 3.4, cut: true, plate: 'key', taper: [0.2, 0.6] }); }
  const [x, y] = at(1.09); p.part(ell(x, y, 21, 10), { fill: 'accent', ink: 5 }); p.part(`M${x - 13} ${y + 8} R${x - 20} ${y + 44} ${x - 4} ${y + 70} R${x + 18} ${y + 44} ${x + 13} ${y + 8}Z`, { fill: 'key', ink: 4 });
}
/** 单独的 id，剧本里「年轻素芬」直接用 */
export const sufen_young = { ...sufen, draw(p, E, S) { return sufen.draw.call(sufen, p, E, S, { variant: 'young' }); } };
