// 纸怪：一张立着的纸片。能折、能皱、能翻面、能从边上烧成灰。
import * as THREE from 'three'
import { newPaper } from './props.js'
import { ENEMIES } from '../data/enemies.js'

let art = null
export const setFoeArt = a => { art = a }
const cache = new Map()
/** 取纸怪贴图（canvas）。paper agent 没画的就用占位木刻 */
export function foeCanvas(id, pose = 'idle') {
  const real = ENEMIES[id]?.art || id, k = real + pose; if (cache.has(k)) return cache.get(k)
  let c = null; try { c = art?.paper?.(real, pose) } catch (e) { if (pose !== 'idle') return foeCanvas(id, 'idle') }
  c ||= newPaper(ENEMIES[id]?.name || id, id); cache.set(k, c); return c
}
const texs = new Map()
function tex(id, pose) {
  const c = foeCanvas(id, pose); if (texs.has(c)) return texs.get(c)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.shared = true; texs.set(c, t); return t
}
/** 进场前一帧传一张，免得开打第一帧全挤在一起 */
export async function warmFoes(renderer, list, frame) { for (const [id, p] of list) { const t = tex(id, p); if (t.userData.up) continue; t.userData.up = 1; renderer.initTexture(t); await frame() } }
/** 只留最近几种纸怪的画和贴图（一种四张，全留着手机吃不消） */
const recent = []
export function trimFoes(ids, max = 5) {
  for (const x of ids) { const k = ENEMIES[x]?.art || x, i = recent.indexOf(k); if (i >= 0) recent.splice(i, 1); recent.push(k) }
  while (recent.length > max) { const k = recent.shift(); for (const p of ['idle', 'attack', 'hurt', 'loose']) { const c = cache.get(k + p); if (!c) continue; cache.delete(k + p); texs.get(c)?.dispose(); texs.delete(c) } }
}
export const disposeFoeTextures = () => { texs.forEach(t => t.dispose()); texs.clear() }

const VS = `
varying vec2 vUv; varying vec3 vP; uniform float bend,crumple,time,sway,tear;
float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
void main(){ vUv=uv; vec3 transformed=position; float y=uv.y;
  transformed.z+=bend*y*y*1.2; transformed.y-=abs(bend)*y*y*.35;
  transformed.x+=sin(time*1.5+y*2.2)*sway*y; transformed.z+=sin(time*1.9+y*3.+uv.x*2.)*sway*.8*y;
  vec2 c=floor(uv*vec2(7.,9.)+.5); vec3 r=vec3(hh(c),hh(c+7.),hh(c+13.))-.5;
  transformed+=r*crumple*vec3(.24,.2,.5); transformed.y*=1.-crumple*.16;
  transformed.x+=(step(.5,uv.x)-.5)*tear*(.25+y*.5);
  #include <project_vertex>
  vP=(modelViewMatrix*vec4(transformed,1.)).xyz; }`
const FS = `
varying vec2 vUv; varying vec3 vP; uniform sampler2D map; uniform float flash,burn,tear,dim,gain; uniform vec3 flashCol,tint;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
void main(){ vec4 t=texture2D(map,vUv); if(t.a<.5) discard;
  vec3 nn=normalize(cross(dFdx(vP),dFdy(vP))); float l=.72+.36*clamp(dot(nn,normalize(vec3(.45,.5,.75))),0.,1.);
  vec3 c=t.rgb; if(!gl_FrontFacing){ c=mix(vec3(.62,.45,.27),vec3(.54,.38,.22),step(.5,fract(vUv.y*14.))); l=.8; }
  if(tear>.001){ float j=(n(vec2(vUv.y*22.,1.))-.5)*.05; if(abs(vUv.x-.5+j)<tear*.035) discard; }
  if(burn>.0){ float b=n(vUv*7.)*.55+n(vUv*21.)*.25+(1.-vUv.y)*.35; float e=b-burn*1.25; if(e<0.) discard; c=mix(vec3(.05,.04,.04),c,smoothstep(.02,.16,e)); c+=vec3(2.4,.7,.12)*smoothstep(.05,.0,e); }
  c=mix(c*tint,flashCol,flash); gl_FragColor=vec4(c*l*gain*dim,1.); }`

export class Foe {
  constructor(id, { h = 1.75, maxW = 9, clone = false } = {}) {
    this.id = id; this.obj = new THREE.Group(); this.obj.name = 'foe:' + id; const c = foeCanvas(id); this.h = h; this.w = h * c.width / c.height
    if (this.w > maxW) { this.w = maxW; this.h = this.w * c.height / c.width } // 太宽的横幅纸怪收一收
    const u = this.u = { map: { value: tex(id, 'idle') }, bend: { value: 0 }, crumple: { value: 0 }, time: { value: Math.random() * 9 }, sway: { value: .035 }, tear: { value: 0 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1.6, 1.5, 1.3) }, burn: { value: 0 }, dim: { value: 1 }, gain: { value: 1.12 }, tint: { value: new THREE.Color(1, 1, 1) } }
    const g = this.geo = new THREE.PlaneGeometry(this.w, this.h, 14, 18); g.translate(0, this.h / 2, 0)
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: u, side: THREE.DoubleSide })
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.castShadow = true; this.mesh.frustumCulled = false
    this.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: u.map.value, alphaTest: .5, side: THREE.DoubleSide }); this.mesh.customDepthMaterial = this.depth
    this.card = new THREE.Group(); this.card.add(this.mesh); this.obj.add(this.card); this.obj.rotation.y = .22; this.pose = 'idle'; this.clone = clone; this.home = new THREE.Vector3(); this.alive = true
  }
  setPose(p) { if (this.pose === p || !this.alive) return; this.pose = p; const t = tex(this.id, p); this.u.map.value = t; this.depth.map = t }
  update(dt) { const u = this.u; u.time.value += dt; u.flash.value *= Math.exp(-dt * 11); if (u.flash.value < .01) u.flash.value = 0 }
  dispose() { this.alive = false; this.obj.removeFromParent(); this.geo.dispose(); this.mat.dispose(); this.depth.dispose() }
}
