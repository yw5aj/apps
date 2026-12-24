// 两座迷宫的谜题验证：node tools/maze/verify.mjs
// 穷举所有状态：每个状态都能走到终点（=不可能锁死）、没有别的捷径、最短要几步。
import { WIND_ROOMS, leaveRoom, blowTo, misprinted, DIRS, OPP, OPS, DOORS, YARDS, layerFor } from '../../site/js/maps/_maze_logic.js'
let bad = 0; const ok = (c, t) => { console.log((c ? '  ✓ ' : '  ✗ ') + t); if (!c) bad++ }

console.log('循环巷')
for (const [id, R] of Object.entries(WIND_ROOMS)) {
  const good = Object.keys(DIRS).filter(d => leaveRoom(id, d).ok)
  ok(good.length === 1 && good[0] === R.from, `${id} 只有一条活路：${good}`)
  const [bx, bz] = blowTo(R.from), [dx, dz] = DIRS[good[0]]; ok(bx === -dx && bz === -dz || (bx + dx === 0 && bz + dz === 0), `${id} 活路正对着风`)
  ok(!R.fake || !R.fake.includes(R.from), `${id} 假风不会碰巧指对`)
  for (const d of Object.keys(DIRS)) if (d !== R.from) { const r = leaveRoom(id, d); if (r.to !== id || r.enter !== OPP[d]) ok(false, `${id}.${d} 绕不回来`) }
  ok(Object.keys(DIRS).filter(d => !misprinted(id, d)).join() === R.from, `${id} 只有活路的灯笼没错版`)
}
{ let r = 'b1', n = 0; while (r !== 'end' && n++ < 20) r = r === 'rest' ? 'c1' : leaveRoom(r, WIND_ROOMS[r].from).to; ok(r === 'end', `从头走到底：${n} 间`)
  ok(new Set(Object.values(WIND_ROOMS).map(q => q.from)).size === 4, '四个方向都当过一次活路（背不出规律）') }

console.log('染布阵')
// 状态 = 所在院子 + 布 + 开了哪些门 + 三层帘贴到哪
const start = { at: 'y0', c: { v: 0, wet: false, p: null }, open: [], done: {} }
const key = s => [s.at, s.c.v, +s.c.wet, s.c.p, s.open.slice().sort(), JSON.stringify(s.done)].join('|')
const back = {}; for (const y in YARDS) for (const d in YARDS[y].doors) back[YARDS[y].doors[d]] = [y, d]
function moves(s) {
  const o = [], Y = YARDS[s.at]
  for (const t of Y?.tools || []) { o.push([t, { ...s, c: OPS[t](s.c) }]); if (t === 'tie') o.push(['cut', { ...s, c: OPS.cut(s.c) }]) }
  for (const d in Y?.doors || {}) {
    if (s.open.includes(d)) { o.push(['go ' + d, { ...s, at: Y.doors[d] }]); continue }
    for (const who of ['zhouyi', 'xiaoman', 'ayun']) { const i = layerFor(d, who, s.c, s.done[d]); if (i < 0) continue; const done = { ...(s.done[d] || {}), [i]: who }, full = Object.keys(done).length === DOORS[d].need.length; o.push([`${who}→${d}#${i}`, { ...s, done: full ? s.done : { ...s.done, [d]: done }, open: full ? [...s.open, d] : s.open }]) }
  }
  for (const d in s.done) o.push(['揭下来 ' + d, { ...s, done: {} }])      // 多层门：贴错了能全揭下来
  if (back[s.at]) o.push(['back', { ...s, at: back[s.at][0] }])
  return o
}
const seen = new Map([[key(start), { s: start, from: null, how: '' }]]), q = [start], rev = new Map(); let goal = null
for (let i = 0; i < q.length; i++) { const s = q[i], k = key(s); if (s.at === 'boss') { goal ??= k; continue } for (const [how, n] of moves(s)) { const nk = key(n); (rev.get(nk) || rev.set(nk, []).get(nk)).push(k); if (!seen.has(nk)) { seen.set(nk, { s: n, from: k, how }); q.push(n) } } }
ok(!!goal, `能走通（共 ${seen.size} 个可达状态）`)
const path = []; for (let k = goal; k; k = seen.get(k).from) path.unshift(seen.get(k).how); console.log('    最短解：' + path.filter(Boolean).join('  '))
const live = new Set([...seen.keys()].filter(k => seen.get(k).s.at === 'boss')), w = [...live]; while (w.length) for (const p of rev.get(w.pop()) || []) if (!live.has(p)) { live.add(p); w.push(p) }
ok(live.size === seen.size, `没有死局：${live.size}/${seen.size} 个状态都能到终点`)
// 每扇门：开它之前，光靠蛮力（不懂新规则）过不去
const reach = (at, c, tools) => { const S = new Map([[JSON.stringify(c), c]]), a = [c]; while (a.length) { const x = a.pop(); for (const t of tools) { const n = OPS[t](x), k = JSON.stringify(n); if (!S.has(k)) { S.set(k, n); a.push(n) } } } return [...S.values()] }
const any = v => ({ v, wet: true, p: null })
ok(!reach('y2', any(2), ['dip', 'wash']).some(c => c.v === 5), '五道的门：只浸不晾开不了')
ok(!reach('y4', any(5), ['dip', 'wash', 'air']).some(c => c.v === 0), '素门：周逸怎么洗都开不了，只有阿云')
ok(!reach('y4', any(5), ['dip', 'tie', 'air']).some(c => c.v === 4 && c.p === 1), '花布门：不先洗淡再扎，开不了')
ok(!reach('y5', { v: 4, wet: true, p: 1 }, ['dip', 'wash', 'air']).some(c => c.v === 5 && c.p === 2), '三重帘：不重扎开不了')
ok(layerFor('df', 'xiaoman', any(1)) === 1 && layerFor('df', 'ayun', any(1)) === 0 && layerFor('df', 'xiaoman', any(1), { 1: 'xiaoman' }) === -1, '三重帘：一人一层')
console.log(bad ? `有 ${bad} 项不对` : '全部通过'); process.exit(bad ? 1 : 0)
