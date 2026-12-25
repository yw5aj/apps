// One input object fed by keyboard, mouse, gamepad and the touch UI.
import { clamp } from './util.js';
const KEYS = {
  KeyF: ['enter'], KeyE: ['interact'], Space: ['jump', 'handbrake', 'confirm'], ShiftLeft: ['sprint', 'boost'], ShiftRight: ['sprint', 'boost'], KeyH: ['horn'], KeyV: ['camera'],
  KeyR: ['radio'], KeyM: ['map'], Tab: ['phone'], KeyT: ['phone'], Escape: ['pause'], KeyP: ['pause'], KeyC: ['lookback'], Backspace: ['reset'], Enter: ['confirm'], KeyL: ['lights'], KeyQ: ['taunt'],
};
const PAD = { 0: ['jump', 'handbrake', 'confirm'], 1: ['sprint', 'boost', 'back'], 2: ['interact'], 3: ['enter'], 4: ['lookback'], 5: ['horn'], 8: ['map'], 9: ['pause'], 11: ['camera'], 12: ['phone'], 15: ['radio'] };
export function createInput(ctx, dom) {
  const keys = new Set(), virt = {}, downNow = new Set(), downPrev = new Set(), tapped = new Set(); let mdx = 0, mdy = 0, drag = false, wheel = 0;
  const axis = { throttle: 0, brake: 0, steer: 0, moveX: 0, moveY: 0, lookX: 0, lookY: 0, zoom: 0 };
  let rumbleT = 0, rumbleP = 0;
  const typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '');
  addEventListener('keydown', (e) => { if (typing(e)) return; if (KEYS[e.code] || /^Arrow|^Key[WASD]$/.test(e.code)) e.preventDefault(); if (!e.repeat) for (const n of KEYS[e.code] || []) tapped.add(n); keys.add(e.code); input.device = 'kb'; });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => { keys.clear(); drag = false; });
  dom.addEventListener('mousedown', (e) => { if (e.button === 0 || e.button === 2) drag = true; if (ctx.state?.mode === 'play' && !ctx.settings.isTouch) input.lockPointer(); });
  addEventListener('mouseup', () => { drag = false; });
  dom.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('mousemove', (e) => { if (document.pointerLockElement === dom || drag) { mdx += e.movementX || 0; mdy += e.movementY || 0; } });
  dom.addEventListener('wheel', (e) => { wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  const input = {
    axis, device: 'kb', enabled: true,
    lockPointer() { try { const p = dom.requestPointerLock?.(); p?.catch?.(() => {}); } catch { /* sandbox refused: drag-to-look still works */ } },
    unlockPointer() { try { document.exitPointerLock?.(); } catch { /* ignore */ } },
    setVirtual(name, value) { virt[name] = value; if (value) input.device = 'touch'; },   // touch UI: names of buttons or axes; lookX/lookY accumulate
    /** Pad motors (strong = low thud, weak = buzz, 0..1) or the phone's buzzer. Quietly does nothing where there is neither. */
    rumble(strong, weak = strong, ms = 120) {
      if (ctx.settings.vibrate === false || strong + weak < 0.04) return; const now = performance.now(), power = strong * 1.4 + weak; if (now < rumbleT && power < rumbleP) return; rumbleT = now + ms; rumbleP = power;
      try { if (input.device === 'pad') { const gp = [...(navigator.getGamepads?.() || [])].find(Boolean); gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(strong), weakMagnitude: clamp(weak) })?.catch?.(() => {}); } else if (input.device === 'touch' && strong > 0.25) navigator.vibrate?.(Math.round(Math.min(ms, 90) * clamp(strong))); } catch { /* no motors */ }
    },
    addLook(dx, dy) { mdx += dx; mdy += dy; },
    tap(name) { tapped.add(name); },
    down: (n) => downNow.has(n), pressed: (n) => downNow.has(n) && !downPrev.has(n), released: (n) => !downNow.has(n) && downPrev.has(n),
    consume(n) { downPrev.add(n); },
    update(dt) {
      downPrev.clear(); for (const n of downNow) downPrev.add(n); downNow.clear();
      for (const c of keys) for (const n of KEYS[c] || []) downNow.add(n);
      for (const n in virt) if (virt[n] === true) downNow.add(n);
      for (const n of tapped) { downNow.add(n); downPrev.delete(n); } tapped.clear();
      const k = (...c) => c.some((x) => keys.has(x)) ? 1 : 0;
      let mx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + (+virt.moveX || 0), my = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + (+virt.moveY || 0);
      let st = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + (+virt.steer || 0), th = k('KeyW', 'ArrowUp') + (+virt.throttle || 0), br = k('KeyS', 'ArrowDown') + (+virt.brake || 0);
      let lx = mdx * 0.0024, ly = mdy * 0.0024; mdx = mdy = 0;
      const gp = ctx.flags?.has('nopad') ? null : [...(navigator.getGamepads?.() || [])].find(Boolean);
      if (gp) {
        const dz = (v) => Math.abs(v) < 0.14 ? 0 : (v - Math.sign(v) * 0.14) / 0.86; const [a0 = 0, a1 = 0, a2 = 0, a3 = 0] = gp.axes;
        mx += dz(a0); my -= dz(a1); st += dz(a0); lx += dz(a2) * 2.6 * dt; ly += dz(a3) * 2 * dt; th += gp.buttons[7]?.value || 0; br += gp.buttons[6]?.value || 0;
        gp.buttons.forEach((b, i) => { if (b.pressed) { input.device = 'pad'; for (const n of PAD[i] || []) downNow.add(n); } });
      }
      const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
      const on = input.enabled ? 1 : 0, sens = ctx.settings.sensitivity;
      axis.moveX = mx * on; axis.moveY = my * on; axis.steer = clamp(st, -1, 1) * on; axis.throttle = clamp(th) * on; axis.brake = clamp(br) * on;
      axis.lookX = lx * sens; axis.lookY = ly * sens * (ctx.settings.invertY ? -1 : 1); axis.zoom = wheel; wheel = 0;
      if (!input.enabled) for (const n of [...downNow]) if (!['pause', 'confirm', 'interact', 'back', 'phone', 'map'].includes(n)) downNow.delete(n);
    },
  };
  return input;
}
