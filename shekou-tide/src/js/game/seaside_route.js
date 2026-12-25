// Where 慢慢号 goes and when. Pure numbers: shared by the game and the node tests.
import { BOAT } from './seaside_boat_model.js';
const { sin, cos, hypot, atan2, min, max, PI } = Math, wrap = (a) => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; };
// 一号泊位, bay side. u runs out to sea along the quay, n points from the quay to the water.
const A = [-91, 669], B = [21, 714], L = hypot(B[0] - A[0], B[1] - A[1]); export const Q = { ux: (B[0] - A[0]) / L, uz: (B[1] - A[1]) / L, nx: (B[1] - A[1]) / L, nz: -(B[0] - A[0]) / L };
export const quay = (s, off) => [A[0] + Q.ux * s + Q.nx * off, A[1] + Q.uz * s + Q.nz * off];
export const ALONG = 68.6;                                                        // puts the boarding gate midway between two bollards
const [bx, bz] = quay(ALONG, BOAT.halfB + 1.0); export const BERTH = { x: bx, z: bz, yaw: atan2(Q.ux, Q.uz) };
/** The gate on the quay, opposite the boat's boarding opening. */
export const GATE = (() => { const [x, z] = quay(ALONG - 8.6, -2.2); return { x, z, yaw: atan2(Q.nx, Q.nz) }; })();
export const KIOSK = (() => { const [x, z] = quay(27, -8.6); return { x, z, yaw: atan2(-Q.ux, -Q.uz) }; })();
const out = (d, side = 0) => [bx + Q.ux * d + Q.nx * side, bz + Q.uz * d + Q.nz * side];
const PTS = [[bx, bz], out(22, 0.4), out(48, 5), [92, 700], [172, 648], [262, 545], [330, 400], [385, 250], [440, 120], [468, 0], [470, -120], [462, -225], [492, -318], [560, -352], [650, -352], [728, -330], [788, -262], [822, -140], [822, 20], [786, 180], [706, 330], [590, 470], [450, 590], [320, 690], [205, 742], [128, 758], [82, 748], out(56, 14)];
// centripetal-ish Catmull-Rom, resampled by arc length
function curve(P, step = 2) {
  const raw = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[min(P.length - 1, i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24, t2 = t * t, t3 = t2 * t; raw.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3))); } } raw.push(P[P.length - 1]);
  const o = [raw[0]]; let acc = 0; for (let i = 1; i < raw.length; i++) { let [ax, az] = raw[i - 1]; const [bx2, bz2] = raw[i]; let d = hypot(bx2 - ax, bz2 - az); while (acc + d >= step) { const t = (step - acc) / d; ax += (bx2 - ax) * t; az += (bz2 - az) * t; o.push([ax, az]); d = hypot(bx2 - ax, bz2 - az); acc = 0; } acc += d; } return o;
}
export const PATH = curve(PTS), STEP = 2, LEN = (PATH.length - 1) * STEP;
export function at(s, o = {}) { const u = max(0, min(PATH.length - 1.001, s / STEP)), i = u | 0, f = u - i, a = PATH[i], b = PATH[i + 1]; o.x = a[0] + (b[0] - a[0]) * f; o.z = a[1] + (b[1] - a[1]) * f; const q = PATH[min(PATH.length - 1, i + 4)], p = PATH[max(0, i - 3)]; o.yaw = atan2(q[0] - p[0], q[1] - p[1]); return o; }
const near = (x, z) => { let b = 0, d = 1e9; PATH.forEach((p, i) => { const e = hypot(p[0] - x, p[1] - z); if (e < d) { d = e; b = i; } }); return b * STEP; };
/** Photo stops: the boat drops to walking pace here. */
export const STOPS = [
  { id: 'marina', s: near(468, 0), name: '桅杆与灯塔', look: [383, -235, 6], text: '绿灯塔加一港湾的桅杆。让灯塔站在画面三分之一的地方，另外三分之二留给云。' },
  { id: 'park', s: near(560, -352), name: '滨海公园的天际线', look: [430, -560, 60], text: '回头看，楼、树、海，一层一层。拍的时候别把自己手指也拍成一层。' },
  { id: 'hills', s: near(822, 20), name: '对岸的山', look: [2300, 1500, 90], text: '船慢下来了。对岸那排山是香港。今天看得清算你运气，看不清算意境。' },
  { id: 'home', s: near(450, 590), name: '回港', look: [-170, 800, 25], text: '前面那片白屋顶就是我们出发的地方。绕了一大圈，它一步没动。' },
];
/** Target speed (m/s) at distance s along the way. */
export function speedAt(s) { const CR = 12.8; let v = CR; v = min(v, 1.2 + s * 0.095); v = min(v, 1.8 + max(0, LEN - s) * 0.09); for (const p of STOPS) { const d = Math.abs(s - p.s); v = min(v, 5.2 + max(0, d - 20) * 0.1); } return v; }
/** Seconds for the whole trip, excluding the turn at the berth. */
export function tripSeconds() { let t = 0; for (let s = 0; s < LEN; s += 1) t += 1 / speedAt(s); return t; }

// ───────────────────────────── timetable ─────────────────────────────
export const SAILINGS = [
  { t: 9.5, kind: 'day', label: '早班' }, { t: 10.75, kind: 'day', label: '上午' }, { t: 13, kind: 'day', label: '午后' }, { t: 14.5, kind: 'day', label: '下午茶' }, { t: 16, kind: 'day', label: '下午' },
  { t: 17.35, kind: 'gold', label: '金色航班' }, { t: 18.75, kind: 'blue', label: '蓝调航班' }, { t: 20, kind: 'night', label: '夜航' }, { t: 21.25, kind: 'night', label: '末班夜航' },
];
export const PRICE = { day: 58, gold: 88, blue: 88, night: 68 };
/** Next sailing after tod (hours); wraps to tomorrow. wait in game hours. */
export function nextSailing(tod, kind) { let b = null; for (const s of SAILINGS) { if (kind && s.kind !== kind) continue; const w = (s.t - tod + 24) % 24; if (!b || w < b.wait) b = { ...s, wait: w }; } return b; }
export const clock = (t) => { const m = Math.round(((t % 24) + 24) % 24 * 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

/** Position, heading and the berthing dance. phase 'dock' | 'sail' | 'spin' | 'back'. Deterministic, no allocation. */
export function createHelm() {
  const H = { phase: 'dock', s: 0, v: 0, x: BERTH.x, z: BERTH.z, yaw: BERTH.yaw, t: 0, done: false }, P = { x: 0, z: 0, yaw: 0 }; let sx = 0, sz = 0, sy = 0;
  H.go = () => { H.phase = 'sail'; H.s = 0; H.v = 0; H.t = 0; H.done = false; };
  H.berth = () => { H.phase = 'dock'; H.s = 0; H.v = 0; H.x = BERTH.x; H.z = BERTH.z; H.yaw = BERTH.yaw; H.done = false; };
  H.jump = (s) => { H.phase = 'sail'; H.s = s; H.v = speedAt(s); at(s, P); H.x = P.x; H.z = P.z; H.yaw = P.yaw; };
  H.step = (dt, k = 1) => {
    H.t += dt; H.done = false;
    if (H.phase === 'sail') { const w = speedAt(H.s) * k; H.v += (w - H.v) * (1 - Math.exp(-dt * 0.7)); H.s += H.v * dt; at(H.s, P); H.x = P.x; H.z = P.z; H.yaw += wrap(P.yaw - H.yaw) * (1 - Math.exp(-dt * 1.6)); if (H.s >= LEN - 0.5) { H.phase = 'spin'; H.t = 0; sx = H.x; sz = H.z; sy = H.yaw; } }
    else if (H.phase === 'spin') { const T = 13, u = min(1, H.t / T), e = u * u * (3 - 2 * u), [tx, tz] = out(34, 1.2), d = wrap(BERTH.yaw - sy), turn = d > 0 ? d : d + 2 * PI; H.yaw = sy + turn * e; H.x = sx + (tx - sx) * e; H.z = sz + (tz - sz) * e; H.v = 1.2 * sin(PI * u); if (u >= 1) { H.phase = 'back'; H.t = 0; sx = H.x; sz = H.z; H.yaw = BERTH.yaw; } }
    else if (H.phase === 'back') { const T = 15, u = min(1, H.t / T), e = u * u * (3 - 2 * u); H.x = sx + (BERTH.x - sx) * e; H.z = sz + (BERTH.z - sz) * e; H.yaw = BERTH.yaw; H.v = -2.6 * sin(PI * u); if (u >= 1) { H.berth(); H.done = true; } }
    return H;
  }; void cos; return H;
}
