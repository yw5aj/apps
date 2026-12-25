// 春节空城: the calendar from 腊月二十八 to 初八, the handful of people who stayed, travellers with their suitcases, and the show over the bay.
export const DAYS = ['除夕', '大年初一', '大年初三', '大年初五', '大年初七', '初八'];
/** People who stayed. Lines go round in order; `first` is only said once per holiday. */
export const STAY = [
  { id: 'guard', role: 'patrol', name: '值班的保安老周', at: 'plaza', anim: 'idle', first: '新年好！今天广场就我一个人站岗，连鸽子都放假了。', lines: ['我跟我女儿视频，让她看看，这么大个广场，现在归我管。', '初八他们回来，会嫌我把地拖得太亮。', '你慢慢逛。整座城，今天不赶时间。', '往年这时候我也想家。今年好，家里人都过来了，在包饺子。'] },
  { id: 'pair', role: 'tourist', name: '远道来的两口子', two: 'expat', at: 'seapark', anim: 'talk', first: '我们坐了十一个小时车过来看海，结果海边一个人都没有，像包场了。', lines: ['他说深圳的春节最安静，我还不信。现在信了。', '能帮我们拍一张吗？背景不用等人走开，太好了。', '我们打算每年都挑大家回家的时候来。', '晚上海上有烟花，听说是不出声的。挺好，她怕响。'] },
  { id: 'elder', role: 'grandparent', name: '散步的阿婆', at: 'park', anim: 'idle', first: '后生仔，新年快乐！来，这个利是你拿着，不许推。', gift: 88, lines: ['我儿子在国外，三点跟我视频。我提前两个钟头就坐这里等信号。', '以前这里过年，船上的汽笛会一起响。现在静静的，也好听。', '年糕我蒸多了。一蒸就是一大锅，手改不过来。你拿两块。', '你妈妈有没有叫你多穿一件？那我替她叫。'] },
  { id: 'rider', role: 'rider', name: '没回家的骑手阿顺', at: 'bars', anim: 'phone', first: '新年快乐！今天的单，三倍钱，零红灯。', lines: ['我妈问我怎么不回。我说路上空，我想多跑两圈。', '有个客人备注写「骑手自己吃」。是一整只烧鸡。', '初五我就飞回去了，机票便宜一半，我算过的。', '路这么宽，我第一次敢骑中间。'] },
  { id: 'clerk', role: 'vendor', name: '便利店的小林', at: 'mall', anim: 'idle', first: '欢迎光……哇，今天第一个客人！', lines: ['关东煮我自己吃了一半，别告诉店长。店长也回家了。', '半夜来的人都会多聊两句。平时扫了码就走。', '我把收音机调到有人说话的台，就不觉得空了。', '初八换班，我睡到初十。'] },
  { id: 'cleaner', role: 'worker', name: '扫街的刘姐', at: 'square', anim: 'dig', first: '新年好！今天扫地，扫完它真的是干净的。', lines: ['平时扫一遍，回头又有了。这几天，一片叶子能躺一整天。', '我跟我老公说，城市放假的样子，只有我们看得见。', '晚上几个没回家的约好了，一人带一个菜。你来不来？'] },
];
export const EXODUS = ['妈，我上地铁了！', '这箱是腊肠，这箱也是腊肠。', '身份证！身份证带了没有！', '五个小时站票，值！', '猫寄在宠物店，比我住得好。', '阳台的花托给保安了。', '初八见啊！'], RETURN = ['开工利是！老板站门口发呢。', '胖了四斤，都是我妈的。', '电梯又要排队了，真好。', '路上开始堵了，这才像深圳。'];

export function createSpringWorld(ctx, api, dress, fw) {
  const posts = STAY.map((s) => ({ ...s, npc: null, n: 0, said: false, p: null })); let scan = 0, near = null, showT = 0, said = 0, barkT = 6; const me = () => ctx.player?.pos || ctx.focus; let mesh = null;
  const spot = (s) => { if (s.p) return s.p; const P = ctx.missions?.places; if (!P) return null; const a = P.at(s.at); return s.p = P.walk({ x: a.x + 6, z: a.z + 6 }, 26, ctx.rng ? ctx.rng(s.id.length * 977 + 13) : ctx.rand); };
  function drop(s) { if (s.npc) ctx.peds?.remove?.(s.npc); if (s.mate) ctx.peds?.remove?.(s.mate); s.npc = s.mate = null; }
  function talk(s) {
    let text; if (!s.said) { s.said = true; text = s.first; said++; } else text = s.lines[s.n++ % s.lines.length]; const L = { who: s.name, text }; if (ctx.missions?.dialogue?.say) ctx.missions.dialogue.say([`${s.name}|${text}`], { prio: 2, resume: false, queue: false }); else ctx.ui?.subtitle?.(L.who, text, 4); s.npc?.setAnim?.('talk'); s.talkT = 3.5; const p = me(); s.npc?.setYaw?.(Math.atan2(p.x - s.npc.pos.x, p.z - s.npc.pos.z));
    if (s.gift && !s.gave) { s.gave = true; api.pay(s.gift, '阿婆的利是'); } if (said === posts.length && !api.greeted) { api.greeted = true; api.pay(188, '留守的人都见过了'); ctx.bus.emit('toast', { text: '留在城里的人，你都打过招呼了', icon: 'star' }); }
  }
  function people(dt) {
    const p = me(), foot = !ctx.player?.vehicle; if ((scan -= dt) <= 0) { scan = 0.4; for (const s of posts) { const q = spot(s); if (!q) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (!s.npc && d < 95 && d > 5 || !s.npc && api.fresh && d < 95) { s.npc = ctx.peds?.spawnNPC?.({ role: s.role, x: q.x, z: q.z, yaw: q.yaw, anim: s.anim, name: s.name, prop: s.role === 'rider' ? 'phone' : null }) || null; if (s.npc && s.two) s.mate = ctx.peds.spawnNPC({ role: s.two, x: q.x + Math.cos(q.yaw) * 0.95, z: q.z - Math.sin(q.yaw) * 0.95, yaw: q.yaw - 0.7, anim: 'listen' }); } else if (s.npc && d > 140) drop(s); } api.fresh = false; }
    near = null; let bd = 3; for (const s of posts) { if (!s.npc || s.npc.removed) continue; if (s.talkT > 0 && (s.talkT -= dt) <= 0) s.npc.setAnim?.(s.anim); const d = Math.hypot(s.npc.pos.x - p.x, s.npc.pos.z - p.z); if (foot && d < bd) { bd = d; near = s; } if (d < 9) s.npc.lookAt?.(ctx.player); }
    const ok = near && !ctx.missions?.prompt && ctx.state.mode === 'play'; ctx.ui?.setPrompt?.('season', ok ? 'interact' : null, '说声新年好', 1); if (ok && ctx.input?.pressed?.('interact')) { ctx.input.consume?.('interact'); talk(near); }
  }
  /** Suitcases rolling behind some of the walkers on the last days before the holiday. */
  function trolleys() {
    if (!mesh) { mesh = dress.manual('suitcase'); } const M = mesh, L = ctx.peds?.list || []; let n = 0; if (api.phase === 'exodus' || api.phase === 'return') for (const p of L) { if (n >= M.cap || p.npc && !p.luggage || p.seat || p.mode === 'down' || p.lodD > 75 || (!p.luggage && (p.id * 13) % 10 > 5) || p.role === 'jogger' || p.role === 'rider' || p.role === 'patrol' || p.role === 'kid') continue; const s = Math.sin(p.yaw), c = Math.cos(p.yaw), roll = p.speed > 0.2; M.put(n++, p.pos.x - s * 0.52 - c * 0.3, p.pos.y, p.pos.z - c * 0.52 + s * 0.3, p.yaw, roll ? 0.38 : 0, 0.85 + (p.id % 4) * 0.1, ['#c4482f', '#2f6f8f', '#3a3f46', '#d9a53a', '#5a8a5c', '#d8d3c6', '#8a4f7d'][p.id % 7]); } for (const b of api.luggage) { const v = b.v; if (n >= M.cap || !v || v.removed) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw); M.put(n++, v.pos.x + b.x * c + (b.z - 0.45) * s, v.pos.y + b.y + 0.17, v.pos.z - b.x * s + (b.z - 0.45) * c, v.yaw + b.yaw, Math.PI / 2 - (v.pitch || 0), 0.95, ['#c4482f', '#2f6f8f', '#d9a53a', '#5a8a5c', '#3a3f46'][b.c % 5]); } M.done(n);
  }
  return {
    posts, get met() { return said; }, talk, get near() { return near; },
    update(dt) {
      if (api.phase === 'empty') people(dt); else { for (const s of posts) if (s.npc) drop(s); ctx.ui?.setPrompt?.('season', null); } trolleys(); if ((barkT -= dt) <= 0) { barkT = 7 + ctx.rand() * 6; const l = api.phase === 'exodus' ? EXODUS : api.phase === 'return' ? RETURN : null; if (l) { const p = me(), q = ctx.peds?.nearest?.(p.x, p.z, 16, (o) => !o.npc && o.mode === 'walk'); if (q) ctx.peds.bark(q, l[(ctx.rand() * l.length) | 0]); } }
      const h = ctx.tod, on = api.phase === 'empty' && (api.showNow || h > 19.8 && h < 21.4) && ctx.weather.rain < 0.3; if (on) { if (!showT) { showT = 1; ctx.bus.emit('toast', { text: '海上烟花开始了。静音的，看就好', icon: 'star' }); } const x = h > 21.1 ? 1 : 0.35 + 0.25 * Math.sin(h * 40), t = fw.show(dt, 360, 130, api.showNow ? 0.8 : x); if (t && ctx.settings?.seasonBang) ctx.audio?.play?.('thud', { x: 360, z: 130, vol: 1.6, pitch: 0.45, delay: 2.4 }); } else showT = 0;
    },
    clear() { for (const s of posts) { drop(s); s.said = false; s.n = 0; s.gave = false; } said = 0; api.greeted = false; ctx.ui?.setPrompt?.('season', null); mesh?.done(0); near = null; },
  };
}
