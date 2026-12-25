// The editor's rules, for every module that lets somebody speak: one set of quotation marks, nothing that gives the ending away, no worn-out jokes, no real brands, nobody unwell.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const root = new URL('../js/', import.meta.url).pathname, walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
const files = [...walk(root + 'game'), ...['char_barks', 'traffic_barks'].map((n) => root + `actors/${n}.js`), root + 'world/metro.js', root + 'world/metro/crowd.js'];
const L = files.flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)].map((m) => ({ f: path.relative(root, f), t: m[1] ?? m[2] ?? '' })).filter((l) => /[\u4e00-\u9fff]{2}/.test(l.t)));
const hits = (re, skip = () => false) => L.filter((l) => re.test(l.t) && !skip(l)).map((l) => l.f + '：' + l.t);
test('enough people talk', () => assert.ok(L.length > 3000, String(L.length)));
test('the last scene is not given away: nobody else says that the ship stayed, or that it is not running', () => {
  const end = (l) => /missions\/(m8|coda)\.js/.test(l.f); assert.deepEqual(hits(/船没动|海走了|海走远|海出去了/, end), []); assert.deepEqual(hits(/又没跑|又不会跑/, end), []);
  const m8 = fs.readFileSync(root + 'game/missions/m8.js', 'utf8'), a = m8.indexOf('船没动，是海走了。'), b = m8.indexOf('那就开船去追。'); assert.ok(a > 0 && b > a && b - a < 260); assert.match(fs.readFileSync(root + 'game/missions/coda.js', 'utf8'), /追上了吗？[\s\S]{0,60}急什么。它又没跑。/);
});
test('nobody is ill or worse, no real brands', () => assert.deepEqual(hits(/去世|葬|坟|癌|病人|生病|投胎|尸|打雷|雷声|手枪|子弹|微信|支付宝|钉钉|抖音|淘宝|美团|饿了么|滴滴|星巴克|麦当劳|特斯拉|比亚迪|保时捷|奔驰|宝马/), []));
test('no jokes about bodies', () => assert.deepEqual(hits(/最胖|死胖|秃头|矮子|丑八怪|那么丑/), []));
test('one style of quotation marks', () => assert.deepEqual(hits(/[“”]/), []));
test('worn phrases stay rare', () => { for (const [re, n] of [[/有感情/, 1], [/人生/, 3], [/缘分/, 2], [/也是一种/, 2], [/灵魂|治愈|诗和远方|岁月静好/, 0], [/驾照是抽奖/, 1]]) { const h = hits(re); assert.ok(h.length <= n, `${re} ${h.join(' ')}`); } });
test('nobody repeats somebody else word for word', () => { const by = new Map(); for (const l of L) { const t = l.t.replace(/^[^|]{1,12}\|/, '').replace(/^\{?\w\}?\|/, ''); if ([...t].length < 9 || /[<{]|^\/|备注|海走了/.test(t) || !/[。！？…]$/.test(t)) continue; if (!by.has(t)) by.set(t, new Set()); by.get(t).add(l.f); } assert.deepEqual([...by].filter(([, s]) => s.size > 1).map(([t, s]) => t + ' ' + [...s].join()), []); });
test('老陈 fits the subtitle box', async () => { const { LINES } = await import('../js/game/wanted_lines.js'); assert.deepEqual(Object.values(LINES).flat().filter((l) => [...l].length > 26), []); });
