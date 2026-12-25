// 阿潮's phone: home screen, missions, gigs, radio, settings, save code and stats. Map and camera leave the phone and open their own screens.
import { h, icon, esc, money, clockText, distText, toggle } from './dom.js';
import { kindOf } from './mapdraw.js';
export function createPhone(ctx, ui) {
  const bar = h('div', { class: 'ph-bar' }), page = h('div', { class: 'ph-page' }), foot = h('button', { class: 'ph-home', type: 'button', 'aria-label': '返回' }, h('i')), dev = h('div', { class: 'phone' }, bar, page, foot), el = h('div', { class: 'scr phone-wrap' }, dev);
  el.addEventListener('pointerdown', (e) => { if (e.target === el) ui.back(); }); foot.addEventListener('click', () => api.back());
  let screen = null, cur = 'home', sig = '', leave = null, onBack = null;
  /** Apps other modules put on the home grid (contract in INTERFACES.md). The array exists before the UI does, so early modules may push into it. */
  const registered = ctx.phoneApps ||= [];
  const tap = (b, fn) => { b.addEventListener('click', () => { ui.sound('ok'); fn(); }); return b; };
  const head = (t, extra) => h('header', { class: 'ph-head' }, tap(h('button', { class: 'ph-back', type: 'button', 'aria-label': '返回主屏', html: icon('back') }), () => go('home')), h('h2', null, t), extra);
  const empty = (t) => h('p', { class: 'ph-empty' }, t);
  const all = () => { try { return ctx.missions?.list?.() || []; } catch { return []; } };
  const isGig = (m) => m.type ? m.type !== 'main' && m.type !== 'mission' && m.type !== 'story' : !!m.gig;
  const stateOf = (m) => ui.activeId() === m.id ? 'active' : m.state || (m.done ? 'done' : m.locked || m.unlocked === false ? 'locked' : 'open');
  const LABEL = { active: '进行中', done: '已完成', locked: '未解锁', open: '可以开始', available: '可以开始', ready: '可以开始' };

  const PAGES = {
    home() {
      const o = ctx.missions?.objective, apps = [['任务', 'mission', () => go('missions'), 'o'], ['接单', 'gig', () => go('gigs'), 't'], ['电台', 'radio', () => go('radio'), 'b'], ...(ctx.metro?.stations ? [['地铁', 'bus', () => go('metro'), 't']] : []), ['地图', 'map', () => { ui.close(screen); ui.openMap(); }, 'g'], ['相机', 'camera', () => { ui.close(screen); ui.openPhoto(); }, 'k'], ['战绩', 'medal', () => go('stats'), 'b'], ['存档码', 'save', () => go('save'), 't'], ['设置', 'settings', () => go('settings'), 'k']];
      const extra = (() => { try { return ctx.missions?.phoneApps?.() || []; } catch { return []; } })().filter((a) => a && a.name && !['missions', 'gigs', 'progress'].includes(a.id));
      extra.forEach((a, i) => apps.splice(4 + i, 0, [a.name, a.id === 'messages' ? 'message' : a.id === 'garage' ? 'car' : a.icon || 'dot', () => { if (Array.isArray(a.items)) listApp(a); else { ui.closeAll(); a.open?.(); } }, 'ot'[i % 2], a.badge]));
      for (const a of registered) if (a && a.name) apps.splice(apps.length - 3, 0, [a.name, a.icon, () => openApp(a), a.tint || 'otbg'[apps.length % 4], typeof a.badge === 'function' ? guard(a.badge) : a.badge]);
      const w = ctx.weather, sky = w.rain > 0.25 ? ['下雨', 'rain'] : ctx.sun?.night > 0.5 ? ['夜里', 'moon'] : w.cloud > 0.6 ? ['多云', 'rain'] : ['晴', 'sun'];
      return [h('div', { class: 'ph-hero', html: `<div class="ph-time">${clockText(ctx.tod)}</div><div class="ph-wx">${icon(sky[1])}<span>蛇口 ${sky[0]}</span></div>` }),
        h('div', { class: 'ph-note', html: o?.text ? `<small>${esc(ui.missionName(ctx.missions?.active) || '正在做')}</small><p>${esc(String(o.text).replace(/[{}]/g, ''))}</p>` : '<small>小满</small><p>闲着呢？接单里有新的，去看看。</p>' }),
        h('div', { class: 'ph-grid' }, apps.map(([n, ic, fn, c, badge], i) => tap(h('button', { class: 'app a-' + c, type: 'button', 'data-first': i === 0, html: `<i>${/^\s*<svg/.test(ic || '') ? ic : icon(ic)}${badge ? `<u class="badge">${badge}</u>` : ''}</i><span>${esc(n)}</span>` }), fn)))];
    },
    metro() {
      const M = ctx.metro, near = M?.nearStation, p = ui.pose(); return [head('地铁'), h('p', { class: 'ph-tip' }, near ? `就近：${M.stations.find((s) => s.id === near).name}站。两块钱，直接到。想坐真的，走下去就行。` : '走到地铁口附近，就能直接坐过去。'), ...(M?.stations || []).map((s, i) => { const why = M.canQuick(s.id), ex = s.exits.reduce((a, b) => Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a), d = distText(Math.hypot(ex.x - p.x, ex.z - p.z));
        return tap(h('button', { class: 'ph-row', type: 'button', 'data-first': i === 0, html: `<span class="ms-i">${icon('bus')}</span><span><b>${why ? '' : '坐地铁去'}${esc(s.name)}</b><small>${s.lines.map((n) => n + '号线').join(' · ')}　${esc(why || '约三分钟')}</small></span><em>${why ? d : '¥2'}</em>` }), () => { ui.closeAll(); if (why) ui.setWaypoint(ex.x, ex.z, `${s.name}站 ${ex.id} 口`); else M.quick(s.id); }); })];
    },
    missions() { return [head('任务'), ...rows(all().filter((m) => !isGig(m)), '主线还没开张。')]; },
    gigs() { return [head('接单'), ...rows(all().filter(isGig), '眼下没有单子，过会儿再来。')]; },
    radio() {
      const st = ctx.audio?.stations || [], now = ui.station(); const list = st.map((s, i) => tap(h('button', { class: 'ph-row st' + (now === i ? ' on' : ''), type: 'button', 'data-first': now === i, html: `<b class="fq">${esc(String(s.freq || i + 1).replace(/^FM\s*/, ''))}</b><span><b>${esc(s.name || s)}</b><small>${esc(s.desc || s.tag || s.genre || '')}</small></span>${now === i ? '<em class="eq"><i></i><i></i><i></i></em>' : ''}` }), () => { ctx.audio?.setStation?.(i); go('radio'); }));
      return [head('电台'), ...(st.length ? list : [empty('收不到信号。')]), st.length && tap(h('button', { class: 'ph-row st' + (now < 0 ? ' on' : ''), type: 'button', html: '<b class="fq">—</b><span><b>关掉</b><small>听听海</small></span>' }), () => { ctx.audio?.setStation?.(-1); go('radio'); })];
    },
    settings() { return [head('设置'), h('div', { class: 'ph-set' }, ui.menus.settingRows())]; },
    stats() {
      const s = ctx.state.stats || {}, r = [['现金', money(ctx.state.money)], ['主线进度', ui.missionCount()], ['汽水瓶盖', (s.caps ?? 0) + ' / 40'], ['行驶里程', (s.km ?? (s.distance || 0) / 1000).toFixed(1) + ' 公里'], ['最高时速', Math.round(s.topSpeed ?? 0) + ' 公里/时'], ['最长漂移', Math.round(s.bestDrift ?? 0) + ' 分'], ['最久腾空', (s.bestAir ?? 0).toFixed(1) + ' 秒'], ['擦肩而过', (s.near ?? s.nearMiss ?? 0) + ' 次'], ['撞翻的东西', (s.smashed ?? s.breaks ?? 0) + ' 件'], ['甩掉巡防', (s.escapes ?? 0) + ' 次'], ['被请喝茶', (s.busted ?? 0) + ' 次']];
      const pg = (() => { try { return ctx.missions?.completion?.(); } catch { return null; } })(); return [head('战绩'), pg && h('div', { class: 'ph-prog', html: `<b>${pg.pct}%</b><span>完成度</span><div>${pg.parts.map((p) => `<p><span>${esc(p.label)}</span><i style="--v:${Math.min(1, p.n / (p.of || 1))}"></i><em>${p.n} / ${p.of}</em></p>`).join('')}</div>` }), h('dl', { class: 'ph-dl', html: r.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('') })];
    },
    save() {
      const out = h('textarea', { class: 'code', readonly: true, rows: 4, 'aria-label': '存档码', spellcheck: 'false' }); out.value = ui.save.exportCode() || ''; const inp = h('textarea', { class: 'code', rows: 3, placeholder: '把存档码粘贴到这里', 'aria-label': '粘贴存档码', spellcheck: 'false' }), msg = h('p', { class: 'ph-msg', role: 'status' });
      const copy = tap(h('button', { class: 'pbtn main', type: 'button', 'data-first': true, html: icon('copy') + '<span>复制存档码</span>' }), async () => { msg.textContent = await ui.copyText(out.value, out) ? '复制好了，发给自己存着。' : '浏览器不让自动复制，长按上面的文字来复制。'; });
      const load = tap(h('button', { class: 'pbtn', type: 'button', html: icon('check') + '<span>读取</span>' }), async () => { const code = inp.value.trim(); if (!code) { msg.textContent = '先把存档码粘贴进来。'; return; } if (!await ui.confirm('读取这个存档？现在的进度会被换掉。', '读取', '取消')) return; if (await ui.save.importCode(code)) { ui.closeAll(); ui.hud.toast('存档读好了', 'check'); } else msg.textContent = '这串存档码不对，检查一下有没有漏字。'; });
      return [head('存档码'), h('p', { class: 'ph-tip' }, '换手机、换电脑时，用这串字把进度带走。'), out.value ? out : empty('还没有存档，先玩一会儿。'), out.value && copy, inp, load, msg];
    },
  };
  /** any extra app from missions.phoneApps(): 叫车, 消息 … */
  function listApp(a) {
    const msg = a.id === 'messages'; cur = 'detail:home'; dev.dataset.page = 'list'; if (msg) for (const m of ctx.missions?.messages || []) m.read = true;
    page.replaceChildren(head(a.name), ...(a.items.length ? a.items.map((it, i) => { const inner = `<span class="ms-i">${msg ? esc(String(it.title || '？')[0]) : icon(a.id === 'garage' ? 'car' : a.icon || 'dot')}</span><span><b>${esc(it.title)}</b><small>${esc(it.sub || '')}</small></span>`; return it.action ? tap(h('button', { class: 'ph-row', type: 'button', 'data-first': i === 0, html: inner }), () => { ui.closeAll(); it.action(); }) : h('div', { class: 'ph-row' + (msg ? ' msg' : ''), html: inner }); }) : [empty(msg ? '没有新消息。' : a.id === 'garage' ? '还没有自己的车。跟着主线走，会有的。' : '空空如也。')])); page.scrollTop = 0; first();
  }
  const guard = (f, ...a) => { try { return f(...a); } catch (e) { console.error('[phone app]', e); return null; } };
  const drop = () => { const f = leave; leave = onBack = null; if (typeof f === 'function') guard(f); };
  /** One registered app: the phone supplies the header with 返回, the scrolling page and a tidy exit; the app fills `host`. */
  function openApp(a) {
    drop(); cur = 'app:' + a.id; dev.dataset.page = 'app'; const host = h('div', { class: 'ph-app', 'data-app': a.id }), H = head(a.name); H.firstChild.replaceWith(tap(h('button', { class: 'ph-back', type: 'button', 'aria-label': '返回', html: icon('back') }), () => api.back()));
    page.replaceChildren(H, host); page.scrollTop = 0;
    const nav = { back: () => api.back(), home: () => go('home'), close: () => ui.closeAll(), title: (t) => { H.querySelector('h2').textContent = t; }, onBack: (f) => { onBack = f; }, refresh: () => openApp(a) };
    const out = guard(a.open, host, nav); if (typeof out === 'function') leave = out; else if (out instanceof Node) host.append(out); first();
  }
  function rows(list, none) {
    if (!list.length) return [empty(none)]; const p = ui.pose(), at = Math.max(0, list.findIndex((m) => ['active', 'open', 'available', 'ready'].includes(stateOf(m))));
    return list.map((m, i) => { const s = stateOf(m), d = m.x !== undefined ? distText(Math.hypot(m.x - p.x, m.z - p.z)) : '', md = { gold: '金', silver: '银', bronze: '铜' }[m.medal]; const name = s === 'locked' && !isGig(m) ? '？？？' : m.name || m.title;
      return tap(h('button', { class: 'ph-row ms ' + s, type: 'button', 'data-first': i === at, html: `<span class="ms-i">${icon(s === 'locked' ? 'lock' : s === 'done' && !isGig(m) ? 'check' : isGig(m) ? kindOf(m.kind || m.id).i : 'mission')}</span><span><b>${esc(name)}</b><small>${esc(s === 'locked' ? m.lockText || '做完前面的再来' : m.brief || m.tagline || m.desc || '')}</small></span><em>${md ? `<u class="md ${m.medal}">${md}</u>` : ''}${esc(s === 'active' ? '进行中' : d || (isGig(m) ? '' : LABEL[s] || ''))}</em>` }), () => detail(m, s)); });
  }
  function detail(m, s) {
    const back = isGig(m) ? 'gigs' : 'missions', b = (label, ic, fn, main) => tap(h('button', { class: 'pbtn' + (main ? ' main' : ''), type: 'button', 'data-first': !!main, html: icon(ic) + `<span>${label}</span>` }), fn), at = m.x !== undefined ? m : m.start && m.start.x !== undefined ? m.start : null;
    const H = head(s === 'locked' && !isGig(m) ? '？？？' : m.name || m.title); H.firstChild.replaceWith(tap(h('button', { class: 'ph-back', type: 'button', 'aria-label': '返回列表', html: icon('back') }), () => go(back)));
    const act = []; if (s === 'active') act.push(b('放弃', 'close', async () => { if (await ui.confirm('放弃当前任务？', '放弃', '继续做')) { ui.closeAll(); ui.abandon(); } }, false)); else if (s !== 'locked') { act.push(b(s === 'done' && !isGig(m) ? '再玩一次' : isGig(m) ? '接了' : '现在开始', 'play', () => { ui.closeAll(); ctx.missions?.start?.(m.id); }, true)); if (at) act.push(b('导航过去', 'pin', () => { ui.setWaypoint(at.x, at.z, m.name || m.title); ui.closeAll(); })); }
    cur = 'detail:' + back; page.replaceChildren(H, h('p', { class: 'ph-desc' }, s === 'locked' ? m.lockText || '先把前面的做完，这一章才会来找你。' : m.desc || m.tagline || m.brief || ''), m.best !== undefined && m.best !== null && h('p', { class: 'ph-best' }, '最好成绩 ' + (typeof m.best === 'object' ? m.best.text || money(m.best.score || 0) : m.best)) || '', m.reward ? h('p', { class: 'ph-best' }, '酬劳 ' + (typeof m.reward === 'number' ? money(m.reward) : m.reward)) : '', h('div', { class: 'ph-act' }, act)); page.scrollTop = 0; first();
  }
  const first = () => { const f = page.querySelector('[data-first]') || page.querySelector('button:not(.ph-back)') || page.querySelector('button'); f?.focus({ preventScroll: true }); };
  function go(name) { drop(); if (String(name).startsWith('app:')) { const a = registered.find((x) => x.id === name.slice(4)); if (a) return openApp(a); } cur = PAGES[name] ? name : 'home'; dev.dataset.page = cur; page.replaceChildren(...PAGES[cur]().filter(Boolean)); page.scrollTop = 0; first(); }
  const api = {
    register(a) { if (!a?.id || !a.name || typeof a.open !== 'function') { console.warn('[phone] registerApp needs id, name, open'); return; } const i = registered.findIndex((x) => x.id === a.id); if (i < 0) registered.push(a); else registered[i] = a; if (screen && cur === 'home' && el.isConnected) go('home'); return () => { const k = registered.indexOf(a); if (k >= 0) registered.splice(k, 1); }; },
    open(name = 'home') { screen = ui.open({ name: 'phone', el, pause: true, tabCloses: true, back: () => api.back(), opened: () => go(name), onClose: drop, key: (c) => { if (c === 'KeyT') { ui.close(screen); return true; } } }); return screen; },
    back(all) { if (all !== true && onBack && guard(onBack)) return; if (all === true || cur === 'home') ui.close(screen); else { ui.sound('back'); go(cur.startsWith('detail:') ? cur.slice(7) : 'home'); } }, go, get page() { return cur; },
    update() { const s = clockText(ctx.tod); if (s !== sig) { sig = s; bar.innerHTML = `<b>${s}</b><span>海鸥通信</span><i class="sig"><u></u><u></u><u></u><u></u></i><i class="bat"><u></u></i>`; } toggle(dev, 'home', cur === 'home'); },
  };
  return api;
}
