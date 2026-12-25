// 8 旧海岸线 — verb: choose. Three voices shout three directions; only the hand is right. Then dig, then open the tin.
import { shots, reactions, medalOf, clock } from './barks.js';
export default {
  id: 'm8', rides: { van: ['van', { color: 0xd9d2c0, name: '小面' }] }, name: '旧海岸线', desc: '四片海图拼成一条线。沿着它，去挖一个铁盒。', where: 'bingji', tod: 18.7,
  stages: [
    { name: '拼图', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('bingji'), a = P.walk(b, 8); m.ctx.tod = 18.7; k.weather('clear', 4); const cast = [['bing', '炳叔'], ['fang', '芳姐'], ['wei', '老魏'], ['hai', '高海生']]; cast.forEach(([r, n], i) => m.npc(r, { role: r, x: a.x + Math.cos(i * 1.57) * 1.5, z: a.z + Math.sin(i * 1.57) * 1.5, yaw: k.face({ x: a.x + Math.cos(i * 1.57) * 1.5, z: a.z + Math.sin(i * 1.57) * 1.5 }, a), anim: 'talk', name: n }));
      m.car('van', 'van', P.road(b, P.at('plaza')), { color: 0xd9d2c0, name: '小面' }); yield* m.use(a, '去炳记，四片海图凑齐了', '拼海图', { r: 4 });
      yield* m.talk(['老魏|拼上了。这条弯弯的，是水边。', '林潮|水边？这不是商场门口吗？', '高海生|以前是水边。后来填了。', '芳姐|你填的。', '高海生|……我填的。', '炳叔|吵完没有？盒子在哪？', '老魏|从铺子出去，沿着老水边走。', '老魏|走到船头朝着的地方，挖。', '芳姐|七点水秀开始，广场全是人。', '高海生|高俊还不知道不拆了。', '高海生|我把他拉黑了，解不开。', '林潮|那他现在——', '高俊|（远处喇叭）地契是我的——！', '炳叔|上车！五个人挤一挤！'], { npc: cast.map(([r]) => m.npcs[r]), shots: shots(a, b.yaw, { d: 6 }) });
      cast.forEach(([r], i) => { k.board(m.npcs[r], m.cars.van, i + 1); }); yield* m.board('van', '上小面，大家都挤进去了'); d.t0 = m.time; d.wrong = 0; d.right = 0; cast.forEach(([r]) => m.dropNpc(r));
    } },
    { name: '听手的，别听嘴', ride: 'van', *run(m, d) {
      const P = m.places, k = m.kit, who = ['炳叔', '芳姐', '老魏'], R = reactions(m, () => who[Math.floor(m.time / 9) % 3], { every: 13 }); k.setWanted(2); const packs = [];
      const send = () => { const q0 = P.route(k.pos, { x: k.pos.x - Math.sin(k.yaw) * 140, z: k.pos.z - Math.cos(k.yaw) * 140 }), q = P.along(q0, Math.min(P.len(q0), 100)); const v = m.tempCar('suv', { ...q, yaw: k.face(q, k.pos) }, { color: 0xff5a2a, driver: 'ai', name: '海珀车队' }); if (v) packs.push(v); }; send(); send();
      // forks along the old waterline: [right answer, decoy]
      const forks = [['bars', 'villas'], ['towers', 'school'], ['arts', 'hotel'], ['wanghaiE', 'square'], ['plaza', 'depot']].map(([a, b]) => [spot(P, a), spot(P, b)]);
      const shout = [['芳姐|左边！左边近！', '炳叔|右边！右边不塞车！', '高海生|其实……直走也行？'], ['炳叔|这边我天天买菜！', '芳姐|买菜走反的是你！', '高海生|路是我修的，我记得……大概。'], ['高海生|往前！不对，后退！', '芳姐|海生，你闭嘴，用手。', '炳叔|他手也不行！'], ['炳叔|抄小路！', '芳姐|那条小路九八年就没了！', '高海生|……也是我填的。'], ['芳姐|水秀要开始了！', '炳叔|锅没关！我锅没关！', '高海生|阿炳，锅在车上。']];
      const talk = [['芳姐|这条路，以前会湿鞋。', '炳叔|你那双红色的，还赖我赔。', '芳姐|你现在也没赔。'], ['高海生|这楼下面，以前停舢板。', '老魏|石头是我一块一块放的。', '老魏|放一块，海退一步。'], ['高俊|舅舅！你被他们绑架了吗？！', '高海生|我是自己上车的！', '高俊|他被洗脑了！加速！'], ['林潮|所以到底谁先走的？', '炳叔|她。', '芳姐|他。', '老魏|他俩。', '高海生|……挖出来再说。']];
      m.nudge('老魏|嘴会骗人，看我的手。'); let T = m.timer(75, { label: '水秀', on: () => { d.late = true; m.noTimer(); m.nudge('芳姐|迟到了。……没关系，水秀演三场。'); } }); for (let i = 0; i < 5; i++) T.left += P.len(P.route(i ? forks[i - 1][0] : k.pos, forks[i][0])) / 15; T.total = T.left; let sp = 0;
      for (let i = 0; i < forks.length; i++) {
        const [good, bad] = forks[i]; let told = 0, t = 0, wrongDone = false; const last = i === forks.length - 1; const A = m.mark({ x: good.x, z: good.z, kind: 'objective', label: '？' }), B = m.mark({ x: bad.x, z: bad.z, kind: 'objective', label: '？' }); m.banter(shout[i], { prio: 2, queue: true }); if (talk[i]) m.banter(talk[i]);
        for (;;) {
          t += m.dt; told -= m.dt; sp += m.dt; const v = m.cars.van; if (!k.alive(v)) return m.fail('小面散架了。五个人站在路边，吵是谁坐塌的。'); R.tick();
          const e = P.turn(k.yaw, Math.atan2(good.x - k.pos.x, good.z - k.pos.z)), sign = Math.abs(e) > 2.2 ? 'back' : Math.abs(e) < 0.4 ? 'ahead' : e > 0 ? 'left' : 'right';
          if (told <= 0 && t > 2) { told = 8; m.ctx.bus.emit('sign', { who: '老魏', sign, text: '老魏的手势' }); m.sign = sign; }
          const near = k.dist(good) < k.dist(bad) ? A : B; m.show(k.car === v ? '沿着旧海岸线走：看老魏的手势' : '回到小面上', k.car === v ? (wrongDone ? A : near) : { x: v.pos.x, z: v.pos.z }, { left: '老魏指着左边', right: '老魏指着右边', ahead: '老魏往前一劈', back: '老魏在画圈：掉头！' }[m.sign] || ''); m.progress(i, forks.length, '旧海岸线');
          for (const c of packs) if (k.alive(c) && Math.hypot(c.pos.x - k.pos.x, c.pos.z - k.pos.z) < 400) { const pv = k.car?.vel || { x: 0, z: 0 }; k.hunt(c, k.pos, { speed: 19 + Math.min(4, i), vx: pv.x, vz: pv.z }); }
          if (k.dist(good) < 20) { d.right = (d.right || 0) + 1; m.sfx('gate'); break; }
          if (!wrongDone && k.dist(bad) < 24) { wrongDone = true; d.wrong = (d.wrong || 0) + 1; m.unmark(B); m.sfx('bad'); if (m.timerObj) m.timerObj.left = Math.max(5, m.timerObj.left - 8); if (packs.length < 5) send(); m.nudge('老魏|我手都比酸了！那边！'); m.toast('走错了，时间 -8 秒'); }
          if (t > 70 && !wrongDone) { wrongDone = true; m.unmark(B); m.nudge('林潮|我懂了，听手的。'); } yield;
        }
        m.unmark(A); m.unmark(B); if (!last) m.nudge(['老魏|对！这条是老堤！', '老魏|对！我在这里钓过鞋！', '老魏|对对对！手没老！', '老魏|就快到水边了——老水边！'][i]); if (i === 2) { send(); k.setWanted(Math.max(3, k.stars)); m.banter(['老陈|前面的面包车，您好，超载了。', '芳姐|老陈，跟着我们，有糖水喝！', '老陈|……各车注意，改为护送。跟紧。']); } if (i === 3) k.clearWanted();
      }
      m.noProgress(); d.left = d.late ? 0 : m.timerObj?.left || 0; m.noTimer(); k.clearWanted(); d.gate = true;
    } },
    { name: '挖', at: 'dig', *run(m, d) {
      const P = m.places, k = m.kit, g = safe(m, P.at('dig'), P.at('dig'), 1), r = m.rng, a0 = r() * 6.28; let hole = safe(m, { x: g.x + Math.cos(a0) * 8, z: g.z + Math.sin(a0) * 8 }, g); yield* m.goto(P.road(g, g), { text: '把车停到湖边', r: 26, label: '明华轮', stop: true });
      m.npc('wei', { role: 'wei', x: g.x + 2, z: g.z, yaw: 0, anim: 'talk', name: '老魏' }); m.npc('jun', { role: 'jun', x: g.x - 9, z: g.z + 5, yaw: 0, anim: 'dig', name: '高俊' });
      m.banter(['老魏|船头对着的地方，十步以内！', '芳姐|谁的步？', '老魏|八岁的步。', '高俊|我也有铲子！我也有梦想！', '炳叔|让他挖。那边以前是茅厕。']); let tries = 0, junk = 0, js = 0; const finds = ['挖出一只拖鞋。左脚。', '挖出半辆小鲸单车。', '挖出一张九七年的停车票。', '挖出一把很久没人找的钥匙。'];
      m.stay(g, 70, '芳姐|湖在这边！你往哪走？', '大家站在湖边等你，等到水秀演完。'); let beep = 0;
      for (;;) {
        const dd = k.dist(hole), heat = dd < 18 ? 0.3 + 0.7 * (1 - dd / 18) : k.clamp(0.3 - (dd - 18) / 90), can = !k.car && k.dist(g) < 28; js += m.dt; beep -= m.dt; if (can && beep <= 0) { beep = 0.14 + (1 - heat) * 0.9; m.sfx('beep', { pitch: 0.8 + heat * 0.8 }); } m.meter('铁盒味', heat, { color: '#ffd27a', bad: 0 }); m.show(k.car ? '下车，找铁盒' : heat > 0.88 ? '就是这里，挖！' : heat > 0.65 ? '很近了' : '慢慢走，听提示音', { x: g.x, z: g.z }, '越近，声音越急'); m.host.prompt = can ? { key: 'interact', text: '挖' } : null;
        if (can && m.ctx.input?.pressed?.('interact')) { m.ctx.input.consume?.('interact'); m.host.prompt = null; k.control(false); k.anim(m.ctx.player, 'dig'); m.sfx('dig'); yield* m.wait(1.1); k.control(true); if (heat > 0.88) break; m.toast(finds[tries++ % finds.length]); if (tries === 2) m.nudge('炳叔|往水声大的那边一点。'); if (tries === 5) hole = { x: k.pos.x, z: k.pos.z }; }
        if (js > 28 && junk === 0) { junk = 1; m.banter(['高俊|挖到了！金属！是金属！', '高俊|……是井盖。', '高俊|没关系！井盖，也是一种入口！']); } if (js > 60 && junk === 1) { junk = 2; m.banter(['高俊|舅舅，我手起泡了。', '高海生|拿来，我看看。', '高俊|……您好久没看过我的手了。']); } yield;
      }
      d.tries = tries; m.show(''); m.noMeter('铁盒味'); m.host.prompt = null; d.t1 = m.time; try { m.ctx.landmarks?.fountain?.start?.('finale'); } catch { /* cosmetic */ } m.sfx('fanfare'); m.mark({ x: k.pos.x, z: k.pos.z, kind: 'objective', mesh: 'tin', label: '' });
      const a = { x: k.pos.x, z: k.pos.z, y: k.pos.y || 0 }; [['bing', '炳叔', 1.5, 0], ['fang', '芳姐', 0.4, 1.6], ['hai', '高海生', -1.4, 0.7]].forEach(([q, n, x, z]) => m.npc(q, { role: q, x: a.x + x, z: a.z + z, yaw: k.face({ x: a.x + x, z: a.z + z }, a), anim: 'idle', name: n }));
      yield* m.talk(['林潮|挖到了！铁盒！……没有盖子？', '老魏|当年就没找着，拿碟子扣上的。', '炳叔|（从怀里掏出那个圆盖子）', '林潮|这不是你给我垫碗的那个吗！', '炳叔|第二天就捡到了。不好意思讲。', '芳姐|四十年，不好意思讲？', '炳叔|讲了，就得约你们出来。', '老魏|四张纸条。猜谁第一个离开蛇口。', '芳姐|念。老魏，你写的谁？', { who: '老魏', text: '……老魏。', dur: 2 }, '林潮|你写了自己？', '芳姐|我这张写的……阿芳。', '高海生|海生。', { who: '炳叔', text: '阿炳。', dur: 2.2 }, '芳姐|你？你一步都没走过！', '炳叔|没走。可我也没去找过你们。', { who: '老魏', text: '（手抬起来，停住，又放下）', dur: 2.6 }, '高俊|那……地契呢？', '高海生|这张就是。地主有四个。', '芳姐|那这一辈子的糖水，谁请？', '林潮|四个都输了。轮流请。', '炳叔|我怪你们走，怪了几十年。', { who: '炳叔', text: '天天坐门口，对着这条船生气。', dur: 3.4 }, { who: '炳叔', text: '船没动，是海走了。', dur: 5, cam: 'ship', on: () => { m.sfx('hinge'); m.ctx.bus.emit('hinge', {}); } }, { who: '林潮', text: '……那怎么办？', dur: 2.4 }, { who: '炳叔', text: '那就开船去追。', dur: 3.4, close: true }, '炳叔|铺子我退了。钱拿去赎了「明珠号」。', '高海生|咱们偷开过的那条？还浮着？', '炳叔|浮着。跟我一样，吱嘎响。', '炳叔|明天一早。阿潮，你掌舵。'], { npc: [m.npcs.bing, m.npcs.wei, m.npcs.fang, m.npcs.hai], shots: shots(a, m.kit.yaw, { y: a.y, d: 4.4, wide: 11, dur: 5 }) });
      d.wrong ??= 5; d.right ??= 0; d.left ??= 0; d.t0 ??= 0; const time = d.t1 - d.t0, score = Math.round(600 + Math.min(250, d.left * 5) - d.wrong * 90 - d.tries * 20 + (d.wrong === 0 ? 150 : 0)); return { score, medal: medalOf(score, [0, 560, 800]), money: 5000, lines: [['旧海岸线', `${d.right} / 5 个路口`], ['走错', d.wrong + ' 次'], ['下铲', d.tries + 1 + ' 次'], ['水秀', d.left > 0 ? '赶上开场' : '赶上第二场'], ['用时', clock(time)]], unlocks: ['coda'], next: 'coda' };
    } },
  ],
};
const spot = (P, n) => P.road(n === 'wanghaiE' ? { x: 196, z: -711 } : P.at(n));
/** keep the hole on walkable ground */
function safe(m, p, g, wide = 0) { const q = m.ctx.mapq; if (!q?.surfaceAt) return p; for (let i = 0; i < (wide ? 160 : 24); i++) { const a = i * 0.8, r = wide ? i * 0.35 : 8 - i * 0.2, c = i ? { x: g.x + Math.cos(a) * r, z: g.z + Math.sin(a) * r } : p; const s = q.surfaceAt(c.x, c.z); if (s !== 'water' && (!wide || q.isLand(c.x, c.z)) && !m.ctx.colliders?.circle?.(c.x, c.z, 0.5, 0.2, []).length) return c; } return { x: g.x, z: g.z }; }
