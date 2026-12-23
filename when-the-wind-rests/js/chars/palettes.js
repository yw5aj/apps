// 路人换色：createChar('tourist3',{palette:1})。hue=色相旋转(度) sat/val=饱和/明度倍率；材质名见 tools/chars/defs
const h = (hue, sat = 1, val = 1) => ({ hue, sat, val });
export const PALETTES = {
  anai: [null, { blouse: { pat: 0, hue: -95, sat: .8, val: .72 }, velvet: { hue: -118, sat: .55, val: 2.6 } }],   // 1 = 旧邮差绿制服（终章）
  tourist1: [null, { shawl: h(210), hair: h(0, .8, .5) }, { shawl: h(40, .9, 1.2), dress: h(120, 1, .95), hair: h(0, 1, 1.3) }, { shawl: h(280, .8), dress: h(200) }],
  tourist2: [null, { canvas: h(100, .8), shirt: h(150) }, { canvas: h(-40, 1.1, 1.1), shirt: h(60), cloth: h(180) }, { canvas: h(0, .2, .7), shirt: h(220) }],
  tourist3: [null, { shell: h(180, .6, .9), canvas: h(170, .8) }, { shell: h(100, .8, .8), canvas: h(-60) }, { shell: h(28, .75, 1.2), canvas: h(20), hair: h(10, 1, 2) }],
  tourist4: [null, { dye: h(130, .9), hair: h(0, .7, .5) }, { dye: h(-90, .8, 1.1) }, { dye: h(60, .9), hair: h(0, 1, 1.6) }],
  villager1: [null, { velvet: h(210, .9, .8) }, { velvet: h(-40, .9, .7) }],
  villager2: [null, { blouse: h(160, .5, .8), scarf: h(150) }, { blouse: h(80, .5, .9), scarf: h(-60) }],
  villager3: [null, { shirt: h(100, .8, .8) }, { shirt: h(-60, .6, 1.2) }],
  villager4: [null, { mao: h(0, .3, .7), cap: h(0, .3, .7) }, { mao: h(-100, .7, .9), cap: h(-100, .7, .9) }],
  child1: [null, { dress: h(-50, .9, .9), hair: h(0, .8, .6) }, { dress: h(150, .7, 1) }], child2: [null, { stripe: h(200), denim: h(-20, .6, .7) }, { stripe: h(110), denim: h(180, .5) }],
};
