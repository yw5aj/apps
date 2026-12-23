// 地图音乐：办公室、古城、铺子、洱海、骑行、周城、苍山、雪、双廊、酒店
import { THEME as M } from './motifs.js';

// 办公室：和声永远不解决；风动机只露半句，永远跳不上去
const office = {
  id: 'office', title: '23:47', bpm: 112, key: 55, space: 'dead',
  tracks: {
    drone: { inst: 'drone', vol: -17, send: 0.2, voicing: 'low' }, blip: { inst: 'blip', vol: -12, pan: 0.25, send: 0.25, lead: false }, blip2: { inst: 'blip', vol: -17, pan: -0.45, send: 0.3, oct: 1, lead: false, layer: 2 },
    ep: { inst: 'epiano', vol: -8, pan: -0.1, send: 0.35 }, bass: { inst: 'ebass', vol: -9, layer: 2, lp: 700, send: 0 }, keys: { kit: 1, vol: -15, pan: 0.15, send: 0.18, jit: 0.02 }, heart: { kit: 1, vol: -9, send: 0, layer: 2 },
  },
  sections: {
    A: { bars: 8, dyn: 0.66, chords: '6m9 | 6m9 | 4^7#11 | 4^7#11 | 6m9 | 6m9 | 2m9 | 3m7', drone: { hold: 1, n: 2, range: [43, 58] }, blip: { mel: `6s 0 3' 0 6 2' 0 3 6 0 3' 0 5 2' 0 0 |`, loop: 1 },
      keys: { div: 4, perc: { key: 'x.o,.xo..,x.oo.,|.xo.x..,o.x.,..o|x..ox.,.....x.ox|o.x,..........X.' } }, ep: `0w | 0h 5,e 1 2q | ~h 0h | 0w | 0w | 0h 5,e 1 2q | 1h 0h | 0w |` },
    B: { bars: 8, dyn: 0.74, chords: '6m9 | 6m9 | 4^7#11 | 4^7#11 | 2m9 | 2m9 | 3m7 | 3m7', drone: { hold: 1, n: 2, range: [43, 58] }, blip: { mel: `6s 0 3' 0 6 2' 0 3 6 0 3' 0 5 2' 3' 0 |`, loop: 1 }, blip2: { mel: `0h 0s 2' 0 1' 0q | 0q 0s 3' 0 5' 0h |`, loop: 1 }, bass: { bass: '1..1..1.|1..1.1..' },
      keys: { div: 4, perc: { key: 'x.o,xxo..,x.oox,|xxo.x.o,oxx.,.xo', keyUp: '..o....o......o.' } }, heart: { div: 2, perc: { heart: 'x.....o.' } }, ep: `3'q. 2'e 0h | 0w | 3'q. 1'e 0h | 0w | 0h 5,e 1 2q | 0h 5,e 1 2q | 2q 5,e 1 2q 1 | 0w |` },
    C: { bars: 8, dyn: 0.6, chords: '4^9 | 4^9 | 3m7 | 3m7 | 2m9 | 2m9 | 3m7 | 3m7', drone: { hold: 1, n: 3, range: [43, 60] }, ep: `0h 5,e 1 2q | ~w | 0h 5,e 1 2q | ~q 1 5,h | 0h 5,e 1 3q | 2w | 0w | 0w |`, keys: { div: 4, perc: { key: 'x..,............|................|..x.o...........|................' } } },
    D: { bars: 8, dyn: 0.84, chords: '6m9 | 6m9 | 4^7#11 | 4^7#11 | 2m9 | 2m9 | 37 | 37', drone: { hold: 1, n: 2, range: [43, 58] }, blip: { mel: `6s 3' 6 3' 5 2' 5 3 6 3' 6 3' 1' 2' 3' 6 |`, loop: 1 }, blip2: { mel: `3's 0 0 3' 0 0 3' 0 0 3' 0 0 5' 0 3' 0 |`, loop: 1 }, bass: { bass: '1.111.1.|1.1.1111' },
      keys: { div: 4, perc: { key: 'xxoxxxo.oxxoxxo.|xoxxxoxx.xxoxxxX', keyUp: 'o.o.o..o..o.o.o.' } }, heart: { perc: { heart: 'x.o.x.o.' } } },
  },
  form: ['A', 'B', 'C', 'B', 'D'],
};

// 古城白天：三弦领，吉他托，笛子插嘴
const oldA = `5e 6 1' 6 5e 3 5q | 6e 1' 6 5 3ht | 2e 3 5 3 2e 1 6,q | 5,q. 6,e 2e 3 2q | 3e 5 3 2 1e 2 3q | 6q. 5e 6e 1' 6q | 5e 3 2 1 2e 3 5 3 | 5ht ~q 0q |`;
const oldtown = {
  id: 'oldtown', title: '人民路', bpm: 102, key: 67, space: 'alley', swing: 0.54,
  tracks: {
    gtr: { inst: 'nylon', vol: -6.5, pan: -0.28, send: 0.14, voicing: 'gtr' }, bass: { inst: 'bass', vol: -7, send: 0.03 }, sx: { inst: 'sanxian', vol: -3.5, pan: 0.16, send: 0.2, layer: 2 },
    dizi: { inst: 'dizi', vol: -6, pan: -0.06, send: 0.28, layer: 2 }, yq: { inst: 'yangqin', vol: -9, pan: 0.35, send: 0.25, layer: 3, voicing: 'high' }, perc: { kit: 1, vol: -9, pan: -0.1, send: 0.14, layer: 3 }, fx: { kit: 1, vol: -15, pan: 0.4, send: 0.4, layer: 3 },
  },
  sections: {
    I: { bars: 4, dyn: 0.7, chords: '1 | 6m7 | 4add9 | 5s4', gtr: { pick: 'B.31b.31|B.31b.32' }, bass: { bass: '1...5...' }, sx: `0w | 0w | 0h 0e 3 5 6 | 5ht ~q 0q |`, perc: { perc: { tap: 'o.o.o.oo' } } },
    A: { bars: 8, dyn: 0.8, chords: '1 | 6m7 | 2m7 | 5 | 1 | 4add9 | 2m7 | 5', gtr: { pick: 'B.31b.31|B.31b.32' }, bass: { bass: '1...5...|1...5.a.' }, sx: oldA, perc: { perc: { dum: 'x...o...', tap: '..o...oo', muyu: '....o...' } } },
    B: { bars: 8, dyn: 0.84, chords: '4add9 | 1 | 4add9 | 5 | 3m7 | 6m7 | 2m7 | 5', gtr: { pick: 'B.31b.31' }, bass: { bass: '1...5...|1...5.a.' }, sx: `1'q 6e 1' 2'q 1' | 0w | 1'q 6e 1' 2'q 3' | 0w | 5'e 3' 2' 3' 5'q 3' | 0w | 2'q. 1'e 6q 1' | 0w |`, dizi: `0w | 5h 0e 3 5 6 | 0w | 2'hv ~q 0q | 0w | 1'e 2' 1' 6 3'h | 0w | 5h ~q 0q |`,
      yq: { pick: '..1.2.1.', dyn: 0.7 }, perc: { perc: { dum: 'x..x..x.', tap: '..o...oo', shaker: ',o,o,o,o' } } },
    C: { bars: 8, dyn: 0.8, chords: '6m7 | 4add9 | 1/3 | 5 | 6m7 | 4add9 | 2m7 | 5s4', gtr: { pick: 'B.3.1.2.|B.31b.32' }, bass: { bass: '1.....5.|1.....a.' }, dizi: `3'q. 2'e 1'q (56)6 | 1'h. 6e 5 | 3q. 5e 6 5 3 2 | 2h. 0q | 3q. 5e 6q 1'/ | 2'q. 1'e 6h | 5e 3 2 1 2e 3 5 3 | 2h. 0q |`, yq: { pick: '1.2.3.2.|1.2.1.3.', dyn: 0.66 }, perc: { perc: { dum: 'x.....o.', tap: '....o...', shaker: ',o,o,o,o' } }, fx: { div: 1, perc: { pengling: 'o...|.*3' } } },
  },
  form: ['I', 'A', 'B', { s: 'A', with: { dizi: `0w | 0h 0q 5'e 3' | 0w | 0h 0e 5'e 3' 2' | 0w | 0h 0q 1'e 2' | 0w | 0e 2'e 3' 5' 2' 1' 5q |` } }, 'C', { s: 'B', dyn: 1.05 }, { s: 'A', dyn: 1.05, with: { yq: { pick: '1.2.1.3.', dyn: 0.7 } } }], loopFrom: 1,
};

const night = {
  id: 'oldtown_night', title: '打烊以后', bpm: 74, key: 65, space: 'alley', swing: 0.56,
  tracks: {
    gtr: { inst: 'nylon', vol: -5.5, pan: -0.22, send: 0.22, voicing: 'gtr' }, ep: { inst: 'epiano', vol: -14, pan: 0.2, send: 0.35, voicing: 'keys' }, bass: { inst: 'bass', vol: -7, send: 0.04, layer: 2 },
    lead: { inst: 'hulusi', vol: -5, pan: 0.08, send: 0.4, layer: 2 }, vb: { inst: 'vibes', vol: -11, pan: 0.32, send: 0.45, layer: 3, oct: 0 }, perc: { kit: 1, vol: -10, send: 0.2, layer: 3 },
  },
  sections: {
    I: { bars: 4, dyn: 0.62, chords: '2m9 | 59s4 | 3m7 | 6m9', gtr: { pick: 'B.3.2.1.|B.321...' }, ep: { hold: 1, n: 3 }, vb: `0w | 0h 0e 2'e 3'q | 0w | 0h 5'q 3' |` },
    A: { bars: 8, dyn: 0.7, chords: '2m9 | 59s4 | 3m7 | 6m9 | 2m9 | 59s4 5 | 4^9 | 5s4', gtr: { pick: 'B.3.2.13|B.321.2.' }, ep: { hold: 1, n: 3 }, bass: { bass: '1....15.|1.....a.' }, lead: `0e 6,e 1 2 3q. 2e/ | 2h. 1e 2 | 3e 5 3 2 5q. 3e | 6,h. 0q | 0e 6e 5 3 5q. 6e/ | 2'q. 1'e 6h | 6q 5e 3 2q 1 | 2h. 0q |`, perc: { perc: { brush: '..o...o.', tap: 'o.......' } } },
    B: { bars: 8, dyn: 0.74, chords: '4^9 | 4m6 | 3m7 | 6m9 | 2m9 | 5s4 5 | 1^9 | 1^9', gtr: { pick: 'B.3.2.13' }, ep: { hold: 1, n: 3 }, bass: { bass: '1....15.|1.....a.' }, lead: `1'h. 6e 5 | 1'q. 2'e/ 1'h | 5q. 6e 5q 3 | 3h. 0q | 6q. 1'e/ 6q 5 | 5q. 3e 2h | 3wv | ~h. 0q |`, vb: `0w | 0h 0e 4'e 2' 1' | 0w | 0h 0e 5'e 3' 1' | 0w | 0h 0q 5' | 0h 5'e 3' 2'q | 1'h 5h |`, perc: { perc: { brush: '..o...oo', tap: 'o.....,.' } } },
    G: { bars: 8, dyn: 0.7, chords: '2m9 | 59s4 | 3m7 | 6m9 | 2m9 | 59s4 5 | 4^9 | 5s4', bass: { bass: '1....15.|1.....a.' }, ep: { hold: 1, n: 3 }, gtr: [{ mel: `0q 6s 1' 2' 1' 6q. 5e | 2q 3e 5 6h | 5e 3 2 3 5q 7 | 6h. 0q | 3's 2' 1' 6 1'e 6 5q. 6e | 5q. 3e 2h | 3e 5 6 1' 2'q 1' | 2'h. 0q |` }, { pick: 'B...3...', dyn: 0.7 }], perc: { perc: { brush: '..o...o.', tap: 'o.......' } } },
  },
  form: ['I', 'A', 'B', 'G', { s: 'B', dyn: 1.04 }], loopFrom: 1,
};

// 有信慢递：座钟每秒走一下，走得略慢
const shop = {
  id: 'shop', title: '有信慢递', bpm: 116, key: 65, space: 'wood',
  tracks: {
    pno: { inst: 'piano', vol: -3.5, pan: 0.05, send: 0.22, voicing: 'keys' }, clock: { kit: 1, vol: -10, pan: -0.4, send: 0.2, jit: 0.002 }, bass: { inst: 'bass', vol: -9, send: 0.03, layer: 2 },
    vc: { inst: 'cello', vol: -9, pan: -0.2, send: 0.28, oct: -1, layer: 3 }, kal: { inst: 'kalimba', vol: -7, pan: 0.35, send: 0.3, layer: 2, voicing: 'high' }, gtr: { inst: 'nylon', vol: -7, pan: -0.28, send: 0.18, layer: 3, voicing: 'gtr' },
  },
  sections: {
    I: { bars: 4, dyn: 0.6, chords: '1add9 | 1add9 | 4^9/1 | 4^9/1', clock: { perc: { tick: 'x.......', tock: '....x...' } }, pno: { pick: 'B.3.2.3.' } },
    A: { bars: 16, dyn: 0.7, chords: '1add9 | 3m7 | 4^9 | 5s4 | 1/3 | 6m9 | 2m9 | 5s4 | 1add9 | 3m7 | 4^9 | 5/4 | 1/3 | 6m9 | 2m9 5s4 | 1', clock: { perc: { tick: 'x.......', tock: '....x...' } },
      pno: [{ mel: `5h 3q 5 | 5q. 6e 5h | 6h 1'q 6 | 5h. 0q | 3h 5q 3 | 1h. 2e 3 | 3q. 2e 1q 6, | 2h. 0q | 5h 3q 5 | 5q. 6e 5q 7 | 1'h 6q 1' | 2'h. 0q | 1'h 5q 3 | 3q. 2e 1h | 2q 3 5 2 | 1h. 0q |` }, { pick: 'B...3.2.', dyn: 0.62, range: [50, 64] }], bass: { bass: '1.......' } },
    B: { bars: 8, dyn: 0.74, chords: '4^9 | 4m6 | 3m7 | 6m9 | 2m9 | 37 | 6m9 | 5s4', clock: { perc: { tick: 'x.......', tock: '....x...' } }, vc: `0q 1'q 6 1' | 2'q. 1'e 1'h | 5h 3q 5 | 3h. 0q | 0q 1'q 6 5 | 3h #5 | 6wv | 5h. 0q |`, pno: { pick: 'B.3.2.3.', dyn: 0.8, range: [53, 68] }, gtr: { pick: 'B.......|..3.2.1.', dyn: 0.7 }, bass: { bass: '1.......' }, kal: { pick: '......1.|....2...', dyn: 0.7 } },
    // 风从门缝里进来：W 只是路过
    W: { bars: 8, dyn: 0.68, chords: '4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 | 1add9 | 1add9', clock: { perc: { tick: 'x.......', tock: '....x...' } }, pno: [{ mel: `6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h. 0q | 5q. 3e 2q 1 | 2h. 0q | 5h. 6e 5 | 3h. 0q |` }, { pick: 'B...3.2.', dyn: 0.62, range: [50, 64] }], bass: { bass: '1.......' }, kal: { pick: '1...2...|..3...2.', dyn: 0.6 } },
  },
  form: ['I', 'A', 'B', 'W', { s: 'A', with: { kal: { pick: '......1.|..2.....', dyn: 0.6 } } }], loopFrom: 1,
};

// 洱海：6/8，竖琴是浪，笛子是远处
const erhai = {
  id: 'erhai', title: '洱海', bpm: 100, meter: 3, key: 67, space: 'valley',
  tracks: {
    harp: { inst: 'harp', vol: -6, pan: -0.18, send: 0.28, voicing: 'keys' }, pad: { inst: 'pad', vol: -14, send: 0.4 }, lead: { inst: 'dizi', vol: -4.5, pan: 0.08, send: 0.38, layer: 2 },
    str: { inst: 'strings', vol: -12, send: 0.4, layer: 3, voicing: 'pad' }, hi: { inst: 'strings', vol: -15, send: 0.45, layer: 3, att: 0.25 }, bass: { inst: 'bass', vol: -7, send: 0.04, layer: 2 }, zh: { inst: 'zheng', vol: -9, pan: 0.3, send: 0.32, layer: 3 }, perc: { kit: 1, vol: -11, send: 0.25, layer: 3 }, fx: { kit: 1, vol: -14, pan: 0.35, send: 0.5 },
  },
  sections: {
    I: { bars: 8, dyn: 0.66, chords: '1add9 | 1add9 | 4^9 | 4^9 | 1add9 | 1add9 | 4^9 | 5s4', harp: { pick: 'B43212' }, pad: { hold: 1, n: 3 }, fx: { div: 1, perc: { chimes: 'o..|.*7' } }, lead: `0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0q. 5,e 1 2 |` },
    A: { bars: 16, dyn: 0.76, chords: '4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 | 1add9 | 1add9 | 4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 | 1add9 | 1add9', harp: { pick: 'B43212|B43123' }, pad: { hold: 1, n: 3 }, bass: { bass: '1.....|1...5.' },
      lead: `6h 5e 3 | 2q. 5,e 1 2 | 3h 2e 1 | 6,q. 6,e 1 2 | 5q. 3e 2 1 | 2h 3e 5 V | 5h. | 0q. 5,e 1 2 | 6h 1'e/ 6 | 5q. 5e 6 1' | 2'q. 1'e 6 5 | 6h 5e 6 V | 1'q. 6e 5 3 | 5q. 3e 2 1 | 3h. | ~q 0h |` },
    B: { bars: 16, dyn: 0.88, chords: '4^9 | 4^9 | 5/4 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 | 4^9 | 4^9 | 5/4 | 37 | 6m9 | 6m9/5 | 4^9 | 5s4', harp: { pick: 'B43212|B43123' }, str: { hold: 1 }, bass: { bass: '1.....|1...5.' },
      lead: `3'h 2'e 1' | 6h. | 2'h 1'e 6 | 5h. V | 5q. 6e 1' 2'/ | 3'h 2'e 1' | 6q. 5e 3 5 | 2h. V | 3'h 5'e/ 3' | 1'h 6q | 2'q. 3'e 2' 1' | 3'h. | 1'q. 2'e 1' 6 | 5h 6q | 6q. 5e 3 5 | 2h. |`, hi: `1'h. | ~h. | 7h. | ~h. | 5h. | 1'h. | 1'h. | 1'h. | 6'h. | 5'h. | 5'h. | #5'h. | 3'h. | 3'h. | 3'h. | 2'h. |`,
      zh: `0h. | 0e 3e 5 6 1' 2' | 0h. | 0e 2e 5 6 1' 2' | 0h. | 0h. | 0h. | 5s 6 1' 2' 3' 5' 6' 5' 3' 2' 1' 6 | 0h. | 0e 3e 5 6 1' 3' | 0h. | 0h. | 0h. | 0h. | 0h. | 0e 5e 6 1' 2' 5' |`, perc: { perc: { dum: 'x.....|x...o.', shaker: 'o,,o,,' } } },
    C: { bars: 8, dyn: 0.66, chords: '6m9 | 4^9 | 1/3 | 5s4 | 6m9 | 4^9 | 2m9 | 5s4', harp: { pick: 'B.3.1.' }, pad: { hold: 1, n: 3 }, zh: `3'hv 2'q | 1'q. 6e 5q | 3q. 5e 6q | 2h. | 3qv 5 6 | 1'h/ 6q | 5q. 3e 2 1 | 2q. 5,e 1 2 |` },
  },
  form: ['I', 'A', 'B', 'C', { s: 'A', dyn: 1.08, with: { str: { hold: 1, dyn: 0.7 }, zh: `0h. | 0e 5e 6 1' 2'q | 0h. | 0h. | 0h. | 0h. | 0e 1'e 2' 3' 5'q |` } }], loopFrom: 1,
};

// 骑行：风火轮。W 被骑成了连滚带跑的节奏
const rideA = `5,e 1 2 3 ~q 5e 3 | 2q. 3e 2q 5, | 6,e 1 2 3 ~q 5e 6 | 5q. 3e 1h V | 5,e 1 2 3 ~q 5e 6 | 5q. 3e 2h V | 6q 6e 5 6q 1'/ | 2'h ~q 0q |`;
const ride = {
  id: 'ride', title: '风火轮', bpm: 128, key: 69, space: 'room',
  tracks: {
    gtr: { inst: 'steel', vol: -7.5, pan: -0.3, send: 0.1, voicing: 'gtr' }, nyl: { inst: 'nylon', vol: -10, pan: 0.32, send: 0.14, voicing: 'gtr' }, bass: { inst: 'ebass', vol: -6.5, send: 0.02 }, dizi: { inst: 'dizi', vol: -4.5, pan: 0.06, send: 0.26 },
    sx: { inst: 'sanxian', vol: -4.5, pan: 0.15, send: 0.16, oct: -1 }, har: { inst: 'harmonica', vol: -7, pan: -0.15, send: 0.22 }, str: { inst: 'strings', vol: -14, send: 0.35, voicing: 'pad' }, drums: { kit: 1, vol: -9.5, send: 0.08 }, fx: { kit: 1, vol: -15, pan: 0.3, send: 0.35 },
  },
  sections: {
    I: { bars: 4, dyn: 0.78, chords: '1 | 5/7 | 6m7 | 4add9', gtr: { pick: 'D.duU.du' }, drums: { perc: { shaker: 'xoxoxoxo', clap: '....|....|..x...x.|..x...xx' } }, fx: { perc: { ling: '....x.x.|........*3' } } },
    A: { bars: 8, dyn: 0.84, chords: '1 | 5/7 | 6m7 | 4add9 | 1 | 5/7 | 4add9 | 5s4', gtr: { pick: 'D.duU.du' }, nyl: { pick: 'B.31.231' }, bass: { bass: '1..1..5.|1..1..a.' }, dizi: rideA, drums: { perc: { kick: 'X...x...', clap: '..x...x.', shaker: 'xoxoxoxo', dum: '...o..o.' }, fill: { kick: 'X...x...', dum: '...oxxxx' } } },
    B: { bars: 8, dyn: 0.92, chords: '4add9 | 5 | 3m7 | 6m7 | 4add9 | 5 | 1 | 1/7', gtr: { pick: 'D.uUd.uU' }, nyl: { pick: 'B.31.231' }, str: { hold: 1 }, bass: { bass: '1..1.11.|1..1.1a.' }, dizi: `1'q. 2'e 1'q 6 | 5q. 6e 5q 2 | 5q. 6e 5e 3 2 3 | 6,h. 0q | 1'q. 2'e 3'q 1' | 2'q. 1'e 2'q 5'/ | 3'hv ~h | ~h 0h |`, har: `0w | 0w | 0w | 0q 6e 1' 2'q 3' | 0w | 0w | 0e 5'e 3' 2' 1'q 5 | 0e 5e 6 1' 2'h |`, drums: { perc: { kick: 'X..x..x.', snare: '..o...o.', shaker: 'xoxoxoxo', tamb: '....o...' }, fill: { kick: 'X..x..x.', tone: '..xxx.xx', snare: '......xx' } } },
    C: { bars: 8, dyn: 0.86, chords: '1 | 1 | 4add9 | 4add9 | 6m7 | 5 | 4add9 | 5s4', gtr: { pick: 'D..uD.d.' }, bass: { bass: '1.5.1.5.|1.5.1.a.' }, sx: `1's 6 5 6 1'e 1' 2's 1' 6 1' 5q | 3s 5 6 5 3e 2 1s 2 3 5 3q | 6s 5 6 1' 6e 1' 2's 1' 6 5 6q | 1's 6 5 3 5e 6 1h | 3's 2' 1' 2' 3'e 3' 5's 3' 2' 1' 3'q | 2's 1' 6 1' 2'e 2' 5s 6 1' 2' 5q | 6s 1' 6 5 3e 5 6s 5 6 1' 2'q | 2'ht ~q 0q |`, drums: { perc: { kick: 'X...x...', clap: '..x...x.', muyu: 'o.oo.oo.', shaker: 'xoxoxoxo' } } },
    H: { bars: 8, dyn: 0.7, chords: '4^9 | 3m7 | 2m7 | 5s4 | 4^9 | 3m7 | 2m7 | 5s4', nyl: { pick: 'B.321.32' }, str: { hold: 1, dyn: 0.9 }, har: `6h. 5e 3 | 2q 3 5h | 5q. 3e 2q 1 | 2h. 0q | 6h. 5e 6 | 7q 5 2'h | 1'q. 6e 5q 6 | 2'h. 0q |`, bass: { bass: '1.......' }, drums: { perc: { shaker: 'o,o,o,o,', tap: '......o.' }, fill: { dum: 'x.x.xxxx', shaker: 'xxxxxxxx' } } },
  },
  form: ['I', 'A', 'B', 'C', 'H', { s: 'A', key: 0 }, 'B', { s: 'A', key: 2, with: { har: `0w | 0h 0q 5'e 3' | 0w | 0h 0e 3'e 2' 1' | 0w | 0h 0e 5'e 3' 2' | 0w | 0w |` } }, { s: 'B', key: 2 }], loopFrom: 1,
};

// 周城染坊：捶布的节奏 + 古筝 + 葫芦丝
const dye = {
  id: 'dye', title: '一千种蓝', bpm: 86, key: 60, space: 'wood',
  tracks: {
    zh: { inst: 'zheng', vol: -1.5, pan: 0.14, send: 0.28, oct: 0 }, gtr: { inst: 'nylon', vol: -8, pan: -0.26, send: 0.18, voicing: 'gtr' }, hl: { inst: 'hulusi', vol: -4.5, pan: -0.05, send: 0.34, oct: 1, layer: 2 }, bass: { inst: 'bass', vol: -7, send: 0.03, layer: 2 }, pad: { inst: 'pad', vol: -16, send: 0.4 }, str: { inst: 'strings', vol: -14, send: 0.4, voicing: 'pad', layer: 3 },
    beat: { kit: 1, vol: -7, pan: -0.15, send: 0.22, layer: 2 }, drip: { inst: 'kalimba', vol: -10, pan: 0.4, send: 0.45, oct: 1, lead: false, layer: 3 },
  },
  sections: {
    A: { bars: 8, dyn: 0.76, chords: '6m9 | 4^9 | 1add9 | 5s4 | 6m9 | 4^9 | 2m9 | 6m9', gtr: { pick: 'B..31.2.|B..31.b.' }, pad: { hold: 1, n: 3 }, bass: { bass: '1..5....|1..5..a.' }, zh: `3'q. 2'e 1'q 6 | 1'e/ 6 5 3 5hv | 3q. 5e 6e 5 3 2 | 2hv ~q 0q | 3q. 5e 6q 1'/ | 6e 1' 6 5 3hv | 2e 3 5 3 2q 1 | 6,h. 0q |`, beat: { perc: { dum: 'x..o....', muyu: '....x.o.', tap: '..o....o' } }, drip: { mel: `0h 0e 3'e 0q | 0w | 0q 0e 5'e 0h | 0h. 0e 6'e |`, loop: 1 } },
    B: { bars: 8, dyn: 0.82, chords: '2m9 | 5s4 | 1/3 | 6m9 | 4^9 | 3m7 | 2m9 | 5s4', gtr: { pick: 'B.3.1.2.|B..31.b.' }, pad: { hold: 1, n: 3 }, str: { hold: 1, dyn: 0.7 }, bass: { bass: '1..5....|1..5..a.' }, hl: `6q. 5e 6q 1'/ | 2'h. 1'e 6 | 5q. 3e 5h | 3hv ~q 0q | 6e 1' 2' 1' 6q 5 | 5q. 6e 5e 3 2q | 3e 2 1 2 6,q 1 | 2hv ~q 0q |`, zh: `0w | 0h 0s 5s 6 1' 2' 3' 5' 6' | 0w | 0h 0e 3'e 2' 1' | 0w | 0w | 0w | 0q 2'e 1' 6 5 3 2 |`, beat: { perc: { dum: 'x..o..o.', muyu: '....x.o.', shaker: ',o,o,o,o' } } },
    C: { bars: 8, dyn: 0.68, chords: '4^9 | 4m6 | 1/3 | 6m9 | 2m9 | 37 | 6m9 | 5s4', gtr: { pick: 'B.321.32' }, pad: { hold: 1, n: 3 }, zh: `1'hv 6q 5 | 1'q. 2'e/ 1'h | 5hv 3q 5 | 6h. 0q | 6q. 1'e 6q 5 | 3h #5 | 6hv ~h | 5h. 0q |`, drip: { mel: `0e 5'e 0q 0h | 0h 0e 1'e 0q | 0q 3'e 0e 0h | 0w |`, loop: 1 } },
  },
  form: ['A', 'B', { s: 'A', with: { hl: `0w | 0h 0e 5e 3 2 | 0w | 0h 0e 1e 2 3 | 0w | 0w | 0w | 0h 3e 2 1q |` } }, 'C', 'B'],
};

// 苍山：一句话说完，等山回
const cangshan = {
  id: 'cangshan', title: '玉局峰', bpm: 58, key: 57, space: 'valley',
  tracks: { glass: { inst: 'glass', vol: -10, send: 0.4 }, pad: { inst: 'pad', vol: -16, send: 0.4, layer: 2 }, xiao: { inst: 'xiao', vol: -4, pan: 0.05, send: 0.55, oct: 1, layer: 2 }, harp: { inst: 'harp', vol: -6, pan: -0.25, send: 0.45, voicing: 'keys', jit: 0.03 }, cry: { inst: 'crystal', vol: -11, pan: 0.35, send: 0.6, oct: 1, lead: false, jit: 0.05 }, bowl: { kit: 1, vol: -9, send: 0.5 }, vc: { inst: 'cello', vol: -12, pan: -0.3, send: 0.45, layer: 3, oct: 0 } },
  sections: {
    A: { bars: 8, dyn: 0.7, chords: '4^9 | 4^9 | 5/4 | 5/4 | 3m7 | 3m7 | 6m9 | 6m9', glass: { hold: 1, n: 3 }, harp: { pick: 'B...3.2.|....1...' }, xiao: `0h 5,q 1e 2 | 6wv/ | 5h. 3e 5 | 2w | 0h 3q 2e 1 | 5,w | 0h 6,q 1e 2 | 3wv |`, cry: `0w | 0h 0e 3'e 0q | 0w | 0q 0e 2'e 0q 5' | 0w | 0h 5'q 0q | 0w | 0h 0e 1'e 3'q |`, bowl: { div: 1, perc: { pengling: 'o...|.*7' } } },
    B: { bars: 8, dyn: 0.74, chords: '4^9 | 4^9 | 2m9 | 2m9 | b7^9 | b7^9 | 5s4 | 5s4', glass: { hold: 1, n: 3 }, pad: { hold: 1, n: 3 }, harp: { pick: 'B...3.2.|..1.2...' }, xiao: `0h 1'q 2'e 3' | 3'hv ~q 2'e 1' | 6wv | 0h 6q 5e 3 | 2'hv 1'q 2' | 6w | 0q 5 6 1' | 2'wv |`, vc: `1w | ~h 3h | 4w | ~w | 2w | ~w | 1w | 5,h. 0q |`, cry: `0w | 0w | 0h 0e 5'e 0q | 0w | 0q 6'q 0h | 0w | 0h 0e 5'e 2'q | 0w |` },
    C: { bars: 8, dyn: 0.6, chords: '4^9 | 1/3 | 2m9 | 6m9 | 4^9 | 1/3 | 4^9 | 5s4', glass: { hold: 1, n: 3 }, harp: [{ mel: `0h 5e 1' 2'q | 5'w | 0h 6e 2' 3'q | 3'w | 0h 5e 1' 2'q | 5'h 3'q 5 | 1'w | 2'w |` }, { pick: 'B.......', dyn: 0.8 }], bowl: { div: 1, perc: { pengling: '....|....|....|o...' } } },
  },
  form: ['A', 'B', 'C'],
};

// 雪：能不弹就不弹
const snow = {
  id: 'snow', title: '睡了十一个小时', bpm: 50, key: 63, space: 'hall',
  tracks: { pno: { inst: 'piano', vol: -4, send: 0.42, jit: 0.04, voicing: 'keys' }, glass: { inst: 'glass', vol: -15, send: 0.5 }, cry: { inst: 'crystal', vol: -14, pan: 0.4, send: 0.6, oct: 1, lead: false, jit: 0.06 }, hum: { inst: 'hum', vol: -14, pan: -0.15, send: 0.6, layer: 2 } },
  sections: {
    A: { bars: 10, dyn: 0.56, chords: '1add9 | 1add9 | 4^9 | 4^9 | 1add9 | 1add9 | 6m9 | 6m9 | 2m9 | 5s4', glass: { hold: 1, n: 3 }, pno: `[1,5,]q 0 3'h | 0w | [4,1]q 0 0e 5e 6q | 0w | [1,5,]q 0 5h | 0h 3q 2 | [6,,3,]q 0 1h | 0w | [2,6,]q 0 3q. 2e | 2w |`, cry: `0w | 0h 0e 5'e 0q | 0w | 0q 3'q 0h | 0w | 0w | 0w | 0h 0e 3'e 0q | 0w | 0h 5'h |` },
    B: { bars: 10, dyn: 0.6, chords: '4^9 | 3m7 | 6m9 | 6m9 | 4^9 | 4m6 | 1/3 | 1/3 | 2m9 | 5s4', glass: { hold: 1, n: 3 }, pno: `[4,1]q 0 0e 5e 1' 2' | 5'h. 0q | [6,,3,]q 0 3'h | 0w | [4,1]q 0 6q. 5e | b6h. 0q | [3,1]q 0 5h | 0w | [2,6,]q 0 0e 1e 2 3 | 2w |`, hum: `0w | 0w | 0w | 0w | 1'w | ~h 2'q 1' | 5w | ~h. 0q | 0w | 0w |`, cry: `0w | 0w | 0w | 0h 0e 2'e 5'q | 0w | 0w | 0w | 0h 3'q 0q | 0w | 0w |` },
  },
  form: ['A', 'B'],
};

// 双廊夜月：三拍子，惦记一个人
const shuang = {
  id: 'shuanglang', title: '海东的月亮', bpm: 88, meter: 3, key: 63, space: 'hall',
  tracks: { pno: { inst: 'piano', vol: -3, pan: 0.1, send: 0.3, voicing: 'keys' }, gtr: { inst: 'nylon', vol: -8, pan: -0.28, send: 0.22, voicing: 'gtr' }, bass: { inst: 'bass', vol: -8, send: 0.04, layer: 2 }, vc: { inst: 'cello', vol: -6, pan: -0.12, send: 0.36, oct: -1, layer: 2 }, hum: { inst: 'hum', vol: -8, pan: 0.05, send: 0.5, layer: 3 }, str: { inst: 'strings', vol: -13, send: 0.42, voicing: 'pad', layer: 3 }, vb: { inst: 'vibes', vol: -11, pan: 0.36, send: 0.5, layer: 2 }, glass: { inst: 'glass', vol: -15, send: 0.5 } },
  sections: {
    A: { bars: 16, dyn: 0.72, chords: '1^9 | 1^9 | 3m7 | 3m7 | 4^9 | 4m6 | 1/3 | 6m9 | 2m9 | 57s4 | 3m7 | 6m9 | 2m9 | 4m6 | 5s4 | 5s4', pno: `0q 5 1' | 3'h 2'q | 2'q. 1'e 7q | 5h. | 6q 1' 3' | 2'h 1'q | 5h. | 0q 6 1' | 3'q. 2'e 1'q | 2'h 1'q | 5'q. 3'e 2'q | 1'h. | 6q. 1'e 2'q | b6q 1' 2' | 5h. | 0h. |`, gtr: { pick: 'B.3.2.|B.2.1.' }, bass: { bass: '1.....' }, glass: { hold: 1, n: 3 }, vb: `0h. | 0h. | 0h. | 0q 5'q 2' | 0h. | 0h. | 0q 3'q 5' | 0h. | 0h. | 0h. | 0h. | 0q 5'q 3' | 0h. | 0h. | 0q 2'q 5' | 0q 1' 2' |` },
    A2: { bars: 16, dyn: 0.8, chords: '1^9 | 1^9 | 3m7 | 3m7 | 4^9 | 4m6 | 1/3 | 6m9 | 2m9 | 57s4 | 37 | 6m9 | 2m9 | 5s4 | 1add9 | 1add9', vc: `0q 5 1' | 3'h 2'q | 2'q. 1'e 7q | 5h. | 6q 1' 3'/ | 2'h 1'q | 5h. | 0q 6 1' | 3'q. 2'e 1'q | 2'h 1'q | 3'q. 2'e 7q | 1'h. | 6q. 1'e 2'q | 2'q. 1'e 2'q | 3'h.v | ~h 0q |`, pno: { pick: 'B.4.3.|..2.1.', dyn: 0.7 }, gtr: { pick: 'B.3.2.' }, bass: { bass: '1.....|1...5.' }, str: { hold: 1, dyn: 0.8 } },
    B: { bars: 16, dyn: 0.84, chords: '6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 5s4 | 5s4 | 6m9 | 6m9 | 4^9 | 4m6 | 1/3 | 2m9 | 5s4 | 5', hum: `3'h. | ~q 2'e 1' 6q | 5h. | ~h 6q | 1'h. | ~q 6e 5 3q | 2h. | ~h 0q | 3'h. | ~q 5'e 3' 2'q | 1'h.v | 2'h 1'q | 5h 3q | 5q. 6e 1'q | 2'h. | ~h 0q |`, pno: { pick: 'B43212|.43212', dyn: 0.62 }, gtr: { pick: 'B.3.2.' }, bass: { bass: '1.....|1...5.' }, str: { hold: 1 }, vc: `1h. | ~h. | 1h. | 3h. | 4h. | ~h. | 1h. | 5,h. | 1h. | 3h. | 1h. | b6,h. | 5,h. | 4h. | 1h. | 7,h 0q |` },
  },
  form: ['A', 'A2', 'B'],
};

// 静音酒店：电梯音乐。每一遍都更不对劲一点
const hotA = `5q. 3'e 2' 1' ~q | 6h. 0q | 6q. 1'e 3' 2' ~q | 5h. 0q | 7q. 2'e 5' 3' ~q | #1'h. 0q | 1'q. 6e 4 6 ~q | 5q b6e 5 4h |`;
const hotel = {
  id: 'hotel', title: '满意度 98.6%', bpm: 100, key: 60, space: 'room', swing: 0.5, fx: { wow: [[0.21, 0.0016], [0.063, 0.003]], band: [['highpass', 170, 0.7], ['lowpass', 4600, 0.6]] },
  tracks: { vb: { inst: 'vibes', vol: -5, pan: 0.12, send: 0.35 }, ep: { inst: 'epiano', vol: -10, pan: -0.2, send: 0.25, voicing: 'keys' }, bass: { inst: 'bass', vol: -6, send: 0.05 }, perc: { kit: 1, vol: -11, pan: 0.2, send: 0.15 }, glass: { inst: 'glass', vol: -15, send: 0.6 }, hum: { inst: 'hum', vol: -15, pan: -0.4, send: 0.7, oct: 1 } },
  sections: {
    A: { bars: 8, dyn: 0.7, chords: '1^9 | 6m7 | 2m9 | 59s4 | 3m7 | 67 | 2m9 | 57b9', vb: hotA, ep: { pick: 'C..C..C.|..C..C..' }, bass: { bass: '1..51..5|1..51..a' }, perc: { perc: { brush: 'o,o,o,o,', tangguRim: '..,..,..|.,..,...' } } },
    // 旋律开始漏音，拍子还在微笑
    A2: { bars: 8, dyn: 0.64, chords: '1^9 | 6m7 | 2m9 | 59s4 | 3m7 | 67 | 2m9 | 57b9', vb: `5q. 3'e 0h | 6h. 0q | 0q. 1'e 3' 0e 0q | 5h. 0q | 7q. 0e 5' 3' ~q | 0w | 1'q. 0e 4 0e 0q | 0w |`, ep: { pick: 'C.....C.|..C.....' }, bass: { bass: '1...1...' }, perc: { perc: { brush: 'o,o,o,o,' } }, glass: { hold: 1, n: 3, dyn: 0.6 } },
    // 突然什么都没有：地毯、冷气，和一声很远的哼唱（风动机）
    S: { bars: 6, dyn: 0.6, chords: '1^7#11 | 1^7#11 | b7^7#11 | b7^7#11 | 1^7#11 | 57b9', glass: { hold: 1, n: 3 }, hum: `0w | 0h 5,e 1 2q | ~h 0h | 0w | 0h 5,e 1 2q | 0w |`, vb: `0w | 0w | 0w | 0h 0e 6e 0q | 0w | 0w |`, perc: { perc: { tick: ',.......|....,...' } } },
    A3: { bars: 8, dyn: 0.7, chords: '1^9 | 6m7 | 2m9 | 59s4 | 3m7 | 67 | 2m9 | 57b9', vb: hotA, ep: { pick: 'C..C..C.|..C..C..' }, bass: { bass: '1..51..5' }, glass: { hold: 1, n: 3, dyn: 0.7 }, perc: { perc: { brush: 'o,o,o,o,', tangguRim: '..,..,..' } } },
  },
  form: ['A', 'A2', 'S', { s: 'A3', key: -1, bpm: 94 }, { s: 'S', key: -1 }],
};

export default [office, oldtown, night, shop, erhai, ride, dye, cangshan, snow, shuang, hotel];
