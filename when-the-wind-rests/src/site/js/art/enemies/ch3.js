// 第三章【云雾径】的纸怪
import { ribbon, barcode, mface, limb, boot, hand, ell, rrect, poly, star, arc } from './kit.js';

export const daka = {   // 打卡：手掌就是脸，指纹是五官
  name: '打卡', w: 640, h: 760, colors: { skin: '#efc79e', zhu: '#d0432f', tai: '#5d8a5a' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', sp = A ? 1.25 : L ? 0.7 : 1;
    limb(p, 'M280 640L268 716', { w: 20 }); limb(p, 'M364 640L384 716', { w: 20 }); boot(p, 266, 728, 1, 'tai'); boot(p, 386, 728, 1, 'tai');
    const F = [[196, 320, -0.24, 170, 34], [272, 280, -0.07, 214, 37], [352, 282, 0.08, 204, 36], [424, 326, 0.25, 158, 32]];
    const finger = (x, y, a, l, w, i) => p.at(x, y, a * sp + (L ? (i - 1.5) * 0.16 : 0), 1, () => { const k = L ? 0.7 : 1; p.part(`M${-w} 60 L${-w} ${-l * k + w} R${-w * 0.8} ${-l * k + 4} 0 ${-l * k - 8} ${w * 0.8} ${-l * k + 4} ${w} ${-l * k + w} L${w} 60Z`, { fill: 'skin', ink: 8, margin: 11 }); const t = -l * k + w; for (let j = 0; j < 4; j++) p.ink(arc(0, t + 4, 6 + j * 7, -3.4, 0.3, 8 + j * 9), { w: 3.6, chip: 0 }); p.ink(`M${-w + 8} ${-l * 0.36 * k} R0 ${-l * 0.36 * k + 8} ${w - 8} ${-l * 0.36 * k}`, { w: 4.4 }); });
    F.forEach((f, i) => finger(...f, i));
    p.at(470, 500, 0.95 * sp, 1, () => { p.part('M-44 60 L-40 -80 R-34 -124 0 -130 34 -124 40 -80 L48 70Z', { fill: 'skin', ink: 8 }); for (let j = 0; j < 4; j++) p.ink(arc(0, -88, 6 + j * 7, -3.4, 0.3, 8 + j * 9), { w: 3.6, chip: 0 }); });
    const P = 'M160 330 R310 270 462 340 L486 500 R470 600 420 664 L230 664 R160 590 156 470Z'; p.part(P, { fill: 'skin', ink: 8.5, edge: 'M160 340 L156 470 R160 590 230 664 L420 664 R470 600 486 520' }); p.hatch('M160 330 L196 316 R190 460 210 580 250 664 L230 664 R160 590 156 470Z', { ang: 0.6, gap: 13, w: 5 });
    // 眼 = 斗纹；嘴 = 掌纹
    for (const x of [252, 382]) { if (L) { for (let j = 0; j < 3; j++) p.ink(`M${x - 40 + j * 7} ${432 + j * 9} R${x} ${456 + j * 9} ${x + 40 - j * 7} ${432 + j * 9}`, { w: 5, chip: 0 }); } else { for (let j = 0; j < 5; j++) p.ink(ell(x, 440, 12 + j * 9, 10 + j * 8, 0.3), { w: 4.2, nib: 0.6, chip: 0 }); p.fill('key', ell(x, 440, 9)); if (H) { p.ink(`M${x - 34} 408L${x + 34} 472`, { w: 9 }); p.ink(`M${x + 34} 408L${x - 34} 472`, { w: 9 }); } } }
    p.ink('M206 380 R260 356 306 384', { w: 6 }); p.ink('M336 384 R384 356 436 376', { w: 6 });
    if (A) { mface(p, 318, 530, 1.4, { e: 'none', m: 'shout', my: 20, mw: 52 }); } else { p.ink(L ? 'M240 540 R318 590 400 540' : 'M220 560 R270 530 318 556 368 580 424 546', { w: 9 }); p.ink('M244 590 R320 620 396 590', { w: 5 }); p.ink('M260 616 R320 640 380 616', { w: 4 }); }
    // 打卡章
    p.at(L ? 520 : 536, L ? 650 : 236, L ? 0.8 : 0.2, 1, () => { p.part(ell(0, 0, 74), { ink: 5 }); p.ink(ell(0, 0, 64), { w: 8, plate: 'zhu', nib: 0 }); if (L) p.text('没来', 0, 0, { size: 48, plate: 'zhu' }); else { p.text('第365天', 0, 26, { size: 24, plate: 'zhu' }); p.ink('M-32 -14L-8 6 36 -40', { w: 14, plate: 'zhu', taper: [0, 0.3] }); } });
  },
};

export const songchigan = {   // 松弛感：硬摆瑜伽树式，青筋暴起
  name: '松弛感', w: 640, h: 800, colors: { skin: '#f0cda6', tai: '#7fa27c', zhu: '#d0432f', dian: '#3b6690' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    p.bend(([x, y]) => [x + 6, y * 0.962 + 28], () => this.body(p, L, A, H));
  },
  body(p, L, A, H) {
    p.part('M90 744 L560 738 590 782 60 786Z', { fill: 'dian', ink: 8 }); p.ink('M100 762L560 758', { w: 4, cut: true, plate: 'dian' });
    if (L) {   // 终于摊成一滩
      p.part('M110 700 R160 620 260 610 L430 620 R520 640 560 700 L560 744 100 746Z', { fill: 'tai', ink: 8.5 }); p.hatch('M110 700 R160 620 260 610 L250 650 R180 660 150 744 L100 746Z', { ang: 0.6, gap: 13, w: 5 });
      limb(p, 'M480 660L560 690 600 740', { w: 34, fill: 'skin' }); limb(p, 'M180 650L90 690 60 746', { w: 34, fill: 'skin' }); p.part(ell(310, 536, 104, 92), { fill: 'skin', ink: 8 }); p.part('M208 520 R200 440 310 426 420 440 414 520 L380 476 240 480Z', { fill: 'key', ink: 5 }); p.part(ell(312, 408, 38, 32), { fill: 'key', ink: 5 }); mface(p, 312, 540, 1, { e: 'closed', m: 'o', gap: 40, r: 22, my: 40, mw: 34 }); p.text('Z', 460, 440, { size: 60 }); p.text('Z', 510, 380, { size: 40 }); return;
    }
    // 站立腿、盘起的腿
    p.part('M290 520 L360 520 356 640 366 740 300 744 292 640Z', { fill: 'tai', ink: 8 }); p.part('M300 736 L366 730 R410 740 420 756 L300 758Z', { fill: 'skin', ink: 6.5 }); for (const x of [380, 394, 406]) p.ink(`M${x} 744L${x + 2} 754`, { w: 3.4 });
    p.part('M340 500 R430 520 520 600 R500 640 470 640 L330 640 324 600 420 590 330 560Z', { fill: 'tai', ink: 8 }); p.part('M340 600 R300 590 272 612 L280 640 344 640Z', { fill: 'skin', ink: 6 });
    const B = 'M244 330 R320 306 404 330 L390 440 400 540 R320 566 250 540 L262 440Z'; p.part(B, { fill: 'tai', ink: 8 }); p.hatch('M244 330L280 320 290 540 250 540 262 440Z', { ang: 0.6, gap: 13, w: 5 }); p.text('松弛', 326, 430, { size: 60, plate: 'tai', cut: true });
    // 双臂上举合十（attack 时劈下来）
    if (A) { limb(p, 'M390 340L500 320 590 370', { w: 34, fill: 'skin' }); limb(p, 'M260 340L160 300 90 220', { w: 34, fill: 'skin' }); hand(p, 604, 376, 0.3, 1.2, { fill: 'skin' }); hand(p, 84, 206, -2, 1.2, { fill: 'skin' }); }
    else { limb(p, 'M260 340L170 250 200 130 296 60', { w: 34, fill: 'skin' }); limb(p, 'M390 340L480 250 450 130 348 60', { w: 34, fill: 'skin' }); p.part('M322 -4 R290 20 288 80 L354 80 R352 20 322 -4Z', { fill: 'skin', ink: 6.5 }); p.ink('M322 4L321 80', { w: 4.6 }); }
    const vein = (x, y, s, r) => p.at(x, y, r || 0, s, () => { p.ink('M-20 -16 R-4 -10 0 0 M20 -16 R8 -8 0 0 M0 0 R-2 14 6 26', { w: 9, plate: 'zhu', chip: 0 }); }); for (const [x, y, r] of [[186, 220, 0.6], [468, 210, -0.5], [212, 150, 1]]) if (!A) vein(x, y, 0.8, r);
    p.part(rrect(300, 268, 46, 60, 6), { fill: 'skin', ink: 6 }); vein(334, 306, 0.6);
    p.part(ell(322, 200, 84, 86), { fill: 'skin', ink: 8 }); p.part('M236 190 R232 112 322 102 412 112 408 190 L380 150 264 152Z', { fill: 'key', ink: 5 }); p.part(ell(322, 96, 30, 26), { fill: 'key', ink: 5, margin: 6 }); p.blend('M314 106 R260 120 248 170', 'M330 106 R384 120 398 170', 7, { cut: true, w: 4.4 }); p.ink('M238 160 R320 138 406 158', { w: 11, plate: 'zhu', taper: [0, 0] });
    mface(p, 322, 208, 1, { e: H ? 'x' : A ? 'wide' : 'closed', m: A ? 'shout' : 'clench', gap: 38, r: 22, my: 40, mw: 42, brow: 0.9 }); vein(384, 172, 1); vein(262, 176, 0.8, 0.3);
    for (const [x, y] of [[438, 170], [452, 230], [206, 236]]) p.part(`M${x} ${y - 16} R${x + 9} ${y + 4} ${x} ${y + 12} ${x - 9} ${y + 4} ${x} ${y - 16}Z`, { fill: 'dian', ink: 4 });
    for (const s of [-1, 1]) for (const i of [0, 1]) p.ink(`M${322 + s * (150 + i * 24)} 560 R${322 + s * (166 + i * 24)} 600 ${322 + s * (150 + i * 24)} 640 ${322 + s * (164 + i * 24)} 676`, { w: 7, margin: 6 });
  },
};

export const ribao = {   // 日报：长卷轴写着写着把自己裹住
  name: '日报', w: 700, h: 760, colors: { zhu: '#d0432f', dian: '#3b6690', skin: '#f0d2ae', teng: '#dfb469' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', x0 = 330;
    // 头先画，再一圈圈裹上来
    p.turn(x0, 250, L ? -0.1 : 0, () => p.bend(([x, y]) => [x, y + 26], () => {
      p.part(ell(x0, 180, 96, 92), { fill: 'skin', ink: 8 }); p.part(`M${x0 - 104} 176 R${x0 - 110} 80 ${x0} 66 ${x0 + 110} 80 ${x0 + 104} 176 L${x0 + 70} 128 ${x0 + 20} 150 ${x0 - 20} 120 ${x0 - 70} 146Z`, { fill: 'key', ink: 5 }); p.blend(`M${x0 - 10} 74 R${x0 - 80} 90 ${x0 - 92} 150`, `M${x0 + 10} 74 R${x0 + 80} 90 ${x0 + 92} 150`, 11, { cut: true, w: 4.6 });
      mface(p, x0, 190, 1.05, { e: L ? 'closed' : H ? 'x' : A ? 'wide' : 'half', m: L ? 'smile' : A ? 'shout' : 'none', gap: 40, r: 22, my: 40, mw: 34, brow: L ? 0 : -0.8, lid: 'skin' });
      for (const s of [-1, 1]) p.ink(ell(x0 + s * 42, 190, 32, 30), { w: 5.6, nib: 0 }); p.ink(`M${x0 - 12} 186L${x0 + 12} 186`, { w: 5 });
    }));
    const T = ['今日完成', '明日计划', '今日完成', '风险同步', '今日完成'], n = L ? 3 : 5, bh = L ? 84 : 92;
    if (L) p.part('M250 270 R330 250 410 270 L440 640 220 640Z', { fill: 'dian', ink: 8 });
    for (let i = n - 1; i >= 0; i--) {
      const y = (L ? 440 : 262) + i * (L ? 86 : 90), w = 150 + i * 16 + (L ? 60 : 0), t = 18 - i * 2;
      p.part(`M${x0 - w} ${y + t} R${x0} ${y + 44} ${x0 + w} ${y - t} L${x0 + w + 4} ${y + bh - t} R${x0} ${y + bh + 44} ${x0 - w - 4} ${y + bh + t}Z`, { ink: 8 });
      p.fill('teng', `M${x0 - w} ${y + t} L${x0 - w + 44} ${y + t + 12} ${x0 - w + 42} ${y + bh + t + 12} ${x0 - w - 4} ${y + bh + t}Z`); p.hatch(`M${x0 - w} ${y + t} L${x0 - w + 40} ${y + t + 11} ${x0 - w + 38} ${y + bh + t + 10} ${x0 - w - 4} ${y + bh + t}Z`, { ang: 0.6, gap: 12, w: 4.4 });
      const s = T[i], k = 46; [...s].forEach((c, j) => { const X = x0 - 86 + j * 56; p.text(c, X, y + 78 - ((X - x0) / w) ** 2 * 14, { size: k - 4, plate: i % 2 ? 'dian' : 'key' }); }); p.ink(`M${x0 + w - 44} ${y + 34}L${x0 + w - 14} ${y + 28}`, { w: 4 }); p.ink(`M${x0 + w - 44} ${y + 54}L${x0 + w - 20} ${y + 50}`, { w: 4 }); p.fill('zhu', rrect(x0 + w - 46, y + 66 - t, 24, 20, 2));
    }
    // 卷尾
    ribbon(p, L ? 'M150 690 R90 710 64 650 100 616 126 646' : 'M150 690 R90 712 60 650 90 604 122 630 112 656', 50); 
    // 举笔的手
    if (!L) { limb(p, A ? 'M470 320L560 300 576 200' : 'M480 340L570 320 580 230', { w: 26, fill: 'dian' }); const hx = A ? 578 : 582, hy = A ? 180 : 214; hand(p, hx, hy, -1.5, 0.95, { fill: 'skin' }); p.at(hx + 4, hy - 30, A ? 0.6 : 0.3, 1, () => { p.part('M-9 60L-9 -110 9 -110 9 60Z', { fill: 'zhu', ink: 5.5 }); p.part('M-14 -108 R-22 -150 0 -190 22 -150 14 -108Z', { fill: 'key', ink: 5 }); p.white('M-4 -120 R-8 -146 0 -172', 4); }); }
    else { limb(p, 'M410 320L500 380 530 470', { w: 26, fill: 'dian' }); hand(p, 536, 488, 1.2, 0.95, { fill: 'skin' }); }
  },
};

export const tangpingkpi = {   // BOSS 躺平KPI：莲座卧佛，光轮是饼图和进度条
  name: '躺平KPI', boss: 1, w: 1180, h: 1080, colors: { zhu: '#cf4530', teng: '#e6b349', tai: '#6f9670', dian: '#33608c', skin: '#f1d3ae' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', cx = 590, cy = 430, V = (r, a) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
    const sec = (r0, r1, a0, a1) => { let s = 'M' + V(r0, a0), n = Math.max(2, Math.ceil((a1 - a0) / 0.12)); for (let i = 0; i <= n; i++) s += 'L' + V(r1, a0 + (a1 - a0) * i / n); for (let i = n; i >= 0; i--) s += 'L' + V(r0, a0 + (a1 - a0) * i / n); return s + 'Z'; };
    // 光轮外圈火焰
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, w = 0.11; p.part(`M${V(368, a - w)} Q${V(400, a - w * 0.4)} ${V(L ? 396 : A ? 452 : 428, a + 0.07)} Q${V(392, a + w * 0.5)} ${V(368, a + w)}Z`, { fill: i % 2 ? 'zhu' : 'teng', ink: 6 }); }
    p.part(ell(cx, cy, 376), { fill: 'teng', ink: 10 });
    // 进度条环
    const pct = L ? 0.12 : 0.986; p.part(ell(cx, cy, 340), { ink: 7, margin: 0 }); p.fill('tai', sec(276, 338, -1.57, -1.57 + 6.283 * pct)); p.ink(ell(cx, cy, 276), { w: 7 }); for (let i = 0; i < 60; i++) p.ink(`M${V(i % 5 ? 326 : 312, i * 0.10472)}L${V(338, i * 0.10472)}`, { w: i % 5 ? 3.4 : 5, taper: [0, 0] }); p.hatch(sec(276, 338, 1.2, 3.4), { ang: 0.6, gap: 14, w: 4.4 });
    // 饼图
    let a = -1.57; for (const [k, c] of [[0.42, 'dian'], [0.27, 'zhu'], [0.19, 'teng'], [0.12, 'tai']]) { const e = a + k * 6.283; const ex = c === 'zhu' ? 14 : 0, m = (a + e) / 2; p.bend(([x, y]) => [x + Math.cos(m) * ex, y + Math.sin(m) * ex], () => { p.part(sec(0, 262, a, e), { fill: L ? [] : c, ink: 7, margin: 0 }); if (c === 'dian' || c === 'tai') p.hatch(sec(0, 262, a, e), { ang: m, gap: 17, w: 5, cut: !L, plate: L ? 'key' : c }); }); a = e; }
    p.text('冥想', cx + 150, cy - 90, { size: 54, plate: L ? 'key' : 'dian', cut: !L }); p.text('日落', cx - 160, cy - 60, { size: 46, plate: L ? 'key' : 'teng', cut: 0 }); 
    for (const [t, ang] of [['打卡率', -2.5], ['松弛度', -0.55]]) [...t].forEach((c, i) => { const q = ang + (i - 1) * 0.16; p.at(cx + Math.cos(q) * 306, cy + Math.sin(q) * 306, q + 1.57, 1, () => p.text(c, 0, 0, { size: 42, plate: 'all', cut: !L })); });
    // 莲座
    const pet = (x, y, s, r, f) => p.at(x, y, r, s, () => { p.part('M0 -110 R56 -60 62 0 40 50 0 64 -40 50 -62 0 -56 -60 0 -110Z', { fill: f, ink: 8 / s }); p.ink('M0 -84 R34 -46 38 0 20 36 0 44 -20 36 -38 0 -34 -46 0 -84Z', { w: 4 / s, cut: true, plate: f }); p.blend('M-14 -50 R-20 0 -10 36', 'M14 -50 R20 0 10 36', 3, { w: 4 }); });
    for (let i = 0; i < 9; i++) pet(190 + i * 100, 860 - Math.sin(i / 8 * Math.PI) * -6, 1, (i - 4) * 0.13, 'tai'); 
    p.part('M150 900 R590 850 1030 900 L980 990 R590 1030 200 990Z', { fill: 'teng', ink: 9 }); for (let i = 0; i < 10; i++) pet(200 + i * 87, 940, 0.86, (i - 4.5) * 0.09, i % 2 ? 'zhu' : 'teng');
    p.part('M250 1000 R590 1036 930 1000 L950 1050 230 1050Z', { fill: 'zhu', ink: 9 }); p.part(rrect(400, 984, 380, 66, 8), { fill: 'teng', ink: 8, margin: 0 }); p.text('躺平KPI', 590, 1016, { size: 50 });
    // 横躺的身体（头在左，手撑头）
    const by = L ? 30 : 0;
    p.bend(([x, y]) => [x, y + by], () => {
      p.part('M430 640 R560 600 700 650 820 690 940 740 1010 770 L1040 800 1020 836 R800 860 560 850 400 846 360 780Z', { fill: 'zhu', ink: 10 });
      p.blend('M470 660 R600 700 760 760 980 800', 'M400 790 R560 820 760 836 990 826', 6, { w: 6 }); p.hatch('M360 780 R400 846 560 850 800 860 1020 836 L1000 806 R780 826 560 810 420 800Z', { ang: 0.3, gap: 15, w: 5 }); p.ink('M440 650 R560 640 640 720 R700 780 860 800', { w: 12, cut: true, plate: 'zhu' });
      p.part('M1000 770 R1050 750 1086 770 1080 800 1040 812 1010 830Z', { fill: 'skin', ink: 7 }); for (const x of [1056, 1068, 1078]) p.ink(`M${x} 764L${x - 4} 776`, { w: 4 });
      // 搭在身上的手，拿着手机
      limb(p, 'M520 690L640 740 740 720', { w: 52, fill: 'zhu' }); hand(p, 770, 714, -0.2, 1.5, { fill: 'skin' }); p.at(806, 680, 0.3, 1, () => { p.part(rrect(-34, -58, 68, 112, 9), { fill: 'key', ink: 6 }); p.part(rrect(-26, -48, 52, 88, 4), { fill: 'dian', ink: 3, margin: 0 }); p.ink('M-18 20L-6 0 4 10 18 -24', { w: 6, cut: true, plate: 'dian' }); });
      // 撑头的胳膊
      p.part('M350 800 R300 760 290 690 L330 640 380 660 R390 730 440 780 430 830Z', { fill: 'zhu', ink: 8.5 });
      p.turn(330, 580, L ? -0.3 : -0.16, () => {
        p.part('M300 420 R300 330 400 316 500 330 506 430 506 540 480 610 400 634 320 610 298 540 300 420Z', { fill: 'skin', ink: 9.5 }); p.part('M284 470 R260 460 256 510 262 580 290 590Z', { fill: 'skin', ink: 7 });
        const hr = 'M290 470 R286 330 400 304 518 330 516 470 L496 410 R400 372 310 410Z'; p.part(ell(402, 292, 50, 38), { fill: 'key', ink: 7 }); p.blend('M366 292 R380 262 410 258', 'M380 316 R410 290 440 290', 4, { cut: true, w: 5 }); p.part(hr, { fill: 'key', ink: 7 }); p.blend('M396 312 R310 330 302 420', 'M410 312 R500 330 506 420', 13, { cut: true, w: 5 });
        // 推到额头上的真丝眼罩
        p.part('M296 384 R400 350 510 384 L512 430 R470 452 420 428 L390 428 R340 452 296 430Z', { fill: 'dian', ink: 7 }); for (const x of [346, 462]) p.ink(`M${x - 24} 406 R${x} 420 ${x + 24} 406`, { w: 6, cut: true, plate: 'dian' });
        mface(p, 404, 496, 1.35, { e: H ? 'x' : A ? 'wide' : 'half', m: L ? 'o' : A ? 'shout' : 'smile', gap: 40, r: 22, my: 50, mw: L ? 40 : 34, lid: 'skin', brow: A ? 0.8 : 0 }); p.ink('M404 500 R396 530 408 532', { w: 5 }); if (L) p.text('Z', 540, 330, { size: 90 });
      });
      hand(p, 300, 640, -1.4, 1.5, { fill: 'skin' });
    });
    if (A) for (const [x, y, t] of [[130, 220, '日报'], [1040, 260, '打卡'], [1060, 520, '复盘']]) p.at(x, y, (x - 590) / 2600, 1, () => { p.part(rrect(-74, -44, 148, 88, 8), { ink: 7.5 }); p.text(t, 0, 0, { size: 58, plate: 'zhu' }); });
  },
};
