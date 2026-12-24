// 周逸：皱衬衫 + 深灰薄夹克 + 工牌 + 双肩电脑包 / 邮差绿斜挎包；翘起一撮毛、黑眼圈
import * as B from '../body.js'; const { S, Char, hex, lerpC } = B; const { abs, sin, cos, hypot, PI } = Math;

export function zhouyi() {
  const c = new Char('zhouyi', { maxTris: 13450, scale: 1.07, body: { shX: .130, wide: 1.06 }, variants: { default: ['backpack'], postbag: ['postbag'], nobag: [] }, style: { slump: 1, lift: .8, arm: .75, bounce: .8, fidget: 'tired', victory: 'relief', attack: 'throw' } });
  const D = c.D, skin = '#f0c8a4';
  const H = B.makeHead(c, { jaw: .97, chin: 1.02 });
  B.addHead(c, H, { skin, faceO: { eye: 'round', iris: '#4a3428', brow: '#2a2220', browW: 1.05, bags: 1, eyeW: 1, eyeH: 1 } });
  // 头发：乱短发，向左分的刘海、两侧和后脑一束束错开
  const L = H.lock, locks = [
    // 刘海：从发旋斜着倒向他的左边，长短、高低错开
    L([[30, 76, .05], [8, 60, .20], [-8, 40, .22], [-17, 17, .10]], .16, .12),
    L([[34, 74, .04], [20, 58, .15], [12, 38, .16], [6, 22, .09]], .15, .11),
    L([[40, 74, .05], [34, 56, .22], [30, 36, .22], [21, 13, .10]], .17, .12),
    L([[46, 72, .04], [50, 54, .16], [48, 36, .16], [42, 19, .09]], .15, .11),
    L([[52, 70, .05], [66, 50, .20], [66, 30, .19], [58, 8, .09]], .17, .12),
    L([[10, 78, .05], [-22, 62, .16], [-34, 42, .17], [-37, 22, .09]], .16, .11),
    L([[0, 78, .05], [-42, 60, .20], [-55, 38, .20], [-57, 11, .09]], .17, .12),
    // 鬓角
    L([[70, 68, .04], [84, 44, .16], [84, 16, .14], [74, -14, .04]], .17, .11),
    L([[-30, 74, .04], [-76, 50, .16], [-82, 18, .14], [-74, -14, .04]], .17, .11),
    L([[86, 64, .05], [102, 40, .22], [104, 12, .20], [94, -14, .13]], .19, .12),
    L([[-86, 66, .05], [-100, 42, .22], [-104, 12, .20], [-95, -14, .13]], .19, .12),
  ];
  // 后脑：两层，上层翘、下层贴脖子
  [[118, 6, -30, .10], [138, 10, -40, .05], [158, 8, -46, .09], [178, 8, -44, .05], [198, 8, -46, .09], [220, 10, -40, .05], [241, 6, -30, .10]].forEach(([a, m, e, o], i) => locks.push(L([[a * .5 + 90, 66, .04], [a, 40, .14 + i % 2 * .04], [a + (i % 2 ? 4 : -4), m, .15 + i % 2 * .04], [a + (i % 2 ? 10 : -8), e, o]], .18, .11)));
  [[122, 24], [146, 14], [170, 22], [194, 12], [218, 22], [240, 26]].forEach(([a, m], i) => locks.push(L([[200, 82, .06], [a, 64, .20 + i % 2 * .04], [a + (i % 2 ? 8 : -8), m + 16, .27], [a + (i % 2 ? 18 : -16), m - 8, .27]], .18, .11)));
  // 翘毛：弹簧骨
  const p0 = H.at(-160, 78, .06), p1 = H.at(-160, 78, .52);
  c.spring('ahoge', 'head', p0, S.add3(p1, [.02, .01, -.03]), { r: .015, stiff: .55, drag: .25, grav: .02, wind: 1.2, max: 50 });
  const ah = S.sweep([{ p: H.at(-160, 72, .02), n: [0, .3, -1], w: .014, t: .012 }, { p: S.add3(p0, [0, .035, -.012]), n: [0, .3, -1], w: .016, t: .011 }, { p: S.add3(p0, [.014, .075, -.016]), n: [.3, 0, -1], w: .013, t: .009 }, { p: S.add3(p0, [.048, .092, -.012]), n: [.8, .4, -.3], w: .002, t: .002 }]);
  const ah2 = S.sweep([{ p: H.at(-140, 74, .02), n: [0, .3, -1], w: .012, t: .010 }, { p: S.add3(p0, [-.012, .028, -.01]), n: [0, .3, -1], w: .011, t: .009 }, { p: S.add3(p0, [-.034, .05, -.012]), n: [-.5, .5, -.6], w: .002, t: .002 }]);
  B.addHair(c, H, locks, { k: .038, cell: .0092, color: '#3a302f', tip: '#4d403c', capLine: [[0, 40], [40, 36], [62, 20], [76, -8], [88, -6], [104, -24], [180, -36]], extra: [ah, ah2], bones: ['ahoge'], tris: 4000 });
  // 衬衫：浅灰蓝，皱
  const T = B.torsoSDF(c), wr = (x, y, z) => .0028 * sin(y * 95 + x * 60 + sin(x * 40) * 2) * S.smooth(.0, .05, z);
  const shirt = S.sU(.01, S.disp(T, wr, .004), S.loft([[D.pelvis - .082, .102, .092, 0, .006], [D.pelvis - .02, .110, .094, 0, .003], [D.pelvis + .03, .102, .084, 0, 0]], .010));
  c.part({ name: 'shirt', f: S.sU(.006, shirt, S.box([0, .7, .083], [.009, .2, .006], .003)), mat: c.mat('shirt', { pat: 'linen', b: '#b9c8d8', sc: 1 }), cell: .010, tris: 700, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'armR'],
    color: '#e3ebf2' });
  c.part({ name: 'buttons', f: S.union(...[.50, .565, .63, .695, .76].map(y => S.ellipsoid([0, y, S.clamp(.088 + (y < .55 ? .010 : 0), 0, 1)], [.0055, .0055, .005]))), color: '#8d9bb0', mat: 0, cell: .004, tris: 100, bones: ['hips', 'spine', 'chest'] });
  c.part({ name: 'collar', f: B.collar(c, { h: .021, r: .060, open: 17, point: .038, t: .007, y: D.neck + .006 }), color: '#e9f0f6', mat: c.mat('shirt'), cell: .007, tris: 380, bones: ['chest', 'neck'], k: .03 });
  // 夹克：敞开，下摆罗纹，袖褶
  const body = S.sU(.02, S.grow(T, .017), S.loft([[D.pelvis - .045, .112, .094, 0, 0], [D.pelvis - .012, .122, .102, 0, 0], [D.spine, .118, .098, 0, 0]], .012));
  const op = (x, y, z) => z < .0 ? .1 : abs(x + .006) - (.036 + .030 * S.smooth(.72, .50, y) + .012 * S.smooth(.76, .88, y));
  const jk = S.sU(.022, S.disp(body, (x, y, z) => .003 * sin(y * 70 + abs(x) * 55) * S.smooth(.62, .54, y) * S.smooth(.44, .5, y), .004), B.sleeve(c, 'L', { r0: .053, r1: .047, r2: .041, fold: .005 }), B.sleeve(c, 'R', { r0: .053, r1: .047, r2: .041, fold: .005 }));
  const jacket = S.fn((x, y, z) => { const d = jk(x, y, z); if (d > .05) return d; const e = -op(x, y, z), k = .008, h = Math.max(k - abs(d - e), 0) / k; return Math.max(d, e) + h * h * k * .25; }, jk.bb);
  const jc = hex('#666d7a'), jd = hex('#4f5561');
  c.part({ name: 'jacket', f: jacket, mat: c.mat('jacket', { rough: .72, rim: .65 }), cell: .0095, tris: 1700, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'],
    colorFn: v => { const rib = v[1] < D.pelvis - .022 && abs(v[0]) < .16; let cuff = 0; for (const s of ['L', 'R']) { const w = c.J['wr' + s], d = c.J['dir' + s]; const t = (v[0] - w[0]) * d[0] + (v[1] - w[1]) * d[1]; if (t > -.022 && abs(v[0]) > .15) cuff = 1; } return rib || cuff ? jd : S.lerp3(jc, jd, S.smooth(.0, 1, .5 + .5 * sin(v[1] * 60)) * .12); } });
  c.part({ name: 'jcollar', f: B.collar(c, { h: .025, r: .074, open: 36, point: .048, t: .008, y: D.neck - .004, tilt: .7 }), color: '#5a606c', mat: c.mat('jacket'), cell: .0075, tris: 420, bones: ['chest', 'neck'], k: .04 });
  for (const m of [1, -1]) c.part({ name: 'pocket', f: S.place(S.box([0, 0, 0], [.027, .005, .006], .003), [m * .088, .565, .083], [0, m * 48, m * 14]), color: '#4a505b', mat: c.mat('jacket'), cell: .006, tris: 60, bones: ['hips', 'spine'] });
  // 工牌
  const J = S.sU(.012, jacket, shirt), lan = '#2f7fd6';
  for (const m of [1, -1]) c.part({ name: 'lanyard', f: B.strapOn(shirt, [[m * .050, D.neck - .008, .012], [m * .044, D.shY - .01, .06], [m * .024, D.chest + .06, .09], [m * .004, D.chest - .012, .1]], { w: .0065, t: .003, off: .003 }), color: lan, mat: c.mat('cloth'), cell: .0055, tris: 110, bones: ['chest', 'spine', 'neck'] });
  const bp = [0, D.chest - .018, .098]; c.spring('badge', 'chest', bp, [0, D.chest - .10, .104], { r: .02, stiff: .5, drag: .22, grav: .5, wind: .3, max: 45 });
  const by = D.chest - .058; c.part({ name: 'badge', f: S.union(S.box([0, by, .103], [.028, .037, .004], .003), S.box([0, by + .040, .102], [.006, .009, .004], .002)), rigid: 'badge', color: '#dfe6ee', mat: c.mat('plastic', { rough: .35, spec: .7 }), cell: .006, tris: 70 });
  B.card(c, 'badgeface', [0, by, .1074], [[0, 0, .025, .034, '#f8fafc'], [0, .024, .025, .010, '#2f7fd6'], [0, .001, .0125, .0125, '#cfe0f2', 1], [0, .0025, .0065, .0075, '#e7b48f', 1], [0, .0065, .0072, .0045, '#3a302f', 1], [0, -.018, .015, .0022, '#55657a'], [0, -.025, .010, .0016, '#9aa8b8']], { rigid: 'badge', mat: c.mat('plastic') });
  // 裤 + 鞋
  B.pants(c, { color: '#565c78', mat: c.mat('trouser', { rough: .85 }), hem: .048, r: [.060, .050, .047], tris: 800, top: D.pelvis + .01 });
  B.shoes(c, { kind: 'sneaker', color: '#8d857c', sole: '#efe9dc', accent: '#e8e2d6' });
  B.hands(c, { skin });
  // 双肩电脑包
  const bz = -.098; c.spring('pack', 'chest', [0, D.shY - .01, -.07], [0, D.spine - .02, -.15], { r: .07, stiff: 1.6, drag: .5, grav: .1, wind: 0, max: 14 });
  const pk = S.sU(.018, S.box([0, .715, bz - .042], [.098, .135, .048], .036), S.box([0, .655, bz - .088], [.074, .062, .022], .018));
  c.part({ name: 'pack', tag: 'backpack', f: S.sSub(.004, pk, S.torus([0, .74, bz - .04], .096, .003, 'z', 1.25), S.box([0, .722, bz - .11], [.07, .0025, .02], .002)), mat: c.mat('pack', { rough: .7, rim: .6, pat: 'denim', b: '#2f3a4c', sc: .7 }), rigid: 'pack', cell: .010, tris: 620, colorFn: v => v[1] < .60 ? hex('#3a4354') : hex('#48536a') });
  c.part({ name: 'packtag', tag: 'backpack', f: S.union(S.box([.0, .775, bz - .091], [.022, .009, .004], .003), S.sweep([[-.028, .845, bz - .03], [-.02, .87, bz - .03], [.02, .87, bz - .03], [.028, .845, bz - .03]].map(p => ({ p, n: [0, 0, 1], w: .007, t: .005 })))), color: '#e0a83a', mat: c.mat('cloth'), rigid: 'pack', cell: .006, tris: 200 });
  for (const m of [1, -1]) c.part({ name: 'packstrap', tag: 'backpack', f: B.strapOn(jk, [[m * .068, .84, -.09], [m * .076, .895, -.02], [m * .080, .87, .06], [m * .084, .78, .10], [m * .100, .69, .085], [m * .128, .64, .0], [m * .10, .62, -.09]], { w: .0155, t: .006 }), color: '#39414f', mat: c.mat('pack'), cell: .0065, tris: 260, bones: ['chest', 'spine'], k: .03 });
  // 邮差绿斜挎包：左肩→右胯
  const G = '#5f8a62', Gd = '#4a7050'; c.spring('satchel', 'hips', [-.12, D.pelvis + .10, .0], [-.15, D.pelvis - .07, .02], { r: .07, stiff: .7, drag: .3, grav: .5, wind: 0, max: 35 });
  const sat = f => S.place(f, [-.150, D.pelvis - .005, -.022], [0, -98, 0]);
  c.part({ name: 'satchel', tag: 'postbag', f: sat(S.sU(.006, S.box([0, 0, 0], [.092, .072, .036], .02))), color: Gd, mat: c.mat('canvas', { pat: 'denim', b: '#3a5a40', rough: .9, sc: .8 }), rigid: 'satchel', cell: .009, tris: 420 });
  c.part({ name: 'satflap', tag: 'postbag', f: sat(S.sI(.006, S.box([0, .012, .006], [.097, .066, .040], .022), S.half(0, -1, 0, .028 + .0))), color: G, mat: c.mat('canvas'), rigid: 'satchel', cell: .008, tris: 420 });
  c.part({ name: 'satbuckle', tag: 'postbag', f: sat(S.union(S.box([.045, -.022, .046], [.008, .024, .004], .002), S.box([-.045, -.022, .046], [.008, .024, .004], .002), S.sphere([0, .012, .044], .013))), mat: c.mat('brass', { rough: .35, spec: .9 }), rigid: 'satchel', cell: .0055, tris: 220, colorFn: v => { const q = v[2] - .012; return abs(q) < .02 ? hex('#e0a83a') : hex('#8a5a32'); } });
  c.part({ name: 'satstrap', tag: 'postbag', f: S.union(B.strapOn(jk, [[-.128, .60, .035], [-.07, .69, .10], [.0, .775, .11], [.055, .86, .06], [.072, .895, .0], [.05, .85, -.07], [-.01, .76, -.1], [-.08, .67, -.1], [-.128, .60, -.02]], { w: .015, t: .005 })), color: Gd, mat: c.mat('canvas'), cell: .0065, tris: 620, bones: ['chest', 'spine', 'hips'], k: .03 });
  B.stdProps(c);
  return c;
}
export default { zhouyi };
