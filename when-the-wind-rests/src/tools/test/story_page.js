// 注入到游戏页里的测试手脚（tools/test/story.py 用）。只借 window.game 看结果、推时间；对话、选项、卡片都由游戏自己的界面走完。
// 战斗换成"算你赢"，风火轮和手鼓两个小游戏换成固定结果：那几样由别的测试管。
// 页面里的钟拨快 4 倍（setTimeout / rAF / performance.now 一起），界面动画和防连点照样走，只是等得短
{ const K = 4, now = performance.now.bind(performance), st = setTimeout, raf = requestAnimationFrame; performance.now = () => now() * K; window.setTimeout = (f, ms = 0, ...a) => st(f, ms / K, ...a); window.requestAnimationFrame = f => raf(t => f(t * K)) }
window.__T = (() => {
  const T = { picks: [], trace: [], all: [], first: {}, mini: {}, logs: [], ran: [], goals: new Set(), opts: [], battles: [], minis: [], toasts: [] }
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  T.setup = () => {
    const g = game
    Object.defineProperty(g.opts, 'pick', { configurable: true, get: () => T.picks.length ? T.picks.shift() : 0 })
    let at = ''; Object.defineProperty(g.story, 'at', { configurable: true, get: () => at, set: v => { at = v; T.trace.push(v); T.all.push(v); const id = v.slice(0, v.lastIndexOf(':')); if (!T.mute && !T.first[id]) T.first[id] = { snap: T.state.snapshot(), map: g.S.map, spawn: g.world.last.spawn } } })
    const run = g.story.run; g.story.run = async id => { if (T.mute) return true; T.ran.push(id); return run(id) }
    g.startScene = id => g.story.run(id)
    g.battle = async t => { T.battles.push(t); return { win: true, exp: 0, drops: {} } }
    const mini = g.minigame; g.minigame = async (id, o) => { T.minis.push(id); if (T.mini['mini_' + id] !== undefined) return { score: T.mini['mini_' + id] }; return id === 'ride1' || id === 'akun' ? { score: 1 } : mini(id, o) }
    const quest = g.quest; g.quest = (id, st, t = '') => { const r = quest(id, st, t); if (!/^s_/.test(id) && g.S.goal) T.goals.add(g.S.goal); return r }; const toast = g.ui.toast; g.ui.toast = (s, ...a) => { T.toasts.push(String(s)); return toast(s, ...a) }
    let busy = false; const mc = new MessageChannel(); mc.port1.onmessage = () => { if (busy) return; busy = true; try { if (!g.eng._loading && T.pump !== false) g.eng.step(.05, false) } finally { busy = false } }; setInterval(() => mc.port2.postMessage(0), 14)
    return Promise.all([import('./js/state.js').then(m => { T.state = m }), import('./js/art/index.js').then(a => a.setQuality({ portrait: 200, budget: 4e8 }))])   // 立绘刻小一点、都留着：这里不看画，省一大半工夫
  }
  T.settle = async (ms = 20000) => { ms *= 4; const t0 = performance.now(); let ok = 0; while (performance.now() - t0 < ms) { const g = game; if (g.world.free() && !g.ui.isBlack() && !g.eng._loading) { if (++ok > 3) return true } else ok = 0; await sleep(8) } return false }
  T.where = () => { const g = game; return { map: g.S.map, scene: g.story.current, at: g.story.at, mode: g.mode, black: g.ui.isBlack(), en: g.eng.player.enabled, layer: document.documentElement.dataset.layer || '', load: !!g.eng._loading } }
  return T
})()
// ---------- 动手 ----------
Object.assign(window.__T, (T => {
  const g = () => game, e = () => game.eng, raf = () => new Promise(r => setTimeout(r, 8))
  const target = (id, tr) => { const i = !tr && e().interactables.find(i => i.id === id && i.on && !(i.npc && !i.npc.visible)); if (i) { const q = i.pos(); return { kind: 'it', it: i, x: q.x, z: q.z, r: i.r } } const t = e().triggerList.find(t => t.id === id); if (t) return { kind: 'tr', x: t.x, z: t.z, r: Math.max(t.w, t.d) / 2 + .3 }; const p = game.mapDef.points?.[id]; return p ? { kind: 'pt', x: p.x ?? p[0], z: p.z ?? p[1], r: 1.6 } : null }
  /** 目标在不在、从主角站的地方走不走得到 */
  const reach = (id, tr, from) => { const q = target(id, tr), p = from || e().player; if (!q) return { has: false }; const P = e().nav.path({ x: p.x, z: p.z }, { x: q.x, z: q.z }), end = P?.length ? P.at(-1) : { x: p.x, z: p.z }; return { has: true, kind: q.kind, ok: Math.hypot(end.x - q.x, end.z - q.z) <= q.r + .15, gap: +Math.hypot(end.x - q.x, end.z - q.z).toFixed(2), r: +q.r.toFixed(2) } }
  /** 站到它跟前，点画面上真的那颗互动钮；踩区就直接踩进去 */
  async function act(id, tr) {
    const q = target(id, tr), p = e().player; if (!q) return 'none'
    if (q.kind !== 'it') { const t = e().triggerList.find(t => t.id === id); if (t) t.inside = false; let n = e().nav.nearest(q.x, q.z) || q; if (Math.hypot(n.x - q.x, n.z - q.z) > .8) n = q; const map = game.S.map, k = T.ran.length; for (let i = 0; i < 4 && T.ran.length === k && game.S.map === map; i++) { if (t) t.inside = false; p.teleport(n.x, n.z); e().step(.05, false); await raf(); await T.settle(3000) } return 'trigger' }   // 直接搬过去有时正好踩空掉一下，站稳了再踩一次
    let n = e().nav.nearest(q.x, q.z + (q.it.npc ? .9 : .2)) || q; if (Math.hypot(n.x - q.x, n.z - q.z) > q.r) n = e().nav.nearest(q.x, q.z) || q
    for (const o of e().interactables) if (o !== q.it && o.kind !== 'npc' && o.id?.startsWith?.('find_')) o._was = 1
    p.teleport(n.x, n.z); p.lookAt?.({ x: q.x, z: q.z }); e().step(.05, false); await T.settle(3000); await new Promise(r => setTimeout(r, 430)); e().step(.02, false)
    const b = document.querySelector('.hudact'), via = e().near === q.it && b && b.offsetParent ? 'button' : 'direct:' + (e().near?.id || '-')
    if (via === 'button') b.click(); else game.world.interact(q.it); return via
  }
  /** 这会儿这张图上，按一下/踩一下会演哪场 */
  const avail = () => { const on = game.mapDef.on || {}, out = [], pk = r => { const q = game.world.pick(r, false); return q?.scene || (q?.do ? 'do' : null) }; for (const i of e().interactables) { if (!i.on || i.npc && !i.npc.visible) continue; const id = i.id; let s = i.kind === 'bench' ? pk(on.bench?.[id]) || (game.story.has('bench_' + id) ? 'bench_' + id : null) : pk(on[i.kind === 'npc' ? 'talk' : 'interact']?.[id] ?? on.talk?.[id] ?? on.interact?.[id]); if (!s) s = i.scene || (i.text ? 'text' : game.story.has(id) ? id : null); out.push([id, i.kind, s, reach(id).ok]) } for (const t of e().triggerList) out.push([t.id, 'trigger', game.world.pick(on.trigger?.[t.id], true)?.scene || (on.trigger?.[t.id] ? 'do' : null), reach(t.id, 1).ok]); return out }
  const reset = snap => T.state.restore(snap)
  return { target, reach, act, avail, reset }
})(window.__T))
// ---------- 单演一场、换图备场 ----------
Object.assign(window.__T, (T => {
  const says = o => o.t === 'say' || o.t === 'narr' || o.t === 'choice'
  /** 只演这一场：接到别场去的 !goto 到此为止；后面再没台词的 !map 不换（真换图在主线那一遍里走过） */
  const solo = sc => ({ ...sc, ops: sc.ops.map((o, i) => o.t === 'cmd' && o.name === 'goto' && !(o.args[0] in sc.labels) && game.story.has(o.args[0]) ? { ...o, name: 'end', args: [] } : o.t === 'cmd' && o.name === 'map' && !sc.ops.slice(i + 1).some(says) ? { ...o, name: 'save', args: [] } : o) })
  /** 回到某个存档的样子，进某张图，不起进场戏 */
  async function prep(snap, map, spawn) { await T.settle(8000); T.mute = true; try { T.reset(snap); if (spawn === 'hut_visit') game.S.flags.cs_hut = 1; game.setOutfit(game.S.flags.outfit || (game.S.ch ? 'postbag' : 'work')); await game.gotoMap(map, spawn || 'default') } finally { T.mute = false } if (game.ui.isBlack()) await game.ui.fade('in', 0); game.world.lock(false); T.home = { x: game.eng.player.x, z: game.eng.player.z }; T.ran.length = 0; T.picks.length = 0; return T.settle(8000) }
  function patch(kv) { const S = game.S, M = T.state, id = k => game.charId(k.slice(6)); for (const [k, v] of kv) { if (k === 'ch') S.ch = v; else if (k.startsWith('party:')) v ? M.join(id(k)) : M.leave(id(k)); else if (k.startsWith('seen:')) v ? S.seen[k.slice(5)] = v : delete S.seen[k.slice(5)]; else if (k.startsWith('item:')) v ? S.inv[k.slice(5)] = v : delete S.inv[k.slice(5)]; else v ? S.flags[k] = v : delete S.flags[k] } game.onParty() }
  async function play(id, r) {
    const S = game.S, st = game.story, sc = st.scenes.get(id); S.money = 100; S.inv = { rushan: 3 }; S.stamps = []; for (const k in r.after.flags) if (!r.kv.some(q => q[0] === k)) delete S.flags[k]; patch(r.kv); T.mini = Object.fromEntries(r.kv); T.picks = [...r.pk]; T.trace.length = 0; st.scenes.set(id, solo(sc)); const e0 = T.errs
    let done = false; const p = st.run(id).then(() => { done = true }); await Promise.race([p, new Promise(q => setTimeout(q, 180000))]); st.scenes.set(id, sc)
    const ok = done && await T.settle(8000), tr = T.trace.filter(x => x.startsWith(id + ':')).map(x => +x.split(':')[1]), bad = []
    if (!ok) bad.push('卡住 ' + JSON.stringify(T.where())); if (tr.join() !== r.trace.join()) bad.push('走的路不对'); if (T.picks.length) bad.push('选项没用完')
    if (S.money !== r.after.money) bad.push(`钱 ${S.money}≠${r.after.money}`); const inv = o => JSON.stringify(Object.entries(o).sort()); if (inv(S.inv) !== inv(r.after.inv)) bad.push(`东西 ${inv(S.inv)}≠${inv(r.after.inv)}`); if (S.stamps.join() !== r.after.stamps.join()) bad.push('邮票 ' + S.stamps)
    for (const k in r.after.flags) if (S.flags[k] !== r.after.flags[k] && !k.startsWith('mini_')) bad.push(`旗标 ${k}=${S.flags[k]}≠${r.after.flags[k]}`)
    T.mini = {}; return bad
  }
  return { prep, patch, play, solo }
})(window.__T))
// ---------- 按一下、买东西、看册子 ----------
Object.assign(window.__T, (T => {
  const zz = ms => new Promise(r => setTimeout(r, ms)), txt = q => [...document.querySelectorAll(q)].map(e => e.textContent)
  /** 走过去按一下，把戏看完；返回演了哪几场、钱和东西变了多少 */
  async function talk(id, picks = [], tr) { const S = game.S, a = { m: S.money, i: { ...S.inv }, s: [...S.stamps] }; T.picks = [...picks]; T.ran.length = 0; T.toasts.length = 0; T.trace.length = 0; const re = T.reach(id, tr, T.home), via = await T.act(id, tr); await zz(40); const ok = await T.settle(30000), d = {}; for (const k of new Set([...Object.keys(a.i), ...Object.keys(S.inv)])) { const n = (S.inv[k] || 0) - (a.i[k] || 0); if (n) d[k] = n } return { ok, via, reach: re.ok, ran: [...T.ran], money: S.money - a.m, inv: d, stamps: S.stamps.filter(x => !a.s.includes(x)), toasts: [...T.toasts], trace: [...T.trace] } }
  const shop = () => { const e = document.querySelector('.stall:not(.bye)'); if (!e) return null; const b = e.querySelector('.st-buy'); return { title: e.querySelector('h2').textContent, goods: [...e.querySelectorAll('.st-i')].map(x => x.dataset.id), buy: b?.textContent, off: b?.disabled, money: e.querySelector('.st-m b').textContent } }
  /** 一家铺子：真按钮买一个、买三个、讲价、没钱。返回不对的地方 */
  async function stall(id) {
    const S = game.S, bad = [], q = s => document.querySelector('.stall:not(.bye) ' + s), own = g => g.startsWith('jiama:') ? S.jiama.owned[g.slice(6)] || 0 : S.inv[g] || 0; let pay = 0, n = 0
    game.opts.autoplay = false; try {
      S.money = 5000; const via = await T.act(id); for (let i = 0; i < 100 && !shop(); i++) await zz(20); const s0 = shop(); if (!s0) return ['打不开 ' + via]
      const price = () => +q('.sel .st-p').lastChild.textContent
      for (const g of s0.goods) {
        q(`[data-id="${g}"]`).click(); const jm = g.startsWith('jiama:'), k = jm ? 1 : 3; for (let i = 0; i < k + 2 - 1; i++) if (i < k - 1) q('.st-up').click()
        const p = price(), m = S.money, h = own(g); if (!(p > 0)) bad.push(g + ' 价 ' + p); q('.st-buy').click(); if (S.money !== m - p * k) bad.push(`${g} 买 ${k} 个该付 ${p * k}，付了 ${m - S.money}`); if (own(g) !== h + k) bad.push(`${g} 该多 ${k}，多了 ${own(g) - h}`); pay += m - S.money; n += k
        if (jm) { if (!q('.st-buy').disabled) bad.push(g + ' 买过还能买') }
        else { S.money = p - 1; q(`[data-id="${s0.goods[0] === g && s0.goods[1] || s0.goods[0]}"]`)?.click(); q(`[data-id="${g}"]`).click(); const h2 = own(g); if (!q('.st-buy').disabled || !/钱不够/.test(q('.st-buy').textContent)) bad.push(g + ' 差一块钱，买的按钮还亮着'); q('.st-buy').click(); if (S.money !== p - 1 || own(g) !== h2) bad.push(g + ' 钱不够也买走了'); S.money = 5000 }
      }
      // 讲价：把三句话都试过去（每样货一回），便宜过的就是两成
      let cheap = 0; for (const g of s0.goods.filter(g => !g.startsWith('jiama:')).slice(0, 9)) { q(`[data-id="${g}"]`).click(); const p = price(); q('.st-hg').click(); const o = document.querySelectorAll('.stall:not(.bye) .st-h .btn'); if (o.length !== 3) { bad.push('讲价没有三句话'); break } o[cheap ? 0 : n++ % 3].click(); const p2 = price(); if (p2 !== p && p2 !== Math.max(1, Math.round(p * .8))) bad.push(`${g} 讲价 ${p}→${p2}`); if (p2 < p) { cheap++; const m = S.money; q('.st-buy').click(); if (S.money !== m - p2) bad.push(g + ' 讲下来的价没算数') } if (!q('.st-hg').disabled) bad.push(g + ' 能一直讲价') }
      q('.x').click(); await zz(60)
    } finally { game.opts.autoplay = true } if (!await T.settle(6000)) bad.push('走不开'); return bad
  }
  /** 图鉴：真打开邮包，数每一栏 */
  async function book() { const p = game.openMenu('codex'); await zz(60); const o = {}; for (const b of [...document.querySelectorAll('.pg-codex .subtabs button')]) { b.click(); await zz(30); const m = b.textContent.match(/^(\D+)(\d+)\/(\d+)$/), box = document.querySelector('.pg-codex main > div:last-child'); if (m[1] === '布') for (let i = 0; i < 60 && !box.querySelector('canvas'); i++) await zz(30); o[m[1]] = [+m[2], +m[3], box.querySelectorAll('.cats>div:not(.no), .bns>div:not(.no)').length || (box.querySelector('.album') ? [...box.querySelectorAll('.album>div')].filter(d => !d.textContent.startsWith('空位')).length : 0)] } document.querySelector('.menu .tabs button[data-id=letters]').click(); await zz(30); o.信 = document.querySelectorAll('.mails .mail').length; o.回执 = document.querySelectorAll('.mails .done').length; document.querySelector('.menu .x').click(); await p; await zz(250); return o }
  /** 吃一样东西：真打开邮包点"给周逸"/"大家一起" */
  async function eat(id, hp) { const S = game.S, m = S.party[0]; S.inv[id] = 2; m.hp = hp; const p = game.openMenu('food'), name = game.ui.itemInfo(id).name; await zz(60); document.querySelector('.pg-food .subtabs button')?.click(); await zz(20); const b = [...document.querySelectorAll('.pg-food .goods button')].find(b => b.textContent.includes(name)); if (!b) { document.querySelector('.menu .x').click(); await p; return { miss: true } } b.click(); await zz(20); document.querySelector('.menu .pop .acts button')?.click(); await zz(40); const r = { left: S.inv[id] || 0, hp: m.hp, max: game.ui.maxHp(m) }; document.querySelector('.menu .x').click(); await p; await zz(250); delete S.inv[id]; return r }
  return { talk, stall, book, eat }
})(window.__T))
