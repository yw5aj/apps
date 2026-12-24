// 杨小满：齐下巴短发、耳边红山茶、靛蓝扎染围裙背心、白T、工装裤、帆布鞋、大扳手
import * as B from '../body.js'; const { S, Char, hex, lerpC } = B; const { abs, sin, cos, max, min, PI } = Math;
export function xiaoman() {
  const c = new Char('xiaoman', { maxTris: 11900, scale: 1.0, body: { shX: .110, fat: .95, wide: .92, hs: .203 }, style: { bounce: 1.35, lift: 1.25, arm: 1.2, elbow: 1.5, fem: 0, upright: .6, fidget: 'bounce', gesture: 1.2, attack: 'swing', victory: 'pump', sway: .4 } });
  const D = c.D, skin = '#f4cda8', H = B.makeHead(c, { jaw: .93, chin: .98, nose: .85 });
  B.addHead(c, H, { skin, neckR: .032, faceO: { iris: '#5a3320', brow: '#3a2a26', browW: .85, fem: 1, eyeW: 1.05, eyeH: 1.06, cheek: .55, restSmile: .35, tilt: .5 } });
  const L = H.lock, long = { pw: [.5, 1, 1.05, 1, .5, .06], pt: [.6, 1, 1, 1, .8, .2] }, locks = [
    // 斜分刘海，右分界往左扫
    L([[-24, 76, .05], [-8, 58, .19], [12, 40, .20], [27, 20, .10]], .18, .11), L([[-26, 76, .05], [-18, 58, .16], [-6, 38, .17], [6, 20, .09]], .17, .11), L([[-22, 77, .05], [8, 62, .21], [34, 44, .21], [47, 18, .11]], .18, .11),
    L([[-30, 75, .05], [-36, 56, .20], [-32, 36, .20], [-21, 19, .10]], .17, .11), L([[-34, 74, .05], [-54, 54, .20], [-54, 34, .19], [-45, 14, .10]], .17, .11) ];
  const side = [[62, .17], [80, .22], [98, .17], [117, .23], [136, .18], [156, .23], [176, .18], [196, .23], [216, .18], [236, .23], [256, .18], [276, .22], [297, .17]];
  side.forEach(([a, o], i) => { const fr = a < 70 || a > 290, bot = fr ? -40 : -52, sg = a < 180 ? -1 : 1; locks.push(L([[a * .45 + 180 * .55 + (fr ? sg * 40 : 0), 74, .05], [a, 52, o - .02], [a, 24, o + .02], [a, -8, o + .05], [a + sg * -2, bot * .72, o + .07], [a + sg * (fr ? 9 : 5), bot, .07]], .185, .105, long)); });
  for (const [n, a] of [['hbL', 84], ['hbR', -84], ['hbB', 150], ['hbC', -150]]) c.spring(n, 'head', H.at(a, 6, .1), H.at(a, -50, .16), { r: .045, stiff: 1.1, drag: .3, grav: .1, wind: .6, max: 24 });
  B.addHair(c, H, locks, { k: .038, cell: .0092, color: '#3b3032', tip: '#5a4640', capLine: [[0, 42], [40, 36], [58, 14], [72, -20], [88, -30], [180, -44]], tris: 4200, bones: ['hbL', 'hbR', 'hbB', 'hbC'], kw: .03 });
  B.flower(c, H, [-74, 24, .30], { r: .052, color: '#dc4048', tris: 520 });
  const leaf = H.at(-80, 11, .30); c.part({ name: 'leaf', f: S.union(S.place(S.ellipsoid([0, -.022, 0], [.013, .026, .004]), leaf, [0, -80, 24]), S.place(S.ellipsoid([0, -.022, 0], [.012, .024, .004]), leaf, [0, -80, -34])), color: '#4f7f4a', mat: c.mat('petal'), rigid: 'head', cell: .005, tris: 120 });
  // 白T：宽松短袖
  const T = B.torsoSDF(c, { bust: .7 }), tee = S.sU(.022, S.grow(T, .004), B.sleeve(c, 'L', { len: .86, r0: .049, r1: .050, fold: .003 }), B.sleeve(c, 'R', { len: .86, r0: .049, r1: .050, fold: .003 }));
  c.part({ name: 'tee', f: tee, color: '#f6f1e6', mat: c.mat('tee', { pat: 'linen', b: '#dcd4c4' }), cell: .0095, tris: 1000, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'armR'] });
  c.part({ name: 'teecollar', f: S.place(S.torus([0, 0, 0], .046, .0075, 'y', .95), [0, D.neck + .004, .002], [10, 0, 0]), color: '#e9e1d0', mat: c.mat('tee'), cell: .007, tris: 200, bones: ['chest', 'neck'], k: .04 });
  B.bareArms(c, { skin, from: .55, r: .0275, tris: 170 }); B.hands(c, { skin, scale: 1.12 });
  // 围裙背心：前后片 + 宽肩带 + 腰封 + 短围裙
  const dye = c.mat('dye', { pat: 'tiedye', b: '#eef3f5', rough: .85, rim: .6, sc: 1.05 }), plain = c.mat('indigo', { rough: .85, rim: .55 }), IN = '#456a94', ID = '#38567c';
  const bib = B.patch(tee, .012, (x, y, z) => { const w = z > 0 ? .078 - .030 * S.smooth(.74, .84, y) : .070 - .020 * S.smooth(.74, .84, y); const strap = abs(abs(x) - .062) - .017; const body = max(abs(x) - (y < .74 ? S.mix(.15, .078, S.smooth(.62, .745, y)) : w), y - (z > 0 ? .785 : .77)); return min(body, max(strap, .74 - y, abs(x) - .1)); });
  bib.bb = [-.17, D.spine - .06, -.14, .17, D.neck + .02, .16];
  c.part({ name: 'bib', f: bib, color: IN, mat: dye, cell: .0085, tris: 1150, k: .02, bones: ['hips', 'spine', 'chest', 'armL', 'armR'] });
  c.part({ name: 'bibpocket', f: B.patch(tee, .020, (x, y, z) => z < 0 ? 1 : B.rect2(0, .705, .036, .028, .01)(x, y)), color: ID, mat: plain, cell: .008, tris: 160, bones: ['spine', 'chest'] });
  const sk = B.skirtRig(c, { n: 8, top: D.pelvis + .035, bottom: .315, r0: .10, r1: .165, stiff: 1.25, wind: .5, sq: .9 });
  // 背后开衩
  const ap = B.apronShell([[.318, .160, .144, 0, .004], [.40, .143, .131, 0, .004], [D.pelvis, .120, .105, 0, .002], [D.pelvis + .05, .112, .098, 0, .002]], { fold: .0075, y0: D.pelvis + .02, y1: .36, cut: (x, y, z) => z > .02 ? 1 : abs(x) - .012 - .10 * S.smooth(.52, .32, y) });
  c.part({ name: 'apron', ...ap, color: IN, mat: dye, cell: .009, tris: 1200, bones: ['hips'], w: sk });
  B.band(c, tee, { y: D.pelvis + .062, h: .017, g: .018, color: ID, mat: plain, tris: 260 });
  const bow = [0, D.pelvis + .06, -.118]; c.spring('bow', 'hips', bow, S.add3(bow, [0, -.13, -.03]), { r: .03, stiff: .6, drag: .3, grav: .5, wind: 1, max: 50 });
  c.part({ name: 'bow', f: S.sU(.006, ...[1, -1].flatMap(m => [S.sweep([[0, 0, 0], [m * .034, .020, -.016], [m * .062, .004, -.012], [m * .034, -.016, -.010], [0, 0, 0]].map(p => ({ p: S.add3(bow, p), n: [0, .2, -1], w: .011, t: .005 }))), S.sweep([[0, 0, -.004], [m * .016, -.05, -.012], [m * .030, -.115, -.012]].map((p, i) => ({ p: S.add3(bow, p), n: [0, 0, -1], w: .010 + i * .003, t: .004 })))]), S.ellipsoid(bow, [.012, .012, .010])), color: ID, mat: plain, cell: .006, tris: 480, rigid: 'bow' });
  // 工装裤，裤脚卷边 + 侧袋
  const pm = c.mat('work', { pat: 'denim', b: '#9a8a62', rough: .9, sc: .9 }); B.pants(c, { color: '#a99a74', mat: pm, r: [.057, .050, .047], hem: .078, cuff: .026, tris: 780, top: D.pelvis + .02 });
  for (const m of [1, -1]) c.part({ name: 'cargo', f: S.sU(.004, S.box([m * (D.hipX + .046), .325, .002], [.013, .036, .030], .008), S.box([m * (D.hipX + .049), .352, .002], [.014, .012, .032], .005)), color: '#97885f', mat: pm, cell: .0075, tris: 170, bones: [m > 0 ? 'thighL' : 'thighR', m > 0 ? 'shinL' : 'shinR'] });
  for (const s of ['L', 'R']) { const X = (s === 'L' ? 1 : -1) * D.hipX; c.part({ name: 'ankle' + s, f: S.capsule([X, .05, -.012], [X, .11, -.010], .026), color: '#f3ead8', mat: c.mat('tee'), cell: .008, tris: 70, bones: ['shin' + s, 'foot' + s] }); }
  B.shoes(c, { kind: 'sneaker', color: '#d2553f', sole: '#f6f0e2', accent: '#f6f0e2' });
  // 扳手
  const w = B.propBone(c, 'weapon', 'R'); c.part({ name: 'wrench', f: S.sU(.008, S.box(S.add3(w, [0, .05, 0]), [.011, .115, .007], .006), S.sSub(.004, S.ellipsoid(S.add3(w, [0, .185, 0]), [.040, .036, .012]), S.box(S.add3(w, [.004, .215, 0]), [.014, .030, .03], .003)), S.sSub(.003, S.ellipsoid(S.add3(w, [0, -.075, 0]), [.022, .022, .010]), S.sphere(S.add3(w, [0, -.075, 0]), .010))), mat: c.mat('steel', { rough: .32, spec: 1 }), cell: .0058, tris: 420, rigid: 'weapon', noAO: true, noAOin: true, colorFn: v => { const y = v[1] - w[1]; return y > -.05 && y < .055 ? hex('#c8402f') : hex('#b9c2c9'); } });
  B.stdProps(c, { phone: '#e0a83a' }); return c;
}
export default { xiaoman };
