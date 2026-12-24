// 边玩边下载的那些文件（地图、战斗、人物、小游戏）都从这里取。手机信号断一下是常事：
// 先悄悄重试几次；还不行就停在原地告诉玩家，等他点「再试」，绝不拿空地顶上。
const sleep = ms => new Promise(r => setTimeout(r, ms)), WAIT = [400, 900, 1800, 3000]
/** 代码本身有错时重试没用；其余（断网、文件没取到）都值得再试 */
const isNet = e => !(e instanceof SyntaxError || e instanceof ReferenceError) && /import|fetch|load|network|module/i.test(String(e?.message))
/** url 用 new URL('…', import.meta.url).href。must：取不到就弹提示等玩家，不会返回失败 */
export async function grab(url, { must = false } = {}) {
  const B = globalThis.__B; if (B) for (const k in B) if (url.endsWith('/' + k)) return B[k]   // 打包后（tools/pack.mjs）开场要的模块都在一个文件里
  for (let round = 0; ; round++) {
    let err
    for (let i = 0; i <= WAIT.length; i++) {
      // 有的浏览器会记住失败、同一地址不再请求，所以后几次换个尾巴。前两次用原地址，免得同一个模块有两份
      try { return await import(i < 2 && !round ? url : `${url}?r=${round}${i}`) } catch (e) { err = e; if (!isNet(e)) throw e }
      if (i < WAIT.length) await sleep(WAIT[i])
    }
    console.warn('[net] 取不到', url, err?.message)
    if (!must) throw err
    await ask()
  }
}
let asking = null
function ask() {
  return asking ||= new Promise(res => {
    const d = document.createElement('div'); d.className = 'netfail'; d.setAttribute('role', 'alertdialog')
    d.style.cssText = 'position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:rgba(16,22,30,.82);font-family:WenKai,serif'
    d.innerHTML = '<div style="width:min(82vw,330px);padding:22px 22px 18px;background:#f4ecd9;color:#26221c;border-radius:4px;box-shadow:0 10px 40px #0008;text-align:center"><b style="font-size:20px">风把信号吹断了</b><p style="margin:10px 0 18px;font-size:16px;line-height:1.7">有一段路没下载下来。进度还在，不会丢。</p><button style="font:inherit;font-size:17px;padding:10px 26px;border:0;border-radius:3px;background:#c8402f;color:#fff">再试一次</button><p style="margin:14px 0 0;font-size:13px;color:#7a7060;line-height:1.6">一直不行，就刷新页面，再点"继续"</p></div>'
    const go = () => { removeEventListener('online', go); d.remove(); asking = null; res() }
    d.querySelector('button').onclick = go; addEventListener('online', go)
    for (const t of ['pointerdown', 'pointerup', 'touchstart', 'keydown']) d.addEventListener(t, e => e.stopPropagation())
    document.body.append(d)
  })
}
/** 开始玩以后，把剩下的文件一个个悄悄下好：后面断网、或者游戏正好在更新，都不影响。清单由 tools/preload.mjs 写进 index.html */
let started = false
export async function fetchRest() {
  if (started || navigator.connection?.saveData) return; started = true
  let list; try { list = JSON.parse(document.getElementById('rest').textContent) } catch { return }
  const mp = document.createElement('link').relList?.supports?.('modulepreload'); await sleep(4000)
  for (const f of list) {
    const href = new URL('../' + f, import.meta.url).href
    const ok = await (mp ? new Promise(r => { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = href; l.onload = () => r(true); l.onerror = () => r(false); document.head.append(l) }) : fetch(href).then(r => r.arrayBuffer()).then(() => true, () => false))
    if (!ok) return
    await sleep(120)
  }
}
