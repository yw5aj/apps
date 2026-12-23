// 路人换色：createChar('tourist3',{palette:1})。hue=色相旋转(度) sat/val=饱和/明度倍率；材质名见 tools/chars/defs
const h = (hue, sat = 1, val = 1) => ({ hue, sat, val });
// 深圳人的材质本身是白的，直接给颜色：k(主色, 花纹色 b, 花纹色 c)
const rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) / 255), k = (a, b, c) => ({ a: rgb(a), ...(b && { b: rgb(b) }), ...(c && { c: rgb(c) }) });
export const PALETTES = {
  anai: [null, { blouse: { pat: 0, hue: -95, sat: .8, val: .72 }, velvet: { hue: -118, sat: .55, val: 2.6 } }],   // 1 = 旧邮差绿制服（终章）
  tourist1: [null, { shawl: h(210), hair: h(0, .8, .5) }, { shawl: h(40, .9, 1.2), dress: h(120, 1, .95), hair: h(0, 1, 1.3) }, { shawl: h(280, .8), dress: h(200) }],
  tourist2: [null, { canvas: h(100, .8), shirt: h(150) }, { canvas: h(-40, 1.1, 1.1), shirt: h(60), cloth: h(180) }, { canvas: h(0, .2, .7), shirt: h(220) }],
  tourist3: [null, { shell: h(180, .6, .9), canvas: h(170, .8) }, { shell: h(100, .8, .8), canvas: h(-60) }, { shell: h(28, .75, 1.2), canvas: h(20), hair: h(10, 1, 2) }],
  tourist4: [null, { dye: h(130, .9), hair: h(0, .7, .5) }, { dye: h(-90, .8, 1.1) }, { dye: h(60, .9), hair: h(0, 1, 1.6) }],
  villager1: [null, { velvet: h(210, .9, .8) }, { velvet: h(-40, .9, .7) }, { velvet: h(110, .7, .8) }],
  villager2: [null, { blouse: h(160, .5, .8), scarf: h(150) }, { blouse: h(80, .5, .9), scarf: h(-60) }, { blouse: h(-130, .7, .8), scarf: h(90) }],
  villager3: [null, { shirt: h(100, .8, .8) }, { shirt: h(-60, .6, 1.2) }, { shirt: h(180, .8, .8) }],
  villager4: [null, { mao: h(0, .3, .7), cap: h(0, .3, .7) }, { mao: h(-100, .7, .9), cap: h(-100, .7, .9) }, { mao: h(160, 1, .7), cap: h(160, .5, .6) }],
  child1: [null, { dress: h(-50, .9, .9), hair: h(0, .8, .6) }, { dress: h(150, .7, 1) }, { dress: h(75, .7, .9), hair: h(0, 1, .8) }], child2: [null, { stripe: h(200), denim: h(-20, .6, .7) }, { stripe: h(110), denim: h(180, .5) }, { stripe: h(-70), denim: h(140, .5, .7) }],
  // 办公室同事、骑手（0 黄 1 蓝 2 绿 3 黄盔配自己的外套）
  worker1: [null, { cardi: k('#5d7f78'), shirt: k('#f6eee0', '#e2d6c0'), pants: k('#3a3d48'), hair: k('#2c2424') }, { cardi: k('#e6d9c2'), shirt: k('#b9cfe4', '#9db8d2'), pants: k('#7a5f50'), hair: k('#7a4c32') }],
  worker2: [null, { shirt: k('#b5685a', '#6d2f2c', '#f0e0c8'), shirtp: k('#b5685a'), pants: k('#4a4f5c') }, { shirt: k('#8aa583', '#46664a', '#f3ecd6'), shirtp: k('#8aa583'), pants: k('#6a6d74'), hair: k('#5e5856') }],
  worker3: [null, { hoodie: k('#a795cf'), phones: k('#f2ece2'), pants: k('#4d5670', '#3a425a'), hair: k('#2b2427') }, { hoodie: k('#e8e3d8'), phones: k('#d8606a'), pants: k('#6d7f63', '#55664c'), hair: k('#9a5f3c') }],
  worker4: [null, { shell: k('#7a3f3a'), yoke: k('#3c3f46'), pants: k('#4a5468') }, { shell: k('#6f7a55'), yoke: k('#c9bf9f'), pants: k('#3d3f45') }],
  rider: [null, { helmet: k('#2b86d9'), shell: k('#2b86d9') }, { helmet: k('#37ac68'), shell: k('#37ac68') }, { shell: k('#6b7078') }],
  rider2: [null, { helmet: k('#2b86d9'), shell: k('#2b86d9') }, { helmet: k('#37ac68'), shell: k('#37ac68') }, { shell: k('#d9a59c') }],
};
