// 后半份字：标题一亮就开始下；进大理以前等它下齐，招牌才不会画成别的字体。样字由 tools/subset_font.py 写
const SAMPLE = ['滋', '此']
const EARLY = /^(office|plane)$/
let p = null
export const laterFonts = () => p ||= Promise.all(SAMPLE.map((c, i) => c ? document.fonts.load(`${i ? 700 : 400} 20px WenKai`, c) : 0)).then(() => true, () => (p = null, false))
/** 换地图前调用。最多等 25 秒；真下不来也放人进去 */
export const fontsFor = id => EARLY.test(id) ? null : Promise.race([laterFonts(), new Promise(r => setTimeout(r, 25000))])
