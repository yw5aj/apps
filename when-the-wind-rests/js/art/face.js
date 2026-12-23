// 脸：四分之三侧（朝画面右微转）。原点 = 两眼中点，眼睛到下巴约 152，脸宽约 195。
// F 是人物的五官数据（见 portraits/*.js），E 是表情数据（见下表 EXPR）。
import { ell } from './press.js';

// ---------- 表情表 ----------
// eye: open|arc(笑眯)|closed(闭)|squeeze(紧闭)   open: 睁开程度  g:[视线x,y]
// brow: [内端升降, 外端升降, 眉峰]  正=往下   mouth: 见 mouth()
export const EXPR = {
  normal:    { eye: 'open', open: 1, g: [0.12, 0], brow: [0, 0, 0], mouth: 'flat', tilt: 0 },
  smile:     { eye: 'open', open: 0.86, g: [0.1, 0], brow: [-3, -2, 1], mouth: 'smile', tilt: 0.02, cheek: 1 },
  laugh:     { eye: 'arc', brow: [-9, -6, 3], mouth: 'laugh', tilt: -0.05, cheek: 1 },
  sad:       { eye: 'open', open: 0.74, g: [0.0, 0.34], brow: [-11, 7, -2], mouth: 'frown', tilt: 0.05 },
  angry:     { eye: 'open', open: 0.82, g: [0.2, -0.05], brow: [12, -7, 2], mouth: 'shout', tilt: 0.02, knit: 1 },
  surprised: { eye: 'open', open: 1.34, g: [0.1, -0.05], small: 0.76, brow: [-15, -13, 4], mouth: 'o', tilt: -0.03 },
  tired:     { eye: 'open', open: 0.52, g: [0.05, 0.28], brow: [-4, 5, -3], mouth: 'sigh', tilt: 0.06, bag: 1 },
  closed:    { eye: 'closed', brow: [-2, 1, 0], mouth: 'flat', tilt: 0.03 },
  cry:       { eye: 'open', open: 0.7, g: [0.05, 0.1], brow: [-14, 8, -3], mouth: 'sob', tilt: 0.03, tear: 1, blush: 0.5 },
  teary:     { eye: 'open', open: 0.72, g: [0.05, 0], brow: [-14, 5, -1], mouth: 'grin', tilt: -0.03, cheek: 1, tear: 1, blush: 0.4 },   // 又哭又笑
  blush:     { eye: 'open', open: 0.8, g: [-0.55, 0.22], brow: [-8, 1, 0], mouth: 'pout', tilt: 0.05, blush: 1 },
  smug:      { eye: 'open', open: 0.6, g: [0.35, -0.05], brow: [5, -9, 4], brow2: [-6, -14, 5], mouth: 'smirk', tilt: -0.05 },
  deadpan:   { eye: 'open', open: 0.5, g: [0.1, -0.06], brow: [2, 1, -5], mouth: 'line', tilt: 0, sweat: 1, flatlid: 1 },
};
export const EXPR_IDS = Object.keys(EXPR);

const n1 = (v) => Math.round(v * 10) / 10;
const path = (pts, cmd = 'R') => 'M' + pts[0].map(n1).join(' ') + cmd + pts.slice(1).map((q) => q.map(n1).join(' ')).join(' ');
const shape = (a, b) => path(a) + 'L' + b[0].map(n1).join(' ') + 'R' + b.slice(1).map((q) => q.map(n1).join(' ')).join(' ') + 'Z';

export const FACE_DEF = {
  eye: { near: [-49, 0, 60], far: [50, 0, 47], h: 25, tilt: 0.06, th: 8, ir: 13.5, lash: 1, crease: 1, iris: 'shade' },
  brow: { y: -40, nw: 72, fw: 50, th: 9, arch: 7, slope: 0.02 },
  nose: { y: 58, len: 1, big: 1 },
  mouth: { x: 21, y: 97, w: 52, lip: 0 },
  cheek: 'accent',
};

// ---------- 眼（主角版 e.soft）----------
// 和配角的眼睛同一套刀法，但瞳仁大、上下都贴着眼睑（不露一圈白＝不瞪），外眼角一刀收尖。
function eyeSoft(p, F, E, side) {
  const e = F.eye, far = side > 0, [ex, ey, w] = far ? e.far : e.near, hw = w / 2, h = e.h, th = e.th;
  const X = (u) => ex + (far ? -u : u) * hw, tl = (u) => -(e.tilt + (E.eyeTilt || 0)) * w * (1 - u) / 2, P = (u, v) => [X(u), ey + v + tl(u)];
  const o1 = E.open * (e.open || 1), o = o1 < 0.6 ? o1 - (0.6 - o1) * 0.7 : o1, H = h * o, flat = E.flatlid || e.flat || (o1 < 0.6 ? 0.5 : 0), hc = Math.max(H, h * 0.6), lh = h * (0.4 + 0.12 * Math.min(1.3, o)) * (E.cheek ? 0.7 : 1) * (e.low || 1), c0 = h * 0.08;
  const top = [[-1, c0], [-0.72, -H * (0.56 + flat * 0.24)], [-0.1, -H], [0.5, -H * (0.8 + flat * 0.1)], [0.86, -H * 0.28], [1, h * 0.2]];
  const bot = [[1, h * 0.2], [0.55, lh * 0.86], [-0.05, lh], [-0.62, lh * 0.82], [-1, c0]];
  const T = top.map((q) => P(...q)), B = bot.map((q) => P(...q)), S = shape(T, B);
  p.cut('all', S);
  p.clip(S, () => {
    const k = E.small ? 0.88 : 1, rx = e.rx * k * (far ? 0.9 : 1), ry = e.ry * k, g = E.g || [0, 0];
    const dk = e.dark || 0, gx = ex + g[0] * hw * 0.55 + (e.gx || 0), gy = ey + (e.gy ?? -h * 0.2) + g[1] * h * 0.42 + tl(0);
    p.fill(e.iris, ell(gx, gy, rx, ry)); p.ink(ell(gx, gy, rx, ry), { w: 3.8, nib: 0, chip: 0 });
    p.clip(ell(gx, gy, rx, ry), () => p.fill('key', `M${gx - rx - 2} ${gy + ry * (0.22 + dk)}Q${gx} ${gy + ry * (0.1 + dk)} ${gx + rx + 2} ${gy + ry * (0.22 + dk)}L${gx + rx + 2} ${gy - ry * 1.2} ${gx - rx - 2} ${gy - ry * 1.2}Z`));
    p.fill('key', ell(gx, gy + ry * (0.16 + dk * 0.6), rx * 0.46, ry * 0.42));
    const lid = -H * 0.98 + tl(0) + ey, hy = Math.max(gy - ry * 0.36, lid + ry * 0.4);      // 高光不让眼睑吃掉
    p.cut('all', ell(gx + rx * 0.32, hy, rx * 0.3, ry * 0.24, 0.4));
    p.cut('all', ell(gx - rx * 0.4, gy + ry * 0.46, rx * (E.tear || e.wet ? 0.22 : 0.15), ry * 0.13));
    p.fill('shade', shape(T, top.slice().reverse().map(([u, v]) => P(u, v + h * 0.17))));
  });
  // 上睑：外厚内薄的一刀，眼尾挑出去
  const up = top.map(([u, v], i) => P(u, v - th * [0.1, 0.95, 1, 0.72, 0.42, 0.05][i])), lid = [...T].reverse();
  const wing = e.wing ?? 1, tip = P(-1 - 0.17 * wing, c0 - h * 0.2 * wing), low = P(-0.93, c0 + h * 0.16);
  p.fill('key', `M${tip.map(n1).join(' ')}Q${P(-0.98, -H * 0.42 - th * 0.5).map(n1).join(' ')} ${up[1].map(n1).join(' ')}R${up.slice(2).map((q) => q.map(n1).join(' ')).join(' ')}L${lid[0].map(n1).join(' ')}R${lid.slice(1, 5).map((q) => q.map(n1).join(' ')).join(' ')}L${P(-0.9, c0 - h * 0.06).map(n1).join(' ')} ${low.map(n1).join(' ')}Z`);
  for (const [u, v, dx, dy] of e.lashes || []) { const a = P(u, -H * v - th * 0.3); p.ink(`M${a[0]} ${a[1]}Q${a[0] + (far ? 1 : -1) * dx * 0.6} ${a[1] + dy * 0.3} ${a[0] + (far ? 1 : -1) * dx} ${a[1] + dy}`, { w: 4.4, taper: [0, 0.9], chip: 0 }); }
  p.ink(path([[0.3, lh * 0.98], [-0.2, lh * 1.03], [-0.64, lh * 0.86], [-0.94, c0 + h * 0.1]].map((q) => P(...q))), { w: 2.8, prof: (t) => 0.2 + t * 0.85, chip: 0 });
  if (e.crease) p.ink(path([[-0.86, -hc * 0.62 - th * 1.15], [-0.25, -hc * 1.02 - th * 1.55], [0.5, -hc * 0.84 - th * 1.35]].map((q) => P(...q))), { w: 2.8 * e.crease, chip: 0 });
  const bag = Math.max(e.bag || 0, (E.bag || 0) * 0.6);
  if (bag) {   // 眼下：一片淡影，加半道短线
    p.fill('shade', path([[0.72, lh * 0.9 + 3], [0.2, lh + 8 * bag + 3], [-0.4, lh + 7 * bag + 2], [-0.8, lh * 0.8 + 3]].map((q) => P(...q))) + 'R' + [[-0.4, lh + 3], [0.2, lh + 3.5], [0.72, lh * 0.9 + 3]].map((q) => P(...q).map(n1).join(' ')).join(' ') + 'Z');
    p.ink(path([[0.7, lh * 0.9 + 6], [0.25, lh + 9 * bag + 3], [-0.2, lh + 9 * bag + 3]].map((q) => P(...q))), { w: 2.6, chip: 0 });
  }
}

// ---------- 眼 ----------
function eye(p, F, E, side) {
  if (F.eye.soft && E.eye === 'open') return eyeSoft(p, F, E, side);
  const e = F.eye, far = side > 0, [ex, ey, w] = far ? e.far : e.near, hw = w / 2;
  const X = (u) => ex + (far ? -u : u) * hw, tl = (u) => -(e.tilt + (E.eyeTilt || 0)) * w * (1 - u) / 2;
  const P = (u, v) => [X(u), ey + v + tl(u)];
  const mode = E.eye, th = e.th;
  if (mode === 'arc' || mode === 'closed' || mode === 'squeeze') {
    const d = mode === 'arc' ? -1 : 1, hh = e.h * (mode === 'arc' ? 0.62 : 0.42), y0 = mode === 'arc' ? e.h * 0.28 : e.h * 0.1;
    const cv = [[-1.02, y0 - (mode === 'closed' ? 2 : 0)], [-0.6, y0 + d * hh * 0.72], [0, y0 + d * hh], [0.6, y0 + d * hh * 0.66], [0.98, y0 + (d < 0 ? 1 : 3)]].map((q) => P(...q));
    p.ink(path(cv), { w: th * 1.12, prof: (t) => 0.35 + 0.85 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)), chip: 0 });
    if (e.lash) for (const [u, l] of [[-1.0, 11], [-0.72, 9]]) { const a = P(u, y0 + d * hh * (u < -0.9 ? 0.05 : 0.6)); p.ink(`M${a[0]} ${a[1]}L${a[0] + (far ? 1 : -1) * l} ${a[1] + (mode === 'arc' ? -3 : 5)}`, { w: th * 0.6, taper: [0, 0.8], chip: 0 }); }
    if (mode === 'closed' && e.crease) p.ink(path([[-0.8, -e.h * 0.5], [0, -e.h * 0.42], [0.7, -e.h * 0.3]].map((q) => P(...q))), { w: 2.6, chip: 0 });
    if (mode === 'arc') p.ink(path([[-0.5, e.h * 0.78], [0.1, e.h * 0.68], [0.6, e.h * 0.74]].map((q) => P(...q))), { w: 2.6, chip: 0 });
    if (e.bag || E.bag) bags(p, e, P, 0.8, E);
    return;
  }
  const o = E.open * (e.open || 1), H = e.h * o, flat = E.flatlid || e.flat || 0;
  const top = [[-1, -0.02 * e.h], [-0.62, -H * (0.72 + flat * 0.2)], [-0.05, -H * (1 - flat * 0.06)], [0.52, -H * (0.74 + flat * 0.2)], [1, e.h * 0.16]];
  const lh = e.h * (0.44 + 0.1 * Math.min(1, o)) * (E.cheek ? 0.72 : 1) * (e.low || 1);
  const bot = [[1, e.h * 0.16], [0.5, lh * 0.92], [-0.1, lh], [-0.66, lh * 0.7], [-1, -0.02 * e.h]];
  const T = top.map((q) => P(...q)), B = bot.map((q) => P(...q)), S = shape(T, B);
  p.cut('all', S);                                        // 眼白 = 露出纸
  p.clip(S, () => {
    const ir = e.ir * (E.small || 1), rx = ir * (far ? 0.9 : 1), ry = ir * 1.12;
    const gx = ex + (E.g ? E.g[0] : 0) * hw * 0.62 + (far ? 1 : 0), gy = ey - e.h * 0.12 + (E.g ? E.g[1] : 0) * e.h * 0.6 + tl(0);
    p.fill(e.iris, ell(gx, gy, rx, ry));
    p.ink(ell(gx, gy, rx, ry), { w: 4, nib: 0, chip: 0 });
    const dk = (e.dark || 0) * ry;
    // 上半圈压黑 + 瞳孔，下半圈留一弯颜色
    p.clip(ell(gx, gy, rx, ry), () => p.fill('key', `M${gx - rx - 2} ${gy - ry * 0.05 + dk}Q${gx} ${gy + ry * 0.1 + dk} ${gx + rx + 2} ${gy - ry * 0.05 + dk}L${gx + rx} ${gy - ry * 1.2} ${gx - rx} ${gy - ry * 1.2}Z`));
    p.fill('key', ell(gx, gy + ry * 0.05, rx * 0.5, ry * 0.56));
    p.cut('all', ell(gx + rx * 0.3, gy - ry * 0.36, rx * 0.27, ry * 0.25, 0.4));      // 高光
    if (E.tear || e.wet) p.cut('all', ell(gx - rx * 0.36, gy + ry * 0.5, rx * 0.22, ry * 0.15));
    p.fill('shade', shape(T, top.slice().reverse().map(([u, v]) => P(u, v + e.h * 0.2))));    // 上睑投影
  });
  // 上睑：一刀黑楔，外侧厚、内侧薄
  const up = top.map(([u, v], i) => P(u * (i === 0 ? 1.03 : 1), v - th * [0.35, 1.05, 0.95, 0.62, 0.1][i] * (0.72 + 0.28 * Math.min(1, o))));
  const lid = [...T].reverse();
  const tip = P(-1.0 - 0.2 * (e.lash ? 1.25 : 0.55), -e.h * (e.lash ? 0.2 : -0.04)), low = P(-0.97, e.h * 0.06);
  p.fill('key', path(up) + `L${n1(T[4][0])} ${n1(T[4][1] + 1.5)}R` + lid.slice(1, 4).map((q) => q.map(n1).join(' ')).join(' ') + `L${low.map(n1).join(' ')} ${tip.map(n1).join(' ')}Z`);
  if (e.lash > 1) for (const [u, l] of [[-0.78, 11], [-0.5, 9]]) { const a = P(u, -H * 0.8); p.ink(`M${a[0]} ${a[1]}L${a[0] + (far ? 1 : -1) * l * 0.8} ${a[1] - l}`, { w: 4, taper: [0, 0.9], chip: 0 }); }
  // 下睑：断开的细线
  p.ink(path([bot[1], bot[2], bot[3], [-0.98, e.h * 0.05]].map((q) => P(...q))), { w: 3, prof: (t) => 0.25 + t * 0.9, chip: 0 });
  p.ink(path([[1.02, e.h * 0.12], [0.86, e.h * 0.32]].map((q) => P(...q))), { w: 3.4, taper: [0, 0.7], chip: 0 });
  if (e.crease) p.ink(path([[-0.92, -H * 0.62 - th * 1.0], [-0.3, -H * 1.05 - th * 1.25], [0.5, -H * 0.82 - th * 1.1]].map((q) => P(...q))), { w: 2.8 * (e.crease || 1), chip: 0 });
  if (e.bag || E.bag) bags(p, e, P, Math.max(e.bag || 0, (E.bag || 0) * 0.6), E);
}
function bags(p, e, P, k, E) {
  const y = e.h * 0.62;
  p.fill('shade', path([[0.9, e.h * 0.36], [0.3, y + 6 * k + 3], [-0.4, y + 7 * k + 2], [-0.92, y - 2]].map((q) => P(...q))) + 'R' + [[-0.4, y], [0.3, y - 2], [0.9, e.h * 0.36]].map((q) => P(...q).map(n1).join(' ')).join(' ') + 'Z');
  p.ink(path([[0.86, e.h * 0.5], [0.3, y + 8 * k + 1], [-0.35, y + 9 * k]].map((q) => P(...q))), { w: 3 * k + 0.8, chip: 0 });
}

// ---------- 眉 ----------
function brow(p, F, E, side) {
  const b = F.brow, far = side > 0, e = F.eye, [ex, ey] = far ? e.far : e.near, w = far ? b.fw : b.nw, hw = w / 2;
  const q = (far && E.brow2) || E.brow, X = (u) => ex + (far ? -u : u) * hw + (far ? 2 : -4), y0 = b.y + (E.open > 1.2 ? -5 : 0);
  const pts = [[1, q[0] + b.slope * w], [0.35, -b.arch * 0.75 - q[2] + q[0] * 0.55], [-0.25, -b.arch - q[2] + q[1] * 0.35], [-0.68, -b.arch * 0.45 + q[1] * 0.75], [-1.05, b.arch * 0.35 + q[1]]].map(([u, v]) => [X(u), ey + y0 + v]);
  const d = path(pts);
  p.ink(d, { w: b.th, plate: b.plate || 'key', nib: 0.1, prof: b.prof || ((t) => (t < 0.1 ? 0.5 + t * 4 : 1.02 - Math.pow(Math.max(0, t - 0.3) / 0.7, 1.6) * 0.86)), chip: 0.05 });
  if (b.hair) for (let i = 0; i < b.hair; i++) { const t = 0.06 + 0.75 * i / b.hair, j = Math.min(3, Math.floor(t * 4)), f = t * 4 - j, x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f; p.ink(`M${x} ${y + b.th * 0.4}L${x + (far ? 1 : -1) * 8} ${y - b.th * 0.7}`, { w: 2, cut: true, taper: [0.2, 0.7], chip: 0 }); }
  if (E.knit && far) { const kx = F.mid != null ? F.mid - 3.5 : 0; p.ink(`M${kx - 4} ${ey + y0 + 2}Q${kx - 1} ${ey + y0 + 12} ${kx - 5} ${ey + y0 + 24}`, { w: 3.4, chip: 0 }); p.ink(`M${kx + 11} ${ey + y0 + 4}Q${kx + 9} ${ey + y0 + 12} ${kx + 12} ${ey + y0 + 20}`, { w: 3, chip: 0 }); }
}

// ---------- 鼻 ----------
function nose(p, F) {
  const n = F.nose, y = n.y, b = n.big, S = n.style || 'soft';
  if (S === 'small') {         // 主角（女）：鼻尖一点、鼻底一小片影
    p.fill('shade', `M${31 * b} ${y - 8}Q${40 * b} ${y + 1} ${31 * b} ${y + 7}Q${21 * b} ${y + 10} ${12 * b} ${y + 6}Q${25 * b} ${y + 4} ${31 * b} ${y - 8}Z`);
    p.ink(`M${32 * b} ${y - 9}Q${39 * b} ${y} ${31 * b} ${y + 5}`, { w: 4, taper: [0.55, 0.35], chip: 0 }); p.ink(`M${20 * b} ${y + 6}Q${16 * b} ${y + 4} ${13 * b} ${y + 6}`, { w: 3.6, chip: 0 });
  } else if (S === 'young') {   // 主角（男）：鼻梁半刀，没有鼻翼沟
    p.fill('shade', `M${21} ${y - 46}Q${30 * b} ${y - 24} ${39 * b} ${y - 4}Q${41 * b} ${y + 5} ${31 * b} ${y + 8}L${9 * b} ${y + 7}Q${23 * b} ${y + 3} ${26 * b} ${y - 7}Q${23} ${y - 28} ${21} ${y - 46}Z`);
    p.ink(`M${28 * b} ${y - 27}Q${33 * b} ${y - 15} ${39 * b} ${y - 6}Q${43 * b} ${y + 2} ${35 * b} ${y + 6}Q${31 * b} ${y + 8} ${27 * b} ${y + 6}`, { w: 4.8, taper: [0.6, 0.25], chip: 0 });
    p.ink(`M${20 * b} ${y + 7}Q${15 * b} ${y + 3} ${10 * b} ${y + 6}`, { w: 4, chip: 0 });
  } else if (S === 'soft') {          // 女：只点鼻尖和鼻底
    p.fill('shade', `M${32 * b + 2} ${y - 10}Q${44 * b} ${y + 2} ${33 * b} ${y + 9}Q${20} ${y + 14} ${8} ${y + 8}Q${24 * b} ${y + 4} ${32 * b + 2} ${y - 10}Z`);
    p.ink(`M${31 * b} ${y - 14}Q${43 * b} ${y - 2} ${36 * b} ${y + 4}Q${31 * b} ${y + 8} ${25 * b} ${y + 7}`, { w: 4, taper: [0.5, 0.4], chip: 0 });
    p.ink(`M${20 * b} ${y + 7}Q${14 * b} ${y + 4} ${10 * b} ${y + 7}`, { w: 4, chip: 0 });
  } else {                      // 男/老：鼻梁一刀到底，鼻翼
    p.fill('shade', `M${23} ${y - 62}Q${32 * b} ${y - 28} ${43 * b} ${y - 4}Q${46 * b} ${y + 6} ${32 * b} ${y + 10}L${4} ${y + 9}Q${22} ${y + 2} ${27 * b} ${y - 8}Q${24} ${y - 34} ${23} ${y - 62}Z`);
    p.ink(`M${25} ${y - 52 * n.len}Q${32 * b} ${y - 26} ${42 * b} ${y - 8}Q${49 * b} ${y + 3} ${39 * b} ${y + 8}Q${33 * b} ${y + 11} ${27 * b} ${y + 8}`, { w: 5.4, taper: [0.5, 0.25], chip: 0.04 });
    p.ink(`M${22 * b} ${y + 8}Q${16 * b} ${y + 4} ${11 * b} ${y + 8}`, { w: 4.6, chip: 0 });
    p.ink(`M${5 * b} ${y - 9}Q${-3 * b} ${y - 1} ${3 * b} ${y + 8}`, { w: 4.2, chip: 0 });
  }
}

// ---------- 嘴 ----------
// 主角版：所有嘴形左右对称（u=-1..1），侧转只让远侧窄一点，嘴心就在面部中线上。
function mouthSym(p, F, E) {
  const m = F.mouth, t = (F.mouthMap && F.mouthMap[E.mouth]) || E.mouth, W = m.w * ((t === 'laugh' && m.laugh) || 1), a = W * 0.52, b = W * 0.45, lip = m.lip, lw = m.lw || 5, col = m.plate || 'accent';
  const P = (u, v) => n1(u * (u < 0 ? a : b)) + ' ' + n1(v), D = (s) => s.replace(/\(([^,]+),([^)]+)\)/g, (_, u, v) => P(+u, +v));   // 'M(-1,0)Q(0,4) (1,0)'
  p.at(m.x, m.y - (t === 'laugh' ? 5 : 0), 0, 1, () => {
    const line = (d, w = lw) => p.ink(D(d), { w, taper: [0.24, 0.24], min: 0.3, nib: 0.1, chip: 0 });
    const ticks = (u, v, s = 5) => { for (const k of [-1, 1]) { const [x, y] = P(u * k, v).split(' ').map(Number); p.ink(`M${x} ${y - s}Q${x + k * 4} ${y} ${x + k} ${y + s}`, { w: 3, nib: 0.1, chip: 0 }); } };
    const under = (y, w = 1) => { p.fill('shade', D(`M(${-0.42 * w},${y})Q(0,${y + 7}) (${0.42 * w},${y})Q(0,${y + 2}) (${-0.42 * w},${y})Z`)); if (!lip) p.ink(D(`M(${-0.36 * w},${y + 1})Q(0,${y + 5}) (${0.36 * w},${y + 1})`), { w: 3.2, nib: 0.1, chip: 0 }); };
    const lips = (c, mid, h = 9.5) => { if (!lip) return; const k = lip / 0.7;   // c 嘴角高低，mid 唇缝中点
      p.fill(col, D(`M(-0.84,${c})Q(-0.5,${mid - 6 * k}) (-0.16,${mid - 7 * k})Q(0,${mid - 4 * k}) (0.16,${mid - 7 * k})Q(0.5,${mid - 6 * k}) (0.84,${c})Q(0,${mid + 3}) (-0.84,${c})Z`));
      p.fill(col, D(`M(-0.66,${(c + mid) / 2 + 1})Q(0,${mid + 3}) (0.66,${(c + mid) / 2 + 1})Q(0.3,${mid + h * k * 1.12}) (0,${mid + h * k})Q(-0.3,${mid + h * k * 1.12}) (-0.66,${(c + mid) / 2 + 1})Z`)); };
    const open = (d, teeth, tongue, low) => { d = D(d); p.cut('all', d); p.fill('key', d); p.clip(d, () => { if (teeth) p.cut('key', D(teeth)); if (tongue) { p.cut('key', tongue); p.fill(F.tongue || 'accent', tongue); } if (low) p.cut('key', D(low)); }); p.ink(d, { w: 4.4, nib: 0.1, chip: 0 }); };
    if (t === 'flat') { lips(1, 1); line('M(-1,0)R(-0.45,2) (0,1) (0.45,2) (1,0)'); under(17); }
    else if (t === 'line') { lips(1, 1, 8); line('M(-0.82,1)L(0.82,1)', lw * 1.05); under(15, 0.8); }
    else if (t === 'smile') { lips(-4, 3, 8); line('M(-1.06,-6)R(-0.55,1.5) (0,3.5) (0.55,1.5) (1.06,-6)'); if (!lip) ticks(1.12, -7); under(18); }
    else if (t === 'smirk') { lips(-2, 2.5, 8); line('M(-0.96,-1)R(-0.5,2.5) (0,3) (0.55,0) (1.08,-7)'); const [x, y] = P(1.12, -7).split(' ').map(Number); p.ink(`M${x} ${y - 5}Q${x + 4} ${y} ${x + 1} ${y + 5}`, { w: 3, chip: 0 }); under(18); }
    else if (t === 'frown') { lips(5, 0); line('M(-0.94,6)R(-0.45,0.5) (0,-1) (0.45,0.5) (0.94,6)'); under(16, 0.8); }
    else if (t === 'pout') { lips(3, 1, 9); line('M(-0.6,3)R(-0.25,0) (0,1.5) (0.25,0) (0.6,3)'); under(16, 0.6); }
    else if (t === 'wavy') { line('M(-1,2)R(-0.6,-2) (-0.2,2) (0.2,-2) (0.6,2) (1,-2)'); under(17); }
    else if (t === 'sigh') { open('M(-0.42,1)Q(0,-6) (0.42,1)Q(0.34,11) (0,11)Q(-0.34,11) (-0.42,1)Z'); under(20, 0.7); }
    else if (t === 'o') { open('O(0,-9) (0.42,-2) (0.4,13) (0,21) (-0.4,13) (-0.42,-2)', null, ell(0, 18, 11, 6)); under(29, 0.7); }
    else if (t === 'laugh') { open('M(-1.12,-10)R(-0.55,-4) (0,-3) (0.55,-4) (1.12,-10)R(0.96,12) (0.45,27) (0,30) (-0.45,27) (-0.96,12) (-1.12,-10)Z', 'M(-1.2,-14)L(1.2,-14) (1.05,1)Q(0,9) (-1.05,1)Z', ell(0, 30, 18, 11)); ticks(1.22, -11, 5.5); under(38); }
    else if (t === 'grin') { open('M(-1.08,-8)R(-0.5,-0.5) (0,1) (0.5,-0.5) (1.08,-8)R(0.78,9) (0.35,16) (0,17) (-0.35,16) (-0.78,9) (-1.08,-8)Z', 'M(-1.2,-14)L(1.2,-14) (1.1,9)Q(0,22) (-1.1,9)Z'); if (!lip) p.ink(D('M(-0.84,4)Q(0,11) (0.84,4)'), { w: 2.6, chip: 0 }); ticks(1.17, -9, 5); under(25); }
    else if (t === 'shout') { open('M(-0.92,5)R(-0.5,-5) (0,-8) (0.5,-5) (0.92,5)R(0.72,18) (0.3,22) (0,22) (-0.3,22) (-0.72,18) (-0.92,5)Z', 'M(-1.1,-12)L(1.1,-12) (1,1)Q(0,-2) (-1,1)Z', null, 'M(-1,26)L(1,26) (1,18)Q(0,14) (-1,18)Z'); under(30, 0.9); }
    else if (t === 'sob') { open('M(-0.84,9)R(-0.45,-2) (0,-4) (0.45,-2) (0.84,9)R(0.55,13) (0.25,12) (0,13) (-0.25,12) (-0.55,13) (-0.84,9)Z', 'M(-1,-12)L(1,-12) (1,3)Q(0,0) (-1,3)Z'); under(23, 0.8); }
  });
}
function mouth(p, F, E) {
  if (F.mouth.sym) return mouthSym(p, F, E);
  const m = F.mouth, W = m.w * ((E.mouth === 'laugh' && m.laugh) || 1), L = -W * 0.54, R = W * 0.42, lip = m.lip, t = (F.mouthMap && F.mouthMap[E.mouth]) || E.mouth;
  const lw = m.lw || 5;
  p.at(m.x, m.y, m.rot || 0, 1, () => {
    const lips = (up, mid, dn) => {   // 口红/唇色：上唇、下唇两小块
      if (!lip) return;
      const h = 7.5 * lip;
      p.fill(m.plate || 'accent', `M${L * 0.86} ${up[0]}Q${L * 0.4} ${mid - h * 1.1} ${-3} ${mid - h}Q${2} ${mid - h * 0.6} ${6} ${mid - h}Q${R * 0.6} ${mid - h * 0.9} ${R * 0.88} ${up[1]}Q${0} ${mid + 2} ${L * 0.86} ${up[0]}Z`);
      p.fill(m.plate || 'accent', `M${L * 0.7} ${up[0] * 0.8 + mid * 0.2 + 1}Q${0} ${mid + 4} ${R * 0.72} ${up[1] * 0.8 + mid * 0.2 + 1}Q${R * 0.4} ${mid + h * 1.7 + dn} ${2} ${mid + h * 1.75 + dn}Q${L * 0.45} ${mid + h * 1.6 + dn} ${L * 0.7} ${up[0] * 0.8 + mid * 0.2 + 1}Z`);
    };
    const gentle = (y, k = 1) => {   // 抿着笑：唇峰、下唇各一小片，嘴角只点一下
      p.fill(m.plate || 'accent', `M${L * 0.8} ${-3 * k}Q${L * 0.4} -5 -4 -4Q1 -1 6 -4Q${R * 0.5} -5 ${R * 0.84} ${-4 * k}Q${R * 0.4} 5 0 5Q${L * 0.4} 5 ${L * 0.8} ${-3 * k}Z`);
      p.fill(m.plate || 'accent', `M${L * 0.56} 3Q0 7 ${R * 0.6} 2Q${R * 0.4} ${y} 1 ${y}Q${L * 0.36} ${y} ${L * 0.56} 3Z`);
      line(`M${L * 1.02} ${-6 * k}R${L * 0.5} 2 0 4 ${R * 0.55} 2 ${R * 1.06} ${-7 * k}`); p.fill('shade', `M-8 ${y + 7}Q2 ${y + 12} 11 ${y + 6}Q2 ${y + 9} -8 ${y + 7}Z`);
    };
    const under = (y, w = 1) => { p.fill('shade', `M${-12 * w} ${y}Q${2} ${y + 7} ${14 * w} ${y - 1}Q${3} ${y + 2} ${-12 * w} ${y}Z`); if (!lip) p.ink(`M${-10 * w} ${y + 1}Q${1} ${y + 5} ${11 * w} ${y}`, { w: 3.4, chip: 0 }); };
    const line = (d, w = lw, o) => p.ink(d, { w, taper: [0.22, 0.26], min: 0.3, chip: 0, ...o });
    const tick = (x, y, s, a = 5) => p.ink(`M${x} ${y - a}Q${x + s * 4} ${y} ${x + s * 1} ${y + a}`, { w: 3.2, chip: 0 });
    const open = (d, teeth, tongue, bottom) => {
      p.cut('all', d); p.fill('key', d);
      p.clip(d, () => { if (teeth) p.cut('key', teeth); if (tongue) { p.cut('key', tongue); p.fill(F.tongue || 'accent', tongue); } if (bottom) p.cut('key', bottom); });
      p.ink(d, { w: 4.4, chip: 0 });
    };
    if (t === 'flat') { lips([1, 0], 1, 0); line(`M${L} 1R${L * 0.4} 2.5 0 1 ${R * 0.55} 2.5 ${R} -1`); under(17); }
    else if (t === 'line') { lips([1, 1], 1, -1); line(`M${L * 0.8} 1L${R * 0.85} 1`, lw * 1.05); under(15, 0.8); }
    else if (t === 'smile' && m.gentle) gentle(12 * m.gentle, m.curve || 1);
    else if (t === 'smile') { lips([-5, -6], 3, 0); line(`M${L * 1.1} -6R${L * 0.55} 2 0 4.5 ${R * 0.6} 2 ${R * 1.12} -7`); tick(L * 1.14, -7, -1); tick(R * 1.18, -8, 1, 4); under(19); }
    else if (t === 'frown') { lips([6, 5], 1, 0); line(`M${L * 0.92} 7R${L * 0.4} 1 0 -1 ${R * 0.55} 1 ${R * 0.95} 6`); under(16, 0.8); }
    else if (t === 'smirk') { lips([1, -7], 2, 0); line(`M${L * 0.8} 2R${L * 0.3} 4 0 3 ${R * 0.7} -3 ${R * 1.35} -12`); p.ink(`M${R * 1.36} -20Q${R * 1.6} -12 ${R * 1.36} -5`, { w: 3.6, chip: 0 }); under(18); }
    else if (t === 'pout') { lips([3, 2], 1, 1); line(`M${L * 0.6} 4R${L * 0.25} 0 0 2 ${R * 0.3} 0 ${R * 0.62} 3`); under(16, 0.6); }
    else if (t === 'wavy') { line(`M${L} 3R${L * 0.6} -3 ${L * 0.2} 3 ${R * 0.2} -3 ${R * 0.6} 3 ${R} -2`); under(17); }
    else if (t === 'sigh') { open(`M${L * 0.42} 1Q0 -6 ${R * 0.5} 0Q${R * 0.3} 11 0 11Q${L * 0.36} 10 ${L * 0.42} 1Z`); under(21, 0.7); }
    else if (t === 'o') { open(`O0 -9 ${R * 0.52} -3 ${R * 0.5} 13 1 21 ${L * 0.42} 13 ${L * 0.45} -2`, null, ell(1, 18, 11, 6)); under(30, 0.7); }
    else if (t === 'laugh') {
      open(`M${L * 1.16} -9R${L * 0.5} -4 2 -3 ${R * 0.6} -5 ${R * 1.2} -11R${R * 1.02} 14 ${R * 0.35} 28 ${-2} 30 ${L * 0.62} 24 ${L * 1.16} -9Z`,
        `M${L * 1.2} -14L${R * 1.24} -14 ${R * 1.1} 1Q0 9 ${L * 1.06} 3Z`, ell(0, 29, 19, 11));
      tick(L * 1.24, -10, -1, 6); tick(R * 1.32, -12, 1, 5); under(39);
    } else if (t === 'grin') {
      open(`M${L * 1.1} -7R${L * 0.5} 0 0 1 ${R * 0.6} -1 ${R * 1.15} -9R${R * 0.9} 8 ${R * 0.3} 16 -2 17 ${L * 0.6} 13 ${L * 1.1} -7Z`, `M${L * 1.2} -14L${R * 1.24} -14 ${R * 1.1} 9Q0 20 ${L * 1.0} 10Z`);
      if (!m.gentle) p.ink(`M${L * 0.9} 5Q0 11 ${R * 0.95} 3`, { w: 2.6, chip: 0 }); tick(L * 1.18, -8, -1, 6); tick(R * 1.26, -10, 1, 5); under(26);
    } else if (t === 'shout') {
      open(`M${L * 0.86} 6R${L * 0.5} -5 0 -8 ${R * 0.6} -6 ${R * 0.98} 3R${R * 0.86} 17 ${R * 0.3} 22 0 22 ${L * 0.6} 20 ${L * 0.86} 6Z`, `M${L} -12L${R * 1.2} -12 ${R} 0Q0 -2 ${L} 3Z`, null, `M${L} 26L${R} 26 ${R} 17Q0 14 ${L} 19Z`);
      under(31, 0.9);
    } else if (t === 'sob') {
      open(`M${L * 0.8} 10R${L * 0.5} -1 ${L * 0.1} -4 ${R * 0.4} -4 ${R * 0.9} 8R${R * 0.7} 15 ${R * 0.3} 12 0 14 ${L * 0.5} 13 ${L * 0.8} 10Z`, `M${L} -12L${R * 1.2} -12 ${R} 2Q0 0 ${L} 5Z`); under(24, 0.8);
    }
  });
}

// ---------- 组合 ----------
export function face(p, F0, E, extra = {}) {
  const F = { ...FACE_DEF, ...F0 }; for (const k of ['eye', 'brow', 'nose', 'mouth']) F[k] = { ...FACE_DEF[k], ...(F0[k] || {}) };
  if (F.expr && F.expr[E.id]) E = { ...E, ...F.expr[E.id] };
  p.part(F.contour, { fill: F.skin || ['skin'], ink: F.cw || 6.5, line: { nib: 0.4 } });
  p.clip(F.contour, () => { if (F.shade) p.fill('shade', F.shade); if (F.under) F.under(p, E); });
  // 脸颊颜色：平涂小圆 or 排线
  const [nx, ny] = F.eye.near, [fx] = F.eye.far;
  const cy = F.cheekY || 0;
  const far = F.mid != null ? { x: fx + 7, r: 17, b: 0.8, n: 5 } : { x: fx + 14, r: 13, b: 0.62, n: 4 };   // 远侧腮红：主角离中线的距离按侧转比例收
  if (F.cheekTone) { p.fill(F.cheek, ell(nx - 10, 50 + cy, 21, 12, 0.1), 0.34 * F.cheekTone); p.fill(F.cheek, ell(far.x, (F.mid != null ? 50 : 47) + cy, far.r, 11, 0.1), 0.34 * F.cheekTone); }
  if (E.blush) for (const [x, w, n] of [[nx - 8, 1, 6], [F.mid != null ? far.x : fx + 12, far.b, far.n]]) { p.fill(F.cheek, ell(x, 48 + cy, 27 * w, 13), 0.42 * E.blush); for (let i = 0; i < n; i++) { const a = x + (i - (n - 1) / 2) * 9 * (w < 1 ? 0.85 : 1); p.ink(`M${a + 5} ${38 + cy}L${a - 5} ${57 + cy}`, { w: 3, plate: F.cheek, chip: 0 }); } }
  F.nose.x ? p.at(F.nose.x, 0, 0, 1, () => nose(p, F, E)) : nose(p, F, E);
  mouth(p, F, E);
  eye(p, F, E, -1); eye(p, F, E, 1);
  brow(p, F, E, -1); brow(p, F, E, 1);
  if (F.marks) F.marks(p, E);
  if (E.tear) {
    const drop = (x, y, k) => { const d = `M${x} ${y - 17 * k}R${x + 8 * k} ${y} ${x + 6 * k} ${y + 9 * k} ${x} ${y + 12 * k} ${x - 6 * k} ${y + 9 * k} ${x - 8 * k} ${y} ${x} ${y - 17 * k}Z`; p.cut('all', d); p.fill('shade', d, 0.12); p.ink(d, { w: 3, chip: 0 }); };
    drop(nx - 16, 34, 1.05); if (!F.oneTear) drop(nx - 23, 76, 1.35); drop(fx + 12, 32, 0.9); if (E.tear > 1) drop(fx + 17, 70, 1.1);
  }
  if (E.sweat) { const x = F.sweatAt ? F.sweatAt[0] : -86, y = F.sweatAt ? F.sweatAt[1] : -58, d = `M${x} ${y - 20}R${x + 11} ${y + 3} ${x} ${y + 13} ${x - 11} ${y + 3} ${x} ${y - 20}Z`; p.part(d, { ink: 3.6, margin: 0 }); p.ink(`M${x - 4} ${y + 2}Q${x - 3} ${y + 7} ${x + 2} ${y + 8}`, { w: 2.4, chip: 0 }); }
}
