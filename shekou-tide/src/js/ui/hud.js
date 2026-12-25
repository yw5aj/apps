// In-game HUD: objective plate, stars, money, speedometer, prompts, combo, zone card, radio card, toasts and subtitles.
import { h, setText, toggle, setVar, icon, money, clockText, timeText, distText, wavePath, esc } from './dom.js';
import { rich, glyph } from './glyphs.js';
import { clamp, damp } from '../core/util.js';

const WHO = { 阿潮: '#ffb48f', 林潮: '#ffb48f', 炳叔: '#ffd27a', 芳姐: '#ffa7a0', 老魏: '#b9dca0', 小满: '#8fe0d2', 高俊: '#d8c9ff', 高海生: '#c9d6e6', 老陈: '#8fd6ee', 巡防队长老陈: '#8fd6ee' };
export function createHud(ctx, ui) {
  const el = (c, ...k) => h('div', { class: c }, ...k);
  // ── structure ──
  const map = h('canvas', { class: 'mini-cv' }), roadName = el('road-plate'), mini = el('mini', map, roadName);
  const objText = el('obj-text'), objDist = h('span', { class: 'obj-dist' }), objSub = el('obj-sub off'), objTimer = el('obj-timer', h('small'), h('b')), objBar = el('obj-bar', el('obj-track', h('i')), h('span')), objMeters = el('obj-meters'), objHead = el('obj-head', h('b', null, '目标'), objDist);
  const obj = el('obj off', objHead, objText, objSub, objTimer, objBar, objMeters);
  const stars = el('stars'); for (let i = 0; i < 5; i++) stars.append(h('span', { html: icon('star') }));
  const cash = el('cash'), delta = el('cash-delta'), clock = el('clock'), topR = el('top-r', stars, el('cash-row', delta, cash), clock);
  const speedCv = h('canvas', { class: 'speed-cv' }), speed = el('speed off', speedCv);
  const promptBox = el('prompt off'), combo = el('combo off'), comboMain = el('combo-main'), comboSub = el('combo-sub'); combo.append(comboSub, comboMain);
  const zone = el('zone off'), radio = el('radio-card off'), toasts = el('toasts'), tut = el('tut off');
  const subWho = h('span', { class: 'who' }), subText = h('span', { class: 'say' }), sub = el('subs off', subWho, subText);
  const beacon = el('beacon off', h('span', { html: icon('target') }), h('b'));
  const root = el('hud', beacon, mini, obj, topR, toasts, zone, radio, speed, combo, promptBox, tut); const stage = el('stage', sub);

  // ── objective ──
  let objKey = '', subKey = '', meterKey = '', meterEls = [];
  function objective(o, p) {
    const on = !!(o && (o.text || o.timer != null || o.hint)); toggle(obj, 'off', !on); if (!on) { objKey = ''; return; }
    const key = o.text + '|' + ui.device; if (key !== objKey) { objKey = key; objText.innerHTML = rich(o.text || '', ui.device); obj.classList.remove('bump'); void obj.offsetWidth; obj.classList.add('bump'); }
    const line = o.hint || o.sub || ''; if (line !== subKey) { subKey = line; objSub.innerHTML = rich(line, ui.device); toggle(objSub, 'off', !line); } toggle(objSub, 'hot', !!o.hint);
    const t = o.target; setText(objDist, t ? distText(Math.hypot(t.x - p.x, t.z - p.z)) : ''); setText(objHead.firstChild, o.title || '目标');
    const tm = o.timer, left = tm == null ? null : typeof tm === 'number' ? tm : tm.left; toggle(objTimer, 'off', left == null); if (left != null) { setText(objTimer.lastChild, timeText(left)); setText(objTimer.firstChild, tm.label || '剩余'); toggle(objTimer, 'hot', left < 10); }
    const pr = o.progress, n = pr && typeof pr === 'object' ? pr.n ?? pr.max : null; toggle(objBar, 'off', pr == null); if (pr != null) { const v = n ? (pr.i ?? pr.v ?? 0) / n : +pr || 0; setVar(objBar.firstChild.firstChild, '--v', clamp(v).toFixed(3)); setText(objBar.lastChild, n ? `${pr.label ? pr.label + ' ' : ''}${pr.i ?? pr.v ?? 0} / ${n}` : ''); }
    const ms = o.meters || []; let mk = ''; for (const m of ms) mk += m.label + '|'; if (mk !== meterKey) { meterKey = mk; objMeters.textContent = ''; meterEls = ms.map((m) => { const bar = h('i'), row = el('meter', h('span', null, m.label), el('meter-bar', bar)); objMeters.append(row); return [row, bar]; }); }
    for (let i = 0; i < ms.length; i++) { const m = ms[i], v = clamp(m.max ? m.v / m.max : m.v); setVar(meterEls[i][1], '--v', v.toFixed(2)); setVar(meterEls[i][1], '--c', m.color || '#f7f3e8'); toggle(meterEls[i][0], 'hot', m.danger ?? (m.bad === true ? v > 0.7 : v < (m.bad || 0.25) && m.bad !== 2)); toggle(meterEls[i][0], 'slosh', (m.slosh || 0) > 0.3); }
  }
  // ── money / stars / clock ──
  let shown = null, deltaT = 0, deltaSum = 0, starKey = '';
  function status(dt) {
    const m = ctx.state.money || 0; if (shown === null) shown = m; if (shown !== m) { const d = m - shown; shown = Math.abs(d) < 1 ? m : shown + d * (1 - Math.exp(-7 * dt)) + Math.sign(d) * Math.min(Math.abs(d), 0.4); } setText(cash, money(shown));
    if (deltaT > 0 && (deltaT -= dt) <= 0) { toggle(delta, 'on', false); deltaSum = 0; }
    const w = ctx.wanted, hiding = ui.stars > 0 && !!(w?.searching ?? (w?.state === 'search' || w?.hidden)), k = ui.stars + '|' + hiding;
    if (k !== starKey) { starKey = k; [...stars.children].forEach((s, i) => s.classList.toggle('on', i < ui.stars)); stars.classList.toggle('any', ui.stars > 0); stars.classList.toggle('hiding', hiding); }
    setText(clock, clockText(ctx.tod));
  }
  function addMoney({ delta: d = 0, why = '' }) { if (!d) return; deltaSum = deltaT > 0 && Math.sign(d) === Math.sign(deltaSum) ? deltaSum + d : d; deltaT = 2.6; delta.textContent = (deltaSum > 0 ? '+' : '−') + money(Math.abs(deltaSum)).slice(1) + (why ? ' ' + why : ''); delta.classList.toggle('neg', deltaSum < 0); toggle(delta, 'on', true); }
  // ── speedometer ──
  let sg = null, ss = 0, skey = '', boostShown = 0;
  function sizeSpeed() { const r = Math.min(2.5, window.devicePixelRatio || 1); ss = speedCv.clientWidth || 172; speedCv.width = speedCv.height = Math.round(ss * r); sg = speedCv.getContext('2d'); sg.setTransform(r, 0, 0, r, 0, 0); skey = ''; }
  function speedo(p, dt) {
    const v = p.vehicle; toggle(speed, 'off', !v); if (!v) return; if (!sg || !ss) sizeSpeed();
    const boat = !!v.isBoat, kmh = Math.abs(p.speed) * 3.6, val = boat ? kmh / 1.852 : kmh, max = boat ? 70 : v.spec?.dial ? v.spec.dial : Math.max(160, Math.ceil((v.spec?.topSpeed || v.spec?.maxSpeed || 50) * 3.6 / 40) * 40); boostShown = damp(boostShown, v.boost ?? 0, 10, dt);
    const hp = clamp((v.health ?? 100) / 100), key = Math.round(val * 2) + '|' + Math.round(boostShown * 90) + '|' + Math.round(hp * 40) + '|' + (v.input?.boost ? 1 : 0) + ss; if (key === skey) return; skey = key;
    const g = sg, c = ss / 2, a0 = Math.PI * 0.75, sweep = Math.PI * 1.5, u = ss / 172; g.clearRect(0, 0, ss, ss);
    g.fillStyle = 'rgba(5,30,37,.62)'; g.beginPath(); g.arc(c, c, c - 1, 0, 7); g.fill();
    const arc = (r, w, col, t) => { if (t <= 0) return; g.beginPath(); g.arc(c, c, r, a0, a0 + sweep * Math.min(1, t)); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    g.lineCap = 'butt'; arc(c - 8 * u, 7 * u, 'rgba(247,243,232,.16)', 1); arc(c - 8 * u, 7 * u, v.input?.boost ? '#fff3cf' : '#f0b23c', boostShown);
    const n = max / (!boat && v.spec?.dial ? 5 : 20); for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + sweep * t, big = i % 2 === 0, r1 = c - 16 * u, r0 = r1 - (big ? 12 : 7) * u, lit = val / max >= t - 0.001; g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.lineWidth = (big ? 3.4 : 2) * u; g.strokeStyle = lit ? '#f7f3e8' : 'rgba(247,243,232,.3)'; g.stroke(); }
    const an = a0 + sweep * clamp(val / max, 0, 1.03); g.beginPath(); g.moveTo(c + Math.cos(an) * (c - 44 * u), c + Math.sin(an) * (c - 44 * u)); g.lineTo(c + Math.cos(an) * (c - 13 * u), c + Math.sin(an) * (c - 13 * u)); g.lineWidth = 4.5 * u; g.strokeStyle = '#ff5b1f'; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `700 ${52 * u}px ${ui.numFont}`; g.fillText(Math.round(val), c, c + 15 * u);
    g.font = `600 ${Math.max(10.5, 12.5 * u)}px ${ui.font}`; g.fillStyle = 'rgba(247,243,232,.92)'; g.fillText(boat ? '节' : '公里/时', c, c + (u < 0.7 ? 36 : 34) * u);
    const bw = 46 * u; g.fillStyle = 'rgba(247,243,232,.2)'; g.fillRect(c - bw / 2, c + 50 * u, bw, 5 * u); g.fillStyle = hp < 0.3 ? '#ff5b1f' : hp < 0.6 ? '#f0b23c' : '#8fd8cc'; g.fillRect(c - bw / 2, c + 50 * u, bw * hp, 5 * u);
  }
  // ── prompts: several sources may offer one; the highest priority shows ──
  const prompts = new Map(); let pKey = '';
  function setPrompt(id, action, text, prio = 0) { if (!action) prompts.delete(id); else prompts.set(id, { action, text, prio }); }
  function currentPrompt() { let b = null; const below = ctx.metro?.inside; for (const [id, p] of prompts) if ((!below || id === 'player') && (!b || p.prio > b.prio)) b = p; return b; }
  function promptUi() { const p = currentPrompt(), car = prompts.get('car'), two = p && car && p !== car && p.action !== car.action && !ctx.metro?.inside ? car : null, k = p ? p.action + p.text + (two ? two.text : '') + ui.device : ''; if (k === pKey) return; pKey = k; toggle(promptBox, 'off', !p || ui.touch); if (p) promptBox.innerHTML = glyph(p.action, ui.device) + `<span>${esc(p.text)}</span>` + (two ? `<i></i>${glyph(two.action, ui.device)}<span>${esc(two.text)}</span>` : ''); }
  // ── combo ──
  let cT = 0, chain = 0, pts = 0, last = ''; const NAMES = { drift: '漂移', near: '擦肩而过', air: '腾空', smash: '撞翻', bike: '单车', clean: '丝滑' };
  function addCombo(type, score = 0, detail = '') {
    if (cT <= 0) { chain = 0; pts = 0; } if (!(type === 'smash' && last === 'smash')) chain++; last = type; pts += Math.round(score); cT = 2.4;
    comboMain.textContent = (NAMES[type] || type) + (detail ? ' ' + detail : ''); comboSub.innerHTML = `<b>${pts > 0 ? '+' + pts : ''}</b>${chain > 1 ? `<i>×${chain}</i>` : ''}`; toggle(combo, 'off', false); combo.classList.remove('pop'); void combo.offsetWidth; combo.classList.add('pop');
  }
  // ── zone card, radio card, toasts ──
  let zT = 0, zq = null, rT = 0;
  function zoneCard(name, subline) { if (ui.busyCard?.()) { zq = [name, subline]; return; } zq = null; zone.innerHTML = `<div class="zone-name">${esc(name)}</div><svg class="zone-wave" viewBox="0 0 400 14" preserveAspectRatio="none"><path pathLength="1" d="${wavePath(400, 7, 6, 40)}"/></svg><div class="zone-sub">${esc(subline || '')}</div>`; toggle(zone, 'off', false); zone.classList.remove('in'); void zone.offsetWidth; zone.classList.add('in'); zT = 4.2; }
  function radioCard(s) { radio.innerHTML = `<span class="rc-ico">${icon('radio')}</span><span class="rc-f">${esc(String(s.freq || '').replace(/^FM\s*/, ''))}</span><span class="rc-t"><b>${esc(s.name || '电台关闭')}</b><small>${esc(s.track || s.desc || s.tag || '')}</small>${s.dj ? `<small class="rc-dj">${esc(s.dj)}</small>` : ''}</span>`; toggle(radio, 'off', false); radio.classList.remove('in'); void radio.offsetWidth; radio.classList.add('in'); rT = s.dj ? 6.2 : 3.6; radio.style.animationDuration = rT + 's'; }
  const count = el('count off'); let nT = 0; const bigCount = (t) => { count.textContent = t; toggle(count, 'off', false); count.classList.remove('pop'); void count.offsetWidth; count.classList.add('pop'); nT = 0.85; };
  const live = [];
  function toast(text, ic, secs = 3.8) {
    ic ||= 'dot';
    const same = live.find((t) => t.text === text); if (same) { same.t = secs; return; } const n = el('toast', h('span', { class: 'toast-ico', html: icon(ic) }), h('span', { html: rich(text, ui.device) })); toasts.append(n); live.push({ text, n, t: secs }); while (live.length > 4) live.shift().n.remove();
  }
  // ── subtitles ──  Direct calls come from the story director, which already speaks with one voice: a new line replaces the one on screen,
  // lines sent in one burst queue up. Lines from the bus (loudspeakers, passers-by) wait for a gap and are dropped when stale.
  const queue = []; let cur = null, clockT = 0, lastAt = -9;
  function subtitle(who, text, dur, { minor = false } = {}) {
    if (text === undefined) { text = who; who = ''; } text = String(text ?? ''); if (!text) { if (!minor && cur && !cur.minor) nextSub(); return Promise.resolve(); }
    const twin = (cur && cur.text === text && cur.who === who && clockT - cur.at < 0.6 && cur) || queue.find((q) => q.text === text && q.who === who); if (twin) return twin.promise;
    const q = { who: who || '', text, dur: dur || clamp(1.1 + text.length * 0.15, 1.6, 6.5), at: clockT, minor }; q.promise = new Promise((r) => { q.done = r; });
    const burst = clockT - lastAt < 0.25; if (!minor) lastAt = clockT;
    if (minor) { if (queue.length < 5) queue.push(q); else q.done(); } else { const i = queue.findIndex((x) => x.minor); if (i < 0) queue.push(q); else queue.splice(i, 0, q); if (cur && (cur.minor || !burst)) { while (queue[0] !== q) queue.shift().done(); nextSub(); } }
    return q.promise;
  }
  function nextSub() {
    cur?.done(); do cur = queue.shift() || null; while (cur && cur.minor && clockT - cur.at > 7 && (cur.done(), true)); if (!cur) { toggle(sub, 'off', true); return; }
    cur.t = cur.dur * (queue.length > 3 ? 0.75 : 1); toggle(sub, 'off', ctx.settings.subtitles === false); setText(subWho, cur.who); toggle(subWho, 'off', !cur.who); subWho.style.color = WHO[cur.who] || '#ffe0b0'; subText.innerHTML = rich(cur.text, ui.device); if (cur.who && cur.minor) ctx.audio?.blip?.(cur.who);
  }
  function clearSubs() { const all = queue.splice(0); cur?.done(); cur = null; all.forEach((q) => q.done()); toggle(sub, 'off', true); }

  // ── world beacon over the current goal ──
  const V = new ctx.THREE.Vector3();
  function goal(t, p) {
    let on = false; if (t && ctx.state.mode === 'play') { const d = Math.hypot(t.x - p.x, t.z - p.z); if (d > 14) { const cam = ctx.camera; V.set(t.x, (t.y ?? 0) + 4 + Math.min(10, d * 0.02), t.z).project(cam); if (V.z < 1 && Math.abs(V.x) < 0.94 && V.y > -0.6 && V.y < 0.82) { on = true; const k = ui.zoom || 1, x = Math.round((V.x * 0.5 + 0.5) * ui.w / k), y = Math.round((0.5 - V.y * 0.5) * ui.h / k); if (beacon.__x !== x || beacon.__y !== y) { beacon.__x = x; beacon.__y = y; beacon.style.transform = `translate(${x}px,${y}px)`; } setText(beacon.lastChild, distText(d)); } } }
    toggle(beacon, 'off', !on);
  }
  // ── crane hand signals (老魏) and the closing credits over free sailing ──
  const sign = el('sign off'); let sT = 0; const SIGN = { left: 'left', right: 'right', up: 'jump', down: 'down', ahead: 'jump', back: 'reset', circle: 'retry', fist: 'hand', wave: 'hand' };
  function showSign(e) { sign.innerHTML = `<span class="sg-a sg-${esc(e.sign)}">${icon(SIGN[e.sign] || 'hand')}</span><small>${esc(e.who || '')}</small>`; toggle(sign, 'off', false); sign.classList.remove('pop'); void sign.offsetWidth; sign.classList.add('pop'); sT = 1.9; }
  const crawl = el('crawl off'); let lines = [], lT = 0; const startCrawl = (l) => { lines = [...l]; lT = 0.01; };
  function nextLine() { const l = lines.shift(); if (!l) { toggle(crawl, 'off', true); return; } crawl.textContent = l; toggle(crawl, 'off', false); crawl.classList.remove('in'); void crawl.offsetWidth; crawl.classList.add('in'); lT = 4.6; }
  root.append(count, sign, crawl);
  return {
    bigCount, sign: showSign, crawl: startCrawl, root, stage, mapCanvas: map, speedCanvas: speedCv, setPrompt, currentPrompt, addMoney, addCombo, zoneCard, radioCard, toast, subtitle, clearSubs, tut, hasSub: () => !!cur, subCount: () => queue.length + (cur ? 1 : 0),
    resize() { sizeSpeed(); }, setRoad(n) { setText(roadName, n || ''); toggle(roadName, 'off', !n); }, relabel() { objKey = pKey = ''; if (cur) subText.innerHTML = rich(cur.text, ui.device); },
    dismiss() { zT = rT = 0; toggle(zone, 'off', true); toggle(radio, 'off', true); cT = 0; toggle(combo, 'off', true); },
    update(dt, rawDt, p, o) {
      objective(o, p); status(rawDt); speedo(p, rawDt); promptUi(); goal(ui.gps.goal, p);
      if (sT > 0 && (sT -= dt) <= 0) toggle(sign, 'off', true); if (lT > 0 && (lT -= dt) <= 0) nextLine(); if (nT > 0 && (nT -= dt) <= 0) toggle(count, 'off', true); if (cT > 0 && (cT -= dt) <= 0) toggle(combo, 'off', true); if (zT > 0 && (zT -= dt) <= 0) toggle(zone, 'off', true); if (zq && !ui.busyCard?.()) zoneCard(...zq); if (rT > 0 && (rT -= rawDt) <= 0) toggle(radio, 'off', true);
      for (let i = live.length - 1; i >= 0; i--) if ((live[i].t -= rawDt) <= 0) { const t = live[i]; if (!t.out) { t.out = true; t.t = 0.3; t.n.classList.add('out'); } else { t.n.remove(); live.splice(i, 1); } }
    },
    updateSubs(dt) { clockT += dt; if (cur) { if ((cur.t -= dt) <= 0) nextSub(); } else if (queue.length) nextSub(); },
  };
}
