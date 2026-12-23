// 四种纸境

// 循环巷：同一句三弦，晚一小节就被巷子原样还回来（卡农）。风从哪头来，笛子就从哪头来
const loopA = `6e 1' 6 3 5 6 3 2 | 3e 5 3 1 2 3 1 6, | 6,e 1 2 3 5 3 6 5 | 3q. 5e 6h |`;
const wind = {
  id: 'maze_wind', title: '循环巷', bpm: 96, key: 60, space: 'alley',
  tracks: { sx: { inst: 'sanxian', vol: -4, pan: 0.35, send: 0.25 }, echo: { inst: 'nylon', vol: -8, pan: -0.5, send: 0.55, lp: 2600, lead: false }, pad: { inst: 'drone', vol: -15, send: 0.35 }, bass: { inst: 'bass', vol: -7, send: 0.05 }, xiao: { inst: 'xiao', vol: -6, pan: -0.1, send: 0.55, oct: 0, layer: 2 }, perc: { kit: 1, vol: -8, send: 0.3 }, fx: { kit: 1, vol: -15, pan: 0.4, send: 0.6 } },
  sections: {
    A: { bars: 8, dyn: 0.74, chords: '6m7 | 6m7 | 6m7 | 6m7', sx: { mel: loopA, loop: 1 }, echo: { mel: `0w | ${loopA} 6e 1' 6 3 5 6 3 2 | 3e 5 3 1 2 3 1 6, | 6,e 1 2 3 5 3 6 5 |` }, pad: { hold: 1, n: 2, range: [45, 60] }, bass: { bass: '1.....5.|1..5....' }, perc: { perc: { dum: 'x..o....|x.....o.', muyu: '....o..o|..o.o...' } } },
    B: { bars: 8, dyn: 0.8, chords: '6m7 | 6m7 | 4^9 | 4^9 | 2m7 | 2m7 | 3m7 | 3m7', sx: `3'e 1' 6 1' 3'e 2' 1'q | 6e 5 3 5 6q 3 | 1'e 6 5 6 1'e 6 5q | 3e 2 1 2 3q 1 | 2e 3 5 6 1' 6 5 3 | 2e 1 6, 1 2q 6, | 3e 5 6 5 3 2 3 5 | 7ht ~h |`, echo: `0w | 3'e 1' 6 1' 3'e 2' 1'q | 0w | 1'e 6 5 6 1'e 6 5q | 0w | 2e 3 5 6 1' 6 5 3 | 0w | 3e 5 6 5 3 2 3 5 |`, pad: { hold: 1, n: 2, range: [45, 60] }, bass: { bass: '1..1..5.|1..1..a.' }, xiao: `0w | 0h 0q 3e/ 6 | 3'hv ~h | 0w | 0h 0q 5e 6 | 1'hv/ ~h | 0w | 0h 3'e 2' 7 5 |`, perc: { perc: { dum: 'x..o..x.', muyu: '....o..o', shaker: ',o,o,o,o' } }, fx: { div: 1, perc: { swell: '....|....|....|x...' } } },
    C: { bars: 8, dyn: 0.66, chords: '4^9 | 4^9 | 6m9 | 6m9 | 4^9 | 4^9 | 3m7 | 3m7', pad: { hold: 1, n: 2, range: [45, 60] }, xiao: `0h 5e 1' 2'q | 3'wv | 0h 0q 1'e 6 | 3h. 0q | 0h 5e 1' 2'q | 6'w/ | 5'q. 3'e 2'h | 7w |`, echo: { pick: 'B...3.2.|..1...2.', dyn: 0.9 }, bass: { bass: '1.......' }, perc: { perc: { dum: 'x.......|....o...', tap: '......o.' } }, fx: { div: 1, perc: { chimes: 'o...|.*3' } } },
  },
  form: ['A', 'B', 'C', { s: 'A', key: 0, dyn: 1.05, with: { xiao: `0w | 0w | 0h 0e 6e 1' 2' | 3'h. 0q | 0w | 0w | 0h 0e 3'e 2' 1' | 6h. 0q |` } }, 'B'],
};

// 染布阵：5/4，一层颜色一层声部，浸一次多一层
const dyeM = {
  id: 'maze_dye', title: '染布阵', bpm: 108, meter: 5, key: 58, space: 'wood',
  tracks: { kal: { inst: 'kalimba', vol: -6, pan: 0.3, send: 0.35, oct: 1, lead: false }, zh: { inst: 'zheng', vol: -3, pan: -0.15, send: 0.32, oct: 1 }, hl: { inst: 'hulusi', vol: -5.5, pan: 0.08, send: 0.38, oct: 1 }, bass: { inst: 'bass', vol: -7, send: 0.05 }, pad: { inst: 'pad', vol: -14, send: 0.4 }, perc: { kit: 1, vol: -7, send: 0.25, pan: -0.2 }, vb: { inst: 'vibes', vol: -10, pan: -0.4, send: 0.45, oct: 1, lead: false } },
  sections: {
    A: { bars: 8, dyn: 0.72, chords: '6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 3m7 | 3m7', kal: { mel: `6e 0 3 6 0 5 0 3 5 0 | 6e 0 3 5 0 6 0 3 2 0 |`, loop: 1 }, bass: { bass: '1.....5...|1.....1.5.' }, pad: { hold: 1, n: 3 }, perc: { perc: { dum: 'x.....o...', muyu: '...o....o.' } } },
    B: { bars: 8, dyn: 0.78, chords: '6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 3m7 | 3m7', kal: { mel: `6e 0 3 6 0 5 0 3 5 0 | 6e 0 3 5 0 6 0 3 2 0 |`, loop: 1 }, bass: { bass: '1.....5...|1.....1.5.' }, pad: { hold: 1, n: 3 }, perc: { perc: { dum: 'x.....o...', muyu: '...o....o.', shaker: 'o,,o,,o,o,' } }, zh: `3h. 2q 1 | 6,hv ~q 0h | 3q. 5e 6q 5 3 | 5hv ~q 0h | 6h. 5q 3 | 2hv ~q 0h | 5q. 3e 2q 3 5 | 7hv ~q 0h |` },
    C: { bars: 8, dyn: 0.84, chords: '4^9 | 5s4 | 3m7 | 6m9 | 4^9 | 5s4 | 37 | 37', kal: `1'e 0 5 1' 0 6 0 5 6 0 | 1'e 0 5 1' 0 6 0 5 6 0 | 7e 0 5 7 0 2' 0 5 7 0 | 1'e 0 5 1' 0 6 0 5 6 0 | 1'e 0 5 1' 0 6 0 5 6 0 | 1'e 0 5 1' 0 6 0 5 6 0 | 7e 0 6 7 0 2' 0 3 7 0 | 7e 0 3 7 0 2' 0 3 7 0 |`, bass: { bass: '1..1..5...|1..1..1.a.' }, pad: { hold: 1, n: 3 }, vb: `0h. 0e 5'e 3'q | 0w 0q | 0h. 0e 2'e 5'q | 0w 0q | 0h. 0e 3'e 6'q | 0w 0q | 0h. 0e 7e 3'q | 0w 0q |`, hl: `1'h. 6q 1' | 2'h. 1'q 6 | 5h. 3q 5 | 6hv ~q 0h | 1'h. 2'q 1' | 2'h. 1'q 2'/ | 3'hv ~q 2'q 7 | #5hv ~q 0h |`, zh: `0w 0q | 0h 5s 6 1' 2' 5'q 2' | 0w 0q | 0h 3s 5 6 1' 3'q 1' | 0w 0q | 0w 0q | 0w 0q | 0h 7e 2' 3'q 7 |`, perc: { perc: { dum: 'x..o..x...', muyu: '...o....oo', shaker: 'o,,o,,o,o,' } } },
    D: { bars: 4, dyn: 0.62, chords: '6m9 | 6m9 | 4^9 | 3m7', pad: { hold: 1, n: 3 }, zh: `6qv ~h 0h | 0w 0q | 5qv ~h 0h | 0w 0q |`, kal: `0w 0q | 0q 3e 0 0q 6e 0 0q | 0w 0q | 0q 5e 0 0q 7e 0 0q |` },
  },
  form: ['A', 'B', 'C', 'D', 'B', { s: 'C', dyn: 1.05 }],
};

// 云雾径：站着不动，它才肯多给你一个音
const fog = {
  id: 'maze_fog', title: '云雾径', bpm: 56, key: 62, space: 'valley',
  tracks: { glass: { inst: 'glass', vol: -10, send: 0.45 }, choir: { inst: 'choir', vol: -17, send: 0.6, voicing: 'pad' }, cry: { inst: 'crystal', vol: -9, pan: 0.35, send: 0.6, oct: 1, jit: 0.05, lead: false }, pno: { inst: 'piano', vol: -5, pan: -0.2, send: 0.5, jit: 0.03 }, xiao: { inst: 'xiao', vol: -7, pan: 0.1, send: 0.65, layer: 2 }, sub: { inst: 'drone', vol: -15, send: 0.3 }, fx: { kit: 1, vol: -8, send: 0.6 } },
  sections: {
    A: { bars: 8, dyn: 0.68, chords: '1^7#11 | 1^7#11 | b7^7#11 | b7^7#11 | b6^7#11 | b6^7#11 | b7^7#11 | b7^7#11', glass: { hold: 1, n: 3 }, sub: { hold: 1, n: 1, range: [40, 52] }, cry: `0q 5'q 0h | 0w | 0h 0e 6'e 0q | 0w | 0q 5'q 0h | 0h 0q b3'q | 0w | 0q 2'q 0h |`, pno: `1,q 0 5h | 0w | b7,q 0 4h | 0h 2h | b6,q 0 b3h | 0w | b7,q 0 2h | 0w |`, fx: { perc: { heart: 'o.,.....|........' } } },
    B: { bars: 8, dyn: 0.7, chords: '1^7#11 | 1^7#11 | b3^7 | b3^7 | b6^7#11 | b6^7#11 | 5s4 | 5s4', glass: { hold: 1, n: 3 }, choir: { hold: 1, n: 3 }, sub: { hold: 1, n: 1, range: [40, 52] }, xiao: `0h 5,q 1e 2 | 5wv/ | 0h 5q b7e 1' | 2'wv | 0h 1'q b7e 5 | b3w | 0h 1q 2 | 5w |`, cry: `0w | 0h 0e 2'e 0q | 0w | 0h 0q 5' | 0w | 0h 0e 5'e 0q | 0w | 0q 2'q 1'h |`, fx: { div: 1, perc: { chimes: '....|....|....|....|o...|.*3' } } },
  },
  form: ['A', 'B', { s: 'A', dyn: 0.95 }],
};

// 静音楼：踮着脚。拨弦全是闷的，留很多空给脚步声
const quiet = {
  id: 'maze_hotel', title: '静音楼', bpm: 92, key: 58, space: 'dead',
  tracks: { piz: { inst: 'nylon', vol: -4, pan: -0.15, send: 0.35, gate: 0.3, rel: 0.06, lp: 2200 }, bass: { inst: 'bass', vol: -6, send: 0.15 }, vb: { inst: 'vibes', vol: -11, pan: 0.35, send: 0.6, oct: 1, lead: false }, tick: { kit: 1, vol: -10, pan: 0.3, send: 0.3, jit: 0.002 }, glass: { inst: 'glass', vol: -16, send: 0.6 }, hum: { inst: 'hum', vol: -14, pan: -0.45, send: 0.8, layer: 2, oct: 1 }, fx: { kit: 1, vol: -10, send: 0.5 } },
  sections: {
    A: { bars: 8, dyn: 0.7, chords: '6m7 | 6m7 | 4^7 | 37 | 6m7 | 6m7 | 2h7 | 37', piz: `6,e 0 3 0 0 1 0q | 0q 6,e 0 3 0 1 0 | 4,e 0 1 0 0 3 0q | 0q 3,e 0 #5, 0 7, 0 | 6,e 0 3 0 0 1 0q | 0q 6,e 0 3 0 5 0 | 2e 0 4 0 0 b6 0q | 0q 7,e 0 3 0 #5 0 |`, bass: { bass: '1...0...|....5.0.' }, tick: { perc: { tick: 'x.......', tock: '....x...' } }, vb: `0w | 0w | 0h 0e 3'e 0q | 0w | 0w | 0h 0e 1'e 0q | 0w | 0w |` },
    B: { bars: 8, dyn: 0.74, chords: '4^7 | 4^7 | 6m7 | 6m7 | 2h7 | 2h7 | 37 | 37', glass: { hold: 1, n: 3 }, piz: `4,e 0 1 0 0 1 3 0 | 0w | 6,e 0 3 0 0 3 5 0 | 0w | 2e 0 4 0 0 4 b6 0 | 0w | 3e 0 #5 0 0 7 #5 0 | 3e 0 2 0 7, 0 #5, 0 |`, bass: { bass: '1...0...|......5.' }, tick: { perc: { tick: 'x.......', tock: '....x...', tangguRim: '........|......,.' } }, hum: `0w | 0h 5,e 1 3q | 0w | 0h 6,e 1 3q | 0w | 0h 1e 2 4q | 3w | 0w |`, fx: { perc: { heart: 'o.,.....|........' } } },
    // 整整两小节只有钟。别动。
    N: { bars: 2, dyn: 0.6, chords: '6m7 | 6m7', tick: { perc: { tick: 'x.......', tock: '....x...' } } },
  },
  form: ['A', 'B', 'N', { s: 'A', key: 1 }, { s: 'B', key: 1 }, 'N'],
};
export default [wind, dyeM, fog, quiet];
