// Names, levels and people: pure data for the mixer.
/** sound names used around the game → {n: buffer, v: volume, p: pitch, vary: random pitch, ui: not positional bus, gap: seconds between repeats, sting} */
export const CUES = {
  ui_move: { v: 0.5, bus: 'ui', vary: 0.03 }, move: { n: 'ui_move', v: 0.5, bus: 'ui' }, ui_ok: { v: 0.7, bus: 'ui' }, ok: { n: 'ui_ok', v: 0.7, bus: 'ui' }, ui_back: { v: 0.7, bus: 'ui' }, back: { n: 'ui_back', v: 0.7, bus: 'ui' }, ui_open: { v: 0.7, bus: 'ui' }, open: { n: 'ui_open', v: 0.7, bus: 'ui' }, ui_close: { v: 0.7, bus: 'ui' }, close: { n: 'ui_close', v: 0.7, bus: 'ui' }, ui_tip: { v: 0.7, bus: 'ui' }, tip: { n: 'ui_tip', v: 0.7, bus: 'ui' },
  toast: { v: 0.5, bus: 'ui', gap: 0.4 }, phone: { v: 0.6, bus: 'ui', gap: 2 }, message: { n: 'phone', v: 0.6, bus: 'ui', gap: 2 }, count: { v: 0.8, bus: 'ui' }, go: { v: 0.85, bus: 'ui' }, gate: { v: 0.8, bus: 'ui' }, checkpoint: { n: 'gate', v: 0.8, bus: 'ui' }, finish: { v: 0.85, bus: 'ui' }, good: { n: 'gate', v: 0.75, p: 1.12, bus: 'ui' }, bad: { v: 0.75, bus: 'ui' }, error: { n: 'bad', v: 0.7, bus: 'ui' }, beep: { v: 0.55, bus: 'ui' }, tick: { v: 0.5, bus: 'ui' },
  combo: { v: 0.6, bus: 'ui' }, combo_end: { v: 0.65, bus: 'ui', gap: 0.3 }, money: { v: 0.6, bus: 'ui', vary: 0.03, gap: 0.12 }, money_lose: { v: 0.6, bus: 'ui' }, cap: { v: 0.9, bus: 'ui', gap: 0.08 }, pickup: { v: 0.8, bus: 'ui' }, deliver: { v: 0.8, bus: 'ui' }, bell: { v: 0.6, vary: 0.02 }, shutter: { v: 0.7, bus: 'ui' }, star_up: { v: 0.75, bus: 'ui' }, star_down: { v: 0.65, bus: 'ui' }, static: { v: 0.7, bus: 'ui' }, radio_click: { v: 0.6, bus: 'ui' },
  thud: { n: 'crash_soft', v: 0.7, p: 1.15, vary: 0.06, gap: 0.08 }, clatter: { n: 'debris', v: 0.7, vary: 0.1, gap: 0.05 }, locked: { n: 'shift', v: 0.9, p: 1.5, gap: 0.3 }, cash: { n: 'money', v: 0.65, bus: 'ui', gap: 0.12 },
  door: { n: 'door_close', v: 0.7 }, door_open: { v: 0.6 }, door_close: { v: 0.7 }, engine_start: { v: 0.75, gap: 1.5 }, stall: { v: 0.85 }, hiss: { v: 0.7 }, spray: { v: 0.7 }, ratchet: { v: 0.6 }, repair: { n: 'ratchet', v: 0.6 }, hinge: { n: 'ratchet', v: 0.5 }, dig: { v: 0.9, vary: 0.08 }, jump: { v: 0.6, vary: 0.05 }, land: { v: 0.7, vary: 0.06 }, whoosh: { v: 0.7, vary: 0.08 }, tumble: { v: 0.85, vary: 0.06 }, yelp: { v: 0.75, vary: 0.07, gap: 0.18 }, cheer: { v: 0.7, vary: 0.03, gap: 1.2 }, applause: { v: 0.6, gap: 2 },
  fizz_ready: { n: 'cap', v: 0.9, p: 0.84 }, fizz_pop: { n: 'fizz', v: 1 }, boost: { v: 0.75, gap: 0.5 }, boost_end: { v: 0.4, gap: 0.5 }, crash_soft: { v: 0.9, vary: 0.05 }, crash: { n: 'crash_m', v: 0.9, vary: 0.05 }, glass: { v: 0.7, vary: 0.06 }, splash_small: { v: 0.7, vary: 0.08 }, splash: { v: 0.85, vary: 0.05 }, splash_big: { v: 0.95 }, swim: { v: 0.5, vary: 0.1 },
  truck_horn: { n: 'horn_truck', v: 0.8, dur: 0.9 }, ship_horn: { n: 'horn_ferry', v: 0.55, gap: 3 }, ferry_horn: { n: 'horn_ferry', v: 0.55, gap: 3 }, boat_horn: { n: 'horn_boat', v: 0.6, dur: 0.6 }, horn: { n: 'horn_car', v: 0.7, dur: 0.4 }, chirp: { v: 0.5 }, bird: { v: 0.3, vary: 0.08 }, gull: { v: 0.3, vary: 0.08 }, halyard: { v: 0.3, vary: 0.1 },
  mission_start: { sting: 'st_start' }, start: { sting: 'st_start' }, mission_win: { sting: 'st_win' }, win: { sting: 'st_win' }, mission_fail: { sting: 'st_fail' }, fail: { sting: 'st_fail' }, fanfare: { sting: 'st_piece' }, piece: { sting: 'st_piece' }, busted: { sting: 'st_busted' }, escaped: { sting: 'st_escaped' }, unlock: { sting: 'st_unlock' }, wanted: { sting: 'st_wanted' },
};
Object.assign(CUES, { bike_scan: { v: 0.6, bus: 'ui' }, bike_unlock: { v: 0.8, vary: 0.03 }, bike_lock: { v: 0.9 }, bike_bell: { v: 0.7, vary: 0.015, gap: 0.12 }, bike_squeak: { v: 0.42, vary: 0.06, gap: 0.1 }, bike_hop: { n: 'whoosh', v: 0.4, p: 1.35, vary: 0.06 }, bike_land: { n: 'brk_bike', v: 0.3, p: 1.25, vary: 0.08, gap: 0.12 }, bike_crash: { n: 'brk_bike', v: 0.8, vary: 0.05 }, bike_cat: { n: 'bike_cat', v: 0.6 } });
export const STINGS = ['st_start', 'st_win', 'st_fail', 'st_piece', 'st_busted', 'st_escaped', 'st_unlock', 'st_wanted', 'chime'];

/** what a broken prop is made of: list of [buffer, volume, pitch] */
const M = { plastic: [['brk_plastic', 0.7]], metal: [['brk_metal', 0.75]], bike: [['brk_bike', 0.7]], wood: [['brk_wood', 0.8]], stall: [['brk_stall', 0.9]], cloth: [['brk_cloth', 0.7]], sheet: [['brk_sheet', 0.8]], pot: [['brk_pot', 0.8]], pole: [['brk_pole', 0.8]], leaf: [['brk_leaf', 0.7]] };
export const BREAK = {
  cone: M.plastic, stool: [['brk_plastic', 0.5, 1.25]], barrier: [['brk_plastic', 0.85, 0.75], ['splash_small', 0.4]], bollard: [['brk_metal', 0.6, 1.2]], rail: M.metal, bin: [['brk_metal', 0.75, 0.9], ['debris', 0.5]], bike: M.bike, whalee: M.bike, ebike: [['brk_bike', 0.7, 0.85], ['brk_plastic', 0.5]], bench: [['brk_wood', 0.8, 0.85]], table: M.wood, boxes: [['brk_wood', 0.45, 0.8], ['brk_cloth', 0.4]], crate: M.wood, pipes: [['brk_metal', 0.9, 0.8], ['brk_metal', 0.6, 1.15]],
  lamp: M.pole, promlamp: [['brk_pole', 0.7, 1.2]], signal: [['brk_pole', 0.85, 0.95], ['glass', 0.4]], pedsignal: [['brk_pole', 0.65, 1.25]], namepost: [['brk_pole', 0.5, 1.4]], totem: [['brk_pole', 0.9, 0.8], ['glass', 0.5]], lanternpole: [['brk_pole', 0.65, 1.15], ['brk_cloth', 0.4]], gatearm: [['brk_wood', 0.8, 1.1]], gatebox: [['brk_metal', 0.7]], ebox: [['brk_sheet', 0.7, 1.1]],
  adbox: [['glass', 0.8], ['brk_metal', 0.5]], vending: [['glass', 0.7], ['brk_sheet', 0.7, 0.9], ['debris', 0.6]], newsbox: [['glass', 0.7], ['brk_stall', 0.6]], locker: [['brk_sheet', 0.9, 0.85]], hoarding: M.sheet, planter: M.pot, hedge: M.leaf, bougainhedge: M.leaf, tree: M.leaf, parasol: M.cloth, umbrella: M.cloth, ball: [['crash_soft', 0.7]],
  wokstand: [['brk_stall', 0.95], ['brk_metal', 0.6]], fruitstall: M.stall, ricecart: M.stall, flowerstand: [['brk_stall', 0.7, 1.1], ['brk_leaf', 0.5]], dessertcart: [['brk_stall', 0.95], ['glass', 0.35]], sodacrates: [['brk_wood', 0.6], ['glass', 0.65]], balloons: [['fizz', 0.5, 1.5]], hydrant: [['hydrant', 0.95]], glass: [['glass', 0.8]],
};
export const HORN = { sedan: 'horn_car', hatch: 'horn_small', suv: 'horn_car', mpv: 'horn_car', van: 'horn_van', dessert: 'chime', minitruck: 'horn_van', taxi: 'horn_car', taxi_ev: 'horn_small', sport: 'horn_sport', roadster: 'horn_sport', patrol: 'horn_car', truck: 'horn_truck', bus: 'horn_bus', ebike: 'horn_ebike', pedalbike: 'bike_bell', whalebike: 'bike_bell', scooter: 'horn_scooter', speedboat: 'horn_boat', jetski: 'horn_scooter', oldboat: 'horn_oldboat', ferry: 'horn_ferry' };
export const ONE_SHOT_HORN = new Set(['chime', 'horn_ebike', 'bike_bell', 'horn_oldboat', 'horn_ferry']);
export const STEP = { road: 'step_hard', sidewalk: 'step_hard', plaza: 'step_tile', tile: 'step_tile', grass: 'step_grass', forest: 'step_grass', sand: 'step_sand', pier: 'step_wood', wood: 'step_wood', deck: 'step_wood', metal: 'step_metal', water: 'step_wet', wet: 'step_wet' };

/** dialogue voices: base playback rate of the neutral syllables (160 Hz) and speed in syllables per second */
export const VOICE = { 林潮: [0.92, 7.6], 阿潮: [0.92, 7.6], 炳叔: [0.7, 6.4], 芳姐: [1.24, 7.8], 老魏: [0.62, 5.6], 高海生: [0.74, 5.8], 高俊: [1.04, 9], 小满: [1.52, 9], 老陈: [0.78, 6.2, 'loud'], 陈队: [0.78, 6.2, 'loud'], 巡防: [0.82, 6.4, 'loud'] };

/** which underscore belongs to which mission stage (index, 0 based). [song, intensity]; null = leave the radio alone */
export const SCORE = {
  m3: { 4: ['race', 1] }, m4: { 0: ['sneak', 0.3], 1: ['sneak', 0.5] }, m5: { 1: ['race', 0.5], 2: ['race', 1] }, m6: { 0: ['sneak', 0.2], 1: ['sneak', 0.8], 2: ['tender', 1] }, m7: { 0: ['chase', 0.7], 1: ['sneak', 0.7], 2: ['sneak', 0.3], 3: ['tender', 1] },
  m8: { 0: ['tender', 0.7], 1: ['chase', 0.95], 2: ['tender', 1] }, coda: { 0: ['tender', 0.8], 1: ['triumph', 1], 2: ['triumph', 1] },
};
/** dry one-liners between songs */
export const DJ = {
  bay: ['湾区之声。海风三级，适合开窗，不适合开会。', '望海路又堵了。堵着也好，歌还没放完。', '刚才那首送给所有说“五分钟就到”的人。', '现在时间，差不多了。', '本台提醒：车窗放下来，歌会变长。', '听众来信问主持人住哪儿。住得不远，但不说。'],
  dock: ['码头老歌。卡带有点抖，人还稳。', '这首歌比大多数楼都老。', '点歌的阿伯说不用报名字，那就不报。', '当年站在这儿，是能闻到海的。', '下一首献给修船的，和船都没了还在修的。', '磁带翻面，等我三秒。……好了。'],
  tunnel: ['隧道电台。信号不好的时候，就是最好的时候。', '零点以后，限速还是限速。', '你后面那辆车也在听。', '出隧道请减速，进隧道请许愿。', '灯一盏一盏过去，像在数你。', '不说话了，低音来了。'],
  lofi: ['海风，慢一点。', '糖水要趁热，歌可以放凉。', '今天的浪不大，刚好够发呆。', '如果你在加班，把椅子往后推二十公分。', '下雨了没有？没有的话，假装一下。', '本台没有新闻，也没有坏消息。'],
};
