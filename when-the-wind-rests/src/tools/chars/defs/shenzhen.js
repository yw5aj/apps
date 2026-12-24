// 深圳人：同事 4、骑手 2。跟路人一个量级（<5.2k 面）。
// 衣服、头发的顶点色都是白/灰，真正的颜色放在材质的 a 里：换色时直接写 {a:[r,g,b]}，见 site/js/chars/palettes.js
import * as B from '../body.js'; import { base, cutF, ALL } from './crowd.js';
const { S, hex, lerpC } = B; const { abs, sin, cos, max, min, PI, atan2, hypot } = Math;
const W1 = '#ffffff', G = '#d9d9d9';
/** 工牌：挂绳 + 卡 */
const badge = (c, f, { cord = '#2f7fd6', y = .655 } = {}) => {
  const W = c.mat('cloth', { rough: .9 }); let z = .2; for (let i = 0; i < 16; i++) z -= (f(0, y - .035, z) - .010) * .7;
  c.part({ name: 'lan', tag: 'badge', f: S.union(...[1, -1].map(m => B.strapOn(f, [[m * .056, .875, .04], [m * .046, .80, .1], [m * .022, .72, .12], [m * .003, y + .006, .12]], { w: .0065, t: .004, off: .005 }))), color: cord, mat: c.mat('lan', { rough: .8 }), cell: .0062, tris: 190, bones: ['chest', 'spine'], k: .02 });
  c.spring('badge', 'spine', [0, y, z], [0, y - .08, z + .004], { r: .02, stiff: .6, drag: .25, grav: .5, wind: .2, max: 35 });
  c.part({ name: 'badge', tag: 'badge', f: S.box([0, y - .036, z], [.026, .034, .005], .003), rigid: 'badge', mat: c.mat('plastic', { rough: .35, spec: .7 }), cell: .0065, tris: 60, colorFn: (v, n) => hex('#f6f8fa') });
  B.card(c, 'badgeface', [0, y - .036, z + .0056], [[0, .022, .024, .009, cord], [0, 0, .011, .011, '#cfe0f2', 1], [0, .001, .006, .007, '#e8b890', 1], [0, -.018, .013, .002, '#55657a']], { rigid: 'badge', mat: c.mat('plastic'), tag: 'badge' });
};
const VAR = { default: ['badge'], work: ['badge'], nobadge: [] };

/** worker1 女，三十出头：偏分、低马尾、细框眼镜、浅衬衫 + 针织开衫 */
function worker1() {
  const skin = '#f3cfb0', [c, H] = base('worker1', { scale: 1.03, maxTris: 5200, variants: VAR, body: { shX: .110, fat: .90, wide: .90, hs: .200 }, style: { fem: 1, bounce: .8, arm: .8, upright: .6, fidget: 'look', gesture: .8, handsFront: 1 } }, { jaw: .90, nose: .85, chin: 1.0 }, { skin, neckR: .031, faceO: { iris: '#54382c', brow: '#4a3730', browW: .85, fem: 1, cheek: .35, tilt: .2, eyeH: .9, restSmile: .2 } });
  const D = c.D, L = (a, b, d, e) => H.lock(a, b, d, { crown: .03, ...e }), k = [];
  // 从右边分的一道缝，两边顺着往后收
  for (const [m, a0] of [[1, -20], [-1, -28]]) { const p = [.45, 1, 1, .8]; k.push(L([[a0 + m * 2, 74, .04], [a0 + m * 22, 54, .12], [a0 + m * 48, 34, .13], [m * 66, 8, .09], [m * 84, -14, .06]], .22, .08), L([[a0 + m * 6, 78, .05], [m * 62, 52, .13], [m * 88, 22, .12], [m * 112, -10, .08], [m * 140, -28, .05]], .24, .08), L([[a0 + m * 10, 84, .05], [m * 100, 56, .13], [m * 124, 18, .12], [m * 146, -16, .08], [m * 170, -30, .06]], .25, .08)); }
  k.push(L([[180, 74, .05], [180, 40, .13], [180, 4, .12], [180, -28, .08]], .34, .08));
  const t0 = H.u(0, -.42, -1.02), tp = [[0, 0, 0, .7], [0, -.03, -.045, 1], [.004, -.10, -.062, 1.1], [.008, -.18, -.050, .9], [.012, -.25, -.030, .1]]; k.push(S.sweep(tp.map(([x, y, z, q]) => ({ p: S.add3(t0, [x, y, z]), n: [0, .2, -1], w: .034 * q, t: .027 * q }))));
  c.spring('tail', 'head', t0, S.add3(t0, [.004, -.11, -.055]), { r: .03, stiff: .8, drag: .3, grav: .3, wind: .8, max: 40 }); c.spring('tail2', 'tail', S.add3(t0, [.004, -.11, -.055]), S.add3(t0, [.012, -.25, -.03]), { r: .03, stiff: .5, drag: .28, grav: .3, wind: 1, max: 45 });
  B.addHair(c, H, k, { k: .03, cell: .0095, low: 1, color: W1, tip: '#d8d0cc', mat: { a: '#4a3029' }, capLine: [[0, 45], [40, 37], [58, 20], [72, -6], [88, -18], [180, -40]], tris: 1700, bones: ['tail', 'tail2'] });
  c.part({ name: 'tie', f: S.place(S.torus([0, 0, 0], .026, .010, 'z'), S.add3(t0, [0, -.006, -.018]), [-30, 0, 0]), color: '#3a4258', mat: c.mat('cloth', { rough: .9 }), rigid: 'head', cell: .0075, tris: 130 });
  B.glasses(c, H, { r: .25, color: '#c2a06a', t: .015, sq: .86 });
  const T = B.torsoSDF(c, { bust: .7 }), W = c.mat('cloth'), sh = S.sU(.01, S.grow(T, .004), S.loft([[D.pelvis - .03, .104, .092, 0, 0], [D.pelvis + .03, .098, .084, 0, 0]], .01));
  c.part({ name: 'shirt', f: sh, color: W1, mat: c.mat('shirt', { a: '#eef2f6', pat: 'linen', b: '#cfdae6', rough: .85 }), cell: .0115, tris: 520, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'armR'] });
  c.part({ name: 'sc', f: B.collar(c, { h: .020, r: .054, open: 18, point: .032, t: .007, y: D.neck + .002 }), color: W1, mat: c.mat('shirt'), cell: .008, tris: 280, bones: ['chest', 'neck'], k: .04 });
  const KN = c.mat('cardi', { a: '#c98a7c', pat: 'knit', rough: .98, rim: .9, sc: .9 }), jb = S.sU(.022, S.grow(T, .015), S.loft([[D.pelvis - .075, .128, .112, 0, 0], [D.pelvis, .120, .104, 0, 0], [D.spine, .108, .094, 0, 0]], .012), B.sleeve(c, 'L', { r0: .048, r1: .044, r2: .042, fold: .004 }), B.sleeve(c, 'R', { r0: .048, r1: .044, r2: .042, fold: .004 }));
  c.part({ name: 'cardigan', f: cutF(jb, (x, y, z) => z < 0 ? -.1 : .022 + .030 * S.smooth(.62, .87, y) + .012 * S.smooth(.55, .45, y) - abs(x)), color: W1, mat: KN, cell: .0105, tris: 1500, k: .02, bones: ALL, colorFn: v => v[1] < D.pelvis - .055 && abs(v[0]) < .15 ? hex('#c4c4c4') : hex(W1) });
  badge(c, S.grow(T, .010), { cord: '#3b6fa8', y: .68 });
  B.pants(c, { color: W1, mat: c.mat('pants', { a: '#4b4f5e', rough: .9 }), r: [.058, .048, .042], hem: .075, tris: 560, top: D.pelvis }); B.bareLegs(c, { skin, r: .028, tris: 90 }); B.shoes(c, { kind: 'cloth', color: '#5a4038', sole: '#2f2624', accent: '#c2a06a', tris: 220, w: .94 }); B.hands(c, { skin, scale: 1.06, tris: 260 }); B.stdProps(c, { letter: false, phone: '#e9dccb' }); return c;
}
/** worker2 男，四十上下：微胖，发际线退到头顶，格子衬衫扎不住肚子（老K） */
function worker2() {
  const skin = '#e6b087', [c, H] = base('worker2', { scale: 1.07, maxTris: 5200, variants: VAR, body: { shX: .134, fat: 1.26, wide: 1.13, belly: .044, hs: .208, armR: 1.1 }, style: { fat: .8, bounce: .8, arm: .7, upright: .4, stride: .9, fidget: 'watch', gesture: 1.1 } }, { jaw: 1.16, chin: .95, nose: 1.3, cheek: 1.3, ear: 1.15 }, { skin, neckR: .047, faceO: { iris: '#3a2c26', brow: '#2a2220', browW: 1.55, eyeW: .86, eyeH: .74, old: .4, bags: .7, stubble: .6, cheek: .4, monolid: 1, mouthW: 1.2 } });
  const D = c.D, L = (a, b, d) => H.lock(a, b, d, { crown: .02 }), k = [];
  // 只剩两侧和后脑，头顶只剩薄薄一层
  for (const m of [1, -1]) for (const [a, t, e] of [[70, 40, -10], [90, 46, -14], [112, 50, -26], [136, 52, -32], [160, 54, -36]]) k.push(L([[m * a, t, .02], [m * a, t - 20, .09], [m * (a + 3), 4, .09], [m * (a + 4), e, .04]], .21, .07));
  B.addHair(c, H, k, { k: .03, cell: .0095, low: 1, color: W1, tip: '#e6e2e0', mat: { a: '#322a29' }, capTh: .028, capLine: [[0, 64], [16, 60], [34, 68], [50, 56], [60, 30], [72, 2], [86, -8], [100, -18], [180, -36]], tris: 1100 });
  const T = B.torsoSDF(c), W = c.mat('cloth', { rough: .9 }), PL = c.mat('shirt', { a: '#7d9cc0', pat: 'plaid', b: '#2f4468', c: '#f0e6d4', rough: .9, sc: 1.05 }), jb = S.sU(.022, S.grow(T, .008), S.loft([[D.pelvis - .06, .152, .134, 0, .016], [D.pelvis, .146, .132, 0, .022], [D.spine, .138, .128, 0, .028]], .012), B.sleeve(c, 'L', { len: 1.35, r0: .057, r1: .053, r2: .052, fold: .004 }), B.sleeve(c, 'R', { len: 1.35, r0: .057, r1: .053, r2: .052, fold: .004 }));
  c.part({ name: 'shirt', f: jb, color: W1, mat: PL, cell: .0105, tris: 1700, k: .02, bones: ALL });
  c.part({ name: 'placket', f: B.strapOn(jb, [[0, .872, .08], [0, .80, .1], [0, .70, .13], [0, .60, .15], [0, .50, .15]], { w: .010, t: .004, off: .001 }), color: '#c8c8c8', mat: c.mat('shirtp', { a: '#7d9cc0', rough: .9 }), cell: .0075, tris: 170, bones: ['hips', 'spine', 'chest'], k: .02 });
  c.part({ name: 'jc', f: B.collar(c, { h: .022, r: .064, open: 18, point: .036, t: .008, y: D.neck }), color: '#dcdcdc', mat: c.mat('shirtp'), cell: .0085, tris: 300, bones: ['chest', 'neck'], k: .04 });
  badge(c, jb, { cord: '#c8402f', y: .67 });
  B.bareArms(c, { skin, from: .8, r: .035, tris: 140 }); B.hands(c, { skin, scale: 1.3, tris: 260 }); const w = c.J.wrL, d = c.J.dirL; c.part({ name: 'watch', f: S.place(S.sU(.003, S.torus([0, 0, 0], .031, .0075, 'y'), S.box([.032, 0, 0], [.007, .015, .014], .004)), S.add3(w, S.mul3(d, -.004)), [0, 0, D.armA]), color: '#2b2e35', mat: c.mat('metal', { rough: .3, spec: 1 }), rigid: 'foreL', cell: .0065, tris: 180 });
  B.pants(c, { color: W1, mat: c.mat('pants', { a: '#8c7d66', rough: .9 }), r: [.071, .058, .054], hem: .050, tris: 600, top: D.pelvis }); B.shoes(c, { kind: 'leather', color: '#3b302c', sole: '#221d1b', tris: 240, w: 1.06 }); B.stdProps(c, { letter: false }); return c;
}
/** worker3 女，二十五六：头顶一个大丸子、宽卫衣、头戴耳机挂在脖子上 */
function worker3() {
  const skin = '#f0c49c', [c, H] = base('worker3', { scale: .95, maxTris: 5200, variants: VAR, body: { shX: .112, fat: .96, wide: .94, hs: .210 }, style: { fem: .7, bounce: 1.25, arm: 1, slump: .3, fidget: 'bounce2', gesture: 1.1 } }, { jaw: 1.0, chin: .92, nose: .75, cheek: 1.12 }, { skin, neckR: .031, faceO: { iris: '#6a4630', brow: '#3a2c2a', browW: 1.1, fem: .8, eyeW: 1.04, eyeH: 1.02, cheek: .7, tilt: .5, restSmile: .4 } });
  const D = c.D, L = (a, b, d, e) => H.lock(a, b, d, { crown: .04, ...e }), k = []; // 全部往头顶拢
  for (let i = 0; i < 14; i++) { const a = i / 14 * 360 - 180, m = abs(a), e = m < 60 ? S.mix(42, 26, m / 60) : m < 100 ? S.mix(12, -8, (m - 60) / 40) : -30; k.push(L([[a, e, .03], [a * 1.02, e + 20, .09 + i % 2 * .02], [a * 1.02, 60, .11], [a, 84, .10]], .21, .07, { pw: [.6, 1, .9, .5], pt: [.6, 1, 1, .7] })); }
  for (const [a, e] of [[-58, -20], [58, -24]]) k.push(L([[a * .9, 34, .04], [a, 14, .09], [a * 1.06, -6, .10], [a * 1.08, e, .06]], .055, .045)); // 掉下来的两缕
  for (const a of [-20, -4, 13]) k.push(L([[a, 46, .05], [a * 1.2, 34, .10], [a * 1.4, 22, .05]], .09, .05, { pw: [.8, 1, .2] }));
  const b = H.u(.02, 1.33, -.14); k.push(S.sU(.014, S.disp(S.ellipsoid(b, [.096, .080, .092]), (x, y, z) => .006 * sin(x * 70 + y * 60) * sin(z * 65 + y * 30), .008), S.place(S.torus([0, 0, 0], .052, .024, 'y'), S.add3(b, [0, .010, 0]), [16, 0, -12])), S.sweep([[.05, .02, 0, 1], [.085, .055, .01, .8], [.105, .06, .02, .1]].map(([x, y, z, q]) => ({ p: S.add3(b, [x, y, z]), n: [0, 1, 0], w: .014 * q, t: .010 * q }))));
  B.addHair(c, H, k, { k: .03, cell: .0098, low: 1, color: W1, tip: '#dcd2cc', mat: { a: '#6a4230' }, capLine: [[0, 44], [40, 36], [60, 18], [76, -8], [92, -18], [180, -36]], tris: 1700 });
  c.part({ name: 'scrunchie', f: S.disp(S.place(S.torus([0, 0, 0], .050, .017, 'y'), H.u(.02, 1.03, -.13), [-6, 0, 0]), (x, y, z) => .004 * cos(atan2(x, z) * 9), .005), color: '#f2c14e', mat: c.mat('cloth', { rough: .9 }), rigid: 'head', cell: .009, tris: 220 });
  const T = B.torsoSDF(c), W = c.mat('cloth'), HD = c.mat('hoodie', { a: '#e9a23f', rough: .95, rim: .8 }), jb = S.sU(.024, S.grow(T, .020), S.loft([[D.pelvis - .085, .128, .114, 0, 0], [D.pelvis - .045, .146, .130, 0, .002], [D.spine, .130, .114, 0, .002]], .014), B.sleeve(c, 'L', { r0: .060, r1: .058, r2: .046, fold: .006 }), B.sleeve(c, 'R', { r0: .060, r1: .058, r2: .046, fold: .006 }));
  c.part({ name: 'hoodie', f: jb, mat: HD, cell: .0108, tris: 1500, k: .02, bones: ALL, colorFn: v => v[1] < D.pelvis - .058 && abs(v[0]) < .16 ? hex('#bcbcbc') : hex(W1) });
  c.part({ name: 'print', f: B.patch(jb, .003, (x, y, z) => z < 0 ? 1 : hypot(x, (y - .725)) - .046, .003), mat: W, cell: .0085, tris: 180, k: .02, bones: ['spine', 'chest'], color: '#f6efe0' }); c.part({ name: 'print2', f: B.patch(jb, .0055, (x, y, z) => z < 0 ? 1 : max(hypot(x, y - .725) - .032, -(hypot(x, y - .725) - .018)), .002), mat: W, cell: .007, tris: 170, k: .02, bones: ['spine', 'chest'], color: '#3f6f8f' });
  c.part({ name: 'hood', f: S.sSub(.02, S.sU(.03, S.place(S.torus([0, 0, 0], .070, .028, 'y'), [0, D.neck - .004, -.012], [-16, 0, 0]), S.ellipsoid([0, D.neck - .036, -.098], [.082, .062, .042])), S.ellipsoid([0, D.neck + .045, -.030], [.050, .05, .055])), color: W1, mat: HD, cell: .0095, tris: 520, bones: ['chest', 'neck'], k: .05 });
  c.part({ name: 'phones', f: S.union(S.place(S.torus([0, 0, 0], .086, .012, 'y'), [0, D.neck + .010, -.008], [-18, 0, 0]), ...[1, -1].map(m => S.place(S.sU(.006, S.ellipsoid([0, 0, 0], [.022, .040, .040]), S.ellipsoid([m * .010, 0, 0], [.018, .030, .030])), [m * .074, D.neck - .014, .062], [0, m * -30, 0]))), mat: c.mat('phones', { a: '#5fb7a6', rough: .4, spec: .8 }), bones: ['chest', 'neck'], k: .05, cell: .0085, tris: 560, colorFn: v => abs(v[0]) > .092 ? hex('#ffffff') : hex('#cfcfcf') });
  badge(c, S.grow(jb, -.002), { cord: '#5a6bb0', y: .645 });
  B.pants(c, { color: W1, mat: c.mat('pants', { a: '#a9bccf', pat: 'denim', b: '#7d93ab', rough: .9 }), r: [.062, .060, .062], hem: .066, cuff: .020, tris: 600, top: D.pelvis - .01 }); B.shoes(c, { kind: 'sneaker', color: '#f6f1e8', sole: '#ffffff', accent: '#e0566a', tris: 260 }); B.hands(c, { skin, scale: 1.05, tris: 260 }); B.stdProps(c, { letter: false, phone: '#5fb7a6' }); return c;
}
/** worker4 男，瘦高：寸头、深色冲锋衣拉到下巴、长腿 */
function worker4() {
  const skin = '#d49d73', [c, H] = base('worker4', { scale: 1.2, maxTris: 5200, variants: VAR, body: { hs: .178, shX: .130, fat: .84, wide: .98, hipY: .490, knee: .275, pelvis: .528, neck: .905, head: .940 }, style: { upright: .9, bounce: .7, stride: 1.1, arm: .8, slump: .1, fidget: 'look', gesture: .8 } }, { jaw: .88, chin: 1.16, nose: 1.25, cheek: .7, ear: 1.2 }, { skin, neckR: .036, faceO: { iris: '#2f2622', brow: '#231d1c', browW: 1.35, browY: -.5, eyeW: .9, eyeH: .72, cheek: .1, stubble: .9, monolid: 1, restSmile: -.05, mouthW: 1.05 } });
  const D = c.D; B.addHair(c, H, [], { capF: H.cap([[0, 45], [34, 43], [48, 38], [56, 22], [66, 4], [76, -8], [90, -10], [180, -30]], .045), low: 1, k: .02, cell: .0095, color: W1, tip: '#f0ecea', mat: { a: '#3a3231', rough: .95, spec: .1 }, tris: 700 });
  const T = B.torsoSDF(c), W = c.mat('cloth', { rough: .9 }), SH = c.mat('shell', { a: '#34465a', rough: .5, rim: .8, spec: .5 }), jb = S.sU(.020, S.grow(T, .014), S.loft([[D.pelvis - .060, .122, .104, 0, 0], [D.pelvis, .122, .104, 0, 0], [D.spine, .114, .096, 0, 0]], .012), B.sleeve(c, 'L', { r0: .053, r1: .047, r2: .040, fold: .005 }), B.sleeve(c, 'R', { r0: .053, r1: .047, r2: .040, fold: .005 }));
  c.part({ name: 'jacket', f: jb, mat: SH, cell: .0105, tris: 1600, k: .02, bones: ALL, color: W1 });
  c.part({ name: 'yoke', f: B.patch(jb, .003, (x, y, z) => .800 - y + .05 * S.smooth(.0, .12, abs(x)) * (z < 0 ? 0 : 1), .003), color: W1, mat: c.mat('yoke', { a: '#8d9aa3', rough: .55, rim: .8 }), cell: .0105, tris: 460, k: .02, bones: ALL });
  c.part({ name: 'jc', f: B.collar(c, { stand: true, h: .030, r: .058, t: .010, open: 12, y: D.neck + .002 }), color: W1, mat: SH, cell: .0085, tris: 300, bones: ['chest', 'neck'], k: .05 });
  c.part({ name: 'zip', f: B.strapOn(jb, [[0, .900, .07], [0, .82, .1], [0, .72, .11], [0, .60, .11], [0, .49, .12]], { w: .006, t: .004, off: .003 }), color: '#e07a3c', mat: W, cell: .007, tris: 180, bones: ['hips', 'spine', 'chest'], k: .02 });
  badge(c, S.grow(jb, .003), { cord: '#3c4048', y: .67 });
  B.pants(c, { color: W1, mat: c.mat('pants', { a: '#5c5a55', rough: .9 }), r: [.056, .047, .043], hem: .055, tris: 620, top: D.pelvis }); B.shoes(c, { kind: 'sneaker', color: '#4a4f57', sole: '#e9e4da', accent: '#e07a3c', tris: 270, l: 1.06 }); B.hands(c, { skin, scale: 1.22, tris: 270 }); B.stdProps(c, { letter: false }); return c;
}
/** 骑手的头盔和冲锋衣：mat helmet / shell 换成黄、蓝、绿 */
const helmet = (c, H) => { const line = a => S.mix(35, -6, S.smooth(24, 120, abs(a))), g = S.sU(.05, S.grow(H.base, .19 * H.R), S.ellipsoid(H.u(0, .42, -.10), H.r(1.14, .98, 1.18)));
  const f = cutF(g, (x, y, z) => { const [az, el] = H.inv(x, y, z); return (line(az) - el) * PI / 180 * H.R; }, .012), vis = S.sweep([-58, -30, 0, 30, 58].map(a => ({ p: S.add3(H.at(a, line(a) + 4, .22), S.mul3(H.dirOf(a, 0), .020)), n: [0, 1, .3], w: .030, t: .008 })), { sub: 3 });
  c.part({ name: 'hat', f: S.sSub(.008, S.sU(.008, f, vis), S.grow(H.base, .03 * H.R)), mat: c.mat('helmet', { a: '#f2b62a', rough: .28, spec: .9, rim: .7 }), rigid: 'head', cell: .0105, tris: 1150, colorFn: v => { const [az, el] = H.inv(...v); return el < line(az) + 9 && abs(az) < 66 && v[2] > H.C[2] + 1.17 * H.R ? hex('#3a3a3a') : hex(W1); } });
  c.part({ name: 'chin', f: S.sU(.003, ...[1, -1].map(m => S.sweep([[m * 82, 12, .06], [m * 70, -24, .05], [m * 46, -52, .045], [m * 6, -66, .05]].map(([a, e, o]) => ({ p: H.at(a, e, o), n: H.dirOf(a, e), w: .007, t: .005 }))))), color: '#2b2e33', mat: c.mat('cloth', { rough: .9 }), rigid: 'head', cell: .0066, tris: 220 }); };
const kit = (c, T, skin, o) => { const D = c.D, SH = c.mat('shell', { a: '#f2b62a', rough: .6, rim: .8 }), W = c.mat('cloth'), RF = c.mat('reflect', { rough: .3, spec: 1, rim: 1 }), F = o.fat || 0;
  const jb = S.sU(.022, S.grow(T, .013), S.loft([[D.pelvis - .055, .126 + F, .110 + F, 0, 0], [D.pelvis, .126 + F, .108 + F, 0, .002], [D.spine, .116 + F, .100 + F, 0, .002]], .012), B.sleeve(c, 'L', { len: o.len, r0: .054 * o.r, r1: .050 * o.r, r2: .043 * o.r, fold: .005 }), B.sleeve(c, 'R', { len: o.len, r0: .054 * o.r, r1: .050 * o.r, r2: .043 * o.r, fold: .005 }));
  c.part({ name: 'jacket', f: jb, mat: SH, cell: .0108, tris: 1500, k: .02, bones: ALL, colorFn: v => abs(v[0]) < .15 && v[1] < D.pelvis - .035 ? hex('#4a4a4a') : hex(W1) });
  c.part({ name: 'band', f: B.patch(jb, .004, (x, y, z) => abs(x) < .128 ? abs(y - .70) - .011 : 1, .003), color: '#eef3f5', mat: RF, cell: .0092, tris: 300, k: .02, bones: ['chest', 'spine'] });
  c.part({ name: 'jc', f: B.collar(c, { stand: true, h: .024, r: .058, t: .009, open: 14, y: D.neck - .006 }), color: '#4a4a4a', mat: SH, cell: .0088, tris: 260, bones: ['chest', 'neck'], k: .05 });
  c.part({ name: 'zip', f: B.strapOn(jb, [[0, .885, .07], [0, .8, .1], [0, .7, .11], [0, .58, .11], [0, .48, .12]], { w: .007, t: .004, off: .004 }), color: '#33363c', mat: W, cell: .0078, tris: 170, bones: ['hips', 'spine', 'chest'], k: .02 }); return jb; };
/** rider 男骑手：壮一点、晒得黑、胡茬 */
function rider() {
  const skin = '#c68b61', [c, H] = base('rider', { scale: 1.09, maxTris: 5200, body: { shX: .136, wide: 1.1, fat: 1.08, hs: .194 }, style: { bounce: 1.1, arm: 1, stride: 1.05, fidget: 'look', gesture: 1 } }, { jaw: 1.06, chin: 1.04, nose: 1.2, cheek: .95 }, { skin, neckR: .041, faceO: { iris: '#33261f', brow: '#241c1a', browW: 1.45, eyeW: .94, eyeH: .84, cheek: .35, stubble: .9, restSmile: .35 } });
  const k = []; for (const m of [1, -1]) for (const [a, e] of [[74, -12], [96, -18], [124, -26], [154, -32], [178, -32]]) k.push(H.lock([[m * a, 34, .02], [m * a, 10, .07], [m * a, e, .04]], .2, .06)); B.addHair(c, H, k, { k: .03, cell: .010, low: 1, color: W1, mat: { a: '#292221' }, capTh: .03, capLine: [[0, 46], [40, 40], [58, 24], [72, -2], [90, -12], [180, -32]], tris: 420 }); helmet(c, H);
  const D = c.D, T = B.torsoSDF(c); kit(c, T, skin, { len: 2, r: 1.04, fat: .006 }); B.hands(c, { skin, scale: 1.26, tris: 260 });
  B.pants(c, { color: '#3d414b', mat: c.mat('cloth'), r: [.064, .055, .050], hem: .058, tris: 620, top: D.pelvis }); B.shoes(c, { kind: 'sneaker', color: '#2f3238', sole: '#e9e4da', accent: '#f3ecdc', tris: 260 }); B.stdProps(c, { letter: false }); return c;
}
/** rider2 女骑手：个子小，低马尾从头盔底下出来，白冰袖 */
function rider2() {
  const skin = '#e0a67c', [c, H] = base('rider2', { scale: .98, maxTris: 5200, body: { shX: .112, wide: .94, fat: .94, hs: .202 }, style: { fem: .6, bounce: 1.2, arm: 1, fidget: 'look', gesture: 1 } }, { jaw: .94, chin: .96, nose: .85, cheek: 1.05 }, { skin, neckR: .032, faceO: { iris: '#4a3026', brow: '#33282a', browW: 1, fem: .8, eyeW: 1, eyeH: .95, cheek: .75, tilt: .3, restSmile: .45 } });
  const k = []; for (const m of [1, -1]) for (const [a, e] of [[70, -18], [92, -26], [120, -32], [152, -36], [178, -36]]) k.push(H.lock([[m * a, 34, .02], [m * a, 8, .09], [m * (a + 5), e, .05]], .22, .07));
  const t0 = H.u(0, -.55, -.96); k.push(S.sweep([[0, 0, 0, .7], [0, -.035, -.045, 1], [-.004, -.12, -.058, 1.1], [-.010, -.20, -.036, .1]].map(([x, y, z, q]) => ({ p: S.add3(t0, [x, y, z]), n: [0, .2, -1], w: .032 * q, t: .026 * q })))); c.spring('tail', 'head', t0, S.add3(t0, [-.004, -.13, -.05]), { r: .03, stiff: .7, drag: .28, grav: .3, wind: 1, max: 45 });
  B.addHair(c, H, k, { k: .03, cell: .0098, low: 1, color: W1, mat: { a: '#3d2a24' }, capTh: .03, capLine: [[0, 46], [40, 40], [58, 24], [72, -10], [90, -22], [180, -38]], tris: 760, bones: ['tail'] }); helmet(c, H);
  const D = c.D, T = B.torsoSDF(c, { bust: .7 }); kit(c, T, skin, { len: .95, r: 1 });
  for (const s of ['L', 'R']) { const a = S.lerp3(c.J['sh' + s], c.J['el' + s], .7), w = S.lerp3(c.J['el' + s], c.J['wr' + s], .97); c.part({ name: 'ice' + s, f: S.sU(.01, S.capsule(a, c.J['el' + s], .034, .032), S.capsule(c.J['el' + s], w, .032, .027)), color: '#eef1f3', mat: c.mat('cloth'), cell: .009, tris: 180, bones: ['arm' + s, 'fore' + s, 'hand' + s], k: .012 }); }
  B.hands(c, { skin, scale: 1.08, tris: 260 }); B.pants(c, { color: '#5a6a80', mat: c.mat('jean', { pat: 'denim', b: '#42516a', rough: .9 }), r: [.060, .051, .046], hem: .062, tris: 600, top: D.pelvis - .01 }); B.shoes(c, { kind: 'sneaker', color: '#f3f0ea', sole: '#ffffff', accent: '#e58a7a', tris: 260 }); B.stdProps(c, { letter: false, phone: '#e58a9a' }); return c;
}
export default { worker1, worker2, worker3, worker4, rider, rider2 };
