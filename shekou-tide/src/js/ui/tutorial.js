// First-time contextual hints. Each shows once, when its situation first comes up, and leaves as soon as the player has done the thing.
import { h, toggle } from './dom.js';
import { rich } from './glyphs.js';
const T = [
  { id: 'move', when: (c) => !c.v, text: '用 {move} 走动，{look} 看四周', done: (c) => c.moved > 6, min: 2.5 },
  { id: 'sprint', when: (c) => !c.v && c.walkT > 9, text: '按住 {sprint} 跑起来', done: (c) => c.in.down('sprint') },
  { id: 'enter', when: (c) => !c.v && c.near, text: '按 {enter} 上车。整条街的车都能借', done: (c) => !!c.v },
  { id: 'drive', when: (c) => c.v && !c.v.isBoat && !c.v.spec?.pedal, text: '{throttle} 油门，{brake} 刹车和倒车，{steer} 转向', touch: '{steer} 转向，按住 {throttle} 走，{brake} 停车和倒车', done: (c) => c.kmh > 38, min: 2 },
  { id: 'boat', when: (c) => c.v?.isBoat, text: '船没有刹车。松开 {throttle}，提前掉头', done: (c) => c.kmh > 30, min: 3 },
  { id: 'drift', when: (c) => c.v && !c.v.isBoat && c.kmh > 48, text: '转弯时按住 {handbrake} 漂移，松手就能拉直', done: (c) => c.v?.drifting },
  { id: 'boost', when: (c) => c.v && (c.v.boost ?? 0) > 0.55 && c.kmh > 30, text: '冲刺条够了，按 {boost} 冲一把。漂移、擦肩、飞跃都会充气', done: (c) => c.in.down('boost') },
  { id: 'camera', when: (c) => c.v && c.driveT > 40, text: '{camera} 换视角，{radio} 换电台', done: (c) => c.in.down('camera') || c.in.down('radio') },
  { id: 'wanted', when: (c) => c.stars > 0, text: '巡防盯上你了。离开橙色圈，躲进小巷或隧道，等星星熄灭', done: (c) => c.stars === 0, min: 6 },
  { id: 'phone', when: (c) => c.playT > 75 && !c.busy, text: '闲下来就按 {phone} 看手机：接单、换台、拍照都在里面', done: () => false },
  { id: 'map', when: (c) => c.playT > 150 && !c.busy, text: '按 {map} 打开海图，点一下就能导航', done: () => false },
  { id: 'reset', when: (c) => c.v && c.stuckT > 4, text: '卡住了？按 {reset} 把车扶正', done: (c) => c.kmh > 12 },
];
export function createTutorial(ctx, ui, box) {
  const S = ctx.settings, seen = S.tut ||= {}; let cur = null, inCar = false, hush = false, t = 0, gap = 2, lx = null, lz = 0, tick = 0; const c = { moved: 0, walkT: 0, playT: 0, driveT: 0, stuckT: 0, in: ctx.input };
  const show = () => { box.innerHTML = rich(ui.touch && cur.touch || cur.text, ui.device); };
  function hide() { toggle(box, 'off', true); cur = null; gap = 5; }
  return {
    reset() { S.tut = {}; for (const k in seen) delete seen[k]; S.tut = seen; Object.assign(c, { moved: 0, walkT: 0, playT: 0, driveT: 0 }); }, relabel() { if (cur) show(); }, get current() { return cur?.id; },
    update(dt, p) {
      if (S.noTips) return; c.v = p.vehicle; c.kmh = Math.abs(p.speed) * 3.6; c.near = !!ui.nearCar && !ui.nearCar.service; c.stars = ui.stars; c.busy = !!ctx.missions?.active; c.playT += dt;
      if (lx !== null && !c.v) { const d = Math.hypot(p.x - lx, p.z - lz); if (d < 3) c.moved += d; if (d > 0.005) c.walkT += dt; } lx = p.x; lz = p.z; if (c.v) { c.driveT += dt; c.stuckT = c.kmh < 3 && ctx.input.axis.throttle > 0.5 ? c.stuckT + dt : 0; }
      { const quiet = ctx.player?.control === false; if (quiet !== hush) { hush = quiet; if (cur) toggle(box, 'off', quiet); } if (quiet) return; }   // eating, dancing, a scene: no tips over it
      if (cur) { t += dt; if ((t > (cur.min || 1.2) && cur.done(c)) || t > 11 || !cur.when(c) && t > 3) hide(); else if (!!c.v !== inCar && !cur.when(c)) { hide(); gap = 1; } return; }
      if ((gap -= dt) > 0 || tick++ % 10) return; for (const q of T) if (!seen[q.id] && q.when(c)) { cur = q; t = 0; inCar = !!c.v; seen[q.id] = 1; S.save?.(); show(); toggle(box, 'off', false); ui.sound('tip'); break; }
    }, h,
  };
}
