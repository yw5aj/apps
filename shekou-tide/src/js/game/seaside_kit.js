// Shared plumbing for the seaside: streamed zones, a small cast of people that respects the crowd's capacity, dialogue, money, and the on-screen gauges.
import * as THREE from 'three';
import { Geo, makeUber, mat, vary, M, PAT, Signs, U } from '../world/landmarks/kit.js';
export { Geo, makeUber, mat, vary, M, PAT, Signs, U, THREE };
export const { sin, cos, PI, hypot, min, max, abs, atan2, floor } = Math, TAU = PI * 2;

/** One set of materials for everything the seaside draws, so shaders are compiled once. */
export function createMats() {
  const lazy = {}; const get = (k, f) => lazy[k] ||= f();
  return { get solid() { return get('solid', () => makeUber()); }, get inst() { return get('inst', () => makeUber({ instanced: true })); }, get glass() { return get('glass', () => { const m = makeUber({ transparent: true, side: THREE.DoubleSide }); m.name = 'seaside-glass'; return m; }); } };
}
export const mesh = (geo, material, { cast = true, recv = true, name = 'seaside' } = {}) => { const m = new THREE.Mesh(geo, material); m.castShadow = cast; m.receiveShadow = recv; m.name = name; return m; };
const WHITE3 = [1, 1, 1];
/** Instanced uber mesh with a tint per instance (surfaces made with p = 1 take the tint). */
export function instanced(geo, material, n, { cast = false, name = 'seaside-i' } = {}) {
  geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3)); const m = new THREE.InstancedMesh(geo, material, n); m.count = 0; m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; m.name = name; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const C = new THREE.Color(); m.tint = (i, hex) => { if (hex) C.set(hex); else C.setRGB(...WHITE3); const a = geo.attributes.aTint; a.setXYZ(i, C.r, C.g, C.b); a.needsUpdate = true; }; return m;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3();
/** Place instance i at x,y,z with heading, pitch and roll. */
export function setInst(m, i, x, y, z, yaw = 0, pitch = 0, roll = 0, s = 1) { _e.set(pitch, yaw, roll); m.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e), _s.setScalar(s))); }

/** Everything the parts share. */
export function createKit(ctx) {
  const L = { low: 0, medium: 1, high: 2, ultra: 3 }[ctx.quality?.name] ?? 2, group = new THREE.Group(); group.name = 'seaside'; ctx.scene.add(group);
  const K = {
    ctx, group, tier: L, mats: createMats(), rng: ctx.rng(90210), people: new Set(),
    /** Is there room for n more people without starving the street crowd? */
    room: (n = 1) => { const c = ctx.characters; return !!c?.make && (c.free ? c.free() : 99) > 8 + n; },
    /** A person that belongs to the seaside. parent: moving things such as the boat. Returns null when the crowd is full. */
    person(o) {
      if (!K.room()) return null; const c = ctx.characters.make({ role: o.role, seed: o.seed ?? floor(K.rng() * 1e6), outfit: o.outfit }); if (c.ghost) return null; if (o.parent) o.parent.add(c.group);
      c.group.position.set(o.x || 0, o.y || 0, o.z || 0); c.group.rotation.y = o.yaw || 0; if (o.seatH) c.anim.st.seatH = o.seatH; c.setAnim(o.anim || 'idle', 0); if (o.prop) c.setProp(o.prop); if (o.overlay) c.setOverlay(o.overlay); c.home = o; K.people.add(c); return c;
    },
    drop(c) { if (!c) return null; K.people.delete(c); c.dispose(); return null; },
    /** A line on the subtitle bar. soft lines wait for a gap and are dropped when stale. */
    say(who, text, { dur, soft = true, by } = {}) { const d = dur || Math.min(7, 1.4 + text.length * 0.16); by?.say?.(Math.min(d, 0.6 + text.length * 0.13)); if (soft) ctx.bus.emit('subtitle', { who, text, dur: d }); else ctx.ui?.subtitle?.(who, text, d); return d; },
    toast(text, icon = 'dot', secs) { ctx.bus.emit('toast', { text, icon, secs }); },
    pay(n, why) { n = Math.round(n); if (!n) return; ctx.state.money = max(0, (ctx.state.money || 0) + n); ctx.bus.emit('money', { delta: n, total: ctx.state.money, why }); if (n > 0) K.sfx('cash'); },
    sfx: (name, o) => ctx.audio?.play?.(name, o), night: () => ctx.sun?.night ?? 0,
    wind() { const w = ctx.seasons?.wind; if (w && Number.isFinite(w.x) && Number.isFinite(w.z)) { const s = w.strength ?? 0.4, l = hypot(w.x, w.z); return { x: l > 1e-3 ? w.x / l : 0.35, z: l > 1e-3 ? w.z / l : -0.94, s }; } return { x: 0.35, z: -0.94, s: 0.42 }; },
    busy: () => !!ctx.missions?.active || !!ctx.cam?.inCutscene,
    /** Offer a context action at the player's feet; true on the frame it is taken. */
    offer(text, key = 'interact') { if (K.offered) return false; K.offered = true; const p = ctx.player; if (!p || ctx.missions?.prompt) return false; p.prompt = { key, text }; K.mine = true; if (ctx.input?.pressed?.(key)) { ctx.input.consume?.(key); return true; } return false; },
    begin() { K.offered = false; if (K.mine) { ctx.player.prompt = null; K.mine = false; } },
    floor: (x, z, y = 40) => { const h = ctx.ground?.standHeight?.(x, z, y); return Number.isFinite(h) ? h : 0; },
    water: (x, z) => ctx.water?.heightAt?.(x, z) ?? -1.6,
    /** No tree, shrub, bench or lamp within r metres. */
    clear(x, z, r) { const l = ctx.props?.items; if (!l) return true; for (const it of l) { const dx = it.x - x, dz = it.z - z; if (it.state !== 3 && dx * dx + dz * dz < (r + 0.7) ** 2) return false; } return true; },
    /** Subtle controller / phone buzz. */
    buzz(ms, k = 0.5) { if (ctx.settings?.vibrate === false) return; try { if (ctx.input?.device === 'touch') navigator.vibrate?.(ms); else if (ctx.input?.device === 'pad') [...(navigator.getGamepads?.() || [])].find(Boolean)?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: k, weakMagnitude: k }); } catch { /* unsupported */ } },
  };
  return K;
}

/** Streaming: a zone is built the first time somebody comes near, hidden (0 draw calls) and emptied of people when they leave. */
export function createZones(K) {
  const list = [], ctx = K.ctx;
  /** build() may be a generator: it is then spread over frames, and enter() follows on the frame after it is done (core/budget.js). */
  function construct(a) {
    if (a.built) return; if (!a.build) { a.built = true; return; } const slow = ctx.budget && (!ctx.flags?.has?.('auto') || ctx.flags.has('stream')); a.built = 'busy';
    if (slow) { ctx.budget.add('seaside ' + a.name, a.build, { priority: 4, done: () => { a.built = true; }, fail: () => { a.built = true; } }); return; }
    const g = a.build(); if (g && typeof g.next === 'function') while (!g.next().done); a.built = true;
  }
  return {
    list,
    add(z) { z.on = false; z.r ??= 180; list.push(z); return z; },
    update(dt) {
      const f = ctx.focus, c = ctx.camera?.position, far = c && (c.x - f.x) ** 2 + (c.z - f.z) ** 2 > 3600, x = far ? c.x : f.x, z = far ? c.z : f.z;
      for (const a of list) { const d = a.dist = max(0, hypot(x - a.x, z - a.z) - (a.size || 0)); if (!a.on && d < a.r) { if (!a.built) construct(a); if (a.built === true) { a.on = true; a.enter?.(); } } else if (a.on && d > a.r * 1.15 + 8) { a.on = false; a.leave?.(); } if (a.on) a.update?.(dt, d); }
    },
  };
}

// ───────────────────────────── on-screen pieces ─────────────────────────────
const CSS = `
.sea-hud{position:absolute;inset:0;pointer-events:none;z-index:3;font-family:inherit;color:#f7f3e8}.sea-hud .off,.sea-hud.off{display:none!important}
.sea-hud button{pointer-events:auto;font:inherit;color:inherit;border:0;cursor:pointer}
.sea-g{position:absolute;right:calc(31% + var(--sr,0px));top:50%;transform:translateY(-50%);width:26px;height:min(46vh,300px);background:rgba(7,36,43,.62);border-radius:13px;box-shadow:0 0 0 2px rgba(247,243,232,.22)}
.sea-g i{position:absolute;left:4px;right:4px;border-radius:9px}.sea-g .ok{background:linear-gradient(#8fd8cc,#5fb8a8);opacity:.5}.sea-g .hot{top:4px;background:linear-gradient(#ff5b1f,rgba(255,91,31,0));opacity:.85}.sea-g .v{height:8px;left:-7px;right:-7px;margin-bottom:-4px;background:#f7f3e8;border-radius:4px;box-shadow:0 1px 6px rgba(0,0,0,.5)}
.short .sea-g{height:min(38vh,300px)}.portrait .sea-g{right:calc(24px + var(--sr,0px));top:calc(50% - 30px);height:min(28vh,300px)}.touchy:has(.sea-g:not(.off)) .subs{max-width:min(46vw,420px);left:calc(40% + var(--sl,0px))}.portrait.touchy:has(.sea-g:not(.off)) .subs{max-width:72vw;left:calc(38vw + 8px)}.sea-g b{position:absolute;left:50%;transform:translateX(-50%);bottom:-28px;font-size:13px;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.7)}.sea-g em{position:absolute;left:50%;transform:translateX(-50%);top:-28px;font-style:normal;font-size:13px;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.sea-g.shake{animation:seaShake .09s infinite}@keyframes seaShake{0%{margin-right:-2px}50%{margin-right:2px}}
.sea-line{position:absolute;left:50%;bottom:calc(17% + var(--sb,0px));transform:translateX(-50%);width:min(340px,58vw);text-align:center;font-size:15px;font-weight:700;text-shadow:0 1px 4px rgba(0,0,0,.75)}.sea-line u{display:block;height:7px;margin:7px 0 0;border-radius:4px;background:rgba(7,36,43,.6);overflow:hidden;text-decoration:none}.sea-line u i{display:block;height:100%;width:100%;transform-origin:0 50%;background:#f0b23c;border-radius:4px}
.sea-tip{position:absolute;left:50%;bottom:calc(9% + var(--sb,0px));transform:translateX(-50%);display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;font-size:14px;font-weight:600;padding:6px 14px;border-radius:5px;background:rgba(7,36,43,.66);max-width:86vw}.sea-tip .key{margin-right:5px}
.sea-quit.off,.menu .sea-quit{display:none!important}.sea-quit{z-index:5;color:#f7f3e8;font:inherit;border:0;pointer-events:auto;position:absolute;left:50%;bottom:calc(9% + var(--sb,0px));transform:translateX(-50%);padding:10px 20px;border-radius:6px;background:rgba(7,36,43,.8)!important;font-weight:700!important;min-height:48px;min-width:112px;text-align:center!important}.portrait .sea-quit,.portrait .sea-line{left:36%}.portrait .sea-line{width:54vw;bottom:calc(20% + var(--sb,0px))}.short .sea-quit{left:25%}.short:has(.sea-scope:not(.off)) .sea-quit{left:calc(22px + var(--sl,0px));transform:none}.portrait:has(.sea-scope:not(.off)) .sea-quit{bottom:calc(24px + var(--sb,0px));left:34%}
.sea-bang{position:absolute;transform:translate(-50%,-100%);font-size:40px;font-weight:900;color:#ffd23c;text-shadow:0 2px 0 #7a2a00,0 0 18px rgba(255,160,40,.8);animation:seaBang .22s}@keyframes seaBang{0%{transform:translate(-50%,-60%) scale(.4)}70%{transform:translate(-50%,-110%) scale(1.25)}}
.sea-card{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(400px,88vw);background:#f7f3e8;color:#07242b;border-radius:8px;box-shadow:0 18px 60px rgba(0,0,0,.45);overflow:hidden;animation:seaCard .28s cubic-bezier(.2,1.3,.4,1)}@keyframes seaCard{0%{transform:translate(-50%,-44%) scale(.9);opacity:0}}
.sea-card canvas{display:block;width:100%;height:auto;background:#dbe9e4}#ui .sea-card h3{margin:12px 18px 2px;font-size:24px;display:flex;justify-content:space-between;align-items:baseline}.sea-card h3 small{font-size:15px;font-weight:700;color:#0e5563}#ui .sea-card p{margin:0 18px 12px;font-size:14.5px;line-height:1.55;color:#31505a}
.sea-card .new{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:3px;background:#ff5b1f;color:#fff;font-size:13px;vertical-align:4px}.sea-card .row{display:flex;gap:8px;padding:0 14px 14px}.sea-card .row button{flex:1;padding:11px 8px;border-radius:5px;background:#0e5563;color:#f7f3e8;font-weight:700;min-height:48px;display:flex;gap:7px;align-items:center;justify-content:center}.sea-card .row button+button{background:#d9e4de;color:#07242b}
.sea-scope{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 37vmin,rgba(4,10,12,.55) 38.5vmin,#04090b 41vmin)}.sea-scope:before,.sea-scope:after{content:"";position:absolute;left:50%;top:50%;background:rgba(247,243,232,.38)}.sea-scope:before{width:1px;height:9vmin;margin-top:-4.5vmin}.sea-scope:after{height:1px;width:9vmin;margin-left:-4.5vmin}
.sea-name{position:absolute;left:50%;top:calc(50% + 28vmin);transform:translateX(-50%);font-size:17px;font-weight:700;text-shadow:0 1px 5px #000;white-space:nowrap;text-align:center}.sea-name small{display:block;font-size:13px;font-weight:500;opacity:.85}
#ui:not(.touchy):has(.sea-tip:not(.off)) .subs{bottom:auto;top:calc(15% + var(--st,0px))}.sea-tip{z-index:2}#ui:has(.sea-scope:not(.off)) .prompt{visibility:hidden}#ui:has(.sea-scope:not(.off)) .subs{z-index:4}
.sea-flash{position:absolute;inset:0;background:#fff;opacity:0}.sea-flash.go{animation:seaFlash .45s}@keyframes seaFlash{0%{opacity:.95}}
.sea-app{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(760px,94vw);max-height:88vh;display:flex;flex-direction:column;background:#f7f3e8;color:#07242b;border-radius:10px;overflow:hidden;box-shadow:0 20px 70px rgba(0,0,0,.5)}
.sea-app header{display:flex;align-items:center;gap:6px;padding:10px 12px;background:#0b3f4b;color:#f7f3e8;flex-wrap:wrap}.sea-app header h2{margin:0 auto 0 6px;font-size:21px}.sea-app header button{padding:9px 14px;border-radius:5px;background:transparent;font:inherit;font-weight:700;color:#cfe3df;border:0;cursor:pointer;min-height:48px}.sea-app header button.on{background:#f0b23c;color:#07242b}
.sea-app main{overflow:auto;padding:14px 16px 18px;-webkit-overflow-scrolling:touch}.sea-app table{width:100%;border-collapse:collapse;font-size:16px}.sea-app td{padding:9px 6px;border-bottom:1px solid rgba(7,36,43,.12)}.sea-app td:last-child{text-align:right}.sea-app tr.now td{font-weight:800;color:#c23f0c}
.sea-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.sea-grid figure{margin:0;background:#e6ece4;border-radius:7px;padding:8px 10px 10px;font-size:13.5px;line-height:1.45}.sea-grid canvas{width:100%;display:block}.sea-grid b{display:block;font-size:16px}.sea-grid .q{opacity:.42;filter:grayscale(1)}
.sea-app p{margin:0 0 12px;line-height:1.6}.sea-app .go{padding:10px 18px;border-radius:5px;border:0;background:#0e5563;color:#f7f3e8;font:inherit;font-weight:700;cursor:pointer;min-height:44px;margin:12px 8px 0 0}
@media (max-height:560px){.sea-card{top:50%;width:min(560px,92vw)}.sea-card canvas{height:140px;object-fit:contain}.sea-g{height:44vh}.sea-app{max-height:94vh}}`;
export function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
/** The seaside's own HUD layer: created on first use. */
export function createPanel(K) {
  let root = null; const ctx = K.ctx;
  const P = {
    get root() { if (!root) { document.head.append(el('style', '', CSS)); root = el('div', 'sea-hud'); (ctx.uiRoot || document.body).append(root); } return root; },
    get touch() { return ctx.input?.device === 'touch' || !!ctx.ui?.touch; },
    key(a) { const d = ctx.input?.device || 'kb', kb = { interact: 'E', enter: 'F', jump: '空格', sprint: 'Shift', move: 'A D', updown: 'W S', look: '鼠标' }, pad = { interact: 'X', enter: 'Y', jump: 'A', sprint: 'B', move: '左摇杆', updown: '左摇杆', look: '右摇杆' }; if (d === 'touch') return { interact: '互动', enter: '返回', jump: '跳', sprint: '跑', move: '左摇杆', updown: '左摇杆', look: '拖动屏幕' }[a] || a; return (d === 'pad' ? pad : kb)[a] || a; },
    /** Row of key hints: [['interact','按住蓄力'],…] */
    tip(rows) { P.tipEl ||= P.root.appendChild(el('div', 'sea-tip off')); const s = rows ? rows.map(([k, t]) => `<span><kbd class="key">${P.key(k)}</kbd>${t}</span>`).join('') : ''; if (s !== P.tipS) { P.tipS = s; P.tipEl.innerHTML = s; P.tipEl.classList.toggle('off', !s); } },
    /** A tappable way out for touch screens. */
    quit(text, fn) { P.quitEl ||= (P.root, ctx.uiRoot || document.body).appendChild(el('button', 'sea-quit off')); /* outside .sea-hud: above the look and stick areas of the touch layer */ const on = !!text && P.touch; P.quitFn = fn; if (P.quitS !== text || P.quitOn !== on) { P.quitS = text; P.quitOn = on; P.quitEl.textContent = text || ''; P.quitEl.classList.toggle('off', !on); P.quitEl.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); P.quitFn?.(); }; } if (on && P.tipEl) P.tipEl.style.bottom = 'calc(9% + 54px)'; else if (P.tipEl) P.tipEl.style.bottom = ''; },
    flash() { P.flashEl ||= P.root.appendChild(el('div', 'sea-flash')); P.flashEl.classList.remove('go'); void P.flashEl.offsetWidth; P.flashEl.classList.add('go'); },
    show(on) { if (root) root.classList.toggle('off', !on); },
  };
  return P;
}
