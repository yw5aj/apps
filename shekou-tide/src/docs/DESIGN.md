# 《潮起蛇口》 — design + engineering contract

Browser open-world driving/adventure game set in 海上世界 + 太子湾 + 蛇口邮轮码头, Shenzhen. GTA-style *structure*
(free roam, take any car, missions, side gigs, wanted stars, radio) but original in every name and character.
FEEL and FUN outrank feature count. Audience: Chinese speakers. All in-game text is Simplified Chinese.

Targets: laptop (keyboard/mouse, 60fps at `high`), recent phone (touch, >=30fps at `medium`/`low`).

## Hard content rules
- No guns or weapon models anywhere. Conflict = driving, chasing, bumping, racing, stealth, wit. No gore: people hit by a car do a
  comic tumble, get up, shout something, run. No sexual content, no drugs.
- Invent every shop/brand/hotel/car/company name and logo. Real place names (海上世界, 明华轮, 太子湾, 望海路…) are fine.
  No real people. No real brands (no K11, Hilton, MGM, Starbucks, Tesla, 7-Eleven, etc.).
- The police are a fictional 「湾区巡防」 (teal/white livery); no real police insignia, no national emblems, no politics.
- Do not reproduce specific artworks (the Nüwa statue → an original abstract wave sculpture). 海上世界 sign uses an ordinary font.
- No lyrics or melodies from real songs: all music is synthesised and original.
- Map data © OpenStreetMap contributors (ODbL) must be credited on the title/credits screen.

## Tech
- three.js r180 local at `js/vendor/` (import map in index.html: "three", "three/addons/"). WebGL2. ES modules, no build step, no network
  at runtime, no external assets: all textures are canvas/procedural, all audio WebAudio-synth.
- Runs inside a sandboxed iframe: no alert/confirm/prompt, no downloads; localStorage may throw (wrap in try/catch);
  pointer lock / fullscreen / audio only from a user gesture and may be refused → must degrade gracefully (drag-to-look fallback).
- Readable code, unminified. Each module owns its own files only. NEVER edit another module's file: message the owner/`main` instead.

## Coordinates
Metres. +x east, +z south, +y up. Origin lat 22.4785 lon 113.9110. Heading `yaw`: forward = (sin yaw, 0, cos yaw) (yaw 0 faces +z south).
Playable box about x -940..940, z -1026..1406. Sea level y = -1.6 ; ground y = 0. Sidewalk top y = 0.15.

## Map data `js/data/map.js`  (export const MAP)
```
MAP = {
  bounds:{minX,maxX,minZ,maxZ}, seaY:-1.6,
  land:   [ {outer:[[x,z]..], holes:[[[x,z]..]..]} ],      // land polygons (coastline); everything else is sea
  water:  [ {id, poly, kind:'pool'|'lagoon'|'pond'} ],     // inland water; the lagoon round the ship is kind 'lagoon'
  areas:  [ {id, poly, kind:'park'|'forest'|'grass'|'plaza'|'pitch'|'residential'|'commercial'|'port'|'school'|'construction'|'sand', name?} ],
  buildings:[ {id, poly:[[x,z]..] (CCW, simplified, right-angle-ish), h, floors, kind:
       'villa'|'apartment'|'highrise'|'office'|'mall'|'shop'|'hotel'|'school'|'warehouse'|'landmark'|'canopy'|'townhouse',
       name?, landmark?: 'minghua'|'cruise'|'arts'|'mall_coast'|'hotel_main'|'hotel_wing'|'yacht_club'|..., seed} ],
  roads:  [ {id, name, pts:[[x,z]..], width (kerb to kerb), lanes (total), oneway:boolean, cls:'primary'|'secondary'|'street'|'service'|'path',
             tunnel?:true} ],
  nodes:  [ {id,x,z,signal?:true} ], edges:[ {id,a,b,road,pts:[[x,z]..],len,lanesF,lanesB,width,speed,tunnel?} ],  // drivable graph, connected
  paths:  [ {id, pts, width, kind:'foot'|'cycle'|'pier'|'bridge'} ],
  piers:  [ {id, poly, kind:'marina'|'cruise'|'breakwater'} ],
  signals:[ [x,z] ], stops:[ {x,z,name} ], pois:[ {id,name,x,z,yaw?,kind} ]
}
```
`js/data/mapq.js` exports `createMapQuery(MAP)` → `{ isLand(x,z), coastDist(x,z) (+land/-sea, clamped ±60), surfaceAt(x,z)
 → 'road'|'sidewalk'|'grass'|'plaza'|'sand'|'water'|'pier'|'forest', roadAt(x,z), nearestEdge(x,z) → {edge,t,x,z,dist,dirX,dirZ},
 lanePose(edge, dir(+1/-1), lane, s) → {x,z,yaw}, route(x0,z0,x1,z1) → [[x,z]..] (A* over graph), nearestRoadPoint, randomSidewalkPoint(rng,nearX,nearZ,r),
 heightAt(x,z,yHint) }`
Terrain is flat except 微波山 (mound ~34 m over the tunnel; `heightAt` returns the mound unless yHint < 7 and inside the tunnel corridor)
and the backdrop hills beyond/inside the forest areas in the NW (walkable, gentle).

## ctx (shared object, created in js/main.js)
```
ctx = { THREE, scene, camera, renderer, MAP, mapq, bus, input, settings, quality, clock:{t,dt,frame}, rng(seed)->fn,
        tod (time-of-day hours 0..24), weather:{rain 0..1, cloud 0..1, wet 0..1}, sun:{dir:Vector3,color,intensity,night 0..1},
        colliders, focus:Vector3 (what streaming/LOD/shadows centre on), player, vehicles, peds, traffic, world, camera rig: cam,
        ui, audio, missions, wanted, save, state:{mode:'title'|'play'|'pause'|'cutscene', money, ...}, debug }
```
Module shape: `export function createX(ctx, opts) { … return { update(dt), …public API, dispose? } }`. No module touches another at import time.
Order of creation: colliders → world(sky, ground, roads, water, buildings, landmarks, props) → vehicles → player → peds → traffic → camera → wanted
→ missions → ui → audio. Order of update: input → missions → traffic/vehicles → player → peds → wanted → camera → world → ui → audio → render.

### colliders (js/core/colliders.js — main owns)
`addPoly(poly,{h,y0,tag,ref})`, `addBox(x,z,hx,hz,yaw,{...})`, `addCircle(x,z,r,{...})`, `remove(id)`;
`circle(x,z,r,y,out)` → list of {nx,nz,depth,obj}; `ray(x0,z0,x1,z1,y)` → {t,nx,nz,obj}|null ; `rayHeight` for camera occlusion.
Breakables: `{tag:'prop', breakable:true, onHit(speed, dirX, dirZ)}`.

### bus events (string → payload)
`vehicle:enter {v}`, `vehicle:exit {v}`, `vehicle:crash {v,impulse,x,z,other}`, `ped:hit {ped,speed}`, `prop:break {kind,x,z}`, `near:miss {dist,speed}`,
`drift {score}`, `air {time}`, `money {delta,total,why}`, `wanted {level,prev}`, `crime {kind,x,z,heat}`, `mission:start|step|win|fail {id,..}`,
`toast {text,icon}`, `subtitle {who,text,dur}`, `zone {name}`, `horn {v}`, `footstep {surface}`, `splash {x,z,power}`, `ui:open|close {name}`, `radio {station}`.

### input (js/core/input.js — main owns)
`input.axis.throttle/brake/steer/moveX/moveY/lookX/lookY` (analog −1..1, look in radians-ish delta this frame),
`input.pressed(name)`, `input.down(name)`; names: `enter`(F) `interact`(E) `jump`(Space) `handbrake`(Space) `sprint`(Shift) `horn`(H) `camera`(V) `radio`(R)
`map`(M) `phone`(Tab/T) `pause`(Esc/P) `lookback`(C) `reset`(Backspace) `boost`(Shift in car). Keyboard, mouse, gamepad, touch feed the same object:
touch UI calls `input.setVirtual(name, value)`.

### quality
`ctx.quality = {name:'low'|'medium'|'high'|'ultra', pixelRatio, shadow, shadowMap, ao, bloom, ssr:false, viewDist, pedMax, carMax, foliage, reflections}`.
Budget at `high`: < 450 draw calls, < 2.5M tris. `low/medium` (phone): < 250 draw calls, < 900k tris. Merge static geometry by 160 m chunk + material;
InstancedMesh for repeated props; share materials; textures atlased, max 2048.

## Look
Subtropical seaside city. Signature hour is golden hour → blue hour: warm low sun over 伶仃洋, wet asphalt after rain with neon reflections, the white
liner glowing over its lagoon. PBR materials, correct scale, dense street furniture: 榕树/棕榈/凤凰木, 共享单车 clusters (invented brands: yellow-green 「小鲸单车」),
blue Chinese road signs with white text, green metro pillar signs, bus stops, red lanterns, scaffolded 糖水铺/大排档 plastic stools, 骑手 e-bikes,
construction hoardings, container cranes on the west skyline, a hazy far shore. China drives on the RIGHT. Road markings: white lane dashes, yellow double centre line, zebra crossings, arrows.
Colour script: day = clean teal/cream; dusk = apricot/magenta; night = deep blue with amber lamps and cyan/red neon; rain = desaturated teal with saturated reflections.

## Fun pillars
1. **Driving feel**: arcade-sim. Weighty but forgiving; Space = handbrake drift that is easy to hold; Shift = nitro-ish boost on a refilling meter fed by
   near-misses, drifts, air. Suspension pitch/roll, wheel spin, skid marks, tyre smoke, FOV kick, camera lag, crash sparks and deformation-ish dents.
2. **Chain reactions**: smashable stalls, bike rows domino over, cones, bins, hydrants gush, barrier gates snap, umbrellas fly.
3. **Always something within 20 seconds**: side gigs from phone, races, stunt ramps, collectibles 「汽水瓶盖」 ×40, passengers, chases, boats.
4. **Chases**: 5 stars; heat, search radius, hide in back alleys / the tunnel / a respray shop, police AI that boxes in and makes mistakes.
5. **A story worth finishing** (see STORY.md): warm, funny, a bit melancholic; about an old port turning into a glossy city.
6. Generous: instant retry from checkpoint, mission skip after 3 fails, R/Backspace resets the car, autosave, never stuck.
Comfort: camera motion is smooth, FOV kick and shake have sliders, no forced spins.

## Tests & playtest hooks (`window.__game` in all builds, tiny)
`__game.ctx`, `__game.step(dt,n)` fixed-step without rendering, `__game.render()`, `__game.shot({x,y,z,yaw,pitch,tod,rain,fov})` places a free camera and renders one frame,
`__game.teleport(x,z,yaw)`, `__game.bot` (autopilot that drives a route), `?q=low&auto=1&notitle=1&seed=1&norender=1` URL flags.
The machine has 2 cores and NO GPU (SwiftShader): a rendered 960×540 frame can take seconds. So: test logic with `norender`, render only single frames,
and never loop rendering in tests. Use `tests/lib.mjs` (`launch()` gives page with server). One Chromium at a time per agent; close it when done.
