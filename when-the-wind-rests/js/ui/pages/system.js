// 设置、存档
import { h, kc, fmtDate, fmtTime } from '../dom.js'
import { S, saveSettings, save, peek, removeSave, SLOTS, exportCode, importCode, decodeCode, storage } from '../../state.js'
import { placeOf } from '../codex.js'
import { canFullscreen, toggleFullscreen, togglePerf } from '../shell.js'

export const VERSION_NAME = 'v1.20'
let taps = 0, tapT = 0

export const CHAPTERS = ['序章 收到', '第一章 风', '第二章 花', '第三章 雪', '第四章 月', '第五章 签收', '终章 三道茶']

const KEYS = [
  ['走路', [['WASD', '方向键'], '走'], [['Shift'], '按住慢慢走（在雾里是跑）'], [['空格', 'E'], '说话、看看'], [['M', 'Tab'], '打开邮包'], [['1–8'], '直接翻到信件、甲马……地图、存档']],
  ['对话', [['空格'], '下一句，按住快进'], [['T'], '自动播放'], [['F'], '一直快进'], [['H'], '回看'], [['1–6'], '选第几个']],
  ['战斗', [['1–6'], '打、招、歇、合、吃、焚；列表里选第几个'], [['T'], '自动战斗'], [['R'], '换速度'], [['F'], '溜'], [['空格'], '按墨圈、跳过'], [['Esc'], '退一步']],
]
function showKeys(ctx) { ctx.pop([h('h3', '快捷键'), h('div.keys', KEYS.map(([t, ...rows]) => h('section', h('b', t), rows.map(([ks, what]) => h('div', h('span', ks.map(kc)), what)))))]) }

export function settingsPage(main, ctx) {
  const { ui } = ctx, T = S.settings, set = (k, v) => { T[k] = v; saveSettings() }
  const row = (name, ctl, note) => h('div.set', h('div', name, note ? h('small', note) : null), ctl)
  const range = k => h('input.nav', { type: 'range', min: 0, max: 1, step: .05, value: T[k], 'aria-label': k, oninput: e => set(k, +e.target.value), onchange: () => ui.snd('stamp') })
  const seg = (k, opts) => { const b = h('div.seg'); const draw = () => [...b.children].forEach((e, i) => e.classList.toggle('sel', T[k] === opts[i][0])); opts.forEach(([v, n]) => b.append(h('button.nav', { onclick: () => { set(k, v); draw(); ui.snd('page') } }, n))); draw(); return b }
  const onoff = [[true, '开'], [false, '关']]
  main.append(h('div.sets',
    row('音乐', range('music')), row('声响', range('sfx')), row('风和水', range('amb')),
    row('文字', seg('textSpeed', [[0, '慢'], [1, '不慢'], [2, '快'], [3, '一下全出来']])),
    row('自动翻页', seg('autoPlay', onoff)),
    row('难度', seg('difficulty', Object.entries(ui.data.difficulty).map(([k, v]) => [k, v.name])), '随时能换，没人笑你'),
    row('战斗自动按准', seg('autoTiming', onoff), '不用掐那个墨圈'),
    row('镜头抖动', seg('shake', onoff)), row('减少动态', seg('reduceMotion', onoff), '界面和镜头都安分些'),
    row('画质', seg('quality', [['auto', '自动'], ['low', '省电'], ['medium', '中'], ['high', '高']]), '有的要重进地图才生效'),
    row('帧率', seg('fps', [[60, '顺'], [30, '省电']]), '三十帧，手机凉快些'),
    row('快捷键', h('button.btn.nav.keysb', { onclick: () => showKeys(ctx) }, '看看'), '用键盘玩的话'),
    canFullscreen() ? row('全屏', h('button.btn.nav', { onclick: toggleFullscreen }, '切换')) : null,
    ctx.S.map ? row('', h('button.btn.nav', { onclick: () => { const c = ctx.pop([h('h3', '回标题？'), h('p', '没存的部分会丢。自动存档还在。'), h('div.acts', h('button.btn.nav', { onclick: () => c() }, '再待会儿'), h('button.btn.pri.nav', { onclick: () => { c(); ctx.close({ act: 'title' }) } }, '回标题'))]) } }, '回标题')) : null,
    h('div.ver-row', { onclick: () => { const t = Date.now(); taps = t - tapT < 900 ? taps + 1 : 1; tapT = t; if (taps >= 5) { taps = 0; ui.toast(togglePerf(ui.game) ? '性能面板开了，截图发我就行' : '性能面板收起来了') } } }, `等风停 ${VERSION_NAME}`)))
}

const slotName = { auto: '自动', 1: '壹', 2: '贰', 3: '叁' }
export const describe = d => `${CHAPTERS[d.ch] || ''}`
const where = d => placeOf(d.map)?.name || (d.ch < 1 ? '深圳 南山' : '路上')

export function savesPage(main, ctx) {
  const { ui } = ctx, list = h('div.saves'), canSave = !!S.map
  for (const s of SLOTS) {
    const d = peek(s); let armed = 0
    list.append(h('div.sv', { style: { '--c': s === 'auto' ? '#2c5a44' : '#c8402f' } }, h('div.no', slotName[s]),
      d ? h('div', h('b', describe(d)), h('small', `${where(d)}　${d.party.map(p => p.lv).join('/')} 级　${fmtTime(d.playtime)}`), h('small', fmtDate(d.savedAt, true))) : h('div', { style: { color: 'var(--fade)' } }, '空格子'),
      h('div.svbs', s !== 'auto' && canSave ? h('button.btn.nav', { onclick: e => {
        if (d && !armed) { armed = 1; e.currentTarget.textContent = '盖掉？'; return }
        ui.game?.syncPos?.(); save(s); ui.snd('stamp'); ui.toast(storage.ok ? '存好了' : '存好了，不过这里关掉就没了。把存档码抄走吧'); ctx.refresh()
      } }, '存') : null, d ? h('button.btn.pri.nav', { onclick: () => ctx.close({ act: 'load', slot: s }) }, '读') : null)))
  }
  // 存档码
  const ta = h('textarea.nav.selectable', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': '存档码', placeholder: '把存档码贴在这里，再按"读这份码"' }), msg = h('span.msg')
  const copy = async good => {
    ta.focus(); ta.select(); ta.setSelectionRange(0, 1e6); let ok = false
    try { ok = document.execCommand('copy') } catch {}
    if (!ok) try { await navigator.clipboard.writeText(ta.value); ok = true } catch {}
    msg.textContent = ok ? good : '没抄成，长按全选复制吧'
  }
  const code = h('div.code', h('div.h3', '存档码'), h('p', '换手机、换电脑、怕丢，就把这串字抄走。你写给一年后的信也在里头。'), ta,
    h('div.acts', canSave ? h('button.btn.nav', { onclick: () => { ui.game?.syncPos?.(); S.savedAt = Date.now(); ta.value = exportCode(); copy('抄好了，发给自己就行') } }, '生成') : null,
      h('button.btn.nav', { onclick: () => ta.value ? copy('抄好了，发给自己就行') : void (msg.textContent = '还没有码') }, '复制'),
      h('button.btn.blue.nav', { onclick: () => { try { decodeCode(ta.value); importCode(ta.value); ui.snd('stamp'); ctx.close({ act: 'loaded' }) } catch (e) { msg.textContent = e.message } } }, '读这份码'), msg))
  if (!storage.ok) main.append(h('p', { style: { color: 'var(--red)', fontWeight: 700, margin: '0 0 12px' } }, '这个窗口不让存东西，关掉就没了。走之前记得抄存档码。'))
  main.append(list, code)
}
