// Focus navigation for every menu: arrows/WASD/D-pad/left stick move spatially between buttons, sliders react to left/right, B/Esc goes back.
// Keyboard events are swallowed in the capture phase while a screen is open so the game never sees them.
const SEL = 'button:not([disabled]),input,textarea,a[href],[data-nav]';
export function createNav(ui) {
  const seen = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
  const items = () => { const top = ui.topScreen(); return top ? [...top.el.querySelectorAll(SEL)].filter((e) => !e.disabled && e.tabIndex >= 0 && seen(e)) : []; };
  const focus = (e, sound = true) => { if (!e) return; const was = document.activeElement; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (sound && was !== e) ui.sound('move'); };
  function move(dx, dy) {
    const list = items(); if (!list.length) return; const cur = document.activeElement; if (!list.includes(cur)) return focus(list.find((e) => e.hasAttribute('data-first')) || list[0]);
    if (dx && (cur.type === 'range')) { cur.value = +cur.value + dx * (+cur.step || 1) * (cur.dataset.fast || 1); cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (dx && cur.__step) return cur.__step(dx);
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
    for (const e of list) {
      if (e === cur) continue; const b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
      const along = dx ? (bx - ax) * dx : (by - ay) * dy; if (along < 4) continue;
      const gap = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right), off = dx ? Math.abs(by - ay) : Math.abs(bx - ax);
      const s = along + gap * 4 + off * 0.35; if (s < bs) { bs = s; best = e; }
    }
    if (best) focus(best); else if (dy) focus(dy > 0 ? list[0] : list[list.length - 1]);
  }
  const DIR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  addEventListener('keydown', (e) => {
    const top = ui.topScreen(); if (!top) return; if (e.ctrlKey || e.metaKey || e.altKey) { e.stopImmediatePropagation(); return; }
    const typing = /TEXTAREA/.test(e.target?.tagName || ''); e.stopImmediatePropagation(); ui.setDevice('kb');
    if (e.code === 'Escape') { e.preventDefault(); return ui.back(); } if (typing) return;
    if (top.key?.(e.code, e.repeat) === true) { e.preventDefault(); return; }
    if (DIR[e.code]) { e.preventDefault(); return move(...DIR[e.code]); }
    if (e.code === 'Tab') { e.preventDefault(); const l = items(), i = l.indexOf(document.activeElement); if (e.repeat && l.length === 0) return; if (top.tabCloses && !e.shiftKey) return e.repeat ? undefined : ui.back(true); return focus(l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length]); }
    if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (e.repeat) return; const a = document.activeElement; if (a && top.el.contains(a) && a !== top.el) a.click(); else move(0, 1); }
    else if (e.code === 'Backspace') { e.preventDefault(); ui.back(); }
  }, true);
  // gamepad: polled only while a screen is open
  let prev = 0, rep = 0, repDir = '';
  function pad(dt) {
    const gp = ui.ctx.flags?.has?.('nopad') ? null : [...(navigator.getGamepads?.() || [])].find(Boolean); if (!gp) return; let bits = 0; gp.buttons.forEach((b, i) => { if (b.pressed) bits |= 1 << i; });
    const hit = (i) => (bits & (1 << i)) && !(prev & (1 << i)), top = ui.topScreen(), [ax = 0, ay = 0, rx = 0, ry = 0] = gp.axes; if (bits && bits !== prev) ui.setDevice('pad');
    if (top) {
      const dx = (bits >> 15 & 1) - (bits >> 14 & 1) || (Math.abs(ax) > 0.55 && Math.abs(ax) > Math.abs(ay) ? Math.sign(ax) : 0), dy = dx ? 0 : (bits >> 13 & 1) - (bits >> 12 & 1) || (Math.abs(ay) > 0.55 ? Math.sign(ay) : 0);
      if (top.stick) top.stick(ax, ay, rx, ry, (gp.buttons[7]?.value || 0) - (gp.buttons[6]?.value || 0), dt);
      if (!top.stick || (bits & 0xf000)) { const d = dx + ',' + dy; if (dx || dy) { if (d !== repDir) { move(dx, dy); rep = 0.38; } else if ((rep -= dt) <= 0) { move(dx, dy); rep = 0.11; } } repDir = dx || dy ? d : ''; } else repDir = '';
      if (hit(0)) { if (top.padA) top.padA(); else { const a = document.activeElement; if (a && top.el.contains(a) && a !== top.el) a.click(); else move(0, 1); } }
      else if (hit(1)) ui.back(); else if (hit(9)) ui.back(); else if (hit(2)) top.padX?.(); else if (hit(3)) top.padY?.();
    }
    prev = bits;
  }
  return { move, focus, items, pad, sync() { const gp = [...(navigator.getGamepads?.() || [])].find(Boolean); prev = 0; gp?.buttons.forEach((b, i) => { if (b.pressed) prev |= 1 << i; }); } };
}
