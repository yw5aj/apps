// 序章 + 第一章【循环巷】的纸怪
import { ribbon, mface, limb, boot, hand, ell, rrect, poly, star } from './kit.js';

export const weidu = {   // 未读99+：小红点堆成的一团
  name: '未读99+', w: 640, h: 720, colors: { zhu: '#d0432f', teng: '#e8b84a' },
  draw(p, pose) {
    const L = pose === 'loose', H = pose === 'hurt', A = pose === 'attack', n = ['1', '3', '12', '5', '99+', '8', '27', '2', '66', '4', '19', '7'];
    limb(p, 'M250 560L236 676'); limb(p, 'M370 560L392 676'); boot(p, 236, 682); boot(p, 392, 682);
    const dots = [];
    for (let i = 0; i < 38; i++) { const a = i * 2.39996, q = 60 + Math.sqrt(i) * 34, k = H ? 1.22 : 1; dots.push([310 + Math.cos(a) * q * k, 390 + Math.sin(a) * q * 0.96 * k + (L ? Math.max(0, 40 - i) * 0.5 : 0), 30 + ((i * 37) % 23) - i * 0.2, i]); }
    dots.sort((a, b) => b[3] - a[3]);
    for (const [x, y, r, i] of dots) { p.part(ell(x, y, r), { fill: L && i % 3 ? [] : 'zhu', ink: 5.5 }); if (i > 5 && !L) p.text(n[i % n.length], x, y, { size: r * (n[i % n.length].length > 2 ? 0.72 : 1.05), plate: 'zhu', cut: true, rot: 0.2 }); p.ink(`M${x - r * 0.6} ${y - r * 0.45} R${x - r * 0.3} ${y - r * 0.75} ${x} ${y - r * 0.78}`, { w: 3.6, cut: true, plate: 'zhu' }); }
    const f = ell(306, 384, 128, 122); p.part(f, { fill: L ? [] : 'zhu', ink: 8 }); p.hatch('M178 384 R196 480 306 506 416 480 434 384 R400 470 306 474 212 466 178 384Z', { ang: 0.5, gap: 12, w: 4.6 });
    mface(p, 306, 362, 1.25, { e: L ? 'closed' : H ? 'x' : 'wide', m: L ? 'smile' : A ? 'shout' : H ? 'wavy' : 'clench', gap: 42, r: 24, brow: L ? -0.4 : A ? 1 : 0, my: 54, tongue: 'teng' });
    limb(p, A ? 'M430 420L520 330 548 220' : 'M430 420L506 400 536 300'); const by = A ? 150 : 226, bx = A ? 556 : 540;
    p.at(bx, by, A ? 0.2 : L ? 0.5 : 0.08, 1, () => { p.part(rrect(-84, -56, 168, 104, 14), { fill: L ? [] : 'teng', ink: 7.5 }); p.text(L ? '0' : '99+', 0, -4, { size: 78, plate: L ? 'key' : 'key', rot: 0.02 }); });
    limb(p, L ? 'M186 430L130 500 140 560' : 'M184 420L110 380 90 300'); hand(p, L ? 140 : 88, L ? 566 : 292, L ? 1.6 : -1.7, 0.8);
  },
};

export const zaima = {   // 在吗：只露半个头，后面拖着长长的「对方正在输入」
  name: '在吗', w: 860, h: 700, colors: { tai: '#7fb27a', dian: '#3b6690', skin: '#f0d2ae' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', up = A ? -46 : L ? 26 : 0;
    // 尾巴：输入中…的纸带
    ribbon(p, L ? 'M300 570 R420 640 560 640 720 636' : 'M300 560 R380 640 480 656 560 610 624 530 690 520 760 580 830 610', 58, L ? '对方已睡' : '对方正在输入…', { fill: 'dian', cut: true, plate: 'all', size: 42, from: 80 });
    // 头：只露到眼睛
    p.turn(280, 330, A ? 0.06 : -0.05, () => {
      p.part(`M128 ${360 + up} R112 ${240 + up} 160 ${140 + up} 280 ${106 + up} 400 ${140 + up} 446 ${240 + up} 430 ${360 + up}Z`, { fill: 'skin', ink: 8 });
      const hr = `M120 ${290 + up} R100 ${190 + up} 160 ${100 + up} 280 ${74 + up} 410 ${100 + up} 462 ${190 + up} 440 ${290 + up} L424 ${220 + up} 380 ${190 + up} 340 ${222 + up} 296 ${184 + up} 250 ${222 + up} 200 ${188 + up} 150 ${226 + up}Z`; p.part(hr, { fill: 'key', ink: 5 });
      p.blend(`M250 ${84 + up} R170 ${120 + up} 134 ${230 + up}`, `M320 ${84 + up} R400 ${110 + up} 432 ${220 + up}`, 17, { cut: true, w: 5, vary: 0.4 });
      mface(p, 288, 272 + up, 1.5, { e: L ? 'closed' : H ? 'x' : A ? 'wide' : 'side', m: 'none', gap: 48, r: 25, brow: L ? 0 : -0.7 });
    });
    // 气泡当盾牌
    const b = 'M60 330 R64 306 90 304 L470 296 R498 298 500 324 L508 560 R504 588 476 590 L196 598 130 668 136 600 88 600 R62 596 60 572Z'; p.part(b, { fill: L ? [] : 'tai', ink: 9 }); p.ink('M78 340L82 560', { w: 5, cut: true, plate: 'tai' }); p.hatch('M88 600L476 590 508 560 506 520 R480 566 440 566 L70 574Z', { ang: 0.6, gap: 13, w: 4.6 });
    p.text(L ? '没事' : A ? '在吗？' : '在吗', 284, 440, { size: A ? 138 : 170, rot: 0.04 });
    for (const x of [150, 176, 202, 380, 406, 432]) p.part(`M${x - 13} 330 R${x - 15} 290 ${x} 276 ${x + 15} 290 ${x + 13} 330 ${x} 340 ${x - 13} 330Z`, { fill: 'skin', ink: 5 });
  },
};

export const jidan = {   // 急单：骑着沙漏的小人
  name: '急单', w: 720, h: 740, colors: { zhu: '#cf4530', teng: '#e6b349', dian: '#33608c', skin: '#f0d2ae' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    if (!L) for (let i = 0; i < 6; i++) p.ink(`M${30 + i * 9} ${430 + i * 42} Q${100 + i * 4} ${424 + i * 42} ${150 + (i % 2) * 40} ${432 + i * 42}`, { w: 9, margin: 6 });
    p.turn(330, 560, L ? -0.42 : A ? 0.34 : 0.16, () => {
      // 轮子
      for (const x of [236, 424]) { p.part(ell(x, 676, 40), { fill: 'key', ink: 6 }); p.part(ell(x, 676, 18), { ink: 5, margin: 0 }); for (let i = 0; i < 8; i++) p.ink(`M${x + Math.cos(i * 0.785) * 22} ${676 + Math.sin(i * 0.785) * 22}L${x + Math.cos(i * 0.785) * 36} ${676 + Math.sin(i * 0.785) * 36}`, { w: 4, cut: true }); }
      p.part('M190 632 L470 632 480 668 180 668Z', { fill: 'teng', ink: 8 }); p.part('M196 372 L464 372 474 408 186 408Z', { fill: 'teng', ink: 8 });
      const g = 'M214 408 R212 470 250 500 308 520 306 540 R250 560 214 580 212 632 L448 632 R446 580 410 556 354 540 352 520 410 500 448 470 446 408Z'; p.part(g, { ink: 7.5 });
      p.clip(g, () => { p.fill('zhu', L ? 'M200 600L460 600 460 640 200 640Z' : 'M200 452 R330 440 460 456 L460 480 R400 520 330 540 260 520 200 480Z'); p.fill('zhu', L ? 'M200 640L200 560 330 548 460 560 460 640Z' : 'M220 640 R280 590 330 580 380 590 440 640Z'); if (!L) p.ink('M330 520L330 600', { w: 7, plate: 'zhu' }); });
      p.ink('M232 424 R232 470 256 488', { w: 6, cut: true, plate: 'all' }); p.hatch('M448 632 R446 580 410 556 L400 590 420 632Z', { ang: 0.5, gap: 11, w: 4 }); p.ink('M206 412L200 630', { w: 9 }); p.ink('M454 412L460 630', { w: 9 });
      // 骑手
      p.part('M236 220 L132 214 126 340 236 352Z', { fill: 'zhu', ink: 7.5 }); p.text('急', 182, 284, { size: 92, plate: 'zhu', cut: true });
      p.part('M250 220 R320 196 372 224 L400 380 270 384Z', { fill: 'dian', ink: 7.5 }); p.hatch('M250 220L280 212 300 384 270 384Z', { ang: 0.6, gap: 12, w: 4.4 }); p.ink('M262 280L390 268', { w: 14, cut: true, plate: 'dian' });
      limb(p, 'M300 372L380 430 372 520', { fill: 'key', w: 24 }); boot(p, 374, 534, 1.1);
      p.part(ell(332, 150, 74, 68), { fill: 'skin', ink: 7 }); p.part('M250 150 R252 70 336 58 416 76 422 142 L250 154Z', { fill: 'teng', ink: 7.5 }); p.ink('M268 126 R276 86 320 74', { w: 6, cut: true, plate: 'teng' }); p.part('M404 138 L460 136 456 152 400 156Z', { fill: 'key', ink: 4 });
      mface(p, 350, 172, 0.72, { e: L ? 'closed' : H ? 'x' : 'wide', m: L ? 'smile' : A ? 'shout' : 'clench', gap: 32, r: 20, brow: L ? 0 : 0.8, my: 34, mw: 34 });
      limb(p, L ? 'M300 244L250 330 262 380' : 'M340 240L430 264 480 216', { fill: 'dian', w: 22 }); if (!L) { hand(p, 484, 210, -0.8, 0.8, { fill: 'skin' }); p.ink('M496 200 R560 120 620 150 640 230 600 280', { w: 9, taper: [0, 0.6], margin: 7 }); }
    });
  },
};

export const duiqi = {   // 对齐：高矮不一，肩膀被尺子卡平
  name: '对齐', w: 780, h: 720, colors: { teng: '#e6b349', dian: '#3b6690', zhu: '#cf4a34', tai: '#7a9a6a' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', cols = ['dian', 'zhu', 'tai', 'dian'], kn = [0, 1, 2, 0], sy = (i) => (L ? [250, 330, 390, 290][i] : 300);
    for (let i = 0; i < 4; i++) {   // 腿：有的踮脚，有的半蹲
      const x = 130 + i * 172, y = sy(i) + 220; if (L) { limb(p, `M${x - 24} ${y - 20}L${x - 26} 670`); limb(p, `M${x + 24} ${y - 20}L${x + 28} 670`); }
      else if (kn[i] === 0) { limb(p, `M${x - 22} ${y - 20}L${x - 24} 650`); limb(p, `M${x + 22} ${y - 20}L${x + 24} 650`); }
      else if (kn[i] === 1) { limb(p, `M${x - 22} ${y - 20}L${x - 70} ${y + 60} ${x - 30} 672`); limb(p, `M${x + 22} ${y - 20}L${x + 70} ${y + 60} ${x + 30} 672`); }
      else { p.part(rrect(x - 56, 640, 112, 50, 4), { fill: 'teng', ink: 7 }); p.text('垫', x, 664, { size: 34 }); limb(p, `M${x - 20} ${y - 20}L${x - 20} 632`); limb(p, `M${x + 20} ${y - 20}L${x + 20} 632`); }
      if (kn[i] !== 2 || L) for (const s of [-1, 1]) boot(p, x + s * 26, kn[i] === 0 && !L ? 672 : 682, 0.8);
    }
    for (let i = 0; i < 4; i++) { const x = 130 + i * 172, y = sy(i);
      if (i < 3) limb(p, `M${x + 60} ${y + 90} L${x + 86} ${(y + sy(i + 1)) / 2 + 130} ${x + 112} ${sy(i + 1) + 90}`, { w: 18, fill: cols[i] });
      const b = `M${x - 78} ${y} L${x + 78} ${y} ${x + 60} ${y + 220} ${x - 60} ${y + 220}Z`; p.part(b, { fill: cols[i], ink: 7.5 }); p.hatch(`M${x - 78} ${y} L${x - 40} ${y} ${x - 34} ${y + 220} ${x - 60} ${y + 220}Z`, { ang: 0.6, gap: 13, w: 4.6 }); p.part(`M${x - 24} ${y} L${x + 24} ${y} ${x} ${y + 60}Z`, { ink: 5, margin: 0 }); p.part(`M${x - 8} ${y + 14}L${x + 8} ${y + 14} ${x + 12} ${y + 90} ${x} ${y + 108} ${x - 12} ${y + 90}Z`, { fill: 'key', ink: 3, margin: 0 });
      p.part(rrect(x - 18, y - 60, 36, 70, 4), { ink: 6 });
      const hy = y - 116; p.part(ell(x, hy, 66, 72), { ink: 7.5 }); const hair = [`M${x - 68} ${hy - 10} R${x - 60} ${hy - 80} ${x} ${hy - 88} ${x + 60} ${hy - 80} ${x + 68} ${hy - 10} L${x + 40} ${hy - 40} ${x - 30} ${hy - 34}Z`]; p.part(hair[0], { fill: 'key', ink: 5 }); p.blend(`M${x - 10} ${hy - 82} R${x - 50} ${hy - 60} ${x - 60} ${hy - 20}`, `M${x + 10} ${hy - 82} R${x + 40} ${hy - 70} ${x + 56} ${hy - 26}`, 7, { cut: true, w: 4 });
      mface(p, x, hy + 6, 0.8, { e: L ? ['happy', 'closed', 'happy', 'closed'][i] : H ? 'x' : ['stare', 'side', 'wide', 'half'][i], m: L ? 'smile' : A ? 'shout' : ['line', 'wavy', 'clench', 'sad'][i], gap: 28, r: 17, my: 38, mw: 30, brow: L ? 0 : i === 2 ? -0.8 : 0.3 });
    }
    // 尺子
    p.at(388, L ? 610 : 296, L ? 0.12 : A ? 0.05 : 0, 1, () => { p.part(rrect(-372, -27, 744, 54, 3), { fill: 'teng', ink: 8 }); for (let i = 0; i <= 36; i++) p.ink(`M${-360 + i * 20} -24L${-360 + i * 20} ${i % 5 ? -10 : 2}`, { w: i % 5 ? 3 : 4.4, taper: [0, 0] }); for (let i = 0; i < 7; i++) p.text(String(i * 5), -346 + i * 100, 13, { size: 20, rot: 0 }); p.part(ell(352, 8, 7), { ink: 3.4, margin: 0 }); });
  },
};

export const fupan = {   // 复盘：身子往前走，头一直拧回去看脚印
  name: '复盘', w: 700, h: 740, colors: { dian: '#3b6690', zhu: '#cf4a34', skin: '#f0d2ae' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    const foot = (x, y, a, s, f) => p.at(x, y, a, s, () => { p.part('M-16 24 R-22 -10 -12 -34 6 -38 20 -22 16 4 12 24 R0 34 -16 24Z', { fill: f, ink: 4.4, margin: 6 }); for (let i = 0; i < 4; i++) p.part(ell(-13 + i * 10, -46 + i * 3, 5.4), { fill: f, ink: 3, margin: 5 }); });
    for (let i = 0; i < 11; i++) { const t = i / 10, a = 0.35 + t * 5.0; if (L && i % 2) continue; foot(350 + Math.cos(a) * 292, 650 + Math.sin(a) * (a > Math.PI ? 600 : 44) * (a > 3.14 && a < 6.28 ? 0.86 : 1), a + (i % 2 ? 0.2 : -0.1), 0.72 + 0.14 * Math.sin(i), 'zhu'); }
    limb(p, 'M320 500L250 580 200 660', { w: 30, fill: 'dian' }); limb(p, 'M360 500L420 580 440 664', { w: 30, fill: 'dian' }); boot(p, 200, 676, 1.25); boot(p, 444, 680, 1.25);
    const coat = 'M262 280 R340 246 424 280 L454 540 R340 580 236 540Z'; p.part(coat, { fill: 'dian', ink: 8 }); p.hatch('M262 280L300 266 296 560 236 540Z', { ang: 0.6, gap: 13, w: 5 }); p.ink('M344 270L350 556', { w: 6 }); p.blend('M380 300 R390 420 380 540', 'M430 320 R430 420 436 530', 3, { w: 4.6 });
    // 拧成麻花的脖子
    p.part('M300 288 R290 240 316 200 L372 200 R396 240 382 286Z', { fill: 'skin', ink: 7 }); for (let i = 0; i < 4; i++) p.ink(`M${304 + i * 3} ${282 - i * 20} R340 ${262 - i * 20} ${376 - i * 2} ${254 - i * 16}`, { w: 5 });
    // 头：脸朝左后方（反着）
    p.bend(([x, y]) => [340 - (x - 340), y], () => p.turn(340, 170, L ? 0.2 : 0.05, () => {
      p.part('M252 130 R250 60 340 40 430 60 436 130 L450 160 434 170 R430 220 380 236 L310 236 R256 210 252 130Z', { fill: 'skin', ink: 7.5 });
      p.part('M246 170 R230 60 330 20 430 40 444 96 L400 92 360 72 320 96 296 90 280 130 268 176Z', { fill: 'key', ink: 5 }); p.blend('M320 32 R260 60 256 150', 'M400 36 R420 60 430 88', 9, { cut: true, w: 4.6 });
      mface(p, 372, 142, 0.9, { e: L ? 'closed' : H ? 'x' : 'stare', m: L ? 'smile' : A ? 'shout' : 'sad', gap: 34, r: 21, my: 44, mw: 32, brow: L ? 0 : -0.8 });
    }));
    // 放大镜
    if (!L) { limb(p, A ? 'M280 320L180 330 130 250' : 'M280 320L190 360 150 300', { w: 26, fill: 'dian' }); const gx = A ? 110 : 128, gy = A ? 190 : 236; p.part(`M${gx + 14} ${gy + 40}L${gx + 34} ${gy + 100} ${gx + 48} ${gy + 94} ${gx + 28} ${gy + 34}Z`, { fill: 'key', ink: 5 }); p.part(ell(gx, gy, 62), { ink: 11 }); p.clip(ell(gx, gy, 56), () => { foot(gx, gy + 6, -0.2, 1.05, 'zhu'); }); p.ink(`M${gx - 40} ${gy - 14} R${gx - 28} ${gy - 38} ${gx - 6} ${gy - 44}`, { w: 6 }); hand(p, gx + 40, gy + 84, -1.4, 0.8, { fill: 'skin' }); }
    else { limb(p, 'M280 320L230 400 240 480', { w: 26, fill: 'dian' }); hand(p, 240, 494, 1.5, 0.8, { fill: 'skin' }); }
    limb(p, L ? 'M410 320L450 400 440 480' : 'M410 320L490 380 540 340', { w: 26, fill: 'dian' }); hand(p, L ? 440 : 552, L ? 494 : 332, L ? 1.5 : -0.6, 0.8, { fill: 'skin' });
  },
};

export const xunhuan = {   // 单曲循环：唱片脸
  name: '单曲循环', w: 740, h: 720, colors: { zhu: '#cf4a34', teng: '#e6b349', dian: '#3b6690' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', x = 340, y = 330;
    p.bend(([a, b]) => [a + 30, b], () => {
    limb(p, L ? 'M290 590L250 640 240 676' : 'M296 600L276 676', { w: 20 }); limb(p, L ? 'M390 590L430 640 440 676' : 'M388 600L410 676', { w: 20 }); boot(p, L ? 240 : 276, 684, 1.1, 'zhu'); boot(p, L ? 440 : 412, 684, 1.1, 'zhu');
    p.turn(x, y, A ? 0.5 : 0, () => {
      p.part(ell(x, y, 270, 268), { fill: 'key', ink: 8 }); for (let i = 0; i < 9; i++) { const r = 142 + i * 13; for (let k = 0; k < 3; k++) { const a = k * 2.1 + i * 0.35, e = a + 1.0 + (i % 3) * 0.3; let d = 'M'; for (let j = 0; j <= 10; j++) { const t = a + (e - a) * j / 10; d += (j === 1 ? 'R' : ' ') + (x + Math.cos(t) * r).toFixed(1) + ' ' + (y + Math.sin(t) * r * 0.993).toFixed(1); } p.ink(d, { w: 4.4, cut: true }); } }
      for (const a of [-0.75, 2.4]) { const q = (r, b) => `${x + Math.cos(b) * r} ${y + Math.sin(b) * r}`; for (let i = 0; i < 7; i++) p.ink(`M${q(150 + (i % 3) * 8, a + (i - 3) * 0.07)}L${q(252 - (i % 2) * 14, a + (i - 3) * 0.07)}`, { w: 5, cut: true }); }
    });
    p.part(ell(x, y, 128), { fill: L ? 'dian' : 'zhu', ink: 8, margin: 0 }); p.ink(ell(x, y, 114), { w: 4, cut: true, plate: ['zhu', 'dian'] });
    mface(p, x, y - 16, 1.2, { e: L ? 'closed' : H ? 'x' : 'swirl', m: L ? 'smile' : A ? 'shout' : H ? 'wavy' : 'grin', gap: 42, r: 26, my: 52, mw: 42, tongue: 'teng' });
    // 循环箭头胳膊
    const ar = (d, hx, hy, a) => { p.ink(d, { w: 40, taper: [0, 0], nib: 0, margin: 10, chip: 0 }); p.ink(d, { w: 26, taper: [0, 0], nib: 0, chip: 0, cut: true, plate: 'all' }); p.ink(d, { w: 26, taper: [0, 0], nib: 0, chip: 0, plate: 'teng' }); p.at(hx, hy, a, 1, () => p.part('M-22 -44L50 0 -22 44 -10 0Z', { fill: 'teng', ink: 7 })); };
    if (!L) { ar('M86 420 R20 320 60 200 120 130', 134, 116, -0.75); ar('M596 240 R664 340 620 460 560 530', 546, 544, 2.4); } else { ar('M90 420 R40 500 60 590', 62, 610, 1.6); ar('M590 420 R640 500 620 590', 618, 610, 1.6); }
    // 唱臂
    p.ink('M560 60 R600 130 540 210 476 246', { w: 20, taper: [0, 0], margin: 8 }); p.ink('M560 66 R594 130 538 204 480 240', { w: 8, taper: [0, 0], cut: true }); p.part(ell(560, 56, 28), { fill: 'teng', ink: 7 }); p.at(470, 250, 2.6, 1, () => p.part(rrect(-24, -14, 50, 28, 4), { fill: 'zhu', ink: 6 }));
    });
  },
};

export const dianbo = {   // 点歌客：手机比人大
  name: '点歌客', w: 640, h: 780, colors: { dian: '#33608c', zhu: '#cf4a34', teng: '#e6b349', skin: '#f0d2ae' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    limb(p, 'M296 640L270 730', { w: 20 }); limb(p, 'M346 640L380 730', { w: 20 }); boot(p, 268, 744); boot(p, 382, 744);
    p.part('M262 520 R320 500 380 520 L398 660 246 660Z', { fill: 'teng', ink: 7.5 }); p.hatch('M262 520L290 512 280 660 246 660Z', { ang: 0.6, gap: 12, w: 4.6 });
    p.part(ell(320, 500, 50, 46), { fill: 'skin', ink: 6.5 }); p.part('M264 496 R266 440 320 436 374 440 378 496 L340 474 300 474Z', { fill: 'key', ink: 5 });
    limb(p, 'M276 550L190 500 170 420', { w: 20, fill: 'teng' }); limb(p, 'M368 550L450 500 476 420', { w: 20, fill: 'teng' });
    p.turn(320, 440, L ? 0.16 : A ? 0.1 : -0.04, () => {
      p.part(rrect(110, 24, 420, 440, 40), { fill: 'key', ink: 9 }); p.ink('M134 60L132 420', { w: 5, cut: true });
      const sc = rrect(136, 62, 368, 364, 14); p.part(sc, { fill: L ? [] : 'dian', ink: 5, margin: 0 });
      p.clip(sc, () => { if (!L) { for (let i = 0; i < 5; i++) p.ink(ell(320, 236, 150 + i * 34, 136 + i * 32), { w: 9, cut: true, plate: 'dian', nib: 0.6 }); for (const [x, y] of [[180, 160], [462, 150], [170, 320], [470, 316]]) { p.part(ell(x, y, 15, 11, -0.3), { fill: 'teng', ink: 5, margin: 0 }); p.ink(`M${x + 13} ${y - 2}L${x + 15} ${y - 44} ${x + 34} ${y - 34}`, { w: 7 }); } } });
      p.part(ell(320, 236, 124, 112), { fill: L ? 'teng' : 'zhu', ink: 7.5, margin: 0 });
      mface(p, 320, 206, 1.25, { e: L ? 'happy' : H ? 'x' : 'stare', m: L ? 'smile' : 'shout', gap: 42, r: 24, my: 50, mw: A ? 54 : 44, brow: L ? 0 : 0.6, tongue: 'teng' });
      p.part(rrect(160, 366, 320, 48, 24), { ink: 6, margin: 0 }); p.text(L ? '随便唱' : '再来一首', 320, 389, { size: 34 });
      if (!L) { p.part(ell(168, 92, 12), { fill: 'zhu', ink: 4, margin: 0 }); p.part(rrect(188, 74, 68, 34, 5), { fill: 'key', ink: 0, margin: 0 }); p.text('REC', 222, 92, { size: 26, plate: 'all', cut: true }); } p.part(rrect(280, 34, 80, 14, 7), { ink: 3, margin: 0 });
    });
    for (const [x, y] of [[150, 432], [486, 432]]) hand(p, x, y, x < 300 ? 0 : 3.14, 0.9, { fill: 'skin' });
    if (A) for (const [x, y, a] of [[570, 90, -0.6], [596, 200, 0], [570, 310, 0.6]]) p.ink(`M${x} ${y}L${x + Math.cos(a) * 60} ${y + Math.sin(a) * 60}`, { w: 14, plate: 'key', taper: [0.4, 0.1], margin: 8 });
  },
};

export const xunhuanbofang = {   // BOSS 循环播放：留声机巨人，喇叭里长出三张嘴
  name: '循环播放', boss: 1, w: 1080, h: 1080, colors: { zhu: '#c8402f', teng: '#e3ab3c', dian: '#2b5480', tai: '#6c8a5e' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    // 腿与底座（柜子身体）
    for (const [x, s] of [[300, -1], [700, 1]]) { p.part(`M${x - 50} 900 L${x + 50} 900 ${x + 36 + s * 20} 1010 ${x + 70 + s * 24} 1050 ${x - 70 + s * 24} 1050 ${x - 36 + s * 20} 1010Z`, { fill: 'teng', ink: 9 }); p.blend(`M${x - 30} 910L${x - 20 + s * 14} 1010`, `M${x + 30} 910L${x + 24 + s * 14} 1010`, 3, { w: 5 }); }
    // 喇叭：巨大的牵牛花，三张嘴像花蕊
    const cx = 560, cy = 290, n = 12; let fl = 'M'; const pt = [];
    for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.283 - 1.6, r = i % 2 ? 1.06 : 0.9; pt.push(`${(cx + Math.cos(a) * 370 * r).toFixed(0)} ${(cy + Math.sin(a) * 262 * r).toFixed(0)}`); }
    p.part('M430 430 R420 560 470 680 L590 690 R600 600 680 500Z', { fill: 'teng', ink: 9 }); p.blend('M450 450 R446 580 490 680', 'M650 500 R580 600 570 684', 6, { w: 6 });
    p.part('O' + pt.join(' '), { fill: 'zhu', ink: 10 });
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.6; p.ink(`M${cx + Math.cos(a) * 120} ${cy + Math.sin(a) * 84} Q${cx + Math.cos(a + 0.12) * 250} ${cy + Math.sin(a + 0.12) * 180} ${cx + Math.cos(a) * 330} ${cy + Math.sin(a) * 234}`, { w: 7 }); for (const d of [0.1, 0.2, 0.32, 0.42]) p.ink(`M${cx + Math.cos(a + d) * (190 + d * 90)} ${cy + Math.sin(a + d) * (134 + d * 64)} L${cx + Math.cos(a + d) * 336} ${cy + Math.sin(a + d) * 238}`, { w: 4.6, cut: d === 0.2, plate: d === 0.2 ? 'zhu' : 'key' }); }
    p.part(ell(cx, cy, 236, 166), { fill: 'key', ink: 6, margin: 0 }); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; p.ink(`M${cx + Math.cos(a) * 150} ${cy + Math.sin(a) * 104}L${cx + Math.cos(a) * 226} ${cy + Math.sin(a) * 158}`, { w: 4, cut: true }); }
    // 三张嘴
    const mouth = (x, y, r, s, k) => p.at(x, y, r, s, () => {
      p.part('M-22 40L-30 170 30 170 22 40Z', { fill: 'zhu', ink: 7, margin: 0 }); p.blend('M-14 50L-18 160', 'M14 50L18 160', 3, { w: 4 });
      const o = L ? 0.25 : A ? 1.25 : 0.9 + k * 0.1; p.part(`M-96 0 R-50 ${-50 * o - 14} -16 ${-52 * o - 10} 0 ${-40 * o - 8} 16 ${-52 * o - 10} 50 ${-50 * o - 14} 96 0 R56 ${56 * o + 18} 0 ${72 * o + 18} -56 ${56 * o + 18} -96 0Z`, { fill: 'zhu', ink: 8, margin: 0 });
      const inn = `M-72 0 R-36 ${-24 * o} 0 ${-20 * o} 36 ${-24 * o} 72 0 R40 ${36 * o} 0 ${46 * o} -40 ${36 * o} -72 0Z`; p.part(inn, { fill: 'key', ink: 5, margin: 0 });
      if (!L) p.clip(inn, () => { p.cut('all', `M-80 -40L80 -40 80 ${-4 * o} R0 ${8 * o} -80 ${-4 * o}Z`); for (let i = -4; i <= 4; i++) p.ink(`M${i * 15} -40L${i * 15} ${3 * o}`, { w: 3.4 }); p.cut('all', ell(4, 46 * o, 40, 22 * o)); p.fill('teng', ell(4, 46 * o, 40, 22 * o)); });
      p.ink(`M-60 ${-26 * o} R-36 ${-40 * o} -18 ${-38 * o}`, { w: 5, cut: true, plate: 'zhu' });
    });
    mouth(430, 250, -0.34, 1.0, 0); mouth(694, 256, 0.34, 1.0, 1); mouth(562, 322, 0, 1.18, 2);
    // 音浪
    if (A) for (let i = 0; i < 3; i++) p.ink(`M${900 + i * 46} ${150 - i * 20} R${946 + i * 50} 290 ${900 + i * 46} ${430 + i * 20}`, { w: 20 - i * 4, plate: 'key', margin: 9 });
    // 柜身
    const B = 'M210 680 L790 680 826 910 174 910Z'; p.part(B, { fill: 'dian', ink: 10 }); p.hatch('M210 680L290 680 270 910 174 910Z', { ang: 0.6, gap: 15, w: 6 }); p.part('M170 648 L830 648 850 700 150 700Z', { fill: 'teng', ink: 9 }); p.part('M150 890 L850 890 870 932 130 932Z', { fill: 'teng', ink: 9 });
    for (let i = 0; i < 15; i++) p.ink(`M${180 + i * 46} 664 R${190 + i * 46} 690 ${206 + i * 46} 664`, { w: 5 });
    // 肚子上的唱盘脸
    p.part(ell(500, 796, 210, 88), { fill: 'key', ink: 7, margin: 0 }); for (let i = 0; i < 6; i++) p.ink(ell(500, 796, 112 + i * 17, 46 + i * 7), { w: 3.6, cut: true }); p.part(ell(500, 796, 96, 42), { fill: L ? 'tai' : 'zhu', ink: 5, margin: 0 });
    p.at(500, 790, 0, 1, () => { if (L) { p.ink('M-48 -6 R-34 6 -18 -6', { w: 7 }); p.ink('M18 -6 R34 6 48 -6', { w: 7 }); p.ink('M-16 14 R0 24 16 14', { w: 6 }); } else { for (const s of [-1, 1]) { p.part(ell(s * 34, -4, 19, 15), { ink: 5, margin: 0 }); H ? p.ink(`M${s * 34 - 9} -10L${s * 34 + 9} 4`, { w: 6 }) : p.fill('key', ell(s * 34, -3, 7)); } p.ink('M-20 22 R0 14 20 22', { w: 6 }); } });
    for (const [x, t] of [[258, '再'], [742, '来']]) p.at(x, 796, 0, 1, () => { p.part(rrect(-34, -56, 68, 112, 6), { fill: 'zhu', ink: 6, margin: 0 }); p.text(L ? '歇' : t, 0, 0, { size: 60, plate: 'zhu', cut: true }); });
    // 胳膊：一只摇手柄，一只举话筒
    const arm = (d) => { limb(p, d, { w: 46, fill: 'dian' }); };
    arm(L ? 'M800 740L900 840 896 960' : 'M800 740L900 760 940 660'); p.at(L ? 896 : 944, L ? 984 : 626, L ? 1.6 : -1.4, 1.6, () => hand(p, 0, 0, 0, 1)); if (!L) { p.ink('M944 610L1000 540 1000 480', { w: 18, taper: [0, 0], margin: 8 }); p.part(ell(1000, 470, 24), { fill: 'zhu', ink: 7 }); }
    arm(L ? 'M200 740L110 840 116 960' : A ? 'M200 740L90 700 80 540' : 'M200 740L100 780 90 640'); const hy = L ? 984 : A ? 500 : 604; p.at(L ? 116 : 84, hy, L ? 1.6 : -1.6, 1.6, () => hand(p, 0, 0, 0, 1)); if (!L) p.at(84, hy - 40, -0.12, 1, () => { p.part('M-15 0L15 0 10 90 -10 90Z', { fill: 'key', ink: 5 }); p.part(ell(0, -36, 42, 46), { fill: 'tai', ink: 7.5 }); p.hatch(ell(0, -36, 42, 46), { ang: 0.8, gap: 13, w: 4 }); p.hatch(ell(0, -36, 42, 46), { ang: -0.8, gap: 13, w: 4 }); });
  },
};
