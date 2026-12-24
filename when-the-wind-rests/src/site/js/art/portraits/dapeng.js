// 大鹏：卖烤乳扇的。圆脸寸头大白牙，旧骑手冲锋衣外系围裙，手里永远递给你一串。
import { ell, rrect } from '../press.js';
import { face } from '../face.js';
import { fist } from '../hands.js';
import { headAt, ear, wrinkles } from './parts.js';

export const dapeng = {
  seed: 29, colors: { skin: '#ecc198', shade: '#c5865e', main: '#e3ac3c', grey: '#c6cbc6', blue: '#2f5c86', cream: '#f3e2b2', accent: '#c8402f' },
  head: [374, 338, 1.18], neck: [376, 498], tiltK: 0.35,
  F: {
    contour: 'M-92 -146 L-100 -104 R-108 -40 -109 10 -112 54 -100 98 -68 132 -20 150 10 153 38 149 76 130 99 96 108 54 102 10 101 -40 96 -104 90 -146 Z',
    shade: 'M-124 -118L-124 170 0 170 R-50 144 -86 110 -96 66 -92 20 -96 -30 -88 -80 L-88 -118Z',
    under(p) { p.blend('M-116 44 R-108 92 -66 128', 'M-92 72 R-80 100 -50 126', 5, { w: 3.6, vary: 0.4 }); },
    mid: 10, oneTear: 1, sweatAt: [-68, -72], cheekTone: 1.2, mouth: { sym: 1, x: 10, y: 94, w: 68 }, nose: { x: -15, style: 'man', y: 56, len: 0.5, big: 1.05 }, mouthMap: { flat: 'smile', smile: 'grin' },
    eye: { near: [-44, 0, 56], far: [54, 0, 48], h: 17, ir: 11.5, tilt: -0.02, th: 8.5, lash: 0, open: 0.95, crease: 1, dark: 0.4 },
    brow: { th: 14, arch: 5, y: -36, nw: 66, fw: 57, slope: -0.02 },
    expr: { normal: { cheek: 1 }, smile: { eye: 'arc' } },
    marks(p) { p.at(-74, 78, 0.5, 1, () => { p.part(rrect(-20, -8, 40, 16, 6), { ink: 3.6, margin: 0 }); p.fill('grey', rrect(-7, -6, 14, 12, 1)); }); },
  },
  draw(p, E, S) {
    const h = headAt(p, E, S);
    p.part('M300 450L296 570 R330 620 386 630 460 600 466 556 L460 450Z', { fill: 'skin' }); p.fill('shade', 'M296 446L294 590 R344 560 414 540 462 506 L464 440Z'); p.ink('M310 560 R380 580 446 552', { w: 3.6 });
    p.part('M296 556 R222 582 150 610 100 670 74 790 58 1040 L716 1040 R708 860 684 740 648 662 590 612 470 552 L386 680Z', { fill: 'main', ink: 9 });
    p.part('M294 540 L262 580 R300 660 376 712 L388 676 R320 630 294 540Z', { fill: 'main', ink: 7 }); p.part('M470 536 L500 576 R474 650 396 712 L386 676 R446 620 470 536Z', { fill: 'main', ink: 7 });
    // 反光条
    for (const d of ['M92 706 R150 730 240 736 L238 772 R150 766 84 744Z', 'M668 700 R620 726 540 734 L542 770 R620 762 678 738Z']) { p.part(d, { fill: 'grey', ink: 5, margin: 0 }); p.hatch(d, { ang: -0.8, gap: 12, w: 3 }); }
    p.ink('M382 712 R388 760 386 800', { w: 8 }); p.hatch('M58 1040 R74 790 100 670 140 620 L170 680 R140 840 150 1040Z', { ang: 0.55, gap: 14, w: 5 }); p.hatch('M716 1040 R708 860 684 740 650 670 L626 660 R656 800 650 1040Z', { ang: 0.55, gap: 14, w: 5 });
    const ap = 'M246 786 L270 780 R390 820 500 778 L528 784 548 1040 226 1040Z'; p.part(ap, { ink: 7, margin: 0 }); p.ink('M270 786 L254 620', { w: 13, plate: 'blue', taper: [0, 0] }); p.ink('M500 784L520 610', { w: 13, plate: 'blue', taper: [0, 0] }); for (const [a, b] of [['M262 786L246 616', 'M278 786L262 612'], ['M492 784L512 606', 'M508 784L528 612']]) { p.ink(a, { w: 3.4 }); p.ink(b, { w: 3.4 }); }
    p.clip(ap, () => { p.fill('blue', 'M200 860L600 860 600 876 200 876Z'); p.fill('blue', 'M200 1000L600 1000 600 1040 200 1040Z'); }); p.text('烤乳扇', 372, 930, { size: 74, plate: 'accent' }); p.hatch('M246 786 L270 780 R262 900 252 1040 L226 1040Z', { ang: 0.5, gap: 13, w: 4 });
    // 乳扇串
    p.part('M728 1040 R730 950 700 880 660 826 L570 846 R560 940 556 1040Z', { fill: 'main', ink: 8.5 }); p.hatch('M728 1040 R730 950 700 880 660 826 L640 836 R676 930 668 1040Z', { ang: 0.4, gap: 14, w: 5 }); p.part('M566 836L666 812 672 842 572 868Z', { fill: 'grey', ink: 6, margin: 0 });
    p.at(612, 744, 0.12, 1, () => {
      p.part('M-7 130L-6 -270 6 -270 7 130Z', { fill: 'skin', ink: 5 });
      const m = 'M-10 -70 R-64 -90 -76 -140 -58 -190 -72 -240 -40 -290 6 -300 44 -286 70 -240 56 -196 74 -146 58 -92 10 -70Z'; p.part(m, { fill: ['cream'], ink: 7 });
      p.ink('M-56 -110 R-10 -86 50 -108', { w: 5 }); p.ink('M-66 -160 R-10 -132 62 -158', { w: 5 }); p.ink('M-60 -210 R-10 -184 58 -208', { w: 5 }); p.ink('M-54 -254 R-6 -232 54 -254', { w: 5 });
      for (const d of ['M-50 -128 R-20 -112 10 -118 40 -132 L30 -142 R0 -130 -40 -140Z', 'M-46 -226 R-10 -206 44 -228 L34 -240 R0 -224 -40 -238Z']) p.fill('accent', d);   // 玫瑰酱
      p.fill('shade', 'M20 -74 R58 -92 74 -146 56 -196 70 -240 44 -286 L30 -280 R50 -240 36 -196 52 -146 20 -74Z');
      fist(p);
    });
    h(() => { ear(p, { x: -110, y: 18, s: 1.1 }); face(p, this.F, E); this.hair(p); });
  },
  hair(p) {   // 寸头：短刀痕
    const d = 'M-110 6 L-118 -20 R-128 -70 -118 -130 -80 -176 -8 -196 62 -186 108 -144 114 -92 100 -48 L94 -62 R92 -88 84 -104 R40 -124 0 -126 -50 -118 -82 -92 L-94 -44 Z';
    p.part(d, { fill: 'key', ink: 4 }); p.gouges(d, 190, { len: 15, w: 4, dir: (x, y) => Math.atan2(y + 20, x - 4), spread: 0.4 });
    for (let i = 0; i < 26; i++) { const a = Math.PI * (1.04 + 0.92 * i / 25), x = Math.cos(a) * 118 - 4, y = -78 + Math.sin(a) * 116; p.ink(`M${x} ${y}L${x + Math.cos(a) * 12} ${y + Math.sin(a) * 12}`, { w: 5, taper: [0, 0.8], margin: 4 }); }
  },
};
