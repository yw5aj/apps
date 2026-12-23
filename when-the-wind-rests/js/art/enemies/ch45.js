// 第四章【静音楼】、罗荃；终章 催 / 再使点劲
import { ribbon, barcode, mface, limb, boot, hand, ell, rrect, poly, star, arc } from './kit.js';
import { face, EXPR } from '../face.js';
import { openHand, fist } from '../hands.js';
import { luozong } from '../portraits/luozong.js';
import { ayun } from '../portraits/ayun.js';

export const jingyin = {   // 静音：捂嘴的黑衣管家
  name: '静音', w: 620, h: 820, colors: { grey: '#aebbc4', dian: '#33608c', zhu: '#c8402f' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    p.part('M252 560 L370 560 376 770 324 774 312 620 300 774 246 770Z', { fill: 'key', ink: 6 }); p.white('M286 590L278 750', 4); p.white('M350 590L354 750', 4); for (const x of [272, 350]) p.part(`M${x - 36} 766 R${x} 748 ${x + 36} 766 L${x + 60} 794 ${x - 36} 794Z`, { fill: 'key', ink: 5 });
    // 燕尾
    p.part('M216 300 R312 268 406 300 L420 480 440 700 372 620 346 540 312 520 278 540 252 620 184 700 200 480Z', { fill: 'key', ink: 7 });
    p.part('M278 292 L346 292 330 480 312 510 294 480Z', { ink: 5, margin: 0 }); for (const y of [350, 400, 450]) p.fill('key', ell(312, y, 6)); p.part('M312 306 L270 286 274 330Z', { fill: 'zhu', ink: 5, margin: 0 }); p.part('M312 306 L354 286 350 330Z', { fill: 'zhu', ink: 5, margin: 0 });
    p.blend('M226 320 R220 460 204 640', 'M270 320 R262 440 250 560', 5, { cut: true, w: 5, vary: 0.4 }); p.blend('M396 320 R404 460 420 640', 'M352 320 R360 440 368 560', 5, { cut: true, w: 5, vary: 0.4 });
    // 头：狭长，静音键一样的脸
    p.turn(312, 280, L ? 0.12 : A ? 0.08 : 0, () => {
      p.part('M286 230L338 230 340 296 284 296Z', { ink: 6 });
      p.part('M232 120 R236 40 312 30 390 40 394 120 R394 200 370 244 312 268 254 244 232 120Z', { ink: 8.5 });
      p.part('M226 128 R220 30 312 14 404 30 398 128 L384 92 R312 60 240 92Z', { fill: 'key', ink: 5 }); p.blend('M312 26 R250 36 234 100', 'M330 24 R390 40 392 100', 8, { cut: true, w: 4.6 }); p.hatch('M232 120 L252 110 R250 200 272 250 L254 244 R236 200 232 120Z', { ang: 0.6, gap: 11, w: 4 });
      mface(p, 316, 128, 0.95, { e: L ? 'happy' : H ? 'x' : A ? 'wide' : 'half', m: L ? 'smile' : 'none', gap: 36, r: 20, my: 62, mw: 34, brow: L ? 0 : 0.4, lid: 'grey' });
      if (A) mface(p, 316, 128, 0.95, { e: 'none', m: 'line', my: 66 });
    });
    // 捂嘴的手 + 竖起的食指
    if (!L && !A) { limb(p, 'M224 330L130 330 250 214', { w: 34, fill: 'key' }); p.at(292, 196, -0.12, 1.5, () => { p.part('M-44 -14 R-10 -26 30 -20 46 -8 42 14 20 24 -10 24 -44 18Z', { ink: 5 }); for (const y of [-8, 2, 12]) p.ink(`M42 ${y}L10 ${y + 1}`, { w: 3 }); }); }
    else if (A) { limb(p, 'M224 330L150 260 250 190', { w: 34, fill: 'key' }); p.at(320, 196, 0, 1.25, () => { p.part('M-11 40 L-12 -56 R0 -72 12 -56 L14 -4 R34 0 36 30 20 48 -20 50 -34 30 -30 0 -12 -2Z', { ink: 5 }); p.ink('M-12 0L-10 26', { w: 3 }); p.ink('M14 0L14 26', { w: 3 }); }); }
    else { limb(p, 'M224 330L170 440 190 540', { w: 34, fill: 'key' }); hand(p, 192, 556, 1.5, 1.1); }
    // 托盘与划掉的铃
    limb(p, L ? 'M400 330L460 440 430 530' : 'M400 330L500 420 510 330', { w: 34, fill: 'key' }); if (L) hand(p, 428, 548, 1.6, 1.1);
    p.at(L ? 500 : 512, L ? 730 : A ? 290 : 306, L ? 0.5 : 0, 1, () => { if (!L) p.part('M-34 -2 R0 16 34 -2 L26 24 -26 24Z', { ink: 5 }); p.part(ell(0, -8, 98, 18), { fill: 'grey', ink: 7 }); p.part('M-52 -22 R-54 -96 0 -112 54 -96 52 -22 L66 -14 -66 -14Z', { fill: L ? 'zhu' : 'dian', ink: 7 }); p.part(ell(0, -120, 10), { ink: 5 }); p.ink('M-34 -36 R-38 -80 -8 -96', { w: 6, cut: true, plate: ['dian', 'zhu'] }); if (!L) p.ink('M-66 -120L68 4', { w: 18, plate: 'zhu', taper: [0, 0], margin: 5 }), p.ink('M-66 -120L68 4', { w: 4, taper: [0, 0] }); });
  },
};

export const haoping = {   // 好评：五角星硬笑，头顶还别着四颗
  name: '好评', w: 700, h: 720, colors: { teng: '#efb93f', zhu: '#d0432f', dian: '#33608c' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    limb(p, 'M290 560L256 676', { w: 20 }); limb(p, 'M410 560L446 676', { w: 20 }); boot(p, 252, 684, 1.1, 'dian'); boot(p, 448, 684, 1.1, 'dian');
    for (let i = 0; i < 4; i++) { const x = 170 + i * 120, y = L ? [640, 90, 100, 660][i] : 84 - Math.sin(i / 3 * Math.PI) * 26; p.part(star(L && (i === 0 || i === 3) ? (i ? 610 : 90) : x, y, 46, 21, 5, -1.57 + (L ? i : (i - 1.5) * 0.12)), { fill: L && i !== 1 ? [] : 'teng', ink: 7 }); }
    limb(p, L ? 'M200 330L140 420 150 500' : 'M190 320L100 300 80 220'); limb(p, L ? 'M500 330L560 420 550 500' : A ? 'M510 320L600 300 640 220' : 'M510 320L600 330 620 250');
    const S = star(350, 370, 262, 142, 5); p.part(S, { fill: L ? [] : 'teng', ink: 10 }); p.clip(S, () => { p.hatch('M350 370 L350 108 100 290 200 590Z', { ang: 0.5, gap: 16, w: 5, brk: 0.5 }); for (let i = 0; i < 5; i++) { const a = -1.57 + i * 1.2566; p.ink(`M350 370L${350 + Math.cos(a) * 262} ${370 + Math.sin(a) * 262}`, { w: 5, cut: true, plate: 'teng' }); } }); p.ink(S, { w: 10 });
    p.part(ell(350, 372, 138, 128), { fill: L ? [] : 'teng', ink: 0, margin: 0 });
    for (const d of [-1, 1]) p.fill('zhu', ell(350 + d * 96, 400, 25, 19), 0.9);
    mface(p, 350, 344, 1.35, { e: L ? 'closed' : H ? 'x' : A ? 'wide' : 'happy', m: L ? 'sad' : 'clench', gap: 44, r: 25, my: 54, mw: 60, brow: L ? 0 : A ? 1 : -0.5 });
    if (!L) { p.ink('M262 394L236 372', { w: 5 }); p.ink('M438 394L464 372', { w: 5 }); p.part('M480 250 R494 274 480 286 466 274 480 250Z', { fill: 'dian', ink: 4.6, margin: 0 }); }
    // 点赞手
    const thumb = (x, y, s) => p.at(x, y, 0, s, () => { p.part('M-26 -14 L-10 -20 R-14 -56 4 -66 16 -50 12 -20 L34 -18 R46 0 34 34 L-26 34Z', { ink: 5.5 }); for (const v of [-4, 8, 20]) p.ink(`M38 ${v}L14 ${v}`, { w: 3.4 }); });
    if (!L) { p.bend(([x, y]) => [80 - (x - 80), y], () => thumb(80, 200, 1.1)); thumb(A ? 644 : 624, A ? 196 : 230, A ? 1.6 : 1.1); } else { hand(p, 150, 516, 1.6, 0.9); hand(p, 550, 516, 1.6, 0.9); }
    if (A) p.at(560, 90, 0.1, 1, () => { p.part(rrect(-120, -36, 240, 72, 34), { ink: 7 }); p.text('亲，五星哦', 0, 0, { size: 40, plate: 'zhu' }); });
  },
};

export const manyidu = {   // 满意度：举着 98.6% 的天平
  name: '满意度', w: 760, h: 780, colors: { teng: '#d9a642', zhu: '#c8402f', dian: '#33608c', tai: '#6f9670' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', t = L ? 0 : A ? 0.34 : 0.2;
    p.part('M230 716 R380 676 530 716 L560 756 200 756Z', { fill: 'teng', ink: 9 }); p.hatch('M230 716 R300 690 340 690 L320 756 200 756Z', { ang: 0.6, gap: 13, w: 5 }); p.part('M350 320 L410 320 420 640 446 700 314 700 340 640Z', { fill: 'teng', ink: 8.5 }); p.ink('M368 400L358 640', { w: 6, cut: true, plate: 'teng' }); for (const y of [440, 520, 600]) p.ink(`M346 ${y} R380 ${y + 12} 414 ${y}`, { w: 6 });
    // 横梁
    const E = (s) => [380 + Math.cos(t) * 262 * s, 290 + Math.sin(t) * 262 * s];
    p.at(380, 290, t, 1, () => { p.part('M-280 -16 R-140 -40 0 -26 140 -40 280 -16 L280 12 R140 -4 0 16 -140 -4 -280 12Z', { fill: 'teng', ink: 8 }); });
    for (const s of [-1, 1]) { const [x, y] = E(s), py = y + 210; for (const d of [-86, 0, 86]) p.ink(`M${x} ${y + 4}L${x + d} ${py}`, { w: 5, taper: [0, 0], margin: 5 }); p.part(ell(x, y, 13), { fill: 'zhu', ink: 5 });
      // 左盘轻：真话；右盘重：笑脸奖章
      if (s > 0) { for (let i = 0; i < 6; i++) { const X = x - 62 + (i % 3) * 62 + (i > 2 ? 30 : 0), Y = py - 22 - (i > 2 ? 46 : 0); if (i > 4) continue; p.part(ell(X, Y, 32), { fill: 'teng', ink: 6 }); p.ink(`M${X - 14} ${Y - 6}L${X - 13} ${Y - 5}`, { w: 7, taper: [0, 0] }); p.ink(`M${X + 12} ${Y - 6}L${X + 13} ${Y - 5}`, { w: 7, taper: [0, 0] }); p.ink(`M${X - 15} ${Y + 7} R${X} ${Y + 18} ${X + 15} ${Y + 7}`, { w: 5 }); } }
      else { p.at(x, py - 34, 0.1, 1, () => { p.part('M-58 -34 L48 -40 60 30 -50 36Z', { ink: 6 }); if (L) { p.text('其实', 0, -4, { size: 40, plate: 'dian' }); } else { p.ink('M-36 -14L30 -18', { w: 4 }); p.ink('M-34 2L34 -2', { w: 4 }); p.ink('M-30 18L8 16', { w: 4 }); } }); }
      p.part(`M${x - 104} ${py - 6} L${x + 104} ${py - 6} R${x + 70} ${py + 42} ${x} ${py + 54} ${x - 70} ${py + 42} ${x - 104} ${py - 6}Z`, { fill: s > 0 ? 'zhu' : 'dian', ink: 8 }); p.ink(`M${x - 74} ${py + 12} R${x - 40} ${py + 36} ${x} ${py + 40}`, { w: 5, cut: true, plate: ['zhu', 'dian'] }); }
    // 头
    p.part('M380 118 R470 130 480 220 470 330 380 356 290 330 280 220 290 130 380 118Z', { fill: 'tai', ink: 9 }); p.hatch('M280 220 R290 130 330 124 L330 350 R290 330 280 220Z', { ang: 0.6, gap: 12, w: 4.6 }); mface(p, 382, 216, 1.15, { e: L ? 'closed' : H ? 'x' : A ? 'wide' : 'stare', m: L ? 'line' : A ? 'shout' : 'grin', gap: 40, r: 23, my: 56, mw: 44, brow: L ? 0 : -0.5 });
    // 牌子
    limb(p, L ? 'M300 330L250 420 270 500' : 'M330 150L300 110'); limb(p, L ? 'M460 330L510 420 490 500' : 'M430 150L460 110'); if (L) { hand(p, 270, 514, 1.6, 0.9); hand(p, 490, 514, 1.6, 0.9); }
    p.at(L ? 380 : 380, L ? 640 : 64, L ? 0.16 : A ? -0.05 : 0.02, 1, () => { p.part(rrect(-160, -50, 320, 100, 12), { ink: 9 }); p.ink(rrect(-148, -38, 296, 76, 6), { w: 4, plate: 'zhu' }); p.text(L ? '还行吧' : '98.6%', 0, 0, { size: L ? 70 : 82, plate: 'zhu' }); });
    if (!L) { hand(p, 262, 108, -0.6, 0.9); hand(p, 498, 108, -2.5, 0.9); }
  },
};

export const luoquan = {   // BOSS 罗荃：法师真身，百衲袈裟由合同与平面图拼成
  name: '罗荃', boss: 1, w: 1140, h: 1200, colors: { skin: '#f1d6b6', shade: '#cb9a76', teng: '#d8a446', zhu: '#b93b2b', dian: '#2b517c' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', cx = 560;
    // 背光：一面无风的湖，一圈圈 365 格
    const hy = 330; if (!L) {
      p.part(ell(cx, hy, 316, 310), { fill: 'dian', ink: 11 }); p.part(ell(cx, hy, 262, 256), { fill: [], ink: 7, margin: 0 }); for (let i = 0; i < 73; i++) { const a = i / 73 * 6.283; p.ink(`M${cx + Math.cos(a) * 274} ${hy + Math.sin(a) * 268}L${cx + Math.cos(a) * 304} ${hy + Math.sin(a) * 298}`, { w: i % 6 ? 4.4 : 11, cut: true, plate: 'dian', taper: [0, 0] }); }
      p.clip(ell(cx, hy, 258, 252), () => { p.fill('teng', 'M200 0L920 0 920 330 200 330Z', 0.55); p.fill('dian', 'M200 330L920 330 920 640 200 640Z', 0.5); for (let i = 0; i < 12; i++) p.ink(`M${280 + (i % 3) * 20} ${346 + i * 20}L${840 - (i % 4) * 24} ${346 + i * 20}`, { w: 7 - i * 0.3, cut: true, plate: 'dian' }); for (let i = 0; i < 7; i++) p.ink(`M250 ${120 + i * 28}L870 ${120 + i * 28}`, { w: 3.6 }); }); }
    // 袈裟主体
    const R = 'M430 470 R330 500 250 570 180 720 120 900 70 1080 40 1170 L1090 1170 R1060 1060 1000 880 930 700 870 570 790 500 690 470Z'; p.part(R, { fill: 'teng', ink: 12 });
    p.clip(R, () => {
      const row = (r, c, x, y, w, h) => {
        const k = (r * 5 + c * 3) % 4, d = rrect(x + 5, y + 5, w - 10, h - 10, 2); if (L && (r + c) % 3 === 0) { p.part(d, { fill: 'key', ink: 0, margin: 0 }); return; }
        p.part(d, { fill: k === 1 ? 'zhu' : k === 3 ? 'dian' : [], ink: 6, margin: 0 });
        if (k === 0) { p.text('合同', x + w * 0.5, y + 32, { size: 30 }); for (let i = 0; i < 4; i++) p.ink(`M${x + 20} ${y + 60 + i * 17}L${x + w - 22 - (i === 3 ? 40 : 0)} ${y + 60 + i * 17}`, { w: 4 }); p.ink(ell(x + w - 38, y + h - 30, 18), { w: 5, plate: 'zhu', nib: 0 }); p.fill('zhu', star(x + w - 38, y + h - 30, 9, 4)); }
        else { const c0 = { cut: k !== 2, plate: k === 1 ? 'zhu' : k === 3 ? 'dian' : 'key' }, Q = (s, w2 = 6) => p.ink(s, { w: w2, taper: [0, 0], ...c0 }); Q(`M${x + 20} ${y + 20}L${x + w - 20} ${y + 20} ${x + w - 20} ${y + h - 20} ${x + 20} ${y + h - 20}Z`, 7); Q(`M${x + w * 0.5} ${y + 20}L${x + w * 0.5} ${y + h * 0.5}`); Q(`M${x + 20} ${y + h * 0.56}L${x + w * 0.4} ${y + h * 0.56}`); Q(`M${x + w * 0.66} ${y + h * 0.56}L${x + w - 20} ${y + h * 0.56}`); Q(arc(x + w * 0.5, y + h * 0.5, w * 0.16, 0, 1.57), 4); if (k === 2) p.text(['大床房', '湖景', '露台'][(r + c) % 3], x + w * 0.5, y + h * 0.76, { size: 24 }); }
      };
      for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) row(r, c, 20 + c * 156 + (r % 2) * -60, 560 + r * 128, 156, 128);
      p.hatch('M250 570 R180 720 120 900 40 1170 L190 1170 R220 900 330 560Z', { ang: 0.5, gap: 17, w: 6 }); p.blend('M420 640 R400 860 340 1160', 'M700 660 R760 880 800 1160', 7, { w: 8, vary: 0.3 }); p.hatch('M870 570 R1000 880 1090 1170 L1000 1170 R930 900 800 600Z', { ang: 0.5, gap: 17, w: 6 });
    });
    p.ink(R, { w: 12 });
    // 斜披：朱红大襟 + 环扣
    p.part('M430 470 R520 560 690 640 880 740 1000 860 L950 700 R880 600 800 520 700 470 L640 500 500 500Z', { fill: 'zhu', ink: 9, margin: 0 }); p.blend('M470 490 R600 580 760 640 960 780', 'M560 500 R700 540 820 580 930 690', 5, { cut: true, plate: 'zhu', w: 6 }); p.part(ell(520, 560, 30), { ink: 8, margin: 0 }); p.part(ell(520, 560, 14), { fill: 'zhu', ink: 5, margin: 0 });
    // 颈、头（就是罗总的脸，剃了头）
    p.part('M496 400L490 500 R550 560 630 500 L624 400Z', { fill: 'skin', ink: 8 }); p.fill('shade', 'M490 400L490 510 R560 470 626 440 L626 396Z');
    p.turn(560, 480, L ? 0.12 : A ? 0.03 : -0.02, () => p.at(556, 296, 0, 1.12, () => {
      p.part('M-86 -20 L-104 0 R-124 -70 -112 -140 -60 -186 10 -200 76 -184 108 -136 108 -70 94 -20 L60 -90 -60 -90Z', { fill: 'skin', ink: 7.5 }); p.fill('shade', 'M-104 0 R-124 -70 -112 -140 -80 -172 L-84 -120 R-94 -60 -86 -10Z');
      p.at(-104, 24, 0, 1.15, () => { p.part('M10 -34 R-10 -46 -24 -34 -26 -8 -18 18 -18 66 -2 78 10 60Z', { fill: 'skin', ink: 6 }); p.ink('M4 -28 R-12 -32 -17 -14 -10 4 -10 40', { w: 3.6 }); });
      const E = L ? { ...EXPR.sad, eye: 'closed', mouth: 'flat', id: 'l' } : H ? { ...EXPR.surprised, mouth: 'o', id: 'h' } : A ? { ...EXPR.angry, mouth: 'smile', open: 1.3, small: 0.7, id: 'a' } : { ...EXPR.smile, eye: 'arc', mouth: 'smile', id: 'i' };
      face(p, { ...luozong.F, cheek: 'zhu', tongue: 'zhu', expr: {}, mouthMap: {}, contour: luozong.F.contour.replace('M-90 -140 L-98 -100', 'M-98 -100').replace('-76 84 -140 Z', '-76 84 -104') }, E);
      for (let i = 0; i < 6; i++) p.fill('key', ell(-20 + (i % 3) * 30, -150 + ((i / 3) | 0) * 26, 4.4));
    }));
    // 念珠
    for (let i = 0; i < 27; i++) { const t = i / 26, x = 420 + t * 290, y = 520 + Math.sin(t * Math.PI) * 300; if (L && i > 13) continue; p.part(ell(x, y, 17), { fill: i % 9 === 4 ? 'zhu' : 'dian', ink: 5.5, margin: 0 }); p.cut('all', ell(x - 5, y - 6, 3.6)); }
    // 锡杖：杖首是风速计，被锁住不转
    const sx = L ? 900 : A ? 950 : 960; p.at(sx, 660, L ? 0.26 : A ? 0.06 : 0.04, 1, () => {
      p.part('M-13 520L-12 -430 12 -430 13 520Z', { fill: 'teng', ink: 7 }); p.at(0, -470, 0, 1, () => { p.ink('M0 40 R-70 10 -60 -60 0 -100 60 -60 70 10 0 40', { w: 26, taper: [0, 0], nib: 0, margin: 12 }); p.ink('M0 40 R-70 10 -60 -60 0 -100 60 -60 70 10 0 40', { w: 12, taper: [0, 0], nib: 0, cut: true }); p.ink('M0 40 R-70 10 -60 -60 0 -100 60 -60 70 10 0 40', { w: 12, taper: [0, 0], nib: 0, plate: 'teng' }); for (const s of [-1, 1]) for (const y of [-30, 10]) p.ink(ell(s * 78, y + 22, 17, 24), { w: 7, margin: 7, nib: 0 }); p.part(rrect(-40, -46, 80, 56, 6), { fill: 'zhu', ink: 7, margin: 0 }); p.text('定风', 0, -18, { size: 34, plate: 'zhu', cut: true }); for (const a of [-1.57, -0.5, -2.64]) { p.ink(`M0 -100L${Math.cos(a) * 62} ${-100 + Math.sin(a) * 40}`, { w: 7, margin: 6 }); p.part(ell(Math.cos(a) * 72, -100 + Math.sin(a) * 48, 18, 14), { fill: 'dian', ink: 5.5 }); } });
    });
    if (!L) { p.part('M880 640 R960 640 1010 700 L1060 860 R980 820 900 830 L850 740Z', { fill: 'zhu', ink: 9 }); p.blend('M890 660 R950 740 960 820', 'M980 680 R1020 760 1040 840', 4, { w: 6, cut: true, plate: 'zhu' }); p.at(A ? 952 : 962, 640, 0.1, 1.2, () => fist(p)); }
    // 前掌：定
    if (!L) { const hx = A ? 236 : 250, hy2 = A ? 560 : 620, k = A ? 2.1 : 1.5; p.part('M330 640 R250 680 210 740 L120 900 R230 880 330 900 L400 780Z', { fill: 'zhu', ink: 9 }); p.blend('M320 670 R230 760 170 880', 'M370 720 R310 800 300 890', 4, { w: 6, cut: true, plate: 'zhu' }); p.at(hx, hy2, -0.08, k, () => { openHand(p); p.text('定', -2, 14, { size: 56, plate: 'zhu' }); }); }
    else { p.at(420, 900, 0.5, 1.3, () => p.bend(([x, y]) => [x, -y], () => openHand(p))); for (const [x, y, r] of [[150, 1000, 0.5], [260, 1090, -0.4], [900, 1080, 0.3]]) p.at(x, y, r, 1, () => { p.part(rrect(-60, -46, 120, 92, 3), { ink: 6.5 }); p.text('合同', 0, -16, { size: 34 }); p.ink('M-40 14L40 14', { w: 4 }); p.ink('M-40 28L10 28', { w: 4 }); }); }
  },
};

export const cui = {   // 催：无数只催促的手指组成的潮
  name: '催', w: 1080, h: 880, colors: { dian: '#24466d', zhu: '#cf4530', grey: '#9fb3c4' },
  draw(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt', k = L ? 0.5 : A ? 1.12 : 1, B = 850, Y = (y) => B - (B - y) * k;
    const fing = (x, y, a, s, f) => p.at(x, y, a, s, () => { p.part('M-120 -34 R-60 -40 -14 -36 L20 -34 118 -26 R136 -14 128 2 118 8 L34 6 R52 14 46 28 34 32 44 44 32 54 40 62 26 72 R-10 80 -120 60Z', { fill: f, ink: 7 / Math.max(0.6, s), margin: 9 }); p.ink('M34 6L4 4', { w: 5 }); p.ink('M34 32L8 30', { w: 5 }); p.ink('M30 54L10 52', { w: 5 }); p.part('M104 -24 R130 -20 126 -4 L108 -6Z', { fill: 'zhu', ink: 4, margin: 0 }); p.ink('M70 -28 R74 -14 68 2', { w: 4 }); p.ink('M52 -30 R56 -14 52 2', { w: 3.6 }); });
    const wave = (pts, f) => { const d = 'M' + pts[0][0] + ' ' + B + 'L' + pts[0][0] + ' ' + Y(pts[0][1]) + 'R' + pts.slice(1).map(([x, y]) => x + ' ' + Y(y)).join(' ') + 'L' + pts[pts.length - 1][0] + ' ' + B + 'Z'; p.part(d, { fill: f, ink: 10 }); return d; };
    // 后浪
    const crest = (x0, y0, x1, y1, n, a0, a1, s, f) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), x = x0 + (x1 - x0) * t, y = Y(y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 60); fing(x, y, a0 + (a1 - a0) * t + (p.r() - 0.5) * 0.3 + (L ? 0.9 : 0), s * (0.85 + p.r() * 0.35), f[(i * 7) % f.length]); } };
    crest(190, 330, 620, 120, 9, -1.5, -0.6, 0.72, ['grey', []]);
    const w1 = wave([[60, 700], [160, 420], [330, 230], [560, 150], [740, 190], [840, 290], [860, 400], [780, 360], [690, 350], [640, 420], [650, 540], [740, 660], [900, 740], [1010, 780]], 'dian');
    p.clip(w1, () => { p.blend(`M90 ${B} R${190} ${Y(480)} ${350} ${Y(290)} 560 ${Y(200)} 730 ${Y(240)} 830 ${Y(330)}`, `M560 ${B} R560 ${Y(560)} 580 ${Y(420)} 640 ${Y(330)} 740 ${Y(310)} 840 ${Y(370)}`, 15, { cut: true, w: 9, plate: 'all', vary: 0.35, jit: 0.4 }); p.blend(`M130 ${B} R230 ${Y(480)} 380 ${Y(300)} 560 ${Y(220)}`, `M480 ${B} R500 ${Y(560)} 540 ${Y(400)} 640 ${Y(310)}`, 9, { w: 9, vary: 0.4 }); });
    // 浪头卷下来的手指
    for (const [x, y, a, s, f] of [[700, 150, -0.35, 0.8, 'grey'], [780, 190, 0.05, 0.9, []], [850, 250, 0.4, 0.98, 'grey'], [880, 330, 0.8, 0.96, []], [850, 410, 1.2, 0.9, 'grey'], [770, 400, 1.6, 0.78, []], [610, 120, -0.6, 0.76, []]]) fing(x, Y(y), a + (L ? 0.8 : 0), s, f);
    // 泡沫里的话
    for (const [x, y, t, r] of [[960, 170, '急', 50], [1010, 300, '尽快', 48], [880, 80, '在吗', 48], [540, 60, '人呢', 46]]) { if (L) continue; p.part(ell(x, Y(y) < 56 ? 56 : Y(y), r, r * 0.88), { fill: t === '急' ? 'zhu' : [], ink: 7 }); p.text(t, x, Math.max(56, Y(y)), { size: t.length > 1 ? r * 0.76 : r * 1.2, plate: t === '急' ? 'zhu' : 'key', cut: t === '急' }); }
    // 前浪
    crest(150, 640, 430, 560, 6, -1.15, -0.3, 0.88, [[], 'grey', []]);
    const w2 = wave([[20, 720], [120, 640], [280, 600], [420, 640], [500, 720], [640, 790], [820, 780], [960, 730], [1060, 760]], 'zhu'); p.clip(w2, () => { p.blend(`M20 ${Y(760)} R150 ${Y(680)} 290 ${Y(640)} 420 ${Y(690)} 640 ${Y(815)} 960 ${Y(770)} 1060 ${Y(790)}`, `M20 ${B - 6} R300 ${Y(790)} 640 ${B - 4} 1060 ${B - 6}`, 6, { cut: true, plate: 'zhu', w: 9, vary: 0.25 }); });
    for (const [x, y, a, s, f] of [[470, 690, -0.1, 1.0, []], [640, 770, -0.25, 0.9, 'grey'], [900, 745, -0.5, 1.0, []]]) fing(x, Y(y), a + (L ? 0.5 : 0), s, f);
    // 浪心里一只眼
    const ex = 470, ey = Y(L ? 560 : 440); if (L) p.ink(`M${ex - 60} ${ey} R${ex} ${ey + 26} ${ex + 60} ${ey}`, { w: 16, cut: true, plate: 'all' }); else { p.part(`M${ex - 90} ${ey + 6} R${ex - 20} ${ey - 54} ${ex + 90} ${ey - 16} ${ex + 20} ${ey + 46} ${ex - 90} ${ey + 6}Z`, { ink: 9, margin: 0 }); p.part(ell(ex + 14, ey - 4, 38), { fill: 'zhu', ink: 7, margin: 0 }); p.fill('key', ell(ex + 18, ey - 4, H ? 8 : 17)); p.cut('all', ell(ex + 28, ey - 16, 7)); p.ink(`M${ex - 100} ${ey - 30} R${ex - 20} ${ey - 88} ${ex + 90} ${ey - 50}`, { w: 14, cut: true, plate: 'all' }); }
  },
};

export const zaishidianjin = {   // BOSS 再使点劲：阿云的执念。巨大的风之女，双手推着，浑身是绷紧的风线
  name: '再使点劲', boss: 1, w: 1280, h: 1240, colors: { skin: '#fbefe0', shade: '#b3c3da', dian: '#3b699b', zhu: '#cb4030' },
  draw(p, pose) { p.bend(([x, y]) => [x * 0.94 + 30, y * 0.93 + 86], () => this.body(p, pose), 0.94); },
  body(p, pose) {
    const L = pose === 'loose', A = pose === 'attack', H = pose === 'hurt';
    const rib = (d, w, f = 'dian') => { p.ink(d, { w: w + 14, taper: [0.02, 0.6], min: 0.12, margin: 12, nib: 0.1, chip: 0.05 }); p.ink(d, { w, taper: [0.02, 0.6], min: 0.05, nib: 0.1, chip: 0, cut: true, plate: 'all' }); if (f) p.ink(d, { w, taper: [0.02, 0.6], min: 0.05, nib: 0.1, chip: 0, plate: f }); };
    // 绷直的风线：从两只手一直拉到身后的天边
    const X0 = A ? 90 : H ? -60 : 0;
    if (!L) for (const [x, y, w, c] of [[-20, 520, 5, 'zhu'], [-20, 600, 7, 'key'], [-20, 690, 5, 'zhu'], [-20, 760, 9, 'key'], [-10, 850, 5, 'zhu'], [-10, 930, 7, 'key']]) p.ink(`M${x} ${y}L${1000 + X0} ${590 - (y - 700) * 0.12}`, { w, plate: c, taper: [0.5, 0.1], margin: 6, nib: 0.1 });
    // 头发：向左炸开的风
    const HAIR = L ? ['M520 300 R440 420 420 620 400 820 330 980', 'M500 320 R400 460 350 660 330 860 240 1010', 'M560 320 R500 500 500 700 470 900 430 1040'] :
      ['M560 220 R420 100 260 120 120 60 30 90', 'M540 240 R380 180 230 240 110 200 24 240', 'M540 280 R380 280 240 360 130 330 30 390', 'M540 330 R400 370 280 470 170 460 60 530', 'M550 380 R430 450 340 570 220 590 110 670', 'M600 190 R500 60 360 40 250 30'];
    for (const d of HAIR) p.ink(d, { w: L ? 74 : 108, taper: [0, 0.75], min: 0.03, margin: 12, nib: 0.1 });
    for (const d of HAIR) for (const o of [-26, -10, 8, 24]) p.bend(([x, y]) => [x + o * 0.3, y + o * (x > 480 && !L ? 0.8 : 0.55)], () => p.ink(d, { w: 6, cut: true, taper: [0.25, 0.55], min: 0.1 }));
    // 裙 / 身体化进旋风
    const lean = L ? 0 : 1;
    p.part(L ? 'M470 560 R420 720 380 880 300 1040 220 1190 L900 1190 R840 1020 760 860 710 700 690 560Z' : 'M430 620 R330 740 300 860 210 960 120 1010 70 1100 60 1190 L960 1190 R900 1080 800 1000 740 880 720 760 740 620Z', { ink: 11 });
    const sk = L ? 'M470 560 R420 720 380 880 300 1040 220 1190 L900 1190 R840 1020 760 860 710 700 690 560Z' : 'M430 620 R330 740 300 860 210 960 120 1010 70 1100 60 1190 L960 1190 R900 1080 800 1000 740 880 720 760 740 620Z';
    p.clip(sk, () => { p.fill('shade', 'M430 560 R300 760 200 960 40 1200 L330 1200 R380 940 470 760 520 560Z'); p.fill('dian', 'M40 1200 L40 1120 R260 1060 480 1110 760 1080 1000 1130 L1000 1200Z');
      p.blend('M470 640 R380 800 260 960 90 1150', 'M700 640 R700 800 780 980 930 1170', 15, { w: 7.5, vary: 0.3 }); p.blend('M480 700 R420 850 330 980 200 1170', 'M640 700 R640 860 680 1000 760 1170', 8, { w: 7, plate: 'dian', vary: 0.3 }); for (let i = 0; i < 3; i++) p.ink(`M60 ${1136 + i * 20} R260 ${1080 + i * 20} 480 ${1130 + i * 18} 760 ${1100 + i * 20} 980 ${1150 + i * 14}`, { w: 7, cut: true, plate: 'dian' }); });
    if (!L) { rib('M150 1010 R320 900 560 980 780 920 860 800 780 740', 40); rib('M60 1120 R300 1010 620 1090 900 1030 1050 900 990 800', 46, []); rib('M300 1160 R600 1120 900 1140 1120 1060 1210 940', 40); } else { rib('M200 1150 R460 1090 740 1150 1000 1120', 40); }
    // 躯干：前倾，腰带
    const T = L ? 'M480 440 R440 500 460 600 470 700 R580 730 700 700 L710 600 R730 500 690 440Z' : 'M470 440 R410 520 420 620 450 740 R580 790 730 740 L760 610 R790 520 740 440 L610 420Z'; p.part(T, { ink: 9 });
    p.clip(T, () => { p.fill('shade', 'M400 420L500 430 R470 560 500 780 L400 780Z'); p.blend('M510 470 R480 600 500 740', 'M720 470 R740 600 700 740', 12, { w: 6, vary: 0.25 }); }); p.part(L ? 'M464 640 L712 640 706 700 470 704Z' : 'M430 664 L752 650 744 716 446 736Z', { fill: 'dian', ink: 8, margin: 0 }); p.ink(L ? 'M470 672L706 670' : 'M440 700L744 684', { w: 6, cut: true, plate: 'dian' });
    p.part('M560 450 L600 610 660 450 R610 480 560 450Z', { fill: 'dian', ink: 6, margin: 0 }); p.ink('M540 440 L600 640 690 440', { w: 9 }); p.ink('M524 440 L598 660 706 446', { w: 4 });
    // 臂
    const taut = (a, b, w0, w1, n = 7) => {   // 一条绷满筋线的手臂
      const an = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.at(a[0], a[1], an, 1, () => { const d = `M-20 ${-w0} R${l * 0.4} ${-w0 * 0.92} ${l * 0.75} ${-w1 * 1.15} ${l} ${-w1} L${l} ${w1} R${l * 0.7} ${w1 * 1.1} ${l * 0.35} ${w0 * 1.1} -20 ${w0}Z`; p.part(d, { fill: 'skin', ink: 9 }); p.fill('shade', `M-20 ${w0 * 0.2} L${l} ${w1 * 0.3} ${l} ${w1} R${l * 0.7} ${w1 * 1.1} ${l * 0.35} ${w0 * 1.1} -20 ${w0}Z`); p.clip(d, () => p.blend(`M0 ${-w0 * 0.8}L${l} ${-w1 * 0.7}`, `M0 ${w0 * 0.85}L${l} ${w1 * 0.8}`, n, { w: 5.4, vary: 0.35, jit: 0.3 })); if (!L) for (const o of [-0.35, 0.3]) p.ink(`M${l * 0.05} ${w0 * o}L${l * 0.98} ${w1 * o}`, { w: 6, plate: 'zhu', taper: [0.1, 0.1] }); });
    };
    const sleeve = (d, A1, B1) => { p.part(d, { ink: 9 }); p.blend(A1, B1, 7, { w: 6.4, vary: 0.3 }); };
    const X = A ? 90 : H ? -60 : 0;
    if (L) {
      taut([700, 520], [820, 800], 46, 28); p.at(832, 868, 0.35, 1.1, () => p.bend(([x, y]) => [-x, -y], () => openHand(p))); sleeve('M660 430 R750 440 790 520 L850 700 R790 740 720 730 L680 560Z', 'M690 460 R740 560 740 720', 'M740 460 R790 560 830 700');
      taut([470, 530], [370, 800], 46, 28); p.at(356, 868, -0.35, 1.1, () => p.bend(([x, y]) => [x, -y], () => openHand(p))); sleeve('M520 430 R420 440 390 520 L320 700 R380 740 450 730 L490 560Z', 'M490 460 R440 560 430 720', 'M430 460 R390 560 340 700');
    } else {
      taut([740, 480], [1034 + X, 416], 50, 33); p.at(1058 + X, 326, 0.3, 1.12, () => openHand(p)); sleeve('M660 420 R740 390 850 420 L900 500 R850 560 760 560 L690 560Z', 'M700 440 R790 430 880 470', 'M710 550 R790 550 870 530');
    }
    // 颈与脸
    const F = { ...ayun.F, iris: ['dian'], cheek: 'zhu', tongue: 'zhu', cheekTone: 0.5, eye: { ...ayun.F.eye, iris: ['dian'] }, mouth: { ...ayun.F.mouth, plate: 'zhu' }, expr: {}, marks(q) { for (const [a, l] of [[-1.57, 13], [-0.75, 9], [-2.4, 9]]) q.fill('zhu', ell(8 + Math.cos(a) * l * 0.7, -56 + Math.sin(a) * l * 0.8, l * 0.62, 3.6, a)); q.fill('zhu', ell(8, -52, 3.2)); if (!L) for (const d of ['M-92 -30 R-84 0 -92 40', 'M-84 60 R-74 84 -60 104']) q.ink(d, { w: 3.6, plate: 'zhu' }); } };
    const hx = L ? 580 : 620 + X * 0.3, hy = L ? 300 : 270;
    p.part(L ? 'M540 380L536 460 R590 500 640 460 L632 380Z' : `M560 360L546 450 R610 500 680 446 L672 350Z`, { fill: 'skin', ink: 7, margin: 0 }); p.fill('shade', L ? 'M540 380L536 460 632 410 632 380Z' : 'M556 360L548 450 R610 430 674 400 L672 350Z'); if (!L) p.blend('M570 390 R566 420 562 450', 'M660 380 R664 410 666 440', 5, { w: 4.6 });
    p.turn(hx, hy + 130, L ? 0.14 : A ? 0.16 : 0.08, () => p.at(hx, hy, 0, 1.2, () => {
      p.part('M-20 -186 R70 -190 116 -130 122 -50 108 40 96 90 L84 40 -90 40 -104 110 R-140 60 -146 -30 -120 -140 -20 -186Z', { fill: 'key', ink: 6 });
      const E = L ? { ...EXPR.closed, eye: 'closed', mouth: 'smile', tear: 1, id: 'l' } : H ? { ...EXPR.cry, eye: 'squeeze', id: 'h' } : A ? { ...EXPR.angry, eye: 'squeeze', brow: [2, -4, 3], mouth: 'shout', tear: 1, id: 'a' } : { ...EXPR.sad, eye: 'squeeze',   /* 使劲的时候都闭着眼睛 */ brow: [-3, 3, 1], knit: 1, mouth: 'frown', tear: 1, id: 'i' };
      face(p, F, E);
      p.part('M10 -186 R-66 -188 -118 -136 -134 -50 -128 30 -142 90 L-116 70 R-94 20 -92 -20 R-76 -70 -30 -98 14 -108Z', { fill: 'key', ink: 4, margin: 0 }); p.blend('M2 -178 R-90 -150 -122 -50 -128 50', 'M8 -118 R-50 -104 -98 -40 -104 30', 8, { cut: true, w: 4.4, vary: 0.35 });
      p.part('M6 -186 R70 -188 112 -134 120 -50 106 50 L92 40 R92 0 84 -14 R76 -66 48 -96 8 -108Z', { fill: 'key', ink: 4, margin: 0 }); p.blend('M16 -176 R84 -148 110 -50 104 30', 'M16 -120 R64 -98 92 -30 96 20', 6, { cut: true, w: 4.4, vary: 0.35 });
      if (!L) { p.ink('M-40 -100 R-20 -70 -46 -40', { w: 5 }); p.ink('M40 -96 R70 -80 100 -84 140 -110', { w: 7, taper: [0.1, 0.8], margin: 6 }); }
    }));
    if (!L) {   // 近臂在最前
      taut([500, 520], [964 + X, 598], 60, 38, 8); p.at(996 + X, 494, 0.34, 1.3, () => openHand(p));
      sleeve('M540 430 R450 420 400 500 L430 610 R540 680 660 650 L700 560 R640 480 540 430Z', 'M520 440 R600 500 680 570', 'M430 500 R500 600 640 640');
      // 掌前被推开的风
      for (const [x, y, k] of [[1150, 200, 1], [1190, 330, 1.3], [1170, 480, 1.4], [1130, 640, 1.1]]) p.ink(`M${x + X * 0.5} ${y - 50 * k} R${x + 44 * k + X * 0.5} ${y - 10 * k} ${x + 30 * k + X * 0.5} ${y + 40 * k} ${x - 6 + X * 0.5} ${y + 52 * k}`, { w: 15, margin: 9, plate: 'key', taper: [0.4, 0.4] });
    }
    // 脚下的苍山、三塔和村子：她有这么大
    const rg = 'M40 1196 L90 1120 150 1150 220 1070 300 1130 370 1090 450 1150 540 1110 620 1156 700 1120 800 1160 880 1130 980 1166 1060 1140 1140 1196Z'; p.part(rg, { fill: 'dian', ink: 8 }); p.clip(rg, () => { for (const [x, y] of [[90, 1120], [220, 1070], [370, 1090], [540, 1110], [700, 1120], [880, 1130], [1060, 1140]]) { p.blend(`M${x} ${y + 4}L${x - 40} ${y + 90}`, `M${x} ${y + 4}L${x + 26} ${y + 90}`, 5, { w: 5, cut: true, plate: 'dian', vary: 0.3 }); p.cut('dian', `M${x} ${y}L${x - 20} ${y + 30} ${x - 6} ${y + 24} ${x + 4} ${y + 34} ${x + 18} ${y + 24}Z`); } });
    const tower = (x, y, h) => { p.part(`M${x - h * 0.09} ${y} L${x - h * 0.11} ${y - h * 0.5} ${x - h * 0.05} ${y - h * 0.86} ${x} ${y - h} ${x + h * 0.05} ${y - h * 0.86} ${x + h * 0.11} ${y - h * 0.5} ${x + h * 0.09} ${y}Z`, { ink: 4, margin: 6 }); for (let i = 1; i < 8; i++) p.ink(`M${x - h * 0.12} ${y - i * h * 0.105}L${x + h * 0.12} ${y - i * h * 0.105}`, { w: 3.4, taper: [0, 0] }); }; tower(610, 1190, 96); tower(560, 1192, 62); tower(660, 1192, 62);
    for (const [x, y] of [[180, 1190], [240, 1196], [320, 1192], [780, 1194], [850, 1190], [930, 1196]]) { p.part(`M${x - 20} ${y} L${x - 20} ${y - 20} ${x + 20} ${y - 20} ${x + 20} ${y}Z`, { ink: 3.6, margin: 4 }); p.part(`M${x - 28} ${y - 18} R${x - 14} ${y - 26} ${x - 10} ${y - 36} L${x + 10} ${y - 36} R${x + 14} ${y - 26} ${x + 28} ${y - 18}Z`, { fill: 'key', ink: 3, margin: 4 }); }
  },
};
