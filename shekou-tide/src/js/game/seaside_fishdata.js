// What bites in the Pearl River estuary in winter, what else comes up on the hook, and what the old men along the wall have to say about it.
// len: [small, usual, record-ish] cm · k: weight = k × L³ (g) · yuan per kg (0: not for sale) · where: weights by kind of water · hours: weight(tod)
const dusk = (t) => (t > 16.5 && t < 20) || (t > 5 && t < 8) ? 1.8 : 0.8, night = (t) => (t > 18.5 || t < 5.5 ? 2 : 0.35), day = (t) => (t > 7 && t < 17.5 ? 1.4 : 0.6), any = () => 1;
export const FISH = [
  { id: 'huangqi', name: '黄鳍鲷', alias: '黄脚鱲', len: [14, 24, 46], k: 0.021, yuan: 120, w: 10, where: { quay: 1.4, rock: 1.4, sand: 0.8, mud: 0.8, deep: 1 }, h: dusk, pull: 0.62, stam: 6.5, run: 0.5, shape: 'bream', c: ['#8d9a96', '#dfe4dc', '#f4f2ea'], fin: '#e8c23a', note: '蛇口老饕的心头好。脚是黄的，价钱是红的。' },
  { id: 'heidiao', name: '黑鲷', alias: '黑沙鱲', len: [16, 28, 52], k: 0.02, yuan: 90, w: 8, where: { quay: 1.1, rock: 1.8, sand: 0.5, mud: 0.5, deep: 1.2 }, h: dusk, pull: 0.72, stam: 8.5, run: 0.6, shape: 'bream', c: ['#3f4a4e', '#8e9a9c', '#d9dcd6'], fin: '#4d575b', mark: 'bars', note: '小时候都是公的，大了变母的。街坊见怪不怪。' },
  { id: 'wutou', name: '鲻鱼', alias: '乌头', len: [22, 36, 68], k: 0.0105, yuan: 36, w: 10, where: { quay: 1.4, rock: 0.6, sand: 1.1, mud: 1.6, deep: 0.6 }, h: day, pull: 0.55, stam: 6, run: 0.65, leap: 1, shape: 'torpedo', c: ['#5b6a70', '#c9d1d0', '#f1f0ea'], fin: '#8b9694', mark: 'lines', note: '冬至前后最肥。爱跳，没人知道为什么，可能就是高兴。' },
  { id: 'hualu', name: '花鲈', alias: '七星鲈', len: [24, 44, 92], k: 0.0098, yuan: 70, w: 6, where: { quay: 1, rock: 1.5, sand: 0.8, mud: 0.6, deep: 1.8 }, h: dusk, pull: 0.88, stam: 13, run: 0.8, leap: 1, shape: 'torpedo', c: ['#6b7b78', '#cfd6d1', '#f3f2ec'], fin: '#a9aea6', mark: 'spots', note: '嘴大，脾气大，力气也大。钓到它的人当天说话声音会大一点。' },
  { id: 'jingu', name: '金钱鱼', alias: '金鼓', len: [10, 18, 34], k: 0.033, yuan: 80, w: 6, where: { quay: 1.8, rock: 1.1, sand: 0.4, mud: 1, deep: 0.5 }, h: day, pull: 0.6, stam: 6, run: 0.55, shape: 'disc', c: ['#8a7a3a', '#c9b765', '#e9e2bd'], fin: '#6d6232', mark: 'spots', note: '身上全是铜钱斑，背鳍有毒刺。又有钱又扎手。' },
  { id: 'nimeng', name: '褐篮子鱼', alias: '泥猛', len: [9, 16, 30], k: 0.016, yuan: 56, w: 9, where: { quay: 1.3, rock: 1.7, sand: 0.5, mud: 0.8, deep: 0.5 }, h: day, pull: 0.42, stam: 4, run: 0.4, shape: 'oval', c: ['#6e6a48', '#a29b70', '#d7d2b4'], fin: '#7d774f', mark: 'dots', note: '专吃石头上的青苔。刺有毒，煲粥一流。' },
  { id: 'shazuan', name: '多鳞鱚', alias: '沙钻', len: [8, 14, 27], k: 0.0082, yuan: 60, w: 9, where: { quay: 0.6, rock: 0.3, sand: 2.4, mud: 0.7, deep: 0.5 }, h: day, pull: 0.3, stam: 3, run: 0.35, shape: 'slim', c: ['#b9a77c', '#e6dfc8', '#f7f4ea'], fin: '#e0d6b8', note: '一受惊就钻沙。遇到不想回的消息，可以向它学习。' },
  { id: 'qingban', name: '青石斑', alias: '青斑', len: [15, 26, 60], k: 0.0155, yuan: 160, w: 3.4, where: { quay: 0.7, rock: 2.2, sand: 0.1, mud: 0.2, deep: 1.6 }, h: dusk, pull: 0.95, stam: 11, run: 0.75, shape: 'grouper', c: ['#7b6a45', '#c0ab76', '#ece3c4'], fin: '#c9a13e', mark: 'bars', note: '咬钩就往石缝里钻，这一下拽不住，就只剩回忆。' },
  { id: 'niuqiu', name: '鲬', alias: '牛鳅', len: [16, 30, 62], k: 0.0062, yuan: 40, w: 6, where: { quay: 0.7, rock: 0.5, sand: 2, mud: 1.2, deep: 0.8 }, h: any, pull: 0.45, stam: 5, run: 0.3, shape: 'flathead', c: ['#7a6848', '#a8946b', '#efe9d8'], fin: '#9b8860', mark: 'dots', note: '扁头，趴在底下装沙子。装得太像，常被踩。' },
  { id: 'tasha', name: '舌鳎', alias: '挞沙', len: [14, 24, 42], k: 0.0058, yuan: 96, w: 5, where: { quay: 0.5, rock: 0.1, sand: 2, mud: 2, deep: 0.6 }, h: night, pull: 0.28, stam: 4, run: 0.2, shape: 'flat', c: ['#7c5f3c', '#94744b', '#e9ddc4'], fin: '#6b5233', mark: 'dots', note: '两只眼睛长在同一边。另一边它懒得看。' },
  { id: 'banji', name: '斑鰶', alias: '黄流鱼', len: [10, 17, 27], k: 0.0112, yuan: 20, w: 9, where: { quay: 1.5, rock: 0.7, sand: 1, mud: 1.3, deep: 0.8 }, h: day, pull: 0.32, stam: 3, run: 0.5, shape: 'shad', c: ['#4f7488', '#d6dedd', '#f6f5ef'], fin: '#d9cf8e', mark: 'eye', note: '刺多味鲜，成群结队，像地铁早高峰。' },
  { id: 'menshan', name: '海鳗', alias: '门鳝', len: [40, 75, 160], k: 0.0011, yuan: 48, w: 3.6, where: { quay: 1.4, rock: 1.4, sand: 0.4, mud: 1.2, deep: 1.6 }, h: night, pull: 0.9, stam: 12, run: 0.45, shape: 'eel', c: ['#5e6458', '#9aa08f', '#e5e4d8'], fin: '#3f443b', note: '力气大牙口好。摘钩用钳子，别用手指，它分不清。' },
  { id: 'jipao', name: '弓斑东方鲀', alias: '鸡泡鱼', len: [7, 13, 24], k: 0.026, yuan: 0, w: 5, where: { quay: 1.4, rock: 0.9, sand: 1.2, mud: 1.2, deep: 0.6 }, h: any, pull: 0.25, stam: 3, run: 0.2, shape: 'puffer', c: ['#5d6b3a', '#9aa05c', '#faf8f0'], fin: '#d9b64a', mark: 'saddle', toxic: true, note: '有毒，不能吃，不能卖。一生气就鼓成一个球，气是真的，凶是假的。' },
  { id: 'huatiao', name: '大弹涂鱼', alias: '花跳', len: [7, 12, 20], k: 0.0105, yuan: 140, w: 3.2, where: { quay: 0.2, rock: 0.2, sand: 0.5, mud: 3, deep: 0 }, h: day, pull: 0.2, stam: 2.5, run: 0.6, leap: 1, shape: 'skipper', c: ['#4d5a4c', '#7f8d74', '#d3d4bd'], fin: '#4aa0c8', mark: 'blue', note: '会走路、会跳、会打架。就是不怎么爱游泳。' },
  { id: 'qingxie', name: '青蟹', alias: '膏蟹', len: [8, 13, 21], k: 0.17, yuan: 170, w: 3.6, where: { quay: 1, rock: 1, sand: 0.7, mud: 2, deep: 0.5 }, h: night, pull: 0.5, stam: 5, run: 0.1, shape: 'crab', c: ['#3f5f4a', '#5c7f5e', '#d6c79c'], fin: '#c96a33', note: '不是你钓到它，是它夹着不肯放。' },
  { id: 'huangchun', name: '黄唇鱼', alias: '传说', len: [40, 70, 145], k: 0.0112, yuan: 0, w: 0.35, where: { quay: 0.4, rock: 0.6, sand: 0.2, mud: 0.3, deep: 2.4 }, h: night, pull: 1.02, stam: 18, run: 0.7, shape: 'torpedo', c: ['#8a8258', '#d3c385', '#f2e8b8'], fin: '#e2a92e', mark: 'lines', protected: true, note: '国家保护动物，必须放生。见一次，够讲三十年。' },
];
export const JUNK = [
  { id: 'bike', name: '一辆共享单车', w: 1, kg: 17.5, pay: 15, text: '小鲸单车，还在计费。已经骑了四百一十二天。', pull: 0.8, stam: 6, act: '还车' },
  { id: 'mug', name: '高俊的马克杯', w: 1.6, kg: 0.4, pay: 8, text: '杯身印着：「格局打开，海阔天空」。杯底有个洞。格局确实开了。', pull: 0.18, stam: 2, act: '卖给收藏家' },
  { id: 'slipper', name: '一只人字拖', w: 2, kg: 0.2, pay: 2, text: '左脚，42 码。另一只应该还在等它。', pull: 0.15, stam: 2, act: '交给失物招领' },
  { id: 'phone', name: '一部手机', w: 1.2, kg: 0.2, pay: 30, text: '居然还有 2% 的电。锁屏上还有一条：「到了没？汤好了。」', pull: 0.12, stam: 2, act: '交给失物招领' },
  { id: 'umbrella', name: '一把骨架伞', w: 1.6, kg: 0.6, pay: 3, text: '上次台风的老兵。布没了，骨架还撑着。', pull: 0.5, stam: 3, act: '回收' },
  { id: 'badge', name: '一张工牌', w: 1.4, kg: 0.05, pay: 5, text: '照片泡花了，职位还看得清：「首席幸福官」。背面写着：我去看海了。', pull: 0.08, stam: 1.6, act: '收着' },
];
/** water: what lives there; yaw is computed from the shore. boat: only reachable from the water. */
export const SPOTS = [
  { id: 'west', name: '滨海公园 · 西堤', x: 406, z: -389, water: 'quay', man: { name: '权叔', role: 'grandparent', seed: 21 } },
  { id: 'mid', name: '滨海公园 · 沙湾', x: 526, z: -369, water: 'sand', man: null },
  { id: 'east', name: '海湾公园 · 东岸', x: 655, z: -742, water: 'rock', man: { name: '老船长', role: 'sailor', seed: 14 } },
  { id: 'arts', name: '艺术中心 · 水岸', x: 137, z: -414, water: 'quay', man: null },
  { id: 'taizi', name: '太子湾 · 草坡堤', x: -52, z: 180, water: 'mud', man: { name: '阿昌', role: 'worker', seed: 8 } },
  { id: 'pier1', name: '一号泊位 · 尽头', x: 14, z: 727, water: 'deep', man: { name: '肥仔辉', role: 'youth', seed: 33 } },
  { id: 'pier3', name: '三号泊位 · 尽头', x: -64, z: 930, water: 'deep', man: null },
  { id: 'light', name: '防波堤 · 红灯塔', x: 178, z: 119, water: 'rock', boat: true, man: { name: '七公', role: 'grandparent', seed: 44 } },
];
/** Terrible advice, delivered with total confidence. */
export const ADVICE = [
  '后生仔，竿要插在左边，鱼都靠右行的。', '你这个饵不行。我用叉烧，三十年了。没钓到过，但是叉烧我自己吃了。', '看到水花别急，数到一百再提。我每次都数到九十就饿了。', '鱼听得懂普通话，你要讲粤语。', '今天刮北风，鱼要穿外套，咬不动。',
  '浮漂沉下去？那是它在点头，不是在咬钩。别理它。', '上个月我在这里钓到一条这——么大的。照片？照片在旧手机里。旧手机在海里。', '线断了好，线断了说明鱼大。我一年断两百次。', '你站的这个位置，风水很好，就是没有鱼。', '别看海，看海鱼就知道你在等它。',
  '钓鱼最重要是耐心。我老婆说我除了耐心什么都没有。', '涨潮鱼进来，退潮鱼出去，平潮鱼开会。现在是开会。', '你越想钓到就越钓不到。所以我一直很想钓不到。', '收线要快！慢一点！我的意思是，快一点点地慢。', '黑脸琵鹭站那边，说明那边有鱼。它吃完了才站着的，所以那边没有了。',
  '手机放远一点，一响，鱼全去接电话了。', '用新竿的人运气最差。我这根是昨天买的。', '我不是来钓鱼的，我是来躲孙子作业的。',
];
export const REACT = { big: ['哇，这条可以吹三年！', '哎哟，这位置本来是我的。', '肯定是我昨天喂熟的。'], small: ['放了吧，它还在读小学。', '这条我认识，上礼拜我也钓过。'], junk: ['这个我上个月也钓到过，又扔回去了。不好意思。', '正常，这片海什么都有，就是没有退货。'], lost: ['我就说要数到一百。', '跑了也好，回去它会替你宣传。', '线松了，线松了！……现在说是不是晚了。'], protect: ['快快快，放回去！这个比我还金贵。'] };

export const weight = (f, cm) => f.k * cm ** 3 / 1000;                             // kg
/** Pick what takes the bait. luck ≥ 0 shifts towards rarer and bigger. */
export function pickCatch(rng, water, tod, { luck = 0, rain = 0, depth = 0.5 } = {}) {
  if (rng() < max0(0.13 - luck * 0.03)) { const t = JUNK.reduce((s, j) => s + j.w, 0); let r = rng() * t; for (const j of JUNK) if ((r -= j.w) <= 0) return { junk: true, def: j, cm: 0, kg: j.kg }; }
  const W = FISH.map((f) => f.w ** (1 - Math.min(0.35, luck * 0.12)) * (f.where[water] ?? 0.5) * f.h(tod) * (f.where.deep > 1.2 ? 0.6 + depth : 1.3 - depth * 0.5) * (rain > 0.3 && f.pull > 0.8 ? 1.4 : 1)), sum = W.reduce((a, b) => a + b, 0); let r = rng() * sum, i = 0; while (i < W.length - 1 && (r -= W[i]) > 0) i++;
  const f = FISH[i], [a, b, c] = f.len, u = rng(), v = u < 0.72 ? a + (b * 1.12 - a) * (u / 0.72) ** 0.85 : b * 1.12 + (c - b * 1.12) * ((u - 0.72) / 0.28) ** (2.3 - Math.min(1, luck * 0.4)); const cm = Math.round(v * 10) / 10; return { junk: false, def: f, cm, kg: Math.round(weight(f, cm) * 100) / 100 };
}
const max0 = (v) => Math.max(0.03, v);
export const price = (c) => c.junk ? c.def.pay : Math.round(c.def.yuan * c.kg * (c.cm > c.def.len[1] * 1.5 ? 1.35 : 1));

/**
 * The fight as plain numbers. step(dt, reel, lean) → 'fight' | 'landed' | 'snap' | 'slip'.
 * Hold to reel: the line tightens and the fish comes closer. Let go: the line eases and the fish takes some back. The fish announces a run by turning its head (tell).
 */
export function createFight(rng, c, dist, clean = false) {
  const d = c.def, size = c.junk ? 1 : 0.62 + 0.55 * Math.min(1.6, c.cm / d.len[1]), F = { T: 0.34, D: dist, D0: dist, S: clean ? 0.86 : 1, run: 0, tell: 0, side: rng() < 0.5 ? -1 : 1, leap: 0, over: 0, slack: 0, t: 0, state: 'fight', power: 0, gap: 1.1, counter: false, size };
  const P = d.pull * (0.8 + size * 0.22), ST = d.stam * size, run = d.run ?? 0.1; let left = 0, leaps = d.leap ? 1 + (size > 1.1 ? 1 : 0) : 0;
  F.step = (dt, reel, lean = 0) => {
    if (F.state !== 'fight') return F.state; F.t += dt;
    if (F.leap > 0) F.leap -= dt; if (left > 0) { left -= dt; if (left <= 0) { F.gap = (0.9 + rng() * 1.6) * (1.6 - F.S * 0.7); F.run = 0; } } else if (F.tell > 0) { F.tell -= dt; if (F.tell <= 0) { left = (0.7 + rng() * 1.2) * (0.6 + F.S * 0.6); F.run = 1; if (leaps > 0 && F.S < 0.72 && rng() < 0.6) { leaps--; F.leap = 0.75; } } } else if ((F.gap -= dt) <= 0) { if (rng() < 0.25 + run * F.S) { F.tell = 0.42; F.side = rng() < 0.5 ? -F.side : F.side; } else F.gap = 0.8 + rng(); }
    F.counter = F.run > 0 && lean * F.side < -0.35; const pull = F.power = P * (F.run ? (0.5 + 0.5 * F.S) * (F.counter ? 0.7 : 1) : 0.2 + 0.08 * F.S) * (F.leap > 0 ? 1.15 : 1), want = reel ? 0.41 + pull * 1.12 : pull * 0.42, k = reel ? (F.leap > 0 ? 5 : 2.3) : 3.4;
    F.T += (want - F.T) * (1 - Math.exp(-k * dt)); const sweet = F.T > 0.3 && F.T < 0.88; F.S = Math.max(0, F.S - dt / ST * (sweet ? 1.15 : 0.45) * (F.counter ? 1.7 : 1)); if (reel) F.D -= dt * 3.2 * (1.2 - F.S * 0.75) * (F.run ? 0.12 : 1) / (0.55 + size * 0.2 + P * 0.75); else F.D += dt * (F.run ? (0.8 + 3.6 * run * F.S) * (F.counter ? 0.5 : 1) : 0.12); F.D = Math.min(F.D, F.D0 * 1.35 + 4);
    F.over = F.T > 1 ? F.over + dt * (1 + (F.T - 1) * 3) : Math.max(0, F.over - dt * 1.4); F.slack = F.T < 0.1 ? F.slack + dt : Math.max(0, F.slack - dt * 2); if (F.over > 0.8) F.state = 'snap'; else if (F.slack > 2.4 && F.S > 0.12) F.state = 'slip'; else if (F.D < 1.9) F.state = 'landed'; return F.state;
  }; return F;
}
