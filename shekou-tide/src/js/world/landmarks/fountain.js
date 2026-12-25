// Musical fountain: ~90 jets simulated on the GPU. Each jet's pressure, lean and colour are written once per 1/30 s into a ring-buffer texture; every
// droplet looks up the pressure at the moment it left its nozzle, so waves really travel up through the water.
import * as THREE from 'three';
import { U, inside } from './kit.js';
const ROWS = 160, RATE = 30, G = 9.8;
const PALETTES = { gold: ['#ffd48a', '#ff9a3c', '#fff2d8'], sea: ['#39d6ff', '#2f7bff', '#b8fff2'], neon: ['#ff3d8b', '#7a4dff', '#2de2ff'], dawn: ['#ff8a5c', '#ffd27a', '#ff5c8a'] };

const PRESETS = { finale: { duration: 150, bpm: 112, palette: 'gold', moves: ['bloom', 'wave', 'pulse', 'scissor', 'chase', 'swing', 'bloom', 'bloom'] }, evening: { duration: 75, palette: 'sea' }, party: { duration: 60, bpm: 126, palette: 'neon' } };
export function buildFountain(site, F, lagoon) {
  const jets = [], add = (x, z, group, i, n, max, o = {}) => { const [X, Z] = F(x, z); if (!inside(X, Z, lagoon)) return; jets.push({ x: X, z: Z, group, i, n, max, out: o.out || [0, 0], r: o.r || 0.42 }); };
  const NA = 44; for (let i = 0; i < NA; i++) { const t = i / (NA - 1), z = -70 + t * 98; add(-20 - Math.sin(t * Math.PI) * 6, z, 'line', i, NA, 12, { out: [-0.7, 0] }); }
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; add(-46 + Math.cos(a) * 7.5, -88 + Math.sin(a) * 7.5, 'ring', i, 20, 8, { out: [Math.cos(a), Math.sin(a)] }); }
  add(-46, -88, 'geyser', 0, 1, 26, { r: 0.85 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(-46 + Math.cos(a) * 2.4, -88 + Math.sin(a) * 2.4, 'core', i, 6, 15, { out: [Math.cos(a), Math.sin(a)], r: 0.6 }); }
  for (let i = 0; i < 16; i++) { const t = i / 15; add(-26 - t * 50, -96 - t * 15.5 + Math.sin(t * Math.PI) * 4, 'fan', i, 16, 7, { out: [0.3, 0.9] }); }
  const N = jets.length, per = site.ctx.quality?.name === 'low' ? 30 : site.ctx.quality?.name === 'medium' ? 70 : 140, data = new Uint8Array(N * ROWS * 4), tex = new THREE.DataTexture(data, N, ROWS, THREE.RGBAFormat); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.needsUpdate = true;
  const hue = new Uint8Array(N * ROWS * 4), hueT = new THREE.DataTexture(hue, N, ROWS, THREE.RGBAFormat); hueT.minFilter = hueT.magFilter = THREE.NearestFilter; hueT.needsUpdate = true;
  const count = (j) => Math.round(per * Math.sqrt(j.max / 9) * (j.group === 'geyser' ? 1.8 : 1)), total = jets.reduce((n, j) => n + count(j), 0), pos = new Float32Array(total * 3), a1 = new Float32Array(total * 4), a2 = new Float32Array(total * 4); let k = 0; const s = Math.sin(F.yaw), c = Math.cos(F.yaw), rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  jets.forEach((j, ji) => { const v0 = Math.sqrt(2 * G * j.max), T = 2 * v0 / G + 0.05, n = count(j); const ox = j.out[0] * c + j.out[1] * s, oz = -j.out[0] * s + j.out[1] * c; for (let i = 0; i < n; i++, k++) { pos.set([j.x, -0.62, j.z], k * 3); a1.set([ji, v0, T, (i + rnd(k)) / n], k * 4); a2.set([ox, oz, j.r, rnd(k + 9000)], k * 4); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('a1', new THREE.BufferAttribute(a1, 4)); g.setAttribute('a2', new THREE.BufferAttribute(a2, 4)); const mid = F(-36, -50); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(mid[0], 8, mid[1]), 90);
  const uni = { uT: { value: 0 }, uTex: { value: tex }, uHue: { value: hueT }, uH: { value: 540 }, uSize: { value: new THREE.Vector2(N, ROWS) }, uNight: U.uNight };
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: uni,
    vertexShader: `attribute vec4 a1,a2; uniform sampler2D uTex,uHue; uniform float uT,uH,uNight; uniform vec2 uSize; varying vec4 vC;
void main(){ float T=a1.z, age=fract(uT/T+a1.w)*T; float row=floor(mod((uT-age)*${RATE.toFixed(1)},uSize.y)); vec2 q=vec2((a1.x+.5)/uSize.x,(row+.5)/uSize.y); vec4 s=texture2D(uTex,q); vec3 col=texture2D(uHue,q).rgb;
 float v=a1.y*s.r*(.94+.08*a2.w), lean=(s.g*2.-1.)*.55, side=(s.b*2.-1.)*.55; vec3 w=position; float j=(a2.w-.5)*.055; vec2 o=a2.xy; vec2 pr=vec2(-o.y,o.x);
 w.xz+=(o*(lean+j)+pr*(side+(fract(a2.w*17.)-.5)*.055))*v*age; w.y+=v*age-${(G / 2).toFixed(2)}*age*age; float life=age/max(.05,2.*v/${G.toFixed(1)}); float ok=step(life,1.)*step(.02,s.r);
 vec4 mv=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mv; float sz=a2.z*(.85+.75*life)*(.7+.6*a2.w); float px=sz*projectionMatrix[1][1]*uH*.5/max(.2,-mv.z); gl_PointSize=ok*min(90.,px); if(ok<.5) gl_Position=vec4(2.,2.,2.,1.);
 float a=(1.-smoothstep(.55,1.,life))*min(1.,px/1.5); vec3 day=vec3(.9,.96,.98); vC=vec4(mix(day*.62,col*col*(1.5+1.2*(1.-life)),uNight)*a, a*mix(.62,.12,uNight)); }`,
    fragmentShader: 'varying vec4 vC; void main(){ vec2 p=gl_PointCoord-.5; float d=length(p)*2.; float a=max(0.,1.-d); a*=a*.75+.25; gl_FragColor=vec4(vC.rgb*a*.62,vC.a*a); }' });
  const pts = new THREE.Points(g, mat); pts.name = 'lm-fountain'; pts.renderOrder = 4; site.group.add(pts);
  // nozzle rings and submerged lamps
  jets.forEach((j) => { site.detail.cyl(j.x, -0.66, j.z, 0.2, 0.12, 0.12, 6, site.M.dark); });

  let t = 0, row = 0, acc = 0, show = null, beatE = 0, beatN = 0, idleOn = false, bpmT = 0; const col = new THREE.Color(), cols = Object.fromEntries(Object.entries(PALETTES).map(([k, v]) => [k, v.map((h) => { col.set(h); return [col.r, col.g, col.b]; })])), H = { amp: 0, lean: 0, side: 0, mix: 0 };
  const bell = (x, w) => Math.exp(-x * x / (w * w)), S = Math.sin, MOVES = ['wave', 'chase', 'swing', 'bloom', 'pulse', 'scissor'];
  function move(name, j, b, e) { // b = beats (float), e = beat envelope 1→0
    const u = j.n > 1 ? j.i / (j.n - 1) : 0.5, th = u * Math.PI * 2, odd = j.i & 1; H.lean = 0; H.side = 0; H.mix = u;
    if (j.group === 'geyser') { H.amp = name === 'bloom' ? 0.55 + 0.45 * e : name === 'pulse' ? (Math.floor(b) % 2 ? 0.2 : 0.95 * e + 0.05) : Math.floor(b / 4) % 2 ? 0.5 + 0.3 * e : 0; H.mix = 1; return; }
    if (j.group === 'core') { H.amp = name === 'bloom' || name === 'swing' ? 0.45 + 0.35 * e : 0.25 * e; H.lean = 0.25 + 0.2 * S(b * 0.8); H.side = 0.3 * S(b * 0.7 + th); return; }
    switch (name) {
      case 'wave': H.amp = 0.45 + 0.4 * S(b * Math.PI / 2 - u * 9) * 0.5 + 0.3 * e * bell(u - 0.5, 0.5); H.side = 0.25 * S(b * 0.8 - u * 4); break;
      case 'chase': { const p = (b / 4) % 1, d = Math.abs(((u - p + 1.5) % 1) - 0.5); H.amp = 0.16 + 0.84 * bell(d, 0.09); H.mix = p; break; }
      case 'swing': H.amp = 0.62 + 0.15 * e; H.side = 0.75 * S(b * Math.PI / 2 + (j.group === 'ring' ? th : 0)); H.lean = j.group === 'ring' ? 0.3 : 0; break;
      case 'bloom': H.amp = 0.4 + 0.5 * e; H.lean = 0.2 + 0.6 * (0.5 + 0.5 * S(b * Math.PI / 4)); break;
      case 'pulse': H.amp = (Math.floor(b) + odd) % 2 ? 0.25 : 0.35 + 0.65 * e; H.mix = odd; break;
      default: H.amp = 0.7 - 0.2 * e; H.side = (odd ? 1 : -1) * (0.25 + 0.45 * S(b * Math.PI / 4)); H.mix = odd;
    } if (j.group === 'fan') H.amp *= 0.95;
  }
  function writeRow() {
    const r = row % ROWS, playing = !!show, b = show ? show.beats : t * 0.5, e = beatE; const pal = cols[show?.palette] || cols.sea, name = show ? show.moves[Math.floor(b / 8) % show.moves.length] : 'wave'; const fadeIn = show ? Math.min(1, show.t / 2.5) * Math.min(1, Math.max(0, (show.duration - show.t) / 2.5)) : 1;
    for (let i = 0; i < N; i++) { const j = jets[i], q = (r * N + i) * 4; if (playing) { move(name, j, b, e); H.amp *= fadeIn; } else { H.amp = !idleOn ? 0 : j.group === 'ring' ? 0.42 + 0.05 * S(t + i) : j.group === 'geyser' ? 0.3 : j.group === 'core' ? 0.2 : j.i % 3 ? 0 : 0.3 + 0.08 * S(t * 0.6 + i * 0.5); H.lean = j.group === 'ring' ? -0.55 : 0.2; H.side = 0; H.mix = 0.5 + 0.5 * S(t * 0.2 + i * 0.1); }
      data[q] = Math.max(0, Math.min(1, H.amp)) * 255; data[q + 1] = (Math.max(-1, Math.min(1, H.lean)) * 0.5 + 0.5) * 255; data[q + 2] = (Math.max(-1, Math.min(1, H.side)) * 0.5 + 0.5) * 255; data[q + 3] = 255;
      const m = ((H.mix + (show ? Math.floor(b / 4) * 0.37 : 0)) % 1 + 1) % 1 * 3, m0 = Math.floor(m) % 3, m1 = (m0 + 1) % 3, f = m - Math.floor(m); for (let kk = 0; kk < 3; kk++) hue[q + kk] = Math.sqrt(pal[m0][kk] * (1 - f) + pal[m1][kk] * f) * 255; hue[q + 3] = 255; }
    row++;
  }
  const api = {
    jets, points: pts, center: { x: mid[0], z: mid[1] }, get playing() { return !!show; }, get show() { return show; },
    /** start({duration=75, bpm=108, palette:'gold'|'sea'|'neon'|'dawn', moves:[…], onBeat(n), onEnd()}) or start('finale' | 'evening' | 'party') */
    start(o = {}) { if (typeof o === 'string') o = PRESETS[o] || {}; if (show) show.onEnd?.(); show = { duration: 75, bpm: 108, palette: ['sea', 'neon', 'gold', 'dawn'][Math.floor(t) % 4], moves: MOVES, t: 0, beats: 0, external: false, ...o }; bpmT = 0; beatN = 0; site.ctx.bus?.emit('fountain:start', { bpm: show.bpm, duration: show.duration }); return api; },
    stop() { if (!show) return; const s = show; show = null; s.onEnd?.(); site.ctx.bus?.emit('fountain:end', {}); },
    /** Optional external beat (e.g. from the audio clock). Once called, the show follows it instead of its own bpm. */
    beat(strength = 1) { if (show) show.external = true; hit(strength); },
    level: () => beatE,
    update(dt, f) {
      const d = Math.hypot(f.x - mid[0], f.z - mid[1]), far = d > 650; pts.visible = !far; const tod = site.ctx.tod ?? 12, auto = tod >= 19 && tod < 21; idleOn = tod > 8 && tod < 23;
      if (auto && !show && !api.manual) { cool -= dt; if (cool <= 0 && d < 400) { api.start({ duration: 70 }); cool = 12; } }
      t += dt; beatE *= Math.exp(-dt * 5); if (show) { show.t += dt; if (!show.external) { bpmT -= dt; if (bpmT <= 0) { bpmT += 60 / show.bpm; hit(beatN % 4 === 0 ? 1 : 0.7); } } show.beats += dt * show.bpm / 60; if (show.t >= show.duration) api.stop(); } U.uPulse.value = show ? beatE : 0;
      if (far) return; acc += dt; let wrote = 0; while (acc >= 1 / RATE && wrote < 6) { acc -= 1 / RATE; writeRow(); wrote++; } if (wrote >= 6) acc = 0; if (wrote) { tex.needsUpdate = true; hueT.needsUpdate = true; } uni.uT.value = (row - 1 + acc * RATE) / RATE % (ROWS / RATE * 97); if (site.ctx.renderer) uni.uH.value = site.glows.mat?.uniforms.uH.value || 540;
    },
  };
  let cool = 1; function hit(e) { beatE = Math.max(beatE, e); beatN++; show?.onBeat?.(beatN); site.ctx.bus?.emit('fountain:beat', { n: beatN, strength: e }); }
  return api;
}
