// Whole-city art review: one chase-cam still on every named road, landmarks from several sides, hours, rain, spring festival, typhoon phases.
//   TOUR_STOPS=./art_stops.mjs node tests/tour.mjs art medium 'r*,l*,w*' 960 540
import { MAP } from '../js/data/map.js';
const len = (r) => r.pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - r.pts[i - 1][0], p[1] - r.pts[i - 1][1]) : 0, 0);
const mid = (r, k) => { let L = len(r) * k; for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L <= d) return [a[0] + (b[0] - a[0]) * L / d, a[1] + (b[1] - a[1]) * L / d]; L -= d; } return r.pts.at(-1); };
const best = {}; for (const r of MAP.roads) if (r.name && !r.tunnel && r.cls !== 'path' && !(best[r.name] && len(best[r.name]) >= len(r))) best[r.name] = r;
const TODS = [15, 12, 7, 17.8, 10, 19, 13.5, 22, 16.5, 9, 2, 14], CARS = ['sedan', 'taxi', 'hatch', 'suv', 'van', 'sport'];
const roads = Object.values(best).map((r, i) => { const [x, z] = mid(r, 0.45); return { n: 'r' + String(i).padStart(2, '0'), name: r.name, x: Math.round(x), z: Math.round(z), car: CARS[i % 6], dir: i % 2 ? -1 : 1, tod: TODS[i % 12] }; });
const foot = (n, x, z, yaw, tod, o) => ({ n, x, z, yaw, tod, ...o }), cam = (n, x, z, y, yaw, pitch, tod, o) => ({ n, x, z, yaw, cam: { x, y, z, yaw, pitch, fov: 62 }, tod, ...o });
const season = (n, x, z, yaw, tod, mode, phase, o) => foot(n, x, z, yaw, tod, { js: `ctx.seasons.set('normal',{instant:true});ctx.seasons.set('${mode}',{phase:'${phase}',instant:true});ctx.tod=${tod};__game.step(1/60,90)`, season: 1, ...o });
export const STOPS = [...roads,
  foot('l00_bow', 196, -962, -0.9, 7), foot('l01_shipE', 172, -850, -1.5, 12), foot('l02_shipS', 40, -775, 2.7, 17.8), foot('l03_shipW', 22, -880, 1.4, 22), cam('l04_ship_air', 230, -760, 45, -2.2, -0.35, 14),
  foot('l05_plazaN', -46, -936, 0.8, 12), foot('l06_plazaW', -30, -900, 2.8, 17.8), foot('l07_metroHS', -84, -960, 3.1, 14), foot('l08_metroSK', -420, -105, -2.6, 9), foot('l09_metroTZ', -420, 320, 0.6, 15),
  foot('l10_tower', 20, -720, -0.8, 12), foot('l11_towerS', -60, -590, 0.1, 17.8, { dyaw: 0 }), foot('l12_artsE', 166, -548, -1.5, 9), foot('l13_artsN', 60, -575, 0.3, 15), foot('l14_hotel', -20, -330, -2.7, 14), foot('l15_wing', -60, -230, -2.2, 16),
  foot('l16_yacht', 90, -90, -1.2, 12), foot('l17_marina', 150, -60, 0.8, 7), foot('l18_culture', -262, 232, -2.6, 15), foot('l19_mallE', -110, 420, -1.2, 12), foot('l20_mallS', -190, 520, 3.0, 19), foot('l21_inner', -415, 420, 3.1, 14),
  foot('l22_round', -430, 700, -2.4, 13), foot('l23_canopy', -200, 700, 0.7, 16), foot('l24_cruiseE', -240, 800, -1.3, 9), foot('l25_cruiseS', -260, 900, -2.8, 17.8), foot('l26_berth', -109, 905, 2.4, 14), foot('l27_light', 110, 80, 0.9, 12),
  foot('l28_seapark', -39, 125, 1.2, 15), foot('l29_seapark2', -120, 150, -1.6, 17.8), foot('l30_binhai', 420, -560, 1.2, 14), foot('l31_binhai2', 600, -500, -1.9, 7), foot('l32_haiwan', 641, -770, 0.8, 12), foot('l33_break', 780, -500, -1.4, 17.8),
  foot('l34_jiexin', -553, 56, 0.4, 10), foot('l35_school', -610, -450, -1.2, 15), foot('l36_port', -760, 940, -2.2, 13), foot('l37_port2', -840, 420, 2.6, 15), foot('l38_barst', -262, -650, 0.2, 22), foot('l39_barst2', -240, -580, 3.0, 12), foot('l40_wanghai', 210, -725, 1.4, 15), foot('l41_lookout', -207, -255, 1.0, 12, { y: 34 }), foot('l42_dock', 295, -115, 2.6, 15), foot('l43_sculpt', 252, -541, 0.9, 12),
  foot('w0_rain_bar', -258, -640, 0.3, 20, { rain: 0.9 }), foot('w1_rain_plaza', 20, -905, 1.2, 15, { rain: 0.9 }), { n: 'w2_rain_car', x: -480, z: 200, car: 'taxi', tod: 22, rain: 0.8 },
  season('s0_exodus', -258, -640, 0.3, 15, 'spring', 'exodus'), season('s1_empty', 20, -905, 1.2, 12, 'spring', 'empty'), season('s2_emptynite', -258, -640, 0.3, 20, 'spring', 'empty'), season('s3_return', -84, -960, 3.1, 9, 'spring', 'return'),
  ...['white', 'blue', 'yellow', 'orange', 'red', 'eye', 'back', 'ease', 'after'].map((p, i) => season('t' + i + '_' + p, ...[[20, -905, 1.2], [-258, -640, 0.3], [210, -725, 1.4], [90, -90, -1.2]][i % 4], [12, 15, 17, 14, 16, 13, 20, 10, 9][i], 'typhoon', p)),
  // the squares that were bare (props_place "outdoor rooms"), and close-ups of what was mended
  foot('f0_wanghaili', -243, -118, 0.65, 15), foot('f0b_wanghaili7', -206, -118, -0.5, 7), foot('f1_bowmarket', 284, -1008, 0.1, 16.5), foot('f1b_bownight', 284, -1004, 0.1, 20), foot('f2_bowgrove', 296, -958, 0.3, 10), foot('f3_binhai', 626, -499, 1.45, 17.6), foot('f4_taizi', -420, -749, 0.45, 12),
  foot('f5_shipyard', -850, -90, 0, 19), foot('f6_cruise', -374, 710, 0.35, 9), foot('f7_round', -446, 748, 0.7, 14), cam('f8_kiosk', -82, -958, 1.7, 2.9, 0.02, 14),
  foot('f9_uncle', -553, 56, 0.4, 10, { js: "const C=ctx.characters;const P=ctx.player.pos;for(let i=0;i<8;i++)ctx.__u=ctx.peds.spawnNPC?.({role:'grandparent',seed:i*7+1,x:P.x-2.4+i*0.8,z:P.z+4-i*0.3,yaw:Math.PI+0.4,anim:'idle'});__game.step(1/60,30);return ctx.__u&&ctx.__u.role" }),
  cam('g0_wanghaili', -225, -140, 16, 0, -0.32, 15), foot('g1_artsroof', 131, -556, 2.2, 17.6, { y: 6 }), foot('g1b_artsroof', 124, -556, 1.6, 12, { y: 6 }), cam('g2_bingjiW', -236, -636, 1.9, 2.05, 0.12, 15), cam('g2b_bingjiE', -215, -642, 1.9, -1.5, 0.12, 15),
  foot('g7_glasses', -231, -559, 2.2, 22), cam('g3_cruise', -180, 700, 6, -1.2, 0.08, 15), { n: 'g4_villa', x: -789, z: -395, car: 'suv', tod: 12 }, cam('g5_villa_air', -700, -640, 22, -0.6, -0.4, 12), cam('g6_night', -150, -775, 2, 1.2, 0.08, 21), cam('g6b_night', -262, -358, 2, 0.6, 0.08, 21),
];
if (process.argv[1] === import.meta.filename) for (const s of STOPS) console.log(s.n, s.name || '', s.x, s.z, s.tod);
