// 董阿奶：靛蓝头帕、银耳坠、蓝布衫套紫坎肩，抱着胳膊，手里还捏着刻刀。一脸不好惹。
// variant 'uniform'：第五章送信时换上的旧邮差绿制服（和 3D 的 palette 1 对应）
import { ell, rrect } from '../press.js';
import { face } from '../face.js';
import { fist } from '../hands.js';
import { headAt, ear, wrinkles, dyeFlower } from './parts.js';

export const anai = {
  seed: 76, colors: { skin: '#eccaa2', shade: '#c98d66', main: '#4f7656', dian: '#2a4d78', grey: '#b9bfb6', accent: '#c8402f' },
  setup(o) { return o.variant === 'uniform' ? {} : { colors: { ...this.colors, main: '#7f9fc4', vest: '#5f4868', gold: '#e0a83a' } }; },
  head: [384, 322, 1.14], neck: [384, 500], tiltK: 0.35,
  F: {
    contour: 'M-97 -104 R-104 -40 -103 10 -102 56 -94 96 -66 128 -20 148 10 152 38 147 72 127 92 94 98 56 97 10 99 -40 95 -104 Z',
    shade: 'M-114 -114L-114 170 0 170 R-46 142 -80 108 -88 66 -86 20 -90 -24 -70 -72 0 -84 60 -80 97 -60 L97 -114Z',
    under(p) { p.blend('M-106 40 R-100 90 -62 124', 'M-84 66 R-76 96 -46 124', 6, { w: 3.8, vary: 0.4 }); },
    mid: 10, sweatAt: [103, 4], cheekTone: 0.8, mouth: { sym: 1, x: 10, y: 98, w: 63, lw: 6 }, nose: { x: -15, style: 'man', y: 60, len: 0.66, big: 1.02 },
    mouthMap: { flat: 'frown', line: 'frown', smile: 'smile', pout: 'frown', o: 'sigh' },
    eye: { near: [-44, 2, 58], far: [54, 2, 50], h: 14.5, ir: 10.5, tilt: 0.05, th: 8, lash: 0, bag: 0.9, open: 0.74, low: 0.9, crease: 1.7, flat: 0.9, dark: 0.5 },
    brow: { th: 8.5, arch: 5, y: -30, nw: 66, fw: 57, slope: 0.17, hair: 5 },
    expr: { normal: { mouth: 'frown', knit: 1 }, smile: { brow: [-8, -2, 3] }, laugh: { brow: [-14, -4, 3] }, sad: { brow: [-18, 3, 0] }, surprised: { brow: [-22, -12, 3] }, cry: { brow: [-22, 4, 0] }, tired: { brow: [-12, 2, 0] }, blush: { brow: [-10, -4, 2], mouth: 'smirk' }, smug: { mouth: 'grin' }, deadpan: { open: 0.55, sweat: 0, brow: [0, -10, 0], brow2: [2, 0, 0] } },
    marks(p, E) {
      const up = E.mouth === 'laugh' || E.mouth === 'smirk' || E.mouth === 'grin' ? -5 : 4;
      wrinkles(p, [['M-31 56 R-47 74 -49 ' + (104 + up), 5], ['M49 52 R59 68 55 ' + (96 + up), 4.6], ['M-54 -78 R-4 -90 62 -78', 4], ['M-40 -64 R6 -74 52 -66', 3.4], ['M-89 -8 R-97 -4 -103 4', 3], ['M-87 4 R-95 12 -99 22', 3], ['M-85 14 R-91 24 -93 34', 2.8], ['M-67 38 R-57 48 -41 50', 3], ['M-9 126 R9 132 27 124', 3.6], ['M-19 72 R-23 80 -19 88', 2.6]]);
      p.fill('shade', 'M-31 56 R-47 74 -49 104 -41 100 -39 76 -31 56Z');
    },
  },
  draw(p, E, S, o = {}) {
    const h = headAt(p, E, S), uni = o.variant === 'uniform';
    p.part('M306 450L300 560 R320 620 392 640 470 610 474 550 L462 440Z', { fill: 'skin' }); p.fill('shade', 'M302 440L300 580 R350 552 420 530 466 490 L466 430Z');
    wrinkles(p, [['M320 546 R370 556 420 540', 4], ['M326 568 R380 580 440 556', 3.6]]); p.blend('M306 500L340 560', 'M330 496L366 540', 3, { w: 3.6 });
    if (uni) {   // 制服
    p.part('M300 552 R240 580 176 604 128 652 100 760 84 1040 L700 1040 R690 860 672 740 644 650 594 604 520 576 476 548 L392 680Z', { fill: 'main', ink: 8.5 });
    p.part('M306 556 L392 700 476 552 R440 610 392 622 340 606 306 556Z', { ink: 5, margin: 0 }); p.fill('grey', 'M330 598L392 700 420 654 R380 640 330 598Z');
    p.part('M304 546 L262 576 288 660 L384 716 R340 640 304 546Z', { fill: 'main', ink: 6.5, margin: 0 }); p.part('M476 544 L522 574 500 660 L398 716 R450 640 476 544Z', { fill: 'main', ink: 6.5, margin: 0 });
    for (const [x, m] of [[296, 1], [486, -1]]) p.at(x, 620, 0.5 * m, 1, () => { p.part(rrect(-20, -13, 40, 26, 3), { fill: 'accent', ink: 4, margin: 0 }); p.ink('M-12 -5L0 4 12 -5', { w: 3, cut: true, plate: 'all', taper: [0, 0] }); });   // 领章：小信封
    p.ink('M392 716 L396 800', { w: 6 }); p.part(ell(380, 752, 10), { ink: 4, margin: 0 });
    } else this.plain(p);
    p.fill('main', 'M84 1040 R100 760 128 652 170 612 L186 660 R160 800 170 1040Z');
    p.hatch('M84 1040 R100 760 128 652 170 612 L190 660 R164 780 160 860Z', { ang: 0.55, gap: 14, w: 5 }); p.hatch('M644 650 R690 760 700 1040 L640 900 600 700Z', { ang: 0.55, gap: 14, w: 5 });
    if (uni) { p.blend('M226 620 R230 720 260 800', 'M300 680 R320 740 330 790', 4, { w: 5 }); p.blend('M560 620 R550 720 520 790', 'M470 690 R460 740 450 790', 3, { w: 5 }); }
    // 抱胳膊：远臂在下
    p.part('M690 930 R640 990 520 1000 300 960 L240 900 L300 830 R420 850 540 830 610 780Z', { fill: 'main', ink: 8, margin: 0 }); p.hatch('M690 930 R640 990 520 1000 400 984 L430 920 R560 930 660 860Z', { ang: 0.5, gap: 14, w: 4.6 });
    // 近侧小拳捏刻刀
    p.at(214, 812, -0.2, 0.9, () => { p.part('M-9 60L-8 -96 8 -96 9 60Z', { fill: 'accent', ink: 5 }); p.part('M-8 -96L-10 -150 6 -186 9 -96Z', { ink: 5 }); p.fill('grey', 'M0 -98L0 -168 6 -186 9 -96Z'); fist(p, { old: 1 }); });
    p.part('M96 830 R110 950 200 968 330 960 460 930 540 880 L510 788 R400 840 300 868 230 858 150 780Z', { fill: 'main', ink: 8.5 });
    p.hatch('M96 830 R110 950 200 968 330 960 460 930 540 880 L530 850 R430 900 300 924 200 920 130 800Z', { ang: 0.5, gap: 14, w: 5 }); p.blend('M250 868 R230 890 210 890', 'M330 862 R316 890 300 906', 4, { w: 4.6 });
    if (uni) { p.ink('M500 792 R520 830 526 884', { w: 5 }); p.ink('M486 800 R504 836 510 890', { w: 3 }); }
    p.at(572, 806, 0.78, -1, () => fist(p, { old: 1, thumb: 0 }), 1);
    if (!uni) {   // 白袖口，压一道红边（盖住手腕根）
      p.part('M426 812 L450 800 R486 840 514 892 L490 904 R464 852 426 812Z', { fill: 'accent', ink: 4, margin: 0 }); p.part('M444 803 L472 789 R512 832 538 880 L511 894 R484 842 444 803Z', { ink: 5.5, margin: 0 });
    }
    h(() => {
      p.part('M96 -120 R112 -60 104 -10 96 20 L84 0 80 -100Z', { ink: 5 }); p.blend('M92 -110 R104 -50 98 6', 'M84 -100 R94 -50 90 0', 3, { w: 3.6 });
      ear(p, { x: -106, y: 18, s: 1.12, lobe: 6 });
      p.part(ell(-110, 86, 13, 17), { fill: 'grey', ink: 5 }); p.part(ell(-110, 86, 4, 6), { ink: 2.6, margin: 0 }); p.ink('M-110 62L-110 72', { w: 4 });
      face(p, this.F, E); this.hair(p);
    });
  },
  /** 便服：立领大襟蓝布衫，外套紫坎肩，黄滚边、银扣 */
  plain(p) {
    p.part('M300 552 R240 580 176 604 128 652 100 760 84 1040 L700 1040 R690 860 672 740 644 650 594 604 520 576 476 548 R444 604 392 618 336 606 300 552Z', { fill: 'main', ink: 8.5 });
    const vest = 'M284 562 L226 588 R214 650 232 730 226 900 L566 900 R556 730 574 650 560 588 L494 556 R450 626 392 638 330 626 284 562Z';
    p.part(vest, { fill: 'vest', ink: 7, margin: 0 });
    p.clip(vest, () => {
      p.fill('vest', 'M284 562 L226 588 R214 650 232 730 226 900 L262 900 R262 740 250 650 284 562Z'); p.hatch('M560 588 R574 650 556 730 566 900 L520 900 R526 740 528 660 540 590Z', { ang: 0.55, gap: 13, w: 4.4 });
      p.blend('M440 670 R436 730 424 790', 'M506 640 R500 720 484 790', 4, { w: 4.6 }); p.blend('M300 740 R306 770 304 800', 'M370 700 R366 750 356 796', 3, { w: 4.4 });
      const seam = 'M396 634 R372 690 306 716 262 770 254 900'; p.ink(seam, { w: 19, taper: [0, 0], nib: 0 }); p.ink(seam, { w: 12, cut: true, plate: 'all', taper: [0, 0], nib: 0, chip: 0 }); p.ink(seam, { w: 12, plate: 'gold', taper: [0, 0], nib: 0, chip: 0 });
    });
    for (const [x, y, a] of [[376, 672, -0.7], [312, 712, -0.3], [264, 768, -0.9]]) p.at(x, y, a, 1, () => { p.part('M-24 -5 L24 -5 24 5 -24 5Z', { fill: 'vest', ink: 3.4, margin: 0 }); p.part(ell(0, 0, 10, 9), { fill: 'grey', ink: 4, margin: 0 }); });
    p.part('M290 538 R334 592 392 602 446 588 486 534 L498 562 R452 628 392 640 326 628 278 568Z', { fill: 'main', ink: 6.5, margin: 0 }); p.ink('M286 560 R334 614 392 626 450 612 492 554', { w: 3 }); p.ink('M396 604L396 636', { w: 4 });   // 立领
  },
  hair(p) {
    // 花白鬓发
    p.part('M-60 -120 R-104 -90 -116 -40 -114 14 L-100 26 R-96 -10 -90 -50 L-40 -92 40 -96 86 -72 96 -90 60 -130Z', { ink: 4.6 });
    p.blend('M-64 -112 R-104 -70 -108 14', 'M-30 -106 R-74 -76 -94 -30', 7, { w: 3.8, vary: 0.4 }); p.blend('M-20 -110 R20 -112 50 -92', 'M40 -118 R70 -104 90 -82', 3, { w: 3.6 });
    // 头帕：层层缠起，尾巴甩到左后
    p.part('M-108 -84 L-150 -40 -176 30 -150 44 R-132 0 -96 -50Z', { fill: 'dian', ink: 6 }); p.white('M-140 -36L-160 24', 4); p.white('M-122 -46L-148 26', 3, { plate: 'dian' });
    const sc = 'M-116 -66 R-134 -120 -96 -176 -10 -204 70 -192 114 -140 108 -84 R60 -118 0 -122 -60 -110 -116 -66Z';
    p.part(sc, { fill: 'dian', ink: 7 });
    p.clip(sc, () => {
      p.ink('M-116 -66 R-60 -110 0 -122 60 -118 108 -84', { w: 20, cut: true, plate: 'dian', taper: [0, 0], nib: 0 });
      for (let i = 0; i < 17; i++) { const t = i / 16, x = -110 + t * 214, y = -74 - Math.sin(t * 3.0 + 0.1) * 48; p.fill('accent', ell(x, y + 1, 4.4)); }
      p.ink('M-122 -90 R-60 -138 0 -146 70 -140 116 -104', { w: 5 }); p.ink('M-110 -140 R-40 -150 40 -176 90 -176', { w: 5 });
      dyeFlower(p, -46, -164, 24, 6, 'dian'); dyeFlower(p, 50, -160, 20, 5, 'dian'); p.hatch('M70 -192 R114 -140 112 -96 L92 -106 R90 -150 60 -190Z', { ang: 0.6, gap: 11, w: 4 });
    });
  },
};
