export class Emitter {
  constructor() { this._h = new Map() }
  on(type, fn) { if (!this._h.has(type)) this._h.set(type, new Set()); this._h.get(type).add(fn); return () => this.off(type, fn) }
  once(type, fn) { const off = this.on(type, a => { off(); fn(a) }); return off }
  off(type, fn) { this._h.get(type)?.delete(fn) }
  emit(type, a) { const s = this._h.get(type); if (s) for (const f of [...s]) { try { f(a) } catch (e) { console.error('[engine] 事件处理出错', type, e) } } }
}
