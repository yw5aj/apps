// One 2048² canvas shared by every shopfront: horizontal sign boxes, rooftop letters, vertical blade signs, shop interiors, small grilles/posters.
// All names are invented.
import * as THREE from 'three';
const SANS = '"PingFang SC","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif', SERIF = '"Songti SC","Noto Serif SC","Noto Serif CJK SC","SimSun",serif', KAI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC",serif';
export const ATLAS = 2048;

// [name, small text, style, background, ink, icon]
export const SIGNS = [
  ['阿婆糖水铺', '绿豆沙 · 双皮奶 · 姜撞奶', 'retro', '#f3e4c3', '#b3261e', 'bowl'], ['潮兴茶餐厅', '丝袜奶茶 菠萝油 干炒牛河', 'box', '#b51f24', '#fff3cf', 'cup'], ['牛满仓潮汕牛肉火锅', '每日现切 过时不候', 'letters', '#1c1512', '#ff5a36', 'flame'], ['天光便利店', '24小时 · 天光也不打烊', 'box', '#0c7a5b', '#ffffff', 'sun'],
  ['剪个头再说', '洗剪吹 · 不办卡也理你', 'letters', '#15171b', '#f4f4f4', 'scissors'], ['望海地产', '海景房 · 真的看得见海', 'box', '#1557a8', '#ffffff', 'house'], ['茶不多奶茶', '少冰 · 少糖 · 少烦恼', 'box', '#f7b9c4', '#7b2a3a', 'cup'], ['济和堂大药房', '医保定点 · 凉茶免费试饮', 'box', '#0f8a4b', '#ffffff', 'cross'],
  ['永利五金', '水电灯具 开锁配匙 样样有', 'retro', '#e9e4d6', '#153f8a', 'wrench'], ['退潮酒吧', 'LOW TIDE BAR', 'neon', '#0d0f1c', '#ff4f8b', 'wave'], ['阿强修车', '补胎 · 洗车 · 换机油', 'box', '#23262b', '#ffc21a', 'wrench'], ['石磨肠粉王', '布拉肠 · 即点即拉', 'retro', '#fbf3df', '#1f6a3a', 'bowl'],
  ['老马牛肉面', '一碗面 十八般武艺', 'box', '#0e6a86', '#ffffff', 'bowl'], ['阿明猪脚饭', '肥而不腻 瘦而不柴', 'box', '#d8411f', '#fff1b8', 'flame'], ['渔港海鲜大排档', '生猛海鲜 · 夜宵到四点', 'letters', '#0c2036', '#59d8ff', 'fish'], ['果然甜水果', '不甜你回来找我', 'box', '#4c9a2a', '#fff7c9', 'leaf'],
  ['净衣坊干洗', '衣服干净 口袋也帮你掏', 'box', '#e8f1f7', '#1f6fb0', 'wave'], ['码头快递驿站', '取件请报手机尾号', 'box', '#f08a1d', '#ffffff', 'house'], ['毛孩子宠物', '洗澡 · 寄养 · 陪聊', 'box', '#ffd25a', '#4a2d12', 'leaf'], ['看得清眼镜', '验光免费 · 十分钟取镜', 'letters', '#1d2430', '#ffffff', 'sun'],
  ['白鸥口腔', '别怕，真的不疼', 'box', '#eef7f8', '#0f8b9d', 'cross'], ['花事小铺', '送花 · 道歉 · 示爱', 'wood', '#5a3d28', '#f6dfc0', 'leaf'], ['麦浪烘焙', '出炉时间 7:30 / 15:00', 'wood', '#7a5330', '#fff0d2', 'sun'], ['旧船票咖啡', 'OLD TICKET COFFEE', 'letters', '#22332f', '#f3e6cc', 'cup'],
  ['半页书店', '另外半页在你心里', 'wood', '#2f3a35', '#e9dfc6', 'house'], ['桂花巷米粉', '酸辣自便 汤底管够', 'retro', '#fff4dc', '#c23a12', 'bowl'], ['巴适川菜馆', '微辣也是辣', 'box', '#8f1414', '#ffe08a', 'flame'], ['金记烧腊', '深井烧鹅 · 蜜汁叉烧', 'retro', '#c81e1e', '#ffe9a8', 'flame'],
  ['速印图文', '打印 复印 标书 名片', 'box', '#f4f6f8', '#d61f3a', 'house'], ['修得快手机维修', '换屏三十分钟', 'box', '#1c6fe0', '#ffffff', 'wrench'], ['舒筋堂推拿', '低头族请进', 'wood', '#3b2a20', '#f0c987', 'leaf'], ['十指美甲', '手很忙 手很美', 'box', '#fbe3ea', '#b43a6a', 'leaf'],
  ['铁汉健身', '明天再来 = 永远不来', 'letters', '#141414', '#d8ff3a', 'flame'], ['小海螺托育', '放学晚也有人陪', 'box', '#7cc8e8', '#ffffff', 'wave'], ['置家海景房', '业主急售 今日特价', 'box', '#e0641a', '#ffffff', 'house'], ['岭南茶行', '单丛 · 普洱 · 老白茶', 'wood', '#4a2f1b', '#f2d9a0', 'leaf'],
  ['砂锅粥大王', '虾蟹粥 · 熬足三小时', 'box', '#a3231c', '#fff2cf', 'bowl'], ['椰林椰子鸡', '先喝汤 再说话', 'letters', '#0f3324', '#c9ff9e', 'leaf'], ['蛇口士多', '汽水 · 雪糕 · 公用电话', 'retro', '#f6e7c8', '#1a4a8a', 'sun'], ['老码头渔具', '鱼不上钩 概不退换', 'retro', '#dfe9ea', '#0d4a5c', 'fish'],
  ['顺风帆船俱乐部', '周末出海 新手友好', 'letters', '#10314e', '#ffffff', 'wave'], ['海风琴行', '吉他 · 钢琴 · 尤克里里', 'wood', '#33211a', '#f4cf8c', 'wave'], ['巧手改衣', '裤脚立等可取', 'retro', '#fdf6e6', '#7a1f5c', 'scissors'], ['配匙开锁', '忘带钥匙？楼上请', 'box', '#ffd400', '#1a1a1a', 'wrench'],
  ['夜航居酒屋', '深夜还亮着的那一盏', 'neon', '#1b1014', '#ffb347', 'fish'], ['云吞记', '鲜虾云吞 · 皮薄馅大', 'retro', '#fff6e2', '#a61c1c', 'bowl'], ['海边照相馆', '证件照也可以很好看', 'letters', '#2a2622', '#ffe3b0', 'sun'], ['大船家私', '沙发 · 床垫 · 送货上楼', 'box', '#37474f', '#ffe082', 'house'],
];
/** Interior tile (0 grocer, 1 diner, 2 mirrors, 3 pharmacy, 4 hardware, 5 café, 6 bar, 7 tanks) for each sign, so the room matches the name. */
export const SIGN_ROOM = [1, 1, 1, 0, 2, 5, 5, 3, 4, 6, 4, 1, 1, 1, 7, 0, 2, 0, 0, 2, 3, 0, 5, 5, 5, 1, 1, 1, 4, 4, 5, 2, 2, 0, 5, 5, 1, 1, 0, 4, 5, 6, 2, 4, 6, 1, 2, 5];
export const ROOF_NAMES = ['湾海中心', '星海湾酒店', '潮湾天地', '环船广场', '船头广场', '山海会议酒店', '望海大厦', '远洋研发中心', '太子湾东广场', '太子湾西广场', '海景广场', '听海轩'];
export const BLADES = [['糖水', '#b3261e', '#fff2c9'], ['海风宾馆', '#1a3f8a', '#ffffff'], ['茶餐厅', '#0d6b45', '#fff2b0'], ['大药房', '#0f8a4b', '#ffffff'], ['牛肉火锅', '#141010', '#ff5a36'], ['金嗓欢唱', '#1a0d2a', '#ff6ad5'], ['住宿', '#c21f1f', '#ffffff'], ['理发', '#f5f5f5', '#1b4fa0'], ['钟表眼镜', '#26211c', '#f3d48a'], ['海鲜', '#0b2b45', '#62e0ff'], ['桌球', '#0c3b22', '#e9ffd0'], ['烧腊', '#c8261e', '#ffe08a'], ['牙科', '#eef6f7', '#0f8b9d'], ['酒吧', '#0b0d18', '#7df0ff'], ['推拿', '#3b2618', '#ffcf80'], ['网咖', '#0d1420', '#58ff9c']];

/** Atlas rectangles as [u0, v0, u1, v1] (v up). */
const rect = (x, y, w, h, pad = 1.5) => [(x + pad) / ATLAS, 1 - (y + h - pad) / ATLAS, (x + w - pad) / ATLAS, 1 - (y + pad) / ATLAS];
export const signRect = (i) => rect((i % 4) * 512, (i >> 2) * 96, 512, 96);
export const roofRect = (i) => rect((i % 4) * 512, 1152 + (i >> 2) * 96, 512, 96);
export const bladeRect = (i) => rect(i * 128, 1440, 128, 304);
export const EXTRA = { fan: 0, vent: 1, posterA: 2, posterB: 3, menu: 4, notice: 5, door: 6, board: 7, ads: 8, screen: 9, clothes: 10 };
export const extraRect = (i) => rect(i * 128, 1936, 128, 112);
export const wideRect = (i) => rect(1536 + i * 256, 1936, 256, 112);
export const SHOP_RECT = [0.125, 1 - 1936 / ATLAS, 192 / ATLAS];                 // width, v0, height of the interior strip (8 tiles)

function icon(g, kind, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 0.16; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  const st = () => g.stroke(), fi = () => g.fill();
  if (kind === 'bowl') { g.arc(0, 0, 0.75, 0, Math.PI); g.closePath(); fi(); g.beginPath(); for (const a of [-0.35, 0, 0.35]) { g.moveTo(a, -0.25); g.quadraticCurveTo(a + 0.2, -0.5, a, -0.8); } st(); }
  else if (kind === 'cup') { g.moveTo(-0.55, -0.4); g.lineTo(-0.4, 0.8); g.lineTo(0.4, 0.8); g.lineTo(0.55, -0.4); g.closePath(); fi(); g.beginPath(); g.moveTo(0.05, -0.4); g.lineTo(0.3, -1); st(); }
  else if (kind === 'flame') { g.moveTo(0, -0.95); g.bezierCurveTo(0.9, -0.1, 0.75, 0.85, 0, 0.85); g.bezierCurveTo(-0.8, 0.85, -0.75, 0.05, -0.25, -0.25); g.bezierCurveTo(-0.1, -0.4, 0, -0.6, 0, -0.95); fi(); }
  else if (kind === 'sun') { g.arc(0, 0, 0.42, 0, 7); fi(); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(Math.cos(a) * 0.62, Math.sin(a) * 0.62); g.lineTo(Math.cos(a) * 0.92, Math.sin(a) * 0.92); } st(); }
  else if (kind === 'scissors') { g.arc(-0.4, 0.6, 0.26, 0, 7); g.moveTo(0.66, 0.6); g.arc(0.4, 0.6, 0.26, 0, 7); g.moveTo(-0.3, 0.35); g.lineTo(0.45, -0.9); g.moveTo(0.3, 0.35); g.lineTo(-0.45, -0.9); st(); }
  else if (kind === 'house') { g.moveTo(-0.85, 0); g.lineTo(0, -0.8); g.lineTo(0.85, 0); g.lineTo(0.6, 0); g.lineTo(0.6, 0.8); g.lineTo(-0.6, 0.8); g.lineTo(-0.6, 0); g.closePath(); fi(); }
  else if (kind === 'cross') { g.rect(-0.25, -0.8, 0.5, 1.6); g.rect(-0.8, -0.25, 1.6, 0.5); fi(); }
  else if (kind === 'wrench') { g.moveTo(-0.6, 0.7); g.lineTo(0.3, -0.25); g.lineWidth = 0.3; st(); g.beginPath(); g.arc(0.45, -0.45, 0.35, -0.2, 4.6); g.lineWidth = 0.24; st(); }
  else if (kind === 'fish') { g.ellipse(-0.1, 0, 0.65, 0.38, 0, 0, 7); g.moveTo(0.45, 0); g.lineTo(0.95, -0.4); g.lineTo(0.95, 0.4); g.closePath(); fi(); }
  else if (kind === 'leaf') { g.moveTo(-0.7, 0.7); g.bezierCurveTo(-0.8, -0.6, 0.2, -0.9, 0.8, -0.8); g.bezierCurveTo(0.9, 0.2, 0.2, 0.8, -0.7, 0.7); fi(); }
  else { for (const yy of [-0.35, 0.05, 0.45]) { g.moveTo(-0.85, yy); g.bezierCurveTo(-0.5, yy - 0.4, -0.3, yy + 0.4, 0, yy); g.bezierCurveTo(0.3, yy - 0.4, 0.5, yy + 0.4, 0.85, yy); } st(); }
  g.restore();
}
const fit = (g, text, max, size, font, weight = 900) => { do { g.font = `${weight} ${size}px ${font}`; size -= 2; } while (g.measureText(text).width > max && size > 10); return size + 2; };

function drawSign(g, x, y, w, h, [name, sub, style, bg, ink, ic], i) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textBaseline = 'middle';
  if (style === 'box') { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff30'); gr.addColorStop(0.5, '#ffffff00'); gr.addColorStop(1, '#00000038'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.globalAlpha = 0.85; g.fillRect(0, h - 5, w, 2); g.globalAlpha = 1; }
  if (style === 'wood') { for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? '#0000001c' : '#ffffff10'; g.fillRect(0, (k * 37 + i * 13) % h, w, 1 + k % 3); } g.strokeStyle = ink; g.globalAlpha = 0.6; g.lineWidth = 2; g.strokeRect(7, 7, w - 14, h - 14); g.globalAlpha = 1; }
  if (style === 'retro') { g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); g.lineWidth = 1.5; g.strokeRect(13, 13, w - 26, h - 26); }
  if (style === 'letters') { for (let k = 0; k < w; k += 16) { g.fillStyle = '#ffffff08'; g.fillRect(k, 0, 1, h); } }
  const font = style === 'wood' ? KAI : style === 'retro' ? SERIF : SANS, left = i % 3 !== 1, iw = 74;
  g.fillStyle = g.strokeStyle = ink; if (style === 'neon' || style === 'letters') { g.shadowColor = ink; g.shadowBlur = style === 'neon' ? 14 : 3; }
  icon(g, ic, left ? 46 : w - 46, h / 2, 25); const tx = left ? iw + 14 : 20, tw = w - iw - 38; const s = fit(g, name, tw, 58, font); g.textAlign = 'center';
  if (style === 'neon') { g.lineWidth = 2.5; g.strokeText(name, tx + tw / 2, h * 0.41); g.globalAlpha = 0.75; g.fillText(name, tx + tw / 2, h * 0.41); g.globalAlpha = 1; } else g.fillText(name, tx + tw / 2, h * 0.41);
  g.shadowBlur = 0; fit(g, sub, tw, 17, SANS, 500); g.globalAlpha = 0.9; g.fillText(sub, tx + tw / 2, Math.max(h * 0.41 + s * 0.5 + 9, h * 0.81)); g.restore();
}

function interior(g, x, y, w, h, k, R) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
  const pal = ['#d9dde0', '#e8d7b9', '#f0f0ee', '#dfe9e2', '#cfc6b8', '#e9d2c0', '#30262a', '#cfe0e6'][k]; g.fillStyle = pal; g.fillRect(0, 0, w, h); const hues = (a, b, s = 60, l = 50) => `hsl(${a + (b - a) * R()},${s}%,${l + (R() - 0.5) * 20}%)`;
  const shelf = (x0, x1, y0, y1, rows, a, b) => { g.fillStyle = '#00000030'; g.fillRect(x0, y0, x1 - x0, y1 - y0); const rh = (y1 - y0) / rows; for (let r = 0; r < rows; r++) { let px = x0 + 2; while (px < x1 - 4) { const pw = 4 + R() * 8, ph = rh * (0.45 + R() * 0.35); g.fillStyle = hues(a, b); g.fillRect(px, y0 + (r + 1) * rh - ph - 2, pw, ph); px += pw + 1; } g.fillStyle = '#ffffffb0'; g.fillRect(x0, y0 + (r + 1) * rh - 2, x1 - x0, 2); } };
  const text = (t, tx, ty, s, c) => { g.fillStyle = c; g.font = `700 ${s}px ${SANS}`; g.textAlign = 'center'; g.fillText(t, tx, ty); };
  const person = (px, s, c) => {                                                     // staff and customers: legs, tapered torso, bent arms, neck, head with hair
    const y = h + s * 0.02, q = (f) => y - s * f, side = R() < 0.5 ? -1 : 1, limb = (w, col, ...p) => { g.strokeStyle = col; g.lineWidth = s * w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(px + a * s * side, q(b)) : g.moveTo(px + a * s * side, q(b))); g.stroke(); };
    limb(0.075, '#262a33', [-0.045, 0.02], [-0.04, 0.46]); limb(0.075, '#2e333d', [0.05, 0.02], [0.04, 0.46]);
    g.fillStyle = c; g.beginPath(); g.moveTo(px - s * 0.075, q(0.43)); g.lineTo(px + s * 0.075, q(0.43)); g.quadraticCurveTo(px + s * 0.085, q(0.6), px + s * 0.115, q(0.74)); g.quadraticCurveTo(px + s * 0.1, q(0.8), px + s * 0.03, q(0.82)); g.lineTo(px - s * 0.03, q(0.82)); g.quadraticCurveTo(px - s * 0.1, q(0.8), px - s * 0.115, q(0.74)); g.quadraticCurveTo(px - s * 0.085, q(0.6), px - s * 0.075, q(0.43)); g.fill();
    limb(0.05, c, [-0.105, 0.75], [-0.13, 0.58]); limb(0.038, '#c99a7c', [-0.13, 0.57], [-0.1, 0.45]); limb(0.05, c, [0.105, 0.75], [0.14, 0.59]); limb(0.038, '#c99a7c', [0.14, 0.58], [0.05, 0.6]);
    limb(0.05, '#c08f72', [0, 0.8], [0, 0.86]); g.fillStyle = '#cfa184'; g.beginPath(); g.ellipse(px, q(0.915), s * 0.048, s * 0.064, 0, 0, 7); g.fill(); g.fillStyle = '#1d1815'; g.beginPath(); g.ellipse(px, q(0.945), s * 0.056, s * 0.05, 0, Math.PI, 0); g.fill(); g.fillRect(px - s * 0.056, q(0.948), s * 0.112, s * 0.014);
  };
  if (k === 0) { shelf(8, 118, 50, 170, 5, 0, 360); shelf(138, 248, 50, 170, 5, 0, 360); g.fillStyle = '#0c7a5b'; g.fillRect(0, 14, w, 20); text('饮料 · 零食 · 日用', 128, 29, 13, '#fff'); person(130, 90, '#0c7a5b'); }
  else if (k === 1) { g.fillStyle = '#7a4a28'; g.fillRect(0, 118, w, 74); for (let y0 = 122; y0 < 190; y0 += 12) { g.fillStyle = '#0000001c'; g.fillRect(0, y0, w, 1.5); } g.fillStyle = '#5b1512'; g.fillRect(8, 8, 240, 58); for (let i = 0; i < 4; i++) { const x0 = 12 + i * 59; g.fillStyle = i === 1 ? '#f3e2b8' : '#a52219'; g.fillRect(x0, 12, 55, 50); text(['招牌', '粉面', '小炒', '饮品'][i], x0 + 27, 24, 12, i === 1 ? '#a52219' : '#ffe9b0'); g.fillStyle = i === 1 ? '#5a2a1c' : '#ffe9b0'; for (let r = 0; r < 4; r++) { g.fillRect(x0 + 5, 30 + r * 8, 20 + R() * 10, 2.6); g.fillRect(x0 + 42, 30 + r * 8, 8, 2.6); } } for (const lx of [44, 128, 212]) { g.fillStyle = '#2a1a12'; g.fillRect(lx - 1, 66, 2, 12); g.fillStyle = '#e8b45a'; g.beginPath(); g.moveTo(lx - 12, 88); g.lineTo(lx - 5, 77); g.lineTo(lx + 5, 77); g.lineTo(lx + 12, 88); g.fill(); } for (let i = 0; i < 4; i++) { g.fillStyle = '#3b2414'; g.fillRect(14 + i * 62, 138, 44, 7); g.fillRect(33 + i * 62, 145, 5, 40); } person(60, 84, '#ddd'); person(185, 80, '#345'); }
  else if (k === 2) { for (let i = 0; i < 4; i++) { g.fillStyle = '#9fb6c2'; g.fillRect(14 + i * 60, 30, 44, 90); g.fillStyle = '#ffffffc0'; g.fillRect(10 + i * 60, 26, 52, 4); g.fillStyle = '#1b1b1f'; g.fillRect(22 + i * 60, 126, 28, 36); g.fillRect(32 + i * 60, 160, 8, 26); } person(100, 100, '#222'); }
  else if (k === 3) { shelf(6, 250, 40, 122, 5, 80, 200); g.fillStyle = '#ffffff'; g.fillRect(20, 130, 216, 62); g.fillStyle = '#0f8a4b'; g.fillRect(20, 130, 216, 8); g.fillRect(0, 8, w, 22); text('处方药  保健品  凉茶', 128, 25, 14, '#fff'); person(90, 106, '#f4f4f4'); }
  else if (k === 4) { g.fillStyle = '#8b8172'; g.fillRect(0, 0, w, 130); for (let i = 0; i < 90; i++) { g.fillStyle = hues(0, 360, 25, 40); g.fillRect(R() * w, 14 + R() * 100, 3 + R() * 10, 5 + R() * 18); } shelf(0, 256, 128, 186, 2, 10, 50); }
  else if (k === 5) { g.fillStyle = '#8a5a3a'; g.fillRect(0, 124, w, 68); shelf(140, 246, 26, 112, 4, 15, 45); g.fillStyle = '#231a16'; g.fillRect(14, 24, 110, 72); g.fillStyle = '#f0e6d2'; for (let r = 0; r < 6; r++) g.fillRect(24, 34 + r * 10, 40 + R() * 40, 3); for (const lx of [50, 128, 206]) { g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(lx, 16, 9, 0, 7); g.fill(); } person(170, 100, '#2d4a3a'); }
  else if (k === 6) { shelf(20, 236, 60, 128, 3, 20, 330); g.fillStyle = '#ff4f8b'; g.fillRect(20, 52, 216, 4); g.fillStyle = '#5ad8ff'; g.fillRect(20, 132, 216, 3); g.fillStyle = '#120c10'; g.fillRect(0, 140, w, 52); person(60, 96, '#101018'); person(150, 92, '#181018'); person(196, 98, '#201418'); }
  else { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { g.fillStyle = '#3f9fbf'; g.fillRect(10 + i * 82, 30 + j * 66, 74, 56); g.fillStyle = '#bff0ff'; g.fillRect(10 + i * 82, 30 + j * 66, 74, 5); for (let f = 0; f < 6; f++) { g.fillStyle = hues(5, 40, 70, 60); g.beginPath(); g.ellipse(18 + i * 82 + R() * 58, 46 + j * 66 + R() * 34, 6, 3, 0, 0, 7); g.fill(); } } person(230, 84, '#c33'); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff28'); gr.addColorStop(0.6, '#00000000'); gr.addColorStop(1, '#00000055'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore();
}

function extras(g, R) {
  const at = (i, w, fn) => { g.save(); g.beginPath(); g.rect(i * 128, 1936, w, 112); g.clip(); g.translate(i * 128, 1936); fn(w, 112); g.restore(); }; const txt = (t, x, y, s, c, f = SANS) => { g.fillStyle = c; g.font = `900 ${s}px ${f}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  at(0, 128, (w, h) => { g.fillStyle = '#d9d8d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#26282a'; g.beginPath(); g.arc(50, 56, 43, 0, 7); g.fill(); g.strokeStyle = '#b9b8b0'; g.lineWidth = 2.2; for (let r = 7; r < 46; r += 7.5) { g.beginPath(); g.arc(50, 56, r, 0, 7); g.stroke(); } for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(50, 56); g.lineTo(50 + 43 * Math.cos(a * 0.785), 56 + 43 * Math.sin(a * 0.785)); g.stroke(); } g.fillStyle = '#a9a89f'; for (let y = 14; y < 100; y += 9) g.fillRect(102, y, 20, 4); g.fillStyle = '#8a5a3088'; g.fillRect(0, 104, w, 8); });
  at(1, 128, (w, h) => { g.fillStyle = '#8f9598'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 13) { g.fillStyle = '#2b2f32'; g.fillRect(6, y, w - 12, 7); g.fillStyle = '#c3c8ca'; g.fillRect(6, y - 2, w - 12, 2); } });
  at(2, 128, (w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#ff8a4a'); q.addColorStop(1, '#c2255c'); g.fillStyle = q; g.fillRect(0, 0, w, h); txt('第二杯', 64, 34, 26, '#fff'); txt('半价', 64, 72, 40, '#ffe66b'); });
  at(3, 128, (w, h) => { g.fillStyle = '#0f5f8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fd0ea'; g.fillRect(0, 70, w, 42); txt('周末出海', 64, 30, 25, '#fff'); txt('三人同行一人免单', 64, 90, 14, '#08324a'); });
  at(4, 128, (w, h) => { g.fillStyle = '#f7ecd2'; g.fillRect(0, 0, w, h); txt('今日推荐', 64, 16, 18, '#b3261e'); for (let i = 0; i < 5; i++) { g.fillStyle = '#3a2a20'; g.fillRect(10, 32 + i * 15, 44 + R() * 26, 6); g.fillStyle = '#b3261e'; g.fillRect(96, 32 + i * 15, 20, 6); } });
  at(5, 128, (w, h) => { g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, w, h); txt('温馨提示', 64, 20, 20, '#c02020'); txt('楼道勿停电动车', 64, 54, 15, '#222'); txt('夜归请轻声', 64, 80, 15, '#222'); });
  at(6, 128, (w, h) => { g.fillStyle = '#4c5a55'; g.fillRect(0, 0, w, h); g.fillStyle = '#2e3835'; g.fillRect(8, 8, 50, 96); g.fillRect(70, 8, 50, 96); g.fillStyle = '#c0c6c4'; g.fillRect(60, 48, 8, 18); });
  at(7, 128, (w, h) => { g.fillStyle = '#26382f'; g.fillRect(0, 0, w, h); txt('营业中', 64, 34, 30, '#fff4d0', KAI); txt('推门进来坐坐', 64, 76, 16, '#ffd8a0', KAI); });
  at(8, 128, (w, h) => { g.fillStyle = '#b8b2a4'; g.fillRect(0, 0, w, h); for (const [t, x, y, c] of [['疏通管道', 34, 20, '#fff'], ['搬家', 92, 22, '#ffd'], ['修空调', 38, 60, '#dff'], ['开锁', 96, 64, '#fdd'], ['单间出租', 58, 94, '#ffc']]) { g.fillStyle = c; g.fillRect(x - 30, y - 12, 60, 24); txt(t, x, y, 13, '#b01818'); } });
  at(9, 128, (w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#0a2a6a'); q.addColorStop(0.5, '#e0457b'); q.addColorStop(1, '#ffb13b'); g.fillStyle = q; g.fillRect(0, 0, w, h); txt('潮起', 64, 40, 40, '#fff'); txt('来海边走走', 64, 82, 18, '#fff'); });
  at(10, 128, (w, h) => { g.fillStyle = '#e6dfd6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = `hsl(${R() * 360},45%,45%)`; g.fillRect(8 + i * 20, 26, 15, 40 + R() * 30); } g.fillStyle = '#555'; g.fillRect(4, 22, 120, 3); });
  at(12, 256, (w, h) => { g.fillStyle = '#c41d1d'; g.fillRect(0, 0, w, h); txt('高高兴兴上班来', w / 2, 34, 31, '#fff'); txt('平平安安回家去', w / 2, 78, 31, '#fff'); });
  at(14, 256, (w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#0f3d57'); q.addColorStop(1, '#1b7f8f'); g.fillStyle = q; g.fillRect(0, 0, w, h); txt('海珀置业', w / 2, 40, 44, '#fff'); txt('把海搬到你窗前', w / 2, 84, 20, '#ffe2a8'); });
}

export function createAtlas(ctx, rng) {
  const k = ctx.quality?.name === 'low' ? 0.5 : 1, c = document.createElement('canvas'); c.width = c.height = ATLAS * k; const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#777'; g.fillRect(0, 0, ATLAS, ATLAS);
  SIGNS.forEach((s, i) => drawSign(g, (i % 4) * 512, (i >> 2) * 96, 512, 96, s, i));
  g.clearRect(0, 1152, ATLAS, 288);
  ROOF_NAMES.forEach((t, i) => { const x = (i % 4) * 512, y = 1152 + (i >> 2) * 96; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = [...t], step = 480 / n.length; g.font = `900 ${Math.min(86, step * 0.97)}px ${SANS}`; n.forEach((ch, j) => g.fillText(ch, x + 16 + step * (j + 0.5), y + 50)); });
  BLADES.forEach(([t, bg, ink], i) => { const x = i * 128, y = 1440; g.save(); g.beginPath(); g.rect(x, y, 128, 304); g.clip(); g.fillStyle = bg; g.fillRect(x, y, 128, 304); g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(x + 7, y + 7, 114, 290); g.fillStyle = ink; g.shadowColor = ink; g.shadowBlur = 8; const n = [...t], s = Math.min(88, 276 / n.length * 0.95); g.font = `900 ${s}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; n.forEach((ch, j) => g.fillText(ch, x + 64, y + 16 + 276 * (j + 0.5) / n.length)); g.restore(); });
  for (let i = 0; i < 8; i++) interior(g, i * 256, 1744, 256, 192, i, rng);
  extras(g, rng);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.name = 'shop-atlas'; return t;
}
