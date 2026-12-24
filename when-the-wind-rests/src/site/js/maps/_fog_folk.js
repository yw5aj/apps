// 云雾径里的纸片：开五个电话的陆一鸣、围着他的五个人、三班倒的纸羊。跟 _folk.js 用同一台印刷机
import { FOLK, man, phone } from './_folk.js'
import { limb, hand, mface, ell, rrect, poly } from '../art/enemies/kit.js'

const caller = o => ({ w: 460, h: 620, draw(p) { man(p, 210, 580, 1, { ...o, over: () => { limb(p, 'M46 -290L118 -330 150 -300'); phone(p, 168, -330, .35, .9); hand(p, 158, -296, -.3, .8, { fill: 'skin' }); limb(p, 'M-46 -286L-92 -230 -40 -200'); hand(p, -34, -198, .3, .75, { fill: 'skin' }); o.more?.(p) } }) } })
Object.assign(FOLK, {
  call1: caller({ coat: 'dian', hair: 'short', tie: 'zhu', face: { e: 'happy', m: 'shout' } }), call2: caller({ coat: 'teng', hair: 'long', face: { e: 'wide', m: 'o' } }), call3: caller({ coat: 'zhu', hair: 'bun', face: { e: 'stare', m: 'clench' } }),
  call4: caller({ coat: 'tai', hair: 'bob', face: { e: 'side', m: 'line' } }), call5: caller({ coat: 'dian', hair: 'cap', cap: 'zhu', face: { e: 'half', m: 'shout' } }),
  // 肩膀各夹一只，手里还有三只；眼圈是刻出来的
  paperlu: { w: 520, h: 520, draw(p) {
    man(p, 260, 600, 1.06, { coat: 'teng', hair: 'bun', noLegs: true, face: { e: 'half', m: 'line' }, over: () => {
      for (const d of [-1, 1]) { p.ink(`M${d * 22 - 16} -388 R${d * 22} -378 ${d * 22 + 16} -388`, { w: 5 }); phone(p, d * 78, -372, d * .5, .82) }
      limb(p, 'M-48 -286L-120 -230 -70 -190'); limb(p, 'M48 -286L122 -230 70 -190'); phone(p, -44, -214, -.3, .8); phone(p, 44, -214, .3, .8); phone(p, 0, -196, 0, .86); hand(p, -58, -182, .3, .8, { fill: 'skin' }); hand(p, 58, -182, 2.8, .8, { fill: 'skin' })
    } })
    p.part('M120 500 R140 420 260 416 390 420 410 500Z', { fill: 'teng', ink: 7 }); p.hatch('M270 420L390 424 410 500 300 500Z', { ang: .7, gap: 11, w: 4 })
  } },
  // 纸羊：一团卷云身子，挂着工号绳，膝盖上贴着膏药
  sheep: { w: 560, h: 460, draw(p) {
    for (const [x, d] of [[170, -.06], [220, .04], [340, -.04], [390, .08]]) p.at(x, 430, d, 1, () => { p.part(poly(-15, -120, 15, -120, 12, 0, -14, 0), { fill: 'key', ink: 5 }) }); p.part(rrect(326, 356, 30, 26, 4), { fill: 'skin', ink: 4 }); p.ink('M332 369L350 369', { w: 4 })
    let d = ''; const n = 11; for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.5, b = a + 6.283 / n, m = (a + b) / 2; d += `${i ? 'L' : 'M'}${280 + Math.cos(a) * 150} ${230 + Math.sin(a) * 96} R${280 + Math.cos(m) * 190} ${230 + Math.sin(m) * 128} ${280 + Math.cos(b) * 150} ${230 + Math.sin(b) * 96}` } p.part(d + 'Z', { ink: 8 })
    for (const [x, y, r] of [[200, 200, 30], [270, 170, 26], [340, 196, 30], [240, 262, 28], [318, 268, 26]]) p.ink(`M${x - r} ${y} R${x - r * .6} ${y - r} ${x + r * .4} ${y - r * .8} ${x + r * .7} ${y} ${x} ${y + r * .4} ${x - r * .3} ${y}`, { w: 5 })
    p.at(438, 196, .1, 1, () => { p.part('M-46 -46 R-10 -74 40 -50 L62 30 R40 66 0 58 L-44 12Z', { fill: 'key', ink: 5 }); for (const k of [-1, 1]) p.cut('all', ell(k * 20 + 6, -6, 13, 10)); for (const k of [-1, 1]) p.ink(`M${k * 20 - 5} -7L${k * 20 + 16} -7`, { w: 6 }); p.part('M-46 -40L-92 -30 -88 -6 -44 -14Z', { fill: 'key', ink: 4 }); p.part('M-40 -52 R-30 -92 14 -92 48 -84 44 -48 R14 -62 -40 -52Z', { ink: 5 }) })
    p.ink('M392 250 R404 300 430 312', { w: 5 }); p.part(rrect(410, 306, 62, 46, 5), { fill: 'zhu', ink: 5 }); p.cut('all', rrect(420, 318, 42, 7, 2)); p.cut('all', rrect(420, 332, 28, 7, 2))
  } },
  // ── 站住才看得见的几样 ──
  // 光着脚走路的陆一鸣：雪地上的脚印就是他的
  lubare: { w: 380, h: 600, draw(p) { man(p, 190, 560, 1, { coat: 'teng', hair: 'bun', noLegs: true, face: { e: 'closed', m: 'line' }, over: () => { limb(p, 'M-48 -290L-92 -220 -84 -160'); limb(p, 'M48 -290L92 -220 84 -160') }, under: () => { for (const d of [-1, 1]) { limb(p, `M${d * 28} -150L${d * 32} -24`, { fill: 'skin' }); p.part(ell(d * 38, -12, 24, 12), { fill: 'skin', ink: 5 }) } } }) } },
  rabbit: { w: 300, h: 340, draw(p) { p.at(140, 310, 0, 1, () => { for (const d of [-1, 1]) p.part(`M${d * 16} -170 R${d * 58} -270 ${d * 34} -300 R${d * 2} -270 ${d * 4} -170Z`, { ink: 7 }); p.part(ell(0, -58, 78, 56), { ink: 8 }); p.part(ell(0, -140, 56, 46), { ink: 8 }); for (const d of [-1, 1]) { p.fill('key', ell(d * 20, -146, 7, 9)); p.fill('zhu', ell(d * 34, -128, 9, 6), .7) } p.fill('zhu', ell(0, -130, 7, 5)); p.hatch('M10 -100L70 -80 74 -30 30 -8Z', { ang: .7, gap: 11, w: 4 }); p.part(ell(-26, -10, 24, 11), { ink: 5 }); p.part(ell(28, -10, 24, 11), { ink: 5 }) }) } },
  deer: { w: 620, h: 620, draw(p) { p.at(290, 580, 0, 1, () => { for (const [x, k] of [[-120, -8], [-84, 10], [70, -8], [106, 10]]) limb(p, `M${x} -200L${x + k} -10`, { fill: 'teng' }); p.part('M-150 -300 R-60 -340 90 -310 R150 -280 132 -190 R0 -160 -130 -186 R-176 -240 -150 -300Z', { fill: 'teng', ink: 8 }); p.hatch('M-120 -230L120 -230 126 -194 -126 -190Z', { ang: .7, gap: 12, w: 4 }); p.part('M70 -300L150 -430 206 -416 140 -250Z', { fill: 'teng', ink: 7 }); p.part('M138 -470 R190 -490 262 -424 L252 -400 R200 -396 146 -410Z', { fill: 'teng', ink: 7 }); p.fill('key', ell(196, -446, 7, 8)); p.fill('key', ell(256, -414, 8, 7)); for (const d of ['M160 -470L142 -530 168 -596', 'M146 -524L108 -566', 'M180 -474L204 -530 250 -580', 'M204 -530L254 -532']) limb(p, d, { fill: 'teng', w: 12 }); for (const [x, y] of [[-90, -290], [-40, -304], [14, -296], [-66, -262], [-10, -266]]) p.cut('all', ell(x, y, 9, 7)); p.part(ell(-158, -276, 16, 12), { ink: 5 }) }) } },
  snowman: { w: 340, h: 480, draw(p) { p.at(160, 450, 0, 1, () => { p.part(ell(0, -100, 104, 94), { ink: 8 }); p.part(ell(0, -262, 72, 66), { ink: 8 }); p.hatch('M20 -180L96 -130 96 -60 40 -20Z', { ang: .7, gap: 12, w: 4 }); for (const d of [-1, 1]) { p.fill('key', ell(d * 24, -276, 8, 10)); p.ink(`M${d * 90} -140 R${d * 130} -190 ${d * 140} -230 M${d * 132} -204L${d * 156} -206`, { w: 8 }) } p.part('M-6 -262L44 -250 -4 -244Z', { fill: 'zhu', ink: 4 }); p.ink('M-22 -228L22 -228', { w: 6 }); p.ink('M-40 -196L0 -128 40 -196', { w: 7, col: 'dian' }); p.part(rrect(-34, -134, 68, 84, 6), { fill: 'dian', ink: 6 }); p.cut('all', rrect(-22, -122, 44, 34, 3)); p.cut('all', rrect(-22, -78, 44, 7, 2)) }) } },
})
