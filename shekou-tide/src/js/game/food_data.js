// FOOD data: places, opening hours, dishes, lines, milk tea options and scoring. Pure data and maths, so node tests can read all of it.

/** Everything a vendor's phone speaker says: 12 → 十二 */
export function cnNumber(n) {
  n = Math.round(n); const D = '零一二三四五六七八九'; if (n < 0) return '负' + cnNumber(-n); if (n < 10) return D[n];
  if (n < 20) return '十' + (n % 10 ? D[n % 10] : ''); if (n < 100) return D[Math.floor(n / 10)] + '十' + (n % 10 ? D[n % 10] : '');
  if (n < 1000) { const r = n % 100; return D[Math.floor(n / 100)] + '百' + (r ? (r < 10 ? '零' + D[r] : r < 20 ? '一' + cnNumber(r) : cnNumber(r)) : ''); }
  return String(n);
}
export const payCue = (n) => `滴，收款${cnNumber(n)}元`;

/** open/close in hours; close may run past 24 */
export const isOpen = (hours, tod) => { const [a, b] = hours; return (tod >= a && tod < b) || (tod + 24 >= a && tod + 24 < b); };
export const minutesToOpen = (hours, tod) => isOpen(hours, tod) ? 0 : (((hours[0] - tod) % 24) + 24) % 24 * 60;
const HOUR = ['零点', '一点', '两点', '三点', '四点', '五点', '六点', '七点', '八点', '九点', '十点', '十一点', '十二点'];
export function hourText(h) { h = ((h % 24) + 24) % 24; const f = Math.floor(h), half = h - f >= 0.4 ? '半' : ''; const p = f < 5 ? '凌晨' : f < 9 ? '早上' : f < 12 ? '上午' : f < 13 ? '中午' : f < 18 ? '下午' : '晚上'; return p + HOUR[f > 12 ? f - 12 : f] + half; }

/** Temporary lifts. All of them only add; nothing in the game asks you to eat. */
export const BUFFS = {
  boost: { name: '提神', note: '冲刺条自己多回一点', secs: 240 },
  calm: { name: '手稳', note: '方向盘更听话', secs: 240 },
  stamina: { name: '有底气', note: '跑得更久', secs: 300 },
  spicy: { name: '辣到跑', note: '跑得更快，附赠打嗝', secs: 150 },
};

// eat: 'seat' = sit down with it · 'hand' = walk with it · 'drink' = walk and sip.  sips/bites = how many before it is gone.
export const DISHES = [
  { id: 'cheungfun', name: '鲜虾布拉肠', price: 12, eat: 'seat', ware: 'plate', buff: 'stamina', note: '皮薄得能看见虾，虾也看得见你。' },
  { id: 'soymilk', name: '现磨豆浆', price: 4, eat: 'drink', prop: 'fd_soy', sips: 5, note: '甜的咸的都卖，吵架不管。' },
  { id: 'youtiao', name: '炸油条', price: 3, eat: 'hand', prop: 'fd_youtiao', sips: 5, note: '掰开那一声，比闹钟管用。' },
  { id: 'hargow', name: '水晶虾饺', price: 28, eat: 'seat', ware: 'basket', buff: 'stamina', note: '十二道褶，阿姨说少一道不卖。' },
  { id: 'charsiubao', name: '叉烧包', price: 18, eat: 'hand', prop: 'fd_bao', sips: 4, buff: 'stamina', note: '笑得最开的那个，馅最多。' },
  { id: 'coffee', name: '靠岸美式', price: 18, eat: 'drink', prop: 'fd_coffee', sips: 6, buff: 'boost', note: '第一口清醒，第二口原谅老板。' },
  { id: 'porkrice', name: '隆记猪脚饭', price: 25, eat: 'seat', ware: 'plate', buff: 'stamina', note: '肥的先吃，后悔的事留到明天。' },
  { id: 'kwayteow', name: '潮汕牛肉粿条', price: 28, eat: 'seat', ware: 'bowl', buff: 'stamina', note: '牛肉下锅七秒，多一秒二舅会叹气。' },
  { id: 'wonton', serif: true, name: '竹升云吞面', price: 22, eat: 'seat', ware: 'bowl', buff: 'stamina', note: '面弹牙，云吞藏在底下等你找。' },
  { id: 'milktea', name: '潮汐茶', price: 16, eat: 'drink', prop: 'fd_tea', sips: 7, note: '三分糖是自律，加奶盖是人性。' },
  { id: 'tideout', name: '退潮', price: 21, eat: 'drink', prop: 'fd_tea', sips: 8, buff: 'boost', hidden: true, note: '菜单上没有。喝完像踩在退潮的沙上。' },
  { id: 'redbean', name: '陈皮红豆沙', price: 12, eat: 'seat', ware: 'bowl', buff: 'calm', note: '炳叔熬三个钟，你三分钟喝完。' },
  { id: 'doubleskin', name: '双皮奶', price: 14, eat: 'seat', ware: 'bowl', buff: 'calm', note: '勺子下去，它抖一下，你也抖一下。' },
  { id: 'mango', name: '杨枝甘露', price: 18, eat: 'seat', ware: 'bowl', buff: 'calm', note: '芒果管热闹，西柚管清醒。' },
  { id: 'lemontea', name: '手打柠檬茶', price: 15, eat: 'drink', prop: 'fd_lemon', sips: 6, buff: 'boost', note: '捶了四十下，柠檬没招，茶先招了。' },
  { id: 'coconut', name: '椰子鸡', price: 88, eat: 'seat', ware: 'pot', buff: 'stamina', note: '先喝汤，再吃鸡，最后谁也别抢竹荪。' },
  { id: 'friednoodle', name: '豉油皇炒面', price: 20, eat: 'seat', ware: 'plate', buff: 'stamina', note: '锅气上来，隔壁桌自动安静。' },
  { id: 'mantis', name: '椒盐濑尿虾', price: 68, eat: 'seat', ware: 'plate', buff: 'spicy', note: '剥得满手油，才算尊重。' },
  { id: 'clams', name: '豉椒炒花甲', price: 35, eat: 'seat', ware: 'plate', buff: 'spicy', note: '壳越堆越高，话越讲越大声。' },
  { id: 'congee', name: '鲜虾砂锅粥', price: 48, eat: 'seat', ware: 'pot', buff: 'stamina', note: '半夜一点，整条街就它还冒热气。' },
  { id: 'skewer', name: '炭烤羊肉串', price: 15, eat: 'hand', prop: 'fd_skewer', sips: 5, buff: 'spicy', note: '孜然一撒，整条街都回头。' },
  { id: 'eggplant', name: '蒜蓉烤茄子', price: 16, eat: 'seat', ware: 'plate', buff: 'spicy', note: '茄子躺平了，然后香了。' },
  { id: 'oyster', name: '蒜蓉生蚝', price: 10, eat: 'hand', prop: 'fd_oyster', sips: 3, buff: 'stamina', note: '十元三只，第四只看老板心情。' },
  { id: 'egglet', name: '鸡蛋仔', price: 14, eat: 'hand', prop: 'fd_egglet', sips: 6, note: '先掰哪一颗，是性格测试。' },
];
export const DISH = Object.fromEntries(DISHES.map((d) => [d.id, d]));

// at = preferred spot [x, z, yaw]; the finder in food_site.js moves it if something else stands there. size = [width, depth] of the pitch.
export const PLACES = [
  { id: 'cheung', name: '阿娣肠粉', sub: '一抽一屉', hours: [6, 11], layout: 'steamer', size: [6.4, 5.2], near: [-470, 122], dishes: ['cheungfun'], who: '阿娣', role: 'vendor', seed: 14, variant: 3, tables: 2, color: '#c8322b', canopy: '#2f7f74', act: 'pull', cook: 'steam', cookT: 3.4,
    greet: ['加蛋加虾？都加？好，今天出粮啊。', '靓仔，鸡蛋自己拿，拿两只收两只。', '后面那位别急，粉急不得。', '今天第一屉给你，沾沾早起的光。', '豉油多一点？识食。'], work: ['拉——开！看，透不透？', '刮三下，一下都不能少。', '这屉完美，我自己都想吃。'], pay: ['码在柱子上，柱子不找钱。', '收到。慢慢吃，烫嘴不赔。'],
    regular: ['又是你！多加一只虾，别声张。', '照旧？照旧。你比闹钟还准。', '我就猜你这个点到，粉都拉好了。'], closed: '「卖完收档，明早六点。米也要睡觉。」' },
  { id: 'soy', name: '早潮豆浆', sub: '豆浆油条', hours: [5.5, 10.5], layout: 'fry', size: [5.6, 4.6], near: [-405, -128], dishes: ['soymilk', 'youtiao'], who: '老周', role: 'vendor', seed: 5, variant: 2, tables: 1, color: '#d98a1f', canopy: '#e2a52e', act: 'fry', cook: 'sizzle', cookT: 2.6,
    greet: ['甜的还是咸的？想清楚，这关系到我们的友情。', '油条刚出锅，声音听听，脆不脆？', '赶地铁？拿着走，盖子按紧。', '豆浆没兑水。你看，挂碗的。', '一根不够的，信我，我看人很准。'], work: ['下锅！别眨眼，它长得快。', '翻身，翻身，两面都要见光。', '起锅，沥油，谁也别插队。'], pay: ['四块、三块，扫哪个码都行。', '收到，明天还是这个点。'],
    regular: ['老样子，不甜，对吧？我记性好。', '来啦？给你挑根最直的。', '你三天没来，油条都弯了。'], closed: '「十点半收档。豆子泡着，明早见。」' },
  { id: 'dimsum', serif: true, name: '望海茶居', sub: '推车早茶', hours: [7.5, 14], layout: 'trolley', size: [8.6, 7], near: [-96, 522], dishes: ['hargow', 'charsiubao'], who: '莲姐', role: 'vendor', seed: 23, variant: 0, tables: 4, color: '#8c2f24', canopy: '#8c2f24', act: 'push', cook: 'steam', cookT: 2.4,
    greet: ['虾饺烧卖叉烧包——让一让，车没刹车的！', '几位？一位也坐大桌，热闹。', '一盅两件，两件三件，三件不用动了。', '茶先洗杯，规矩不能洗掉。', '凤爪昨天卖完了，今天还没到昨天。'], work: ['小心烫，盖子一开，海都看不见了。', '这笼褶子最好，留给识货的。', '叉烧包今天笑得好开心。'], pay: ['盖个章，点心纸拿好。', '埋单啦！下次带家里人来。'],
    regular: ['老位置给你留了，报纸也留了。', '又一个人来？那多吃一笼，当两个人。', '普洱？我已经泡上了。'], closed: '「早茶到下午两点。推车也要午睡。」' },
  { id: 'coffee', name: '靠岸咖啡', sub: '船来了就醒', hours: [7, 19], layout: 'coffee', size: [5.4, 4.6], near: [-252, 668], dishes: ['coffee'], who: '阿岸', role: 'youth', seed: 3, variant: 2, tables: 2, color: '#17384a', canopy: '#17384a', act: 'shake', cook: 'espresso', cookT: 2.8,
    greet: ['美式，还是很美式？', '今天的豆子有点海风味，真的，仓库在码头。', '赶船吗？赶船给你做快手的。', '不加糖？糖包放旁边了，我不劝。', '拉花今天是一条鱼，也可能是一片叶子。'], work: ['蒸汽一响，整栋写字楼就醒了。', '等我二十五秒，一秒都不能省。', '这杯油脂好看，先拍照再说。'], pay: ['收到，自带杯减两块。', '谢谢，祝你准点下班。'],
    regular: ['看见你，我手就自己磨豆子了。', '第几杯了？我不问，我只做。', '今天给你画条船，靠岸的那种。'], closed: '「七点关机，再喝就睡不着了。」' },
  { id: 'pork', name: '隆记猪脚饭', sub: '卤了一整晚', hours: [10.5, 20.5], layout: 'chop', size: [6.2, 5], near: [-257, -588], dishes: ['porkrice'], who: '隆叔', role: 'vendor', seed: 21, variant: 2, tables: 2, color: '#b8241c', canopy: '#b8412c', act: 'chop', cook: 'chop', cookT: 2.6,
    greet: ['肥一点还是瘦一点？瘦的说明你没下班。', '饭可以加，汤可以加，加班就算了。', '酸菜解腻，辣椒解气。', '中午这一个钟，全深圳都坐在我这儿。', '猪脚软不软？你问它，它不说话，它化了。'], work: ['当当当——听这刀，准不准？', '卤汁浇下去，饭就不姓白了。', '骨头给你剔了，皮一块没少。'], pay: ['收到！纸巾在绳子上，自己扯。', '二十五，快过地铁一趟。'],
    regular: ['靠窗那张凳子，屁股印都是你的。', '你来，我多切一块皮，这是待遇。', '不用开口，多汁多酸菜，走起。'], closed: '「卤水在睡觉。十点半叫醒它。」' },
  { id: 'beef', name: '二舅牛肉粿条', sub: '七秒一碗', hours: [11, 21], layout: 'noodle', size: [6.2, 5], near: [-176, 372], dishes: ['kwayteow'], who: '二舅', role: 'vendor', seed: 4, variant: 2, tables: 2, color: '#1f5fa8', canopy: '#2f6fb0', act: 'stir', cook: 'boil', cookT: 2.8,
    greet: ['我不是你二舅，但是你可以叫。', '沙茶酱在左边。先空口吃一块，再蘸。', '七上八下那是涮，我这个是数。', '牛今早到的，比你早。', '芹菜粒要不要？要，这不是问题。'], work: ['一、二、三……别跟我说话，我在数。', '七秒！起！', '汤要滚，人要稳。'], pay: ['收到。慢点吃，牛不跑了。', '好，多谢，碗放着就行。'],
    regular: ['外甥来了！加料加料。', '又瘦了？坐下，二舅说了算。', '刚切的。我就说你今天会来。'], closed: '「二舅去看牛了。十一点回来。」' },
  { id: 'wonton', serif: true, name: '阿公竹升面', sub: '骑竹竿压的', hours: [11, 21.5], layout: 'bamboo', size: [6.2, 5], near: [-292, -676], dishes: ['wonton'], who: '标伯', role: 'grandparent', seed: 9, variant: 0, tables: 2, color: '#2a6b45', canopy: '#2f7a52', act: 'press', cook: 'boil', cookT: 2.8,
    greet: ['我每天骑竹子两个钟，比你骑单车远。', '云吞在底，面在上，先后有道理。', '要多点韭黄吗？年轻人很少说要。', '面不等人，人要等面。', '以前船上的人下来，第一件事就是来这碗。'], work: ['弹起来，坐下去，面就活了。', '过冷河，再回锅，少一步都不弹牙。', '一口一粒，馅不许漏。'], pay: ['好，零钱罐，叮一声也行，扫一声也行。', '收到，汤要喝完。'],
    regular: ['你坐你坐，凳子我擦过了。', '今天多压了五十下，算你的。', '来得刚好，我正想找人讲以前。'], closed: '「标伯骑竹竿去了，十一点见。」' },
  { id: 'tea', name: '潮汐茶', sub: '涨潮退潮都来一杯', hours: [10, 22.5], layout: 'tea', size: [6.6, 5], near: [30, -792], dishes: ['milktea'], who: '小汐', role: 'vendor', seed: 8, variant: 4, tables: 1, color: '#138a8a', canopy: '#0f7f86', act: 'shake', cook: 'shake', cookT: 3, order: 'app',
    greet: ['手机上点哦，我只负责叫号和微笑。', '今天前面有六杯，其中四杯是同一个人。', '去冰不等于常温，常温不等于热，懂的都懂。', '封口膜今天印的是小浪花，抽到大浪花有好运。', '有人问我什么最好喝，我说，退潮的时候最好喝。'], work: ['摇十五下，健身房的钱省了。', '珍珠刚煮好，还有点不服气。', '封口——啵！'], pay: ['系统收到啦，小票自己会飞出来。', '下单成功，请留意叫号。'],
    regular: ['又是你！我给你备注了：长得好看。', '你的口味我背得出来，但是要假装不记得。', '今天多给你一根吸管，留着做纪念。'], closed: '「退潮啦，明早十点涨回来。」' },
  { id: 'bingji', name: '炳记糖水', sub: '四十年', hours: [10, 23.5], layout: 'bingji', size: [0, 0], near: null, fixed: 'bingji', dishes: ['redbean', 'doubleskin', 'mango'], who: '炳叔', role: 'bingshu', seed: 1, tables: 0, color: '#8a1f16', canopy: '#c23b2a', act: 'stir', cook: 'ladle', cookT: 2.6, game: 'bing',
    greet: ['坐。勺子在筒里，自己拿。', '少糖？少糖你来糖水铺做什么。', '陈皮比你大两岁，客气点。', '月底收铺……看什么看，喝你的。', '靓仔，手上没事就帮我洗个碗，说笑的，半说笑。'], work: ['火要细，手要慢，嘴可以快。', '这一勺，从锅底舀，底下的才是心意。', '别催，催了它就结块。'], pay: ['自己人也要扫码，账才不乱。', '收到。碗记得放回来。'],
    regular: ['又来？家里没碗是吧。', '你的位置，那张红凳子，别人坐我都不让。', '给你多一勺，算是……手抖。'], closed: '「炳叔去睡了。锅盖盖好，猫别掀。」' },
  { id: 'lemon', name: '捶捶柠檬', sub: '一杯捶四十下', hours: [11, 22], layout: 'lemon', size: [4.6, 4], near: [14, -140], dishes: ['lemontea'], who: '阿捶', role: 'vendor', seed: 6, variant: 3, tables: 0, color: '#e0b51c', canopy: '#f0c62e', act: 'pound', cook: 'pound', cookT: 2.8,
    greet: ['心情不好？你来捶，我收半价。', '香水柠檬，闻起来像辞职。', '冰够大，话够少，这就是我。', '酸不酸？酸就对了。甜的找炳叔。', '海边喝这个，风都是免费的配料。'], work: ['三十八，三十九，四十！它服了。', '捶它！就当它是周一。', '茶冲下去，闻到没有？'], pay: ['收到！杯盖别咬，咬吸管。', '好嘞，酸了别回来找我。'],
    regular: ['给你留了个长得最凶的柠檬。', '老板——不对，我才是老板，坐。', '今天多捶五下，当利息。'], closed: '「手酸了，明天十一点继续捶。」' },
  { id: 'egg', name: '噗噗鸡蛋仔', sub: '圆的都好吃', hours: [13.5, 23], layout: 'egglet', size: [4.4, 4], near: [48, -764], dishes: ['egglet'], who: '芬婶', role: 'vendor', seed: 31, variant: 0, tables: 0, color: '#d9622b', canopy: '#e57a3a', act: 'flipiron', cook: 'sizzle', cookT: 3,
    greet: ['小朋友先，大朋友也先，都先。', '原味最考功夫，巧克力最考自制力。', '别用手机照它，它会软。', '趁热，一颗一颗掰，不许整张啃。', '三十颗，数过的，少一颗你说。'], work: ['翻面！噗噗，听到没有，它在笑。', '香不香？香到我自己都饿。', '出炉，抖一抖，挺起来！'], pay: ['收到，袋子拿好，烫手。', '十四块三十颗，自己数。'],
    regular: ['又来啦，给你烤焦边的，懂的人才要。', '今天这张最圆，藏着等你的。', '你小时候一定也站在这种摊子前面。'], closed: '「炉子歇着，下午一点半再噗。」' },
  { id: 'coconut', name: '椰风里椰子鸡', sub: '整颗开', hours: [17, 23], layout: 'hotpot', size: [8.4, 7], near: [-40, -930], dishes: ['coconut'], who: '阿椰', role: 'valet', seed: 2, tables: 4, color: '#4c8f3f', canopy: '#4c8f3f', act: 'chop', cook: 'boil', cookT: 3,
    greet: ['先开椰子，再开话题。', '一个人吃椰子鸡？勇气可嘉，肚子要跟上。', '汤滚了计时器会叫，你别叫。', '沙姜、小青柠、酱油，自己调，别学隔壁桌。', '今天的鸡走路来的，走得还挺快。'], work: ['砍椰子要快，犹豫就会弹起来。', '椰子水下锅，一滴白水都没有。', '盖上，八分钟，不许偷看。'], pay: ['收到，椰子壳可以带走养多肉。', '八十八，好意头。'],
    regular: ['你的小青柠我多切了两颗。', '老规矩，先喝两碗汤才准动筷。', '今天这锅竹荪多，别让隔壁桌看见。'], closed: '「椰子还在路上，晚上五点到。」' },
  { id: 'dai', name: '海傍大排档', sub: '红凳子不够坐', hours: [17.5, 26], layout: 'wok', size: [9.4, 7.6], near: [-300, 664], dishes: ['friednoodle', 'mantis', 'clams'], who: '基哥', role: 'vendor', seed: 33, variant: 1, tables: 5, color: '#c22a1e', canopy: '#c22a1e', act: 'wok', cook: 'wok', cookT: 3,
    greet: ['随便坐！没位？凳子一摆就有位！', '火大点，嗓门大点，菜就香点。', '今日濑尿虾生猛，刚刚还骂我。', '四个人八个菜，不多，剩的算宵夜。', '靓仔一位？跟隔壁拼桌，十分钟就熟。'], work: ['起火——！眉毛还在，继续！', '抛起来，接得住，这就叫锅气。', '落豉油，沿锅边，滋啦！'], pay: ['收到！啤酒箱自己当桌子。', '多谢晒！下次叫多几个人。'],
    regular: ['自己人！凳子拿两张，一张放脚。', '你坐下，菜我替你点好了。', '又来！我老婆都没你来得勤。'], closed: '「火还没点。五点半，带嗓子来。」' },
  { id: 'claypot', serif: true, name: '阿明砂锅粥', sub: '越夜越绵', hours: [20, 28], layout: 'claypot', size: [7.4, 6], near: [-300, -574], dishes: ['congee'], who: '阿明', role: 'vendor', seed: 17, variant: 3, tables: 3, color: '#7a4b24', canopy: '#a8642c', act: 'stir', cook: 'boil', cookT: 3,
    greet: ['这个点来的，都没吃晚饭。坐。', '粥要等，二十分钟，正好讲完一件事。', '虾是活的，米是新的，我是困的。', '刚下班？给你个大勺。', '冬菜香菜都放，今晚不忌口。'], work: ['顺着一个方向搅，别搅乱了。', '泡泡从大变小，就差不多了。', '开盖——眼镜先摘一下。'], pay: ['收到，锅烫，抹布垫着。', '四十八，睡得着。'],
    regular: ['又加班？今天多抓一把虾。', '老板没良心，粥有。坐。', '你一来我就知道，两点了。'], closed: '「天黑才开火，八点。」' },
  { id: 'bbq', name: '铁皮烧烤', sub: '炭火不讲道理', hours: [18.5, 27], layout: 'grill', size: [7.6, 6], near: [-392, 620], dishes: ['skewer', 'eggplant'], who: '铁头', role: 'vendor', seed: 41, variant: 1, tables: 3, color: '#d2491c', canopy: '#3b4348', act: 'grill', cook: 'sizzle', cookT: 3, game: 'grill',
    greet: ['辣到什么程度？微微辣？那是我们的不辣。', '炭火不讲道理，我讲，但是不多。', '先来十串，剩下的边吃边后悔。', '烟往哪边飘，哪边就是贵宾席。', '韭菜茄子也烤，肉也要有素的朋友。'], work: ['翻！撒！再翻！手不能停。', '孜然下去，隔壁写字楼都打开窗。', '油一滴，火一跳，对了。'], pay: ['收到！签子别乱丢，插回桶里。', '好！不够再喊，我耳朵好。'],
    regular: ['来了？老规矩，辣一点，嘴硬一点。', '你那几串我一直留着边上，没让火碰。', '兄弟，今天要不要进来烤两串？'], closed: '「炭还没红。六点半，带肚子。」' },
  { id: 'oyster', name: '十元三只蚝', sub: '现开现烤', hours: [19.5, 27], layout: 'oyster', size: [6, 5], near: [-232, 82], dishes: ['oyster'], who: '蚝仔', role: 'youth', seed: 14, variant: 2, tables: 1, color: '#2b6f8c', canopy: '#2b6f8c', act: 'grill', cook: 'sizzle', cookT: 3,
    greet: ['十元三只，二十元六只，数学我只会这个。', '蒜是手剁的，眼泪是真的。', '蚝很肥，跟我去年一样。', '别数壳，数了就停不下来。', '沙井来的，坐地铁来的，新鲜。'], work: ['开壳！它不情愿，我很坚持。', '蒜蓉堆上去，山一样，对，山。', '冒泡了冒泡了，拿稳！'], pay: ['收到，第四只送你，嘘。', '十块。不开发票，送张纸巾。'],
    regular: ['给你挑了三只最闭得紧的。', '熟客四只，生客三只，规矩。', '壳你留着，我给你打孔做风铃。'], closed: '「蚝还在海里。晚上七点半见。」' },
];
export const PLACE = Object.fromEntries(PLACES.map((p) => [p.id, p]));
export const placeOfDish = (id) => PLACES.find((p) => p.dishes.includes(id)) || (id === 'tideout' ? PLACE.tea : null);

// ---- people in the queue -------------------------------------------------------------------------------------------------------------
export const QUEUE_LINES = ['前面还有几个？……算了，不问了。', '我就买一份，真的，一份。', '公司楼下那家，跟这家没法比。', '你先拍，拍完我再吃。', '闻着味儿下地铁的，坐过站都值。', '今天不减肥，今天是例外，昨天也是。', '老板，我的那份多放辣！', '排队的时候，我就在想晚饭了。'];
export const EATER_LINES = ['嗯……别跟我说话，等我吃完。', '这一口，值一个小时通勤。', '老板——再来一份！', '烫烫烫……好吃好吃。', '下次带我妈来。', '你尝这个，你尝，快。'];
export const PLAYER_BITES = { drink: ['嗯，舒服。', '哈——', '这口对了。'], hand: ['好烫！好吃。', '再来一口。', '香。'], seat: ['吃饱了，天塌下来也是饱的。', '嗯……值。', '下次还来。'] };

// ---- milk tea ---------------------------------------------------------------------------------------------------------------------------
export const TEA = {
  base: [['pearl', '珍珠奶茶', '老实人的选择', 16], ['yashi', '鸭屎香奶绿', '名字难听，人好', 18], ['osman', '桂花乌龙', '像路过一棵树', 17], ['grape', '多肉青提', '果肉排着队', 21], ['coco', '生椰抹茶', '海岛出差版', 20]],
  sugar: [['s0', '不加糖'], ['s3', '三分糖'], ['s5', '五分糖'], ['s7', '七分糖'], ['s10', '全糖']],
  ice: [['none', '去冰'], ['less', '少冰'], ['full', '正常冰'], ['hot', '热的']],
  top: [['pearl', '黑糖珍珠', 2], ['foam', '海盐奶盖', 3], ['peel', '陈皮冻', 2], ['taro', '芋圆', 3], ['none', '什么都不加', 0]],
};
/** The staff keeps hinting at it: 鸭屎香, 三分糖, 去冰, 海盐奶盖. */
export const PERFECT = { base: 'yashi', sugar: 's3', ice: 'none', top: 'foam' };
export const TEA_HINTS = ['听说老员工自己喝的，名字最难听那款。', '退潮的时候，沙滩上只剩一层咸咸的泡沫。', '冰是潮水，退了才好喝。', '糖？三分就好，剩下七分海风补。'];
export const isPerfect = (o) => Object.keys(PERFECT).every((k) => o[k] === PERFECT[k]);
export const teaPrice = (o) => (TEA.base.find((b) => b[0] === o.base)?.[3] || 16) + (TEA.top.find((t) => t[0] === o.top)?.[2] || 0);
export const teaName = (o) => { const f = (k) => TEA[k].find((x) => x[0] === o[k])?.[1] || ''; return `${f('base')}，${f('sugar')}，${f('ice')}${o.top === 'none' ? '' : '，加' + f('top')}`; };
/** A two-part remark about any other mixture, so that every cup gets an answer. */
export function teaVerdict(o) {
  if (isPerfect(o)) return '……你怎么知道的？这杯不在菜单上。叫「退潮」。'; let near = 0; for (const k in PERFECT) if (o[k] === PERFECT[k]) near++;
  if (near === 3) return '哇，就差一点点。像差一站就到家。'; if (o.sugar === 's10' && o.top === 'pearl') return '全糖加珍珠，今天谁惹你了？'; if (o.ice === 'hot' && o.base === 'grape') return '热的青提……好，尊重，祝福。'; if (o.sugar === 's0') return '不加糖，你是来修行的吗？'; if (o.ice === 'full') return '正常冰，第一口是冰，后面也是冰。'; return '这个搭配稳，一天卖八十杯。';
}
export const WRONG_CUP = ['咦，这不是我的？我说怎么这么好喝。', '不好意思！我看成 68 了，它倒过来差不多。', '啊？我是昨天的号……那算了。', '我喝了一口。真的就一口。两口。', '不是我的？那我那杯在谁手上？'];
export const WRONG_STAFF = ['诶诶诶！那杯不是你的！回来！', '那位戴耳机的！那杯！放下！', '同学！那杯写着别人名字！'];

// ---- 蛇口食单 ------------------------------------------------------------------------------------------------------------------------------
export const REWARDS = [
  { n: 6, id: 'chop', name: '会吃', text: '小满给你发了 ¥88 饭票', money: 88 },
  { n: 14, id: 'card', name: '街坊', text: '各家给你抹零，一律打八折' },
  { n: 24, id: 'hat', name: '蛇口饭王', text: '一顶虾饺帽子。会冒热气，没有别的用' },
];

// ---- stall games: pure rules, so timing can be tested ------------------------------------------------------------------------------------
export const GAME_SECS = 90;
/** Ladling: fill 0..1+, line = where this customer wants it. */
export function ladleGrade(fill, line) { const d = fill - line; if (fill > 1.02) return { k: 'spill', pts: 0, text: '洒了！' }; const a = Math.abs(d); if (a <= 0.045) return { k: 'perfect', pts: 100, text: '刚刚好' }; if (a <= 0.12) return { k: 'good', pts: 60, text: '不错' }; return d < 0 ? { k: 'low', pts: 20, text: '少了点' } : { k: 'high', pts: 25, text: '满过头' }; }
/** Skewers: cook 0..1+ on each side. Ripe zone is 0.62..0.92, golden centre at 0.78. */
export const COOK = { ripe: 0.62, gold: 0.71, goldEnd: 0.86, late: 0.96, burnt: 1.12 };
export function cookGrade(v) { if (v < COOK.ripe) return { k: 'raw', pts: 10, text: '还生着' }; if (v >= COOK.burnt) return { k: 'burnt', pts: 0, text: '成炭了' }; if (v >= COOK.gold && v <= COOK.goldEnd) return { k: 'perfect', pts: 100, text: '焦香' }; if (v <= COOK.late) return { k: 'good', pts: 60, text: '熟了' }; return { k: 'late', pts: 25, text: '有点焦' }; }
export const comboMul = (n) => 1 + Math.min(4, Math.floor(n / 4)) * 0.5;
export const GAMES = {
  bing: { id: 'bing', name: '帮炳叔看摊', host: '炳叔', medals: [2000, 5000, 10000], intro: '看客人要什么，按住那口锅舀糖水，到线松手。', keys: ['1', '2', '3', '4'] },
  grill: { id: 'grill', name: '烧烤摊帮手', host: '铁头', medals: [2500, 7000, 16000], intro: '冒金圈就翻面，再冒金圈就起串。别让它变炭。', keys: ['1', '2', '3', '4', '5', '6'] },
};
export const medalOf = (id, score) => GAMES[id].medals.filter((m) => score >= m).length;
/** Left to right as seen by whoever stands behind the counter. */
export const SOUPS = [{ id: 'ginger', name: '姜撞奶', color: '#f0dfb4' }, { id: 'green', name: '绿豆沙', color: '#7f8f3a' }, { id: 'sesame', name: '芝麻糊', color: '#26211f' }, { id: 'red', name: '红豆沙', color: '#6e2018' }];
