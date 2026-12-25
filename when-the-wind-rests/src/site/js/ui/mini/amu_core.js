// 「阿木回来了」的纯逻辑：判定、对拍、统计、两关的谱。不碰 DOM 和声音，node 里能直接 import。
export const PERFECT = .045, GOOD = .09                           // 判定窗（秒）
export const LANE = ['咚', '哒', '拍']
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2 }

// ───────── 对拍 ─────────
/** beats：拍子的时间；taps：她按下去的时间（都是歌曲时间）。返回 {offset 该减掉的秒数, spread, n, ok} */
export function calibrate(beats, taps, from = -.2, to = .42) {
  const d = []
  for (const b of beats) { let best = null; for (const t of taps) { const e = t - b; if (e > from && e < to && (best === null || Math.abs(e - (median(d) || 0)) < Math.abs(best - (median(d) || 0)))) best = e } if (best !== null) d.push(best) }
  const m = median(d), spread = median(d.map(x => Math.abs(x - m))) * 1.48
  return { offset: m, spread, n: d.length, ok: d.length >= 5 && spread < .045 }
}

// ───────── 判定 ─────────
/**
 * notes=[{t,lane,…}] 按时间排好。shift：这台机器的偏移（对拍得来）；null=没对过拍，边打边估。
 * any：不分左右（各打各的那关）；wrongOk：打错鼓也算接住这一下，但记成"错鼓"（他打一句你还一句）
 */
export class Judge {
  constructor(notes, { shift = null, any = false, wrongOk = false } = {}) {
    this.notes = notes.map((n, i) => ({ ...n, i, st: 0, err: 0, got: -1 })); this.known = shift !== null; this.shift = shift ?? 0; this.any = any; this.wrongOk = wrongOk
    this.drift = 0; this.recent = []; this.extra = []; this.lo = 0; this.mute = -9; this.combo = 0; this.best = 0
  }
  /** 该减掉的总量：对拍的偏移 + 一点点跟随 */
  get lag() { return this.shift + this.drift }
  _track(e) {
    const r = this.recent; r.push(e); if (r.length > 24) r.shift(); if (r.length < (this.known ? 8 : 4)) return
    // 对过拍：只跟三成、最多 15 毫秒，她自己的抢和拖要留着给她看。没对过拍：整个跟过去
    const m = median(r); this.drift += ((this.known ? clamp(m * .3, -.015, .015) : clamp(m, -.2, .3)) - this.drift) * (this.known ? .12 : .5)
  }
  /** raw：按下去那一刻的歌曲时间（没减偏移）。返回 {kind:'hit'|'wrong'|'extra'|'free', note, err, grade, near} */
  press(lane, raw) {
    const rel = raw - this.shift, t = rel - this.drift, N = this.notes; while (this.lo < N.length && N[this.lo].t < t - .6) this.lo++
    let hit = null, hd = 9, off = null, od = GOOD + 1e-6, near = null, nd = .32
    for (let i = this.lo; i < N.length && N[i].t < t + .6; i++) {
      const n = N[i], d = Math.abs(n.t - t), same = this.any || n.lane === lane
      if (same && d < nd) { nd = d; near = n }
      if (n.st > 0 && !(n.st === 3 && same)) continue                // 掉帧时先被记成漏的（-1），真按准了照样算；刚打错鼓马上改对的也算
      if (same && d < hd && d <= (n.win || GOOD) + 1e-6) { hd = d; hit = n } else if (!same && d < od) { od = d; off = n }
    }
    const open = near && near.st < 1
    if (!this.known && near) this._track(rel - near.t)
    if (hit) { if (hit.st === 3 || hit.te !== undefined) { this.extra.push({ t: hit.wt ?? hit.t + hit.te, lane }); hit.te = hit.wt = undefined }   // 先打错/打偏一下、又补对了：那一下算多打
      hit.je = t - hit.t; hit.err = this.known ? rel - hit.t : hit.je; hit.got = lane; hit.st = hd <= PERFECT ? 2 : 1; if (this.known) this._track(hit.err); this.combo++; this.best = Math.max(this.best, this.combo); return { kind: 'hit', note: hit, err: hit.je, grade: hit.st } }
    if (off && this.wrongOk && !(open && nd < .17 && od > nd * .4)) { off.je = t - off.t; off.err = this.known ? rel - off.t : off.je; off.wt = t; off.got = lane; off.st = 3; this.combo = 0; return { kind: 'wrong', note: off, err: off.je, grade: 0 } }
    if (t < this.mute) return { kind: 'free' }                     // 暂停回来往前倒的那一小段：不记
    // 离得不远、但出了窗：告诉她是早了还是晚了
    const late = open && nd < .17 ? t - near.t : null; this.combo = 0
    if (late !== null && near.te === undefined) { near.te = late; return { kind: 'extra', near: late } }   // 同一下打偏了：已经要算漏，不再罚一回多打
    this.extra.push({ t, lane }); return { kind: 'extra', near: late, ex: true }
  }
  /** 过了窗还没打的记成漏。now：没减偏移的时间。返回刚漏的 */
  sweep(now) { const t = now - this.lag - .05, out = []; for (let i = this.sw || 0; i < this.notes.length && this.notes[i].t + (this.notes[i].win || GOOD) < t; i++) { const n = this.notes[i]; if (!n.st) { n.st = -1; if (!n.soft) { this.combo = 0; out.push(n) } } this.sw = i + 1 } return out }
  /** 把 [a,b) 这段重置成没打过（暂停以后整句重来） */
  reset(a, b) { for (const n of this.notes) if (n.t >= a && n.t < b) { n.st = 0; n.got = -1; n.te = n.wt = undefined } this.extra = this.extra.filter(e => e.t < a || e.t >= b); this.lo = 0; this.sw = 0; while (this.sw < this.notes.length && this.notes[this.sw].t < a) this.sw++ }
  /** 暂停回来：停之前那半秒里漏的（手去按暂停了）重新给一次机会 */
  redo(from) { for (const n of this.notes) if (n.t >= from && n.st < 1) { n.st = 0; n.te = undefined } this.lo = this.sw = 0 }
  stat(part) {
    const L = this.notes.filter(n => (!n.soft || n.soft === 2 && n.st > 0) && (!part || part(n))), c = k => L.filter(n => n.st === k).length, ex = this.extra.filter(e => !part || part(e)).length
    const E = L.filter(n => n.st === 1 || n.st === 2).map(n => n.err), mean = E.reduce((a, b) => a + b, 0) / (E.length || 1), sd = Math.sqrt(E.reduce((a, b) => a + (b - mean) ** 2, 0) / (E.length || 1))
    const p = c(2), g = c(1), w = c(3)
    return { total: L.length, perfect: p, good: g, wrong: w, miss: L.length - p - g - w, extra: ex, acc: L.length ? (p + g * .6 + w * .2) / (L.length + ex * .5) : 0, pure: L.length ? p / (L.length + ex * .5) : 0, bias: mean, spread: sd, errs: E, best: this.best }
  }
}

// ───────── 一：他打一句你还一句 ─────────
export const E_BPM = 96, S16 = 60 / E_BPM / 4, E_BAR = S16 * 16
// 一格是一个十六分音符：o咚 x哒 p拍 _空。pick：抢在小节线前面的几格（弱起）；tri：三连音 [第几格, 谁]
const PH = [
  { p: ['o... x.o. ..o. x...'], name: '热热手' },
  { p: ['o..o ..x. ..o. x...'], name: '切分' },
  { p: ['o.oo x..o .oo. x...'], name: '十六分' },
  { p: ['..xo ..x. o.xx ..o.'], name: '头一拍空着' },
  { p: ['o..p ..x. .o.p x...'], name: '多一样声音' },
  { p: ['o... x..o ..o. x.x.', 'o..o ..o. p... ....'], name: '两小节' },
  { p: ['o.xx o.x. .xo. x..p', '..o. x.oo .x.. p...'], name: '密的' },
  { p: ['o... .x.o ..p. o.x.', '.oo. x... p.x. ....'], pick: 'xx', name: '抢在前头进' },
  { p: ['o... .... ..p. ....', '..xx o... p... ..x.'], tri: [[4, 'x'], [16 / 3, 'o'], [20 / 3, 'x'], [12, 'o'], [40 / 3, 'o'], [44 / 3, 'x']], name: '三连音' },
  { p: ['o... ..xx o.x. ...p', 'o.o. x... _..o o.xx'], name: '还他那一下空' },
]
const ID = { o: 0, x: 1, p: 2 }
function parse(ph) {
  const n = [], rest = []; ph.p.forEach((b, i) => [...b.replace(/ /g, '')].forEach((c, j) => { if (c in ID) n.push({ g: i * 16 + j, lane: ID[c] }); else if (c === '_') rest.push(i * 16 + j) }))
  if (ph.pick) [...ph.pick].forEach((c, j) => c in ID && n.push({ g: j - ph.pick.length, lane: ID[c] }))
  for (const [g, c] of ph.tri || []) n.push({ g, lane: ID[c] })
  return { notes: n.sort((a, b) => a.g - b.g), rest, bars: ph.p.length, name: ph.name }
}
export const PHRASES = PH.map(parse)
/** 排成时间表。每句：他 bars 小节 → 她 bars 小节 → 对比（长句给两小节，一小节看不完）。go：什么时候亮“还给他”——等他最后一下打完，弱起的句子多给一拍 */
export function echoPlan() {
  let bar = 2; const P = PHRASES.map((p, k) => { const call = bar * E_BAR, turn = call + p.bars * E_BAR, show = turn + p.bars * E_BAR; bar += p.bars * 3; const g0 = Math.min(0, p.notes[0].g), last = p.notes[p.notes.length - 1].g; return { ...p, k, call, turn, show, end: show + p.bars * E_BAR, from: turn + g0 * S16 - .15, go: Math.max(turn + g0 * S16 - S16 * 2, call + last * S16 + .06) } })
  const calls = [], notes = []
  for (const p of P) for (const n of p.notes) { calls.push({ t: p.call + n.g * S16, lane: n.lane, k: p.k }); notes.push({ t: p.turn + n.g * S16, g: n.g, lane: n.lane, k: p.k }) }
  return { P, calls, notes, bars: bar, end: bar * E_BAR }
}

// ───────── 二：各打各的 ─────────
export const CYC = 1.8                                            // 一圈多少秒：几对几都在这一圈里分，圈的长短始终不变
/** his/her：一圈里他几下、她几下。lead：先听几圈；aid：有画面帮忙几圈；ear：只剩耳朵几圈 */
export const POLY = [
  { id: '3:2', name: '三对二', his: 2, her: 3, lead: 2, aid: 2, ear: 4 },
  { id: '4:3', name: '四对三', his: 3, her: 4, lead: 2, aid: 2, ear: 7 },
  { id: '3:4', name: '换边', his: 4, her: 3, lead: 2, aid: 2, ear: 7 },
  { id: '5:4', name: '五对四', his: 4, her: 5, lead: 2, aid: 2, ear: 8 },
  { id: 'mix', name: '来回换', lead: 1, seg: [[3, 4, 3], [4, 3, 3], [3, 4, 2], [4, 3, 4], [3, 4, 2], [4, 3, 2], [3, 4, 3]] },
]
export function polyPlan() {
  let c = 1; const S = [], his = [], notes = [], ghost = []
  const put = (L, at, n, o) => { for (let i = 0; i < n; i++) L.push({ t: (at + i / n) * CYC, lane: 1, i, n, ...o }) }
  POLY.forEach((s, k) => {
    const q = { ...s, k, t0: c * CYC, cyc: [] }
    if (s.seg) { q.play = (c + s.lead) * CYC; put(his, c, 3, { k }); let a = c + s.lead; s.seg.forEach(([h, m, len], j) => { for (let i = 0; i < len; i++, a++) { put(his, a, h, { k }); put(notes, a, m, { k, soft: j > 0 && i === 0 }); q.cyc.push({ t: a * CYC, his: h, her: m, soft: j > 0 && i === 0 }) } }); c = a } else {
      const n = s.lead + s.aid + s.ear; for (let i = 0; i < n; i++) { put(his, c + i, s.his, { k }); if (i === s.lead - 1) put(ghost, c + i, s.her, { k }); if (i >= s.lead) put(notes, c + i, s.her, { k }) }
      q.play = (c + s.lead) * CYC; q.dark = (c + s.lead + s.aid) * CYC; c += n }
    // 收在下一圈的头一下：两个人一起落
    his.push({ t: c * CYC, k, i: 0, n: 1 }); notes.push({ t: c * CYC, lane: 1, k, i: 0, n: 1 }); q.end = c * CYC; c += 2; S.push(q)
  })
  return { S, his, notes, ghost, end: (c - 1) * CYC }
}

// ───────── 三、四：有伴奏的两首 ─────────
/** 把谱整理成好用的样子：大空后的第一下、什么时候才许露面、小节线 */
export function songPlan(song, lead = 1.5) {
  const so = song.solo, inSolo = t => so && t >= so.rec[0] - .05 && t < so.loop[1] - .05
  const notes = song.notes.filter(n => !inSolo(n.t)).map(n => ({ t: n.t, lane: n.lane, show: n.t - lead })).sort((a, b) => a.t - b.t || a.lane - b.lane)
  const rests = (song.rests || []).map(r => { const f = notes.find(n => n.t >= r.t + r.len - .12), back = f ? f.t : r.t + r.len; return { t: r.t, len: r.len, back, big: r.big ?? r.len > 1.5, beats: r.beats } }), big = rests.filter(r => r.big)   // 一两拍的小空照常看谱；只有大空要自己数
  // 大空后面的音符一个都不能提前露面，不然她一看就知道什么时候进来；第一下连到点了也不露，打中才亮
  for (const r of big) for (const n of notes) if (n.t >= r.back - .02 && n.show < r.back) { n.first = n.t < r.back + .02; n.show = n.first ? Infinity : r.back + .02; n.after = r; if (n.first) n.win = .15; else if (n.t - n.show < .8) n.soft = 2 }   // 第一下是空着数出来的，窗放宽到 150 毫秒（准还是 45）；刚进来那不到一秒里的，谁也来不及看清：打中算，没打中不算漏
  for (let i = 1; i < notes.length; i++) if (notes[i].t - notes[i - 1].t < .012 && notes[i].lane !== notes[i - 1].lane) { notes[i].duo = notes[i - 1].lane; notes[i - 1].duo = notes[i].lane }
  // 小节线和拍线。大空里的不画（画了等于替她数）
  const lines = [], M = [...(song.meters || [])].sort((a, b) => a.t - b.t)
  M.forEach((m, k) => { const to = M[k + 1]?.t ?? song.len; for (let i = 0, t = m.t; t < to - .03; t = m.t + ++i * m.beat) { if (big.some(r => t > r.t + .03 && t < r.back + .02)) continue; let show = t - lead; for (const r of big) if (t >= r.back && show < r.back) show = r.back + .02; const g = m.grp?.reduce((a, b) => (a.push(a[a.length - 1] + b), a), [0]); lines.push({ t, bar: i % m.num === 0, mid: !!g?.includes(i % m.num), show, num: k && !i && M[k - 1].num !== m.num ? m.num : 0 }) } })
  // 歌词也不能在大空里先冒出来
  const lyrics = (song.lyrics || []).map(l => { const r = big.find(r => l.t > r.t + .3 && l.t < r.back + .1); return { t: r ? r.back + .1 : l.t - .15, text: l.text } }).sort((a, b) => a.t - b.t)
  return { notes, rests, big, lines, lyrics, solo: so, parts: song.parts || [], end: song.len }
}
/** 录下来的那几下，铺满循环段。hits=[{p 从录音开头数的秒数, lane}] */
export function loopHits(so, hits) {
  const len = so.rec[1] - so.rec[0], out = [], [a, b] = so.loop
  for (let k = 0; a + k * len < b - .02; k++) for (const h of hits) { const t = a + k * len + ((h.p % len) + len) % len; if (t < b - .03) out.push({ t, lane: h.lane, p: h.p }) }
  return out.sort((x, y) => x.t - y.t)
}
/** 她一下没打：阿木垫的那几下（按一小节 16 格） */
export function amuFill(so) { const len = so.rec[1] - so.rec[0], bar = len / (so.bars || 4), L = []; for (let b = 0; b < (so.bars || 4); b++) for (const [g, l] of [[0, 0], [3, 0], [6, 1], [10, 0], [12, 1]]) L.push({ p: (b + g / 16) * bar, lane: l }); return L }

// ───────── 阿木的话 ─────────
export function verdict(id, r) {
  const R = r.rests || [], clean = R.length && R.every(x => x.err !== null && Math.abs(x.err) <= PERFECT) && !r.filled, b = r.bias * 1000
  if (r.pure >= .95 && clean) return '那下空，我自己数都没你准。这面鼓，你留着吧。'
  if (r.pure >= .95) return id === 'poly' ? '我想把你带跑，没带动。' : id === 'echo' ? '一个不差。下回我得编难点。' : '没挑出毛病。我再听一遍。'
  const tail = b < -16 ? '就是有点抢，别急。' : b > 16 ? '就是有点拖，往前顶一点。' : r.spread > .032 ? '就是忽前忽后。' : ''
  if (r.acc >= .85) return '稳。' + (tail || (r.miss ? `漏的那${r.miss > 9 ? '些' : r.miss > 1 ? '几下' : '一下'}，我听见了。` : '再紧一点就行。'))
  if (r.acc >= .68) return '能打。' + (tail || (R.some(x => x.err === null) ? '空的那段，在心里接着数。' : '再来一遍，会更好。'))
  if (r.acc >= .45) return { echo: '节奏听进去了，手还没记住。先听完，再动手。', poly: '被我带跑了吧。我头回打这个，跑了一个月。' }[id] || '拍子在，手没跟上。多打两遍就有了。'
  return '这关本来就难。我当年也是这么过来的。'
}
