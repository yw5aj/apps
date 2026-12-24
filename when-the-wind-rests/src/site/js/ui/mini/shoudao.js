// 小游戏「收到」：群消息越弹越快，拇指永远在同一个地方。最后一条是妈妈。
// 设计要点：
//  · 只有一个按钮，位置永远不变 → 手形成惯性
//  · 前半段等玩家（学会），后半段不等人（赶）；到妈妈那条之前是一串连发，玩家正在猛点
//  · 妈妈那条不做任何提示。点下去的一瞬间，所有声音和别的消息一起消失
//  · 玩家真的忍住没点：五秒后，手自己点了
import { h, wait, hash } from '../dom.js'
import { S } from '../../state.js'

const FILL = ['老K-？', '老K-@周一', '运营Sunny-在吗', '数据阿哲-急', '老K-尽快', '测试大周-在？', '老K-今晚能给吗']
const FALLBACK = ['老K-明早十点对齐口径，看到回复', '运营Sunny-大促文案第9版，请过目', '老K-快了快了', '妈妈-吃饭了吗']
const COL = ['#4d6379', '#5b5876', '#4b6c6c', '#73604e', '#5f6b4c']

export default async function shoudao(game) {
  const ui = game.ui, A = game.audio
  // 消息池：编剧写在 @scene data_shoudao 里
  const sc = game.story.scenes.get('data_shoudao')
  let msgs = sc ? sc.ops.filter(o => o.t === 'say' || o.t === 'narr').map(o => ({ who: o.who || '系统', text: o.text })) : FALLBACK.map(split)
  const mom = msgs[msgs.length - 1]?.who === '妈妈' ? msgs.pop() : { who: '妈妈', text: '吃饭了吗' }
  // 后半段每条正经消息之间夹一条短催；最后五连发
  const seq = []; let f = 0
  msgs = msgs.filter(m => m.text)
  msgs.forEach((m, i) => { seq.push(m); if (i > msgs.length * .5) seq.push(split(FILL[f++ % FILL.length])) })
  seq.push(...['老K-@周一', '老K-？', '运营Sunny-在吗', '老K-人呢'].map(split), mom)

  const fl = h('div.fl'), badge = h('span.bdg'), go = h('button.go', '收到', badge), kL = h('span'), kR = h('span'), clock = h('span', '23:47')
  const el = h('div.mini.sdao', h('div.sdph', h('div.bar', h('div', clock, h('span', '电量 11%')), h('b', '再快一分钟·作战室（47）')), fl, h('div.ft', h('div.kpi', kL, kR), go)))
  const START = 200 - seq.length                                 // 妈妈正好是今天第 200 条
  let replied = 0, queue = [], times = [], over = false, wake = null, tapDown = false
  const kpi = () => { kL.replaceChildren('今日已回复 ', h('b', START + replied)); const a = times.slice(-6), t = a.length ? a.reduce((x, y) => x + y) / a.length / 1000 : 0; kR.replaceChildren(...(a.length ? ['平均响应 ', h('b', t.toFixed(1) + ' 秒')] : [''])); badge.textContent = queue.length; badge.style.display = queue.length > 1 ? '' : 'none'; go.classList.toggle('idle', !queue.length) }
  function trim() { while (fl.children.length > 26) fl.firstChild.remove() }
  function push(m) {
    const isMom = m === mom, e = h('div.m.un' + (isMom ? '.mom' : ''), h('div.av', { style: { '--c': COL[hash(m.who) % COL.length] } }, m.who.replace(/[【】]/g, '')[0]), h('small', m.who), h('div.bb', m.text))
    fl.append(e); trim(); queue.push({ m, e, at: performance.now() }); ui.snd('msg', { vol: .55, rate: isMom ? 1 : .96 + Math.random() * .08 }); kpi()
  }
  function reply() {
    if (over) return
    go.classList.add('dn'); setTimeout(() => go.classList.remove('dn'), 70)
    const q = queue.shift(); if (!q) { ui.snd('tick', { vol: .25 }); return }
    q.e.classList.remove('un'); times.push(performance.now() - q.at); replied++
    const me = h('div.me' + (q.m === mom ? '.momr' : ''), '收到'); fl.append(me); trim()
    if (q.m === mom) { over = true; finale(); return }
    ui.snd('send', { vol: .5, rate: 1 + Math.min(.5, replied * .014) }); kpi(); wake?.()
  }
  let resolveEnd; const ended = new Promise(r => { resolveEnd = r })
  async function finale() {
    // 就在这一下，全世界安静
    kpi(); A.stop(.05); A.ambience?.([]); el.classList.add('hush'); navigator.vibrate?.(18)
    await wait(ui.opts.fast ? 50 : 4600); resolveEnd()
  }
  const pop = game.ui.layer('mini', { repeat: false, key: k => { if (k === 'ok') reply() } })
  go.addEventListener('pointerdown', e => { e.preventDefault(); tapDown = true; reply() })
  kpi(); game.ui.root.append(el); await wait(ui.opts.fast ? 0 : 700)

  const n = seq.length
  for (let i = 0; i < n; i++) {
    push(seq[i])
    if (ui.opts.autoplay) { reply(); await wait(ui.opts.fast ? 4 : 120); continue }
    if (i === n - 1) break
    const t = i / (n - 1), gap = 1500 * Math.pow(1 - t, 1.35) + 200
    if (i < 6) {                                                 // 教学段：等他回了再来下一条；久了亮一下按钮
      const at = performance.now(); while (queue.length) { await Promise.race([new Promise(r => { wake = r }), wait(1600)]); if (queue.length && performance.now() - at > 1500) go.animate([{ filter: 'brightness(1.6)' }, { filter: 'none' }], 500) }
      await wait(gap * .5)
    } else await wait(gap)
    clock.textContent = '23:' + (47 + (t * 5 | 0))
    if (queue.length > 7) await Promise.race([new Promise(r => { wake = r }), wait(700)])   // 实在跟不上就等等，别淹死人
  }
  // 忍住了？还有积压先让他清；只剩妈妈时，五秒后手自己点
  let left = 0
  while (!over) { await wait(250); if (queue.length === 1) { left += 250; if (left >= 5000) reply() } else if (queue.length > 1) { left += 60; if (left > 5000) { reply(); left = 4700 } } }
  await ended
  S.flags.shoudao_avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length)
  pop(); el.classList.add('bye'); setTimeout(() => el.remove(), 650)
  return { score: 1 }
}
function split(s) { const i = s.lastIndexOf('-'); return { who: s.slice(0, i), text: s.slice(i + 1) } }
