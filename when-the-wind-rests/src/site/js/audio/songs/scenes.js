// 剧情场景专用曲：一部分是新写的，一部分是已有主题的专属变奏（derive 出来，改编制/速度/段落）
import { THEME as M } from './motifs.js';
import title from './title.js';
import world from './world.js';
import story from './story.js';
const all = Object.fromEntries([...title, ...world, ...story].map((s) => [s.id, s]));
/** 从已有曲子派生：tracks 里写 null 去掉该轨，写对象则合并/新增 */
function derive(from, { tracks = {}, sections = {}, ...o }) {
  const b = all[from], T = { ...b.tracks }; for (const [k, v] of Object.entries(tracks)) { if (v) T[k] = { ...T[k], ...v }; else delete T[k]; }
  const S = {}; for (const [k, s] of Object.entries({ ...b.sections, ...sections })) { const m = { ...b.sections[k], ...s }; for (const t of Object.keys(b.tracks)) if (!T[t]) delete m[t]; S[k] = m; }
  return { ...b, loopFrom: 0, ...o, tracks: T, sections: S };
}
const D = 62;

// 序章飞机上的梦：办公室的音型被折成纸，拍子站不稳（五拍子），风动机第一次被人听见，但隔着机舱
const dream = {
  id: 'dream', title: '梦里没有工位', bpm: 84, meter: 5, key: 60, space: 'water',
  tracks: { glass: { inst: 'glass', vol: -13, send: 0.5 }, blip: { inst: 'blip', vol: -15, pan: 0.35, send: 0.6, lead: false }, box: { inst: 'musicbox', vol: -6, pan: -0.15, send: 0.5, oct: 1 }, bass: { inst: 'bass', vol: -8, send: 0.15 }, xiao: { inst: 'xiao', vol: -5, pan: 0.1, send: 0.6 }, fx: { kit: 1, vol: -7, send: 0.5 } },
  sections: {
    A: { bars: 8, dyn: 0.72, chords: '6m9 | 6m9 | 4^7#11 | 4^7#11 | 2m9 | 2m9 | 3m7 | 3m7', glass: { hold: 1, n: 3 }, blip: { mel: `6s 0 3' 0 6 2' 0 3 6 0 3' 0 5 2' 0 0 0q |`, loop: 1 }, bass: { bass: '1.....5...' }, box: `3q. 2e 1q 6,h | 0w 0q | 3q. 5e 6q 5h | 0w 0q | 6q. 5e 3q 2h | 0w 0q | 5q 3 2 7,h | 0w 0q |`, fx: { perc: { paper: '......o...|...o....o.', heart: 'x.o.......' } } },
    B: { bars: 8, dyn: 0.76, chords: '4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5/4 | 3m7 | 3m7', glass: { hold: 1, n: 3 }, bass: { bass: '1.........' }, xiao: `0h 0e 5,e 1 2 6q/ | 5h. 3q 2 | 0h 0e 5e 3 2 7,q | 6,wv 0q | 0h 0e 5,e 1 2 6q/ | 5h. 3q 2 | 3w 0q | 0w 0q |`, box: `0w 0q | 0h. 0e 5'e 2'q | 0w 0q | 0h. 0e 3'e 1'q | 0w 0q | 0h. 0e 5'e 2'q | 0w 0q | 0q 5'q 3' 2' 7 |`, fx: { div: 1, perc: { chimes: 'o....|.....*3', paper: '....o' } } },
  },
  form: ['A', 'B'],
};

// 终章码头夜：大风。十六分音符不停地推，风动机一遍遍起跳
const gale = {
  id: 'gale', title: '大风', bpm: 104, key: D, space: 'valley',
  tracks: { zh: { inst: 'zheng', vol: -9, pan: 0.3, send: 0.3, voicing: 'zheng' }, str: { inst: 'strings', vol: -10, send: 0.4, voicing: 'pad', att: 0.2 }, vc: { inst: 'cello', vol: -5, pan: -0.15, send: 0.32, oct: -1 }, xiao: { inst: 'xiao', vol: -3.5, pan: 0.05, send: 0.48 }, bass: { inst: 'bass', vol: -5, send: 0.05 }, drums: { kit: 1, vol: -8, send: 0.35 }, choir: { inst: 'choir', vol: -14, send: 0.5, voicing: 'pad', layer: 2 } },
  sections: {
    A: { bars: 8, dyn: 0.8, chords: '6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 5s4 | 5', zh: { div: 4, pick: '4321432143214321|4321234143212341' }, bass: { bass: '1.....1.|1..1..1.' }, drums: { perc: { tanggu: 'x.....o.|..o...o.', shaker: 'o,,o,,o,' } }, xiao: `0h 0e 3e 6 1'/ | 3'hv ~h | 0h 0e 5e 1' 2'/ | 3'hv ~q 2'e 1' | 0h 0e 6e 1' 2'/ | 3'q. 2'e 1'h | 2'wv | 0w |`, str: { hold: 1, dyn: 0.7 } },
    B: { bars: 8, dyn: 0.92, chords: '4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 5 | 4^9 | 5s4', zh: { div: 4, pick: '4321432143214321' }, bass: { bass: '1..1..1.|1..1..a.' }, drums: { perc: { tanggu: 'X..x..x.|X..x..xx', shaker: 'xoxoxoxo' }, fill: { tanggu: 'X.x.xxxx' } }, str: { hold: 1 }, choir: { hold: 1, n: 3 }, vc: `6h./ 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h | 3q. 2e 1q 2 | 2wv |`, xiao: `0w | 0h 0e 5e 1' 2'/ | 5'hv ~h | 0h 0e 6e 1' 2'/ | 6'hv 5'h | 0w | 0h 0e 1'e 2' 3' | 2'wv |` },
    C: { bars: 4, dyn: 0.66, chords: '6m9 | 4^9 | 2m9 | 3m7', str: { hold: 1, dyn: 0.8 }, vc: `3wv | 1w | 6,w | 7,h. 0q |`, bass: { bass: '1.......' }, drums: { div: 1, perc: { swell: '....|x...|....|x...' } } },
  },
  form: ['A', 'B', 'C', { s: 'A', dyn: 1.05 }, { s: 'B', key: 3 }, 'C'],
};

// 石骡子的信：一把大提琴在很低的地方慢慢说。每一句都是雨动机的骨头，最后一句落在 1
const letterTheme = {
  id: 'letter_theme', title: '每一场雨，我都收到了', bpm: 58, key: D, space: 'water',
  tracks: { vc: { inst: 'cello', vol: -2.5, pan: -0.05, send: 0.34, oct: -1 }, harp: { inst: 'harp', vol: -7, pan: 0.25, send: 0.4, voicing: 'keys', jit: 0.03 }, glass: { inst: 'glass', vol: -15, send: 0.5 }, hum: { inst: 'hum', vol: -10, pan: 0.12, send: 0.55 }, cel: { inst: 'celesta', vol: -11, pan: 0.4, send: 0.6, oct: 1, lead: false }, bowl: { inst: 'bowl', vol: -14, send: 0.4, lead: false } },
  sections: {
    A: { bars: 8, dyn: 0.7, chords: '1add9 | 4^9/1 | 6m9 | 3m7 | 4^9 | 1/3 | 2m9 | 5s4', glass: { hold: 1, n: 3 }, harp: { pick: 'B...3...|....2...' }, vc: `5q./ 3e 2q 1 | 1h. 0q | 3q. 2e 1q 6, | 5,h. 0q | 6,q. 1e 2q 3 | 5hv 3q 0 | 2q. 3e 2q 1 | 2hv ~q 0 |`, bowl: `1w | 0w | 0w | 0w | 0w | 0w | 0w | 0w |` },
    B: { bars: 10, dyn: 0.78, chords: '4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 4add9 4m6 | 1/3 | 5s4 5 | 1add9 | 1add9', glass: { hold: 1, n: 3 }, harp: { pick: 'B.4.3.2.' }, vc: `6h/ 5q 3 | 2h. 0q | 5h/ 3q 2 | 1h. 0q | 4q./ 3e 2q 1 | 6,h b6, | 5,h. 6,e 1 | 1h 7, | 1wv | ~h. 0q |`, hum: `0w | 0h 0q 5 | 5w | 0h 0q 6 | 6w | 4h 1' | 5w | 5h 5 | 5w | ~h. 0q |`, cel: `0w | 0h 0e 5'e 2'q | 0w | 0h 0e 3'e 1'q | 0w | 0w | 0h 5'e 3' 2' 1' | 0w | 0q 5'e 3' 2' 1' 5q | 0w |` },
  },
  form: ['A', 'B'],
};

// 重逢：她落下来了。先是一个长长的抬头，然后主题的副歌第一次整句落地
const reunion = {
  id: 'reunion', title: '松手', bpm: 72, key: D, space: 'hall',
  tracks: { ...all.theme_full.tracks, nyl: undefined, gtr: undefined, sx: undefined, har: undefined, harp: { inst: 'harp', vol: -8, pan: 0.25, send: 0.35, voicing: 'keys' }, pno: { inst: 'piano', vol: -7, pan: 0.1, send: 0.3, voicing: 'high' }, xiao: { inst: 'xiao', vol: -4, pan: 0.12, send: 0.42 }, drop: { inst: 'celesta', vol: -12, pan: 0.38, send: 0.55, oct: 1, jit: 0.05, lead: false } },
  sections: {
    I: { bars: 4, dyn: 0.62, chords: '4^9 | 1/3 | 2m9 | 5s4', harp: { pick: 'B.432.32' }, xiao: `6wv | 5h. 0q | 0h 0e 1'e 2' 3' | 2'wv |`, drop: `0h. 5'q | 0e 3'e 0h 2'q | 0q 5'e 0e 0h | 0h 0e 2'e 5'q |`, fx: { div: 1, perc: { chimes: 'x...|.*3', swell: '....|....|....|.x..' } } },
    B: { bars: 8, dyn: 0.94, chords: '4^9 | 5s4/4 5/4 | 3m7 | 6m9 | 4^9 | 5s4 37 | 6m9 | 2m9 5s4', harp: { pick: 'B4321234' }, str: { hold: 1 }, choir: { hold: 1, n: 3 }, hum: M.B, dizi: M.B, hi: M.B, vc: `6,h 1 | 1h 7, | 5,h 7, | 1w | 6,h 1 | 1h #5, | 6,h 1 | 4h 5 |`, bass: { bass: '1..15.1.|1..15.a.' }, pno: { pick: 'P.3.2.1.' }, drums: { perc: { kick: 'x.....x.', dum: '...o....', shaker: 'o,o,o,o,' } }, fx: { div: 1, perc: { bo: 'o...|.*7' } } },
    Z: { bars: 8, dyn: 0.88, chords: M.Zchords, harp: { pick: 'B4321234|B4321234|B4321234|B4321234|B4321234|B.4.3.2.|B4321234|B.......' }, str: { hold: 1 }, hum: M.Z, hi: M.Z, xiao: M.Z, vc: `1h 6, | 1h 7, | 1h 5 | 3w | 1w | b6,w | 5,w | ~h. 0q |`, bass: { bass: '1.....5.|1.......' }, pno: { pick: 'P.3.2.1.' }, drop: `0w | 0w | 0w | 0h 5'e 3' 2' 1' | 0w | 0w | 0q 5'e 3' 2' 1' 5q | 0h 3'e 2' 1' 5 |`, fx: { div: 1, perc: { pengling: '....*6|x...|....' } } },
    O: { bars: 4, dyn: 0.62, chords: '4^9/1 | 1add9 | 4^9/1 | 1add9', harp: { pick: 'B.4.3.2.' }, str: { hold: 1, dyn: 0.7 }, pno: `0h 5'e 3' 2' 1' | 5h. 0q | 0h 3'e 2' 1' 6 | 5h. 0q |`, drop: `0w | 0h 0e 5'e 3'q | 0w | 0q 5'q 0h |` },
  },
  form: ['I', 'B', 'Z', 'O', { s: 'B', dyn: 0.94 }, 'Z', 'O'], loopFrom: 3,
};
for (const k of Object.keys(reunion.tracks)) if (!reunion.tracks[k]) delete reunion.tracks[k];

// 罗总：体面、周到、每句都有点头。旋律跟酒店那支同一副骨架，换成大提琴就是战斗时的探戈
const luoMel = `3q. 1'e 7 6 ~q | 3h. 0q | 4q. 6e 1' 7 ~q | 6h. 0q | 5q. 7e 4' 2' ~q | 3'h. 0q | 4'q. 2'e 1' b6 ~q | 7h #5q 0 |`;
const luo = {
  id: 'luo', title: '罗总', bpm: 96, key: 60, space: 'room', swing: 0.55,
  tracks: { vb: { inst: 'vibes', vol: -6, pan: 0.2, send: 0.3 }, pno: { inst: 'piano', vol: -6, pan: -0.1, send: 0.2, voicing: 'keys' }, bass: { inst: 'bass', vol: -5, send: 0.04 }, perc: { kit: 1, vol: -10, pan: 0.15, send: 0.15 }, vc: { inst: 'cello', vol: -8, pan: -0.25, send: 0.3, oct: -1 } },
  sections: {
    A: { bars: 8, dyn: 0.74, chords: '6m9 | 6m9 | 2m9 | 2m9 | 57 | 1^7 | 2h7 | 37', vb: luoMel, pno: { pick: 'C..C..C.|..C..C..', dyn: 0.85 }, bass: { bass: '1..5..5.|1..5..a.' }, perc: { perc: { brush: 'o,o,o,o,', tangguRim: '..,...,.' } } },
    B: { bars: 8, dyn: 0.72, chords: '4^7 | 5 | 3m7 | 6m9 | 2m7 | 57s4 | 1^7 | 37', vc: `6h/ 5q 3 | 2h. 0q | 5h/ 3q 2 | 1h. 0q | 4q. 3e 2q 1 | 2h. 0q | 3wv | 7,h #5,q 0 |`, pno: { pick: 'C.....C.|..C.....', dyn: 0.85 }, bass: { bass: '1...5...|1...5.a.' }, perc: { perc: { brush: 'o,o,o,o,' } }, vb: `0w | 0h 0e 7e 2'q | 0w | 0h 0e 1'e 3'q | 0w | 0h 0e 1'e 2'q | 0w | 0w |` },
  },
  form: ['A', 'B', { s: 'A', dyn: 1.04 }, 'B'],
};
const luoNight = { ...luo, id: 'luo_night', title: '一整面玻璃', bpm: 72, swing: 0.5, space: 'hall',
  tracks: { ...luo.tracks, glass: { inst: 'glass', vol: -14, send: 0.5 } },
  sections: { A: { ...luo.sections.A, vb: null, perc: null, pno: [{ mel: luoMel }, { pick: 'B...3...', dyn: 0.75, range: [50, 64] }], bass: { bass: '1.......' }, glass: { hold: 1, n: 3 } }, B: { ...luo.sections.B, perc: null, pno: { pick: 'B...3.2.', dyn: 0.75 }, bass: { bass: '1.......' }, glass: { hold: 1, n: 3 } } }, form: ['A', 'B'] };

// 深圳，礼拜五上午：同一套键盘声、同一个音型，这回和声是亮的，风动机也跳得上去了
const shenzhen = {
  id: 'shenzhen', title: '礼拜五上午', bpm: 112, key: 62, space: 'room',
  tracks: { blip: { inst: 'blip', vol: -13, pan: 0.3, send: 0.25, lead: false }, gtr: { inst: 'steel', vol: -7.5, pan: -0.28, send: 0.12, voicing: 'gtr' }, pno: { inst: 'piano', vol: -2.5, pan: 0.08, send: 0.24 }, bass: { inst: 'bass', vol: -5.5, send: 0.03 }, har: { inst: 'harmonica', vol: -5, pan: -0.1, send: 0.26 }, str: { inst: 'strings', vol: -13, send: 0.35, voicing: 'pad' }, keys: { kit: 1, vol: -8, pan: 0.2, send: 0.15 }, drums: { kit: 1, vol: -10, send: 0.1 } },
  sections: {
    A: { bars: 8, dyn: 0.76, chords: '1add9 | 5/7 | 6m7 | 4add9 | 1add9 | 5/7 | 4add9 | 5s4', blip: { mel: `5s 0 5' 0 2' 6 0 5 2' 0 5' 0 2' 6 0 0 |`, loop: 1 }, gtr: { pick: 'B.321.32' }, bass: { bass: '1..1..5.|1..1..a.' }, keys: { div: 4, perc: { key: 'x.o,.xo..,x.oo.,|.xo.x..,o.x.,..o' } }, drums: { perc: { shaker: 'o,o,o,o,', tap: '..o...o.' } }, pno: `0e 5e 6 1' 2'q. 1'e | 7h. 0q | 0e 5e 6 1' 3'q. 2'e | 1'h. 0q | 0e 5e 6 1' 5'q. 3'e | 2'h. 0q | 0e 1'e 2' 3' 2'q 1' | 2'h. 0q |` },
    B: { bars: 8, dyn: 0.86, chords: M.Achords.replace('5/4', '5'), gtr: { pick: 'D..uD.du' }, bass: { bass: '1..1..5.|1..1..a.' }, str: { hold: 1 }, har: `6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h | 3q. 2e 1q 2 | 2h. 0q |`, blip: { mel: `2's 0 0 5 0 0 2' 0 0 0 5 0 0 0 0 0 |`, loop: 1 }, drums: { perc: { kick: 'x...x...', clap: '..x...x.', shaker: 'xoxoxoxo' } } },
    C: { bars: 4, dyn: 0.74, chords: '4add9 | 5s4 5 | 1add9 | 1add9', gtr: { pick: 'B.321.32' }, bass: { bass: '1.......' }, pno: `6q. 1'e 2'q 3' | 2'q. 1'e 6q 7 | 1'wv | ~h. 0q |`, drums: { perc: { shaker: 'o,o,o,o,' } } },
  },
  form: ['A', 'B', 'C', { s: 'A', with: { har: `0w | 0h 0q 5 | 5h. 0q | 0h 0e 6e 5 3 | 3h. 0q | 0w | 0w | 0h 0e 5,e 1 2 |` } }, 'B', 'C'],
};

// 写完「收到」以后：一把吉他把主题轻轻过一遍，落地
const mainSoft = derive('theme', { id: 'main_soft', title: '等风停（一把吉他）', bpm: 66, space: 'wood',
  tracks: { dizi: null, hum: null, perc: null, str: null, bass: null, lead: null, vc: { vol: -10 }, mel: { inst: 'nylon', vol: -3, pan: 0.12, send: 0.26 }, gtr: { vol: -9 } },
  sections: { A: { mel: M.A.trim(), pno: null }, A2: { mel: M.A2body, vc: `1h 3 | 2w | 7,h 5, | 1w | 4h 1 | 7,h #5, | 6,w | 4h 5q 0 |` }, Z: { bars: 8, dyn: 0.74, chords: M.Zchords, rit: 0.8, gtr: { pick: 'B.321232|B.321232|B.321232|B.321232|B.321232|B...3.2.|B.4.3.2.|........' }, pad: { hold: 1, n: 3 }, mel: M.Z, vc: `1h 6, | 1h 7, | 1h 5, | 1w | 1w | b6,w | 5,w | ~h. 0q |` }, I: { lead: null, mel: `0w | 0w | 0w | ${M.pick}` } },
  form: ['I', 'A', { s: 'A2', mute: ['str', 'bass'] }, 'Z'] });

// 又住了一个礼拜：主题走起路来
const themeWalk = {
  id: 'theme_walk', title: '又一个礼拜', bpm: 108, key: 67, space: 'wood', swing: 0.57,
  tracks: { gtr: { inst: 'nylon', vol: -5.5, pan: -0.25, send: 0.14, voicing: 'gtr' }, bass: { inst: 'bass', vol: -5.5, send: 0.03 }, hl: { inst: 'hulusi', vol: -5, pan: 0.05, send: 0.3 }, sx: { inst: 'sanxian', vol: -5, pan: 0.2, send: 0.16, oct: -1 }, kal: { inst: 'kalimba', vol: -3, pan: 0.35, send: 0.28, voicing: 'high' }, perc: { kit: 1, vol: -8, send: 0.12 }, str: { inst: 'strings', vol: -14, send: 0.35, voicing: 'pad' } },
  sections: {
    I: { bars: 4, dyn: 0.7, chords: '4add9 | 5 | 1add9 | 5s4', gtr: { pick: 'B.3.b.31' }, bass: { bass: '1...5...' }, perc: { perc: { tap: 'o.o.o.oo' } }, hl: `0w | 0w | 0w | ${M.pick}` },
    A: { bars: 8, dyn: 0.8, chords: '4add9 | 5 | 3m7 | 6m7 | 2m7 | 5s4 5 | 4add9 | 5s4', gtr: { pick: 'B.3.b.31' }, bass: { bass: '1...5...|1...5.a.' }, hl: `6q. 6e 5q 3 | 2h 0e 5,e 1 2 | 3q. 3e 2q 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h | 3e 2 1 2 3q 2/ | 2h. 0q |`, perc: { perc: { dum: 'x...o...', clap: '..o...o.', shaker: 'o,o,o,o,' } }, kal: { pick: '..1...2.', dyn: 0.7 } },
    B: { bars: 8, dyn: 0.86, chords: '4add9 | 5 | 3m7 | 6m7 | 4add9 | 5s4 37 | 6m7 | 5s4', gtr: { pick: 'B.31b.31' }, bass: { bass: '1..15...|1..15.a.' }, str: { hold: 1 }, sx: `1'q. 6e 1'e 1' 6 1' | 2'q 2'e 1' 6 5 5q | 5q. 3e 5e 5 3 5 | 6q 6e 5 6h | 1'q. 6e 1'e 1' 6 1' | 2'q. 3'e 2'q 7 | 3'ht ~q 1'e 6 | 2'ht ~q 0 |`, perc: { perc: { dum: 'x..x..x.', clap: '..o...o.', shaker: 'xoxoxoxo' } } },
    Z: { bars: 4, dyn: 0.78, chords: '4add9 | 5s4 5 | 1add9 | 1add9', gtr: { pick: 'B.3.b.31' }, bass: { bass: '1...5...' }, hl: `5'q 3'e 2' 1'q 6 | 2'q. 1'e 6q 5 | 1'wv | ~h 0e 5,e 1 2 |`, perc: { perc: { dum: 'x...o...', shaker: 'o,o,o,o,' } } },
  },
  form: ['I', 'A', 'B', { s: 'A', with: { sx: `0w | 0h 0q 5'e 3' | 0w | 0h 0q 3'e 1' | 0w | 0w | 0w | 0e 2'e 3' 2' 1' 6 5q |` } }, 'B', 'Z'], loopFrom: 1,
};

// 临走前一晚：院子里两张桌子拼起来。霸王鞭的跳法，八六拍，越转越快的意思
const feast = {
  id: 'feast', title: '两张桌子拼起来', bpm: 156, meter: 3, key: 67, space: 'wood',
  tracks: { sx: { inst: 'sanxian', vol: -3.5, pan: 0.15, send: 0.18, oct: -1 }, gtr: { inst: 'steel', vol: -8, pan: -0.28, send: 0.12, voicing: 'gtr' }, dizi: { inst: 'dizi', vol: -5.5, pan: -0.05, send: 0.28 }, har: { inst: 'harmonica', vol: -6, pan: 0.1, send: 0.25 }, bass: { inst: 'bass', vol: -5.5, send: 0.03 }, perc: { kit: 1, vol: -8, send: 0.16 }, vc: { inst: 'cello', vol: -9, pan: -0.2, send: 0.3, oct: -1 } },
  sections: {
    A: { bars: 16, dyn: 0.82, chords: '1 | 1 | 4 | 1 | 6m7 | 6m7 | 2m7 | 5 | 1 | 1 | 4 | 1 | 2m7 | 5 | 1 | 1', gtr: { pick: 'B.1b.1' }, bass: { bass: '1..5..' }, sx: `5e 6 1' 1'q 6e | 5e 3 5 5q. | 6e 1' 6 1'q 2'e | 3'q 2'e 1'q. | 3'e 2' 1' 6q 1'e | 6e 5 3 6q. | 2'e 1' 6 2'q 1'e | 5q. 5e 6 1' | 3'q 3'e 2' 1' 2' | 3'e 2' 1' 5q. | 6e 1' 6 1'q 2'e | 3'q 5'e 3'q. | 2'e 3' 2' 1'q 6e | 5e 6 1' 2'q. | 1'qt ~h | 0h. |`, perc: { perc: { dum: 'x..o..', clap: '...x..|...x.x', tamb: '...o..' } } },
    B: { bars: 16, dyn: 0.84, chords: '4 | 4 | 1/3 | 1/3 | 2m7 | 5 | 1 | 1 | 4 | 4 | 3m7 | 6m7 | 2m7 | 5 | 1 | 1', gtr: { pick: 'B.1b.1' }, bass: { bass: '1..5..|1..5.a' }, dizi: `1'q. 6q 1'e | 2'e 1' 6 1'q. | 5q. 3q 5e | 5h. | 6q. 2'q 1'e | 7e 6 5 2'q. | 3'h. | 0h. | 1'q. 6q 1'e | 2'e 3' 2' 1'q. | 7q. 5q 7e | 1'q. 6q. | 4'q 3'e 2'q 1'e | 7q 6e 5q 7e | 1'h.v | ~h 0q |`, vc: `1h. | ~h. | 3h. | ~h. | 4h. | 5h. | 5,h. | ~h. | 1h. | ~h. | 7,h. | 1h. | 4h. | 5h. | 1h. | ~h 0q |`, perc: { perc: { dum: 'x..x.o', clap: '...x..', shaker: 'o,,o,,' } } },
    C: { bars: 8, dyn: 0.78, chords: '6m7 | 3m7 | 4 | 1/3 | 2m7 | 1/3 | 4 | 5s4', gtr: { pick: 'B.1b.1' }, bass: { bass: '1.....' }, har: `1'q. 3'q 2'e | 7q. 5q. | 6q 5e 6q 1'e | 5h. | 6q. 1'q 6e | 5q 3e 5q. | 6q 1'e 2'q 1'e | 2'h. |`, perc: { perc: { tap: 'o..o.o', shaker: 'o,,o,,' } } },
  },
  form: ['A', 'B', 'C', { s: 'A', key: 2, dyn: 1.04 }, { s: 'B', key: 2 }, 'C'],
};

// 菜市场：木鱼当刀，扬琴当钱
const market = {
  id: 'market', title: '赶街', bpm: 112, key: 65, space: 'alley', swing: 0.55,
  tracks: { yq: { inst: 'yangqin', vol: -5, pan: 0.18, send: 0.18 }, piz: { inst: 'nylon', vol: -5, pan: -0.25, send: 0.12, voicing: 'gtr', rel: 0.05, gate: 0.5 }, bass: { inst: 'bass', vol: -5.5, send: 0.03 }, hl: { inst: 'hulusi', vol: -6, pan: -0.02, send: 0.26 }, perc: { kit: 1, vol: -8, pan: 0.1, send: 0.14 } },
  sections: {
    A: { bars: 8, dyn: 0.78, chords: '1 | 1 | 4 | 5 | 1 | 6m7 | 2m7 5 | 1', yq: `5e 5s 6 1'e 5 3q 5 | 5e 5s 6 1'e 2' 3'q 1' | 6e 6s 1' 6e 5 6q 1' | 2'q 2'e 1' 2'h | 3'e 3's 2' 1'e 3' 5'q 3' | 6e 6s 1' 2'e 1' 6h | 2e 3 5 6 7q 5 | 1'h. 0q |`, piz: { pick: 'B.x.b.x.' }, bass: { bass: '1.0.5.0.' }, perc: { perc: { muyu: 'x.oox.o.', muyuHi: '...o..o.', dum: 'x...o...' } } },
    B: { bars: 8, dyn: 0.76, chords: '4 | 1/3 | 2m7 | 6m7 | 4 | 1/3 | 2m7 | 5', hl: `6e 1' 6 5 6q. 5e | 3e 5 3 2 1h | 2e 3 5 3 6q. 5e | 3h/ ~q 0q | 6e 1' 6 5 6q. 1'e | 5e 6 5 3 5h | 6e 5 3 2 1e 2 3 6 | 5h ~q 0q |`, piz: { pick: 'B.x.b.x.' }, bass: { bass: '1.0.5.0.|1.0.5.a.' }, perc: { perc: { muyu: 'x..ox.o.', clap: '....x...|....x.x.', shaker: 'o,o,o,o,' } } },
    C: { bars: 4, dyn: 0.7, chords: '6m7 | 4 | 2m7 | 5', yq: `6et 0 0q 1'et 0 0q | 0q 6e 5 3q 0 | 2et 0 0q 6et 0 0q | 0q 5s 6 7 2' 5'q 0 |`, bass: { bass: '1.....5.' }, perc: { perc: { muyu: 'x.x...o.', xiaoluo: '....o...|........|....o...|......o.' } } },
  },
  form: ['A', 'B', 'A', 'C', 'B'],
};

// 躺平大师的客栈：曲子在摇椅上，可是节拍器一格都不许错
const inn = {
  id: 'inn', title: '松弛感日报', bpm: 88, key: 60, space: 'wood', swing: 0.6,
  tracks: { uke: { inst: 'nylon', vol: -5, pan: -0.2, send: 0.16, voicing: 'high', range: [60, 74] }, har: { inst: 'harmonica', vol: -5.5, pan: 0.1, send: 0.3 }, bass: { inst: 'bass', vol: -5, send: 0.04 }, tick: { kit: 1, vol: -1, pan: 0.35, send: 0.12, jit: 0.001 }, bell: { kit: 1, vol: -14, pan: -0.35, send: 0.4 }, vb: { inst: 'vibes', vol: -11, pan: 0.3, send: 0.35 } },
  sections: {
    A: { bars: 8, dyn: 0.74, chords: '1^9 | 6m7 | 2m7 | 57s4 | 3m7 | 6m7 | 2m7 | 57', uke: { pick: 'D..uU.D.' }, bass: { bass: '1...5...|1...5.a.' }, tick: { div: 1, perc: { tick: 'xooo' } }, har: `0q 5e 6 1'q. 6e/ | 5h. 0q | 0q 6e 5 4q. 2e/ | 5h. 0q | 0q 5e 7 2'q. 7e/ | 1'h. 0q | 6q. 5e 4q 2 | 5hv ~q 0q |`, bell: { div: 1, perc: { pengling: 'x...|.*7' } } },
    B: { bars: 8, dyn: 0.7, chords: '4^7 | 4m6 | 3m7 | 6m7 | 2m7 | 57s4 | 1^9 | 57', uke: { pick: 'D..uU.D.' }, bass: { bass: '1.....5.' }, tick: { div: 1, perc: { tick: 'xooo' } }, vb: `3'q. 1'e 6h | 2'q. 1'e b6h | 7q. 5e 3h | 1'h. 0q | 6q. 4e 2h | 5q 6 1' 2' | 3'w | 0w |` },
  },
  form: ['A', 'B', { s: 'A', dyn: 1.03 }],
};

// 没有风的洱海：什么都很对称。风动机想起跳，每次都跳不起来
const nowind = {
  id: 'nowind', title: '无风', bpm: 60, key: D, space: 'water',
  tracks: { glass: { inst: 'glass', vol: -11, send: 0.45 }, vb: { inst: 'vibes', vol: -8, pan: 0.2, send: 0.5 }, vb2: { inst: 'vibes', vol: -14, pan: -0.45, send: 0.6, lead: false }, pno: { inst: 'piano', vol: -8, send: 0.35 }, sub: { inst: 'drone', vol: -15, send: 0.3 } },
  sections: {
    A: { bars: 8, dyn: 0.7, chords: '1^7 | 1^7 | 3m7 | 3m7 | 1^7 | 1^7 | 4^7#11 | 4^7#11', glass: { hold: 1, n: 3 }, sub: { hold: 1, n: 1, range: [38, 50] }, vb: `0h 0e 5,e 1 2 | 2h. 0q | 0h 0e 5,e 1 2 | 2h. 0q | 0h 0e 5,e 1 2 | 3h. 0q | 0h 0e 5,e 1 2 | 1w |`, vb2: `0w | 0h 5,e 1 2q | 0w | 0h 5,e 1 2q | 0w | 0h 5,e 1 3q | 0w | 0w |` },
    B: { bars: 8, dyn: 0.68, chords: '6m9 | 6m9 | 4^7#11 | 4^7#11 | 2m9 | 2m9 | 5s4 | 5s4', glass: { hold: 1, n: 3 }, sub: { hold: 1, n: 1, range: [38, 50] }, pno: `[6,3]q 0 5h | 0w | [4,3]q 0 5h | 0w | [2,1]q 0 5h | 0h 3h | [5,2]q 0 1h | 0w |`, vb2: `0w | 0h 0q 5 | 0w | 0h 0q 5 | 0w | 0w | 0w | 0h 0q 2 |` },
  },
  form: ['A', 'B'],
};

// 一千二百年的风一起回来
const windReturn = {
  id: 'wind_return', title: '全开了', bpm: 100, key: D, space: 'valley',
  tracks: { str: { inst: 'strings', vol: -8, send: 0.4, voicing: 'pad', att: 0.15 }, hi: { inst: 'strings', vol: -11, send: 0.45, att: 0.12, oct: 1 }, dizi: { inst: 'dizi', vol: -3.5, send: 0.4 }, choir: { inst: 'choir', vol: -10, send: 0.5, voicing: 'pad', att: 0.25 }, zh: { inst: 'zheng', vol: -8, pan: 0.3, send: 0.3, voicing: 'zheng' }, bass: { inst: 'bass', vol: -4, send: 0.05 }, drums: { kit: 1, vol: -6, send: 0.3 }, vc: { inst: 'cello', vol: -6, pan: -0.2, send: 0.35, oct: -1 } },
  sections: {
    I: { bars: 2, dyn: 0.9, chords: '5s4 | 5s4', zh: `5,s 6, 1 2 3 5 6 1' 2' 3' 5' 6' 5' 3' 2' 1' | 5s 6 1' 2' 3' 5' 6' 5' 3' 2' 1' 6 5 6 1' 2' |`, str: { hold: 1 }, drums: { perc: { tanggu: 'X.......|x.x.xxxx', gong: 'x.......|........', swell: '........|x.......' } } },
    B: { bars: 8, dyn: 0.96, chords: '4^9 | 5s4/4 5/4 | 3m7 | 6m9 | 4^9 | 5s4 37 | 6m9 | 2m9 5s4', zh: { div: 4, pick: '4321432143214321' }, str: { hold: 1 }, choir: { hold: 1, n: 3 }, dizi: M.B, hi: M.B, vc: `6,h 1 | 1h 7, | 5,h 7, | 1w | 6,h 1 | 1h #5, | 6,h 1 | 4h 5 |`, bass: { bass: '1..1..1.|1..1..a.' }, drums: { perc: { tanggu: 'X..x..x.|X..x..xx', bo: 'x.......|........*3', shaker: 'xoxoxoxo' } } },
    // 她认不出人了：风还在，旋律散开
    C: { bars: 8, dyn: 0.7, chords: '6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 3m7 | 3m7', str: { hold: 1, dyn: 0.85 }, zh: { div: 4, pick: '4.3.2.1.3.2.1.2.' }, bass: { bass: '1.......' }, dizi: `0h 3e 6 1'q/ | 3'hv ~h | 0w | 0h 0e 3'e 2' 1' | 6wv | 0w | 0h 0e 7e 5 3 | 7wv |`, vc: `6,w | 1w | 1w | 3w | 4w | 2w | 7,w | ~h. 0q |`, drums: { perc: { tanggu: 'o.......' } } },
  },
  form: ['I', 'B', 'C', { s: 'B', dyn: 0.95 }, 'C'], loopFrom: 1,
};

// 雪后的早上：睡饱了。同样是那几个音，这回后面有太阳
const snowMorning = {
  id: 'snow_morning', title: '很厚的光', bpm: 66, key: 63, space: 'hall',
  tracks: { pno: { inst: 'piano', vol: -4, send: 0.36, voicing: 'keys' }, harp: { inst: 'harp', vol: -9, pan: -0.25, send: 0.35, voicing: 'keys' }, str: { inst: 'strings', vol: -11, send: 0.45, voicing: 'pad', att: 0.9 }, xiao: { inst: 'xiao', vol: -5, pan: 0.12, send: 0.45 }, cry: { inst: 'crystal', vol: -14, pan: 0.4, send: 0.6, oct: 1, lead: false }, vc: { inst: 'cello', vol: -9, pan: -0.2, send: 0.4, oct: -1 }, bass: { inst: 'bass', vol: -8, send: 0.05 } },
  sections: {
    A: { bars: 8, dyn: 0.66, chords: '1add9 | 1add9 | 4^9 | 4^9 | 1/3 | 2m9 | 4^9 | 5s4', pno: `[1,5,]q 0 3'h | 0h 0e 2'e 1'q | [4,1]q 0 6h | 0h 5e 6 1'q | [3,1]q 0 5'h | 4'q. 3'e 1'h | 3'q. 2'e 1'q 6 | 2'h. 0q |`, str: { hold: 1, dyn: 0.6 }, cry: `0w | 0h 0e 5'e 0q | 0w | 0w | 0w | 0w | 0w | 0h 0e 5'e 2'q |` },
    B: { bars: 8, dyn: 0.78, chords: '4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 5 | 1add9 | 1add9', harp: { pick: 'B.432.32' }, str: { hold: 1 }, bass: { bass: '1.......' }, xiao: `1'h. 6e 1' | 2'q. 1'e 6q 5 | 5h. 3e 5 | 6h. 5e 6 | 1'q. 2'e 3'q 1' | 2'q. 3'e 2'h | 3'wv | ~h. 0q |`, vc: `6,h 1 | 7,w | 5,h 7, | 1w | 4h 6, | 1h 7, | 1h 5, | 1h. 0q |` },
  },
  form: ['A', 'B', { s: 'A', dyn: 1.08, with: { harp: { pick: 'B...3.2.' } } }, 'B'],
};

// 阿云讲「一个认识的人」：她自己的主题，古筝说书，箫在屏风后面
const storyTale = derive('ayun', { id: 'story', title: '从前有个姑娘', bpm: 56, space: 'wood', tracks: { str: null, hum: null, dum: null, pad: { vol: -17 }, zh: { vol: -3.5, pan: -0.1 }, xiao: { vol: -7, send: 0.6 } }, form: ['I', { s: 'A', dyn: 0.92 }, { s: 'B', dyn: 0.78 }, 'O', { s: 'A2', dyn: 0.9 }, 'O'], loopFrom: 1 });
const erhaiNight = derive('erhai', { id: 'erhai_night', title: '洱海（夜）', bpm: 76, tracks: { hi: null, perc: null, lead: { inst: 'xiao', vol: -4.5 }, str: { vol: -15 }, zh: { vol: -12 } }, form: ['I', { s: 'A', dyn: 0.88 }, 'C', { s: 'B', dyn: 0.8 }, 'C'], loopFrom: 1 });
const shopNight = derive('shop', { id: 'shop_night', title: '有信慢递（炭炉边）', bpm: 98, tracks: { kal: null, pno: { vol: -5 }, gtr: { vol: -7 }, vc: { vol: -8 } }, sections: { W: { gtr: { pick: 'B...3.2.' } }, A: { gtr: { pick: 'B.......|....3.2.', dyn: 0.8 } } }, form: ['I', { s: 'W', dyn: 0.95 }, { s: 'B', dyn: 0.92 }, { s: 'A', dyn: 0.9 }], loopFrom: 1 });
const oldtownSoft = derive('oldtown', { id: 'oldtown_soft', title: '人民路（清早）', bpm: 86, tracks: { yq: null, sx: { inst: 'nylon', vol: -3, oct: -1 }, dizi: { inst: 'xiao', vol: -5 }, perc: { vol: -14 } }, form: [{ s: 'I', only: ['gtr', 'bass'] }, { s: 'C', dyn: 0.88 }, { s: 'A', dyn: 0.88 }, { s: 'B', dyn: 0.85 }], loopFrom: 1 });
const rideSoft = derive('ride', { id: 'ride_soft', title: '风火轮（慢慢开）', bpm: 98, key: 64, tracks: { gtr: null, sx: null, bass: { inst: 'bass' }, drums: { vol: -13 }, dizi: { inst: 'xiao', vol: -4.5 }, nyl: { vol: -6.5 }, har: { vol: -5.5 } }, form: ['H', { s: 'A', dyn: 0.84 }, { s: 'B', dyn: 0.78, mute: ['drums'] }, 'H'] });
const ranfangNight = derive('dye', { id: 'ranfang_night', title: '第二道茶', bpm: 70, tracks: { beat: null, zh: { vol: -5.5 }, hl: { vol: -5.5 } }, form: [{ s: 'C', dyn: 1 }, { s: 'B', dyn: 0.85 }, { s: 'A', dyn: 0.86 }] });
const xizhouNight = derive('shuanglang', { id: 'xizhou_night', title: '田埂上的月亮', bpm: 78, key: 60, tracks: { hum: null, vc: { inst: 'hulusi', oct: 0, vol: -5, pan: 0.05 }, pno: { vol: -7 }, gtr: { vol: -5 } }, form: ['A2', 'A'] });

export default [dream, gale, letterTheme, reunion, luo, luoNight, shenzhen, mainSoft, themeWalk, feast, market, inn, nowind, windReturn, snowMorning, storyTale, erhaiNight, shopNight, oldtownSoft, rideSoft, ranfangNight, xizhouNight];
