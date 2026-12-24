// 角色搭建器：骨架、自动蒙皮、AO 烘焙、以及"成衣库"（头、头发、手、鞋、衣裤……）
// 坐标：成人统一尺寸建模，脚底 y=0，面朝 +Z，角色左手 = +X。绑定姿势是 A-pose。
import * as S from './sdf.js';
import { meshSDF, grad } from './mesh.js';
const { sin, cos, abs, max, min, sqrt, atan2, exp, hypot, PI } = Math;
const { D2R, clamp, mix, smooth, add3, sub3, mul3, lerp3, nrm, cross } = S;

export const hex = h => { h = parseInt(h.slice(1), 16); return [(h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]; };
export const lerpC = (a, b, t) => { a = typeof a === 'string' ? hex(a) : a; b = typeof b === 'string' ? hex(b) : b; return lerp3(a, b, clamp(t, 0, 1)); };
export const PAT = { plain: 0, tiedye: 1, knit: 2, denim: 3, plaid: 4, embroid: 5, floral: 6, stone: 7, fur: 8, straw: 9, umbrella: 10, stripe: 11, wood: 12, linen: 13, dots: 14, hair: 15 };

export class Char {
  constructor(id, o = {}) {
    this.id = id; this.lod = o.lod || 1; this.maxTris = o.maxTris; this.parts = []; this.bones = []; this.bi = {}; this.mats = []; this.meta = { id, scale: o.scale || 1, style: o.style || {}, face: null, variants: o.variants || {} };
    // 身材
    this.D = { hipY: .47, hipX: .062, knee: .265, ankle: .07, pelvis: .51, spine: .59, chest: .70, shY: .845, shX: .122, neck: .893, head: .922, armU: .150, armF: .135, armA: 38, hs: .205, fat: 1, belly: 0, wide: 1, armR: 1, ...(o.body || {}) };
    const D = this.D; D.hc = [0, D.head + D.hs * .97, .012];
    if (!o.noRig) this.humanRig();
  }
  bone(name, parent, pos, o = {}) {
    this.bi[name] = this.bones.length;
    this.bones.push({ name, parent: parent ? this.bi[parent] : -1, pos, cap: o.cap || [pos, pos, o.r || .02], dyn: o.dyn, tail: o.tail, prop: o.prop });
    if (parent && this.bi[parent] === undefined) throw Error(name + ' 缺父骨 ' + parent);
    return name;
  }
  /** 弹簧骨：tail 为末端（绝对坐标） */
  spring(name, parent, pos, tail, o = {}) {
    return this.bone(name, parent, pos, { cap: [pos, tail, o.r || .02], tail, dyn: { stiff: 1, drag: .4, grav: .3, wind: 1, max: 60, ...o } });
  }
  humanRig() {
    const D = this.D, a = D.armA * D2R;
    this.bone('hips', null, [0, D.pelvis, 0], { cap: [[0, D.pelvis - .02, 0], [0, D.pelvis + .02, 0], .085] });
    this.bone('spine', 'hips', [0, D.spine, 0], { cap: [[0, D.spine, 0], [0, D.chest - .03, 0], .085] });
    this.bone('chest', 'spine', [0, D.chest, 0], { cap: [[0, D.chest + .02, 0], [0, D.shY, 0], .085] });
    this.bone('neck', 'chest', [0, D.neck, 0], { cap: [[0, D.neck, 0], [0, D.head, 0], .04] });
    this.bone('head', 'neck', [0, D.head, 0], { cap: [D.hc, D.hc, D.hs * .95] });
    this.J = {};
    for (const [s, m] of [['L', 1], ['R', -1]]) {
      const sh = [m * D.shX, D.shY, 0], el = add3(sh, [m * sin(a) * D.armU, -cos(a) * D.armU, 0]), wr = add3(el, [m * sin(a) * D.armF, -cos(a) * D.armF, 0]), dir = [m * sin(a), -cos(a), 0];
      const fi = add3(wr, mul3(dir, .052)), ft = add3(wr, mul3(dir, .1));
      this.J['sh' + s] = sh; this.J['el' + s] = el; this.J['wr' + s] = wr; this.J['dir' + s] = dir;
      this.bone('arm' + s, 'chest', sh, { cap: [add3(sh, mul3(dir, .02)), el, .036] });
      this.bone('fore' + s, 'arm' + s, el, { cap: [el, wr, .034] });
      this.bone('hand' + s, 'fore' + s, wr, { cap: [add3(wr, mul3(dir, .01)), fi, .03] });
      this.bone('fing' + s, 'hand' + s, fi, { cap: [fi, ft, .025] });
      const h = [m * D.hipX, D.hipY, 0], k = [m * D.hipX, D.knee, .004], an = [m * D.hipX, D.ankle, -.012];
      this.bone('thigh' + s, 'hips', h, { cap: [h, k, .05] });
      this.bone('shin' + s, 'thigh' + s, k, { cap: [k, an, .04] });
      this.bone('foot' + s, 'shin' + s, an, { cap: [an, [m * D.hipX, .03, .06], .035] });
    }
  }
  mat(name, o = {}) { // {pat, b:色B, c:色C, rough, rim, sheen, sc, a:染色}
    let i = this.mats.findIndex(m => m.name === name); if (i >= 0) return i;
    this.mats.push({ name, pat: PAT[o.pat || 'plain'], b: hex(o.b || '#ffffff'), c: hex(o.c || '#000000'), a: hex(o.a || '#ffffff'), rough: o.rough ?? .8, rim: o.rim ?? .5, spec: o.spec ?? .3, sc: o.sc ?? 1, sss: o.sss ?? 0, ...(o.trans ? { trans: o.trans } : {}) });
    return this.mats.length - 1;
  }
  /** p:{name,f,color|colorFn,mat,bones,cell,tris,tag,w:自定义权重fn,rigid:骨名} 或 {mesh:{V,N,F}} */
  part(p) { p.k = p.k || .016; this.parts.push(p); return p; }
  autoW(p, v) {
    if (p.rigid) return [[this.bi[p.rigid], 1]];
    if (p.w) { const r = p.w(v, this.bi); if (r) return r; }
    const L = []; let dm = 1e9;
    for (const n of p.bones) { const b = this.bones[this.bi[n]]; if (!b) throw Error(p.name + ' 无骨 ' + n); const [a, e, r] = b.cap, d = sub3(e, a), q = sub3(v, a), t = clamp((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 + 1e-9), 0, 1); const x = hypot(...sub3(q, mul3(d, t))) - r; L.push([this.bi[n], x]); dm = min(dm, x); }
    for (const l of L) l[1] = exp(-(l[1] - dm) / p.k);
    return L;
  }
  build(log = true) {
    const out = [], all = this.parts;
    if (this.maxTris) { const fx = (this.facePatch ? this.facePatch.F.length / 3 : 0) + all.reduce((a, p) => a + (p.mesh ? p.mesh.F.length / 3 : 0), 0), sum = all.reduce((a, p) => a + (p.mesh ? 0 : (p.tris || 600) * (p.skin ? .75 : 1)), 0); this.lod = min(1, (this.maxTris - fx) / sum); }
    for (const p of all) {
      if (p.mesh) { p.m = p.mesh; if (!p.f) p.f = () => 9; continue; }
      p.m = meshSDF(p.f, { cell: p.cell || .009, tris: Math.round((p.tris || 600) * this.lod), eps: p.eps });
      fixWinding(p.m); if (p.skin) keepSkin(p.m, p.skin, p.skinCut);
    }
    const inB = (f, v, r) => { const b = f.bb; return !b || (v[0] > b[0] - r && v[1] > b[1] - r && v[2] > b[2] - r && v[0] < b[3] + r && v[1] < b[4] + r && v[2] < b[5] + r); };
    for (const p of all) {
      const { V, N, F } = p.m, n = V.length / 3, C = new Float32Array(n * 4), W = [];
      const occ = all.filter(q => q.f && q.m !== undefined && !q.noAO && (!q.tag || q.tag === p.tag) && !(p.noAOin));
      for (let i = 0; i < n; i++) {
        const v = [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]], nn = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]];
        let col = p.mesh?.C ? p.mesh.C[i] : p.colorFn ? p.colorFn(v, nn) : p.color; if (typeof col === 'string') col = hex(col);
        let ao = 1;
        if (!p.noAOin) {
          let o = 0, ws = 0; const near = occ.filter(q => inB(q.f, v, .17));
          for (const [dir, dw] of [[nn, 1], [nrm([nn[0], nn[1] + .9, nn[2]]), .8]]) for (const h of [.01, .025, .05, .09, .15]) {
            const x = v[0] + dir[0] * h, y = v[1] + dir[1] * h, z = v[2] + dir[2] * h; let d = h;
            for (const q of near) { const e = q.f(x, y, z); if (e < d) d = e; } const w = dw * (1 - h * 3); o += w * clamp((h - max(d, -h * .3)) / h, 0, 1); ws += w;
          }
          ao = 1 - .92 * (o / ws); ao = ao * ao * .35 + ao * .65;
        }
        C[i * 4] = clamp(col[0], 0, 1); C[i * 4 + 1] = clamp(col[1], 0, 1); C[i * 4 + 2] = clamp(col[2], 0, 1); C[i * 4 + 3] = clamp(ao, 0, 1);
        let w = this.autoW(p, v).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = w.reduce((a, b) => a + b[1], 0); w = w.map(([b, x]) => [b, x / s]).filter(x => x[1] > .012); W.push(w);
      }
      out.push({ p, V, N, F, C, W });
      if (log) console.log('  ', (p.name || '?').padEnd(14), String(F.length / 3).padStart(5), 'tris', p.tag ? '[' + p.tag + ']' : '');
    }
    return out;
  }
}
/** 只保留贴着外轮廓 f0 的三角形：薄布料变成单层双面（省一半面，也不会内外穿插） */
function keepSkin(m, f0, cut) {
  const { V, N, F } = m, ok = i => { const x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2]; return abs(f0(x, y, z)) < .0042; }, F2 = [];
  for (let i = 0; i < F.length; i += 3) { const a = F[i], b = F[i + 1], c = F[i + 2]; const ny = (N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1]) / 3; if (ok(a) && ok(b) && ok(c) && abs(ny) < .8 && !(cut && cut((V[a * 3] + V[b * 3] + V[c * 3]) / 3, (V[a * 3 + 1] + V[b * 3 + 1] + V[c * 3 + 1]) / 3, (V[a * 3 + 2] + V[b * 3 + 2] + V[c * 3 + 2]) / 3) < -.004)) F2.push(a, b, c); }
  const map = new Map(), V2 = [], N2 = []; m.F = Int32Array.from(F2, v => { if (!map.has(v)) { map.set(v, map.size); for (let k = 0; k < 3; k++) { V2.push(V[v * 3 + k]); N2.push(f0 ? 0 : 0); } } return map.get(v); }); m.V = Float64Array.from(V2); m.N = new Float32Array(V2.length);
  for (let i = 0; i < V2.length / 3; i++) { const g = grad(f0, V2[i * 3], V2[i * 3 + 1], V2[i * 3 + 2], .004); m.N[i * 3] = g[0]; m.N[i * 3 + 1] = g[1]; m.N[i * 3 + 2] = g[2]; }
}
function fixWinding(m) {
  const { V, N, F } = m; let s = 0;
  for (let i = 0; i < F.length; i += 3) { const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3; const n = cross([V[b] - V[a], V[b + 1] - V[a + 1], V[b + 2] - V[a + 2]], [V[c] - V[a], V[c + 1] - V[a + 1], V[c + 2] - V[a + 2]]); s += Math.sign(n[0] * N[a] + n[1] * N[a + 1] + n[2] * N[a + 2]); }
  if (s < 0) for (let i = 0; i < F.length; i += 3) [F[i + 1], F[i + 2]] = [F[i + 2], F[i + 1]];
}

// ───────────────────────── 头 ─────────────────────────
/** 头部 SDF 与发型工具；o:{jaw,chin,cheek,nose,ear,flat} */
export function makeHead(c, o = {}) {
  const D = c.D, R = D.hs, C = D.hc, u = (x, y, z) => [C[0] + x * R, C[1] + y * R, C[2] + z * R], r = (...a) => a.map(x => x * R);
  const jaw = o.jaw ?? 1, cheek = o.cheek ?? 1, chin = o.chin ?? 1;
  const base = S.sU(.34 * R, S.ellipsoid(u(0, .14, -.06), r(.96, .90, .95)), S.ellipsoid(u(0, -.2, .1), r(.83 * jaw, .66, .80)), S.sU(.2 * R, S.ellipsoid(u(.4 * jaw, -.36, .38), r(.34 * cheek, .32 * cheek, .36)), S.ellipsoid(u(-.4 * jaw, -.36, .38), r(.34 * cheek, .32 * cheek, .36))), S.ellipsoid(u(0, -.62 * chin, .40), r(.3 * jaw, .22, .30)));
  const nz = o.nose ?? 1;
  const nose = S.sU(.05 * R, S.ellipsoid(u(0, -.235, .90), r(.095 * nz, .075 * nz, .095 * nz)));
  const face = S.sU(.14 * R, base, nose);
  const ear = m => S.sSub(.05 * R, S.place(S.ellipsoid([0, 0, 0], r(.085, .2, .14)), u(m * .95, -.10, -.06), [0, m * 22, m * -8], o.ear ?? 1), S.place(S.ellipsoid([0, 0, 0], r(.07, .12, .08)), u(m * 1.03, -.09, -.02), [0, m * 25, m * -8], o.ear ?? 1));
  const dirOf = (az, el) => { az *= D2R; el *= D2R; return [sin(az) * cos(el), sin(el), cos(az) * cos(el)]; };
  /** 某方向头皮半径 */
  const rad = (d, f = base) => { let t = R * 1.25; for (let i = 0; i < 24; i++) { const e = f(C[0] + d[0] * t, C[1] + d[1] * t, C[2] + d[2] * t); t -= e * .8; if (abs(e) < 1e-5) break; } return t; };
  /** 头皮上的点：方位角 az（0 前，+ 左），仰角 el，off = 离头皮（R 单位） */
  const at = (az, el, off = 0) => { const d = dirOf(az, el), t = rad(d) + off * R; return add3(C, mul3(d, t)); };
  const inv = (x, y, z) => { x -= C[0]; y -= C[1]; z -= C[2]; const h = sqrt(x * x + z * z); return [atan2(x, z) / D2R, atan2(y, h) / D2R]; };
  /** 发束。pts: [az,el,off] 或 {u:[x,y,z]}；w/t 为 R 单位峰值；prof 覆盖轮廓 */
  const lock = (pts, w = .2, t = .08, { pw = [.5, 1, .95, .6, .05], pt = [.7, 1, 1, .7, .1], sub = 4 } = {}) => {
    const n = pts.length, pr = (P, i) => { const x = i / (n - 1) * (P.length - 1), k = min(Math.floor(x), P.length - 2); return mix(P[k], P[k + 1], x - k); };
    return S.sweep(pts.map((q, i) => { let p, nn; if (Array.isArray(q)) { p = at(q[0], q[1], max(q[2], (o.crown ?? .14) * smooth(56, 78, q[1]))); nn = dirOf(q[0], q[1]); } else { p = u(...q.u); nn = q.n || nrm([p[0] - C[0], (p[1] - C[1]) * .2, p[2] - C[2]]); } return { p, n: nn, w: pr(pw, i) * w * R, t: pr(pt, i) * t * R }; }), { sub });
  };
  /** 发根底盖：hairline=[[|az|,el],...] */
  const cap = (line, th = .05, { asym } = {}) => { const L = az => { const a = abs(az); let i = 0; while (i < line.length - 2 && a > line[i + 1][0]) i++; const [a0, e0] = line[i], [a1, e1] = line[i + 1]; const t = clamp((a - a0) / (a1 - a0), 0, 1); return mix(e0, e1, t * t * (3 - 2 * t)); };
    const g = S.grow(base, th * R); return S.fn((x, y, z) => { const d = g(x, y, z); if (d > .05) return d; const [az, el] = inv(x, y, z); const e = (L(az) - el) * D2R * R * .8; const k = .03 * R, h = max(k - abs(d - e), 0) / k; return max(d, e) + h * h * k * .25; }, g.bb); };
  return { base, face, ear, at, u, r, R, C, dirOf, rad, lock, cap, inv, o };
}
/** 输出头部皮肤 + 耳朵 + 脖子 + 脸贴片 */
export function addHead(c, H, { skin, neckR = .036, ear = true, faceO = {}, extra, tris = 760 }) {
  const D = c.D, sk = hex(skin), warm = lerpC(sk, '#e8806a', .35), C = H.C, R = H.R;
  const f = S.sU(.02, S.sU(.02 * R, H.face, ear ? H.ear(1) : null, ear ? H.ear(-1) : null), S.capsule([0, D.neck - .05, -.004], [0, D.head + .05, .002], neckR * 1.12, neckR));
  c.part({ name: 'head', f, mat: c.mat('skin', { rough: .62, rim: .7, sss: 1 }), cell: .0085, tris, k: .02, w: v => { const t = smooth(D.neck - .01, D.head + .02, v[1]); return v[1] > D.head + .02 ? [[c.bi.head, 1]] : [[c.bi.head, t], [c.bi.neck, 1 - t]]; },
    colorFn: v => { const [az, el] = H.inv(...v); let t = 0; if (abs(az) > 78 && abs(az) < 118 && abs(el) < 24) t = .5; const nd = hypot((v[0] - C[0]) / R / .13, (v[1] - C[1]) / R / .11 + 2.05, 0); if (v[2] > C[2] + .85 * R) t = max(t, .35 * (1 - clamp(nd, 0, 1))); return lerp3(sk, warm, t); } });
  // 脸贴片：UV 线性对应 az/el
  const AZ = 66, E0 = -60, E1 = 34, nx = c.maxTris < 8000 ? 12 : 20, ny = c.maxTris < 8000 ? 9 : 16, V = [], N = [], UV = [], F = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const az = mix(-AZ, AZ, i / nx), el = mix(E0, E1, j / ny), d = H.dirOf(az, el), t = H.rad(d, H.face), p = add3(C, mul3(d, t)), g = grad(H.face, ...p, .004); V.push(...add3(p, mul3([g[0], g[1], g[2]], .0016))); N.push(g[0], g[1], g[2]); UV.push(i / nx, j / ny); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; F.push(a, b, e, a, e, d); }
  c.meta.face = { AZ, E0, E1, skin, ...faceO }; c.facePatch = { V, N, UV, F };
}
export function addHair(c, H, locks, { color, tip, capLine, capTh = .05, k = .05, cell = .0085, tris = 2600, bones = [], extra = [], mat = {}, capF, colorFn, name = 'hair', tag, w, kw = .02, low }) {
  const crown = capLine && !low ? [S.ellipsoid(H.u(0, .86, -.12), H.r(.56, .27, .56))] : []; // 发旋补平
  const f = S.sU(k * H.R, ...crown, ...(capLine ? [H.cap(capLine, capTh)] : []), ...(capF ? [capF] : []), ...locks, ...extra), a = hex(color), b = hex(tip || color);
  c.part({ name, tag, f, mat: c.mat('hair', { rough: .5, rim: .9, pat: 'hair', spec: .5, ...mat }), cell, tris, bones: ['head', ...bones], w, k: kw, colorFn: colorFn || (v => lerp3(a, b, smooth(H.C[1] + H.R * .5, H.C[1] - H.R * .9, v[1]))) });
  return f;
}
// ───────────────────────── 手脚 ─────────────────────────
export function hands(c, { skin, tipColor, scale = 1.22, tris = 330 }) {
  const D = c.D, J = c.J;
  for (const [s, m] of [['L', 1], ['R', -1]]) {
    const fg = [-.0195, -.0065, .0065, .0190].map((z, i) => S.sU(.004, S.capsule([0, -.042, z], [-.006, -.066 - [0, .004, .004, 0][i], z * 1.05], .0098, .0092), S.capsule([-.006, -.064, z * 1.05], [-.014, -.080 - [-.005, .003, .004, 0][i], z], .0092, .008)));
    let h = S.sU(.012, S.ellipsoid([0, -.028, 0], [.0175, .031, .0275]), S.sU(.0035, ...fg), S.sU(.006, S.capsule([-.004, -.012, .018], [-.007, -.034, .036], .0115, .0098), S.capsule([-.007, -.034, .036], [-.012, -.052, .038], .0098, .008)), S.capsule([0, .015, 0], [0, -.01, 0], .021, .02));
    if (m < 0) h = S.flipX(h);
    const f = S.place(h, J['wr' + s], [0, 0, m * D.armA], scale), sk = hex(skin), tp = tipColor ? hex(tipColor) : lerpC(sk, '#e8806a', .22);
    c.part({ name: 'hand' + s, f, mat: c.mat('skin'), cell: .0052, tris, bones: ['fore' + s, 'hand' + s, 'fing' + s], k: .006, colorFn: v => { const t = (v[0] - J['wr' + s][0]) * J['dir' + s][0] + (v[1] - J['wr' + s][1]) * J['dir' + s][1]; return lerp3(sk, tp, tipColor ? smooth(.035, .06, t) * .95 : smooth(.03, .09, t)); } });
  }
}
/** 裸臂 / 前臂皮肤 */
export function bareArms(c, { skin, from = 0, r = .031, tris = 160 }) {
  for (const s of ['L', 'R']) { const a = lerp3(c.J['sh' + s], c.J['el' + s], from), f = S.sU(.01, S.capsule(a, c.J['el' + s], r * 1.08, r), S.capsule(c.J['el' + s], c.J['wr' + s], r, r * .8)); c.part({ name: 'arm' + s, f, color: skin, mat: c.mat('skin'), cell: .008, tris, bones: ['chest', 'arm' + s, 'fore' + s, 'hand' + s], k: .012 }); }
}
export function bareLegs(c, { skin, r = .036, tris = 200, top = .4 }) {
  const D = c.D; for (const [s, m] of [['L', 1], ['R', -1]]) c.part({ name: 'leg' + s, f: S.sU(.01, S.capsule([m * D.hipX, D.hipY * top + .1, 0], [m * D.hipX, D.knee, .003], r * 1.15, r), S.capsule([m * D.hipX, D.knee, .003], [m * D.hipX, D.ankle, -.012], r * 1.05, r * .72)), color: skin, mat: c.mat('skin'), cell: .008, tris, bones: ['thigh' + s, 'shin' + s, 'foot' + s], k: .014 });
}
/** 鞋。kind: sneaker|cloth|boot|sandal|slipper|leather */
export function shoes(c, { kind = 'sneaker', color = '#ddd', sole = '#f3efe6', accent = '#888', w = 1, l = 1, tris = 330 }) {
  const D = c.D; for (const [s, m] of [['L', 1], ['R', -1]]) {
    const X = m * D.hipX, foot = ['foot' + s, 'shin' + s], toe = m * .004;
    const soleF = (h, g = 0) => S.disp(S.loft([[0, .040 * w + g, .074 * l + g, X + toe, .022], [h * .5, .042 * w + g, .077 * l + g, X + toe, .022], [h, .040 * w + g, .075 * l + g, X + toe, .022]], .006), (x, y, z) => (z < .02 ? abs(x - X) * .10 * smooth(.02, -.03, z) : 0));
    const hS = kind === 'boot' ? .026 : kind === 'cloth' || kind === 'sandal' || kind === 'slipper' ? .013 : .021;
    c.part({ name: 'sole' + s, f: soleF(hS), color: sole, mat: c.mat('sole', { rough: .85, rim: .3 }), cell: .008, tris: 90, bones: foot, rigid: 'foot' + s });
    let up;
    const toeE = S.ellipsoid([X + toe, hS + .008, .050 * l], [.0395 * w, .034, .046 * l]), mid = S.ellipsoid([X, hS + .018, .012], [.037 * w, .043, .052]), heel = S.ellipsoid([X, hS + .02, -.018], [.036 * w, .046, .037]);
    if (kind === 'boot') up = S.sU(.02, toeE, mid, heel, S.loft([[hS + .02, .037, .038, X, -.012], [.10, .037, .038, X, -.012], [.135, .041, .041, X, -.012]], .01));
    else if (kind === 'cloth') up = S.sSub(.012, S.sU(.018, S.ellipsoid([X + toe, hS + .004, .050 * l], [.038 * w, .026, .045 * l]), heel, mid), S.ellipsoid([X, hS + .058, .004], [.026, .036, .040]));
    else if (kind === 'sandal') up = S.sU(.004, S.sweep([[-1, 0], [-.7, .8], [0, 1.1], [.7, .8], [1, 0]].map(([a, b]) => ({ p: [X + a * .036, hS + b * .032, .045], n: [a, b + .2, 0], w: .014, t: .005 }))), S.sweep([[-1, 0], [-.7, .9], [0, 1.35], [.7, .9], [1, 0]].map(([a, b]) => ({ p: [X + a * .033, hS + b * .036, -.002], n: [a, b + .2, 0], w: .010, t: .005 }))));
    else if (kind === 'slipper') up = S.sSub(.01, S.sU(.02, S.ellipsoid([X + toe, hS + .006, .046 * l], [.041 * w, .034, .048 * l])), S.half(0, 0, -1, -.012 + .0));
    else up = S.sSub(.01, S.sU(.018, toeE, mid, heel, S.ellipsoid([X, hS + .052, .008], [.030, .022, .034])), S.ellipsoid([X, hS + .082, -.012], [.026, .026, .030]));
    const a = hex(color), b = hex(accent);
    c.part({ name: 'shoe' + s, f: up, mat: c.mat('shoe', { rough: kind === 'leather' ? .4 : .75 }), cell: .0075, tris, bones: foot, rigid: kind === 'boot' ? undefined : 'foot' + s, k: .012,
      colorFn: v => { if (kind === 'sneaker') { const lace = v[2] > .018 && v[2] < .06 && abs(v[0] - X) < .017 && v[1] > hS + .03; if (lace) return b; if (v[2] > .074 * l && v[1] < hS + .024) return hex(sole); } if (kind === 'cloth') { const q = hypot((v[0] - X - toe) / .022, (v[2] - .062) / .022); if (q < .8) return b; } return a; } });
    if (kind === 'sandal' || kind === 'slipper') { const fs = S.sU(.014, S.ellipsoid([X + toe, hS + .012, .042 * l], [.034, .018, .042 * l]), S.ellipsoid([X, hS + .02, -.012], [.029, .030, .036])); c.part({ name: 'bare' + s, f: fs, color: c.meta.face?.skin || '#e8b890', mat: c.mat('skin'), cell: .008, tris: 180, rigid: 'foot' + s }); }
  }
}
// ───────────────────────── 衣物 ─────────────────────────
/** 躯干体（衣服的基准曲面） */
export function torsoSDF(c, { g = 0, bust = 0 } = {}) {
  const D = c.D, F = D.fat, W = D.wide, b = D.belly, P = D.pelvis;
  const L = S.loft([[P - .06, .094 * F + g, .080 * F + g, 0, -.002], [P, .102 * F + g, .083 * F + b * .5 + g, 0, b * .4], [D.spine, .098 * F + g, .078 * F + b + g, 0, b * .8], [D.chest, .105 * W * mix(1, F, .6) + g, .079 * mix(1, F, .6) + b * .4 + g, 0, b * .3], [D.chest + .08, .112 * W + g, .079 + g, 0, 0], [D.shY, .092 * W + g, .068 + g, 0, -.004], [D.neck - .015, .050 + g, .050 + g, 0, -.006]], .02);
  const sh = S.capsule([-D.shX * .82, D.shY - .012, -.004], [D.shX * .82, D.shY - .012, -.004], .044 * W + g);
  return S.sU(.05, L, sh, ...(bust ? [S.ellipsoid([.042, D.chest + .06, .055], [.042, .04, .035 * bust]), S.ellipsoid([-.042, D.chest + .06, .055], [.042, .04, .035 * bust])] : []));
}
/** 袖子。len 0..2（1=肘，2=腕），r 根部/末端半径，bell 喇叭 */
export function sleeve(c, s, { len = 2, r0 = .045, r1 = .038, r2 = .034, fold = .0035, open = true, bell } = {}) {
  const D = c.D, J = c.J, a = J['sh' + s], b = J['el' + s], w = J['wr' + s], d = J['dir' + s], k = D.armR;
  const end = len <= 1 ? lerp3(a, b, len) : lerp3(b, w, len - 1), re = len <= 1 ? r1 : r2; let f;
  const n = [d[1], -d[0], 0], ds = v => (v[0] - a[0]) * d[0] + (v[1] - a[1]) * d[1], T = hypot(...sub3(end, a));
  f = len <= 1 ? S.capsule(a, end, r0 * k, r1 * k) : S.sU(.02, S.capsule(a, b, r0 * k, r1 * k), S.capsule(b, end, r1 * k, r2 * k));
  if (bell) f = S.sU(.02, f, S.capsule(lerp3(b, w, .2), add3(end, [0, bell * -.3, 0]), r1, r2 + bell));
  // 袖褶：肘部和袖口堆叠
  const eL = D.armU; f = S.disp(f, (x, y, z) => { const t = ds([x, y, z]), m = fold * (exp(-(((t - eL) / .035) ** 2)) + (len > 1 ? .9 * smooth(T - .07, T - .02, t) : .3)); return -m * sin(t * 150 + z * 40); }, .008);
  // 平口切断 + 掏空一点，看见袖口厚度
  f = S.sI(.008, f, S.half(d[0], d[1], 0, end[0] * d[0] + end[1] * d[1] + .004));
  if (open) f = S.sSub(.004, f, S.capsule(add3(end, mul3(d, -.002)), add3(end, mul3(d, .05)), (re + (bell || 0)) * k - .013));
  return f;
}
/** 裤子。r 裤腿半径，len 裤脚离地 y */
export function pants(c, { color, mat = 0, r = [.062, .050, .046], hem = .055, tris = 1100, cuff = 0, fold = .004, top, colorFn, name = 'pants', flare = 0, cell = .009 }) {
  const D = c.D, F = D.fat, b = D.belly; top = top || D.pelvis + .045; const legs = [];
  for (const m of [1, -1]) { const X = m * D.hipX; let L = S.loft([[hem, r[2] + flare, r[2] * 1.05 + flare, X, -.008], [hem + .05, r[2], r[2] * 1.05, X, -.008], [D.knee, r[1], r[1] * 1.05, X, .004], [D.hipY - .06, r[0], r[0] * 1.15, X * .98, 0], [D.hipY + .02, r[0] * .9, r[0] * 1.1, X * .9, 0]], .008);
    L = S.disp(L, (x, y, z) => { const lo = smooth(hem + .08, hem + .015, y) * smooth(hem - .01, hem + .02, y), kn = exp(-(((y - D.knee) / .03) ** 2)); return -fold * (lo * 1.1 + kn * .8) * sin(y * 170 + (z + abs(x - X)) * 45 * m); }, .007);
    if (cuff) L = S.sU(.004, L, S.loft([[hem - .002, r[2] + .006 + flare, r[2] * 1.05 + .006 + flare, X, -.008], [hem + cuff, r[2] + .006, r[2] * 1.05 + .006, X, -.008]], .006));
    legs.push(S.sSub(.004, L, S.loft([[hem - .03, r[2] - .008, r[2] - .006, X, -.008], [hem + .008, r[2] - .008, r[2] - .006, X, -.008]], .004))); }
  const pel = S.loft([[D.hipY - .035, .085 * F, .076 * F, 0, 0], [D.pelvis, .101 * F, .084 * F + b * .4, 0, b * .3], [top, .098 * F, .079 * F + b * .7, 0, b * .5]], .012);
  const f = S.sU(.03, pel, S.union(...legs));
  c.part({ name, f, color, colorFn, mat, cell, tris, k: .014, bones: ['hips', 'thighL', 'shinL', 'thighR', 'shinR'] }); return f;
}
/** 裙骨：n 根绕一圈，lv 段 */
export function skirtRig(c, { n = 8, top, bottom, r0 = .09, r1 = .15, lv = 1, stiff = .8, wind = 1, z = 0, pre = 'sk', sq = .85 }) {
  const D = c.D; top = top || D.pelvis; const B = [];
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2, pt = t => [sin(a) * mix(r0, r1, t), mix(top, bottom, t), z + cos(a) * mix(r0, r1, t) * sq]; let par = 'hips'; for (let l = 0; l < lv; l++) { const p = pt(l / lv), q = pt((l + 1) / lv); par = c.spring(`${pre}${i}_${l}`, par, p, q, { stiff: stiff * (l ? .6 : 1), drag: .35, grav: .15, wind: wind * (l ? 1.2 : .7), max: 55, skirt: a, lv: l }); } B.push(a); }
  c.meta[pre] = { n, lv, top, bottom };
  return (v) => { // 权重函数
    const t = clamp((top - v[1]) / (top - bottom), 0, 1); if (t <= .001) return null;
    let a = atan2(v[0], (v[2] - z) / sq); if (a < 0) a += PI * 2; const x = a / (PI * 2) * n, i = Math.floor(x) % n, j = (i + 1) % n, u = x - Math.floor(x), us = u * u * (3 - 2 * u);
    const hw = 1 - smooth(0, .22, t), W = [[c.bi.hips, hw]], g = 1 - hw;
    const lvw = []; if (lv === 1) lvw.push([0, 1]); else { const s = smooth(.5 - .14, .5 + .14, t); lvw.push([0, 1 - s], [1, s]); }
    for (const [l, lw] of lvw) W.push([c.bi[`${pre}${i}_${l}`], g * lw * (1 - us)], [c.bi[`${pre}${j}_${l}`], g * lw * us]);
    return W; };
}
/** 围裙/短裙片：返回可直接展开进 part 的 {f, skin, skinCut}，单层布。cut<0 的区域剪掉 */
export function apronShell(rows, { fold = .006, n = 9, y0 = .5, y1 = .33, cut } = {}) {
  const o = S.disp(S.loft(rows, .006), (x, y, z) => fold * cos(atan2(x, z) * n) * smooth(y0, y1, y), fold + .002);
  return { f: cut ? S.sSub(.004, o, S.fn(cut)) : o, skin: o, skinCut: cut };
}
/** 翻领 / 立领 */
export function collar(c, { h = .02, t = .006, r = .052, y, open = 14, point = .02, stand = false, zr = 1, dz = 0, tilt = .5 }) {
  const D = c.D; y = y || D.neck - .012; const P = [], n = 9;
  for (let i = 0; i <= n; i++) { const a = mix(open, 360 - open, i / n) * D2R, e = max(0, 1 - min(i, n - i) / 1.6); // e: 靠近前端
    P.push({ p: [sin(a) * r * (1 - e * .1), y - (stand ? .004 : point * .75) * e + (stand ? .012 : 0), cos(a) * r * zr + dz + (stand ? 0 : e * .012)], n: [sin(a), stand ? 0 : tilt, cos(a)], w: h * (stand ? 1 : 1 + e * .35), t }); }
  return S.sweep(P, { sub: 3 });
}
/** 沿躯干曲面的带子：输入路径 [x,y,sideZ]，投影到 f 曲面外 off */
export function strapOn(f, pts, { w = .012, t = .005, off = .004 }) {
  return S.sweep(pts.map(p => { let q = p.slice(); for (let i = 0; i < 12; i++) { const g = grad(f, ...q, .004), d = f(...q) - off; q = sub3(q, mul3([g[0], g[1], g[2]], d * .8)); } const g = grad(f, ...q, .006); return { p: q, n: [g[0], g[1], g[2]], w, t }; }), { sub: 4 });
}
/** 仅取曲面 f 外扩 g 后满足 mask(<0) 的一片（围裙、马甲、口袋） */
export function patch(f, g, mask, k = .008) { const h = S.grow(f, g); return S.fn((x, y, z) => { const d = h(x, y, z); if (d > .05) return d; const e = mask(x, y, z), q = max(k - abs(d - e), 0) / k; return max(d, e) + q * q * k * .25; }, h.bb); }
/** 二维圆角矩形（x,y），配合 patch 用 */
export const rect2 = (cx, cy, hx, hy, r = .01) => (x, y) => { const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r; };
/** 手持物骨：位于手心，默认隐藏由运行时控制 */
export function propBone(c, name, s = 'R') { const w = c.J['wr' + s], d = c.J['dir' + s], p = add3(w, mul3(d, .045)); c.bone(name, 'hand' + s, p, { prop: true }); return p; }
/** 小花（山茶等）：az/el 贴在头上 */
export function flower(c, H, [az, el, off], { r = .05, color = '#d8434a', center = '#f2c14e', petals = 5, tag, bone = 'head', tris = 420, layers = 2, name = 'flower' }) {
  const p = H.at(az, el, off), a = []; for (let l = 0; l < layers; l++) for (let i = 0; i < petals; i++) { const t = (i + l * .5) / petals * PI * 2, q = r * (l ? .34 : .62); a.push(S.place(S.ellipsoid([0, q, r * (l ? .22 : .02)], [r * (l ? .34 : .5), r * (l ? .36 : .5), r * .16]), [0, 0, 0], [0, 0, 0])); const f = a.pop(); a.push(S.place(S.place(f, [0, 0, 0], [l ? 18 : -14, 0, 0]), [0, 0, 0], [0, 0, t / D2R])); }
  const f = S.place(S.sU(r * .10, ...a, S.sphere([0, 0, r * .28], r * .24)), p, [-el, az, 0]); const n = H.dirOf(az, el), ca = hex(color), cb = hex(center);
  return c.part({ name, tag, f, rigid: bone, mat: c.mat('petal', { rough: .6, rim: .8, sss: .4 }), cell: r * .12, tris, colorFn: v => { const q = sub3(v, p), d = q[0] * n[0] + q[1] * n[1] + q[2] * n[2], e = sqrt(max(q[0] ** 2 + q[1] ** 2 + q[2] ** 2 - d * d, 0)); return e < r * .22 && d > r * .3 ? cb : lerp3(mul3(ca, .82), lerpC(ca, '#ffffff', .22), smooth(r * .1, r * .9, e)); } });
}
/** 圆框眼镜 */
export function glasses(c, H, { r = .30, color = '#4a3a30', t = .018, el = -6, sq = 1, tag }) {
  const R = H.R, g = []; for (const m of [1, -1]) { const p = H.at(m * 25, el, .10), q = H.at(m * 86, el + 6, .06), e = H.at(m * 44, el + 3, .12); g.push(S.place(S.torus([0, 0, 0], r * R, t * R, 'z', sq), p, [-el * .5, m * 20, 0]), S.sweep([{ p: e, n: [m, 0, 0], w: t * R, t: t * R }, { p: lerp3(e, q, .5), n: [m, 0, 0], w: t * R, t: t * R }, { p: q, n: [m, 0, 0], w: t * R, t: t * R }])); }
  const a = H.at(6, el + 3, .13), b = H.at(-6, el + 3, .13); g.push(S.capsule(a, b, t * R)); return c.part({ name: 'glasses', tag, f: S.union(...g), color, rigid: 'head', mat: c.mat('metal', { rough: .3, spec: 1 }), cell: .0045, tris: 620, noAO: true });
}
/** 围绕躯干的带子/腰封 */
export function band(c, f, { y, h = .02, g = .012, color, colorFn, mat = 0, tris = 260, name = 'band', bones = ['hips', 'spine'], tag, tilt = 0, cell = .009 }) { const q = patch(f, g, (x, yy, z) => max(abs(yy - y - tilt * x) - h, abs(x) - .155), .006); q.bb = [-.22, y - h - .04, -.22, .22, y + h + .04, .25]; return c.part({ name, tag, f: q, color, colorFn, mat, cell, tris, bones }); }
/** 平面卡片：rects=[[cx,cy,w,h,色,圆?],...] 逐层叠放，边缘绝对锐利（工牌、徽章、贴纸） */
export function card(c, name, [x, y, z], rects, { rigid, tag, mat = 0, rot = [0, 0, 0], bones, w } = {}) {
  const V = [], N = [], F = [], C = [], m = S.eulerM(...rot), nn = S.mApply(m, [0, 0, 1]);
  rects.forEach(([cx, cy, hw, hh, col, round], k) => { const o = V.length / 3, n = round ? 14 : 4, h = hex(col), dz = k * .0009; for (let i = 0; i < n; i++) { const a = round ? i / n * PI * 2 : 0, px = round ? cos(a) * hw : (i === 0 || i === 3 ? -hw : hw), py = round ? sin(a) * hh : (i < 2 ? -hh : hh), q = add3(S.mApply(m, [cx + px, cy + py, dz]), [x, y, z]); V.push(...q); N.push(...nn); C.push(h); } for (let i = 1; i < n - 1; i++) F.push(o, o + i, o + i + 1); });
  return c.part({ name, tag, rigid, bones, w, mat, noAO: true, noAOin: true, mesh: { V: Float64Array.from(V), N: Float32Array.from(N), F: Int32Array.from(F), C } });
}
/** 通用小道具：手机与信（所有人都有，运行时按动作显隐）。道具本地轴：竖直 +Y，屏幕/封面朝 +Z */
export function stdProps(c, { phone = '#22252b', side = 'R', letter = true } = {}) {
  const p = propBone(c, 'phone', side);
  c.part({ name: 'phone', f: S.box(p, [.027, .050, .006], .005), mat: c.mat('phone', { rough: .25, spec: .8 }), cell: .006, tris: 60, rigid: 'phone', noAO: true, noAOin: true, colorFn: (v, n) => n[2] > .7 && abs(v[0] - p[0]) < .022 ? hex('#bfe3ff') : hex(phone) });
  if (letter) { const q = propBone(c, 'letter', side); c.part({ name: 'letter', f: S.box(q, [.062, .042, .004], .003), mat: c.mat('paper', { rough: .95 }), cell: .006, tris: 90, rigid: 'letter', noAO: true, noAOin: true, colorFn: v => { const x = v[0] - q[0], y = v[1] - q[1]; return hypot(x, y) < .011 ? hex('#c8402f') : hex('#efe2c4'); } }); }
}
export { S };
