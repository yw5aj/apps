// GLSL shared by the whole world. patchChunks() teaches every built-in three material (and every ShaderMaterial that uses the fog chunks) four things:
//  - haze whose colour depends on where the sun is, thinning with height, identical to the sky at the horizon so distance dissolves without a seam
//  - a ground-projected night light map: lamp pools and shopfront glow fall on roads, walls, cars and people for one texture fetch and no extra lights
//  - one headlight cone for the player's car
//  - a second, far shadow cascade that shares the key light
// All of it is driven by ONE Float32Array which three passes by reference into every material, so per-frame cost is nil.
import * as THREE from 'three';

export const ATM_VEC4 = 11;
//  0 haze away from sun.rgb, density | 1 haze at sun.rgb, height scale | 2 sun dir.xyz, mie strength | 3 mie colour.rgb, enabled
//  4 street fill.rgb, lamp gain       | 5 light map rect x0,z0,1/w,1/d  | 6 headlight pos.xyz, intensity | 7 headlight dir.xyz, wet | 8 far shadow on, near-cascade fade, -, -
//  9 what the camera follows.xyz, see-through radius (0 = off) | 10 camera.xyz, -     materials with `defines.SEE_THROUGH` dissolve where they stand between the two
export const ATM_GLSL = /* glsl */`
vec3 atmHaze( vec3 d ) {
  vec2 h = d.xz / max( length( d.xz ), 1e-4 ), s = uAtm[ 2 ].xz / max( length( uAtm[ 2 ].xz ), 1e-4 );
  float c = 0.5 + 0.5 * dot( h, s ), m = max( dot( d, uAtm[ 2 ].xyz ), 0.0 );
  vec3 col = mix( uAtm[ 0 ].rgb, uAtm[ 1 ].rgb, c * c * c * ( 0.35 + 0.65 * c ) );
  float m4 = m * m * m * m, m16 = m4 * m4 * m4 * m4;
  return col + uAtm[ 3 ].rgb * uAtm[ 2 ].w * ( 0.16 * m4 * m4 + 0.30 * m16 * m16 );
}
float atmFog( float dist, float y0, float y1 ) {
  float H = max( uAtm[ 1 ].w, 1.0 ), a = exp( - max( y0, 0.0 ) / H ), b = exp( - max( y1, 0.0 ) / H );
  return 1.0 - exp( - uAtm[ 0 ].w * max( dist - 25.0, 0.0 ) * 0.5 * ( a + b ) );
}`;

let atm = null, glow = null;
export function patchChunks(atmData, glowTex) {
  if (atm) { atm.value = atmData; glow.value = glowTex; return { uAtm: atm, uGlowMap: glow }; }
  atm = { value: atmData }; glow = { value: glowTex };
  const C = THREE.ShaderChunk;
  const decl = `uniform vec4 uAtm[ ${ATM_VEC4} ];`;
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth;\n varying vec3 vFogRay;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z;\n vFogRay = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;\n#endif';
  C.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogRay; ${decl} uniform sampler2D uGlowMap;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear; uniform float fogFar;
  #endif
  ${ATM_GLSL}
  #ifdef SEE_THROUGH
  // Awnings, parasols, crowns, trunks: a dithered hole along the sight line and a small bubble round the lens. 1 = fully dissolved.
  float seeThrough( vec3 p, float solid ) {
    vec3 a = uAtm[ 9 ].xyz - uAtm[ 10 ].xyz, q = p - uAtm[ 10 ].xyz; float t = dot( q, a ) / max( dot( a, a ), 1e-3 ), u = clamp( t, 0.0, 1.0 );
    float r = uAtm[ 9 ].w * mix( 1.9 - 0.9 * solid, 0.85, u ), k = smoothstep( r, r * 0.62, length( q - a * u ) * ( 1.0 + solid * 2.6 ) ) * smoothstep( 0.93, 0.78, t ); return k * 1.02;
  }
  #endif
#endif`;
  C.fog_fragment = `#ifdef USE_FOG
  #ifdef SEE_THROUGH
    #ifdef SEE_SLOPES   // landmarks: awnings and parasols dissolve; upright walls and flat decks only where they really cover the player
      float seeN = abs( ( vec4( normal, 0.0 ) * viewMatrix ).y ), seeW = max( smoothstep( 0.95, 0.985, seeN ), ( 1.0 - smoothstep( 0.15, 0.3, seeN ) ) * ( 1.0 - SEE_CLOTH ) ), seeOn = 1.0 - smoothstep( 0.3, 0.55, seeN ) * step( cameraPosition.y + vFogRay.y, uAtm[ 9 ].y + 0.35 );   // a lawn or deck no higher than the player's head hides nothing
    #else
      const float seeW = 0.0, seeOn = 1.0;
    #endif
    if ( uAtm[ 9 ].w > 0.0 && dot( vFogRay, vFogRay ) < 220.0 && seeOn * seeThrough( cameraPosition + vFogRay, seeW ) > fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) ) discard;
  #endif
  if ( uAtm[ 3 ].w > 0.5 ) {
    float fogDist = length( vFogRay );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, atmHaze( vFogRay / max( fogDist, 1e-3 ) ), atmFog( fogDist, cameraPosition.y, cameraPosition.y + vFogRay.y ) );
  } else {
    #ifdef FOG_EXP2
      gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth ) );
    #else
      gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, smoothstep( fogNear, fogFar, vFogDepth ) );
    #endif
  }
#endif`;

  const dirBlock = '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )';
  if (!C.lights_fragment_begin.includes(dirBlock)) console.warn('[sky] three light chunk changed; far shadows disabled');
  C.lights_fragment_begin = C.lights_fragment_begin.replace(dirBlock, `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2 && defined( RE_Direct )
  getDirectionalLightInfo( directionalLights[ 0 ], directLight );
  if ( receiveShadow ) {
    vec2 sq = abs( vDirectionalShadowCoord[ 0 ].xy * 2.0 - 1.0 ); float farMix = smoothstep( 0.86, 0.97, max( sq.x, sq.y ) ), sh = 1.0;
    if ( farMix < 1.0 ) sh = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
    if ( farMix > 0.0 ) sh = mix( sh, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ), farMix );
    directLight.color *= sh;
  }
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`) + `
#if defined( USE_FOG ) && defined( RE_IndirectDiffuse )
vec3 cityRefl = vec3( 0.0 );
if ( uAtm[ 3 ].w > 0.5 && uAtm[ 4 ].w > 0.001 ) {
  vec3 cityN = normalize( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz ), cityP = cameraPosition + vFogRay;
  float cityY = max( cityP.y, 0.0 );
  vec3 lamp = texture2D( uGlowMap, ( cityP.xz + cityN.xz * 2.5 - uAtm[ 5 ].xy ) * uAtm[ 5 ].zw ).rgb;
  irradiance += uAtm[ 4 ].rgb * exp( - cityY * 0.05 ) * ( 0.75 - 0.25 * cityN.y );
  vec3 lampE = lamp * lamp * uAtm[ 4 ].w * exp( - max( cityY - 3.0, 0.0 ) * 0.17 ) * ( cityN.y > 0.0 ? 0.5 + 0.5 * cityN.y : 0.5 + 0.38 * cityN.y );
  irradiance += lampE / ( 1.0 + 0.26 * max( lampE.r, max( lampE.g, lampE.b ) ) * max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) );   // white hulls, tables and shirts roll off instead of burning out
  // mirror image of the lamps: where the reflected ray climbs to lamp height, read the light map again; grazing angles stretch it into streaks
  vec3 cityR = reflect( normalize( vFogRay ), cityN );
  if ( cityR.y > 0.015 ) {
    vec2 rd = cityR.xz * ( max( 7.0 - cityY, 1.0 ) / cityR.y ); float rl = length( rd );
    vec3 lr = texture2D( uGlowMap, ( cityP.xz + rd - uAtm[ 5 ].xy ) * uAtm[ 5 ].zw ).rgb;
    cityRefl = lr * lr * lr * uAtm[ 4 ].w * 0.55 * exp( - rl * 0.012 ) * exp( - max( cityY - 6.0, 0.0 ) * 0.2 );
  }
}
#endif
#if defined( USE_FOG ) && defined( RE_Direct )
if ( uAtm[ 6 ].w > 0.0 ) {
  vec3 hl = uAtm[ 6 ].xyz - ( cameraPosition + vFogRay ); float hd = length( hl ); hl /= max( hd, 0.01 );
  float hc = dot( - hl, uAtm[ 7 ].xyz );
  if ( hc > 0.55 && hd < 90.0 ) {
    float beam = smoothstep( 0.72, 0.97, hc ) * 0.8 + 0.2 * smoothstep( 0.55, 0.9, hc ); beam *= 1.0 - 0.8 * smoothstep( 0.0, 0.09, - hl.y );   // dipped beam: little light above the lamps
    directLight.color = vec3( 1.0, 0.95, 0.84 ) * uAtm[ 6 ].w * beam / ( 1.0 + hd * hd * 0.0022 ) * smoothstep( 90.0, 60.0, hd ) * smoothstep( 0.2, 1.4, hd );
    hl.y += 0.5 * clamp( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).y, 0.0, 1.0 ) * min( 1.0, 8.0 / hd + 0.35 );   // roads catch more light than a true grazing beam would give them
    directLight.direction = normalize( ( viewMatrix * vec4( hl, 0.0 ) ).xyz ); directLight.visible = true;
    RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  }
}
#endif`;
  C.lights_fragment_maps += `
#if defined( USE_FOG ) && defined( RE_IndirectDiffuse ) && defined( RE_IndirectSpecular ) && defined( STANDARD )
  { float gloss = 1.0 - material.roughness; radiance += cityRefl * gloss * gloss * 2.2; }
#endif`;

  // A plain object around a Float32Array survives UniformsUtils.clone by reference; the texture answers clone() with itself.
  glowTex.clone = () => glowTex;
  THREE.UniformsLib.fog.uAtm = atm; THREE.UniformsLib.fog.uGlowMap = glow;
  for (const k in THREE.ShaderLib) { const u = THREE.ShaderLib[k].uniforms; if (u && u.fogColor) { u.uAtm = { value: atmData }; u.uGlowMap = { value: glowTex }; } }
  return { uAtm: atm, uGlowMap: glow };
}

export const SKY_VERT = /* glsl */`
varying vec3 vDir;
void main() { vDir = position; vec4 p = projectionMatrix * vec4( mat3( modelViewMatrix ) * position, 1.0 ); gl_Position = p.xyww; }`;

// skyRadiance(dir) is also published as ctx.sky.glsl.sky for the water's reflections (needs uAtm, uZen, uMid, uBelt).
export const SKY_FN = /* glsl */`
uniform vec4 uAtm[ ${ATM_VEC4} ]; uniform vec3 uZen; uniform vec3 uMid; uniform vec4 uBelt;
${ATM_GLSL}
vec3 skyRadiance( vec3 d ) {
  float y = max( d.y, 0.0 );
  vec3 col = mix( uZen, uMid, exp( - y * 2.7 ) );
  vec2 s = uAtm[ 2 ].xz / max( length( uAtm[ 2 ].xz ), 1e-4 ); float away = 0.5 - 0.5 * dot( d.xz / max( length( d.xz ), 1e-4 ), s );
  // belt of Venus: a rose band above the blue-grey shadow of the earth, opposite the sun
  float b = exp( - pow( ( y - 0.17 ) / 0.085, 2.0 ) ); col += uBelt.rgb * b * away * uBelt.w;
  vec3 hz = atmHaze( d ); float towards = 1.0 - away;
  col = mix( col, hz, exp( - y * mix( 9.5, mix( 9.0, 5.2, smoothstep( -0.09, 0.06, uAtm[ 2 ].y ) ), towards * towards ) ) );
  return col;
}`;

export const SKY_FRAG = /* glsl */`
precision highp float; varying vec3 vDir;
${SKY_FN}
uniform sampler2D uNoise; uniform vec3 uClS, uClA, uClD, uSunC, uGround; uniform vec3 uMoonDir; uniform vec4 uCloud; // cover, overcast, wind phase, detail
uniform vec4 uBody; // sun disc gain, moon gain, stars, env mode
uniform float uTime;
float h13( vec3 p ) { p = fract( p * 0.1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
vec3 stars( vec3 d ) {
  vec3 a = abs( d ), col = vec3( 0.0 ); vec3 q = a.x > a.y && a.x > a.z ? vec3( d.yz / a.x, sign( d.x ) ) : a.y > a.z ? vec3( d.xz / a.y, 2.0 * sign( d.y ) ) : vec3( d.xy / a.z, 3.0 * sign( d.z ) );
  for ( int i = 0; i < 2; i ++ ) {
    float s = i == 0 ? 46.0 : 104.0; vec2 g = q.xy * s, id = floor( g ), f = fract( g ) - 0.5; vec3 k = vec3( id, q.z * 7.0 + float( i ) * 13.0 );
    float r = h13( k ); if ( r < ( i == 0 ? 0.955 : 0.94 ) ) continue; vec2 o = ( vec2( h13( k + 3.7 ), h13( k + 9.1 ) ) - 0.5 ) * 0.7;
    float mag = pow( h13( k + 21.3 ), 5.0 ) * ( i == 0 ? 1.0 : 0.4 ) + 0.07, px = max( fwidth( g.x ) + fwidth( g.y ), 1e-4 ) * 0.75, w = clamp( px, 0.03, 0.25 );
    float tw = 0.72 + 0.28 * sin( uTime * ( 1.5 + 5.0 * h13( k + 5.5 ) ) + r * 90.0 ), dd = length( f - o );
    col += mix( vec3( 0.65, 0.78, 1.0 ), vec3( 1.0, 0.85, 0.66 ), h13( k + 1.9 ) ) * mag * tw * smoothstep( w, w * 0.15, dd ) * 1.0;
  }
  return col;
}
void main() {
  vec3 d = normalize( vDir ); bool env = uBody.w > 0.5; vec3 sunDir = uAtm[ 2 ].xyz;
  vec3 col = skyRadiance( d ); float m = dot( d, sunDir ), mm = dot( d, uMoonDir );
  float horizon = smoothstep( -0.012, 0.03, d.y );
  // moon: broad halo, then a disc with maria and a soft terminator
  float moonA = 0.0;
  if ( uBody.y > 0.001 && mm > 0.8 ) {
    col += vec3( 0.32, 0.42, 0.7 ) * uBody.y * ( 0.05 * pow( mm, 60.0 ) + 0.16 * pow( mm, 900.0 ) );
    if ( ! env && mm > 0.9994 ) {
      vec3 u = normalize( cross( uMoonDir, vec3( 0.0, 1.0, 0.0 ) ) ), v = cross( u, uMoonDir ); vec2 q = vec2( dot( d, u ), dot( d, v ) ) / 0.0235; float r2 = dot( q, q );
      moonA = smoothstep( 1.0, 0.93, r2 );
      float z = sqrt( max( 1.0 - r2, 0.0 ) ), lit = smoothstep( -0.12, 0.35, dot( vec3( q, z ), normalize( vec3( -0.45, 0.25, 0.85 ) ) ) );
      #define MB( x, y, s ) exp( - dot( mq - vec2( x, y ), mq - vec2( x, y ) ) / ( s * s ) )
      vec2 mq = q + ( texture2D( uNoise, q * 0.16 + 0.2 ).rg - 0.5 ) * 0.3;
      float maria = clamp( MB( -0.30, 0.46, 0.30 ) + MB( 0.22, 0.40, 0.21 ) + MB( 0.40, 0.12, 0.24 ) + MB( -0.62, 0.12, 0.27 ) + MB( -0.45, -0.20, 0.22 ) + 0.8 * MB( 0.60, -0.10, 0.16 ) + 0.7 * MB( -0.12, -0.30, 0.18 ), 0.0, 1.0 );
      float grain = texture2D( uNoise, q * 0.31 + 0.7 ).a, tycho = MB( -0.10, -0.68, 0.10 );
      vec3 mc = mix( vec3( 0.98, 0.93, 0.82 ), vec3( 0.46, 0.49, 0.56 ), maria ) * ( 0.8 + 0.34 * grain ) + 0.16 * tycho;
      col = mix( col, col * 0.7 + mc * lit * ( 0.5 + 0.5 * z ) * 0.74 * uBody.y, moonA * horizon );
    }
  }
  if ( ! env && uBody.z > 0.001 && d.y > 0.0 && moonA < 0.5 ) col += stars( d ) * uBody.z * smoothstep( 0.03, 0.35, d.y );
  // sun: aureole and disc, flattened a little near the horizon
  float disc = 0.0;
  if ( uBody.x > 0.0 ) {
    vec3 e = d - sunDir; e.y *= 1.0 + 0.16 * smoothstep( 0.15, 0.0, sunDir.y ); float r = length( e ) / 0.0165;
    disc = smoothstep( 1.0, 0.88, r );
    float mp = max( m, 0.0 ); col += uSunC * uBody.x * ( 0.010 * pow( mp, 24.0 ) + 0.028 * pow( mp, 220.0 ) + 0.10 * pow( mp, 2600.0 ) );
    if ( ! env ) col += uSunC * disc * uBody.x * horizon * ( 0.75 + 0.25 * sqrt( max( 1.0 - r * r, 0.0 ) ) );
  }
  if ( d.y > 0.004 ) {
    float cover = uCloud.x, oc = uCloud.y, t = uCloud.z; vec2 p = d.xz / ( d.y + 0.11 );
    float fade = smoothstep( 0.012, 0.17, d.y ), toSun = max( m, 0.0 ), near = pow( 0.5 + 0.5 * m, 2.5 );
    vec2 sd = normalize( sunDir.xz + 1e-4 ); vec3 lit = mix( uClA, uClS, near );
    // high thin cirrus, combed by the wind
    vec2 cp = mat2( 0.83, -0.55, 0.55, 0.83 ) * p; float ci = texture2D( uNoise, cp * vec2( 0.06, 0.02 ) + t * 0.35 ).b * 0.62 + texture2D( uNoise, cp * vec2( 0.11, 0.032 ) + t * 0.5 ).b * 0.38;
    ci = smoothstep( 0.44 - 0.10 * cover, 0.88, ci ) * 0.8 * fade * ( 1.0 - oc );
    col = mix( col, lit * 1.05 + uSunC * uBody.x * 0.006 * pow( toSun, 10.0 ), ci );
    // main deck: two octave groups and a lighting tap towards the sun
    vec2 w = p * 0.088 + vec2( t, t * 0.36 ); float n = texture2D( uNoise, w ).r, n1 = texture2D( uNoise, w * 2.9 + 0.37 ).g, n2 = texture2D( uNoise, w * 8.3 - t * 0.6 ).a;
    float dn = n * 0.56 + n1 * 0.30 + n2 * 0.14, thr = mix( 0.615, 0.27, cover ), a = smoothstep( thr, thr + mix( 0.12, 0.30, cover ), dn );
    float s1 = texture2D( uNoise, w + sd * 0.03 ).r * 0.66 + texture2D( uNoise, w * 2.9 + 0.37 + sd * 0.05 ).g * 0.34;
    float relief = clamp( 0.5 + ( dn - s1 ) * 3.6 + ( thr + 0.16 - dn ) * 0.9, 0.0, 1.0 );
    vec3 cc = mix( uClD, lit * 1.12, relief * mix( 1.0, 0.7, oc ) ); cc = mix( cc, uClD * 0.75 + lit * 0.25, oc * 0.45 * smoothstep( 0.35, 0.75, n1 * 0.5 + n * 0.5 ) );
    cc += uSunC * uBody.x * ( 1.0 - oc ) * ( 0.018 * pow( toSun, 14.0 ) + 0.05 * pow( toSun, 180.0 ) ) * ( 1.0 - a * 0.85 );   // silver lining
    a *= fade; col = mix( col, mix( atmHaze( d ), cc, smoothstep( 0.0, 0.34, d.y ) * 0.75 + 0.25 ), a * mix( 0.9, 0.96, oc ) );
    if ( oc > 0.0 ) col = mix( col, mix( uClD, uClA, 0.35 + 0.65 * smoothstep( 0.3, 0.7, dn ) ), oc * 0.72 * fade );
  }
  if ( env ) col = mix( uGround, col, smoothstep( -0.05, 0.02, d.y ) );
  gl_FragColor = vec4( min( max( col, 0.0 ), vec3( 60.0 ) ), 1.0 );
}`;
