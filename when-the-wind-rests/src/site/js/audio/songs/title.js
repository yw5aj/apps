// 标题与片尾：主题曲《等风停》的三个版本，读信，雨
import { THEME as M } from './motifs.js';
const D = 62;

const theme = {
  id: 'theme', title: '等风停', bpm: 73, key: D, space: 'hall',
  tracks: {
    gtr: { inst: 'nylon', vol: -5, pan: -0.18, send: 0.22, layer: 1, voicing: 'gtr' },
    pad: { inst: 'pad', vol: -15, send: 0.4, layer: 1 },
    lead: { inst: 'xiao', vol: -3.5, pan: 0.06, send: 0.38, layer: 2 },
    dizi: { inst: 'dizi', vol: -5, pan: 0.08, send: 0.4, layer: 2 },
    pno: { inst: 'piano', vol: -3, pan: 0.22, send: 0.28, layer: 3, voicing: 'high' },
    bass: { inst: 'bass', vol: -7, send: 0.05, layer: 3 },
    str: { inst: 'strings', vol: -13, send: 0.4, layer: 4, voicing: 'pad' },
    vc: { inst: 'cello', vol: -9, pan: -0.25, send: 0.35, layer: 4, oct: -1 },
    hum: { inst: 'hum', vol: -13, pan: -0.1, send: 0.5, layer: 4 },
    perc: { kit: 1, vol: -11, pan: 0.12, send: 0.2, layer: 4 },
    fx: { kit: 1, vol: -15, pan: 0.35, send: 0.5, layer: 1 },
  },
  sections: {
    I: { bars: 4, dyn: 0.7, chords: '4^9 | 5/4 | 3m7 | 6m9 5s4', gtr: { pick: 'B.321232' }, pad: { hold: 1, n: 3 }, fx: { div: 1, perc: { chimes: 'x...|.*3' } }, lead: `0w | 0w | 0w | ${M.pick}` },
    A: { bars: 8, dyn: 0.76, chords: M.Achords, gtr: { pick: 'B.321232|B.321232|B.321232|B.3212b3' }, pad: { hold: 1, n: 3 }, lead: M.A,
      pno: { pick: '........|....1.2.|........|....2.1.|........|........|........|..3.2.1.', dyn: 0.7 } },
    A2: { bars: 8, dyn: 0.82, chords: M.A2chords, gtr: { pick: 'B.321232' }, pad: { hold: 1, n: 3 }, lead: M.A2body, bass: { bass: '1.....5.|1.....a.' }, str: { hold: 1, dyn: 0.75 },
      vc: `1h 3 | 2w | 7,h 5, | 1w | 4h 1 | 7,h #5, | 6,w | 4h 5q 0 |`, fx: { div: 1, perc: { pengling: 'o...|.*3' } } },
    B: { bars: 8, dyn: 0.92, chords: M.Bchords, gtr: { pick: 'B.321232|B.32123b' }, pad: { hold: 1, n: 3 }, dizi: M.B, hum: M.B, bass: { bass: '1..15.1.|1..15.a.' }, str: { hold: 1 },
      pno: { pick: 'P.3.2.1.|..3.2.1.', dyn: 0.75 }, vc: `6,h 1 | 7,w | 5,h 7, | 1w | 6,h 1 | 1h #5, | 6,h 1 | 4h 5 |`,
      perc: { perc: { dum: 'X.....x.|X..x..x.', tap: '..o.o..o', shaker: ',o,o,o,o' } }, fx: { div: 1, perc: { chimes: 'o...|.*7' } } },
    C: { bars: 8, dyn: 0.86, chords: M.Cchords, pno: [{ mel: M.C }, { pick: 'B.4.3.4.', dyn: 0.6, range: [50, 66] }], pad: { hold: 1, n: 3 }, vc: `0w | 0w | 0w | 0w | 4h 1 | 1h 7, | 1w | 1h 7,q 0 |`, gtr: { pick: '........*4|B...3.2.*4', dyn: 0.7 } },
    O: { bars: 6, dyn: 0.72, chords: '4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5s4', gtr: { pick: 'B.321232' }, pad: { hold: 1, n: 3 }, lead: `6h. 5e 3 | 2w | 0h 3q 2e 1 | 6,w | 0w | ${M.pick}`, fx: { div: 1, perc: { chimes: '....|....|x...|.*3' } } },
  },
  form: ['I', 'A', 'A2', 'B', 'C', { s: 'B', dyn: 0.96 }, 'O'], loopFrom: 1,
};

const full = {
  id: 'theme_full', title: '等风停（人民路全奏）', bpm: 78, key: D, space: 'hall',
  tracks: {
    gtr: { inst: 'steel', vol: -7, pan: -0.25, send: 0.16, voicing: 'gtr' },
    nyl: { inst: 'nylon', vol: -9, pan: 0.3, send: 0.2, voicing: 'gtr' },
    dizi: { inst: 'dizi', vol: -4, pan: 0.05, send: 0.36 },
    har: { inst: 'harmonica', vol: -6, pan: -0.12, send: 0.3 },
    hum: { inst: 'hum', vol: -10, send: 0.45 },
    sx: { inst: 'sanxian', vol: -7, pan: 0.28, send: 0.2 },
    pno: { inst: 'piano', vol: -9, pan: 0.15, send: 0.25, voicing: 'high' },
    bass: { inst: 'bass', vol: -5.5, send: 0.04 },
    str: { inst: 'strings', vol: -11, send: 0.4, voicing: 'pad' }, hi: { inst: 'strings', vol: -14, send: 0.45, oct: 1, att: 0.2 },
    vc: { inst: 'cello', vol: -9, pan: -0.25, send: 0.35, oct: -1 },
    choir: { inst: 'choir', vol: -14, send: 0.5, voicing: 'pad' },
    drums: { kit: 1, vol: -9.5, send: 0.14 }, fx: { kit: 1, vol: -15, pan: -0.3, send: 0.45 },
  },
  sections: {
    I: { bars: 4, dyn: 0.7, chords: '4add9 | 5s4 | 3m7 | 6m7 5s4', gtr: { pick: 'B.321232' }, har: `0w | 0w | 0w | ${M.pick}`, fx: { div: 1, perc: { chimes: 'o...|.*3' } } },
    A: { bars: 8, dyn: 0.78, chords: M.Achords, gtr: { pick: 'B.321232|B.3212b3' }, har: M.A, bass: { bass: '1.......|1.....a.' }, str: { hold: 1, dyn: 0.6 }, drums: { perc: { tap: '..o...o.', dum: 'x.......' } } },
    A2: { bars: 8, dyn: 0.86, chords: M.A2chords, gtr: { pick: 'D..uD.du' }, nyl: { pick: 'B.321232' }, dizi: M.A2body, bass: { bass: '1..1..5.|1..1..a.' }, str: { hold: 1, dyn: 0.8 }, vc: `1h 3 | 2w | 7,h 5, | 1w | 4h 1 | 7,h #5, | 6,w | 4h 5q 0 |`,
      drums: { perc: { dum: 'X..x..x.', tap: '..x...x.', shaker: 'o,o,o,o,' }, fill: { dum: 'X..x.xxx', tone: '....xx.x' } } },
    B: { bars: 8, dyn: 0.98, chords: M.Bchords, gtr: { pick: 'D.uUD.uU' }, nyl: { pick: 'B.321232' }, dizi: M.B, hum: M.B, hi: { mel: M.B }, bass: { bass: '1..1.15.|1..1.1a.' }, str: { hold: 1 }, pno: { pick: 'P.321.21' }, choir: { hold: 1, n: 3 }, vc: `6,h 1 | 7,w | 5,h 7, | 1w | 6,h 1 | 1h #5, | 6,h 1 | 4h 5 |`,
      drums: { perc: { kick: 'X..x..x.', snare: '..o...x.', shaker: 'xoxoxoxo', dum: '.......o' } }, fx: { div: 1, perc: { bo: 'o...|.*7' } } },
    C: { bars: 8, dyn: 0.74, chords: M.Cchords, sx: `3'q. 2'e 1'qt 6 | 2'q. 1'e b6q 5 | 5ht ~q 3e 5 | 6q. 5e 3ht | 3q. 2e 1q 6, | 1q 2 3 5 | 6ht ~q 5e 3 | 2ht ~q 0 |`, nyl: { pick: 'B.32123.' }, str: { hold: 1, dyn: 0.7 }, bass: { bass: '1.......' }, drums: { perc: { tap: 'o..o..o.' } }, fx: { div: 1, perc: { swell: '....|....|....|....|....|....|....|.x..' } } },
    Z: { bars: 8, dyn: 0.88, chords: M.Zchords, rit: 0.72, gtr: { pick: 'B.321232|B.321232|B.321232|B.321232|B.321232|B...3.2.|D.......|........' }, dizi: M.Z, hum: M.Z, bass: { bass: '1.....5.|1.....a.|1.....5.|1.....a.|1.......*4' }, str: { hold: 1 }, vc: `1h 6, | 1h 7, | 1h 5 | 3w | 1w | b6,w | 5,w | ~h. 0q |`, pno: { pick: 'P.3.2.1.' }, drums: { perc: { dum: 'x.......|.*7', shaker: ',,,,,,,,|........*7' } }, fx: { div: 1, perc: { pengling: '....*6|x...|....' } } },
  },
  form: ['I', 'A', 'A2', 'B', 'C', { s: 'B', key: 2 }, { s: 'Z', key: 2 }],
};

const credits = {
  id: 'theme_credits', title: '收到（片尾）', bpm: 86, key: D, space: 'hall',
  tracks: { ...full.tracks, xiao: { inst: 'xiao', vol: -4, pan: 0.1, send: 0.38 }, hulusi: { inst: 'hulusi', vol: -6, pan: 0.15, send: 0.3 } },
  sections: {
    I: { bars: 8, dyn: 0.7, chords: '1add9 | 5/7 | 6m7 | 4add9 | 1/3 | 2m7 | 4add9 | 5s4', gtr: { pick: 'B.321232|B.3212b3' }, har: `0w | 0w | 0w | 0w | 0e 3e 3 2 3q 5 | 6e 5 5 3 ~h | 0e 1e 2 3 5q 3 | 2h 0e 5,e 1 2 |` },
    A: { ...full.sections.A, har: null, xiao: M.A, drums: { perc: { tap: '..o...o.', dum: 'x.....o.', shaker: ',,,,,,,,' } } },
    A2: { ...full.sections.A2, dizi: null, har: M.A2body },
    B: full.sections.B,
    // 小满的调子串门
    X: { bars: 8, dyn: 0.84, chords: '1 | 4 | 1 | 5 | 1 | 6m7 | 2m7 5s4 | 5s4', gtr: { pick: 'D.duD.du' }, sx: `1'e 1's 6 5e 6 1'q 5 | 6e 6s 5 3e 5 6h | 5e 5s 3 2e 3 5q 1' | 2'e 2's 1' 6e 1' 2'h | 3'e 3's 2' 1'e 2' 3'q 1' | 6e 1's 6 5e 3 6h | 2e 3 5 6 5q 2 | 2h. 0q |`,
      hulusi: `0w | 0h 0e 1'e 2' 1' | 0w | 0h 0e 5'e/ 3' 2' | 0w | 0h 0e 3'e 2' 1' | 0w | 0w |`, bass: { bass: '1.5.1.5.|1.5.1.a.' }, drums: { perc: { dum: 'X..x..x.', clap: '..x...x.', shaker: 'xoxoxoxo' } } },
    C: { ...full.sections.C, sx: null, pno: [{ mel: M.C, dyn: 1.15 }, { pick: 'B.4.3.4.', dyn: 0.6, range: [50, 66] }], nyl: null },
    Z: { ...full.sections.Z, har: `0w | 0w | 0w | 0w | 0h 0e 5e 6 1' | 1'w | 0w | 0w |` },
    // 只剩一把吉他，把问句又问了一遍，然后答了
    E: { bars: 6, dyn: 0.6, rit: 0.7, chords: '4^9 | 5/4 | 3m7 | 4^9 | 1add9 | 1add9', nyl: [{ pick: 'B...3.2.|B...3.2.|B...3.2.|B...3.2.|B.4.3.2.|1.......' }, { mel: `6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 5,q 6, 2 1 | 1w | ~h. 0q |` }] },
  },
  form: ['I', 'A', 'A2', 'B', 'X', 'C', { s: 'B', key: 2 }, { s: 'Z', key: 2 }, { s: 'E', key: 2 }],
};

const letter = {
  id: 'letter', title: '见字如面', bpm: 62, key: 65, space: 'wood',
  tracks: {
    pno: { inst: 'piano', vol: -4, pan: -0.05, send: 0.32, jit: 0.025, voicing: 'keys' }, box: { inst: 'musicbox', vol: -11, pan: 0.3, send: 0.45, oct: 1, layer: 2 },
    pad: { inst: 'glass', vol: -18, send: 0.5 }, vc: { inst: 'cello', vol: -12, pan: -0.3, send: 0.4, oct: -1, layer: 2 },
  },
  sections: {
    A: { bars: 8, dyn: 0.66, chords: '1add9 | 4^9 | 6m9 | 3m7 | 4^9 | 1/3 | 2m9 | 5s4', pad: { hold: 1, n: 3 },
      pno: [{ mel: `0h 5,e 1 2q | 6q. 5e 3h | 0q 3e 2 1h | 5,h. 0q | 0q 6,e 1 2q 3 | 5h. 3e 2 | 1h 6,h | 2h. 0q |` }, { pick: 'B...4...|B...3...', dyn: 0.72, range: [48, 62] }] },
    B: { bars: 8, dyn: 0.72, chords: '4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 4m6 | 1/3 | 5s4', pad: { hold: 1, n: 3 },
      pno: [{ mel: `1'h. 6e 5 | 5q. 6e 2h | 5h. 3e 5 | 6h. 0q | 0q 6e 5 3q 5 | b6q. 5e 1'h | 5h. 3e 2 | 2h. 0q |` }, { pick: 'B...4.3.', dyn: 0.7, range: [48, 62] }],
      vc: `1w | 7,w | 5,w | 1w | 4w | 4w | 3w | 2h. 0q |`, box: `0w | 0h 0e 5e 2' 1' | 0w | 0h 0e 3'e 2' 1' | 0w | 0w | 0h 0e 5e 1' 2' | 0w |` },
  },
  form: ['A', 'B', { s: 'A', with: { box: `0w | 0h 0e 3'e 2' 1' | 0w | 0h 0q 5 | 0w | 0h 0e 2'e 3' 5' | 0w | 0h 5'q 2' |` } }, { s: 'B', dyn: 0.94 }],
};

// 雨：风停了，云落下来。主题终于往下走，落在 1 上
const rain = {
  id: 'rain', title: '每一场雨', bpm: 69, key: D, space: 'hall',
  tracks: {
    drop: { inst: 'celesta', vol: -11, pan: 0.32, send: 0.55, oct: 1, jit: 0.05, lead: false }, drop2: { inst: 'kalimba', vol: -10, pan: -0.35, send: 0.5, jit: 0.05, lead: false },
    pno: { inst: 'piano', vol: -5, send: 0.3, voicing: 'keys' }, pad: { inst: 'pad', vol: -15, send: 0.4 }, hum: { inst: 'hum', vol: -7.5, pan: -0.08, send: 0.5 }, xiao: { inst: 'xiao', vol: -5, pan: 0.12, send: 0.42 },
    str: { inst: 'strings', vol: -12, send: 0.4, voicing: 'pad' }, vc: { inst: 'cello', vol: -9, pan: -0.22, send: 0.35, oct: -1 }, bass: { inst: 'bass', vol: -7, send: 0.05 }, fx: { kit: 1, vol: -16, pan: 0.2, send: 0.5 },
  },
  sections: {
    I: { bars: 4, dyn: 0.6, chords: '1add9 | 4^9/1 | 1add9 | 4^9/1', drop: `0h. 5'q | 0e 3'e 0h 2'q | 0q 1'q 0h | 0h 0e 5e 0q |`, drop2: `0w | 0h 3'e 0e 0q | 0e 5'e 0h 3'q | 0q 2'e 0e 0h |`, pad: { hold: 1, n: 3 }, fx: { div: 1, perc: { chimes: '....|o...|....|....' } } },
    // R：句句往下落
    R: { bars: 8, dyn: 0.7, chords: '4^9 | 1/3 | 2m9 | 6m9 | 4^9 | 1/3 | 2m9 5s4 | 1add9', pno: [{ mel: `5'q. 3'e 2'q 1' | 5h. 0q | 3'q. 2'e 1'q 6 | 3h. 0q | 2'q. 1'e 6q 5 | 3h. 5e 6 | 1'q 6 5 2 | 1h. 0q |` }, { pick: 'B.4.3.2.', dyn: 0.7, range: [50, 66] }],
      pad: { hold: 1, n: 3 }, drop: `0w | 0h 5'e 3' 2' 1' | 0w | 0h 3'e 2' 1' 6 | 0w | 0h 5'e 3' 2' 1' | 0w | 0q 5'e 3' 2' 1' 5q |`, vc: `1w | 5,w | 4w | 1w | 6,w | 5,w | 4h 2 | 1h. 0q |` },
    // 主题回来，和弦换成向主和弦收拢的走法
    A: { bars: 8, dyn: 0.8, chords: '4^9 | 1/3 | 2m9 | 6m9 | 4^9 | 5s4 5 | 4^9/1 | 1add9', hum: `6h. 5e 3 | 3h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 2h V | 1h. 6,e 1 | 1h. 0q |`, pno: { pick: 'B.432.32', range: [55, 72] }, str: { hold: 1, dyn: 0.8 }, bass: { bass: '1.......' }, vc: `1w | 1w | 4h 6 | 5h 3 | 1w | 1h 7, | 6,w | 5,h. 0q |`,
      drop: `0w | 0h. 5'e 3' | 0w | 0h. 3'e 1' | 0w | 0h. 5'e 2' | 0w | 0h 3'e 2' 1' 5 |` },
    Z: { bars: 8, dyn: 0.86, chords: '4^9 | 5s4 5 | 1/3 | 6m9 | 4^9 | 4m6 | 1add9 | 1add9', xiao: `5'q. 3'e 2'q 1' | 2'q. 1'e 6q 5 V | 5h. 6e 1' | 1'h. 6e 1' | 5q. 6e 1'q 2' | 2'q. 1'e 1'h | 1'w | ~h. 0q |`, hum: `5h. 3e 1 | 2h. 0q | 3h 5 | 3h. 0q | 1h. 2e 3 | 4h b6 | 5w | ~h. 0q |`, pno: { pick: 'P.432.32', range: [55, 72] }, str: { hold: 1 }, bass: { bass: '1.....5.|1.......' }, vc: `1h 6, | 1h 7, | 1h 5, | 1w | 1w | b6,w | 5,w | ~h. 0q |`, fx: { div: 1, perc: { pengling: '....*6|x...|....' } } },
  },
  form: ['I', 'R', 'A', 'Z', { s: 'R', dyn: 0.9 }], loopFrom: 0,
};

export default [theme, full, credits, letter, rain];
