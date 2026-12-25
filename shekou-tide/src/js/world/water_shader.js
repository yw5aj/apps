// GLSL for sea, lagoon and pools. The swell function exists twice (here and in water_waves.js); keep them in step so boats float on what is drawn.
import { MIRROR_GLSL } from './ground_mirror.js';
import { SWELL } from './water_waves.js';

const f = (n) => { const s = String(+n.toFixed(5)); return /[.e]/.test(s) ? s : s + '.0'; };
const SWELL_GLSL = `
float coastDamp( float d, float amp ) { float f = 0.12 + 0.2 * clamp( ( amp - 2.2 ) / 3.0, 0.0, 1.0 ); return smoothstep( 1.0, 60.0, d ) * ( 1.0 - f ) + f; }
/** height and slope of the swell at p */
vec3 swell( vec2 p, float t ) { vec3 r = vec3( 0.0 ); float a, s;
${SWELL.map((w) => `  a = dot( p, vec2( ${f(w.kx)}, ${f(w.kz)} ) ) - ${f(w.om)} * t; s = sin( a ); r += vec3( ${f(w.a)} * s, vec2( ${f(w.kx * w.a)}, ${f(w.kz * w.a)} ) * cos( a ) );`).join('\n')}
  return r; }`;

/** SKY's reflection function without the haze helpers the fog chunk already declares */
const skyOnly = (src) => src.includes('atmHaze(') ? 'uniform vec3 uZen; uniform vec3 uMid; uniform vec4 uBelt;\n' + src.slice(src.indexOf('vec3 skyRadiance(')) : src;

export const waterVert = (sea) => /* glsl */`
uniform float uTime, uAmp; varying vec3 vW; varying float vSwell;
${sea ? 'uniform vec4 uGrid; uniform sampler2D uCoast; uniform vec4 uCoastR;' : ''}
#include <common>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
${SWELL_GLSL}
void main() {
  vec3 p = ${sea ? 'vec3( position.x + uGrid.x, uGrid.z, position.z + uGrid.y )' : '( modelMatrix * vec4( position, 1.0 ) ).xyz'}; vSwell = 0.0;
  ${sea ? 'float r = length( position.xz ), fade = 1.0 - smoothstep( 260.0, 620.0, r ); if ( fade > 0.0 ) { float cd = textureLod( uCoast, ( p.xz - uCoastR.xy ) * uCoastR.zw, 0.0 ).r * 64.0; vSwell = swell( p.xz, uTime ).x * coastDamp( cd, uAmp ) * uAmp; p.y += vSwell * fade; }' : ''}
  vW = p; vec4 mvPosition = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
  #include <fog_vertex>
}`;

/** quality: 0 low, 1 medium, 2 high. kind: sea | lagoon | pool */
export const waterFrag = (kind, q, mirror, skyGlsl) => /* glsl */`
precision highp float; varying vec3 vW; varying float vSwell;
uniform float uTime, uAmp, uNight, uWet, uRain; uniform vec3 uSunDir, uSunColor; uniform sampler2D uN; uniform sampler2D uGlow; uniform vec4 uGlowR; uniform vec3 uAmb;
uniform vec3 uDeep, uShallow; uniform sampler2D uCoast; uniform vec4 uCoastR; uniform vec4 uWake[ 24 ]; uniform vec4 uWakeD[ 24 ]; uniform int uWakeN;
#include <common>
#include <fog_pars_fragment>
${skyOnly(skyGlsl)}
${mirror ? MIRROR_GLSL : ''}
${SWELL_GLSL}
vec2 nm( vec2 p ) { return texture2D( uN, p ).xy * 2.0 - 1.0; }
void main() {
  vec3 V = cameraPosition - vW; float dist = length( V ); V /= dist; vec2 p = vW.xz; float t = uTime;
  float cd = ${kind === 'pool' ? '2.0' : 'texture2D( uCoast, ( p - uCoastR.xy ) * uCoastR.zw ).r * 64.0'};
  // four layers of ripples; the small ones melt away before they can shimmer
  float px = dist / 900.0 / max( V.y, 0.04 ), calm = ${kind === 'sea' ? '( 0.36 + 0.24 * ( min( uAmp, 2.2 ) - 1.0 ) + 0.10 * smoothstep( 40.0, 64.0, cd ) )' : kind === 'lagoon' ? '0.30' : '0.24'};
  vec2 n = nm( p / 31.0 + vec2( 0.011, 0.007 ) * t ) * 0.34 * ( 1.0 - smoothstep( 1.0, 6.0, px ) );
  n += nm( p.yx / 13.0 - vec2( 0.017, 0.012 ) * t ) * 0.33 * ( 1.0 - smoothstep( 0.35, 2.4, px ) );
  ${q > 0 ? 'n += nm( p / 4.7 + vec2( -0.035, 0.041 ) * t ) * 0.42 * ( 1.0 - smoothstep( 0.12, 0.9, px ) ); n += nm( p.yx / 1.55 + vec2( 0.09, -0.06 ) * t ) * 0.26 * ( 1.0 - smoothstep( 0.03, 0.28, px ) );' : 'n *= 1.35;'}
  float gust = texture2D( uN, p / 310.0 + 0.002 * t ).b; n *= calm * ( 0.55 + 0.9 * gust ) * ( 0.8 + 0.35 * min( uAmp, 2.2 ) );
  ${kind === 'sea' ? 'vec3 sw = swell( p, t ); n -= sw.yz * coastDamp( cd, uAmp ) * uAmp * 1.9 * ( 1.0 - smoothstep( 300.0, 900.0, dist ) );' : ''}
  ${q > 0 ? 'if ( uRain > 0.02 && dist < 40.0 ) { vec2 g = p * 2.6, c = floor( g ); vec2 h = fract( sin( vec2( dot( c, vec2( 127.1, 311.7 ) ), dot( c, vec2( 269.5, 183.3 ) ) ) ) * 43758.5 ); float k = fract( t * 1.4 + h.x * 7.0 ); vec2 o = fract( g ) - 0.3 - 0.4 * h; float d = length( o ), w = d - k * 0.42; n += o / max( d, 1e-3 ) * sin( w * 55.0 ) * exp( - w * w * 500.0 ) * ( 1.0 - k ) * uRain * 0.5 * smoothstep( 40.0, 12.0, dist ); }' : ''}
  // boat wakes: a churned stern trail and two spreading arms
  float foam = 0.0;
  ${kind === 'pool' ? '' : `for ( int i = 0; i < ${q > 0 ? 24 : 10}; i ++ ) { if ( i >= uWakeN ) break; vec4 w = uWake[ i ]; vec2 d = p - w.xy; float age = w.z, rad = 1.0 + age * 1.9; float dd = dot( d, d ); if ( dd > ( rad + 5.0 ) * ( rad + 5.0 ) ) continue; float l = sqrt( dd ), s = uWakeD[ i ].z * exp( - age * 0.34 );
    float ring = exp( - pow( ( l - rad ) / ( 0.55 + age * 0.16 ), 2.0 ) ); n += d / max( l, 0.05 ) * cos( ( l - rad ) * 2.2 ) * ring * s * 0.55; float side = abs( dot( d, vec2( - uWakeD[ i ].y, uWakeD[ i ].x ) ) ); foam += s * ( exp( - side * side / ( 0.7 + age * 0.5 ) ) * exp( - dd / ( 5.0 + age * 3.0 ) ) * 0.75 + ring * 0.12 ); }`}
  vec3 N = normalize( vec3( - n.x, 1.0, - n.y ) ); float nv = max( dot( N, V ), 0.02 ); if ( dot( N, V ) < 0.0 ) N = normalize( N + V * 0.1 );
  // body: light scattered back up, greener over the shallows and through crests facing the sun
  float shallow = exp( - max( cd, 0.0 ) / ${kind === 'sea' ? '16.0' : '9.0'} ); vec3 E = uAmb + uSunColor * max( uSunDir.y, 0.0 ) * 0.30; vec3 body = mix( uDeep, uShallow, clamp( shallow + vSwell * 0.22, 0.0, 1.0 ) ) * E;
  ${kind === 'sea' ? 'body += uShallow * uSunColor * 0.10 * pow( max( dot( V, - uSunDir ), 0.0 ), 4.0 ) * max( vSwell + 0.25, 0.0 );' : ''}
  ${kind === 'pool' && q > 0 ? 'vec2 cq = p * 0.9; float ca = texture2D( uN, cq * 0.35 + t * 0.03 ).b * texture2D( uN, cq * 0.47 - t * 0.025 ).b; vec2 tl = abs( fract( p / 0.5 + n * 0.25 ) - 0.5 ); body *= ( 0.75 + 1.4 * smoothstep( 0.18, 0.42, ca ) ) * ( 1.0 - 0.16 * smoothstep( 0.455, 0.485, max( tl.x, tl.y ) ) * smoothstep( 40.0, 8.0, dist ) );' : ''}
  // reflection
  vec3 R = reflect( - V, N ); R.y = abs( R.y ) + 0.012; R = normalize( R ); vec3 refl = skyRadiance( R );
  ${mirror ? `{ vec4 m = mirrorAt( vW, vec2( N.x, N.z ) * ${kind === 'sea' ? '7.0' : '3.0'} * ( 0.35 + min( dist, 160.0 ) / 60.0 ), ${kind === 'sea' ? '1.2' : '0.4'} ); refl = mix( refl, m.rgb, m.a * ${kind === 'sea' ? '0.92' : '0.96'} ); }` : ''}
  // shore lights: march the reflected ray to lamp height and read the night light map, stretched by the ripples
  if ( uNight > 0.01 ) { vec3 L = vec3( 0.0 ); for ( int i = 0; i < ${q > 1 ? 4 : q > 0 ? 3 : 2}; i ++ ) { float h = 5.0 + 9.0 * float( i ); vec2 q = p + R.xz / max( R.y, 0.02 ) * h; if ( distance( q, p ) > 620.0 ) break; vec3 g = texture2D( uGlow, ( q - uGlowR.xy ) * uGlowR.zw ).rgb; L += g * g * g / ( 1.0 + float( i ) ); } refl += L * uNight * ${mirror ? '1.1' : '2.0'}; }
  float F = 0.02 + 0.98 * pow( 1.0 - nv, 5.0 ); F = mix( F, 0.02 + 0.98 * pow( 1.0 - max( V.y, 0.0 ), 5.0 ), 0.35 ) * ${kind === 'sea' ? '0.86' : '0.92'};
  vec3 col = mix( body, refl, clamp( F, 0.0, 1.0 ) );
  // sun glitter: distance widens the lobe instead of letting it sparkle into noise
  float rough = ${kind === 'sea' ? '0.055' : '0.030'} + smoothstep( 0.0, 5.0, px ) * 0.12; vec3 H = normalize( V + uSunDir ); float nh = max( dot( N, H ), 0.0 ), a2 = rough * rough, dn = nh * nh * ( a2 - 1.0 ) + 1.0; float D = a2 / ( 3.14159 * dn * dn ); float vh = max( dot( V, H ), 0.0 );
  col += min( uSunColor * D * ( 0.02 + 0.98 * pow( 1.0 - vh, 5.0 ) ) * 0.25 * step( 0.0, uSunDir.y ), vec3( 14.0 ) );
  // foam: lace along the walls, streaks on gusty crests, wakes
  ${kind === 'pool' ? '' : `{ vec2 fq = p / 3.1; float lace = texture2D( uN, fq + n * 0.12 + 0.012 * t ).b * 0.6 + texture2D( uN, fq * 2.7 - 0.02 * t ).b * 0.4; float surge = 0.5 + 0.5 * sin( t * 0.75 + p.x * 0.07 - p.y * 0.05 - cd * 0.9 ); float edge = ${kind === 'sea' ? 'smoothstep( 0.8 + 1.1 * surge, 0.0, cd ) * ( 0.26 + 0.18 * surge )' : 'smoothstep( 0.8, 0.0, cd ) * 0.35'}; foam += edge * min( uAmp, 3.0 );
    ${kind === 'sea' && q > 0 ? 'float gale = smoothstep( 2.2, 4.6, uAmp ); foam += smoothstep( 0.22, 0.42 + 0.5 * gale, vSwell ) * smoothstep( 1.5, 2.0, uAmp ) * ( 0.30 + 0.34 * gale ) * smoothstep( 50.0 - 42.0 * gale, 64.0 - 40.0 * gale, cd ) * smoothstep( 260.0, 60.0, dist );' : ''} foam = smoothstep( 1.0 - clamp( foam, 0.0, 1.0 ), 1.12 - 0.45 * clamp( foam, 0.0, 1.0 ), lace + 0.22 ) * clamp( foam * 1.6, 0.0, 1.0 ); col = mix( col, vec3( 0.62, 0.66, 0.66 ) * ( E * 0.8 + uNight * texture2D( uGlow, ( p - uGlowR.xy ) * uGlowR.zw ).rgb * 1.5 ), foam * 0.85 ); }`}
  gl_FragColor = vec4( max( col, 0.0 ), 1.0 );
  #include <fog_fragment>
}`;
