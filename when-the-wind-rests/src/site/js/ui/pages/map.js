// 手绘大理地图：西边苍山十九峰，东边洱海像只耳朵
import { h, rng, svg } from '../dom.js'
import { S } from '../../state.js'
import { PLACES, placeOf, hereNow, canTravel, known, landing } from '../codex.js'

const INK = '#1c1a1a'
function mountain(x, y, w, hh, r, snow) {
  const p = (dx, dy) => `${(x + dx * w).toFixed(1)} ${(y - dy * hh).toFixed(1)}`, j = () => (r() - .5) * .1
  const L = `M${p(-.5, 0)}Q${p(-.3 + j(), .3)} ${p(-.2, .62 + j())}L${p(-.06 + j(), 1)}L${p(.05, .93)}L${p(.2 + j(), .55)}Q${p(.34, .24 + j())} ${p(.5, 0)}`
  let cuts = ''; for (let i = 0; i < 6; i++) { const a = .02 + r() * .3, b = .85 - i * .13; cuts += `M${p(a * .3 + .02, b)}L${p(a * .55 + .1, b - .16 - r() * .1)}` }
  return `<path d="${L}Z" fill="${snow ? '#dfe3dc' : '#8fa08a'}"/><path d="M${p(-.06, 1)}L${p(.05, .93)}L${p(.2, .55)}Q${p(.34, .24)} ${p(.5, 0)}L${p(.05, 0)}Q${p(.12, .5)} ${p(-.06, 1)}Z" fill="#4c6656"/>${snow ? `<path d="M${p(-.06, 1)}L${p(-.17, .7)}L${p(-.09, .76)}L${p(-.03, .64)}L${p(.05, .78)}L${p(.14, .68)}L${p(.05, .93)}Z" fill="#fbf8ee"/>` : ''}<path d="${L}" fill="none" stroke="${INK}" stroke-width=".62" stroke-linejoin="round"/><path d="${cuts}" stroke="#efe5cd" stroke-width=".42" fill="none"/>`
}
const LAKE = 'M44 12C49 9 53 13 55 20C58 28 55 33 59 41C63 50 61 56 65 64C69 72 63 78 65 86C68 95 72 101 66 110C62 116 55 117 53 110C51 103 54 98 52 91C49 84 51 77 49 69C46 60 48 53 44 45C40 37 43 30 41 23C40 18 41 14 44 12Z'

const cloud = (x, y, k, fill = '#f3ead4') => `<path transform="translate(${x} ${y}) scale(${k})" d="M-9 2C-13 2-13-3-9-3C-9-7-3-8-1-5C2-9 8-7 7-3C12-3 12 2 8 2ZM-6-1C-4-4-1-3-1-1M2-1C3-4 6-3 6-1" fill="${fill}" stroke="${INK}" stroke-width=".55" stroke-linecap="round"/>`

/** sx：横向拉伸（横屏把山和湖拉宽，字不拉） */
export function drawMap(sx = 1) {
  const r = rng(19), X = x => x * sx; let o = ''
  // 十九峰：从北往南一排，前后三层，玉局峰一带有雪
  for (let i = 0; i < 9; i++) o += mountain(X(2 + i % 2 * 3), 36 + i * 11, (13 + r() * 4) * sx, 14 + r() * 6, r, i > 3 && i < 8)
  for (let i = 0; i < 10; i++) o += mountain(X(10 + (i % 2) * 3), 31 + i * 10.6, (12 + r() * 4) * sx, 11 + r() * 6, r, i > 3 && i < 7)
  for (let i = 0; i < 11; i++) o += mountain(X(19.5 + (i % 3) * 1.6), 27 + i * 9.8, (9 + r() * 3) * sx, 7 + r() * 4, r, false)
  let e = ''; for (let i = 0; i < 26; i++) { const y = 24 + i * 3.9, k = i % 3; e += mountain(X(82 + k * 6 + r() * 3), y, (8 + r() * 4) * sx, 4 + r() * 3.4, r, false) }
  let w = ''; for (let i = 0; i < 62; i++) { const y = 15 + r() * 98, x = 41 + (y - 12) * .17 + r() * 15; w += `M${X(x).toFixed(1)} ${y.toFixed(1)}q1.3-1 2.6 0t2.6 0` }
  let f = ''; for (let i = 0; i < 60; i++) { const y = 34 + r() * 84, x = 27.5 + (y - 40) * .1 + r() * 11; f += `M${X(x).toFixed(1)} ${y.toFixed(1)}h${(1.2 + r() * 2.6).toFixed(1)}m-1 1.3h1.6` }
  const T = `transform="scale(${sx} 1)" vector-effect="non-scaling-stroke"`
  return `<defs><clipPath id="lakeclip"><path d="${LAKE}" transform="scale(${sx} 1)"/></clipPath></defs>
  <path d="M25 128C29 100 28 70 26 36C25 26 32 12 40 5L46 10L41 23L48 69L52 91L54 128Z" fill="#e3d29c" opacity=".6" ${T}/><path d="M62 128L68 100L66 60L60 30L56 14L70 6L80 20L84 128Z" fill="#cfcf9e" opacity=".55" ${T}/><path d="${f}" stroke="#a88a3a" stroke-width=".5" opacity=".7"/>
  <path d="${LAKE}" fill="#3f7086" ${T}/><g clip-path="url(#lakeclip)"><path d="${LAKE}" fill="none" stroke="#a9c6c6" stroke-width="4.5" opacity=".75" transform="scale(${sx} 1)"/><path d="${w}" stroke="#dcebe4" stroke-width=".55" fill="none"/></g><path d="${LAKE}" fill="none" stroke="${INK}" stroke-width=".8" transform="scale(${sx} 1)"/>
  <path d="M34 126C35 104 36 94 35 82C34 62 37 50 35 40C33 30 37 18 42 7" fill="none" stroke="#c8402f" stroke-width=".8" stroke-dasharray="1.8 1.2" transform="scale(${sx} 1)"/>${o}${e}
  ${cloud(X(9), 62, .8)}${cloud(X(20), 106, .62)}${cloud(X(88), 30, .7)}
  <g font-family="WenKai,serif" font-weight="700" fill="${INK}"><text x="${X(7)}" y="9" font-size="6.4" letter-spacing="2.4">苍山</text><text font-size="5.6" fill="#eef4ee" x="${X(50)}" y="33">洱</text><text font-size="5.6" fill="#eef4ee" x="${X(52.5)}" y="44">海</text><text x="${X(35)}" y="129" font-size="3.3" text-anchor="middle">下关　风从这儿来</text></g>
  <g transform="translate(${X(90)} 14)"><circle r="6.5" fill="#efe5cd" stroke="${INK}" stroke-width=".5"/><path d="M0-9L2 0L0 1.5L-2 0Z" fill="#c8402f"/><path d="M0 9L2 0L0-1.5L-2 0Z" fill="${INK}"/><text y="-9.8" text-anchor="middle" font-family="WenKai,serif" font-size="3.6" font-weight="700">北</text></g>`
}

export function mapPage(main, ctx) {
  const { ui } = ctx, here = hereNow(), goal = here?.at?.goal && S.goalMap === S.map ? here : placeOf(S.goalMap), away = !here
  const port = innerHeight > innerWidth, sx = port ? 1 : 1.75
  const s = svg(`<svg class="dali" xmlns="http://www.w3.org/2000/svg" viewBox="${port ? '-1 1 102 130' : '-3 1 181 131'}" preserveAspectRatio="xMidYMid meet">${drawMap(sx)}</svg>`)
  const NS = 'http://www.w3.org/2000/svg'
  const g = document.createElementNS(NS, 'g'); s.append(g)
  const free = ui.game?.canTravel?.() ?? false
  for (const p of PLACES) {
    const seen = known(p); if (p.secret && !seen) continue
    const e = document.createElementNS(NS, 'g'); e.setAttribute('class', 'pl' + (seen ? ' nav' : ' un')); if (seen) e.setAttribute('tabindex', 0); e.setAttribute('transform', `translate(${p.x * sx} ${p.y})`)
    const [tx, ty, an] = { r: [4, 1.5, 'start'], l: [-3.4, 1.5, 'end'], b: [0, p.big ? 6.6 : 5.8, 'middle'], t: [0, -4, 'middle'] }[p.lb || 'r']
    const me = p === here, gl = p === goal
    e.innerHTML = `<rect class="hit" x="${an === 'end' ? -4 - p.name.length * 4 : an === 'middle' ? -9 : -4}" y="-5" width="${an === 'middle' ? 18 : 8 + p.name.length * 4}" height="${an === 'middle' ? 13 : 9.6}" rx="1.5" fill="transparent"/>
      ${p.big ? '<path d="M-3.4 1.6V-1L-4.4-1.2L-2.6-3.4H2.6L4.4-1.2L3.4-1V1.6Z" fill="#1c1a1a"/><path d="M-1 1.6V-.4H1V1.6Z" fill="#efe5cd"/>' : `<circle r="1.7" fill="${seen ? '#c8402f' : '#8c806c'}" stroke="#1c1a1a" stroke-width=".5"/>`}
      <text x="${tx}" y="${ty}" font-size="4.1" text-anchor="${an}">${p.name}</text>
      ${gl && !me ? '<g><path d="M0-3.5V-11" stroke="#1c1a1a" stroke-width=".7"/><path d="M0-11L7-9.2L0-7Z" fill="#c8402f" stroke="#1c1a1a" stroke-width=".4"/></g>' : ''}
      ${me ? '<g><path d="M0-1.5C-4-6-4.5-11 0-11.5C4.5-11 4-6 0-1.5Z" fill="#2c5a44" stroke="#efe5cd" stroke-width=".7"/><text y="-6" font-size="4" text-anchor="middle" fill="#f3ecdc" style="stroke:none">周</text><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.3;0 0" dur="1.6s" repeatCount="indefinite"/></g>' : ''}`
    if (seen) e.addEventListener('click', () => {
      if (me) return ui.toast('你就在这儿')
      if (!canTravel(p)) return ui.toast('这地方，得有人带路')
      if (!free) return ui.toast('眼下走不开')
      const close = ctx.pop([h('h3', '去' + p.name + '？'), h('p.fl', S.party.some(m => m.id === 'xiaoman') ? '小满：上车。风火轮，限速二十五。' : '走过去，也就是一段路。'), h('div.acts', h('button.btn.nav', { onclick: () => close() }, '不去了'), h('button.btn.pri.nav', { onclick: () => { close(); p.go?.(); ctx.close({ act: 'travel', ...landing(p) }) } }, '走'))])
    })
    g.append(e)
  }
  const wrap = h('div.mapw', s, h('div.lg', away ? '人不在大理' : `在：${here.name}`, S.goal ? h('div', { style: { color: 'var(--red)' } }, S.goal) : null))
  main.append(wrap)
}
