// 图鉴：猫 12、发呆点 12、邮票/明信片；大理地图上的地名。id 是地图作者和编剧要用的，见 docs/MAPS.md
import { S } from '../state.js'

export const CATS = [
  { id: 'zhouer', name: '周二', coat: '三花', where: '有信慢递 柜台上', desc: '职务：镇纸。比周一强一点。' },
  { id: 'jingli', name: '经理', coat: '奶牛', where: '人民路 咖啡店门口', desc: '每天巡视三遍，不解决任何问题。' },
  { id: 'erkuai', name: '饵块', coat: '纯白', where: '古城 早点摊', desc: '白，扁，烤火的时候会鼓起来。' },
  { id: 'fapiao', name: '发票', coat: '橘白', where: '古城 南门', desc: '你需要的时候，它一定不在。' },
  { id: 'laolai', name: '老赖', coat: '橘', where: '人民路 音箱后面', desc: '欠大鹏二十一串乳扇，没有还款计划。' },
  { id: 'moyu', name: '摸鱼', coat: '狸花', where: '才村码头', desc: '字面意思。' },
  { id: 'landian', name: '蓝靛', coat: '灰蓝', where: '周城 染缸边', desc: '原来是白的。素芬说跟她没关系。' },
  { id: 'daoshu', name: '倒数', coat: '玳瑁', where: '喜洲 稻田埂', desc: '数过稻子，数到三就睡了。' },
  { id: 'chanding', name: '禅定', coat: '布偶', where: '苍山 半山民宿', desc: '唯一达成了陆一鸣全部指标的住客。' },
  { id: 'xuebing', name: '雪饼', coat: '长毛白', where: '苍山 雪线小屋', desc: '下雪天请先确认你踩的是雪。' },
  { id: 'fuzong', name: '副总', coat: '黑', where: '罗荃半岛 酒店后门', desc: '全酒店唯一发出声音不扣钱的员工。' },
  { id: 'yueliang', name: '月亮', coat: '黑白', where: '海东 渔村', desc: '跟「主任」有过节。双方都不肯说。' },
]
export const BENCHES = [
  { id: 'caicun', name: '才村码头尽头', line: '水拍一下，停一下。没有人催它。' },
  { id: 'nanmen', name: '南门城墙根', line: '太阳把石头晒热了，再把人晒热。' },
  { id: 'xiaoyuan', name: '慢递铺小院', line: '炭火响。茶还没好。没好就没好。' },
  { id: 'renmin', name: '人民路台阶', line: '数了四十双拖鞋。有一双走回来了。' },
  { id: 'daotian', name: '喜洲稻田边', line: '风从那头走到这头，一路都有人让它。' },
  { id: 'shaibu', name: '周城晒布场', line: '一百块蓝。看久了，没有两块一样。' },
  { id: 'dashu', name: '大青树下', line: '树底下那群老人，从早上开始就没说到重点。' },
  { id: 'banshan', name: '半山观景台', line: '整个洱海只有手掌那么大。手掌上没有消息。' },
  { id: 'xuewu', name: '雪线小屋门口', line: '雪落在袖子上，还是个完整的形状。' },
  { id: 'yucun', name: '渔村石埠', line: '「主任」站了一下午，什么也没批。' },
  { id: 'luoquan', name: '罗荃塔下', line: '月亮在水里，水不动，它就不动。' },
  { id: 'haidi', name: '海底的石头', line: '抬头是水。鱼从头顶过去，看了他一眼。' },
]
// 邮票：剧本 !stamp stamp_xxx。图由 art 的 icon('stamp_xxx') 刻，没登记的 id 也能显示
export const STAMPS = {
  stamp_laidou: { name: '来都来了', desc: '南门游客中心赠，限量无限张。' },
  stamp_akun: { name: '卖唱', desc: '阿坤画的。琴画成了锅。' },
  stamp_fenghuolun: { name: '风火轮', desc: '限速二十五。' },
  stamp_xizhou: { name: '喜洲', desc: '邮票上有油，是原装的。' },
  stamp_landie: { name: '蓝蝶', desc: '素芬剪的布头，贴上去的。' },
  stamp_cangshan: { name: '苍山', desc: '十九座，印漏了几座。不告诉你哪几座。' },
  stamp_xue: { name: '苍山雪', desc: '盖戳那天，戳是冻住的。' },
  stamp_yue: { name: '洱海月', desc: '倒着贴也行。' },
  stamp_zhuren: { name: '主任', desc: '侧面像。它要求的。' },
  stamp_yun: { name: '望夫云', desc: '只有一片白。以前好像还有个人。' },
  stamp_anai: { name: '刻刀', desc: '阿奶的第一把。鞋换过，刀没换过。' },
  stamp_yu: { name: '弓鱼', desc: '湿的，晾了三天，还是湿的。' },
  stamp_yanzi: { name: '燕子', desc: '蓝肚子，尾巴缺一角。飞得比完整的还稳。' },
  stamp_youtong: { name: '邮筒', desc: '投信口里伸出一只手。别怕，是来接信的。' },
  stamp_junzi: { name: '好多小人', desc: '都戴着工牌。炒熟，炒熟，炒熟。' },
  stamp_hunsha: { name: '吵架', desc: '头纱糊在新郎脸上。就用这张。' },
  stamp_fadai: { name: '十二处', desc: '一张空凳子。你都坐过了。' },
}
export const codex = {
  cats: CATS, benches: BENCHES, stamps: STAMPS,
  cat: id => CATS.find(c => c.id === id) || { id, name: id, coat: '', where: '', desc: '' },
  bench: id => BENCHES.find(c => c.id === id) || { id, name: id, line: '' },
  stamp: id => STAMPS[id] || { name: '一枚邮票', desc: '' },
}

// ---------- 手绘地图上的地点。x,y 是地图坐标（宽 100 高 130，上北下南，西苍山东洱海） ----------
// maps：属于这个地点的地图 id；第一个是快速移动的落点。fast:false 不能快速移动
// at：没有自己的地图、跟别人合用一张的地方 {map, spawn 落点, been() 去过没有, here() 人是不是正在这半边, goal 任务旗跟着人插}；go()：出发前要拨的旗标
// lb: 地名放在点的哪边 r/l/b(下)/t(上)
export const PLACES = [
  { id: 'gucheng', name: '大理古城', x: 35.5, y: 87, lb: 'b', maps: ['oldtown'], big: true },
  { id: 'shop', name: '有信慢递', x: 41, y: 100, lb: 'b', maps: ['shop'] },
  { id: 'caicun', name: '才村码头', x: 48.5, y: 72, lb: 'l', maps: ['pier'] },
  { id: 'xizhou', name: '喜洲', x: 36, y: 49, lb: 'b', maps: ['xizhou', 'erhai_road'], big: true, at: { map: 'zhoucheng', spawn: 'xizhou', been: () => S.visited.zhoucheng, here: () => S.pos?.x < -13 } },
  { id: 'zhoucheng', name: '周城', x: 32.5, y: 30, lb: 'r', maps: ['zhoucheng', 'dyeyard'] },
  { id: 'cangshan', name: '半山民宿', x: 20, y: 66, lb: 'r', maps: ['cangshan', 'inn'], go: () => { S.flags.cs_hut = 0 } },
  { id: 'yuju', name: '玉局峰', x: 10, y: 88, lb: 'b', maps: ['snow', 'hut', 'yujufeng'], at: { map: 'cangshan', spawn: 'hut_visit', been: () => S.flags.c3_done && S.visited.cangshan, goal: true, here: () => S.flags.c3_done ? S.flags.cs_hut : S.flags.c3_tanpai }, go: () => { S.flags.cs_hut = 1 } },
  { id: 'haidong', name: '海东渔村', x: 69.5, y: 72, lb: 'r', maps: ['shuanglang', 'haidong', 'fishing', 'yucun'], open: () => !!S.flags.c4_busy },
  { id: 'luoquan', name: '罗荃半岛', x: 66.5, y: 92, lb: 'r', maps: ['luoquan', 'hotel'] },
  { id: 'haidi', name: '洱海底', x: 57.5, y: 82, lb: 'b', maps: ['seabed', 'haidi'], fast: false, secret: true },
]
export const placeOf = mapId => PLACES.find(p => p.maps.includes(mapId))
/** 人此刻在哪个地点（合用一张图的，看站在哪半边） */
export const hereNow = () => PLACES.find(p => p.at?.map === S.map && p.at.here()) || placeOf(S.map)
/** 地图模块可用 place:'gucheng' 指定自己属于哪个地点（见 docs/MAPS.md） */
export function bindPlace(mapId, placeId) { const p = PLACES.find(p => p.id === placeId); if (p && !p.maps.includes(mapId)) p.maps.push(mapId) }
/** 去过，或者剧情已经让去了（open）：第一次去双廊只能从地图上走 */
export const known = p => p.maps.some(m => S.visited[m]) || !!p.at?.been() || !!p.open?.()
export const canTravel = p => p.fast !== false && known(p)
/** 快速移动落在哪：{map, spawn} */
export const landing = p => p.at?.been() ? { map: p.at.map, spawn: p.at.spawn } : { map: p.maps.find(m => S.visited[m]) || p.maps[0] }
