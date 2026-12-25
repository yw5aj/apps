// What a ride costs, and why. Pure data and arithmetic: tests read it, the phone card prints it.
export const PRICE = { start: 1.5, minutes: 2, step: 0.5, elecStart: 2.5, elecStep: 1 };
/** Joke fees by the place where a bike was left. */
export const PLACES = {
  frame: { fee: 0, text: '停进框了：这趟免单，再送 ¥1' }, street: { fee: 1, text: '没进框，调度费 ¥1' }, road: { fee: 5, text: '停在马路中间：¥5。司机们很感动' }, sea: { fee: 99, text: '停在海里：¥99。我们叫小鲸，车不是' }, ship: { fee: 8, text: '停在明华轮上：¥8，已补船票' }, hill: { fee: 6, text: '停在山顶：¥6。师傅说他先歇会儿' },
  tunnel: { fee: 6, text: '停在隧道里：¥6，含头灯租金' }, pier: { fee: 2, text: '停在栈桥上：¥2。海鸥已签收' }, sand: { fee: 3, text: '停在沙滩：¥3，沙子另算' }, grass: { fee: 2, text: '停在草坪上：¥2，草说没关系' }, bridge: { fee: 3, text: '停在天桥上：¥3。怎么抬上来的？' }, pool: { fee: 20, text: '停在水池里：¥20，附赠防锈建议' }, forgot: { fee: 2, text: '忘了锁车，小鲸替你锁好了：¥2' },
};
export const yuan = (n) => '¥' + (Math.round(n * 10) / 10).toFixed(n % 1 ? 1 : 0);
export function rideFee(secs, elec = false) { const over = Math.max(0, Math.ceil(secs / 60 - PRICE.minutes)); return (elec ? PRICE.elecStart : PRICE.start) + over * (elec ? PRICE.elecStep : PRICE.step); }
/** o: {secs, elec, place key of PLACES, first: free ride, coupon, money} → {ride, extra, bonus, total (+ = pay), why, coupon used} */
export function settle({ secs, elec = false, place = 'street', first = false, coupon = false, money = 1e9 }) {
  const P = PLACES[place] || PLACES.street, framed = place === 'frame'; let ride = rideFee(secs, elec), used = false, why = ''; if (framed) { ride = 0; why = '入框免单'; } else if (first) { ride = 0; why = '首骑免费'; } else if (coupon) { ride = 0; used = true; why = '用了一张免费券'; }
  const bonus = framed ? 1 : 0, due = ride + P.fee; return { ride, extra: P.fee, bonus, total: Math.min(due, Math.max(0, money)) - bonus, due, short: due > money, why, used, text: P.text };
}
export const clock = (s) => { s = Math.floor(s); return s >= 60 ? `${Math.floor(s / 60)} 分 ${String(s % 60).padStart(2, '0')} 秒` : `${s} 秒`; };
export const metres = (m) => m >= 1000 ? (m / 1000).toFixed(2) + ' 公里' : Math.round(m) + ' 米';
