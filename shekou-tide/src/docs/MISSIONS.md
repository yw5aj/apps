# Missions, gigs and save — API for peers + design notes
Original story and characters; every mission is written for this game (see STORY.md).

## For UI / camera / audio authors
`ctx.missions`
- `active` → `null | {id, name, kind:'main'|'gig', stage, stages, stageName, state:'run'|'failed'}`
- `objective` → one stable object `{text, sub, target:{x,z}|null, timer:null|{left,total,label}, progress:null|{i,n,label}, meters:[{label,v 0..1,color,bad}], hint}`; `text===''` = nothing to show.
- `markers` → `[{x,z,kind,label,color,id,y?}]`, kinds `objective car person mission gig race shop garage photo stunt cap gate danger`. 3D beacons are drawn by the missions module; the UI only needs map/minimap/edge-of-screen icons.
- `prompt` → `null | {key:'interact', text}`: context action near a marker (E / button).
- `start(id)`, `retry()` (last checkpoint), `restart()`, `skip()` (allowed after 3 fails), `quit()`, `resume()` (saved checkpoint), `canStart(id)`.
- `newGame()`, `continueGame()`, `freeRoam()` all land the player on foot at a kerb with a van within a few steps and **no mission running**. `speaking` is true while somebody talks (ambient barks should wait).
- `list()` → `[{id,name,kind,desc,unlocked,done,medal:0..3,best,where:{x,z}}]` ; `completion()` → `{pct, parts:[{label,n,of}]}` ; `messages` → newest first `[{who,text,t,read}]`.
- `phoneApps()` → `[{id,name,icon,badge,items:[{id,title,sub,locked,medal,action:()=>void}]}]`.
Bus events: `mission:start {id,name}`, `mission:step {id,stage,name}`, `mission:win {id,name,medal,score,money,lines:[[label,value]..],unlocks:[..]}`,
`mission:fail {id,name,reason,fails,canSkip}`, `mission:end {id}`, `phone:message {who,text}`, `choice:open {q,opts,pick(i)}`, `unlock {id,name}`, `collect {kind,n,of}`, `credits:start {lines}`, `sign {who,sign,text}` (老魏's hand signal: left right up fist wave circle), `minigame {…}`.
If `ctx.ui` has no results screen the module offers retry/skip itself through `ctx.ui.choice`.

## Module map
`missions.js` host (registry, rewards, phone, free-roam markers) · `missions/runner.js` generator runner and all steps · `dialogue.js` one-voice queue · `places.js` named places, routes, gates · `kit.js` the only file that calls peers · `fx3d.js` beacons, gates, caps · `world.js` caps, photos, jumps, soda van · `m1…m8, coda` story · `gigs/*` side work · `save.js`.
A stage is a generator resumed once per frame. Not resuming it *is* pause; every stage start (and `checkpointNow`) is a snapshot, which `retry()` restores.

## Free roam comes first
- Nothing starts by itself. Story chapters start from their marker or the phone, can be left at any moment (`quit()`), and a saved checkpoint is offered as 「接着做」 on the marker instead of being forced on 继续. After chapter 8 the coda waits at the dock.
- Open from the first minute: the whole map, every ambient car and boat, all races, 打车, 外卖, 冲摊, 追逃单, ramps, caps, photo spots, respray and garage. The story only adds bonuses: 糖水餐车 and its gig, plus cars in the garage (海珀 GT and others). Story chapters open in order.
- Starting a chapter from the phone far away skips the commute; a job taken without a car lends one.
- `roam.js` puts one small thing ahead of you after about 18 s of driving, out of a shuffled bag: a passenger (sometimes with a change of mind), a racer to honk at, a runaway coconut cart, a dead car to push, a truck shedding boxes, kids who want a drift, a dare at a ramp, 高俊 paying whoever overtakes him, patrols chasing somebody else. It is only an object plus a map pin. No popup, no timer, no penalty; drive past and it leaves. It keeps quiet while patrols chase you. `roam.force(kind)` brings one on for tests.
- Good deeds add up (`stats.finds`): 5 → respray ¥50, 12 → 老陈 lets a first star go once, 25 → the roadster.
- Races and far-away jobs start on the spot (a cut, no commute) in whatever you came in. Nothing starts while patrols are after you.
- 瓶盖线索 on the phone lists hints for the nearest caps; caps and photo spots are the ones props.js hides.

## Fairness rules (all missions)
- Warn first, fail later: leaving the area or the car shows a countdown and a line from a character, then a soft fail.
- After each fail at one spot, timers grow 12 %, rivals slow 8 %, trails widen 20 % (max ×4 steps). After three fails the stage can be skipped (medal capped at bronze).
- Timers and medal lines are computed from the real route length on the map, never typed in as seconds.
- A finished story mission is always at least bronze. Replay from the phone keeps the best medal; replay pays 35 %.

## Story missions
| # | Verb | 10-second loop | Twist | How you fail | Score |
|---|---|---|---|---|---|
| 1 靠岸 | get going | aim at the next bend, follow the caps, keep the tired van above walking pace | it stalls when slow: slap the dashboard; last bowl is poured at seven | only by losing the van | time, caps, drift, stalls |
| 2 趁热 | carry | read the bend, lift early, roll through, glance at the bowl | a runner who will not stop (hand over side by side); last leg on foot up the ship | all soup spilled | average soup × 800 + drops |
| 3 海鸥车队 | please the lunatic | hear the rule, drive that rule | rush / no left turns / keep the stream wild; the dispatcher joins the race halfway | boat leaves, three lefts, stream dies, last of four | fare stars, place, tips |
| 4 借车一用 | get away | drive, listen to a self-help satnav, look for a hole to hide in | the car wants today's slogan, which you heard in mission 1 | wreck, paint gone, arrested | paint, escape time, slogan |
| 5 老魏的手势 | carve | swing the hull, grab, dodge a jet ski | the hand signs are the only true directions; the "important cargo" is a chess set | boat sunk or abandoned | tide left, hits, the jump |
| 6 跟车 | hold the distance | he does something stupid, you react | selfie stop, crawl, reversing, sprint; then he asks *you* to film him | noticed or lost | lowest suspicion, time |
| 7 拦路 | get in the way | catch, commit, hit / honk / gesture | three trucks, three answers: ram, fool, wave down | a truck reaches the shop | time, closest distance, wrong signs |
| 8 旧海岸线 | choose | three voices shout, one hand points, commit at the fork | follow the hand, not the mouths; patrol turns escort; then dig by ear | the van falls apart | forks, time left, holes dug |
| 尾声 | steer into the light | nothing to win | no timer, no fail | cannot | — |

Set-ups and where they pay off: tin lid under the bowl (1) → fits the tin (8). Four bowls (1) → fourth bowl (7). 「慢就是快」 (1) → password (4). 「嘴会骗人，手不会」 (2) → stopping the third truck (7) and every fork (8). "Who left first" (3, 5, 7) → four notes, four own names (8). Punctual 芳姐: 四秒 (3) → 二十年 (7) → 今天谁都没迟到 (coda). 老陈 owes 芳姐 a song (4) → he starts it over the radio, she takes it over (coda). The line 「船没动，是海走了」 is said once, in 8: keep it off signs and the title.

## Side work
| Id | Loop | Tip / score | Ends |
|---|---|---|---|
| 海鸥打车 | six tempers, each with its own rule | base by distance + mood × 45 + spare seconds, streak up to ×2 | when you leave the car |
| 小满外卖 | waves of 2–5 orders, you pick the order | 26 + wave × 6 + time left; wave bonus | three late |
| 冲摊挑战 | 90 s, keep the chain alive (2.6 s) | value × chain step up to ×10 | time |
| 追逃单 | five runaways, three bumps each | fee + seconds left | 110 s each |
| 糖水餐车 | remember orders, drive smoothly | right answer × soup left | four stops |
| 街头赛 ×5 | gates on the real roads, sea and pavement | gold = route length ÷ pace, silver ×1.14, bronze ×1.45 | finish |
Collectables: 40 caps (same spots every game) → 汽水动力小面: shake the wheel to build pressure, honk to pop into the air. 8 photo spots, some only at dusk, dawn or night. Up to 10 ramps, 12 m counts.
Completion: story 45, races 12, gigs 13, caps 14, photos 8, jumps 8.

## Simulated runs (kinematic bot on the real map, real missions, mocked actors)
Average speed of the bot stands in for skill. Seconds / medal.
| Mission | careful 10 m/s | average 13 | good 16 | fast 20 |
|---|---|---|---|---|
| 1 | 248 silver | 209 gold | 189 gold | 180 gold |
| 2 | 544 silver | 471 gold | 427 silver | 412 silver (more spilled) |
| 3 | — see below | — | 488 silver | 458 silver |
| 4 | 232 gold | 214 gold | 204 gold | 204 gold |
| 5 | 293 silver | 264 gold | 251 gold | 245 gold |
| 6 | lost him | 245 gold | 239 gold | 236 bronze (too close) |
| 7 | 249 gold | 245 gold | 243 gold | 242 gold |
| 8 | 425 bronze | 372 silver | 343 silver | 329 silver |
The bot has no collisions or traffic. The two slowest bots lost mission 3's race and mission 6's tail before the help rule covered rivals and trails.

## Runs by a human-like bot on the real modules (24 Dec evening)
`tests/play_bot.mjs`: real key events, 0.2 s reaction, sloppy steering. `player()` runs in Chromium, `nodePlayer()` in plain node through `tests/node_game.mjs` (no GL slot needed). One or two runs each, so read them as a sample. Seconds include dialogue and retries.
| Chapter | Seconds | Medal | Retries |
|---|---|---|---|
| 1 | 182 | gold | 0 |
| 2 | 375, 390 | gold | 0 |
| 3 | 459 | silver | 0 |
| 4 | 225, 405 | silver, bronze | 2, 3 |
| 5 | 216 | gold | 0 |
| 6 | 205 | gold | 0 |
| 7 | 340, 393 | gold | 1 |
| 8 | 385, 436 | silver | 1 |
| coda | 165 | — | — |
Races: 微波山 68 s silver, 海湾 49 s gold, 晨跑 69 s gold, 方格 168 s bronze, 望海路 220 s bronze.
Still open: nobody has played this by hand.

## Conversations and difficulty (25 Dec)
- `missions/scene.js` frames every `m.talk(..., {shots, npc})`: wide first, then the speaker, one side of the group, sight lines tested, HUD hidden (`ctx.missions.scene`). A line may carry `cam: 'ship'` (past the speaker's shoulder) or `close: true`. Arriving by car or boat cuts to standing in front of the person. `node tests/story_stills.mjs prefix 'm8:2@59,…'` takes the pictures.
- 老陈's rule: in lanes and tunnels his crews keep to `LEVELS[n].lane` and see half as far. `tests/difficulty.mjs` measures novice, casual and good players over seeds.
