// 战斗：三弦 + 鼓 + 贝斯。听得久，所以段落多、留呼吸
const riffA = `6e 6s 5 6e 1' 6e 5 3q | 3e 5s 3 2e 1 6,h | 1e 1s 2 3e 5 6e 5 6q | 5e 6s 5 3e 2 5h | 6e 6s 5 6e 1' 3'e 2' 1'q | 5e 3 5 6 5q 3 | 2e 2s 3 5e 3 2e 1 2q | 3q. 3e #5q 7 |`;
const battle = {
  id: 'battle', title: '再顶一下，还是歇', bpm: 138, key: 65, space: 'room',
  tracks: { sx: { inst: 'sanxian', vol: -3, pan: 0.12, send: 0.16 }, dizi: { inst: 'dizi', vol: -4.5, pan: -0.05, send: 0.28 }, gtr: { inst: 'steel', vol: -8.5, pan: -0.35, send: 0.1, voicing: 'gtr' }, yq: { inst: 'yangqin', vol: -9, pan: 0.4, send: 0.2, voicing: 'high' }, bass: { inst: 'ebass', vol: -5, send: 0.02 }, str: { inst: 'strings', vol: -13, send: 0.3, voicing: 'pad', att: 0.12 }, drums: { kit: 1, vol: -7.5, send: 0.12, mix: { tanggu: 1, shaker: -4 } }, fx: { kit: 1, vol: -14, send: 0.3 } },
  sections: {
    I: { bars: 4, dyn: 0.86, chords: '6m | 6m | 4 | 5', sx: `6,s 6, 6, 6, 1e 6, 3 2 1 6, | 6,s 6, 6, 6, 1e 2 3 5 3q | 6,s 6, 6, 6, 1e 6, 3 2 1 6, | 5,s 5, 5, 5, 6,e 1 2 3 5q |`, drums: { div: 4, perc: { tanggu: 'X.....x...x.....|X.....x...x.x.xx', shaker: 'o,o,o,o,o,o,o,o,' } }, bass: { bass: '1.......|........|1.......|1...1.1.' }, fx: { div: 1, perc: { bo: 'x...|.*3' } } },
    A: { bars: 8, dyn: 0.88, chords: '6m | 6m7 | 4add9 | 5 | 6m | 1/3 | 2m7 | 37', sx: riffA, bass: { bass: '1.11.1.5|1.11.1a.' }, gtr: { pick: 'x.xUx.xU' }, drums: { div: 4, perc: { kick: 'X.....x.x.......|X.....x.x...x...', snare: '....x.......x...|....x..o....x..o', shaker: 'x,o,x,o,x,o,x,o,', dum: '..........o...o.' }, fill: { kick: 'X.....x.x.......', snare: '....x.....xxxxxx', dum: '........x.x.....' } } },
    B: { bars: 8, dyn: 0.94, chords: '4add9 | 5 | 6m9 | 6m9 | 4add9 | 5 | 1/3 | 37', dizi: `1'q. 2'e 3'h | 2'q. 1'e 2'q 5 | 3'hv ~q 2'e 1' | 6h. 3e 5 | 6q. 1'e 2'q 1' | 2'q. 3'e 2'q 5'/ | 5'q. 3'e 5'h | #5'hv 3'h |`, str: { hold: 1 }, gtr: { pick: 'D.uUD.uU' }, yq: { pick: '12321232', dyn: 0.8 }, bass: { bass: '1..1.15.|1..1.1a.' }, drums: { div: 4, perc: { kick: 'X.....x...x.....', snare: '....x.......x...', shaker: 'x,o,x,o,x,o,x,o,', tamb: '....o.......o...', tanggu: 'x...............|................' }, fill: { kick: 'X...X...X.X.X.X.', snare: '....x...x.x.xxxx' } } },
    // 松一口气：半拍速，贝斯走，木鱼点。让人听得见菜单声
    C: { bars: 8, dyn: 0.78, chords: '6m9 | 6m9 | 27 | 27 | 4^9 | 4^9 | 5s4 | 37', bass: { bass: '1..5..8.|5.3.1.5.' }, gtr: { pick: 'B..2.1.2', dyn: 0.9 }, sx: `0w | 0h 0e 3e 6 1' | 2'ht ~q 0q | 0h 0e 6e 5 3 | 5ht ~q 0q | 0h 0e 1'e 2' 3' | 2'e 1' 6 5 2q 5 | 3q #5 7 3' |`, drums: { div: 4, perc: { kick: 'x.......x.o.....', muyu: '..o.o..o..o.o...', muyuHi: '......o.......o.', tap: '....o.......o...' } } },
    // 只剩鼓和一句问话
    D: { bars: 8, dyn: 0.86, chords: '6m | 6m | 6m | 6m | 4 | 4 | 5 | 37', drums: { div: 4, perc: { tanggu: 'X..x..x.X..x..x.|X..x..x.x.xxx...', tangguRim: '..o..o....o..o..', kick: 'X.......X.......' }, fill: { tanggu: 'X.X.X.XXX.XXXXXX' } }, dizi: `0h 3e 6 1'q | 3'hv ~h | 0h 0e 3'e 2' 1' | 6h. 0q | 0h 6e 1' 2'q | 3'hv ~q 6'q | 5'q. 3'e 2'q 5' | 3'hv ~h |`, bass: { bass: '1.......|........|1.......|........|1.......|1...1...|1...1...|1.1.1111' }, fx: { div: 1, perc: { gong: 'o...|.*7', swell: '....*6|x...|....' } } },
    E: { bars: 8, dyn: 0.96, chords: '4add9 | 5 | 3m7 | 6m | 2m7 | 4add9 | 37s4 | 37', sx: `6s 1' 6 5 6e 1' 2's 1' 6 5 6q | 5s 6 5 3 2e 5 2's 1' 6 1' 2'q | 5's 3' 2' 1' 7e 2' 5's 3' 2' 3' 5'q | 3's 2' 1' 6 1'e 6 3's 5' 3' 2' 1'q | 2's 1' 6 5 4e 6 1's 6 5 3 5q | 6s 5 3 5 6e 1' 2's 3' 2' 1' 6q | 3'e 3' 2' 7 6 7 2'q | 3'ht #5'ht |`, str: { hold: 1 }, gtr: { pick: 'D.uUD.uU' }, bass: { bass: '1.11.115|1.11.1a.' }, drums: { div: 4, perc: { kick: 'X.....x.x.x.....', snare: '....x..o....x...', shaker: 'x,o,x,o,x,o,x,o,', tanggu: '..............x.' }, fill: { kick: 'X...X...X...X...', snare: 'x.x.x.x.xxxxxxxx' } } },
  },
  form: ['I', 'A', 'B', 'C', 'A', 'E', 'D', 'B', 'C'], loopFrom: 1,
};

const boss = {
  id: 'battle_boss', title: '催', bpm: 148, key: 63, space: 'hall',
  tracks: { ost: { inst: 'cello', vol: -3, pan: -0.25, send: 0.18, oct: -1, lead: false }, low: { inst: 'strings', vol: -10, send: 0.25, voicing: 'low', att: 0.05, rel: 0.2 }, sx: { inst: 'sanxian', vol: -3.5, pan: 0.18, send: 0.2 }, zh: { inst: 'zheng', vol: -5, pan: 0.35, send: 0.25 }, dizi: { inst: 'dizi', vol: -4, send: 0.32 }, choir: { inst: 'choir', vol: -11, send: 0.45, voicing: 'pad', att: 0.2 }, bass: { inst: 'ebass', vol: -4.5, send: 0.02 }, drums: { kit: 1, vol: -7, send: 0.16, mix: { shaker: -5 } }, fx: { kit: 1, vol: -12, send: 0.4 } },
  sections: {
    I: { bars: 4, dyn: 0.88, chords: '6m | 6m | 6m | 37', bass: { bass: '1..1..1.' }, drums: { perc: { tanggu: 'X..x..x.|X..x..x.|X..x..x.|X.xxxxxx' } }, fx: { div: 1, perc: { gong: 'x...|.*3', swell: '....|....|.x..|....' } }, zh: `0w | 0h 3's 2' 1' 7 6 5 3 2 | 0w | 0w |` },
    // 3-3-2 的催促：在吗、急、尽快
    A: { bars: 8, dyn: 0.9, chords: '6m | 6m | 4 | 37 | 6m | 6m | 2m | 37', ost: `6,e* 6,* 1* 6,* 6,* 2* 6,* 1* | 6,e* 6,* 3* 6,* 6,* 2* 6,* 1* | 4,e* 4,* 1* 4,* 4,* 3* 4,* 1* | 3,e* 3,* 7,* 3,* 3,* #5,* 3,* 7,* | 6,e* 6,* 1* 6,* 6,* 2* 6,* 1* | 6,e* 6,* 3* 6,* 6,* 5* 6,* 3* | 2,e* 2,* 6,* 2,* 2,* 4,* 2,* 6,* | 3,e* 3,* 7,* 3,* 3,* #5,* 3,* 7,* |`,
      bass: { bass: '1..1..1.|1..1..1a' }, sx: `6q. 6e 1' 6 5q | 3'q. 2'e 1'h | 6q. 5e 3 5 6q | 7ht #5ht | 6q. 6e 1' 6 5q | 3'q. 5'e 3'h | 4'q. 3'e 2' 1' 6q | 7ht 3'ht |`, drums: { perc: { kick: 'X..x..x.', snare: '...x..x.|...x..xx', shaker: 'xoxoxoxo', tanggu: 'x.......' }, fill: { kick: 'X..x..x.', tanggu: 'x..x..xx', snare: 'r..r..rr' } } },
    B: { bars: 8, dyn: 0.98, chords: '4 | 5 | 6m | 6m/5 | 4 | 5 | 37s4 | 37', low: { hold: 1, n: 3 }, choir: { hold: 1, n: 3 }, dizi: `3e* 6* 1'* 3'* ~h | 2'q. 5e 2'q 5'/ | 3'hv ~q 1'e 3' | 3'h. 0q | 3e* 6* 1'* 6'*/ ~h | 5'q. 3'e 2'q 5' | 6'h/ 3' | #5'hv ~h |`, zh: { pick: '1232.232', range: [66, 84], dyn: 0.8 }, bass: { bass: '11.11.1.|11.11.a.' }, drums: { perc: { kick: 'X..x..x.', snare: '....x...', tamb: 'o.o.o.o.', tanggu: 'x.....x.' }, fill: { tanggu: 'x.x.xxxx', snare: '....xxrr' } }, fx: { div: 1, perc: { bo: 'x...|.*3' } } },
    // 台词段：空出中频
    C: { bars: 8, dyn: 0.76, chords: '6m9 | 6m9 | b7 | b7 | 4^7 | 4^7 | 37 | 37', bass: { bass: '1.......|....1.1.' }, low: { hold: 1, n: 3, dyn: 0.8 }, zh: `0w | 0h 0e 3'e 1' 6 | 0w | 0h 0e 4'e 2' b7 | 0w | 0h 0e 3'e 1' 5 | 7qv 0h. | #5qv 0h. |`, drums: { perc: { tanggu: 'x.......|....o.o.', muyu: '..o..o..', heart: 'x.o.....' }, fill: { tanggu: 'o.o.xxXX' } }, fx: { div: 1, perc: { swell: '....*6|x...|....' } } },
    E: { bars: 8, dyn: 1, chords: '6m | 4 | 1/5 | 5 | 6m | 4 | 2m | 37', sx: `6s 6 6 6 1'e 6 3's 3' 3' 2' 1'e 6 | 6s 6 6 5 3e 5 6s 6 1' 6 5e 3 | 5s 5 5 6 1'e 3' 5's 5' 3' 2' 1'e 5 | 2's 2' 2' 1' 6e 1' 2's 2' 3' 5' 2'q | 6's 6' 5' 3' 1'e 3' 6's 6' 5' 3' 1'q | 6's 5' 3' 1' 6e 1' 3's 2' 1' 6 5q | 4's 4' 3' 2' 1'e 6 4's 3' 2' 1' 6q | 7ht 3'q #5' |`, choir: { hold: 1, n: 3 }, low: { hold: 1, n: 3 }, bass: { bass: '1.11.11.|1.11.1a.' }, drums: { perc: { kick: 'X..x..x.|X..x.x..', snare: '..x...x.', shaker: 'xxxxxxxx', tanggu: 'x..x....' }, fill: { tanggu: 'xxxxxxxx', snare: 'r.r.r.rr' } } },
  },
  form: ['I', 'A', 'B', 'C', 'A', 'E', 'C', 'B', { s: 'E', dyn: 1.02 }], loopFrom: 1,
};

// 罗荃：酒店那支曲子，灯一关，露出底下的探戈
const luo = {
  id: 'battle_luoquan', title: '定风', bpm: 124, key: 60, space: 'hall',
  tracks: { vb: { inst: 'vibes', vol: -2, pan: 0.25, send: 0.35 }, ep: { inst: 'epiano', vol: -10, pan: -0.3, send: 0.2, voicing: 'keys' }, vc: { inst: 'cello', vol: -4, pan: -0.1, send: 0.3, oct: -1 }, pno: { inst: 'piano', vol: -8, pan: 0.1, send: 0.2, voicing: 'keys' }, str: { inst: 'strings', vol: -11, send: 0.35, voicing: 'pad', att: 0.08, rel: 0.25 }, glass: { inst: 'glass', vol: -11, send: 0.6 }, bass: { inst: 'ebass', vol: -5, send: 0.03 }, drums: { kit: 1, vol: -8.5, send: 0.18 }, fx: { kit: 1, vol: -12, send: 0.5 }, xiao: { inst: 'xiao', vol: -7, pan: -0.3, send: 0.6, oct: 1 } },
  sections: {
    // 微笑
    I: { bars: 8, dyn: 0.74, chords: '6m9 | 6m9 | 2m9 | 2m9 | 57 | 1^7 | 2h7 | 37b9', vb: `3q. 1'e 7 6 ~q | 3h. 0q | 4q. 6e 1' 7 ~q | 6h. 0q | 5q. 7e 4' 2' ~q | 3'h. 0q | 4'q. 2'e 1' b6 ~q | 7q 1'e 7 #5h |`, ep: { pick: 'C..C..C.|..C..C..' }, bass: { bass: '1..5..5.' }, drums: { perc: { brush: 'o,o,o,o,', tangguRim: 'o..o..o.' } } },
    A: { bars: 8, dyn: 0.9, chords: '6m9 | 6m9 | 2m9 | 2m9 | 57 | 1^7 | 2h7 | 37b9', vc: `3q. 1'e 7 6 ~q | 3hv ~q 0q | 4q. 6e 1' 7 ~q | 6hv ~q 0q | 5q. 7e 4'/ 2' ~q | 3'hv ~q 0q | 4'q./ 2'e 1' b6 ~q | 7q 1'e 7 #5h |`, pno: { pick: 'B..CB.C.|B..CB.C.' }, str: { pick: 'C..C..C.', dyn: 0.7 }, bass: { bass: '1..1..5.|1..1..a.' }, drums: { perc: { tanggu: 'X..x..x.', snare: '......x.|......xx', kick: 'X..x..x.', brush: 'x,x,x,x,' } }, fx: { div: 1, perc: { bo: 'o...|.*7' } } },
    // 定风：所有东西突然停住，只剩镜面
    S: { bars: 4, dyn: 0.62, chords: '1^7#11 | 1^7#11 | b7^7#11 | 37b9', glass: { hold: 1, n: 3 }, vb: `0h 0e 7e 0q | 0w | 0h 0e 2'e 0q | 0w |`, xiao: `0w | 0h 5,e 1 2q | ~h 0h | 0w |`, fx: { perc: { tick: 'o.......|....o...', swell: '........|........|........|x.......' } } },
    B: { bars: 8, dyn: 0.98, chords: '4^7 | 5 | 3m7 | 6m9 | 2m7 | 2h7 | 37s4 | 37', str: { hold: 1 }, vc: `1'h/ 6q 1' | 2'q. 1'e 7q 5 | 7h/ 5q 7 | 1'h. 0q | 4'q. 3'e 2'q 1' | 4'q./ 2'e b6h | 6h 3' | #5hv ~h |`, vb: { pick: '1.2.1.3.', range: [67, 86], dyn: 0.8 }, pno: { pick: 'B43212b2', dyn: 0.8 }, bass: { bass: '1..1.15.|1..1.1a.' }, drums: { perc: { kick: 'X..x..x.', snare: '....x...', tanggu: 'x.....xx', shaker: 'xoxoxoxo' }, fill: { tanggu: 'x.xxxxxx', snare: 'r.r.rrrr' } }, fx: { div: 1, perc: { bo: 'o...|.*7' } } },
    // 他几乎说服了你：转大调的四小节
    P: { bars: 8, dyn: 0.7, chords: '4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5/4 | 37s4 | 37', pno: [{ mel: `6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h. 0q | 6h. 5e 3 | 2h. 0q | 3h 6 | #5h. 0q |` }, { pick: 'B...3.2.', dyn: 0.7, range: [50, 64] }], glass: { hold: 1, n: 3 }, bass: { bass: '1.......' }, drums: { perc: { tick: 'o.......', tock: '....o...' }, fill: { tanggu: 'o...x.xX' } } },
  },
  form: ['I', 'A', 'B', 'S', 'A', 'P', 'B', { s: 'A', key: 1, dyn: 1.03 }, 'S'], loopFrom: 1,
};

// 再使点劲：主题的悲壮变奏。五层，和弦与主题一致——
// 层数一层层抽掉以后，剩下的那架钢琴弹的就是《等风停》本身。
const fin = {
  id: 'battle_final', title: '再使点劲', bpm: 92, key: 62, space: 'valley',
  tracks: {
    pno: { inst: 'piano', vol: -3, pan: 0.05, send: 0.3, voicing: 'keys', layer: 1 }, glass: { inst: 'glass', vol: -13, send: 0.5, layer: 1 },
    vc: { inst: 'cello', vol: -5, pan: -0.18, send: 0.32, oct: -1, layer: 2 }, xiao: { inst: 'xiao', vol: -7, pan: 0.15, send: 0.45, layer: 2 },
    str: { inst: 'strings', vol: -10.5, send: 0.35, voicing: 'pad', layer: 3, att: 0.15 }, bass: { inst: 'ebass', vol: -6, send: 0.03, layer: 3 }, harp: { inst: 'zheng', vol: -10, pan: 0.35, send: 0.28, voicing: 'zheng', layer: 3 },
    drums: { kit: 1, vol: -7, send: 0.22, layer: 4, mix: { shaker: -4 } }, hi: { inst: 'strings', vol: -12, send: 0.4, att: 0.12, oct: 1, layer: 4 },
    sx: { inst: 'sanxian', vol: -6, pan: 0.25, send: 0.2, layer: 5 }, choir: { inst: 'choir', vol: -10, send: 0.45, voicing: 'pad', layer: 5, att: 0.3 }, boom: { kit: 1, vol: -10, send: 0.35, layer: 5 },
  },
  sections: {
    A: { bars: 8, dyn: 0.84, chords: '4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 5 | 4^9 | 5s4 5', pno: [{ mel: `6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h | 3q. 2e 1q 2 | 2h 0e 5,e 1 2 |` }, { pick: 'B.4.3.4.', dyn: 0.72, range: [50, 65] }], glass: { hold: 1, n: 3 },
      vc: `1'h. 6e 1' | 7h. 0q | 5h. 7e 5 | 1'hv ~q 0q | 4'h 1' | 1'h 7 | 6hv ~h | 1'h 7 |`, str: { hold: 1 }, bass: { bass: '1..1..1.|1..1..a.' }, harp: { div: 4, pick: '1234123412341234', dyn: 0.7 },
      drums: { div: 4, perc: { tanggu: 'X.....x...x.....|X.....x...x.x.x.', kick: 'X.......X.......', snare: '........x.......', shaker: 'o,o,o,o,o,o,o,o,' } }, hi: `3h 5 | 5w | 7h 5 | 5h 3 | 4h 6 | 1'h 2' | 5h 3 | 5w |`,
      sx: `6s 6 6 6 6 6 5 3 6 6 6 6 5 5 3 3 | 2s 2 2 2 5 5 5 5 2 2 5 5 5, 5, 1 2 | 3s 3 3 3 5 5 7 7 3 3 3 3 2 2 1 1 | 6,s 6, 6, 6, 1 1 3 3 6 6 6 6 3 3 1 1 | 5s 5 5 3 2 2 1 1 2 2 3 3 5 5 6 6 | 2s 2 2 2 5 5 5 5 5 5 5 5 2 2 2 2 | 3s 3 3 2 1 1 1 1 6, 6, 1 1 2 2 3 3 | 2s 2 2 2 5 5 5 5 5, 5, 5, 5, 1 1 2 2 |`, choir: { hold: 1, n: 3 }, boom: { div: 1, perc: { boom: 'x...|....', gong: 'o...|....*7' } } },
    B: { bars: 8, dyn: 0.94, chords: '4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5s4 37 | 6m9 | 2m9 5s4', pno: [{ mel: `1'h. 6e 1' | 2'q. 1'e 6q 5 | 5h. 3e 5 | 6h. 5e 6 | 1'h. 6e 1' | 2'q. 3'e 2'q 7 | 3'h. 1'e 6 | 2'h. 0q |` }, { pick: 'B.4.3.4.', dyn: 0.72, range: [50, 65] }], glass: { hold: 1, n: 3 },
      xiao: `1'h.v 6e 1' | 2'q. 1'e 6q 5 | 5h.v 3e 5 | 6h. 5e 6 | 1'h.v 6e 1' | 2'q. 3'e/ 2'q 7 | 3'hv ~q 1'e 6 | 2'hv ~q 0q |`, vc: `6h 1' | 7w | 5h 7 | 1'w | 6h 1' | 1'h 7 | 1'hv 6 | 1'w |`, str: { hold: 1 }, bass: { bass: '1..1..1.|1..1..a.' }, harp: { div: 4, pick: '1234123412341234', dyn: 0.75 },
      drums: { div: 4, perc: { tanggu: 'X..x..x...x.....|X..x..x...x.xxxx', kick: 'X.......X.......', snare: '....x.......x...', shaker: 'x,o,x,o,x,o,x,o,' } }, hi: `1'h. 6e 1' | 2'q. 1'e 6q 5 | 5h. 3e 5 | 6h. 5e 6 | 1'h. 6e 1' | 2'q. 3'e 2'q 7 | 3'h. 1'e 6 | 2'h. 0q |`,
      sx: `1's 1' 1' 1' 6 6 6 6 1' 1' 1' 1' 5 5 6 6 | 2's 2' 2' 2' 5 5 5 5 6 6 6 6 5 5 5 5 | 5s 5 5 5 7 7 7 7 5 5 5 5 3 3 5 5 | 6s 6 6 6 1' 1' 1' 1' 3' 3' 3' 3' 1' 1' 6 6 | 1's 1' 1' 1' 6 6 6 6 1' 1' 1' 1' 3' 3' 3' 3' | 2's 2' 2' 2' 5 5 5 5 2' 2' 2' 2' 3' 3' 3' 3' | 3's 3' 3' 3' 1' 1' 1' 1' 6 6 6 6 1' 1' 1' 1' | 2's 2' 2' 2' 6 6 6 6 2' 2' 2' 2' 5 5 5 5 |`, choir: { hold: 1, n: 3 }, boom: { div: 1, perc: { boom: 'x...|x...', bo: 'x...|....*7' } } },
    // 喘不上气：低音往下掉
    C: { bars: 8, dyn: 0.88, chords: '6m9 | 6m9/5 | 4^7 | 4m6 | 1/3 | 2m9 | 37s4 | 37', pno: [{ mel: `0e 3e 6 1' 3'h | 5'q. 3'e 1'h | 3'q. 2'e 1'q 6 | 2'q. 1'e b6h | 5h. 3e 5 | 6q. 5e 4h | 6h 3 | #5h. 0q |` }, { pick: 'B.4.3.4.', dyn: 0.72, range: [50, 65] }], glass: { hold: 1, n: 3 }, vc: `6,h/ 1q 3 | 5h. 3q | 6hv 5q 3 | 4h/ 1 | 5hv 3 | 4h 6 | 3h 6, | 7,h #5, |`, str: { hold: 1 }, bass: { bass: '1..1..1.' }, harp: { div: 4, pick: '1.3.2.4.1.3.2.4.', dyn: 0.75 },
      drums: { div: 4, perc: { tanggu: 'X.....X.....X...', shaker: 'o,o,o,o,o,o,o,o,', tangguRim: '..o...o.o...o.o.' }, fill: { tanggu: 'X.x.X.x.XxXxXXXX', snare: '........x.x.xxxx' } }, choir: { hold: 1, n: 3 }, boom: { div: 1, perc: { boom: 'x...|....', swell: '....*6|x...|....' } } },
  },
  form: ['A', 'B', 'C', { s: 'A', dyn: 1.04 }, { s: 'B', key: 0, dyn: 1.04 }, { s: 'C', dyn: 1.04 }],
};
export default [battle, boss, luo, fin];
