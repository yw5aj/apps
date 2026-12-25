// Full-screen passes. Input is a linear HDR frame; output is sRGB written straight to the canvas.
import { ATM_VEC4 } from './sky_shaders.js';
export const VERT = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const DEPTH = /* glsl */`uniform sampler2D tDepth; uniform vec4 uProj; // tan(fov/2)*aspect, tan(fov/2), near, far
uniform vec2 uFull; vec2 snap( vec2 uv ) { return ( floor( uv * uFull ) + 0.5 ) / uFull; }
float viewZ( vec2 uv ) { float d = texture2D( tDepth, uv ).x; return uProj.z * uProj.w / ( uProj.w - d * ( uProj.w - uProj.z ) ); }
vec3 viewPos( vec2 uv, float z ) { return vec3( ( uv * 2.0 - 1.0 ) * uProj.xy * z, - z ); }
vec3 normalAt( vec2 uv, vec3 p ) {
  vec2 px = 1.0 / uFull;
  vec3 r = viewPos( uv + vec2( px.x, 0.0 ), viewZ( uv + vec2( px.x, 0.0 ) ) ) - p, l = p - viewPos( uv - vec2( px.x, 0.0 ), viewZ( uv - vec2( px.x, 0.0 ) ) ), t = viewPos( uv + vec2( 0.0, px.y ), viewZ( uv + vec2( 0.0, px.y ) ) ) - p, b = p - viewPos( uv - vec2( 0.0, px.y ), viewZ( uv - vec2( 0.0, px.y ) ) );
  return normalize( cross( abs( r.z ) < abs( l.z ) ? r : l, abs( t.z ) < abs( b.z ) ? t : b ) );
}
float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }`;

export const AO = /* glsl */`varying vec2 vUv; uniform vec2 uPx; ${DEPTH}
void main() {
  vec2 uv0 = snap( vUv ); float z = viewZ( uv0 ); if ( z > 160.0 ) { gl_FragColor = vec4( 1.0, z, 0.0, 1.0 ); return; }
  vec3 p = viewPos( uv0, z ), n = normalAt( uv0, p ); float a = ign( gl_FragCoord.xy ) * 6.2832, occ = 0.0, R = 1.5 + z * 0.012, rad = clamp( R / ( z * uProj.y * 2.0 ), uPx.y * 3.0, 0.14 );
  for ( int i = 0; i < 10; i ++ ) {
    float f = ( float( i ) + 0.6 ) / 10.0; a += 2.39996; vec2 uv = uv0 + vec2( cos( a ) * uProj.y / uProj.x, sin( a ) ) * rad * f; if ( uv.y < 0.0 || uv.x < 0.0 || uv.x > 1.0 || uv.y > 1.0 ) continue;
    uv = snap( uv ); vec3 v = viewPos( uv, viewZ( uv ) ) - p; float d2 = dot( v, v ), dn = dot( v, n ) - 0.012 - z * 0.0018; occ += max( dn, 0.0 ) / ( d2 + 0.02 ) * sqrt( d2 + 0.02 ) * max( 1.0 - d2 / ( R * R ), 0.0 );
  }
  gl_FragColor = vec4( mix( pow( clamp( 1.0 - occ * 0.24, 0.0, 1.0 ), 1.35 ), 1.0, smoothstep( 90.0, 160.0, z ) ), z, 0.0, 1.0 );
}`;
export const AO_BLUR = /* glsl */`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uDir;
void main() { vec2 c = texture2D( tSrc, vUv ).xy; float s = c.x * 0.3, w = 0.3; for ( int i = -3; i <= 3; i ++ ) { if ( i == 0 ) continue; vec2 t = texture2D( tSrc, vUv + uDir * float( i ) ).xy; float k = exp( - float( i * i ) * 0.07 ) * 0.3 * max( 0.0, 1.0 - abs( t.y - c.y ) / ( 0.05 + c.y * 0.02 ) ); s += t.x * k; w += k; } gl_FragColor = vec4( s / w, c.y, 0.0, 1.0 ); }`;

// Wet ground: march the reflected ray through the depth buffer. Only level paving near street height takes part.
export const SSR = /* glsl */`varying vec2 vUv; uniform vec2 uPx; uniform sampler2D tScene, uNoise, uGlowMap; uniform mat4 uCamW, uView; uniform float uWet, uTime, uRain; uniform vec4 uAtm[ ${ATM_VEC4} ]; ${DEPTH}
void main() {
  gl_FragColor = vec4( 0.0 ); vec2 uv0 = snap( vUv ); float z = viewZ( uv0 ); if ( z > 140.0 ) return; vec3 p = viewPos( uv0, z ), n = normalAt( uv0, p ); vec3 w = ( uCamW * vec4( p, 1.0 ) ).xyz, wn = mat3( uCamW ) * n;
  if ( wn.y < 0.94 || w.y < -0.4 || w.y > 0.7 ) return; vec2 muv = ( w.xz - uAtm[ 5 ].xy ) * uAtm[ 5 ].zw; float hard = texture2D( uGlowMap, muv ).a; if ( hard < 0.1 ) return;
  float pud = texture2D( uNoise, w.xz * 0.021 ).r * 0.65 + texture2D( uNoise, w.xz * 0.083 ).g * 0.35; pud = smoothstep( 0.60 - uWet * 0.22, 0.74 - uWet * 0.18, pud );
  vec2 rip = ( texture2D( uNoise, w.xz * 0.9 + uTime * 0.31 ).ga - texture2D( uNoise, w.xz * 1.1 - uTime * 0.27 ).ag ) * ( 0.018 + 0.05 * uRain ) + ( texture2D( uNoise, w.xz * 3.1 ).rg - 0.5 ) * 0.045 * ( 1.0 - pud * 0.85 );
  vec3 N = normalize( vec3( rip.x, 1.0, rip.y ) ), vd = normalize( w - uCamW[ 3 ].xyz ), r = reflect( vd, N ); r.y = max( r.y, 0.02 ); vec3 rv = mat3( uView ) * r;
  float f = 0.045 + 0.955 * pow( 1.0 - max( dot( - vd, N ), 0.0 ), 5.0 ), t = 0.25 + ign( gl_FragCoord.xy ) * 0.35, prev = 0.0; vec2 hit = vec2( -1.0 );
  for ( int i = 0; i < 26; i ++ ) {
    vec3 q = p + rv * t; if ( q.z > -0.1 ) break; vec2 uv = q.xy / ( - q.z * uProj.xy ) * 0.5 + 0.5; if ( uv.x < 0.0 || uv.x > 1.0 || uv.y > 1.0 || uv.y < 0.0 ) break;
    float dz = - q.z - viewZ( uv ); if ( dz > 0.02 && dz < 0.6 + t * 0.35 ) { float a = prev, b = t; for ( int k = 0; k < 4; k ++ ) { float m = ( a + b ) * 0.5; q = p + rv * m; uv = q.xy / ( - q.z * uProj.xy ) * 0.5 + 0.5; if ( - q.z - viewZ( uv ) > 0.0 ) b = m; else a = m; } hit = uv; break; }
    prev = t; t *= 1.27; t += 0.05;
  }
  if ( hit.x < 0.0 ) return; vec2 e = smoothstep( vec2( 0.0 ), vec2( 0.09 ), hit ) * smoothstep( vec2( 1.0 ), vec2( 0.93 ), hit );
  float a = e.x * e.y * smoothstep( 140.0, 80.0, z ) * uWet * hard * mix( 0.42, 1.0, pud ) * clamp( f * 1.5 + 0.05, 0.0, 0.92 ); vec3 c = texture2D( tScene, hit ).rgb; c = min( c, vec3( 9.0 ) ); gl_FragColor = vec4( c * a, a );
}`;
export const SSR_BLUR = /* glsl */`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uDir; void main() { vec4 s = texture2D( tSrc, vUv ) * 0.22; float w = 0.22; for ( int i = 1; i <= 5; i ++ ) { float k = exp( - float( i * i ) * 0.10 ) * 0.2; s += ( texture2D( tSrc, vUv + uDir * float( i ) ) + texture2D( tSrc, vUv - uDir * float( i ) ) ) * k; w += 2.0 * k; } gl_FragColor = s / w; }`;

export const DOWN = /* glsl */`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; uniform vec2 uKnee; // threshold, on
vec3 tap( vec2 o ) { vec3 c = min( texture2D( tSrc, vUv + o * uPx ).rgb, vec3( 40.0 ) ); if ( uKnee.y > 0.5 ) { float l = max( c.r, max( c.g, c.b ) ), k = clamp( l - uKnee.x * 0.6, 0.0, uKnee.x * 0.8 ); c *= max( k * k / ( uKnee.x * 1.6 ), l - uKnee.x ) / max( l, 1e-4 ); c /= 1.0 + 0.12 * l; } return c; }
void main() { vec3 a = tap( vec2( 0.0 ) ) * 4.0; a += tap( vec2( -1.0, -1.0 ) ) + tap( vec2( 1.0, -1.0 ) ) + tap( vec2( -1.0, 1.0 ) ) + tap( vec2( 1.0, 1.0 ) ); gl_FragColor = vec4( a / 8.0, 1.0 ); }`;
export const UP = /* glsl */`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; uniform float uGain; void main() { vec2 h = uPx; vec3 s = texture2D( tSrc, vUv + vec2( - h.x * 2.0, 0.0 ) ).rgb + texture2D( tSrc, vUv + vec2( h.x * 2.0, 0.0 ) ).rgb + texture2D( tSrc, vUv + vec2( 0.0, h.y * 2.0 ) ).rgb + texture2D( tSrc, vUv - vec2( 0.0, h.y * 2.0 ) ).rgb; s += 2.0 * ( texture2D( tSrc, vUv + vec2( - h.x, h.y ) ).rgb + texture2D( tSrc, vUv + h ).rgb + texture2D( tSrc, vUv + vec2( h.x, - h.y ) ).rgb + texture2D( tSrc, vUv - h ).rgb ); gl_FragColor = vec4( s / 12.0 * uGain, 1.0 ); }`;
export const SHAFT = /* glsl */`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uSun; void main() { vec2 d = ( uSun - vUv ) / 22.0 * 0.85, uv = vUv + d * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ); vec3 s = vec3( 0.0 ); float w = 1.0, t = 0.0; for ( int i = 0; i < 22; i ++ ) { s += min( texture2D( tSrc, uv ).rgb, vec3( 3.0 ) ) * w; t += w; w *= 0.95; uv += d; } gl_FragColor = vec4( s / t, 1.0 ); }`;

const GRADE = /* glsl */`uniform float uExposure, uSat, uContrast; uniform vec3 uLift, uGain;
vec3 curve( vec3 x ) { const float m = 0.22, a = 1.0, l0 = 0.4, c = 1.18; float L = ( 1.0 - m ) * l0 / a, S0 = m + L, C2 = a / ( 1.0 - S0 ); vec3 w0 = 1.0 - smoothstep( 0.0, m, x ), w2 = step( S0, x ), w1 = 1.0 - w0 - w2; return m * pow( x / m, vec3( c ) ) * w0 + x * w1 + ( 1.0 - ( 1.0 - S0 ) * exp( - C2 * ( x - S0 ) ) ) * w2; }
vec3 grade( vec3 c ) {
  c = max( c * uExposure, 0.0 ); float p = max( c.r, max( c.g, c.b ) ); vec3 hue = c * ( curve( vec3( p ) ).x / max( p, 1e-5 ) ); c = mix( hue, curve( c ), 0.72 );   // keeps neon coloured, lets the hottest core go white
  c = c * uGain + uLift * ( 1.0 - c ); float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); c = mix( vec3( l ), c, uSat ); c = max( c, 0.0 ); c = mix( c, pow( c / 0.18, vec3( uContrast ) ) * 0.18, 0.999 ); c = clamp( c, 0.0, 1.0 );
  return mix( 12.92 * c, 1.055 * pow( max( c, 1e-6 ), vec3( 1.0 / 2.4 ) ) - 0.055, step( 0.0031308, c ) );
}`;
const FINISH = /* glsl */`uniform vec4 uFx, uFx2; uniform float uSeed; // speed, damage, fade, flash | letterbox, vignette, grain, sharpen
float gr( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
vec3 finish( vec3 c, vec2 uv, vec2 frag ) {
  vec2 v = ( uv - 0.5 ) * vec2( 1.12, 1.0 ); float r = dot( v, v ); c *= 1.0 - uFx2.y * smoothstep( 0.12, 0.72, r ); float l = dot( c, vec3( 0.299, 0.587, 0.114 ) );
  c = mix( c, vec3( l ) * vec3( 1.10, 0.90, 0.84 ), uFx.y * 0.30 ); c = mix( c, vec3( 0.42, 0.07, 0.05 ), uFx.y * smoothstep( 0.10, 0.62, r ) * 0.55 );
  c += ( gr( frag + uSeed * 61.7 ) - 0.5 ) * uFx2.z * ( 1.0 - 0.55 * l ); c = mix( c, vec3( 1.0 ), uFx.w ); c *= 1.0 - uFx.z; c *= step( uFx2.x, uv.y ) * step( uv.y, 1.0 - uFx2.x ); return c;
}`;
/** HDR → display. FINAL: also the last pass (low tier) with a two-tap edge filter; otherwise writes luma into alpha for FXAA. */
export const COMPOSITE = /* glsl */`varying vec2 vUv; uniform sampler2D tScene, tBloom, tAO, tSSR, tShaft; uniform vec2 uPx; uniform vec4 uMix; uniform vec3 uShaftC; ${GRADE}
#ifdef FINAL
${FINISH}
vec3 sq( vec3 c ) { return c / ( 1.0 + max( c.r, max( c.g, c.b ) ) ); }
#else
float gr( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
#endif
void main() {
  vec3 c = texture2D( tScene, vUv ).rgb;
  #ifdef FINAL
  { const vec3 K = vec3( 0.3, 0.6, 0.1 ); float a = dot( sq( texture2D( tScene, vUv + uPx * vec2( -1.0, 1.0 ) ).rgb ), K ), b = dot( sq( texture2D( tScene, vUv + uPx ).rgb ), K ), e = dot( sq( texture2D( tScene, vUv - uPx ).rgb ), K ), f = dot( sq( texture2D( tScene, vUv + uPx * vec2( 1.0, -1.0 ) ).rgb ), K ), m = dot( sq( c ), K );
    float lo = min( m, min( min( a, b ), min( e, f ) ) ), hi = max( m, max( max( a, b ), max( e, f ) ) );
    if ( hi - lo > max( 0.025, hi * 0.12 ) ) { vec2 d = vec2( - ( ( a + b ) - ( e + f ) ), ( a + e ) - ( b + f ) ); float q = max( ( a + b + e + f ) * 0.03, 0.008 ); d = clamp( d / ( min( abs( d.x ), abs( d.y ) ) + q ), -4.0, 4.0 ) * uPx; vec3 s = ( sq( texture2D( tScene, vUv - d * 0.22 ).rgb ) + sq( texture2D( tScene, vUv + d * 0.22 ).rgb ) ) * 0.5; c = s / max( 1.0 - max( s.r, max( s.g, s.b ) ), 0.02 ); } }
  #endif
  #ifdef USE_SSR
  { vec4 r = texture2D( tSSR, vUv ); c = c * ( 1.0 - r.a ) + r.rgb; }
  #endif
  #ifdef USE_AO
  { float o = texture2D( tAO, vUv ).x, l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); c *= mix( mix( o, 1.0, smoothstep( 0.35, 1.4, l ) ), 1.0, 1.0 - uMix.y ); }
  #endif
  #ifdef USE_BLOOM
  c += texture2D( tBloom, vUv ).rgb * uMix.x;
  #endif
  #ifdef USE_SHAFT
  c += texture2D( tShaft, vUv ).rgb * uShaftC;
  #endif
  c = grade( c );
  #ifdef FINAL
  gl_FragColor = vec4( finish( c, vUv, gl_FragCoord.xy ), 1.0 );
  #else
  gl_FragColor = vec4( c + ( gr( gl_FragCoord.xy ) - 0.5 ) / 255.0, dot( c, vec3( 0.299, 0.587, 0.114 ) ) );
  #endif
}`;
/** FXAA (quality path, 6 search steps), upscaling sharpen, speed blur and finishing. */
export const FINAL = /* glsl */`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; ${FINISH}
vec4 T( vec2 u ) { return texture2D( tSrc, u ); }
vec3 fxaa( vec2 uv ) {
  vec4 M = T( uv ); float m = M.a, n = T( uv + vec2( 0.0, uPx.y ) ).a, s = T( uv - vec2( 0.0, uPx.y ) ).a, e = T( uv + vec2( uPx.x, 0.0 ) ).a, w = T( uv - vec2( uPx.x, 0.0 ) ).a; float hi = max( m, max( max( n, s ), max( e, w ) ) ), lo = min( m, min( min( n, s ), min( e, w ) ) ), rg = hi - lo;
  if ( rg < max( 0.035, hi * 0.11 ) ) { vec3 b = ( T( uv + vec2( 0.0, uPx.y ) ).rgb + T( uv - vec2( 0.0, uPx.y ) ).rgb + T( uv + vec2( uPx.x, 0.0 ) ).rgb + T( uv - vec2( uPx.x, 0.0 ) ).rgb ) * 0.25; return clamp( M.rgb + ( M.rgb - b ) * uFx2.w, 0.0, 1.0 ); }
  float nw = T( uv + vec2( - uPx.x, uPx.y ) ).a, ne = T( uv + uPx ).a, sw = T( uv - uPx ).a, se = T( uv + vec2( uPx.x, - uPx.y ) ).a;
  bool hz = abs( nw + sw - 2.0 * w ) + 2.0 * abs( n + s - 2.0 * m ) + abs( ne + se - 2.0 * e ) >= abs( nw + ne - 2.0 * n ) + 2.0 * abs( w + e - 2.0 * m ) + abs( sw + se - 2.0 * s );
  float l1 = hz ? s : w, l2 = hz ? n : e, g1 = abs( l1 - m ), g2 = abs( l2 - m ), st = hz ? uPx.y : uPx.x, la; if ( g1 >= g2 ) { st = - st; la = 0.5 * ( l1 + m ); } else la = 0.5 * ( l2 + m ); float gs = 0.25 * max( g1, g2 );
  vec2 cu = uv; if ( hz ) cu.y += st * 0.5; else cu.x += st * 0.5; vec2 off = hz ? vec2( uPx.x, 0.0 ) : vec2( 0.0, uPx.y ), u1 = cu - off, u2 = cu + off; float e1 = T( u1 ).a - la, e2 = T( u2 ).a - la; bool r1 = abs( e1 ) >= gs, r2 = abs( e2 ) >= gs;
  for ( int i = 0; i < 6 && ! ( r1 && r2 ); i ++ ) { float k = i < 2 ? 1.0 : i < 4 ? 2.0 : 5.0; if ( ! r1 ) { u1 -= off * k; e1 = T( u1 ).a - la; r1 = abs( e1 ) >= gs; } if ( ! r2 ) { u2 += off * k; e2 = T( u2 ).a - la; r2 = abs( e2 ) >= gs; } }
  float d1 = hz ? uv.x - u1.x : uv.y - u1.y, d2 = hz ? u2.x - uv.x : u2.y - uv.y, dm = min( d1, d2 ), po = ( ( d1 < d2 ? e1 : e2 ) < 0.0 ) != ( m < la ) ? 0.5 - dm / ( d1 + d2 ) : 0.0;
  float av = ( 2.0 * ( n + s + e + w ) + nw + ne + sw + se ) / 12.0, sb = smoothstep( 0.0, 1.0, clamp( abs( av - m ) / rg, 0.0, 1.0 ) ); po = max( po, sb * sb * 0.6 ); if ( hz ) uv.y += po * st; else uv.x += po * st; return T( uv ).rgb;
}
void main() {
  vec3 c = fxaa( vUv ); vec2 d = vUv - vec2( 0.5, 0.46 ); float r = length( d ), k = uFx.x * smoothstep( 0.24, 0.75, r );
  if ( k > 0.004 ) { vec2 s = d * k * 0.055; float j = gr( gl_FragCoord.xy ); vec3 a = c; for ( int i = 1; i < 6; i ++ ) a += T( vUv - s * ( float( i ) - 0.5 + j ) / 5.0 ).rgb; c = a / 6.0; }
  if ( uFx.y > 0.01 ) { vec2 o = d * 0.010 * uFx.y; c.r = mix( c.r, T( vUv + o ).r, 0.8 ); c.b = mix( c.b, T( vUv - o ).b, 0.8 ); }
  gl_FragColor = vec4( finish( c, vUv, gl_FragCoord.xy ), 1.0 );
}`;
