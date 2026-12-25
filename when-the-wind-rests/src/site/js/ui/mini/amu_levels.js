// 「阿木回来了」的四关。每关一个对象：排好声音、判定、画自己的画面；走带、输入、暂停、结果页在 amu.js。
// 约定：t=走带时间（耳朵听到的歌曲时间）；vt=t-lag，她该打的时候音符正好到线。c={game,deck,st(街),pops,shift}
import { clamp } from '../dom.js'
import { COL, CREAM, GOLD, INK, disc, drawPads, sheet, text } from './amu_kit.js'
import { E_BAR, S16, CYC, Judge, LANE, PERFECT, echoPlan, polyPlan, songPlan, loopHits, amuFill } from './amu_core.js'

const TAU = Math.PI * 2, ease = x => { x = clamp(x); return x * x * (3 - 2 * x) }, pct = s => Math.round(s.acc * 100)
/** 下半屏压暗，鼓和字才看得清 */
export function veil(g, L, live, k = 1, from = .06) { const { W, H } = L, v = g.createLinearGradient(0, H * from, 0, H); v.addColorStop(0, 'rgba(10,12,24,0)'); v.addColorStop(.45, `rgba(10,12,24,${(live ? .5 : .3) * k})`); v.addColorStop(1, `rgba(10,12,24,${.9 * k})`); g.fillStyle = v; g.fillRect(0, 0, W, H) }
const judged = (c, r, x, y) => { if (r.kind === 'hit') c.pops.hit(x, y, r); else if (r.kind === 'extra' && r.near) c.pops.add(x, y, r.near < 0 ? '早了' : '晚了', '#c9c2b2') }

// ───────────────────────── 一：他打一句，你还一句 ─────────────────────────
export function echo(c) {
  const P = echoPlan(), J = new Judge(P.notes, { shift: c.shift, wrongOk: true }), cues = []; let flash = 0, ci = 0, okN = 0, seen = -1, her = 0
  for (let b = 0; b < P.bars; b++) for (let i = 0; i < 8; i++) { cues.push({ t: b * E_BAR + i * S16 * 2, v: i % 2 ? 'sh2' : 'sh' }); if (i % 2 === 0) cues.push({ t: b * E_BAR + i * S16 * 2, v: i % 4 ? 'tock' : 'tick', vol: i ? .7 : 1 }) }
  // 头一小节之前和每次对比完，用两下木头把下一句领出来
  for (const p of P.P) for (const k of [2, 3]) cues.push({ t: p.call - E_BAR + k * S16 * 4, v: 'tock', vol: 1.5 })
  for (const n of P.calls) cues.push({ t: n.t, v: n.lane, pan: -.25, far: .22, vol: .95 })
  c.deck.add(cues); const calls = [...P.calls].sort((a, b) => a.t - b.t), HALF = S16 * 2, of = t => P.P.findIndex(p => t < p.end - HALF)   // 弱起的那句会抢在小节线前面：换人的界线提前半拍
  const turnOf = p => [p.from, p.show + .1]
  const row = k => { const p = P.P[k], N = J.notes.filter(n => n.k === k), ex = J.extra.filter(e => e.t > p.turn - HALF - .1 && e.t < p.show + .12); return { p, N, ex } }
  const clean = k => { const { N, ex } = row(k); return N.every(n => n.st === 1 || n.st === 2) && !ex.length }
  return {
    id: 'echo', J, end: P.end, voice: l => l, plan: P,
    say: [[.2, 4.6, '听完，原样还我。', '错了不停，下一句接着来。']],
    press(lane, raw) {
      const t = raw - J.lag, k = of(t), p = P.P[k]; her = 1; if (!p) return; const [a, b] = turnOf(p); if (t < a || t > b) return   // 他打的时候跟着敲：不算
      J.press(lane, raw)
    },
    tick(t, fr) {
      while (ci < calls.length && calls[ci].t <= t) { if (t - calls[ci].t < .2) { flash = 1; c.st?.amu() } ci++ }
      J.sweep(t); flash *= .87 ** fr; her *= .87 ** fr; const s = P.P.findIndex(p => t - J.lag >= p.show && t - J.lag < p.end); if (s > seen) { seen = s; if (clean(s)) { okN++; c.st?.cheer(.5) } }
    },
    k: t => clamp(t / P.end) * .55 + J.stat().acc * .5 * clamp(t / 20),
    hush: () => 0,
    draw(g, L, t, fr, art, fl) {
      const vt = t - J.lag, k = of(vt), p = P.P[k], two = c.st?.pair(); veil(g, L, c.st, 1, two ? .4 : .06)
      const mine = p && vt >= p.go && vt < p.show, show = P.P.find(q => vt >= q.show && vt < q.end - HALF * (P.P[q.k + 1]?.notes[0].g < 0 ? 1.2 : 0)), { W, H, mid } = L
      drawPads(g, L, art, fl, mine ? 1 : .62)
      if (!p && !show) return
      if (vt > P.P[0].call - HALF) text(g, `第 ${(show || p).k + 1} 句　共 ${P.P.length} 句`, L.tall ? W * .617 : W / 2, 32 + (L.sy || 0), 17, { a: .9 })
      if (show) return this.card(g, L, show.k, clamp((vt - show.show) * 7))
      // 两盏灯：谁的回合谁亮。他打的时候只有一圈波纹，三种声音长得一模一样
      if (two) return this.duel(g, L, two, vt > p.call - HALF ? mine ? 1 : 0 : -1)
      const R = L.tall ? Math.min(W * .17, H * .1) : H * .17, dx = L.tall ? W * .24 : R * 1.7, y = mid.y - (L.tall ? H * .04 : 0)
      for (const s of [0, 1]) {
        const x = W / 2 + (s ? dx : -dx), on = s ? mine : !mine && vt > p.call - HALF, f = s ? her * (mine ? 1 : .3) : flash; const q = g.createRadialGradient(x, y, 0, x, y, R * 1.9); q.addColorStop(0, `rgba(255,190,96,${(on ? .42 : .06) + f * .25})`); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(x - R * 2, y - R * 2, R * 4, R * 4)
        g.beginPath(); g.arc(x, y, R * (1 + f * .05), 0, 7); g.fillStyle = on ? '#f6e4bd' : 'rgba(44,42,54,.9)'; g.fill(); g.lineWidth = 3; g.strokeStyle = on ? INK : 'rgba(243,236,220,.35)'; g.stroke()
        if (!s && f > .03) for (const m of [0, .35]) { const z = clamp(1 - f + m); g.strokeStyle = `rgba(255,224,160,${f * .8 * (1 - m)})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * (1.04 + z * .6), 0, 7); g.stroke() }
        g.fillStyle = on ? INK : 'rgba(243,236,220,.55)'; g.font = `700 ${R * .54}px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s ? '你' : '阿木', x, y + 1)
      }
      if (vt > p.call - HALF) text(g, mine ? '还给他' : '听', W / 2, y + R * 1.95, L.tall ? 34 : 28, { c: mine ? GOLD : CREAM })
    },
    /** 镜头里两个真人：轮到谁，谁身上有光；鼓上起波纹。on：0 他 1 你 -1 都没到 */
    duel(g, L, two, on) {
      const { W, H } = L; two.forEach((q, s) => {
        const act = s === on, f = s ? her * (act ? 1 : .3) : flash, r = Math.abs(q.foot.y - q.head.y) * .62, cx = q.drum.x, cy = (q.head.y + q.foot.y) / 2
        if (act || f > .05) { const b = g.createRadialGradient(cx, cy, 0, cx, cy, r * 1.5); b.addColorStop(0, `rgba(255,196,104,${(act ? .26 : 0) + f * .2})`); b.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = b; g.beginPath(); g.arc(cx, cy, r * 1.5, 0, 7); g.fill() }
        if (f > .03) for (const m of [0, .4]) { g.strokeStyle = `rgba(255,232,180,${f * (1 - m)})`; g.lineWidth = 3.5; g.beginPath(); g.ellipse(q.drum.x, q.drum.y, r * (.34 + (1 - f + m) * .4), r * (.34 + (1 - f + m) * .4) * .6, 0, 0, 7); g.stroke() }
        const y = q.head.y - 24, w = s ? 46 : 64; g.fillStyle = act ? '#f6e4bd' : 'rgba(24,26,42,.82)'; g.fillRect(cx - w / 2, y - 16, w, 32); g.lineWidth = 2; g.strokeStyle = act ? INK : 'rgba(243,236,220,.4)'; g.strokeRect(cx - w / 2, y - 16, w, 32); g.fillStyle = act ? INK : 'rgba(243,236,220,.75)'; g.font = '700 19px WenKai,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s ? '你' : '阿木', cx, y + 1)
      })
      if (on >= 0) text(g, on ? '还给他' : '听', W / 2, L.tall ? H * .605 : H * .62, L.tall ? 36 : 28, { c: on ? GOLD : CREAM })
    },
    /** 对比：上面是他的，下面是她的。横着错开的就是早晚，放大了一倍才看得出 */
    card(g, L, k, a) {
      const { p, N, ex } = row(k), { W, H } = L, w = Math.min(W - 20, 560), rowH = L.tall ? Math.min(126, H * .165) : Math.min(100, H * .23), h = rowH * p.bars + 52, x0 = (W - w) / 2, y0 = L.tall ? Math.max(L.top + 14, H * .4 - h / 2) : L.top + 12, side = 52, off0 = Math.min(0, p.notes[0].g), sw = (w - side - 24) / (16.4 - off0), r = Math.min(sw * .6, 14)
      g.save(); g.translate(0, (1 - a) * 14); sheet(g, x0, y0, w, h, a); g.globalAlpha = a
      for (let b = 0; b < p.bars; b++) {
        const y1 = y0 + 14 + rowH * b + rowH * .27, y2 = y1 + rowH * .4, X = s => x0 + side + sw * (s + .8 - off0)
        for (let i = 0; i <= 4; i++) { g.strokeStyle = `rgba(28,26,26,${i % 4 ? .16 : .4})`; g.lineWidth = i % 4 ? 1 : 1.5; g.beginPath(); g.moveTo(X(i * 4 - (i ? .5 : .5)), y1 - rowH * .2); g.lineTo(X(i * 4 - .5), y2 + rowH * .2); g.stroke() }
        g.fillStyle = INK; g.font = `700 17px WenKai,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('他', x0 + 24, y1); g.fillText('你', x0 + 24, y2)
        const mineBar = n => n.g < 0 ? b === 0 : (n.g / 16 | 0) === b
        for (const n of N.filter(mineBar)) {
          const s = n.g - b * 16, x = X(s); disc(g, x, y1, r, n.lane, LANE[n.lane], { a })
          if (n.st > 0) { const o = clamp(n.je / S16 * 2, -.62, .62), x2 = X(s + o); disc(g, x2, y2, r, n.got, LANE[n.got], { a }); g.globalAlpha = a; if (n.st === 3) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x2 - r, y2 + r); g.lineTo(x2 + r, y2 - r); g.stroke() } else if (n.st === 1) { g.fillStyle = n.je < 0 ? '#a83424' : '#1f3a5f'; g.font = '700 14px WenKai,serif'; g.fillText(n.je < 0 ? '早' : '晚', x2, y2 + r + 9) } } else if (n.te !== undefined) { const x2 = X(s + clamp(n.te / S16 * 2, -.9, .9)); disc(g, x2, y2, r, n.lane, LANE[n.lane], { a: a * .4 }); g.globalAlpha = a; g.fillStyle = INK; g.font = '700 14px WenKai,serif'; g.fillText(n.te < 0 ? '太早' : '太晚', x2, y2 + r + 9) } else disc(g, x, y2, r * .9, 0, '', { hollow: true, a })
          g.globalAlpha = a
        }
        for (const e of ex) { const s = (e.t - p.turn) / S16 - b * 16; if (s < (b ? -.5 : -2.6) || s >= 15.5) continue; const x = X(s); g.fillStyle = 'rgba(28,26,26,.6)'; g.fillRect(x - 2, y2 - r * .8, 4, r * 1.6) }
      }
      const hit = N.filter(n => n.st === 1 || n.st === 2).length, wr = N.filter(n => n.st === 3).length, ms = N.length - hit - wr, dead = N.every(n => n.st === 2) && !ex.length, line = dead ? '一下不差' : hit === N.length && !ex.length ? '都接住了' : [`${N.length} 下对了 ${hit} 下`, wr && `打错鼓 ${wr}`, ms && `漏 ${ms}`, ex.length && `多打 ${ex.length}`].filter(Boolean).join('　')
      g.fillStyle = hit === N.length && !ex.length ? '#a83424' : INK; g.font = `700 ${W < 380 ? 16 : 18}px WenKai,serif`; g.textAlign = 'center'; g.fillText(line, W / 2, y0 + h - 23); g.restore(); g.globalAlpha = 1
    },
    back(t) { const p = P.P.find(p => t < p.end) || P.P[P.P.length - 1]; if (t >= p.show) return p.show; J.reset(p.turn - HALF - .1, p.show + .13); const f = Math.max(0, p.call - E_BAR / 2); ci = calls.findIndex(n => n.t >= f); return f },
    result() { return { ...J.stat(), note: `十句里有 ${P.P.filter((p, k) => clean(k)).length} 句全接住了` } },
  }
}

// ───────────────────────── 二：各打各的 ─────────────────────────
const CN = '零一二三四五'
export function poly(c) {
  const P = polyPlan(), J = new Judge(P.notes, { shift: c.shift, any: true }), cues = []; let hi = 0, f0 = 0, f1 = 0, late = 0
  for (const n of P.his) cues.push({ t: n.t, v: 'his', pan: -.3, vol: n.i ? .82 : 1 }); for (const n of P.ghost) cues.push({ t: n.t, v: 'her', pan: .3, vol: .5, far: .3 })
  for (const s of P.S) { cues.push({ t: s.t0, v: 'ling' }); for (let i = 0; i < 4; i++) cues.push({ t: s.t0 - CYC + i * CYC / 4, v: 'tock', vol: 1.1 }) }   // 每段开头四下木头数出一圈有多长
  c.deck.add(cues); const secOf = t => P.S.find(s => t < s.end + CYC * .5) || P.S[P.S.length - 1]
  const soft = t => P.S[4].cyc.some(q => q.soft && t > q.t - .1 && t < q.t + CYC - .1)
  return {
    id: 'poly', J, end: P.end, voice: () => 'her', names: ['哒', '哒', '哒'], plan: P, say: [],
    press(lane, raw) { const t = raw - J.lag, s = secOf(t); f1 = 1; if (t < s.play - .12 || t > s.end + .12) return; const r = J.press(1, raw); if (r.kind === 'extra' && soft(t)) { if (r.ex) J.extra.pop(); return } const { mid } = this.L; if (r.kind === 'hit') late = late * .7 + r.err * .3; judged(c, r, mid.x, mid.y - mid.r * .02) },
    tick(t, fr) { while (hi < P.his.length && P.his[hi].t <= t) { const s = P.S[P.his[hi].k]; if (t - P.his[hi].t < .2 && (t < (s.dark ?? s.play))) { f0 = 1; c.st?.amu() } hi++ } J.sweep(t); f0 *= .88 ** fr; f1 *= .88 ** fr },
    k: t => clamp(t / P.end) * .4 + J.stat().acc * .6 * clamp(t / 25), hush: () => 0,
    draw(g, L, t, fr, art, fl) {
      this.L = L; const vt = t - J.lag, s = secOf(vt), { W, H, mid } = L, { x, y, r } = mid; veil(g, L, c.st); const any = Math.max(...fl); drawPads(g, L, art, fl, vt >= s.play - CYC * .3 ? 1 : .6)
      const aid = s.dark ? clamp((vt - s.t0 + .5) * 2) * (1 - ease((vt - s.dark) / (CYC * .8))) : 0, ph = ((vt - s.t0) / CYC % 1 + 1) % 1, r2 = r * .56, A = u => u * TAU - Math.PI / 2
      // 底盘一直在；点和针会淡掉
      g.fillStyle = 'rgba(14,17,32,.55)'; g.beginPath(); g.arc(x, y, r * 1.13, 0, 7); g.fill(); g.strokeStyle = `rgba(243,236,220,${.16 + .14 * aid})`; g.lineWidth = 2; for (const q of [r, r2]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke() }
      if (f1 > .02) { g.strokeStyle = `rgba(255,208,112,${f1})`; g.lineWidth = 3 + 5 * f1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke() }
      if (aid > .01) {
        g.globalAlpha = aid; const go = vt > s.t0 - .02, ang = A(ph)
        g.strokeStyle = 'rgba(243,236,220,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r); g.stroke()
        for (const [n, q, col, sz] of [[s.her, r, COL[2], .085], [s.his, r2, COL[0], .085]]) for (let i = 0; i < n; i++) { const d = go ? ((ph - i / n) % 1 + 1) % 1 : 1, hot = Math.exp(-d * CYC * 6), px = x + Math.cos(A(i / n)) * q, py = y + Math.sin(A(i / n)) * q; if (hot > .05) { g.fillStyle = `rgba(255,220,150,${hot * .5})`; g.beginPath(); g.arc(px, py, r * (sz + .12 * hot), 0, 7); g.fill() } g.fillStyle = col; g.beginPath(); g.arc(px, py, r * (sz + .045 * hot), 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke() }
        for (const [q, col] of [[r, GOLD], [r2, '#ff9a80']]) { g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(ang) * q, y + Math.sin(ang) * q, r * .05, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke() }
        g.globalAlpha = 1
      }
      const big = L.tall ? 25 : 21, yT = y - r * 1.13 - (L.tall ? 40 : 14)
      if (vt < s.end + .2) {
        if (s.seg) { text(g, '他三你四，他四你三', W / 2, yT, big, { c: GOLD }); if (vt < s.play + CYC * 2) text(g, '他换，不打招呼。', W / 2, yT + big * 1.35, 18) } else { text(g, `他${CN[s.his]}　你${CN[s.her]}`, W / 2, yT, big + 5, { c: GOLD }); if (vt > s.t0 - CYC && vt < s.play - CYC * .1) text(g, s.k === 2 ? '换边。先听一圈' : '先听', W / 2, yT + big * 1.35, 18) }
        if (vt > s.play - CYC * .12 && vt < s.play + CYC * .6 && !s.seg) text(g, '进', x, y, r * .5, { c: GOLD, a: 1 - ease((vt - s.play) / (CYC * .6)) })
        if (s.dark && vt > s.dark + CYC * .5 && vt < s.dark + CYC * 2) text(g, '剩下的，靠耳朵', x, y + r * .3, 18, { a: .9 * (1 - ease((vt - s.dark - CYC * 1.4) / CYC)) })
      }
      // 五段的进度，和每段打得怎么样
      const w = L.tall ? Math.min(W * .15, 84) : 38; P.S.forEach((q, i) => { const px = L.tall ? W / 2 + (i - 2) * (w + 8) : 34 + i * (w + 8), py = L.tall ? y + r * 1.13 + 24 : 58; g.fillStyle = 'rgba(243,236,220,.16)'; g.fillRect(px - w / 2, py, w, 5); g.fillStyle = i === s.k ? GOLD : COL[2]; g.fillRect(px - w / 2, py, w * clamp((vt - q.play) / (q.end - q.play)), 5); text(g, i < 4 ? q.id : '换', px, py + 18, 15, { a: i === s.k ? 1 : .55 }) })
    },
    back(t) { const s = secOf(t), f = Math.max(s.t0 - CYC, t < s.play ? s.t0 - CYC : Math.max(s.t0, (Math.floor(t / CYC) - 1) * CYC)); J.mute = t - J.lag; J.redo(J.mute - .6); hi = P.his.findIndex(n => n.t >= f); return Math.max(0, f) },
    result() { return { ...J.stat(), chips: P.S.map((s, k) => [s.name, pct(J.stat(n => n.k === k || n.k === undefined && n.t > s.play - .2 && n.t < s.end + .2))]) } },
  }
}

// ───────────────────────── 三、四：夜市、起风 ─────────────────────────
export function song(c, id, data) {
  const LEAD = id === 'wind' ? 1.35 : 1.5, P = songPlan(data, LEAD), J = new Judge(P.notes, { shift: c.shift }), so = P.solo, fills = P.big.map(() => 0), tries = P.big.map(() => null); let rec = [], over = [], filled = 0, li = -1, ly = '', la = 0, part = -1, hush = 0, wake = 0, bar = -1, fake = false
  const len = so ? so.rec[1] - so.rec[0] : 1, firsts = r => J.notes.filter(n => n.after === r && n.first), lineAt = (t, k) => P.lines.filter(l => l.bar && l.t <= t).length, dn = P.parts.map(p => /副歌/.test(p.name))
  /** 现在是不是在大空里（她还没打进来） */
  const inBig = t => P.big.find(r => t > r.t + .02 && t < r.back + .16 && !firsts(r).some(n => n.st > 0))
  const inSolo = t => so && t > so.rec[0] - .12 && t < so.loop[1] - .1
  const drumIn = t => { const p = Math.max(0, t - so.rec[0]); return { p, k: p / len } }
  return {
    id, J, end: P.end, voice: l => l, plan: P, say: [[.2, 3.6, ...(id === 'night' ? ['跟着我走。中间那段，随你打。', ''] : ['拍子会变。最后那段空，自己数。', ''])]],
    get rec() { return rec }, get filled() { return filled }, hidden: n => n.show === Infinity,
    press(lane, raw, L) {
      const t = raw - J.lag
      if (inSolo(t) && !J.notes.some(n => !n.st && n.lane === lane && Math.abs(n.t - t) < .09)) {
        c.st?.boom(); const { p } = drumIn(t)
        if (p < len) { if (fake) { fake = false; c.deck.drop(q => q.fill) } const h = { p, lane, k: 1 }; rec.push(h); c.deck.add(loopHits(so, [h]).map(q => ({ t: q.t, v: lane, vol: .8, far: .42, pan: .2 }))) } else over.push({ p: p % len, lane, k: 1, t })
        return
      }
      const r = P.big.findIndex(r => t > r.t + .12 && t < r.back - .16); if (r >= 0) { if (t > J.mute) { const e = t - P.big[r].back; if (e > -.8) tries[r] = e; filled++; fills[r]++; J.extra.push({ t, lane }) } c.pops.add(L.W / 2, L.line - L.R * 2.4, '……', '#c9c2b2'); return }
      const q = J.press(lane, raw), x = L.x[lane], y = L.line + L.R * .5; judged(c, q, x, y); if (q.kind === 'hit' && q.note.first) { wake = 1; c.st?.boom(); c.st?.cheer(.7); c.pops.add(L.W / 2, L.line + L.R + 20, '进来了', GOLD) }
    },
    tick(t, fr) {
      J.sweep(t); const vt = t - J.lag, b = inBig(vt); hush = b ? Math.min(1, hush + .09 * fr) : hush * .8 ** fr; wake *= .96 ** fr; if (!!b !== this.held) { this.held = !!b; c.st?.hold(this.held) }
      while (P.lyrics[li + 1] && vt >= P.lyrics[li + 1].t) { ly = P.lyrics[++li].text; la = 0 } la = Math.min(1, la + .06 * fr)
      if (so && !rec.length && !fake && t > so.rec[1] - .45 && t < so.rec[1]) { fake = true; c.deck.add(loopHits(so, amuFill(so)).map(q => ({ t: q.t, v: q.lane, vol: .7, far: .42, pan: -.3, fill: 1 }))) }
      const pi = P.parts.findLastIndex(p => vt >= p.t); if (pi !== part) { part = pi; if (dn[pi]) c.st?.cheer(.6) }
      const n = lineAt(vt); if (n !== bar) { bar = n; if (inSolo(vt) && vt > so.loop[0] - .1) c.st?.cheer(.35); else if (dn[part] && n % 2 === 0 && !b) c.st?.cheer(.18) }
    },
    k(t) { const p = clamp(t / P.end), a = J.stat(n => n.t < t).acc; return clamp((p * .5 + .15) * (.35 + a * .75) + (dn[part] ? .22 : 0) + (inSolo(t) ? .4 : 0)) }, hush: () => hush,
    draw(g, L, t, fr, art, fl) {
      const vt = t - J.lag, { W, H, R, top, line } = L, Y = q => line - (line - top) * (q - vt) / LEAD, b = inBig(vt), dark = 1 - hush * .72; veil(g, L, c.st)
      if (L.tall) { g.fillStyle = 'rgba(10,12,26,.34)'; g.fillRect(L.x[0] - R * 1.25, top, L.x[1] - L.x[0] + R * 2.5, line - top) } else { g.fillStyle = 'rgba(10,12,26,.42)'; g.fillRect(L.x[0] - R * 1.3, top, L.x[1] - L.x[0] + R * 2.6, line - top) }
      const sa = so ? clamp((vt - so.rec[0] + .5) * 2) * clamp((so.loop[1] - LEAD * .7 - vt) * 2) : 0
      // 小节线、拍线
      for (const l of P.lines) { if (l.t > vt + LEAD) break; if (l.t < vt - .02 || vt < l.show || sa > .5) continue; const y = Y(l.t); g.strokeStyle = `rgba(243,236,220,${l.bar ? .55 : l.mid ? .26 : .1})`; g.lineWidth = l.bar ? 2.5 : 1; g.beginPath(); g.moveTo(L.x[0] - R * 1.25, y); g.lineTo(L.x[1] + R * 1.25, y); g.stroke(); if (l.num) text(g, `${l.num} 拍`, L.x[1] + R * 1.1, y - 11, 15, { c: GOLD, align: 'right' }) }
      for (const i of [0, 1, 2]) { const x = L.x[i], r = i === 2 ? R * .84 : R, f = fl[i]; g.strokeStyle = `rgba(243,236,220,${(.13 + f * .35) * dark})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, top); g.lineTo(x, line - r); g.stroke(); g.globalAlpha = dark; g.fillStyle = ['rgba(150,46,32,.72)', 'rgba(31,58,95,.8)', 'rgba(150,104,24,.72)'][i]; g.beginPath(); g.arc(x, line, r * (1 + f * .1), 0, 7); g.fill(); g.lineWidth = 3 + f * 3; g.strokeStyle = f > .3 ? GOLD : CREAM; g.stroke(); g.globalAlpha = 1 }
      // 大空有几拍，写在它前面（跟谱上的休止一样），一进去就没了：里面全靠自己数
      for (const r of P.big) if (r.beats && vt < r.t && r.t < vt + LEAD) text(g, `空 ${r.beats} 拍`, W / 2, Y(r.t) - R * .8, L.tall ? 24 : 20, { c: GOLD, a: clamp((r.t - vt) * 6) })
      drawPads(g, L, art, fl, 1 - hush * .45)
      for (let i = J.notes.length - 1; i >= 0; i--) {
        const n = J.notes[i]; if (n.t > vt + LEAD || n.t < vt - .35 || n.st > 0 || n.first && n.st !== -1 || vt < n.show && n.st !== -1) continue
        const y = Y(n.t), s = art.slip[n.lane], x = L.x[n.lane], a = n.st < 0 ? .22 : clamp((vt - (n.show === Infinity ? n.t : n.show)) * 9)
        if (n.duo !== undefined && n.lane < n.duo && n.st === 0) { g.globalAlpha = a; g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(L.x[n.duo], y); g.stroke() }
        g.globalAlpha = a; g.drawImage(s.c, x - s.w / 2, y - s.h / 2, s.w, s.h); g.globalAlpha = 1
      }
      if (sa > .01) this.ring(g, L, vt, sa, fr)
      if (hush > .02) { g.fillStyle = `rgba(4,6,14,${hush * .42})`; g.fillRect(0, 0, W, H) }
      if (wake > .05) { const q = g.createRadialGradient(W / 2, line, 0, W / 2, line, W * .8); q.addColorStop(0, `rgba(255,214,140,${wake * .4})`); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H) }
      if (ly) text(g, ly, W / 2, top - (L.tall ? 24 : 16), L.tall ? Math.min(23, W * .058) : 20, { a: la * dark, c: '#f6ead0' })
      if (J.combo > 7 && !b && sa < .1 && wake < .15) text(g, `连 ${J.combo}`, L.tall ? W / 2 : 16, L.tall ? line + R + 17 : 62, 17, { a: .8, align: L.tall ? 'center' : 'left' })
    },
    /** 玩花：录的时候一圈点跟着她长出来；放的时候针扫过去，点一个个亮，她新打的在外圈 */
    ring(g, L, vt, a, fr) {
      const { x } = L.mid, y = (L.top + L.line - L.R) / 2, r = Math.min(L.mid.r * .92, (L.line - L.R - L.top) / 2 / 1.22), p = (vt - so.rec[0]) / len, rc = p < 1, ph = ((p % 1) + 1) % 1, A = u => u * TAU - Math.PI / 2; g.globalAlpha = a
      g.fillStyle = 'rgba(12,14,28,.74)'; g.beginPath(); g.arc(x, y, r * 1.24, 0, 7); g.fill(); g.strokeStyle = 'rgba(243,236,220,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke()
      const B = so.bars || 4; for (let i = 0; i < B * 4; i++) { const q = A(i / B / 4), k = i % 4 ? .035 : .1; g.strokeStyle = `rgba(243,236,220,${i % 4 ? .3 : .75})`; g.lineWidth = i % 4 ? 1.5 : 3; g.beginPath(); g.moveTo(x + Math.cos(q) * r * (1 - k), y + Math.sin(q) * r * (1 - k)); g.lineTo(x + Math.cos(q) * r * (1 + k), y + Math.sin(q) * r * (1 + k)); g.stroke() }
      if (p >= 0) { g.strokeStyle = rc ? '#ff9a80' : GOLD; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, A(0), A(Math.max(.0001, ph))); g.stroke(); const q = A(ph); g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(q) * r * .5, y + Math.sin(q) * r * .5); g.lineTo(x + Math.cos(q) * r * 1.16, y + Math.sin(q) * r * 1.16); g.stroke() }
      const dot = (h, q, sz) => { let d = ((ph - h.p / len) % 1 + 1) % 1; const hot = (rc && q === r) || q !== r ? h.k = (h.k ?? 1) * .93 ** fr : Math.exp(-d * len * 5), an = A(h.p / len), px = x + Math.cos(an) * q, py = y + Math.sin(an) * q; if (hot > .05) { g.fillStyle = `rgba(255,224,160,${hot * .55})`; g.beginPath(); g.arc(px, py, sz * (1 + hot * 1.6), 0, 7); g.fill() } g.fillStyle = COL[h.lane]; g.beginPath(); g.arc(px, py, sz * (1 + hot * .4), 0, 7); g.fill(); g.strokeStyle = CREAM; g.lineWidth = 1.2; g.stroke() }
      for (const h of rec.length ? rec : rc ? [] : amuFill(so)) dot(h, r, L.tall ? 7 : 6); over = over.filter(h => vt - h.t < len * .97); for (const h of over) dot(h, r * 1.13, L.tall ? 5 : 4.5); g.globalAlpha = 1
      const left = Math.ceil((1 - p) * B); text(g, p < 0 ? '到你了' : rc ? '随便打' : rec.length ? '这是你刚打的' : '那我先垫着', x, y - r * .12, r > 110 ? 26 : 22, { a, c: rc ? '#ffb09c' : GOLD }); text(g, p < 0 ? '' : rc ? left > 1 ? `还有 ${left} 小节` : '最后一小节' : '在上面再打一层', x, y + r * .16, 17, { a: a * .9 })
    },
    back(t) {
      const vt = t - J.lag; J.mute = vt; J.redo(vt - .6); const r = P.big.find(r => vt > r.t - .3 && vt < r.back + .2); let f = Math.max(0, t - 2); if (r) { f = Math.max(0, r.t - 2.4); for (const n of firsts(r)) n.st = 0; tries[P.big.indexOf(r)] = null }
      if (so && t > so.rec[0] - .1 && t < so.rec[1]) { f = so.rec[0] - 2.4; rec = []; fake = false; c.deck.drop(q => q.far) } while (li >= 0 && P.lyrics[li].t > f) li--; ly = P.lyrics[li]?.text || ''; return f
    },
    result() {
      const s = J.stat(), rests = P.big.map((r, i) => { const n = firsts(r).filter(n => n.st > 0).sort((a, b) => Math.abs(a.err) - Math.abs(b.err))[0]; return { err: n ? n.err : null, near: n ? null : tries[i] ?? firsts(r).find(n => n.te !== undefined)?.te ?? null, filled: fills[i] } })
      const chips = P.parts.map((p, i) => [p.name.replace(/[：（(].*$|\s.*$/, ''), J.stat(n => n.t >= p.t - .1 && n.t < (P.parts[i + 1]?.t ?? P.end) - .1)]).filter(x => x[1].total > 3).map(([n, q], i, a) => { const k = a.slice(0, i).filter(x => x[0] === n).length; return [n + (k ? ' ' + '一二三四五六'[k] : ''), pct(q)] })
      return { ...s, rests, filled, chips, solo: so ? rec.length : undefined }
    },
  }
}
