// 石骡子、鸬鹚主任、猫
import { ell, rrect } from '../press.js';

export const shiluozi = {
  seed: 1200, colors: { stone: '#b9bfb8', shade: '#8fa3ad', moss: '#7d9464', main: '#3d6d93', accent: '#c8402f' },
  draw(p, E) {
    // 颈与胸
    p.part('M236 330 R180 440 150 600 120 800 96 1040 L600 1040 R596 900 560 780 520 690 L470 560Z', { fill: 'stone', ink: 9 });
    p.fill('shade', 'M236 330 R180 440 150 600 120 800 96 1040 L220 1040 R230 800 250 640 300 480Z'); p.hatch('M236 330 R180 440 150 600 120 800 96 1040 L190 1040 R200 800 220 640 270 480Z', { ang: 0.5, gap: 15, w: 5 });
    p.blend('M330 600 R340 760 320 940', 'M480 640 R520 780 530 960', 5, { w: 5, vary: 0.5 });
    // 远耳
    p.part('M396 170 R400 90 440 30 456 80 440 160 420 210Z', { fill: ['stone', 'shade'], ink: 8 });
    // 头：汉代石刻那样的整块
    const H = 'M250 250 R270 180 340 160 420 180 R480 250 530 340 590 440 640 510 R664 560 640 610 590 650 530 650 R480 620 440 580 380 550 300 540 240 480 220 380 250 250Z';
    p.part(H, { fill: 'stone', ink: 9 });
    p.clip(H, () => { p.fill('shade', 'M200 240 L250 250 R240 380 270 470 330 510 420 540 500 600 560 670 L400 700 180 560Z'); p.hatch('M200 340 R240 460 330 510 420 540 500 600 L540 680 380 640 200 540Z', { ang: 0.3, gap: 14, w: 5 }); p.gouges(H, 46, { len: 20, w: 5, dir: 1.0, cut: false }); });
    p.ink('M430 210 R500 320 560 420 600 480', { w: 5 }); p.ink('M330 480 R300 440 296 390 320 350', { w: 5 });
    // 鼻孔、嘴、缰绳痕
    p.part('M598 540 R618 528 628 546 616 566 600 560Z', { fill: 'key', ink: 4, margin: 0 }); p.ink('M638 592 R600 606 560 600 520 580', { w: 7 }); if (E.eye === 'arc' || E.mouth === 'smile') p.ink('M520 580 R506 570 508 556', { w: 5 });
    p.ink('M500 300 R470 400 440 580', { w: 14, plate: 'accent', taper: [0.05, 0.05] }); p.ink('M492 300 R462 400 432 576', { w: 3.6 }); p.ink('M508 302 R478 400 448 584', { w: 3.6 });
    // 眼：温柔
    const ex = 420, ey = 330;
    if (E.eye === 'arc' || E.eye === 'closed') { p.ink(`M${ex - 36} ${ey} R${ex - 10} ${ey + 20} ${ex + 24} ${ey + 10}`, { w: 9 }); for (const i of [0, 1, 2]) p.ink(`M${ex - 26 + i * 16} ${ey + 12 + i * 3}L${ex - 34 + i * 16} ${ey + 26 + i * 3}`, { w: 4 }); }
    else { const e = `M${ex - 36} ${ey + 4} R${ex - 12} ${ey - 24} ${ex + 24} ${ey - 8} ${ex + 34} ${ey + 14} ${ex} ${ey + 24} ${ex - 36} ${ey + 4}Z`; p.part(e, { ink: 6, margin: 0 }); p.fill('key', ell(ex + 4, ey + 2, 17, 18)); p.cut('all', ell(ex + 10, ey - 5, 5)); p.ink(`M${ex - 42} ${ey} R${ex - 14} ${ey - 32} ${ex + 26} ${ey - 16}`, { w: 7 }); p.ink(`M${ex - 26} ${ey + 34} R${ex} ${ey + 40} ${ex + 28} ${ey + 28}`, { w: 4 }); }
    // 近耳
    p.part('M300 200 R260 130 262 40 286 10 320 50 344 120 352 190Z', { fill: 'stone', ink: 8.5 }); p.fill('shade', 'M300 190 R280 120 284 50 306 80 324 180Z'); p.blend('M306 180 R288 110 288 50', 'M330 180 R316 110 300 50', 4, { w: 4 });
    // 鬃：石刻的排列
    for (let i = 0; i < 9; i++) { const t = i / 8, x = 262 - t * 116 + Math.sin(t * 3) * -8, y = 214 + t * 420, a = 0.5 - t * 0.35; p.at(x, y, a, 1, () => p.part('M34 -20 R-8 -34 -44 -10 -40 22 R-6 34 40 26Z', { fill: 'stone', ink: 6.5 })); p.at(x, y, a, 1, () => p.blend('M-30 -4 R0 -14 26 -8', 'M-30 14 R0 14 28 16', 3, { w: 3.4 })); }
    // 苔与水草
    for (const [x, y, r] of [[210, 700, 46], [180, 820, 60], [330, 196, 26], [250, 560, 30], [520, 860, 50]]) { let d = 'O'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = r * (0.7 + p.r() * 0.45); d += `${(x + Math.cos(a) * q * 1.2).toFixed(0)} ${(y + Math.sin(a) * q * 0.7).toFixed(0)} `; } p.fill('moss', d); for (let i = 0; i < r / 5; i++) p.ink(`M${x + (p.r() - 0.5) * r * 1.8} ${y + (p.r() - 0.5) * r}l0 0`.replace('l0 0', '') + `L${x + (p.r() - 0.5) * r * 1.8} ${y + (p.r() - 0.3) * r}`, { w: 3, chip: 0 }); }
    for (const [x, k] of [[560, 1], [606, -1], [640, 1]]) p.ink(`M${x} 1040 R${x + 26 * k} 940 ${x - 14 * k} 850 ${x + 18 * k} 770 ${x} 700`, { w: 20, plate: 'moss', taper: [0, 0.7], margin: 6 }), p.ink(`M${x} 1040 R${x + 26 * k} 940 ${x - 14 * k} 850 ${x + 18 * k} 770 ${x} 710`, { w: 4 });
    // 水纹与小鱼
    for (let j = 0; j < 4; j++) { let d = `M40 ${900 + j * 36}R`; for (let i = 1; i <= 14; i++) d += `${40 + i * 50} ${900 + j * 36 + (i % 2 ? -11 : 9)} `; p.ink(d, { w: 8 - j, plate: 'main', taper: [0.1, 0.1] }); }
    p.at(150, 520, -0.2, 1, () => { p.part('M-44 0 R-10 -24 34 -4 L58 -20 54 18 34 6 R-10 24 -44 0Z', { fill: 'accent', ink: 5.5 }); p.part(ell(-26, -3, 5), { ink: 3, margin: 0 }); p.ink('M-10 -12 R-2 0 -10 12', { w: 3 }); });
  },
};

export const cormorant = {
  seed: 88, colors: { grey: '#8ea3ad', main: '#2d5d63', beak: '#e6b04a', blue: '#2a5583', accent: '#c8402f' },
  draw(p, E) {
    // 身体：黑礼服一样的大块黑
    p.part('M330 330 R300 430 330 540 R220 600 160 740 130 900 116 1040 L640 1040 R650 880 610 740 540 640 470 570 R450 480 470 400 L450 320Z', { fill: 'key', ink: 8 });
    p.part('M330 560 R300 680 330 800 400 900 R480 800 500 700 470 580 R400 620 330 560Z', { ink: 0, margin: 0 });   // 白胸襟
    p.hatch('M330 560 R300 680 330 800 L350 820 R330 700 350 580Z', { ang: 0.6, gap: 12, w: 4 }); p.fill('grey', 'M330 560 R300 680 330 800 400 900 L400 860 R350 760 350 580Z');
    // 羽片
    for (let r = 0; r < 6; r++) for (let i = 0; i < 6 - (r % 2); i++) { const x = 170 + i * 34 - r * 7 + (r % 2) * 17, y = 730 + r * 54; if (x > 330 - r * 2) continue; p.ink(`M${x - 18} ${y} R${x - 14} ${y + 30} ${x} ${y + 36} ${x + 14} ${y + 30} ${x + 18} ${y}`, { w: 5, cut: true, taper: [0.2, 0.2] }); p.ink(`M${x} ${y + 8}L${x} ${y + 30}`, { w: 3, cut: true }); }
    for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) { const x = 480 + i * 34 + r * 5, y = 740 + r * 54; if (x > 610) continue; p.ink(`M${x - 18} ${y} R${x - 14} ${y + 30} ${x} ${y + 36} ${x + 14} ${y + 30} ${x + 18} ${y}`, { w: 5, cut: true, taper: [0.2, 0.2] }); }
    p.blend('M346 380 R326 460 350 550', 'M446 400 R436 480 456 560', 6, { cut: true, w: 4.4, vary: 0.5 });
    // 头
    p.part('M320 330 R296 250 340 180 420 160 486 190 510 250 R500 320 460 360 380 380 320 330Z', { fill: 'key', ink: 7 });
    for (const [d] of [['M340 190 R300 150 290 100'], ['M362 172 R336 120 336 76'], ['M388 162 R376 110 388 66']]) p.ink(d, { w: 15, taper: [0, 0.8], margin: 7 });   // 头顶炸毛
    p.blend('M340 300 R330 230 390 180', 'M360 350 R370 290 420 200', 6, { cut: true, w: 4, vary: 0.4 });
    // 白颊 + 黄喉
    p.part('M470 200 R440 230 420 280 440 340 480 350 520 316 L526 240Z', { ink: 5, margin: 0 }); p.part('M490 268 R450 300 456 348 500 346 560 312 L556 270Z', { fill: 'beak', ink: 5, margin: 6 });
    // 喙：上长下短，带钩
    const op = E.mouth === 'shout' || E.mouth === 'laugh' ? 26 : 0;
    p.part(`M500 ${286 + op} R560 ${290 + op} 640 ${284 + op} L664 ${290 + op} R600 ${318 + op} 520 ${314 + op}Z`, { fill: 'beak', ink: 6 });
    p.part('M496 224 R560 226 640 240 R690 248 694 280 L690 320 R676 300 660 282 R580 290 500 284Z', { fill: ['beak'], ink: 7 }); p.fill('grey', 'M496 224 R560 226 640 240 L650 256 R560 246 498 246Z'); p.ink('M520 256L560 258', { w: 5 }); p.ink('M506 284 R580 290 650 280', { w: 5 });
    // 眼：祖母绿，死板地盯着你
    const x = 452, y = 236; if (E.eye === 'closed' || E.eye === 'arc') { p.part(ell(x, y, 27), { fill: 'grey', ink: 5, margin: 0 }); p.ink(`M${x - 26} ${y} R${x} ${y + (E.eye === 'arc' ? -14 : 12)} ${x + 26} ${y}`, { w: 7 }); }
    else { p.part(ell(x, y, 27), { fill: 'main', ink: 6, margin: 0 }); p.fill('key', ell(x + 4, y, 12)); p.cut('all', ell(x + 9, y - 7, 5)); p.ink(ell(x, y, 21), { w: 3, cut: true, plate: 'main' }); const lid = E.id === 'surprised' ? -14 : 0; p.part(`M${x - 32} ${y - 6 + lid} R${x - 20} ${y - 36} ${x + 6} ${y - 36} ${x + 32} ${y - (E.id === 'angry' ? -4 : 8) + lid}Z`, { fill: 'key', ink: 4, margin: 0 }); }
    // 工作证
    p.ink('M330 520 R380 700 412 780', { w: 10, plate: 'accent', cut: false, taper: [0, 0] }); p.ink('M460 520 R450 700 418 780', { w: 10, plate: 'accent', taper: [0, 0] }); for (const d of ['M324 522 R374 700 406 782', 'M336 520 R386 700 418 778', 'M454 520 R444 700 412 780', 'M466 520 R456 700 424 782']) p.ink(d, { w: 3 });
    p.at(414, 860, 0.05, 1, () => { p.part(rrect(-86, -80, 172, 150, 10), { ink: 7, margin: 0 }); p.fill('accent', rrect(-82, -76, 164, 36, 6)); p.text('在编', 0, -58, { size: 26, plate: 'accent', cut: true, gap: 0.5 }); p.text('主任', 0, 14, { size: 72 }); p.ink('M-60 56L60 56', { w: 3 }); });
  },
};

// 猫：正脸坐像。opt.color: orange tabby black white calico grey tuxedo …
export const CAT_COLORS = {
  orange: { fur: '#e2a14a', dark: '#b9632e', eye: '#7f9a4e', mark: 'stripe' }, tabby: { fur: '#b9ac94', dark: '#6b5c49', eye: '#c9a53e', mark: 'stripe' }, black: { fur: '#4a4747', dark: '#2c2929', eye: '#d9b23e', mark: 'none', solid: 1 },
  white: { fur: '#f3ecdc', dark: '#cfc7b4', eye: '#6b9db8', mark: 'none' }, calico: { fur: '#f3ecdc', dark: '#d98a3d', eye: '#8aa04e', mark: 'patch' }, grey: { fur: '#aab3b8', dark: '#74828b', eye: '#d0a63c', mark: 'none' }, tuxedo: { fur: '#f3ecdc', dark: '#3a3636', eye: '#9aa84a', mark: 'mask' }, siamese: { fur: '#eadcc2', dark: '#6b4c3a', eye: '#5b8fb5', mark: 'point' },
};
export const cat = {
  seed: 12, colors: {}, setup: (o) => { const c = CAT_COLORS[o.color] || CAT_COLORS.orange; return { seed: 12 + Object.keys(CAT_COLORS).indexOf(o.color || 'orange'), colors: { fur: c.fur, dark: c.dark, eye: c.eye, accent: '#d2583c' }, kind: c }; },
  draw(p, E, S) {
    const K = S.kind, m = K.mark;
    p.ink('M560 960 R690 940 706 820 660 760 640 800', { w: 74, plate: 'fur', taper: [0, 0.12], min: 0.6, margin: 9, nib: 0, chip: 0 }); p.ink('M560 930 R660 910 676 820 646 770', { w: 6 }); p.ink('M570 1000 R724 970 734 820 680 730 622 772 640 806', { w: 6 });
    if (m === 'stripe') for (const d of ['M640 960L620 910', 'M700 916L664 884', 'M728 850L684 846', 'M714 770L676 800']) p.ink(d, { w: 13, plate: 'dark' });
    const B = 'M250 560 R180 680 160 820 150 940 166 1040 L600 1040 R620 920 596 780 556 660 510 560Z'; p.part(B, { fill: 'fur', ink: 8.5 });
    p.clip(B, () => {
      if (m === 'stripe') for (let i = 0; i < 5; i++) { p.ink(`M150 ${740 + i * 62} R210 ${730 + i * 62} 250 ${760 + i * 62}`, { w: 20, plate: 'dark' }); p.ink(`M620 ${730 + i * 62} R560 ${724 + i * 62} 520 ${756 + i * 62}`, { w: 20, plate: 'dark' }); }
      if (m === 'patch') { p.fill('dark', 'O180 760 260 720 300 820 230 900 160 860'); p.fill('key', 'O560 700 620 780 600 900 520 860 510 760'); }
      if (m === 'mask') { p.fill('dark', B); p.fill('key', B, 0.75); p.cut('all', 'M300 560 R320 760 380 960 R450 760 470 560Z'); }
      if (m === 'point') p.fill('dark', 'M150 980L620 980 620 1040 150 1040Z');
      p.cut(K.solid ? [] : ['dark'], 'M320 600 R330 740 384 820 R440 740 450 600Z');
    });
    p.blend('M330 640 R340 740 380 800', 'M440 640 R430 740 392 800', 6, { w: 4.4, vary: 0.4, cut: !!K.solid || m === 'mask' && false }); p.ink('M300 860 R310 960 300 1040', { w: 6 }); p.ink('M470 860 R460 960 470 1040', { w: 6 }); p.ink('M386 900L386 1040', { w: 6 });
    p.hatch('M250 560 R180 680 160 820 150 940 166 1040 L210 1040 R200 840 230 700 280 600Z', { ang: 0.6, gap: 15, w: 4.6 });
    // 头
    for (const s of [-1, 1]) p.turn(384, 380, 0, () => p.bend(([x, y]) => [384 + (x - 384) * s, y], () => { p.part('M214 330 R200 220 224 120 L330 206Z', { fill: m === 'point' || (m === 'patch' && s > 0) || m === 'mask' ? 'dark' : 'fur', ink: 8.5 }); p.part('M234 280 R226 220 240 166 L298 220Z', { fill: 'accent', ink: 4, margin: 0 }); p.blend('M246 270 R240 220 248 186', 'M280 250 R262 220 252 190', 3, { w: 3.6 }); }));
    const H = 'M384 196 R470 200 556 250 594 340 598 400 L626 430 596 440 L612 476 580 480 L584 516 548 518 R500 556 440 566 384 568 328 566 268 556 220 518 L184 516 188 480 L156 476 172 440 L142 430 170 400 R174 340 212 250 298 200 384 196Z'; p.part(H, { fill: 'fur', ink: 9 });
    p.clip(H, () => {
      if (m === 'stripe') { for (const [d, w] of [['M384 196L384 280', 22], ['M344 200 R336 240 350 276', 18], ['M424 200 R432 240 418 276', 18], ['M170 420L246 430', 18], ['M176 470L250 466', 18], ['M598 420L522 430', 18], ['M592 470L518 466', 18]]) p.ink(d, { w, plate: 'dark', taper: [0, 0.8] }); }
      if (m === 'patch') { p.fill('dark', 'M160 200L384 180 R360 300 320 380 200 430 160 400Z'); p.fill('key', 'M620 200L450 180 R470 280 500 330 600 340Z'); }
      if (m === 'mask') { const k = 'M160 170L620 170 620 480 R520 470 440 420 L384 290 330 420 R250 470 160 480Z'; p.fill('dark', k); p.fill('key', k, 0.75); }
      if (m === 'point') p.fill('dark', 'O384 330 470 360 490 440 440 520 384 540 330 520 280 440 300 360');
      if (m === 'stripe') p.cut(['fur', 'dark'], 'O384 420 450 450 450 520 384 560 318 520 318 450');
    });
    p.clip(H, () => { p.hatch('M150 300 L230 230 R200 320 214 420 250 520 L150 560Z', { ang: 0.7, gap: 13, w: 4.4 }); p.gouges('M240 240L540 240 560 380 210 380Z', 34, { len: 24, w: 4.4, dir: (x) => 1.57 + (384 - x) * 0.004, cut: true, plate: ['fur', 'dark'] }); p.gouges('M200 440L300 480 300 560 200 540Z M570 440L470 480 470 560 570 540Z', 26, { len: 24, w: 4.4, dir: 0.5, cut: true, plate: ['fur', 'dark'] }); });
    for (const s of [-1, 1]) { const x = 384 + s * 88, y = 384, sq = E.eye;
      if (sq === 'arc' || sq === 'closed') { if (m === 'mask' || K.solid) p.ink(`M${x - 44} ${y + 8} R${x} ${y + (sq === 'arc' ? -24 : 24)} ${x + 44} ${y + 8}`, { w: 16, cut: true, plate: 'all', taper: [0, 0] }); p.ink(`M${x - 40} ${y + 8} R${x} ${y + (sq === 'arc' ? -20 : 20)} ${x + 40} ${y + 8}`, { w: 9 }); continue; }
      const o = E.open > 1.2 ? 1.15 : (E.open || 1) < 0.7 ? 0.62 : 0.92, e = `M${x - s * 48} ${y - s * 0 - 10} R${x} ${y - 38 * o} ${x + s * -0 + 40 * s} ${y - 6} ${x} ${y + 34 * o} ${x - s * 48} ${y - 10}Z`; const e2 = `O${x - 46} ${y + (s > 0 ? 8 : -6)} ${x} ${y - 38 * o} ${x + 46} ${y + (s > 0 ? -6 : 8)} ${x} ${y + 34 * o}`;
      p.part(e2, { fill: 'eye', ink: 8, margin: 0 }); p.clip(e2, () => { p.fill('key', ell(x + 4, y, E.id === 'surprised' ? 22 : 11, 30)); p.cut('all', ell(x + 12, y - 14, 6)); }); if (E.id === 'deadpan' || E.id === 'smug' || E.id === 'tired') p.ink(`M${x - 50} ${y - 14}L${x + 50} ${y - 14}`, { w: 13, taper: [0.1, 0.1] }); }
    p.part('M366 452 R384 446 402 452 L388 472 380 472Z', { fill: 'accent', ink: 5, margin: 0 }); const w = K.solid; p.ink('M384 472L384 488', { w: 5, cut: false }); p.ink('M340 492 R362 508 384 488 406 508 428 492', { w: 6.5 }); if (E.mouth === 'laugh' || E.mouth === 'shout' || E.mouth === 'o') { p.part('M364 500 R384 494 404 500 R402 532 384 536 366 532 364 500Z', { fill: 'accent', ink: 5, margin: 0 }); }
    for (const s of [-1, 1]) for (const i of [-1, 0, 1]) { p.ink(`M${384 + s * 120} ${476 + i * 14} Q${384 + s * 200} ${466 + i * 24} ${384 + s * 262} ${476 + i * 40}`, { w: 4, taper: [0.05, 0.7], margin: 4 }); }
    if (E.blush || E.cheek) for (const s of [-1, 1]) p.fill('accent', ell(384 + s * 140, 446, 26, 14), 0.5);
  },
};
