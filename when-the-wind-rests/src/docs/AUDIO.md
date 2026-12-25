# 声音（js/audio/）

全部 WebAudio 现场合成，没有采样文件。试听页 `dev/audio.html`。

## 用法
```js
import audio, {akunChart, resolve} from './audio/index.js'
audio.unlock()                      // 必须在用户手势里；之前调的 music/ambience 会记住，解锁后补放
audio.music('erhai', {fade:1.5, layers, restart, delay})   // 同一首正在放=什么都不做；新曲备好才换，旧曲不断
audio.jingle('victory')             // 压住背景乐放一次再浮回来。用 music('victory') 会顶掉背景乐
audio.preload(['battle'])           // 进战斗/切图前调，免得等音色渲染（首次约 0.1–2.6 秒）
audio.stop(1); audio.duck(true|false|0..1); audio.setMuffle(0..1, 秒); audio.setLayers(n, 秒)
audio.sfx('step', {surface:'stone|wood|grass|snow|water|paper|dirt|carpet'})
audio.sfx(id, {vol, pan, rate, delay, far})  // far=远处（多混响）；返回 {stop()}
audio.ambience('erhai' | ['erhai','night'] | null, {fade}); audio.setWind(0..2)   // 1=正常风
audio.setSpace('room|wood|hall|valley|alley|water|dead')   // 音效所在空间
audio.vol.music / .sfx / .amb / .master = 0..1
audio.beatClock.t / .beat / .bar / .phase / .bpm / .at(e.timeStamp)   // 已扣输出延迟
```
未知 id 静默跳过，记在 `audio.unknown`。别名全在 `index.js` 顶部的 `ALIAS`。

## 音乐（54 首）
| id | 曲名 | 长度 | 层数 |
|---|---|---|---|
| `theme` | 等风停 | 164s | 4 |
| `theme_full` | 等风停（人民路全奏） | 161s | 1 |
| `theme_credits` | 收到（片尾） | 197s | 1 |
| `letter` | 见字如面 | 124s | 2 |
| `rain` | 每一场雨 | 125s | 1 |
| `office` | 23:47 | 86s | 2 |
| `oldtown` | 人民路 | 122s | 3 |
| `oldtown_night` | 打烊以后 | 117s | 3 |
| `shop` | 有信慢递 | 108s | 3 |
| `erhai` | 洱海 | 115s | 3 |
| `ride` | 风火轮 | 128s | 1 |
| `dye` | 一千种蓝 | 112s | 3 |
| `cangshan` | 玉局峰 | 99s | 3 |
| `snow` | 睡了十一个小时 | 96s | 2 |
| `shuanglang` | 海东的月亮 | 98s | 3 |
| `hotel` | 满意度 98.6% | 88s | 1 |
| `maze_wind` | 循环巷 | 100s | 2 |
| `maze_dye` | 染布阵 | 122s | 1 |
| `maze_fog` | 云雾径 | 103s | 2 |
| `maze_hotel` | 静音楼 | 94s | 2 |
| `battle` | 再顶一下，还是歇 | 118s | 1 |
| `battle_boss` | 催 | 110s | 1 |
| `battle_luoquan` | 定风 | 124s | 1 |
| `battle_final` | 再使点劲 | 125s | 5 |
| `ayun` | 玉局峰上的人 | 116s | 3 |
| `xiaoman` | 小满 | 99s | 2 |
| `sad` | 最优解 | 128s | 2 |
| `tender` | 你走那天的蓝 | 117s | 2 |
| `seabed` | 海底的路 | 206s | 1 |
| `game_akun` | 没写完的那首（阿坤） | 140s（只放一次） | 1 |
| `victory` | 解开了 | 8s（只放一次） | 1 |
| `defeat` | 歇会儿 | 14s（只放一次） | 1 |
| `dream` | 梦里没有工位 | 57s | 1 |
| `gale` | 大风 | 92s | 2 |
| `letter_theme` | 每一场雨，我都收到了 | 74s | 1 |
| `reunion` | 松手 | 147s | 1 |
| `luo` | 罗总 | 80s | 1 |
| `luo_night` | 一整面玻璃 | 53s | 1 |
| `shenzhen` | 礼拜五上午 | 86s | 1 |
| `main_soft` | 等风停（一把吉他） | 103s | 4 |
| `theme_walk` | 又一个礼拜 | 89s | 1 |
| `feast` | 两张桌子拼起来 | 92s | 1 |
| `market` | 赶街 | 77s | 1 |
| `inn` | 松弛感日报 | 65s | 1 |
| `nowind` | 无风 | 64s | 1 |
| `wind_return` | 全开了 | 82s | 1 |
| `snow_morning` | 很厚的光 | 116s | 1 |
| `story` | 从前有个姑娘 | 146s | 2 |
| `erhai_night` | 洱海（夜） | 133s | 3 |
| `shop_night` | 有信慢递（炭炉边） | 88s | 3 |
| `oldtown_soft` | 人民路（清早） | 78s | 3 |
| `ride_soft` | 风火轮（慢慢开） | 78s | 1 |
| `ranfang_night` | 第二道茶 | 82s | 3 |
| `xizhou_night` | 田埂上的月亮 | 74s | 3 |

别名：`title`→theme　`menu`→theme　`main`→theme　`credits`→theme_credits　`town`→oldtown　`night`→oldtown_night　`lake`→erhai　`erhai_day`→erhai　`mountain`→cangshan　`moon`→shuanglang　`xizhou`→dye　`zhoucheng`→dye　`ranfang`→dye　`maze_moon`→maze_hotel　`boss`→battle_boss　`final`→battle_final　`luoquan`→battle_luoquan　`akun`→game_akun　`reunion_soft`→rain　`luozong`→luo　`sea`→seabed

**动机**：风动机 `5, 1 2 | 6 — 5 3 | 2 —`，停在 2，悬着；雨动机是它的倒影，往下落到 1。标题版始终停在 2，落到 1 留给 theme_full、letter_theme、reunion、rain、main_soft、片尾等处。素材在 `songs/motifs.js`。

**battle_final 五层**：5 全开 → 4 去三弦/合唱/重鼓 → 3 去鼓 → 2 只剩钢琴+大提琴+箫 → 1 只剩钢琴弹主题。玩家每「歇」一次 `setLayers(n-1, 3)`。**离开后记得 `setLayers(99)`**，层数是全局的，会带到下一首。

打鼓时放的不是现场合成的 `game_akun`，是 `js/audio/akun_track.js`（1.2 MB 的现成伴奏：加了唱、拍手和真的停顿）。它由 `tools/audio/akun_song.py` 从 `game_akun` 生成；改了曲子、鼓点或 `HOLD` 要重跑。取不到时退回 `game_akun`，不停顿。

现成伴奏都走 `audio.track(名字)`（`akun` `night` `wind`，表在 `index.js` 的 `TRACKS`）+ `audio.playTrack(tr, {from, lead, keep})`；打鼓用 `audio.hit(音效或鼓件名, {at, vol, rate, pan, far})`：不给 `at` 立刻从低延迟那条路响，给了就按 `audio.ctx` 的秒数准点排上。

**game_akun** 的段落、速度（88）、副歌鼓点和 `ui/mini/akun.js` 的谱面对齐，改一边要改另一边。`akunChart`（4 轨，从主旋律挑音，间隔 ≥0.33 秒）是备用谱，目前小游戏没用它。

## 环境声（35）
`town` `town_night` `erhai` `wind` `wind_strong` `night` `birds` `mountain` `snow` `rain` `drizzle` `office` `market` `village` `underwater` `room` `hotel` `stream` `paper` `city` `rain_city` `office_hum` `field` `field_night` `fire` `forest` `forest_wind` `morning` `mountain_eve` `still` `still_harbor` `yard` `yard_soft` `birds_snow` `plane`

别名：`lake`→erhai　`waves`→erhai　`lake_night`→erhai+night　`erhai_night`→erhai+night　`oldtown`→town　`crowd`→town　`oldtown_night`→town_night　`night_street`→town_night　`insects`→night　`crickets`→night　`bird`→birds　`cangshan`→mountain　`water`→underwater　`under`→underwater　`seabed`→underwater　`shop`→room　`dye`→village　`xizhou`→village　`zhoucheng`→village　`fair`→market　`gale`→wind_strong

## 音效（163）
`page` `stamp` `seal` `envelope` `abacus` `write` `ui_move` `ui_ok` `ui_back` `ui_open` `ui_close` `ui_error` `ui_choice` `text` `toast` `coin` `item` `levelup` `save` `quest` `ticket` `receipt` `phone_ding` `phone_ding2` `phone_buzz` `phone_send` `phone_ring` `alarm` `step_stone` `step_wood` `step_grass` `step_snow` `step_water` `step_paper` `step_dirt` `step_carpet` `door_open` `door_shut` `door_auto` `bell_door` `bell_bike` `bell_wind` `bell_temple` `cat_meow` `cat_purr` `cat_happy` `bird` `cormorant` `keyboard` `keyboard_burst` `mouse` `ebike_start` `ebike_horn` `brake` `luggage` `splash` `drip` `stone_crack` `fry` `pour` `sip` `eat` `cup` `umbrella` `paper_fly` `gust` `camera` `ink_roll` `print_rub` `print_peel` `burn` `oar` `plane` `dog` `crowd_laugh` `alarm_p0` `beads_break` `bell_small` `box_open` `bump` `car_leave` `car_quiet` `chapter` `coffee` `color_bloom` `dingfeng_on` `dingfeng_off` `dip` `elevator` `emote` `enter_key` `green` `guitar_loop` `guitar_start` `hangup` `headphone_on` `headphone_off` `kickstand` `match` `nav_ding` `order_done` `paper_big` `paper_huge` `pat` `phone_desk` `phone_dial` `phone_off` `phone_old` `plane_ding` `record_scratch` `run` `sea_open` `water_far` `shuffle` `sit_soft` `sneeze_big` `stomach` `switch` `voice_play` `wind_huge` `wood` `dong` `da` `rooster` `rope_creak` `hit_light` `hit_heavy` `hit_enemy` `wrench` `badge` `cloth` `swing` `skill_wind` `skill_flower` `skill_snow` `skill_moon` `ink` `paper_tear` `paper_ash` `loosen` `overload` `timing_good` `timing_perfect` `timing_miss` `guard` `rest` `leisure` `tension` `heal` `buff` `debuff` `jiama_burn` `combo` `tea_combo` `turn` `encounter` `flee` `urge` `boss_in` `silence` `rhythm_hit` `rhythm_perfect` `rhythm_miss`

别名（`id@音量@速率`）：`click`→ui_ok　`ok`→ui_ok　`confirm`→ui_ok　`back`→ui_back　`cancel`→ui_back　`move`→ui_move　`tick`→ui_move　`open`→ui_open　`close`→ui_close　`error`→ui_error　`type`→text　`ding`→phone_ding　`notify`→phone_ding　`message`→phone_ding　`msg`→phone_ding2　`send`→phone_send　`vibrate`→phone_buzz　`phone_buzz_soft`→phone_buzz@.45　`pay_ding`→coin　`step`→step_stone　`meow`→cat_meow　`cat`→cat_meow　`purr`→cat_purr　`paper`→page　`page_turn`→page　`postmark`→stamp　`wax`→seal　`pen`→write　`typing`→keyboard_burst　`door`→door_open　`bell`→bell_door　`windchime`→bell_wind　`chime`→bell_wind　`gong`→bell_temple　`tea`→pour　`water`→splash　`crack`→stone_crack　`wind`→gust　`wind_far`→gust@.4@.8　`trike`→ebike_start　`ebike`→ebike_start　`horn`→ebike_horn　`suitcase_loop`→luggage　`shutter`→camera　`sizzle`→fry　`fire`→burn　`umbrella_open`→umbrella　`print`→print_rub　`rub`→print_rub　`roll`→ink_roll　`join`→quest　`tear`→paper_tear　`ash`→paper_ash　`good`→timing_good　`perfect`→timing_perfect　`miss`→timing_miss　`break`→overload　`collapse`→overload　`loose`→loosen　`shield`→guard　`hit`→hit_light　`wrench_hit`→wrench　`splash_ink`→ink　`flower`→skill_flower　`snow`→skill_snow　`moon`→skill_moon　`get`→item　`reward`→item

## 改谱与检查
记谱法写在 `compose.js` 开头。在项目根目录跑：
- `node --experimental-default-type=module tools/audio/ids.mjs -v`：扫全工程，缺 id 则退出码 1
- 同样方式跑 `check.mjs`：小节拍数、强拍与和弦、撞音、音域
- `python3 tools/audio/render.py <id…> --gain --png`：离线渲染，量响度/削波/爆音/频谱，写回 `loudness.js`，图在 `shots/audio/`
- `stems.py` 看各轨配比；`live.py` 真实播放冒烟；`calibrate.mjs` 改音色后重新校准
