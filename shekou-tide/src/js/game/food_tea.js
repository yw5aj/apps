// 潮汐茶: order on the phone, get a number, wait among other people staring at the screen, hear it called, lose the cup to somebody else, get it back.
import { TEA, PERFECT, TEA_HINTS, WRONG_CUP, WRONG_STAFF, DISH, isPerfect, teaPrice, teaName, teaVerdict, cnNumber, isOpen, PLACE } from './food_data.js';
import { dishArt } from './food_art.js';
import { h, esc } from '../ui/dom.js';
export const TEA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1.500 13.500h-9z" fill="currentColor"/><path d="M4.500 5.500h15V8h-15z" fill="currentColor"/><path d="M13 5l1.800-4" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><path d="M8.500 14.500q1.700-1.600 3.500 0t3.500 0" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" opacity=".9"/></svg>';
const TINTS = { pearl: '#c99364', yashi: '#d3bf86', osman: '#d9a24e', grape: '#a9cf7a', coco: '#8fae72' };

export function createTea(ctx, { sites, play, life }) {
  const site = () => sites.by('tea'), o = { base: 'pearl', sugar: 's5', ice: 'less', top: 'pearl' }; let order = null, serial = 30 + Math.floor(Math.random() * 30), hint = 0; const { bus } = ctx, wait = (t) => { const e = ctx.clock.t + t; return () => ctx.clock.t >= e; };
  const s2 = (n) => String(n).padStart(2, '0');

  // ---- the app ------------------------------------------------------------------------------------------------------------------------------------
  function open(host, nav) {
    const draw = () => {
      if (order) return ticket(); const s = site(), shut = !s || !isOpen(PLACE.tea.hours, ctx.tod) || sites.shut(PLACE.tea); nav?.title?.('潮汐茶'); const root = h('div', { class: 'fd-tea' }), p = play.priceOf(teaPrice(o));
      root.append(h('div', { class: 'fd-top', html: `<div class="fd-cup">${dishArt(isPerfect(o) ? 'tideout' : 'milktea')}</div><div><b>${esc(TEA.base.find((b) => b[0] === o.base)[1])}</b><p>${esc(teaName(o).split('，').slice(1).join('，'))}</p></div>` }));
      const group = (t, k, wide) => { root.append(h('h3', null, t)); root.append(h('div', { class: 'fd-ch' + (wide ? ' wide' : ''), role: 'group', 'aria-label': t }, TEA[k].map((x, i) => { const b = h('button', { type: 'button', 'aria-pressed': String(o[k] === x[0]), 'data-first': wide && i === 0, html: wide ? `<span>${esc(x[1])}<br><small>${esc(x[2])}</small></span><em>${x[3]}</em>` : esc(x[1]) + (x[2] ? ` +${x[2]}` : '') }); b.addEventListener('click', () => { ctx.ui?.sound?.('move'); o[k] = x[0]; const y = host.scrollTop, idx = [...host.querySelectorAll('button')].indexOf(b); draw(); host.scrollTop = y; host.querySelectorAll('button')[idx]?.focus({ preventScroll: true }); }); return b; }))); };
      group('喝什么', 'base', true); group('甜度', 'sugar'); group('冰', 'ice'); group('加料', 'top'); const pay = h('button', { class: 'pbtn main', type: 'button', disabled: shut }, h('span', null, shut ? '退潮了，早上十点再来' : `下单 ¥${p}`)); pay.addEventListener('click', () => { place({ ...o }); ctx.ui?.sound?.('ok'); draw(); }); root.append(h('div', { class: 'fd-pay' }, pay)); host.replaceChildren(root);
    };
    const ticket = () => { const ready = order.state === 'ready' || order.state === 'stolen', go = h('button', { class: 'pbtn main', type: 'button', 'data-first': true }, h('span', null, '带我去店里')); go.addEventListener('click', () => { const s = site(); ctx.ui?.setWaypoint?.(s.serve.x, s.serve.z, '潮汐茶'); nav?.close?.(); }); host.replaceChildren(h('div', { class: 'fd-tea' }, h('div', { class: 'fd-tick', html: `<small>取餐号</small><b>${s2(order.no)}</b><p>${esc(teaName(order.o))}</p><p>${ready ? '做好了，来取' : `前面还有 ${Math.max(0, order.no - order.now - 1)} 杯`}</p>` }), h('p', { class: 'ph-tip' }, '海上世界店。听到叫号再来，也可以站在门口假装不急。'), h('div', { class: 'ph-act' }, go))); };
    draw();
  }
  function place(x) { const no = serial = (serial + 3 + Math.floor(Math.random() * 3)) % 90 + 7; order = { o: x, no, now: no - 3, state: 'queue', t: 5, calls: 0 }; play.pay(site() || { P: PLACE.tea }, play.priceOf(teaPrice(x))); bus.emit('food:tea', { no, perfect: isPerfect(x) }); show(); return order; }
  const show = () => { const s = site(); s?.screen?.show(order && order.now >= order.no ? s2(order.no) : s2(order ? order.now : serial - 1), order && order.now < order.no ? s2(Math.min(order.no, order.now + 1)) : '--'); };

  // ---- the counter ------------------------------------------------------------------------------------------------------------------------------------
  function counter(s) {
    if (order?.state === 'ready') return pickup(s); if (order) { life.mode(s, 'talk', 2.6); life.say(s, [`${cnNumber(order.no)}号是吧，快了，珍珠在咬最后一口气。`, `别急，前面还有${cnNumber(Math.max(1, order.no - order.now))}杯。`, '盯着我看也不会变快，但是我会紧张。'], { major: true }); return; }
    life.mode(s, 'talk', 3); s.regular = play.visits('tea') >= 3; life.say(s, !play.has('tideout') && hint++ % 2 ? TEA_HINTS : s.regular ? 'regular' : 'greet', { major: true }); ctx.ui?.openPhone?.('app:tea');
  }
  function pickup(s) {
    const x = order.o, perfect = isPerfect(x), id = perfect ? 'tideout' : 'milktea'; order = null; life.mode(s, 'serve'); const fresh = play.visit(s); void fresh; life.say(s, [teaVerdict(x)], { major: true }); const first = !play.has(id); play.hold(id, s, perfect ? undefined : { tint: TINTS[x.base], foam: x.top === 'foam' ? 1 : 0 }); ctx.audio?.play?.(perfect ? 'fanfare' : 'pickup'); setTimeout(() => play.html?.dishCard(DISH[id], first), 0); show(); bus.emit('food:pickup', { id });
  }
  /** Somebody always takes the wrong cup. */
  function* theft(s) {
    const w = s.info.wait, spot = s.F.to(...w[0]), mine = s.pass, crowd = ctx.peds?.nearest?.(s.x, s.z, 9, (p) => !p.npc && (p.mode === 'spot' || p.mode === 'walk') && p.role !== 'kid' && p.home?.anim !== 'eat'); let p = null, own = false; if (crowd) { const at = { x: crowd.pos.x, z: crowd.pos.z, yaw: crowd.yaw, role: crowd.role, seed: crowd.char.seed }; ctx.peds.remove(crowd); p = ctx.peds.spawnNPC({ ...at }); own = true; } else p = ctx.peds?.spawnNPC?.({ role: 'youth', seed: 88, x: spot.x, z: spot.z, yaw: s.yaw + Math.PI }); if (!p) return; void own; order.thief = p; const n = s.F.to(s.info.pass[0] - 0.1, 0.42); p.walkTo(n.x, n.z, 1.7); yield () => Math.hypot(p.pos.x - n.x, p.pos.z - n.z) < 0.7 || p.removed || p.mode === 'idle'; if (p.removed) return; p.setProp('fd_tea'); p.char.setProp('fd_tea', 'cup'); ctx.audio?.play?.('pickup', { x: mine.x, z: mine.z, vol: 0.5 }); const out = s.F.to(2.9, 4.4); p.walkTo(out.x, out.z, 1.45); yield wait(1.5);
    life.mode(s, 'talk', 3); life.say(s, WRONG_STAFF, { major: true }); ctx.cam?.lookAtPoint?.(p, 2.4); yield wait(1.5); if (p.removed) return; p.setAnim('shocked'); p.lookAt(ctx.player); yield wait(0.9); const line = WRONG_CUP[Math.floor(Math.random() * WRONG_CUP.length)]; p.say(line, 3); ctx.ui?.subtitle?.('拿错的人', line, 3); p.walkTo(n.x, n.z, 1.9); yield () => Math.hypot(p.pos.x - n.x, p.pos.z - n.z) < 0.75 || p.removed || p.mode === 'idle'; if (!p.removed) { p.char.setProp(null); p.prop = null; const go = s.F.to(4.5, 7); yield wait(0.7); p.setAnim('wave'); yield wait(1.1); p.walkTo(go.x, go.z, 1.6).then(() => ctx.peds?.remove?.(p)); }
    order.state = 'ready'; order.t = 9; life.say(s, [`${cnNumber(order.no)}号，这次真的是你的，重新做了一杯。`, '新做的！刚才那杯，就当你请他了。'], { major: true });
  }
  let act = null;
  function update(dt) {
    const s = site(); if (!s) return; if (s.screen && !s.screen.init) { s.screen.init = true; show(); } if (!order) return; const p = ctx.player?.pos, near = p && s.built && s.v && Math.hypot(s.serve.x - p.x, s.serve.z - p.z) < 13 && !ctx.player.vehicle;
    if (act) { if (act.c && !act.c()) return; const r = act.g.next(); if (r.done) act = null; else act.c = r.value; if (!act && order && order.state === 'stolen') { order.state = 'ready'; } return; }
    order.t -= dt; if (order.state === 'queue') { if (order.t <= 0) { order.t = near ? 4.2 : 6; if (order.now < order.no - 1) { order.now++; show(); if (near) { life.mode(s, 'serve'); life.say(s, [`${cnNumber(order.now)}号！${cnNumber(order.now)}号的客人！`], {}); ctx.audio?.play?.('bell', { x: s.pass.x, z: s.pass.z, vol: 0.5 }); } } else if (near) { order.now = order.no; show(); ctx.audio?.play?.('bell', { x: s.pass.x, z: s.pass.z, vol: 0.8 }); life.mode(s, 'serve'); life.say(s, [`${cnNumber(order.no)}号！${teaName(order.o).split('，')[0]}，好了！`], { major: true }); order.state = 'stolen'; act = { g: theft(s), c: wait(0.9) }; } else { order.now = order.no; order.state = 'ready'; order.fresh = true; show(); bus.emit('toast', { text: `潮汐茶：${s2(order.no)} 号做好了，来取`, icon: 'phone' }); } } }
    else if (order.state === 'ready' && near) { if (order.fresh) { order.fresh = false; order.state = 'stolen'; act = { g: theft(s), c: null }; } else if (order.t <= 0) { order.t = 14; life.say(s, [`${cnNumber(order.no)}号！${cnNumber(order.no)}号还在吗？冰要退潮啦！`], { major: true }); } }
  }
  return { open, counter, place, update, options: o, get order() { return order; }, prompt: (s) => s.id !== 'tea' || !s.open || !s.built ? null : order?.state === 'ready' ? `取 ${s2(order.no)} 号` : order ? `等 ${s2(order.no)} 号` : '扫码点单 · 潮汐茶', perfect: PERFECT, reset() { order = null; act = null; }, clear() { act = null; } };
}
