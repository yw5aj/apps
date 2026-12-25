// One paint/plastic/glass/lamp shader for every vehicle, drawn instanced. Per-instance data carries colour, dirt, dents, door angle,
// steering, number plate and lamp levels, so 40+ cars need only a couple of draw calls per type.
import * as THREE from 'three';
import { paintBusAtlas, ROW as BUS_ROW, STRIP as BUS_STRIP } from '../game/buses_atlas.js';

// ------------------------------------------------------------------ atlas: number plates, liveries, badges
const W = 2048, H = 1024, R = {};
export const PLATES = 24;
const reg = (n, x, y, w, h) => { R[n] = [x / W + 0.0004, 1 - (y + h) / H + 0.0008, (x + w) / W - 0.0004, 1 - y / H - 0.0008]; return [x, y, w, h]; };
reg('taxiDoor', 0, 512, 512, 128); reg('taxiSign', 512, 512, 256, 80); reg('patrolDoor', 0, 640, 640, 128); reg('dessertSide', 0, 768, 768, 256); reg('vanDoor', 640, 640, 256, 128); reg('busLed', 768, 512, 512, 64); reg('busAd', 768, 768, 768, 192);
reg('grille', 1024, 0, 256, 256); reg('badge', 1280, 0, 128, 128); reg('dash', 1280, 128, 256, 128); reg('truckDoor', 1024, 256, 256, 128); reg('boatName', 1280, 256, 384, 96); reg('boatNo', 1280, 352, 384, 96); reg('boxLogo', 1664, 256, 256, 192); reg('ferryName', 896, 640, 640, 112); reg('seagull', 1408, 0, 128, 128); reg('hoop', 1664, 0, 384, 256); reg('busSide', 1024, 384, 256, 96);
export const REGION = R;
/** Atlas rect of a plate; the shader shifts it by the instance's plate number. uv.x ≥ 2 marks "plate". */
export const PLATE_UV = [2, 1 - 80 / H, 2 + 256 / W, 1];

/** What is painted on plate i (without 粤B), so an app can name the car that is really coming. */
export function plateText(i) { let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let c = ''; for (let n = 0; n <= i; n++) { c = ''; for (let k = 0; k < 5; k++) c += rnd() < 0.22 ? AL[Math.floor(rnd() * AL.length)] : Math.floor(rnd() * 10); if (n >= 16) c = 'D' + c; } return c; }
function paintAtlas() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.clearRect(0, 0, W, H); const F = '"PingFang SC","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  const text = (s, x, y, size, col, o = {}) => { g.fillStyle = col; g.font = `${o.w || 900} ${size}px ${o.f || F}`; g.textAlign = o.a || 'center'; g.textBaseline = 'middle'; if (o.sp) g.letterSpacing = o.sp + 'px'; g.fillText(s, x, y, o.max); g.letterSpacing = '0px'; };
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (let i = 0; i < PLATES; i++) {                                            // blue = petrol, green = electric (last 8)
    const x = (i % 4) * 256, y = Math.floor(i / 4) * 80, ev = i >= 16; let c = ''; for (let k = 0; k < 5; k++) c += rnd() < 0.22 ? AL[Math.floor(rnd() * AL.length)] : Math.floor(rnd() * 10); if (ev) c = 'D' + c;
    const gr = g.createLinearGradient(0, y, 0, y + 80); if (ev) { gr.addColorStop(0, '#f4fbf4'); gr.addColorStop(1, '#5fc27a'); } else { gr.addColorStop(0, '#1b57b8'); gr.addColorStop(1, '#0f3f96'); } g.fillStyle = gr; g.fillRect(x, y, 256, 80); g.strokeStyle = ev ? '#223' : '#e8eefc'; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, 246, 70);
    const ink = ev ? '#10151c' : '#ffffff'; text('粤B', x + 48, y + 42, 42, ink, { max: 76 }); g.fillStyle = ink; g.beginPath(); g.arc(x + 91, y + 42, 4, 0, 7); g.fill(); text(c, x + 170, y + 43, ev ? 44 : 50, ink, { f: '"DIN Condensed","Arial Narrow",Arial,sans-serif', w: 700, sp: 3, max: 142 });
  }
  const gull = (x, y, k, col) => { g.strokeStyle = col; g.lineWidth = 9 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 48 * k, y + 2 * k); g.quadraticCurveTo(x - 26 * k, y - 30 * k, x, y + 8 * k); g.quadraticCurveTo(x + 26 * k, y - 30 * k, x + 48 * k, y + 2 * k); g.stroke(); };
  g.fillStyle = '#f7f4ea'; g.fillRect(0, 512, 512, 128); g.fillStyle = '#0e6f74'; g.fillRect(0, 620, 512, 20); g.fillRect(0, 512, 512, 8); gull(70, 566, 0.95, '#0e6f74'); text('海鸥的士', 285, 562, 66, '#0e6f74', { sp: 6 });
  text('叫车 9612-3388', 285, 606, 20, '#0e6f74', { w: 600 });
  g.fillStyle = '#fff6d8'; g.fillRect(512, 512, 256, 80); text('出租 TAXI', 640, 553, 46, '#b03a16', { max: 236 });
  g.fillStyle = '#0f8f95'; g.fillRect(0, 640, 640, 128); g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 26, 768); g.lineTo(i * 26 + 13, 768); g.lineTo(i * 26 + 53, 640); g.lineTo(i * 26 + 40, 640); g.fill(); } text('湾区巡防', 440, 692, 72, '#ffffff', { sp: 8 }); text('BAY AREA PATROL', 440, 744, 24, '#d6f4f2', { w: 700, sp: 3 });
  { const gr = g.createLinearGradient(0, 768, 0, 1024); gr.addColorStop(0, '#fff3d9'); gr.addColorStop(1, '#ffd9a8'); g.fillStyle = gr; g.fillRect(0, 768, 768, 256); g.fillStyle = '#c63d2c'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(i * 32 + 16, 768, 16, 0, Math.PI); g.fillStyle = i % 2 ? '#ffffff' : '#c63d2c'; g.fill(); }
    text('炳记糖水', 300, 880, 128, '#8e2417', { sp: 10 }); text('双皮奶 · 芝麻糊 · 绿豆沙 · 姜撞奶', 300, 974, 32, '#8e2417', { w: 700 });
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(655, 925, 78, 60, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e9efe9'; g.beginPath(); g.ellipse(655, 925, 78, 20, 0, 0, 7); g.fill(); g.fillStyle = '#5a2d1c'; g.beginPath(); g.ellipse(655, 926, 66, 14, 0, 0, 7); g.fill(); g.strokeStyle = '#d9a06a'; g.lineWidth = 7; for (const d of [-26, 4, 34]) { g.beginPath(); g.moveTo(655 + d, 895); g.bezierCurveTo(640 + d, 875, 672 + d, 860, 655 + d, 838); g.stroke(); } }
  text('炳记糖水', 768, 690, 52, 'rgba(178,48,34,.86)', { sp: 3 }); text('外送 · 太子路尾', 768, 738, 23, 'rgba(178,48,34,.8)', { w: 700 });
  g.fillStyle = '#080604'; g.fillRect(768, 512, 512, 64); text('M12  太子湾 — 海上世界', 1024, 546, 38, '#ffb02e', { w: 700, max: 490 });
  { const gr = g.createLinearGradient(768, 0, 1536, 0); gr.addColorStop(0, '#0e5d73'); gr.addColorStop(1, '#f0885a'); g.fillStyle = gr; g.fillRect(768, 768, 768, 192); text('海珀置业', 960, 842, 72, '#fff'); text('把海搬到你家门口', 960, 912, 34, '#ffe9cf', { w: 600 }); g.fillStyle = '#ffd59a'; g.beginPath(); g.arc(1360, 880, 62, Math.PI, 0); g.fill(); g.strokeStyle = '#ffffffaa'; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(1230, 898 + i * 18); g.quadraticCurveTo(1360, 884 + i * 18, 1500, 898 + i * 18); g.stroke(); } }
  g.fillStyle = '#050607'; g.fillRect(1024, 0, 256, 256); for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) { const x = 1024 + i * 30 + (j & 1 ? 15 : 0), y = j * 19 + 6; g.strokeStyle = '#4b5058'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * 13, y + Math.sin(a) * 13); } g.save(); g.beginPath(); g.rect(1024, 0, 256, 256); g.clip(); g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * 13, y + Math.sin(a) * 13); } g.stroke(); g.restore(); }
  { const x = 1344, y = 64; const gr = g.createLinearGradient(0, 8, 0, 120); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#8d959e'); gr.addColorStop(1, '#e8edf2'); g.strokeStyle = gr; g.lineWidth = 10; g.beginPath(); g.arc(x, y, 50, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - 36, y + 12); g.quadraticCurveTo(x - 16, y - 26, x, y + 4); g.quadraticCurveTo(x + 16, y - 26, x + 36, y + 12); g.stroke(); }
  g.fillStyle = '#05080c'; g.fillRect(1280, 128, 256, 128); g.strokeStyle = '#39c6d8'; g.lineWidth = 5; for (const x of [1340, 1476]) { g.beginPath(); g.arc(x, 196, 42, Math.PI * 0.8, Math.PI * 2.2); g.stroke(); } text('62', 1340, 198, 34, '#e9f8ff', { w: 700 }); text('D', 1408, 170, 26, '#ffb566'); g.fillStyle = '#39c6d8'; g.fillRect(1452, 200, 40, 8);
  text('蛇口港工程', 1152, 298, 42, '#ffffff', { max: 240 }); text('土方 07', 1152, 350, 34, '#ffffff', { w: 700 }); text('明珠号', 1472, 304, 74, '#23384c', { sp: 14 }); text('飞鱼 24', 1472, 400, 66, '#ffffff', { sp: 6 }); text('湾区快船', 1216, 696, 88, '#ffffff', { sp: 10 });
  g.fillStyle = '#ffd23c'; g.fillRect(1664, 256, 256, 192); text('小满外卖', 1792, 330, 56, '#17324a', { max: 236 }); text('汤不洒 人不慌', 1792, 398, 28, '#17324a', { w: 700 }); gull(1472, 64, 1, '#ffffff'); text('蛇口巴士', 1152, 432, 50, '#ffffff', { sp: 4, max: 240 });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

// ------------------------------------------------------------------ shader
const VERT_PARS = /* glsl */`
attribute vec4 aCol, aMat, aPaint, aFx, aLamp;
#ifdef CAR_DENTS
attribute vec4 aDent0, aDent1, aDent2;
#endif
uniform vec4 uHinge; uniform vec4 uAxisP; uniform vec4 uAxisD;
varying vec4 vCol; varying vec3 vMt; varying vec2 vAt; varying vec3 vObj; varying vec4 vPnt; varying vec4 vLmp; varying float vHurt;
vec3 carTurn( vec3 v, vec3 k, float a ) { float c = cos( a ), s = sin( a ); return v * c + cross( k, v ) * s + k * dot( k, v ) * ( 1.0 - c ); }
void carDent( vec4 d, inout vec3 p, inout float h ) { vec3 q = p - d.xyz; float r = 0.34 + d.w * 1.5, k = d.w * exp( - dot( q, q ) / ( r * r ) * 2.2 ); float w = 0.9 + 0.2 * sin( p.x * 6.0 + p.y * 8.0 + p.z * 5.0 ); p -= normalize( d.xyz - vec3( 0.0, 0.6, d.z * 0.35 ) ) * k * w; h += k * 5.0; }`;
const FRAG_PARS = /* glsl */`
uniform sampler2D uAtlas; uniform float uNightC; uniform float uWetC; uniform float uTimeC;
varying vec4 vCol; varying vec3 vMt; varying vec2 vAt; varying vec3 vObj; varying vec4 vPnt; varying vec4 vLmp; varying float vHurt;
float carH( vec3 p ) { return fract( sin( dot( p, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); }
float carN( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( carH( i ), carH( i + vec3( 1, 0, 0 ) ), f.x ), mix( carH( i + vec3( 0, 1, 0 ) ), carH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( carH( i + vec3( 0, 0, 1 ) ), carH( i + vec3( 1, 0, 1 ) ), f.x ), mix( carH( i + vec3( 0, 1, 1 ) ), carH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
float carCoat, carRough, carMetal; vec3 carEmit;
// The street in the paint: the sky-only environment map gets a skyline, lit windows at night and a dark road, sliding by as the car moves.
vec3 carCity( vec3 sky, vec3 r, vec3 p ) {
  float a = atan( r.x, r.z ) * 5.5 + dot( p.xz, vec2( r.z, - r.x ) ) * 0.055, c = floor( a ), f = fract( a ), h = carH( vec3( c, 3.1, 7.7 ) );
  float top = 0.05 + 0.40 * h * h, w = 0.012 + 0.03 * fwidth( r.y ) , wall = smoothstep( top + w, top - w, r.y ) * smoothstep( 0.0, 0.05, f ) * smoothstep( 1.0, 0.95, f );
  vec2 g = vec2( f * 5.0, r.y * 34.0 ); float fine = 1.0 - smoothstep( 0.12, 0.38, max( fwidth( g.x ), fwidth( g.y ) ) ), pane = mix( 0.49, step( 0.25, fract( g.x ) ) * step( 0.35, fract( g.y ) ), fine ), on = mix( 0.48, step( 0.52, carH( vec3( floor( g ), c ) ) ), fine );
  vec3 b = sky * mix( vec3( 0.34, 0.35, 0.38 ), vec3( 0.52, 0.47, 0.42 ), carH( vec3( c, 9.0, 1.0 ) ) ) * ( 1.0 - 0.3 * pane ) + vec3( 1.0, 0.72, 0.42 ) * pane * on * uNightC * 0.85 * smoothstep( 0.004, 0.03, r.y );
  vec3 o = mix( sky, b, wall ); return mix( o, sky * 0.16, smoothstep( 0.015, -0.06, r.y ) );
}`;
const FRAG_COLOR = /* glsl */`
{
  vec3 base = mix( vCol.rgb * vCol.rgb, vPnt.rgb, vCol.a ); carRough = vMt.x; carMetal = vMt.y; carCoat = vCol.a; carEmit = vec3( 0.0 ); int kind = int( vMt.z * 255.0 + 0.5 );
  if ( vAt.x > -0.5 ) { vec4 t = texture2D( uAtlas, vAt ); base = mix( base, t.rgb, t.a ); carMetal *= 1.0 - t.a; if ( kind == 8 ) carEmit = t.rgb * ( 0.25 + uNightC * 1.7 ); if ( kind == 9 ) carEmit = t.rgb * ( 0.5 + uNightC * 0.8 ); }
  float low = 1.0 - smoothstep( 0.15, 0.95, vObj.y ), n = carN( vObj * 5.0 ), dirt = clamp( vPnt.a * ( low * 1.3 + 0.18 ) * ( 0.45 + n ), 0.0, 0.85 ) * ( 1.0 - uWetC * 0.4 );
  float hurt = clamp( vHurt * ( 0.6 + carN( vObj * 16.0 ) * 0.9 ) - 0.12, 0.0, 1.0 ); base = mix( base, base * 0.45 + 0.05, hurt * carCoat ); carRough = mix( carRough, 0.7, hurt ); carCoat *= 1.0 - hurt;
  if ( kind == 0 ) { base = mix( base, vec3( 0.13, 0.105, 0.08 ), dirt ); carRough = mix( carRough, 0.9, dirt ); carCoat *= 1.0 - dirt; carMetal *= 1.0 - dirt; carRough = mix( carRough, min( carRough, 0.22 ), uWetC * 0.6 * carCoat ); }
  float blinkL = step( 0.5, mod( vLmp.z, 2.0 ) ), blinkR = step( 1.5, vLmp.z );
  if ( kind == 1 ) carEmit = vec3( 1.0, 0.93, 0.82 ) * vLmp.x * 3.8;
  else if ( kind == 10 ) carEmit = vec3( 0.86, 0.94, 1.0 ) * ( 0.9 + vLmp.x * 1.6 );
  else if ( kind == 2 ) carEmit = vec3( 1.0, 0.03, 0.02 ) * vLmp.y * 3.2;
  else if ( kind == 11 ) carEmit = vec3( 1.0, 0.05, 0.03 ) * vLmp.y * 2.6;
  else if ( kind == 3 ) carEmit = vec3( 1.0, 0.36, 0.03 ) * blinkL * 4.0;
  else if ( kind == 4 ) carEmit = vec3( 1.0, 0.36, 0.03 ) * blinkR * 4.0;
  else if ( kind == 5 ) carEmit = vec3( 1.0 ) * step( vLmp.w, -0.5 ) * 2.4;
  else if ( kind == 6 ) carEmit = vec3( 0.02, 0.75, 1.0 ) * step( 1.5, vLmp.w ) * step( 0.5, fract( uTimeC * 2.3 ) ) * step( 0.35, fract( uTimeC * 13.8 ) ) * 4.0;
  else if ( kind == 7 ) carEmit = vec3( 1.0, 0.5, 0.06 ) * step( 1.5, vLmp.w ) * step( fract( uTimeC * 2.3 ), 0.5 ) * step( 0.35, fract( uTimeC * 13.8 ) ) * 4.0;
  else if ( kind == 12 ) { base *= 0.94 + 0.12 * carN( vObj * 24.0 ); carEmit = base * ( 0.055 + uNightC * 0.62 ) * vec3( 1.0, 0.95, 0.86 ) * ( 0.62 + 0.24 * clamp( fract( vObj.y / 2.36 ) * 1.3, 0.0, 1.0 ) ); }   // bus cabin: its own soft light
  else if ( kind == 13 ) carEmit = vec3( 1.0, 0.95, 0.85 ) * ( 0.35 + uNightC * 1.5 );
  else if ( kind == 14 ) { carEmit = base * ( 0.03 + uNightC * 0.95 ); base *= 0.22; }
  if ( vCol.a > 0.5 ) { float fw = max( length( dFdx( vObj ) ), length( dFdy( vObj ) ) ), fk = smoothstep( 0.004, 0.0012, fw ); if ( fk > 0.0 ) base *= 1.0 + ( carH( floor( vObj * 420.0 ) ) - 0.5 ) * 0.12 * fk; }
  diffuseColor.rgb = base;
}`;

/** Pictures of the line buses; game/buses.js paints them again once it knows the routes. */
export const busAtlas = { value: null };
export function drawBusAtlas(lines) { carUniforms.uAtlas.value ||= paintAtlas(); const old = busAtlas.value; busAtlas.value = paintBusAtlas(carUniforms.uAtlas.value.image, lines); old?.dispose(); }
/** Shared across all materials; vehicles.update() keeps them current. */
export const carUniforms = { uAtlas: { value: null }, uNightC: { value: 0 }, uWetC: { value: 0 }, uTimeC: { value: 0 } };

function patch(m, { dents, glass, own }) {
  m.defines = { ...(m.defines || {}), ...(dents ? { CAR_DENTS: '' } : {}) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, carUniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
  int carPart = int( aCol.a * 255.0 + 0.5 ); if ( carPart == 1 ) objectNormal = carTurn( objectNormal, vec3( 0.0, 1.0, 0.0 ), - aFx.x * 1.15 ); else if ( carPart == 2 ) objectNormal = carTurn( objectNormal, uAxisD.xyz, aFx.y * uAxisD.w );`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; vObj = position; vHurt = 0.0;
  #ifdef CAR_DENTS
    if ( aDent0.w > 0.0 ) carDent( aDent0, transformed, vHurt ); if ( aDent1.w > 0.0 ) carDent( aDent1, transformed, vHurt ); if ( aDent2.w > 0.0 ) carDent( aDent2, transformed, vHurt );
  #endif
  if ( carPart == 1 ) transformed = carTurn( transformed - uHinge.xyz, vec3( 0.0, 1.0, 0.0 ), - aFx.x * 1.15 ) + uHinge.xyz; else if ( carPart >= 3 ) transformed += vec3( - 0.1 * smoothstep( 0.0, 0.22, aFx.x ), 0.0, ( carPart == 3 ? 0.56 : - 0.56 ) * smoothstep( 0.12, 1.0, aFx.x ) );   // plug doors of the buses
  else if ( carPart == 2 ) transformed = carTurn( transformed - uAxisP.xyz, uAxisD.xyz, aFx.y * uAxisD.w ) + uAxisP.xyz;
  vCol = vec4( aCol.rgb, aMat.x ); vMt = aMat.yzw; vPnt = aPaint; vLmp = aLamp; vAt = uv; if ( uv.x > 5.5 ) vAt = vec2( uv.x - 6.0, uv.y - aFx.w * ${( BUS_STRIP / 1024 ).toFixed( 6 )} ); else if ( uv.x > 3.5 ) vAt = vec2( uv.x - 4.0, uv.y - aFx.w * ${( BUS_ROW / 1024 ).toFixed( 6 )} ); else if ( uv.x > 1.5 ) { float pl = aFx.z; vAt = vec2( uv.x - 2.0 + mod( pl, 4.0 ) * 0.125, uv.y - floor( pl / 4.0 ) * 0.078125 ); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_PARS);
    if (glass) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float carF = pow( 1.0 - clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 ), 3.0 ); diffuseColor.a = clamp( opacity + carF * 0.55 + max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ) * 0.35, 0.0, 0.96 );\nif ( vMt.z * 255.0 > 11.5 ) { outgoingLight *= 0.35; diffuseColor.a = clamp( 0.05 + carF * 0.28, 0.0, 0.5 ); }\nif ( uWetC > 0.04 ) { // rain on the panes: standing beads and a few that run\n  vec2 dg = vec2( vObj.x + vObj.z, vObj.y ); float dfw = 1.0 - smoothstep( 0.006, 0.02, length( fwidth( dg ) ) ), bead = 0.0, lit = 0.0;\n  if ( dfw > 0.0 ) { for ( int k = 0; k < 3; k ++ ) { float sc = k == 0 ? 52.0 : k == 1 ? 88.0 : 40.0; vec2 q = dg * vec2( sc, k == 2 ? sc * 0.22 : sc ); float col = floor( q.x ); if ( k == 2 ) q.y += uTimeC * ( 0.35 + 0.9 * carH( vec3( col, 5.0, 1.0 ) ) ); vec2 id = floor( q ), f = fract( q ) - 0.5; float h = carH( vec3( id, 3.0 + float( k ) ) ), on = step( 1.0 - 0.62 * uWetC * ( k == 2 ? 0.45 : 1.0 ), h ); f -= ( vec2( carH( vec3( id, 9.0 ) ), carH( vec3( id, 12.0 ) ) ) - 0.5 ) * 0.5; float r = 0.12 + 0.16 * fract( h * 17.0 ), d = length( k == 2 ? f * vec2( 1.0, f.y > 0.0 ? 0.32 : 1.0 ) : f ), m = on * smoothstep( r, r * 0.7, d ); bead = max( bead, m ); lit = max( lit, m * smoothstep( - 0.6, 0.9, f.y / r ) ); } }\n  bead *= dfw; outgoingLight = mix( outgoingLight, vec3( 0.62, 0.68, 0.72 ) * mix( 0.62, 0.16, uNightC ) * ( 0.25 + lit * 1.25 ), bead ); diffuseColor.a = mix( diffuseColor.a, 0.34, bead ); }\n#include <opaque_fragment>`);
    else s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( carRough, 0.04, 1.0 );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = carMetal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 if ( vHurt > 0.12 ) { vec3 hp = vObj * 9.0; vec3 hn = vec3( carN( hp ), carN( hp + 17.3 ), carN( hp + 41.7 ) ) - 0.5; normal = normalize( normal + hn * min( vHurt, 1.0 ) * 1.5 ); }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += carEmit;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat *= carCoat;\n#endif');
  };
  const inner = m.onBeforeCompile; m.onBeforeCompile = (s) => { inner(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
#if defined( USE_FOG ) && defined( RE_IndirectSpecular )
  { vec3 cw = normalize( vFogRay ), cp = cameraPosition + vFogRay, cn = normalize( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz ), cr = reflect( cw, cn ); float cg = 1.0 - smoothstep( 0.12, 0.5, material.roughness );
    if ( cg > 0.01 ) radiance = mix( radiance, carCity( radiance, cr, cp ), cg );
    #ifdef USE_CLEARCOAT
      clearcoatRadiance = carCity( clearcoatRadiance, cr, cp ) * ( 1.55 + 0.9 * pow( 1.0 - clamp( - dot( cw, cn ), 0.0, 1.0 ), 2.0 ) );
    #endif
  }
#endif`); };
  m.customProgramCacheKey = () => `car${dents ? 'd' : ''}${glass ? 'g' : ''}`; return m;
}
export function createMaterials(quality) {
  carUniforms.uAtlas.value ||= paintAtlas(); const rich = quality?.name !== 'low';
  const own = (def = {}) => ({ uHinge: { value: new THREE.Vector4(...(def.hinge || [0, 0, 0]), 0) }, uAxisP: { value: new THREE.Vector4(...(def.axisP || [0, 0, 0]), 0) }, uAxisD: { value: new THREE.Vector4(...(def.axisD || [0, 0, 1]), def.axisK ?? 0) }, ...(def.bus ? { uAtlas: busAtlas } : {}) }), bus = (def) => { if (def?.bus && !busAtlas.value) drawBusAtlas(); return def; };
  return {
    body: (def) => bus(def) && patch(rich ? new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1 }) : new THREE.MeshStandardMaterial(), { dents: true, own: own(def) }),
    plain: () => patch(new THREE.MeshStandardMaterial(), { own: own() }),
    glass: (def) => patch(new THREE.MeshStandardMaterial({ color: 0x0a1013, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.42, depthWrite: false, envMapIntensity: 1.5 }), { dents: true, glass: true, own: own(def) }),
  };
}
