// 手绘脸：canvas 按参数画（所有参数可插值，表情之间平滑过渡、可半睁眼、可说话）
// 坐标单位=度：x=方位角（右眼在左侧画面=负），y=仰角
import * as THREE from 'three';
const W = 512, H = 368;
const phone = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches; // 手机上路人的脸贴图减半（脸在画面里只有二三十像素）
const BASE = { open: 1, smile: 0, lid: 0, tilt: 0, pupil: 1, by: 0, ba: 0, bc: 0, bs: 0, mw: 7, mc: .35, mo: 0, ms: 0, mt: 0, mp: 0, blush: 0, tear: 0, shade: 0, gx: 0, gy: 0, sweat: 0 };
// open 睁眼 smile 下眼睑上弯(笑眼) lid 上眼皮平压 tilt 眼角 pupil 瞳孔 by 眉高 ba 眉怒(+)/愁(-) bc 眉弧 bs 单眉挑 mw 嘴宽 mc 弧(+笑) mo 张嘴 ms 歪嘴 mt 露齿 mp 嘟嘴
export const EXPR = {
  normal: {},
  smile: { smile: .38, mc: 1, mw: 9.5, by: .5, blush: .35, bc: .4 },
  laugh: { open: 0, smile: 1, mc: 1.05, mw: 11, mo: 1, mt: 1, by: 2.2, bc: .8, blush: .6 },
  sad: { open: .82, lid: .12, ba: -1, by: .6, mc: -.8, mw: 6.5, gy: -.3, bc: -.2 },
  angry: { open: .86, lid: .22, ba: 1.15, by: -2.4, mc: -.75, mw: 7.5, tilt: .5, bc: -.2 },
  surprised: { open: 1.14, pupil: .74, by: 4.6, bc: .9, mw: 4.2, mo: .85, mc: 0, mp: 1 },
  tired: { open: .5, lid: .55, by: -.6, ba: -.35, mc: -.18, mw: 6, gy: -.25, bc: -.2 },
  content: { open: 0, smile: .85, mc: 1.05, mw: 8, by: 1.2, blush: .6, bc: .5 },   // 闭着眼、笑、松下来
  rest: { open: 0, smile: .30, mc: .85, mw: 7, by: .3, blush: .4, bc: .3 },   // 合上眼，轻轻地笑
  closed: { open: 0, smile: 0, mc: .3, mw: 6, by: -.4 },
  cry: { open: .62, smile: .34, ba: -1.25, by: 1.2, mc: -.85, mw: 7, tear: 1, blush: .6 },
  moved: { open: .78, smile: .62, pupil: .78, ba: -1.0, by: 1.9, bc: .3, mc: 1.0, mw: 9, tear: .85, blush: .8, gy: -.1 },   // 含着泪笑：眼睛弯，嘴抿着往上
  teary: { open: .7, smile: .7, ba: -1.1, by: 1.4, mc: 1.05, mw: 10, mo: .45, mt: 1, tear: 1, blush: .6 },   // 又哭又笑
  wet: { open: .96, ba: -.6, by: 1.0, mc: .12, mw: 6, tear: .5, blush: .45 },   // 眼眶红着，泪在里头没掉
  quiet: { mc: -.12, mw: 6, by: .5, ba: -.15 },   // 安安静静，不笑
  blush: { smile: .25, mc: .75, mw: 5.5, blush: 1.15, by: 1, ba: -.4, gx: .45, gy: -.35 },
  smug: { open: .72, lid: .42, bs: 1, mc: .8, mw: 9, ms: 1, by: .3 },
  deadpan: { open: .60, lid: .85, by: -1.2, bc: -.7, mc: 0, mw: 7.5, bs: .0 },
};
const NAMES_CN = { 平常: 'normal', 微笑: 'smile', 大笑: 'laugh', 难过: 'sad', 生气: 'angry', 惊讶: 'surprised', 疲惫: 'tired', 闭眼: 'closed', 安心: 'rest', 哭: 'cry', 又哭又笑: 'teary', 含泪: 'moved', 红着眼: 'wet', 安静: 'quiet', 脸红: 'blush', 得意: 'smug', 无语: 'deadpan' };
export const exprName = n => EXPR[n] ? n : NAMES_CN[n] || 'normal';
const KEYS = Object.keys(BASE);
const QN = Object.fromEntries(KEYS.map(n => [n, { gx: 5, gy: 4, mo: 5, open: 9, mw: 2, by: 5 }[n] || 14]));   // 参数取整的格子：细到看不出台阶，粗到能重复用
const shadeHex = (h, k) => { const n = parseInt(h.slice(1), 16), f = x => Math.max(0, Math.min(255, Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };

export const faces = new Set();
let lastPaint = 0;   // 路人的新表情排队画，一帧最多传一张，免得走进人堆时好几张挤在同一帧
export class Face {
  constructor(spec, minor = false) {
    const k = this.k = minor && phone ? 0.5 : 1; this.minor = minor;
    this.s = { ex: 24.5, ey: -6, ew: 10.2, eh: 13.6, iris: '#4a3428', brow: '#2a2220', browW: 1, browY: 0, lash: '#241b1c', mouthY: -36, bags: 0, fem: 0, old: 0, eyeW: 1, eyeH: 1, restSmile: 0, lip: '#9c4a3e', ...spec };
    this.cv = document.createElement('canvas'); this.cv.width = W * k; this.cv.height = H * k; this.g = this.cv.getContext('2d');
    this.pool = new Map(); this.max = k < 1 ? 6 : phone ? 12 : 18; this.tex = this._new();
    this.cur = { ...BASE, ...EXPR.normal }; this.tgt = { ...this.cur }; this.expr = 'normal'; this.blinkT = 1 + Math.random() * 3; this.blink = 0; this.talk = 0; this.mouth = 0; this.t = Math.random() * 10; this.gaze = [0, 0]; this.sig = ''; this.forceClose = 0; this.tr = 1; faces.add(this);
    this.draw(this.cur);
  }
  _new() { const t = new THREE.CanvasTexture(this.cv); t.premultiplyAlpha = true; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.onUpdate = () => { t.userData.up = 1; }; return t; }
  /** 画过的样子留着：眨眼、说话来回就那十来张，换个指针就行，不用每次重画重传（传一张要好几毫秒） */
  show(sig, d) {
    const P = this.pool; let t = P.get(sig); if (t?.userData.up) { P.delete(sig); P.set(sig, t); this.use(t); return; }
    if (t) P.delete(sig); else for (const [k, x] of P) if (!x.userData.up && x !== this.tex) { P.delete(k); t = x; break; } // 画了没来得及上屏的，回收
    if (!t && P.size >= this.max) for (const [k, x] of P) if (x !== this.tex) { P.delete(k); t = x; break; }
    if (!t && this.tex && !P.size) t = this.tex; if (!t) t = this._new(); t.userData.up = 0; P.set(sig, t); this.use(t); this.draw(d);
  }
  /** 显卡重置过：池里的图都会变成画布上最后那张，全扔了重画 */
  forget() { for (const t of this.pool.values()) t.dispose(); this.pool.clear(); this.sig = ''; this.use(this._new()); this.draw(this.cur); }
  use(t) { if (this.tex === t) return; this.tex = t; this.onTex?.(t); }
  set(n, snap) { this.expr = exprName(n); this.tgt = { ...BASE, ...(this.s.base || {}), ...EXPR[this.expr] }; if (this.expr === 'normal') this.tgt.mc += this.s.restSmile; if (snap) { this.cur = { ...this.tgt }; this.tr = 1; } else { this.from = { ...this.cur }; this.tr = 0; } }
  update(dt) {
    this.t += dt; const c = this.cur; if (this.tr < 1) { this.tr = Math.min(1, this.tr + dt / .16); const k = this.tr < .3 ? .3 : this.tr < .62 ? .66 : this.tr < 1 ? .9 : 1; for (const n of KEYS) c[n] = this.from[n] + (this.tgt[n] - this.from[n]) * k; } // 换表情分三格画，像定格动画，同一对表情下回直接用
    // 眨眼：偶尔连眨两下
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = Math.random() < .18 ? .24 : 2 + Math.random() * 3.6; this.blink = 1; }
    let bl = 1; if (this.blink > 0) { this.blink = Math.max(0, this.blink - dt / .17); const x = 1 - this.blink; bl = x < .35 ? 1 - x / .35 : (x - .35) / .65; bl = Math.round(bl * bl * (3 - 2 * bl) * 3) / 3; }
    let m = 0; if (this.talk) { const v = this.t * 9.5; m = Math.max(0, Math.sin(v) * .6 + Math.sin(v * 1.73 + 1) * .5) * (Math.sin(v * .31) > -.75 ? 1 : 0); } this.mouth += (m - this.mouth) * Math.min(1, dt * 30);
    const d = { ...c }; d.open *= bl * (1 - this.forceClose); d.gx += this.gaze[0]; d.gy += this.gaze[1]; if (this.mouth > .02) { d.mo = Math.max(d.mo * .5, this.mouth * .75); d.mw *= 1 - .18 * this.mouth; }
    // 只有变化够大才重画，省上传
    let sig = ''; for (const n of KEYS) { const q = Math.round(d[n] * QN[n]); sig += q + ','; d[n] = q / QN[n]; } if (c.tear > .3) sig += Math.floor(this.t * 12); if (sig !== this.sig) { if (this.minor && !this.pool.get(sig)?.userData.up) { const n = performance.now(); if (n - lastPaint < 13) return; lastPaint = n; } this.sig = sig; this.show(sig, d); }
  }
  draw(p) {
    const g = this.g, s = this.s, AZ = s.AZ, E0 = s.E0, E1 = s.E1; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    const kx = W / (2 * AZ), ky = H / (E1 - E0); g.setTransform(kx * this.k, 0, 0, -ky * this.k, W / 2 * this.k, (H + E0 * ky) * this.k); g.lineCap = 'round'; g.lineJoin = 'round';
    const sk = s.skin, dark = shadeHex(sk, -.42), mid = shadeHex(sk, -.2);
    const soft = (x, y, rx, ry, col, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(.5, col.replace(/[\d.]+\)$/, (parseFloat(col.match(/([\d.]+)\)$/)[1]) * .55) + ')')); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.globalAlpha = a; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
    // 腮红
    const bl = (s.cheek ?? .28) + p.blush * .75; for (const m of [-1, 1]) soft(m * 39, -23, 13, 9, 'rgba(236,96,84,.62)', Math.min(1, bl));
    if (p.blush > .8) { g.strokeStyle = 'rgba(214,80,70,.6)'; g.lineWidth = .9; for (const m of [-1, 1]) for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(m * 39 + i * 4 - 1, -25.5); g.lineTo(m * 39 + i * 4 + 1, -20.5); g.stroke(); } }
    // 鼻下一点阴影
    soft(0, -21.5, 6.5, 3.2, 'rgba(150,70,50,.42)', 1);
    // 胡子
    if (s.stubble) { soft(0, -47, 40, 17, `rgba(70,60,60,.34)`, s.stubble); soft(0, -28.5, 13, 4, 'rgba(70,60,60,.34)', s.stubble); }
    if (s.old) this.wrinkles(g, s, dark);
    const ew = s.ew * s.eyeW, eh = s.eh * s.eyeH;
    for (const m of [-1, 1]) this.eye(g, m, p, s, ew, eh, dark, mid);
    this.mouthDraw(g, p, s, dark);
    if (s.moustache) this.stache(g, s, p);
    if (p.tear > .05) this.tears(g, p, s, ew, eh);
    this.tex.needsUpdate = true;
  }
  /** 泪：下眼睑兜着一汪水，满了从眼角外侧滚下来一颗。透明的，不是蓝道子 */
  tears(g, p, s, w, h) {
    const a = Math.min(1, p.tear), soft = (x, y, r, k) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(226,92,80,${k})`); q.addColorStop(1, 'rgba(226,92,80,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    soft(0, -17, 9, .34 * a); for (const m of [-1, 1]) soft(m * (s.ex + w * .7), s.ey - h * .75, 10, .22 * a);
    for (const m of [-1, 1]) {
      const y0 = s.ey - h * .42 + (p.smile > .3 ? p.smile * h * .10 : -h * .42), x0 = m * s.ex;
      g.globalAlpha = a; g.strokeStyle = 'rgba(214,238,250,.95)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0 - m * w * .62, y0 - .2); g.quadraticCurveTo(x0, y0 + (p.smile > .3 ? 2.6 : -1.6), x0 + m * w * .84, y0 - .8); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x0 + m * w * .55, y0 + .7, 2.2, 1.1, 0, 0, 7); g.fill();
      g.globalAlpha = 1; if (p.tear < .6) continue;
      const f = (this.t * .42 + (m > 0 ? 0 : .55)) % 1, k = f < .28 ? 0 : (f - .28) / .72, x1 = x0 + m * w * .74, fall = k * k * .55 + k * .45, x = x1 + m * (3.2 * Math.sin(fall * 2.2)), y = y0 - 2.4 - fall * 24, r = f < .28 ? 1.6 + f * 7.5 : 3.7, fade = k > .82 ? (1 - k) / .18 : 1;
      if (k > .02) { g.globalAlpha = .30 * a * fade; g.strokeStyle = '#f4fbff'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x1, y0 - 2); g.quadraticCurveTo(x1 + m * 2.4, (y0 + y) / 2, x, y); g.stroke(); }
      g.globalAlpha = a * fade; const tip = k > .02 ? 2.3 : 1.25; g.beginPath(); g.moveTo(x, y + r * tip); g.bezierCurveTo(x + r * .55, y + r * .9, x + r, y + r * .35, x + r, y - r * .1); g.arc(x, y - r * .1, r, 0, -Math.PI, true); g.bezierCurveTo(x - r, y + r * .35, x - r * .55, y + r * .9, x, y + r * tip); g.closePath();
      const q = g.createLinearGradient(0, y + r, 0, y - r * 1.1); q.addColorStop(0, 'rgba(236,248,255,.62)'); q.addColorStop(.55, 'rgba(196,226,244,.72)'); q.addColorStop(1, 'rgba(240,250,255,.95)'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(84,128,170,.85)'; g.lineWidth = 1.0; g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - r * .35, y + r * .25, r * .26, r * .42, .3, 0, 7); g.fill(); g.globalAlpha = 1;
    }
  }
  eye(g, m, p, s, w, h, dark, mid) {
    const x0 = m * s.ex, y0 = s.ey, o = Math.max(0, p.open), sm = p.smile, base = y0 - h * .42;
    // 眼睑曲线：上弧高 U，下弧高 D（相对 base）
    const full = h * 1.42, U = full * o * (1 - .28 * p.lid), Dn = -h * .58 * Math.min(1, o * 1.6) * (1 - sm * 1.15) + (sm > .3 ? sm * h * .12 : 0);
    const inX = x0 - m * w, outX = x0 + m * w, tilt = p.tilt * 3 + (s.tilt || 0) * 3, yi = base - tilt * .5 + p.ba * -.0, yo = base + tilt * .5;
    if (s.bags) { g.strokeStyle = 'rgba(96,70,110,.50)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x0 - w * .75, y0 - h * 1.03); g.quadraticCurveTo(x0, y0 - h * 1.36, x0 + w * .75, y0 - h * 1.03); g.stroke(); g.save(); g.globalAlpha = .38 * s.bags; g.fillStyle = 'rgb(120,88,130)'; g.beginPath(); g.ellipse(x0, y0 - h * 1.02, w * .92, h * .24, 0, 0, 7); g.fill(); g.restore(); }
    const flat = p.lid; const upper = () => { g.bezierCurveTo(inX + m * w * (.12 - .1 * flat), yi + U * 1.22 * (1 - .1 * flat), outX - m * w * (.12 - .1 * flat), yo + U * 1.26 * (1 - .12 * flat), outX, yo); };
    const lower = () => { g.bezierCurveTo(outX - m * w * .2, yo + Dn * 1.3, inX + m * w * .2, yi + Dn * 1.3, inX, yi); };
    if (o > .1) {
      g.save(); g.beginPath(); g.moveTo(inX, yi); upper(); lower(); g.closePath(); g.fillStyle = '#fffaf3'; g.fill(); g.clip();
      const ix = x0 - m * w * .06 + p.gx * w * .34, iy = y0 + p.gy * h * .28 + (1 - o) * -h * .1, rw = w * .80, rh = h * .93; const q = g.createLinearGradient(0, iy + rh, 0, iy - rh); q.addColorStop(0, shadeHex(s.iris, -.62)); q.addColorStop(.45, shadeHex(s.iris, -.12)); q.addColorStop(1, shadeHex(s.iris, .42));
      g.fillStyle = q; g.beginPath(); g.ellipse(ix, iy, rw, rh, 0, 0, 7); g.fill(); g.lineWidth = 1.3; g.strokeStyle = shadeHex(s.iris, -.72); g.stroke();
      g.fillStyle = '#140e10'; g.beginPath(); g.ellipse(ix, iy + rh * .06, rw * .50 * p.pupil, rh * .55 * p.pupil, 0, 0, 7); g.fill();
      g.fillStyle = shadeHex(s.iris, .62); g.globalAlpha = .55; g.beginPath(); g.ellipse(ix, iy - rh * .62, rw * .5, rh * .2, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      // 上眼皮投影
      g.fillStyle = 'rgba(40,24,40,.30)'; g.beginPath(); g.moveTo(inX, yi); upper(); g.lineTo(outX, yo - 3); g.bezierCurveTo(outX - m * w * .12, yo + U * 1.26 - 5.2, inX + m * w * .12, yi + U * 1.22 - 5.2, inX, yi - 3); g.fill();
      // 高光：两眼同侧
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - rw * .34, iy + rh * .40, rw * .34, rh * .27, -.3, 0, 7); g.fill(); g.globalAlpha = .9; g.beginPath(); g.ellipse(ix + rw * .36, iy - rh * .40, rw * .16, rh * .13, 0, 0, 7); g.fill(); g.globalAlpha = 1; if (p.tear > .1) { // 噙着泪：虹膜下半亮起来，高光大一圈，下眼睑上一线水光
        const k = Math.min(1, p.tear), lo = Math.max(iy - rh * .62, Math.min(yi, yo) + Dn * .9 + 1.5), q2 = g.createLinearGradient(0, iy + rh * .15, 0, lo); q2.addColorStop(0, 'rgba(190,226,246,0)'); q2.addColorStop(1, 'rgba(206,236,252,.85)'); g.globalAlpha = k; g.fillStyle = q2; g.fillRect(x0 - w * 1.1, lo - 6, w * 2.2, iy + rh * .15 - lo + 6);
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - rw * .30, iy + rh * .34, rw * .42, rh * .30, -.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(ix + rw * .40, iy + rh * .02, rw * .17, rh * .14, 0, 0, 7); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 2.3; g.beginPath(); g.moveTo(inX + m * w * .1, yi + .6); g.bezierCurveTo(inX + m * w * .3, yi + Dn * 1.02 + 1.5, outX - m * w * .3, yo + Dn * 1.02 + 1.5, outX - m * w * .1, yo + .6); g.stroke(); g.globalAlpha = 1; }
      g.restore();
      g.strokeStyle = mid; g.globalAlpha = .75; g.lineWidth = 1.1; g.beginPath(); g.moveTo(outX - m * w * .25, yo + Dn * .72); g.bezierCurveTo(outX - m * w * .5, yo + Dn * 1.08, inX + m * w * .5, yi + Dn * 1.08, inX + m * w * .3, yi + Dn * .74); g.stroke(); g.globalAlpha = 1;
    }
    // 上睫毛线：外粗内细；闭眼时是一条弧
    g.fillStyle = s.lash; const th = (s.fem ? 3.9 : 3.1), arc = o <= .1 ? (sm > .5 ? h * .72 : -h * .30) : U; g.beginPath(); g.moveTo(inX, yi - .5);
    g.bezierCurveTo(inX + m * w * .12, yi + arc * 1.22, outX - m * w * .12, yo + arc * 1.26, outX, yo);
    if (s.fem) { g.lineTo(outX + m * 3.6, yo + (o > .1 ? 3.2 : 1.6)); g.quadraticCurveTo(outX + m * 1.4, yo + 2.6 + arc * .35, outX - m * .4, yo + arc * .62 + 2); } else g.lineTo(outX + m * 1.1, yo + 1);
    g.bezierCurveTo(outX - m * w * .16, yo + arc * 1.26 + th * 1.15, inX + m * w * .2, yi + arc * 1.22 + th * .95, inX - m * .6, yi + .9); g.closePath(); g.fill();
    if (o > .35 && !s.monolid) { g.strokeStyle = dark; g.globalAlpha = .5; g.lineWidth = .9; g.beginPath(); g.moveTo(inX + m * w * .35, yi + U * .98 + th + 1.6); g.quadraticCurveTo(x0 + m * w * .3, y0 + U * .66 + th + 2.6, outX + m * .3, yo + U * .5 + th + 1.5); g.stroke(); g.globalAlpha = 1; }
    // 眉
    const by = y0 + h * 1.0 + 7.2 + s.browY + p.by + (m > 0 ? p.bs * 3.4 : -p.bs * .6), bw = w * 1.02, bt = 2.5 * s.browW, a = p.ba * 3.6 + (s.browA || 0) * 3; const bi = by - a, bo = by + a * .55 - 1.6, bm = by + 2.0 + p.bc * 1.8;
    g.fillStyle = s.brow; g.globalAlpha = s.browAlpha ?? .95; g.beginPath(); g.moveTo(x0 - m * bw * .92, bi - bt * .35); g.quadraticCurveTo(x0, bm - bt * .55, x0 + m * bw * 1.1, bo - .3); g.quadraticCurveTo(x0 + m * bw * .3, bm + bt * 1.15, x0 - m * bw * .96, bi + bt * .75); g.closePath(); g.fill(); g.globalAlpha = 1;
  }
  mouthDraw(g, p, s, dark) {
    const y = s.mouthY, w = p.mw * (s.mouthW || 1), c = p.mc * 4.2, sk = p.ms * 2.2; const xl = -w, xr = w, yl = y + c * .5 - sk * .4, yr = y + c * .5 + sk;
    if (p.mo > .06) { const o = p.mo * (p.mp > .5 ? 9.5 : 9), top = y - c * .5 + (p.mp > .3 ? o * .4 : 0); g.save(); g.beginPath(); g.moveTo(xl, yl); g.bezierCurveTo(xl * .5, top + 1.2, xr * .5, top + 1.2, xr, yr); g.bezierCurveTo(xr * .92, y - c * .9 - o * 1.1, xl * .92, y - c * .9 - o * 1.1, xl, yl); g.closePath(); g.fillStyle = '#7d2b2e'; g.fill(); g.clip(); g.fillStyle = '#e8847a'; g.beginPath(); g.ellipse(0, y - c - o * .92, w * .62, o * .42, 0, 0, 7); g.fill(); if (p.mt > .3) { g.fillStyle = '#fffaf2'; g.beginPath(); g.moveTo(xl, yl + 1); g.bezierCurveTo(xl * .5, top + 2, xr * .5, top + 2, xr, yr + 1); g.bezierCurveTo(xr * .6, top - 1.6, xl * .6, top - 1.6, xl, yl + 1); g.fill(); } g.restore(); g.strokeStyle = shadeHex('#7d2b2e', -.2); g.lineWidth = 1.2; g.beginPath(); g.moveTo(xl, yl); g.bezierCurveTo(xl * .5, top + 1.2, xr * .5, top + 1.2, xr, yr); g.stroke(); }
    else { g.strokeStyle = s.fem ? '#a8443f' : '#84402f'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(xl, yl); g.bezierCurveTo(xl * .45, y - c * .78, xr * .45, y - c * .78 + sk * .3, xr, yr); g.stroke(); if (Math.abs(p.mc) > .5) { g.lineWidth = 1.2; for (const [x, yy, m] of [[xl, yl, -1], [xr, yr, 1]]) { g.beginPath(); g.moveTo(x + m * .1, yy + 1.1); g.lineTo(x + m * .9, yy - .7 * Math.sign(p.mc)); g.stroke(); } }
      if (s.fem) { g.fillStyle = 'rgba(214,92,84,.36)'; g.beginPath(); g.ellipse(0, y - c * .45 - 2.6, w * .5, 1.7, 0, 0, 7); g.fill(); } else { g.strokeStyle = dark; g.globalAlpha = .28; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2.6, y - c * .5 - 4.6); g.lineTo(2.6, y - c * .5 - 4.6); g.stroke(); g.globalAlpha = 1; } }
  }
  wrinkles(g, s, dark) {
    g.strokeStyle = dark; g.lineWidth = 1.2; g.globalAlpha = .42 * s.old; const L = (...a) => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[2], a[3], a[4], a[5]); g.stroke(); };
    for (const m of [-1, 1]) { L(m * 15, -24, m * 22, -30, m * 20, -40); L(m * 38, -8, m * 42, -7, m * 45, -4); L(m * 38, -11, m * 43, -12, m * 46, -12); L(m * 17, -20.5, m * 25, -25, m * 33, -21); if (s.old > .8) L(m * 36, -30, m * 40, -36, m * 36, -43); }
    if (s.old > .7) { L(-13, 24, 0, 26.5, 13, 24); L(-10, 28.5, 0, 30.5, 10, 28.5); } g.globalAlpha = 1;
  }
  stache(g, s, p) { g.fillStyle = s.moustache; const y = s.mouthY + 5.6; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(0, y + 2.4); g.bezierCurveTo(m * 5, y + 4, m * 12, y + 1, m * 15, y - 4.5); g.bezierCurveTo(m * 10, y - 3.4, m * 5, y - 2.6, 0, y - 1.4); g.fill(); } if (s.goatee) { g.beginPath(); g.moveTo(-6, s.mouthY - 9); g.quadraticCurveTo(0, s.mouthY - 7, 6, s.mouthY - 9); g.quadraticCurveTo(4, s.mouthY - 19, 0, s.mouthY - 20); g.quadraticCurveTo(-4, s.mouthY - 19, -6, s.mouthY - 9); g.fill(); } }
  dispose() { faces.delete(this); this.tex.dispose(); for (const t of this.pool.values()) t.dispose(); this.pool.clear(); }
}

export const restoreFaces = () => { for (const f of faces) f.forget(); };
