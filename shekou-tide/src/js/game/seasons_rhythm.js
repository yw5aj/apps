// What an ordinary day sounds like, district by district: commuters, lunch, school gates, late offices, bars, weekends. Pure numbers.
import { clamp } from '../core/util.js';

/** Bell over the clock: centre c, half-width w (hours), wraps at midnight. */
const bell = (h, c, w) => { const d = (h - c + 36) % 24 - 12; return Math.exp(-d * d / (2 * w * w)); };
/** 1 between a and b with soft edges, may wrap past midnight. */
const span = (h, a, b, e = 0.6) => { const L = (b - a + 24) % 24, d = (h - a + 24) % 24; const up = clamp(d > 24 - e ? (d - 24 + e) / e : 1), inn = d <= L ? 1 : clamp(1 - (d - L) / e); return d > 24 - e ? up : inn; };

// [x, z, radius, kind]: first hit wins, so small places come before the big ones round them
export const DISTRICTS = [
  [-624, -444, 100, 'school'], [-250, -630, 110, 'bars'], [-84, -970, 70, 'metro'], [-431, 312, 75, 'metro'], [-424, -117, 75, 'metro'], [-186, 446, 95, 'mall'],
  [-20, -880, 290, 'plaza'], [-300, 710, 200, 'ferry'], [-330, 330, 290, 'office'], [-240, 100, 260, 'office'], [-740, 900, 430, 'port'], [-640, -580, 330, 'homes'], [250, -520, 220, 'park'], [-20, 130, 170, 'park'],
];
export function districtAt(x, z) { for (const [a, b, r, k] of DISTRICTS) if ((x - a) ** 2 + (z - b) ** 2 < r * r) return k; return 'street'; }

const night = (h) => 0.16 + 0.1 * span(h, 5, 23);
// kind → [cars weekday, cars weekend, people weekday, people weekend]
const F = {
  street: [(h) => night(h) + 0.72 * bell(h, 8.3, 1.0) + 0.28 * bell(h, 13, 2.6) + 0.78 * bell(h, 18.3, 1.3) + 0.3 * bell(h, 21, 1.6), (h) => night(h) + 0.5 * bell(h, 15, 3.4) + 0.4 * bell(h, 20, 1.8),
    (h) => 0.14 + 0.55 * bell(h, 8.3, 0.8) + 0.45 * bell(h, 12.4, 0.8) + 0.6 * bell(h, 18.4, 1.2) + 0.35 * bell(h, 20.5, 1.8), (h) => 0.14 + 0.5 * bell(h, 15.5, 3.4) + 0.5 * bell(h, 20, 1.8)],
  office: [(h) => night(h) + 0.95 * bell(h, 8.7, 0.8) + 0.2 * bell(h, 12.6, 1.5) + 0.95 * bell(h, 18.5, 0.9) + 0.34 * bell(h, 21.8, 0.8), (h) => night(h) + 0.24 * bell(h, 15, 4),
    (h) => 0.1 + 0.95 * bell(h, 8.8, 0.6) + 0.95 * bell(h, 12.4, 0.65) + 0.14 * span(h, 9, 18) + 0.85 * bell(h, 18.5, 0.8) + 0.42 * bell(h, 21.8, 0.7), (h) => 0.1 + 0.26 * bell(h, 15, 4)],
  metro: [(h) => night(h) + 0.85 * bell(h, 8.4, 0.9) + 0.25 * bell(h, 13, 2.5) + 0.85 * bell(h, 18.4, 1.1) + 0.3 * bell(h, 22, 1), (h) => night(h) + 0.5 * bell(h, 15, 3.6) + 0.35 * bell(h, 20.5, 1.5),
    (h) => 0.12 + 1.05 * bell(h, 8.4, 0.75) + 0.4 * bell(h, 12.6, 1.4) + 1.05 * bell(h, 18.4, 0.95) + 0.5 * bell(h, 22, 0.8), (h) => 0.12 + 0.6 * bell(h, 14.5, 3.4) + 0.6 * bell(h, 20, 1.6)],
  plaza: [(h) => night(h) + 0.5 * bell(h, 8.5, 1) + 0.45 * bell(h, 12.7, 1.2) + 0.85 * bell(h, 18.7, 1.5) + 0.45 * bell(h, 21.5, 1.4), (h) => night(h) + 0.75 * bell(h, 14.5, 2.8) + 0.85 * bell(h, 19.8, 2),
    (h) => 0.14 + 0.3 * bell(h, 8.4, 0.8) + 0.62 * bell(h, 12.5, 0.9) + 0.95 * bell(h, 19.6, 1.9), (h) => 0.14 + 0.85 * bell(h, 14.5, 2.8) + 1.1 * bell(h, 19.8, 2)],
  mall: [(h) => night(h) + 0.45 * bell(h, 12.7, 1.4) + 0.75 * bell(h, 19, 1.7), (h) => night(h) + 0.9 * bell(h, 15, 2.8) + 0.6 * bell(h, 20, 1.6), (h) => 0.08 + 0.7 * bell(h, 12.6, 0.9) + 0.85 * bell(h, 19.4, 1.6), (h) => 0.08 + 1.1 * bell(h, 15, 2.8) + 0.85 * bell(h, 20, 1.6)],
  bars: [(h) => night(h) + 0.3 * bell(h, 12.7, 1.4) + 0.55 * bell(h, 18.6, 1.4) + 0.75 * bell(h, 22, 1.9), (h) => night(h) + 0.4 * bell(h, 15, 3) + 0.95 * bell(h, 22.4, 2.2), (h) => 0.1 + 0.45 * bell(h, 12.5, 1) + 1.0 * bell(h, 21.6, 2.1), (h) => 0.12 + 0.45 * bell(h, 15, 3) + 1.15 * bell(h, 22.2, 2.4)],
  homes: [(h) => 0.12 + 0.85 * bell(h, 7.7, 0.7) + 0.6 * bell(h, 18.9, 1.2) + 0.1 * span(h, 8, 21), (h) => 0.12 + 0.4 * bell(h, 10.5, 1.6) + 0.45 * bell(h, 17.5, 2), (h) => 0.1 + 0.6 * bell(h, 7.4, 0.8) + 0.55 * bell(h, 19.6, 1.3), (h) => 0.1 + 0.6 * bell(h, 9.5, 1.6) + 0.6 * bell(h, 18.5, 2)],
  school: [(h) => 0.12 + 1.05 * bell(h, 7.6, 0.45) + 0.95 * bell(h, 16.8, 0.6) + 0.15 * span(h, 8, 21), (h) => 0.12 + 0.2 * bell(h, 14, 4), (h) => 0.06 + 1.15 * bell(h, 7.6, 0.42) + 1.15 * bell(h, 16.8, 0.6), (h) => 0.06 + 0.2 * bell(h, 15, 3)],
  port: [(h) => 0.4 + 0.35 * span(h, 7, 20) + 0.15 * bell(h, 18, 1), (h) => 0.36 + 0.2 * span(h, 8, 18), (h) => 0.1 + 0.3 * bell(h, 7.8, 0.7) + 0.2 * bell(h, 12, 0.7) + 0.3 * bell(h, 18, 0.8), (h) => 0.1 + 0.12 * span(h, 8, 18)],
  ferry: [(h) => night(h) + 0.6 * bell(h, 9.2, 1.4) + 0.3 * bell(h, 13.5, 2) + 0.75 * bell(h, 18, 1.7), (h) => night(h) + 0.85 * bell(h, 10, 1.9) + 0.75 * bell(h, 18, 2), (h) => 0.1 + 0.6 * bell(h, 9.2, 1.4) + 0.65 * bell(h, 17.8, 1.8), (h) => 0.1 + 0.9 * bell(h, 10, 1.9) + 0.9 * bell(h, 18, 2)],
  park: [(h) => night(h) + 0.45 * bell(h, 8.4, 1) + 0.6 * bell(h, 18.4, 1.4), (h) => night(h) + 0.6 * bell(h, 10, 2) + 0.75 * bell(h, 17, 2.4), (h) => 0.08 + 0.55 * bell(h, 6.8, 0.9) + 0.75 * bell(h, 19.2, 1.7), (h) => 0.08 + 0.75 * bell(h, 9.5, 1.9) + 1.1 * bell(h, 17.6, 2.1)],
};
export function carFlow(h, kind, weekend = false) { return clamp((F[kind] || F.street)[weekend ? 1 : 0](h) + 0.07 * span(h, 9, 17), 0.1, 1.15); }
/** Never a dead street in daylight: a floor of strollers under every curve. */
export function pedFlow(h, kind, weekend = false) { const c = (F[kind] || F.street)[weekend ? 3 : 2](h), day = span(h, 7, 22.4, 1.2) * (kind === 'port' ? 0.12 : 0.34); return clamp(day + c * (1 - day * 0.55), 0.08, 1.15); }

/** Who is out: multiplies the crowd's role weights. */
export function roleWeight(role, h, kind, weekend = false) {
  const rush = Math.max(bell(h, 8.5, 0.9), bell(h, 18.4, 1)), lunch = bell(h, 12.4, 0.8), late = bell(h, 22, 1), dawn = bell(h, 6.6, 1);
  switch (role) {
    case 'office': return weekend ? 0.25 : (0.5 + 2.6 * rush + 1.8 * lunch + 1.6 * late) * (kind === 'office' || kind === 'metro' ? 1.8 : kind === 'homes' ? 0.7 : 1);
    case 'student': return weekend ? 0.8 : kind === 'school' ? 5 : 0.5 + bell(h, 7.4, 0.6) * 2 + bell(h, 17, 0.8) * 2;
    case 'kid': case 'parent': return h > 21.5 || h < 6.8 ? 0.1 : weekend ? 1.8 : kind === 'school' ? 3 : 0.5 + bell(h, 17.2, 1) * 1.4 + bell(h, 19.8, 1.2);
    case 'tourist': return (weekend ? 1.7 : 0.8) * (kind === 'office' || kind === 'homes' ? 0.3 : 1) * (h < 7.5 ? 0.15 : 1);
    case 'grandparent': return h > 22 || h < 5 ? 0.1 : 0.7 + 2.2 * dawn + 0.8 * bell(h, 19.5, 1.2);
    case 'jogger': return 0.3 + 3 * dawn + 1.8 * bell(h, 20, 1.3); case 'rider': return 0.6 + 2 * lunch + 1.6 * bell(h, 18.8, 1) + 0.8 * late;
    case 'youth': return 0.6 + 1.3 * bell(h, 21.5, 2.2) + (weekend ? 0.7 : 0); default: return 1;
  }
}
export const WEEK = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
/** One line for the calendar app: what this hour is like. */
export function hourLine(h, weekend) {
  if (h < 5.5) return '整座城只剩路灯和便利店。'; if (h < 7.2) return weekend ? '公园里先热闹起来。' : '晨跑的、买菜的，最早一班地铁。'; if (h < 9.8) return weekend ? '周末早上，早茶楼要等位。' : '早高峰。太子湾的写字楼正在进人。';
  if (h < 11.6) return '上午，路好开。'; if (h < 13.6) return weekend ? '周末中午，海上世界开始排队。' : '午饭时间，楼下全是挂着工牌的人。'; if (h < 16.4) return weekend ? '遛娃的都出来了。' : '下午，适合跑长途单。'; if (h < 17.4) return weekend ? '去海边占个位子吧。' : '育才放学了，校门口慢点开。';
  if (h < 19.8) return weekend ? '傍晚，海边人最多。' : '晚高峰。望海路会慢一点。'; if (h < 21.2) return '晚饭后，广场上有人跳舞。'; if (h < 23) return weekend ? '酒吧街正热闹。' : '写字楼还亮着，加班的刚下楼。'; return '末班车之后，城市安静下来。';
}
