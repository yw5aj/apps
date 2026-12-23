// 小林：实习生。蓬松短发、大眼镜、帽衫、挂脖耳机，抱着笔记本电脑，眼睛里还有光。
import { ell, rrect } from '../press.js';
import { face } from '../face.js';
import { fist } from '../hands.js';
import { headAt, ear } from './parts.js';

export const xiaolin = {
  seed: 24, colors: { skin: '#f5dbc0', shade: '#dba588', main: '#6fa39b', grey: '#bcc6c6', blue: '#2a5583', accent: '#d2583c' },
  head: [382, 332, 1.14], neck: [380, 488], tiltK: 0.35,
  F: {
    contour: 'M-95 -100 R-101 -40 -100 6 -96 46 -78 86 -48 119 -12 138 10 142 30 137 54 118 76 86 89 46 91 6 94 -40 88 -100 Z',
    shade: 'M-110 -110L-110 160 0 160 R-38 136 -68 100 -78 60 -82 20 -88 -24 -60 -50 0 -56 60 -54 95 -38 L95 -110Z',
    under(p) { p.blend('M-100 32 R-92 76 -56 112', 'M-76 60 R-66 84 -44 110', 4, { w: 3.4, vary: 0.4 }); },
    mid: 10, cheekTone: 0.8, mouth: { sym: 1, x: 10, y: 94, w: 44 }, nose: { x: -13, y: 56, big: 0.96 },
    eye: { near: [-44, 0, 61], far: [54, 0, 52], h: 27, ir: 15, tilt: 0.0, th: 8, lash: 0.6 },
    brow: { th: 8.5, arch: 6, y: -46, nw: 62, fw: 53, slope: -0.06 },
    marks(p) { for (const [x, rx] of [[-44, 44], [55, 39]]) { p.ink(`M${x - rx} -20 R${x - rx + 6} -34 ${x} -37 ${x + rx - 6} -34 ${x + rx} -20 ${x + rx - 2} 20 ${x + rx * 0.5} 34 ${x} 36 ${x - rx * 0.6} 33 ${x - rx + 2} 18 ${x - rx} -20`, { w: 5.4, taper: [0, 0] }); p.ink(`M${x + rx * 0.45} 24L${x + rx * 0.7} 10`, { w: 4, cut: true, plate: 'all' }); } p.ink('M0 -8 R8 -15 17 -8', { w: 5.4 }); p.ink('M-88 -14L-104 -20', { w: 5.4 }); },
    sweatAt: [101, 8], expr: { surprised: { open: 1.1 } },
  },
  draw(p, E, S) {
    const h = headAt(p, E, S);
    p.part('M184 640 R200 540 300 508 L470 504 R570 540 580 640Z', { fill: 'main', ink: 8 }); p.hatch('M184 640 R200 540 300 508 L470 504 R570 540 580 640Z', { ang: 0.6, gap: 13, w: 5 });   // 兜帽
    p.part('M334 440L332 540 R346 600 388 606 436 580 436 534 L430 440Z', { fill: 'skin', margin: 0 }); p.fill('shade', 'M328 436L330 560 R360 536 402 514 434 482 L436 430Z');
    p.part('M322 552 R250 574 188 598 146 650 118 770 96 1040 L680 1040 R670 860 648 740 620 652 570 602 442 548 R430 600 384 612 340 600 322 552Z', { fill: 'main', ink: 8.5 });
    p.ink('M300 556 R330 636 388 654 440 632 466 554', { w: 6 }); p.blend('M300 590 R330 660 380 680', 'M270 600 R310 690 370 720', 2, { w: 4.4 });
    p.hatch('M96 1040 R118 770 146 650 180 606 L204 660 R180 820 186 1040Z', { ang: 0.55, gap: 14, w: 5 }); p.blend('M230 640 R240 740 230 840', 'M300 700 R310 760 300 840', 3, { w: 4.6 });
    for (const x of [352, 416]) { p.ink(`M${x} 640 R${x - 4} 700 ${x + 4} 770`, { w: 8, margin: 0, plate: 'all', cut: true, taper: [0, 0] }); p.ink(`M${x - 4} 646 R${x - 8} 700 ${x} 770`, { w: 3 }); p.ink(`M${x + 4} 646 R${x} 700 ${x + 8} 770`, { w: 3 }); p.part(rrect(x - 5, 764, 16, 26, 4), { ink: 4, margin: 0 }); }
    // 挂脖耳机
    p.ink('M286 590 R296 520 330 500', { w: 17, taper: [0, 0.2] }); p.ink('M482 586 R474 520 444 498', { w: 17, taper: [0, 0.2] });
    p.at(290, 624, 0.25, 1, () => { p.part(rrect(-30, -46, 54, 92, 24), { fill: 'accent', ink: 7, margin: 0 }); p.part(rrect(8, -38, 26, 76, 12), { fill: 'key', ink: 4, margin: 0 }); p.ink(ell(-8, 0, 13, 22), { w: 4 }); });
    p.at(480, 620, -0.25, 1, () => { p.part(rrect(-24, -44, 54, 88, 24), { fill: 'accent', ink: 7, margin: 0 }); p.part(rrect(-34, -36, 26, 72, 12), { fill: 'key', ink: 4, margin: 0 }); p.ink(ell(10, 0, 12, 20), { w: 4 }); });
    // 笔记本电脑 + 两只手
    p.at(420, 940, -0.08, 1, () => { p.part(rrect(-196, -120, 400, 280, 18), { fill: 'grey', ink: 8, margin: 0 }); p.ink('M-190 -92L200 -92', { w: 3 }); p.hatch('M-196 -120L-150 -120 -170 160 -196 160Z', { ang: 0.6, gap: 13, w: 4 });
      p.at(-100, -20, 0.15, 1, () => { p.part(ell(0, 0, 42), { fill: 'accent', ink: 5, margin: 0 }); p.text('急', 0, 0, { size: 48, plate: 'accent', cut: true }); }); p.at(80, -30, -0.1, 1, () => { p.part(rrect(-62, -30, 124, 54, 6), { fill: 'blue', ink: 5, margin: 0 }); p.text('再快一分钟', 0, -3, { size: 22, plate: 'blue', cut: true, rot: 0 }); }); p.part(ell(0, 52, 18), { ink: 4, margin: 0 }); p.text('困', 0, 52, { size: 22 }); });
    p.part('M700 1040 R704 960 676 880 640 820 L590 850 R600 930 590 1040Z', { fill: 'main', ink: 8 }); p.hatch('M700 1040 R704 960 676 880 640 820 L626 830 R660 920 650 1040Z', { ang: 0.4, gap: 14, w: 5 });
    p.at(606, 880, 0.0, 0.88, () => fist(p, { thumb: 0 }));
    p.part('M640 1040 R626 1000 640 950 L720 936 716 1040Z', { fill: 'main', ink: 7, margin: 6 }); p.ink('M650 962L716 950', { w: 4 });
    p.at(210, 930, -0.1, -0.86, () => fist(p, { thumb: 0 }), 0.86);
    h(() => { ear(p, { x: -101, y: 14 }); face(p, this.F, E); this.hair(p); });
  },
  hair(p) {
    p.part('M-108 24 R-134 10 -140 -30 -128 -50 -146 -90 -120 -130 -112 -168 -60 -184 -20 -208 40 -196 84 -190 104 -150 126 -120 116 -76 122 -40 104 -8 L92 -36 R92 -60 82 -80 L64 -46 R58 -66 46 -84 L10 -44 R6 -64 -6 -84 L-46 -36 R-50 -58 -54 -72 L-88 -30 -92 10 Z', { fill: 'key', ink: 4.4 });
    p.blend('M-40 -190 R-110 -140 -128 -60 -110 0', 'M-20 -186 R-70 -130 -84 -44', 7, { cut: true, w: 4.4, vary: 0.45 }); p.blend('M-6 -190 R-46 -130 -40 -56', 'M36 -186 R8 -130 14 -60', 6, { cut: true, w: 4.4, vary: 0.45 }); p.blend('M50 -184 R50 -130 60 -60', 'M90 -160 R108 -110 98 -40', 5, { cut: true, w: 4.4, vary: 0.45 });
    p.ink('M-10 -196 R-20 -222 0 -240', { w: 9, taper: [0, 0.8], margin: 6 }); p.ink('M20 -196 R24 -216 44 -224', { w: 8, taper: [0, 0.8], margin: 6 });
  },
};
