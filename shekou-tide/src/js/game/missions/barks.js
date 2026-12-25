// Short reactions while driving. `who` = whoever is in the car or on the phone. Shuffle bags in dialogue.js keep them from repeating.
export const BARKS = {
  小满: {
    crash: ['小满|那声音是车还是你？', '小满|没事，它本来就有个坑。', '小满|保险杠也是耗材。', '小满|你刚跟那根柱子聊了什么？', '小满|我听见钱掉了。'],
    near: ['小满|贴这么近，他要收你房租。', '小满|哇，这缝我电驴都不敢钻。', '小满|漂亮！我手心出汗了。', '小满|刚才那下我闭眼了。', '小满|后视镜都吓得收起来了。'],
    drift: ['小满|轮胎在唱歌，还跑调。', '小满|这弯抹得，跟刮肠粉一样。', '小满|横着走？你是螃蟹？', '小满|好看！再来一个！'],
    air: ['小满|飞了飞了飞了！', '小满|这车没买机票啊！', '小满|落地轻点，它膝盖不好。'],
    ped: ['小满|人家起来骂你了，精神真好。', '小满|道歉！开着窗道歉！'],
    prop: ['小满|那摊子是老张的，他天天换新。', '小满|单车倒了一排。运维要骂人了。'],
    slow: ['小满|旁边有个遛狗的超过你了。', '小满|你在等什么，退休？'],
    stars: ['小满|巡防来了。先笑一个，再踩油门。', '小满|后面闪灯那个，不是来给你照路的。'],
  },
  芳姐: {
    crash: ['芳姐|这笔记你头上。', '芳姐|我的车灯三十八一个。', '芳姐|开车，不是打鼓。'],
    near: ['芳姐|嗯。这个距离，像样。', '芳姐|有我年轻时一半。'],
    drift: ['芳姐|轮胎不要钱啊？……再来。', '芳姐|花哨。但是准。'],
    air: ['芳姐|计价器离地不算公里。'], ped: ['芳姐|客人在路边，不在车头上。'], prop: ['芳姐|那是公家的，你赔。'],
    slow: ['芳姐|再慢，天就亮了。'], stars: ['芳姐|老陈的车队。他欠我一首歌。'],
  },
  老魏: {
    crash: ['老魏|撞一下也好，对准了。', '老魏|船到桥头，自然撞。'], near: ['老魏|差之毫厘，刚刚好。', '老魏|吊钩过针眼，就这感觉。'],
    drift: ['老魏|甩起来了！收钩！'], air: ['老魏|起吊——起得有点高。'], ped: ['老魏|吊臂下面不要站人嘛。'], prop: ['老魏|旧的不去，新的不倒。'],
    slow: ['老魏|慢工出细活，但这不是活。'], stars: ['老魏|三十六计，倒车为上。'],
  },
  炳叔: {
    crash: ['炳叔|我的锅在后面！', '炳叔|车可以坏，碗不行。'], near: ['炳叔|哇，靓仔，好险。', '炳叔|你跟你妈一个开法。'],
    drift: ['炳叔|汤都给你甩成奶昔了。'], air: ['炳叔|我脚呢？我脚在哪？'], ped: ['炳叔|对唔住啊！回头请你喝糖水！'], prop: ['炳叔|那个凳是我的吧？'],
    slow: ['炳叔|我煮一锅红豆都比你快。'], stars: ['炳叔|老陈啊？他爱喝马蹄爽。'],
  },
  客: {
    crash: ['乘客|这……算在车费里吗？', '乘客|我刚买的椰子！', '乘客|师傅，那是墙。'], near: ['乘客|妈呀！……再来一次？', '乘客|我看见对面司机的早餐了。'],
    drift: ['乘客|师傅，路是直的吧？', '乘客|哇，窗外怎么是横的。'], air: ['乘客|我们是不是没在地上？'], ped: ['乘客|他还追着骂呢，体力真好。'], prop: ['乘客|这条路刚才有摊子的吧。'],
    slow: ['乘客|师傅，我走路去都到了。', '乘客|后面在按喇叭，是按你。'], stars: ['乘客|他们是在追我们吗？好刺激。'],
  },
  小珀: {
    crash: ['小珀|检测到碰撞。成长总是痛的。', '小珀|车漆是外在，内核要稳。'], near: ['小珀|边界感，就是竞争力。'], drift: ['小珀|横向发展，也是发展。'],
    air: ['小珀|您已脱离地面。请保持落地能力。'], ped: ['小珀|请尊重每一位潜在客户。'], prop: ['小珀|障碍已转化为经验。'], slow: ['小珀|您的速度低于行业平均。'], stars: ['小珀|您正在被市场关注。'],
  },
};
/** hooks car events up to one speaker; get() lets the speaker change mid-mission */
export function reactions(m, get, { every = 9 } = {}) {
  let cool = 4; const fire = (kind) => { if (cool > 0 || m.dlg.current?.prio > 1) return; const who = get(); const pool = BARKS[who]?.[kind]; if (!pool) return; cool = every; m.bark(`${who}.${kind}`, pool); };
  const mine = (v) => v && v === m.kit.car; let slow = 0;
  m.on('vehicle:crash', (e) => { if ((mine(e.v) || mine(e.other)) && (e.impulse ?? 5) > 4) { m.stats.crash++; fire('crash'); } });
  m.on('near:miss', () => { m.stats.near++; if (m.rng() < 0.5) fire('near'); }); m.on('drift', (e) => { m.stats.drift += e.score || 0; if ((e.score || 0) > 150) fire('drift'); });
  m.on('air', (e) => { m.stats.air += e.time || 0; if ((e.time || 0) > 0.7) fire('air'); }); m.on('ped:hit', () => fire('ped')); m.on('prop:break', () => { if (m.rng() < 0.25) fire('prop'); }); m.on('wanted', (e) => { if (e.level > e.prev) fire('stars'); });
  return { tick() { cool -= m.dt; if (m.kit.car && m.kit.speed < 4) slow += m.dt; else slow = 0; if (slow > 11) { slow = 0; fire('slow'); } }, quiet(s) { cool = Math.max(cool, s); } };
}
/** cinematic shots round a point: wide, then two close singles. The camera rig gets {from,to,look,dur,fov}. */
export function shots(p, yaw = 0, { d = 5, h = 1.6, wide = 9, y = 0, dur = 3.4 } = {}) {
  const at = (a, r, H) => [p.x + Math.sin(yaw + a) * r, y + H, p.z + Math.cos(yaw + a) * r], look = [p.x, y + 1.35, p.z];
  return [{ from: at(0.9, wide, h + 1.6), to: at(0.6, wide * 0.8, h + 1), look, dur, fov: 48 }, { from: at(-0.7, d * 0.8, h), to: at(-0.55, d * 0.72, h), look, dur, fov: 38 }, { from: at(0.55, d * 0.85, h + 0.1), to: at(0.7, d * 0.75, h), look, dur, fov: 38 }];
}
export const medalOf = (score, [b, s, g]) => score >= g ? 3 : score >= s ? 2 : score >= b ? 1 : 0;
export const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
/** seconds a decent driver needs for a route: used for every timer so numbers follow the real map */
export const par = (len, mps = 15) => len / mps;
