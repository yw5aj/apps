// Ground materials: one lit material shades every surface of the city floor (asphalt, paving, kerbs, lawns, seawalls…), a second one draws paint and wear on top.
// Both extend MeshStandardMaterial so sun, shadows, lamp pools, headlights and haze come from SKY's patched chunks.
import * as THREE from 'three';
import { MIRROR_GLSL } from './ground_mirror.js';
import { STEP } from './ground_field.js';

const COMMON = /* glsl */`
precision highp sampler2DArray;
uniform sampler2DArray uGA, uGB; uniform sampler2D uGMacro, uGRoad, uGInfo; uniform vec4 uGOrg; uniform float uWet, uNight, uTime, uRain; uniform vec4 uGTun; uniform vec4 uGTun2; uniform vec4 uHole;
/** the open flight of the nearest metro entrance (METRO sets uHole = centre x, z, sin yaw, cos yaw; zero = none) */
bool gHole( vec2 p ) { vec2 d = p - uHole.xy; return abs( d.x * uHole.w - d.y * uHole.z ) < 2.32 && abs( d.x * uHole.z + d.y * uHole.w ) < 2.78 && dot( uHole.zw, uHole.zw ) > 0.5; }
varying vec3 vGP;
float gH( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x * 7.13 ); }
float gN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( gH( i ), gH( i + vec2( 1, 0 ) ), f.x ), mix( gH( i + vec2( 0, 1 ) ), gH( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float gSd( vec2 p ) { return texture( uGRoad, ( p - uGOrg.xy ) * uGOrg.zw ).r; }
bool gInTunnel( vec3 p ) { vec2 q = p.xz - uGTun.xy; float t = dot( q, uGTun.zw ), c = abs( dot( q, vec2( - uGTun.w, uGTun.z ) ) ); return p.y < 7.0 && t > -1.0 && t < uGTun2.x + 1.0 && c < uGTun2.y; }
/** box-filtered stripe: coverage of |x| < hw, correct mean when the stripe gets thinner than a pixel */
float gBand( float x, float hw, float fw ) { fw = max( fw, 1e-5 ); return clamp( ( min( x + fw * 0.5, hw ) - max( x - fw * 0.5, - hw ) ) / fw, 0.0, 1.0 ); }
/** light of the ceiling strips on the tunnel floor (they burn day and night) */
vec3 gTunLamp( vec3 p ) { vec2 q = p.xz - uGTun.xy; float t = dot( q, uGTun.zw ), c = abs( dot( q, vec2( - uGTun.w, uGTun.z ) ) ); return vec3( 1.0, 0.92, 0.78 ) * ( 0.62 + 0.10 * cos( t * 6.2832 / 6.0 ) ) * ( 1.12 - 0.045 * c ) * smoothstep( -2.0, 6.0, t ) * smoothstep( uGTun2.x + 2.0, uGTun2.x - 6.0, t ); }
/** standing water: basins of a slow noise, deeper along the gutters */
float gPuddle( vec2 p, float sd, float mac ) { float b = mac * 0.6 + texture( uGMacro, p / 61.0 + 0.31 ).a * 0.4; float g = smoothstep( -1.3, -0.1, sd ) * 0.10 * step( sd, 0.0 ); return smoothstep( 0.60 - 0.13 * uWet, 0.66 - 0.13 * uWet, b + g ); }
vec2 gRings( vec2 p ) { vec2 n = vec2( 0.0 ); for ( int i = 0; i < 2; i ++ ) { vec2 q = p * ( 2.3 + float( i ) * 1.4 ) + float( i ) * 7.7, c = floor( q ); float r = gH( c + 3.1 * float( i ) ), t = fract( uTime * 1.5 + r * 9.0 ); vec2 o = fract( q ) - 0.3 - 0.4 * vec2( r, gH( c + 9.0 ) ); float d = length( o ), w = d - t * 0.45; n += o / max( d, 1e-3 ) * sin( w * 60.0 ) * exp( - w * w * 700.0 ) * ( 1.0 - t ); } return n; }
`;
const VARY = 'varying vec3 vGP;\nattribute float aMat; flat varying float vMat; varying vec3 vGN;\n';

const SURFACE = /* glsl */`
  if ( gHole( vGP.xz ) && abs( vGP.y ) < 0.6 ) discard;
  int gm = int( vMat + 0.5 ); vec2 gp = vGP.xz, gdx = dFdx( gp ), gdy = dFdy( gp ); float gDist = length( vViewPosition ), gPix = max( length( gdx ), length( gdy ) );
  vec3 gN0 = normalize( vGN ); bool gWall = abs( gN0.y ) < 0.35; float gsd = ( gm == 15 ) ? 9.0 : gSd( gp ); if ( gm == 0 && vGP.y < 0.05 ) { vec2 q = gp - uGTun.xy; float t = dot( q, uGTun.zw ); if ( abs( dot( q, vec2( - uGTun.w, uGTun.z ) ) ) < 7.5 && t > -11.0 && t < uGTun2.x + 11.0 ) gsd = -4.0; }
  vec4 gInfo = texelFetch( uGInfo, ivec2( ( gp - uGOrg.xy ) * uGOrg.zw * vec2( textureSize( uGInfo, 0 ) ) ), 0 ); float ga = gInfo.r * 255.0 / 256.0 * 3.14159265; vec2 gd = vec2( cos( ga ), sin( ga ) ); if ( gm == 15 ) gd = uGTun.zw; if ( gm == 16 ) { if ( gsd <= 0.0 && vGP.y > -0.5 ) gm = 0; else { gm = int( gInfo.g * 255.0 + 0.5 ); if ( gm > 14 ) gm = 6; } } bool gTurf = fract( gInfo.b * 255.0 / 128.0 ) > 0.4;
  mat2 gR = mat2( gd.x, - gd.y, gd.y, gd.x );                                        // world → along / across the street
  vec2 gq = gR * gp, gqx = gR * gdx, gqy = gR * gdy; if ( gWall ) { vec2 gt = vec2( - gN0.z, gN0.x ); gq = vec2( dot( gp, gt ), - vGP.y ); gqx = dFdx( gq ); gqy = dFdy( gq ); }
  vec4 gMac = texture( uGMacro, gp / 23.0 ), gMac2 = texture( uGMacro, gp.yx / 147.0 + 0.17 );
  // surface table: texture layer, metres per tile, normal strength, how hard (0 drinks water, 1 sheds it)
  float gl = 6.0, gs = 4.0, gns = 1.0, gHard = 1.0; bool gNat = false;
  if ( gm == 0 || gm == 15 ) { gl = 0.0; gs = 2.4; gns = 0.8; gNat = true; }
  else if ( gm == 1 ) { gl = 1.0; gs = 2.4; }
  else if ( gm == 2 ) { gl = 2.0; gs = 4.8; gns = 0.7; }
  else if ( gm == 3 ) { gl = 3.0; gs = 2.4; gns = 1.3; gHard = 0.0; gNat = true; }
  else if ( gm == 4 ) { gl = 4.0; gs = 3.0; gns = 1.5; gHard = 0.0; gNat = true; }
  else if ( gm == 5 ) { gl = 5.0; gs = 1.6; }
  else if ( gm == 7 ) { gl = 7.0; gs = 2.0; gHard = 0.0; gNat = true; }
  else if ( gm == 8 ) { gl = 8.0; gs = 3.0; gns = 1.5; gHard = 0.6; gNat = true; }
  else if ( gm == 9 ) { gl = 0.0; gs = 2.4; gns = 0.5; }
  else if ( gm == 10 ) { gl = 9.0; gs = 1.5; }
  else if ( gm == 11 ) { gl = gTurf ? 3.0 : 0.0; gs = gTurf ? 1.7 : 2.4; gns = 0.35; gHard = gTurf ? 0.0 : 1.0; }
  else if ( gm == 12 ) { gl = 10.0; gs = 2.4; }
  else if ( gm == 13 ) { gl = 11.0; gs = 1.0; }
  bool gKerb = ! gWall && gm != 0 && gm != 15 && gm != 12 && gsd > 0.0 && gsd < 0.17;
  if ( gKerb ) { gl = 11.0; gs = 1.0; gNat = false; gHard = 1.0; }
  if ( gWall ) gNat = false; else if ( gNat ) { gq = gp; gqx = gdx; gqy = gdy; }
  vec2 guv = gq / gs, gux = gqx / gs, guy = gqy / gs; vec4 gA = textureGrad( uGA, vec3( guv, gl ), gux, guy ), gB = textureGrad( uGB, vec3( guv, gl ), gux, guy );
  #ifdef GROUND_RICH
  if ( gNat ) { mat2 r2 = mat2( 0.36, 0.28, -0.28, 0.36 ); vec3 u2 = vec3( r2 * guv + 0.37, gl ); vec4 a2 = textureGrad( uGA, u2, r2 * gux, r2 * guy ), b2 = textureGrad( uGB, u2, r2 * gux, r2 * guy ); float k = gm == 0 || gm == 15 ? 0.32 : smoothstep( 0.35, 0.65, gMac.b ) * 0.75; gA = mix( gA, a2, k ); gB = mix( gB, b2, k ); }
  #endif
  vec3 gCol = gA.rgb * gA.rgb; float gRough = gB.b, gAO = mix( 1.0, gB.a, gm == 3 ? 0.8 : 0.65 ); vec2 gNm = ( gB.xy * 2.0 - 1.0 ) * gns;
  float gBlot = gMac.g * 0.55 + gMac2.g * 0.45;
  if ( gm == 0 || gm == 15 ) {
    gCol *= mix( vec3( 0.74, 0.76, 0.80 ), vec3( 1.42, 1.38, 1.30 ), smoothstep( 0.28, 0.72, gBlot ) ) * ( 0.88 + 0.24 * gMac.b ); gCol *= mix( 1.0, 1.22, smoothstep( 0.5, 0.75, gMac2.b ) );
    float cr = gMac.r * 0.008 * 23.0, on = smoothstep( 0.52, 0.64, gMac2.g + 0.25 * ( gMac.b - 0.5 ) ), w = max( gPix * 0.75, 0.007 ), crack = on * ( 1.0 - smoothstep( 0.004, 0.004 + w, cr ) ) * min( 1.0, 0.018 / w );
    gCol *= 1.0 - 0.78 * crack; gAO *= 1.0 - 0.5 * crack; gRough = mix( gRough, 1.0, crack );
    if ( gm == 0 ) { float gut = smoothstep( -0.95, -0.05, gsd ); gCol = mix( gCol, vec3( 0.105, 0.096, 0.082 ) * ( 0.7 + 0.6 * gMac.b ), gut * 0.62 ); float ch = gBand( gsd + 0.16, 0.15, gPix ); gCol = mix( gCol, vec3( 0.215, 0.208, 0.194 ) * ( 0.65 + 0.7 * gMac.b ) * ( 0.8 + 0.4 * gA.a ), ch * 0.75 ); gAO *= 1.0 - 0.35 * smoothstep( -0.22, 0.0, gsd ); gRough = mix( gRough, 0.95, gut * 0.5 ); }
  } else if ( gKerb ) {
    float j = gBand( abs( fract( gq.x ) - 0.5 ) - 0.5, 0.006, gPix ); gCol *= 0.92; gCol = mix( gCol, vec3( 0.07 ), j * 0.8 ); gCol *= 0.72 + 0.45 * gBlot; float e = smoothstep( 0.035, 0.0, gsd ); gCol = mix( gCol, gCol * 1.35 + 0.02, e * 0.7 );
    if ( gPix < 0.05 ) { vec2 g = vec2( gSd( gp + vec2( 0.5, 0.0 ) ) - gSd( gp - vec2( 0.5, 0.0 ) ), gSd( gp + vec2( 0.0, 0.5 ) ) - gSd( gp - vec2( 0.0, 0.5 ) ) ); gN0 = normalize( gN0 - vec3( g.x, 0.0, g.y ) * e * 0.9 ); }
  } else if ( gm == 1 ) {
    gCol *= 0.74 + 0.5 * gBlot; gCol *= mix( vec3( 1.0 ), vec3( 1.06, 0.98, 0.90 ), smoothstep( 0.4, 0.6, gMac2.a ) ); gAO *= mix( 0.72, 1.0, smoothstep( 0.17, 0.30, gsd ) );
    if ( gInfo.b > 0.499 && gsd < 2.4 ) {                                               // 盲道: yellow guide strip, four bars per tile
      float s = gsd - 1.65, in1 = gBand( s, 0.21, gPix ); vec2 t = vec2( gq.x / 0.3, s / 0.42 + 0.5 ); float bars = gBand( abs( fract( t.y * 4.0 ) - 0.5 ), 0.24, gPix * 9.5 ) * gBand( abs( fract( t.x ) - 0.5 ), 0.43, gPix * 3.4 ), jn = gBand( abs( fract( t.x ) - 0.5 ) - 0.5, 0.012, gPix * 3.4 );
      vec3 y = vec3( 0.52, 0.335, 0.062 ) * ( 0.66 + 0.55 * gMac.b ) * ( 0.85 + 0.35 * bars ) * ( 1.0 - 0.5 * jn ); gCol = mix( gCol, y * ( 0.75 + 0.45 * gBlot ), in1 ); gNm = mix( gNm, gB.xy * 0.4 - 0.2, in1 ); gAO = mix( gAO, 0.72 + 0.28 * bars, in1 ); gRough = mix( gRough, 0.7, in1 );
    }
  } else if ( gm == 2 ) {
    vec2 b = abs( fract( gq / 9.6 ) - 0.5 ) * 9.6; float bw = max( gBand( b.x, 0.3, gPix ), gBand( b.y, 0.3, gPix ) ), dm = gBand( max( abs( b.x ), abs( b.y ) ), 0.6, gPix ); gCol *= mix( vec3( 1.0 ), vec3( 0.50, 0.475, 0.45 ), bw ); gCol = mix( gCol, vec3( 0.40, 0.205, 0.125 ) * ( 0.8 + 0.4 * gA.a ), dm * 0.8 );
    gCol *= 0.78 + 0.42 * gBlot; gRough -= 0.10 * gMac.b;
  } else if ( gm == 3 ) {
    gCol *= mix( vec3( 0.72, 0.88, 0.62 ), vec3( 1.42, 1.18, 0.86 ), smoothstep( 0.3, 0.72, gBlot ) ) * ( 0.8 + 0.4 * gMac.b ); float worn = smoothstep( 0.60, 0.74, gMac2.a + 0.3 * ( gMac.b - 0.5 ) ); gCol = mix( gCol, vec3( 0.165, 0.128, 0.078 ) * ( 0.6 + 0.6 * gA.a ), worn * 0.55 );
    float far = smoothstep( 25.0, 120.0, gDist ); gCol = mix( gCol, dot( gCol, vec3( 0.33 ) ) * vec3( 0.92, 1.42, 0.40 ), far * 0.3 );
  } else if ( gm == 4 ) { gCol *= 0.65 + 0.7 * gBlot; gCol = mix( gCol, vec3( 0.045, 0.070, 0.020 ) * ( 0.6 + gA.a ), smoothstep( 0.45, 0.62, gMac.g ) * 0.65 ); }
  else if ( gm == 5 || gm == 6 || gm == 10 ) { gCol *= 0.70 + 0.58 * gBlot;
    if ( gm == 5 ) { // courses of darker block every 7.2 m, slot drains across every third field, bays toned by batch
      vec2 cell = floor( gq / 7.2 ), b = abs( fract( gq / 7.2 ) - 0.5 ) * 7.2; float co = max( gBand( b.x - 3.6, 0.21, gPix ), gBand( b.y - 3.6, 0.21, gPix ) ); gCol *= 0.88 + 0.22 * gH( cell ); gCol = mix( gCol, gCol * vec3( 0.52, 0.50, 0.50 ), co );
      float dr = gBand( ( fract( gq.y / 21.6 ) - 0.5 ) * 21.6, 0.09, gPix ); gCol = mix( gCol, vec3( 0.035 ), dr * ( 0.55 + 0.45 * gBand( fract( gq.x / 0.05 ) - 0.5, 0.25, gPix / 0.05 ) ) ); }
    float st = smoothstep( 0.60, 0.74, gMac.g * 0.6 + gMac2.a * 0.4 ); gCol *= 1.0 - 0.34 * st * step( 4.5, float( gm ) ) * step( float( gm ), 6.5 );
    if ( gm == 6 ) gCol = mix( gCol, gCol * vec3( 0.62, 0.55, 0.48 ), smoothstep( 0.56, 0.70, gMac.g ) * 0.55 ); }
  else if ( gm == 8 ) gCol *= 0.7 + 0.6 * gBlot;
  else if ( gm == 9 ) { gCol = mix( vec3( 0.345, 0.095, 0.058 ), vec3( 0.295, 0.082, 0.052 ), gMac.b ) * ( 0.62 + 0.7 * gA.a ) * ( 0.78 + 0.45 * gBlot ); gRough = 0.86; }
  else if ( gm == 11 ) {
    if ( gTurf ) { float mow = step( 0.5, fract( gq.x / 11.0 ) ); gCol = gCol * mix( vec3( 0.75, 1.0, 0.8 ), vec3( 1.05, 1.25, 0.95 ), mow ); }
    else { gCol = mix( vec3( 0.045, 0.165, 0.265 ), vec3( 0.040, 0.150, 0.235 ), gMac.b ) * ( 0.80 + 0.4 * gA.a ) * ( 0.8 + 0.4 * gBlot ); gRough = 0.72; }
  } else if ( gm == 12 && ! gWall ) gCol *= 0.75 + 0.5 * gBlot;
  else if ( gm == 14 ) {                                                             // seawall: concrete with a coping line, weed and a tide mark
    gCol *= vec3( 0.80, 0.78, 0.74 ) * ( 0.55 + 0.7 * gBlot ); float y = vGP.y, wob = 0.22 * ( gN( gq * vec2( 0.9, 0.0 ) ) - 0.5 ) + 0.1 * gN( gq * vec2( 7.0, 1.5 ) ); float cap = step( -0.16, y );
    gCol *= mix( 0.75 + 0.3 * gN( vec2( gq.x * 1.7, y * 0.25 ) ), 1.15, cap ); gCol *= 1.0 - 0.6 * gBand( y + 0.17, 0.015, max( gPix, 0.003 ) ); gCol = mix( gCol, vec3( 0.052, 0.060, 0.024 ) * ( 0.6 + 0.9 * gA.a ), smoothstep( -0.85, -1.25, y + wob ) ); gCol = mix( gCol, vec3( 0.21, 0.20, 0.175 ), smoothstep( 0.10, 0.02, abs( y + wob + 0.82 ) ) * 0.4 ); gRough = mix( gRough, 0.45, smoothstep( -0.8, -1.3, y + wob ) );
  }
  else if ( gm == 13 && gWall ) { gCol *= 0.55 + 0.35 * smoothstep( 0.0, 0.15, vGP.y ) + 0.2 * gBlot; float j = gBand( abs( fract( gq.x ) - 0.5 ) - 0.5, 0.006, max( gPix, length( gqx ) ) ); gCol *= 1.0 - 0.65 * j; }
  // rain: porous things darken, hard things shine, basins fill
  float gWetL = uWet, gPud = 0.0; if ( gm == 15 ) gWetL = 0.0;
  if ( gWetL > 0.01 && ! gWall ) { gPud = gHard * gPuddle( gp, gsd, gMac.a ) * smoothstep( 0.12, 0.6, gWetL ) * smoothstep( 0.97, 0.995, gN0.y ); if ( gKerb ) gPud = 0.0; if ( gm != 0 ) gPud *= 0.75; }
  float gFilm = gWetL * gHard; gCol *= mix( 1.0, gm == 3 ? 0.82 : 0.56, gWetL ); gCol *= 1.0 - 0.25 * gPud; gRough = mix( gRough, mix( 0.40, 0.20, gFilm ) + 0.12 * ( 1.0 - gA.a ), gFilm * 0.85 + ( gWetL - gFilm ) * 0.3 ); gRough = mix( gRough, 0.035, gPud ); gNm *= ( 1.0 - 0.55 * gFilm ) * ( 1.0 - gPud );
  if ( gRainOn( gDist ) && ! gWall && gm != 15 && gHard > 0.5 ) gNm += gRings( gp ) * 0.22 * uRain * mix( 0.35, 1.0, gPud ) * smoothstep( 24.0, 8.0, gDist );
  float gFade = 1.0 - smoothstep( 0.012, 0.06, gPix ); gRough = mix( min( 1.0, gRough + 0.10 * ( 1.0 - gPud ) ), gRough, gFade );
  vec3 gT = gWall ? vec3( - gN0.z, 0.0, gN0.x ) : normalize( vec3( 1.0, 0.0, 0.0 ) - gN0 * gN0.x ), gBt = gWall ? vec3( 0.0, -1.0, 0.0 ) : cross( gT, gN0 );
  vec2 gnw = gNat || gWall ? gNm : gNm * gR;                                          // back from street space to world space
  vec3 gNW = normalize( gN0 + ( gT * gnw.x + gBt * gnw.y ) * ( 0.35 + 0.65 * gFade ) );
  diffuseColor.rgb = gCol; float gSkyVis = gInTunnel( vGP ) ? 0.10 : 1.0;
`;

const patchLights = (frag, mirror) => {
  frag = frag.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin + '\n#if defined( RE_IndirectDiffuse )\n if ( gSkyVis < 0.5 ) irradiance *= 0.5;\n#endif\n');
  return frag.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps + /* glsl */`
#if defined( RE_IndirectSpecular )
  if ( gSkyVis < 0.5 ) { radiance *= 0.08; iblIrradiance *= 0.06; }
  ${mirror ? 'else if ( uMirrorOn > 0.5 && gGloss > 0.0 ) { vec4 mr = mirrorAt( vGP, gNW.xz * 1.6, 1.0 + material.roughness * 9.0 ); radiance = mix( radiance, mr.rgb, mr.a * gGloss ); }' : ''}
#endif`);
};

export function createGroundMaterials(ctx, tex, field, mirror) {
  const u = ctx.sky?.uniforms || {}, val = (v) => ({ value: v }), S = STEP, rich = ctx.quality.name !== 'low', reflect = mirror.streets();
  // field textures
  const half = new Uint16Array(field.W * field.H), lut = new Uint16Array(65536); for (let i = 0; i < 65536; i++) lut[i] = THREE.DataUtils.toHalfFloat((i - 32768) / field.Q); for (let i = 0; i < half.length; i++) half[i] = lut[field.road[i] + 32768];
  const roadTex = new THREE.DataTexture(half, field.W, field.H, THREE.RedFormat, THREE.HalfFloatType); roadTex.magFilter = roadTex.minFilter = THREE.LinearFilter; roadTex.needsUpdate = true;
  const info = new Uint8Array(field.W * field.H * 4); for (let i = 0, k = 0; i < field.ang.length; i++, k += 4) { info[k] = field.ang[i]; info[k + 1] = field.cls[i]; info[k + 2] = field.aux[i]; info[k + 3] = field.flat[i]; }
  const infoTex = new THREE.DataTexture(info, field.W, field.H, THREE.RGBAFormat); infoTex.magFilter = infoTex.minFilter = THREE.NearestFilter; infoTex.needsUpdate = true;
  const T = field.tunnel, shared = {
    uGA: val(tex.albedo), uGB: val(tex.normal), uGMacro: val(tex.macro), uGRoad: val(roadTex), uGInfo: val(infoTex), uGOrg: val(new THREE.Vector4(field.x0 - S / 2, field.z0 - S / 2, 1 / (field.W * S), 1 / (field.H * S))),
    uGTun: val(new THREE.Vector4(T.a[0], T.a[1], T.dx, T.dz)), uGTun2: val(new THREE.Vector4(T.len, T.roofW, 0, 0)), uWet: u.uWet || val(0), uNight: u.uNight || val(0), uTime: u.uTime || val(0), uRain: u.uRain || val(0), uHole: val(new THREE.Vector4()), ...mirror.uniforms,
  };
  const vert = (s, extra, body) => { s.vertexShader = extra + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;' + body); };
  const rainFn = `bool gRainOn( float d ) { return ${rich ? 'uRain > 0.02 && d < 24.0' : 'false'}; }\n`;
  const ground = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }); if (rich) ground.defines = { ...ground.defines, GROUND_RICH: 1 }; ground.name = 'ground';
  ground.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared); vert(s, VARY, ' vMat = aMat; vGN = normal;');
    let f = COMMON + (reflect ? MIRROR_GLSL : '') + rainFn + 'flat varying float vMat; varying vec3 vGN;\n' + s.fragmentShader;
    f = f.replace('#include <map_fragment>', SURFACE + ' float gGloss = max( gPud, gFilm * 0.55 ) * ( gm == 0 ? 1.0 : 0.8 );').replace('#include <emissivemap_fragment>', 'if ( gSkyVis < 0.5 ) totalEmissiveRadiance += diffuseColor.rgb * gTunLamp( vGP );').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;').replace('#include <normal_fragment_maps>', 'normal = normalize( ( viewMatrix * vec4( gNW, 0.0 ) ).xyz );')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= gAO; reflectedLight.directDiffuse *= mix( 1.0, gAO, 0.45 ); reflectedLight.indirectSpecular *= mix( gAO, 1.0, max( gPud, gFilm * 0.6 ) );');
    s.fragmentShader = patchLights(f, reflect);
  };
  ground.customProgramCacheKey = () => `ground${rich}${reflect}`;

  // paint, tyre wear, patches, covers: attribute aKind = (kind, p0, p1, p2), uv in metres
  const overlay = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 }); overlay.defines = { ...ground.defines }; overlay.onBeforeCompile = ground.onBeforeCompile; overlay.customProgramCacheKey = ground.customProgramCacheKey; overlay.name = 'groundPaths';
  const marks = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -6 }); marks.name = 'groundMarks';
  const glyph = val(null);
  marks.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, { uGlyph: glyph }); vert(s, 'varying vec3 vGP; attribute vec4 aKind; varying vec2 vMk; flat varying vec4 vKind;\n', ' vMk = uv; vKind = aKind;');
    let f = COMMON + (reflect ? MIRROR_GLSL : '') + rainFn + 'varying vec2 vMk; flat varying vec4 vKind; uniform sampler2D uGlyph;\n' + s.fragmentShader;
    f = f.replace('#include <map_fragment>', MARKS + ' float gSkyVis = gInTunnel( vGP ) ? 0.10 : 1.0; float gGloss = max( gPud, uWet * 0.5 * gSkyVis );').replace('#include <emissivemap_fragment>', 'if ( gSkyVis < 0.5 ) totalEmissiveRadiance += diffuseColor.rgb * gTunLamp( vGP );').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;').replace('#include <normal_fragment_maps>', 'normal = normalize( ( viewMatrix * vec4( gNW, 0.0 ) ).xyz );');
    s.fragmentShader = patchLights(f, reflect);
  };
  marks.customProgramCacheKey = () => `gmarks${rich}${reflect}`;
  return { ground, overlay, marks, glyph, shared, dispose() { ground.dispose(); overlay.dispose(); marks.dispose(); roadTex.dispose(); infoTex.dispose(); } };
}

// kinds: 1 solid line(p0 half width, p2 <0 yellow)  2 dashed line(p0 dash, p1 period, p2 half width, <0 yellow: the centre of a two-way street)  3 zebra(p1 half depth)  4 glyph  5 tyre polish(p1 length, p2 seed)  6 patch(p0 w, p1 l, p2 seed)
//        7 cover(p0 radius)  8 stain(p0 radius, p1 seed, p2 1=water)  12 skid(p0 strength, p1 birth time; u = -1..1)  9 gully(p0 w, p1 l)  10 hatch(p0 w, p1 l)  11 blister paving
const MARKS = /* glsl */`
  if ( gHole( vGP.xz ) && abs( vGP.y ) < 0.6 ) discard;
  int mk = int( vKind.x + 0.5 ); vec2 mu = vMk, gp = vGP.xz; vec2 mfw = max( abs( dFdx( mu ) ) + abs( dFdy( mu ) ), vec2( 1e-5 ) ); float gDist = length( vViewPosition ), gPix = max( max( length( dFdx( gp ) ), length( dFdy( gp ) ) ), 1e-4 );
  vec4 gMac = texture( uGMacro, gp / 23.0 ), gMac2 = texture( uGMacro, gp.yx / 147.0 + 0.17 ); vec2 au = gp / 2.4; vec4 gA = texture( uGA, vec3( au, 0.0 ) ), gB = texture( uGB, vec3( au, 0.0 ) ); float gGl = texture( uGlyph, mu ).r;
  vec3 gN0 = vec3( 0.0, 1.0, 0.0 ), mc = vec3( 0.0 ); float ma = 0.0, gRough = 0.85; vec2 gNm = gB.xy * 2.0 - 1.0; bool paint = false;
  if ( mk == 1 ) { ma = gBand( mu.x, vKind.y, mfw.x ); paint = true; }
  else if ( mk == 2 ) { float t = mod( mu.y, vKind.z ) - vKind.z * 0.5; ma = gBand( mu.x, abs( vKind.w ), mfw.x ) * ( mfw.y > vKind.z * 0.5 ? vKind.y / vKind.z : gBand( t, vKind.y * 0.5, mfw.y ) ); paint = true; }
  else if ( mk == 3 ) { float t = fract( mu.x / 0.9 ) * 0.9 - 0.45; ma = ( mfw.x > 0.8 ? 0.5 : gBand( t, 0.225, mfw.x ) ) * gBand( mu.y, vKind.z, mfw.y ); paint = true; }
  else if ( mk == 4 ) { float w = max( fwidth( gGl ), 0.02 ); ma = smoothstep( 0.5 - w, 0.5 + w, gGl ); paint = true; }
  else if ( mk == 5 ) {                                                              // wheel tracks polished dark, a drip line of oil between them
    float x = abs( mu.x ), tr = exp( - pow( ( x - 0.82 ) / 0.27, 2.0 ) ), oil = exp( - pow( x / 0.30, 2.0 ) ) * smoothstep( 0.34, 0.7, gN( vec2( mu.x * 2.0, mu.y * 0.55 ) + vKind.w ) ); float en = smoothstep( 0.0, 7.0, min( mu.y, vKind.z - mu.y ) + 1.0 );
    float n = 0.55 + 0.6 * gMac.g; ma = max( tr * 0.36 * n, oil * 0.42 ) * en; mc = mix( vec3( 0.040, 0.041, 0.044 ), vec3( 0.014, 0.013, 0.012 ), step( tr, oil ) ); gRough = mix( 0.58, 0.42, oil ); gNm *= 0.45;
  } else if ( mk == 6 ) {                                                            // reinstated trench: fresher mix, tar-sealed edge
    vec2 e = vec2( vKind.y, vKind.z ) * 0.5 - abs( mu ); e += 0.02 * ( gN( mu * 6.0 + vKind.w ) - 0.5 ); float d = min( e.x, e.y ); ma = clamp( d / max( gPix, 0.01 ) + 0.5, 0.0, 1.0 ) * 0.9; float seal = smoothstep( 0.055 + gPix, 0.03, abs( d - 0.03 ) );
    float tone = fract( vKind.w * 3.77 ); mc = gA.rgb * gA.rgb * mix( vec3( 0.55 ), vec3( 1.65, 1.6, 1.52 ), tone ) * ( 0.85 + 0.3 * gMac.b ); mc = mix( mc, vec3( 0.010 ), seal * 0.85 ); gRough = mix( 0.9, 0.35, seal );
  } else if ( mk == 7 ) {                                                            // cast-iron cover in its concrete collar
    float r = length( mu ), R = vKind.y; ma = clamp( ( R * 1.22 - r ) / gPix + 0.5, 0.0, 1.0 ); float ir = clamp( ( R - r ) / gPix + 0.5, 0.0, 1.0 ), rim = 1.0 - smoothstep( 0.006, 0.018 + gPix, min( abs( r - R ), abs( r - R * 0.86 ) ) );
    vec2 g = fract( mu / 0.062 ) - 0.5; float st = step( r, R * 0.82 ) * gBand( g.x, 0.3, gPix / 0.062 ) * gBand( g.y, 0.3, gPix / 0.062 );
    mc = mix( vec3( 0.150, 0.145, 0.135 ) * ( 0.7 + 0.5 * gMac.b ), mix( vec3( 0.040, 0.036, 0.033 ), vec3( 0.105, 0.096, 0.088 ), st ), ir ); mc *= 1.0 - 0.7 * rim; gRough = mix( 0.88, 0.48, ir ); gNm = mix( gNm, g * st * 0.6, ir );
  } else if ( mk == 8 ) { float r = length( mu ) / vKind.y, n = gN( mu * 2.6 + vKind.z * 9.0 ) * 0.5 + gN( mu * 7.0 + vKind.z ) * 0.3; ma = smoothstep( 1.0, 0.25, r + n * 0.7 ) * ( vKind.w > 0.5 ? 0.45 : 0.62 ); mc = vec3( 0.012, 0.011, 0.012 ); gRough = vKind.w > 0.5 ? 0.05 : 0.32; gNm *= 0.3; }
  else if ( mk == 12 ) { float x = abs( mu.x ), e = smoothstep( 1.0, 0.72, x ), rib = 0.72 + 0.28 * gBand( abs( fract( mu.x * 1.5 ) - 0.5 ), 0.3, mfw.x * 1.5 ); ma = vKind.y * e * rib * ( 0.62 + 0.5 * gA.a ) * ( 1.0 - smoothstep( 35.0, 75.0, uTime - vKind.z ) ); mc = vec3( 0.011 ); gRough = 0.62; gNm *= 0.6; }
  else if ( mk == 9 ) { vec2 e = vec2( vKind.y, vKind.z ) * 0.5 - abs( mu ); float d = min( e.x, e.y ); ma = clamp( d / gPix + 0.5, 0.0, 1.0 ); float sl = gBand( fract( mu.y / 0.07 ) - 0.5, 0.26, gPix / 0.07 ); mc = mix( vec3( 0.060, 0.056, 0.052 ), vec3( 0.004 ), sl * step( 0.03, d ) ); gRough = 0.55; }
  else if ( mk == 10 ) { vec2 e = vec2( vKind.y, vKind.z ) * 0.5 - abs( mu ); float d = min( e.x, e.y ), s = gBand( ( fract( ( mu.x + mu.y ) / 1.6 ) - 0.5 ) * 1.6, 0.1, mfw.x + mfw.y ), f = gBand( d - 0.06, 0.06, gPix ); if ( vKind.w < 0.0 ) s = max( s, gBand( ( fract( ( mu.x - mu.y ) / 1.6 ) - 0.5 ) * 1.6, 0.1, mfw.x + mfw.y ) ); ma = max( s * step( 0.0, d ), f ); paint = true; }
  else { vec2 g = fract( mu / 0.06 ) - 0.5; float b = smoothstep( 0.32, 0.22, length( g ) ); ma = 1.0; mc = vec3( 0.50, 0.32, 0.06 ) * ( 0.72 + 0.4 * gMac.b ) * mix( 0.82, 1.12, gPix > 0.03 ? 0.4 : b ); gRough = 0.72; gNm = g * b * -1.2 * step( gPix, 0.03 ); }
  if ( paint ) {                                                                     // thermoplastic: chipped where the stone stands proud, greyed by tyres
    float chip = gN( gp * 9.0 ) * 0.45 + gA.a * 0.55, age = 0.34 + 0.5 * gMac2.b * gMac.g, wear = smoothstep( age - 0.10, age + 0.16, chip + 0.22 ); ma *= mix( 0.86, wear, smoothstep( 0.09, 0.015, gPix ) * 0.85 );
    vec3 base = ( mk == 1 || mk == 2 || mk == 10 ) && vKind.w < 0.0 ? vec3( 0.66, 0.40, 0.045 ) : vec3( 0.70, 0.69, 0.665 ); mc = base * ( 0.74 + 0.34 * gMac.g ) * ( 0.9 + 0.2 * gA.a ); gRough = 0.66; gNm *= 0.5;
  }
  float gPud = 0.0; if ( uWet > 0.01 && ! gInTunnel( vGP ) && mk != 11 ) { gPud = gPuddle( gp, gSd( gp ), gMac.a ) * smoothstep( 0.12, 0.6, uWet ); mc *= 1.0 - 0.36 * uWet; gRough = mix( mix( gRough, 0.24, uWet * 0.8 ), 0.035, gPud ); gNm *= ( 1.0 - 0.5 * uWet ) * ( 1.0 - gPud ); }
  float gFade = 1.0 - smoothstep( 0.012, 0.06, gPix ); vec3 gNW = normalize( gN0 + vec3( gNm.x, 0.0, gNm.y ) * 0.8 * gFade ); if ( gRainOn( gDist ) ) { vec2 rr = gRings( gp ) * 0.2 * uRain; gNW = normalize( gNW + vec3( rr.x, 0.0, rr.y ) ); }
  ma *= 1.0 - smoothstep( 420.0, 620.0, gDist ); if ( ma < 0.004 ) discard; diffuseColor = vec4( mc, ma );
`;
