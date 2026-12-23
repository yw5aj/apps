// 小游戏登记处。fn(game, opts) -> Promise<{score:0..1, ...}>。
// 小游戏自己盖一层全屏 DOM（或用引擎演），用 game.ui.layer('mini',{key}) 接管键盘，结束时 resolve。
import { grab } from '../net.js'
const REG = {}
export function registerMinigame(id, fn) { REG[id] = fn }
export const hasMinigame = id => !!REG[id]
export async function runMinigame(game, id, opts = {}) {
  const f = REG[id]
  if (!f) { console.warn('[mini] 没有小游戏', id); return { score: 1, missing: true } }
  try { return (await f(game, opts)) || { score: 1 } } catch (e) { console.error('[mini] ' + id, e); return { score: 1, error: true } }
}
// 懒加载内置的四个
const lazy = (id, path) => registerMinigame(id, async (g, o) => (await grab(new URL(path, import.meta.url).href, { must: true })).default(g, o))
lazy('shoudao', '../ui/mini/shoudao.js'); lazy('akun', '../ui/mini/akun.js'); lazy('print', '../ui/mini/print.js'); lazy('futureletter', '../ui/mini/futureletter.js')
