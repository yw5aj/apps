// The façade shader: every wall and roof in the city is one MeshStandardMaterial. A small table says what a bay looks like (opening, recess, frames, glass,
// cladding), a second table says what this particular building looks like (colours, grime, glass tint, LED mode). Openings are real recesses found by
// intersecting the view ray with the reveal, rooms behind the glass are interior-mapped, and everything is box-filtered so it settles into a clean average far away.
import * as THREE from 'three';

// win: [x0,x1,y0,y1] as fractions of the bay; recess m; frame m; mx panes; ty transom (fraction, 0 none); refl 0..1; use: 0 home 1 office 2 shop 3 hotel 4 school/public
// curtain probability; pat cladding; jx,jy panel joints per bay; spand = opaque glass band at the bottom of the floor; room = bays per room; depth m; lit scale
const P = { paint: 0, mosaic: 1, panel: 2, corrugated: 3, brick: 4, concrete: 5, louvre: 6, roof: 7, pantile: 8, slate: 9, breeze: 10, wood: 11, grass: 12, base: 13, accent: 14 };
const T = (o) => ({ win: [0, 0, 0, 0], recess: 0.15, frame: 0.05, mx: 1, ty: 0, refl: 0.5, use: 0, curtain: 0.5, pat: P.paint, jx: 1, jy: 1, spand: 0, room: 1, depth: 4.5, lit: 1, fcol: 0, ...o });
export const TYPES = {
  blank: T({}), blankTile: T({ pat: P.mosaic }), blankPanel: T({ pat: P.panel, jx: 2, jy: 2 }), concrete: T({ pat: P.concrete }),
  // homes, new towers
  bed: T({ win: [0.16, 0.84, 0.22, 0.86], recess: 0.22, mx: 2, curtain: 0.62 }), bedTall: T({ win: [0.12, 0.88, 0.08, 0.9], recess: 0.25, mx: 2, ty: 0.24, curtain: 0.6 }),
  bath: T({ win: [0.3, 0.7, 0.42, 0.84], recess: 0.18, mx: 1, curtain: 0.85, lit: 0.6 }), slide: T({ win: [0.04, 0.96, 0.02, 0.86], recess: 0.12, frame: 0.055, mx: 3, curtain: 0.45, depth: 6 }),
  ribbon: T({ win: [0, 1, 0.03, 0.88], recess: 0.1, frame: 0.045, mx: 2, curtain: 0.4, depth: 6, refl: 0.6 }),
  acLouvre: T({ win: [0, 0, 0, 0], pat: P.louvre }),
  // walk-ups
  oldWin: T({ win: [0.17, 0.83, 0.3, 0.8], recess: 0.12, frame: 0.045, mx: 3, ty: 0.7, curtain: 0.55, pat: P.mosaic, fcol: 1 }), oldBath: T({ win: [0.32, 0.68, 0.46, 0.8], recess: 0.12, mx: 1, ty: 0.5, curtain: 0.9, pat: P.mosaic, fcol: 1, lit: 0.6 }),
  oldDoor: T({ win: [0.06, 0.94, 0.02, 0.8], recess: 0.1, mx: 4, ty: 0.76, curtain: 0.5, pat: P.mosaic, fcol: 1, depth: 5 }), breeze: T({ pat: P.breeze }),
  // offices
  curtain: T({ win: [0, 1, 0, 1], recess: 0.02, frame: 0.032, mx: 2, refl: 0.92, use: 1, curtain: 0.16, spand: 0.27, room: 3, depth: 8 }),
  curtainFine: T({ win: [0, 1, 0, 1], recess: 0.02, frame: 0.03, mx: 1, refl: 0.95, use: 1, curtain: 0.12, spand: 0.22, room: 5, depth: 9 }),
  officePunch: T({ win: [0.12, 0.88, 0.18, 0.92], recess: 0.35, frame: 0.05, mx: 2, refl: 0.8, use: 1, curtain: 0.3, pat: P.panel, jx: 1, jy: 1, room: 2, depth: 7 }),
  officeBand: T({ win: [0, 1, 0.3, 0.9], recess: 0.14, frame: 0.045, mx: 3, refl: 0.78, use: 1, curtain: 0.3, pat: P.panel, jx: 2, jy: 1, room: 2, depth: 7 }),
  // hotels, public
  hotel: T({ win: [0.08, 0.92, 0.1, 0.9], recess: 0.32, frame: 0.05, mx: 2, refl: 0.7, use: 3, curtain: 0.7, pat: P.panel, jx: 1, jy: 1 }), school: T({ win: [0.06, 0.94, 0.3, 0.88], recess: 0.2, frame: 0.05, mx: 4, ty: 0.68, use: 4, curtain: 0.3, room: 3, depth: 7 }),
  villa: T({ win: [0.2, 0.8, 0.2, 0.82], recess: 0.2, frame: 0.07, mx: 2, ty: 0.7, curtain: 0.6, fcol: 2 }), villaDoor: T({ win: [0.14, 0.86, 0.0, 0.84], recess: 0.3, frame: 0.07, mx: 4, ty: 0.78, curtain: 0.5, fcol: 2 }),
  // ground floors
  shop: T({ win: [0.03, 0.97, 0.03, 0.98], recess: 0.12, frame: 0.05, mx: 3, ty: 0.74, refl: 0.35, use: 2, curtain: 0, depth: 4.4, fcol: 1 }), lobby: T({ win: [0.04, 0.96, 0, 0.94], recess: 0.3, frame: 0.045, mx: 2, ty: 0.62, refl: 0.6, use: 3, curtain: 0, pat: P.base, jx: 2, jy: 4, depth: 8, lit: 3, room: 4 }),
  mall: T({ win: [0, 1, 0.04, 0.96], recess: 0.05, frame: 0.05, mx: 2, ty: 0.5, refl: 0.6, use: 2, curtain: 0, depth: 6, fcol: 2 }), shutter: T({ pat: P.corrugated, jx: 0, jy: 1 }),
  stone: T({ pat: P.base, jx: 2, jy: 4 }), baseWin: T({ win: [0.1, 0.9, 0.24, 0.8], recess: 0.3, mx: 3, ty: 0.7, use: 4, curtain: 0.5, pat: P.base, jx: 2, jy: 4, refl: 0.6 }), accent: T({ pat: P.accent }), metalPanel: T({ pat: P.panel, jx: 1, jy: 1 }), corrugated: T({ pat: P.corrugated, jx: 1, jy: 0 }), wareWin: T({ win: [0.06, 0.94, 0.72, 0.9], recess: 0.08, mx: 5, refl: 0.4, use: 1, curtain: 0, pat: P.corrugated, jx: 1, jy: 0, depth: 14, room: 6 }),
  brick: T({ pat: P.brick }), brickWin: T({ win: [0.2, 0.8, 0.28, 0.84], recess: 0.25, mx: 2, ty: 0.68, pat: P.brick, fcol: 2 }), wood: T({ pat: P.wood }),
  // roofs (cells are metres)
  roof: T({ pat: P.roof }), pantile: T({ pat: P.pantile }), slate: T({ pat: P.slate }), metalRoof: T({ pat: P.corrugated, jx: 1, jy: 0 }), roofGarden: T({ pat: P.grass }),
};
export const TYPE_ID = Object.fromEntries(Object.keys(TYPES).map((k, i) => [k, i]));

function typeTexture() {
  const list = Object.values(TYPES), d = new Float32Array(list.length * 16);
  list.forEach((t, i) => d.set([...t.win, t.recess, t.frame, t.mx, t.ty, t.refl, t.use, t.curtain, t.pat, t.jx, t.jy, t.spand, t.room + Math.min(0.99, t.depth / 20)], i * 16));
  // frame colour and lit scale ride in spare fractions: use = use + lit/10, pat = pat + fcol/10
  list.forEach((t, i) => { d[i * 16 + 9] = t.use + Math.min(0.9, t.lit / 5); d[i * 16 + 11] = t.pat + t.fcol / 10; });
  const x = new THREE.DataTexture(d, 4, list.length, THREE.RGBAFormat, THREE.FloatType); x.needsUpdate = true; return x;
}

/** Tileable value-noise RGBA texture used for dirt, streaks and tone variation. */
function noiseTexture(rng, n = 256) {
  const out = new Uint8Array(n * n * 4);
  for (let c = 0; c < 4; c++) {
    const acc = new Float32Array(n * n); let amp = 1, sum = 0;
    for (let o = 0; o < 4; o++) {
      const g = (c === 3 ? 16 : 4) << o, L = new Float32Array(g * g); for (let i = 0; i < L.length; i++) L[i] = rng();
      for (let y = 0; y < n; y++) { const fy = y / n * g, y0 = fy | 0, ty = (fy - y0) * (fy - y0) * (3 - 2 * (fy - y0)), y1 = (y0 + 1) % g; for (let x = 0; x < n; x++) { const fx = x / n * g, x0 = fx | 0, a = fx - x0, tx = a * a * (3 - 2 * a), x1 = (x0 + 1) % g; acc[y * n + x] += amp * ((L[y0 * g + x0] * (1 - tx) + L[y0 * g + x1] * tx) * (1 - ty) + (L[y1 * g + x0] * (1 - tx) + L[y1 * g + x1] * tx) * ty); } }
      sum += amp; amp *= 0.55;
    }
    for (let i = 0; i < n * n; i++) out[i * 4 + c] = Math.max(0, Math.min(255, ((acc[i] / sum - 0.5) * 1.7 + 0.5) * 255));
  }
  const t = new THREE.DataTexture(out, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

const VERT_HEAD = /* glsl */`
attribute vec4 aCell; attribute vec4 aId;
varying vec4 vCell; varying vec3 vWP; varying vec3 vWN; flat varying vec4 vId;
`;
const FRAG_HEAD = /* glsl */`
varying vec4 vCell; varying vec3 vWP; varying vec3 vWN; flat varying vec4 vId;
uniform highp sampler2D uTypes, uBld; uniform sampler2D uNoise, uAtlas; uniform float uNight, uWet, uTime; uniform vec4 uLit; uniform float uDay; uniform vec4 uShopRect; uniform vec2 uSeason;   // share of shops with the shutter down, share of windows taped
float fRough, fMetal; vec3 fEmis, fBump;
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 h23(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float ipulse(float x, float d){ return floor(x) * d + min(fract(x), d); }
// Box-filtered periodic pulse: 1 where fract(x) in [a,b]; w = footprint.
float pulse(float x, float a, float b, float w){ float d = clamp(b - a, 0., 1.); if (d >= .9999) return 1.; w = max(w, 1e-4); x -= a; return (ipulse(x + .5 * w, d) - ipulse(x - .5 * w, d)) / w; }
float lineAt(float x, float hw, float w){ return pulse(x + hw, 0., 2. * hw, w); }
vec3 wallPattern(float pat, vec2 q, vec2 c, vec2 px, vec2 mpx, vec3 base, vec3 acc, vec4 t3, inout float rough, inout float metal, inout vec3 bump){
  vec3 col = base; float w = max(mpx.x, mpx.y);
  if (pat < .5) {                                                               // painted render, a shadow gap at each floor
    float j = lineAt(c.y, .008, px.y); col *= 1. - .35 * j; rough = .86;
  } else if (pat < 1.5) {                                                       // small glazed tiles
    vec2 s = vec2(.1, .05); vec2 g = q / s; float j = max(lineAt(g.x, .05, mpx.x / s.x), lineAt(g.y, .1, mpx.y / s.y)); float k = smoothstep(.09, .02, w);
    col *= 1. + (h21(floor(g)) - .5) * .16 * k; col = mix(col, col * .72, j * (.4 + .6 * k)); rough = mix(.42, .3, k); col *= 1. - .12 * lineAt(c.y, .012, px.y);
  } else if (pat < 2.5) {                                                       // cladding panels
    vec2 g = c * t3.xy; float jx = lineAt(g.x, .012 * t3.x / max(vCell.z, .5), px.x * t3.x), jy = lineAt(g.y, .012 * t3.y / max(vCell.w, .5), px.y * t3.y);
    col *= 1. + (h21(floor(g) + vId.x) - .5) * .09 * smoothstep(.8, .1, max(px.x * t3.x, px.y * t3.y)); col = mix(col, col * .38, max(jx, jy)); rough = .5; metal = .08;
  } else if (pat < 3.5) {                                                       // corrugated / roller shutter
    float a = t3.x > .5 ? q.x : q.y, s = t3.x > .5 ? .2 : .09, k = smoothstep(s * .6, s * .12, w), ph = a / s * 6.2832; float cs = cos(ph); col *= 1. + .16 * sin(ph) * k; if (t3.x > .5) bump.x += .45 * cs * k; else bump.y += .45 * cs * k; rough = .48; metal = .35;
  } else if (pat < 4.5) {                                                       // brick
    vec2 g = q / vec2(.24, .075); g.x += .5 * mod(floor(g.y), 2.); float k = smoothstep(.12, .03, w); float j = max(lineAt(g.x, .025, mpx.x / .24), lineAt(g.y, .08, mpx.y / .075));
    col *= 1. + (h21(floor(g)) - .5) * .38 * k; col = mix(col, vec3(.55, .52, .48), j * .65); rough = .92;
  } else if (pat < 5.5) {                                                       // board-marked concrete
    float j = max(lineAt(q.x / 1.8, .006, mpx.x / 1.8), lineAt(q.y / .9, .01, mpx.y / .9)); col *= .82 + .36 * texture2D(uNoise, q * .11).a; col *= 1. - .3 * j; rough = .93;
  } else if (pat < 6.5) {                                                       // aluminium louvres hiding the condensers
    float s = .11, k = smoothstep(s * .7, s * .15, w), f = fract(q.y / s); vec3 lc = mix(acc, base, .45); col = mix(lc * .6, lc * mix(.22, 1.05, f), k); bump.y += .5 * k * (.6 - f); rough = .45; metal = .4; col *= 1. - .6 * lineAt(c.y, .035, px.y);
  } else if (pat < 7.5) {                                                       // flat roof: insulating slabs, stains, patches of bitumen
    vec2 g = q / .6; float n = texture2D(uNoise, q * .017).r, n2 = texture2D(uNoise, q * .09).g; float j = max(lineAt(g.x, .02, mpx.x / .6), lineAt(g.y, .02, mpx.y / .6));
    col = mix(col, acc, smoothstep(.55, .62, texture2D(uNoise, floor(q / 7.) * .137).b) * .7); col *= .7 + .5 * n2; col = mix(col, col * vec3(.42, .43, .4), smoothstep(.5, .75, n) * .75); col *= 1. - .35 * j; rough = .95;
  } else if (pat < 8.5) {                                                       // terracotta pan tiles
    float k = smoothstep(.16, .04, w); vec2 g = q / vec2(.24, .32); float ph = g.x * 6.2832; col *= .78 + .3 * k * (.5 + .5 * cos(ph)) + .15 * (1. - k); bump.x += -.65 * sin(ph) * k; col *= 1. - .5 * lineAt(g.y, .07, mpx.y / .32) * k; col *= 1. + (h21(floor(g + vec2(.5, 0.))) - .5) * .42 * k; rough = .8;
  } else if (pat < 9.5) {                                                       // slate
    vec2 g = q / vec2(.3, .2); g.x += .5 * mod(floor(g.y), 2.); float k = smoothstep(.16, .04, w); col *= 1. + (h21(floor(g)) - .5) * .4 * k; col *= 1. - .55 * k * max(lineAt(g.x, .025, mpx.x / .3), lineAt(g.y, .06, mpx.y / .2)); rough = .62;
  } else if (pat < 10.5) {                                                      // 花格砖 breeze-block stair screen
    vec2 g = q / .3, f = fract(g) - .5; float k = smoothstep(.13, .03, w); float r = length(f), hole = smoothstep(.02, -.02, abs(r - .27) - .13) * step(.05, abs(f.x)) ; float band = pulse(c.y, .22, .9, px.y) * pulse(c.x, .14, .86, px.x); col = mix(col, mix(col * .5, mix(col, vec3(.025), hole), k), band); rough = .85;
  } else if (pat > 12.5 && pat < 13.5) {                                         // darker honed stone for ground floors
    vec2 g = c * t3.xy; g.x += .5 * mod(floor(g.y), 2.); float jx = lineAt(g.x, .01, px.x * t3.x), jy = lineAt(g.y, .014, px.y * t3.y); col = mix(base, acc, .42) * (.84 + .26 * texture2D(uNoise, q * .31).a);
    col *= 1. + (h21(floor(g) + vId.x) - .5) * .16 * smoothstep(.8, .1, px.x * t3.x); col = mix(col, col * .4, max(jx, jy)); rough = .42;
  } else if (pat > 13.5) { col = acc * (.9 + .2 * texture2D(uNoise, q * .13).a) * (1. - .35 * lineAt(c.y, .008, px.y)); rough = .7;
  } else if (pat < 11.5) {                                                      // timber battens
    float g = q.x / .14, k = smoothstep(.08, .02, w); col *= .8 + .4 * texture2D(uNoise, vec2(floor(g) * .31, q.y * .12)).g; col = mix(col, col * .25, lineAt(g, .09, mpx.x / .14)); rough = .6;
  } else { float n = texture2D(uNoise, q * .06).r, n2 = texture2D(uNoise, q * .45).a; col = mix(vec3(.09, .15, .045), vec3(.2, .27, .08), n) * (.6 + .8 * n2); rough = 1.; }
  return col;
}
// Ray into the room behind the glass. p: metres inside the room box S, d: direction with d.z > 0 inwards. Returns radiance-ish colour (lit) in rgb.
vec3 roomColor(vec2 p, vec3 S, vec3 d, vec3 h, float use, float lit, vec3 lightCol, vec2 rid, float tileId){
  vec3 inv = 1. / (abs(d) + 1e-4); float tx = (d.x > 0. ? S.x - p.x : p.x) * inv.x, ty = (d.y > 0. ? S.y - p.y : p.y) * inv.y, tz = S.z * inv.z; float t = min(tz, min(tx, ty)); vec3 hp = vec3(p, 0.) + d * t;
  vec3 wall = mix(vec3(.72, .66, .56), mix(vec3(.55, .62, .6), vec3(.7, .52, .42), h.y), step(.45, h.z)); if (use > .5 && use < 1.5) wall = vec3(.6, .63, .64); vec3 col;
  if (t == tz) {
    col = wall; vec2 b = hp.xy / S.xy;
    if (use > 1.5 && use < 2.5) { float tile = tileId < 0. ? floor(h.x * 7.99) : tileId; vec2 uv = vec2((tile + clamp(b.x, .01, .99)) * uShopRect.x, uShopRect.y + clamp(b.y, .01, .99) * uShopRect.z); col = texture2D(uAtlas, uv).rgb * 1.25; }
    else { float dx = b.x - .2 - .6 * h.x; col *= 1. - .55 * step(abs(dx), .11) * step(b.y, .72); vec2 a = abs(b - vec2(fract(h.x * 7.) * .6 + .2, .62)); col = mix(col, h * .6 + .1, step(a.x, .1) * step(a.y, .11)); }
  } else if (t == ty) { if (d.y > 0.) { col = vec3(.8); if (use > .5) { vec2 g = fract(hp.xz / vec2(1.8, 2.4)); col += 3. * lit * step(abs(g.x - .5), .1) * step(abs(g.y - .5), .3); } else col += 4. * lit * smoothstep(.45, .2, length(hp.xz - vec2(S.x * .5, S.z * .5))); } else col = mix(vec3(.3, .2, .13), vec3(.45, .43, .4), step(.5, h.x)); }
  else { col = wall * .8; if (use > 1.5 && use < 2.5) { float tile = tileId < 0. ? floor(fract(h.x * 7.3) * 7.99) : tileId; vec2 b = vec2(fract((d.x > 0. ? -hp.z : hp.z) / 5.6), hp.y / S.y);   /* the right-hand wall runs the other way, or its lettering is mirrored */ col = texture2D(uAtlas, vec2((tile + clamp(b.x, .01, .99)) * uShopRect.x, uShopRect.y + clamp(b.y, .01, .99) * uShopRect.z)).rgb; } }
  float tf = S.z * .5 * inv.z;                                                  // one furniture plane: sofas, desks, plants
  if (tf < t && !(use > 1.5 && use < 2.5)) { vec3 f = vec3(p, 0.) + d * tf; float cx = f.x / 1.1, id = floor(cx), r = h21(rid + id * 7.3), hh = .35 + .75 * r * r; float fx = fract(cx); if (r > .28 && f.y < hh && fx > .06 && fx < .94) col = mix(vec3(.12, .1, .09), h23(rid + id).rgb * .42, .6); float pl = length(vec2((fx - .5) * 1.1, (f.y - 1.25)) * vec2(1.5, 1.)); if (r > .82 && pl < .42 + .12 * sin(f.x * 37. + f.y * 23.)) col = vec3(.05, .13, .04); }
  float dl = length(hp - vec3(S.x * .5, S.y * .92, S.z * .45)); float fall = 1.7 / (1. + .3 * dl * dl);
  return col * lightCol * mix(1., fall, .75);
}
`;
const FRAG_MAIN = /* glsl */`
{
  int bi = int(vId.x + .5), ti = int(vId.y + .5); float rank = -1.;
  if (vId.w >= 2. && ti == SHOP_ID) { rank = mod(floor(vId.z / 60. + .5) * 7. + floor(vId.x + .5) * 5., 17.) / 17.; if (rank < uSeason.x) ti = SHUTTER_ID; }
  vec4 t0 = texelFetch(uTypes, ivec2(0, ti), 0), t1 = texelFetch(uTypes, ivec2(1, ti), 0), t2 = texelFetch(uTypes, ivec2(2, ti), 0), t3 = texelFetch(uTypes, ivec2(3, ti), 0);
  vec4 b0 = texelFetch(uBld, ivec2(0, bi), 0), b1 = texelFetch(uBld, ivec2(1, bi), 0), b2 = texelFetch(uBld, ivec2(2, bi), 0), b3 = texelFetch(uBld, ivec2(3, bi), 0), b4 = texelFetch(uBld, ivec2(4, bi), 0);
  float seed = b0.a, grime = b1.a, use = floor(t2.y), litS = fract(t2.y) * 5., pat = floor(t2.w), fcol = floor(fract(t2.w) * 10. + .5);
  vec2 c = vCell.xy, m = vCell.zw, q = c * m; vec2 px = max(fwidth(c), vec2(1e-4)), mpx = px * m; float lod = max(px.x, px.y), nearK = 1. - smoothstep(.12, .45, lod);
  vec3 N = normalize(vWN), Tn = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.)), V = normalize(vWP - cameraPosition); vec3 vd = vec3(dot(V, Tn), V.y, max(-dot(V, N), .03)); float tileId = floor(vId.w * .5) - 1., shade = vId.w - (tileId + 1.) * 2.;
  fRough = .8; fMetal = 0.; fEmis = vec3(0.); fBump = vec3(0.);
  bool isRoof = N.y > .4; vec3 col = wallPattern(pat, q, c, px, mpx, isRoof ? b4.rgb : b0.rgb, b1.rgb, t3, fRough, fMetal, fBump);
  if (rank >= 0. && ti == SHUTTER_ID) { vec3 sc = rank < .3 ? vec3(.46, .48, .49) : rank < .55 ? vec3(.2, .33, .44) : rank < .8 ? vec3(.56, .53, .46) : vec3(.3, .4, .36); col = sc * (col / max(b0.rgb, vec3(.02))); col *= 1. - .75 * smoothstep(.985, 1., c.y) - .5 * smoothstep(.03, .0, c.y); fRough = .5; fMetal = .35; }
  // weathering: vertical streaks below sills and parapets, splash zone at the pavement
  
  if (!isRoof) {
    float along = dot(vWP.xz, Tn.xz); vec4 st = texture2D(uNoise, vec2(along * .23 + seed, vWP.y * .012)), bl = texture2D(uNoise, vec2(along * .021, vWP.y * .017) + seed);
    float fy = fract(c.y), under = t0.y > t0.x ? smoothstep(t0.z, 0., fy) * step(fy, t0.z) : .5; float d = grime * (.55 * smoothstep(.42, .8, st.a) * (.45 + .8 * under) + .5 * smoothstep(.45, .8, bl.r)); col *= 1. - clamp(d, 0., .72); col = mix(col, col * vec3(1.05, .82, .62), grime * smoothstep(.62, .8, st.b) * under * .7);
    float g = vWP.y - b3.w; col *= mix(1., .62 + .38 * smoothstep(0., .9, g + .35 * st.r), step(g, 3.)); 
  }
  if (t0.y > t0.x) {
    vec4 R = t0; vec2 sz = R.yw - R.xz; vec3 frameCol = fcol < .5 ? b1.rgb : fcol < 1.5 ? vec3(.62, .64, .65) : vec3(.075, .07, .065);
    float covO = pulse(c.x, R.x, R.y, px.x) * pulse(c.y, R.z, R.w, px.y);
    if (fcol > 1.5) { vec2 tr = vec2(.13) / m; float ring = pulse(c.x, R.x - tr.x, R.y + tr.x, px.x) * pulse(c.y, max(0., R.z - tr.y), R.w + tr.y * 1.6, px.y); col = mix(col, b1.rgb, ring * step(sz.x, .97) * step(t2.y, .95)); }
    if (covO > .002) {
      vec2 sh = vd.xy / vd.z * t1.x / m * nearK, c2 = c + sh; vec2 id = floor(c2); float same = nearK > .01 ? step(abs(id.x - floor(c.x)) * step(.001, 1. - sz.x) + abs(id.y - floor(c.y)) * step(.001, 1. - sz.y), .5) : 1.;
      vec2 cp = clamp(c2, floor(c) + vec2(R.x, R.z), floor(c) + vec2(R.y, R.w)); float inside = pulse(c2.x, R.x, R.y, px.x) * pulse(c2.y, R.z, R.w, px.y); float covG = nearK > .01 ? min(covO, inside * same) : covO; if (sz.x > .999 && sz.y > .999) covG = 1.;
      vec2 fc = fract(c2); vec3 rev = b0.rgb * (fc.y > R.w ? .32 : fc.y < R.z ? .8 : .55);
      vec2 w = (fc - R.xz) / sz, lp = px / sz, fw = t1.y / (m * sz);
      float fx = lineAt(w.x * t1.z, fw.x * t1.z * .5, lp.x * t1.z), fyL = lineAt(w.y, fw.y * .5, lp.y); if (t1.w > 0.) fyL = max(fyL, clamp((min(t1.w + fw.y * .5, w.y + lp.y * .5) - max(t1.w - fw.y * .5, w.y - lp.y * .5)) / max(lp.y, 1e-4), 0., 1.));
      float fr = clamp(max(fx, fyL), 0., 1.); float g = covG * (1. - fr);
      // glass
      vec3 V2 = V; vec2 pane = vec2(floor(w.x * t1.z) + (id.x + vId.z) * t1.z, id.y * 2. + step(t1.w, w.y)); vec3 ph = h23(pane + seed * 91.); 
      float refl = t2.x; vec3 tint = b2.rgb; bool cw = t3.z > 0.; float sp = cw ? pulse(c.y, 0., t3.z, px.y) : 0.;
      float jit = (cw ? .022 : .012) * (1. - smoothstep(.3, 1.2, lod)); fBump.xy = mix(fBump.xy, (ph.xy - .5) * jit * 2., g);
      // a smudged skyline mirrored in the lower part of the reflection
      vec3 Rr = reflect(V, normalize(N + Tn * (ph.x - .5) * jit * 2.)); float az = atan(Rr.x, Rr.z) * 9.; float sky = mix(h11(floor(az)), h11(floor(az * 2.3) + 40.), .5) * .34 + .03; float mir = smoothstep(sky + .02, sky - .02, Rr.y) * smoothstep(60., 10., vWP.y - b3.w + Rr.y * 60.) ; tint *= 1. - .62 * mir;
      float roomW = floor(t3.w), depth = fract(t3.w) * 20.; vec2 rid = vec2(floor(id.x / roomW) + vId.z, id.y); vec3 h = h23(rid + seed * 57.), hf = h23(vec2(id.y, seed * 311.) + 3.);
      float prob = use < .5 ? uLit.x : use < 1.5 ? uLit.y * step(.35, hf.x) * 1.6 : use < 2.5 ? uLit.z : use < 3.5 ? uLit.w : uLit.y * .6; prob = clamp(prob * litS, 0., 1.);
      float lit = step(h.x, prob) * (1. - sp); float farMix = smoothstep(.55, 1.1, lod); lit = mix(lit, prob * (1. - t3.z), farMix);
      vec3 lc = use < .5 ? mix(vec3(1., .62, .32), vec3(.95, .93, .86), step(.62, h.z)) : use < 1.5 ? mix(vec3(.8, .93, 1.), vec3(1., .88, .7), step(.75, hf.z)) : use < 2.5 ? mix(vec3(1., .82, .58), vec3(.92, .97, 1.), step(.5, h.y)) : vec3(1., .74, .45);
      lc *= .62 + .55 * h.y; if (use < .5 && h.y > .93) lc = vec3(.35, .55, 1.) * (.55 + .35 * sin(uTime * 7. + h.x * 60.) * sin(uTime * 2.3 + h.z * 9.));    // television
      vec3 day = vec3(.1, .11, .12) * uDay; vec3 inner;
      #ifdef ROOMS
      if (nearK > .02 && sp < .5) { vec3 S = vec3(roomW * m.x, m.y, depth); vec2 rp = vec2((c2.x - floor(id.x / roomW) * roomW) * m.x, fc.y * m.y); vec3 r = roomColor(rp, S, vd, h, use, lit, lc * lit + day, rid, tileId); inner = mix(mix(vec3(.5), vec3(1.), .3) * (lc * lit * .8 + day), r, nearK); } else
      #endif
      inner = vec3(.6) * (lc * lit + day);
      float cu = 0.; vec3 cc = vec3(0.); float hasC = step(h.z, t2.z);
      if (use < .5 || use > 2.5 || use > .5 && use < 1.5) { float a = use > .5 && use < 1.5 ? 1. : .18 + .5 * h.y, wx = w.x; float side = use > .5 && use < 1.5 ? step(1. - h.x * .8, w.y) : max(step(wx, a * h.x * 1.3), step(1. - a * h.y, wx)); if (h.y > .86 && use < .5) side = 1.; side = mix(side, .45, farMix); cu = side * hasC; float folds = .82 + .18 * sin(wx * m.x * 42. + sin(wx * 9.) * 2.) * nearK; vec3 pal = h.x < .3 ? vec3(.78, .74, .66) : h.x < .55 ? vec3(.6, .66, .7) : h.x < .75 ? vec3(.72, .55, .45) : vec3(.5, .58, .48); cc = pal * (use > .5 && use < 1.5 ? vec3(.8) : vec3(folds)); }
      vec3 gAlb = mix(tint, cc * .55, cu * .6 * (1. - sp)); float gm = refl * (1. - .55 * cu * (1. - sp)); vec3 gEm = mix(inner, cc * (lc * lit * .62 + day * .6), cu) * (1. - refl * .35); gEm = mix(gEm, vec3(0.), sp); if (sp > 0.) gAlb = mix(gAlb, tint * .62, sp);
      gEm *= use > 1.5 && use < 2.5 ? mix(.8, 1.7, uNight) : mix(.3, 1.15, uNight);
      col = mix(col, rev, covO * (1. - covG)); col = mix(col, frameCol, covG * fr); col = mix(col, gAlb, g);
      fRough = mix(mix(fRough, .45, covG * fr), mix(.07, .16, sp), g); fMetal = mix(mix(fMetal, .3, covG * fr), gm, g); fEmis += gEm * g;
      if (uSeason.y > 0. && nearK > .01 && use != 1. && use != 3.) {                // 米 crosses of tape on the panes before a typhoon
        float who = rank >= 0. ? fract(rank * 5.3 + .11) : h21(rid + seed * 13.); vec2 pp = vec2(fract(w.x * t1.z), t1.w > 0. ? clamp(w.y / t1.w, 0., 1.) : w.y), ps = vec2(m.x * sz.x / t1.z, m.y * sz.y * (t1.w > 0. ? t1.w : 1.)); vec2 e = (pp - .5) * ps; vec2 dd = normalize(ps); float tw = .028, aa = max(mpx.x, mpx.y);
        float dl = min(min(abs(e.x * dd.y - e.y * dd.x), abs(e.x * dd.y + e.y * dd.x)), min(abs(e.x), abs(e.y))); float tape = smoothstep(tw + aa, tw, dl) * min(1., tw * 2. / aa) * step(who, rank >= 0. ? uSeason.y : uSeason.y * .45) * step(w.y, t1.w > 0. ? t1.w : 1.) * g * nearK;
        col = mix(col, vec3(.74, .69, .55), tape); fRough = mix(fRough, .7, tape); fMetal *= 1. - tape; fEmis *= 1. - .85 * tape;
      }
      // LED façades: slow colour travelling along mullions and floor edges
      if (b3.x > .5 && uNight > .01) { float yy = vWP.y * .012, led = b3.x < 1.5 ? fyL * step(w.y, .5) : b3.x < 2.5 ? fx : max(fx, fyL * .5); led = mix(led, .1, smoothstep(.3, .9, lod)); float wv = .5 + .5 * sin(uTime * .22 + vWP.y * .045 + dot(vWP.xz, vec2(.03, .021)) + b3.y * 6.28); vec3 ca = .5 + .5 * cos(6.2832 * (vec3(.0, .33, .62) + b3.y + yy + uTime * .012)); vec3 lcx = mix(ca, vec3(1., .78, .5), b3.z); fEmis += lcx * led * covG * (.25 + 1.5 * wv * wv) * uNight; }
    }
  }
  col *= shade; fEmis *= mix(1., shade, .5);
  if (uWet > 0.) { float up = isRoof ? 1. : .35; fRough = mix(fRough, isRoof ? .22 : fRough * .75, uWet * up); col *= 1. - .3 * uWet * up; }
  diffuseColor.rgb = max(col, vec3(0.)); fBump *= (1. - smoothstep(.6, 2., lod));
}
`;

/** bld: Float32Array rows of 16 (see packBuilding). Returns {material, uniforms}. */
export function createFacadeMaterial({ bldTex, atlasTex, shopRect, shared, rng, rooms = true }) {
  const uniforms = { uTypes: { value: typeTexture() }, uBld: { value: bldTex }, uNoise: { value: noiseTexture(rng) }, uAtlas: { value: atlasTex }, uShopRect: { value: shopRect }, uLit: { value: new THREE.Vector4(0, 0, 0, 0) }, uDay: { value: 1 }, uSeason: { value: new THREE.Vector2(0, 0) }, uNight: shared.uNight, uWet: shared.uWet, uTime: shared.uTime };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0 }); mat.name = 'facade'; mat.defines = { ...mat.defines, SHOP_ID: TYPE_ID.shop, SHUTTER_ID: TYPE_ID.shutter }; if (rooms) mat.defines.ROOMS = 1;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_HEAD).replace('#include <begin_vertex>', '#include <begin_vertex>\n vCell = aCell; vId = aId; vWN = normal; vWP = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_HEAD).replace('#include <map_fragment>', FRAG_MAIN)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = fMetal;')
      .replace('#include <normal_fragment_maps>', '{ vec3 wt = normalize(vec3(vWN.z, 0., -vWN.x) + vec3(1e-5, 0., 0.)), wb = normalize(cross(normalize(vWN), wt)); normal = normalize(normal + (viewMatrix * vec4(wt * fBump.x + (abs(vWN.y) > .4 ? wb : vec3(0., 1., 0.)) * fBump.y, 0.)).xyz); }')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fEmis;');
  };
  mat.customProgramCacheKey = () => 'bld-facade' + rooms;
  return { material: mat, uniforms };
}
