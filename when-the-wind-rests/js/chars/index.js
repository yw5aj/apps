// 角色入口。用法见 docs/TECH.md 第 3 节。createChar 同步返回；网格数据异步到位（c.ready），提前 preload(ids) 就不会闪一下。
import { Human, CharBase } from './human.js';
import { load } from './load.js';
import { shared } from './material.js';
import { wind } from './rig.js';
import { CLIPS } from './clips.js';

import { Cat, Cormorant, Shiluozi, CAT_COLORS, CAT_COLOR_IDS, BEAST_CLIPS } from './beasts.js';

const SPECIAL = { cat: (id, o) => new Cat(o), cormorant: (id, o) => new Cormorant(o), shiluozi: (id, o) => new Shiluozi(o) }; 
export const CHAR_IDS = ['zhouyi', 'xiaoman', 'ayun', 'anai', 'luozong', 'duansanye', 'sufen', 'akun', 'luyiming', 'dapeng', 'xiaolin', 'monk', 'tourist1', 'tourist2', 'tourist3', 'tourist4', 'villager1', 'villager2', 'villager3', 'villager4', 'child1', 'child2', 'worker1', 'worker2', 'worker3', 'worker4', 'rider', 'rider2', 'shiluozi', 'cormorant', 'cat'];
export function createChar(id, opts = {}) { return SPECIAL[id] ? SPECIAL[id](id, opts) : new Human(id, opts); }
export const preload = ids => Promise.all((ids || CHAR_IDS).map(id => load(id)));
/** 引擎每帧调一次：全局风（影响头发、裙摆、飘带）。不调则保持微风 */
export const setWind = (x, z, s) => { wind.x = x; wind.z = z; wind.s = s; };
export const tick = () => {}; // 兼容旧调用；shader 时间已自走
/** 角色补光 0..0.4，夜景可加大 */
export const setFill = k => { shared.uFill.value = k; };
/** 某角色可用的动作名 */
export const clipsOf = id => Object.keys(BEAST_CLIPS[id] || CLIPS);
export { CLIPS, CAT_COLORS, CAT_COLOR_IDS, wind };

export { restoreFaces } from './face.js';
