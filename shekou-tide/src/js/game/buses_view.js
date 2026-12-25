// What the bus service looks like outside the vehicles: live boards at the stops, bay markings, the LED strip inside the bus, and the passenger's HUD strip.
import * as THREE from 'three';
import { etaText, loopPoints } from './buses_lines.js';
const F = '"PingFang SC","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (cv, aniso = 4) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };

/** Yellow bus boxes on the asphalt, one merged mesh for the whole town. */
export function createBays(ctx, stops) {
  const cv = canvas(1024, 192), g = cv.getContext('2d'); g.strokeStyle = 'rgba(238,184,44,.92)'; g.lineWidth = 9; g.setLineDash([54, 26]); g.strokeRect(10, 10, 1004, 172); g.setLineDash([]); g.fillStyle = 'rgba(238,184,44,.92)'; g.font = `900 104px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '70px'; g.fillText('公交车站', 547, 100); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`; g.fillRect(Math.random() * 1024, Math.random() * 192, 2 + Math.random() * 9, 1 + Math.random() * 3); }
  const P = [], U = [], I = [], N = []; for (const s of stops) { if (!s.lines.length) continue; const cx = s.x - (-s.fz) * 0, kerb = 1.5 + 1.42, L = 7.2, W = 1.28; const ax = s.x + s.fz * kerb - s.fx * 1.5, az = s.z - s.fx * kerb - s.fz * 1.5; void cx; const n = P.length / 3, steps = 4; for (let i = 0; i <= steps; i++) for (const q of [-1, 1]) { const u = i / steps * 2 - 1, x = ax + s.fx * L * u - s.fz * W * q, z = az + s.fz * L * u + s.fx * W * q, y = ctx.mapq.heightAt(x, z); P.push(x, y + 0.022, z); N.push(0, 1, 0); U.push(i / steps, q > 0 ? 0 : 1); } for (let i = 0; i < steps; i++) { const a = n + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex(cv, 8), transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, depthWrite: false, side: THREE.DoubleSide })); m.receiveShadow = true; m.renderOrder = 1; m.name = 'bus-bays'; ctx.scene.add(m); return m;
}

/** Boards at the two nearest stops: a hanging LED with the next arrivals, and the paper map on the glass. */
export function createBoards(ctx, service) {
  const sets = [], night = ctx.sky?.uniforms?.uNight || { value: 0 }, box = new THREE.BoxGeometry(1, 1, 1), frame = new THREE.MeshStandardMaterial({ color: 0x20292e, roughness: 0.5, metalness: 0.4 });
  function make() {
    const led = canvas(768, 176), map = canvas(768, 640), t1 = tex(led, 4), t2 = tex(map, 8), root = new THREE.Group(); root.visible = false; const m1 = new THREE.MeshBasicMaterial({ map: t1, color: 0xffffff }), m2 = new THREE.MeshStandardMaterial({ map: t2, roughness: 0.35, emissiveMap: t2, emissive: 0xffffff, emissiveIntensity: 0.05 }), q = new THREE.PlaneGeometry(1, 1);
    const b = new THREE.Mesh(box, frame); b.scale.set(2.36, 0.58, 0.09); b.position.set(0.75, 2.28, 0.55); root.add(b); for (const x of [-0.25, 1.75]) { const h = new THREE.Mesh(box, frame); h.scale.set(0.03, 0.12, 0.03); h.position.set(x, 2.6, 0.55); root.add(h); }
    for (const s of [1, -1]) { const p = new THREE.Mesh(q, m1); p.scale.set(2.28, 0.52, 1); p.position.set(0.75, 2.28, 0.55 + s * 0.047); if (s < 0) p.rotation.y = Math.PI; root.add(p); const r = new THREE.Mesh(q, m2); r.scale.set(1.62, 1.35, 1); r.position.set(0.55, 1.42, s > 0 ? -0.53 : -0.592); if (s < 0) r.rotation.y = Math.PI; root.add(r); }
    root.name = 'bus-board'; ctx.scene.add(root); return { root, led, map, t1, t2, m1, m2, stop: null, key: '' };
  }
  for (let i = 0; i < 2; i++) sets.push(make());
  const T = (g, s, x, y, size, col, o = {}) => { g.fillStyle = col; g.font = `${o.w || 800} ${size}px ${F}`; g.textAlign = o.a || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y, o.max); };
  function drawMap(S) {
    const g = S.map.getContext('2d'), st = S.stop; g.fillStyle = '#f8f7f1'; g.fillRect(0, 0, 768, 640); g.fillStyle = '#123f4a'; g.fillRect(0, 0, 768, 74); T(g, st.name, 24, 40, 42, '#fff', { w: 900, max: 480 }); T(g, '蛇口巴士 · 线路图', 744, 40, 24, '#bfe3e0', { a: 'right', w: 700 }); const n = st.lines.length, h = 548 / Math.max(2, n);
    st.lines.forEach((L, i) => {
      const y = 88 + i * h; g.fillStyle = L.css; g.beginPath(); g.roundRect(18, y + 4, 92, 46, 8); g.fill(); T(g, L.no, 64, y + 28, 31, '#fff', { a: 'center', w: 900 }); T(g, L.name, 124, y + 18, 25, '#17242a', { w: 900 }); T(g, `${L.hours}　票价 ¥2　环线`, 124, y + 42, 17, '#5d6b72', { w: 600 }); const k = L.stops.length, X = (j) => 34 + j * (700 / (k - 1)), yy = y + 68, here = L.stops.indexOf(st), big = h > 150; g.fillStyle = L.css; g.fillRect(X(0), yy - 3, 700, 6);
      L.stops.forEach((s, j) => { const me = j === here; g.fillStyle = me ? '#e0372a' : '#fff'; g.beginPath(); g.arc(X(j), yy, me ? 9 : 6.5, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = me ? '#e0372a' : L.css; g.stroke(); const ch = [...s.name], fs = Math.min(17, (h - 96) / Math.max(4, ch.length)); ch.slice(0, 8).forEach((c, q) => T(g, c, X(j), yy + 20 + q * (fs + 0.5), fs, me ? '#e0372a' : '#2b383e', { a: 'center', w: me ? 900 : 700 })); });
      if (i < n - 1) { g.fillStyle = '#dcdcd2'; g.fillRect(18, y + h - 3, 732, 2); }
    }); S.t2.needsUpdate = true;
  }
  function drawLed(S, rows) {
    const g = S.led.getContext('2d'); g.fillStyle = '#070706'; g.fillRect(0, 0, 768, 176); if (!rows.length) { T(g, '蛇口巴士 · 马上就来', 384, 88, 48, '#ffb233', { a: 'center' }); } const n = Math.min(3, rows.length), h = 176 / Math.max(2, n), fs = n > 2 ? 38 : 48;
    rows.slice(0, 3).forEach((r, i) => { const y = h * (i + 0.5), e = etaText(r.sec), hot = r.sec < 50; T(g, r.line.no, 20, y + 2, fs + 4, '#ffd27a', { w: 900 }); T(g, '开往 ' + r.to, 140, y + 2, fs - 8, '#ffb233', { max: 320, w: 700 }); T(g, e, 748, y + 2, fs, hot ? '#ff6a4a' : '#7fe3a8', { a: 'right', w: 900, max: 270 }); });
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < 176; y += 4) g.fillRect(0, y, 768, 1.2); for (let x = 0; x < 768; x += 4) g.fillRect(x, 0, 1.2, 176); S.t1.needsUpdate = true;
  }
  const rowsOf = (st) => service.arrivals(st).map((r) => ({ ...r, to: r.line.stops[(r.i + Math.min(4, r.line.stops.length - 2)) % r.line.stops.length].name })); let acc = 0;
  return {
    sets, rowsOf, update(dt) {
      acc -= dt; for (const S of sets) { S.m1.color.setScalar(0.75 + night.value * 0.75); S.m2.emissiveIntensity = 0.04 + night.value * 0.55; } if (acc > 0) return; acc = 0.4; const f = ctx.focus, near = service.net.stops.filter((s) => s.lines.length).map((s) => [Math.hypot(s.x - f.x, s.z - f.z), s]).filter((q) => q[0] < 60).sort((a, b) => a[0] - b[0]).slice(0, 2).map((q) => q[1]);
      for (const S of sets) if (S.stop && !near.includes(S.stop)) { S.stop = null; S.root.visible = false; } for (const st of near) { let S = sets.find((q) => q.stop === st); if (!S) { S = sets.find((q) => !q.stop); if (!S) continue; S.stop = st; S.key = ''; const y = st.item?.y ?? ctx.ground?.standHeight?.(st.x, st.z, 2) ?? 0.15; S.root.position.set(st.x, y, st.z); S.root.rotation.y = st.yaw; S.root.visible = !(st.item && st.item.state === 2); drawMap(S); } const rows = rowsOf(st), key = rows.map((r) => r.line.no + etaText(r.sec)).join(); if (key !== S.key) { S.key = key; drawLed(S, rows); } }
    },
  };
}

/** The LED strip that hangs in the bus you are in. One canvas, moved from bus to bus. */
export function createSign(ctx) {
  const cv = canvas(2048, 64), t = tex(cv, 4); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 0.36; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, color: 0xffffff })); m.name = 'bus-led'; m.rotation.y = Math.PI; let cur = null, txt = '';
  return {
    show(v, text) { if (!v) { m.removeFromParent(); cur = null; return; } if (cur !== v) { cur = v; const s = v.model.bus.sign; v.group.add(m); m.position.set(s.x, s.y, s.z); m.scale.set(s.w, s.h, 1); } if (text !== txt) { txt = text; const g = cv.getContext('2d'); g.fillStyle = '#080605'; g.fillRect(0, 0, 2048, 64); g.font = `800 48px ${F}`; g.textBaseline = 'middle'; g.fillStyle = '#ff9a2a'; const w = g.measureText(text).width + 120, n = Math.max(1, Math.floor(2048 / w)); for (let i = 0; i < n; i++) g.fillText(text, 30 + i * (2048 / n), 35); g.fillStyle = 'rgba(0,0,0,.36)'; for (let x = 0; x < 2048; x += 4) g.fillRect(x, 0, 1.3, 64); for (let y = 0; y < 64; y += 4) g.fillRect(0, y, 2048, 1.3); t.needsUpdate = true; } },
    update(dt) { if (cur) t.offset.x = (t.offset.x + dt * 0.035) % 1; }, mesh: m,
  };
}

const CSS = `.bus-hud{position:absolute;left:50%;bottom:calc(22px + var(--sb,0px));transform:translateX(-50%);width:min(620px,92vw);background:rgba(7,36,43,.82);border-radius:7px;padding:9px 16px 10px;color:#f7f3e8;font-weight:700;text-shadow:none;transition:opacity .25s}
.bus-hud.off{opacity:0;pointer-events:none}.bus-hud .r1{display:flex;align-items:center;gap:11px;font-size:18px;line-height:1.3}.bus-hud .no{padding:2px 9px;border-radius:5px;color:#fff;font-weight:900}.bus-hud .nx{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bus-hud .nx small{font-size:13px;opacity:.75;font-weight:600;margin-right:6px}.bus-hud .et{font-size:15px;color:#ffd27a;white-space:nowrap}
.bus-hud .ln{position:relative;height:14px;margin:7px 4px 6px}.bus-hud .ln i{position:absolute;top:6px;height:3px;border-radius:2px;left:0;right:0;background:rgba(247,243,232,.25)}.bus-hud .ln i+i{right:auto;width:calc(var(--p)*100%);background:var(--c)}.bus-hud .ln u{position:absolute;top:3.5px;width:8px;height:8px;border-radius:50%;background:#f7f3e8;transform:translateX(-4px);opacity:.55}.bus-hud .ln u.on{opacity:1;background:#ffd27a;box-shadow:0 0 0 3px rgba(255,210,122,.3)}.bus-hud .ln b{position:absolute;top:1px;width:13px;height:13px;border-radius:3px;background:var(--c);border:2px solid #fff;transform:translateX(-8px)}
.bus-hud .ky{display:flex;flex-wrap:wrap;gap:4px 15px;font-size:13.5px;font-weight:600;opacity:.95}.bus-hud .ky span.hot{color:#ffd27a}.bus-hud .key{background:#f7f3e8;color:#07242b}.touchy .bus-hud .ky .kk{display:none}.touchy .bus-hud{width:min(420px,46vw);bottom:calc(10px + var(--sb,0px));padding:6px 12px}.touchy .bus-hud .r1{font-size:15px}.touchy .bus-hud .ky{display:none}.portrait.touchy .bus-hud{width:calc(100vw - 28px);bottom:calc(206px + var(--sb,0px))}
.riding .prompt{bottom:calc(206px*var(--hs,1) + var(--sb,0px))}.ride-on .subs{bottom:calc(126px*var(--hs,1) + var(--sb,0px))}.portrait.touchy.ride-on .subs{bottom:calc(292px + var(--sb,0px))}`;
/** Passenger strip: line, next stop, progress, keys. set(null) hides it. */
export function createRideHud(ctx) {
  let el = null, key = '', hint = ''; const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const need = () => { if (el || !ctx.ui?.hud?.root) return el; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); el = document.createElement('div'); el.className = 'bus-hud off'; el.innerHTML = '<div class="r1"><span class="no"></span><span class="nx"></span><span class="et"></span></div><div class="ln"><i></i><i></i></div><div class="ky"></div>'; ctx.ui.hud.root.append(el); return el; };
  let glyph = null; import('../ui/glyphs.js').then((m) => { glyph = m.glyph; }).catch(() => {});
  return {
    /** o = {no, css, next, sub, eta, p 0..1, dots:[0..1], at, keys:[[action, label, hot]]} */
    set(o) {
      if (!need()) return; const off = !o; if (el.classList.contains('off') !== off) { el.classList.toggle('off', off); ctx.ui.hud.root.classList.toggle('riding', !off); ctx.ui.hud.root.parentElement?.classList.toggle('ride-on', !off); } if (off) { key = hint = ''; return; } const dev = ctx.ui.device || 'kb', k = [o.no, o.next, o.sub, o.eta, o.at, o.dots?.length].join('|');
      if (k !== key) { key = k; const [no, nx, et] = el.firstChild.children; no.textContent = o.no; no.style.background = o.css; el.style.setProperty('--c', o.css); nx.innerHTML = `<small>${esc(o.sub || '')}</small>${esc(o.next)}`; et.textContent = o.eta || ''; const ln = el.children[1]; ln.querySelectorAll('u,b').forEach((q) => q.remove()); ln.style.display = o.dots ? '' : 'none'; if (o.dots) { o.dots.forEach((d, i) => { const u = document.createElement('u'); u.style.left = d * 100 + '%'; if (i === o.at) u.className = 'on'; ln.append(u); }); ln.append(document.createElement('b')); } }
      if (o.dots) { el.style.setProperty('--p', o.p.toFixed(3)); const b = el.children[1].querySelector('b'); if (b) b.style.left = (o.p * 100).toFixed(1) + '%'; } const h = dev + (glyph ? 1 : 0) + o.keys.map((q) => q.join()).join('|'); if (h !== hint) { hint = h; el.children[2].innerHTML = o.keys.map(([a, t, hot]) => `<span class="${hot ? 'hot' : ''}"><span class="kk">${glyph ? glyph(a, dev) : ''}</span>${esc(t)}</span>`).join(''); }
    },
  };
}
export { loopPoints };
