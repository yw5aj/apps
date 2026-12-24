// 导航：高度、可走判断、圆形主角 vs 方/圆碰撞体（带滑动）、A* + 拉直。
import { clamp } from './globals.js'

const R = 0.28            // 角色半径
const THIN = 0.19         // 侧着身挤窄缝时的半径
const CELL = 0.3          // 寻路网格
const HASH = 4

export class Nav {
  constructor(eng) { this.eng = eng; this._soft = 0; this.reset([40, 40]) }
  reset(size = [40, 40], center = [0, 0]) {
    this.size = size
    this.x0 = center[0] - size[0] / 2; this.z0 = center[1] - size[1] / 2; this.x1 = this.x0 + size[0]; this.z1 = this.z0 + size[1]
    this.base = () => 0; this.mask = null; this.waterLevel = -Infinity; this.wade = 0.18
    this.platforms = []; this.static = new Set(); this.dyn = new Set(); this.surf = null
    this.hash = new Map(); this.dirty = true
  }
  // ---------- 高度 ----------
  heightAt(x, z) {
    let y = this.base(x, z), top = y
    for (const p of this.platforms) { const v = platY(p, x, z); if (v !== null && v > top) top = v }
    return top
  }
  platformAt(x, z) { let r = null, b = -1e9; for (const p of this.platforms) { const v = platY(p, x, z); if (v !== null && v > b) { b = v; r = p } } return r }
  /** 可站立的台面（栈道、台阶、桥）。y→y2 沿局部 -Z→+Z 倾斜。 */
  addPlatform(p) {
    const q = { rot: 0, surface: 'wood', ...p }; q.c = Math.cos(q.rot); q.s = Math.sin(q.rot)
    this.platforms.push(q); this.dirty = true
    return () => { const i = this.platforms.indexOf(q); if (i >= 0) { this.platforms.splice(i, 1); this.dirty = true } }
  }
  surfaceAt(x, z) { const p = this.platformAt(x, z); if (p && platY(p, x, z) >= this.base(x, z)) return p.surface; return this.surf?.(x, z) || 'dirt' }

  // ---------- 碰撞体 ----------
  /** {type:'box',x,z,w,d,rot?} | {type:'circle',x,z,r}，返回移除函数 */
  addCollider(c) {
    const o = { ...c, rot: c.rot || 0 }                         // rot 传了 undefined 也要当 0，否则 cos=NaN，碰撞失效
    if (o.type === 'box') { o.c = Math.cos(o.rot); o.s = Math.sin(o.rot); o.br = Math.hypot(o.w, o.d) / 2 } else o.br = o.r
    this.static.add(o); this._link(o, true); this.dirty = true
    return () => { if (this.static.delete(o)) { this._link(o, false); this.dirty = true } }
  }
  /** 会动的圆（NPC）。ref 需有 {x,z,r,on} */
  addDynamic(ref) { this.dyn.add(ref); return () => this.dyn.delete(ref) }
  _link(o, add) {
    const b = o.br + 1
    for (let i = Math.floor((o.x - b) / HASH); i <= Math.floor((o.x + b) / HASH); i++) for (let j = Math.floor((o.z - b) / HASH); j <= Math.floor((o.z + b) / HASH); j++) {
      const k = i * 7919 + j; let s = this.hash.get(k); if (add) { if (!s) this.hash.set(k, s = new Set()); s.add(o) } else s?.delete(o)
    }
  }
  _near(x, z) { return this.hash.get(Math.floor(x / HASH) * 7919 + Math.floor(z / HASH)) }
  /** 把点推出碰撞体；返回是否有重叠 */
  _push(p, r, skip) {
    let hit = false
    const s = this._near(p.x, p.z)
    if (s) for (const o of s) if (pushOut(o, p, r)) { hit = true; if (o.type === 'circle') this._round = o }
    for (const o of this.dyn) if (o !== skip && o.on !== false && pushOut({ type: 'circle', x: o.x, z: o.z, r: o.r - this._soft }, p, r)) { hit = true; this._round = { x: o.x, z: o.z, br: o.r } }
    return hit
  }
  _ground(x, z) { // 不看碰撞体，只看边界/水/遮罩
    if (x < this.x0 + R || x > this.x1 - R || z < this.z0 + R || z > this.z1 - R) return false
    if (this.platforms.length && this.platformAt(x, z)) return true
    if (this.mask && !this.mask(x, z)) return false
    return this.base(x, z) > this.waterLevel - this.wade
  }
  walkable(x, z, r = R) {
    if (!this._ground(x, z)) return false
    const s = this._near(x, z); if (s) for (const o of s) if (overlap(o, x, z, r - 0.02)) return false
    return true
  }
  /** 带滑动的移动：从 p 出发走 (dx,dz)，就地修改 p，返回实际位移长度 */
  move(p, dx, dz, r = R, skip) {
    const sx = p.x, sz = p.z, len = Math.hypot(dx, dz); if (len < 1e-6) return 0
    const n = Math.ceil(len / 0.12)
    for (let i = 0; i < n; i++) {
      const y0 = this.heightAt(p.x, p.z)
      if (this._try(p, dx / n, dz / n, r, skip, y0)) continue
      // 正面走不通（水边、台阶边、斜墙）：左右偏转找最顺的方向，贴边滑
      let done = false
      for (const a of [0.3, -0.3, 0.65, -0.65, 1.0, -1.0, 1.3, -1.3]) {
        const k = Math.cos(a), c = Math.cos(a), s = Math.sin(a)
        if (this._try(p, (dx * c - dz * s) * k / n, (dx * s + dz * c) * k / n, r, skip, y0)) { done = true; break }
      }
      if (!done) break
    }
    return Math.hypot(p.x - sx, p.z - sz)
  }
  /** 主角被手指/键盘推着走：贴墙保速；遇到树、人、桌角自己绕过去；正对着墙就站住，不往旁边漂。
   *  （路人和剧情走位还用 move，不受影响） */
  glide(p, dx, dz, r = R, skip) {
    const sx = p.x, sz = p.z, len = Math.hypot(dx, dz); if (len < 1e-6) return 0
    const ux = dx / len, uz = dz / len, n = Math.ceil(len / 0.1), h = len / n; this._soft = .06   // 人的身子软一点，好擦肩过
    if (this._gt > 0) this._gt -= len; else this._gs = 0                      // 绕哪边：绕过去之前别改主意
    const wide = r
    for (let i = 0; i < n; i++) {
      if (this._sq && !this._over(p.x, p.z, wide - .02, skip)) this._sq = 0; r = this._sq || wide   // 正侧着身挤窄缝：出了缝再恢复
      const y0 = this.heightAt(p.x, p.z), q = { x: p.x + ux * h, z: p.z + uz * h }; this._round = null
      let hit = false; for (let k = 0; k < 5 && this._push(q, r, skip); k++) hit = true
      const ok = this._stand(q, y0) && !(hit && this._over(q.x, q.z, r - .02, skip)), fx = q.x - p.x, fz = q.z - p.z, f = (fx * ux + fz * uz) / h
      if (ok && (!hit || f > .97)) { p.x = q.x; p.z = q.z; continue }
      const o = this._round
      if (o && o.br < 1.3) { // 圆的：沿着切线绕
        const ox = p.x - o.x, oz = p.z - o.z, l = Math.hypot(ox, oz) || 1, c = ux * oz - uz * ox, s = this._gs || (c > 0 ? 1 : -1); if (this._side(p, oz / l * s, -ox / l * s, h * .96, r, skip, y0)) { this._gs = s; this._gt = .5; continue }
        if (this._side(p, -oz / l * s, ox / l * s, h * .96, r, skip, y0)) { this._gs = -s; this._gt = .5; continue }
      }
      if (ok && f > .1) { // 斜着蹭墙：顺着墙走，别慢下来
        const t = Math.hypot(fx, fz), want = h * Math.min(1, t / h * 1.35); p.x = q.x; p.z = q.z
        if (want > t + 1e-4) this._side(p, fx / t, fz / t, want - t, r, skip, y0); continue
      }
      let done = false // 正对着：半步以内有口子就蹭过去
      for (const o of [.12, .24, .36, .48, .6]) { for (const s of this._gs < 0 ? [-1, 1] : [1, -1]) { const nx = -uz * s, nz = ux * s; if (!this._gap(p, nx, nz, o, ux, uz, r, skip)) continue; if (this._side(p, nx, nz, Math.min(h * .96, o), r, skip, y0)) { this._gs = s; this._gt = .4; done = true; break } } if (done) break }
      if (done) continue
      if (hit && r > THIN) { for (const o of [0, .1, .2, .3, .4]) { for (const s of [1, -1]) { const nx = -uz * s, nz = ux * s; if (!this._gap(p, nx, nz, o, ux, uz, THIN, skip)) continue; const go = o ? this._side(p, nx, nz, Math.min(h * .96, o), THIN, skip, y0) : this._side(p, ux, uz, h * .8, THIN, skip, y0); if (go) { this._sq = THIN; done = true; break } } if (done) break } if (done) continue } // 两件东西中间的窄缝（四十公分往上）：侧身挤过去
      if (!hit) for (const a of [.3, -.3, .65, -.65, 1, -1, 1.25, -1.25]) { const c = Math.cos(a), s = Math.sin(a); if (this._side(p, ux * c - uz * s, ux * s + uz * c, h * Math.max(c, .7), r, skip, y0)) { done = true; break } } // 水边、坎边
      if (!done) break
    }
    this._soft = 0; return Math.hypot(p.x - sx, p.z - sz)
  }
  _stand(q, y0) { return q.x >= this.x0 + R && q.x <= this.x1 - R && q.z >= this.z0 + R && q.z <= this.z1 - R && this._ground(q.x, q.z) && Math.abs(this.heightAt(q.x, q.z) - y0) <= .42 }
  _over(x, z, r, skip) { const s = this._near(x, z); if (s) for (const o of s) if (overlap(o, x, z, r)) return true; for (const o of this.dyn) if (o !== skip && o.on !== false && Math.hypot(o.x - x, o.z - z) < o.r - this._soft + r) return true; return false }
  _side(p, x, z, d, r, skip, y0) {
    const q = { x: p.x + x * d, z: p.z + z * d }; for (let k = 0; k < 4 && this._push(q, r, skip); k++);
    if (!this._stand(q, y0) || this._over(q.x, q.z, r - .02, skip) || (q.x - p.x) * x + (q.z - p.z) * z < d * .3) return false
    p.x = q.x; p.z = q.z; return true
  }
  /** 往旁边让 o 米，前头是不是有路：两边都要站得住，过去以后还能走半米多 */
  _gap(p, nx, nz, o, ux, uz, r, skip) {
    const at = (x, z) => this._ground(x, z) && !this._over(x, z, r - .02, skip); let y = this.heightAt(p.x, p.z)
    const go = (x, z) => { if (!at(x, z)) return false; const h = this.heightAt(x, z); if (Math.abs(h - y) > .4) return false; y = h; return true }
    for (let s = .12; s < o + .01; s += .12) if (!go(p.x + nx * s, p.z + nz * s)) return false
    for (let s = .12; s < .7; s += .12) if (!go(p.x + nx * o + ux * s, p.z + nz * o + uz * s)) return false
    return true
  }
  _try(p, dx, dz, r, skip, y0) {
    const q = { x: p.x + dx, z: p.z + dz }
    for (let k = 0; k < 4 && this._push(q, r, skip); k++);
    q.x = clamp(q.x, this.x0 + R, this.x1 - R); q.z = clamp(q.z, this.z0 + R, this.z1 - R)
    if (!this._ground(q.x, q.z)) return false
    if (Math.abs(this.heightAt(q.x, q.z) - y0) > 0.42) return false
    if ((q.x - p.x) * dx + (q.z - p.z) * dz < 1e-5 * 0.1) return false // 没有前进
    p.x = q.x; p.z = q.z; return true
  }

  // ---------- 寻路 ----------
  _build() {
    if (!this.dirty) return
    const w = this.gw = Math.ceil(this.size[0] / CELL), h = this.gh = Math.ceil(this.size[1] / CELL)
    this.grid = new Uint8Array(w * h); this.gy = new Float32Array(w * h)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = this.x0 + (i + 0.5) * CELL, z = this.z0 + (j + 0.5) * CELL
      if (this.walkable(x, z)) { this.grid[j * w + i] = 1; this.gy[j * w + i] = this.heightAt(x, z) }
    }
    this.dirty = false
  }
  _cell(x, z) { return [clamp((x - this.x0) / CELL | 0, 0, this.gw - 1), clamp((z - this.z0) / CELL | 0, 0, this.gh - 1)] }
  _snap(i, j) { // 最近的可走格
    const w = this.gw, h = this.gh; if (this.grid[j * w + i]) return j * w + i
    for (let r = 1; r < 40; r++) {
      let best = -1, bd = 1e9
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue
        const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= w || y >= h || !this.grid[y * w + x]) continue
        const d = a * a + b * b; if (d < bd) { bd = d; best = y * w + x }
      }
      if (best >= 0) return best
    }
    return -1
  }
  /** 站不住的点（墙里、水里、图外）→ 最近的可走处；本来就能站则原样返回 */
  nearest(x, z) {
    if (this.walkable(x, z, R - 0.06)) return { x, z }
    this._build(); const k = this._snap(...this._cell(x, z)); return k < 0 ? null : { x: this.x0 + (k % this.gw + 0.5) * CELL, z: this.z0 + ((k / this.gw | 0) + 0.5) * CELL }
  }
  /** 直线可走？ */
  los(a, b) {
    const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.14); let y = this.heightAt(a.x, a.z)
    for (let i = 1; i <= n; i++) {
      const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (!this.walkable(x, z, R + 0.04)) return false
      const h = this.heightAt(x, z); if (Math.abs(h - y) > 0.4) return false; y = h
      for (const o of this.dyn) if (o.on !== false && !o.self && o !== a && Math.hypot(o.x - x, o.z - z) < o.r + R) return false
    }
    return true
  }
  /** 返回路径点数组 [{x,z}…]（不含起点）；走不到就去最近能到的地方；完全不行返回 null */
  path(a, b) {
    this._build()
    if (this.walkable(b.x, b.z) && this.los(a, b)) return [{ x: b.x, z: b.z }]
    const w = this.gw, h = this.gh, S = this._snap(...this._cell(a.x, a.z)), T = this._snap(...this._cell(b.x, b.z))
    if (S < 0 || T < 0) return null
    const N = w * h, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), st = new Uint8Array(N), tx = T % w, tz = T / w | 0
    const block = new Set()
    for (const o of this.dyn) if (o.on !== false && !o.self && o !== a) { const [ci, cj] = this._cell(o.x, o.z), k = Math.ceil((o.r + R) / CELL); for (let y = -k; y <= k; y++) for (let x = -k; x <= k; x++) if (Math.hypot(x, y) * CELL < o.r + R) block.add((cj + y) * w + ci + x) }
    block.delete(S); block.delete(T)
    const H = i => { const x = Math.abs(i % w - tx), z = Math.abs((i / w | 0) - tz); return Math.max(x, z) + 0.414 * Math.min(x, z) }
    const heap = [], F = new Float32Array(N)
    const push = i => { let k = heap.push(i) - 1; while (k) { const q = k - 1 >> 1; if (F[heap[q]] <= F[i]) break; heap[k] = heap[q]; k = q } heap[k] = i }
    const pop = () => { const r = heap[0], l = heap.pop(), n = heap.length; if (n) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && F[heap[c + 1]] < F[heap[c]]) c++; if (F[heap[c]] >= F[l]) break; heap[k] = heap[c]; k = c } heap[k] = l } return r }
    g[S] = 0; F[S] = H(S); push(S); let best = S, bh = H(S)
    while (heap.length) {
      const c = pop(); if (st[c]) continue; st[c] = 1; if (c === T) { best = T; break }
      const hc = H(c); if (hc < bh) { bh = hc; best = c }
      const cx = c % w, cz = c / w | 0
      for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) {
        if (!dx && !dz) continue; const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= w || z >= h) continue
        const i = z * w + x; if (st[i] || !this.grid[i] || block.has(i) || Math.abs(this.gy[i] - this.gy[c]) > 0.4) continue
        if (dx && dz && (!this.grid[cz * w + x] || !this.grid[z * w + cx])) continue
        const d = g[c] + (dx && dz ? 1.414 : 1); if (d < g[i]) { g[i] = d; from[i] = c; F[i] = d + H(i); push(i) }
      }
    }
    const pts = []; for (let i = best; i >= 0 && i !== S; i = from[i]) pts.push({ x: this.x0 + (i % w + 0.5) * CELL, z: this.z0 + ((i / w | 0) + 0.5) * CELL })
    pts.reverse(); if (!pts.length) return null
    if (best === T && this.walkable(b.x, b.z)) pts[pts.length - 1] = { x: b.x, z: b.z }
    // 拉直
    const out = []; let cur = { x: a.x, z: a.z }, i = 0
    while (i < pts.length) { let j = Math.min(pts.length - 1, i + 60); while (j > i && !this.los(cur, pts[j])) j--; out.push(pts[j]); cur = pts[j]; i = j + 1 }
    return out
  }
}
function platY(p, x, z) {
  const dx = x - p.x, dz = z - p.z, lx = dx * p.c - dz * p.s, lz = dx * p.s + dz * p.c
  if (Math.abs(lx) > p.w / 2 || Math.abs(lz) > p.d / 2) return null
  return p.y2 === undefined ? p.y : p.y + (p.y2 - p.y) * (lz / p.d + 0.5)
}
export function overlap(o, x, z, r) {
  const dx = x - o.x, dz = z - o.z
  if (o.type === 'circle') return dx * dx + dz * dz < (o.r + r) ** 2
  const lx = Math.abs(dx * o.c - dz * o.s) - o.w / 2, lz = Math.abs(dx * o.s + dz * o.c) - o.d / 2
  if (lx > r || lz > r) return false; if (lx < 0 || lz < 0) return true; return lx * lx + lz * lz < r * r
}
function pushOut(o, p, r) {
  const dx = p.x - o.x, dz = p.z - o.z
  if (o.type === 'circle') {
    const d = Math.hypot(dx, dz), m = o.r + r; if (d >= m) return false
    if (d < 1e-4) { p.x += m; return true } p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; return true
  }
  const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c, hw = o.w / 2, hd = o.d / 2
  const qx = clamp(lx, -hw, hw), qz = clamp(lz, -hd, hd); let ex = lx - qx, ez = lz - qz; const d = Math.hypot(ex, ez)
  if (d >= r) return false
  let nx, nz
  if (d > 1e-5) { nx = qx + ex / d * r; nz = qz + ez / d * r } else { // 已陷进去：从最近的边出来
    const px = hw - Math.abs(lx), pz = hd - Math.abs(lz)
    if (px < pz) { nx = Math.sign(lx || 1) * (hw + r); nz = lz } else { nx = lx; nz = Math.sign(lz || 1) * (hd + r) }
  }
  p.x = o.x + nx * o.c + nz * o.s; p.z = o.z - nx * o.s + nz * o.c; return true
}
