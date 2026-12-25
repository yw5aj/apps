// Button prompts for the device in use. Text may contain {enter}, {handbrake}… tokens; rich() turns them into key caps, pad buttons or touch icons.
import { esc, icon } from './dom.js';
const KB = { enter: 'F', interact: 'E', jump: '空格', handbrake: '空格', sprint: 'Shift', boost: 'Shift', horn: 'H', camera: 'V', radio: 'R', map: 'M', phone: 'Tab', pause: 'Esc', lookback: 'C', reset: '退格', confirm: '回车', back: 'Esc',
  move: 'W A S D', throttle: 'W', brake: 'S', steer: 'A D', look: '鼠标', lights: 'L', taunt: 'Q' };
const PAD = { enter: 'Y', interact: 'X', jump: 'A', handbrake: 'A', sprint: 'B', boost: 'B', horn: 'RB', camera: 'R3', radio: '→', map: '⧉', phone: '↑', pause: '☰', lookback: 'LB', reset: '—', confirm: 'A', back: 'B', move: '左摇杆', throttle: 'RT', brake: 'LT', steer: '左摇杆', look: '右摇杆', lights: '—', taunt: '—' };
const TOUCH = { enter: ['enter', '上车'], interact: ['hand', '互动'], jump: ['jump', '跳'], handbrake: ['drift', '漂移'], sprint: ['sprint', '跑'], boost: ['boost', '冲刺'], horn: ['horn', '喇叭'], camera: ['view', '视角'], radio: ['radio', '电台'], map: ['map', '小地图'], phone: ['phone', '手机'], pause: ['pause', '暂停'],
  lookback: ['lookback', '回头看'], reset: ['reset', '扶正'], confirm: ['check', '确定'], back: ['back', '返回'], move: ['', '左侧摇杆'], throttle: ['gas', '油门'], brake: ['brake', '刹车'], steer: ['', '左侧摇杆'], look: ['', '右侧拖动'], lights: ['light', '车灯'], taunt: ['', ''] };
const PADCLS = { A: 'pa', B: 'pb', X: 'px', Y: 'py' };
export function glyph(action, device = 'kb') {
  if (device === 'touch') { const [i, n] = TOUCH[action] || ['', action]; return `<span class="key tk">${i ? icon(i) : ''}${esc(n)}</span>`; }
  if (device === 'pad') { const k = PAD[action] || action; return `<span class="key pk ${PADCLS[k] || ''}">${esc(k)}</span>`; }
  return (KB[action] || action).split(/ (?=[A-Z])/).map((k) => `<kbd class="key">${esc(k)}</kbd>`).join('');
}
export const rich = (text, device) => esc(text).replace(/\{(\w+)\}/g, (m, a) => (a in KB ? glyph(a, device) : m));
/** Rows for the 操作 screen: [label, action…] */
export const CONTROL_ROWS = [
  ['走路', [['走动', 'move'], ['看四周', 'look'], ['跑', 'sprint'], ['跳', 'jump'], ['上车 / 下车', 'enter'], ['说话 / 互动', 'interact']]],
  ['开车', [['油门', 'throttle'], ['刹车 / 倒车', 'brake'], ['转向', 'steer'], ['手刹漂移', 'handbrake'], ['氮气冲刺', 'boost'], ['喇叭', 'horn'], ['回头看', 'lookback'], ['把车扶正', 'reset']]],
  ['随身', [['切换视角', 'camera'], ['换电台', 'radio'], ['手机', 'phone'], ['大地图', 'map'], ['暂停', 'pause']]],
];
