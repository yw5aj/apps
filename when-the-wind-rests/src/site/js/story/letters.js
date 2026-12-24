// 信件与回执的内容。id -> {
//   from 寄件人, to 收件人, addr 收件地址, date 落款日期, paper: 'line'|'kraft'|'stone'|'graph'|'blue' 信纸,
//   env: {returns: 退件戳数, stain: 油渍, worn: 收件人磨掉}, body 正文(\n 分行，空行分段), sign 落款,
//   hand: 收件人在回执上写字的笔迹（ui/handwrite.js HANDS）, hold: true=玩家长按来写
// }
// 编剧可在 story/scripts/letters.js 里 export default 同样结构的对象，会按字段覆盖这里（见 main.js）。
export const LETTERS = {
  akun: { from: '阿木', to: '阿坤', addr: '大理古城 人民路下段', date: '五年前 冬', paper: 'line', env: { returns: 10 }, hand: 'akun', mark: '~', sign: '阿木', body: '副歌的鼓点我想出来了。\n\n咚　哒　咚咚　哒\n咚　哒　咚咚　——\n\n中间空的那一下，别让别人填。\n那一下是等你换气的。\n\n我现在卖瓷砖。你要装修，七折。' },
  sufen: { from: '杨小满', to: '杨素芬', addr: '喜洲镇 周城村', date: '九年前 小满', paper: 'graph', env: { returns: 3 }, hand: 'sufen', sign: '小满（十八岁）', body: '妈：\n\n我走了。车票是我自己买的，钱是帮三婶算账挣的。\n\n我怕我像你一样，一辈子只染一种蓝。' },
  luyiming: { from: '老同学', to: '陆一鸣', addr: '苍山 半山腰', date: '去年 秋', paper: 'blue', env: { returns: 6 }, hand: 'luyiming', sign: '', body: '没什么事，就是想起你了。' },
  shiluozi: { from: '洱海底下', to: '玉局峰上的人', addr: '玉局峰上', date: '一千二百年', paper: 'stone', env: { returns: 40, worn: true }, hand: 'ayun', sign: '', body: '你每回吹，水都往我这边挤，怪沉的。\n别吹了，手酸不酸？\n你当你一回都没见着我。\n云落下来就是雨。\n\n这一千二百年，每一场雨，我都收到了。' },
  zhouyi: { from: '周逸', to: '周逸', addr: '深圳 南山', date: '十年前 冬', paper: 'line', env: { returns: 10, stain: true }, hand: 'zhouyi', hold: true, sign: '周逸（二十二岁）', body: '你要是专程来取这封信的，说明你终于请到假了，恭喜。\n\n我没什么要紧事。\n\n今天洱海风很大，我吃了两个喜洲粑粑，坐了一下午，一次都没想以后。\n\n不知道你现在还会不会这样。\n会的话，就不用回信了。' },
}
/** 合并编剧的覆盖 */
export function mergeLetters(o) { for (const k in o) LETTERS[k] = { ...LETTERS[k], ...o[k], env: { ...LETTERS[k]?.env, ...o[k].env } } }
