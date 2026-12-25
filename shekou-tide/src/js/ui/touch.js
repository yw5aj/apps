// Touch controls. Left half: floating stick (or steering pads). Anywhere else: drag to look. Right cluster: pedals and actions. Every finger is tracked on its own.
import { h, icon, toggle, setText } from './dom.js';
import { clamp } from '../core/util.js';
export function createTouch(ctx, ui) {
  const inp = ctx.input, el = (c, ...k) => h('div', { class: c }, ...k), knob = el('knob'), base = el('stick off', knob), zone = el('tc-zone', base), look = el('tc-look');
  const held = new Map();                                                              // pointerId → release()
  const buzz = (ms) => { if (ctx.settings.vibrate !== false) try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };
  function btn(name, ic, label, cls, { tap, axis, hold } = {}) {
    const lab = h('span', null, label), b = h('div', { class: 'tb ' + cls, 'data-act': name, role: 'button', 'aria-label': label, html: icon(ic) }); b.append(lab); b.label = lab;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (held.has(e.pointerId)) return; try { b.setPointerCapture(e.pointerId); } catch { /* synthetic */ } ui.setDevice('touch'); b.classList.add('down'); buzz(8);
      if (ROLL.has(name)) { rollStart(b, e); return; } if (tap) { typeof tap === 'function' ? tap() : inp.tap(name); } else { if (hold) inp.tap(name); inp.setVirtual(name, axis ? 1 : true); } held.set(e.pointerId, () => { b.classList.remove('down'); if (!tap) inp.setVirtual(name, axis ? 0 : false); }); });
    return b;
  }
  // 油门 / 漂移 / 冲刺 share one thumb: a finger in the gap presses both, and one that starts on the gas may roll onto the others without letting go
  const ROLL = new Set(['throttle', 'handbrake', 'boost']);
  function rollStart(b, e) {
    const R = [B.gas, B.drift, B.boost].map((q) => { const r = q.getBoundingClientRect(); return { q, x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 + 13, n: q.dataset.act, on: false }; }), set = (o, v) => { if (o.on === v) return; o.on = v; o.q.fingers = (o.q.fingers || 0) + (v ? 1 : -1); const d = o.q.fingers > 0; o.q.classList.toggle('down', d); inp.setVirtual(o.n, o.n === 'throttle' ? +d : d); if (v && o.q !== b) buzz(8); };
    const at = (x, y) => { let any = false; for (const o of R) { o.hit = Math.hypot(x - o.x, y - o.y) < o.r; any ||= o.hit; } if (any) for (const o of R) set(o, o.hit || o.q === b && b === B.gas); };   // wandering off keeps what was held
    b.classList.remove('down'); for (const o of R) if (o.q === b) set(o, true); at(e.clientX, e.clientY); b.onpointermove = (m) => { if (m.pointerId === e.pointerId) at(m.clientX, m.clientY); };
    held.set(e.pointerId, () => { b.onpointermove = null; for (const o of R) set(o, false); });
  }
  /** A thumb that lands between two of them (on the open screen) takes the nearest one, and with it both. */
  function gap(e) { if (!ui.driving) return null; let n = 0, best = null, bd = 1e9; for (const q of [B.gas, B.drift, B.boost]) { const r = q.getBoundingClientRect(), d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) - r.width / 2; if (r.width && d < 13) n++; if (r.width && d < bd) { bd = d; best = q; } } return n > 1 ? best : null; }
  const B = {
    gas: btn('throttle', 'gas', '油门', 'gas big', { axis: true }), brake: btn('brake', 'brake', '刹车', 'brake', { axis: true }), drift: btn('handbrake', 'drift', '漂移', 'drift'), boost: btn('boost', 'boost', '冲刺', 'boost hot'),
    exit: btn('enter', 'exit', '下车', 'exit sm', { tap: true }), horn: btn('horn', 'horn', '喇叭', 'horn sm'), radio: btn('radio', 'radio', '电台', 'rad sm', { tap: true }), view: btn('camera', 'view', '视角', 'view sm', { tap: true }), back: btn('lookback', 'lookback', '看后', 'lback sm'),
    jump: btn('jump', 'jump', '跳', 'jump', { tap: true }), run: btn('sprint', 'sprint', '跑', 'run big'), enter: btn('enter', 'enter', '上车', 'enter hot', { tap: true }), use: btn('interact', 'hand', '互动', 'use hot', { hold: true }), useCar: btn('interact', 'hand', '互动', 'usecar hot', { tap: true }),
    fix: btn('reset', 'reset', '扶正', 'fix sm', { tap: true }), left: btn('left', 'left', '左', 'sl'), right: btn('right', 'right', '右', 'sr'),
  };
  B.left.querySelector('span').remove(); B.right.querySelector('span').remove();
  const car = el('tc-car', B.gas, B.brake, B.drift, B.boost, B.exit, B.horn, B.radio, B.view, B.back, B.useCar, B.fix), foot = el('tc-foot', B.run, B.jump, B.enter, B.use, el('tc-dummy')), pads = el('tc-pads', B.left, B.right);
  const mini = h('div', { class: 'tc-map', role: 'button', 'aria-label': '打开地图' }), top = el('tc-top', btn('phone', 'phone', '手机', 'sm', { tap: () => ui.openPhone() }), btn('pause', 'pause', '暂停', 'sm', { tap: () => ui.pause() }));
  mini.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); ui.setDevice('touch'); ui.openMap(); });
  const root = el('touch off', look, zone, pads, foot, car, mini, top);
  // floating stick
  const S = { id: null, x: 0, y: 0 }, RAD = 56;
  zone.addEventListener('pointerdown', (e) => { if (S.id !== null || e.button > 0) return; e.preventDefault(); ui.setDevice('touch'); S.id = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
    const r = zone.getBoundingClientRect(); S.x = clamp(e.clientX, r.left + RAD + 8, r.right - 8); S.y = clamp(e.clientY, r.top + RAD, r.bottom - RAD - 6); base.style.transform = `translate(${S.x - r.left}px,${S.y - r.top}px)`; toggle(base, 'off', false); held.set(e.pointerId, endStick); stick(e); });
  function stick(e) {
    let dx = e.clientX - S.x, dy = e.clientY - S.y; const d = Math.hypot(dx, dy), k = d > RAD ? RAD / d : 1; dx *= k; dy *= k; knob.style.transform = `translate(${dx}px,${dy}px)`; const dead = (v) => Math.abs(v) < 0.1 ? 0 : (v - Math.sign(v) * 0.1) / 0.9;
    const nx = dead(dx / RAD), ny = dead(dy / RAD); if (ui.driving) { inp.setVirtual('steer', Math.sign(nx) * Math.pow(Math.abs(nx), 1.35)); inp.setVirtual('moveX', 0); inp.setVirtual('moveY', 0); } else { inp.setVirtual('moveX', nx); inp.setVirtual('moveY', -ny); inp.setVirtual('steer', 0); }
  }
  function endStick() { S.id = null; toggle(base, 'off', true); for (const n of ['steer', 'moveX', 'moveY']) inp.setVirtual(n, 0); }
  // look: the open part of the screen
  const L = { id: null, x: 0, y: 0 };
  look.addEventListener('pointerdown', (e) => { if (e.button > 0) return; const g = gap(e); if (g) { e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch { /* synthetic */ } ui.setDevice('touch'); buzz(8); rollStart(g, e); return; } if (L.id !== null) return; e.preventDefault(); if (e.pointerType !== 'mouse') ui.setDevice('touch'); L.id = e.pointerId; L.x = e.clientX; L.y = e.clientY; try { look.setPointerCapture(e.pointerId); } catch { /* synthetic */ } held.set(e.pointerId, () => { L.id = null; }); });
  root.addEventListener('pointermove', (e) => { if (e.pointerId === S.id) stick(e); else if (e.pointerId === L.id) { inp.addLook((e.clientX - L.x) * 1.9, (e.clientY - L.y) * 1.6); L.x = e.clientX; L.y = e.clientY; } });
  const up = (e) => { const f = held.get(e.pointerId); if (f) { held.delete(e.pointerId); f(); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  function releaseAll() { for (const f of held.values()) f(); held.clear(); steerPads(); }
  let padSteer = 0; const steerPads = () => { const s = (B.right.classList.contains('down') ? 1 : 0) - (B.left.classList.contains('down') ? 1 : 0); if (s !== padSteer || s) { padSteer = s; inp.setVirtual('steer', s); } };
  const doc = document; for (const ev of ['gesturestart', 'gesturechange']) doc.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
  let lastEnd = 0; doc.addEventListener('touchend', (e) => { const t = Date.now(); if (t - lastEnd < 350 && !e.target.closest?.('button,input,textarea,a,[role=button]') && e.cancelable) e.preventDefault(); lastEnd = t; }, { passive: false });
  doc.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false }); root.addEventListener('contextmenu', (e) => e.preventDefault());
  let wasDriving = null, on = false, stuck = 0, fixT = 0;
  return {
    root, releaseAll, buttons: B,
    update(active, p) {
      const show = active && ui.touch; if (show !== on) { on = show; toggle(root, 'off', !show); if (!show) releaseAll(); } if (!show) return;
      const d = !!p.vehicle; if (d !== wasDriving) { wasDriving = d; releaseAll(); toggle(root, 'driving', d); }
      const pads = d && ctx.settings.steerMode === 'pads'; toggle(root, 'padmode', pads); if (pads) steerPads(); toggle(root, 'swap', !!ctx.settings.leftHanded); toggle(ui.root, 'fishing', !!ctx.seaside?.fish?.state);
      const pr = ui.hud.currentPrompt(), use = pr?.action === 'interact'; toggle(B.use, 'off', !use || d); toggle(B.useCar, 'off', !use || !d); if (use) { const w = pr.text.split(/[：:，,（( ]/)[0], s = w.length > 4 ? w.slice(0, 4) : w || '互动'; setText(B.use.label, s); setText(B.useCar.label, s); }
      const tr = ctx.state.transit?.inside ? ctx.state.transit : null; toggle(B.enter, 'off', !(ui.nearCar || tr) || d); setText(B.enter.label, tr ? tr.leave || '下车' : '上车'); const sat = !d && !tr && !!ctx.food?.play?.seat; toggle(B.run, 'off', sat); setText(B.jump.label, tr ? '快进' : sat ? '起身' : '跳'); setText(B.run.label, tr ? '视角' : '跑'); if (d) { toggle(B.boost, 'full', (p.vehicle.boost ?? 0) > 0.25); setText(B.exit.label, p.vehicle.isBoat ? '离船' : '下车'); const ped = !!p.vehicle.spec?.pedal; setText(B.gas.label, ped ? '蹬' : '油门'); setText(B.drift.label, ped ? '兔跳' : '漂移'); setText(B.horn.label, ped ? '打铃' : '喇叭'); stuck = Math.abs(p.speed) < 1.2 && (inp.axis.throttle > 0.5 || inp.axis.brake > 0.5) || p.vehicle.flipped ? stuck + 1 : 0; if (stuck > 80) fixT = 300; else if (fixT > 0) fixT--; } toggle(B.fix, 'off', !d || fixT <= 0);
    },
  };
}
