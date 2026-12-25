// 蛇口食单: the collection app. 24 pages, tasting notes, where and when to find each dish, three gifts, and the hat.
import * as THREE from 'three';
import { DISHES, DISH, REWARDS, BUFFS, placeOfDish, isOpen, hourText } from './food_data.js';
import { dishArt } from './food_art.js';
import { TINT } from './food_ui.js';
import { h, esc } from '../ui/dom.js';
import { Geo, mat, FP } from './food_kit.js';
import { B } from '../actors/char_rig.js';
export const BOOK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h18c0 5-3 8.500-6 9.500V21H9v-1.500C6 18.500 3 15 3 10z" fill="currentColor"/><path d="M14 9l6-7M17 9l4.500-5" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/><path d="M7.500 7.500c-1.600-1.800 1.600-2.700 0-5" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>';

export function createBook(ctx, { play, sites, mats, steam }) {
  const tint = (i) => TINT[(i + Math.floor(i / 3)) % 4]; let hat = null;
  function open(host, nav) {
    const list = () => {
      nav?.title?.('蛇口食单'); const n = play.tasted(), root = h('div', { class: 'fd-book' }); root.append(h('div', { class: 'fd-prog', html: `<b>${n}</b><span>/ ${DISHES.length} 道</span><i style="--v:${n / DISHES.length}"></i>` }));
      root.append(h('div', { class: 'fd-grid' }, DISHES.map((d, i) => { const got = play.has(d.id), b = h('button', { type: 'button', style: `--bg:${got ? tint(i) : '#e3e2d8'}`, 'data-first': i === 0, html: dishArt(d.id, { locked: !got }) + `<span>${got || !d.hidden ? esc(d.name) : '？？？'}</span>` }); b.addEventListener('click', () => { ctx.ui?.sound?.('ok'); page(d, i); }); return b; })));
      root.append(h('div', { class: 'fd-gifts' }, REWARDS.map((r) => { const got = n >= r.n, on = r.id === 'hat' && got, b = on ? h('button', { class: 'pbtn', type: 'button' }, h('span', null, ctx.state.stats.fdHat ? '摘下' : '戴上')) : null; b?.addEventListener('click', () => { ctx.state.stats.fdHat = ctx.state.stats.fdHat ? 0 : 1; api.hat(!!ctx.state.stats.fdHat); ctx.save?.commit?.(); b.firstChild.textContent = ctx.state.stats.fdHat ? '摘下' : '戴上'; }); return h('div', { class: 'fd-gift' + (got ? ' got' : '') }, h('b', null, String(r.n)), h('span', null, r.name, h('small', null, r.text)), b || h('span', null, got ? '到手' : `还差 ${r.n - n}`)); }))); host.replaceChildren(root);
    };
    const page = (d, i) => {
      const got = play.has(d.id), P = placeOfDish(d.id), s = sites.by(P.id), show = got || !d.hidden; nav?.title?.(show ? d.name : '？？？'); const p = ctx.player?.pos || ctx.focus, far = s ? Math.hypot(s.x - p.x, s.z - p.z) : 0;
      const go = s && h('button', { class: 'pbtn main', type: 'button', 'data-first': true }, h('span', null, '带我去')); go?.addEventListener('click', () => { ctx.ui?.sound?.('ok'); ctx.ui?.setWaypoint?.(s.serve.x, s.serve.z, P.name); if (nav?.close) nav.close(); });
      host.replaceChildren(h('div', { class: 'fd-page', style: `--bg:${got ? tint(i) : '#e3e2d8'}`, html: dishArt(d.id, { locked: !got }) + `<div><h3>${show ? esc(d.name) : '？？？'}</h3><p>${got ? esc(d.note) : d.hidden ? '菜单上没有。小汐偶尔会说漏嘴。' : '还没尝过，先留一页白。'}</p><dl><div><dt>哪里吃</dt><dd>${esc(P.name)}</dd></div><div><dt>几点开</dt><dd>${hourText(P.hours[0])}到${hourText(P.hours[1])}</dd></div><div><dt>现在</dt><dd>${s && isOpen(P.hours, ctx.tod) && !sites.shut(P) ? '开着' : '没开门'}${s ? `，${far < 1000 ? Math.round(far / 10) * 10 + ' 米' : (far / 1000).toFixed(1) + ' 公里'}` : ''}</dd></div>${got && d.buff ? `<div><dt>吃完</dt><dd>${BUFFS[d.buff].name}：${BUFFS[d.buff].note}</dd></div>` : ''}</dl></div>` }), h('div', { class: 'ph-act' }, go)); host.scrollTop = 0; go?.focus?.({ preventScroll: true }); inner = true;
    };
    let inner = false; nav?.onBack?.(() => { if (!inner) return false; inner = false; list(); return true; }); list();
  }
  /** The 虾饺 hat: pleats, a pink blush and real steam. */
  function makeHat() {
    const g = new Geo(), skin = mat('#f6e2d6', 0.2, 0, 0, FP.sheer), pink = mat('#f0a88c', 0.2, 0, 0, FP.sheer), T = Math.PI * 2; g.grid(48, 14, (u, v) => { const a = -u * T, ph = v * Math.PI * 0.5, front = Math.max(0, Math.sin(a)), pl = front * 0.012 * Math.sin(ph) * (0.5 + 0.5 * Math.cos(a * 22)), r = Math.cos(ph) ** 0.55; return [Math.cos(a) * (0.165 * r + pl), 0.13 * Math.sin(ph) ** 0.9, Math.sin(a) * (0.135 * r + pl)]; }, (u, v) => v < 0.5 ? pink : skin, { closed: true }); for (const f of [0, 1]) g.grid(44, 3, (u, v) => { const a = -(0.02 + u * 0.96) * Math.PI, w = 0.009 * Math.sin(u * 60) * v; return [Math.cos(a) * 0.155, 0.1 + v * 0.045 + 0.025 * Math.sin(u * Math.PI), -0.02 * Math.sin(u * Math.PI) + w - f * 0.004]; }, skin, { inside: !!f });
    for (const s of [-1, 1]) { g.cyl(s * 0.052, 0.045, 0.118, 0.012, 0.012, 0.01, 10, mat('#1c1412', 0.2)); } g.grid(10, 1, (u, v) => [(u - 0.5) * 0.05, 0.028 - 0.012 * Math.sin(u * Math.PI) + v * 0.006, 0.137], mat('#7a2418', 0.3)); const m = new THREE.Mesh(g.build(), mats.food); m.castShadow = true; m.name = 'food-hat'; return m;
  }
  const api = {
    open, get wearing() { return !!hat; },
    hat(on) { const c = ctx.player?.char; if (on && !hat && c) { hat = { m: makeHat(), p: {}, puff: steam.add({ x: 0, y: 0, z: 0, n: 4, h: 0.35, r: 0.05, size: 0.07, k: 0.8 }), t: 0 }; c.group.add(hat.m); } else if (!on && hat) { hat.m.removeFromParent(); hat.m.geometry.dispose(); steam.remove(hat.puff); hat = null; } },
    update(dt) { if (!hat) return; const c = ctx.player.char, st = c.anim?.st; c.rig.bone(B.head, hat.p); const k = c.sk?.headH || 0.24; hat.m.position.set(hat.p.x, hat.p.y + k * 0.62, hat.p.z - 0.005); hat.m.rotation.set(-0.06 + (st?.accLean || 0), 0, (st?.turnLean || 0) * 0.6); hat.m.visible = !ctx.player.vehicle; if ((hat.t -= dt) <= 0) { hat.t = 0.12; const p = ctx.player.pos, e = hat.puff, off = ctx.player.vehicle || ctx.player.speed > 2.5; e.x = p.x; e.y = p.y + 1.85; e.z = p.z; e.k = off ? 0 : 0.8; steam.touch(); } },
  };
  play.hat = api.hat; void DISH; return api;
}
