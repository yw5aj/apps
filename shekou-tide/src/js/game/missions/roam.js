// Free roam's quiet director: something small turns up about every 20 s of driving. It is only ever a thing in the world plus a map pin:
// no popup, no timer on screen, no penalty. Drive past and it is gone; stop, honk, push, drift or bump and it becomes a minute of play.
// Kinds come out of a shuffled bag, so the same thing never happens twice in a row and every line pool is used up before it repeats.
const ASK = [
  { who: '赶地铁的人', role: 'office', text: '载我一程', open: '能带我一段吗？地铁刚在我面前关的门。', mid: [['{w}|我八点就出门了。八点，昨天。', '林潮|那你现在是早退。']], bye: '谢谢！明天我还挤地铁，便宜。' },
  { who: '抱西瓜的阿姨', role: 'grandparent', text: '帮忙送西瓜', open: '说买半个，他塞我一整个。帮一把？', mid: [['{w}|听声音，咚咚咚，熟的。', '林潮|阿姨，那是我的车门。']], bye: '来，切一半给你。算了，全给你。' },
  { who: '迷路的游客', role: 'tourist', text: '带个路', open: '海边怎么走？我都闻到了，就是走不到。', mid: [['{w}|地图说我正站在海里。', '林潮|地图是旧的。你站的地方是新的。']], bye: '原来海就在海边！' },
  { who: '背大提琴的学生', role: 'student', text: '搭个车', open: '它比我占地方，介意吗？', mid: [['{w}|老师说我拉琴像锯木头。', '林潮|那是夸你有力气。', '{w}|他是边说边搬凳子走的。']], bye: '下次给你拉一首！……还是给现金吧。' },
  { who: '提鸟笼的老伯', role: 'grandparent', text: '送我回家', open: '鸟说累了，要坐车。', mid: [['{w}|它会说话。昨天刚学会一句。', '林潮|哪一句？', '{w}|「别学我说话」。']], bye: '它说你开得还行。它很挑。' },
  { who: '拿错外卖的骑手', role: 'rider', text: '帮我换餐', open: '我拿错单了，那人等着吃蛋糕！', mid: [['{w}|我手上这份是螺蛳粉。', '林潮|闻到了。整条街都闻到了。']], bye: '救命恩人！蛋糕上的字别看。' },
  { who: '相亲迟到的人', role: 'office', text: '快，送我一下', open: '我相亲迟到了，她说只等一首歌。', mid: [['{w}|我该说堵车，还是说实话？', '林潮|实话是什么？', '{w}|我在楼下走了四十分钟。']], bye: '她还在！……她在跟服务员聊天。' },
  { who: '拎鱼的大叔', role: 'fisher', text: '顺路捎我', open: '鱼是活的，你开稳点，它晕车。', mid: [['{w}|钓了一天，就它一条。', '林潮|挺大的。', '{w}|市场买的。别告诉我老婆。']], bye: '来来，分你一条尾巴。' },
  { who: '排练迟到的狮头', role: 'dancer', text: '载我和狮子', open: '狮子坐后面，我坐前面。它不系安全带。', mid: [['{w}|我演狮头，屁股先到了。', '林潮|那边现在只有半只狮子？', '{w}|观众说很前卫。']], bye: '到了！屁股在招手！' },
  { who: '搬家的情侣', role: 'youth', text: '搬最后一趟', open: '就剩这盆仙人掌，谁都不肯抱。', mid: [['{w}|东西搬了六趟，吵了七次。', '林潮|怎么多一次？', '{w}|提前吵的。']], bye: '新家到了！仙人掌坐主位！' },
];
const DETOUR = ['等等，前面能看见海？那多开一段。', '我突然不想那么早到了，再绕一下？', '师傅，刚才说错了，是下一个路口。……下下个。'];
const RACER = ['小子，这个路口到下个路口？', '我热好车了，你呢？', '跟得上就请你喝汽水。', '绿灯亮了。没有灯？那就当亮了。', '我赢了你叫我哥。你赢了，也叫我哥。'], RLOSE = ['……路是你家开的吧。', '我轮胎没热。真的没热。', '再来！算了，我油钱不够。', '好好好，汽水，两瓶。'], RWIN = ['承让！汽水还是请你，走了！', '后视镜里你挺帅的。', '没事，第二名也有风吹。'];
const CART = ['我的椰子车！它自己走了！', '拦住它！它没有驾照！', '刹车？它从来没有过刹车！', '它早上还好好的，中午就想独立了！'], CARTOK = ['停了！请你喝椰子，自己挑！', '谢谢！我回去跟它谈谈。', '一个都没掉！你来跟我卖椰子吧！'];
const PUSH = ['大哥，它走不动了，帮我顶一下？', '用你的车头，亲它的车尾。温柔点。', '修车的说马上到。那是上午的事。'], PUSHING = ['动了动了！它想起来自己是车了！', '再来一点！仪表盘亮了！', '稳住！我在里面假装开车！'], PUSHOK = ['着了！听见没有？它咳嗽了！', '行了行了，下坡我自己来！谢了！'];
const PARCEL = ['喂——！你的箱子！……他没听见。', '货车后门没关！一路撒，跟派喜糖一样。'], PARCELOK = ['我说怎么越开越轻！谢谢！', '一箱没少？你比我靠谱，明天你来开？', '箱子里是玻璃。……是玻璃胶，没事。'];
const SHOW = ['大哥！甩一个！就一个！', '听说这条街有人会横着走？', '我们打赌你不敢漂，我赌的是敢！'], SHOWOK = ['哇——！螃蟹！！', '录到了录到了！再来一个！', '我赢了！你欠我一杯奶茶！'], SHOWBAD = ['……这个也录到了。', '撞得好！不是，撞得真惨！'];
const DARE = ['那块板子没人飞过。真的，没人。', '你看它，像不像在笑你？', '飞过去我把滑板送你。滑板是坏的。'], DAREOK = ['飞了！！他真飞了！！', '落地那声我记一辈子！', '你的车刚才是不是喊了一声？'];
const JUN = ['谁能超过我，我发红包！这叫激励机制！', '慢就是快！谁快谁拿钱！', '我不是在巡游，我是在占领心智！'], JUNOK = ['好！你跑赢了行业平均！拿着！', '超车，就是超越昨天的我！扫码！', '好！这钱，花出了高度！'], JUNBUMP = ['这是流量的撞击！', '车漆，是昨天的皮肤！', '你撞的不是车，是我的叙事！'];
const JUN2 = ['超过我有奖！奖品是我亲手洗的碗！', '我下班了！今天只碎了一只！', '炳叔给我批了二十分钟假！我要领先！'], JUN2OK = ['给！这只碗洗了三遍，后两遍免费！', '你赢了。我回去加班洗碗。'];
const COPS = ['各单位注意，前面那辆……哎，又拐了。', '小李，别按喇叭了，按警笛。……那是雨刷。'], COPSOK = ['多谢这位朋友！算我欠您一次，真的。', '好身手！……您这身手，我是不是见过？'];
const LADDER = { 5: ['街坊认得你了，喷漆只收 ¥50', 'spray'], 12: ['老陈说欠你人情：头一颗星，偶尔算了', 'favor'], 25: ['街坊凑钱送你一辆「晚风」，在车库', 'roadster'] };
export const neighbour = (n) => ({ spray: n >= 5 ? 50 : 150, favor: n >= 12 });

export function createRoam(host) {
  const { ctx, kit, places: P, dlg } = host, KINDS = ['ask', 'racer', 'cart', 'push', 'parcel', 'show', 'dare', 'jun', 'cops', 'ask', 'racer']; let ev = null, drove = 0, bag = [], last = ''; const marks = [], rnd = () => ctx.rand(), pick = (a) => a[Math.floor(rnd() * a.length)], O = { resume: false, queue: false };
  const line = (who, text) => ({ who, text, dur: Math.min(4.5, 0.8 + text.length * 0.15) }), say = (who, text) => dlg.say([line(who, text)], { prio: 1, ...O }), pool = (key, who, list) => dlg.bark('roam.' + key, list.map((t) => [line(who, t)]), { prio: 2 });
  const seen = (p) => { const s = Math.sin(kit.yaw), c = Math.cos(kit.yaw); return (p.x - kit.pos.x) * s + (p.z - kit.pos.z) * c > 20; };
  /** a spot on the road ahead, far enough not to pop into view at your bumper */
  function ahead(lo, hi) { for (let i = 0; i < 14; i++) { const a = kit.yaw + (rnd() - 0.5) * 1.5, r = lo + rnd() * (hi - lo), q = P.road({ x: kit.pos.x + Math.sin(a) * r, z: kit.pos.z + Math.cos(a) * r }), d = kit.dist(q); if (d > lo * 0.75 && d < hi * 1.25 && seen(q) && !ctx.mapq?.inTunnel?.(q.x, q.z)) return q; } return null; }
  const mark = (o) => { marks.push(o); return o; }, person = (role, q, name, anim = 'wave') => { const w = P.walk(q, 9); return kit.npc({ role, x: w.x, z: w.z, yaw: kit.face(w, q), anim, name }); };
  function clear() { if (!ev) { marks.length = 0; return; } const e = ev; ev = null; marks.length = 0; e.off?.(); if (e.stage) drove = 0; if (e.quiet && ctx.wanted) ctx.wanted.muted = false; for (const n of [e.npc, ...(e.npcs || [])]) if (n) kit.npcGone(n); for (const v of [e.v, ...(e.cars || [])]) if (v) kit.release(v); }
  const pay = (n, why) => {
    if (ev) ev.won = true;
    host.pay(n, why); kit.play('cash'); const f = ctx.state.stats.finds = (ctx.state.stats.finds || 0) + 1, L = LADDER[f]; if (L) { host.toast(L[0], 'medal'); if (L[1] === 'roadster') host.unlock('roadster'); if (L[1] === 'favor' && ctx.wanted) ctx.wanted.favor = true; } host.save();
  };
  const honked = (e) => { const h = e.honk || ctx.input?.pressed?.('horn'); e.honk = false; return h; }, onHorn = (e) => ctx.bus.on('horn', (h) => { if (!h?.v || h.v === kit.car) e.honk = true; });
  const bumped = (e, v, fn) => ctx.bus.on('vehicle:crash', (c) => { if ((c.v === kit.car && c.other === v) && (c.impulse ?? 5) > 1.5) fn(c); });
  /** driven past, or simply not interested: let it go so the next thing can turn up */
  const ignored = (e) => !e.stage && !e.held && e.t > 5 && kit.car && (kit.dist(e.m) > 45 && !seen(e.m) && !e.off || e.t > (e.wait || 24));
  const make = {
    ask() {
      const q = ahead(70, 150); if (!q) return null; const A = dlgPick('ask', ASK), npc = person(A.role, q, A.who); const m = mark({ x: q.x, z: q.z, kind: 'person', label: A.text, r: 9, act: A.text, car: true, id: 'roam' }), e = { m, npc, t: 0, stage: 0, ride: 0 }, dest = (p, r) => P.road(P.walk({ x: p.x + Math.sin(rnd() * 6.28) * r, z: p.z + Math.cos(rnd() * 6.28) * r }, 50));
      m.go = () => { const dst = dest(q, 330); e.stage = 1; e.t = 0; say(A.who, A.open); if (npc) kit.board(npc, kit.car, 2); Object.assign(m, { x: dst.x, z: dst.z, label: '放下' + A.who, act: null, passive: true }); e.len = P.len(P.route(q, dst)); e.turn = rnd() < 0.3; };
      e.update = () => {
        if (!e.stage) return kit.dist(m) > 260; if (kit.car) { e.ride += e.dt; e.t = 0; } if (!e.talked && e.ride > 6 && !dlg.busy) { e.talked = true; dlg.say(pick(A.mid).map((l) => { const [w, t] = l.replaceAll('{w}', A.who).split('|'); return line(w, t); }), { prio: 1, resume: true }); }
        if (e.turn && e.ride > 9 && kit.dist(m) < 90 && !dlg.busy) { e.turn = false; const n = dest(m, 260); e.len += P.len(P.route(m, n)) * 1.6; m.x = n.x; m.z = n.z; pool('detour', A.who, DETOUR); }
        if (kit.car && kit.dist(m) < 11 && kit.speed < 2.5) { say(A.who, A.bye); pay(40 + Math.round(e.len * 0.1), A.who); return true; } return e.t > 25;
      }; return e;
    },
    racer() {
      const car = kit.car; if (!car || car.isBoat || kit.speed < 7) return null; const q = P.road({ x: kit.pos.x - Math.sin(kit.yaw) * 75, z: kit.pos.z - Math.cos(kit.yaw) * 75 }, kit.pos), v = kit.spawn(rnd() < 0.5 ? 'roadster' : 'sport', q, { driver: 'ai' }); if (!v) return null; const far = ahead(420, 640) || P.road('plaza'); kit.drive(v, P.route(q, far), { speed: Math.max(17, kit.speed + 4), mode: 'race', stop: false, rubber: () => { const s = kit.seenFrom(v); return -s.ahead; } });
      const m = mark({ x: q.x, z: q.z, kind: 'race', label: '按喇叭，应战', id: 'roam', passive: true }), e = { m, v, t: 0, stage: 0 }; e.off = onHorn(e);
      e.update = () => { if (!kit.alive(v)) return true; const d = kit.dist(v.pos); if (!e.stage) { m.x = v.pos.x; m.z = v.pos.z; if (honked(e) && d < 45) { e.stage = 1; e.t = 0; pool('race', '车手', RACER); Object.assign(m, { x: far.x, z: far.z, kind: 'gate', label: '终点' }); kit.drive(v, P.route(v.pos, far), { speed: 22, mode: 'race', rubber: () => kit.dist(far) - Math.hypot(v.pos.x - far.x, v.pos.z - far.z) }); } return e.t > 18 || d > 220; } if (kit.dist(far) < 13) { pool('rlose', '车手', RLOSE); pay(180, '路口快赛'); return true; } if (Math.hypot(v.pos.x - far.x, v.pos.z - far.z) < 12) { pool('rwin', '车手', RWIN); return true; } return e.t > 90 || !kit.car && e.t > 20; }; return e;
    },
    cart() {
      const q = ahead(60, 120); if (!q) return null; const v = kit.spawn('ebike', q, { name: '椰子车' }); if (!v) return null; const route = P.route(q, P.road({ x: q.x + Math.sin(q.yaw) * 260, z: q.z + Math.cos(q.yaw) * 260 })); kit.drive(v, route, { speed: 6.5, mode: 'normal' }); const m = mark({ x: q.x, z: q.z, kind: 'car', label: '溜走的椰子车', id: 'roam', passive: true }), e = { m, v, t: 0, held: 0 };
      e.update = () => { if (!kit.alive(v)) return true; m.x = v.pos.x; m.z = v.pos.z; const d = kit.dist(v.pos); if (d < 40 && !e.told) { e.told = true; pool('cart', '椰子摊主', CART); } e.held = d < 6 ? e.held + e.dt : 0; if (e.held > 0.7) { kit.halt(v); pool('cartok', '椰子摊主', CARTOK); if (kit.car) kit.car.boost = 1; pay(70, '拦下椰子车'); return true; } return e.t > 60 || d > 240; }; return e;
    },
    /** a dead car in the lane: nose up to it and shove it back to life */
    push() {
      const q = ahead(70, 150); if (!q) return null; const v = kit.spawn(pick(['hatch', 'sedan', 'mpv']), q, { name: '抛锚的车' }); if (!v) return null; const npc = person('office', q, '车主', 'phone'), m = mark({ x: q.x, z: q.z, kind: 'car', label: '抛锚了，推一把', id: 'roam', passive: true }), e = { m, v, npc, t: 0, stage: 0, wait: 30, far: 0 };
      e.update = () => {
        if (!kit.alive(v) || kit.car === v) return true; const i = v.input; i.hold = i.handbrake = false; i.throttle = i.brake = 0; m.x = v.pos.x; m.z = v.pos.z; const d = kit.dist(v.pos); e.far = Math.max(e.far, Math.hypot(v.pos.x - q.x, v.pos.z - q.z)); if (d < 30 && !e.told) { e.told = true; e.wait = 60; pool('push', '车主', PUSH); }
        if (!e.stage && e.far > 3) { e.stage = 1; e.t = 0; pool('pushing', '车主', PUSHING); } if (e.far > 26) { if (e.stage && e.t < 2.5) say('车主', '我说推一把，没说发射！……不过着了。'); else pool('pushok', '车主', PUSHOK); pay(110, '推车'); v.lights = true; v.driver = 'ai'; return true; } return d > 260 || e.stage && e.t > 60;
      }; return e;
    },
    /** a truck losing its load: scoop up the boxes, then catch the driver's ear */
    parcel() {
      const q = ahead(55, 110); if (!q) return null; const far = P.road({ x: q.x + Math.sin(q.yaw) * 620, z: q.z + Math.cos(q.yaw) * 620 }), way = P.route(q, far); if (P.len(way) < 380) return null; const v = kit.spawn('minitruck', q, { driver: 'ai', name: '漏货的卡车' }); if (!v) return null; kit.drive(v, way, { speed: 8.5, mode: 'normal' });
      const m = mark({ x: q.x, z: q.z, kind: 'car', label: '一路掉箱子的卡车', id: 'roam', passive: true }), e = { m, v, t: 0, stage: 0, got: 0, out: 0, gap: 0.5, wait: 40 }, boxes = []; e.off = onHorn(e);
      e.update = () => {
        if (!kit.alive(v)) return true; const d = kit.dist(v.pos); m.x = v.pos.x; m.z = v.pos.z; e.gap -= e.dt; if (e.out < 3 && d < 130 && e.gap <= 0) { e.gap = 2.6; e.out++; boxes.push(mark({ x: v.pos.x - Math.sin(v.yaw) * 4, z: v.pos.z - Math.cos(v.yaw) * 4, kind: 'delivery', label: '箱子', mesh: 'parcel', id: 'roam', passive: true })); if (e.out === 1) pool('parcel', '路人', PARCEL); }
        for (const b of [...boxes]) if (kit.dist(b) < 4.2) { boxes.splice(boxes.indexOf(b), 1); marks.splice(marks.indexOf(b), 1); e.got++; e.stage = 1; e.t = 0; kit.play('pickup', { pitch: 1 + e.got * 0.1 }); if (e.got === 3) m.label = '追上去，按喇叭'; }
        if (e.got === 3) { if (honked(e) && d < 28) { kit.halt(v); pool('parcelok', '卡车司机', PARCELOK); pay(150, '送还箱子'); return true; } } else honked(e); return d > 330 || e.t > (e.stage ? 75 : 40);
      }; return e;
    },
    /** three kids with a phone who want to see one good drift */
    show() {
      const q = ahead(80, 150); if (!q) return null; const m = mark({ x: q.x, z: q.z, kind: 'stunt', label: '甩一个给我们看', id: 'roam', passive: true, ring: 5 }), e = { m, t: 0, stage: 0, wait: 45, npcs: ['student', 'youth', 'kid'].map((r, i) => person(r, { x: q.x + i * 1.2, z: q.z + i }, '街头观众' + i, 'cheer')) };
      const a = ctx.bus.on('drift', (s) => { if (!s?.live && (s?.score || 0) > 90 && kit.dist(m) < 55) e.score = s.score; }), b = ctx.bus.on('vehicle:crash', (c) => { if (c.v === kit.car && (c.impulse || 0) > 5 && kit.dist(m) < 40) e.oops = true; }); e.off = () => { a(); b(); };
      e.update = () => { const d = kit.dist(m); if (d < 60 && !e.told) { e.told = true; e.stage = 1; e.t = 0; pool('show', '街头观众', SHOW); } if (e.score) { pool('showok', '街头观众', SHOWOK); pay(Math.round(Math.min(260, 70 + e.score * 0.35)), '街头表演'); return true; } if (e.oops) { e.oops = false; pool('showbad', '街头观众', SHOWBAD); } return d > 170 && e.told || d > 260 || e.t > 45; }; return e;
    },
    /** somebody standing by a ramp with an opinion about your courage */
    dare() {
      const r = (host.api?.fun?.ramps || []).map((q) => ({ q, d: kit.dist(q) })).filter((o) => o.d > 70 && o.d < 330 && seen(o.q)).sort((a, b) => a.d - b.d)[0]?.q; if (!r) return null; const m = mark({ x: r.x, z: r.z, kind: 'stunt', label: '敢不敢飞？', id: 'roam', passive: true }), e = { m, t: 0, stage: 0, wait: 45, npc: person('youth', { x: r.x + 6, z: r.z + 6 }, '滑板少年', 'cheer') };
      e.off = ctx.bus.on('air', (a) => { if ((a?.time || 0) > 0.55 && kit.dist(m) < 75) e.air = a.time; }); e.update = () => { const d = kit.dist(m); if (d < 70 && !e.told) { e.told = true; e.stage = 1; e.t = 0; pool('dare', '滑板少年', DARE); } if (e.air) { pool('dareok', '滑板少年', DAREOK); pay(Math.round(90 + e.air * 60), '敢飞'); return true; } return d > 340 || e.t > 60; }; return e;
    },
    /** 高俊 on parade: overtake him and he pays you for it */
    jun() {
      const q = ahead(70, 130); if (!q || !kit.car || kit.car.isBoat) return null; const far = ahead(500, 700) || P.road('mall'), v = kit.spawn('sport', q, { driver: 'ai', color: 0xff5a2a, name: '海珀 GT' }); if (!v) return null; kit.drive(v, P.route(q, far), { speed: 13, mode: 'normal' }); const washed = !!host.data.missions.m8, m = mark({ x: q.x, z: q.z, kind: 'race', label: '高俊：超过我有奖', id: 'roam', passive: true }), e = { m, v, t: 0, stage: 0, lead: 0, wait: 40 };
      e.off = bumped(e, v, () => { if ((e.bt || -9) < e.t - 5) { e.bt = e.t; pool('junbump', '高俊', JUNBUMP); } });
      e.update = () => { if (!kit.alive(v)) return true; m.x = v.pos.x; m.z = v.pos.z; const s = kit.seenFrom(v); if (s.dist < 50 && !e.told) { e.told = true; e.stage = 1; e.t = 0; washed ? pool('jun2', '高俊', JUN2) : pool('jun', '高俊', JUN); kit.drive(v, P.route(v.pos, far), { speed: 16.5, mode: 'race' }); } e.lead = e.told && s.ahead > 12 && s.dist < 90 ? e.lead + e.dt : 0; if (e.lead > 3) { washed ? pool('jun2ok', '高俊', JUN2OK) : pool('junok', '高俊', JUNOK); pay(88, '高俊的红包'); return true; } return s.dist > 260 || e.t > 70; }; return e;
    },
    /** patrols after somebody else for once: two knocks stop him, and 老陈 owes you one */
    cops() {
      const q = ahead(90, 150); if (!q || !kit.car || kit.car.isBoat) return null; const far = ahead(450, 700) || P.road('square'), v = kit.spawn(pick(['hatch', 'sedan', 'roadster']), q, { driver: 'ai', name: '逃跑的车' }); if (!v) return null; const b = { x: q.x - Math.sin(q.yaw) * 24, z: q.z - Math.cos(q.yaw) * 24 }, br = P.road(b, q), c = Math.hypot(br.x - q.x, br.z - q.z) > 10 ? kit.spawn('patrol', br, { driver: 'ai' }) : null; if (c) { c.siren = c.lights = true; }
      kit.drive(v, P.route(q, far), { speed: 15.5, mode: 'flee', stop: false }); const m = mark({ x: q.x, z: q.z, kind: 'danger', label: '巡防在追他，帮一把', id: 'roam', passive: true }), e = { m, v, cars: c ? [c] : [], t: 0, stage: 0, hits: 0, wait: 50, quiet: true }; if (ctx.wanted) ctx.wanted.muted = true;
      e.off = bumped(e, v, () => { if ((e.bt ?? -9) < e.t - 0.8) { e.bt = e.t; e.hits++; e.stage = 1; } });
      e.update = () => { if (!kit.alive(v)) return true; m.x = v.pos.x; m.z = v.pos.z; const d = kit.dist(v.pos); if (c && kit.alive(c)) kit.hunt(c, v.pos, { speed: 15, vx: v.vel?.x, vz: v.vel?.z }); if (d < 90 && !e.told) { e.told = true; pool('cops', '老陈', COPS); } if (v.drove === undefined || e.t - v.drove > 25) { v.drove = e.t; if (e.t > 1) kit.drive(v, P.route(v.pos, ahead(300, 600) || far), { speed: 15.5, mode: 'flee', stop: false }); }
        if (e.hits >= 2) { kit.halt(v); if (c) kit.halt(c); pool('copsok', '老陈', COPSOK); if (ctx.wanted) ctx.wanted.favor = true; pay(200, '见义勇为'); return true; } return d > 300 || e.t > 80; }; return e;
    },
    boat() {
      const car = kit.car; if (!car?.isBoat) return make.ask(); const a = kit.yaw + (rnd() - 0.5), s = P.sea(kit.pos.x + Math.sin(a) * 130, kit.pos.z + Math.cos(a) * 130, 14); if (kit.dist(s) < 50) return null; const m = mark({ x: s.x, z: s.z, kind: 'person', label: '漂流瓶', mesh: 'crate', id: 'roam', passive: true }), e = { m, t: 0 }; const NOTE = ['「捡到请回信。没捡到也行。」', '「我把钥匙丢海里了，看见喊我。」', '「今天的风很好，分你一点。」', '「这是第三个瓶子。前两个是练习。」', '「炳记的碗，是我没还。对不起。」', '「老板，汽水瓶不退押金的吗？」'];
      e.update = () => { if (kit.dist(m) < 8) { pool('bottle', '漂流瓶', NOTE); pay(80, '漂流瓶'); return true; } return e.t > 90 || kit.dist(m) > 320; }; return e;
    },
  };
  const bags = {}; function dlgPick(k, list) { let b = bags[k]; if (!b?.length) b = bags[k] = [...list].sort(() => rnd() - 0.5); return b.pop(); }
  function next() { if (!bag.length) { bag = [...KINDS].sort(() => rnd() - 0.5); } let i = bag.findIndex((k) => k !== last); if (i < 0) i = 0; return bag.splice(i, 1)[0]; }
  return {
    marks, clear, kinds: Object.keys(make), get event() { return ev; }, every: 18,
    /** for tests and scripted moments: bring on one kind now */
    force(kind) { clear(); ev = make[kind]?.() || null; if (ev) ev.kind = kind; else marks.length = 0; return ev; },
    update(dt) {
      if (ctx.state.mode !== 'play') return; if (ev) { ev.t += dt; ev.dt = dt; if (!ev.stage && kit.speed > 4) drove += dt; if (ev.update() || ignored(ev)) clear(); return; }
      if (kit.speed > 4 && kit.car) drove += dt; if (drove < this.every || kit.stars > 0 || dlg.busy) return; drove = 0; if (kit.car?.isBoat) { ev = make.boat(); return; } if (kit.car?.spec?.pedal || !kit.car) return; const kind = next(); ev = make[kind]() || null; if (ev) { ev.kind = last = kind; } else { marks.length = 0; drove = this.every - 1; }
    },
  };
}
