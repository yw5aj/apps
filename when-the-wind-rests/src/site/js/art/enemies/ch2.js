// 第二章【染布阵】的纸怪
import { ribbon, barcode, mface, limb, boot, hand, ell, rrect, poly, star } from './kit.js';

// 一张「标准脸」：同款和爆款都用它
export function sameFace(p, x, y, s, o = {}) {
  p.at(x, y, o.rot || 0, s, () => {
    p.part('M-58 -20 R-60 -70 0 -84 60 -70 58 -20 54 30 34 60 0 74 -34 60 -54 30 -58 -20Z', { fill: o.fill || [], ink: 6 / Math.max(0.5, s) ** 0.6, margin: o.margin });
    p.part('M-64 0 R-72 -78 0 -100 72 -78 64 0 L50 -30 R30 -56 0 -58 -30 -56 -50 -30Z', { fill: o.hair || 'key', ink: 4, margin: o.margin }); if (s > 0.6) p.blend('M-10 -94 R-50 -80 -56 -24', 'M10 -94 R50 -80 56 -24', 7, { cut: true, w: 4.4 });
    if (s > 0.45) mface(p, 0, -2, 0.62, { e: o.e || 'happy', m: o.m || 'smile', gap: 38, r: 20, my: 44, mw: 34, brow: o.brow || 0, tongue: 'zhu' });
    else { for (const d of [-1, 1]) p.ink(`M${d * 24 - 12} 2 R${d * 24} -9 ${d * 24 + 12} 2`, { w: 8 }); p.ink('M-20 30 R0 42 20 30', { w: 8 }); }
    if (o.cheek !== 0) for (const d of [-1, 1]) p.fill('zhu', ell(d * 34, 20, 9, 7), 0.8);
  });
}

export const tongkuan = {   // 同款：手拉手的剪纸拉花
  name: '同款', w: 900, h: 640, colors: { zhu: '#d2543f', dian: '#3a6a9a' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    for (let i = 0; i < 5; i++) {
      const x = 110 + i * 170, y = 220 + (L ? [30, -20, 50, 0, 36][i] : A ? Math.abs(i - 2) * 20 - 30 : 0), c = L ? ['dian', 'zhu', [], 'zhu', 'dian'][i] : 'dian';
      if (i < 4) { const y2 = 220 + (L ? [-20, 50, 0, 36][i] : A ? Math.abs(i - 1) * 20 - 30 : 0); p.part(`M${x + 34} ${y + 116} R${x + 84} ${(y + y2) / 2 + 176} ${x + 136} ${y2 + 116} L${x + 136} ${y2 + 150} R${x + 84} ${(y + y2) / 2 + 214} ${x + 34} ${y + 150}Z`, { fill: c, ink: 6.5 }); }
      if (i === 0) p.part(`M${x - 34} ${y + 116} L${x - 84} ${y + 170} ${x - 66} ${y + 194} ${x - 24} ${y + 156}Z`, { fill: c, ink: 6.5 }); if (i === 4) p.part(`M${x + 34} ${y + 116} L${x + 84} ${y + 170} ${x + 66} ${y + 194} ${x + 24} ${y + 156}Z`, { fill: c, ink: 6.5 });
      p.part(`M${x - 15} ${y + 50}L${x + 15} ${y + 50} ${x + 18} ${y + 104} ${x - 18} ${y + 104}Z`, { ink: 6 });
      p.part(`M${x - 34} ${y + 90} L${x + 34} ${y + 90} ${x + 44} ${y + 200} ${x + 84} ${y + 330} ${x + 34} ${y + 340} ${x + 32} 596 ${x + 8} 600 ${x + 4} ${y + 344} ${x - 4} ${y + 344} ${x - 8} 600 ${x - 32} 596 ${x - 34} ${y + 340} ${x - 84} ${y + 330} ${x - 44} ${y + 200}Z`, { fill: c, ink: 7.5 });
      p.ink(`M${x} ${y + 100}L${x} ${y + 330}`, { w: 3, cut: true, plate: ['dian', 'zhu'] });
      for (const [dx, dy, r] of [[-24, 250, 15], [24, 250, 15], [0, 292, 13], [-46, 306, 11], [46, 306, 11]]) { p.cut(['dian', 'zhu'], star(x + dx, y + dy, r, r * 0.4, 6)); } p.cut(['dian', 'zhu'], poly(x, y + 132, x + 15, y + 154, x, y + 176, x - 15, y + 154));
      const odd = i === 3; sameFace(p, x, y, 1.02, { rot: L ? (i - 2) * 0.08 : 0, e: L ? ['closed', 'wide', 'side', 'happy', 'half'][i] : H ? 'x' : odd && !A ? 'side' : 'happy', m: L ? ['smile', 'o', 'wavy', 'shout', 'line'][i] : A ? 'shout' : H ? 'wavy' : odd ? 'line' : 'smile' });
    }
    // 中缝折线
    for (const x of [195, 365, 535, 705]) p.ink(`M${x} 90L${x} 180`, { w: 3, margin: 0, taper: [0.2, 0.2] });
  },
};

export const cuihuo = {   // 催货：快递单裹成的木乃伊
  name: '催货', w: 660, h: 760, colors: { zhu: '#d0432f', teng: '#e0b46a', dian: '#33608c' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    for (const [x, s] of [[262, -1], [388, 1]]) { p.part(`M${x - 48} 540 L${x + 48} 540 ${x + 42 + s * 6} 730 ${x - 42 + s * 10} 730Z`, { fill: 'teng', ink: 8 }); for (let i = 0; i < 4; i++) p.part(`M${x - 54} ${556 + i * 46} L${x + 54} ${544 + i * 46 + s * 14} ${x + 54} ${584 + i * 46 + s * 14} ${x - 54} ${596 + i * 46}Z`, { ink: 6 }); }
    const arm = (x0, y0, x1, y1, n) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); p.at(x0, y0, a, 1, () => { p.part(`M-20 -36L${l} -28 ${l + 30} 0 ${l} 30 -20 36Z`, { fill: 'teng', ink: 7.5 }); for (let i = 0; i < n; i++) p.part(`M${i * 40 + 4} -42 L${i * 40 + 34} -38 ${i * 40 + 22} 40 ${i * 40 - 10} 40Z`, { ink: 6 }); if (n > 3) { barcode(p, 50, -20, 26, 34); } }); };
    if (L) arm(190, 320, 130, 480, 4); else arm(A ? 420 : 200, A ? 320 : 330, A ? 600 : 90, A ? 280 : 260, 4); 
    const B = 'M190 260 R330 220 460 260 L490 420 470 580 R330 606 184 580 L166 420Z'; p.part(B, { fill: 'teng', ink: 8.5 });
    const label = (x, y, w, h, a, t, c) => p.at(x, y, a, 1, () => { p.part(rrect(-w / 2, -h / 2, w, h, 3), { ink: 6.5, margin: 6 }); if (c) { p.fill(c, rrect(-w / 2 + 3, -h / 2 + 3, w - 6, h * 0.42, 2)); } barcode(p, -w / 2 + 12, h * 0.02, w * 0.6, h * 0.34); p.ink(`M${-w / 2 + 12} ${h * 0.42}L${w * 0.1} ${h * 0.42}`, { w: 3 }); if (t) p.text(t, 0, -h * 0.26, { size: h * 0.36, plate: c || 'key', cut: !!c }); });
    label(318, 284, 300, 84, 0.05, '', 0); label(350, 366, 320, 96, -0.09, '到哪了', 'dian'); label(300, 456, 330, 100, 0.08, '今天能发吗', 'zhu'); label(330, 548, 330, 96, -0.05, '加急件', 'dian');
    // 头
    p.turn(326, 170, L ? 0.16 : A ? 0.1 : -0.04, () => {
      p.part('M216 160 R210 60 326 40 440 60 440 160 432 230 326 256 224 234 216 160Z', { fill: 'teng', ink: 8.5 }); p.part('M212 170 L442 150 438 208 218 224Z', { fill: 'key', ink: 5, margin: 0 });
      for (const x of [284, 374]) { if (L) p.ink(`M${x - 24} 186 R${x} 200 ${x + 24} 184`, { w: 9, cut: true }); else if (H) { p.ink(`M${x - 16} 172L${x + 16} 202`, { w: 8, cut: true }); p.ink(`M${x + 16} 172L${x - 16} 202`, { w: 8, cut: true }); } else { p.cut('key', ell(x, 187, 23, 19)); p.fill('zhu', ell(x + 4, 187, 11)); p.fill('key', ell(x + 5, 187, 4)); } }
      const strip = (d, t) => { p.part(d, { ink: 6.5, margin: 4 }); }; strip('M208 120 L444 96 446 140 210 168Z'); strip('M222 74 L430 60 440 98 212 116Z'); strip('M214 226 L440 206 430 250 232 262Z'); strip('M256 46 L390 40 430 66 224 80Z'); barcode(p, 236, 128, 90, 22); p.text('催', 392, 118, { size: 40, plate: 'zhu' }); p.ink('M340 240L410 232', { w: 4 }); barcode(p, 250, 236, 70, 16);
    });
    arm(L ? 462 : 456, 330, L ? 520 : 610, L ? 490 : A ? 370 : 300, L ? 4 : 4);
    if (L) ribbon(p, 'M200 600 R120 640 80 700 200 720 300 716', 40, '已签收', { fill: 0, size: 28, from: 60 }); else { ribbon(p, 'M200 590 R130 610 90 570 50 610', 34); ribbon(p, 'M430 74 R500 40 540 84 600 60', 30); }
  },
};

export const zhekou = {   // 折扣：拿剪刀剪自己
  name: '折扣', w: 700, h: 760, colors: { zhu: '#d0432f', teng: '#e8b84a', dian: '#33608c', skin: '#f0d2ae' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', off = L ? 0 : A ? 74 : 44;
    // 下半身
    limb(p, 'M290 620L276 716', { w: 26, fill: 'dian' }); limb(p, 'M390 620L402 716', { w: 26, fill: 'dian' }); boot(p, 274, 726, 1.1); boot(p, 404, 726, 1.1);
    p.part('M220 470 L460 430 466 640 212 640Z', { fill: 'zhu', ink: 8 }); p.hatch('M220 470L280 460 270 640 212 640Z', { ang: 0.6, gap: 13, w: 5 }); p.ink('M340 456L342 636', { w: 5 }); p.part(ell(360, 540, 9), { ink: 4, margin: 0 });
    // 上半身，沿虚线错开
    p.bend(([x, y]) => [x + off, y - off * 0.3], () => {
      limb(p, L ? 'M240 330L180 420 200 500' : 'M250 330L170 390 140 480', { w: 26, fill: 'zhu' });
      p.part('M230 290 R340 256 450 290 L462 412 218 452Z', { fill: 'zhu', ink: 8 }); p.hatch('M230 290L286 274 280 442 218 452Z', { ang: 0.6, gap: 13, w: 5 }); p.ink('M340 280L342 428', { w: 5 }); p.part(ell(360, 350, 9), { ink: 4, margin: 0 }); p.part('M296 272 L340 330 384 272 340 296Z', { ink: 5.5, margin: 0 });
      p.part(rrect(318, 236, 44, 48, 6), { fill: 'skin', ink: 6 }); p.part(ell(340, 168, 88, 84), { fill: 'skin', ink: 8 });
      p.part('M246 160 R240 80 340 66 440 80 434 160 L410 128 270 128Z', { fill: 'key', ink: 5 }); p.blend('M330 74 R260 84 256 146', 'M350 74 R420 84 424 146', 9, { cut: true, w: 4.6 });
      mface(p, 344, 172, 0.95, { e: L ? 'closed' : H ? 'x' : 'wide', m: L ? 'smile' : 'grin', gap: 36, r: 21, my: 44, mw: 38, brow: L ? 0 : -0.7 });
      // 头上吊牌
      p.ink('M400 100 R450 60 490 70', { w: 5, margin: 6 }); p.at(520, 106, L ? 0.3 : 0.1, 1, () => { p.part('M-62 -44 L50 -44 72 0 50 44 -62 44Z', { fill: 'teng', ink: 7 }); p.part(ell(54, 0, 7), { ink: 3.6, margin: 0 }); p.text(L ? '不卖' : '5折', -10, -2, { size: 54 }); });
      limb(p, L ? 'M440 330L500 420 490 500' : 'M430 330L520 380 500 430', { w: 26, fill: 'zhu' });
    });
    // 虚线剪口
    for (let i = 0; i < 7; i++) p.ink(`M${190 + i * 46} ${486 - i * 7}L${214 + i * 46} ${482 - i * 7}`, { w: 7, margin: 5, taper: [0, 0] });
    // 大剪刀
    if (!L) p.at(A ? 250 : 210, A ? 474 : 490, -0.14, 1, () => {
      const o = A ? 0.5 : 0.28; for (const s of [-1, 1]) p.at(0, 0, s * o, 1, () => { p.part(`M-14 -17 L236 ${s * 2 - 2} 240 ${s * 3 + 4} -14 17Z`, { ink: 7 }); p.fill('dian', `M-10 ${s * 13}L230 ${s * 4} 200 ${s * -1} -10 ${s * 2}Z`, 0.5); p.ink('M20 0L190 0', { w: 3 }); });
      for (const s of [-1, 1]) p.at(0, 0, -s * o * 1.1, 1, () => { p.part(ell(-88, s * 14, 50, 36), { fill: 'teng', ink: 8 }); p.part(ell(-88, s * 14, 29, 18), { ink: 6, margin: 0 }); }); p.part(ell(0, 0, 14), { fill: 'teng', ink: 6, margin: 0 });
    }); else p.at(120, 690, 0.1, 0.9, () => { for (const s of [-1, 1]) p.at(0, 0, s * 0.05, 1, () => p.part('M-14 -14 L200 -2 204 4 -14 14Z', { ink: 7 })); for (const s of [-1, 1]) { p.part(ell(-60, s * 30, 42, 28), { fill: 'teng', ink: 7 }); p.part(ell(-60, s * 30, 22, 13), { ink: 5, margin: 0 }); } });
    if (!L) { hand(p, A ? 180 : 134, A ? 450 : 472, 0.3, 1, { fill: 'skin' }); } else { hand(p, 202, 516, 1.5, 0.9, { fill: 'skin' }); hand(p, 490, 516, 1.5, 0.9, { fill: 'skin' }); }
  },
};

export const baokuan = {   // BOSS 爆款：千张脸叠成的大面具
  name: '爆款', boss: 1, w: 1080, h: 1080, colors: { zhu: '#cf4530', dian: '#2f5f92', teng: '#e6b349' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    // 背后竹架与布幌
    p.part('M516 860 L566 860 580 1050 502 1050Z', { fill: 'teng', ink: 8 }); p.part('M330 1020 L750 1020 780 1056 300 1056Z', { fill: 'teng', ink: 8 }); for (let i = 0; i < 6; i++) p.ink(`M${340 + i * 74} 1038L${390 + i * 74} 1038`, { w: 5 });
    for (const s of [-1, 1]) p.bend(([x, y]) => [540 + s * (x - 540), y], () => { p.part('M840 380 R960 330 1040 380 L1020 560 1050 760 L980 730 930 770 880 720 R900 560 840 380Z', { fill: 'dian', ink: 8.5 }); for (let i = 0; i < 9; i++) p.cut('dian', star(900 + (i % 3) * 48, 440 + ((i / 3) | 0) * 90, 20, 8, 8)); p.blend('M870 420 R920 560 900 710', 'M1010 400 R990 560 1010 720', 4, { w: 4.6 }); });
    // 面具轮廓
    const M = 'M540 60 R760 80 900 220 940 440 900 660 780 850 640 940 540 960 440 940 300 850 180 660 140 440 180 220 320 80 540 60Z'; p.part(M, { fill: 'dian', ink: 12 });
    p.clip(M, () => {   // 小脸阵
      const cols = 17; for (let r = 0; r < 19; r++) for (let c = 0; c < cols; c++) {
        const x = 150 + c * 50 + (r % 2) * 25, y = 70 + r * 50, nx = (x - 540) / 400, ny = (y - 500) / 450; if (nx * nx + ny * ny > 1.06) continue;
        const dx = L ? (p.r() - 0.5) * 26 : 0, dy = L ? p.r() * 26 : 0, sh = Math.hypot(nx + 0.2, ny + 0.25), z = 0.36 - sh * 0.05;
        const cx = x + dx, cy = y + dy, f = L ? ['dian', 'zhu', 'teng', null][(r * 7 + c * 3) % 4] : null;
        p.fill('key', ell(cx, cy, 25, 27)); p.cut('all', ell(cx, cy + 3, 18, 19)); if (f) p.fill(f, ell(cx, cy + 3, 18, 19)); else if (nx > 0.35 || ny > 0.55) p.fill('dian', ell(cx, cy + 3, 18, 19), 0.45);
        for (const d of [-1, 1]) p.ink(`M${cx + d * 8 - 4} ${cy + 3} R${cx + d * 8} ${cy - 1} ${cx + d * 8 + 4} ${cy + 3}`, { w: 3.4, chip: 0 }); p.ink(`M${cx - 7} ${cy + 11} R${cx} ${cy + 15 + (L ? (c % 3) * -5 : 0)} ${cx + 7} ${cy + 11}`, { w: 3.4, chip: 0 });
      }
    });
    p.ink(M, { w: 12 });
    // 大五官：黑洞洞的眼和嘴，边缘朱红
    const br = L ? 20 : A ? -26 : 0;
    for (const s of [-1, 1]) p.bend(([x, y]) => [540 + s * (x - 540), y], () => {
      const e = L ? 'M610 440 R690 480 800 430 L804 452 R690 512 606 462Z' : 'M600 450 R640 360 730 340 830 380 850 420 R810 480 720 496 640 490 600 450Z'; p.part(e, { fill: 'zhu', ink: 10, margin: 0 });
      if (!L) { p.part('M628 446 R660 386 730 370 806 400 820 422 R780 460 716 470 656 468 628 446Z', { fill: 'key', ink: 5, margin: 0 }); if (H) { p.ink('M690 390L760 450', { w: 16, cut: true }); p.ink('M760 390L690 450', { w: 16, cut: true }); } else { p.part(ell(724, 420, 32), { fill: 'teng', ink: 6, margin: 0 }); p.fill('key', ell(720, 422, 12)); } }
      p.part(`M590 ${360 + br * 0.6} R650 ${270 - br * 0.4} 760 ${240 - br} 880 ${300 - br} L870 ${326 - br} R760 ${290 - br} 670 ${312 - br * 0.3} 600 ${386 + br * 0.6}Z`, { fill: 'key', ink: 6, margin: 0 }); for (let i = 0; i < 6; i++) p.ink(`M${640 + i * 40} ${318 - i * 8 - br * 0.6}L${668 + i * 38} ${282 - i * 4 - br * 0.6}`, { w: 5, cut: true });
      p.fill('zhu', ell(770, 590, 62, 50), 0.9); p.ink('M720 590 R740 550 790 550 820 590 800 622 760 620 750 596 776 584', { w: 7 });
    });
    p.part('M540 400 R510 520 470 590 R480 640 540 640 600 640 610 590 R570 520 540 400Z', { fill: 'zhu', ink: 9, margin: 0 }); p.fill('key', ell(510, 612, 13, 9)); p.fill('key', ell(570, 612, 13, 9)); p.ink('M536 440 R520 530 494 580', { w: 6, cut: true, plate: 'zhu' });
    const mo = L ? 'M400 740 R540 780 680 740 L676 764 R540 806 404 764Z' : A ? 'M350 690 R540 740 730 690 R720 840 620 890 540 900 460 890 360 840 350 690Z' : 'M340 690 R540 760 740 690 R710 800 540 830 370 800 340 690Z'; p.part(mo, { fill: 'zhu', ink: 10, margin: 0 });
    if (!L) { const inn = A ? 'M384 726 R540 766 696 726 R680 826 540 862 400 826 384 726Z' : 'M382 724 R540 780 698 724 R660 780 540 798 420 780 382 724Z'; p.part(inn, { fill: 'key', ink: 5, margin: 0 }); p.clip(inn, () => { for (let i = 0; i < 9; i++) { const x = 400 + i * 35, y = 754 - Math.abs(i - 4) * 7; p.cut('all', rrect(x - 14, y - 34, 27, A ? 46 : 38, 4)); } if (A) for (let i = 0; i < 7; i++) p.cut('all', rrect(436 + i * 30, 838 - Math.abs(i - 3) * 6, 24, 40, 4)); }); }
    // 额头
    p.part(star(540, 200, 120, 88, 14), { fill: 'zhu', ink: 9, margin: 0 }); p.text(L ? '样' : '爆', 540, 198, { size: 118, plate: 'zhu', cut: true });
    p.at(850, 170, 0.2, 1, () => { p.part(rrect(-112, -44, 224, 88, 10), { fill: 'teng', ink: 8 }); p.text(L ? '限量1件' : '月销1000+', 0, 0, { size: L ? 48 : 40 }); });
  },
};
