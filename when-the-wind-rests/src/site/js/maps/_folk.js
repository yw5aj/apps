// 纸境里的纸片人：用 art/press.js 的木刻印刷机现刻。folk(id) → canvas（透明底，脚底离下缘 24*scale）
import { Press } from '../art/press.js'
import { sameFace } from '../art/enemies/ch2.js'
import { limb, boot, hand, mface, ell, rrect, poly } from '../art/enemies/kit.js'


const COL = { zhu: '#cf4b36', dian: '#3a6a9a', teng: '#e3ae48', tai: '#7f9c6b', skin: '#f0d2ae' }


/** 一个纸片人。脚在 (0,0)，头顶约 -500。o:{coat 衣服版, pants, hair:'short|bob|bun|long|cap', face:{e,m}|null 没有脸, skirt} */
function man(p, x, y, s, o = {}) {
  const { coat = 'dian', hair = 'short', skirt = false, lean = 0 } = o
  p.at(x, y, lean, s, () => {
    if (!o.noLegs) { limb(p, 'M-30 -170L-34 -16'); limb(p, 'M30 -170L36 -16'); boot(p, -34, -10, .9); boot(p, 36, -10, .9) }
    if (!o.noBody) p.part(skirt ? 'M-50 -322 R0 -336 50 -322 L62 -230 R92 -150 108 -104 L-108 -104 R-92 -150 -62 -230Z' : 'M-58 -318 R0 -336 58 -318 L72 -150 R0 -138 -72 -150Z', { fill: coat, ink: 7.5 })
    if (!o.noBody) p.hatch(skirt ? 'M10 -322L50 -322 62 -230 108 -104 40 -104Z' : 'M22 -326L58 -318 72 -150 26 -144Z', { ang: .7, gap: 11, w: 4 })
    if (o.apron) { p.part('M-40 -286L40 -286 52 -140 -52 -140Z', { fill: o.apron, ink: 5 }); p.cut('all', ell(0, -210, 13)); p.cut('all', ell(-24, -172, 8)); p.cut('all', ell(24, -172, 8)) }
    if (o.scarf) p.part('M-34 -334 R0 -308 34 -334 L30 -304 R0 -288 -30 -304Z', { fill: o.scarf, ink: 5 })
    if (o.tie) p.part('M-9 -320L9 -320 14 -236 0 -218 -14 -236Z', { fill: o.tie, ink: 4.5 })
    o.under?.()
    // 头
    p.part('M-62 -408 R-64 -466 0 -486 64 -466 62 -408 R56 -352 0 -334 -56 -352 -62 -408Z', { fill: 'skin', ink: 7 })
    if (o.face !== null) mface(p, 0, -404, .72, { e: 'dot', m: 'line', gap: 36, r: 19, my: 40, mw: 30, ...(o.face || {}) })
    if (o.face !== null) for (const d of [-1, 1]) p.fill('zhu', ell(d * 40, -382, 9, 6), .7)
    const H = { short: 'M-68 -404 R-82 -484 -36 -522 30 -528 82 -480 68 -404 L56 -438 R30 -462 -10 -452 -44 -462 -58 -436Z', bob: 'M-72 -356 R-94 -460 -44 -524 44 -524 94 -460 72 -356 L56 -362 60 -430 R20 -452 -10 -446 -46 -456 -58 -430 L-54 -360Z', long: 'M-80 -268 R-96 -450 -44 -524 44 -524 96 -450 80 -268 L52 -290 60 -430 R20 -456 -20 -440 -58 -430 L-50 -290Z', bun: 'M-70 -400 R-84 -482 -36 -518 36 -518 84 -482 70 -400 L58 -436 R30 -458 0 -460 -30 -458 -58 -436Z', cap: 'M-72 -430 R-76 -500 0 -528 76 -500 72 -430 R40 -446 0 -448 -40 -446Z' }[hair]
    if (hair === 'bun') p.part(ell(6, -534, 30, 26), { fill: 'key', ink: 4 })
    p.part(H, { fill: hair === 'cap' ? o.cap || 'zhu' : 'key', ink: 5 }); if (hair === 'cap') p.part('M10 -446 R70 -460 116 -432 L112 -420 R60 -436 12 -432Z', { fill: 'key', ink: 4 })
    p.blend('M-14 -516 R-64 -494 -66 -430', 'M14 -518 R62 -500 66 -436', 7, { cut: true, w: 4.2, vary: .4 })
    o.over?.()
  })
}
const phone = (p, x, y, r = 0, s = 1) => p.at(x, y, r, s, () => { p.part(rrect(-34, -60, 68, 120, 12), { fill: 'key', ink: 6 }); p.cut('all', rrect(-26, -48, 52, 92, 5)); p.fill('teng', ell(0, -4, 15)); })
/** 一张「效果图」：客人举着的那张 */
const pic = (p, x, y, r = 0) => p.at(x, y, r, 1, () => { p.part(rrect(-62, -82, 124, 160, 5), { ink: 6 }); p.part(rrect(-48, -68, 96, 104, 3), { fill: 'dian', ink: 4 }); for (const [a, b] of [[-22, -40], [22, -40], [0, -16], [-22, 10], [22, 10]]) { p.cut('all', ell(a, b, 11)); p.fill('dian', ell(a, b, 4)) } p.ink('M-44 54L30 54', { w: 5 }) })
const stool = (p, x, y) => { p.part(poly(x - 62, y - 86, x + 62, y - 86, x + 56, y - 66, x - 56, y - 66), { fill: 'teng', ink: 6 }); for (const d of [-1, 1]) p.part(poly(x + d * 38 - 8, y - 66, x + d * 38 + 8, y - 66, x + d * 50 + 8, y, x + d * 50 - 8, y), { fill: 'teng', ink: 5 }) }
const guitar = (p, x, y, r, s = 1) => p.at(x, y, r, s, () => { p.part(rrect(40, -13, 180, 26, 3), { fill: 'key', ink: 4 }); p.part(rrect(216, -20, 46, 40, 5), { fill: 'teng', ink: 5 }); p.part('M-92 -8 R-88 -66 -36 -60 4 -42 48 -48 70 0 48 48 4 42 -36 60 -88 58 -92 8Z', { fill: 'teng', ink: 7 }); p.part(ell(8, 0, 22), { fill: 'key', ink: 3 }); for (const d of [-6, 0, 6]) p.ink(`M-50 ${d}L216 ${d}`, { w: 2.4, taper: [0, 0], nib: 0, cut: true }); p.part(rrect(-58, -20, 12, 40, 3), { fill: 'key', ink: 3 }) })

const chainMan = (o, badge) => ({ w: 440, h: 600, draw(p) {
  man(p, 190, 560, 1, { ...o, over: () => { limb(p, 'M40 -286L150 -300 200 -292'); hand(p, 212, -292, .1, .8, { fill: 'skin' }); limb(p, 'M-46 -290L-84 -230 -60 -176'); if (badge) { p.part(rrect(-62, -262, 124, 58, 6), { ink: 5 }); p.text(badge, 0, -233, { size: 42 }) } o.over?.() } })
} })

export const FOLK = {
  coupleM: { w: 460, h: 620, draw(p) { man(p, 220, 580, 1, { coat: 'tai', hair: 'cap', face: null, over: () => { limb(p, 'M50 -290L104 -350 84 -420'); phone(p, 20, -410, -.06, 1.05); hand(p, 76, -400, 2.8, .8, { fill: 'skin' }); limb(p, 'M-46 -286L-104 -240 -96 -170'); hand(p, -96, -162, 1.6, .7, { fill: 'skin' }) } }) } },
  coupleF: { w: 460, h: 620, draw(p) { man(p, 220, 580, .96, { coat: 'zhu', hair: 'long', skirt: true, face: null, over: () => { limb(p, 'M-46 -290L-112 -350 -88 -420'); phone(p, -18, -408, .08, 1.05); hand(p, -76, -398, .3, .8, { fill: 'skin' }); limb(p, 'M46 -288L120 -330 134 -410'); hand(p, 136, -420, -1.4, .7, { fill: 'skin' }) } }) } },
  // 抱着膝盖坐在小板凳上等副歌的听众，鞋带很长
  listener: { w: 460, h: 520, draw(p) {
    stool(p, 220, 490)
    p.at(220, 420, 0, 1, () => {
      p.part('M-66 -170 R0 -190 60 -166 L74 -6 R0 6 -78 -6Z', { fill: 'zhu', ink: 7.5 }); p.hatch('M10 -180L60 -166 74 -6 20 0Z', { ang: .7, gap: 11, w: 4 })
      p.part('M-40 -10 R-50 -110 20 -122 86 -104 96 -30 L90 50 58 50 52 -40 R20 -60 -4 -10Z', { fill: 'dian', ink: 7 }); boot(p, 72, 60, 1)
      limb(p, 'M52 -140L104 -90 60 -56'); limb(p, 'M-56 -140L-40 -60 50 -60'); hand(p, 62, -58, .2, .75, { fill: 'skin' })
      p.ink('M84 58 R120 40 134 66 108 78 140 88 170 70', { w: 5 }); p.ink('M80 60 R110 90 90 96', { w: 5 })
    })
    man(p, 226, 594, 1, { coat: 'zhu', hair: 'bob', noLegs: true, noBody: true, face: { e: 'closed', m: 'smile' }, scarf: 'teng' })
  } },
  // 从前的乐队
  bandA: { w: 560, h: 620, draw(p) { man(p, 250, 580, 1, { coat: 'zhu', hair: 'long', face: { e: 'closed', m: 'smile' }, over: () => { guitar(p, 0, -210, -.32, 1.02); hand(p, -30, -196, .6, .85, { fill: 'skin' }); limb(p, 'M54 -290L110 -268 128 -258'); hand(p, 132, -256, -.4, .8, { fill: 'skin' }) } }) } },
  bandB: { w: 640, h: 620, draw(p) { man(p, 320, 560, 1, { coat: 'dian', hair: 'short', face: { e: 'happy', m: 'grin' }, noLegs: true, over: () => { limb(p, 'M-48 -290L-140 -300 -120 -210'); limb(p, 'M48 -290L140 -330 150 -400'); p.ink('M-150 -300L-60 -210', { w: 9 }); p.ink('M132 -420L200 -330', { w: 9 }) } }); drums(p) } },
  drums: { w: 640, h: 620, draw: p => drums(p) },
  cust1: { w: 460, h: 600, draw(p) { man(p, 220, 560, 1, { coat: 'zhu', hair: 'long', skirt: true, face: { e: 'wide', m: 'line' }, over: () => { pic(p, 84, -250, .08); hand(p, 28, -210, .2, .8, { fill: 'skin' }) } }) } },
  cust2: { w: 460, h: 600, draw(p) { man(p, 220, 560, .98, { coat: 'tai', hair: 'bun', face: { e: 'side', m: 'wavy' }, scarf: 'zhu', over: () => { pic(p, -78, -260, -.1); hand(p, -26, -214, 2.8, .8, { fill: 'skin' }) } }) } },
  cust3: { w: 460, h: 600, draw(p) { man(p, 220, 560, 1.02, { coat: 'teng', hair: 'short', face: { e: 'stare', m: 'o' }, over: () => { pic(p, 60, -236, .04); hand(p, 8, -196, .2, .8, { fill: 'skin' }) } }) } },
  chain1: chainMan({ coat: 'teng', hair: 'bob', face: { e: 'wide', m: 'wavy' } }, '助理'), chain2: chainMan({ coat: 'dian', hair: 'short', tie: 'zhu', face: { e: 'half', m: 'line' } }, '主管'),
  chain3: chainMan({ coat: 'zhu', hair: 'bun', face: { e: 'side', m: 'sad' } }, '客户'), chain4: chainMan({ coat: 'key', hair: 'short', tie: 'teng', face: { e: 'stare', m: 'clench' } }, '老板'),
  chain5: chainMan({ coat: 'tai', hair: 'cap', cap: 'zhu', face: { e: 'swirl', m: 'shout' } }, '平台'), chain6: chainMan({ coat: 'dian', hair: 'long', face: { e: 'happy', m: 'smile' } }, '买家'),
  chain7: chainMan({ coat: 'zhu', hair: 'bob', face: { e: 'closed', m: 'o' } }, '室友'), chain8: chainMan({ coat: 'tai', hair: 'bun', skirt: true, face: { e: 'dot', m: 'line' } }, '她妈'),
  // 背着孩子染布的年轻素芬
  mother: { w: 760, h: 640, draw(p) {
    man(p, 270, 600, 1.04, { coat: 'zhu', hair: 'bun', lean: .14, apron: 'dian', scarf: 'teng', face: { e: 'closed', m: 'smile' } })
    p.at(210, 330, .1, 1, () => { p.part('M-66 -20 R-80 40 -40 78 20 76 34 20 20 -30Z', { fill: 'teng', ink: 7 }); p.ink('M-60 0 R-10 20 30 6', { w: 6 }); p.part(ell(-26, -52, 42, 40), { fill: 'skin', ink: 6 }); p.part('M-66 -58 R-60 -98 -24 -96 16 -90 16 -54 R-10 -76 -30 -70 -52 -72 -66 -58Z', { fill: 'key', ink: 4 }); mface(p, -26, -50, .42, { e: 'happy', m: 'smile', gap: 34, r: 22, my: 40 }); limb(p, 'M12 -10L58 -50 74 -92'); hand(p, 78, -100, -1.2, .5, { fill: 'dian' }) })
    limb(p, 'M352 320L450 400 520 420', { fill: 'dian' }); limb(p, 'M310 330L420 430 480 440', { fill: 'dian' })
    vat(p, 540, 600, true)
  } },
  // 刷指甲的十八岁
  girl18: { w: 560, h: 460, draw(p) {
    p.at(230, 430, 0, 1, () => { p.part('M-90 -30 R-110 -130 -40 -170 30 -160 60 -90 90 -40 86 -6 L-84 -6Z', { fill: 'dian', ink: 7.5 }); p.hatch('M-20 -160L30 -160 60 -90 90 -40 86 -6 0 -6Z', { ang: .7, gap: 11, w: 4 }); boot(p, -40, -4, .95); boot(p, 40, -4, .95) })
    man(p, 236, 606, 1, { coat: 'dian', hair: 'long', noLegs: true, noBody: true, lean: .06, face: { e: 'closed', m: 'sad' } })
    p.part('M176 290 R236 274 300 290 L316 360 R240 380 164 360Z', { fill: 'dian', ink: 6 })
    limb(p, 'M294 300L356 340 392 330'); hand(p, 398, 326, .3, .75, { fill: 'dian' }); limb(p, 'M190 306L300 372 380 356'); p.part(rrect(384, 296, 60, 24, 4), { fill: 'teng', ink: 5 }); for (let i = 0; i < 6; i++) p.ink(`M${390 + i * 10} 320L${388 + i * 10} 336`, { w: 4 })
    p.part('M340 372L510 372 488 432 362 432Z', { fill: 'teng', ink: 7 }); p.part(ell(425, 372, 85, 17), { fill: 'dian', ink: 6 })
  } },
  // 一千张一样的脸
  same: { w: 400, h: 620, draw(p) { man(p, 200, 580, 1, { coat: 'dian', noBody: false, skirt: true, face: null, hair: 'cap', cap: 'key' }); p.at(200, 175, 0, 1.12, () => sameFace(p, 0, 0, 1)) } },
  merchant: { w: 440, h: 600, draw(p) { man(p, 220, 560, 1.02, { coat: 'teng', hair: 'cap', cap: 'key', face: { e: 'half', m: 'smile' }, over: () => { p.part(rrect(20, -276, 96, 120, 5), { ink: 6 }); for (let i = 0; i < 5; i++) p.ink(`M34 ${-256 + i * 20}L${90 + (i % 2) * 14} ${-256 + i * 20}`, { w: 4 }); hand(p, 24, -210, .2, .8, { fill: 'skin' }) } }) } },
  walker: { w: 440, h: 600, draw(p) { man(p, 210, 560, 1, { coat: 'tai', hair: 'short', face: { e: 'swirl', m: 'wavy' }, over: () => { limb(p, 'M50 -286L110 -250 150 -290'); p.part(rrect(116, -372, 96, 74, 4), { ink: 6 }); p.text('出口', 164, -334, { size: 40 }) } }) } },
  auntie: { w: 440, h: 600, draw(p) { man(p, 220, 560, .96, { coat: 'dian', hair: 'bun', apron: 'zhu', scarf: 'teng', face: { e: 'happy', m: 'smile' }, over: () => { limb(p, 'M-48 -286L-120 -300 -150 -370', { fill: 'dian' }); limb(p, 'M48 -286L110 -310 140 -380', { fill: 'dian' }) } }) } },
}
function drums(p) {
  const cym = (x, y, r) => { limb(p, `M${x} ${y}L${x + 2} 580`, { w: 9, fill: 'key' }); p.part(ell(x, y, 74, 13, r), { fill: 'teng', ink: 5.5 }) }
  cym(130, 300, -.14); cym(520, 280, .16)
  for (const [x, y] of [[230, 400], [410, 400]]) { p.part(`M${x - 62} ${y}L${x + 62} ${y} ${x + 56} ${y + 76} ${x - 56} ${y + 76}Z`, { fill: 'zhu', ink: 6.5 }); p.part(ell(x, y, 62, 17), { ink: 6 }) }
  p.part(ell(320, 500, 104, 96), { fill: 'zhu', ink: 8 }); p.part(ell(320, 500, 82, 76), { ink: 6 }); p.text('慢', 320, 502, { size: 84 })
}
function vat(p, x, y, cloth) {
  p.part(`M${x - 122} ${y - 176}L${x + 122} ${y - 176} ${x + 104} ${y} ${x - 104} ${y}Z`, { fill: 'teng', ink: 8 }); for (let i = -3; i <= 3; i++) p.ink(`M${x + i * 32} ${y - 160}L${x + i * 28} ${y - 6}`, { w: 4 })
  for (const k of [130, 40]) p.ink(`M${x - 118} ${y - k} R${x} ${y - k + 14} ${x + 118} ${y - k}`, { w: 9 })
  p.part(ell(x, y - 176, 122, 30), { fill: 'dian', ink: 7 }); if (cloth) p.part(`M${x + 30} ${y - 186} R${x + 80} ${y - 220} ${x + 128} ${y - 180} L${x + 134} ${y - 70} R${x + 106} ${y - 54} ${x + 84} ${y - 74}Z`, { fill: 'dian', ink: 6 })
}

const cache = new Map()
export function folk(id, scale = .7) {
  const k = id + scale; if (cache.has(k)) return cache.get(k)
  const D = FOLK[id], pad = 24, p = new Press(D.w + pad * 2, D.h, { scale, seed: id.length * 7 + id.charCodeAt(id.length - 1), colors: COL, margin: 11, off: 2.8 })
  p.at(pad, 0, 0, 1, () => D.draw(p)); const c = p.print(); cache.set(k, c); return c
}

export { man, phone, stool }
