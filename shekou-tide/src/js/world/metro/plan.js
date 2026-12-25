// METRO plan: where the stations, exits and passages are, how high every floor is, and the timetable. Pure data and maths, no three.js, so
// it runs in node and other modules (props, landmarks, buildings, minimap) can read it before the metro itself exists.
// Every station box is axis-aligned in the world (tracks run north–south), so station-local = world − centre.
export const LINES = {
  2: { n: 2, name: '2号线', cn: '二号线', en: 'Line 2', color: '#ee7a1c', south: '赤湾', north: '水湾', ends: ['skg', 'h2'] },
  12: { n: 12, name: '12号线', cn: '十二号线', en: 'Line 12', color: '#8c62c4', south: '左炮台东', north: '花果山', ends: ['tzw', 'h12'] },
};
export const STATIONS = {
  hssj: { id: 'hssj', name: '海上世界', py: 'Haishang Shijie', poi: 'metro_haishangshijie', halls: ['h2', 'h12'] },
  skg: { id: 'skg', name: '蛇口港', py: 'Shekou Gang', poi: 'metro_shekougang', halls: ['skg'] },
  tzw: { id: 'tzw', name: '太子湾', py: 'Taizi Wan', poi: 'metro_taiziwan', halls: ['tzw'] },
};
/** strip: which side wall (−1 west, +1 east) has the free corridor that links both ends outside the gates. */
export const HALLS = {
  h2: { id: 'h2', st: 'hssj', line: 2, x: -100, z: -985, strip: -1, north: true, link: 1 }, h12: { id: 'h12', st: 'hssj', line: 12, x: -60, z: -985, strip: 1, north: true, link: -1 },
  skg: { id: 'skg', st: 'skg', line: 2, x: -375, z: -75, strip: -1, north: false }, tzw: { id: 'tzw', st: 'tzw', line: 12, x: -430, z: 310, strip: 1, north: false },
};
export const YC = -30, YP = -35.6, YT = 0.45, YL = -5.2, DY = YC - YL, CEIL_C = 3.7, CEIL_P = 4.5, SLOPE = 0.57735;   // concourse, platform, street plinth, foot of the street escalator, shift between the two copies of the tube
export const RUN_S = (YT - YL) / SLOPE, RUN_P = (YC - YP) / SLOPE, L0 = 2.4, HOLE1 = 8, W = 2.3, PASS_H = 2.75;     // horizontal runs, where the street flight starts, where its opening ends, half width of tubes and passages
export const HX = 10, HZ = 31, GATE_Z = 15, STRIP = 6.5, BANK0 = 3, BANK_HOLE = 9.2, PX = 5, TX = 6.65, DOOR_Z = 23;  // hall half sizes, gate line, corridor edge, stair bank start / opening end, platform edge, track centre, side doors
export const TREAD = 0.4, BELT = 0.72;
const HP = Math.PI / 2;
export const EXITS = [
  { id: 'A', hall: 'h2', name: '兴华路', hint: '太子路 · 商务楼群', x: -71.8, z: -962, yaw: -HP, door: 'E+', via: [] },
  { id: 'B', hall: 'h2', name: '工业三路', hint: '老街坊 · 菜市场', x: -117.3, z: -1031, yaw: 0, door: 'W-', via: [[-117.3, -1008]], first: 0 },
  { id: 'C', hall: 'h2', name: '明华路', hint: '酒吧街 · 炳记糖水', x: -156.3, z: -953, yaw: 1.168, door: 'W+', via: [[-128, -962]] },
  { id: 'D', hall: 'h12', name: '海上世界广场', hint: '明华轮 · 音乐喷泉', x: -31.8, z: -962, yaw: -HP, door: 'E+', via: [] },
  { id: 'A', hall: 'skg', name: '港湾大道', hint: '港口老街', x: -405.6, z: -122.2, yaw: 0.6728, door: 'W-', via: [[-393, -98]], building: 'metro_shekougang' },
  { id: 'B', hall: 'skg', name: '望海路', hint: '海边 · 太子湾大道', x: -361, z: -21, yaw: -2.467, door: 'S', via: [[-375, -38.6]] },
  { id: 'C', hall: 'skg', name: '微波山', hint: '南海大道 · 望海隧道', x: -449, z: -137.6, yaw: 2.2021, door: 'N', via: [[-402, -140], [-375, -120]] },
  { id: 'A', hall: 'tzw', name: '汇海路', hint: '海角文化馆', x: -399.67, z: 244.25, yaw: 0.5539, door: 'E-', via: [[-400, 282], [-411, 287]], building: 'metro_taiziwan' },
  { id: 'B', hall: 'tzw', name: '商海路', hint: '街心公园 · 花园小区', x: -496, z: 288, yaw: 2.241, door: 'W-', via: [[-460, 287]] },
  { id: 'C', hall: 'tzw', name: '嘉海路', hint: '邮轮中心 · 海岸购物中心', x: -398, z: 384, yaw: -2.441, door: 'S', via: [[-430, 351]] },
];
/** Map buildings that used to be closed station boxes: our own entrances replace them. */
export const REPLACED = new Set([398]);
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// ---- exits: derived geometry -------------------------------------------------------------------------------------------------------------
const doorOf = (h, d) => { const e = d[1] === '+' ? 1 : d[1] === '-' ? -1 : 0; return d[0] === 'N' ? { x: h.x, z: h.z - HZ, nx: 0, nz: -1 } : d[0] === 'S' ? { x: h.x, z: h.z + HZ, nx: 0, nz: 1 } : { x: h.x + (d[0] === 'E' ? HX : -HX), z: h.z + e * DOOR_Z, nx: d[0] === 'E' ? 1 : -1, nz: 0 }; };
for (const e of EXITS) {
  const h = HALLS[e.hall]; e.st = h.st; e.key = e.st + e.id; e.s = Math.sin(e.yaw); e.c = Math.cos(e.yaw); e.at = (w, l) => [e.x + w * e.c + l * e.s, e.z - w * e.s + l * e.c]; e.inv = (x, z) => { const dx = x - e.x, dz = z - e.z; return [dx * e.c - dz * e.s, dx * e.s + dz * e.c]; };
  e.land = L0 + RUN_S; const D = doorOf(h, e.door); e.D = D; const p = [e.at(0, e.land)]; if (e.via.length && e.first !== 0) p.push(e.at(0, e.land + 4)); p.push(...e.via, [D.x, D.z]); e.path = p;
  const n = p.length; e.left = []; e.right = []; for (let i = 0; i < n; i++) {                                                  // mitred wall lines; the first joins the tube square, the last the hall wall
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], u = i ? norm(p[i][0] - a[0], p[i][1] - a[1]) : [e.s, e.c], v = i < n - 1 ? norm(b[0] - p[i][0], b[1] - p[i][1]) : [-D.nx, -D.nz], m = norm(u[0] + v[0], u[1] + v[1]), k = W / Math.max(0.3, m[0] * v[0] + m[1] * v[1]); e.left.push([p[i][0] + m[1] * k, p[i][1] - m[0] * k]); e.right.push([p[i][0] - m[1] * k, p[i][1] + m[0] * k]);
  }
  e.len = p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0); e.front = e.at(0, -2.6); e.outYaw = e.yaw + Math.PI;
}
function norm(x, z) { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
export const exitsOf = (hall) => EXITS.filter((e) => e.hall === hall);
export const LINK = { x0: HALLS.h2.x + HX, x1: HALLS.h12.x - HX, z: HALLS.h2.z, w: 3.6 };                    // paid transfer passage between the two 海上世界 halls
export const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

// ---- floors ------------------------------------------------------------------------------------------------------------------------------
/** Belt direction of a lane in a stair bank: w > 0 is on the left when walking down. −1 up, 0 fixed stairs, +1 down. */
export const lane = (w) => w > 0.72 ? -1 : w < -0.72 ? 1 : 0;
/** Height below the top landing at horizontal distance d down a bank, standing on real treads. ph = belt travel in metres. */
export function drop(d, w, run, ph) { if (d <= 0) return 0; if (d >= run) return run * SLOPE; const dir = lane(w), o = dir * ph, i = Math.floor((d - o) / TREAD), c = clamp((i + 0.5) * TREAD + o, 0, run); return c * SLOPE; }
export const nearHall = (x, z) => { let b = null, bd = 1e9; for (const k in HALLS) { const h = HALLS[k], d = Math.max(Math.abs(x - h.x) - HX, Math.abs(z - h.z) - HZ); if (d < bd) { bd = d; b = h; } } return b && bd < 1.2 ? b : null; };
/** Which stair bank is under a hall-local point: {d, w} measured down the bank, or null. */
export function bankAt(lx, lz) { const k = lz > 0 ? 1 : -1, d = lz * k - BANK0; return Math.abs(lx) <= 2.35 && d > 0 && d < RUN_P ? { k, d, w: lx * k } : null; }
/** Floor below ground. y = feet height with a little slack. Always finite: nobody can fall out. */
export function deepFloor(x, z, y, ph) {
  const h = nearHall(x, z); if (h) {
    const lx = x - h.x, lz = z - h.z, b = bankAt(lx, lz); if (b) { const r = YC - drop(b.d, b.w, RUN_P, ph); if (b.d + BANK0 <= BANK_HOLE) return y > r - 1.6 ? r : YP; return y > YC - 1 ? YC : y > r - 1.6 ? r : YP; }
    return y > YC - 1.6 ? YC : YP;
  }
  for (const e of EXITS) { const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz > 400) continue; const [w, l] = e.inv(x, z); if (Math.abs(w) < W + 0.6 && l > -1.5 && l < e.land + 0.3) return l <= L0 ? YT + DY : YT + DY - drop(l - L0, w, RUN_S, ph); }
  return y < YC - 1.6 ? YP : YC;
}
/** Street side: plinth, steps and the open flight. undefined where the ordinary ground applies. */
export function streetFloor(x, z, y, ph) {
  for (const e of EXITS) {
    const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz > 420) continue; const [w, l] = e.inv(x, z), aw = Math.abs(w); if (aw > 3.05 || l < -0.72 || l > e.land + 5) continue; const top = e.building ? YT : YT;
    if (l <= L0) { if (y !== undefined && y < -2) return undefined; return l > -0.36 ? top : 0.3; }
    if (aw > W + 0.3) return l < HOLE1 + 0.6 && (y === undefined || y > -1) ? top : undefined;
    if (l <= HOLE1) return aw <= W + 0.3 ? YT - drop(l - L0, w, RUN_S, ph) : top; if (y !== undefined && y < -0.9) return YT - drop(l - L0, w, RUN_S, ph);
    return l < HOLE1 + 0.6 ? top : undefined;
  } return undefined;
}
/** Is a point (street side, y above −8) inside one of the open flights? Returns the exit. */
export function wellAt(x, z, y) { if (y > YT - 0.05 || y < -8) return null; for (const e of EXITS) { const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz > 420) continue; const [w, l] = e.inv(x, z); if (Math.abs(w) < W + 0.4 && l > L0 - 0.3 && l < e.land + 6) return e; } return null; }
/** Ceiling height over a point below ground, for the camera. */
export function ceiling(x, z, y, ph = 0) {
  const h = nearHall(x, z); if (h && Math.abs(x - h.x) < HX && Math.abs(z - h.z) < HZ) { const lx = x - h.x, lz = z - h.z, b = bankAt(lx, lz); if (b && (y < YC - 0.3 || b.d + BANK0 < BANK_HOLE)) { const hole = b.d + BANK0 < BANK_HOLE; if (hole && y > YC - b.d * SLOPE - 0.4) return YC + CEIL_C; if (y > YC - b.d * SLOPE - 0.4) return Math.min(YC - 0.55, YC - b.d * SLOPE + 3.4); if (Math.abs(lx) < 2.2) return Math.max(YP + 2.2, YC - b.d * SLOPE - 0.4); } return y > YC - 0.6 ? YC + CEIL_C : YP + CEIL_P; }
  if (h && Math.abs(x - LINK.x0) < 25 && h.st === 'hssj' && Math.abs(z - LINK.z) < LINK.w) return YC + 3.1;
  const o = y > -14 ? 0 : DY; for (const e of EXITS) { const [w, l] = e.inv(x, z); if (Math.abs(w) < W + 0.6 && l > -2 && l < e.land) return tubeCeil(l) + o; } void ph; return (o ? YC : YL) + PASS_H;
}
/** Soffit of the street flight at distance l from the mouth (street coordinates). */
export const tubeCeil = (l) => l < L0 + 1 ? 2.95 : Math.max(YL + PASS_H, YT + 2.62 - (l - L0) * SLOPE + (l < HOLE1 ? 0.6 * (1 - (l - L0) / (HOLE1 - L0)) : 0));

// ---- timetable: every train is a function of one clock -----------------------------------------------------------------------------------------
export const HEAD = 76, DWELL = 20, RIDE = 42, APP = 11, ACC = 1.15, DOOR = { open: 0.9, full: 2, chime: 14.6, close: 17.2, shut: 18.8 }, SPAN = 0.5 * ACC * APP * APP;   // SPAN: metres covered while approaching or leaving
const OFF = { 2: { n: 6, s: 44 }, 12: { n: 24, s: 62 } };
/** arrival clock of departure k at a hall in direction dir ('n' towards 海上世界 and beyond, 's' back). */
export function arrival(line, dir, north, k) { const first = OFF[line][dir] + k * HEAD; return first + ((dir === 'n') === north ? DWELL + RIDE : 0); }
export const side = (dir) => dir === 'n' ? 1 : -1;                                                 // trains keep right: northbound uses the east track (+x)
export const run = (dir) => dir === 'n' ? -1 : 1;                                                  // direction of travel along z
/** Phase of the train at (or near) a platform. tau: seconds since it stopped (negative while approaching). */
export function trainAt(hallId, dir, T) {
  const h = HALLS[hallId], a0 = arrival(h.line, dir, h.north, 0), k = Math.floor((T - a0 + APP) / HEAD), tau = T - a0 - k * HEAD; if (tau > DWELL + APP) return null;
  const out = { k, dir, tau, phase: tau < 0 ? 'in' : tau <= DWELL ? 'stop' : 'out', off: 0, v: 0, door: doorOpen(tau) }; if (tau < 0) { out.off = -run(dir) * 0.5 * ACC * tau * tau; out.v = -ACC * tau; } else if (tau > DWELL) { const q = tau - DWELL; out.off = run(dir) * 0.5 * ACC * q * q; out.v = ACC * q; } return out;
}
export const doorOpen = (tau) => tau < DOOR.open || tau > DOOR.shut ? 0 : tau < DOOR.full ? ease((tau - DOOR.open) / (DOOR.full - DOOR.open)) : tau < DOOR.close ? 1 : 1 - ease((tau - DOOR.close) / (DOOR.shut - DOOR.close));
const ease = (t) => t * t * (3 - 2 * t);
/** Seconds until the next train stops here (0 while one stands with open doors), for the countdown boards. */
export function nextIn(hallId, dir, T) { const h = HALLS[hallId], a0 = arrival(h.line, dir, h.north, 0), r = (((T - a0) % HEAD) + HEAD) % HEAD; return r < DOOR.close ? 0 : HEAD - r; }
/** The other platform of a line, or null when the train leaves the map. */
export function nextHall(hallId, dir) { const h = HALLS[hallId], e = LINES[h.line].ends; return dir === 'n' ? (hallId === e[0] ? e[1] : null) : hallId === e[1] ? e[0] : null; }
/** What the platform sign says: next stop and terminus in that direction. */
export function towards(hallId, dir) { const h = HALLS[hallId], L = LINES[h.line], n = nextHall(hallId, dir); return { next: n ? STATIONS[HALLS[n].st].name : dir === 'n' ? L.north : L.south, end: dir === 'n' ? L.north : L.south, ride: !!n }; }

// ---- train interior (train-local: x across, z along, y from the floor) ------------------------------------------------------------------------------
export const CAR = 18, CARS = 3, CAR_HALF = 1.45, IN_X = 1.32, DOORS_Z = [-6.6, -2.2, 2.2, 6.6], DOOR_W = 0.72, TRAIN_HALF = 26.4;
export const doorZs = []; for (let i = 0; i < CARS; i++) for (const d of DOORS_Z) doorZs.push((i - 1) * CAR + d);
export const benches = []; for (let i = 0; i < CARS; i++) for (const d of [-4.4, 0, 4.4]) for (const s of [-1, 1]) benches.push({ x: s, z: (i - 1) * CAR + d, half: 1.36, prio: d === 4.4 && s > 0 });
/** Keep a circle inside the train. open: 0..1 on side `os` (+1 / −1). Returns true when the point is in an open doorway. */
export function trainClamp(p, r, open, os) {
  p.z = clamp(p.z, -TRAIN_HALF + r, TRAIN_HALF - r); let gap = 9; for (const d of doorZs) gap = Math.min(gap, Math.abs(p.z - d)); const bay = gap < DOOR_W - r * 0.6, gate = Math.abs(((p.z + CAR * 1.5) % CAR + CAR) % CAR - 0) , nearEnd = Math.min(gate, CAR - gate) < 0.75 && Math.abs(p.z) < TRAIN_HALF - 1; let lim = nearEnd ? 0.62 - r * 0.4 : IN_X - r;
  for (const b of benches) if (Math.abs(p.z - b.z) < b.half + r * 0.5 && !nearEnd) lim = Math.min(lim, 0.86 - r * 0.8); if (bay && open > 0.45 && Math.sign(p.x || os) === os) { return true; } p.x = clamp(p.x, -lim, lim); return false;
}
