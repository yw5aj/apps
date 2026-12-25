// Tiny event bus. on() returns an unsubscribe function.
export function createBus() {
  const map = new Map();
  return {
    on(name, fn) { if (!map.has(name)) map.set(name, new Set()); map.get(name).add(fn); return () => map.get(name)?.delete(fn); },
    once(name, fn) { const off = this.on(name, (p) => { off(); fn(p); }); return off; },
    emit(name, payload) { const s = map.get(name); if (s) for (const fn of [...s]) { try { fn(payload); } catch (e) { console.error('[bus]', name, e); } } },
  };
}
