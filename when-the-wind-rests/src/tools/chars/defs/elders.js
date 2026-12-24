// 董阿奶 / 罗总 / 段三爷 / 杨素芬
import * as B from '../body.js'; const { S, Char, hex, lerpC } = B; const { abs, sin, cos, max, min, PI, atan2, hypot } = Math;

export function anai() {
  const c = new Char('anai', { scale: .93, body: { shX: .112, fat: 1.06, wide: .98, belly: .008, hs: .204 }, style: { upright: 1.5, handsBack: 1, bounce: .7, stride: .9, lift: 1.05, arm: .6, gesture: .8, victory: 'pump', attack: 'throw' } });
  const D = c.D, skin = '#e6b48c', H = B.makeHead(c, { jaw: .98, chin: .97, nose: 1.05 }), L = H.lock;
  B.addHead(c, H, { skin, neckR: .034, faceO: { iris: '#4a3a34', brow: '#d9d3cb', browW: 1.05, old: 1, eyeW: .86, eyeH: .80, ew: 10.6, cheek: .6, restSmile: .15, browA: .35, tilt: .35, mouthW: 1.05 } });
  // 银发：两鬓 + 低髻
  const locks = []; for (const m of [1, -1]) { locks.push(L([[m * 4, 60, .05], [m * 26, 42, .11], [m * 50, 24, .11], [m * 74, 0, .06]], .17, .08), L([[m * 40, 52, .05], [m * 62, 26, .10], [m * 84, 2, .10], [m * 104, -22, .05]], .19, .08), L([[m * 100, 30, .05], [m * 112, 4, .10], [m * 138, -22, .09], [m * 168, -30, .07]], .20, .08)); }
  const bun = H.u(0, -.30, -1.18); locks.push(S.sU(.01, S.ellipsoid(bun, [.054, .048, .044]), S.torus(S.add3(bun, [0, 0, -.018]), .030, .014, 'z')));
  B.addHair(c, H, locks, { k: .03, low: 1, color: '#cfcbc8', tip: '#e8e4de', capLine: [[0, 34], [40, 28], [60, 10], [78, -8], [90, -18], [180, -38]], tris: 1500 });
  c.part({ name: 'silverpin', f: S.sU(.004, S.capsule(S.add3(bun, [-.070, .012, -.018]), S.add3(bun, [.070, -.004, -.018]), .0045), S.sphere(S.add3(bun, [-.074, .012, -.018]), .012)), color: '#dfe4ea', mat: c.mat('silver', { rough: .25, spec: 1.2 }), rigid: 'head', cell: .005, tris: 120 });
  // 包头帕：层层缠绕，绣花边，右侧垂一截
  const g = S.grow(H.base, .085 * H.R); const wrapLine = (az) => 30 - 22 * S.smooth(35, 110, abs(az)); const wrapF = S.fn((x, y, z) => { const d = g(x, y, z); if (d > .05) return d; const [az, el] = H.inv(x, y, z); const e = (wrapLine(az) - el) * PI / 180 * H.R * .8; const k = .008, h = max(k - abs(d - e), 0) / k; return max(d, e) + h * h * k * .25; }, g.bb);
  const wrapped = S.disp(wrapF, (x, y, z) => { const [az, el] = H.inv(x, y, z); return -.0055 * abs(sin((el + az * .22) * .115)) ; }, .008), W = c.mat('cloth', { rough: .9 });
  c.part({ name: 'wrap', f: S.sU(.012, wrapped, S.place(S.ellipsoid([0, 0, 0], [.105, .040, .10]), H.u(0, 1.0, -.22), [-14, 0, 0])), color: '#34466b', mat: W, rigid: 'head', cell: .0085, tris: 900 });
  const rim = []; for (let i = 0; i <= 12; i++) { const a = -115 + i / 12 * 230; rim.push({ p: H.at(a, wrapLine(a) + 5, .115), n: H.dirOf(a, 20), w: .0165, t: .006 }); } c.part({ name: 'wrapband', f: S.sweep(rim, { sub: 3 }), color: '#2b2f45', mat: c.mat('embro', { pat: 'embroid', b: '#e0566a', c: '#f0b8c4', sc: 1.5 }), rigid: 'head', cell: .0065, tris: 520 });
  const tq = H.at(-98, 12, .13); c.spring('wtail', 'head', tq, S.add3(tq, [-.014, -.15, -.01]), { r: .03, stiff: .7, drag: .3, grav: .5, wind: 1, max: 50 }); c.part({ name: 'wraptail', f: S.sweep([[0, .02, 0], [-.012, -.05, 0], [-.014, -.14, -.008]].map((p, i) => ({ p: S.add3(tq, p), n: [-1, .1, .2], w: .020 + i * .004, t: .006 })), { sub: 4 }), mat: W, rigid: 'wtail', cell: .007, tris: 200, colorFn: v => v[1] < tq[1] - .115 ? hex('#d8606a') : hex('#34466b') });
  // 大襟布衫 + 深色领褂
  const T = B.torsoSDF(c, { bust: .5 }), blouse = S.sU(.022, S.grow(T, .004), B.sleeve(c, 'L', { r0: .050, r1: .045, r2: .046, fold: .0045 }), B.sleeve(c, 'R', { r0: .050, r1: .045, r2: .046, fold: .0045 }), S.loft([[D.pelvis - .09, .122, .108, 0, .004], [D.pelvis, .112, .098, 0, .004], [D.spine, .100, .086, 0, .002]], .012));
  const cuffC = v => { for (const s of ['L', 'R']) { const w = c.J['wr' + s], d = c.J['dir' + s]; const t = (v[0] - w[0]) * d[0] + (v[1] - w[1]) * d[1]; if (abs(v[0]) > .15 && t > -.030) return t > -.012 ? hex('#f3ecdc') : hex('#c8506a'); } return hex('#7fa3c9'); };
  c.part({ name: 'blouse', f: blouse, mat: c.mat('blouse', { pat: 'linen', b: '#5f86b0', rough: .85 }), cell: .0095, tris: 1700, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'], colorFn: cuffC });
  c.part({ name: 'mcollar', f: B.collar(c, { stand: true, h: .016, r: .049, t: .007, open: 8, y: D.neck - .006 }), color: '#6d93bd', mat: c.mat('blouse'), cell: .007, tris: 260, bones: ['chest', 'neck'], k: .04 });
  const seam = (x, y) => (y > .80 ? x * .4 + (.875 - y) * -.4 : x + .085 - 0) , vest = B.patch(blouse, .012, (x, y, z) => max(abs(x) - (.098 + .02 * S.smooth(.8, .6, y)), D.spine - .012 - y, y - .895, S.capsule([.13, .845, 0], [.2, .80, 0], .062)(abs(x), y, z) * -1)); vest.bb = [-.15, D.spine - .05, -.14, .15, .92, .15];
  c.part({ name: 'vest', f: vest, mat: c.mat('velvet', { rough: .75, rim: 1.1 }), cell: .0085, tris: 1000, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'armR'], color: '#4a3a52' });
  const pipe = [[.0, D.neck - .022, .05], [-.030, .845, .07], [-.075, .80, .075], [-.098, .74, .06], [-.102, .66, .055], [-.104, D.spine - .002, .05]]; c.part({ name: 'piping', f: B.strapOn(vest, pipe, { w: .0055, t: .0035, off: .001 }), color: '#e0a83a', mat: W, cell: .005, tris: 260, bones: ['hips', 'spine', 'chest'], k: .02 });
  c.part({ name: 'knots', f: S.union(...[[-.030, .842], [-.092, .755], [-.100, .67]].map(([x, y]) => { let q = [x, y, .12]; for (let i = 0; i < 12; i++) { const d = vest(...q); q[2] -= d * .7; } return S.ellipsoid(q, [.013, .0075, .008]); })), color: '#dfe4ea', mat: c.mat('silver'), cell: .005, tris: 150, bones: ['spine', 'chest'] });
  // 绣花腰带 + 短围腰
  B.band(c, blouse, { y: D.spine - .012, h: .020, g: .017, color: '#2b2f45', mat: c.mat('embro'), tris: 360 });
  const sk = B.skirtRig(c, { n: 6, top: D.spine - .02, bottom: .31, r0: .10, r1: .15, stiff: 1.3, wind: .4 });
  const apr = B.apronShell([[.315, .142, .136, 0, .006], [.42, .134, .124, 0, .006], [D.spine - .01, .118, .104, 0, .004]], { fold: .004, n: 10, y1: .36, cut: (x, y, z) => z - .005 + abs(x) * .1 });
  c.part({ name: 'apron', ...apr, mat: W, w: sk, bones: ['hips'], cell: .0095, tris: 620, colorFn: v => v[1] < .345 ? hex('#7fa3c9') : v[1] < .365 ? hex('#f3ecdc') : hex('#34466b') });
  c.part({ name: 'apronflower', f: S.union(...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * PI * 2; return S.ellipsoid([sin(a) * .018, .455 + cos(a) * .018, .126], [.0115, .0115, .007]); }), S.ellipsoid([0, .455, .130], [.008, .008, .006])), w: sk, bones: ['hips'], mat: W, cell: .005, tris: 240, colorFn: v => hypot(v[0], v[1] - .455) < .009 ? hex('#e0a83a') : hex('#e0707c') });
  B.pants(c, { color: '#3b4664', mat: W, r: [.060, .052, .050], hem: .062, tris: 520, top: D.pelvis - .01 });
  B.shoes(c, { kind: 'cloth', color: '#3a3448', sole: '#f3ecdc', accent: '#d8606a' });
  for (const s of ['L', 'R']) { const X = (s === 'L' ? 1 : -1) * D.hipX; c.part({ name: 'sock' + s, f: S.capsule([X, .035, -.010], [X, .10, -.010], .029), color: '#f3ecdc', mat: W, cell: .008, tris: 90, bones: ['shin' + s, 'foot' + s] }); }
  B.hands(c, { skin, scale: 1.12 });
  const w = c.J.wrL, d = c.J.dirL; c.part({ name: 'bangle', f: S.place(S.torus([0, 0, 0], .0275, .0055, 'y'), S.add3(w, S.mul3(d, .004)), [0, 0, D.armA]), color: '#e4e8ee', mat: c.mat('silver'), rigid: 'handL', cell: .005, tris: 180 });
  B.stdProps(c); return c;
}

export function luozong() {
  const c = new Char('luozong', { scale: 1.16, body: { hs: .186, shX: .134, wide: 1.06, fat: 1.0, belly: .008, neck: .905, head: .936 }, style: { upright: 1.1, handsFront: 1, bounce: .55, stride: 1.05, lift: .8, arm: .5, brT: 5, gesture: .9, victory: 'relief', attack: 'thrust' } });
  const D = c.D, skin = '#eec39c', H = B.makeHead(c, { jaw: 1.0, chin: 1.06, nose: 1.15, cheek: .95, ear: 1.22 }), L = H.lock;
  B.addHead(c, H, { skin, neckR: .040, faceO: { iris: '#3f3a44', brow: '#3a3436', browW: .95, browY: .8, eyeW: 1.02, eyeH: .74, restSmile: 1.0, cheek: .22, old: .35, base: { smile: .72, lid: .45, bc: .6, open: .92 }, mouthW: 1.25, mouthY: -37, tilt: .3, monolid: 1 } });
  // 油光背头：贴头皮的整片 + 梳齿纹向后流，前额一点隆起，两鬓霜白
  const slick = S.disp(H.cap([[0, 43], [14, 40], [34, 47], [50, 40], [58, 26], [64, 10], [69, -12], [78, -14], [83, 6], [92, 13], [104, 8], [116, -16], [180, -33]], .10), (x, y, z) => { const [az, el] = H.inv(x, y, z), X = x / H.R, f = S.smooth(36, 50, el) * S.smooth(108, 62, el) * S.smooth(74, 44, abs(az)); const line = abs(az) < 62 ? sin(X * 26) : sin((el + abs(az) * .32) * .30); return -.040 * f + .0042 * line * S.smooth(30, 48, el + (abs(az) > 62 ? 40 : 0)); }, .05);
  const locks = [-26, -9, 9, 26].map((a, i) => L([[a, 47, .09], [a * 1.05, 62, .17], [a * 1.2, 80, .15], [180 - a * 1.2, 60, .10], [180 - a * 1.6, 26, .09], [180 - a * 1.6, -14, .05]], .19, .06, { pw: [.5, 1, 1, 1, .8, .2], pt: [.5, 1, 1, 1, .9, .3] }));
  const hf = B.addHair(c, H, locks, { capF: slick, k: .03, low: 1, cell: .0072, color: '#3b3640', tris: 2600, mat: { rough: .46, spec: .7 }, colorFn: v => { const [az, el] = H.inv(...v), a = abs(az); const temple = S.smooth(24, 8, el) * S.smooth(54, 60, a) * S.smooth(92, 82, a), g = Math.pow(max(0, cos(az * .30)), 9) * S.smooth(34, 46, el) * S.smooth(86, 66, el) * S.smooth(64, 50, a) * (abs(az) < 90 ? 1 : 0), back = Math.pow(max(0, cos((el - a * .30) * .21)), 9) * S.smooth(58, 72, a) * S.smooth(168, 140, a) * S.smooth(8, 26, el) * .5; return lerpC('#2f2b36', '#e6e2e2', temple * .96); } });
  const on = d => { let a = H.R * .9, b = H.R * 1.7; for (let k = 0; k < 26; k++) { const t = (a + b) / 2; hf(...S.add3(H.C, S.mul3(d, t))) < 0 ? a = t : b = t; } return { p: S.add3(H.C, S.mul3(d, a + .0006)), n: d }; };
  const comb = [[-50, .7], [-38, 1], [-27, .8], [-16, 1.1], [-6, .7], [5, 1], [15, .8], [26, 1.1], [37, .8], [48, .9]].map(([a, k]) => { const L0 = []; for (let j = 0; j <= 14; j++) { const f = (48 - abs(a) * .14 + j * 10) * PI / 180, X = sin(a * PI / 180) * (.86 + .02 * j), C1 = Math.sqrt(1 - X * X), z = on([X, sin(f) * C1, cos(f) * C1]); L0.push({ ...z, w: .0042 * k * [.25, 1, 1, 1, .9, .85, .8, .75, .7, .7, .65, .6, .5, .35, .05][j], t: .0034 }); } return S.sweep(L0, { sub: 2 }); });
  c.part({ name: 'silver', f: S.union(...comb), color: '#e9e4e2', colorFn: v => { const f = atan2(v[1] - H.C[1], v[2] - H.C[2]) / PI * 180; return lerpC('#e9e4e2', '#6d6774', S.smooth(95, 135, f < -90 ? f + 360 : f)); }, mat: c.mat('hair'), rigid: 'head', cell: .0042, tris: 1300 });   // 一根一根梳到后头去的银丝
  for (const m of [1, -1]) c.part({ name: 'lobe', f: S.ellipsoid(H.u(m * 1.02, -.36, -.04), H.r(.050, .165, .085)), color: '#efbf98', mat: c.mat('skin'), rigid: 'head', cell: .006, tris: 120 });   // 长耳垂
  // 新中式长外套：立领、盘扣、下摆开衩
  const T = B.torsoSDF(c), M = c.mat('suit', { rough: .62, rim: .8, pat: 'linen', b: '#8a6d3c' }), base = '#b3925a';
  const coat = S.sU(.022, S.grow(T, .010), S.loft([[.395, .138, .114, 0, .004], [D.pelvis, .122, .102, 0, .004], [D.spine, .108, .092, 0, .002]], .012), B.sleeve(c, 'L', { r0: .052, r1: .045, r2: .042, fold: .003 }), B.sleeve(c, 'R', { r0: .052, r1: .045, r2: .042, fold: .003 }));
  const slit = S.fn((x, y, z) => max(abs(z + .002) - .010 * S.smooth(.52, .40, y) - .001, y - .505, .06 - abs(x))), frontSlit = S.fn((x, y, z) => max(abs(x) - .002 - .012 * S.smooth(.52, .4, y), y - .50, -z));
  c.part({ name: 'coat', f: S.sSub(.006, coat, slit, frontSlit), mat: M, cell: .0095, tris: 2500, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'thighR'], colorFn: v => { for (const s of ['L', 'R']) { const w = c.J['wr' + s], d = c.J['dir' + s]; const t = (v[0] - w[0]) * d[0] + (v[1] - w[1]) * d[1]; if (abs(v[0]) > .15 && t > -.026) return hex('#efe6d2'); } return hex(base); } });
  c.part({ name: 'placket', f: B.strapOn(coat, [[0, D.neck - .020, .06], [0, .80, .09], [0, .70, .1], [0, .60, .1], [0, .50, .11]], { w: .0065, t: .004, off: .001 }), color: '#8a6d3c', mat: M, cell: .006, tris: 200, bones: ['hips', 'spine', 'chest'], k: .02 });
  const fr = []; for (const y of [.845, .775, .705, .635, .565]) { let q = [0, y, .16]; for (let i = 0; i < 14; i++) q[2] -= coat(...q) * .7; fr.push(S.ellipsoid(S.add3(q, [0, 0, .005]), [.0075, .0075, .006]), ...[1, -1].map(m => S.sweep([[0, 0, .004], [m * .014, .0035, .003], [m * .030, 0, -.001]].map((p, i) => ({ p: S.add3(q, p), n: [0, 0, 1], w: .0038, t: .0038 }))))); }
  c.part({ name: 'frogs', f: S.union(...fr), color: '#e8d5a6', mat: c.mat('cord', { rough: .5 }), cell: .0045, tris: 520, bones: ['hips', 'spine', 'chest'], k: .02 });
  c.part({ name: 'mandarin', f: B.collar(c, { stand: true, h: .020, r: .054, t: .0075, open: 9, y: D.neck - .004 }), color: '#9c7d49', mat: M, cell: .007, tris: 300, bones: ['chest', 'neck'], k: .05 });
  c.part({ name: 'inner', f: B.collar(c, { stand: true, h: .022, r: .047, t: .005, open: 6, y: D.neck + .003 }), color: '#f3ecdc', mat: c.mat('cord'), cell: .007, tris: 200, bones: ['chest', 'neck'], k: .05 });
  B.pants(c, { color: '#5a4c3a', mat: M, r: [.060, .051, .048], hem: .040, tris: 560, fold: .003, top: D.pelvis - .02 }); B.shoes(c, { kind: 'leather', color: '#4b3730', sole: '#2b2320', w: .95, l: 1.08 }); B.hands(c, { skin, scale: 1.2 });
  // 手串（左腕一圈，右手捏一串）
  const bead = (P0, r, n, br, rot) => S.union(...Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, m = S.eulerM(...rot), q = S.mApply(m, [cos(a) * r, 0, sin(a) * r]); return S.sphere(S.add3(P0, q), br); }));
  c.part({ name: 'beads', f: bead(S.add3(c.J.wrL, S.mul3(c.J.dirL, .010)), .030, 12, .0088, [0, 0, D.armA]), color: '#7a3f2c', mat: c.mat('wood', { rough: .28, spec: 1 }), rigid: 'handL', cell: .005, tris: 520 });
  const hp = S.add3(c.J.wrR, S.mul3(c.J.dirR, .058)); c.spring('mala', 'handR', hp, S.add3(hp, [0, -.10, .02]), { r: .03, stiff: .4, drag: .25, grav: .8, wind: .2, max: 70 }); c.part({ name: 'mala', f: S.union(...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2; return S.sphere(S.add3(hp, [sin(a) * .024, -.045 + cos(a) * .048, .012]), .0075); }), S.capsule(S.add3(hp, [0, -.095, .012]), S.add3(hp, [0, -.128, .012]), .006, .009)), mat: c.mat('wood'), rigid: 'mala', cell: .005, tris: 520, colorFn: v => v[1] < hp[1] - .099 ? hex('#c8402f') : hex('#8a4a30') });
  B.stdProps(c); return c;
}

export function duansanye() {
  const c = new Char('duansanye', { maxTris: 12800, scale: 1.0, body: { hs: .200, shX: .122, fat: .98, wide: 1.02 }, variants: { default: ['hat'], hat: ['hat'], hatback: ['hatback'], nohat: [] }, style: { stoop: .8, bounce: .7, stride: .92, arm: .7, brT: 4.4, handsBack: 0, gesture: .7, victory: 'relief', pace: .85, fidget: 'look' } });
  const D = c.D, skin = '#bf8259', H = B.makeHead(c, { jaw: .99, chin: 1.04, nose: 1.3, cheek: .9 }), L = (a, b, d) => H.lock(a, b, d, { crown: .08 });
  B.addHead(c, H, { skin, neckR: .036, faceO: { iris: '#3a3030', brow: '#e6e0d6', browW: 1.7, browY: -.6, old: 1, eyeW: .84, eyeH: .66, cheek: .45, restSmile: .4, base: { smile: .35, lid: .2 }, monolid: 1, mouthY: -40 } });
  const locks = []; for (const m of [1, -1]) for (const [a, e, o] of [[64, -8, .06], [84, -16, .10], [104, -26, .10], [126, -34, .10], [150, -36, .11], [172, -38, .10]]) locks.push(L([[m * (a * .8 + 30), 56, .04], [m * a, 28, .10 + (o % .02)], [m * a, 2, .12], [m * (a + 5), e, o]], .18, .08));
  for (const a of [-26, -8, 10, 28]) locks.push(L([[a * .6, 74, .04], [a, 60, .10], [a * 1.2, 46, .06]], .15, .06));
  B.addHair(c, H, locks, { k: .04, cell: .0095, color: '#d8d4cd', tip: '#f0ece4', capLine: [[0, 52], [40, 46], [60, 20], [76, -6], [90, -16], [180, -34]], tris: 1800 });
  // 白胡子：八字胡 + 山羊胡（真几何）
  const wh = []; for (const m of [1, -1]) wh.push(S.sweep([[m * 1, -26, .05, .4], [m * 11, -28, .08, 1], [m * 21, -35, .07, .8], [m * 27, -45, .05, .1]].map(([a, e, o, k]) => ({ p: H.at(a, e, o), n: H.dirOf(a, e), w: .020 * k, t: .012 * (k * .7 + .3) })))); for (const [a, l] of [[-10, .5], [0, .75], [10, .5]]) wh.push(S.sweep([[a, -46, .02, .5], [a, -56, .07, 1]].map(([x, e, o, k]) => ({ p: H.at(x, e, o), n: H.dirOf(x, e), w: .020 * k, t: .014 * k })).concat([{ p: S.add3(H.at(a * .6, -58, .1), [0, -.045 * l * 1.4, .008]), n: [0, .2, 1], w: .013, t: .010 }, { p: S.add3(H.at(a * .3, -58, .1), [0, -.085 * l * 1.4, .010]), n: [0, .2, 1], w: .003, t: .003 }])));
  c.part({ name: 'beard', f: S.sU(.006, ...wh), color: '#f0ece4', mat: c.mat('hair'), rigid: 'head', cell: .006, tris: 700 });
  // 斗笠
  const hy = H.u(0, .66, -.02), straw = c.mat('straw', { pat: 'straw', rough: .9, rim: .5, sc: .5 }); const hat = (() => { const cone = S.loft([[-.050, .292, .292, 0, 0], [-.030, .272, .272, 0, 0], [.02, .185, .185, 0, 0], [.075, .095, .095, 0, 0], [.125, .032, .032, 0, 0], [.140, .012, .012, 0, 0]], .008); return S.sSub(.006, cone, S.loft([[-.080, .305, .305, 0, 0], [-.050, .270, .270, 0, 0], [-.004, .176, .176, 0, 0], [.050, .088, .088, 0, 0], [.09, .02, .02, 0, 0]], .008)); })();
  const hc = '#d9b777';
  // 戴着的那顶照立绘：圆顶宽檐草帽，一圈红绳，往后戴一点，露出脸
  const h0 = H.u(0, .50, -.10), hr = [-19, 0, 0], sh0 = S.place(S.sU(.022, S.ellipsoid([0, .030, 0], [.222, .165, .222]), S.disp(S.loft([[-.012, .325, .325, 0, 0], [.010, .312, .312, 0, 0]], .010), (x, y, z) => .004 * cos(atan2(x, z) * 3), .012)), h0, hr);
  c.part({ name: 'hat', tag: 'hat', f: S.sSub(.01, sh0, S.grow(H.base, .012)), mat: straw, rigid: 'head', cell: .0098, tris: 1000, colorFn: v => { const r = hypot(v[0] - h0[0], v[2] - h0[2]); return r > .305 ? hex('#b98e4e') : S.lerp3(hex('#cfa95f'), hex('#e3c27a'), S.smooth(.02, .22, r)); } });
  c.part({ name: 'hatrope', tag: 'hat', f: S.place(S.torus([0, .034, 0], .223, .010, 'y'), h0, hr), color: '#b0483a', mat: c.mat('cloth', { rough: .9 }), rigid: 'head', cell: .008, tris: 300 });
  c.part({ name: 'hatb', tag: 'hatback', f: S.place(hat, [0, .765, -.165], [-80, 0, 0]), mat: straw, bones: ['chest'], rigid: 'chest', cell: .0095, tris: 1000, color: hc });
  c.part({ name: 'hatcord', f: S.sU(.003, ...[1, -1].map(m => S.sweep([[m * 80, 22, .09], [m * 66, -12, .06], [m * 44, -44, .05], [m * 8, -60, .06]].map(([a, e, o]) => ({ p: H.at(a, e, o), n: H.dirOf(a, e), w: .005, t: .004 }))))), tag: 'hat', color: '#6b4a34', mat: c.mat('cloth', { rough: .9 }), rigid: 'head', cell: .0052, tris: 220 });
  // 对襟旧褂子（敞怀）+ 白汗衫 + 挽裤腿
  const T = B.torsoSDF(c), W = c.mat('cloth'), sh = S.grow(T, .003); c.part({ name: 'under', f: S.sU(.01, sh), color: '#e9e2d2', mat: c.mat('tee', { pat: 'linen', b: '#cfc4ae' }), cell: .0105, tris: 460, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'armR'] });
  const jb = S.sU(.022, S.grow(T, .016), S.loft([[D.pelvis - .085, .130, .110, 0, 0], [D.pelvis, .120, .102, 0, 0], [D.spine, .114, .094, 0, 0]], .012), B.sleeve(c, 'L', { len: 1.55, r0: .053, r1: .048, r2: .047, fold: .004 }), B.sleeve(c, 'R', { len: 1.55, r0: .053, r1: .048, r2: .047, fold: .004 }));
  const open = (x, y, z) => z < 0 ? .1 : abs(x) - (.016 + .044 * S.smooth(.80, .50, y) + .02 * S.smooth(.84, .89, y)); const jk = S.fn((x, y, z) => { const d = jb(x, y, z); if (d > .05) return d; const e = -open(x, y, z), k = .008, h = max(k - abs(d - e), 0) / k; return max(d, e) + h * h * k * .25; }, jb.bb);
  c.part({ name: 'jacket', f: jk, mat: c.mat('jkt', { pat: 'denim', b: '#2f4a66', rough: .9 }), cell: .0095, tris: 1700, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'], colorFn: v => abs(v[0]) < .15 && v[1] < .55 && v[1] > .47 && v[0] > .05 && v[2] > .03 ? hex('#6f8ba6') : hex('#587899') });
  c.part({ name: 'jc', f: B.collar(c, { stand: true, h: .015, r: .058, t: .007, open: 26, y: D.neck - .012 }), color: '#4d6c8c', mat: c.mat('jkt'), cell: .007, tris: 220, bones: ['chest', 'neck'], k: .05 });
  for (const s of ['L', 'R']) { const e = c.J['el' + s], w = c.J['wr' + s]; c.part({ name: 'roll' + s, f: S.place(S.torus([0, 0, 0], .037, .0125, 'y'), S.lerp3(e, w, .52), [0, 0, (s === 'L' ? 1 : -1) * D.armA]), color: '#7d98b2', mat: c.mat('jkt'), rigid: 'fore' + s, cell: .007, tris: 200 }); }
  B.bareArms(c, { skin, from: .9, r: .030, tris: 150 }); B.hands(c, { skin, scale: 1.24 });
  B.band(c, S.grow(T, .004), { y: D.pelvis + .034, h: .015, g: .013, color: '#a8553c', mat: W, tris: 200 });
  B.pants(c, { color: '#7d7466', mat: W, r: [.063, .056, .053], hem: .190, cuff: .030, tris: 620, top: D.pelvis + .02 }); B.bareLegs(c, { skin, r: .032, tris: 150 });
  B.shoes(c, { kind: 'sandal', color: '#5d4636', sole: '#4a382c' });
  // 旱烟袋不写，改腰间小酒葫芦
  const gp = [.128, D.pelvis - .03, .02]; c.spring('gourd', 'hips', S.add3(gp, [0, .06, 0]), S.add3(gp, [.01, -.05, 0]), { r: .03, stiff: .5, drag: .3, grav: .6, wind: 0, max: 40 }); c.part({ name: 'gourd', f: S.sU(.014, S.ellipsoid(S.add3(gp, [0, -.030, 0]), [.030, .031, .030]), S.ellipsoid(S.add3(gp, [0, .012, 0]), [.019, .019, .019]), S.capsule(S.add3(gp, [0, .03, 0]), S.add3(gp, [0, .044, 0]), .007)), mat: c.mat('wood', { rough: .35, spec: .9 }), rigid: 'gourd', cell: .007, tris: 240, colorFn: v => v[1] > gp[1] + .034 ? hex('#c8402f') : hex('#c98d4a') });
  B.stdProps(c); return c;
}

export function sufen() {
  const c = new Char('sufen', { scale: .97, body: { hs: .203, shX: .118, fat: 1.10, wide: 1.0, belly: .014 }, style: { stoop: .3, bounce: .9, arm: .8, fat: .3, brT: 4, gesture: .7, handsFront: 1, victory: 'relief' } });
  const D = c.D, skin = '#ebbd96', H = B.makeHead(c, { jaw: 1.0, chin: .95, nose: .95, cheek: 1.08 }), L = H.lock;
  B.addHead(c, H, { skin, neckR: .036, faceO: { iris: '#5a3320', brow: '#4a3c38', browW: .9, fem: .8, old: .55, eyeW: .96, eyeH: .88, cheek: .5, tilt: .35, browA: -.15, restSmile: .1 } });
  // 全部往后梳，脑后偏高挽一个髻，两鬓有白
  const locks = []; [-62, -40, -18, 4, 26, 46, 66].forEach((a, i) => locks.push(L([[a, abs(a) > 55 ? 14 : 38, .03], [a * 1.02, abs(a) > 55 ? 36 : 54, .10 + i % 2 * .02], [a * 1.15, 74, .11], [180, 62, .11]], .19, .07, { pw: [.45, .95, 1, .6], pt: [.6, 1, 1, .6] })));
  for (const a of [92, 116, 140, 164, 188, 212, 236, 262]) locks.push(L([[a, -24, .04], [a, 4, .09 + (a / 24 | 0) % 2 * .02], [a * .7 + 54, 34, .11], [180, 58, .10]], .19, .07, { pw: [.35, .95, 1, .6], pt: [.6, 1, 1, .6] }));
  const bun = H.u(-.10, .78, -.98); locks.push(S.sU(.010, S.ellipsoid(bun, [.064, .060, .056]), S.place(S.torus([0, 0, 0], .038, .018, 'z'), S.add3(bun, [0, .012, -.018]), [-40, 0, 0])));
  B.addHair(c, H, locks, { k: .022, cell: .0085, color: '#2f282a', tip: '#463c3c', capLine: [[0, 43], [40, 36], [58, 18], [74, -6], [90, -16], [180, -38]], tris: 2700, colorFn: v => { const [az, el] = H.inv(...v), a = abs(az); return lerpC('#2f282a', '#a39b9b', .5 * S.smooth(48, 62, a) * S.smooth(92, 74, a) * S.smooth(48, 20, el) + .06); } });
  c.part({ name: 'pin', f: S.sU(.004, S.capsule(S.add3(bun, [-.090, .018, .004]), S.add3(bun, [.078, -.006, .004]), .0045), S.sphere(S.add3(bun, [-.092, .018, .004]), .012)), color: '#c8402f', mat: c.mat('cloth', { rough: .9 }), rigid: 'head', cell: .005, tris: 130 });
  const dye = c.mat('dye', { pat: 'tiedye', b: '#eef3f5', rough: .85, sc: 1.2, rim: .6 });
  const kn = H.u(0, .10, -1.24); c.spring('knot', 'head', kn, S.add3(kn, [0, -.10, -.03]), { r: .03, stiff: .6, drag: .3, grav: .4, wind: 1.2, max: 45 }); // 头巾去掉了（立绘没有），骨架照旧
  const T = B.torsoSDF(c, { bust: 1.2 }), W = c.mat('cloth'), blouse = S.sU(.022, S.grow(T, .005), B.sleeve(c, 'L', { len: 1.45, r0: .052, r1: .048, r2: .046, fold: .004 }), B.sleeve(c, 'R', { len: 1.45, r0: .052, r1: .048, r2: .046, fold: .004 }), S.loft([[D.pelvis - .06, .128, .112, 0, .010], [D.pelvis, .120, .104, 0, .010], [D.spine, .110, .096, 0, .008]], .012));
  c.part({ name: 'blouse', f: blouse, color: '#f2ecdf', mat: c.mat('floral', { pat: 'linen', b: '#dcd4c4', rough: .85 }), cell: .0095, tris: 1500, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'] });
  c.part({ name: 'mcollar', f: B.collar(c, { stand: true, h: .014, r: .052, t: .007, open: 12, y: D.neck - .008 }), color: '#f6f1e6', mat: W, cell: .007, tris: 240, bones: ['chest', 'neck'], k: .04 });
  for (const s of ['L', 'R']) c.part({ name: 'roll' + s, f: S.place(S.torus([0, 0, 0], .036, .012, 'y'), S.lerp3(c.J['el' + s], c.J['wr' + s], .42), [0, 0, (s === 'L' ? 1 : -1) * D.armA]), color: '#f6f1e6', mat: W, rigid: 'fore' + s, cell: .007, tris: 180 });
  B.bareArms(c, { skin, from: .9, r: .030, tris: 150 });
  B.hands(c, { skin, scale: 1.2, tipColor: '#3b5fa0' }); // 十个手指永远是蓝的
  // 红坎肩：V 领滚白边，一串红珠子
  const vN = (x, y, z) => z > 0 ? .012 + .052 * S.smooth(.775, .885, y) - abs(x) - (y < .775 ? .02 : 0) : -1;
  const vest = B.patch(blouse, .011, (x, y, z) => max(abs(x) - (.100 + .02 * S.smooth(.8, .6, y)), D.spine - .03 - y, y - .900, vN(x, y, z), S.capsule([.135, .845, 0], [.2, .80, 0], .062)(abs(x), y, z) * -1)); vest.bb = [-.16, D.spine - .07, -.15, .16, .93, .17];
  c.part({ name: 'vest', f: vest, color: '#9c4139', mat: c.mat('velvet', { pat: 'linen', b: '#7f322c', rough: .85, rim: .8 }), cell: .0085, tris: 1100, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'armR'] });
  for (const m of [1, -1]) c.part({ name: 'piping', f: B.strapOn(vest, [[m * .060, .888, .02], [m * .050, .845, .08], [m * .026, .80, .1], [m * .004, .765, .11]], { w: .005, t: .0035, off: .001 }), color: '#f6f1e6', mat: W, cell: .005, tris: 130, bones: ['chest'], k: .02 });
  c.part({ name: 'necklace', f: S.union(...Array.from({ length: 19 }, (_, i) => { const a = (i / 18 - .5) * 2.5, q = [sin(a) * .058, .868 - cos(a) * .075 + .02, .13]; for (let k = 0; k < 16; k++) q[2] -= (min(blouse(...q), vest(...q)) - .005) * .7; return S.sphere(q, .0068); })), color: '#c8402f', mat: W, cell: .005, tris: 420, bones: ['chest'], k: .02 });
  B.band(c, blouse, { y: D.spine - .015, h: .013, g: .022, color: '#eef3f5', mat: W, tris: 260 });
  const sk = B.skirtRig(c, { n: 8, top: D.spine - .02, bottom: .19, r0: .11, r1: .165, stiff: 1.2, wind: .5 }); const ap = B.apronShell([[.195, .158, .150, 0, .010], [.34, .148, .138, 0, .010], [D.spine - .01, .128, .114, 0, .010]], { fold: .006, y1: .3, cut: (x, y, z) => z > .0 ? 1 : abs(x) - .03 - .09 * S.smooth(.55, .25, y) });
  c.part({ name: 'apron', ...ap, color: '#456a94', mat: dye, w: sk, bones: ['hips'], cell: .0095, tris: 1000 });
  B.pants(c, { color: '#5d5a6a', mat: W, r: [.062, .054, .052], hem: .058, tris: 520, top: D.pelvis }); B.shoes(c, { kind: 'cloth', color: '#4a4456', sole: '#f3ecdc', accent: '#e0a83a' }); for (const s of ['L', 'R']) { const X = (s === 'L' ? 1 : -1) * D.hipX; c.part({ name: 'sock' + s, f: S.capsule([X, .035, -.010], [X, .09, -.010], .029), color: '#e9dfce', mat: W, cell: .008, tris: 80, bones: ['shin' + s, 'foot' + s] }); }
  B.stdProps(c); return c;
}
export default { anai, luozong, duansanye, sufen };
