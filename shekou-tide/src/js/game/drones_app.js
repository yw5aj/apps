// DRONES · the phone app 「小潮飞送」: order lunch, follow it, take a job, or borrow a drone for the view.
import { h, icon, distText } from '../ui/dom.js';
import { DRONE_ICON } from './drones_hud.js';
import { ROUTES } from './drones_routes.js';
import { readMedals } from './gigs/drone.js';
const MED = ['', '铜', '银', '金'], CLS = ['', 'bronze', 'silver', 'gold'];
export function createDroneApp(ctx, D, host, nav) {
  const row = (ic, title, sub, right, fn, first) => { const b = h('button', { class: 'ph-row', type: 'button', 'data-first': !!first, html: `<span class="ms-i">${/^<svg/.test(ic) ? ic : icon(ic)}</span><span><b>${title}</b><small>${sub}</small></span><em>${right || ''}</em>` }); b.addEventListener('click', () => { ctx.ui.sound('ok'); fn(); }); return b; }, tip = (t) => h('p', { class: 'ph-tip' }, t);
  const show = (title, sub, ...kids) => { nav.title(title); host.replaceChildren(...kids.flat().filter(Boolean)); host.parentElement && (host.parentElement.scrollTop = 0); nav.onBack(sub ? () => { home(); return true; } : null); (host.querySelector('[data-first]') || host.querySelector('button'))?.focus({ preventScroll: true }); };
  const where = (p) => { const f = ctx.player?.pos || ctx.focus; return distText(Math.hypot(p.x - f.x, p.z - f.z)); };
  function home() {
    const o = D.fleet.orders[0], S = { cook: '商家打包中', air: '在天上，抬头看', ready: '到了，趁热取' }; show('小潮飞送', false,
      o && row(DRONE_ICON, o.item.name, `${S[o.state]} · ${o.dest.name}${o.state === 'ready' && o.box ? ' · 取餐码 ' + o.code : ''}`, o.state === 'ready' ? '到了' : Math.max(1, Math.ceil(o.eta)) + ' 秒', () => nav.close(), true),
      row('gig', '点一份', '热的，从天上来', '', menu, !o), row('package', '接单飞行', '六条航线，一个夜班', medalSum(), jobs), row('view', '自由飞', '借一架，看看蛇口的屋顶', '', pads), tip('限高 180 米。拍风景，不拍人。下雨也飞，台风天请自己煮面。'));
  }
  const medalSum = () => { const m = readMedals(ctx); const g = m.filter((x) => x === 3).length; return g ? g + ' 金' : ''; };
  function menu() { const k = D.nearKiosk(); show('点一份', true, tip(`附近的取餐柜：${k.name}，${where(k)}。`), D.menu.map((m, i) => row('gig', m.name, '约一分钟到', '¥' + m.price, () => dest(m), i === 0))); }
  function dest(m) { const k = D.nearKiosk(), here = D.spotHere(); show(m.name, true, here && row('pin', '送到我面前', '无人机放绳子，别站正下方', '', () => { nav.close(); if (D.order(m.id, 'here')) say(); }, true), row('garage', '送到取餐柜', `${k.name} · ${where(k)}`, '', () => { nav.close(); if (D.order(m.id, 'kiosk')) say(); }, !here), !here && tip('你头顶有遮挡，只能送到取餐柜。')); }
  const say = () => ctx.bus.emit('toast', { text: '下单成功，商家打包中', icon: 'check' });
  function jobs() { const m = readMedals(ctx); show('接单飞行', true, ROUTES.map((r, i) => row(m[i] ? 'medal' : 'package', r.name, `${r.tag} · ${r.desc}`, m[i] ? `<u class="md ${CLS[m[i]]}">${MED[m[i]]}</u>` : '', () => start(i), i === 0)), row('moon', '夜班不收工', '一单接一单，飞到时间用完', m[6] ? `<u class="md ${CLS[m[6]]}">${MED[m[6]]}</u>` : '', () => start(6))); }
  function start(i) { const w = ctx.player?.vehicle ? '' : D.why(); if (w) { ctx.bus.emit('toast', { text: w, icon: 'lock' }); return; } D.pick = i; nav.close(); ctx.ui.afterMenu ? ctx.ui.afterMenu(() => ctx.missions?.start?.('drone')) : ctx.missions?.start?.('drone'); }
  function pads() { show('自由飞', true, D.sites.pads.map((p, i) => row(p.roof ? 'home' : 'pin', p.name, p.note, where(p), () => { nav.close(); D.fly(p); }, i === 0)), tip('飞的时候人会留在原地看手机。')); }
  home();
}
