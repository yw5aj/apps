// Boats, hill road and U-turns with real keys; prints measurements (several minutes on the shared machine). node tests/feel_misc.mjs
import { feel } from './feel_lib.mjs'; const g = await feel(); try { console.log(JSON.stringify(await g.page.evaluate(() => {
return (()=>{ const c=__game.ctx,m=c.mapq,P=c.player,out={},W=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
// ---- boats: spawn at sea, drive, beach, exit, get back
const sea=(x0,z0,r=200)=>{ for(let d=0;d<r;d+=4) for(let a=0;a<6.28;a+=.4){ const x=x0+Math.cos(a)*d,z=z0+Math.sin(a)*d; if(m.coastDist(x,z)<-18) return [x,z]; } };
const yc=c.MAP.pois.find(p=>p.id==='pier3'); 
for(const type of ['speedboat','jetski','oldboat']){ const [x,z]=sea(yc.x,yc.z,400); // heading to shore
  let yaw=0,bd=1e9; for(let a=0;a<6.28;a+=.1){ for(let d=5;d<80;d+=3) if(m.coastDist(x+Math.sin(a)*d,z+Math.cos(a)*d)>0){ if(d<bd){bd=d;yaw=a;} break; } }
  const v=F.car(type,x,z,yaw+Math.PI,{clear:40}); const o={}; F.keys({KeyW:1}); let t50=null; F.step(8,(t)=>{ if(t50===null&&v.speed*3.6>50) t50=t; }); o.t50=t50&&+t50.toFixed(1); o.top=+(v.speed*3.6).toFixed(0); F.keys({KeyW:1,KeyD:1}); const y0=v.yaw; o.t180=+F.step(12,()=>Math.abs(W(v.yaw-y0))<3).toFixed(1); F.up();
  // beach at speed
  F.car(type,x,z,yaw,{clear:40}); const b=P.vehicle; F.keys({KeyW:1}); F.step(9); const land=m.isLand(b.pos.x,b.pos.z); F.up(); F.step(1); o.beach={onLand:land,coast:+m.coastDist(b.pos.x,b.pos.z).toFixed(1),hp:b.health|0}; const q0=b.pos.clone(); 
  F.key('KeyS',1); F.step(4); F.key('KeyS',0); o.backOff=+b.pos.distanceTo(q0).toFixed(1); F.keys({KeyW:1}); F.step(2.5); F.up(); F.step(1.2);
  F.tap('KeyF',60); let te=F.step(3,()=>!!P.vehicle); F.step(.5); o.exit=[P.state,m.isLand(P.pos.x,P.pos.z),+te.toFixed(2),+P.pos.y.toFixed(1)]; if(P.state==='swim'){ F.key('KeyF',1); const tb=F.step(4,()=>!P.vehicle); F.key('KeyF',0); o.reboard=P.vehicle?+tb.toFixed(2):'no '+P.state; }
  // then a car on land
  if(P.vehicle) {F.tap('KeyF',60); F.step(1);} const near=P.nearestDry(P.pos.x,P.pos.z); o.dry=+Math.hypot(near.x-P.pos.x,near.z-P.pos.z).toFixed(1); out[type]=o; }
// ---- hill road up and down, with kb human
{ const R=c.MAP.hill.road.map(p=>[p[0],p[1]]); const rs=[]; for(let i=1;i<R.length;i++){ const [ax,az]=R[i-1],[bx,bz]=R[i],L=Math.hypot(bx-ax,bz-az); for(let d=0;d<L;d+=3) rs.push([ax+(bx-ax)*d/L,az+(bz-az)*d/L]); } for(const [n,line] of [['up',rs],['down',[...rs].reverse()]]) for(const type of ['sedan','van','ebike']){ const v=F.car(type,line[0][0],line[0][1],Math.atan2(line[2][0]-line[0][0],line[2][1]-line[0][1])); const h=F.human(line,{top:17,skill:.5}); let fl=0,mx=0; const T=F.step(120,t=>{ if(h.tick(t)===false) return false; mx=Math.max(mx,h.dev); if(v.flipped) fl++; }); F.up(); const e=F.take(); out['hill_'+n+'_'+type]={len:line.length*3,T:+T.toFixed(0),done:h.done,dev:+mx.toFixed(1),y:+v.pos.y.toFixed(1),crash:e.filter(q=>q.n==='vehicle:crash').map(q=>q.who+'@'+q.dv.toFixed(0)).join(' '),reset:e.filter(q=>q.n==='vehicle:reset').length,fl}; } }
// ---- U-turns on a 15 m road
{ const e=F.straight(); for(const type of ['sedan','sport','van','bus','ebike','truck']){ const p=m.lanePose(e,1,1,80); const v=F.car(type,p.x,p.z,p.yaw,{v0:8,clear:120}); F.keys({KeyW:1,KeyA:1}); const t1=F.step(8,()=>Math.abs(W(v.yaw-p.yaw))<2.95); const hit=F.take().filter(q=>q.n==='vehicle:crash').length; const p2=m.lanePose(e,1,1,140); const w=F.car(type,p2.x,p2.z,p2.yaw,{v0:14,clear:120}); F.keys({KeyW:1,KeyA:1,Space:1}); const t2=F.step(8,()=>Math.abs(W(w.yaw-p2.yaw))<2.6); F.up(); out['uturn_'+type]={roll:+t1.toFixed(1),hit,handbrake:+t2.toFixed(1)}; } }
return out; })();
}), null, 1)); } finally { await g.close(); }
