// 自动战斗 / 模拟器共用的两种玩家：sensible 合理玩家，masher 乱按玩家。
import { SKILLS, COMBOS, ITEMS, JIAMA } from './core.js';

/** 每次行动的按准结果 */
export const gradeOf = (style, rng) => { const r = rng(); return style === 'sensible' ? (r < .35 ? 2 : r < .8 ? 1 : 0) : (r < .1 ? 2 : r < .38 ? 1 : 0); };
export const decide = (b, u, style = 'sensible', rng = b.rng) => (style === 'masher' ? mash(b, u, rng) : rank(b, u, style === 'sensible' ? 26 : 0, style === 'auto')[0]?.[1] || { kind: 'rest' });

// 乱按：招式随机，不看属性，很少歇，目标随便点
function mash(b, u, rng) {
  const any = l => l[Math.floor(rng() * l.length)], t = any(b.foes(u)).uid, pal = any(b.party).uid, r = rng();
  if (r < .13) return { kind: 'rest' };
  if (r < .17) { const id = any(b.items().filter(i => !ITEMS[i].key)); if (id) return { kind: 'item', id, target: ITEMS[id].to === 'enemy' ? t : pal }; }
  if (r < .2) { const id = any(b.combosOf(u).filter(id => !b.cannot(u, { kind: 'combo', id }))); if (id) return { kind: 'combo', id, target: t }; }
  const l = u.skills.filter(id => !b.cannot(u, { kind: 'skill', id })), id = r < .45 ? l[0] : any(l); return { kind: 'skill', id, target: SKILLS[id].to === 'ally' ? pal : t };
}

// 合理玩家：给每个能做的动作打分，取最高
// fuzz>0 时带点人味儿：打分有误差，偶尔选次优。自动战斗用 'auto'（不带误差）
// thrift：自动战斗省着点，小怪身上不乱花东西；头目战只会稳着打（steady）：不合击、不焚甲马，打得赢，但慢——好牌留给玩家自己出
export function rank(b, u, fuzz = 0, thrift = false) {
  const foes = b.foes(u), pals = b.party.filter(p => !p.down), n = pals.length, boss = foes.find(e => e.boss), steady = thrift && b.troop.boss, cand = [], downs = b.party.filter(p => p.down), low0 = Math.min(...pals.map(p => p.hp / p.maxHp));
  const add = (a, v) => { if (steady && (a.kind === 'combo' || a.kind === 'burn')) return; if (thrift && !boss && a.kind === 'item') { if (low0 > .4 && !downs.length) return; v += 6; } if (!b.cannot(u, a)) cand.push([v + (b.rng() - .5) * 2 * fuzz, a]); }, pct = p => p.hp / p.maxHp, min = (l, f) => l.reduce((x, p) => (f(p) < f(x) ? p : x));
  const low = min(pals, pct), avg = pals.reduce((s, p) => s + pct(p), 0) / n, avgBang = pals.reduce((s, p) => s + p.bang, 0) / n;
  const has = id => u.skills.includes(id), S = (id, v, target) => has(id) && v > 0 && add({ kind: 'skill', id, target }, v);
  // 接下来会挨多重、被催多少
  const threat = {}; let press = 0;
  foes.forEach(e => { const s = b.estimate(e); if (!s || s.guo) return; s.uids.forEach(x => { threat[x] = (threat[x] || 0) + s.n * s.hits / (s.rand ? s.uids.length : 1); }); if (s.cui && s.uids.includes(u.uid)) press += s.cui; });
  const danger = p => pct(p) - (threat[p.uid] || 0) / p.maxHp;
  // 终战：试过几轮、看过提示之后就明白要歇
  const jin = foes.find(e => e.id === 'zaishidianjin'), quit = jin && b.round >= 4;
  let rv = u.bang * .9 - 34 + (b.xian < 3 ? 6 : 0) + (u.bang >= 70 ? 12 : 0) + (1 - pct(u)) * 12; if (u.bang + press > 88) rv += 30;
  for (const e of foes) {
    if (e.loose) continue; if (e.id === 'songchigan') rv += 45; if (e.id === 'tangpingkpi' && e.phase < 2 && e.mem.kpi > 55) rv += 28; if (e.id === 'luoquan' && e.intent?.id === 'ding' && e.intent.target === u.uid) rv += 40;
    if (e.id === 'ribao' && !e.mem.n) rv += 12; if (e.id === 'xunhuanbofang' && e.intent?.id === 'm1' && u.bang > 25) rv += 10;
  }
  if (quit) rv += 200; if (u.st.dian && u.mem.last) { const [k, id] = u.mem.last.split(':'); if (k === 'skill') add({ kind: k, id, target: foes[0].uid }, 48); if (k === 'rest') rv += 20; } add({ kind: 'rest' }, rv);
  const quiet = foes.some(e => e.id === 'jingyin' && !e.loose);
  const atk = (a, s) => {
    for (const t of b.toOf(a) === 'enemy' ? foes : [null]) {
      const x = { ...a, target: t?.uid }, p = b.preview(u, x); let v = 0;
      for (const [uid, h] of Object.entries(p.hits)) {
        const e = b.unit(uid); v += Math.min(h.n, e.hp) / u.atk * 24; if (h.kill) v += 24 + (e.id === 'jidan' ? 25 : 0);
        if (h.breaks) v += 30 + (['heavy', 'charge'].includes(b.moveOf(e)?.kind) ? 28 : 0); else v += h.knots * 9;
        if (e.clone && !h.kill) v -= 20; if (e.id === 'baokuan' && foes.length > 1) v += 14; if (e.id === 'fupan' && !h.kill && !h.breaks) v -= 10; if (jin) v = 10;
      }
      const nb = u.bang + p.bang, last = foes.length === 1 && Object.values(p.hits).every(h => h.kill); v -= nb >= 100 ? (last ? 0 : 70) : nb + press >= 100 ? 45 : p.bang * .55;
      v -= (p.time - 1) * 20 + b.cost(x) * 9; if (quiet && (a.kind === 'combo' || s.bang >= 18 || s.xian >= 2)) v -= 16; add(x, v);
    }
  };
  if (!quit) {
    u.skills.forEach(id => SKILLS[id].power && atk({ kind: 'skill', id }, SKILLS[id])); b.combosOf(u).forEach(id => atk({ kind: 'combo', id }, COMBOS[id]));
    for (const id of b.items()) if (ITEMS[id].el) { const t = foes.find(e => b.weakTo(e, ITEMS[id].el) && !e.loose && e.knots <= 2 && !e.def.noKnot); if (t) add({ kind: 'item', id, target: t.uid }, 36); }
  }
  const est = e => b.estimate(e) || { n: 0, hits: 1, uids: [] }, hot = foes.filter(e => est(e).n).sort((a, c) => est(c).n * est(c).hits - est(a).n * est(a).hits)[0];
  if (!jin) for (const t of foes) { if ((t.st.ran?.v || 0) < 2 && t.hp > u.atk * 4) S('zharan', 34 + (t.boss ? 8 : 0), t.uid); if (!t.loose && !t.st.qi && t.knots === 2 && !t.def.noKnot) S('duiqi', 34, t.uid); if (t.id === 'jidan') S('paiqi', 40, t.uid); }
  const single = foes.filter(e => est(e).n && est(e).uids.length === 1).length; S('shoudao', u.st.shoudao ? 0 : single >= 2 && pct(u) > .55 ? 36 + single * 5 : 12);
  if (hot) { const heavy = est(hot).kind === 'heavy'; if (heavy) S('paiqi', 38, hot.uid); if (!hot.st.guo) S('shuaiguo', heavy ? (hot.boss ? 34 : 56) : foes.length > 1 && !hot.boss ? 33 : 0, hot.uid); S('kanjia', hot.st.kan ? 0 : hot.boss ? 42 : 24, hot.uid); }
  S('chuichui', 20 + (1 - pct(low)) * 62 + (danger(low) < .12 ? 25 : 0) + (low.bang > 70 ? 14 : 0), low.uid); S('luoyu', (1 - avg) * 95 + (pals.some(p => p.st.kun || p.st.ding) ? 20 : 0)); S('baiyizhuo', (1 - avg) * 100 + pals.filter(p => p.bang > 65).length * 8);
  const hit = min(pals, p => -(threat[p.uid] || 0)); S('jiesan', !hit.st.san && (threat[hit.uid] || 0) > hit.maxHp * .22 ? 45 : 0, hit.uid);
  if (!quit) { S('kuaile', n === 3 && pals.every(p => p === u || p.bang < 60) ? 58 : 0); S('fengyan', avgBang > 35 && !u.st.fengyan ? 46 : 0); S('jizhang', foes.length > 1 && !u.st.zhang ? 20 : 0); }
  S('yidubuhui', u.st.yidu ? 0 : foes.filter(e => b.moveOf(e)?.cui).length * 13); S('fadai', rv + 14);
  if (b.count('xingjun') > 0) downs.forEach(p => add({ kind: 'item', id: 'xingjun', target: p.uid }, 90));
  for (const id of b.items()) {
    const it = ITEMS[id]; if (it.el || it.key || id === 'xingjun') continue; const next = b.tea.length && ['ku', 'tian', 'wei'][b.tea.length] === it.taste ? 14 : 0, food = ['tian', 'wei'].includes(it.taste);
    if (food && it.to === 'ally') add({ kind: 'item', id, target: low.uid }, (1 - pct(low)) * 60 + (danger(low) < .1 ? 28 : 0) + next); if (food && it.to === 'party') add({ kind: 'item', id }, (1 - avg) * 88 + next);
    if (id === 'kucha' || id === 'kudingcha') { const w = min(pals, p => -p.bang); add({ kind: 'item', id, target: w.uid }, w.bang * .6 - 8); }
  }
  // 甲马：不占回合。治疗类等情况紧，其他头目战就焚
  if (!b.burnedThisTurn && !quit) for (const id of b.cardsOf(u)) {
    const need = { benzhu: avg < .5, shuishen: avg < .55, zaojun: avg < .55, jiaohun: downs.length > 0, shiluo: avg < .6, shushen: avg < .6, biji: pals.some(p => p.bang > 60) }[id] ?? (boss ? b.round >= 2 : avg < .6);
    if (need) add({ kind: 'burn', id, target: JIAMA[id].to ? (boss || hot || foes[0]).uid : undefined }, 120);
  }
  return cand.sort((a, c) => c[0] - a[0]);
}
