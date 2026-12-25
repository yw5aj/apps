// 尾声 开船 — verb: steer into the light. No timer, no fail. Four old friends argue; the city gets smaller; the sea gets closer.
import { reactions } from './barks.js';
export default {
  id: 'coda', rides: { pearl: ['oldboat', { name: '明珠号' }] }, name: '开船去追', desc: '天亮了。明珠号，掌舵的是你。', where: 'dock', tod: 5.7, noFail: true,
  stages: [
    { name: '明珠号', *run(m, d) {
      const P = m.places, k = m.kit, b = P.at('dock'), s = P.sea(b.x, b.z, 7), out = P.sea(330, 520, 40); m.ctx.tod = 5.75; k.weather('clear', 2); k.clearWanted(); m.car('pearl', 'oldboat', { x: s.x, z: s.z, yaw: k.face(s, P.sea(120, 170, 14)) }, { name: '明珠号' });
      const w = P.walk(b, 10); if (k.dist(w) > 60) k.place(w.x, w.z, k.face(w, s)); yield* m.say(['小满|我在岸上给你们拍照！笑一个！', '芳姐|五点四十五。今天谁都没迟到。']);
      if (!k.seat(m.cars.pearl)) yield* m.board('pearl', '上明珠号，掌舵', { r: 500 }); [['bing', '炳叔'], ['fang', '芳姐'], ['wei', '老魏'], ['hai', '高海生']].forEach(([r, n], i) => { const p = m.npc(r, { role: r, x: s.x, z: s.z, yaw: 0, anim: 'sit', name: n }); if (p) { k.board(p, m.cars.pearl, i + 1); m.dropAfter = true; } });
      const R = reactions(m, () => '老魏', { every: 25 }); m.banter(['炳叔|慢点开，这船比我小两岁。', '老魏|左满舵！', '高海生|他说的是右。', '老魏|我手指的是左，嘴说的是左！', '高海生|那是你的左。', '芳姐|四个人，八只手，没一只指对的。', '林潮|我对着太阳开，行了吧。', '炳叔|这孩子像我。', '芳姐|像你什么？你又不会开船。', '炳叔|像我一样，不听你们的。']);
      yield* m.goto(P.sea(150, 180, 20), { text: '把船开出游艇会', sub: '不赶时间', r: 34, label: '海湾', car: 'pearl', wreck: 'car', while: () => R.tick() });
      m.banter(['高海生|从这边看，楼是有点多。', '芳姐|你现在才看见？', '高海生|以前都是从楼里往外看。', '老魏|那排灯，我装的。那个码头，我吊的。', '老魏|三十年，把海往外推了两里。', '炳叔|推吧。我们有船。', '高俊|（岸上喊）舅舅——！碗我洗完了——！', '高海生|他洗了几只？', '小满|四只。碎了三只。', '高俊|碎，是另一种圆满——！']);
      yield* m.goto(out, { text: '沿着海湾，往外开', r: 45, label: '湾口', car: 'pearl', while: () => { R.tick(); m.ctx.tod = Math.min(6.25, m.ctx.tod + m.dt * 0.004); } });
    } },
    { name: '经过大船', ride: 'pearl', *run(m, d) {
      const P = m.places, k = m.kit, c = P.at('cruisepier'), pass = P.sea(c.x + 190, c.z, 40); let horn = 0, tHint = 0; m.on('horn', () => horn++); m.banter(['林潮|前面就是我下船的地方。', '林潮|六年前走的，也是那儿。', '炳叔|知道。我在路边看着你走的。', '林潮|你不是说你在搓丸子？', '炳叔|……边搓边看的。', '芳姐|按喇叭！过大船要打招呼！']);
      yield* m.goto(pass, { text: '从邮轮码头外面开过去', sub: m.ctx.input?.device === 'touch' ? '按喇叭，跟大船打个招呼' : 'H 鸣笛，跟大船打个招呼', r: 50, label: '邮轮码头', car: 'pearl', while: () => { m.ctx.tod = Math.min(6.45, m.ctx.tod + m.dt * 0.004); if (m.ctx.input?.pressed?.('horn')) horn++; if (horn && !d.horn) { d.horn = true; m.later(() => {}); tHint = 1.6; } if (tHint > 0 && (tHint -= m.dt) <= 0) { m.sfx('ship_horn', { x: c.x, z: c.z, vol: 1 }); m.banter(['老魏|听见没？大船回话了！', '老魏|它说：走好，慢点，记得回来。', '高海生|它就「呜」了一声。', '老魏|船话，字少。']); } } });
      m.banter(['炳叔|来，一人一碗。最后一锅，上船了。', '高海生|怎么五只碗？', '炳叔|多了个掌舵的。', '芳姐|阿炳，那以后店开在哪？', '炳叔|就这儿。靠岸开档，离岸自己喝。', '老魏|人家要是在岸上喊呢？', '炳叔|喊大声点。海鸥都听得见。', '芳姐|……这回，一起走。']);
      yield* m.goto(P.sea(260, 1230, 60), { text: '往太阳那边开', r: 70, label: '日出', car: 'pearl', while: () => { m.ctx.tod = Math.min(6.7, m.ctx.tod + m.dt * 0.004); } });
    } },
    { name: '日出', ride: 'pearl', *run(m) {
      yield* m.say([{ who: '林潮', text: '开到哪儿算完？', dur: 2.6 }, { who: '炳叔', text: '先开到看不见楼。', dur: 3 }, { who: '老陈', text: '（对讲机）芳姐，欠您那首歌，我现在还。', dur: 3.6 }, { who: '芳姐', text: '……起高了。放着，我来。', dur: 2.8 }, { who: '芳姐', text: '（轻轻哼起当年在甲板上唱的那首）', dur: 4.2 }, { who: '林潮', text: '炳叔，追上了吗？', dur: 2.6 }, { who: '炳叔', text: '急什么。它又没跑。', dur: 3.2 }]);
      const roll = ['《潮起蛇口》', '林潮　掌舵', '炳叔　糖水', '芳姐　准时', '老魏　手势', '高海生　房租', '高俊　洗碗', '小满　岸上，拍照', '船没动，是海走了。', '那就开船去追。', '地图数据 © OpenStreetMap contributors', '谢谢你来蛇口。']; m.ctx.bus.emit('credits:start', { lines: roll }); m.show('随便开。这片海是你的。'); yield* m.wait(roll.length * 4.6 + 3);                    // the result card waits for the last name
      return { score: 1000, medal: 3, money: 888, lines: [['船上', '五个人，五只碗'], ['目的地', '没有'], ['迟到', '零']], unlocks: ['dessert', 'gig:dessert', 'oldboat'], keep: 'pearl' };
    } },
  ],
};
