// 人物与剧情：阿云、小满、难过、柔软、海底路、阿坤的歌、短句
import { THEME as M } from './motifs.js';

// 阿云：风动机的羽调影子（3 6 1' | 5' — 3' 2' | 1'）。同样的轮廓，更老、更远
const ayun = {
  id: 'ayun', title: '玉局峰上的人', bpm: 62, key: 62, space: 'valley',
  tracks: { xiao: { inst: 'xiao', vol: -2.5, pan: 0.04, send: 0.45 }, zh: { inst: 'zheng', vol: -4, pan: -0.25, send: 0.35, voicing: 'zheng' }, pad: { inst: 'pad', vol: -13, send: 0.4 }, bowl: { inst: 'bowl', vol: -9, pan: 0.2, send: 0.4, lead: false }, vc: { inst: 'cello', vol: -9, pan: -0.2, send: 0.4, oct: -1, layer: 2 }, str: { inst: 'strings', vol: -13, send: 0.45, voicing: 'pad', layer: 2 }, hum: { inst: 'hum', vol: -11, send: 0.55, layer: 3 }, dum: { kit: 1, vol: -11, send: 0.35, layer: 2 } },
  sections: {
    I: { bars: 2, dyn: 0.66, chords: '6m9 | 6m9', pad: { hold: 1, n: 3 }, bowl: `6,w | 0w |`, zh: `0e 6,e 1 2 3h | 0w |`, xiao: `0w | 0h 0e 3e 6 1'/ |` },
    A: { bars: 8, dyn: 0.76, chords: '4^9 | 6m9 | 2m9 | 3m7 | 4^9 | 5s4 | 6m9 | 6m9', pad: { hold: 1, n: 3 }, zh: { pick: 'B...3.2.|B...1.2.' }, bowl: `0w | 0w | 0w | 0w | 0w | 0w | 6,w | 0w |`, xiao: `(3')5'hv ~q 3'e 2' | 1'h 0e 3e 6 1'/ | 2'hv ~q 1'e 6 | 5h. 3e 5 | (5)6q. 1'e 6q 5 | 5q. 3e 2h | 3wv | 0h 0e 3e 6 1'/ |` },
    A2: { bars: 8, dyn: 0.82, chords: '4^9 | 6m9 | 2m9 | 3m7 | 4^9 | 5s4 | 6m9 | 6m9', pad: { hold: 1, n: 3 }, str: { hold: 1, dyn: 0.7 }, zh: { pick: 'B.4.3.2.|B.4.3.1.' }, xiao: `(3'5')6'hv ~q 5'e 3' | 1'h 0e 3e 6 1'/ | 2'q. 3'e/ 2'q 1'e 6 | 7h. 5e 7 | 1'q. 2'e 1'q 6 | 5q. 6e/ 2h | 3hv ~q 5e 3 | 6h. 0q |`, vc: `1w | 3w | 4w | 5h 7, | 1w | 1h 2 | 1w | 6,h. 0q |`, dum: { perc: { dum: 'x.......', tap: '......o.' } } },
    B: { bars: 8, dyn: 0.88, chords: '6m9 | 5/7 | 4^9 | 1/3 | 2m9 | 37s4 37 | 6m9 | 6m9', str: { hold: 1 }, pad: { hold: 1, n: 3 }, zh: { pick: 'B4321234|B432.32.' }, xiao: `3'h 5'q 6'/ | 5'q. 3'e 2'h | 1'q. 2'e 3'q 1' | 5hv ~q 0q | 6q 1'e 2' 3'q 2'e 1' | 3'h 7 | 6wv | ~h. 0q |`, hum: `3'w | 2'w | 1'w | 5h. 0q | 4'h 6 | 3'h 7 | 1'w | ~h. 0q |`, vc: `6,w | 7,w | 1w | 3w | 4h 2 | 3w | 1w | 6,h. 0q |`, dum: { perc: { dum: 'x.....o.', tap: '...o....', tanggu: 'o.......|........' } } },
    O: { bars: 4, dyn: 0.62, chords: '4^9 | 5s4 | 6m9 | 6m9', pad: { hold: 1, n: 3 }, zh: { pick: 'B...3...' }, xiao: `6q. 1'e 6q 5 | 2h. 0q | 0w | 0h 0e 3e 6 1'/ |`, bowl: `0w | 0w | 6,w | 0w |` },
  },
  form: ['I', 'A', 'A2', 'B', 'O'], loopFrom: 1,
};

// 小满：嘴快、会算账，句句都收在主音上——这姑娘说话有句号
const xmA = `1'e 1's 6 5e 6 1'q 5 | 6e 6s 5 3e 5 6h | 5e 5s 3 2e 3 5q 1' | 2'e 2's 1' 6e 1' 2'h | 3'e 3's 2' 1'e 2' 3'q 1' | 6e 1's 6 5e 3 6h | 2e 3 5 6 5q 2 | 1h. 0q |`;
const xiaoman = {
  id: 'xiaoman', title: '小满', bpm: 116, key: 67, space: 'wood', swing: 0.53,
  tracks: { sx: { inst: 'sanxian', vol: -3, pan: 0.12, send: 0.18, oct: 0 }, kal: { inst: 'kalimba', vol: -5, pan: -0.35, send: 0.25, voicing: 'high' }, gtr: { inst: 'nylon', vol: -8, pan: -0.22, send: 0.14, voicing: 'gtr' }, bass: { inst: 'bass', vol: -6.5, send: 0.03 }, hl: { inst: 'hulusi', vol: -5, pan: 0, send: 0.32 }, perc: { kit: 1, vol: -8, send: 0.12, layer: 2 }, str: { inst: 'strings', vol: -14, send: 0.35, voicing: 'pad', layer: 2 } },
  sections: {
    A: { bars: 8, dyn: 0.82, chords: '1 | 4 | 1 | 5 | 1 | 6m7 | 2m7 5 | 1', sx: xmA, gtr: { pick: 'B.3.b.3.|B.31b.31' }, bass: { bass: '1...5...|1...5.a.' }, perc: { perc: { clap: '..x...x.', dum: 'x...o...', tap: '...o.o.o' } } },
    B: { bars: 8, dyn: 0.76, chords: '6m7 | 3m7 | 4^9 | 1/3 | 2m7 | 6m7 | 4^9 | 5s4', gtr: { pick: 'B.321.32' }, bass: { bass: '1.....5.|1.....a.' }, str: { hold: 1, dyn: 0.8 }, hl: `3q. 2e 3q 5/ | 5q. 3e 2h | 1e 2 3 5 6q 5 | 3hv ~q 0q | 2e 3 5 6 1'q 6 | 3'q./ 2'e 1'h | 6e 1' 2' 1' 6q 5 | 2'hv ~q 0q |`, kal: { pick: '..1.....|....2.1.', dyn: 0.7 }, perc: { perc: { shaker: 'o,o,o,o,', tap: '....o...' } } },
    C: { bars: 8, dyn: 0.84, chords: '4 | 4 | 1 | 1 | 2m7 | 5 | 1 | 1', kal: `1'e 6 0e 1' 6 5 6q | 0w | 5e 3 0e 5 3 2 3q | 0w | 6e 5 0e 6 5 3 2q | 0w | 1'e 1's 6 5e 6 1'q 5 | 0w |`, sx: `0w | 1'e 6 0e 1' 6 5 6q | 0w | 5e 3 0e 5 3 2 5q | 0w | 2'e 1' 0e 6 5 6 2'q | 0w | 0q 5s 6 1' 2' 3'q 1' |`, gtr: { pick: 'x.x.x.x.' }, bass: { bass: '1.0.5.0.' }, perc: { perc: { muyu: 'x.o.x.oo', muyuHi: '..o...o.', clap: '....|......x.' } } },
  },
  form: ['A', 'B', 'A', 'C', { s: 'B', dyn: 1.08 }, { s: 'A', key: 0, dyn: 1.06, with: { kal: { pick: '..1.2.1.', dyn: 0.7 } } }],
};

const sad = {
  id: 'sad', title: '最优解', bpm: 60, key: 60, space: 'hall',
  tracks: { pno: { inst: 'piano', vol: 0, send: 0.35, jit: 0.025, voicing: 'keys' }, vc: { inst: 'cello', vol: -4.5, pan: -0.12, send: 0.36, oct: 0, layer: 2 }, str: { inst: 'strings', vol: -14, send: 0.45, voicing: 'pad', layer: 2 }, glass: { inst: 'glass', vol: -16, send: 0.5 } },
  sections: {
    A: { bars: 8, dyn: 0.62, chords: '6m9 | 4^9 | 1/3 | 5/7 | 6m9 | 2m9 | 4m6 | 5s4', glass: { hold: 1, n: 3 }, pno: [{ mel: `0e 3e 6 1' 3'h | 3'q. 1'e 5'h | 5'q. 3'e 1'h | 2'h. 0q | 0e 3e 6 1' 3'h | 4'q. 3'e 1'h | b6'q. 5'e 1'h | 2'h. 0q |` }, { pick: 'B...3...|B...4.3.', dyn: 0.75, range: [50, 64] }] },
    B: { bars: 8, dyn: 0.74, chords: '6m9 | 4^9 | 1/3 | 5/7 | 6m9 | 2m9 | 37s4 37 | 6m9', str: { hold: 1, dyn: 0.7 }, vc: `3h. 2e 1 | 5h/ 3q 1 | 5,h. 1e 3 | 2hv ~q 0q | 1h. 6,e 1 | 4h/ 3q 1 | 7,h #5, | 6,hv ~q 0q |`, pno: { pick: 'B.4.3.2.', dyn: 0.75, range: [52, 67] } },
    C: { bars: 8, dyn: 0.82, chords: '4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 4m6 | 1/3 | 5s4', str: { hold: 1 }, vc: `6h/ 5q 3 | 2h. 1e 2 | 3h. 5e/ 3 | 6,hv ~q 0q | 6h/ 5q 4 | b6h. 5e 4 | 5hv 3 | 2hv ~q 0q |`, pno: [{ pick: 'B.4.3.2.', dyn: 0.7, range: [52, 67] }] },
  },
  form: ['A', 'B', 'C', { s: 'A', dyn: 0.95 }],
};

const tender = {
  id: 'tender', title: '你走那天的蓝', bpm: 80, meter: 3, key: 64, space: 'wood',
  tracks: { gtr: { inst: 'nylon', vol: -4.5, pan: -0.15, send: 0.24, voicing: 'gtr' }, pno: { inst: 'piano', vol: -5.5, pan: 0.18, send: 0.3 }, hum: { inst: 'hum', vol: -8.5, send: 0.48, layer: 2 }, pad: { inst: 'pad', vol: -16, send: 0.4 }, bass: { inst: 'bass', vol: -9, send: 0.03, layer: 2 }, vc: { inst: 'cello', vol: -10, pan: -0.3, send: 0.36, oct: -1, layer: 2 } },
  sections: {
    I: { bars: 4, dyn: 0.62, chords: '1add9 | 4^9/1 | 1add9 | 4^9/1', gtr: { pick: 'B.3.21|B.3.2.' }, pad: { hold: 1, n: 3 } },
    A: { bars: 16, dyn: 0.7, chords: '1add9 | 5/7 | 6m7 | 3m7 | 4^9 | 1/3 | 2m9 | 5s4 | 1add9 | 5/7 | 6m7 | 3m7 | 4^9 | 5s4 | 1add9 | 1add9', gtr: { pick: 'B.3.21|B.3.2.' }, pad: { hold: 1, n: 3 }, pno: `3q. 2e 3q | 5h 2q | 3q. 2e 1q | 5,h. | 1q 2 3 | 5h 3q | 2h. | ~h 0q | 3q. 2e 3q | 5h 6q | 1'q. 6e 5q | 3h. | 6q. 5e 3q | 2q. 3e 1q | 1h. | ~h 0q |` },
    B: { bars: 16, dyn: 0.78, chords: '4^9 | 4m6 | 1/3 | 6m9 | 2m9 | 5s4 | 3m7 | 37 | 6m9 | 1/5 | 4^9 | 4m6 | 1/3 | 2m9 | 5s4 | 5s4', gtr: { pick: 'B.3212' }, pad: { hold: 1, n: 3 }, bass: { bass: '1.....' }, hum: `1'h 6q | 1'h b6q | 5h 3q | 5h/ 3q | 6h 5q | 2h. | 5q 6 7 | 7h 3'q/ | 1'h 6q | 5h. | 6q 1' 2' | 2'h 1'q | 5h. | 6q 5 3 | 2h. | ~h 0q |`, vc: `1h. | ~h. | 5,h. | 6,h. | 4h. | ~h. | 5h. | #5,h. | 6,h. | 1h. | 1h. | b6,h. | 5,h. | 4h. | 1h. | ~h 0q |` },
  },
  form: ['I', 'A', 'B', { s: 'A', dyn: 1.05, with: { hum: `0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0q 6 1' | 2'h. | 5h. | 5h. | 6h. | 5h. | 1'h. | 1'h. | 5h. | ~h 0q |` } }], loopFrom: 1,
};

// 海底路：两边是水，月亮在上面。全作的主题在这里被拉得很长，唱到底，仍然悬着（答案在 rain）
const seabed = {
  id: 'seabed', title: '海底的路', bpm: 84, meter: 3, key: 62, space: 'water',
  tracks: {
    harp: { inst: 'harp', vol: -6, pan: -0.2, send: 0.36, voicing: 'keys' }, cel: { inst: 'celesta', vol: -9, pan: 0.35, send: 0.5, voicing: 'high' }, glass: { inst: 'glass', vol: -11, send: 0.4 }, hum: { inst: 'hum', vol: -5, pan: 0, send: 0.5 }, xiao: { inst: 'xiao', vol: -5.5, pan: 0.16, send: 0.5 },
    str: { inst: 'strings', vol: -11.5, send: 0.4, voicing: 'pad' }, hi: { inst: 'strings', vol: -17, send: 0.5, att: 0.5, oct: 1 }, vc: { inst: 'cello', vol: -8, pan: -0.25, send: 0.4, oct: -1 }, choir: { inst: 'choir', vol: -15, send: 0.5, voicing: 'pad' }, bass: { inst: 'bass', vol: -7, send: 0.08 }, bowl: { inst: 'bowl', vol: -10, pan: -0.3, send: 0.5, lead: false }, fx: { kit: 1, vol: -13, pan: 0.4, send: 0.6 },
  },
  sections: {
    I: { bars: 8, dyn: 0.7, chords: '4^9 | 4^9 | 1/3 | 1/3 | 4^9 | 4^9 | 5s4 | 5s4', glass: { hold: 1, n: 3 }, harp: { pick: 'B.4.3.|2.1.2.' }, bowl: `1h. | 0h. | 0h. | 0h. | 1h. | 0h. | 0h. | 0h. |`, fx: { div: 1, perc: { chimes: '...|...|o..|.*5' } }, hum: `0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0q. 5,e 1 2 |` },
    // 起句拉长一倍：每个和弦两小节
    A: { bars: 16, dyn: 0.72, chords: '4^9 | 4^9 | 5/4 | 5/4 | 3m7 | 3m7 | 6m9 | 6m9 | 2m9 | 2m9 | 5s4 | 5 | 4^9 | 4^9 | 5s4 | 5s4', glass: { hold: 1, n: 3 }, harp: { pick: 'B43212|343212' }, bass: { bass: '1.....|......' }, hum: `6h.v | ~h 5e 3 | 2h. | ~q. 5,e 1 2 V | 3h. | ~h 2e 1 | 6,h. | ~q. 6,e 1 2 V | 5h. | 3q 2 1 | 2h 3q | 5h. V | 3h. | 2q 1 2/ | 2h. | 0h. |`, bowl: `1h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 1h. | 0h. | 0h. | 0h. |` },
    A2: { bars: 16, dyn: 0.8, chords: '4^9 | 4^9 | 5/4 | 5/4 | 3m7 | 3m7 | 6m9 | 6m9 | 2m9 | 2m9 | 37s4 | 37 | 6m9 | 6m9 | 2m9 | 5s4', harp: { pick: 'B43212|343212' }, glass: { hold: 1, n: 3 }, str: { hold: 1, dyn: 0.75 }, bass: { bass: '1.....|1...5.' }, cel: { pick: '1.....|..2.1.', dyn: 0.7 }, xiao: `(1')6h.v | ~h 5e 3 | 2h. | ~q. 5,e 1 2 V | 3h. | 5h/ 3q | 6,h. | ~q. 6,e 1 2 V | 5h. | 6h/ 5q | 3h. | ~h 3q V | 1'h. | 6q 1' 2'/ | 2'h. | ~q. 5e 6 1' |`,
      vc: `1h. | 3h. | 2h. | ~h. | 7,h. | 5,h. | 1h. | ~h. | 4h. | 1h. | 6,h. | #5,h. | 6,h. | ~h. | 4h. | 5h. |` },
    B: { bars: 16, dyn: 0.85, chords: '4^9 | 4^9 | 5/4 | 5s4/4 | 3m7 | 3m7 | 6m9 | 6m9 | 4^9 | 4^9 | 5s4 | 37 | 6m9 | 6m9 | 2m9 | 5s4', harp: { pick: 'B43212|343212' }, str: { hold: 1 }, choir: { hold: 1, n: 3 }, bass: { bass: '1.....|1...5.' }, cel: { pick: '1.2.1.|..2.1.', dyn: 0.8 },
      hum: `1'h.v | 6h 1'q | 2'h. | 1'q 6 5 V | 5h.v | 3h 5q | 6h. | 5h 6q V | 1'h.v | 6h 1'q | 2'h 3'q/ | 2'h 7q V | 3'h.v | ~h 1'e 6 | 2'h. | ~h. |`, hi: `1'h. | 6h 1'q | 2'h. | 1'q 6 5 | 5h. | 3h 5q | 6h. | 5h 6q | 1'h. | 6h 1'q | 2'h 3'q | 2'h 7q | 3'h. | ~h 1'e 6 | 2'h. | ~h. |`,
      vc: `6,h. | 1h. | 7,h. | ~h. | 5,h. | 7,h. | 1h. | ~h. | 6,h. | 1h. | 1h. | #5,h. | 6,h. | 1h. | 4h. | 5h. |`, xiao: `0h. | 0h. | 0h. | 0h. | 0q 5'e 3' 2'q | 0h. | 0q 3'e 2' 1'q | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0q 6'e 5' 3'q | 2'h. |`, fx: { div: 1, perc: { bo: ',..|.*15', chimes: '...*8|o..|...*7' } } },
    // 石骡子：最低、最慢、最暖
    C: { bars: 16, dyn: 0.78, chords: '4^7 | 4^7 | 4m6 | 4m6 | 1/3 | 1/3 | 6m9 | 6m9 | 2m9 | 2m9 | 5s4 | 5s4 | 4^9 | 4^9 | 5s4 | 5s4', harp: { pick: 'B.4.3.|2.....' }, glass: { hold: 1, n: 3 }, bass: { bass: '1.....|......' }, vc: `3'h. | 2'q 1' 6 | 2'h. | 1'q b6 5 | 5h.v | 3h 5q | 6h 5q | 3h. V | 3h 2q | 1h 6,q | 1h 2q | 3q 5h | 6h.v | 5h 3q | 2h. | ~h 0q |`, choir: { hold: 1, n: 3, dyn: 0.6 }, bowl: `1h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 1h. | 0h. | 0h. | 0h. |` },
  },
  form: ['I', 'A', 'A2', { s: 'B', key: 0 }, 'C', { s: 'B', key: 3, dyn: 1.03 }, { s: 'I', dyn: 1 }], loopFrom: 1,
};

// 阿坤的歌：《没写完的那首》。主歌像在跟人说话，副歌第一句就是风动机
const V1 = `0e 3 3 2 3q 5 | 2e 2 1 2 ~h | 0e 1 1 6, 1q 3 | 2e 1 1 6, ~h | 0e 3 3 2 3q 5 | 6e 5 5 3 ~h | 0e 1 2 3 5q 3 |`;
const CH = `6q. 6e 5 3 ~q | 2h 0e 5,e 1 2 | 5q. 5e 3 2 ~q | 1h 0e 6,e 1 2 | 3q. 2e 3 5 ~q | 5q 3e 2 2h | 1w |`;
const akun = {
  id: 'game_akun', title: '没写完的那首（阿坤）', bpm: 88, key: 67, space: 'alley', once: true,
  tracks: { gtr: { inst: 'steel', vol: -6, pan: -0.22, send: 0.14, voicing: 'gtr' }, lead: { inst: 'nylon', vol: 1.5, pan: 0.1, send: 0.2 }, har: { inst: 'harmonica', vol: -4.5, pan: 0.05, send: 0.3 }, bass: { inst: 'bass', vol: -6, send: 0.03 }, str: { inst: 'strings', vol: -14, send: 0.4, voicing: 'pad' }, drums: { kit: 1, vol: -8, send: 0.12 }, hum: { inst: 'hum', vol: -11, send: 0.42 } },
  sections: {
    I: { bars: 4, dyn: 0.72, chords: '1add9 | 5/7 | 6m7 | 4add9', gtr: { pick: 'B.321232' }, drums: { perc: { tap: '........|........|o.o.X.o.|o.o.X.oo', dum: '........|........|x.......|x.......' } } },
    V: { bars: 8, dyn: 0.78, chords: '1add9 | 5/7 | 6m7 | 4add9 | 1/3 | 2m7 | 4add9 | 5s4 5', gtr: { pick: 'B.321232|B.3212b3' }, bass: { bass: '1.....5.|1.....a.' }, lead: `${V1} 2h. 0q |`, drums: { perc: { tap: '..o.X.o.', dum: 'X.......' } } },
    V2: { bars: 8, dyn: 0.82, chords: '1add9 | 5/7 | 6m7 | 4add9 | 1/3 | 2m7 | 4add9 | 5s4 5', gtr: { pick: 'B.321232|B.3212b3' }, bass: { bass: '1..1..5.|1..1..a.' }, lead: `${V1} 2h 0e 5,e 1 2 |`, har: `0w | 0h 0e 5e 6 5 | 0w | 0h 0e 3e 5 6 | 0w | 0w | 0w | 0w |`, drums: { perc: { tap: '..x...x.', dum: 'x..x....', shaker: 'o,o,o,o,' }, fill: { dum: 'x..x.xxx' } } },
    // 鼓手寄来的鼓点从这里进来：咚　咚哒　咚咚哒　（空）　咚哒。空的那拍旋律也正好歇着
    // 小节数/速度/鼓点与 ui/mini/akun.js 的谱面一一对应，改这里要一起改
    C: { bars: 8, dyn: 0.94, chords: '4add9 | 5 | 3m7 | 6m7 | 2m7 | 5s4 5 | 1 | 1/7', gtr: { pick: 'D.uUD.uU' }, bass: { bass: '1..1.15.|1..1.1a.' }, har: `${CH} 0h 0e 5,e 1 2 |`, lead: { mel: `${CH} 0h 0e 5,e 1 2 |`, dyn: 0.8 }, str: { hold: 1 }, drums: { perc: { kick: 'X...x...|Xx....x.', dum: 'X...X...|XX....X.', slap: '.....X..|..X....X', shaker: 'xoxoxoxo|xoxo..xo' }, fill: { kick: 'Xx......', dum: 'XX......', slap: '..X.....', shaker: 'xoxo....' } } },
    C2: { bars: 8, dyn: 0.98, chords: '4add9 | 5 | 3m7 | 6m7 | 2m7 | 5s4 5 | 1 | 1', gtr: { pick: 'D.uUD.uU' }, bass: { bass: '1..1.15.|1..1.1a.' }, har: `${CH} ~h. 0q |`, lead: { mel: `${CH} ~h. 0q |`, dyn: 0.8 }, hum: `6h. 5e 3 | 2h. 0q | 5h. 3e 2 | 1h. 0q | 3h 5 | 5h 2 | 3w | ~h. 0q |`, str: { hold: 1 }, drums: { perc: { kick: 'X...x...|Xx....x.', tamb: '......o.|........', dum: 'X...X...|XX....X.', slap: '.....X..|..X....X', shaker: 'xoxoxoxo|xoxo..xo' }, fill: { kick: 'Xx......', dum: 'XX......', slap: '..X.....', shaker: 'xoxo....' } } },
    B: { bars: 4, dyn: 0.7, chords: '4^9 | 4m6 | 1/3 | 5s4', gtr: { pick: 'B.321232' }, lead: `1'q. 6e 5q 3 | 1'q. b6e 5q 4 | 3q. 5e 3q 1 | 2h 0e 5,e 1 2 |`, drums: { perc: { tap: '..o.X.o.', dum: 'x.......' }, fill: { dum: 'x.x.xxxx' } } },
    O: { bars: 3, dyn: 0.72, rit: 0.75, chords: '4add9 | 5s4 | 1add9', gtr: { pick: 'B.321232|B...3.2.|D.......' }, har: `0e 3e 5 6 5q 3 | 2q. 3e 2h | 1w |`, bass: { bass: '1.......' } },
  },
  form: ['I', 'V', 'C', 'B', 'C2', 'O'],   // 原来还有 V2 和一段 C，两分多钟打到后来手酸，收短了
};

/** 短句：只放一次 */
const victory = {
  id: 'victory', title: '解开了', bpm: 120, key: 62, space: 'hall', once: true,
  tracks: { sx: { inst: 'sanxian', vol: -4, pan: 0.15, send: 0.25 }, dizi: { inst: 'dizi', vol: -5, send: 0.35 }, gtr: { inst: 'steel', vol: -7, pan: -0.25, send: 0.2, voicing: 'gtr' }, bass: { inst: 'bass', vol: -6 }, str: { inst: 'strings', vol: -13, send: 0.4, voicing: 'pad' }, dr: { kit: 1, vol: -9, send: 0.25 } },
  sections: { A: { bars: 4, dyn: 0.92, chords: '4add9 5 | 6m7 5/7 | 1add9 | 1add9', rit: 0.8, sx: `5s 6 1' 2' 3'q 2's 3' 5'e 2'q | 1's 2' 3'e 1'q 2'e 3' 5'q | 3'ht ~h | ~w |`, dizi: `1'q. 6e 2'h | 3'q. 1'e 2'h | 5'wv/ | ~h 0h |`, gtr: { pick: 'D.uUD.uU|D.uUD.uU|D.......|........' }, bass: { bass: '1...1...|1...1...|1.......|........' }, str: { hold: 1 }, dr: { perc: { dum: 'X..x.xx.|X..xxxxx|X.......|........', tamb: '....x...|....x...|x.......|........', pengling: '........|........|x.......|........' } } } },
  form: ['A'],
};
const defeat = {
  id: 'defeat', title: '歇会儿', bpm: 72, key: 62, space: 'hall', once: true,
  tracks: { pno: { inst: 'piano', vol: 0, send: 0.35, voicing: 'keys' }, xiao: { inst: 'xiao', vol: -6, send: 0.45 }, pad: { inst: 'pad', vol: -14, send: 0.4 } },
  sections: { A: { bars: 4, dyn: 0.64, chords: '6m9 | 4^9 | 2m9 | 5s4', rit: 0.75, pno: [{ mel: `3'q. 2'e 1'q 6 | 5h. 0q | 0w | 0w |` }, { pick: 'B...3.2.', dyn: 0.7, range: [50, 64] }], xiao: `0w | 0h 0e 3e 5 6 | 5q. 3e 2q 1 | 2w |`, pad: { hold: 1, n: 3 } } },
  form: ['A'],
};

export default [ayun, xiaoman, sad, tender, seabed, akun, victory, defeat];
