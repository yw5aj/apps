// Jobs that only exist in their season. Same shape as js/game/gigs/*.js; registered through ctx.missions.addGig.
// Spring: 赶高铁 (just before the holiday), 空城全速, 红包雨. Typhoon: 收单车, 抢救大排档, 最后一单, and 复工 the morning after.
import { reactions, medalOf, par, clock } from './missions/barks.js'; import { pick } from './gigs/taxi.js';

const TRAVEL = [['拖两个箱子的小程', '一箱衣服，一箱给我妈的降噪耳机。她说我爸打呼噜。', '赶上了！初八请你喝早茶！'], ['抱着猫包的阿雯', '猫也回家过年，它有自己的座位，我站着。', '谢谢！它说谢谢，它一般不说。'], ['扛腊肠的老吴', '全是腊肠。我们家不缺腊肠，缺我。', '这根给你。推什么推，大过年的。'], ['一家三口', '爸爸，海会不会也放假呀？', '叔叔再见！海也再见！'], ['抱着吉他的小赵', '五年没回去了。今年写了首歌，想唱给奶奶听。', '到了到了……谢谢你啊，兄弟。'], ['提着蛋糕的双胞胎', '我们俩生日就在除夕。每年都是全国一起放烟花。', '蛋糕没歪！你是神仙！']];
const LAST = [['港口值班室的阿坤', '值夜班的人，最怕风大，第二怕没夜宵。', '还是热的……你从外面走进来的？坐，把毛巾拿去。'], ['守气象站的小叶', '我在看雷达。云图好看，像一碗转起来的双皮奶。', '一整晚都在报风，第一次有人问我饿不饿。'], ['电力抢修队', '我们八个人在车里等风小一点，灯一灭我们就下去。', '兄弟们，糖水到了！……全城的灯，今晚算你一份。']];
const hop = (a, f) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function createSeasonGigs(ctx, S, dress) {
  const has = (...ph) => () => ph.includes(S.phase);
  // ───────────────────────── spring ─────────────────────────
  const train = {
    id: 'sp_train', name: '赶高铁', icon: 'taxi', where: 'square', desc: '节前最后一天，满街都是箱子。把人和行李送到地铁口，别让箱子飞了。', when: has('exodus'), phases: ['exodus'], rides: { car: ['mpv', { name: '七座车' }] },
    stages: [{ name: '送站', *run(m, d) {
      const k = m.kit, P = m.places, metros = (ctx.MAP.pois || []).filter((p) => p.kind === 'metro'); d.n = 0; d.kept = 0; d.bags = 0; d.earned = 0; if (!k.car || k.car.isBike || k.car.isBoat) { m.car('car', 'mpv', P.road(k.pos), { name: '七座车' }); m.nudge('小满|七座车借你。后备箱？今天车顶才是后备箱。'); yield* m.board('car', '上七座车'); }
      const R = reactions(m, () => '客', { every: 16 }), who = hop([...TRAVEL], m.rng); m.later(() => { S.luggage.length = 0; }); m.guard({ cond: () => !k.car, nudge: '小满|车！箱子还在车顶！', grace: 25, hint: '回到车上', fail: 'quit' });
      for (let i = 0; i < 5; i++) {
        const [name, open, bye] = who[i % who.length], a = pick(m, k.pos, 80, 210), from = P.road(a), w = P.walk(from, 8, m.rng), far = metros.map((q) => ({ q, d: Math.hypot(q.x - from.x, q.z - from.z) })).filter((q) => q.d > 260).sort((x, y) => x.d - y.d)[m.rng.int(0, 1)] || { q: metros[0] }, to = P.road(far.q), bags = 2 + Math.min(3, i);
        m.npc('fare', { role: ['office', 'student', 'worker', 'parent', 'youth', 'student'][i], x: w.x, z: w.z, yaw: w.yaw, anim: 'wave', name }); if (m.npcs.fare) m.npcs.fare.luggage = true;
        yield* m.goto(from, { text: `去接${name}`, sub: `${bags} 件行李`, r: 9, stop: true, label: name, kind: 'person', while: () => R.tick() }); k.board(m.npcs.fare, k.car, 2); m.dropNpc('fare'); m.sfx('door'); const v = k.car, top = (v.spec?.h || 1.7) - 0.02; S.luggage.length = 0;
        for (let b = 0; b < bags; b++) S.luggage.push({ v, x: (b % 2 ? 0.34 : -0.34), y: top + (b >> 2) * 0.36, z: 0.5 - (b >> 1) % 2 * 0.95, yaw: m.rng.range(-0.12, 0.12), c: b }); const L = P.len(P.route(from, to)); let hit = 0, loose = null; const T = m.timer(par(L, 9.4) + 16, { label: '发车前' });
        const off = m.on('vehicle:crash', (e) => { if ((e.v !== v && e.other !== v) || (e.impulse ?? 0) < 4.5 || hit > 0 || !S.luggage.length) return; hit = 1.6; S.luggage.pop(); m.toast('箱子飞了一个！回头捡得到'); loose = m.mark({ x: v.pos.x - Math.sin(v.yaw) * 5, z: v.pos.z - Math.cos(v.yaw) * 5, kind: 'gig', label: '掉的箱子', r: 5 }); loose.o = dress.add({ kind: 'suitcase', x: loose.x, y: k.pos.y || 0, z: loose.z, yaw: 1, s: 1, roll: 1.45, tint: '#c4482f' }); loose.drop = () => { dress.drop(loose.o); m.unmark(loose); loose = null; }; });
        yield* m.say([`${name}|${open}`]); yield* m.goto(to, { text: `送到${far.q.name}`, sub: '发车前赶到，箱子别掉', r: 11, stop: true, label: far.q.name, while: () => { R.tick(); hit -= m.dt; m.meter('行李', S.luggage.length / bags, { color: '#ffd27a', bad: 0.5 }); if (loose && k.dist(loose) < 5.5 && k.speed < 9) { loose.drop(); S.luggage.push({ v, x: 0, y: top, z: 0, yaw: 0.2, c: 4 }); m.toast('捡回来了'); m.sfx('pickup'); } } });
        off(); loose?.drop(); const ok = T.left > 0, kept = S.luggage.length; m.noTimer(); m.noMeter('行李'); S.luggage.length = 0; const pay = Math.round((ok ? 60 + L * 0.06 + T.left : 25) * (0.4 + 0.6 * kept / bags)); d.n += ok ? 1 : 0; d.kept += kept; d.bags += bags; d.earned += pay; m.host.gigScore(m, d.earned); m.pay(pay, ok ? '赶上了' : '改签'); m.sfx(ok ? 'cash' : 'bad'); m.progress(i + 1, 5, '送走'); yield* m.say([ok ? `${name}|${bye}` : `${name}|没事，下一班。我妈锅里热着呢。`]);
      }
      yield* m.say(['小满|最后一个也送走了。', '小满|诶，你有没有觉得……街上一下子没声音了？']); S.afterGig = 'empty'; return train.settle(d);
    } }], settle: (d) => ({ score: d.earned || 0, medal: medalOf(d.n || 0, [2, 4, 5]), lines: [['赶上车', `${d.n || 0} / 5`], ['行李', `${d.kept || 0} / ${d.bags || 0} 件`], ['收入', '¥' + (d.earned || 0)]] }),
  };
  const lap = {
    id: 'sp_lap', name: '空城全速', icon: 'race', where: 'square', desc: '一年只有这几天，整座城的路都是你的。从太子湾跑到海上世界再跑回来。', when: has('empty'), phases: ['empty'], rides: { car: ['sport', { name: '海珀 GT' }] },
    stages: [{ name: '起点', *run(m) { const k = m.kit, P = m.places; if (!k.car || k.car.isBike || k.car.isBoat) { m.car('car', 'sport', P.road(k.pos), {}); m.nudge('小满|高俊回老家了，车钥匙在我这。别跟他说。'); yield* m.board('car', '上车'); } yield* m.goto(P.road('square', P.at('culture')), { text: '去起点：街心公园', r: 11, stop: true, label: '起点', kind: 'race' }); yield* m.say(['小满|全城绿灯，一辆车都没有。', '林潮|那不是很没意思？', '小满|你跑完再说这话。']); } },
      { name: '全城', *run(m) {
        const k = m.kit, P = m.places, via = ['culture', 'mall', 'ferry', 'grid', 'depot', 'bars', 'plaza', 'seapark', 'arts', 'hotel', 'depot', 'square'], G = P.gates(P.routeVia([k.pos, ...via.map((n) => P.road(n))]), 165).filter((g, i, a) => !i || Math.hypot(g.x - a[i - 1].x, g.z - a[i - 1].z) > 60); let L = 0, q = k.pos, top = 0; for (const g of G) { L += Math.hypot(g.x - q.x, g.z - q.z); q = g; }
        m.guard({ cond: () => !k.car, nudge: '小满|车在后面！', grace: 20, hint: '回到车上', fail: '起点还停着一辆 GT，门开着。' }); if (ctx.wanted) { const was = ctx.wanted.enabled; ctx.wanted.enabled = false; m.later(() => { ctx.wanted.enabled = was; }); } m.guard({ cond: () => { top = Math.max(top, k.speed); return false; } });
        const says = { 5: '小满|看见没有，望过去一辆车都没有。', 14: '小满|红灯笼一盏一盏往后退，像倒带。', 24: '小满|我收回那句话。你开吧，我不说话了。' }, r = yield* m.race(G, { r: 14, text: '冲过每个检查点', on: (i) => { if (says[i]) m.banter([says[i]]); } }); if (!r) return; const gold = L / 20, medal = r.time <= gold ? 3 : r.time <= gold * 1.2 ? 2 : r.time <= gold * 1.65 ? 1 : 0;
        yield* m.say([['小满|慢慢开也对。这么空的城，看一眼少一眼。'], ['小满|铜牌！路灯给你鼓掌！'], ['小满|银牌！整条望海路就听见你一个人！'], ['小满|金牌！！初八他们回来，谁都不会信的！']][medal]); return { score: Math.round(1e5 / r.time), time: r.time, medal, money: [150, 400, 800, 1500][medal], lines: [['用时', clock(r.time)], ['极速', Math.round(top * 3.6) + ' 公里/时'], ['金牌线', clock(gold)]] };
      } }],
  };
  const packets = {
    id: 'sp_packets', name: '红包雨', icon: 'gig', where: 'plaza', desc: '街坊走之前，在空荡荡的城里藏了一路红包。两分半钟，能捡多少是多少。', when: has('empty'), phases: ['empty'], rides: { car: ['roadster', {}] },
    stages: [{ name: '捡红包', *run(m, d) {
      const k = m.kit, P = m.places; if (!k.car || k.car.isBoat) { m.car('car', 'ebike', P.road(k.pos), {}); yield* m.board('car', '骑上电驴'); } d.n = 0; d.sum = 0; let chain = 0, heat = 0, best = 0; const R = [], c0 = { x: k.pos.x, z: k.pos.z }; m.later(() => { S.packets.length = 0; });
      // a trail that always leads on: each packet is one block from the last, with a big one every sixth
      let at = P.road(k.pos), a = k.yaw; const add = () => { for (let t = 0; t < 16; t++) { const h = a + (m.rng() - 0.5) * (t < 8 ? 1.3 : 4), r = m.rng.range(38, 70), q = P.road({ x: at.x + Math.sin(h) * r, z: at.z + Math.cos(h) * r }), dd = Math.hypot(q.x - at.x, q.z - at.z); if (dd < 24 || dd > 90 || Math.hypot(q.x - c0.x, q.z - c0.z) > 520 || R.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 22)) continue; a = Math.atan2(q.x - at.x, q.z - at.z); at = q; const big = ++d.made % 6 === 0, o = { x: q.x, z: q.z, y: (ctx.ground?.standHeight?.(q.x, q.z, 3) || 0) + 1.35, big }; o.mk = m.mark({ x: o.x, z: o.z, kind: 'gig', label: '', mesh: 'none', color: 0xff5a3a }); R.push(o); S.packets.push(o); return true; } a += 2; return false; }; d.made = 0; for (let i = 0; i < 40 && R.length < 7; i++) add();
      yield* m.say(['小满|街坊临走前藏的。规矩就一条：看见了就是你的。']); const T = m.timer(150, { label: '剩余' });
      while (T.left > 0) {
        heat -= m.dt; if (heat <= 0) chain = 0; let nx = null, nd = 1e9; for (let i = R.length - 1; i >= 0; i--) { const o = R[i], q = k.dist(o); if (q < nd) { nd = q; nx = o; } if (q > (k.car ? 4.6 : 2.4)) continue; R.splice(i, 1); S.packets.splice(S.packets.indexOf(o), 1); m.unmark(o.mk); chain++; heat = 7; best = Math.max(best, chain); d.n++; const v = Math.round((o.big ? 88 : m.rng.pick([6, 6, 8, 8, 16, 18])) * (1 + Math.min(8, chain - 1) * 0.1)); d.sum += v; m.sfx('pickup', { pitch: 1 + Math.min(12, chain) * 0.05 }); if (o.big) m.toast(`大红包 ¥${v}`); ctx.props?.fx?.emit?.('paper', o.x, o.y, o.z, 12, { vy: 3, spread: 3, colors: ['#d2281e', '#f2c14e'] }); add(); }
        while (R.length < 7 && add()); m.meter('连捡', heat / 7, { color: '#ff7a59', bad: 0 }); m.show(`捡到 ¥${d.sum}`, nx?.mk || null, chain > 2 ? `连捡 ${chain}` : '一个连着一个捡，越捡越大'); m.progress(d.sum, 700, '金牌'); m.host.gigScore(m, d.sum); yield;
      }
      d.best = best; yield* m.say([['小满|不错了！够买一筐砂糖橘。'], ['小满|剩下的留给初八回来的人，也好。']][m.rng.int(0, 1)]); return packets.settle(d);
    } }], settle: (d) => ({ score: d.sum || 0, medal: medalOf(d.sum || 0, [180, 400, 700]), money: d.sum || 0, lines: [['红包', (d.n || 0) + ' 个'], ['一共', '¥' + (d.sum || 0)], ['最长连捡', String(d.best || 0)]] }),
  };

  // ───────────────────────── typhoon ─────────────────────────
  const bikes = {
    id: 'ty_bikes', name: '风前收单车', icon: 'tow', where: 'square', desc: '风再大一点，单车就要自己跑了。开小卡把它们一排一排收进车库。', when: has('white', 'blue', 'yellow', 'orange'), phases: ['white', 'blue', 'yellow', 'orange', 'red'], rides: { truck: ['minitruck', { name: '码头小卡' }] },
    stages: [{ name: '收车', *run(m, d) {
      const k = m.kit, P = m.places, props = ctx.props; d.n = 0; d.down = 0; if (k.car?.type !== 'minitruck') { m.car('truck', 'minitruck', P.road(k.pos), { name: '码头小卡' }); yield* m.board('truck', '上码头小卡', { r: 260 }); } else m.cars.truck = k.car, m.carSpec.truck = { type: 'minitruck', opts: {} }; const truck = m.cars.truck, took = []; m.later(() => { S.bed = null; for (const t of took) props.park?.(t.it, t.p); }); S.bed = { v: truck, n: 0 };
      const row = (from) => { let b = null, bd = 1e9; for (const it of props?.items || []) { if (it.kind !== 'bike' || it.state !== 0 || it.away || it.used) continue; const q = Math.hypot(it.x - from.x, it.z - from.z); if (q < 45 || q > 330) continue; const r = P.road(it); if (Math.hypot(r.x - it.x, r.z - it.z) > 11) continue; const s = Math.abs(q - 95) + m.rng() * 60; if (s < bd) { bd = s; b = it; } } return b; };
      const depot = P.road('garage'); m.banter(['小满|共享单车公司的人都撤了，车没撤。', '小满|一排五辆，停旁边，我们往上搬。']); const T = m.timer(210, { label: '红色信号前' });
      while (T.left > 0 && d.n < 36) {
        const it = row(k.pos); if (!it) break; const spot = { x: it.x, z: it.z }, near = (props.items || []).filter((q) => q.kind === 'bike' && q.state === 0 && !q.away && Math.hypot(q.x - it.x, q.z - it.z) < 7).slice(0, 5), r = P.road(spot); near.forEach((q) => { q.used = true; }); m.later(() => near.forEach((q) => { q.used = false; }));
        const go = m.goto(r, { text: '停到单车旁边', r: 10, stop: true, car: 'truck', label: `${near.length} 辆`, kind: 'gig' }); let res; for (;;) { res = go.next(); if (res.done || T.left <= 0) break; yield; } if (!res.done) { go.return?.(); break; } if (!res.value) return;
        for (const q of near) { const down = Math.abs(q.lean || 0) > 0.9; for (let t = 0; t < (down ? 0.95 : 0.5); t += m.dt) { m.show('搬车中，别动', null, down ? '这辆被吹倒了，要多费点劲' : ''); if (k.speed > 4) break; yield; } if (k.dist(spot) > 17) break; const p = { x: q.x, y: q.y, z: q.z, yaw: q.yaw, lean: down ? 0 : q.lean, row: q.row, rowI: q.rowI }; if (props.take?.(q)) { took.push({ it: q, p }); d.n++; S.bed.n = Math.min(9, S.bed.n + 1); if (down) d.down++; m.sfx('pickup', { pitch: 0.9 + S.bed.n * 0.04 }); m.progress(d.n, 36, '收车'); } }
        if (S.bed.n >= 9 || d.n >= 36) { const g2 = m.goto(depot, { text: '送进车库', r: 12, stop: true, car: 'truck', label: '车库' }); let q; for (;;) { q = g2.next(); if (q.done || T.left <= 0) break; yield; } if (!q.done) { g2.return?.(); break; } if (!q.value) return; m.sfx('cash'); S.bed.n = 0; m.nudge(m.rng.pick(['小满|排排坐，吃果果。', '小满|车库里现在比街上挤。', '小满|还有！风已经在按喇叭了！'])); }
      }
      m.noTimer(); yield* m.say([d.n >= 30 ? '小满|全收了！明天谁骑车上班，都得谢你。' : '小满|剩下的让它们自己保重吧。走，进屋！']); return bikes.settle(d);
    } }], settle: (d) => ({ score: d.n || 0, medal: medalOf(d.n || 0, [9, 20, 30]), money: (d.n || 0) * 24, lines: [['收车', (d.n || 0) + ' 辆'], ['扶起来的', (d.down || 0) + ' 辆']] }),
  };
  const stalls = {
    id: 'ty_stalls', name: '抢救大排档', icon: 'food', where: 'bars', desc: '大排档的伞和凳子要搬家，是风在搬。追上它们，抢回来。', when: has('yellow', 'orange', 'red', 'back'), phases: ['yellow', 'orange', 'red', 'back'], rides: { bike: ['ebike', {}] },
    stages: [{ name: '追伞', *run(m, d) {
      const k = m.kit, P = m.places, props = ctx.props, W = S.wind, KD = props?.kinds; d.n = 0; d.lost = 0; d.made = 0; let wait = 0; const live = []; m.later(() => { for (const e of live) { props.removeBody?.(e.b); } }); const TINT = ['#c8281e', '#2c8a50', '#e0a52a', '#2f6f9f', '#f2f0ea'];
      yield* m.goto(P.walk('bars', 18, m.rng), { text: '去酒吧街帮忙', r: 14, label: '大排档', kind: 'gig' }); yield* m.say(['大排档老板|我的伞！我的凳子！它们要去珠海！', '大排档老板|追得上的都算你的，工钱照给！']); const base = { x: k.pos.x, z: k.pos.z }, T = m.timer(110, { label: '剩余' });
      const spawn = () => { const par1 = d.made % 3 !== 2, kind = par1 ? 'parasol' : 'stool', s = (m.rng() - 0.5) * 16, u = 3 + m.rng() * 13, x = k.pos.x + W.x * u + W.z * s * 0.7, z = k.pos.z + W.z * u - W.x * s * 0.7; if (!ctx.mapq.isLand(x, z) || ctx.colliders.circle(x, z, 0.8, 0.5, [], 1).length) return; const y = props.floorAt?.(x, z, 2) ?? 0, b = props.spawnBody({ kind, K: KD[kind], x, y: y + 0.4, z, yaw: m.rng() * 6, vx: W.x * 6, vz: W.z * 6, vy: 4, wx: 2, wz: 2, tint: new ctx.THREE.Color(m.rng.pick(TINT)) }); d.made++; live.push({ b, t: 0, mk: m.mark({ x, z, kind: 'gig', label: par1 ? '伞' : '凳子', r: 3 }) }); };
      while (T.left > 0 && d.n < 14) {
        if ((wait -= m.dt) <= 0 && live.length < 4) { wait = 2.8; spawn(); } let nx = null, nd = 1e9; for (let i = live.length - 1; i >= 0; i--) { const e = live[i], b = e.b; e.t += m.dt; e.mk.x = b.x; e.mk.z = b.z; if (b.asleep || b.age > 11) props.wakeBody(b); const q = Math.hypot(b.x - k.pos.x, b.z - k.pos.z), gone = !props.bodies.includes(b) || !ctx.mapq.isLand(b.x, b.z) || q > 130 || e.t > 45; if (q < nd) { nd = q; nx = e; } if (q < (k.car ? 3.1 : 2.1) && !gone) { d.n++; m.sfx('pickup', { pitch: 1 + d.n * 0.03 }); if (d.n % 4 === 0) m.nudge(m.rng.pick(['大排档老板|好身手！你来我这上班吧！', '大排档老板|那把是我丈母娘送的！', '大排档老板|留一把，我等会儿自己打。'])); } else if (!gone) continue; else { d.lost++; m.toast('这把去旅行了'); } live.splice(i, 1); m.unmark(e.mk); props.removeBody(b); }
        m.show('追上被风卷走的伞和凳子', nx?.mk || null, W.gust > 0.4 ? '阵风！伞要飞' : '顺着风找，它们不会逆风走'); m.progress(d.n, 14, '抢回来'); m.host.gigScore(m, d.n); if (k.dist(base) > 420) { base.x = k.pos.x; base.z = k.pos.z; } yield;
      }
      yield* m.say([d.n >= 10 ? '大排档老板|齐了！风停了，第一碗给你，加蛋，加两个。' : '大排档老板|够了够了，人比伞要紧。进来躲躲！']); return stalls.settle(d);
    } }], settle: (d) => ({ score: d.n || 0, medal: medalOf(d.n || 0, [4, 8, 12]), money: (d.n || 0) * 45, lines: [['抢回', (d.n || 0) + ' 件'], ['飞走', (d.lost || 0) + ' 件']] }),
  };
  const last = {
    id: 'ty_last', name: '最后一单', icon: 'food', where: 'bingji', desc: '全城停工，还有几个人在值夜班。炳叔煮了最后一锅糖水，要热着送到。', when: has('orange', 'red', 'back'), phases: ['orange', 'red', 'back'], rides: { bike: ['ebike', { name: '小满电驴' }] },
    stages: [{ name: '送到', *run(m, d) {
      const k = m.kit, P = m.places; d.n = 0; d.heat = 0; if (!k.car || k.car.isBoat) { m.car('bike', 'ebike', P.road(k.pos), { name: '小满电驴' }); yield* m.board('bike', '骑上小满的电驴', { r: 260 }); } yield* m.goto(P.road('bingji'), { text: '去炳记拿糖水', r: 10, stop: true, label: '炳记', kind: 'shop' });
      yield* m.say(['炳叔|就三份。做完这三份，我也关门。', '林潮|这么大风，非送不可？', '炳叔|他们非值班不可，我们就非送不可。']); const Z = m.soup({ label: '糖水', k: 0.55 }), R = reactions(m, () => '炳叔', { every: 18 }), W = S.wind, to = [P.road('ferry'), P.road('lookout'), P.road('depot2')]; let at = P.road(k.pos);
      m.banter(['炳叔|侧风来的时候，往风里靠一点，别跟它较劲。']);
      for (let i = 0; i < 3; i++) {
        const [who, open, bye] = LAST[i], q = to[i], L = P.len(P.route(at, q)), T = m.timer(par(L, 9) + 25, { label: '还热着' }); Z.reset(); yield* m.goto(q, { text: `送给${who}`, sub: '贴着楼走，风小一点', r: 11, stop: true, label: who, kind: 'delivery', while: () => { Z.tick(); R.tick(); m.objective.hint = W.gust > 0.45 ? '阵风！稳住' : ''; } }); m.objective.hint = '';
        const w = P.walk(q, 8, m.rng), n = m.npc('to', { role: ['worker', 'office', 'worker'][i], x: w.x, z: w.z, yaw: m.kit.face?.(w, k.pos) || 0, anim: 'wave', name: who }); void n; const hot = T.left > 0; m.noTimer(); d.n++; d.heat += (hot ? 1 : 0.5) * Z.v; const pay = Math.round(80 + 120 * Z.v * (hot ? 1 : 0.5)); m.pay(pay, hot ? '还是热的' : '温的，也喝了'); m.sfx('good'); yield* m.say([`${who}|${open}`, `${who}|${bye}`]); m.dropNpc('to'); m.progress(i + 1, 3, '送到'); Z.v = Math.min(1, Z.v + 0.25); at = q; }
      yield* m.say(['炳叔|都送到了？好。灯我给你留着，回来喝你那碗。']); return last.settle(d);
    } }], settle: (d) => ({ score: Math.round((d.heat || 0) * 100), medal: medalOf(d.heat || 0, [0.8, 1.7, 2.4]), money: 150, lines: [['送到', `${d.n || 0} / 3`], ['热乎度', Math.round((d.heat || 0) / 3 * 100) + '%']] }),
  };
  const clean = {
    id: 'ty_clean', name: '复工第一件事', icon: 'smash', where: 'square', desc: '台风走了，留下一地树叶。开小卡把街扫干净，店铺就能开门。', when: has('after'), phases: ['after'], rides: { truck: ['minitruck', { name: '码头小卡' }] },
    stages: [{ name: '扫街', *run(m, d) {
      const k = m.kit, P = m.places; d.score = 0; d.n = 0; d.big = 0; if (!k.car || k.car.isBoat || k.car.isBike) { m.car('truck', 'minitruck', P.road(k.pos), { name: '码头小卡' }); yield* m.board('truck', '上码头小卡', { r: 260 }); } yield* m.say(['扫街的刘姐|树枝归你，叶子也归你，我归我自己。', '扫街的刘姐|开过去就行，车头装了刷子。']);
      const T = m.timer(130, { label: '开门前' }), GOLD = 300; let chain = 0, heat = 0, best = 0, goal = null, gt = 0; const mk = m.mark({ x: k.pos.x, z: k.pos.z, kind: 'gig', label: '树枝', r: 5 });
      const sweep = (o) => { if (!o.mess || !dress.clear(o)) return; chain++; heat = 3.4; best = Math.max(best, chain); const x = 1 + Math.min(4, Math.floor(chain / 6)); d.score += o.mess * x; d.n++; if (o.mess > 1) { d.big++; m.sfx('smash', { x: o.x, z: o.z, vol: 0.5 }); } ctx.props?.fx?.emit?.('leaf', o.x, o.y + 0.3, o.z, o.mess > 1 ? 24 : 12, { vx: Math.sin(k.yaw) * 5, vz: Math.cos(k.yaw) * 5, vy: 3, spread: 3, box: 0.8, colors: ['#5d8a35', '#7da844', '#a07a34'] }); if (chain % 10 === 0) { m.toast(`连扫 ${chain}！×${x}`); m.sfx('combo', { pitch: 1 + chain / 50 }); } };
      m.on('prop:break', (e) => { if (e.season?.mess && e.season.kind === 'branch') { e.season.gone = false; sweep(e.season); } });
      while (T.left > 0) {
        heat -= m.dt; if (heat <= 0) chain = 0; const y = k.yaw, h = (k.car?.halfL || 1) + 0.6, fx = k.pos.x + Math.sin(y) * h, fz = k.pos.z + Math.cos(y) * h; if (k.speed > 0.8) dress.near(fx, fz, k.car ? 3.1 : 2.2, sweep);
        if ((gt -= m.dt) <= 0 || goal?.gone) { gt = 1; goal = null; let bd = 1e9; dress.near(k.pos.x, k.pos.z, 130, (o) => { if (o.mess < 3) return; const dx = o.x - k.pos.x, dz = o.z - k.pos.z, q = Math.hypot(dx, dz) * (dx * Math.sin(y) + dz * Math.cos(y) > 0 ? 1 : 1.9) + (ctx.mapq.surfaceAt(o.x, o.z) === 'road' ? 0 : 22); if (q < bd) { bd = q; goal = o; } }); } if (goal) { mk.x = goal.x; mk.z = goal.z; } mk.hidden = !goal;
        m.meter('连扫', heat / 3.4, { color: '#7bc05a', bad: 0 }); m.show('把树枝和落叶扫干净', goal ? mk : null, chain > 3 ? `连扫 ${chain}` : '一路扫过去，别停'); m.progress(d.score, GOLD, '金牌'); m.host.gigScore(m, d.score); yield;
      }
      d.best = best; S.opened = true; yield* m.say(['扫街的刘姐|你听。', '林潮|听什么？', '扫街的刘姐|卷帘门。一个一个，都在往上拉。']); return clean.settle(d);
    } }], settle: (d) => ({ score: d.score || 0, medal: medalOf(d.score || 0, [80, 180, 300]), money: 120 + (d.score || 0) * 2, lines: [['扫掉', (d.n || 0) + ' 处'], ['大树枝', (d.big || 0) + ' 根'], ['最长连扫', String(d.best || 0)]] }),
  };
  return { spring: [train, lap, packets], typhoon: [bikes, stalls, last, clean], all: [train, lap, packets, bikes, stalls, last, clean] };
}
