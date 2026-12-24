// 扎染花纹：输出 r=防染留白 0..1, g=染色深浅。真实周城扎染的样子：
// 针脚抽紧后留下的一根根细白褶、蓝色针眼、晕开的毛边，而不是干净的矢量图。
const TAU = Math.PI * 2;

function stitch(c, pts, R, { len = 9, step = 4, a = 0.95, eye = true, closed = false } = {}) {
  // 沿路径画一排垂直短褶
  if (closed) pts = [...pts, pts[0]];
  const S = c.canvas.width;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (let d = 0; d < L; d += step * (0.8 + R() * 0.4)) {
      const x = x0 + ((x1 - x0) * d) / L, y = y0 + ((y1 - y0) * d) / L, l = len * (0.55 + R() * 0.7);
      c.strokeStyle = `rgba(255,255,255,${a * (0.55 + R() * 0.45)})`; c.lineWidth = step * (0.35 + R() * 0.35);
      c.beginPath(); c.moveTo(x - nx * l, y - ny * l); c.lineTo(x + nx * l, y + ny * l); c.stroke();
    }
  }
  if (eye) { c.save(); c.setLineDash([S * 0.006, S * 0.009]); c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = S * 0.0035; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); c.restore(); }
}
const circle = (x, y, r, n = 40, wob = 0, R) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = r * (1 + (wob ? (R() - 0.5) * wob : 0)); return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
/** 小扎花：线绕的一撮，放射状白褶，中心一点蓝 */
function knot(c, x, y, r, R, rays = 14) {
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * TAU + R() * 0.2, l = r * (0.75 + R() * 0.35);
    c.strokeStyle = `rgba(255,255,255,${0.7 + R() * 0.3})`; c.lineWidth = r * (0.14 + R() * 0.12);
    c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
  }
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(x, y, r * 0.55, 0, TAU); c.stroke();
}
/** 花瓣/翅膀：轮廓针脚 + 向心褶子填充 */
function petal(c, pts, cx, cy, R, fill = 0.5) {
  c.save(); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.clip();
  const S = c.canvas.width;
  for (let i = 0; i < pts.length * 3; i++) {
    const p = pts[Math.floor(R() * pts.length)];
    c.strokeStyle = `rgba(255,255,255,${fill * (0.3 + R() * 0.7)})`; c.lineWidth = S * 0.004 * (0.5 + R());
    c.beginPath(); c.moveTo(...p); const k = 0.25 + R() * 0.5; c.lineTo(p[0] + (cx - p[0]) * k, p[1] + (cy - p[1]) * k); c.stroke();
  }
  c.restore(); stitch(c, pts, R, { len: S * 0.013, step: S * 0.008, closed: true });
}
const curve = (fn, n = 48) => Array.from({ length: n }, (_, i) => fn(i / n));

export function butterfly(c, x, y, s, rot, R) {
  c.save(); c.translate(x, y); c.rotate(rot);
  for (const m of [-1, 1]) {
    // 上翅、下翅：圆润的滴形
    petal(c, curve((t) => { const a = t * TAU, r = s * (0.42 + 0.13 * Math.cos(a - 0.7) + 0.05 * Math.cos(3 * a)); return [m * (s * 0.46 + Math.cos(a) * r), -s * 0.3 + Math.sin(a) * r * -0.78]; }), m * s * 0.05, 0, R, 0.7);
    petal(c, curve((t) => { const a = t * TAU, r = s * (0.27 + 0.07 * Math.cos(a + 0.9)); return [m * (s * 0.32 + Math.cos(a) * r), s * 0.34 + Math.sin(a) * r * 1.05]; }), m * s * 0.05, s * 0.1, R, 0.7);
    knot(c, m * s * 0.56, -s * 0.32, s * 0.15, R, 12); knot(c, m * s * 0.34, s * 0.36, s * 0.1, R, 10);
    stitch(c, curve((t) => [m * (s * 0.03 + t * t * s * 0.3), -s * 0.42 - t * s * 0.42 + t * t * s * 0.08], 12), R, { len: s * 0.02, step: s * 0.025, eye: false });
  }
  stitch(c, [[0, -s * 0.42], [0, s * 0.45]], R, { len: s * 0.05, step: s * 0.03 });
  c.restore();
}
function flower(c, x, y, r, n, R, rot = 0) {
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * TAU, px = x + Math.cos(a) * r * 0.62, py = y + Math.sin(a) * r * 0.62;
    petal(c, curve((t) => { const b = t * TAU, L = r * 0.42 * (1 + 0.15 * Math.cos(b)), W = r * 0.27; const u = Math.cos(b) * L, v = Math.sin(b) * W; return [px + u * Math.cos(a) - v * Math.sin(a), py + u * Math.sin(a) + v * Math.cos(a)]; }, 26), x, y, R, 0.6);
  }
  knot(c, x, y, r * 0.25, R, 14);
}

// 每种花纹：painter(c,S,R)。黑底=满染，白=留白
export const DYES = {
  butterfly(c, S, R) { // 大蝴蝶团花 + 小蝴蝶角 + 花边
    stitch(c, circle(S / 2, S / 2, S * 0.34, 60), R, { len: S * 0.018, step: S * 0.009 });
    stitch(c, circle(S / 2, S / 2, S * 0.375, 60), R, { len: S * 0.007, step: S * 0.01, eye: false });
    butterfly(c, S / 2, S * 0.52, S * 0.29, 0.06, R);
    for (const [x, y, a] of [[0.14, 0.14, 0.8], [0.86, 0.14, -0.8], [0.14, 0.86, 2.3], [0.86, 0.86, -2.3]]) butterfly(c, x * S, y * S, S * 0.095, a, R);
    for (let i = 0; i < 4; i++) { const h = [[0.5, 0.075], [0.5, 0.925], [0.075, 0.5], [0.925, 0.5]][i]; flower(c, h[0] * S, h[1] * S, S * 0.055, 6, R); }
    for (let i = 0; i < 26; i++) { const t = (i + 0.5) / 26; for (const [x, y] of [[t, 0.012], [t, 0.988], [0.012, t], [0.988, t]]) knot(c, x * S, y * S, S * 0.012, R, 7); }
  },
  rings(c, S, R) { // 同心圆：一圈圈绞出来的
    for (let r = 0.035; r < 0.74; r += 0.047 + R() * 0.006) stitch(c, circle(S / 2, S / 2, r * S, Math.ceil(20 + r * 90), 0.025, R), R, { len: S * (0.008 + r * 0.008), step: S * 0.0085, eye: Math.round(r * 100) % 3 === 0, closed: true });
    knot(c, S / 2, S / 2, S * 0.032, R, 12);
  },
  net(c, S, R) { // 网纹（蜂窝/鱼网），可平铺
    const n = 6, q = S / n;
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
      const x = (i + (j & 1 ? 0.5 : 0) + 0.5) * q, y = (j + 0.5) * q, r = q * 0.52;
      const pts = curve((t) => { const a = t * TAU, k = r * (1 + 0.05 * Math.cos(6 * a)); return [x + Math.cos(a) * k * 0.98, y + Math.sin(a) * k]; }, 26);
      stitch(c, pts, R, { len: S * 0.008, step: S * 0.0075, eye: false, a: 0.85, closed: true });
      knot(c, x, y, q * 0.13, R, 8);
    }
  },
  flowers(c, S, R) { // 八瓣团花 + 小碎花，可平铺
    const spot = (x, y, r, n, a) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -r && x + dx < S + r && y + dy > -r && y + dy < S + r) flower(c, x + dx, y + dy, r, n, R, a); };
    spot(S * 0.25, S * 0.25, S * 0.2, 8, 0.2); spot(S * 0.75, S * 0.75, S * 0.2, 8, 0.5); spot(S * 0.75, S * 0.25, S * 0.11, 6, 0); spot(S * 0.25, S * 0.75, S * 0.11, 6, 0.4);
    for (const [x, y] of [[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) knot(c, x * S, y * S, S * 0.04, R, 12);
  },
  dots(c, S, R) { // 梅点/鱼子缬，可平铺
    const n = 9, q = S / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) knot(c, (i + 0.5) * q + (R() - 0.5) * 4, (j + 0.5) * q + (R() - 0.5) * 4, q * (((i + j) % 3) ? 0.23 : 0.34), R, 9);
  },
  waves(c, S, R) { // 云水纹：横向褶皱绞
    for (let j = 0; j < 13; j++) {
      const y = ((j + 0.5) / 13) * S, A = S * 0.018, k = 2 + (j % 2);
      stitch(c, curve((t) => [t * S * 1.03, y + Math.sin(t * TAU * k + j) * A], 60), R, { len: S * (j % 3 ? 0.012 : 0.022), step: S * 0.0065, eye: j % 3 === 0 });
    }
  },
  strips(c, S, R) { // 竖条折叠染（夹缬味的菱形）
    const n = 4, q = S / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = (i + 0.5) * q, y = (j + 0.5) * q;
      for (const k of [0.46, 0.3, 0.14]) stitch(c, [[x, y - q * k], [x + q * k, y], [x, y + q * k], [x - q * k, y]], R, { len: S * 0.007, step: S * 0.008, closed: true, eye: k === 0.3 });
    }
  },
  plain() { /* 素染，只有深浅 */ },
};
