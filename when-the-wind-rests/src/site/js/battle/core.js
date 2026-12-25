// 【绷与松】战斗纯逻辑。不碰 DOM / three，node 里能直接跑。
// 用法：
//   const b = new Battle({troop, party, inv, jiama, difficulty, ambush, seed})
//   while(!b.over){ const u=b.next(); if(!u) continue;           // null=这一回合被跳过，事件照样在 log 里
//     u.side==='p' ? b.playerAct({kind,id,target}, grade) : b.enemyAct(u, grade);  播放(b.take()) }
// grade：按准结果 2=准 1=还行 0=没按。所有变化都以事件形式进 b.log，take() 取走。
import { SKILLS, COMBOS, EL, weakOf, skillsOf, STATUS } from '../data/skills.js';
import { ENEMIES } from '../data/enemies.js';
import { ITEMS } from '../data/items.js';
import { JIAMA, activeSets } from '../data/jiama.js';
import { TROOPS } from '../data/troops.js';
import { HEROES, statsAt, DIFFICULTY, expFor } from '../data/levels.js';

export const TUNE = {
  tenseMax: .6, // 绷满时加伤
  weak: 1.35, resist: .65, loose: 1.5, collapse: 1.8,
  atkGrade: [1, 1.12, 1.25], defGrade: [1, .78, .55], defRelax: [0, -2, -7],
  rest: { bang: -50, heal: .1, xian: 1, time: .8 },
  easeHp: .085, easeAtk: .085, // 队伍比推荐每低一级，头目少几成血、几成攻
  tight: 70, // 「顶着」：绷到这里，出手多掉一个结；这时候歇，闲多加一
  bang0: { pre: 8, none: 20, back: 35 }, // 上场时就带着的绷
  collapseTurns: 2, wakeBang: 30, loud: 18, xianMax: 5, jinMax: 130,
  hpByParty: [.44, .74, 1], atkByParty: [.72, .88, 1], // 我方 1/2/3 人时敌人缩水
  haste: [1.6, 1.38, 1.14, .98], bossHaste: 1.55, // 敌人少的时候每只手脚更勤，免得人多欺负人少
};
/** 敌人基准数值，随等级走 */
export const enemyBase = lv => ({ hp: 78 + 15.5 * (lv - 1), atk: 25 + 3.35 * (lv - 1), spd: 88 + .8 * (lv - 1) });

const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** 对全队生效的被动；其余只对带着它的人生效 */
export const TEAM_PASSIVE = new Set(['start', 'startXian', 'spd', 'def', 'openGuard', 'comboCheap', 'delayPow', 'looseXian', 'breakHeal', 'fleeSure', 'expUp', 'lastStand', 'restTeam']);
const pub = i => ({ src: i.src?.uid, el: i.el, weak: i.weak, res: i.res?.why, open: i.open, hit: i.hit, hits: i.hits, grade: i.grade, heavy: i.heavy, debt: i.debt });

export class Battle {
  constructor({ troop, party, inv = {}, jiama = [], difficulty = 'standard', ambush, tea = [], heard = [], resume = 0, seed = (Math.random() * 1e9) | 0 }) {
    this.troopId = typeof troop === 'string' ? troop : troop.id || 'custom';
    this.troop = typeof troop === 'string' ? TROOPS[troop] : troop;
    if (!this.troop) throw new Error('没有这组敌人：' + troop);
    this.rng = mulberry(seed); this.diff = DIFFICULTY[difficulty] || DIFFICULTY.standard;
    this.inv = inv; this.used = {}; this.burnt = [];
    // 甲马：{zhouyi:[a,b,c],...} 各带各的；传数组=大家共用三张
    this.shared = Array.isArray(jiama); this.eq = {}; for (const m of party) this.eq[m.id] = [...new Set(((this.shared ? jiama : jiama[m.id]) || []).filter(j => JIAMA[j]))].slice(0, 3);
    this.sets = {}; for (const id in this.eq) this.sets[id] = activeSets(this.eq[id]); this._pas = {};
    this.log = []; this.xian = 0; this.tea = [...tea].slice(0, 2); this.heard = new Set(heard); this.stat = { beng: 0, zhun: 0, song: 0, he: 0, xie: 0, cha: 0, dao: 0, fen: 0 }; this.over = null; this.round = 0; this.acts = 0; this.loot = { items: {}, money: 0 };
    this.field = null; this.shield = 0; this.said = {}; this.uidN = 0; this.burnedThisTurn = false; this.actor = null;
    this.lastStand = this.pas('lastStand') > 0;
    this.party = party.slice(0, 3).map((p, i) => this.makeHero(p, i)); this.partySize = this.party.length; this.enemies = [];
    // 绕开明雷、等级不够的人：按平均差几级放水（最多算三级；硬核不放）
    this.gapLv = clamp(this.troop.lv - this.party.reduce((s, p) => s + p.lv, 0) / this.partySize, 0, 3) * (this.diff.help ?? 1); const g = this.gapLv * (this.troop.boss ? 1 + 20 / this.troop.lv ** 2 : .6); /* 前期少一级就少一样本事，补得重些 */ this.ease = { hp: 1 - TUNE.easeHp * g, atk: 1 - TUNE.easeAtk * g };
    this.troop.foes.forEach(id => this.enemies.push(this.makeEnemy(id)));
    // 开场：先手 / 被偷袭
    this.ambush = ambush || this.troop.ambush || 'none';
    const pk = { pre: .15, back: 1.05, none: .55 }[this.ambush] ?? .55, ek = { pre: 1.15, back: .3, none: .85 }[this.ambush] ?? .85;
    this.party.forEach(p => {
      p.av = this.gap(p) * Math.max(0, pk - this.pas('start') + this.rng() * .1); p.bang = Math.max(p.bang, this.troop.bang0 ?? TUNE.bang0[this.ambush] ?? 20);
      if (this.pas('openGuard')) p.st.hu = { n: this.pas('openGuard'), v: 1 };
    });
    this.enemies.forEach(e => { e.av = this.gap(e) * (ek + this.rng() * .25); });
    this.xian = clamp((this.ambush === 'pre' ? 1 : 0) + this.pas('startXian') + (this.troop.xian || 0), 0, 5);
    this.enemies.forEach(e => this.plan(e));
    this.boss = this.enemies.find(e => e.boss) || null; const e0 = this.enemies[0], ph = e0.def.phases; /* 座位会重排，头目另记 */ if (resume && ph) for (let p = 1; p <= Math.min(resume, ph.length); p++) { e0.hp = Math.round(e0.maxHp * ph[p - 1]); this.toPhase(e0, p); } /* 接着上次打到的地方 */ this.enemies = this.enemies.filter(e => !e.down);
    this.log = [];
  }

  // ───── 基础 ─────
  makeHero(p, i) {
    const s = statsAt(p.id, p.lv);
    return { uid: 'p' + i, side: 'p', id: p.id, name: HEROES[p.id].name, el: HEROES[p.id].el, lv: p.lv, maxHp: s.hp, hp: clamp(p.hp ?? s.hp, 1, s.hp),
      atk: s.atk, def: s.def, spd: s.spd, bang: p.bang || 0, av: 0, st: {}, mem: {}, skills: skillsOf(p.id, p.lv, p.skills || []), collapsed: 0, down: false };
  }
  makeEnemy(id) {
    const d = ENEMIES[id], L = this.troop.lv, k = enemyBase(L), n = this.partySize - 1, a = this.troop;
    const hp = Math.round(k.hp * d.hp * TUNE.hpByParty[n] * this.diff.hp * this.ease.hp * (a.hp || 1));
    const e = { uid: 'e' + this.uidN++, side: 'e', id, def: d, name: d.name, el: d.el, lv: L, boss: !!d.boss, maxHp: hp, hp,
      atk: k.atk * d.atk * TUNE.atkByParty[n] * this.diff.atk * this.ease.atk * (a.atk || 1), spd: d.spd / 92 * k.spd * (d.boss ? d.haste || TUNE.bossHaste : 1 + ((TUNE.haste[Math.min(3, a.foes.length - 1)]) - 1) * (n ? 1 : .3)), bang: 0, av: 0, st: {}, mem: {},
      knots: d.knots, maxKnots: d.knots, loose: false, phase: 0, down: false, collapsed: 0 };
    d.init?.(this, e); return e;
  }
  get units() { return [...this.party, ...this.enemies]; }
  unit(uid) { return this.party.find(u => u.uid === uid) || this.enemies.find(u => u.uid === uid); }
  hero(id) { return this.party.find(p => p.id === id); }
  allies(u) { return (u.side === 'p' ? this.party : this.enemies).filter(x => !x.down); }
  foes(u) { return (u.side === 'p' ? this.enemies : this.party).filter(x => !x.down); }
  /** 甲马被动合计。焚掉之后被动仍在——不然没人舍得焚 */
  pas(k, u) {
    const team = TEAM_PASSIVE.has(k), key = team ? k : k + (u?.id || ''); if (this._pas[key] !== undefined) return this._pas[key];
    const ids = team ? Object.keys(this.eq) : u && this.eq[u.id] ? [u.id] : [], cards = new Set(ids.flatMap(i => this.eq[i])), sets = new Set(ids.flatMap(i => this.sets[i])); // 同一张全队只算一次
    let v = 0; cards.forEach(j => { v += JIAMA[j].passive[k] || 0; }); sets.forEach(x => { v += x.passive[k] || 0; }); return (this._pas[key] = v);
  }
  /** 某人还能焚的甲马 */
  cardsOf(u) { return this.eq[u.id] || []; }
  burntKey(u, id) { return this.shared ? id : u.id + ':' + id; }
  emit(e) { this.log.push(e); return e; }
  take() { const l = this.log; this.log = []; return l; }
  say(u, text) { const x = typeof u === 'string' ? this.hero(u) : u; if (x) { if (!x.down) this.emit({ t: 'say', u: x.uid, text }); } else this.emit({ t: 'say', u: null, text }); }
  once(e, k, f) { const key = e.uid + k; if (!this.said[key]) { this.said[key] = 1; f(); } }

  // ───── 行动条 CTB ─────
  /** 一整轮要多久 */
  gap(u) {
    let s = u.spd; if (u.side === 'p') { s *= 1 + this.pas('spd'); if (this.field?.id === 'dingfeng') s *= .8; } else s *= 1 + (u.mem.haste || 0);
    return 10000 / s;
  }
  next() {
    if (this.over) return null;
    const live = this.units.filter(u => !u.down), u = live.reduce((a, c) => (c.av < a.av - 1e-6 ? c : a)), dt = u.av; live.forEach(x => { x.av = Math.max(0, x.av - dt); });
    this.actor = u; this.burnedThisTurn = false; this.emit({ t: 'turn', u: u.uid });
    if (u.side === 'p') { u.mem.restGuard = false; if (u.st.fan) this.addBang(u, 10); if (this.pas('regen', u)) this.heal(u, this.pas('regen', u), u, true); }
    // 躺着、困着、被定着：这一回合没了
    if (u.collapsed) { u.collapsed--; this.emit({ t: 'skip', u: u.uid, why: 'beng', left: u.collapsed }); if (!u.collapsed) this.wake(u); return this.pass(u); }
    if (u.st.kun) { this.emit({ t: 'skip', u: u.uid, why: 'kun' }); return this.pass(u); }
    if (u.st.ding) { this.emit({ t: 'skip', u: u.uid, why: 'ding' }); return this.pass(u); }
    if (u.loose) { u.loose = false; u.knots = u.maxKnots; this.emit({ t: 'tight', u: u.uid, v: u.knots }); this.plan(u); u.av = this.gap(u) * .35; this.actor = null; return null; }
    return u;
  }
  pass(u) { this.endTurn(u, 1); return null; }
  endTurn(u, time = 1) {
    if (u.st.kuai) time *= .5; if (!u.mem.pulled) u.av = this.gap(u) * Math.max(0, time + (u.mem.ahead || 0)); u.mem.pulled = false; u.mem.ahead = 0;
    for (const k of Object.keys(u.st)) { const s = u.st[k]; if (s.fresh) { s.fresh = false; continue; } if (s.n < 9 && --s.n <= 0) this.clearStatus(u, k); }
    this.actor = null; this.checkOver();
  }
  /** 预测行动顺序。opt.time=当前行动者所选招式耗时；opt.delay={uid:轮数} */
  order(n = 9, opt = {}) {
    const q = this.units.filter(u => !u.down).map(u => ({ u, av: u.av + (opt.delay?.[u.uid] || 0) * this.gap(u), g: this.gap(u) })), out = [];
    if (this.actor && !this.actor.down) { out.push(this.actor.uid); const a = q.find(x => x.u === this.actor); a.av = a.g * Math.max(0, (opt.time ?? 1) * (this.actor.st.kuai ? .5 : 1) + (this.actor.mem.ahead || 0)); }
    while (out.length < n && q.length) { const x = q.reduce((a, c) => (c.av < a.av - 1e-6 ? c : a)); out.push(x.u.uid); const d = x.av; q.forEach(y => { y.av -= d; }); x.av = x.g; }
    return out;
  }
  delay(u, turns) {
    if (u.down) return; const k = u.side === 'e' && turns > 0 ? turns * (1 + this.pas('delayPow')) * (u.boss ? .6 : 1) : turns;
    if (u === this.actor && k < 0) u.mem.ahead = (u.mem.ahead || 0) + k; else u.av = Math.max(0, u.av + this.gap(u) * k); // 正轮到他：记着，这一手打完再往前赶
    this.emit({ t: 'delay', u: u.uid, k });
  }
  pull(u) { if (u.down || u.collapsed) return; u.av = 0; if (u === this.actor) u.mem.pulled = true; this.emit({ t: 'delay', u: u.uid, k: -1 }); }
  haste(e, v) { e.mem.haste = Math.min(.8, (e.mem.haste || 0) + v); this.emit({ t: 'buff', u: e.uid, k: 'haste' }); }
  /** 罗荃的「定」：已经在歇的人定不住 */
  freeze(e, t) {
    if (t.mem.rested) { this.emit({ t: 'dodge', u: t.uid, why: '本来就歇着' }); this.say(e, '……你已经歇着了？那我……定什么？'); this.knock(e, 2); return; }
    this.addStatus(t, 'ding', 1);
  }
  setField(id, n = 0) { if (!id && !this.field) return; this.field = id ? { id, n } : null; this.emit({ t: 'field', id }); }

  // ───── 绷 / 闲 / 状态 ─────
  addBang(u, n, src) {
    if (u.down || !n || u.side === 'e' || (u.collapsed && n > 0)) return; const a = u.bang; u.bang = clamp(Math.round(u.bang + n), 0, 100);
    if (u.bang !== a) this.emit({ t: 'bang', u: u.uid, n: u.bang - a, v: u.bang, src });
    if (u.bang >= 100 && !u.collapsed) { u.collapsed = Math.max(1, TUNE.collapseTurns - this.pas('collapseShort', u)); ['shoudao', 'huan', 'zhang'].forEach(k => this.clearStatus(u, k)); this.stat.beng++; this.emit({ t: 'collapse', u: u.uid }); }
  }
  wake(u) { u.collapsed = 0; u.bang = TUNE.wakeBang; this.emit({ t: 'wake', u: u.uid, v: u.bang }); }
  addXian(n) { const a = this.xian; this.xian = clamp(a + n, 0, TUNE.xianMax); if (a !== this.xian) this.emit({ t: 'xian', n: this.xian - a, v: this.xian }); }
  addStatus(u, k, n = 1, v = 1) { if (u.down) return; n = Math.max(n, u.st[k]?.n || 0); u.st[k] = { n, v, fresh: u === this.actor && n < 9 }; this.emit({ t: 'st', u: u.uid, k, n, v }); }
  clearStatus(u, k) { if (u.st[k]) { delete u.st[k]; this.emit({ t: 'unst', u: u.uid, k }); } }
  addStain(t, n) { const v = clamp((t.st.ran?.v || 0) + n, 0, 3); t.st.ran = { n: 99, v }; this.emit({ t: 'st', u: t.uid, k: 'ran', v, n: 99 }); }
  cleanse(u) { ['kun', 'fan', 'jing', 'ding', 'dian'].forEach(k => this.clearStatus(u, k)); }
  dispel(e) {
    if (e.mem.rage || e.mem.haste || e.st.hu || e.mem.star) this.emit({ t: 'buff', u: e.uid, k: 'dispel' });
    e.mem.rage = 0; e.mem.haste = 0; if (e.mem.star) { e.mem.star = 0; this.refreshIntent(e); } this.clearStatus(e, 'zhuang'); this.clearStatus(e, 'hu');
  }
  rage(e, v) { e.mem.rage = Math.min(1, (e.mem.rage || 0) + v); e.st.zhuang = { n: 99, v: Math.round(e.mem.rage * 100) }; this.emit({ t: 'st', u: e.uid, k: 'zhuang', v: e.st.zhuang.v, n: 99 }); }
  kpi(e, n) { e.mem.kpi = clamp(e.mem.kpi + n, 0, 100); this.emit({ t: 'gauge', u: e.uid, v: e.mem.kpi, n }); }
  /** 终战的「劲」：到零就是松手 */
  jin(e, n) {
    e.mem.jin = clamp(e.mem.jin + n, 0, TUNE.jinMax); this.emit({ t: 'gauge', u: e.uid, v: Math.round(e.mem.jin), n });
    if (e.phase === 0 && e.mem.jin < 68) this.toPhase(e, 1); else if (e.phase === 1 && e.mem.jin < 34) this.toPhase(e, 2);
    if (e.mem.jin <= 0 && !this.over) { this.emit({ t: 'release', u: e.uid, text: e.def.last[0] }); e.down = true; this.checkOver(); }
  }
  stun(t) { if (t.boss) this.delay(t, .8); else this.addStatus(t, 'kun', 1); }
  setShield(n) { this.shield = n; this.emit({ t: 'shield', n }); }
  heal(u, pct, src, quiet) {
    if (u.down) return; const k = 1 + (u.side === 'p' ? this.pas('healPow', u) : 0), n = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * pct * k));
    if (n <= 0) return; u.hp += n; this.emit({ t: 'heal', u: u.uid, n, hp: u.hp, quiet: quiet === true });
  }
  revive(t, pct) {
    for (const x of t ? [t] : this.party) if (x.down || x.collapsed) {
      const was = x.down; x.down = false; x.collapsed = 0; x.bang = t ? Math.min(x.bang, 30) : 0; x.hp = Math.min(x.maxHp, (was ? 0 : x.hp) + Math.round(x.maxHp * pct)); if (was) x.av = this.gap(x) * .5;
      this.emit({ t: 'revive', u: x.uid, hp: x.hp, v: x.bang });
    }
  }
  levelHp(e) {
    const a = this.allies(e), p = a.reduce((s, o) => s + o.hp / o.maxHp, 0) / a.length;
    a.forEach(o => { const n = Math.max(1, Math.round(o.maxHp * p)), d = n - o.hp; o.hp = n; if (d) this.emit({ t: 'level', u: o.uid, n: d, hp: o.hp }); });
  }

  // ───── 结与松动 ─────
  knock(t, n) {
    if (t.side !== 'e' || t.down || t.loose || n <= 0) return; const a = t.knots; t.knots = Math.max(0, t.knots - n); if (a !== t.knots) this.emit({ t: 'knot', u: t.uid, n: a - t.knots, v: t.knots });
    if (t.knots > 0) return;
    this.stat.song++; t.loose = true; t.intent = null; this.emit({ t: 'break', u: t.uid }); t.def.onBreak?.(this, t); t.av += this.gap(t) * (t.boss ? .45 : .5); this.addXian(1 + this.pas('looseXian'));
    if (this.pas('breakHeal')) this.party.forEach(p => this.heal(p, this.pas('breakHeal'), p));
  }

  // ───── 伤害 ─────
  /** 我方打敌方的倍率（preview 也用它） */
  factor(src, t, { el, power, bang = src.bang, basic, grade = 1, flat }) {
    const w = weakOf(t.el), learned = el ? t.def.resist?.(this, t, el) || null : null;
    const weak = !!t.st.qi || (!!el && !learned && (el === w || (basic && this.pas('xueBasic', src) > 0 && w === 'xue')));
    const res = weak ? null : learned || (el && EL[t.el].beats === el ? { mul: TUNE.resist, why: '抵' } : null);
    let m = power * src.atk;
    if (!flat) { m *= 1 + TUNE.tenseMax * bang / 100; if (bang >= 60) m *= 1 + this.pas('tenseAtk', src); if (src.st.jin) m *= 2; }
    if (el) m *= 1 + this.pas('el' + el[0].toUpperCase() + el.slice(1), src); if (el === 'feng' && this.field?.id === 'dingfeng') m *= .5;
    if (weak) m *= TUNE.weak * (1 + this.pas('weakDmg', src)); if (res) m *= res.mul; if (t.loose) m *= TUNE.loose * (1 + this.pas('looseDmg', src));
    m *= 1 + .12 * (t.st.ran?.v || 0); const soft = t.def.dmgTaken?.(this, t) ?? 1; m *= soft * (1 + (this.tired || 0)); if (t.st.hu) m *= .7;
    const open = !t.loose && !!t.def.open?.(t); if (open) m *= 1.6; return { m: m * TUNE.atkGrade[grade], weak, res: res || (soft < 1 ? { mul: soft, why: t.def.softWhy || '硬' } : null), open };
  }
  /** 对一个敌人结算一整套（多段多属性），返回总伤 */
  strike(src, t, sk, grade, opt = {}) {
    const hits = sk.hits || 1, els = sk.els || [sk.el], seen = {}, bang = opt.bang ?? src.bang, pre = sk.pre?.(this, src, t) || {}, power = pre.power ?? sk.power;
    let total = 0, kn = (sk.knot || 0) + (pre.knot || 0) + (!sk.flat && bang >= TUNE.tight ? 1 : 0), el;
    for (let i = 0; i < hits && !t.down; i++) {
      el = els[i % els.length]; const f = this.factor(src, t, { el, power, bang, basic: sk.basic, grade, flat: sk.flat });
      if (f.weak && !seen[el]) { seen[el] = 1; kn += (1 + this.pas('weakKnot', src)) * (f.open ? 2 : 1); }
      total += this.hurt(t, Math.max(1, Math.round(f.m * (.95 + this.rng() * .1))), { src, ...f, el, hit: i, hits, grade }); if (t.st.qi && f.weak) this.clearStatus(t, 'qi');
    }
    if (!t.down && !t.def.noKnot) this.knock(t, kn);
    if (!t.down) t.def.onHit?.(this, t, { src: this.unit(src.uid), el, power: power * hits, name: sk.name, total }); return total;
  }
  hurt(t, n, info = {}) {
    if (t.down) return 0; const hp0 = t.hp; t.hp = Math.max(0, t.hp - n);
    if (t.def?.unbeatable && t.hp < t.maxHp * .3) { t.hp = Math.round(t.maxHp * .6); this.emit({ t: 'dmg', u: t.uid, n, hp: t.hp, ...pub(info) }); this.once(t, 'up' + this.round, () => this.say(t, '……没事。再来。')); return n; }
    this.emit({ t: 'dmg', u: t.uid, n, hp: t.hp, ...pub(info) });
    if (t.side === 'e') { this.checkPhase(t); if (t.hp <= 0) this.fall(t); }
    else if (t.hp <= 0) {
      if (this.lastStand) { this.lastStand = false; t.hp = 1; this.emit({ t: 'stand', u: t.uid }); }
      else { this.stat.dao++; t.down = true; t.st = {}; t.collapsed = 0; t.bang = 0; this.emit({ t: 'ko', u: t.uid }); }
    }
    return hp0 - t.hp;
  }
  checkPhase(e) { const p = e.def.phases; if (!p) return; while (e.phase < p.length && e.hp / e.maxHp <= p[e.phase]) { if (e.hp <= 0) e.hp = 1; this.toPhase(e, e.phase + 1); } }
  toPhase(e, p) { e.phase = p; this.emit({ t: 'phase', u: e.uid, p, line: e.def.lines?.['p' + p] }); e.def.onPhase?.(this, e, p); if (e.loose) return; if (e.intent?.keep) e.intent.keep = false; else this.plan(e); }
  fall(e) {
    e.down = true; const l = e.def.last, lm = e.mem.loot || 1; if (!e.clone) this.loot.money += Math.round((6 + this.troop.lv * 2.2) * lm * (e.boss ? 6 : 1)); if (lm >= 2) this.gainLoot(e);
    const fresh = l.map((_, i) => i).filter(i => !this.heard.has(e.id + i)), pool = fresh.length ? fresh : l.map((_, i) => i), li = e.clone ? 0 : pool[Math.floor(this.rng() * pool.length)]; if (!e.clone) this.heard.add(e.id + li);
    this.emit({ t: 'fall', u: e.uid, id: e.id, li, fresh: !e.clone && fresh.length > 0, last: l[li], boss: e.boss });
    if (e.boss) this.allies(e).forEach(o => this.escape(o, '', true)); this.allies(e).forEach(o => o.def.onAllyGone?.(this, o, e)); this.checkOver();
  }
  escape(e, text, quiet) { if (e.down) return; e.down = true; e.gone = true; this.emit({ t: 'escape', u: e.uid, text, quiet }); if (!quiet) this.allies(e).forEach(o => o.def.onAllyGone?.(this, o, e)); this.checkOver(); }
  spawn(id, o = {}) { const e = this.makeEnemy(id); e.clone = true; e.mem.sold = o.sold; e.av = this.gap(e) * (.6 + this.rng() * .5); this.enemies.push(e); this.emit({ t: 'spawn', u: e.uid }); this.plan(e); return e; }
  /** 按给定次序排座 */
  seat(list) { this.enemies = [...this.enemies.filter(x => !list.includes(x)), ...list]; this.emit({ t: 'seats', order: list.map(x => x.uid) }); }
  shuffleSeats() { const l = this.enemies.filter(x => !x.down); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } this.enemies = [...this.enemies.filter(x => x.down), ...l]; this.emit({ t: 'seats', order: l.map(x => x.uid) }); }
  checkOver() { if (this.over) return; if (this.enemies.every(e => e.down)) this.finish('win'); else if (this.party.every(p => p.down)) this.finish('lose'); }
  finish(r) { this.over = r; this.emit({ t: 'over', r }); }
  forceFlee() { this.finish('fled'); }

  // ───── 我方行动 ─────
  /** 能不能用：null=可以，否则是原因文字 */
  cannot(u, a) {
    if (a.kind === 'rest') return null;
    if (a.kind === 'flee') return this.troop.noFlee || this.enemies.some(e => e.boss) ? '这一场，走不了' : null;
    if (a.kind === 'item') { if (!(this.count(a.id) > 0)) return '没有了'; if (ITEMS[a.id].revive) { const t = this.unit(a.target), hurt = p => p.down || p.collapsed; if (t ? !hurt(t) : !this.party.some(hurt)) return '好好的，不用抹'; } return ITEMS[a.id].key && (this.troop.noFlee || this.enemies.some(e => e.boss)) ? '这一场，走不了' : null; }
    if (a.kind === 'burn') return !this.cardsOf(u).includes(a.id) ? '没带这张' : this.burnt.includes(this.burntKey(u, a.id)) ? '已经焚了' : this.burnedThisTurn ? '一回合焚一张' : null;
    const s = a.kind === 'combo' ? COMBOS[a.id] : SKILLS[a.id]; if (u.st.jing && !s.basic) return '嘘——'; if (this.cost(a) > this.xian) return '闲不够';
    if (a.kind === 'combo') for (const id of s.who) { const h = this.hero(id); if (!h || h.lv < s.lv) return '还没这个默契'; if (h.down || h.collapsed || h.st.kun || h.st.ding) return h.name + '起不来'; }
    return null;
  }
  /** 同一个合击连着用，贵一格：换个搭档再合 */
  stale(id) { return this.lastCombo === id && COMBOS[id].xian < 5; }
  cost(a) { return a.kind === 'combo' ? Math.max(1, COMBOS[a.id].xian - this.pas('comboCheap')) + (this.stale(a.id) ? 1 : 0) : (a.kind === 'skill' && SKILLS[a.id]?.xian) || 0; }
  combosOf(u) { return Object.keys(COMBOS).filter(k => COMBOS[k].who.includes(u.id) && COMBOS[k].who.every(id => this.hero(id) && this.hero(id).lv >= COMBOS[k].lv)); }
  count(id) { return (this.inv[id] || 0) - (this.used[id] || 0); }
  items() { return Object.keys(this.inv).filter(k => ITEMS[k] && this.count(k) > 0); }
  /** 小怪战里每人能顺手吃一口（带味道的吃喝），不占回合 */
  snack(u, id) { return !this.troop.boss && !u.mem.snack && !!ITEMS[id]?.taste; }
  timeOf(u, a) { return a.kind === 'rest' ? TUNE.rest.time : a.kind === 'item' ? this.snack(u, a.id) ? 0 : (this.pas('itemFast', u) ? .15 : .7) : a.kind === 'burn' ? 0 : a.kind === 'combo' ? COMBOS[a.id].time : SKILLS[a.id]?.time ?? 1; }
  toOf(a) { return { rest: () => 'self', flee: () => 'self', item: () => ITEMS[a.id].to, burn: () => JIAMA[a.id].to || 'none', combo: () => COMBOS[a.id].to, skill: () => SKILLS[a.id].to }[a.kind](); }
  targets(u, a) {
    const to = this.toOf(a), f = this.foes(u), pick = this.unit(a.target);
    if (to === 'enemy') return [pick && !pick.down && pick.side === 'e' ? pick : f[0]].filter(Boolean); if (to === 'enemies') return f; if (to === 'party') return this.allies(u); if (to === 'self') return [u];
    if (to === 'ally') return [pick && pick.side === 'p' && (!pick.down || (a.kind === 'item' && ITEMS[a.id].revive)) ? pick : u]; return [];
  }
  /** 爆款混在分身里、还没被认出来：界面上要一视同仁 */
  masked(e) { return !!(e.id === 'baokuan' || e.def?.clone) && !e.mem.found && !e.mem.fooled && this.enemies.filter(x => !x.down).length > 1; }
  isAttack(a) { return a.kind === 'combo' || (a.kind === 'item' ? !!ITEMS[a.id].el : a.kind === 'skill' ? !!SKILLS[a.id].power : false); }
  bangCost(u, s) { return u.st.fengyan ? 0 : s.bang || 0; }
  lead(c) { const l = c.who.map(id => this.hero(id)); return { atk: l.reduce((s, h) => s + h.atk, 0) / l.length * (1 + .12 * (l.length - 1)), bang: Math.max(...l.map(h => h.bang)), st: {}, id: l[0].id }; }
  /** 选目标时的预估：hits[uid]={n,weak,res,kill,breaks,knots,open}；time/delay 供行动条预览；bang 自己绷的变化 */
  preview(u, a) {
    const out = { hits: {}, time: this.timeOf(u, a), delay: {}, bang: 0 }, s = a.kind === 'combo' ? COMBOS[a.id] : a.kind === 'skill' ? SKILLS[a.id] : null;
    if (s) out.bang = this.bangCost(u, s); if (a.kind === 'rest') out.bang = TUNE.rest.bang - this.pas('restBang', u); if (a.id === 'fadai') out.bang = -80; if (a.id === 'xiaban') out.bang = -100;
    const src = a.kind === 'item' && ITEMS[a.id].el ? { el: ITEMS[a.id].el, power: 1.5, flat: true } : s?.power ? s : null; const lead = a.kind === 'combo' ? this.lead(s) : u;
    for (const t of this.targets(u, a)) {
      if (t.side !== 'e') continue; const dl = s?.delay || { paiqi: .65, yujuxue: .2, chuihai: .3 }[a.id] || 0; let br = false; const qi = t.st.qi;
      if (src) {
        const pre = s?.pre?.(this, u, t) || {}, els = src.els || [src.el], hits = src.hits || 1, seen = {}; let n = 0, weak = false, res = null, kn = (src.knot || 0) + (pre.knot || 0) + (!src.flat && lead.bang >= TUNE.tight ? 1 : 0), open = false;
        for (let i = 0; i < hits; i++) { const el = els[i % els.length], f = this.factor(lead, t, { el, power: pre.power ?? src.power, basic: src.basic, flat: src.flat }); n += f.m; open ||= f.open; if (f.res) res = f.res.why; if (f.weak) { weak = true; delete t.st.qi; if (!seen[el]) { seen[el] = 1; kn += (1 + this.pas('weakKnot', u)) * (f.open ? 2 : 1); } } } if (qi) t.st.qi = qi; // 「对齐」只管头一下
        if (a.kind === 'item') kn = Math.max(1, kn); if (a.kind === 'skill' && u.st.zhang && s.power) n += (u.mem.zhang || 0) * 1.5;
        br = !t.loose && !t.def.noKnot && kn >= t.knots; out.hits[t.uid] = { n: Math.round(n), weak, res, kill: n >= t.hp && !t.def.unbeatable, breaks: br, knots: t.def.noKnot || t.loose ? 0 : Math.min(kn, t.knots), open };
      }
      out.delay[t.uid] = (br ? .5 : 0) + dl * (1 + this.pas('delayPow')) * (t.boss ? .6 : 1);
    }
    return out;
  }

  playerAct(a, grade = 1) {
    const u = this.actor; if (!u || u.side !== 'p' || this.over) return; const why = this.cannot(u, a); if (why) return this.emit({ t: 'deny', why });
    const s = a.kind === 'combo' ? COMBOS[a.id] : a.kind === 'skill' ? SKILLS[a.id] : null, ts = this.targets(u, a);
    this.emit({ t: 'act', u: u.uid, a, name: s?.name || { rest: '歇', flee: '走为上', item: ITEMS[a.id]?.name, burn: '焚·' + JIAMA[a.id]?.name }[a.kind], targets: ts.map(t => t.uid), fx: s?.fx || a.kind, grade, attack: this.isAttack(a) }); let plus = 0; if (a.kind === 'combo') { this.stat.he++; if (grade === 2) { this.emit({ t: 'moqi', u: u.uid }); plus++; } }
    if (a.kind !== 'item' && grade === 2 && this.isAttack(a) && ++this.stat.zhun % 3 === 0) { this.emit({ t: 'streak', u: u.uid, n: this.stat.zhun }); plus++; } // 先付闲再加，满格时才不会白加
    if (a.kind === 'burn') { // 不占回合
      this.stat.fen++; this.burnt.push(this.burntKey(u, a.id)); this.burnedThisTurn = true; JIAMA[a.id].burn(this, u, ts[0]); this.checkOver(); return;
    }
    if (a.kind === 'flee') {
      const ok = this.pas('fleeSure') || this.rng() < .65 + .15 * (this.fleeTry || 0); this.fleeTry = (this.fleeTry || 0) + 1; if (ok) return this.finish('fled');
      this.emit({ t: 'fleeFail', u: u.uid }); return this.endTurn(u, .8);
    }
    let rested = false, didHit = false;
    if (a.kind === 'rest') { this.restGrade = grade; this.doRest(u); rested = true; }
    else if (a.kind === 'item') {
      const it = ITEMS[a.id], free = this.snack(u, a.id); if (!it.key) this.used[a.id] = (this.used[a.id] || 0) + 1; didHit = !!it.el;
      it.use(this, u, ts, (u.id === 'xiaoman' ? 1.5 : 1) * (1 + this.pas('itemPow', u))); if (it.taste) this.sip(u, it.taste); if (this.over) return; if (free) { u.mem.snack = true; return; }
    } else {
      const c = this.cost(a); if (a.kind === 'combo') this.lastCombo = a.id; if (c) this.addXian(-c); if (plus) this.addXian(plus); const L = a.kind === 'combo' ? this.lead(s) : null, src = L ? Object.assign(Object.create(u), L, { id: u.id }) : u;
      if (s.power) {
        didHit = true; const debt = u.st.zhang && !L ? Math.round((u.mem.zhang || 0) * 1.5) : 0;
        for (const t of ts) if (!t.down) this.strike(src, t, s, grade);
        if (debt) { const t = ts.find(x => !x.down); if (t) { this.say(u, `连本带利，${debt}。`); this.hurt(t, debt, { src: u, debt: true }); } }
        if (!L) { if (u.st.zhang) { this.clearStatus(u, 'zhang'); u.mem.zhang = 0; } this.clearStatus(u, 'jin'); }
      }
      const alive = ts.filter(t => !t.down); s.do?.(this, u, alive, a);
      if (L) {
        alive.forEach(t => { if (s.delay) this.delay(t, s.delay); if (s.stain) this.addStain(t, s.stain); });
        if (s.drain) { const tot = this.log.reduce((x, e) => x + (e.t === 'dmg' ? e.n : 0), 0); this.party.forEach(p => this.heal(p, tot * s.drain / this.party.length / p.maxHp, u)); }
        if (s.relax) this.party.forEach(p => this.addBang(p, -s.relax)); s.who.map(id => this.hero(id)).forEach(h => h !== u && !h.st.fengyan && this.addBang(h, s.bang));
      }
      if (s.restLike) rested = true; const bc = this.bangCost(u, s); if (bc && !this.over) this.addBang(u, bc);
    }
    // 点歌：得原样再来一遍
    const sig = a.kind + ':' + (a.id || '');
    if (u.st.dian && !this.over) {
      const ok = u.mem.last === sig; this.clearStatus(u, 'dian'); this.emit({ t: 'encore', u: u.uid, ok });
      if (ok) { this.foes(u).filter(e => e.id === 'dianbo').forEach(e => this.knock(e, 99)); this.loot.money += 8; } else this.addBang(u, 18);
    }
    u.mem.last = sig; u.mem.rested = rested; this.acts++;
    const loud = !rested && !!s && (a.kind === 'combo' || this.bangCost(u, s) >= TUNE.loud || (s.xian || 0) >= 2);
    if (!this.over) this.hook('onPartyAct', { rest: rested, loud, src: u, hit: didHit }); this.endTurn(u, this.timeOf(u, a));
    const r = Math.floor(this.acts / this.partySize); if (r > this.round && !this.over) { this.round = r; if (r >= 8 && !this.troop.boss) { if (!this.tired) this.enemies.forEach(e => !e.down && this.emit({ t: 'word', u: e.uid, text: '……它也累了' })); this.tired = (r - 7) * .2; } this.hook('onRound', r); } // 小怪不许拖：八轮以后越来越好打
  }
  doRest(u) {
    const tense = u.bang >= 60, tight = u.bang >= TUNE.tight ? 1 : 0; this.stat.xie++; this.addBang(u, TUNE.rest.bang - this.pas('restBang', u)); this.heal(u, TUNE.rest.heal + this.pas('restHeal', u) + (this.troop.restBonus || 0), u);
    this.addXian(TUNE.rest.xian + tight + (tense ? this.pas('tenseRest', u) : 0)); this.onRest(u);
  }
  onRest(u) { u.mem.rested = true; if (this.pas('restGuard', u)) u.mem.restGuard = true; if (this.pas('restTeam')) this.party.forEach(p => this.heal(p, this.pas('restTeam'), u)); this.hook('onPartyRest', u); }
  hook(k, arg) { for (const e of [...this.enemies]) if (!e.down && !this.over) e.def[k]?.(this, e, arg); }
  /** 三道茶进度 */
  sip(u, taste) {
    if (['ku', 'tian', 'wei'][this.tea.length] === taste) this.tea.push(taste); else this.tea = taste === 'ku' ? ['ku'] : []; this.emit({ t: 'sip', taste, tea: [...this.tea] });
    if (this.tea.length === 3) { this.tea = []; this.teaCeremony(u); }
  }
  teaCeremony(u) { this.stat.cha++; this.emit({ t: 'tea' }); this.party.forEach(p => { this.heal(p, .4, u); this.addBang(p, -40); this.cleanse(p); this.addStatus(p, 'hu', 2); }); this.addXian(2); }
  itemHit(u, t, el, power) { this.strike(u, t, { el, power, name: '丢东西', flat: true, knot: this.factor(u, t, { el, power, flat: true }).weak ? 0 : 1 }, 1); }
  burnHit(u, t, el, power) { if (t && !t.down) this.strike(u, t, { el, power: power * 1.25, name: '焚甲马', flat: true }, 1); }
  weakTo(t, el) { return weakOf(t.el) === el; }
  pilfer(u, t) { if (t.mem.pilfered >= 2 || this.over) return; t.mem.pilfered = (t.mem.pilfered || 0) + 1; if (this.rng() < .4) return this.gainLoot(t); const m = 3 + Math.round(this.troop.lv * (1 + this.rng())); this.loot.money += m; this.emit({ t: 'steal', u: t.uid, money: m }); }
  gainLoot(t) { const p = (this.troop.drops?.length ? this.troop.drops : [['kucha', 1]]).map(d => d[0]), id = p[Math.floor(this.rng() * p.length)]; this.loot.items[id] = (this.loot.items[id] || 0) + 1; this.emit({ t: 'steal', u: t.uid, item: id }); }

  // ───── 敌方 ─────
  plan(e) { if (!e.down) this.setIntent(e, e.def.plan(this, e)); }
  setIntent(e, id, keep) {
    const mv = e.def.moves[id], c = this.party.filter(p => !p.down); let tg = keep ? e.intent?.target : null;
    if (!tg && mv.to === 'one') { const w = c.map(p => (p.collapsed ? .5 : 1)); let r = this.rng() * w.reduce((a, x) => a + x, 0); tg = c[Math.max(0, w.findIndex(x => (r -= x) <= 0))]?.uid; }
    if (!tg && mv.to === 'tense') tg = c.reduce((a, p) => (p.bang > (a?.bang ?? -1) ? p : a), null)?.uid;
    e.intent = { id, target: tg }; this.emit({ t: 'intent', u: e.uid, id });
  }
  refreshIntent(e) { if (e.down || e.loose || !e.intent || !e.def.replan) return; const id = e.def.replan(this, e); if (id && id !== e.intent.id) this.setIntent(e, id, true); else this.emit({ t: 'intent', u: e.uid, id: e.intent.id }); }
  scramble(e) { if (e.loose) return; if (e.boss) return this.delay(e, .4); this.setIntent(e, Object.keys(e.def.moves)[0]); }
  scrambleTo(e, id) { this.setIntent(e, id); e.intent.keep = true; }
  /** 招式最终数值（含 tune） */
  moveOf(e) { if (!e.intent) return null; const m = { ...e.def.moves[e.intent.id], id: e.intent.id }; return { ...m, ...(e.def.tune?.(e, m) || {}) }; }
  moveName(e) { const m = this.moveOf(e); return m ? m.name.replace('{fuse}', e.mem.fuse).replace('{zhe}', e.mem.zhe).replace('{n}', e.mem.n || 0).replace('{fu}', e.mem.replay?.name || '') : ''; }
  /** 意图的实际目标（算上「收到」嘲讽与甩锅） */
  aim(e) {
    const m = this.moveOf(e); if (!m || m.to === 'none') return { uids: [] };
    if (e.st.guo && !e.boss) { const o = this.allies(e).filter(x => x !== e); return { guo: true, uids: m.to === 'all' ? (o.length ? o : [e]).map(x => x.uid) : [(o[0] || e).uid] }; }
    const live = this.party.filter(p => !p.down); if (!live.length) return { uids: [] }; if (m.to === 'all') return { uids: live.map(p => p.uid) };
    const tk = live.find(p => p.st.shoudao && !p.collapsed); if (tk && m.power) return { uids: [tk.uid], taunt: true }; if (m.to === 'rand') return { uids: live.map(p => p.uid), rand: true };
    let t = this.unit(m.target || e.intent.target); if (!t || t.down) { t = live[Math.floor(this.rng() * live.length)]; e.intent.target = t.uid; } return { uids: [t.uid] };
  }
  enemyDmg(e, t, power, m, grade = 0) {
    let n = e.atk * power * (1 + (e.mem.rage || 0)); if (e.st.kan) n *= .75; if (m?.bangPow) n *= 1 + m.bangPow * (t.bang || 0) / 100; if (e.st.guo && e.boss) n *= .5;
    if (t.side === 'e') return n * 2.2 * (t.loose ? 1.5 : 1); // 打自己人：换算到敌人的血量尺度
    n *= 100 / (100 + t.def * 1.1) * (1 - this.pas('def')); if (t.collapsed) n *= TUNE.collapse; if (t.st.hu) n *= .7; if (t.st.shoudao) n *= .55; if (t.mem.restGuard) n *= 1 - this.pas('restGuard', t); if (t.bang < 30) n *= 1 - this.pas('calmGuard', t);
    return n * (t.collapsed ? 1 : TUNE.defGrade[grade]);
  }
  /** 意图预估：{n 单次伤害, hits, cui, uids, kind} */
  estimate(e) { const m = this.moveOf(e); if (!m) return null; const a = this.aim(e), t = this.unit(a.uids[0]); return { n: m.power && t ? Math.round(this.enemyDmg(e, t, m.power, m)) : 0, hits: m.hits || 1, cui: m.cui ? Math.round(m.cui * this.diff.cui * (1 - this.pas('cuiRes', t))) : 0, ...a, kind: m.kind }; }
  enemyAct(e = this.actor, grade = 0) {
    if (!e || e.side !== 'e' || this.over) return; const m = this.moveOf(e), aim = this.aim(e), intent0 = e.intent, live = () => aim.uids.map(x => this.unit(x)).filter(t => !t.down);
    this.emit({ t: 'eact', u: e.uid, id: m.id, name: this.moveName(e), kind: m.kind, targets: aim.uids, rand: aim.rand, power: m.power, hits: m.hits || 1, say: m.say?.[Math.floor(this.rng() * m.say.length)], grade, guo: aim.guo });
    const shielded = this.shield > 0 && !aim.guo && aim.uids.length > 0;
    if (shielded) { this.shield--; this.emit({ t: 'shieldHit', left: this.shield }); }
    else {
      if (m.power) for (let h = 0; h < (m.hits || 1) && !e.down; h++) {
        const l = live(); if (!l.length) break;
        for (const t of aim.rand ? [l[Math.floor(this.rng() * l.length)]] : l) {
          if (t.side === 'p') { if (this.rng() < this.pas('dodge', t)) { this.emit({ t: 'dodge', u: t.uid, why: '打空' }); continue; } if (t.st.san) { this.clearStatus(t, 'san'); this.emit({ t: 'block', u: t.uid }); continue; } }
          const n = Math.max(1, Math.round(Math.min(this.enemyDmg(e, t, m.power, m, grade) * (.93 + this.rng() * .14), t.maxHp * this.diff.cap))); this.hurt(t, n, { src: e, el: e.el, hit: h, hits: m.hits || 1, grade, heavy: m.kind === 'heavy' });
          if (t.side !== 'p') continue; this.owe(n);
          if (h === 0 && !t.down) { if (TUNE.defRelax[grade]) this.addBang(t, TUNE.defRelax[grade]); if (t.st.shoudao && !t.collapsed) this.riposte(t, e); else if (t.st.huan && !t.collapsed) { this.clearStatus(t, 'huan'); this.riposte(t, e); } } if (e.down) break;
        }
      }
      if (m.cui && !this.over && !e.down) this.press(e, live(), m.cui, grade); if (m.st && !this.over) live().forEach(t => t.side === 'p' && this.addStatus(t, m.st[0], m.st[1]));
    }
    if (!this.over && !e.down) m.do?.(this, e, live()); this.clearStatus(e, 'guo'); if (this.over) return; if (e.down) { this.actor = null; return; }
    if (this.field && e.boss && --this.field.n < 0) this.setField(null); this.endTurn(e, m.time || 1); if (!e.down && !e.loose && (e.intent === intent0 || e.intent?.id === m.id)) this.plan(e);
  }
  /** 催：涨绷；被「已读不回」挡下则反噬 */
  press(e, ts, n, grade) {
    const v = n * this.diff.cui * (grade === 2 ? .5 : 1); let back = false;
    for (const t of ts) { if (t.side === 'e') this.delay(t, .25); else if (t.st.yidu) { this.emit({ t: 'dodge', u: t.uid, why: '已读' }); back = true; } else this.addBang(t, Math.round(v * (1 - this.pas('cuiRes', t))), 'cui'); } if (back && !e.def.noKnot) this.knock(e, 1);
  }
  /** 小满的账：不管打在谁身上都记 */
  owe(n) { const led = this.party.find(p => p.st.zhang && !p.down); if (led) led.mem.zhang = (led.mem.zhang || 0) + n; }
  riposte(t, e) { this.emit({ t: 'riposte', u: t.uid, to: e.uid }); this.strike(t, e, { el: 'yue', power: .85, name: '收到' }, 1); }
  counter(e, t, power, st) {
    if (this.over || e.down || t.down) return; this.emit({ t: 'counter', u: e.uid, to: t.uid }); if (t.st.san) { this.clearStatus(t, 'san'); this.emit({ t: 'block', u: t.uid }); return; }
    this.owe(this.hurt(t, Math.max(1, Math.round(this.enemyDmg(e, t, power, null, 1))), { src: e, el: e.el })); if (st && !t.down) { this.addStatus(t, ...st); if (t.st[st[0]]) t.st[st[0]].fresh = true; }
  }

  // ───── 结算 ─────
  result() {
    const win = this.over === 'win', r = { win, fled: this.over === 'fled', turns: this.round || 1, exp: 0, expEach: {}, drops: {}, money: 0, used: { ...this.used }, hp: {}, tea: [...this.tea], stat: { ...this.stat }, style: [], phase: this.boss?.phase || 0 };
    this.party.forEach(p => { r.hp[p.id] = Math.round(win ? Math.max(p.hp, p.maxHp * .3) : Math.max(1, p.hp)); }); if (!win) return r;
    const s = this.stat; r.style = [!s.beng && !s.dao && '谁也没崩', s.zhun >= 5 && '手很准', s.song >= Math.max(2, this.troop.foes.length) && '个个打松', s.he >= 2 && '有默契', s.cha && '喝了三道茶'].filter(Boolean).slice(0, 3); // 打得漂亮：每样心得多一成
    const base = this.troop.exp * (1 + this.pas('expUp') + r.style.length * .1); r.exp = Math.round(base); this.party.forEach(p => { r.expEach[p.id] = expFor(base, this.troop.lv, p.lv); });
    r.drops = { ...this.loot.items }; if (!this.blown) for (const [id, p] of this.troop.drops || []) for (let k = s.cha && !this.troop.boss ? 2 : 1; k--;) if (this.rng() < p) r.drops[id] = (r.drops[id] || 0) + 1; // 小怪战喝齐三道茶：掉落翻倍
    r.money = this.loot.money; return r;
  }
}
for (const [k, d] of Object.entries(ENEMIES)) d.id = k;
export { SKILLS, COMBOS, EL, STATUS, ITEMS, JIAMA, ENEMIES, TROOPS, HEROES, weakOf };
