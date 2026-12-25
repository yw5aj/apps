// Title, pause, settings, controls, credits, dialogs, mission/result/fail cards and the big comic cards.
import { h, icon, esc, money, wavePath, toggle, timeText } from './dom.js';
import { CONTROL_ROWS, glyph, rich } from './glyphs.js';
import { LOGO } from './logo.js';
import { PRESETS } from '../core/settings.js';

/** Logotype: four glyph outlines, squeezed, cut by a tide line; the lower part sits slightly shifted like a hull under water. */
export function logo() {
  const adv = 830, w = adv * 4 + 40, id = 'lg' + Math.random().toString(36).slice(2, 7), g = LOGO.map((d, i) => `<path transform="translate(${i * adv + 20} 0) scale(.84 1)" d="${d}"/>`).join('');
  const wave = (y) => wavePath(w + 420, y, 46, 420).replace('M0', 'M-20');
  return `<svg class="logo" viewBox="0 0 ${w} 1000" role="img" aria-label="潮起蛇口"><defs><clipPath id="${id}a"><path d="${wave(686)}V-60H-20z"/></clipPath><clipPath id="${id}b"><path d="${wave(722)}V1100H-20z"/></clipPath></defs><g clip-path="url(#${id}a)" class="lg-up">${g}</g><g clip-path="url(#${id}b)" class="lg-low"><g transform="translate(26 0)">${g}</g></g></svg>`;
}
const waveSvg = (cls) => `<svg class="${cls}" viewBox="0 0 1600 24" preserveAspectRatio="none" aria-hidden="true"><path d="${wavePath(1600, 14, 11, 100)}V24H0z"/><path class="ln" d="${wavePath(1600, 14, 11, 100)}"/></svg>`;
export const OSM = 'https://www.openstreetmap.org/copyright';

export function createMenus(ctx, ui) {
  const btn = (label, fn, o = {}) => { const b = h('button', { class: o.class || 'mi', type: 'button', disabled: o.disabled, 'data-first': o.first }); b.innerHTML = (o.icon ? icon(o.icon) : '') + `<span>${esc(label)}</span>` + (o.note ? `<small>${esc(o.note)}</small>` : ''); b.addEventListener('click', () => { ui.sound('ok'); fn(b); }); return b; };
  /** A list whose waterline rises and falls to the focused item. */
  function tideList(items, el, tide) {
    const go = (b) => { const r = b.getBoundingClientRect(), p = el.getBoundingClientRect(); if (r.height) tide.style.transform = `translateY(${Math.round(r.bottom + 9 - p.top)}px)`; };
    el.addEventListener('focusin', (e) => { const b = e.target.closest('.mi'); if (b) go(b); }); el.addEventListener('pointerover', (e) => { const b = e.target.closest('.mi'); if (b && !b.disabled && e.pointerType === 'mouse' && document.activeElement !== b) { b.focus({ preventScroll: true }); ui.sound('move'); } });
    return () => { const b = el.contains(document.activeElement) && document.activeElement.closest('.mi') || items.find((i) => !i.disabled); if (b) go(b); };
  }

  // ── title ──
  function title() {
    const has = ui.save.has(), tide = h('div', { class: 'tide', html: waveSvg('tide-w') }), list = h('div', { class: 'title-list', role: 'menu' });
    const items = [btn('继续', () => ui.startGame('continue'), { disabled: !has, first: has, note: has ? ui.save.summary() : '还没有存档' }),
      btn('开始', () => has ? ui.confirm('从头开始？现在的进度会被覆盖。', '从头开始', '再想想').then((y) => y && ui.startGame('new')) : ui.startGame('new'), { first: !has, note: '新的一局，先逛再说' }),
      btn('自由漫游', () => ui.startGame('free'), { note: '接着现在的进度，随便逛' }), btn('设置', () => settings()), btn('操作', () => controls()), btn('制作名单', () => credits())];
    if (!has) items.unshift(items.splice(1, 1)[0]); list.append(...items);
    const marks = h('div', { class: 'draft', 'aria-hidden': 'true' }); for (let i = 9; i > 0; i--) marks.append(h('b', null, String(i) + (i % 2 ? '' : 'M')));
    const el = h('div', { class: 'scr title' }, h('div', { class: 'title-shade' }), tide, marks, h('div', { class: 'title-logo', html: logo() + '<p>有条大船，在岸上停了四十年。</p>' }), list, h('div', { class: 'title-foot', html: `地图数据 <a href="${OSM}" target="_blank" rel="noopener" tabindex="-1">© OpenStreetMap contributors</a>` }));
    const place = tideList(items, el, tide); return ui.open({ name: 'title', el, title: true, back() {}, resize: place, opened: place });
  }

  // ── pause ──
  function pause() {
    const a = ctx.missions?.active, o = ctx.missions?.objective, tide = h('div', { class: 'tide', html: waveSvg('tide-w') }), list = h('div', { class: 'pause-list', role: 'menu' });
    const items = [btn('继续', () => ui.back(), { first: true }), btn('地图', () => ui.openMap()), btn('手机', () => ui.openPhone()), a && btn('从检查点重来', () => { ui.closeAll(); ctx.missions.retry?.(); }), a && btn('放弃任务', async () => { if (await ui.confirm('放弃当前任务？进度回到开始前。', '放弃', '继续做')) { ui.closeAll(); ui.abandon(); } }),
      ctx.player?.vehicle && btn('把车扶正', () => { ui.closeAll(); ui.afterMenu(() => ctx.input.tap('reset')); }), btn('拍照', () => { ui.closeAll(); ui.openPhoto(); }), btn('设置', () => settings()), btn('操作', () => controls()), btn('存档码', () => ui.openPhone('save')), btn('回到标题', async () => { if (await ui.confirm('回到标题画面？进度会先存好。', '回到标题', '留下')) ui.toTitle(); })].filter(Boolean); list.append(...items);
    const s = ctx.state.stats || {}, st = [['现金', money(ctx.state.money)], ['完成任务', ui.missionCount()], ['汽水瓶盖', (s.caps ?? 0) + ' / 40'], ['行驶里程', ((s.km ?? (s.distance || 0) / 1000)).toFixed(1) + ' 公里'], ['最长漂移', Math.round(s.bestDrift ?? 0) + ' 分'], ['甩掉巡防', (s.escapes ?? 0) + ' 次']];
    const info = h('div', { class: 'pause-info' }, h('div', { class: 'pi-goal', html: `<small>${a ? esc(ui.missionName(a) || '当前任务') : '自由活动'}</small><p>${o?.text ? rich(o.text, ui.device) : '没有任务在身。打开手机接一单，或者沿着望海路吹吹风。'}</p>` }), h('dl', { class: 'pi-stats', html: st.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('') }));
    const el = h('div', { class: 'scr pause' }, h('div', { class: 'slab' }, tide, h('h2', null, '靠岸歇会儿'), list), info); el.addEventListener('pointerdown', (e) => { if (e.target === el) ui.back(); });
    const slab = el.firstChild, place = tideList(items, slab, tide); return ui.open({ name: 'pause', el, pause: true, resize: place, opened: place, key: (c) => { if (c === 'KeyP') { ui.back(); return true; } if (c === 'KeyM') { ui.openMap(); return true; } } });
  }

  // ── sheet: shared frame for settings, controls, credits ──
  function sheet(name, title, body, o = {}) {
    const x = h('button', { class: 'xbtn', type: 'button', 'aria-label': '返回', html: icon('close') }); x.addEventListener('click', () => ui.back());
    const el = h('div', { class: 'scr sheet-wrap' }, h('div', { class: 'sheet ' + name }, h('header', null, h('h2', null, title), x), h('div', { class: 'sheet-body' }, body))); el.addEventListener('pointerdown', (e) => { if (e.target === el) ui.back(); }); return ui.open({ name, el, pause: true, ...o });
  }
  function settingRows() {
    const S = ctx.settings, change = (k, v) => { S[k] = v; S.save?.(); ui.settingChanged(k, v); }, rows = [];
    const group = (t) => rows.push(h('h3', null, t));
    const step = (label, k, opts, note) => { const val = h('b'), b = h('button', { class: 'row step', type: 'button' }, h('span', { class: 'rl' }, label, note && h('small', null, note)), h('i', { class: 'ar', html: icon('left') }), val, h('i', { class: 'ar', html: icon('right') })); const show = () => { val.textContent = (opts.find((o) => o[0] === S[k]) || opts[0])[1]; };
      b.__step = (d) => { const i = Math.max(0, opts.findIndex((o) => o[0] === S[k])); change(k, opts[(i + d + opts.length) % opts.length][0]); show(); ui.sound('move'); }; b.addEventListener('click', (e) => { const r = val.getBoundingClientRect(); b.__step(e.clientX > r.left - 56 && e.clientX < r.left + r.width / 2 ? -1 : 1); }); show(); rows.push(b); };
    const slide = (label, k, max = 1, st = 0.05) => { const v = h('b'), inp = h('input', { type: 'range', min: 0, max, step: st, 'aria-label': label }); inp.value = S[k] ?? 1; const show = () => { v.textContent = Math.round(inp.value * 100); inp.style.setProperty('--v', inp.value / max); }; inp.addEventListener('input', () => { change(k, +inp.value); show(); }); show(); rows.push(h('label', { class: 'row slide' }, h('span', { class: 'rl' }, label), inp, v)); };
    const flip = (label, k, note, inv) => { const b = h('button', { class: 'row flip', type: 'button', role: 'switch' }, h('span', { class: 'rl' }, label, note && h('small', null, note)), h('i', { class: 'sw' })); const get = () => S[k] === undefined ? !!inv : !!S[k], show = () => b.setAttribute('aria-checked', get()); b.__step = () => { change(k, !get()); show(); ui.sound('move'); }; b.addEventListener('click', b.__step); show(); rows.push(b); };
    group('画面'); step('画质', 'quality', [['auto', '自动'], ['low', '流畅'], ['medium', '均衡'], ['high', '高清'], ['ultra', '极致']], '阴影和行人数量下次进游戏完全生效'); flip('动态分辨率', 'dynRes', '画面吃紧时自动降一点，保流畅'); step('帧率上限', 'fps', [[0, '不限'], [30, '30 省电'], [45, '45 均衡'], [60, '60 流畅']], '手机发烫或者想省电，就选 30 或 45'); slide('镜头震动', 'shake'); slide('速度感', 'fovKick');
    group('声音'); slide('音乐', 'music'); slide('音效', 'sfx'); flip('字幕', 'subtitles', '', true);
    group('操作'); slide('视角灵敏度', 'sensitivity', 2, 0.1); flip('上下视角反转', 'invertY'); flip('开车时镜头自动回正', 'autoCam');
    if (ui.touch || S.isTouch) { step('手机转向', 'steerMode', [['stick', '摇杆'], ['pads', '左右按键']]); flip('左右手对调', 'leftHanded', '油门放左边，转向放右边'); flip('按键震动', 'vibrate', '', true); }
    group('城市'); flip('节日和天气会自己来', 'seasonsAuto', '春节空城、台风天偶尔出现，来之前会先问你。也可以在手机「日历」里自己挑', true);
    group('地图'); flip('小地图固定朝北', 'mapNorth'); step('界面大小', 'hudScale', [[1, '标准'], [1.15, '大'], [1.3, '特大'], [0.88, '小']]);
    rows[1].setAttribute('data-first', ''); return rows;
  }
  const settings = () => sheet('settings', '设置', settingRows());
  function controls() {
    const body = h('div', { class: 'ctl' }), draw = () => { const d = ui.device; body.innerHTML = CONTROL_ROWS.map(([t, rows]) => `<section><h3>${t}</h3>${rows.map(([l, a]) => `<div class="ctl-r"><span>${l}</span><span>${glyph(a, d)}</span></div>`).join('')}</section>`).join('') + `<p class="ctl-tip">漂移、擦肩而过、飞跃都会给冲刺条充气。车翻了或者卡住了，按 ${glyph('reset', d)} 就能扶正。</p>`; };
    draw(); return sheet('controls', '操作', body, { device: draw });
  }
  function credits() {
    const c = h('div', { class: 'cred', html: `<div class="cred-logo">${logo()}</div><p>一个关于蛇口、糖水和海岸线的故事。<br>人物、店名、车名、品牌和「湾区巡防」都是虚构的。</p>
      <h3>地图</h3><p>道路、海岸线和建筑轮廓来自 <a href="${OSM}" target="_blank" rel="noopener">© OpenStreetMap contributors</a>，按开放数据库许可（ODbL）使用，并为游戏做了改动。</p>
      <h3>制作</h3><p>策划、美术、程序、音乐：Claude</p><h3>开源组件</h3><p>three.js（MIT）<br>标题字形取自思源黑体 Noto Sans CJK（SIL OFL 1.1）</p><h3>声音</h3><p>所有音乐和音效都由程序现场合成，没有使用任何现成录音。</p><p class="cred-end">谢谢你来蛇口。</p>` });
    return sheet('credits', '制作名单', c);
  }

  // ── dialogs ──
  function choice(q, opts, o = {}) {
    if (q && typeof q === 'object') { o = { ...q, ...o }; opts = opts || q.options || q.opts; q = q.text || q.q; }
    return new Promise((res) => {
      let done = false; const pick = (i) => { if (done) return; done = true; ui.close(s); const x = opts[i]; res(x && typeof x === 'object' && 'value' in x ? x.value : i); };
      const bs = opts.map((x, i) => { const t = typeof x === 'object' ? x.text || x.label : x, b = h('button', { class: 'ch', type: 'button', 'data-first': i === 0, html: `<i>${i + 1}</i><span>${esc(t)}</span>` + (x.hint ? `<small>${esc(x.hint)}</small>` : '') }); b.addEventListener('click', () => { ui.sound('ok'); pick(i); }); return b; });
      const el = h('div', { class: 'scr dialog' }, h('div', { class: 'dlg' }, o.who && h('div', { class: 'dlg-who' }, o.who), h('p', { class: 'dlg-q', html: rich(q || '', ui.device) }), h('div', { class: 'dlg-o' }, bs)));
      const s = ui.open({ name: 'choice', el, pause: o.pause ?? ctx.state.mode === 'play', back() { if (o.cancel !== undefined) pick(o.cancel); }, key(c) { const n = /^(?:Digit|Numpad)([1-9])$/.exec(c); if (n && opts[n[1] - 1]) { pick(n[1] - 1); return true; } } });
    });
  }
  const confirm = (q, yes = '好', no = '取消') => choice(q, [{ text: yes, value: true }, { text: no, value: false }], { cancel: 1, pause: ctx.state.mode === 'play' });

  // ── mission cards ──
  const layer = h('div', { class: 'cards' }); let card = null;
  function put(el, secs) { drop(); layer.append(el); let r; card = { el, t: secs, p: new Promise((x) => { r = x; }), r }; return card.p; }
  function drop() { if (!card) return; const c = card; card = null; c.el.classList.add('out'); setTimeout(() => c.el.remove(), 380); c.r(); }
  const missionCard = (m) => { const n = m.no ?? m.index, title = m.name || m.title || ''; if (!title) return Promise.resolve(); return put(h('div', { class: 'mcard', html: `${waveSvg('mc-w')}<small>${esc(m.kicker || (n != null ? `第 ${'一二三四五六七八九十'[n - 1] || n} 章` : m.type === 'gig' || m.gig ? '接单' : '任务'))}</small><h2>${esc(title)}</h2>${m.desc || m.tagline ? `<p>${esc(m.tagline || m.desc)}</p>` : ''}` }), 3.8); };
  const MEDAL = { gold: ['金', 'g'], silver: ['银', 's'], bronze: ['铜', 'b'] };
  function resultCard(r) {
    const md = MEDAL[r.medal] || MEDAL[{ 3: 'gold', 2: 'silver', 1: 'bronze' }[r.medal]], rows = (r.rows || r.stats || []).map((x) => Array.isArray(x) ? x : [x.label, x.v ?? x.value]); if (r.time != null && !rows.length) rows.push(['用时', timeText(r.time)]);
    const el = h('div', { class: 'rcard', role: 'status', html: `<div class="rc-head">${md ? `<span class="medal ${md[1]}">${icon('medal')}<b>${md[0]}</b></span>` : ''}<div><small>${esc(r.kicker || '搞掂')}</small><h2>${esc(r.name || r.title || '任务完成')}</h2></div></div>${rows.length ? `<dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}${r.reward ? `<div class="rc-pay"><span>到手</span><b>${money(r.reward)}</b></div>` : ''}${r.unlock ? `<p class="rc-un">${esc(r.unlock)}</p>` : ''}` });
    el.addEventListener('pointerdown', drop); return put(el, 6.5);
  }
  function failCard(f) {
    return new Promise((res) => {
      let done = false; const fin = (v, fn) => () => { if (done) return; done = true; ui.close(s); fn?.(); res(v); }; const M = ctx.missions, canSkip = f.canSkip ?? ((f.fails ?? f.attempts ?? 0) >= 3 && !!M?.skip);
      const el = h('div', { class: 'scr fail' }, h('div', { class: 'fcard' }, h('small', null, f.name || ui.missionName(f.id) || '任务'), h('h2', null, f.title || '差一点'), h('p', null, f.reason || f.why || '没关系，潮水还会再来。'), h('div', { class: 'f-b' }, btn('从检查点重来', fin('retry', () => M?.retry?.()), { class: 'pbtn main', first: true, icon: 'retry' }), canSkip && btn('跳过这一段', fin('skip', () => M?.skip?.()), { class: 'pbtn', icon: 'skip' }), btn('先不做了', fin('quit', () => ui.abandon()), { class: 'pbtn' }))));
      const s = ui.open({ name: 'fail', el, pause: true, back() {} });
    });
  }
  const COMIC = { busted: ['请去喝茶', '巡防队请客，罚款自理', 'patrol'], sunk: ['下海了', '字面意思上的那种', 'anchor'], wrecked: ['散架了', '这车尽力了', 'car'], down: ['躺平三秒', '拍拍灰，再来', 'person'], escaped: ['甩掉了', '巡防队还在绕第三圈', 'boost'] };
  function comic(o) {
    if (typeof o === 'string') o = { kind: o }; const [t, sb, ic] = COMIC[o.kind] || COMIC.down;
    return put(h('div', { class: 'comic ' + (o.kind || ''), html: `<div class="cm-band">${waveSvg('cm-w')}<div class="cm-in"><span class="cm-ico">${icon(o.icon || ic)}</span><div><h2>${esc(o.title || t)}</h2><p>${esc(o.sub || o.text || sb)}</p></div></div>${waveSvg('cm-w b')}</div>` }), o.secs || (o.kind === 'escaped' ? 2.4 : 3.2));
  }
  return { title, pause, settings, settingRows, controls, credits, choice, confirm, missionCard, resultCard, failCard, comic, layer, sheet, btn, busy: () => !!card, clear: drop, update(dt) { if (card && (card.t -= dt) <= 0) drop(); }, PRESETS, toggle };
}
