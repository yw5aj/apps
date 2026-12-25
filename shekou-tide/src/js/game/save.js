// Save data: autosave to localStorage when the browser allows it, always exportable as a short text code (versioned, checksummed).
const KEY = 'chaoqi-shekou-save', VERSION = 1, CAPS = 40, MISSIONS = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'coda'];
const PREFIX = 'CQSK';
export const freshSave = () => ({ v: VERSION, money: 88, missions: {}, gigs: {}, races: {}, caps: [], photos: [], stunts: {}, unlocked: [], garage: [], stats: {}, pos: null, tod: 17.4, cp: null, messages: [], played: 0, saved: 0, sea: {} });

const num = (x, d = 0, lo = -1e9, hi = 1e9) => Number.isFinite(+x) && x !== null ? Math.min(hi, Math.max(lo, +x)) : d;
const ints = (a, n) => Array.isArray(a) ? [...new Set(a.map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < n))].sort((x, y) => x - y) : [];
const words = (a, n = 60) => Array.isArray(a) ? [...new Set(a.filter((s) => typeof s === 'string' && s.length < 24))].slice(0, n) : [];
const table = (o, f, n = 40) => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).slice(0, n)) if (/^[\w:]{1,20}$/.test(k)) { const v = f(o[k]); if (v !== undefined) r[k] = v; } return r; };

/** The seaside notebook: counters, and small tables of numbers or number lists (fish, birds, postcards). */
const seaBook = (d) => { const r = {}, one = (v) => Array.isArray(v) ? v.slice(0, 4).map((x) => num(x, 0, -1e6, 1e7)) : Number.isFinite(v) ? num(v, 0, -1e6, 1e7) : undefined; if (d && typeof d === 'object') for (const k of Object.keys(d).slice(0, 20)) { if (!/^\w{1,16}$/.test(k)) continue; const v = d[k], q = v && typeof v === 'object' && !Array.isArray(v) ? table(v, one, 40) : one(v); if (q !== undefined) r[k] = q; } return r; };

/** Anything (old version, hand-edited, half broken) → a valid current save. Never throws. */
export function sanitize(d) {
  const s = freshSave(); if (!d || typeof d !== 'object') return s;
  s.money = Math.round(num(d.money, 0, 0, 99999999)); s.tod = num(d.tod, 17.4, 0, 24); s.played = num(d.played, 0, 0); s.saved = num(d.saved, 0, 0);
  s.missions = table(d.missions, (m) => m && typeof m === 'object' ? { medal: Math.round(num(m.medal, 0, 0, 3)), best: Math.round(num(m.best, 0, 0, 1e6)), n: Math.round(num(m.n, 1, 0, 9999)) } : undefined);
  s.gigs = table(d.gigs, (g) => g && typeof g === 'object' ? { best: Math.round(num(g.best, 0, 0, 1e7)), n: Math.round(num(g.n, 0, 0, 99999)), medal: Math.round(num(g.medal, 0, 0, 3)) } : undefined);
  s.races = table(d.races, (g) => g && typeof g === 'object' ? { best: num(g.best, 0, 0, 1e5), medal: Math.round(num(g.medal, 0, 0, 3)) } : undefined);
  s.caps = ints(d.caps, CAPS); s.photos = ints(d.photos, 8); s.stunts = table(d.stunts, (x) => num(x, undefined, 0, 999)); s.unlocked = words(d.unlocked);
  s.garage = Array.isArray(d.garage) ? d.garage.filter((g) => g && typeof g.type === 'string').slice(0, 16).map((g) => ({ type: g.type.slice(0, 16), color: Number.isFinite(g.color) ? g.color >>> 0 : null })) : [];
  s.stats = table(d.stats, (x) => Number.isFinite(x) ? x : undefined, 160); if (d.pos && Number.isFinite(d.pos.x) && Number.isFinite(d.pos.z)) s.pos = { x: num(d.pos.x, 0, -1500, 1500), z: num(d.pos.z, 0, -1500, 2500), yaw: num(d.pos.yaw) };
  if (d.cp && MISSIONS.includes(d.cp.id) && Number.isInteger(d.cp.stage)) s.cp = { id: d.cp.id, stage: d.cp.stage, snap: d.cp.snap && typeof d.cp.snap === 'object' ? d.cp.snap : null };
  s.messages = Array.isArray(d.messages) ? d.messages.filter((m) => m && typeof m.text === 'string').slice(0, 30).map((m) => ({ who: String(m.who || ''), text: m.text.slice(0, 80), read: !!m.read })) : []; s.sea = seaBook(d.sea);
  return s;
}
// ── text code ── positional array → JSON → UTF-8 → base64url, plus a 32-bit check so typos are caught instead of loaded.
const crc = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); h ^= h >>> 15; return (h >>> 0).toString(36).padStart(7, '0'); };
const b64 = (s) => { const b = new TextEncoder().encode(s); let r = ''; for (const c of b) r += String.fromCharCode(c); return btoa(r).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (s) => { const r = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(r, (c) => c.charCodeAt(0))); };
const bits = (list) => { let n = 0n; for (const i of list) n |= 1n << BigInt(i); return n.toString(36); };
const unbits = (s) => { let n = 0n; for (const c of String(s)) n = n * 36n + BigInt(parseInt(c, 36)); const r = []; for (let i = 0; n; i++, n >>= 1n) if (n & 1n) r.push(i); return r; };
export function encode(s) {
  const a = [s.money, Object.entries(s.missions).map(([k, m]) => [k, m.medal, m.best, m.n]), Object.entries(s.gigs).map(([k, g]) => [k, g.best, g.n, g.medal]), Object.entries(s.races).map(([k, g]) => [k, Math.round(g.best * 100) / 100, g.medal]), bits(s.caps), bits(s.photos),
    Object.entries(s.stunts).map(([k, v]) => [k, Math.round(v * 10) / 10]), s.unlocked, s.garage.map((g) => [g.type, g.color]), Object.entries(s.stats).map(([k, v]) => [k, Math.round(v * 10) / 10]), s.pos ? [Math.round(s.pos.x), Math.round(s.pos.z), Math.round(s.pos.yaw * 100) / 100] : 0, Math.round(s.tod * 100) / 100, Math.round(s.played), s.cp ? [s.cp.id, s.cp.stage] : 0, s.sea];
  const body = b64(JSON.stringify(a)); return `${PREFIX}${VERSION}-${crc(body)}-${body}`;
}
/** → {ok, data} or {ok:false, error} with a message for the player */
export function decode(code) {
  const m = /^CQSK(\d+)-([0-9a-z]{7})-([\w-]+)$/.exec(String(code || '').replace(/\s+/g, '')); if (!m) return { ok: false, error: '这不像存档码。它以 CQSK 开头，要整段复制。' };
  if (+m[1] > VERSION) return { ok: false, error: '这份存档来自更新的版本，请先刷新游戏。' }; if (crc(m[3]) !== m[2]) return { ok: false, error: '存档码不完整，好像少了几个字，请重新复制。' };
  try {
    const a = JSON.parse(unb64(m[3])), obj = (l, f) => Object.fromEntries(l.map(([k, ...r]) => [k, f(r)]));
    return { ok: true, data: sanitize({ money: a[0], missions: obj(a[1], ([medal, best, n]) => ({ medal, best, n })), gigs: obj(a[2], ([best, n, medal]) => ({ best, n, medal })), races: obj(a[3], ([best, medal]) => ({ best, medal })), caps: unbits(a[4]), photos: unbits(a[5]), stunts: obj(a[6], ([v]) => v), unlocked: a[7], garage: a[8].map(([type, color]) => ({ type, color })), stats: obj(a[9], ([v]) => v), pos: a[10] ? { x: a[10][0], z: a[10][1], yaw: a[10][2] } : null, tod: a[11], played: a[12], cp: a[13] ? { id: a[13][0], stage: a[13][1] } : null, sea: a[14] }) };
  } catch { return { ok: false, error: '存档码读不出来，请重新复制一次。' }; }
}

export function createSave(ctx, { storage } = {}) {
  let store = storage; if (store === undefined) { try { store = globalThis.localStorage; } catch { store = null; } }
  let data = freshSave(), available = true, dirty = false, timer = 0, loadedFrom = 'new';
  const read = (k) => { try { return store?.getItem(k) ?? null; } catch { available = false; return null; } };
  const write = (k, v) => { try { if (!store) throw 0; store.setItem(k, v); available = true; return true; } catch { available = false; return false; } };
  const parse = (t) => { try { return JSON.parse(t); } catch { return null; } };
  const raw = parse(read(KEY)) || parse(read(KEY + '-bak')); if (raw) { data = sanitize(raw); loadedFrom = 'storage'; }
  const apply = () => { ctx.state.money = data.money; ctx.state.stats = data.stats; };
  apply();
  const api = {
    get: () => data, get available() { return available; }, get source() { return loadedFrom; },
    has: () => Object.keys(data.missions).length > 0 || !!data.cp || data.played > 30,
    /** mark dirty; written within 2 s, or at once with commit(true) */
    commit(now = false) { dirty = true; if (now) return api.flush(); timer = Math.min(timer || 2, 2); return true; },
    flush() {
      dirty = false; timer = 0; data.money = Math.max(0, Math.round(ctx.state.money || 0)); data.saved = Date.now(); const p = ctx.player?.vehicle?.pos || ctx.player?.pos;
      const up = ctx.metro?.surface || ctx.seaside?.surface; if (p && !ctx.missions?.active && Number.isFinite(p.x)) data.pos = up ? { ...up } : { x: p.x, z: p.z, yaw: ctx.player.yaw || 0 }; if (Number.isFinite(ctx.tod)) data.tod = ctx.tod;
      const old = read(KEY); if (old && parse(old)) write(KEY + '-bak', old); return write(KEY, JSON.stringify(data));
    },
    reset() { data = freshSave(); apply(); ctx.bus.emit('save:loaded', { data }); api.flush(); return data; },
    exportCode() { data.money = Math.max(0, Math.round(ctx.state.money || 0)); return encode(data); },
    importCode(code) { const r = decode(code); if (!r.ok) return r; data = r.data; loadedFrom = 'code'; apply(); ctx.bus.emit('save:loaded', { data }); api.flush(); return { ok: true, data }; },
    summary() { const n = MISSIONS.filter((id) => data.missions[id]).length; return `${n} / ${MISSIONS.length} 章 · ¥${data.money} · 瓶盖 ${data.caps.length} / ${CAPS}`; },
    slots: [{ id: 0, get used() { return api.has(); }, get summary() { return api.summary(); } }],
    update(dt) { if (ctx.state.mode === 'play') data.played += dt; if (dirty && (timer -= dt) <= 0) api.flush(); else if (!dirty && (timer += dt) > 45 && ctx.state.mode === 'play') { timer = 0; api.flush(); } },
  };
  try { globalThis.addEventListener?.('pagehide', () => api.flush()); } catch { /* node */ }
  return api;
}
