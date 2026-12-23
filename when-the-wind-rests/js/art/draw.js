// 真正的绘制入口（不带缓存）。主线程和 worker 共用。
import { Press } from './press.js';
import { EXPR, EXPR_IDS } from './face.js';
import { xiaoman } from './portraits/xiaoman.js';
import { zhouyi } from './portraits/zhouyi.js';
import { ayun } from './portraits/ayun.js';
import { anai } from './portraits/anai.js';
import { luozong } from './portraits/luozong.js';
import { akun } from './portraits/akun.js';
import { sufen, sufen_young } from './portraits/sufen.js';
import { luyiming } from './portraits/luyiming.js';
import { duansanye } from './portraits/duansanye.js';
import { dapeng } from './portraits/dapeng.js';
import { xiaolin } from './portraits/xiaolin.js';
import { shiluozi, cormorant, cat, CAT_COLORS } from './portraits/beasts.js';
import * as ch1 from './enemies/ch1.js';
import * as ch2 from './enemies/ch2.js';
import * as ch3 from './enemies/ch3.js';
import * as ch45 from './enemies/ch45.js';
import { poseWarp, creases } from './enemies/kit.js';
import { drawJiama, JIAMA_IDS, JIAMA_NAMES } from './jiama.js';
import { drawIcon, ICON_IDS, STAMP_IDS } from './icons.js';
import { drawOrnament, ORNAMENT_IDS } from './ornaments.js';

const CAST = { xiaoman, zhouyi, ayun, anai, luozong, akun, sufen, sufen_young, luyiming, duansanye, dapeng, xiaolin, shiluozi, cormorant, cat };
const FOES = Object.fromEntries(Object.entries({ ...ch1, ...ch2, ...ch3, ...ch45 }).filter(([, v]) => v && v.draw));
export const PORTRAIT_IDS = [...Object.keys(CAST), 'monk'], ENEMY_IDS = Object.keys(FOES), POSES = ['idle', 'attack', 'hurt', 'loose'], CAT_COLOR_IDS = Object.keys(CAT_COLORS);
export { EXPR_IDS, JIAMA_IDS, JIAMA_NAMES, ICON_IDS, STAMP_IDS, ORNAMENT_IDS };
export const foeSize = (id) => { const S = FOES[id], pad = S.boss ? 90 : 60; return { w: S.w + pad * 2, h: S.h + 24, foot: 24, boss: !!S.boss }; };

export const DRAW = {
  portrait(id, expr = 'normal', o = {}) {
    if (id === 'monk') {   // 静音管家：直接用纸怪的半身
      const M = FOES.jingyin, q = new Press(768, 1024, { scale: (o.h || 1024) / 1024, seed: 7, colors: M.colors });
      q.at(-196, 34, 0, 1.86, () => M.draw(q, ['angry', 'surprised'].includes(expr) ? 'attack' : ['smile', 'laugh'].includes(expr) ? 'loose' : 'idle')); return q.print();
    }
    let S = CAST[id]; if (!S) return null; if (!EXPR[expr]) expr = 'normal';
    if (S.setup) S = Object.assign(Object.create(S), S.setup(o));
    const p = new Press(768, 1024, { scale: (o.h || 1024) / 1024, seed: S.seed, colors: S.colors });
    S.draw(p, { id: expr, ...EXPR[expr] }, S, o); return p.print();
  },
  paper(id, pose = 'idle', o = {}) {
    const S = FOES[id]; if (!S) return null; if (!POSES.includes(pose)) pose = 'idle';
    const { w, h } = foeSize(id), pad = (w - S.w) / 2;     // 四周留白：前倾后仰都不出画，四个姿势尺寸一致
    const p = new Press(w, h, { scale: o.scale || 1, seed: 7, colors: S.colors, margin: S.boss ? 14 : 11, off: S.boss ? 3.4 : 2.8 });
    p.bend(([x, y]) => [x + pad, y + 24], () => p.bend(poseWarp(pose, S.w, S.h, S.boss ? 1.2 : 1), () => { S.draw(p, pose); if (pose === 'hurt') creases(p, S.w, S.h); }));
    return p.print();
  },
  jiama: (id, _, o) => (JIAMA_IDS.includes(id) ? drawJiama(id, o) : null),
  icon: (id, size) => drawIcon(id, size),
  ornament: (id, _, o) => drawOrnament(id, o),
};
