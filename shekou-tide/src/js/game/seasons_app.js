// 日历: the phone app that turns the calendar, and the small season badge under the clock.
const el = (tag, cls, html, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (tag === 'button') { e.type = 'button'; if (on) e.addEventListener('click', on); } return e; };
const svg = (d) => `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true">${d}</svg>`;
export const ICON = svg('<path d="M4 4.5h16V21H4z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 4.500h16V10H4z" fill="currentColor"/><path d="M8 2v5M16 2v5" stroke="currentColor" stroke-width="2.200"/><path d="M8 13h3v3H8zM13.5 13h3v3h-3z" fill="currentColor"/>');
const LANTERN = svg('<path d="M9 5h6v1.600H9zM9 17h6v1.600H9z" fill="currentColor"/><path d="M12 7c5 0 7.500 2 7.500 4.700S17 16.500 12 16.500 4.500 14.500 4.500 11.700 7 7 12 7z" fill="currentColor"/><path d="M12 2v3M12 18.500V22" stroke="currentColor" stroke-width="1.800"/>');
const SPIRAL = svg('<path d="M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z" fill="currentColor"/><path d="M12 6.500c4 0 6 2.500 6 5.500M12 6.500C15 3.500 19 3.200 21.500 4.200M12 17.500c-4 0-6-2.500-6-5.500M12 17.500c-3 3-7 3.300-9.500 2.300" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>');
const SUN = svg('<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" fill="currentColor"/><path d="M12 1.500V5M12 19v3.500M1.500 12H5M19 12h3.500M4.600 4.600L7 7M17 17l2.400 2.400M4.600 19.400L7 17M17 7l2.400-2.400" stroke="currentColor" stroke-width="2"/>');
export const stormIcon = () => SPIRAL;

export function createCalendarApp(ctx, S) {
  return { id: 'calendar', name: '日历', icon: ICON, tint: 'o', badge: () => S.mode === 'spring' ? '春' : S.mode === 'typhoon' ? '风' : '', open(host, nav) {
    const draw = () => {
      host.replaceChildren(); const busy = !S.can, id = S.storm.phase, lv = id?.level || 0;
      host.append(el('div', 'ssn-today', `<b>${S.label}</b><span>${S.mode === 'typhoon' && id ? { white: '台风在海上', blue: '收衣服，收花盆', yellow: '停课', orange: '停工停课', red: '全城避风', eye: '台风眼，中场休息', back: '下半场', ease: '风在走了', after: '全城复工' }[id.id] : S.mode === 'spring' ? { exodus: '大家都在赶着回家', empty: '城空了，路宽了', return: '开工大吉' }[S.phase] : S.hourLine}</span>`));
      if (busy && ctx.missions?.run) host.append(el('p', 'ph-tip', '手上的事做完，再来翻日历。')); else if (S.switching) host.append(el('p', 'ph-tip', '日历正在翻页，等一下再来。')); else if (busy) host.append(el('p', 'ph-tip', '巡防还在找你，先躲一躲再说过节。'));
      const card = (icon, cls, title, sub, on, go, first) => { const b = el('button', 'ph-row ssn-card ' + cls + (on ? ' on' : ''), `<span class="ms-i">${icon}</span><span><b>${title}</b><small>${sub}</small></span><em>${on ? '现在' : ''}</em>`, () => { ctx.ui?.sound?.('ok'); go(); }); if (busy) b.disabled = true; if (first) b.dataset.first = ''; host.append(b); return b; }, pick = (m, o) => () => { if (S.set(m, o)) nav.close(); };
      card(SUN, 'n', '平常日子', '早晚高峰、午饭时间、周末，照常过', S.mode === 'normal', pick('normal'), true); card(LANTERN, 's', '春节空城', '城里的人都回家了，只剩灯笼和路', S.mode === 'spring', pick('spring', { phase: 'empty' })); card(SPIRAL, 't', '台风天', '从白色信号一路到红色，再到第二天早上', S.mode === 'typhoon', pick('typhoon', { phase: 'white' }));
      if (S.mode === 'typhoon') { host.append(el('div', 'ssn-ladder', S.LEVELS.slice(1).map((l, i) => `<i style="background:${l[1]};color:${l[2]}" class="${i + 1 === lv ? 'on' : ''}">${l[0][0]}</i>`).join(''))); }
      const act = el('div', 'ph-act'); if (S.mode === 'spring' && S.phase === 'empty' && !busy) { act.append(el('button', 'pbtn', '<span>倒回腊月二十八，看大家赶路</span>', pick('spring', { phase: 'exodus' }))); act.append(el('button', 'pbtn', `<span>${ctx.tod > 19.6 && ctx.tod < 21.3 ? '烟花正在放，去海边' : '等到晚上八点，看海上烟花'}</span>`, () => { ctx.tod = Math.max(19.85, ctx.tod > 21.2 ? 19.85 : ctx.tod); nav.close(); })); } if (S.mode !== 'normal' && !busy) act.append(el('button', 'pbtn', `<span>${S.mode === 'typhoon' ? '快进到下一段' : S.phase === 'exodus' ? '直接到除夕' : S.phase === 'empty' ? '直接到初八' : '过完年了'}</span>`, () => { if (S.skip()) nav.close(); })); if (act.children.length) host.append(act);
      const jobs = (t, l) => { host.append(el('h3', 'ssn-h', t)); for (const g of l) { const D = ctx.save?.get?.()?.gigs?.[g.id], md = ['', 'bronze', 'silver', 'gold'][D?.medal || 0]; const b = el('button', 'ph-row', `<span class="ms-i">${l === S.gigs.spring ? LANTERN : SPIRAL}</span><span><b>${g.name}</b><small>${g.desc}</small></span><em>${md ? `<u class="md ${md}">${{ gold: '金', silver: '银', bronze: '铜' }[md]}</u>` : ''}</em>`, () => { ctx.ui?.sound?.('ok'); nav.close(); S.event(g.id); }); if (busy) b.disabled = true; host.append(b); } }; if (S.mode !== 'typhoon') { jobs('春节限定', S.gigs.spring); jobs('台风限定', S.gigs.typhoon); } else { jobs('台风限定', S.gigs.typhoon); jobs('春节限定', S.gigs.spring); }
      const flip = (label, note, key, def) => { const on = ctx.settings?.[key] ?? def, b = el('button', 'row flip', `<span class="rl">${label}<small>${note}</small></span><i class="sw"></i>`, () => { ctx.settings[key] = !(ctx.settings[key] ?? def); ctx.settings.save?.(); ctx.ui?.sound?.('move'); b.setAttribute('aria-checked', ctx.settings[key]); }); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on); return b; }, set = el('div', 'ph-set'); set.append(flip('节日和天气会自己来', '偶尔一次，来之前会先问你', 'seasonsAuto', true), flip('烟花带声音', '默认静音。打开后是远处的闷响', 'seasonBang', false)); host.append(set);
    }; draw();
  } };
}

/** Under the clock: the signal that is up, or the day of the holiday. Nothing on ordinary days. */
export function createChip(ctx, S) {
  let box = null, sig = '', t = 0;
  function update() {
    if (!box) { const top = ctx.ui?.hud?.root?.querySelector?.('.top-r'); if (!top) return; box = el('div', 'ssn-chip off'); top.append(box); } const p = S.storm.phase, k = S.mode + S.phase + S.label + (p?.grade || ''); if (k === sig) return; sig = k; box.classList.toggle('off', S.mode === 'normal'); if (S.mode === 'normal') return;
    if (S.mode === 'typhoon') { const L = S.LEVELS[p?.level || 0]; box.style.setProperty('--c', L ? L[1] : '#6fc6a4'); box.style.setProperty('--k', L ? L[2] : '#0e2a24'); box.innerHTML = `<i>${SPIRAL}</i><span>${L ? `台风${L[0]}信号<b>${p.id === 'eye' ? '风停了' : `阵风 ${p.grade} 级`}</b>` : '台风已解除<b>全城复工</b>'}</span>`; } else { box.style.setProperty('--c', '#c8281e'); box.style.setProperty('--k', '#ffe08a'); box.innerHTML = `<i>${LANTERN}</i><span>${S.label}<b>${{ exodus: '返乡高峰', empty: '空城', return: '开工大吉' }[S.phase]}</b></span>`; }
  }
  return { update, tick(dt) { if ((t -= dt) <= 0) { t = 0.5; update(); } } };
}
