// Ground surface library, painted once on the GPU at boot: two tileable texture arrays (12 surfaces).
//   A: sqrt(albedo) rgb + height     B: normal.xy, roughness, cavity      — square-root coding keeps dark asphalt free of banding.
import * as THREE from 'three';

export const LAYERS = 12;
const FRAG = /* glsl */`
precision highp float; precision highp int; uniform int uLayer; uniform int uPass; uniform float uTexel; varying vec2 vUv;
uint hu( uvec2 p ) { p = p * uvec2( 1597334677u, 3812015801u ); uint h = ( p.x ^ p.y ) * 1597334677u; h ^= h >> 15; h *= 2246822519u; return h ^ ( h >> 13 ); }
float h1( ivec2 c, int per, int s ) { c = ( c % per + per ) % per; return float( hu( uvec2( c + ivec2( s * 131 + 7, s * 57 + 3 ) ) ) >> 8 ) / 16777215.0; }
float vn( vec2 u, float f, int s ) { u *= f; ivec2 i = ivec2( floor( u ) ); vec2 t = fract( u ); t = t * t * t * ( t * ( t * 6.0 - 15.0 ) + 10.0 ); int p = int( f );
  return mix( mix( h1( i, p, s ), h1( i + ivec2( 1, 0 ), p, s ), t.x ), mix( h1( i + ivec2( 0, 1 ), p, s ), h1( i + ivec2( 1, 1 ), p, s ), t.x ), t.y ); }
float fbm( vec2 u, float f, int o, int s ) { float a = 0.5, r = 0.0, n = 0.0; for ( int i = 0; i < o; i ++ ) { r += a * vn( u, f, s + i ); n += a; a *= 0.55; f *= 2.0; } return r / n; }
// cellular: x = distance to nearest, y = second - first, z = random of the cell
vec3 cell( vec2 u, float f, int s ) { u *= f; ivec2 i = ivec2( floor( u ) ); vec2 t = fract( u ); float a = 9.0, b = 9.0, id = 0.0; int p = int( f );
  for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { ivec2 c = i + ivec2( x, y ); vec2 o = vec2( float( x ), float( y ) ) + vec2( h1( c, p, s ), h1( c, p, s + 9 ) ) - t; float d = dot( o, o ); if ( d < a ) { b = a; a = d; id = h1( c, p, s + 5 ); } else if ( d < b ) b = d; }
  a = sqrt( a ); return vec3( a, sqrt( b ) - a, id ); }
// running-bond tiles: xy = position inside the tile 0..1, z = joint mask 0..1 (1 on the tile), w = random
vec4 bond( vec2 u, vec2 n, float shift, vec2 joint, int s ) { vec2 q = u * n; float r = floor( q.y ); q.x += mod( r, 2.0 ) * shift; vec2 c = floor( q ), f = fract( q ); c.x = mod( c.x, n.x );
  vec2 e = min( f, 1.0 - f ); float m = smoothstep( joint.x * 0.4, joint.x, e.x ) * smoothstep( joint.y * 0.4, joint.y, e.y ); return vec4( f, m, h1( ivec2( c ), 4096, s ) ); }
void surf( vec2 u, out vec3 c, out float h, out float r ) {
  float n = fbm( u, 8.0, 5, 3 ), fine = vn( u, 256.0, 40 );
  if ( uLayer == 0 ) {                                             // asphalt: bitumen with exposed stone, 2.4 m
    vec3 a = cell( u, 150.0, 1 ), b = cell( u, 74.0, 2 ); float st = smoothstep( 0.62, 0.30, a.x ), big = smoothstep( 0.52, 0.30, b.x ) * step( 0.45, b.z );
    float tone = mix( a.z, b.z, big ); h = 0.35 * st + 0.45 * big + 0.12 * fine + 0.25 * n;
    c = vec3( 0.036, 0.037, 0.039 ); c = mix( c, mix( vec3( 0.075, 0.077, 0.080 ), vec3( 0.150, 0.146, 0.138 ), tone * tone ), max( st * 0.62, big * 0.8 ) ); c *= 0.82 + 0.36 * n; r = 0.93 - 0.14 * max( st, big );
  } else if ( uLayer == 1 ) {                                      // pavement: 600×300 through-colour concrete pavers, 2.4 m
    vec4 b = bond( u, vec2( 4.0, 8.0 ), 0.5, vec2( 0.012, 0.024 ), 11 ); float g = cell( u, 190.0, 4 ).z; h = b.z * ( 0.75 + 0.05 * b.w ) + 0.08 * g + 0.08 * n;
    vec3 k = b.w < 0.13 ? vec3( 0.285, 0.275, 0.262 ) : mix( vec3( 0.330, 0.322, 0.305 ), vec3( 0.405, 0.392, 0.365 ), b.w ); c = k * ( 0.86 + 0.22 * g ) * ( 0.80 + 0.4 * n ); c = mix( vec3( 0.105, 0.098, 0.086 ), c, b.z ); r = 0.84;
  } else if ( uLayer == 2 ) {                                      // plaza: flamed granite slabs 1.2×0.6, 4.8 m
    vec4 b = bond( u, vec2( 4.0, 8.0 ), 0.5, vec2( 0.005, 0.010 ), 21 ); vec3 g = cell( u, 220.0, 6 ); float sp = g.z; h = 0.7 * b.z + 0.10 * sp + 0.05 * b.w;
    vec3 k = mix( vec3( 0.330, 0.300, 0.262 ), vec3( 0.400, 0.372, 0.332 ), b.w ); if ( b.w > 0.90 ) k = vec3( 0.285, 0.265, 0.242 ); c = k * ( sp < 0.16 ? 0.52 : sp > 0.8 ? 1.16 : 0.95 ) * ( 0.86 + 0.28 * n ); c = mix( vec3( 0.13, 0.12, 0.105 ), c, b.z ); r = 0.62 + 0.12 * sp;
  } else if ( uLayer == 3 ) {                                      // lawn, 2.4 m: overlapping blades
    float best = 0.0, id = 0.0; for ( int k = 0; k < 5; k ++ ) { float a = float( k ) * 1.256 + 0.3; vec2 d = vec2( cos( a ), sin( a ) ); float f = 64.0; vec2 q = u * f; ivec2 b = ivec2( floor( q ) );
      for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { ivec2 cc = b + ivec2( x, y ); float r1 = h1( cc, 64, 50 + k ), r2 = h1( cc, 64, 60 + k ); vec2 o = q - vec2( cc ) - vec2( r1, r2 ); float w = a + ( r1 - 0.5 ) * 1.1; d = vec2( cos( w ), sin( w ) ); float l = dot( o, d ), s = abs( dot( o, vec2( -d.y, d.x ) ) );
        float v = smoothstep( 0.17, 0.02, s ) * smoothstep( 1.0, 0.1, abs( l ) ) * ( 0.45 + 0.55 * r2 ); if ( v > best ) { best = v; id = r1; } } }
    h = best; vec3 g = mix( vec3( 0.060, 0.112, 0.022 ), vec3( 0.150, 0.215, 0.050 ), id ); if ( id > 0.93 ) g = vec3( 0.27, 0.235, 0.105 ); c = mix( vec3( 0.022, 0.036, 0.011 ), g, smoothstep( 0.05, 0.75, best ) ) * ( 0.75 + 0.5 * n ); r = 0.88;
  } else if ( uLayer == 4 ) {                                      // forest floor: leaf litter over soil, 3 m
    vec3 a = cell( u, 38.0, 7 ), b = cell( u + 0.37, 62.0, 8 ); float lf = smoothstep( 0.50, 0.40, a.x ), l2 = smoothstep( 0.48, 0.36, b.x ); h = 0.3 * n + 0.45 * lf * a.z + 0.3 * l2 * b.z;
    c = vec3( 0.062, 0.045, 0.028 ) * ( 0.7 + 0.7 * n ); c = mix( c, mix( vec3( 0.115, 0.072, 0.034 ), vec3( 0.185, 0.130, 0.058 ), b.z ), l2 * step( 0.4, b.z ) ); c = mix( c, a.z > 0.62 ? vec3( 0.070, 0.098, 0.030 ) : vec3( 0.150, 0.086, 0.040 ), lf * step( 0.35, a.z ) * 0.9 ); r = 0.95;
  } else if ( uLayer == 5 ) {                                      // small concrete blocks 200×100 in basket weave, 1.6 m
    vec2 q = u * 8.0; ivec2 cc = ivec2( floor( q ) ); vec2 f = fract( q ); bool t = ( cc.x + cc.y ) % 2 == 0; if ( t ) f = f.yx; float half2 = step( 0.5, f.y ); vec2 g = vec2( f.x, fract( f.y * 2.0 ) ), e = min( g, 1.0 - g ); float j = smoothstep( 0.012, 0.035, e.x ) * smoothstep( 0.024, 0.07, e.y );
    float id = h1( cc * 2 + ivec2( int( half2 ), t ? 1 : 0 ), 16, 15 ), sp = cell( u, 150.0, 16 ).z; h = j * ( 0.7 + 0.1 * id ) + 0.12 * sp; c = mix( mix( vec3( 0.235, 0.228, 0.218 ), vec3( 0.315, 0.305, 0.288 ), id ), vec3( 0.300, 0.190, 0.145 ), step( 0.80, id ) * 0.75 ) * ( 0.84 + 0.25 * sp ) * ( 0.8 + 0.4 * n ); c = mix( vec3( 0.070, 0.070, 0.055 ), c, j ); r = 0.86;
  } else if ( uLayer == 6 ) {                                      // cast concrete slab 4 m with saw-cut joints, broom finish
    vec2 e = min( u, 1.0 - u ); float j = smoothstep( 0.0012, 0.0030, min( e.x, e.y ) ), br = vn( vec2( u.x, u.y ), 128.0, 18 ) * 0.5 + 0.5 * h1( ivec2( int( u.y * 512.0 ), 3 ), 512, 19 ), st = fbm( u, 4.0, 6, 22 ); h = j * 0.75 + 0.12 * br + 0.1 * st;
    c = vec3( 0.340, 0.330, 0.308 ) * ( 0.62 + 0.62 * st ) * ( 0.95 + 0.1 * br ); float pit = smoothstep( 0.22, 0.1, cell( u, 70.0, 23 ).x ) * step( 0.8, cell( u, 70.0, 23 ).z ); c *= 1.0 - 0.45 * pit; h -= 0.2 * pit; c = mix( vec3( 0.06 ), c, j ); r = 0.86;
  } else if ( uLayer == 7 ) { float w = fbm( u + vec2( 0.0, 0.03 ) * vn( u, 6.0, 30 ), 16.0, 5, 31 ); h = 0.5 * w + 0.15 * fine; c = mix( vec3( 0.45, 0.365, 0.245 ), vec3( 0.62, 0.52, 0.365 ), w ) * ( 0.9 + 0.2 * fine ); r = 0.96;
  } else if ( uLayer == 8 ) {                                      // site earth: rutted red Shenzhen soil with gravel, 3 m
    vec3 a = cell( u, 48.0, 33 ), b = cell( u, 110.0, 34 ); float g = smoothstep( 0.42, 0.25, a.x ) * step( 0.72, a.z ), g2 = smoothstep( 0.5, 0.3, b.x ) * step( 0.6, b.z ); h = 0.55 * n + 0.4 * g + 0.2 * g2; c = mix( vec3( 0.215, 0.118, 0.068 ), vec3( 0.340, 0.215, 0.130 ), n ); c = mix( c, vec3( 0.36, 0.32, 0.27 ) * ( 0.7 + 0.5 * b.z ), max( g, g2 * 0.7 ) ); r = 0.95;
  } else if ( uLayer == 9 ) {                                      // washed aggregate footpath, 1.5 m
    vec3 a = cell( u, 74.0, 36 ), b = cell( u, 120.0, 37 ); float s = smoothstep( 0.55, 0.28, a.x ), s2 = smoothstep( 0.55, 0.3, b.x ); h = 0.6 * s + 0.3 * s2; vec3 k = a.z < 0.33 ? vec3( 0.42, 0.33, 0.235 ) : a.z < 0.66 ? vec3( 0.50, 0.455, 0.385 ) : vec3( 0.300, 0.270, 0.245 );
    c = mix( vec3( 0.215, 0.190, 0.155 ), k, max( s, s2 * 0.5 ) ) * ( 0.82 + 0.36 * n ); r = 0.82;
  } else if ( uLayer == 10 ) {                                     // decking: 150 mm boards, 2.4 m
    float x = u.y * 16.0, id = floor( x ), f = fract( x ), e = min( f, 1.0 - f ), off = h1( ivec2( int( id ), 1 ), 64, 41 ), l = fract( u.x + off ), le = min( l, 1.0 - l ), j = smoothstep( 0.025, 0.07, e ) * smoothstep( 0.0008, 0.0022, le ); float t = h1( ivec2( int( id ), 5 ), 64, 42 );
    float gr = fbm( vec2( fract( u.x + off * 0.7 ), u.y ), 16.0, 2, 43 ) * 0.5 + 0.5 * vn( vec2( u.x * 0.0625, u.y ), 256.0, 44 ); float groove = smoothstep( 0.3, 0.7, abs( fract( f * 6.0 ) - 0.5 ) * 2.0 );
    vec2 sc = vec2( min( l, 1.0 - l ) * 16.0 - 0.25, abs( f - 0.5 ) - 0.28 ); float screw = smoothstep( 0.055, 0.04, length( sc ) ); h = j * 0.8 + 0.08 * groove + 0.1 * gr - 0.2 * screw; c = mix( vec3( 0.150, 0.092, 0.055 ), vec3( 0.285, 0.190, 0.120 ), 0.35 * t + 0.65 * gr ); c = mix( c, vec3( 0.215, 0.200, 0.180 ), 0.35 * n ); c = mix( vec3( 0.012 ), c, j ); c = mix( c, vec3( 0.32 ), screw ); r = 0.74;
  } else {                                                         // rough grey granite, 1 m
    vec3 a = cell( u, 90.0, 45 ); h = 0.3 * a.z + 0.4 * n + 0.1 * fine; c = ( a.z < 0.2 ? vec3( 0.13 ) : a.z > 0.72 ? vec3( 0.52, 0.505, 0.485 ) : vec3( 0.355, 0.350, 0.340 ) ) * ( 0.78 + 0.44 * n ); r = 0.72;
  }
}
void main() {
  vec3 c; float h, r; surf( vUv, c, h, r );
  if ( uPass == 0 ) { gl_FragColor = vec4( sqrt( clamp( c, 0.0, 1.0 ) ), clamp( h, 0.0, 1.0 ) ); return; }
  vec3 t; float hx, hy, q; surf( vUv + vec2( uTexel, 0.0 ), t, hx, q ); surf( vUv + vec2( 0.0, uTexel ), t, hy, q );
  float hx2, hy2; surf( vUv - vec2( uTexel, 0.0 ), t, hx2, q ); surf( vUv - vec2( 0.0, uTexel ), t, hy2, q );
  vec3 nn = normalize( vec3( ( hx2 - hx ) * 1.1, ( hy2 - hy ) * 1.1, 1.0 ) ); float cav = clamp( 0.55 + ( h - 0.25 * ( hx + hy + hx2 + hy2 ) ) * 1.6 + h * 0.45, 0.0, 1.0 );
  gl_FragColor = vec4( nn.xy * 0.5 + 0.5, r, cav );
}`;

/** Large-scale damage and dirt: r crack distance, g blotches, b fine mottling, a puddle basins. One RGBA8, repeats every ~23 m. */
const MACRO = /* glsl */`
precision highp float; precision highp int; varying vec2 vUv;
uint hu( uvec2 p ) { p = p * uvec2( 1597334677u, 3812015801u ); uint h = ( p.x ^ p.y ) * 1597334677u; h ^= h >> 15; h *= 2246822519u; return h ^ ( h >> 13 ); }
float h1( ivec2 c, int per, int s ) { c = ( c % per + per ) % per; return float( hu( uvec2( c + ivec2( s * 131 + 7, s * 57 + 3 ) ) ) >> 8 ) / 16777215.0; }
float vn( vec2 u, float f, int s ) { u *= f; ivec2 i = ivec2( floor( u ) ); vec2 t = fract( u ); t = t * t * t * ( t * ( t * 6.0 - 15.0 ) + 10.0 ); int p = int( f ); return mix( mix( h1( i, p, s ), h1( i + ivec2( 1, 0 ), p, s ), t.x ), mix( h1( i + ivec2( 0, 1 ), p, s ), h1( i + ivec2( 1, 1 ), p, s ), t.x ), t.y ); }
float fbm( vec2 u, float f, int o, int s ) { float a = 0.5, r = 0.0, n = 0.0; for ( int i = 0; i < o; i ++ ) { r += a * vn( u, f, s + i ); n += a; a *= 0.55; f *= 2.0; } return r / n; }
float edge( vec2 u, float f, int s ) { u *= f; ivec2 i = ivec2( floor( u ) ); vec2 t = fract( u ), mr, mg; float md = 9.0; int p = int( f );
  for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { ivec2 c = i + ivec2( x, y ); vec2 r = vec2( float( x ), float( y ) ) + vec2( h1( c, p, s ), h1( c, p, s + 9 ) ) - t; float d = dot( r, r ); if ( d < md ) { md = d; mr = r; mg = vec2( float( x ), float( y ) ); } }
  md = 9.0; for ( int y = -2; y <= 2; y ++ ) for ( int x = -2; x <= 2; x ++ ) { vec2 g = mg + vec2( float( x ), float( y ) ); ivec2 c = i + ivec2( g ); vec2 r = g + vec2( h1( c, p, s ), h1( c, p, s + 9 ) ) - t; if ( dot( mr - r, mr - r ) > 1e-4 ) md = min( md, dot( 0.5 * ( mr + r ), normalize( r - mr ) ) ); } return md / f; }
void main() {
  vec2 w = vUv + ( vec2( fbm( vUv, 32.0, 4, 70 ), fbm( vUv, 32.0, 4, 80 ) ) - 0.5 ) * 0.05; float big = edge( w, 5.0, 60 ), net = edge( w, 34.0, 61 ), zone = smoothstep( 0.60, 0.70, fbm( vUv, 5.0, 3, 90 ) );
  float d = min( big + 0.0025 * smoothstep( 0.35, 0.6, vn( vUv, 9.0, 95 ) ) , mix( 0.02, net * 1.4, zone ) );
  gl_FragColor = vec4( clamp( d / 0.008, 0.0, 1.0 ), fbm( vUv, 6.0, 6, 110 ), fbm( vUv, 48.0, 4, 120 ), fbm( vUv, 4.0, 4, 130 ) );
}`;

const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
let early = null;
/** Start compiling the two big shaders in the driver's own thread while the rest of the boot goes on; the bake then finds them ready. */
export function precompileGround(renderer) {
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), keep = renderer.getRenderTarget(); early = [FRAG, MACRO].map((fragmentShader) => new THREE.ShaderMaterial({ uniforms: { uLayer: { value: 0 }, uPass: { value: 0 }, uTexel: { value: 1 } }, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false }));
  for (const m of early) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); scene.add(q); } renderer.setRenderTarget(rt); renderer.compile(scene, cam); renderer.setRenderTarget(keep); rt.dispose();
}
export function bakeGroundTextures(renderer, size = 512, reuse = null) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); scene.add(quad); quad.frustumCulled = false;
  const vertexShader = VS;
  const mat = new THREE.ShaderMaterial({ uniforms: { uLayer: { value: 0 }, uPass: { value: 0 }, uTexel: { value: 1 / size } }, vertexShader, fragmentShader: FRAG, depthTest: false, depthWrite: false });
  const macroMat = new THREE.ShaderMaterial({ vertexShader, fragmentShader: MACRO, depthTest: false, depthWrite: false });
  const opts = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false, type: THREE.UnsignedByteType, format: THREE.RGBAFormat, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) };
  const keep = renderer.getRenderTarget(), auto = renderer.autoClear, tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; const out = [];
  for (let pass = 0; pass < 2; pass++) {
    const rt = reuse ? reuse[pass] : new THREE.WebGLArrayRenderTarget(size, size, LAYERS, opts); rt.texture.name = pass ? 'groundNormal' : 'groundAlbedo'; quad.material = mat; mat.uniforms.uPass.value = pass; rt.texture.generateMipmaps = false;
    for (let l = 0; l < LAYERS; l++) { mat.uniforms.uLayer.value = l; if (l === LAYERS - 1) rt.texture.generateMipmaps = true; renderer.setRenderTarget(rt, l); renderer.render(scene, cam); }
    out.push(rt);
  }
  const macro = reuse ? reuse[2] : new THREE.WebGLRenderTarget(size * 2, size * 2, opts); quad.material = macroMat; renderer.setRenderTarget(macro); renderer.render(scene, cam);
  renderer.setRenderTarget(keep); renderer.autoClear = auto; renderer.toneMapping = tm; mat.dispose(); macroMat.dispose(); quad.geometry.dispose(); early?.forEach((m) => m.dispose()); early = null;
  return { rebake: () => bakeGroundTextures(renderer, size, [out[0], out[1], macro]), albedo: out[0].texture, normal: out[1].texture, macro: macro.texture, dispose() { out[0].dispose(); out[1].dispose(); macro.dispose(); } };
}
