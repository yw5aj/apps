// 罗总：新中式西装、手串、永远在微笑。单手竖掌——他自己都没意识到的老习惯。
import { ell, rrect } from '../press.js';
import { face } from '../face.js';
import { openHand } from '../hands.js';
import { headAt, ear, wrinkles } from './parts.js';

export const luozong = {
  seed: 45, colors: { skin: '#f3d8ba', shade: '#cf9f7c', main: '#b99b66', grey: '#c3c3b4', dark: '#6b4a34', accent: '#b03a2c' },
  head: [380, 348, 1.16], neck: [380, 505], tiltK: 0.35,
  F: {
    contour: 'M-88 -140 L-96 -100 R-102 -40 -101 8 -97 52 -83 92 -52 126 -14 147 10 151 32 146 60 126 82 92 93 52 94 8 96 -40 92 -100 86 -140 Z',
    shade: 'M-112 -118L-112 170 0 170 R-42 144 -74 108 -84 66 -84 20 -92 -30 -86 -80 L-84 -118Z',
    under(p) { p.blend('M-104 40 R-96 86 -60 122', 'M-82 70 R-72 96 -46 120', 5, { w: 3.4, vary: 0.4 }); },
    mid: 10, cheekTone: 0.5, mouth: { sym: 1, x: 10, y: 96, w: 63 }, nose: { x: -15, style: 'man', y: 57, len: 0.85, big: 1 },
    mouthMap: { flat: 'smile', line: 'smile', frown: 'smile', shout: 'grin' },
    eye: { near: [-44, 0, 62], far: [54, 0, 53], h: 14.5, ir: 10.5, tilt: 0.09, th: 7.5, lash: 0.5, open: 0.68, low: 0.8, crease: 1.2, flat: 0.5, dark: 0.35, bag: 0.35 },
    brow: { th: 8, arch: 8, y: -36, nw: 72, fw: 62, slope: 0.03 },
    expr: { normal: { cheek: 1, brow: [-3, 0, 2] }, smile: { eye: 'arc' }, laugh: { eye: 'arc', mouth: 'grin' }, sad: { mouth: 'flat' }, angry: { mouth: 'smile', open: 1.25, small: 0.72, brow: [7, -4, 0], knit: 1, flatlid: 0 }, surprised: { mouth: 'o' }, tired: { mouth: 'sigh' }, cry: { mouth: 'wavy' }, deadpan: { sweat: 0, open: 0.8, mouth: 'line' }, closed: {}, smug: { mouth: 'smirk' } },
    marks(p) { wrinkles(p, [['M-33 54 R-45 68 -45 88', 3.6], ['M49 50 R57 64 53 80', 3.4], ['M-85 -4 R-93 -4 -99 -8', 2.6], ['M-83 6 R-91 10 -97 10', 2.6], ['M-24 -76 R12 -82 50 -76', 2.8]]); },
  },
  draw(p, E, S) {
    // angry/surprised 时 mouthMap 会把嘴型换成微笑——他生气也在笑；真正破功的表情里直接用原嘴型
    const F = ['sad', 'surprised', 'tired', 'cry', 'deadpan'].includes(E.id) ? { ...this.F, mouthMap: {} } : this.F;
    const h = headAt(p, E, S);
    p.part('M314 440L310 560 R340 610 390 620 450 600 456 548 L448 440Z', { fill: 'skin' }); p.fill('shade', 'M308 436L308 580 R350 550 410 528 452 494 L452 430Z'); p.blend('M314 510L390 490', 'M314 536L370 520', 3, { w: 3.4 });
    p.part('M300 566 R230 590 164 616 116 668 90 780 72 1040 L704 1040 R694 860 672 740 640 664 580 612 470 566 L386 640Z', { fill: 'main', ink: 8.5 });
    // 立领
    p.part('M306 520 L294 586 R330 640 388 664 L392 626 R340 596 306 520Z', { fill: 'main', ink: 6.5, margin: 6 }); p.part('M456 516 L474 578 R446 636 394 664 L390 626 R436 590 456 516Z', { fill: 'main', ink: 6.5, margin: 6 });
    p.ink('M314 552 R348 612 386 636 432 606 458 552', { w: 7, plate: 'dark', taper: [0.1, 0.1] });
    p.part('M334 608L388 640 440 606 392 652Z', { ink: 0, margin: 0 });
    p.ink('M390 664 R404 800 400 1040', { w: 6 });
    // 盘扣
    for (const y of [720, 830, 940]) { p.ink(`M344 ${y} R360 ${y - 14} 374 ${y} 390 ${y} 410 ${y} 428 ${y - 14} 446 ${y}`, { w: 8, plate: 'dark', taper: [0, 0] }); p.ink(`M344 ${y} R360 ${y + 14} 374 ${y} 410 ${y} 428 ${y + 14} 446 ${y}`, { w: 8, plate: 'dark', taper: [0, 0] }); p.part(ell(396, y, 10), { fill: 'dark', ink: 4, margin: 0 }); }
    p.hatch('M72 1040 R90 780 116 668 160 620 L180 680 R160 860 170 1040Z', { ang: 0.55, gap: 13, w: 4.6 }); p.hatch('M704 1040 R694 860 672 740 640 664 L610 640 R640 800 640 1040Z', { ang: 0.55, gap: 13, w: 4.6 });
    p.blend('M200 640 R210 800 200 1020', 'M320 680 R316 840 320 1020', 5, { w: 4.6 }); p.blend('M470 640 R470 700 460 760', 'M580 650 R600 720 600 780', 3, { w: 4.6 });
    // 暗纹：祥云团花（深色叠印）
    for (const [x, y] of [[250, 780], [270, 960], [160, 890]]) p.at(x, y, 0, 1, () => { p.ink('M-34 6 R-20 22 6 20 24 4 16 -16 -4 -18 -12 -4 0 6 8 0', { w: 5, plate: 'main' }); });
    // 胸牌
    p.at(268, 700, -0.05, 1, () => { p.part(ell(0, 0, 40), { fill: 'accent', ink: 5.5, margin: 0 }); p.ink(ell(0, 0, 33), { w: 2.4, cut: true, plate: 'accent' }); p.text('98.6%', 0, -6, { size: 17, plate: ['accent'], cut: true, rot: 0 }); p.text('满意', 0, 16, { size: 17, plate: 'accent', cut: true, rot: 0 }); });
    // 右臂、竖掌、手串
    p.part('M712 1040 R716 960 690 890 640 836 L520 856 R470 900 440 1040Z', { fill: 'main', ink: 8.5 }); p.hatch('M712 1040 R716 960 690 890 640 836 L616 844 R660 920 650 1040Z', { ang: 0.4, gap: 13, w: 4.6 }); p.blend('M540 870 R500 920 490 1020', 'M620 860 R640 920 630 1020', 5, { w: 4.6 });
    p.part('M516 846 L640 822 648 850 522 876Z', { ink: 5.5, margin: 0 });
    p.at(576, 756, 0.02, -1.0, () => openHand(p), 1.0);
    const bead = (x, y, r = 14) => { p.part(ell(x, y, r), { fill: ['dark'], ink: 4.6, margin: 4 }); p.cut('all', ell(x - r * 0.3, y - r * 0.35, r * 0.22)); };
    for (let i = 0; i < 15; i++) { const t = i / 14, a = Math.PI * (0.02 + 0.96 * t), x = 578 + Math.cos(a) * 62, y = 778 + Math.sin(a) * 96; bead(x, y); }
    p.part(ell(580, 886, 18), { fill: 'accent', ink: 5 }); for (const dx of [-8, -2, 4, 9]) p.ink(`M${580 + dx * 0.4} 902 Q${580 + dx} 930 ${580 + dx * 1.6} 964`, { w: 5, plate: 'accent', margin: 4 });
    h(() => { ear(p, { x: -103, y: 20, s: 1.12, lobe: 20 }); face(p, F, E); this.hair(p); });
  },
  hair(p) {
    p.part('M-106 14 L-114 -10 R-128 -60 -124 -120 -92 -178 -20 -206 54 -198 102 -156 112 -100 98 -50 L92 -60 R90 -84 84 -98 L58 -112 R10 -124 -30 -116 L-70 -92 -88 -52 -92 0 Z', { fill: 'key', ink: 4.6 });
    p.blend('M-64 -100 R-108 -110 -120 -80', 'M-34 -120 R-60 -168 -108 -150', 5, { cut: true, w: 4, vary: 0.3 }); p.blend('M-24 -120 R-40 -176 -84 -176', 'M80 -108 R70 -170 0 -198', 9, { cut: true, w: 4, vary: 0.4 });
    p.blend('M-110 -4 R-116 -60 -112 -100', 'M-92 -4 R-94 -50 -80 -90', 6, { cut: true, w: 5.5, vary: 0.2 });   // 白鬓
  },
};
