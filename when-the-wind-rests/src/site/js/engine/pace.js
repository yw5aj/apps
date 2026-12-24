// 帧节奏与自动画质。纯逻辑，不碰 DOM/three，tools/perf/pace_test.mjs 在 node 里测。

/** 触屏设备当手机看：贴图小一号、MSAA 减半 */
export const isPhone = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900

/**
 * 帧率上限。120Hz 的屏上每两次刷新画一帧，保证间隔均匀；上限不能整除刷新率时宁可多画不抖（90Hz 屏上限 60 → 跑 90）。
 * due(now) 返回这次 rAF 该不该画。
 */
export class Pacer {
  constructor(cap = 60) { this.cap = cap; this.raw = []; this.hz = 60; this.last = 0; this.prev = 0 }
  get target() { return 1000 / this.hz * this.every }
  get every() { return Math.max(1, Math.floor(this.hz / this.cap + 0.15)) }
  reset() { this.last = this.prev = 0; this.raw.length = 0 }
  due(now) {
    if (this.prev) { const d = now - this.prev; if (d > 2 && d < 60) { this.raw.push(d); if (this.raw.length >= 40) { const s = this.raw.sort((a, b) => a - b); this.hz = Math.max(30, Math.round(1000 / s[8])); this.raw = [] } } } // 取偏快的那一档：没画的那几次 rAF 才是真实刷新间隔
    this.prev = now
    if (this.last && now - this.last < this.target - 500 / this.hz) return false
    this.last = now; return true
  }
}

/** 画质阶梯：同一档里先降分辨率，再降档 */
export const LADDER = [['high', 1], ['high', 0.85], ['medium', 1], ['medium', 0.86], ['medium', 0.74], ['low', 1], ['low', 0.85], ['low', 0.7]]
const WIN = 90
/**
 * 自动画质。tick(间隔 ms, 目标 ms) → 需要换挡时返回 [档名, 分辨率倍率]，否则 null。
 *  降：连续两个窗口（约 3 秒）明显掉帧降一级；特别慢（不到目标一半）立刻降两级。
 *  升：只在同一档内把分辨率升回去，要稳 18 秒；升完又掉就退回，并把下次尝试推迟 3 倍 —— 不会来回跳。
 *  档位只在换地图（黑场）时才允许往回升一次。
 */
export class AutoQuality {
  constructor(start) { this.top = this.i = Math.max(0, LADDER.findIndex(l => l[0] === start)); this.f = []; this.bad = 0; this.good = 0; this.need = 12; this.skip = 30; this.climbed = 0; this.banned = new Set(); this.stall = 0 }
  get cur() { return LADDER[this.i] }
  hold(n = 45) { this.skip = Math.max(this.skip, n); this.f.length = 0 } // 载图、弹窗之后头几帧不算
  tick(ms, target = 1000 / 60) {
    if (ms > 400) { // 偶尔一下是切后台、断点；连着来就是真的带不动，直接到省电档
      this.f.length = 0; if (++this.stall < 5) return null
      this.stall = 0; const low = LADDER.findIndex(l => l[0] === 'low'); return this._to(this.i < low ? low : this.i + 1)
    }
    this.stall = 0; if (this.skip > 0) { this.skip--; return null }
    const F = this.f; F.push(ms); if (F.length < WIN && !(F.length >= 24 && F.reduce((a, b) => a + b) > 2500)) return null
    const s = F.sort((a, b) => a - b), med = s[s.length >> 1], p80 = s[Math.floor(s.length * 0.8)]; this.f = []
    if (med > target * 1.17 || p80 > target * 1.6) {
      this.good = 0; const severe = med > target * 2
      if (this.climbed > 0) { this.climbed = 0; this.need = Math.min(150, this.need * 3); return this._to(this.i + 1) } // 刚升就掉：退回去
      if (++this.bad < 2 && !severe) return null
      return this._to(this.i + (severe ? 2 : 1))
    }
    this.bad = 0; if (this.climbed) this.climbed--
    if (++this.good >= this.need && this.i > this.top && LADDER[this.i - 1][0] === this.cur[0]) { this.climbed = 3; return this._to(this.i - 1) }
    return null
  }
  /** 换地图时问一声：要不要回到上一档 */
  onMap() {
    this.hold(60); if (this.i <= this.top || this.good < 6 || LADDER[this.i - 1][0] === this.cur[0] || this.banned.has(this.i)) return null
    this.banned.add(this.i); this.climbed = 3; return this._to(this.i - 1) // 每一级只试一次
  }
  _to(i) { i = Math.min(LADDER.length - 1, Math.max(this.top, i)); this.bad = this.good = 0; this.skip = 30; if (i === this.i) return null; this.i = i; return this.cur }
}
