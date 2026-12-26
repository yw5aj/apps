// 陆一鸣：躺平大师。道士髻、圆眼镜、亚麻袍、智能手表。连放松都绷着。
import { ell, rrect } from '../press.js';
import { face } from '../face.js';
import { openHand } from '../hands.js';
import { headAt, ear, wrinkles } from './parts.js';

export const luyiming = {
  seed: 38, colors: { skin: '#f1d5b8', shade: '#cb9c7e', main: '#9fae97', grey: '#c6c7ba', wood: '#c08a4c', accent: '#c8402f' },
  head: [378, 344, 1.12], neck: [378, 500], tiltK: 0.35,
  F: {
    contour: 'M-82 -146 L-93 -104 R-98 -40 -97 8 -91 50 -76 94 -48 130 -14 154 10 159 30 153 54 130 74 94 86 50 89 8 92 -40 88 -104 82 -146 Z',
    shade: 'M-112 -112L-112 170 0 170 R-38 146 -68 110 -78 66 -80 20 -88 -30 -80 -76 L-84 -112Z',
    under(p) { p.blend('M-100 36 R-92 84 -54 126', 'M-78 66 R-68 98 -40 126', 6, { w: 3.4, vary: 0.4 }); },
    mid: 10, mouth: { sym: 1, x: 10, y: 101, w: 51 }, nose: { x: -15, style: 'man', y: 61, len: 1, big: 0.98 },
    eye: { near: [-44, 1, 56], far: [54, 1, 48], h: 15.5, ir: 10.5, tilt: 0.02, th: 7, lash: 0, bag: 0.7, open: 0.85, crease: 1.2, flat: 0.5 },
    brow: { th: 9, arch: 5, y: -40, nw: 66, fw: 57, slope: 0.06 },
    expr: { normal: { eye: 'open', open: 0.8, mouth: 'flat', brow: [2, -2, 1] }, smile: { eye: 'arc' }, tired: { open: 0.6 }, closed: { mouth: 'line' } },
    sweatAt: [-72, -66],
    marks(p) {
      // 短须
      p.blend('M-92 60 R-80 104 -46 136 0 154', 'M-76 84 R-62 112 -34 134 6 144', 7, { w: 4, vary: 0.4 }); p.at(-10, 0, 0, 1, () => { p.blend('M10 82 R-4 86 -14 98', 'M18 81 R12 85 6 90', 3, { w: 4, vary: 0.1 }); p.blend('M26 81 R40 86 46 96', 'M22 81 R28 86 32 90', 3, { w: 4, vary: 0.1 }); p.blend('M-6 122 R0 144 10 156', 'M44 120 R40 140 26 156', 7, { w: 4.4, vary: 0.25 }); });
      // 圆眼镜
      for (const [x, rx] of [[-44, 41], [54, 36]]) { p.ink(ell(x, 3, rx, 38), { w: 5.6, nib: 0.2 }); p.ink(`M${x - rx * 0.6} -14L${x - rx * 0.3} -22`, { w: 4, cut: true, plate: 'all' }); }
      p.ink('M-4 -2 R7 -10 19 -3', { w: 5 }); p.ink('M-85 -2L-100 -8', { w: 5 });
    },
  },
  draw(p, E, S) {
    const h = headAt(p, E, S);
    p.part('M320 460L318 570 R340 630 388 640 440 610 440 556 L434 460Z', { fill: 'skin' }); p.fill('shade', 'M314 456L314 590 R352 562 402 540 438 510 L438 450Z'); p.ink('M400 560 R406 580 398 600', { w: 3.4 }); p.blend('M320 526L384 508', 'M320 552L366 538', 3, { w: 3.4 });
    p.part('M316 556 R250 588 184 612 138 664 108 780 84 1040 L696 1040 R688 860 664 740 632 660 576 610 440 552 L380 740Z', { fill: 'grey', ink: 8 });
    p.part('M318 552 R320 640 384 770 L452 1040 380 1040 R340 860 290 740 L276 590Z', { ink: 6.5, margin: 0 }); p.part('M440 550 R440 640 390 760 L374 730 R400 640 440 550Z', { ink: 6, margin: 0 }); p.part('M440 550 L478 572 R474 680 412 800 L386 756 R430 660 440 550Z', { ink: 6.5, margin: 0 });
    p.ink('M300 584 R308 700 366 830 410 1040', { w: 3 }); p.ink('M460 566 R456 680 402 780', { w: 3 });
    p.hatch('M84 1040 R108 780 138 664 170 624 L200 680 R176 840 190 1040Z', { ang: 0.55, gap: 13, w: 4.4 }); p.hatch('M696 1040 R688 860 664 740 640 676 L610 660 R640 800 636 1040Z', { ang: 0.55, gap: 13, w: 4.4 }); p.blend('M220 640 R230 800 220 1020', 'M290 760 R310 880 320 1020', 4, { w: 4.4 }); p.blend('M500 620 R520 700 510 780', 'M580 640 R600 740 600 800', 3, { w: 4.4 });
    // 木珠串
    for (let i = 0; i < 25; i++) { const t = i / 24, x = 300 + t * 168, y = 604 + Math.sin(t * Math.PI) * 236; p.part(ell(x, y, 11), { fill: 'wood', ink: 4, margin: 0 }); } p.part(ell(384, 852, 17), { fill: 'accent', ink: 5, margin: 0 });
    // 手：放松的手势，手腕上是表
    p.part('M708 1040 R714 960 690 900 646 860 L540 880 R490 920 470 1040Z', { fill: 'grey', ink: 8 }); p.hatch('M708 1040 R714 960 690 900 646 860 L624 868 R660 940 650 1040Z', { ang: 0.4, gap: 13, w: 4.4 }); p.blend('M556 894 R520 940 510 1030', 'M626 880 R636 940 626 1030', 4, { w: 4.4 });
    p.at(588, 754, 0.04, -1.0, () => openHand(p), 1.0);
    p.at(590, 838, 0.05, 1, () => { p.part(rrect(-40, -20, 80, 40, 6), { fill: 'key', ink: 5, margin: 4 }); p.part(rrect(-30, -28, 60, 56, 10), { ink: 6 }); p.fill('main', rrect(-24, -22, 48, 44, 6)); p.text('6:00', 0, -5, { size: 21, rot: 0 }); p.ink('M-18 13L10 13', { w: 5, plate: 'accent', taper: [0, 0] }); });
    h(() => { ear(p, { x: -100, y: 18 }); face(p, this.F, E); this.hair(p); });
  },
  hair(p) {
    p.part('M-78 -243L84 -219 82 -208 -80 -231Z', { fill: 'wood', ink: 4 });   // 簪子从发髻里穿过去，中间那截被头发挡住
    p.part('M-20 -190 R-46 -220 -36 -258 4 -274 42 -256 46 -216 28 -188Z', { fill: 'key', ink: 5 }); p.blend('M-24 -204 R-28 -240 4 -264', 'M34 -204 R38 -240 14 -264', 6, { cut: true, w: 4, vary: 0.3 }); p.ink('M-34 -196 R4 -182 38 -194', { w: 11, plate: 'accent', margin: 4 });
    p.part('M-100 14 L-110 -6 R-122 -60 -112 -124 -72 -176 0 -194 62 -182 102 -138 106 -90 96 -44 L88 -56 R86 -84 78 -104 R40 -126 4 -128 R-50 -116 -76 -88 L-88 -40 Z', { fill: 'key', ink: 4.6 });
    p.blend('M-104 -20 R-108 -90 -10 -184', 'M-78 -84 R-50 -120 0 -180', 7, { cut: true, w: 4, vary: 0.35 }); p.blend('M-20 -122 R0 -150 6 -184', 'M96 -70 R90 -130 20 -184', 9, { cut: true, w: 4, vary: 0.35 });
    p.ink('M-84 -70 R-96 -20 -86 40', { w: 5, taper: [0.1, 0.8] }); p.ink('M70 -112 R92 -80 86 -40', { w: 4, taper: [0.1, 0.8] });
  },
};
