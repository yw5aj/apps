import{A as Lf,B as gi,C as Pf,D as Bf,E as Df,F as al,G as Hf,H as jf,I as If,J as ol,K as xi,L as sl,M as Ff,N as nl,O as il,P as Of,a as cf,b as hf,c as ff,d as df,e as bi,f as uf,g as pf,h as mf,i as bf,j as Lo,k as gf,l as xf,m as vf,n as yf,o as wf,p as kf,q as _f,r as Mf,s as zf,t as qf,u as Tf,v as Ef,w as Sf,x as Rf,y as Af,z as Cf}from"./c/OINRUUPO.js";import{a as $f,b as Wf,c as vi,d as pt,e as yi,f as Nf,g as Gf,h as Uf,i as Vf,j as Xf,k as d0,l as Kf,m as rl,n as Qf,o as Gt,p as Zf,r as wi,s as Yf,t as Jf}from"./c/53SF4QQG.js";import{a as X}from"./c/6FMDYJ52.js";var fl={};X(fl,{fetchRest:()=>hl,grab:()=>Et});var cl=e=>new Promise(t=>setTimeout(t,e)),ll=[400,900,1800,3e3],H3=e=>!(e instanceof SyntaxError||e instanceof ReferenceError)&&/import|fetch|load|network|module/i.test(String(e?.message));async function Et(e,{must:t=!1}={}){let a=globalThis.__B;if(a){for(let o in a)if(e.endsWith("/"+o))return a[o]}for(let o=0;;o++){let s;for(let n=0;n<=ll.length;n++){try{return await(n<2&&!o?import(e):import(`${e}?r=${o}${n}`))}catch(i){if(s=i,!H3(i))throw i}n<ll.length&&await cl(ll[n])}if(console.warn("[net] 取不到",e,s?.message),!t)throw s;await j3()}}var ed=null;function j3(){return ed||=new Promise(e=>{let t=document.createElement("div");t.className="netfail",t.setAttribute("role","alertdialog"),t.style.cssText="position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:rgba(16,22,30,.82);font-family:WenKai,serif",t.innerHTML='<div style="width:min(82vw,330px);padding:22px 22px 18px;background:#f4ecd9;color:#26221c;border-radius:4px;box-shadow:0 10px 40px #0008;text-align:center"><b style="font-size:20px">风把信号吹断了</b><p style="margin:10px 0 18px;font-size:16px;line-height:1.7">有一段路没下载下来。进度还在，不会丢。</p><button style="font:inherit;font-size:17px;padding:10px 26px;border:0;border-radius:3px;background:#c8402f;color:#fff">再试一次</button><p style="margin:14px 0 0;font-size:13px;color:#7a7060;line-height:1.6">一直不行，就刷新页面，再点"继续"</p></div>';let a=()=>{removeEventListener("online",a),t.remove(),ed=null,e()};t.querySelector("button").onclick=a,addEventListener("online",a);for(let o of["pointerdown","pointerup","touchstart","keydown"])t.addEventListener(o,s=>s.stopPropagation());document.body.append(t)})}var td=!1;async function hl(){if(td||navigator.connection?.saveData)return;td=!0;let e;try{e=JSON.parse(document.getElementById("rest").textContent)}catch{return}let t=document.createElement("link").relList?.supports?.("modulepreload");await cl(4e3);for(let a of e){let o=new URL("../"+a,import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"net.js").href;if(!await(t?new Promise(n=>{let i=document.createElement("link");i.rel="modulepreload",i.href=o,i.onload=()=>n(!0),i.onerror=()=>n(!1),document.head.append(i)}):fetch(o).then(n=>n.arrayBuffer()).then(()=>!0,()=>!1)))return;await cl(120)}}var Yc={};X(Yc,{createUI:()=>Zc});var ul={};X(ul,{layers:()=>F3,onGlobalKey:()=>dl,pushLayer:()=>vt,spatial:()=>D0});var I3={Enter:"ok"," ":"ok",e:"ok",E:"ok",z:"ok",Z:"ok",Escape:"back",x:"back",X:"back",Backspace:"back",ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right",W:"up",S:"down",A:"left",D:"right",Control:"skip",Tab:"tab",m:"menu",M:"menu",q:"prev",Q:"prev",r:"next",R:"next",h:"log",H:"log"},ad=e=>{let t=e.key;if(t==="Process"||t==="Unidentified"||e.keyCode===229){let a=/^(?:Key|Digit|Numpad)(\w)$/.exec(e.code);t=a?a[1].toLowerCase():e.code==="Space"?" ":e.code}return I3[t]||t},B0=[],F3=B0,od=null,dl=e=>{od=e};function vt(e){return B0.push(e),document.documentElement.dataset.layer=e.name||"",()=>{let t=B0.indexOf(e);t>=0&&B0.splice(t,1),document.documentElement.dataset.layer=B0[B0.length-1]?.name||""}}var O3=e=>/^(TEXTAREA|INPUT)$/.test(e.target?.tagName)&&e.target.type!=="range";window.addEventListener("keydown",e=>{document.documentElement.classList.add("kbd");let t=B0[B0.length-1],a=ad(e);if(!t){od?.(a,e)&&(e.preventDefault(),e.stopImmediatePropagation());return}if(!t.passive){if(O3(e)){let o=e.target,s=o.selectionStart===o.selectionEnd&&(e.key==="ArrowUp"&&!o.selectionStart?"up":e.key==="ArrowDown"&&o.selectionStart===o.value.length?"down":"");e.key==="Escape"?t.key?.("back",e):s&&!e.isComposing&&t.key?.(s,e)&&e.preventDefault(),e.stopImmediatePropagation();return}if(e.stopImmediatePropagation(),!(e.ctrlKey&&e.key!=="Control"||e.metaKey)){if(e.repeat&&(a==="ok"||a==="back")&&!t.repeat){e.preventDefault();return}(t.key?.(a,e)!==!1||a==="ok"||a==="tab")&&e.preventDefault()}}},!0);window.addEventListener("keyup",e=>{let t=B0[B0.length-1];t&&!t.passive&&t.keyup?.(ad(e),e)},!0);window.addEventListener("pointerdown",()=>document.documentElement.classList.remove("kbd"),!0);function D0(e){let t=()=>typeof e=="function"?e():e,a=()=>[...t().querySelectorAll(".nav")].filter(n=>!n.disabled&&(n.offsetParent||n.ownerSVGElement&&n.getClientRects().length)),o=()=>{let n=document.activeElement;return t().contains(n)&&n.classList.contains("nav")?n:null},s=n=>{n&&(n.focus({preventScroll:!0}),n.scrollIntoView?.({block:"nearest",inline:"nearest"}))};return{focusFirst(n){let i=a();s(n&&i.find(r=>r.matches(n))||i[0])},key(n){let i=o();if(n==="ok")return i?i.click?i.click():i.dispatchEvent(new MouseEvent("click",{bubbles:!0})):this.focusFirst(),!0;let r={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[n];if(!r)return!1;if(!i)return this.focusFirst(),!0;if(i.type==="range"&&r[0]){let p=+i.step||1;return i.value=+i.value+r[0]*p,i.dispatchEvent(new Event("input",{bubbles:!0})),!0}let l=i.getBoundingClientRect(),c=l.x+l.width/2,h=l.y+l.height/2,f=null,d=1e9;for(let p of a()){if(p===i)continue;let u=p.getBoundingClientRect(),m=u.x+u.width/2-c,g=u.y+u.height/2-h,b=m*r[0]+g*r[1],x=Math.abs(m*r[1])+Math.abs(g*r[0]),v=r[0]?r[0]>0?u.left-l.right:l.left-u.right:r[1]>0?u.top-l.bottom:l.top-u.bottom;if(b<=2||v<-8)continue;let w=b+x*2.2;w<d&&(d=w,f=p)}return f&&s(f),!!f}}}var ml={};X(ml,{canvas2d:()=>yt,clamp:()=>Po,cnNum:()=>N3,fmtDate:()=>Bo,fmtTime:()=>pl,h:()=>_,hash:()=>St,kc:()=>H0,lerp:()=>W3,raf:()=>$3,rng:()=>Ne,svg:()=>Ut,wait:()=>at});function _(e,t,...a){let[o,...s]=e.split("."),n=document.createElement(o||"div");s.length&&(n.className=s.join(" ")),t&&(typeof t!="object"||t instanceof Node||Array.isArray(t))&&(a.unshift(t),t=null);for(let i in t||{}){let r=t[i];if(!(r==null||r===!1))if(i.startsWith("on"))n.addEventListener(i.slice(2),r);else if(i==="html")n.innerHTML=r;else if(i==="style"&&typeof r=="object")for(let l in r)l.startsWith("--")?n.style.setProperty(l,r[l]):n.style[l]=r[l];else n.setAttribute(i,r===!0?"":r)}for(let i of a.flat(9))i!=null&&i!==!1&&n.append(i);return n}var Ut=e=>{let t=document.createElement("template");return t.innerHTML=e.trim(),t.content.firstChild},H0=e=>_("kbd.kc",{"aria-hidden":"true"},e),at=e=>new Promise(t=>setTimeout(t,e)),$3=()=>new Promise(e=>requestAnimationFrame(e)),Po=(e,t=0,a=1)=>Math.min(a,Math.max(t,e)),W3=(e,t,a)=>e+(t-e)*a;function Ne(e=1){let t=e>>>0||1;return()=>{t=t+1831565813|0;let a=Math.imul(t^t>>>15,1|t);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}var St=e=>{let t=7;for(let a of String(e))t=Math.imul(t,31)+a.codePointAt(0)|0;return t>>>0},Bs="零一二三四五六七八九十";function N3(e){return e<=10?Bs[e]:e<20?"十"+(Bs[e%10]==="零"?"":Bs[e%10]):e<100?Bs[e/10|0]+"十"+(e%10?Bs[e%10]:""):String(e)}function pl(e){let t=e/60|0;return t<60?`${t} 分钟`:`${t/60|0} 小时 ${t%60} 分`}function Bo(e,t){let a=new Date(e),o=s=>String(s).padStart(2,"0");return`${a.getFullYear()}.${o(a.getMonth()+1)}.${o(a.getDate())}`+(t?` ${o(a.getHours())}:${o(a.getMinutes())}`:"")}function yt(e,t,a=Math.min(2,window.devicePixelRatio||1)){let o=document.createElement("canvas");o.width=Math.round(e*a),o.height=Math.round(t*a),o.style.width=e+"px",o.style.height=t+"px";let s=o.getContext("2d");return s.scale(a,a),[o,s]}var gl={};X(gl,{installTextures:()=>bl});function Ds(e,t,a){let o=document.createElement("canvas");o.width=e,o.height=t;let s=o.getContext("2d");return a(s,e,t),o.toDataURL("image/png")}function sd(e,t=90,a=.05){let o=Ne(e);return Ds(256,256,(s,n,i)=>{let r=s.createImageData(n,i);for(let l=0;l<n*i;l++){let c=o(),h=c<.5;r.data.set(h?[70,48,20,c*2*a*255*.55]:[255,252,240,(c-.5)*2*a*255],l*4)}s.putImageData(r,0,0),s.lineCap="round";for(let l=0;l<t;l++){let c=o()*n,h=o()*i,f=o()*6.28,d=5+o()*22;s.strokeStyle=o()<.6?`rgba(110,80,40,${.05+o()*.1})`:`rgba(255,255,250,${.2+o()*.3})`,s.lineWidth=.4+o()*.7;for(let[p,u]of[[0,0],[n,0],[-n,0],[0,i],[0,-i]])s.beginPath(),s.moveTo(c+p,h+u),s.quadraticCurveTo(c+p+Math.cos(f)*d*.5+o()*4,h+u+Math.sin(f)*d*.5,c+p+Math.cos(f)*d,h+u+Math.sin(f)*d),s.stroke()}})}function G3(){let e=Ne(5);return Ds(96,96,(t,a,o)=>{for(let s=0;s<o;s+=3)for(let n=0;n<a;n+=3){let i=(n+s)/3&1,r=.05+e()*.09;t.fillStyle=i?`rgba(255,255,230,${r})`:`rgba(0,10,5,${r*1.8})`,t.fillRect(n,s,i?3:2,i?2:3)}})}function _a(e,{lines:t=1,seed:a=3,weight:o=3}={}){let s=Ne(a),n=144;return Ds(n,n,i=>{i.fillStyle=e;let r=(l,c,h)=>{for(let f=0;f<4;f++){i.save(),i.translate(n/2,n/2),i.rotate(f*Math.PI/2),i.translate(-n/2,-n/2),i.beginPath();let d=[],p=[];for(let u=l-h;u<=n-l+h;u+=5)d.push([u,l+(s()-.5)*1.1]),p.push([u,l+c+(s()-.5)*c*.55]);i.moveTo(...d[0]),d.forEach(u=>i.lineTo(...u)),p.reverse().forEach(u=>i.lineTo(...u)),i.fill(),i.restore()}};r(4,o,1),t===2&&r(4+o+5,Math.max(1,o*.4),0)})}function nd(e,t=260){let a=Ne(e);return Ds(220,220,(o,s,n)=>{o.fillStyle="#fff",o.fillRect(0,0,s,n),o.globalCompositeOperation="destination-out";for(let i=0;i<t;i++)o.globalAlpha=.25+a()*.6,o.beginPath(),o.ellipse(a()*s,a()*n,.4+a()*1.5,.4+a()*1.1,a()*3,0,7),o.fill();for(let i=0;i<7;i++){let r=a()*s,l=a()*n,c=16+a()*34;for(let h of[-s,0,s])for(let f of[-n,0,n]){let d=r+h,p=l+f,u=o.createRadialGradient(d,p,0,d,p,c);u.addColorStop(0,"rgba(0,0,0,.34)"),u.addColorStop(1,"rgba(0,0,0,0)"),o.globalAlpha=1,o.fillStyle=u,o.fillRect(d-c,p-c,2*c,2*c)}}})}function ki(e,t){let a=Ne(t);return Ds(400,40,(o,s,n)=>{o.fillStyle=e;for(let i=0;i<26;i++){let r=5+i/26*(n-10),l=4+a()*14,c=s-4-a()*a()*70;o.globalAlpha=.55+a()*.45,o.beginPath(),o.moveTo(l,r),o.quadraticCurveTo(s/2,r+(a()-.5)*3,c,r+(a()-.5)*2),o.lineTo(c-6,r+1.7),o.quadraticCurveTo(s/2,r+2+(a()-.5)*3,l+3,r+1.8),o.fill()}})}var U3=[];function V3(e,t,a){try{let[o,s]=a.split(","),n=atob(s),i=new Uint8Array(n.length);for(let c=0;c<n.length;c++)i[c]=n.charCodeAt(c);let r=URL.createObjectURL(new Blob([i],{type:o.slice(5,o.indexOf(";"))})),l=new Image;U3.push(l),l.onload=()=>(l.decode?l.decode():Promise.resolve()).catch(()=>{}).then(()=>e.style.setProperty(t,`url("${r}")`)),l.onerror=()=>URL.revokeObjectURL(r),l.src=r}catch{}}function bl(e=document.documentElement){let t=(a,o)=>{e.style.setProperty(a,`url("${o}")`),V3(e,a,o)};t("--tx-paper",sd(11)),t("--tx-paper2",sd(29,150,.07)),t("--tx-cloth",G3()),t("--bd-ink",_a("#1c1a1a")),t("--bd-ink2",_a("#1c1a1a",{lines:2,seed:8})),t("--bd-red",_a("#c8402f",{lines:2,seed:4,weight:2.6})),t("--bd-red1",_a("#c8402f",{seed:14,weight:2.4})),t("--bd-blue",_a("#1f3a5f",{lines:2,seed:6,weight:2.8})),t("--bd-blue1",_a("#1f3a5f",{seed:16})),t("--bd-cream",_a("#f3ecdc",{seed:9,weight:2.4})),t("--bd-green",_a("#5d7a52",{seed:19})),t("--mk-ink",nd(2)),t("--mk-ink2",nd(7,520)),t("--br-gold",ki("#e0a83a",3)),t("--br-red",ki("#c8402f",5)),t("--br-ink",ki("#1c1a1a",6)),t("--br-blue",ki("#1f3a5f",8))}var Xl={};X(Xl,{createChoice:()=>Vl,createDialog:()=>Ul});var $l={};X($l,{INKS:()=>Hl,artStamp:()=>jl,hasArt:()=>t4,hasPortrait:()=>Ti,headEl:()=>Gs,ico:()=>Ht,inkOf:()=>E0,itemEl:()=>Io,jiamaEl:()=>za,ornamentEl:()=>Us,outfitOf:()=>Ns,portraitEl:()=>I0,portraitSrc:()=>Il,postmark:()=>Jt,setArt:()=>Dl,waxSeal:()=>Ol});var vl={};X(vl,{stampPrints:()=>xl});var X3=[[-1.02,38,6.2],[-.36,52,5.4],[-.1,57,5.6],[.15,54,5.4],[.42,46,4.9]],id=(e,t,a,o,s,n)=>{e.save(),e.translate(t,a),e.rotate(o),e.scale(s*n,n),e.beginPath(),e.ellipse(0,0,20.5,23,0,0,7);for(let[i,r,l]of X3){let c=r-17;e.moveTo(0,0),e.ellipse(Math.sin(i)*c,-Math.cos(i)*c,l,17,i,0,7)}e.fill(),e.restore()},mt=[230,330,300,200],rd=new Map;function K3(e,t){let a=t,o=rd.get(a);if(o?.src===e)return o.c;let s=()=>{let v=document.createElement("canvas");return v.width=mt[2],v.height=mt[3],v},n=s(),i=n.getContext("2d",{willReadFrequently:!0}),r=e.width/768;i.drawImage(e,mt[0]*r,mt[1]*r,mt[2]*r,mt[3]*r,0,0,mt[2],mt[3]);let l=i.getImageData(0,0,mt[2],mt[3]),c=l.data,h=s(),f=h.getContext("2d",{willReadFrequently:!0}),d={...bi[t],...Lo.F.expr?.[t]||{}},[p,u]=Lo.neck,[m,g,b]=Lo.head;f.translate(-mt[0],-mt[1]),f.translate(p,u),f.rotate((bi[t]?.tilt||0)*(Lo.tiltK??1)),f.translate(-p,-u),f.translate(m,g+(d.dy||0)),f.scale(b,b),f.save(),f.beginPath();for(let v of ff(Lo.F.contour))(v.pts||v).forEach(([y,k],M)=>{let T=-4+(y+4)*.965,z=k>0?k*.965:k;M?f.lineTo(T,z):f.moveTo(T,z)});f.closePath(),f.clip(),f.fillStyle="#000",id(f,-56,72,-.26,-1,.8),id(f,60,70,.26,1,.7),f.restore();let x=f.getImageData(0,0,mt[2],mt[3]).data;for(let v=0;v<x.length;v+=4){let w=c[v],y=c[v+1],k=c[v+2],M=v/4/mt[2]|0,T=v/4%mt[2],z=Math.min(1,Math.max(0,(w-k-34)/22))*Math.min(1,Math.max(0,(w-150)/50))*Math.min(1,Math.max(0,(y-70)/50)),q=.88+.12*Math.sin(T*.23+Math.sin(M*.19)*2)*Math.sin(M*.31),E=x[v+3]*z*.86*q;c[v]=46,c[v+1]=104,c[v+2]=176,c[v+3]=E}return i.putImageData(l,0,0),rd.set(a,{src:e,c:n}),n}function xl(e,t,a,o,s="normal"){let n=K3(o,bi[s]?s:"normal"),i=t/768,r=a/1024;e.save(),e.globalCompositeOperation="source-atop",e.imageSmoothingQuality="high",e.drawImage(n,mt[0]*i,mt[1]*r,mt[2]*i,mt[3]*r),e.restore()}var Cl={};X(Cl,{DEFAULT_SETTINGS:()=>cd,S:()=>S,SLOTS:()=>_i,VERSION:()=>Q3,addItem:()=>sa,addJiama:()=>Os,collect:()=>Ma,decodeCode:()=>qi,emitState:()=>Ho,exportCode:()=>Tl,flag:()=>Z3,futureLetter:()=>Rl,importCode:()=>El,join:()=>jo,latestSlot:()=>Ws,leave:()=>Ml,load:()=>ql,member:()=>zi,newMember:()=>kl,onState:()=>Is,peek:()=>na,putFuture:()=>Al,rememberFuture:()=>Sl,removeSave:()=>Y3,resetState:()=>_l,restore:()=>zl,save:()=>eo,saveSettings:()=>Fs,setFlag:()=>j0,snapshot:()=>$s,storage:()=>Ve});var Q3=1,js="dengfengting.",_i=["auto","1","2","3"],Hs=new Map,Do=new Set,ld=/[?&]play=/.test(globalThis.location?.search||""),Ve={ok:!0,get(e){if(Do.has(e))return Hs.get(e);try{let t=localStorage.getItem(js+e);if(t!=null)return t}catch{this.ok=!1}return Hs.has(e)?Hs.get(e):null},set(e,t){if(Hs.set(e,t),ld)return Do.add(e),!0;try{return localStorage.setItem(js+e,t),Do.delete(e),this.ok=!Do.size,!0}catch{return Do.add(e),this.ok=!1,!1}},del(e){if(Hs.delete(e),Do.delete(e),!ld)try{localStorage.removeItem(js+e)}catch{this.ok=!1}}};try{localStorage.setItem(js+"probe","1"),localStorage.removeItem(js+"probe")}catch{Ve.ok=!1}var cd={music:.8,sfx:.9,amb:.7,textSpeed:1,autoPlay:!1,quality:"auto",fps:60,autoTiming:!1,difficulty:"standard",reduceMotion:!1,shake:!0};function kl(e,t=1){return{id:e,lv:t,exp:0,hp:null,skills:[]}}function hd(){return{v:1,ch:0,flags:{},seen:{},party:[kl("zhouyi")],inv:{},jiama:{owned:{},equipped:{zhouyi:[null,null,null],xiaoman:[null,null,null],ayun:[null,null,null]}},money:0,cats:[],benches:[],stamps:[],cards:[],letters:{},quests:{},goal:"",goalAt:null,goalMap:null,ticket:"明早 09:00",visited:{},map:null,pos:null,future:null,playtime:0,savedAt:0}}var S=hd();S.settings={...cd};try{Object.assign(S.settings,JSON.parse(Ve.get("settings")||"{}"))}catch{}var yl=new Set;function Is(e){return yl.add(e),()=>yl.delete(e)}function Ho(e){for(let t of yl)try{t(e)}catch(a){console.error(a)}}function Fs(){Ve.set("settings",JSON.stringify(S.settings)),Ho("settings")}function Mi(e){let t=S.settings,a=hd();for(let o of Object.keys(S))delete S[o];Object.assign(S,a,e,{settings:t});for(let o of S.party)for(let s of S.away?.[o.id]?.skills||[])o.skills.includes(s)||o.skills.push(s);S.flags.c5_sit&&!S.benches.includes("haidi")&&S.benches.push("haidi"),S.jiama={owned:{},...e.jiama,equipped:{...a.jiama.equipped,...e.jiama?.equipped||{}}}}function _l(){Mi({}),Ho("new")}var Z3=e=>S.flags[e]??0;function j0(e,t=!0){S.flags[e]=t}function sa(e,t=1){return S.inv[e]=Math.max(0,(S.inv[e]||0)+t),S.inv[e]||delete S.inv[e],S.inv[e]||0}function Os(e,t=1){return S.jiama.owned[e]=(S.jiama.owned[e]||0)+t}var zi=e=>S.party.find(t=>t.id===e);function jo(e,t){if(!zi(e)){let a=t??Math.max(1,...S.party.map(s=>s.lv)),o=S.away?.[e];S.party.push(o?{...o,...o.lv<a?{lv:a,exp:0}:{},hp:null}:kl(e,a)),o&&delete S.away[e]}S.jiama.equipped[e]||=[null,null,null]}function Ml(e){let t=S.party.findIndex(a=>a.id===e);t>=0&&((S.away||={})[e]=S.party[t],S.party.splice(t,1))}function Ma(e,t){return S[e].includes(t)?!1:(S[e].push(t),!0)}function $s(){let{settings:e,...t}=S;return JSON.parse(JSON.stringify(t))}function zl(e){Mi(JSON.parse(JSON.stringify(e))),Ho("restore")}function eo(e="auto"){return S.savedAt=Date.now(),Ve.set("save."+e,JSON.stringify($s()))}function na(e){let t=Ve.get("save."+e);if(!t)return null;try{return JSON.parse(t)}catch{return null}}function ql(e="auto"){let t=na(e);return t?(Mi(t),Ho("load"),!0):!1}function Y3(e){Ve.del("save."+e)}function Ws(){let e=null,t=-1;for(let a of _i){let o=na(a);o&&o.savedAt>t&&(t=o.savedAt,e=a)}return e}var wl="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";function fd(e){let t=2166136261;for(let a of e)t^=a,t=Math.imul(t,16777619);return(t>>>0).toString(36).padStart(7,"0")}function J3(e){let t=[],a=0,o=0,s=(c,h)=>{for(let f=h-1;f>=0;f--)a=a<<1|c>>f&1,++o===6&&(t.push(wl[a]),a=0,o=0)},n=new Map,i=257,r=9,l=-1;for(let c of e){if(l<0){l=c;continue}let h=l*256+c,f=n.get(h);if(f!==void 0){l=f;continue}s(l,r),i<65535&&(n.set(h,i++),i>1<<r&&r++),l=c}return l>=0&&(s(l,r),i<65535&&(i++,i>1<<r&&r++)),s(256,r),o&&t.push(wl[a<<6-o]),t.join("")}function e4(e){let t=0,a=0,o=0,s=h=>{let f=0;for(;h--;){if(!o){let d=wl.indexOf(e[t++]);if(d<0)throw new Error("存档码不完整");a=d,o=6}f=f<<1|a>>--o&1}return f},n=[];for(let h=0;h<256;h++)n[h]=[h];n[256]=null;let i=9,r=257,l=null,c=[];for(;;){let h=s(i);if(h===256)break;let f=n[h];if(!f){if(!l||h!==r-1)throw new Error("存档码损坏");f=[...l,l[0]]}l&&(n[r-1]=[...l,f[0]]);for(let d of f)c.push(d);l=f,r<65535&&(r++,r>1<<i&&i++)}return new Uint8Array(c)}function Tl(){let e=new TextEncoder().encode(JSON.stringify($s()));return`DFT1.${fd(e)}.${J3(e)}`}function qi(e){let t=String(e).replace(/\s+/g,"").match(/DFT(\d+)\.([0-9a-z]+)\.([\w-]+)/);if(!t)throw new Error("这不像是一份存档码");let a;try{a=e4(t[3])}catch{throw new Error("存档码抄漏了，或者抄错了")}if(fd(a)!==t[2])throw new Error("存档码抄漏了，或者抄错了");return JSON.parse(new TextDecoder().decode(a))}function El(e){return Mi(qi(e)),S.future&&Sl(S.future),Ho("load"),!0}function Sl(e){Ve.set("future",JSON.stringify(e))}function Rl(){try{return JSON.parse(Ve.get("future")||"null")}catch{return null}}function Al(e){S.future=e,Sl(e)}var Ll={};X(Ll,{ico:()=>Ht});var dd={letter:'<path d="M4 11 44 9.5 44.6 38 3.6 39.4Z"/><path class="c" d="M7 14 24 28.5 41 13M7.5 36 18.5 25M40.6 35 29.5 24.5"/>',jiama:'<path d="M12 3 36.5 3.6 36 45 11.4 44.4Z"/><path class="c" d="M15.5 7H33V41H15.3Z"/><path class="c f" d="M18 32c1-7 3-9 6-9l1-7 3-4 2 4 2 3-3 1-1 5 2 8h-2l-2-6h-3l-1 6Z"/>',food:'<path d="M6 21h36c0 9-5 15-10 17v4H16v-4C11 36 6 30 6 21Z"/><path class="c" d="M10 25h28M14 30h19"/><path class="s" d="M17 17c-3-4 3-5 0-10M25 17c-3-4 3-5 0-10M33 17c-3-4 3-5 0-10"/>',people:'<path d="M24 4c6 0 9 5 8.5 11-.4 6-4 10-8.5 10s-8-4-8.5-10C15 9 18 4 24 4ZM6 45c0-12 7-17 18-17s18 5 18 17Z"/><path class="c" d="M19.5 14.5h2.5M26 14.5h2.5M24 30v14M17 32l7 6 7-6"/>',book:'<path d="M5 8c8-3 14-2 19 2 5-4 11-5 19-2v32c-8-3-14-2-19 2-5-4-11-5-19-2Z"/><path class="c" d="M24 12v28M9 14c5-1 8 0 11 2M9 21c5-1 8 0 11 2M9 28c5-1 8 0 11 2M39 14c-5-1-8 0-11 2M39 21c-5-1-8 0-11 2M39 28c-5-1-8 0-11 2"/>',map:'<path d="M4 9 17 5 31 10 44 6V39L31 43 17 38 4 42Z"/><path class="c" d="M17 9V34M31 14V39M7 33l6-10 3 5M34 17c4 4-2 8 3 14"/>',gear:'<path d="M20 4h8l1 6 5 2 5-3 5 6-4 5 1 5 6 2-1 8-6 1-3 4 2 6-7 3-4-5h-6l-4 5-7-3 2-6-3-4-6-1-1-8 6-2 1-5-4-5 5-6 5 3 5-2Z" transform="translate(1.5 1) scale(.94)"/><circle class="c f" cx="24" cy="26" r="7"/>',save:'<path d="M8 6h29l5 6v30H7Z"/><path class="c f" d="M14 8h17v11H14ZM13 26h22v13H13Z"/><path d="M25 9h4v8h-4Z"/><path class="s" d="M17 30h14M17 34.5h10"/>',bag:'<path d="M5 19 9 9h30l4 10-1 23H6Z"/><path class="c" d="M7 19h34M10 13h28M24 19v9"/><path class="c f" d="M18 25h12l-1.5 9h-9Z"/><path d="M22 27h4v4h-4Z"/><path class="s" d="M14 9c0-8 20-8 20 0"/>',pin:'<path d="M24 3c10 0 16 7 15 15-1 9-10 16-15 27C19 34 10 27 9 18 8 10 14 3 24 3Z"/><circle class="c f" cx="24" cy="18" r="6"/>',close:'<path d="M9 5 24 20 39 4l5 6L30 25 44 39l-6 5L24 30 9 44l-5-6L18 24 4 10Z"/>',auto:'<path d="M8 6 40 23 40 26 8 43Z"/><path class="c" d="M14 15v18M20 18v12"/>',fast:'<path d="M3 8 23 24 3 40ZM24 8 45 24 24 40Z"/>',log:'<path d="M9 4h30v40H9Z"/><path class="c" d="M14 12h20M14 19h20M14 26h20M14 33h12"/>',heart:'<path d="M24 43C10 32 4 25 5 16 6 7 18 5 24 14 30 5 42 7 43 16c1 9-5 16-19 27Z"/><path class="c" d="M12 14c-2 3-1 7 1 10"/>',talk:'<path d="M5 8h38v26H25L14 43v-9H5Z"/><path class="c" d="M12 17h24M12 24h17"/>',look:'<path d="M2 24C10 11 38 11 46 24 38 37 10 37 2 24Z"/><circle class="c f" cx="24" cy="24" r="8.5"/><circle cx="24" cy="24" r="4.5"/>',sit:'<path d="M5 22h38v7H5ZM8 29h6v14H8ZM34 29h6v14h-6ZM5 8h38v5H5ZM5 15h38v4H5Z"/>',pet:'<path d="M10 20C8 12 9 6 10 4l8 7h12l8-7c1 2 2 8 0 16 3 8 0 22-14 23C10 42 7 28 10 20Z"/><path class="c" d="M17 22v4M31 22v4M22 30h4l-2 3ZM5 28l9 2M43 28l-9 2"/>',take:'<path d="M16 25V9c0-4 5-4 5 0v11-14c0-4 6-4 6 0v14-11c0-4 5-4 5 0v13l1-5c1-4 6-3 5 1l-4 18c-1 5-4 8-10 8s-9-2-11-6L8 28c-2-4 3-6 5-3Z"/>',door:'<path d="M9 4h30v40H9Z"/><path class="c" d="M24 6v36M20 24v4M28 24v4M13 9h7v9h-7ZM28 9h7v9h-7Z"/>',star:'<path d="M24 3 30 17l15 1-11 10 4 16-14-8-14 8 4-16L3 18l15-1Z"/>',lock:'<path d="M10 21h28v22H10Z"/><path class="s" d="M16 21v-8c0-10 16-10 16 0v8" style="stroke-width:5"/><path class="c f" d="M22 28h4v8h-4Z"/>',next:'<path d="M8 12c10 3 22 3 32 0L25 38Z"/>',coin:'<circle cx="24" cy="24" r="20"/><path class="c f" d="M17 17h14v14H17Z"/><path class="c" d="M24 6v6M24 36v6M6 24h6M36 24h6"/>'};function Ht(e,t){let a=Ut(`<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${dd[e]||dd.star}</svg>`);return t&&(a.style.width=a.style.height=t+"px"),a}var v0=null,Dl=e=>{v0=e},t4=()=>!!v0,Hl={zhouyi:"#3d4a57",xiaoman:"#1f3a5f",ayun:"#6d8aa0",anai:"#5d7a52",luozong:"#7a5b2e",akun:"#a0522d",sufen:"#28507d",sufen_young:"#28507d",luyiming:"#5f7f7a",duansanye:"#4c6a6e",dapeng:"#c06a2a",xiaolin:"#6b6f8a",cormorant:"#2b2b30",shiluozi:"#6b6b63",monk:"#55505c"},a4=new Set(Object.keys(Hl)),E0=e=>Hl[e]||"#6a5a48",Ti=e=>a4.has(e)||!!v0?.PORTRAIT_IDS?.includes(e),jl=(e,t)=>{try{return v0?.icon?.(e,t)||null}catch{return null}},Pl=new Map,Ns=e=>e==="zhouyi"&&S.flags.outfit==="postbag"?{variant:"postbag"}:e==="anai"&&(S.ch>=5||S.flags.c4_done)&&(S.map==="pier"||S.map==="seabed")?{variant:"uniform"}:void 0;function Il(e,t="normal",a){a=Ns(e)||a;try{let s=v0?.portrait?.(e,t,a);if(s)return s}catch(s){Fl("portrait "+e,s)}let o=e;return Pl.has(o)||Pl.set(o,s4(e)),Pl.get(o)}function I0(e,t,a,o){if(o&&v0?.portraitLater&&Ti(e)){let l=v0.portraitLater(e,t,Ns(e));if(l?.then){let[c,h]=yt(Math.round(a*.75),a);return pd(c,l.then(()=>{let f=I0(e,t,a);h.setTransform(1,0,0,1,0,0),h.drawImage(f,0,0,c.width,c.height)})),c}}let s=Il(e,t),n=Math.round(a*s.width/s.height),[i,r]=yt(n,a);return r.imageSmoothingQuality="high",r.drawImage(s,0,0,n,a),e==="xiaoman"&&S.flags.xm_prints&&xl(r,n,a,s,t),i}function Gs(e,t,a,o="normal",s=1.75){let n=Il(e,o),[i,r]=yt(t,a),l=o4(n),c=l.w*s,h=c*a/t;return r.imageSmoothingQuality="high",r.drawImage(n,l.cx-c/2,l.top-h*.06,c,h,0,0,t,a),i}var Bl=new WeakMap;function o4(e){if(Bl.has(e))return Bl.get(e);let t=96,a=document.createElement("canvas");a.width=t,a.height=t;let o=a.getContext("2d",{willReadFrequently:!0});o.drawImage(e,0,0,t,t);let s=o.getImageData(0,0,t,t).data,n=0,i=p=>{let u=-1,m=0;for(let g=0;g<t;g++)s[(p*t+g)*4+3]>60&&(u<0&&(u=g),m=g);return u<0?null:[u,m]};for(;n<t&&!i(n);)n++;let r=0,l=0,c=0;for(let p=n+6;p<n+26&&p<t;p++){let u=i(p);u&&(r+=(u[0]+u[1])/2,l+=u[1]-u[0],c++)}let h=e.width/t,f=e.height/t,d=c?{cx:r/c*h,w:Math.max(l/c*h,e.width*.3),top:n*f}:{cx:e.width/2,w:e.width*.5,top:0};return Bl.set(e,d),d}function s4(e){let t=document.createElement("canvas");t.width=720,t.height=1024;let a=t.getContext("2d"),o=E0(e),s=Ne(St(e)),n=(i,r)=>{a.beginPath(),i.forEach(([l,c],h)=>{let f=i[(h+1)%i.length];h?a.quadraticCurveTo(l,c,(l+f[0])/2,(c+f[1])/2):a.moveTo((l+f[0])/2,(c+f[1])/2)}),a.closePath(),a.fillStyle=r,a.fill(),a.lineWidth=12,a.strokeStyle="#1c1a1a",a.lineJoin="round",a.stroke()};n([[90,1100],[110,760],[230,640],[360,660],[490,640],[610,760],[630,1100]],o),n([[300,520],[300,690],[360,740],[420,690],[420,520]],"#ecd3b4"),n([[200,330],[210,180],[360,130],[510,180],[520,330],[470,500],[360,580],[250,500]],"#f0dabd"),n([[170,380],[170,170],[330,60],[520,90],[560,240],[540,380],[500,260],[380,230],[240,260]],"#1c1a1a"),a.fillStyle="#1c1a1a";for(let i of[290,430])a.beginPath(),a.ellipse(i,370,15,23,0,0,7),a.fill();a.lineWidth=9,a.beginPath(),a.moveTo(325,470),a.quadraticCurveTo(360,485,398,468),a.stroke(),a.strokeStyle="rgba(243,236,220,.8)",a.lineWidth=6;for(let i=0;i<16;i++){let r=160+s()*400,l=780+s()*220;a.beginPath(),a.moveTo(r,l),a.lineTo(r+30+s()*40,l+60),a.stroke()}return t}function pd(e,t){e.style.opacity=0,e.style.transition="opacity .25s",t.then(()=>{e.style.opacity=1},()=>{e.style.opacity=1})}function za(e,t,a,o){let s=null;if(o&&v0?.jiamaThumb){if(s=v0.jiamaThumb(e),s?.then){let[l,c]=yt(t,a);return pd(l,s.then(h=>{if(!h)return;c.imageSmoothingQuality="high";let f=Math.min(t/h.width,a/h.height);c.drawImage(h,(t-h.width*f)/2,(a-h.height*f)/2,h.width*f,h.height*f)})),l}}else try{s=v0?.jiamaArt?.(e)}catch(l){Fl("jiama "+e,l)}let[n,i]=yt(t,a);if(s){i.imageSmoothingQuality="high";let l=Math.min(t/s.width,a/s.height);return i.drawImage(s,(t-s.width*l)/2,(a-s.height*l)/2,s.width*l,s.height*l),n}i.scale(t/120,a/180);let r=Ne(St(e));i.fillStyle=["#e7c56b","#f0e2c4","#e2a08c","#d9dcc0"][St(e)%4],i.fillRect(0,0,120,180),i.strokeStyle="#1c1a1a",i.lineWidth=4,i.strokeRect(8,8,104,164),i.lineWidth=1.5,i.strokeRect(14,14,92,152),i.fillStyle="#1c1a1a",i.beginPath(),i.moveTo(30,130),i.quadraticCurveTo(30,85,62,86),i.lineTo(72,48),i.lineTo(94,60),i.lineTo(82,74),i.lineTo(84,104),i.lineTo(92,136),i.lineTo(80,136),i.lineTo(70,112),i.lineTo(46,112),i.lineTo(42,138),i.closePath(),i.fill(),i.lineWidth=2;for(let l=0;l<14;l++){i.beginPath();let c=20+r()*74,h=22+r()*20;i.moveTo(c,h),i.lineTo(c+8,h+3),i.stroke()}return n}function Io(e,t){for(let i of["item:"+e,e])try{let r=v0?.icon?.(i,t*2);if(r)return n4(r,t)}catch{}let[a,o]=yt(t,t),s=Ne(St(e)),n=t/64;return o.scale(n,n),o.fillStyle=["#c8402f","#e0a83a","#5d7a52","#1f3a5f","#a8663a"][St(e)%5],o.strokeStyle="#1c1a1a",o.lineWidth=3.5,o.beginPath(),o.ellipse(32,36,21+s()*4,16+s()*5,s()-.5,0,7),o.fill(),o.stroke(),o.strokeStyle="rgba(243,236,220,.85)",o.lineWidth=2.5,o.beginPath(),o.moveTo(20,32),o.quadraticCurveTo(30,24,42,30),o.stroke(),a}function n4(e,t){if(e instanceof SVGElement)return e=e.cloneNode(!0),e.style.width=e.style.height=t+"px",e;if(typeof e=="string")return Ut(e);let[a,o]=yt(t,t),s=Math.min(t/e.width,t/e.height);return o.imageSmoothingQuality="high",o.drawImage(e,(t-e.width*s)/2,(t-e.height*s)/2,e.width*s,e.height*s),a}function Us(e,t,a,o){let s=null;try{s=v0?.ornament?.(e,o)}catch(r){Fl("ornament "+e,r)}if(!s)return null;if(s instanceof SVGElement)return s=s.cloneNode(!0),s.style.width=t+"px",s;t||(t=a*s.width/s.height),a||=t*s.height/s.width;let[n,i]=yt(t,a);return i.imageSmoothingQuality="high",i.drawImage(s,0,0,t,a),n}var ud=new Set;function Fl(e,t){ud.has(e)||(ud.add(e),console.warn("[art] "+e,t?.message))}function Jt({top:e="云南大理",mid:t="",bottom:a="有信慢递",color:o="#1f3a5f",size:s=92,waves:n=!0,rot:i=-12}={}){let r="pm"+Math.random().toString(36).slice(2,8),l=n?210:104,c=n?[0,1,2,3,4].map(f=>`<path d="M98 ${30+f*11}c14-8 14 8 28 0s14 8 28 0 14 8 28 0 14 8 26 0" stroke-width="2.2"/>`).join(""):"";return Ut(`<svg class="postmark" viewBox="0 0 ${l} 104" width="${s*l/104}" height="${s}" style="transform:rotate(${i}deg);color:${o}">
  <g fill="none" stroke="currentColor"><circle cx="52" cy="52" r="48" stroke-width="3.2"/><circle cx="52" cy="52" r="32.5" stroke-width="1.6"/>${c}</g>
  <g fill="currentColor" font-family="WenKai,serif" font-weight="700" text-anchor="middle"><path id="${r}a" d="M15 52a37 37 0 0 1 74 0" fill="none"/><path id="${r}b" d="M7.5 52a44.5 44.5 0 0 0 89 0" fill="none"/>
  <text font-size="11.5" letter-spacing="3"><textPath href="#${r}a" startOffset="50%">${e}</textPath></text><text font-size="9" letter-spacing="2"><textPath href="#${r}b" startOffset="50%">${a}</textPath></text>
  <text x="52" y="56" font-size="13">${t}</text></g></svg>`)}function Ol(e=84,t="信",a="#a82f22"){let o=Ne(St(t)+3),s="";for(let n=0;n<=22;n++){let i=n/22*6.283,r=43+(n%22?o()*6:3);s+=(n?"L":"M")+(50+Math.cos(i)*r).toFixed(1)+" "+(50+Math.sin(i)*r).toFixed(1)}return Ut(`<svg class="wax" viewBox="0 0 100 100" width="${e}" height="${e}"><path d="${s}Z" fill="${a}" stroke="${a}" stroke-width="8" stroke-linejoin="round"/><circle cx="50" cy="50" r="33" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M22 36c7-12 20-17 32-16" stroke="#fff" stroke-opacity=".4" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="50" cy="51" r="31" fill="#000" fill-opacity=".1"/><text x="50" y="65" font-size="40" font-weight="700" font-family="WenKai,serif" text-anchor="middle" fill="#000" fill-opacity=".34">${t}</text><text x="49" y="63.5" font-size="40" font-weight="700" font-family="WenKai,serif" text-anchor="middle" fill="#f0b9a0" fill-opacity=".85">${t}</text></svg>`)}var Gl={};X(Gl,{ff:()=>$e,hold:()=>Nl,tapSkip:()=>Ei});var to=0,Vs=!1,$e={sticky:!1,get on(){return $e.sticky||Vs||to>0&&performance.now()-to>420},get held(){return to?performance.now()-to:0},key(e){Vs=e},release(){to=0,Vs=!1},reset(){$e.sticky=!1,Vs=!1}},i4=".catch, .stcatch, .note .pp";addEventListener("pointerdown",e=>{to=e.target.closest?.(i4)?performance.now():0},!0);for(let e of["pointerup","pointercancel"])addEventListener(e,()=>{setTimeout(()=>{to=0})},!0);addEventListener("keyup",()=>{Vs=!1},!0);addEventListener("blur",e=>{e.target===window&&$e.release()});var Wl=new Set,Ei=()=>{for(let e of[...Wl])e()};function Nl(e,{tap:t=!0,until:a}={}){return new Promise(o=>{let s=performance.now(),n=!1,i=h=>{n||(n=!0,clearInterval(l),clearTimeout(c),Wl.delete(r),o(h))},r=()=>{t&&performance.now()-s>60&&i(!0)},l=setInterval(()=>{$e.on&&i(!0)},40),c=setTimeout(()=>i(!1),e);Wl.add(r),a?.then(()=>i(!1)),$e.on&&i(!0)})}var md=[62,34,17,0],Si={"，":90,"、":70,"。":240,"！":220,"？":240,"；":160,"：":120,"…":110,"—":60,"\n":200};function Ul(e,t){let a=_("div.por.l"),o=_("div.por.r"),s=_("div.nm.stampname.ink"),n=_("div.tx"),i=_("div.nx",Ht("next")),r=_("div.pm"),l=($,V,le,ce)=>_("button",{"aria-label":V,title:`${V} ${le}`,onclick:Y=>{Y.stopPropagation(),ce()}},Ht($),H0(le)),c=l("auto","自动播放","T",()=>T(!S.settings.autoPlay)),h=l("fast","快进","F",()=>M()),f=l("log","回看","H",()=>fe.openLog()),d=_("div.note.lift",_("div.pp.sheet",r,_("div.rule"),n,i),s),p=_("div.catch"),u=_("div.dlg",p,a,o,d,_("div.tools",c,h,f));e.append(u);let m=[],g=!1,b=null,x=0,v=null,w=0,y={l:null,r:null},k=()=>$e.on||t.opts.fast;function M(){$e.sticky=!$e.sticky,h.classList.toggle("act",$e.sticky)}function T($){S.settings.autoPlay=$,c.classList.toggle("act",$),Fs(),$&&v?.done&&K()}c.classList.toggle("act",S.settings.autoPlay);function z(){g||(g=!0,u.classList.add("open"),t.hud.hide("dialog"),b=vt({name:"dialog",repeat:!0,key($,V){if(V.repeat&&/^(up|down|left|right)$/.test($))return!0;if($==="ok"||$==="down"||$==="right")V.repeat?$e.key(!0):A();else if($==="skip")$e.key(!0);else if($==="log"||$==="up")fe.openLog();else if($==="t"||$==="T"||$==="prev")V.repeat||T(!S.settings.autoPlay);else if($==="f"||$==="F")V.repeat||M();else return!1;return!0},keyup($){($==="skip"||$==="ok")&&$e.key(!1)}}),x=setInterval(()=>{u.classList.toggle("ff",$e.on),$e.on&&v&&(v.done?U():j())},50))}function q(){let $=(t.game?.mapDef?.name||"大理").replace(/[·・].*/,"").slice(0,5);r.dataset.n!==$&&(r.dataset.n=$,r.replaceChildren(Jt({top:$,mid:S.ch<1?"23:47":"有信",bottom:"慢 递",size:96,rot:-9})))}function E($,V,le){let ce=$==="l"?a:o,Y=y[$];if(Y?.id===V&&Y.expr===le)return;let ge=Y?.id===V;y[$]={id:V,expr:le};let he=Math.min(1024,Math.round(innerHeight*(innerHeight<520?.72:innerWidth<innerHeight?.38:.6)));ce.replaceChildren(I0(V,le,he)),ge?(ce.classList.remove("hop"),ce.offsetWidth,ce.classList.add("hop")):(ce.classList.remove("in","talk"),ce.offsetWidth)}function C($,V,le){if(!Ti($))return a.classList.remove("talk"),o.classList.remove("talk"),null;let ce=$==="zhouyi"?"l":"r";if($!=="zhouyi")y.l?.id===$||y.r&&y.r.id!==$&&!y.l?ce="l":y.r&&y.r.id!==$&&y.l&&y.l.id!=="zhouyi"&&(ce=R==="l"?"r":"l");else if(y.l&&y.l.id!=="zhouyi"){o.classList.remove("in","talk"),y.r=null;let he=y.l;E("r",he.id,he.expr),o.classList.add("in")}E(ce,$,V),R=ce;let Y=ce==="l"?a:o,ge=ce==="l"?o:a;return Y.classList.add("in","talk"),Y.classList.toggle("think",!!le),ge.classList.remove("talk","think"),ce}let R="l";function P($){let V=parseFloat(getComputedStyle(n).fontSize)*1.025,le=n.clientWidth||600,ce=parseFloat(getComputedStyle(n).lineHeight),Y=Math.max(2,Math.floor((parseFloat(getComputedStyle(n).maxHeight)+2)/ce)),ge=Math.floor(le/V),he=[],ye="",Ee=0,oe=0,Ke=-1;for(let Oe of $){let Zt=Oe.charCodeAt(0)<11904&&!/[…—“”]/.test(Oe)?.56:1;if(Oe===`
`?(Ee++,oe=0):oe+Zt>ge?(Ee++,oe=Zt):oe+=Zt,Ee>=Y){let Nt=Ke>ye.length*.4?Ke:ye.length;he.push(ye.slice(0,Nt)),ye=ye.slice(Nt),Ee=0,oe=0,Ke=-1;for(let tt of ye){let Se=tt.charCodeAt(0)<11904?.56:1;oe+Se>ge?(Ee++,oe=Se):oe+=Se}if(Oe===`
`)continue}ye+=Oe,/[。！？…；，”]/.test(Oe)&&(Ke=ye.length)}return ye&&he.push(ye),he}function L($,V,le,ce){n.replaceChildren();let Y=V?_("div"):n;V&&n.append(Y),le&&Y.append(_("i.from",{style:{fontStyle:"normal"}},le));let ge=[],he=null,ye=null;for(let Ee of $){if(Ee==="*"){he=he?null:Y.appendChild(_("b"));continue}let oe=document.createElement("span");oe.textContent=Ee,Ee==="（"&&!ce&&!V&&(ye=Y.appendChild(_("i.tiny"))),(ye||he||Y).append(oe),ge.push(oe),Ee==="）"&&(ye=null)}return ge}function H($,{flex:V,from:le,voice:ce,inner:Y}){return new Promise(ge=>{clearTimeout(w),d.classList.remove("done"),v={spans:L($,V,le,Y),i:0,done:!1,resolve:ge,n:$.length,born:performance.now(),voice:ce},k()||md[S.settings.textSpeed]===0?j():N()})}function N(){if(!v||v.done)return;let $=v.spans[v.i++];if(!$)return j();$.classList.add("v"),v.voice&&v.i%2&&$.textContent.trim()&&!Si[$.textContent]&&t.snd("type",{vol:G?.12:.35,rate:v.voice});let V=v.spans[v.i]?.textContent,le=Si[$.textContent]&&!Si[V]&&V!=="”"?Si[$.textContent]:0;w=setTimeout(N,md[S.settings.textSpeed]+le*(S.settings.textSpeed===2?.5:1))}function j(){if(!(!v||v.done)){clearTimeout(w),v.done=!0;for(let $ of v.spans)$.classList.add("v");d.classList.add("done"),K()}}function K(){clearTimeout(w),!$e.on&&(t.opts.fast?t.opts.autoplay&&(w=setTimeout(U,12)):t.opts.autoplay?w=setTimeout(U,260):S.settings.autoPlay&&(w=setTimeout(U,700+v.n*85)))}function U(){if(!v?.done)return;let $=v;v=null,d.classList.remove("done"),$.resolve()}function A(){if(v){if(!v.done){j();return}performance.now()-v.born<90&&!k()||(G||t.snd("page",{vol:.4}),U())}}p.addEventListener("pointerup",()=>{$e.held<420?A():(clearTimeout(w),v&&!v.done?N():v&&setTimeout(K,20))}),d.querySelector(".pp").addEventListener("pointerup",()=>{$e.held<420&&A()}),d.querySelector(".pp").classList.add("on");let F={zhouyi:.92,xiaoman:1.25,ayun:1.12,anai:.82,luozong:.8,akun:.86,sufen:1,duansanye:.7,xiaolin:1.08,dapeng:.95,luyiming:.88},G=!1,fe={el:u,log:m,hush($){G=$,u.classList.toggle("hush",$)},async say({who:$,id:V,expr:le,text:ce,inner:Y}){if(z(),q(),await t.game?.ensurePortrait?.(V,le),!g)return;let ge=C(V,le,Y);d.className="note lift"+(Y?" inner":"")+(ge==="r"?" rt":""),s.textContent=$,s.style.setProperty("--c",Y?"#46607c":E0(V)),m.push({who:$,id:V,text:ce,inner:Y});for(let he of P(Y?`（${ce.replace(/^[（(]|[）)]$/g,"")}）`:ce))g&&await H(he,{voice:Y?0:F[V]||1,inner:Y})},async narrate($){z(),a.classList.remove("talk"),o.classList.remove("talk");let V=$.match(/^([^：“”。，]{1,9})：(.+)$/s);d.className="note lift narr"+(V?" sms":""),m.push({text:$,narr:!0});for(let le of P(V?V[2]:$))g&&await H(le,{flex:!0,from:V?.[1]})},async close(){if(!g)return;g=!1,clearTimeout(w),clearInterval(x);let $=v;v=null,$?.resolve(),u.classList.remove("open");for(let V of[a,o])V.classList.remove("in","talk","think");y.l=y.r=null,b?.(),b=null,t.hud.show("dialog")},reset(){return m.length>300&&m.splice(0,m.length-300),fe.hush(!1),$e.reset(),h.classList.remove("act"),fe.close()},get isOpen(){return g},openLog(){clearTimeout(w);let $=_("div.ls"),V=()=>{ce(),le.remove(),v?.done?K():v&&N()};for(let Y of m)$.append(Y.pick?_("div.ln.k",_("b","选了"),_("p",Y.text)):_("div.ln"+(Y.inner?".i":Y.narr?".n":""),Y.who?_("b",{style:{"--c":E0(Y.id)}},Y.who):null,_("p",Y.text)));let le=_("div.log",_("div.dim",{onclick:V}),_("div.roll.sheet.lift",_("div.hd","说过的话",_("button.btn.nav",{onclick:V,"aria-label":"关闭"},Ht("close"))),$));e.append(le),$.scrollTop=1e6;let ce=vt({name:"log",repeat:!0,key(Y){Y==="back"||Y==="ok"||Y==="log"?V():Y==="up"?$.scrollTop-=90:Y==="down"&&($.scrollTop+$.clientHeight>=$.scrollHeight-4?V():$.scrollTop+=90)}})}};return fe}function Vl(e,t){let a=["壹","贰","叁","肆","伍","陆"];return(o,s,{noLog:n}={})=>new Promise(i=>{t.hud.hide("choice");let r=_("div.choice",o?_("div.q",o):null),l=!1,c=performance.now(),h=async(p,u)=>{l||performance.now()-c<280&&!t.opts.autoplay||(l=!0,t.snd("stamp",{vol:.6}),u.classList.add("picked"),r.classList.add("out"),n||t.dialog.log.push({pick:!0,text:s[p]}),await at(t.opts.fast?0:240),d(),r.remove(),t.hud.show("choice"),i(p))};s.forEach((p,u)=>r.append(_("button.op.nav",{style:{animationDelay:u*60+"ms"},onclick:m=>h(u,m.currentTarget)},_("i",a[u]||u+1),_("span",p),H0(u+1)))),e.append(r);let f=D0(r),d=vt({name:"choice",key(p){let u=+p;if(u>=1&&u<=s.length){r.querySelectorAll(".op")[u-1].click();return}f.key(p)}});document.documentElement.classList.contains("kbd")&&f.focusFirst(),t.opts.autoplay&&setTimeout(()=>{let p=r.querySelectorAll(".op");p[t.opts.pick??Math.random()*p.length|0]?.click()},60)})}var Mc={};X(Mc,{EXTRA:()=>kc,FULL:()=>zd,burnText:()=>Gi,createCards:()=>_c,nameOf:()=>p0});var Zl={};X(Zl,{HANDS:()=>Kl,writer:()=>Ql});var r4={收:[["v",[20,28],[20,52],[20,65],[25,65],[40,55]],["v",[40,11],[40,50],[40,93]],["p",[64,9],[60,26],[49,43]],["h",[57,33],[75,31],[93,29]],["p",[82,31],[76,56],[62,76],[45,93]],["n",[55,41],[65,62],[80,81],[98,93]]],"~":[["p",[22,30],[40,46],[28,58]],["p",[28,58],[44,76],[26,72],[24,84],[36,92]]],到:[["h",[10,18],[36,17],[61,15]],["p",[34,18],[25,33],[16,43],[32,42],[51,39]],["d",[44,28],[50,34],[57,44]],["h",[14,60],[36,58],[57,56]],["v",[34,45],[34,64],[34,84]],["t",[8,89],[34,83],[63,75]],["v",[72,24],[72,46],[72,69]],["v",[90,8],[90,50],[90,86],[87,92],[78,85]]]},Kl={akun:{slant:-.16,w:5.2,jit:3.2,color:"#26231f",speed:1.5,ty:9,gap:.96},sufen:{slant:0,w:6.8,jit:1.6,color:"#28507d",speed:.8,ty:2,gap:1.04},luyiming:{slant:-.24,w:3.4,jit:2.2,color:"#22304a",speed:2,ty:5,gap:.9},xiaoman:{slant:-.04,w:5,jit:2,color:"#1f3a5f",speed:1.5,ty:4,gap:.98},ayun:{slant:0,w:8.5,jit:1.2,color:"#5f7f97",speed:.5,ty:0,gap:1.06,water:!0},shiluozi:{slant:0,w:10,jit:4,color:"#6d7d80",speed:.4,ty:3,gap:1.05,water:!0},zhouyi:{slant:-.07,w:6,jit:1.4,color:"#1c1a1a",speed:.75,ty:3,gap:1}};function l4(e,t=14){let a=[],o=s=>e[Po(s,0,e.length-1)];for(let s=0;s<e.length-1;s++)for(let n=0;n<t;n++){let i=n/t,[r,l,c,h]=[o(s-1),o(s),o(s+1),o(s+2)];a.push([0,1].map(f=>.5*(2*l[f]+(c[f]-r[f])*i+(2*r[f]-5*l[f]+4*c[f]-h[f])*i*i+(3*l[f]-r[f]-3*c[f]+h[f])*i*i*i)))}return a.push(e[e.length-1]),a}function Ql(e,t=120,a="收到"){let o=Kl[e]||Kl.zhouyi,s=Ne(St(e||"x")+5),n=()=>(s()-.5)*2*o.jit,i=[...a],r=t*(i.length*o.gap+.5),l=t*1.35,[c,h]=yt(r,l),f=[];i.forEach((u,m)=>{let g=(s()-.5)*2*o.ty;for(let[b,...x]of r4[u]){let v=l4(x.map(([M,T])=>(M+=n(),T+=n()+g,[M+(T-50)*o.slant,T]))),w=v.length,y=!0,k=0;for(let M=1;M<w;M++){let[T,z]=v[M-1],[q,E]=v[M],C=Math.hypot(q-T,E-z);for(let R=k;R<C;R+=1.1){let P=(M-1+R/C)/(w-1),L=Math.min(1,P*7),H=b==="p"||b==="t"?1.15-P*.85:b==="n"?.5+P*1.05-Math.max(0,P-.86)*7:b==="d"?.5+P*.9:b==="h"?1-Math.sin(P*3.14)*.22:1.05-Math.sin(P*3.14)*.16;f.push([(T+(q-T)*R/C+m*100*o.gap+24)*t/100,(z+(E-z)*R/C+16)*t/100,Math.max(.7,o.w*H*(.6+.4*L)*(.92+s()*.16))*t/200*1.05,y]),y=!1}k=0}for(let M=0;M<14;M++)f.push(null)}for(let b=0;b<22;b++)f.push(null)});let d=0,p={el:c,total:f.length,width:r,height:l,draw(u){let m=Math.round(Po(u)*f.length);for(h.fillStyle=o.color;d<m;d++){let g=f[d];g&&(o.water?(h.globalAlpha=.1,h.beginPath(),h.arc(g[0],g[1],g[2]*2.1,0,7),h.fill(),h.globalAlpha=.34):h.globalAlpha=.93,h.beginPath(),h.ellipse(g[0],g[1],g[2],g[2]*.86,-.6,0,7),h.fill())}return d>=f.length},play(u,m=1){return new Promise(g=>{let b=0,x=performance.now(),v=w=>{let y=Math.min(50,w-x);x=w;let k=d;b+=y/f.length*.32*o.speed*m,p.draw(b);for(let M=k;M<d;M++)if(f[M]?.[3]){u?.();break}b<1?requestAnimationFrame(v):g()};requestAnimationFrame(v)})}};return p}var Yl={};X(Yl,{LETTERS:()=>Vt,mergeLetters:()=>Ri});var Vt={akun:{from:"阿木",to:"阿坤",addr:"大理古城 人民路下段",date:"五年前 冬",paper:"line",env:{returns:10},hand:"akun",mark:"~",sign:"阿木",body:`副歌的鼓点我想出来了。

咚　哒　咚咚　哒
咚　哒　咚咚　——

中间空的那一下，别让别人填。
那一下是等你换气的。

我现在卖瓷砖。你要装修，七折。`},sufen:{from:"杨小满",to:"杨素芬",addr:"喜洲镇 周城村",date:"九年前 小满",paper:"graph",env:{returns:3},hand:"sufen",sign:"小满（十八岁）",body:`妈：

我走了。车票是我自己买的，钱是帮三婶算账挣的。

我怕我像你一样，一辈子只染一种蓝。`},luyiming:{from:"老同学",to:"陆一鸣",addr:"苍山 半山腰",date:"去年 秋",paper:"blue",env:{returns:6},hand:"luyiming",sign:"",body:"没什么事，就是想起你了。"},shiluozi:{from:"洱海底下",to:"玉局峰上的人",addr:"玉局峰上",date:"一千二百年",paper:"stone",env:{returns:40,worn:!0},hand:"ayun",sign:"",body:`你每回吹，水都往我这边挤，怪沉的。
别吹了，手酸不酸？
你当你一回都没见着我。
云落下来就是雨。

这一千二百年，每一场雨，我都收到了。`},zhouyi:{from:"周逸",to:"周逸",addr:"深圳 南山",date:"十年前 冬",paper:"line",env:{returns:10,stain:!0},hand:"zhouyi",hold:!0,sign:"周逸（二十二岁）",body:`你要是专程来取这封信的，说明你终于请到假了，恭喜。

我没什么要紧事。

今天洱海风很大，我吃了两个喜洲粑粑，坐了一下午，一次都没想以后。

不知道你现在还会不会这样。
会的话，就不用回信了。`}};function Ri(e){for(let t in e)Vt[t]={...Vt[t],...e[t],env:{...Vt[t]?.env,...e[t].env}}}var xc={};X(xc,{catHead:()=>Oi,codexPage:()=>so,lettersPage:()=>gc});var oc={};X(oc,{BENCHES:()=>Fo,CATS:()=>qa,PLACES:()=>Oo,STAMPS:()=>ao,bindPlace:()=>ec,canTravel:()=>tc,codex:()=>Ai,hereNow:()=>Jl,known:()=>Ci,landing:()=>ac,placeOf:()=>$o});var qa=[{id:"zhouer",name:"周二",coat:"三花",where:"有信慢递 柜台上",desc:"职务：镇纸。比周一强一点。"},{id:"jingli",name:"经理",coat:"奶牛",where:"人民路 咖啡店门口",desc:"每天巡视三遍，不解决任何问题。"},{id:"erkuai",name:"饵块",coat:"纯白",where:"古城 早点摊",desc:"白，扁，烤火的时候会鼓起来。"},{id:"fapiao",name:"发票",coat:"橘白",where:"古城 南门",desc:"你需要的时候，它一定不在。"},{id:"laolai",name:"老赖",coat:"橘",where:"人民路 音箱后面",desc:"欠大鹏二十一串乳扇，没有还款计划。"},{id:"moyu",name:"摸鱼",coat:"狸花",where:"才村码头",desc:"字面意思。"},{id:"landian",name:"蓝靛",coat:"灰蓝",where:"周城 染缸边",desc:"原来是白的。素芬说跟她没关系。"},{id:"daoshu",name:"倒数",coat:"玳瑁",where:"喜洲 稻田埂",desc:"数过稻子，数到三就睡了。"},{id:"chanding",name:"禅定",coat:"布偶",where:"苍山 半山民宿",desc:"唯一达成了陆一鸣全部指标的住客。"},{id:"xuebing",name:"雪饼",coat:"长毛白",where:"苍山 雪线小屋",desc:"下雪天请先确认你踩的是雪。"},{id:"fuzong",name:"副总",coat:"黑",where:"罗荃半岛 酒店后门",desc:"全酒店唯一发出声音不扣钱的员工。"},{id:"yueliang",name:"月亮",coat:"黑白",where:"双廊 渔村",desc:"跟「主任」有过节。双方都不肯说。"}],Fo=[{id:"caicun",name:"才村码头尽头",line:"水拍一下，停一下。没有人催它。"},{id:"nanmen",name:"南门城墙根",line:"太阳把石头晒热了，再把人晒热。"},{id:"xiaoyuan",name:"慢递铺小院",line:"炭火响。茶还没好。没好就没好。"},{id:"renmin",name:"人民路台阶",line:"数了四十双拖鞋。有一双走回来了。"},{id:"daotian",name:"喜洲稻田边",line:"风从那头走到这头，一路都有人让它。"},{id:"shaibu",name:"周城晒布场",line:"一百块蓝。看久了，没有两块一样。"},{id:"dashu",name:"大青树下",line:"树底下那群老人，从早上开始就没说到重点。"},{id:"banshan",name:"半山观景台",line:"整个洱海只有手掌那么大。手掌上没有消息。"},{id:"xuewu",name:"雪线小屋门口",line:"雪落在袖子上，还是个完整的形状。"},{id:"yucun",name:"渔村石埠",line:"「主任」站了一下午，什么也没批。"},{id:"luoquan",name:"罗荃塔下",line:"月亮在水里，水不动，它就不动。"},{id:"haidi",name:"海底的石头",line:"抬头是水。鱼从头顶过去，看了他一眼。"}],ao={stamp_laidou:{name:"来都来了",desc:"南门游客中心赠，限量无限张。"},stamp_akun:{name:"卖唱",desc:"阿坤画的。琴画成了锅。"},stamp_fenghuolun:{name:"风火轮",desc:"限速二十五。"},stamp_xizhou:{name:"喜洲",desc:"邮票上有油，是原装的。"},stamp_landie:{name:"蓝蝶",desc:"素芬剪的布头，贴上去的。"},stamp_cangshan:{name:"苍山",desc:"十九座，印漏了几座。不告诉你哪几座。"},stamp_xue:{name:"苍山雪",desc:"盖戳那天，戳是冻住的。"},stamp_yue:{name:"洱海月",desc:"倒着贴也行。"},stamp_zhuren:{name:"主任",desc:"侧面像。它要求的。"},stamp_yun:{name:"望夫云",desc:"只有一片白。以前好像还有个人。"},stamp_anai:{name:"刻刀",desc:"阿奶的第一把。鞋换过，刀没换过。"},stamp_yu:{name:"弓鱼",desc:"湿的，晾了三天，还是湿的。"},stamp_yanzi:{name:"燕子",desc:"蓝肚子，尾巴缺一角。飞得比完整的还稳。"},stamp_youtong:{name:"邮筒",desc:"投信口里伸出一只手。别怕，是来接信的。"},stamp_junzi:{name:"好多小人",desc:"都戴着工牌。炒熟，炒熟，炒熟。"},stamp_hunsha:{name:"吵架",desc:"头纱糊在新郎脸上。就用这张。"},stamp_fadai:{name:"十二处",desc:"一张空凳子。你都坐过了。"}},Ai={cats:qa,benches:Fo,stamps:ao,cat:e=>qa.find(t=>t.id===e)||{id:e,name:e,coat:"",where:"",desc:""},bench:e=>Fo.find(t=>t.id===e)||{id:e,name:e,line:""},stamp:e=>ao[e]||{name:"一枚邮票",desc:""}},Oo=[{id:"gucheng",name:"大理古城",x:35.5,y:87,lb:"b",maps:["oldtown"],big:!0},{id:"shop",name:"有信慢递",x:41,y:100,lb:"b",maps:["shop"]},{id:"caicun",name:"才村码头",x:48.5,y:72,lb:"l",maps:["pier"]},{id:"xizhou",name:"喜洲",x:36,y:49,lb:"b",maps:["xizhou","erhai_road"],big:!0,at:{map:"zhoucheng",spawn:"xizhou",been:()=>S.visited.zhoucheng,here:()=>S.pos?.x<-13}},{id:"zhoucheng",name:"周城",x:32.5,y:30,lb:"r",maps:["zhoucheng","dyeyard"]},{id:"cangshan",name:"半山民宿",x:20,y:66,lb:"r",maps:["cangshan","inn"],go:()=>{S.flags.cs_hut=0}},{id:"yuju",name:"玉局峰",x:10,y:88,lb:"b",maps:["snow","hut","yujufeng"],at:{map:"cangshan",spawn:"hut_visit",been:()=>S.flags.c3_done&&S.visited.cangshan,goal:!0,here:()=>S.flags.c3_done?S.flags.cs_hut:S.flags.c3_tanpai},go:()=>{S.flags.cs_hut=1}},{id:"haidong",name:"双廊渔村",x:69.5,y:72,lb:"r",maps:["shuanglang","haidong","fishing","yucun"],open:()=>!!S.flags.c4_busy},{id:"luoquan",name:"罗荃半岛",x:66.5,y:92,lb:"r",maps:["luoquan","hotel"]},{id:"haidi",name:"洱海底",x:57.5,y:82,lb:"b",maps:["seabed","haidi"],fast:!1,secret:!0}],$o=e=>Oo.find(t=>t.maps.includes(e)),Jl=()=>Oo.find(e=>e.at?.map===S.map&&e.at.here())||$o(S.map);function ec(e,t){let a=Oo.find(o=>o.id===t);a&&!a.maps.includes(e)&&a.maps.push(e)}var Ci=e=>e.maps.some(t=>S.visited[t])||!!e.at?.been()||!!e.open?.(),tc=e=>e.fast!==!1&&Ci(e),ac=e=>e.at?.been()?{map:e.at.map,spawn:e.at.spawn}:{map:e.maps.find(t=>S.visited[t])||e.maps[0]};var nc={};X(nc,{stampEl:()=>Wo});var e0="#1c1a1a",bd=[["#1f3a5f","#e0a83a"],["#c8402f","#e8c98a"],["#5d7a52","#e8dcc2"],["#3e6a80","#c8402f"],["#7a4a6a","#e0a83a"],["#a8602e","#dfe3d0"]];function Wo(e,t=70,a=!0){let o=Math.round(t*1.24),[s,n]=yt(t,o),i=Ne(St(e)+1),r=t/70,l=a&&e.startsWith("stamp_")&&jl(e,t*2);if(l){let[w,y]=yt(t,t);return y.imageSmoothingQuality="high",y.drawImage(l,0,0,t,t),w}n.scale(r,r);let c=70,h=o/r;n.fillStyle=a?"#f7f1e2":"#cdbf9f",n.fillRect(0,0,c,h),n.globalCompositeOperation="destination-out";let f=10,d=12;for(let w=0;w<=f;w++)for(let y of[0,h])n.beginPath(),n.arc(w*c/f,y,2.1,0,7),n.fill();for(let w=0;w<=d;w++)for(let y of[0,c])n.beginPath(),n.arc(y,w*h/d,2.1,0,7),n.fill();if(n.globalCompositeOperation="source-over",!a)return n.strokeStyle="rgba(80,60,30,.45)",n.setLineDash([3,3]),n.lineWidth=1.3,n.strokeRect(7,7,c-14,h-14),s;let[p,u]=bd[St(e)%bd.length],m=6,g=6,b=c-12,x=h-12;n.save(),n.beginPath(),n.rect(m,g,b,x),n.clip(),n.fillStyle=u,n.fillRect(m,g,b,x),n.translate(.8,.6);let v=c4[e]||["hill","lake","horse","flower"][St(e+"k")%4];return sc[v](n,i,p,c,h),n.restore(),n.strokeStyle=e0,n.lineWidth=1.7,n.strokeRect(m,g,b,x),n.fillStyle="#f7f1e2",n.fillRect(c-27,h-17.5,20.2,10.8),n.fillStyle=e0,n.font="700 8px WenKai,serif",n.fillText("80分",c-25.6,h-9.2),s}var c4={stamp_laidou:"gate",stamp_akun:"guitar",stamp_landie:"dye",stamp_xizhou:"sun",stamp_cangshan:"hill",stamp_xue:"snow",stamp_zhuren:"bird",stamp_yue:"moon",stamp_fenghuolun:"wheel",stamp_anai:"horse",stamp_yun:"cloud",stamp_yu:"rain"},Ta=(e,t,a)=>{e.beginPath(),t.forEach(([o,s],n)=>n?e.lineTo(o,s):e.moveTo(o,s)),e.closePath(),e.fillStyle=a,e.fill()},oo=(e,t,a,o=e0)=>{e.beginPath(),t.forEach(([s,n],i)=>i?e.lineTo(s,n):e.moveTo(s,n)),e.strokeStyle=o,e.lineWidth=a,e.stroke()},Li=(e,t,a,o)=>{for(let s=0;s<a;s++){e.beginPath();for(let n=0;n<=80;n+=8)e.quadraticCurveTo(n-4,t+s*6+(n/8%2?3:-3),n,t+s*6);e.strokeStyle=o,e.lineWidth=1.6,e.stroke()}},sc={hill(e,t,a,o,s){for(let n=0;n<3;n++){let i=[[0,s]];for(let r=0;r<=o+8;r+=9)i.push([r,26+n*14+(r/9%2?0:12)*t()+t()*6]);i.push([o,s]),Ta(e,i,n===1?e0:a)}},lake(e,t,a,o,s){sc.hill(e,t,a,o,s),e.fillStyle="#f7f1e2",e.fillRect(0,56,o,s),Li(e,62,4,a)},moon(e,t,a,o,s){e.fillStyle=a,e.fillRect(0,0,o,s),e.fillStyle="#f7f1e2",e.beginPath(),e.arc(35,28,11,0,7),e.fill(),Li(e,54,5,"#f7f1e2"),e.fillRect(29,52,12,2.5),e.fillRect(26,60,17,2.5)},sun(e,t,a,o,s){e.fillStyle=a,e.beginPath(),e.arc(35,42,20,0,7),e.fill();for(let n=0;n<26;n++){let i=t()*7,r=t()*16;e.fillStyle=n%3?e0:"#f7f1e2",e.fillRect(35+Math.cos(i)*r,42+Math.sin(i)*r,3,1.8)}oo(e,[[20,42],[50,40]],1.6),oo(e,[[34,26],[37,58]],1.6)},dye(e,t,a,o,s){e.fillStyle="#1f3a5f",e.fillRect(0,0,o,s),e.fillStyle="#e9eef0";for(let[n,i]of[[22,24],[48,34],[26,52],[50,62]])for(let r=0;r<9;r++){let l=r/9*6.28;e.beginPath(),e.ellipse(n+Math.cos(l)*7,i+Math.sin(l)*7,4,1.6,l,0,7),e.fill()}},horse(e,t,a){Ta(e,[[14,62],[18,44],[30,40],[42,41],[48,26],[52,20],[60,28],[58,33],[52,34],[50,50],[56,66],[51,67],[44,54],[28,54],[22,68],[17,68]],e0),e.fillStyle=a,e.fillRect(27,37,14,9)},flower(e,t,a){for(let o=0;o<6;o++){let s=o/6*6.28;e.fillStyle=a,e.beginPath(),e.ellipse(35+Math.cos(s)*11,34+Math.sin(s)*11,10,7,s,0,7),e.fill()}e.fillStyle="#e0a83a",e.beginPath(),e.arc(35,34,6,0,7),e.fill(),oo(e,[[35,48],[32,78]],3),Ta(e,[[33,64],[16,58],[24,70]],e0)},gate(e,t,a,o){e.fillStyle=a,e.fillRect(12,46,46,34),e.fillStyle="#f7f1e2",e.beginPath(),e.arc(35,62,8,3.14,0),e.fill(),e.fillRect(27,62,16,20),Ta(e,[[6,40],[16,30],[54,30],[64,40],[58,38],[12,38]],e0),Ta(e,[[14,26],[22,17],[48,17],[56,26]],e0),e.fillStyle=e0;for(let s=12;s<56;s+=7)e.fillRect(s,42,4,5);e.fillRect(20,26,30,4)},guitar(e,t,a){e.save(),e.translate(35,44),e.rotate(-.7),e.fillStyle=a,e.beginPath(),e.ellipse(0,14,13,14,0,0,7),e.ellipse(0,-3,9.5,9,0,0,7),e.fill(),e.fillStyle=e0,e.beginPath(),e.arc(0,8,4.5,0,7),e.fill(),e.fillRect(-2,-34,4,38),e.fillRect(-4,-40,8,8),e.restore()},snow(e,t,a,o,s){e.fillStyle=a,e.fillRect(0,0,o,s),Ta(e,[[0,s],[0,56],[24,30],[38,46],[52,34],[o,60],[o,s]],"#f7f1e2");for(let n=0;n<34;n++)e.beginPath(),e.arc(t()*o,t()*60,.8+t(),0,7),e.fillStyle="#f7f1e2",e.fill()},bird(e,t,a,o,s){Li(e,66,3,a),Ta(e,[[22,66],[20,46],[32,34],[34,22],[42,17],[58,22],[43,25],[42,38],[46,54],[36,68]],e0),e.fillStyle="#f7f1e2",e.fillRect(40,20,2.4,2.4),oo(e,[[26,48],[34,60]],1.6,"#f7f1e2"),oo(e,[[30,45],[38,58]],1.6,"#f7f1e2")},wheel(e,t,a){e.lineWidth=5,e.strokeStyle=e0,e.beginPath(),e.arc(35,46,19,0,7),e.stroke();for(let o=0;o<8;o++){let s=o/8*6.28;oo(e,[[35,46],[35+Math.cos(s)*18,46+Math.sin(s)*18]],2,a)}Ta(e,[[10,30],[4,18],[16,22],[18,10],[28,20],[40,12],[40,24]],a)},cloud(e,t,a,o,s){sc.hill(e,t,a,o,s),e.fillStyle="#f7f1e2";for(let[n,i,r]of[[26,26,11],[40,22,13],[52,28,9],[36,32,11]])e.beginPath(),e.arc(n,i,r,0,7),e.fill()},rain(e,t,a,o,s){Li(e,62,4,a);for(let n=0;n<30;n++){let i=t()*o,r=t()*60;oo(e,[[i,r],[i-3,r+8]],1.3,n%3?a:e0)}}};var bc={};X(bc,{CARDS:()=>Ii,cardFront:()=>Fi,showCard:()=>Xs});var mc={};X(mc,{C:()=>me,H:()=>ia,W:()=>a0,cut:()=>Ge,disc:()=>jt,hills:()=>Sa,man:()=>Hi,rnd:()=>o0,seed:()=>pc,shape:()=>Re,waves:()=>Di});var uc={};X(uc,{E:()=>Le,ENV:()=>se,ENV_GLSL:()=>Rt,ENV_SIZE:()=>rc,bend:()=>Go,clamp:()=>We,damp:()=>w0,dotTex:()=>dc,flatFrustum:()=>lc,lerp:()=>Ze,lin:()=>d4,noiseTex:()=>u0,rngOf:()=>_t,smooth:()=>y0,unbend:()=>cc,waveTex:()=>hc});import*as Qe from"three";var rc=20,se=new Float32Array(rc*4),Le={bend:0,misc:4,wind:8,player:12,light:16,lightCol:20,sun:24,glow:28,zenith:32,horizon:36,fog:40,fogP:44,push:48,amb:60,deep:64,shallow:68,veil:76,drift:72},Rt=`
#ifndef ENV_DECL
#define ENV_DECL
uniform vec4 uEnv[${rc}];
#define eTime uEnv[1].y
#define eLamp uEnv[1].z
#define ePaper uEnv[1].w
#define eWind uEnv[2]
#define ePlayer uEnv[3]
#define eLightDir uEnv[4].xyz
#define eLightCol (uEnv[5].rgb*uEnv[4].w)
#define eSunDir uEnv[6].xyz
#define eGlow uEnv[7]
#define eZenith uEnv[8].rgb
#define eHorizon uEnv[9].rgb
#define eFogCol uEnv[10].rgb
#define eAmb uEnv[15].rgb
#define eDeep uEnv[16].rgb
#define eShallow uEnv[17].rgb
#define eDrift uEnv[18]
#define eMirror (uEnv[0].w>1.0)
// 远处向下弯
vec3 vistaBend(vec3 w){
  if(eMirror){ float lv=uEnv[0].w-1000.0; w.y = 2.0*lv - max(w.y,lv); }
  float th=uEnv[0].z, s=uEnv[0].x-w.z;
  if(th<=0.0||s<=0.0) return w;
  float R=uEnv[0].y, a=min(s/R,th), ext=max(0.0,s-R*th), h=w.y-uEnv[1].x;
  float sn=sin(a), cs=cos(a);
  return vec3(w.x, uEnv[1].x - R*(1.0-cs) - ext*sn + h*cs, uEnv[0].x - (R*sn+ext*cs+h*sn));
}
// 世界风场：返回 xz 位移方向*强度，约 0..1.6
vec2 windAt(vec2 p){
  float t=eTime; vec2 d=eWind.xy; float s=eWind.z;
  float g=0.55+0.45*sin(dot(p,d)*0.32 - eWind.w) + 0.28*sin(dot(p,d.yx*vec2(-1.,1.))*0.55+t*0.9) ;
  float f=0.12*sin(t*3.1+p.x*1.7+p.y*2.3);
  return d*s*(g+f) + vec2(sin(t*1.1+p.x*.9),cos(t*.9+p.y*.8))*0.05;
}
vec3 envFog(vec3 col, float depth, vec3 wpos, vec3 vdir){
  vec4 fp=uEnv[11];
  float d=max(0.0,depth-fp.x)*uEnv[10].w;
  float f=1.0-exp(-d*sqrt(d+0.0001)*0.9-d*0.35);
  float h=max(0.0,wpos.y-uEnv[1].x);
  float mist=fp.z*exp(-h/max(0.05,fp.y))*(1.0-exp(-max(0.0,depth-fp.x*0.8)*0.045));
  f=clamp(max(f,mist)+f*mist*0.3,0.0,1.0);
  vec4 vl=uEnv[19]; if(vl.z>.001){ vec2 q=wpos.xz-uEnv[3].xz; float an=atan(q.y,q.x), r=length(q)+(sin(an*5.+uEnv[1].y*.45)*.05+sin(an*9.-uEnv[1].y*.6)*.03)*(vl.x+1.); f=max(f,vl.z*smoothstep(vl.x,vl.x+vl.y,r)); }
  float sd=max(0.0,dot(normalize(vdir.xz+1e-4),normalize(eSunDir.xz+1e-4)));
  vec3 fc=mix(eFogCol,eGlow.rgb,sd*sd*sd*0.45*min(1.0,eGlow.w));
  return mix(col,fc,f);
}
#endif
`,t0=Qe.ShaderChunk;if(!t0.__env){t0.__env="1",t0.common=t0.common+Rt,t0.project_vertex=t0.project_vertex.replace("gl_Position = projectionMatrix * mvPosition;",`
	vec3 envWorld = transpose( mat3( viewMatrix ) ) * ( mvPosition.xyz - viewMatrix[ 3 ].xyz );
	gl_Position = projectionMatrix * viewMatrix * vec4( vistaBend( envWorld ), 1.0 );
`),t0.fog_pars_vertex=`#ifdef USE_FOG
varying float vFogDepth; varying vec3 vFogW;
#endif`,t0.fog_vertex=`#ifdef USE_FOG
vFogDepth = - mvPosition.z; vFogW = transpose( mat3( viewMatrix ) ) * ( mvPosition.xyz - viewMatrix[ 3 ].xyz );
#endif`,t0.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW;
#endif`,t0.fog_fragment=`#ifdef USE_FOG
gl_FragColor.rgb = envFog( gl_FragColor.rgb, vFogDepth, vFogW, vFogW - cameraPosition );
#endif`,t0.lights_fragment_begin=t0.lights_fragment_begin.replace("1.0 / EssMs - 1.0","1.0 / max( EssMs, 0.2 ) - 1.0"),t0.opaque_fragment+=`
 bvec3 envBad = isnan( gl_FragColor.rgb ); if ( envBad.x || envBad.y || envBad.z ) gl_FragColor.rgb = diffuseColor.rgb * .4;
 gl_FragColor.rgb = clamp( gl_FragColor.rgb, 0., 16. );
`,t0.opaque_fragment+=`
#if defined( ENV_ACTOR ) && defined( OPAQUE )
 gl_FragColor.a = .5;
#endif
`,Qe.ShaderLib.sprite.vertexShader=Qe.ShaderLib.sprite.vertexShader.replace("gl_Position = projectionMatrix * mvPosition;",`vec3 envWorld = transpose( mat3( viewMatrix ) ) * ( modelViewMatrix[ 3 ].xyz - viewMatrix[ 3 ].xyz );
	vec4 bentC = viewMatrix * vec4( vistaBend( envWorld ), 1.0 ); bentC.xy += rotatedPosition;
	gl_Position = projectionMatrix * bentC;`);for(let o of["basic","lambert","phong","standard","toon","matcap","points","dashed","normal","sprite","physical","shadow"])Qe.ShaderLib[o]&&(Qe.ShaderLib[o].uniforms.uEnv={value:se});Qe.Material.prototype.onBeforeCompile=function(o){this.isMeshDepthMaterial||this.isMeshDistanceMaterial||(o.uniforms.uEnv||(o.uniforms.uEnv={value:se}),!this.isRawShaderMaterial&&o.vertexShader.includes("<project_vertex>")&&!o.vertexShader.includes("<common>")&&(o.vertexShader=Rt+o.vertexShader))};let e=Qe.Frustum.prototype,t=new Qe.Sphere,a=e.intersectsSphere;e.intersectsSphere=function(o){return this.__flat||se[2]<=0||se[0]-o.center.z+o.radius<=0?a.call(this,o):(t.copy(o),Go(t.center),t.radius*=1.15,o.radius>25?!0:a.call(this,t))}}var lc=e=>{e.shadow.getFrustum().__flat=!0};function Go(e){let t=se[2],a=se[0]-e.z;if(t<=0||a<=0)return e;let o=se[1],s=se[4],n=Math.min(a/o,t),i=Math.max(0,a-o*t),r=e.y-s,l=Math.sin(n),c=Math.cos(n);return e.y=s-o*(1-c)-i*l+r*c,e.z=se[0]-(o*l+i*c+r*l),e}function cc(e){let t=se[2];if(t<=0||e.z>=se[0])return e;let a=se[1],o=se[4],s=se[0]-e.z,n=e.y-o,i=Math.atan2(s,n+a),r,l;if(i<=t)l=Math.hypot(s,n+a)-a,r=a*i;else{let c=Math.sin(t),h=Math.cos(t),f=s-a*c,d=n+a*(1-h),p=f*h-d*c;l=f*c+d*h,r=a*t+p}return e.z=se[0]-r,e.y=o+l,e}function _t(e){let t=e>>>0;return()=>{t|=0,t=t+1831565813|0;let a=Math.imul(t^t>>>15,1|t);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}function h4(e,t,a){let o=_t(a),s=new Float32Array(t*t*2);for(let r=0;r<t*t;r++){let l=o()*6.2832;s[r*2]=Math.cos(l),s[r*2+1]=Math.sin(l)}let n=new Float32Array(e*e),i=r=>r*r*r*(r*(r*6-15)+10);for(let r=0;r<e;r++)for(let l=0;l<e;l++){let c=l/e*t,h=r/e*t,f=c|0,d=h|0,p=c-f,u=h-d,m=(w,y)=>{let k=((d+y)%t*t+(f+w)%t)*2;return s[k]*(p-w)+s[k+1]*(u-y)},g=i(p),b=i(u),x=m(0,0)*(1-g)+m(1,0)*g,v=m(0,1)*(1-g)+m(1,1)*g;n[r*e+l]=x*(1-b)+v*b}return n}function ic(e,t,a,o,s=.5){let n=new Float32Array(e*e),i=1,r=0;for(let h=0;h<a;h++){let f=h4(e,t<<h,o+h*17);for(let d=0;d<n.length;d++)n[d]+=f[d]*i;r+=i,i*=s}let l=1e9,c=-1e9;for(let h of n)h<l&&(l=h),h>c&&(c=h);for(let h=0;h<n.length;h++)n[h]=(n[h]-l)/(c-l);return n}function f4(e,t,a){let o=_t(a),s=[],n=new Float32Array(e*e);for(let i=0;i<t*t;i++)s.push([o(),o()]);for(let i=0;i<e;i++)for(let r=0;r<e;r++){let l=r/e*t,c=i/e*t,h=l|0,f=c|0,d=9;for(let p=-1;p<2;p++)for(let u=-1;u<2;u++){let m=s[(f+p+t)%t*t+(h+u+t)%t],g=h+u+m[0]-l,b=f+p+m[1]-c;d=Math.min(d,g*g+b*b)}n[i*e+r]=Math.min(1,Math.sqrt(d))}return n}var Pi,Bi;function u0(){if(Pi)return Pi;let e=256,t=ic(e,4,5,3),a=f4(e,12,9),o=ic(e,16,3,21),s=_t(5),n=new Uint8Array(e*e*4);for(let i=0;i<e*e;i++)n[i*4]=t[i]*255,n[i*4+1]=a[i]*255,n[i*4+2]=o[i]*255,n[i*4+3]=s()*255;return Pi=fc(n,e),Pi}function hc(){if(Bi)return Bi;let e=256,t=ic(e,7,4,77,.45),a=new Uint8Array(e*e*4);for(let s=0;s<t.length;s++)t[s]=1-Math.abs(t[s]*2-1)**1.4;let o=(s,n)=>t[(n+e)%e*e+(s+e)%e];for(let s=0;s<e;s++)for(let n=0;n<e;n++){let i=(s*e+n)*4,r=(o(n+1,s)-o(n-1,s))*5,l=(o(n,s+1)-o(n,s-1))*5;a[i]=Math.max(0,Math.min(255,128+r*127)),a[i+1]=Math.max(0,Math.min(255,128+l*127)),a[i+2]=t[s*e+n]*255,a[i+3]=255}return Bi=fc(a,e),Bi}function fc(e,t){let a=new Qe.DataTexture(e,t,t);return a.wrapS=a.wrapT=Qe.RepeatWrapping,a.magFilter=Qe.LinearFilter,a.minFilter=Qe.LinearMipmapLinearFilter,a.generateMipmaps=!0,a.anisotropy=4,a.needsUpdate=!0,a.userData={shared:!0},a}var No;function dc(){if(No)return No;let e=64,t=new Uint8Array(e*e*4);for(let a=0;a<e;a++)for(let o=0;o<e;o++){let s=Math.hypot(o-31.5,a-31.5)/31.5,n=Math.max(0,1-s),i=(a*e+o)*4;t[i]=t[i+1]=t[i+2]=255,t[i+3]=255*(n*n*.6+n**6*.4)}return No=fc(t,e),No.wrapS=No.wrapT=Qe.ClampToEdgeWrapping,No}var d4=e=>new Qe.Color(e),We=(e,t,a)=>e<t?t:e>a?a:e,Ze=(e,t,a)=>e+(t-e)*a,y0=e=>(e=We(e,0,1),e*e*(3-2*e)),w0=(e,t,a,o)=>e+(t-e)*(1-Math.exp(-a*o));var me={ink:"#1c1a1a",paper:"#f3ecdc",blue:"#1f3a5f",sky:"#7fa3bd",red:"#c8402f",yel:"#e0a83a",moss:"#5d7a52",wood:"#8a6a48"},a0=560,ia=350,Ea=_t(1),pc=e=>{Ea=_t(e)},o0=()=>Ea(),Ge=(e,t,a,o,s,n=4,i=me.ink)=>{let r=o-t,l=s-a,c=Math.hypot(r,l)||1,h=-l/c,f=r/c,d=.4+Ea()*.2,p=()=>(Ea()-.5)*1.4;e.fillStyle=i,e.beginPath(),e.moveTo(t,a),e.lineTo(t+r*d+h*n/2+p(),a+l*d+f*n/2+p()),e.lineTo(o,s),e.lineTo(t+r*d-h*n/2+p(),a+l*d-f*n/2+p()),e.fill()},Re=(e,t,a,o=4)=>{e.save(),e.translate(2.5,-2),e.fillStyle=a,e.beginPath(),t.forEach(s=>e.lineTo(...s)),e.closePath(),e.fill(),e.restore(),o&&t.forEach((s,n)=>{let i=t[(n+1)%t.length];Ge(e,s[0],s[1],i[0],i[1],o)})},jt=(e,t,a,o,s,n=4,i=1)=>Re(e,Array.from({length:22},(r,l)=>{let c=l/22*6.283;return[t+Math.cos(c)*o,a+Math.sin(c)*o*i]}),s,n),Di=(e,t,a,o=me.blue)=>{for(let s=t;s<a;s+=12)for(let n=20+Ea()*40;n<a0-40;n+=46+Ea()*40)Ge(e,n,s,n+26+Ea()*24,s+(Ea()-.5)*3,3.2,o)},Sa=(e,t,a,o=1)=>Re(e,[[0,t],[60,t-50*o],[110,t-26*o],[180,t-78*o],[250,t-30*o],[330,t-92*o],[410,t-36*o],[470,t-62*o],[560,t-18*o],[560,t+6],[0,t+6]],a,3.4),Hi=(e,t,a,o=1,s={})=>{e.save(),e.translate(t,a),e.scale(o,o),Re(e,s.sit?[[-16,-44],[16,-44],[18,-4],[40,-4],[40,26],[28,26],[27,8],[-16,8]]:[[-15,-44],[15,-44],[18,0],[12,34],[2,34],[0,6],[-3,34],[-13,34],[-18,0]],s.col||"#59646e"),jt(e,0,-62,19,"#f0cfb0",3.4),Re(e,[[-20,-64],[-14,-84],[4,-92],[18,-80],[20,-62],[8,-72],[-8,-70]],me.ink,0),e.restore()};var u4=(e,t,a,o=1)=>{Ge(e,t,a-26*o,t,a-12*o,2.4),jt(e,t,a,13*o,me.red,3,1.15),Ge(e,t,a+14*o,t,a+26*o,2.4,me.yel)},ji=(e,t,a,o,s="#5b6670")=>Re(e,[[t-12,a+4],[t+10,a-24],[t+o-10,a-24],[t+o+12,a+4]],s,4.4),k0=(e,t)=>{e.fillStyle=t,e.fillRect(0,0,a0,ia)},p4=(e,t,a,o=1)=>{e.save(),e.translate(t,a),e.scale(o,o),Re(e,[[-22,0],[-20,-34],[-8,-46],[12,-44],[22,-20],[22,0]],me.paper),Re(e,[[4,-46],[20,-40],[22,-14],[8,-26]],me.yel,0),Re(e,[[-24,-44],[-24,-70],[-12,-60],[2,-60],[12,-72],[14,-44],[-4,-36]],me.paper),Re(e,[[2,-60],[12,-72],[14,-50],[6,-50]],me.ink,0),Ge(e,-16,-50,-9,-49,3),Ge(e,1,-49,8,-50,3),Ge(e,22,-4,44,-14,8,me.yel),e.restore()},gd={"01":e=>{k0(e,"#ead9b8"),jt(e,414,118,30,me.red),Sa(e,172,me.sky,.8),Di(e,190,340,"#34699f");for(let[t,a,o]of[[60,330,13],[150,276,10],[222,236,8],[280,208,6]])Ge(e,t,a-34,t,a+20,o),Ge(e,t+46-(330-a)*.2,a-36,t+46-(330-a)*.2,a+14,o);Re(e,[[20,330],[110,330],[330,184],[300,182]],me.wood,5)},"02":e=>{k0(e,"#cfdbd6"),Sa(e,130,me.sky,.9),Re(e,[[70,196],[490,196],[500,350],[60,350]],"#8f8a7c",6);for(let t=0;t<9;t++)Re(e,[[76+t*47,178],[104+t*47,178],[104+t*47,198],[76+t*47,198]],"#8f8a7c",3);Re(e,[[238,350],[238,268],[256,242],[304,242],[322,268],[322,350]],me.ink,4),Re(e,[[160,112],[400,112],[400,178],[160,178]],me.red,4);for(let t=0;t<6;t++)Ge(e,182+t*40,114,182+t*40,178,6);ji(e,140,116,280),ji(e,190,66,180),Re(e,[[214,66],[346,66],[346,92],[214,92]],"#d9b15a",3),Re(e,[[408,262],[476,262],[476,350],[408,350]],"#f3b9bd",4),Re(e,[[400,250],[484,250],[484,266],[400,266]],me.red,3),jt(e,442,296,13,me.paper,3)},"03":e=>{k0(e,"#1f2b45");for(let t of[-1,1])for(let a=3;a>=0;a--){let o=a*52,s=t<0?o-30:a0-o-90;Re(e,[[s,110+a*18],[s+120,110+a*18],[s+120,350-a*14],[s,350-a*14]],["#3b4a68","#34425e","#2d3a54","#27334a"][a],3),ji(e,s,112+a*18,120,"#141c2e"),Re(e,[[s+40,180+a*12],[s+80,180+a*12],[s+80,220+a*8],[s+40,220+a*8]],me.yel,3)}for(let t=0;t<8;t++)u4(e,90+t*54,66+Math.sin(t/7*3.14)*34,.8);Re(e,[[196,350],[262,236],[298,236],[364,350]],"#4b4e5c",3),Hi(e,280,306,.8)},"04":e=>{k0(e,"#e9d3a6"),Re(e,[[96,230],[464,230],[440,336],[120,336]],"#5d5a55",6),jt(e,280,228,178,"#3a3633",5,.22);for(let[t,a,o]of[[200,226,58],[350,222,62]]){jt(e,t,a,o,"#d99a4a",5,.42);for(let s=0;s<15;s++){let n=o0()*6.28,i=o0()*o*.8;e.fillStyle=s%3?"#7a4a22":me.moss,e.beginPath(),e.arc(t+Math.cos(n)*i,a+Math.sin(n)*i*.42,3.4,0,7),e.fill()}jt(e,t,a,12,me.red,2.6,.5)}for(let t of[170,232,330,392])for(let a=0;a<3;a++)Ge(e,t+(a%2?8:-6),168-a*42,t+(a%2?-8:8),134-a*42,5,"#b58a55");for(let t=0;t<6;t++)jt(e,160+t*48,306+t%2*12,9,me.red,2.6)},"05":e=>{k0(e,"#e8e2cf"),Sa(e,116,me.sky,.7),Ge(e,8,62,552,56,7,me.wood);for(let t=0;t<6;t++){let a=22+t*90,o=170+t*37%66,s=8+t%3*6,n=[me.blue,me.sky,"#34699f",me.blue,"#5f8fb4","#16294a"][t];Re(e,[[a,60],[a+76,60],[a+76+s,60+o],[a+s,66+o]],n,4);for(let i=0;i<9;i++){let r=a+18+i%3*20+s*.4,l=92+(i/3|0)*46;if(e.fillStyle=me.paper,e.beginPath(),t%2)e.arc(r,l,6,0,7);else for(let c=0;c<10;c++){let h=c%2?4:10;e.lineTo(r+Math.cos(c*.628)*h,l+Math.sin(c*.628)*h)}e.fill()}}Re(e,[[0,318],[560,306],[560,350],[0,350]],me.moss,4)},"06":e=>{k0(e,"#dfe3cf"),Sa(e,170,me.sky,.8),Re(e,[[0,250],[560,232],[560,350],[0,350]],"#d8c48f",4),Re(e,[[0,292],[560,268],[560,322],[0,350]],"#8f8a80",4);for(let[t,a,o]of[[170,116,74],[96,142,52],[250,136,60],[176,66,56]])jt(e,t,a,o,me.moss,5,.86);Re(e,[[150,186],[196,186],[204,262],[226,280],[132,282],[148,260]],me.wood,5),jt(e,372,288,29,"rgba(0,0,0,0)",5),jt(e,462,284,29,"rgba(0,0,0,0)",5);for(let t of[[372,288,404,246],[404,246,448,244],[448,244,462,284],[404,246,420,288],[420,288,448,244],[372,288,420,288],[448,244,442,226],[442,226,462,224],[404,246,398,232],[388,231,410,231]])Ge(e,...t,6,me.red);Hi(e,324,292,1.05,{col:me.blue})},"07":e=>{k0(e,"#a9c0cc"),Re(e,[[-10,350],[70,214],[136,150],[196,60],[232,92],[286,26],[344,110],[396,84],[470,196],[570,290],[570,350]],"#6f8794",6),Re(e,[[136,150],[196,60],[232,92],[286,26],[344,110],[396,84],[440,150],[392,138],[352,172],[300,128],[262,176],[218,130],[180,172]],"#fbfaf4",4);for(let t=0;t<11;t++){let a=14+t*53,o=336-t*29%34,s=.8+t%3*.2;Re(e,[[a-18*s,o],[a,o-58*s],[a+18*s,o]],"#2c5a44",3.4)}for(let t=0;t<46;t++)e.fillStyle="#fbfaf4",e.beginPath(),e.arc(o0()*a0,o0()*ia,2+o0()*2.6,0,7),e.fill()},"08":e=>{k0(e,"#dcd6c0"),jt(e,440,82,34,me.yel),Sa(e,160,me.sky,.5),Di(e,200,340),Re(e,[[60,292],[470,280],[470,300],[60,312]],me.wood,5),Re(e,[[214,284],[196,214],[214,150],[246,108],[258,74],[290,62],[312,80],[366,96],[308,102],[296,140],[318,200],[302,262],[276,286]],me.ink,4),Re(e,[[306,82],[366,96],[308,101]],me.yel,3),e.fillStyle=me.paper,e.beginPath(),e.arc(288,82,7,0,7),e.fill(),e.fillStyle="#2c5a44",e.beginPath(),e.arc(290,82,3.6,0,7),e.fill(),Ge(e,278,68,300,74,6,me.paper);for(let t=0;t<5;t++)Ge(e,218+t*11,180,212+t*12,250+t*4,3,"#5a6a74");Ge(e,246,284,238,300,6,me.yel),Ge(e,274,284,284,298,6,me.yel)},"09":e=>{k0(e,"#16294a"),jt(e,286,92,50,"#f6ebc4",4),Sa(e,206,"#0f1c33",.6),e.fillStyle="#1f3a5f",e.fillRect(0,206,a0,150);for(let t=0;t<13;t++){let a=26+t*9+o0()*26;Ge(e,286-a+o0()*18,216+t*10.6,286+a-o0()*18,216+t*10.6,6,"#f6ebc4")}for(let t=0;t<22;t++){let a=o0()*a0,o=214+o0()*130;Math.abs(a-286)>90&&Ge(e,a,o,a+34,o,2.6,me.sky)}Re(e,[[96,262],[206,262],[186,284],[118,284]],"#0c1424",3),Ge(e,150,262,150,206,4,"#0c1424")},10:e=>{k0(e,"#d5e0e4"),Ge(e,-8,296,300,176,22,me.wood),Ge(e,200,220,566,92,13,me.wood),Ge(e,250,198,332,56,9,me.wood),Ge(e,400,152,470,246,7,me.wood);for(let[t,a]of[[70,262],[128,226],[196,206],[240,158],[290,112],[330,62],[318,170],[384,144],[440,120],[502,98],[432,200],[470,244],[366,98],[160,262]])for(let o=0;o<2;o++){let s=t+(o?22:-6)+o0()*8,n=a+(o?-14:8),i=13+o0()*4;for(let r=0;r<5;r++){let l=r*1.257+t;jt(e,s+Math.cos(l)*i*.8,n+Math.sin(l)*i*.8,i*.62,o?"#e79aac":"#d9637f",1.8)}e.fillStyle=me.yel,e.beginPath(),e.arc(s,n,4,0,7),e.fill()}},11:e=>{k0(e,"#e6d9ba"),Re(e,[[90,70],[470,70],[470,316],[90,316]],"#f6f1e4",5),ji(e,70,74,420),Re(e,[[196,130],[364,130],[364,316],[196,316]],"#6b4a30",5),Ge(e,280,130,280,316,6);for(let t=0;t<4;t++)for(let a=0;a<2;a++)Re(e,[[210+a*82,144+t*24],[266+a*82,144+t*24],[266+a*82,160+t*24],[210+a*82,160+t*24]],"#d9c39a",2.4);Re(e,[[204,90],[356,90],[356,122],[204,122]],"#2c5a44",4);for(let t=0;t<4;t++)e.fillStyle=me.paper,e.fillRect(220+t*33,98,19,16);Re(e,[[400,206],[456,206],[456,316],[400,316]],"#2c5a44",5),Ge(e,410,236,446,236,7,me.ink),Re(e,[[0,316],[560,316],[560,350],[0,350]],"#a8a192",4),p4(e,162,320,1.15)},12:e=>{k0(e,"#fbf7ea")}},Ii=Object.keys(gd).sort();function Fi(e,t){let a=t/(a0+40)*Math.min(2,globalThis.devicePixelRatio||1),o=document.createElement("canvas");o.width=(a0+40)*a,o.height=(ia+40)*a,o.style.width=t+"px",o.style.height=t*(ia+40)/(a0+40)+"px";let s=o.getContext("2d");return s.scale(a,a),s.fillStyle="#fbf7ea",s.fillRect(0,0,a0+40,ia+40),s.translate(20,20),s.beginPath(),s.rect(0,0,a0,ia),s.clip(),pc(+e*37+11),gd[e](s),o}async function Xs(e,t,{keep:a}={}){let o=e.pool("card_"+t),s=Math.min(innerWidth*.9,520,innerHeight*.92),n=s*(ia+40)/(a0+40),i=l=>({style:{transform:`rotate(${l}deg)`,animation:"rise .4s"}});e.snd("paper"),await e.card(".pcard",_("div.lift",i(-2.5),Fi(t,s)),{minMs:450,hint:"翻过来"});let r=(o[1]||"").replace(/^[“"]|[”"]$/g,"").split(/["”]\s*/);e.snd("paper"),await e.card(".pcard",_("div.lift",i(1.8),_("div.pcback",{style:{width:s+"px",height:n+"px",fontSize:Math.max(13,s*.036)+"px"}},_("div.pcl",t==="12"?null:_("p",r[0]),t==="12"?null:_("small",o[0].replace(/^> /,""))),_("div.pcr",_("i"),_("b"),_("b"),_("b")),t==="12"||a?_("div.pcm",Jt({size:s*.2,mid:"寄"})):null,t==="11"?_("div.pcp",...[0,1,2,3].map(()=>_("u"))):null)),{minMs:450,hint:a?"收好":t==="12"?"收进邮包":"替他寄了"})}function gc(e,t){let{ui:a}=t,o=Object.keys(S.letters).filter(n=>Vt[n]);if(!o.length)return e.append(_("div.empty",_("div","邮包是空的。"),_("div","信还在柜台上。")));e.append(_("div.mails",o.map(n=>{let i=Vt[n],r=S.letters[n];return _("button.mail.nav",{onclick:()=>r.receipt?s(n):r.read?a.letter(n,{reread:!0}):a.toast("没到收件人手里，不能拆")},_("div.pm",Jt({size:58,mid:"寄"})),_("div.stp",Wo("env_"+i.to,46)),_("small",i.addr),_("b",i.env?.worn&&!r.receipt?"（磨掉了）":i.to),_("div.fr",i.from+" 寄"),r.receipt?_("div.done.ink","已签收"):null)})));function s(n){let i=t.pop([_("h3",Vt[n].from+" 寄给 "+Vt[n].to),_("div.acts",_("button.btn.nav",{onclick:()=>{i(),a.letter(n,{reread:!0})}},"再读一遍"),_("button.btn.blue.nav",{onclick:()=>{i(),a.receipt(n,{reread:!0})}},"看回执"))])}}function so(e,t){let{ui:a}=t,o=_("div.subtabs"),s=_("div"),n=[["猫","cats",qa.length],["发呆","benches",Fo.length],["邮票","stamps",Math.max(Object.keys(ao).length,S.stamps.length)]];S.cards?.length&&n.push(["明信片","cards",Ii.length]),S.cloths?.length&&n.push(["布","cloths",12]);let i=l=>{if(so.tab=l,[...o.children].forEach((c,h)=>c.classList.toggle("sel",h===l)),l===0&&s.replaceChildren(_("div.cats",qa.map(c=>{let h=S.cats.includes(c.id);return _("div"+(h?"":".no"),Oi(c,66,h),_("div",_("b",h?c.name:"？？"),_("small",h?`${c.coat}　${c.where}`:`听说在：${c.where.split(" ")[0]}`),h?_("p",c.desc):null))}))),l===1&&s.replaceChildren(_("div.bns",Fo.map((c,h)=>{let f=S.benches.includes(c.id);return _("div"+(f?"":".no"),_("i",f?"坐过":h+1),_("b",f?c.name:"还没坐过"),_("span",f?c.line:""))}))),n[l][1]==="cloths"&&(s.replaceChildren(),r()),n[l][1]==="cards"&&s.replaceChildren(_("div.album.pcs",Ii.map(c=>S.cards.includes(c)?_("button.nav",{"aria-label":"看明信片",onclick:()=>Xs(a,c,{keep:!0})},Fi(c,112)):_("div.no","还没捡到")))),l===2){let c=[...new Set([...Object.keys(ao),...S.stamps])];s.replaceChildren(_("div.album",c.map(h=>{let f=S.stamps.includes(h),d=ao[h]||{name:"一枚邮票",desc:""};return _("div",Wo(h,82,f),f?d.name:"空位",f?_("small",d.desc):null)})))}},r=async()=>{let{paintCloth:l,DIPS:c}=await import(new URL("maps/dye/cloth.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")).href);n[so.tab]?.[1]==="cloths"&&s.replaceChildren(_("div.album",(S.cloths||[]).map(h=>{let f=l(h,200);return f.style.cssText="width:96px;height:96px",_("div",f,c[h.d][0],_("small",h.q||""))})))};n.forEach(([l,c,h],f)=>o.append(_("button.nav",{onclick:()=>{a.snd("page"),i(f)}},l,_("em",`${S[c].length}/${h}`)))),e.append(o,s),i(n[so.tab]?so.tab:0)}var xd={三花:["#f3ecdc","#c87a3a","#2a2522"],奶牛:["#f3ecdc","#2a2522","#2a2522"],纯白:["#f7f2e6","#f7f2e6","#e8d9c2"],橘白:["#f3ecdc","#d98a3f","#d98a3f"],橘:["#d98a3f","#b8652a","#b8652a"],狸花:["#a08a68","#4a3d2e","#4a3d2e"],灰蓝:["#7d93a8","#5a7088","#5a7088"],玳瑁:["#4a3426","#b8652a","#231c18"],布偶:["#efe4d0","#8a6a52","#8a6a52"],长毛白:["#fbf8f0","#fbf8f0","#e6e0d4"],黑:["#2a2628","#2a2628","#3a3538"],黑白:["#2a2628","#f3ecdc","#f3ecdc"]};function Oi(e,t,a=!0){let[o,s]=yt(t,t),n=t/66;s.scale(n,n);let[i,r,l]=a?xd[e.coat]||xd.橘:["#cfc1a2","#cfc1a2","#cfc1a2"],c=a?"#1c1a1a":"#a89878";s.lineJoin="round";let h=()=>{s.beginPath(),s.moveTo(10,32),s.lineTo(12,7),s.lineTo(25,17),s.quadraticCurveTo(33,15,41,17),s.lineTo(54,7),s.lineTo(56,32),s.quadraticCurveTo(58,56,33,58),s.quadraticCurveTo(8,56,10,32),s.closePath()};if(h(),s.fillStyle=i,s.fill(),s.save(),h(),s.clip(),s.fillStyle=r,["奶牛","橘白","三花","黑白","布偶"].includes(e.coat)&&(e.coat==="黑白"?(s.beginPath(),s.ellipse(33,50,15,17,0,0,7),s.fill()):e.coat==="布偶"?(s.beginPath(),s.ellipse(33,40,13,14,0,0,7),s.fill(),s.fillRect(8,4,16,14),s.fillRect(42,4,16,14)):(s.beginPath(),s.ellipse(14,20,16,17,.4,0,7),s.fill()),s.fillStyle=l,(e.coat==="三花"||e.coat==="奶牛")&&(s.beginPath(),s.ellipse(53,22,13,17,-.4,0,7),s.fill())),s.strokeStyle=r,s.lineWidth=3.4,["橘","狸花","灰蓝","玳瑁"].includes(e.coat))for(let[f,d,p,u]of[[33,16,33,26],[26,17,27,25],[40,17,39,25],[8,36,18,38],[8,44,18,44],[58,36,48,38],[58,44,48,44]])s.beginPath(),s.moveTo(f,d),s.lineTo(p,u),s.stroke();if(s.restore(),h(),s.strokeStyle=c,s.lineWidth=3.4,s.stroke(),a){let f=["黑","玳瑁"].includes(e.coat)||e.coat==="黑白",d=f?"#e0a83a":c;if(e.coat==="布偶"||e.coat==="长毛白"){s.strokeStyle=c,s.lineWidth=2.6;for(let p of[22,44])s.beginPath(),s.arc(p,34,4.4,.2,2.94),s.stroke()}else{s.fillStyle=d;for(let p of[22,44])s.beginPath(),s.ellipse(p,35,3.6,5,0,0,7),s.fill();if(f){s.fillStyle="#1c1a1a";for(let p of[22,44])s.fillRect(p-.9,31.5,1.8,7)}}s.fillStyle="#c8705a",s.beginPath(),s.moveTo(30,42),s.lineTo(36,42),s.lineTo(33,45.5),s.fill(),s.strokeStyle=f?"#d8ceb8":c,s.lineWidth=1.5;for(let[p,u,m,g]of[[16,44,2,42],[16,47,3,50],[50,44,64,42],[50,47,63,50]])s.beginPath(),s.moveTo(p,u),s.lineTo(m,g),s.stroke()}else s.fillStyle=c,s.font="700 25px WenKai,serif",s.textAlign="center",s.fillText("？",33,45);return o}var wc={};X(wc,{EXPR:()=>no,NAMES:()=>Ks,charId:()=>rt,createStory:()=>yc,lint:()=>x4,parse:()=>yd,registerCall:()=>Zs,registerCommand:()=>Ni,test:()=>Qs});var Ks={周逸:"zhouyi",小满:"xiaoman",杨小满:"xiaoman",阿云:"ayun",董阿奶:"anai",阿奶:"anai",罗总:"luozong",罗荃:"luozong",阿坤:"akun",素芬:"sufen",杨素芬:"sufen",年轻素芬:"sufen_young",陆一鸣:"luyiming",段三爷:"duansanye",三爷:"duansanye",大鹏:"dapeng",小林:"xiaolin",主任:"cormorant",石骡子:"shiluozi",静音管家:"monk",灰衣人:"monk",撑伞的姑娘:"ayun",纸片阿坤:"akun",纸片陆一鸣:"luyiming"},rt=e=>Ks[e]||e,no={平常:"normal",微笑:"smile",大笑:"laugh",难过:"sad",生气:"angry",惊讶:"surprised",疲惫:"tired",闭眼:"closed",哭:"cry",又哭又笑:"teary",脸红:"blush",得意:"smug",无语:"deadpan"},m4=/^([（(]?)([^：:（()）\s!*#>/][^：:（()）]{0,11})(?:[（(]([^）)]+)[）)])?([）)]?)[：:]\s*(.*)$/;function yd(e,t=""){let a=new Map,o=null;return e.split(/\r?\n/).forEach((s,n)=>{let i=s.trim(),r=n+1;if(!i||i.startsWith("//"))return;if(i.startsWith("@scene")){let f=i.slice(6).trim().split(/\s+/)[0];o={id:f,ops:[],labels:{},file:t,ln:r},a.set(f,o);return}if(!o)return;let l=f=>o.ops.push({...f,ln:r});if(i[0]==="#"){o.labels[i.slice(1).trim()]=o.ops.length;return}if(i[0]===">")return l({t:"narr",text:i.slice(1).trim()});if(i[0]==="?")return l({t:"choice",prompt:i.slice(1).trim(),opts:[]});if(i[0]==="*"){let f=i.match(/^\*\s*(?:\[if\s+([^\]]+)\]\s*)?(.*?)\s*(?:->|→)\s*(\S+)\s*$/);if(!f)return l({t:"bad",text:i});let d=o.ops[o.ops.length-1];(!d||d.t!=="choice")&&(l({t:"choice",prompt:"",opts:[]}),d=o.ops[o.ops.length-1]),d.opts.push({cond:f[1],text:f[2],to:f[3]});return}if(i[0]==="!"){let[f,...d]=i.slice(1).trim().split(/\s+/);return l({t:"cmd",name:f,args:d,rest:i.slice(1).trim().slice(f.length).trim()})}let c=i.match(m4);if(c)return l({t:"say",who:c[2].trim(),expr:c[3]||"",inner:!!c[1],text:c[5]});let h=o.ops[o.ops.length-1];h&&(h.t==="say"||h.t==="narr")?h.text+=`
`+i:l({t:"narr",text:i})}),a}function Qs(e){return e?String(e).split("||").some(t=>t.split("&&").every(wd)):!0}function wd(e){if(e=e.trim(),e[0]==="!")return!wd(e.slice(1));let t=e.match(/^(.+?)\s*(>=|<=|==|!=|>|<|=)\s*(-?[\w.]+)$/);if(!t)return!!vd(e);let a=Number(vd(t[1]))||0,o=Number(t[3]);return{">=":a>=o,"<=":a<=o,">":a>o,"<":a<o,"=":a===o,"==":a===o,"!=":a!==o}[t[2]]}function vd(e){if(e=e.trim(),e.startsWith("item:"))return S.inv[e.slice(5)]||0;if(e.startsWith("jiama:"))return S.jiama.owned[e.slice(6)]||0;if(e.startsWith("party:"))return S.party.some(t=>t.id===rt(e.slice(6)));if(e.startsWith("seen:"))return S.seen[e.slice(5)]||0;if(e.startsWith("quest:")){let[,t,a]=e.split(":");return a?S.quests[t]===a:S.quests[t]}return e==="ch"||e==="money"?S[e]:e==="cats"||e==="benches"||e==="stamps"?S[e].length:S.flags[e]}var vc={};function Ni(e,t){vc[e]=t}var Wi=new Map,kd={};function Zs(e,t){kd[e]=t}var it=(e,t)=>{let a=parseFloat(e);return Number.isFinite(a)?a:t},pe=Ni;pe("goto",(e,[t])=>({goto:t}));pe("end",()=>({end:!0}));pe("if",(e,t)=>Qs(t.slice(0,-1).join(" "))?{goto:t[t.length-1]}:null);pe("set",(e,[t,a="1"])=>{S.flags[t]=a==="true"?!0:a==="false"?0:isNaN(+a)?a:+a,t==="ch"&&(S.ch=+a)});pe("add",(e,[t,a="1"])=>{S.flags[t]=(Number(S.flags[t])||0)+it(a,1)});pe("ch",(e,[t])=>{S.ch=it(t,S.ch)});pe("wait",(e,[t])=>e.hold(it(t,.5)));pe("fade",(e,[t,a])=>e.ui.fade(t,e.skipping()?.08:it(a,.6)));pe("title",(e,t,a)=>{let[o,s]=a.rest.split(/[|｜]/);return/^(第.章|终章)/.test(o)&&S.party.forEach(n=>{n.hp=null}),e.ui.chapter(o.trim(),(s||"").trim())});pe("cut",e=>{e.skipping()||e.ui.cut()});pe("where",(e,t,a)=>{e.ui.where(a.rest)});pe("place",(e,t,a)=>{let[o,s]=a.rest.split(/[|｜]/);e.ui.place(o.trim(),(s||"").trim())});var b4={move:["按住屏幕拖一拖，往哪拖往哪走","方向键，或者点地面，走一走"],jiama:["「开路」贴在周逸身上了。换着贴：邮包里的「甲马」"],map:["去过的地方不用再走：邮包里的「地图」，点一下就到"],duian:["双廊在对岸：打开邮包里的「地图」，点双廊渔村"]};pe("tip",(e,[t])=>{let a=b4[t];a&&e.ui.toast(a[matchMedia("(hover: none)").matches?0:1]||a[0],3200)});pe("move",(e,t)=>e.stage.move(rt(t[0]),t.slice(1)));pe("turn",(e,[t,a])=>e.stage.turn(rt(t),rt(a)));pe("anim",(e,[t,a,...o])=>e.stage.anim(rt(t),a,o.includes("loop"),o.includes("wait")));pe("face",(e,[t,a])=>e.stage.face(rt(t),no[a]||a));pe("mood",(e,[t,a])=>{a&&a!=="none"?Wi.set(rt(t),no[a]||a):Wi.delete(rt(t))});pe("walkto",(e,[t,a,...o])=>e.world.walkTo(t.replace("@",""),it(a,1.6),o.join(" ")));pe("emote",(e,[t,a])=>e.stage.emote(rt(t),a));pe("show",(e,[t,...a])=>e.stage.show(rt(t),a));pe("hide",(e,[t])=>e.stage.hide(rt(t)));pe("cam",(e,[t,...a])=>e.stage.cam(t,a));pe("tod",(e,[t,a])=>{e.eng?.setTimeOfDay?.(t,it(a,0))});pe("wind",(e,[t,a,o,s])=>{e.eng?.setWind?.(it(t,1),it(a,0),it(o,.4),it(s,1))});pe("weather",(e,[t,a,o])=>{e.eng?.fx?.weather?.(t,it(a,1),it(o,1))});pe("sat",(e,[t,a])=>{S.sat=it(t,1),e.eng?.setGrade?.({saturation:S.sat},it(a,1))});pe("music",(e,[t,a])=>{!t||t==="none"||t==="stop"?e.audio.stop(it(a,1.2)):e.audio.music(t,{fade:it(a,1.2)})});pe("sfx",(e,[t])=>{e.audio.sfx(t)});pe("amb",(e,t)=>{e.audio.ambience(t.length>1?t:t[0])});pe("muffle",(e,[t,a])=>{S.muffle=it(t,0),e.audio.setMuffle(S.muffle,it(a,1))});pe("hush",(e,[t])=>{let a=t!=="off";e.ui.dialog.hush?.(a),e.stage?.setLift?.(!0,a?innerHeight>innerWidth?.07:.04:void 0)});pe("layers",(e,[t])=>{e.audio.setLayers(it(t,9))});pe("give",(e,[t,a])=>{if(t.startsWith("stamp_"))return e.collect("stamps",t);let o=it(a,1);return sa(t,o),e.ui.gotItem(t,o)});pe("take",(e,[t,a])=>{sa(t,-it(a,1))});pe("money",(e,[t])=>{S.money=Math.max(0,S.money+it(t,0))});pe("jiama",(e,[t,a])=>(Os(t,it(a,1)),e.ui.gotJiama(t)));pe("equip",(e,[t,a])=>{let o=S.jiama.equipped[rt(t)]||=[null,null,null];if(!o.includes(a)){let s=o.indexOf(null);s>=0&&(o[s]=a)}});pe("stamp",(e,[t])=>e.collect("stamps",t));pe("cat",(e,[t])=>e.collect("cats",t));var _d=-1e9;pe("join",async(e,[t,a])=>{jo(rt(t)),e.onParty?.(),a!=="quiet"&&(await e.ui.joined(rt(t)),_d=performance.now())});pe("leave",(e,[t])=>{Ml(rt(t)),e.onParty?.()});pe("quest",(e,[t,a="开始",...o])=>e.quest(t,a,o.join(" ")));pe("goal",(e,t,a)=>{S.goal=a.rest,e.ui.hud.refresh(!0)});pe("ticket",(e,t,a)=>e.ui.ticket(a.rest));pe("letter",(e,[t,a])=>e.ui.letter(t,{quiet:a==="quiet"}));pe("receipt",(e,[t])=>e.ui.receipt(t));pe("battle",(e,[t,...a])=>e.battle(t,{story:!0,...Object.fromEntries(a.map(o=>o.split("=")))}).then(o=>(S.flags.lastBattle=o.win?1:0,null)));pe("minigame",(e,[t,...a])=>e.minigame(t,{args:a}).then(o=>{S.flags["mini_"+t]=o?.score??1}));pe("map",(e,[t,a])=>e.gotoMap(t,a,{fromStory:!0}));pe("toast",(e,t,a)=>{performance.now()-_d<900&&/加入|同行/.test(a.rest)||e.ui.toast(a.rest)});pe("skill",(e,[t,a])=>{let o=S.party.find(s=>s.id===rt(t));return o&&!o.skills.includes(a)&&o.skills.push(a),e.ui.gotSkill(rt(t),a)});pe("save",e=>{e.autosave()});pe("call",(e,[t,...a])=>{let o=e.mapDef?.calls?.[t]||kd[t];if(!o){console.warn("[story] 没有实现的演出 !call",t);return}return o(e,...a)});function yc(e){let t=new Map,a=new Set,o=0,s={scenes:t,running:!1,current:null,aborted:!1,abort(){s.aborted=!0},add(r,l){for(let[c,h]of yd(r,l))t.has(c)&&console.warn("[story] 重复场景",c,l),t.set(c,h)},has:r=>t.has(r),async run(r){let l=t.get(r);if(!l)return console.warn("[story] 找不到场景",r),!1;o++,o===1&&(s.aborted=!1),s.running=!0;let c=s.current;s.current=r,o===1&&e.onStoryStart?.(r),S.seen[r]=(S.seen[r]||0)+1;try{await n(l)}finally{o--,s.current=c,o||(s.running=!1,Wi.clear(),await e.onStoryEnd?.(r))}return!0}};async function n(r){let l=0,c=0;for(;l<r.ops.length;){if(s.aborted)return;if(++c>2e4){console.error("[story] 死循环？",r.id);return}let h=r.ops[l++];s.at=r.id+":"+h.ln;let f;try{f=await i(h,r)}catch(d){console.error(`[story] ${r.file}:${h.ln} (${r.id})`,d)}if(f?.end)return;if(f?.goto){let d=f.goto.replace(/^#/,"");if(d in r.labels)l=r.labels[d];else{if(d==="end"||d==="结束")return;t.has(d)?(S.seen[d]=(S.seen[d]||0)+1,r=t.get(d),l=0):console.warn(`[story] ${r.id}:${h.ln} 没有标签`,d)}}}}async function i(r){switch(r.t){case"say":{let l=rt(r.who),c=no[r.expr]||r.expr||Wi.get(l)||"normal";e.stage.speak(l,c,r.inner),await e.ui.dialog.say({who:r.who,id:l,expr:c,text:$i(r.text),inner:r.inner}),e.stage.hush(l);return}case"narr":return e.ui.dialog.narrate($i(r.text));case"choice":{let l=r.opts.filter(h=>Qs(h.cond));if(!l.length)return;let c=await e.ui.choice($i(r.prompt),l.map(h=>$i(h.text)));return{goto:l[c].to}}case"cmd":{let l=vc[r.name];if(!l){a.has(r.name)||(a.add(r.name),console.warn("[story] 未知指令 !"+r.name));return}return g4.has(r.name)&&await e.ui.dialog.close(),l(e,r.args,r)}case"bad":console.warn("[story] 看不懂的行",r.ln,r.text)}}return s}var g4=new Set(["walkto","wait","fade","title","move","cam","give","jiama","join","ticket","letter","receipt","battle","minigame","map","skill","call","stamp","cat"]),$i=e=>e.replace(/\{([^{}:]+)\}/g,(t,a)=>S.flags[a]??(S[a]!=null&&typeof S[a]!="object"?S[a]:t));function x4(e,t=e,a=[]){let o=[],s=new Set([...Object.keys(vc),...a]);for(let n of e.values()){let i=(l,c)=>o.push(`${n.file}:${l.ln} [${n.id}] ${c}`),r=(l,c)=>{c=c.replace(/^#/,""),!(c in n.labels)&&!t.has(c)&&c!=="end"&&c!=="结束"&&i(l,`没有标签 ${c}`)};for(let l of n.ops)l.t==="bad"&&i(l,"看不懂: "+l.text),l.t==="say"&&l.expr&&!no[l.expr]&&i(l,"未知表情 "+l.expr),l.t==="choice"&&(l.opts.length||i(l,"空选项组"),l.opts.forEach(c=>r(l,c.to))),l.t==="cmd"&&(s.has(l.name)||i(l,"未知指令 !"+l.name),(l.name==="goto"||l.name==="if")&&r(l,l.args[l.args.length-1]||""))}return o}var p0=e=>zd[e]||Object.keys(Ks).find(t=>Ks[t]===e)||e,zd={xiaoman:"杨小满",anai:"董阿奶",sufen:"杨素芬",luozong:"罗总"},Md={深圳:"SHENZHEN",大理:"DALI"},kc={meizijiu:{name:"一坛梅子酒",key:!0,desc:"沉船里捡的，泥封还是好的。",flavor:"底下压过一张欠条，墨早就化了。欠的大概就是这一坛。"},guazi:{name:"半包瓜子",key:!0,desc:"用餐巾纸包好的。",flavor:"飞机上那位大叔留下的。他睡着的时候包的。"}};function _c(e,t){function a(v,w,{minMs:y=500,auto:k=0,hint:M="",dim:T=!0}={}){return new Promise(z=>{t.opts.fast?(y=0,k=t.opts.autoplay?80:k):t.opts.autoplay&&(k||=1800);let q=performance.now(),E=!1,C=0,R=_("div.card"+v,T?_("div.dim"):null,w,M?_("div.hint",M):null),P=async()=>{E||(E=!0,clearTimeout(C),clearInterval(N),H(),R.classList.add("bye"),t.hud.show("card"),setTimeout(()=>R.remove(),380),await at(t.opts.fast?0:180),z())},L=()=>{performance.now()-q>=y&&P()};R.addEventListener("click",L);let H=vt({name:"card",key:j=>{(j==="ok"||j==="back")&&L()}});t.hud.hide("card"),e.append(R);let N=setInterval(()=>{$e.on&&performance.now()-q>500&&P()},60);k&&(C=setTimeout(P,k))})}let o={风:"#4f6f5a",花:"#c8402f",雪:"#4a6b86",月:"#1f3a5f",收:"#3a3a3e"};function s(v,w=""){let y=v.split(/\s+/),k=y.length>1?y[y.length-1]:v,M=y.length>1?y.slice(0,-1).join(" "):"";t.snd("chapter"),setTimeout(()=>t.snd("stamp"),t.opts.fast?0:1560);let T=w.split(/——|\|/).filter(Boolean),z=Jt({top:S.ch<1?"广东深圳":"云南大理",mid:"寄",size:104,color:"#1c1a1a"});return a(".chap",_("div.bx",{style:{"--c":o[k[0]]||"#1f3a5f"}},_("div.blk.ink2"+(k.length>1?".long":"")+(k.length===3?".three":""),_("b",k)),_("div.tt",M?_("div.n",M):null,_("div.s",T.map(q=>_("div",q)))),z),{dim:!1,minMs:900,auto:4600})}function n(v){let w=v.match(/^(.*?)(?:[（(](.*)[）)])?$/),y=w[2]||"",[k,M=""]=w[1].trim().split(/　+|\s{2,}/),T=M.match(/(\S+)\s*(?:→|->|—|-)\s*(\S+)/),z=T?.[1]||"大理",q=T?.[2]||"深圳",E=/退/.test(v),C=/起飞/.test(M),R=S.tickets||[],P=R.lastIndexOf("退票")+1,L=C?[]:R.slice(P),H=!L.length,N=C||P&&!E?"":t.pool("menu_ticket")[E?4:Math.min(3,L.length)];C||(S.tickets=[...R,k],S.ticket=k),t.snd("paper"),setTimeout(()=>t.snd("stamp"),t.opts.fast?0:1400);let j=Ut('<svg viewBox="0 0 200 24" preserveAspectRatio="xMidYMid meet" style="width:100%;height:24px"><path d="M2 14q30-6 66-1M134 13q36-5 64 1" stroke="#1c1a1a" stroke-width="2.4" fill="none" stroke-dasharray="7 5"/><path d="M84 13l10-1 9-10h6l-5 10h10l5-4h5l-4 6 4 5h-5l-5-3h-10l5 9h-6l-9-10-10-1Z" fill="#c8402f"/></svg>'),K=U=>_("div",{style:{fontWeight:700}},U);return a(".ticket",_("div.lift",_("div.tkt",_("div.m.sheet",_("div.hd",_("span","登机牌"),_("span","经济舱")),_("div.rt",_("div",z,_("small",Md[z]||"")),_("div.ln",j),_("div",q,_("small",Md[q]||""))),_("div.tm",_("small","起飞时间"),L.slice(-4).map((U,A,F)=>_("span.old"+(A===F.length-1?".last":""),U)),E?null:_("div.new"+(C?".missed":""),k)),y&&y!=="已出票"?_("div.note2",y):null,N?_("div.note2",{style:{opacity:.7}},N):null),_("div.s.sheet",_("div.hd","副联"),_("small","旅客"),K("周逸"),_("small",{style:{marginTop:"6px"}},"座位"),K("31B"),_("div.bars")),_("div.st.ink",E?"已退票":C?"已起飞":H?"已出票":"改 签"))),{minMs:1300,hint:"轻点继续"})}function i(v,w,y,k,M){return t.snd("item"),a(".g",_("div.lift",_("div.got.sheet",w,_("div",_("div.k",v),_("div.n",y,k>1?_("em","×"+k):null),M?_("div.d",M):null))),{minMs:350,hint:"轻点收好"})}function r(v,w=1){if(v.startsWith("stamp_"))return l(v);let y=t.itemInfo(v);return i(y.key?"重要的东西":"收下",Io(v,76),y.name,w,y.flavor||y.desc)}function l(v){let w=t.codex.stamp(v);return i("集邮",t.stampEl(v,74),w.name,1,w.desc)}let c=v=>i(`猫　${S.cats.length} / 12`,Oi(v,76),v.name,1,v.desc);function h(v){let w=t.data.jiama[v]||{name:v},y=Math.min(innerHeight*.56,420),k=Gi(w);return t.snd("print"),a(".j",_("div.gotj",_("div.pr",za(v,y*.66,y)),_("div.tx",_("div.k","得到甲马"),_("h3",w.name),w.flavor?_("p",w.flavor):null,_("p",_("b",{style:{color:"var(--gold)"}},"装 "),w.pdesc||w.desc||""),k?_("p",_("b",{style:{color:"#e58a72"}},"焚 "),k):null)),{minMs:700,hint:"轻点收好"})}function f(v,w){let y=t.data.skills[w]||{name:w};return i(`${p0(v)} 学会了`,_("div",{style:{flex:"none"}},_("div.stampname.ink",{style:{"--c":E0(v),writingMode:"vertical-rl",fontSize:"1.05em"}},y.name)),y.name,1,y.flavor||y.desc)}function d(v){t.snd("join");let w=Math.min(innerHeight*.62,innerWidth*.8,460);return a(".jn",_("div.joined",{style:{"--c":E0(v)}},_("div.bar.ink2"),_("div.pt",I0(v,"smile",w)),_("div.t",_("span","同行"),_("b",p0(v)),_("span",t.data.heroes[v]?.role||""))),{minMs:700,auto:3200})}function p(v){let w=v.env||{},y=Ne(St(v.to+v.from)),k=Array.from({length:Math.min(w.returns||0,12)},(M,T)=>_("div.ret.ink",{style:{left:5+y()*58+"%",top:50+y()*38+"%",transform:`rotate(${(y()-.5)*38}deg)`}},T%3?"改日再投":"收件人正忙"));return _("div.env",_("div.bd",_("div.boxes","671000".split("").map(M=>_("i",M))),_("div.to",v.addr||"",_("b",{class:w.worn?"worn":""},v.to+"　收")),_("div.fr",v.from+" 寄"),_("div.stp",t.stampEl(w.stamp||"env_"+v.to,72)),Jt({mid:(v.date||"").slice(0,4).trim(),size:84}),k,w.stain?_("div.stain"):null))}async function u(v,{quiet:w,reread:y}={}){let k=Vt[v]||{from:"？",to:"？",body:"（信纸是空的）"},M=S.letters[v]||={};M.got=M.read=!0,M.at||=Date.now(),t.hud.hide("letter");let T=k.slow||1,z=_("div.card.ltr"+(k.paper==="stone"?".deep":""),_("div.dim"));e.append(z);let q=null,E=vt({name:"letter",key:F=>{F==="ok"||F==="back"?q?.(!0):(F==="down"||F==="up")&&z.querySelector(".in")?.scrollBy(0,F==="down"?120:-120)}});if(z.addEventListener("click",F=>{F.target.closest(".foot")||q?.(!1)}),!w&&!y){let F=p(k),G=_("div.hint","轻点拆信");z.append(F,G),t.snd("paper");let fe=performance.now();await new Promise($=>{q=()=>{performance.now()-fe>300&&$()},t.opts.autoplay&&setTimeout($,t.opts.fast?30:1200)}),q=null,t.snd("open"),F.classList.add("open"),G.remove(),await at(t.opts.fast?0:430),F.remove()}let C=Ne(St(v)),R=_("div.bod"),P=[],L=k.paper==="stone";L&&await Promise.race([document.fonts?.load?.("28px MaShan",k.body).catch(()=>{}),at(1800)]);for(let F of k.body.split(`
`)){let G=_("p");for(let fe of F){let $=_("span",{style:{transform:`translateY(${((C()-.5)*1.8).toFixed(2)}px) rotate(${((C()-.5)*4).toFixed(1)}deg)`,whiteSpace:"pre"}},fe);if(L){let V=/[，。？]/.test(fe),le=Math.sin(P.length*.55)*.035;Object.assign($.style,{fontSize:`${(1+(C()-.5)*.12).toFixed(3)}em`,transform:`translate(${V?-.16:0}em, ${((C()-.5)*.07+le+(V?.17:0)).toFixed(3)}em) rotate(${((C()-.5)*3.4).toFixed(1)}deg)`,color:`rgba(24, 36, 43, ${(.7+C()*.3).toFixed(2)})`}),!V&&C()<.3&&($.classList.add("fb"),$.style.setProperty("--fa",`${(8+C()*22).toFixed(0)}deg`))}if(/[，。！？、；：”』」）…]/.test(fe)&&G.lastChild){let V=G.lastChild;if(V.tagName!=="NOBR"){let le=_("nobr");V.replaceWith(le),le.append(V),V=le}V.append($)}else G.append($);P.push([$,fe])}P.push([null,`
`]),R.append(G)}let H=_("div.sg",k.sign?_("div",k.sign):null,k.date?_("div",{style:{fontSize:".8em"}},k.date):null),N=_("div.in",R,H),j=_("button.btn.nav","收 好"),K=_("div.lp",_("div.sheet.pp-"+(k.paper||"line"),{style:{display:"flex",flexDirection:"column",minHeight:0}},N,k.env?.stain?_("div.stain"):null),_("div.foot",j));z.append(K);let U=y||t.opts.fast?2:0;q=()=>{U=Math.min(2,U+1)},U||await at(720);for(let F=0;F<P.length&&U<2;F++){let[G,fe]=P[F];if(!G){await at(U?40:k.hush&&F>k.body.lastIndexOf(`
`)-1?1500:420*T);continue}if(G.classList.add("v"),F%3===0){t.snd("pen",{vol:.3});let $=G.getBoundingClientRect(),V=N.getBoundingClientRect();$.bottom>V.bottom-30&&N.scrollBy({top:$.bottom-V.bottom+70,behavior:"smooth"})}await at(U?14:(/[。？！]/.test(fe)?520:/[，、]/.test(fe)?260:88)*T)}for(let[F]of P)F?.classList.add("v");H.classList.add("v"),await at(t.opts.fast?0:500),K.classList.add("done");let A=performance.now();await new Promise(F=>{j.onclick=F,q=G=>{G&&performance.now()-A>350&&F()},t.opts.autoplay&&setTimeout(F,t.opts.fast?30:1500)}),t.snd("paper"),E(),z.classList.add("bye"),setTimeout(()=>z.remove(),380),t.hud.show("letter")}async function m(v,{reread:w}={}){let y=Vt[v]||{from:"？",to:"？"},k=S.letters[v]||={};k.got=k.receipt=!0,k.signedAt||=Date.now(),t.hud.hide("receipt");let M=Ql(y.hand||v,innerHeight<520?88:innerWidth<460?98:108,"收到"+(y.mark||"")),T=y.hold&&!w?_("div.hold","按住，写下去"):null,z=_("div.hint",{style:{display:"none"}},"轻点收好"),q=_("div.fin",Jt({mid:"妥投",bottom:"有信慢递",size:88,color:"#c8402f",waves:!1,rot:14})),E=_("div.rcp",_("h3","签收回执"),_("dl",_("dt","寄件人"),_("dd",y.from),_("dt","收件人"),_("dd",y.env?.worn?"（磨掉了）":y.to),_("dt","寄出"),_("dd",y.date||"不详"),_("dt","退件"),_("dd",(y.env?.returns||0)+" 次")),_("div.sig",_("small","收件人签字"),M.el,T),q),C=_("div.card.rc",_("div.dim"),_("div.lift",E),z);e.append(C);let R=null,P=!1,L=vt({name:"receipt",repeat:!0,key:(H,N)=>{H==="ok"?(P=!0,N.repeat||R?.()):H==="back"&&R?.()},keyup:()=>{P=!1}});C.addEventListener("pointerdown",()=>{P=!0});for(let H of["pointerup","pointercancel","pointerleave"])C.addEventListener(H,()=>{P=!1});if(C.addEventListener("click",()=>R?.()),w||t.opts.fast)M.draw(1);else if(T){let H=0,N=performance.now(),j=0;await new Promise(K=>{let U=A=>{let F=Math.min(50,A-N);N=A,P||t.opts.autoplay?(H+=F/5200,T.classList.add("off"),T.style.marginTop="74px",A-j>150&&(j=A,t.snd("pen",{vol:.5})),M.draw(H)):T.classList.remove("off"),H<1?requestAnimationFrame(U):K()};requestAnimationFrame(U)}),T.classList.add("off")}else await at(650),await M.play(()=>t.snd("pen",{vol:.5}));t.opts.fast||await at(420),t.snd("stamp"),E.classList.add("done"),z.style.display="",await at(t.opts.fast?0:500),await new Promise(H=>{R=H,t.opts.autoplay&&setTimeout(H,t.opts.fast?30:1200)}),L(),C.classList.add("bye"),setTimeout(()=>C.remove(),380),t.hud.show("receipt")}let g=null;function b(v,w){g?.remove();let y=g=_("div.place",Jt({top:v.slice(0,5),mid:"到",size:74,color:"#f3ecdc",waves:!1}),_("div",_("b",v),w?_("span",w):null));e.append(y),setTimeout(()=>y.classList.add("bye"),2600),setTimeout(()=>y.remove(),3600)}function x(v){let w=_("div.where",v);e.append(w),setTimeout(()=>w.classList.add("bye"),4200),setTimeout(()=>w.remove(),5200)}return{where:x,envelope:v=>p(Vt[v]),chapter:s,ticket:n,gotItem:r,gotStamp:l,gotCat:c,gotJiama:h,gotSkill:f,joined:d,letter:u,receipt:m,place:b,card:a}}var Gi=e=>e&&(e.bdesc||e.burnDesc||(typeof e.burn=="string"?e.burn:e.burn?.desc))||"";var qc={};X(qc,{createHud:()=>zc});var v4={说话:"talk",看看:"look",坐下:"sit",歇歇:"sit",打开:"letter",翻翻:"book",尝尝:"food",上车:"door",敲门:"door",下楼:"door",捡起来:"take",点上:"jiama",烧掉:"jiama",摸摸:"pet",拿起:"take",拿:"take",进去:"door",出去:"door",进门:"door",出门:"door",回去:"door",上楼:"door"};function zc(e,t){let a=new Set(["boot"]),o=_("div.tt"),s=_("div.goal",{role:"button","aria-label":"当前目标",onclick:()=>{s.classList.toggle("min"),t.snd("page")}},_("div.pinb",Ht("pin")),o),n=_("button.menub",{"aria-label":"打开邮包",onclick:()=>t.game?.openMenu?.()},Ht("bag"),H0("M")),i=_("button.hudact",{onclick:()=>t.game?.interact?.()}),r=_("div.hudhp"),l=_("div.hud.off",s,n,i,r),c=_("div.tag",{style:{display:"none"}},_("div")),h=_("div.gflag",{style:{display:"none"}},_("i"),_("b"));e.append(h,c,l);let f=null,d="",p=!1,u=()=>{let g=a.size>0;l.classList.toggle("off",g),g&&(c.style.display=h.style.display="none",e.querySelector(".place")?.classList.add("bye"))};function m(g){let b=t.game?.eng,x=S.goalAt,v=()=>{h.style.display="none"};if(!x||!b?.player||a.size)return v();let w=b.interactables?.find(j=>j.id===x&&j.on)||b.npcs?.get?.(x)||b.triggerList?.find(j=>j.id===x)||t.game.mapDef?.points?.[x];if(!w)return v();let y=w.pos&&typeof w.pos=="function"?w.pos():Array.isArray(w)?{x:w[0],z:w[1]}:w;if(Math.hypot(y.x-b.player.x,y.z-b.player.z)<2.2)return v();let M=g({x:y.x,y:w.char||w.npc?2:(w.h??1)+.5,z:y.z}),T=g({x:b.player.x,y:1,z:b.player.z}),z=innerWidth,q=innerHeight,E=30,C=84,R=q-40;if(!M||!T)return v();let P=M.visible===!1||M.x<E||M.x>z-E||M.y<C||M.y>R||y.z>b.player.z+1&&M.y<T.y,L=M.x,H=M.y,N=0;if(P){let j=y.x-b.player.x,K=(y.z-b.player.z)*.8,U=Math.min(j>0?(z-E-T.x)/j:j<0?(E-T.x)/j:1e9,K>0?(R-T.y)/K:K<0?(C+40-T.y)/K:1e9);L=T.x+j*U,H=T.y+K*U,N=Math.atan2(K,j)*57.3}h.style.display="",h.classList.toggle("out",P),h.style.transform=`translate(${L.toFixed(1)}px,${H.toFixed(1)}px)`,h.lastChild.style.transform=`rotate(${N.toFixed(0)}deg)`}return{el:l,hide(g="x"){a.add(g),u()},show(g="x"){a.delete(g),u()},get visible(){return!a.size},refresh(g){s.style.display=S.goal?"":"none",S.goal!==d&&(o.textContent=d=S.goal,g&&(s.classList.remove("min","new"),s.offsetWidth,s.classList.add("new")))},near(g){if(f=g,i.classList.toggle("in",!!g),g){let b=g.label||"看看";i.replaceChildren(Ht(v4[b]||"look"),_("span",b),_("small","E / 空格"))}c.firstChild.textContent=g?.name||"",g?.name||(c.style.display="none")},frame(g){if(m(g),!f?.name||a.size)return;let b=g(f),x=t.game?.eng?.player,v=x&&!f.npc?g({x:x.x,y:1.6,z:x.z}):null;if(b&&v&&Math.abs(v.x-b.x)<62&&b.y>v.y-14&&b.y<v.y+70&&(b.y=v.y-14),!b||b.visible===!1){c.style.display="none";return}c.style.display="",c.style.transform=`translate(${b.x.toFixed(1)}px,${(b.y-10).toFixed(1)}px)`},maze(g){p=g,this.party()},party(){r.style.display=p?"":"none",p&&r.replaceChildren(...S.party.map(g=>{let b=t.maxHp(g),x=g.hp??b;return _("div.p",Gs(g.id,30,30),_("div",_("div.b",_("i",{style:{width:x/b*100+"%"}}))))}))}}}var Xc={};X(Xc,{createMenu:()=>Vc});var Sc={};X(Sc,{foodPage:()=>Ys,jiamaPage:()=>Ec,peoplePage:()=>Uo});var y4={ku:"#4b4032",tian:"#c8402f",wei:"#8a5a1c"},Tc=e=>Object.entries(S.jiama.equipped).filter(([,t])=>t?.includes(e)).map(([t])=>t),qd=()=>S.party.map(e=>e.id);function Td(e,t,a){let o=S.jiama.equipped;if(o[e]||=[null,null,null],a){let s=[];for(let i in o)o[i]?.forEach((r,l)=>r===a&&!(i===e&&l===t)&&s.push([i,l]));for(;s.length>=(S.jiama.owned[a]||0);){let[i,r]=s.shift();o[i][r]=null}let n=o[e].indexOf(a);n>=0&&n!==t&&(o[e][n]=null)}o[e][t]=a}function Ec(e,t){let{ui:a}=t,o=a.data.jiama,s=Object.keys(o);if(!s.length)return e.append(_("div.empty","还没有甲马。"));let n=_("div.wall");for(let r of s){let l=S.jiama.owned[r]||0,c=Tc(r);n.append(_("button.nav"+(l?"":".no"),{onclick:()=>l?i(r):a.toast("这块版还没刻出来")},za(r,96,144,!0),_("div",l?o[r].name:"？"),l?_("span.ct",l):null,c.length?_("span.eq",p0(c[0]).slice(-2)+"带着"):null))}e.append(n);function i(r){let l=o[r],c=l.recipe||{},h=Object.entries(c).filter(([m])=>m!=="plate").map(m=>m[1]),f=a.data.materials,d=m=>(S.inv[m]||0)>0,p=h.every(d),u=t.pop([_("div.row",za(r,132,198),_("div",_("h3",l.name),_("p.fl",l.flavor||""),_("p",_("span.tagk.b","装上"),l.pdesc||l.desc),_("p",_("span.tagk","焚掉"),Gi(l)),...(a.data.sets||[]).filter(m=>m.of.includes(r)).map(m=>_("p.fl",`凑对「${m.name}」：同一个人带上${m.need?"这几张里的"+"一二三四"[m.need-1]+"张":""}${m.of.map(g=>S.jiama.owned[g]||g===r?o[g].name:"？").join("、")}。${m.desc}`)),h.length?_("p.fl","再印一张要：",h.map((m,g)=>[g?"、":"",_("span",{style:{color:d(m)?"var(--moss)":"var(--red)"}},`${f[m]?.name||m}（${S.inv[m]||0}）`)])):null)),_("div.acts",qd().map(m=>_("button.btn.nav",{onclick:()=>{let g=S.jiama.equipped[m]||[],b=g.indexOf(null);Td(m,g.includes(r)?g.indexOf(r):b<0?2:b,g.includes(r)?null:r),a.snd("stamp"),u(),t.refresh()}},(S.jiama.equipped[m]?.includes(r)?"从":"给")+p0(m).slice(-2)+(S.jiama.equipped[m]?.includes(r)?"取下":"带上"))),h.length?_("button.btn.pri.nav",{disabled:!p,onclick:async()=>{u();let m=await a.game.minigame("print",{plate:r});m?.cancel||(h.forEach(g=>sa(g,-1)),Os(r,m?.score>=.9?2:1),a.toast(m?.score>=.9?`印得真匀，多揭下来一张「${l.name}」`:`印好一张「${l.name}」`),t.refresh())}},"印一张"):null)])}}function Ys(e,t){let{ui:a}=t,o=Object.keys(S.inv).filter(c=>S.inv[c]>0),s=[["吃喝",c=>a.itemInfo(c).taste],["家伙",c=>!a.itemInfo(c).taste&&!a.itemInfo(c).key&&!a.data.materials[c]],["纸墨",c=>a.data.materials[c]],["要紧的",c=>a.itemInfo(c).key]],n=_("div.subtabs"),i=_("div"),r=c=>{Ys.tab=c,[...n.children].forEach((f,d)=>f.classList.toggle("sel",d===c));let h=o.filter(s[c][1]);i.replaceChildren(h.length?_("div.goods",h.map(f=>{let d=a.itemInfo(f);return _("button.nav",{onclick:()=>l(f)},Io(f,52),_("div.g2",d.name,d.taste?_("span.ta",{style:{background:y4[d.taste]}},a.data.taste[d.taste]):null,_("small",d.desc)),_("span.n","×"+S.inv[f]))})):_("div.empty",["口袋空空。","没带家伙。","没有纸，也没有墨。","没有要紧的东西。"][c]))};s.forEach(([c,h],f)=>n.append(_("button.nav",{onclick:()=>{a.snd("page"),r(f)}},c,_("em",o.filter(h).length)))),e.append(n,i),r(Ys.tab||0);function l(c){let h=a.itemInfo(c),f=h.use&&["ally","party"].includes(h.to)&&h.taste,d=t.pop([_("div.row",Io(c,96),_("div",_("h3",h.name),_("p",h.desc),h.flavor&&h.flavor!==h.desc?_("p.fl",h.flavor):null,h.taste?_("p.fl","打架时按 苦、甜、回味 的顺序吃，有好事。"):null)),_("div.acts",f?h.to==="party"?_("button.btn.pri.nav",{onclick:()=>p(c,S.party)},"大家一起"):S.party.map(u=>_("button.btn.nav",{onclick:()=>p(c,[u])},Gs(u.id,34,34),`给${p0(u.id).slice(-2)}　${u.hp??a.maxHp(u)}/${a.maxHp(u)}`)):_("p.fl",h.key?"收好就行。":h.use?"打架的时候用。":""))]);function p(u,m){let g=m.map(b=>b.hp??a.maxHp(b));if(!a.useItem(u,m)){a.toast("现在都精神着呢，留着吧");return}sa(u,-1),a.snd("eat"),a.toast(m.map((b,x)=>`${p0(b.id).slice(-2)} 心力 +${(b.hp??a.maxHp(b))-g[x]}`).join("　")),d(),t.refresh()}}}function Uo(e,t){let{ui:a}=t,o=qd(),s=_("div.subtabs"),n=_("div"),i=l=>{Uo.who=l,[...s.children].forEach(b=>b.classList.toggle("sel",b.dataset.id===l));let c=zi(l),h=a.statsOf(c),f=a.expNeed(c.lv),d=c.hp??h.hp,p=S.jiama.equipped[l]||[null,null,null],u=innerWidth>innerHeight,m=(b,x,v,w)=>_("div"+(w?".w2":""),_("small",b),_("b",x),v),g=b=>_("div.barx",_("i",{style:{width:Po(b)*100+"%"}}));n.replaceChildren(_("div.ppl",{style:{"--c":E0(l)}},_("div.pic",I0(l,"normal",u?Math.max(330,Math.min(440,innerHeight*.6)):330,!0),_("div.stampname.ink",{style:{"--c":E0(l)}},p0(l))),_("div",_("div.form",m("等级",c.lv),m("攻",Math.round(h.atk)),m("防",h.def),m("速",h.spd),m("心力",`${d} / ${h.hp}`,g(d/h.hp),1),m("心得",`${c.exp} / ${f}`,g(c.exp/f),1)),_("div.h3","带着的甲马"),_("div.slots",[0,1,2].map(b=>_("button.nav"+(p[b]?".has":""),{onclick:()=>r(l,b)},_("div.sl",p[b]?za(p[b],80,120,!0):"＋"),p[b]?a.data.jiama[p[b]]?.name||p[b]:"空着"))),_("div.h3","会的招"),_("div.sk",a.skillsOf(c).map(b=>_("div",_("span.co",[b.bang?`绷+${b.bang}`:"",b.xian?`闲${b.xian}`:""].filter(Boolean).join("　")),b.el?_("span.el",{style:{background:a.data.el[b.el]?.color}},a.data.el[b.el]?.name):_("span.el",{style:{background:"#8c806c"}},"无"),_("b",b.name),_("p",b.desc)))))))};for(let l of o)s.append(_("button.nav",{"data-id":l,onclick:()=>{a.snd("page"),i(l)}},p0(l)));o.length>1&&e.append(s),e.append(n),i(o.includes(Uo.who)?Uo.who:o[0]);function r(l,c){let h=Object.keys(S.jiama.owned).filter(u=>S.jiama.owned[u]>0),f=S.jiama.equipped[l]?.[c];if(!h.length)return a.toast("还没有甲马");let d=u=>{Td(l,c,u),a.snd("stamp"),p(),t.refresh()},p=t.pop([_("h3","带哪一张？"),_("div.wall",{style:{marginTop:"14px"}},h.map(u=>_("button.nav",{onclick:()=>d(u)},za(u,84,126,!0),_("div",a.data.jiama[u]?.name||u),_("small",{style:{fontSize:"13px",lineHeight:1.35,display:"block"}},a.data.jiama[u]?.pdesc||""),Tc(u).length?_("span.eq",p0(Tc(u)[0]).slice(-2)):null))),f?_("div.acts",_("button.btn.nav",{onclick:()=>d(null)},"取下来")):null])}}var Cc={};X(Cc,{drawMap:()=>Ed,mapPage:()=>Ac});var Vo="#1c1a1a";function Ui(e,t,a,o,s,n){let i=(h,f)=>`${(e+h*a).toFixed(1)} ${(t-f*o).toFixed(1)}`,r=()=>(s()-.5)*.1,l=`M${i(-.5,0)}Q${i(-.3+r(),.3)} ${i(-.2,.62+r())}L${i(-.06+r(),1)}L${i(.05,.93)}L${i(.2+r(),.55)}Q${i(.34,.24+r())} ${i(.5,0)}`,c="";for(let h=0;h<6;h++){let f=.02+s()*.3,d=.85-h*.13;c+=`M${i(f*.3+.02,d)}L${i(f*.55+.1,d-.16-s()*.1)}`}return`<path d="${l}Z" fill="${n?"#dfe3dc":"#8fa08a"}"/><path d="M${i(-.06,1)}L${i(.05,.93)}L${i(.2,.55)}Q${i(.34,.24)} ${i(.5,0)}L${i(.05,0)}Q${i(.12,.5)} ${i(-.06,1)}Z" fill="#4c6656"/>${n?`<path d="M${i(-.06,1)}L${i(-.17,.7)}L${i(-.09,.76)}L${i(-.03,.64)}L${i(.05,.78)}L${i(.14,.68)}L${i(.05,.93)}Z" fill="#fbf8ee"/>`:""}<path d="${l}" fill="none" stroke="${Vo}" stroke-width=".62" stroke-linejoin="round"/><path d="${c}" stroke="#efe5cd" stroke-width=".42" fill="none"/>`}var Vi="M44 12C49 9 53 13 55 20C58 28 55 33 59 41C63 50 61 56 65 64C69 72 63 78 65 86C68 95 72 101 66 110C62 116 55 117 53 110C51 103 54 98 52 91C49 84 51 77 49 69C46 60 48 53 44 45C40 37 43 30 41 23C40 18 41 14 44 12Z",Rc=(e,t,a,o="#f3ead4")=>`<path transform="translate(${e} ${t}) scale(${a})" d="M-9 2C-13 2-13-3-9-3C-9-7-3-8-1-5C2-9 8-7 7-3C12-3 12 2 8 2ZM-6-1C-4-4-1-3-1-1M2-1C3-4 6-3 6-1" fill="${o}" stroke="${Vo}" stroke-width=".55" stroke-linecap="round"/>`;function Ed(e=1){let t=Ne(19),a=l=>l*e,o="";for(let l=0;l<9;l++)o+=Ui(a(2+l%2*3),36+l*11,(13+t()*4)*e,14+t()*6,t,l>3&&l<8);for(let l=0;l<10;l++)o+=Ui(a(10+l%2*3),31+l*10.6,(12+t()*4)*e,11+t()*6,t,l>3&&l<7);for(let l=0;l<11;l++)o+=Ui(a(19.5+l%3*1.6),27+l*9.8,(9+t()*3)*e,7+t()*4,t,!1);let s="";for(let l=0;l<26;l++){let c=24+l*3.9,h=l%3;s+=Ui(a(82+h*6+t()*3),c,(8+t()*4)*e,4+t()*3.4,t,!1)}let n="";for(let l=0;l<62;l++){let c=15+t()*98,h=41+(c-12)*.17+t()*15;n+=`M${a(h).toFixed(1)} ${c.toFixed(1)}q1.3-1 2.6 0t2.6 0`}let i="";for(let l=0;l<60;l++){let c=34+t()*84,h=27.5+(c-40)*.1+t()*11;i+=`M${a(h).toFixed(1)} ${c.toFixed(1)}h${(1.2+t()*2.6).toFixed(1)}m-1 1.3h1.6`}let r=`transform="scale(${e} 1)" vector-effect="non-scaling-stroke"`;return`<defs><clipPath id="lakeclip"><path d="${Vi}" transform="scale(${e} 1)"/></clipPath></defs>
  <path d="M25 128C29 100 28 70 26 36C25 26 32 12 40 5L46 10L41 23L48 69L52 91L54 128Z" fill="#e3d29c" opacity=".6" ${r}/><path d="M62 128L68 100L66 60L60 30L56 14L70 6L80 20L84 128Z" fill="#cfcf9e" opacity=".55" ${r}/><path d="${i}" stroke="#a88a3a" stroke-width=".5" opacity=".7"/>
  <path d="${Vi}" fill="#3f7086" ${r}/><g clip-path="url(#lakeclip)"><path d="${Vi}" fill="none" stroke="#a9c6c6" stroke-width="4.5" opacity=".75" transform="scale(${e} 1)"/><path d="${n}" stroke="#dcebe4" stroke-width=".55" fill="none"/></g><path d="${Vi}" fill="none" stroke="${Vo}" stroke-width=".8" transform="scale(${e} 1)"/>
  <path d="M34 126C35 104 36 94 35 82C34 62 37 50 35 40C33 30 37 18 42 7" fill="none" stroke="#c8402f" stroke-width=".8" stroke-dasharray="1.8 1.2" transform="scale(${e} 1)"/>${o}${s}
  ${Rc(a(9),62,.8)}${Rc(a(20),106,.62)}${Rc(a(88),30,.7)}
  <g font-family="WenKai,serif" font-weight="700" fill="${Vo}"><text x="${a(7)}" y="9" font-size="6.4" letter-spacing="2.4">苍山</text><text font-size="5.6" fill="#eef4ee" x="${a(50)}" y="33">洱</text><text font-size="5.6" fill="#eef4ee" x="${a(52.5)}" y="44">海</text><text x="${a(35)}" y="129" font-size="3.3" text-anchor="middle">下关　风从这儿来</text></g>
  <g transform="translate(${a(90)} 14)"><circle r="6.5" fill="#efe5cd" stroke="${Vo}" stroke-width=".5"/><path d="M0-9L2 0L0 1.5L-2 0Z" fill="#c8402f"/><path d="M0 9L2 0L0-1.5L-2 0Z" fill="${Vo}"/><text y="-9.8" text-anchor="middle" font-family="WenKai,serif" font-size="3.6" font-weight="700">北</text></g>`}function Ac(e,t){let{ui:a}=t,o=Jl(),s=o?.at?.goal&&S.goalMap===S.map?o:$o(S.goalMap),n=!o,i=innerHeight>innerWidth,r=i?1:1.75,l=Ut(`<svg class="dali" xmlns="http://www.w3.org/2000/svg" viewBox="${i?"-1 1 102 130":"-3 1 181 131"}" preserveAspectRatio="xMidYMid meet">${Ed(r)}</svg>`),c="http://www.w3.org/2000/svg",h=document.createElementNS(c,"g");l.append(h);let f=a.game?.canTravel?.()??!1;for(let p of Oo){let u=Ci(p);if(p.secret&&!u)continue;let m=document.createElementNS(c,"g");m.setAttribute("class","pl"+(u?" nav":" un")),u&&m.setAttribute("tabindex",0),m.setAttribute("transform",`translate(${p.x*r} ${p.y})`);let[g,b,x]={r:[4,1.5,"start"],l:[-3.4,1.5,"end"],b:[0,p.big?6.6:5.8,"middle"],t:[0,-4,"middle"]}[p.lb||"r"],v=p===o,w=p===s;m.innerHTML=`<rect class="hit" x="${x==="end"?-4-p.name.length*4:x==="middle"?-9:-4}" y="-5" width="${x==="middle"?18:8+p.name.length*4}" height="${x==="middle"?13:9.6}" rx="1.5" fill="transparent"/>
      ${p.big?'<path d="M-3.4 1.6V-1L-4.4-1.2L-2.6-3.4H2.6L4.4-1.2L3.4-1V1.6Z" fill="#1c1a1a"/><path d="M-1 1.6V-.4H1V1.6Z" fill="#efe5cd"/>':`<circle r="1.7" fill="${u?"#c8402f":"#8c806c"}" stroke="#1c1a1a" stroke-width=".5"/>`}
      <text x="${g}" y="${b}" font-size="4.1" text-anchor="${x}">${p.name}</text>
      ${w&&!v?'<g><path d="M0-3.5V-11" stroke="#1c1a1a" stroke-width=".7"/><path d="M0-11L7-9.2L0-7Z" fill="#c8402f" stroke="#1c1a1a" stroke-width=".4"/></g>':""}
      ${v?'<g><path d="M0-1.5C-4-6-4.5-11 0-11.5C4.5-11 4-6 0-1.5Z" fill="#2c5a44" stroke="#efe5cd" stroke-width=".7"/><text y="-6" font-size="4" text-anchor="middle" fill="#f3ecdc" style="stroke:none">周</text><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.3;0 0" dur="1.6s" repeatCount="indefinite"/></g>':""}`,u&&m.addEventListener("click",()=>{if(v)return a.toast("你就在这儿");if(!tc(p))return a.toast("这地方，得有人带路");if(!f)return a.toast("眼下走不开");let y=t.pop([_("h3","去"+p.name+"？"),_("p.fl",S.party.some(k=>k.id==="xiaoman")?"小满：上车。风火轮，限速二十五。":"走过去，也就是一段路。"),_("div.acts",_("button.btn.nav",{onclick:()=>y()},"不去了"),_("button.btn.pri.nav",{onclick:()=>{y(),p.go?.(),t.close({act:"travel",...ac(p)})}},"走"))])}),h.append(m)}let d=_("div.mapw",l,_("div.lg",n?"人不在大理":`在：${o.name}`,S.goal?_("div",{style:{color:"var(--red)"}},S.goal):null));e.append(d)}var Uc={};X(Uc,{CHAPTERS:()=>Ad,VERSION_NAME:()=>Rd,describe:()=>Yi,savesPage:()=>Gc,settingsPage:()=>Nc});var Wc={};X(Wc,{blockGestures:()=>Lc,canFullscreen:()=>Pc,clearLost:()=>jc,forgive:()=>Hc,gpuName:()=>Qi,lostLevel:()=>Ki,noPicture:()=>Oc,noShadow:()=>Js,noteLost:()=>Ic,stampLoader:()=>Dc,toggleFullscreen:()=>Bc,togglePerf:()=>$c,watchContext:()=>Fc});function Lc(){let e=o=>o.target?.closest?.("input, textarea, .selectable"),t=o=>{e(o)||o.preventDefault()},a={passive:!1};for(let o of["contextmenu","selectstart","dragstart"])document.addEventListener(o,t);for(let o of["gesturestart","gesturechange","gestureend"])document.addEventListener(o,s=>s.preventDefault(),a);document.addEventListener("touchmove",o=>{o.touches.length>1&&o.cancelable&&o.preventDefault()},a),document.addEventListener("dblclick",o=>{e(o)||o.preventDefault()}),addEventListener("wheel",o=>{o.ctrlKey&&o.preventDefault()},a),addEventListener("scroll",()=>{(scrollX||scrollY)&&scrollTo(0,0)})}var Pc=()=>!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);function Bc(){try{let e=document,t=e.documentElement;e.fullscreenElement||e.webkitFullscreenElement?(e.exitFullscreen||e.webkitExitFullscreen).call(e)?.catch?.(()=>{}):(t.requestFullscreen||t.webkitRequestFullscreen).call(t,{navigationUI:"hide"})?.catch?.(()=>{})}catch{}}async function Dc(e,t="",a=""){let o=_("div.ldr",{"aria-hidden":"true"},_("div.lds",_("i"),_("b"),_("u")),_("span",t),a?_("small",a):null);return e.append(o),await new Promise(s=>{let n=setTimeout(s,80);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(n),s()}))}),()=>{o.classList.add("bye"),setTimeout(()=>o.remove(),260)}}var Xo=()=>{try{let e=JSON.parse(Ve.get("gllost")||"{}");return typeof e=="number"?{t:e}:e.n&&!e.sh?{sh:e.t,t:e.t,w:e.w}:e}catch{return{}}};function Hc(){try{let e=JSON.parse(Ve.get("gllost")||"{}");(typeof e=="number"||e.n&&!e.sh)&&(Ve.set("autoq",""),Ve.set("gllost",JSON.stringify({sh:e.t||e,t:e.t||e,w:e.w})))}catch{}}var Js=()=>Date.now()-(Xo().sh||0)<14*864e5,Ki=()=>{let e=Xo();return Date.now()-(e.t||0)<(e.n>1?14:1)*864e5?Math.min(2,e.n||0):0},jc=()=>Ve.set("gllost","{}");function Ic(e){let t=Js(),a=Ki()+(t?1:0);return Ve.set("gllost",JSON.stringify({sh:t?Xo().sh:Date.now(),n:a,t:Date.now(),w:e||Xo().w})),Math.min(2,a)}var Qi=e=>{try{let t=e.renderer.getContext(),a=t.getExtension("WEBGL_debug_renderer_info");return String(t.getParameter(a?a.UNMASKED_RENDERER_WEBGL:t.RENDERER)||"").replace(/ANGLE \(|\)$|Direct3D.*|OpenGL.*/g,"").slice(0,44)}catch{return""}};function Fc(e,t,a,o){let s=null,n=0,i="",r=0;document.addEventListener("visibilitychange",()=>{r=Date.now()});let l=()=>{clearTimeout(n),s?.remove(),s=null},c=()=>{if(s){try{a?.()}catch{}s.querySelector(".bx").append(_("button.btn.pri",{onclick:()=>location.reload()},"重新打开"))}};e.on?.("contextlost",()=>{i=document.hidden||Date.now()-r<8e3?"":o?.()||"",l(),s=_("div.gone",_("div.bx.sheet",_("p","画面掉了，正在重铺……"))),t.root.append(s),n=setTimeout(c,5e3)}),e.on?.("contextrestored",()=>{l(),i&&(e.setShadows?.(!Js()),i!=="same"&&(e.setQuality(i),e.setFps?.(30)))}),e.on?.("contextdead",()=>{clearTimeout(n),c()})}function Oc(e,t=""){let a=h=>{try{return document.createElement("canvas").getContext(h)?"行":"不行"}catch{return"出错"}},o=/blocked/.test(t),s=_("p.s",""),n=[String(e?.message||e||"").slice(0,120),t.slice(0,160),Xo().w&&"上回掉在 "+Xo().w,`webgl2 ${a("webgl2")} · webgl ${a("webgl")}`,o?"":String(e?.stack||"").split(`
`).slice(1,3).join(" ").replace(/https?:\/\/\S*\/(g|js)\//g,"").slice(0,160)].filter(Boolean).join("｜"),i=_("button.btn.pri",{onclick:()=>location.reload()},"再试一次");if(document.body.append(_("div.gone.nopic",_("div.bx.sheet",o?[_("p.k","歇两分钟"),_("p","刚才画面掉了两回，浏览器要歇一会儿才肯再画。存档都在，没丢。"),s,_("p","等着就行，好了会自己打开，画面会比原来简单一点。")]:[_("p.k","画面打不开"),_("p","手机这一次没让浏览器用 3D，多半是标签页开多了，或者刚卡过一下。存档都在，没丢。"),_("ol",_("li","从最近任务里把浏览器划掉"),_("li","重新打开浏览器，关掉几个不用的标签页"),_("li","再打开游戏，点“继续”")),_("p.s","还不行，就把手机重启一下。")],i,_("p.e",n)))),!o)return;let r=Date.now()+125e3,l=0;i.style.display="none";let c=setInterval(()=>{let h=Math.ceil((r-Date.now())/1e3);s.textContent=h>0?`还要 ${Math.floor(h/60)} 分 ${String(h%60).padStart(2,"0")} 秒`:"正在看能不能打开……",h<=0&&++l%5===1&&(a("webgl2")==="行"?(clearInterval(c),location.reload()):l>30&&(i.style.display=""))},1e3)}var Xi=null;function $c(e){if(Xi)return Xi.stop(),Xi=null,!1;let t=_("pre.perf");document.body.append(t);let a=e.eng,o=[],s=0,n=performance.now(),i="";i=Qi(a);let r=a.onUpdate?.(()=>{o.push(a.frameMs||16.7),o.length>240&&o.shift()}),l=()=>{let h=a.stats?.()||{},f=a.passStats?.()||{},d=w=>(w/1e3).toFixed(0)+"k",p=[...o].sort((w,y)=>w-y),u=p.reduce((w,y)=>w+y,0)/(p.length||1),m=p[Math.floor(p.length*.99)]||u,g=a.loadLog||{},b=e.artInfo?.()||{},x=e.audio?.bank?.bytes||0,v=performance.memory?.usedJSHeapSize;t.textContent=[`${(1e3/u).toFixed(0)} fps  低 ${(1e3/m).toFixed(0)}  cpu ${(a.cpuMs||0).toFixed(1)}ms  屏 ${a.pacer?.hz||"?"}Hz 上限 ${a.pacer?.cap||"?"}`,`画质 ${h.quality}${a.auto?"(自动"+(a.autoQ?a.autoQ.i-a.autoQ.top:"")+")":""} ×${(a.scaleStep||1).toFixed(2)}  ${a.post?.w}×${a.post?.h}  dpr ${(devicePixelRatio||1).toFixed(2)}→${(h.pr||1).toFixed(2)}`,`draw ${f.calls}（主${f.cMain} 影${f.cShadow} 倒${f.cRefl}）`,`三角 ${d(f.tris)}（主${d(f.main)} 影${d(f.shadow)} 倒${d(f.refl)}）`,`程序 ${h.programs}  贴图 ${h.textures}  网格 ${h.geometries}`,`立绘 ${b.mb??"?"}MB/${b.n??"?"}  音色 ${(x/1e6).toFixed(0)}MB${v?"  js "+(v/1e6).toFixed(0)+"MB":""}`,`图 ${a.mapId||"-"}  载入 ${g.total|0}ms（造${g.build|0} 人${g.chars|0} 编译${g.warm|0}）`,`${innerWidth}×${innerHeight}  ${i}`].join(`
`)},c=setInterval(l,500);return l(),Xi={stop(){clearInterval(c),r?.(),t.remove()}},!0}var Rd="v1.40",Zi=0,Sd=0,Ad=["序章 收到","第一章 风","第二章 花","第三章 雪","第四章 月","第五章 签收","终章 三道茶"],w4=[["走路",[["WASD","方向键"],"走"],[["Shift"],"按住慢慢走（在雾里是跑）"],[["空格","E"],"说话、看看"],[["M","Tab"],"打开邮包"],[["1–8"],"直接翻到信件、甲马……地图、存档"]],["对话",[["空格"],"下一句，按住快进"],[["T"],"自动播放"],[["F"],"一直快进"],[["H"],"回看"],[["1–6"],"选第几个"]],["战斗",[["1–6"],"打、招、歇、合、吃、焚；列表里选第几个"],[["T"],"自动战斗"],[["R"],"换速度"],[["F"],"溜"],[["空格"],"按墨圈、跳过"],[["Esc"],"退一步"]]];function k4(e){e.pop([_("h3","快捷键"),_("div.keys",w4.map(([t,...a])=>_("section",_("b",t),a.map(([o,s])=>_("div",_("span",o.map(H0)),s)))))])}function Nc(e,t){let{ui:a}=t,o=S.settings,s=(c,h)=>{o[c]=h,Fs()},n=(c,h,f)=>_("div.set",_("div",c,f?_("small",f):null),h),i=c=>_("input.nav",{type:"range",min:0,max:1,step:.05,value:o[c],"aria-label":c,oninput:h=>s(c,+h.target.value),onchange:()=>a.snd("stamp")}),r=(c,h)=>{let f=_("div.seg"),d=()=>[...f.children].forEach((p,u)=>p.classList.toggle("sel",o[c]===h[u][0]));return h.forEach(([p,u])=>f.append(_("button.nav",{onclick:()=>{s(c,p),d(),a.snd("page")}},u))),d(),f},l=[[!0,"开"],[!1,"关"]];e.append(_("div.sets",n("音乐",i("music")),n("声响",i("sfx")),n("风和水",i("amb")),n("文字",r("textSpeed",[[0,"慢"],[1,"不慢"],[2,"快"],[3,"一下全出来"]])),n("自动翻页",r("autoPlay",l)),n("难度",r("difficulty",Object.entries(a.data.difficulty).map(([c,h])=>[c,h.name])),"随时能换，没人笑你"),n("战斗自动按准",r("autoTiming",l),"不用掐那个墨圈"),n("镜头抖动",r("shake",l)),n("减少动态",r("reduceMotion",l),"界面和镜头都安分些"),n("画质",r("quality",[["auto","自动"],["low","省电"],["medium","中"],["high","高"]]),"有的要重进地图才生效"),n("帧率",r("fps",[[60,"顺"],[30,"省电"]]),"三十帧，手机凉快些"),n("快捷键",_("button.btn.nav.keysb",{onclick:()=>k4(t)},"看看"),"用键盘玩的话"),Pc()?n("全屏",_("button.btn.nav",{onclick:Bc},"切换")):null,t.S.map?n("",_("button.btn.nav",{onclick:()=>{let c=t.pop([_("h3","回标题？"),_("p","没存的部分会丢。自动存档还在。"),_("div.acts",_("button.btn.nav",{onclick:()=>c()},"再待会儿"),_("button.btn.pri.nav",{onclick:()=>{c(),t.close({act:"title"})}},"回标题"))])}},"回标题")):null,_("div.ver-row",{onclick:()=>{let c=Date.now();Zi=c-Sd<900?Zi+1:1,Sd=c,Zi>=5&&(Zi=0,a.toast($c(a.game)?"性能面板开了，截图发我就行":"性能面板收起来了"))}},`等风停 ${Rd}`)))}var _4={auto:"自动",1:"壹",2:"贰",3:"叁"},Yi=e=>`${Ad[e.ch]||""}`,M4=e=>$o(e.map)?.name||(e.ch<1?"深圳 南山":"路上");function Gc(e,t){let{ui:a}=t,o=_("div.saves"),s=!!S.map;for(let c of _i){let h=na(c),f=0;o.append(_("div.sv",{style:{"--c":c==="auto"?"#2c5a44":"#c8402f"}},_("div.no",_4[c]),h?_("div",_("b",Yi(h)),_("small",`${M4(h)}　${h.party.map(d=>d.lv).join("/")} 级　${pl(h.playtime)}`),_("small",Bo(h.savedAt,!0))):_("div",{style:{color:"var(--fade)"}},"空格子"),_("div.svbs",c!=="auto"&&s?_("button.btn.nav",{onclick:d=>{if(h&&!f){f=1,d.currentTarget.textContent="盖掉？";return}a.game?.syncPos?.(),eo(c),a.snd("stamp"),a.toast(Ve.ok?"存好了":"存好了，不过这里关掉就没了。把存档码抄走吧"),t.refresh()}},"存"):null,h?_("button.btn.pri.nav",{onclick:()=>t.close({act:"load",slot:c})},"读"):null)))}let n=_("textarea.nav.selectable",{spellcheck:"false",autocapitalize:"off",autocomplete:"off","aria-label":"存档码",placeholder:'把存档码贴在这里，再按"读这份码"'}),i=_("span.msg"),r=async c=>{n.focus(),n.select(),n.setSelectionRange(0,1e6);let h=!1;try{h=document.execCommand("copy")}catch{}if(!h)try{await navigator.clipboard.writeText(n.value),h=!0}catch{}i.textContent=h?c:"没抄成，长按全选复制吧"},l=_("div.code",_("div.h3","存档码"),_("p","换手机、换电脑、怕丢，就把这串字抄走。你写给一年后的信也在里头。"),n,_("div.acts",s?_("button.btn.nav",{onclick:()=>{a.game?.syncPos?.(),S.savedAt=Date.now(),n.value=Tl(),r("抄好了，发给自己就行")}},"生成"):null,_("button.btn.nav",{onclick:()=>n.value?r("抄好了，发给自己就行"):void(i.textContent="还没有码")},"复制"),_("button.btn.blue.nav",{onclick:()=>{try{qi(n.value),El(n.value),a.snd("stamp"),t.close({act:"loaded"})}catch(c){i.textContent=c.message}}},"读这份码"),i));Ve.ok||e.append(_("p",{style:{color:"var(--red)",fontWeight:700,margin:"0 0 12px"}},"这个窗口不让存东西，关掉就没了。走之前记得抄存档码。")),e.append(o,l)}function Vc(e,t){let a=[{id:"letters",name:"信件",icon:"letter",c:"#c8402f",render:gc},{id:"jiama",name:"甲马",icon:"jiama",c:"#8a5a1c",render:Ec},{id:"food",name:"吃喝",icon:"food",c:"#5d7a52",render:Ys},{id:"people",name:"人物",icon:"people",c:"#1f3a5f",render:Uo},{id:"codex",name:"图鉴",icon:"book",c:"#7a3f5c",render:so},{id:"map",name:"地图",icon:"map",c:"#2f6b6b",render:Ac},{id:"settings",name:"设置",icon:"gear",c:"#4b4032",render:Nc},{id:"saves",name:"存档",icon:"save",c:"#2c5a44",render:Gc}],o="letters",s=null;function n(i=o,{only:r}={}){return s?Promise.resolve():new Promise(l=>{t.hud.hide("menu"),t.snd("open");let c=r?a.filter(y=>r.includes(y.id)):a,h=_("div.tabs",{role:"tablist"}),f=_("div.page.sheet"),d=s=_("div.menu",_("div.dim",{onclick:()=>p()}),_("div.bagf",_("div.flapb","有信慢递"),h),f),p=y=>{if(s===d){for(s=null;u.length;)u.pop()();w(),d.classList.add("bye"),setTimeout(()=>d.remove(),170),t.hud.show("menu"),t.hud.refresh(),t.hud.party(),t.snd("page"),l(y)}},u=[],m=null,g={ui:t,close:p,S,pop(y){let k=_("div.pop",_("div.bx.sheet",y));f.append(k);let M=D0(k),T=vt({name:"pop",key(q){q==="back"?z():M.key(q)}}),z=()=>{let q=u.indexOf(z);q>=0&&u.splice(q,1),T(),k.remove()};return u.push(z),k.addEventListener("click",q=>{q.target===k&&z()}),t.snd("page"),document.documentElement.classList.contains("kbd")&&M.focusFirst(),z},refresh(){b(m.id,!0)}};function b(y,k){m=c.find(z=>z.id===y)||c[0],o=m.id;for(let z of h.children)z.classList.toggle("sel",z.dataset.id===m.id);let M=_("main"),T=f.querySelector("main")?.scrollTop||0;f.className="page sheet pg-"+m.id,f.style.setProperty("--c",m.c),f.replaceChildren(_("header",_("h2",Ht(m.icon),m.name),_("div.sp"),m.id==="food"||m.id==="jiama"?_("div.mny",Ht("coin"),S.money+" 元"):null,_("button.x.nav",{"aria-label":"合上邮包",onclick:()=>p()},Ht("close"))),M),m.render(M,g),k?M.scrollTop=T:(f.style.animation="none",f.offsetWidth,f.style.animation="",t.snd("page"))}for(let y of c)h.append(_("button.nav",{role:"tab","data-id":y.id,style:{"--c":y.c},onclick:()=>b(y.id)},Ht(y.icon),_("span",y.name),H0(c.indexOf(y)+1)));e.append(d);let x=D0(d),v=y=>{let k=c.indexOf(m);b(c[(k+y+c.length)%c.length].id),h.querySelector(".sel").focus()},w=vt({name:"menu",repeat:!0,key(y,k){y==="back"||y==="menu"?p():+y>=1&&+y<=c.length?(b(c[y-1].id),h.querySelector(".sel").focus()):y==="prev"?v(-1):y==="next"?v(1):y==="tab"?v(k.shiftKey?-1:1):!x.key(y)&&(y==="down"||y==="up")&&f.querySelector("main").scrollBy({top:y==="down"?90:-90})}});b(i,!0),document.documentElement.classList.contains("kbd")&&h.querySelector(".sel")?.focus()})}return{open:n,get isOpen(){return!!s}}}var Qc={};X(Qc,{createTitle:()=>Kc,paintBack:()=>Ld});var Cd=()=>Ut('<svg class="gust" viewBox="0 0 460 180"><path stroke-width="5" d="M4 70C90 30 150 108 236 74S330 6 372 40 340 104 318 78"/><path stroke-width="3" d="M30 112C120 84 190 140 280 110S420 84 452 96"/><path stroke-width="2.4" d="M60 40C130 20 190 52 250 36"/></svg>');function Kc(e,t){return function({live:s=!1,first:n=!0}={}){return new Promise(i=>{let r=s?null:_("canvas.back"),l=r?Ld(r):()=>{},c=innerHeight*(innerHeight>innerWidth?.5:innerHeight<520?.84:.78),h=Us("title_v",0,c,{light:!0,seal:!1,scale:1.5}),f=h?_("div.z.art",h,Cd()):_("div.z",_("i","等"),_("i","风"),_("i","停"),Cd()),d=_("div.titl",r,_("div.veil"),_("div.logo",f,_("div.sdn",_("span.seal.ink2","有信慢递"),_("span","大理"))),_("div.ver","风花雪月，慢慢送"));e.append(d),n&&t.hud.hide("title");let p=null,u=g=>{p?.(),l(),d.classList.add("bye"),setTimeout(()=>d.remove(),820),i(g)},m=()=>{t.unlockAudio(),t.game?.audio.music("title",{fade:2}),d.querySelector(".tap")?.remove(),p?.();let g=Ws(),b=g&&na(g),x=(k,M,T,z)=>_("button.nav"+k,{onclick:()=>{t.snd("stamp"),T()}},_("span",M,z?_("small",z):null)),v=async k=>{let M=await t.menu.open(k,{only:[k]});M?.act&&u(M),t.hud.hide("title")},w=_("div.tmenu",b?x(".pri","继续",()=>u({act:"load",slot:g}),Yi(b)+"　"+Bo(b.savedAt)):null,x(b?"":".pri","开始",()=>u({act:"new"})),_("div.two",x("","读取",()=>v("saves")),x("","设置",()=>v("settings"))),_("div.tcode",{onclick:()=>{t.snd("stamp"),v("saves")}},"换了设备？点这里贴存档码"));d.append(w),a(d);let y=D0(d);p=vt({name:"title",key:k=>{y.key(k)}}),document.documentElement.classList.contains("kbd")&&y.focusFirst()};n&&!t.opts.autoplay?(d.append(_("div.tap","轻点，拆封")),d.addEventListener("click",m,{once:!0}),p=vt({name:"title",key:()=>{d.click()}})):m()})};function a(o){let s=Rl()||S.future;if(!s?.text)return;let n=Date.now()>=s.openAt,i=Math.ceil((s.openAt-Date.now())/864e5),r=_("div.post"+(n?".due":""),{role:"button"},_("div.ev",Ol(38,"信")),n?"有你一封信":`有一封信在路上，还要走 ${i} 天`);r.onclick=async()=>{if(!n)return t.toast(`${Bo(s.openAt)} 才能拆。快了，快了`);await t.readFuture(s)},n&&(r.classList.add("nav"),r.setAttribute("tabindex",0)),o.append(r)}}function Ld(e){let t=e.getContext("2d"),a=0,o=0,s=0,n=null,i=(h,f,d,p)=>{let u=Ne(d),m=[],g=0;for(let b=-20;b<=o+20;b+=p)g=g*.55+(u()-.5)*f,m.push([b,h-Math.abs(g)-Math.sin(b/o*5+d)*f*.32]);return m};function r(){o=e.width=innerWidth,s=e.height=innerHeight,n=document.createElement("canvas"),n.width=o,n.height=s;let h=n.getContext("2d"),f=s*.6,d=h.createLinearGradient(0,0,0,f);d.addColorStop(0,"#54708e"),d.addColorStop(.5,"#a9a9ae"),d.addColorStop(.82,"#ecc39a"),d.addColorStop(1,"#f6dcb2"),h.fillStyle=d,h.fillRect(0,0,o,f),[["#8f9db0",.115],["#6d8199",.085],["#4b6480",.06],["#334b62",.03]].forEach(([b,x],v)=>{let w=i(f-s*x,s*(.2-v*.035),7+v*5,o/(26+v*10));h.beginPath(),h.moveTo(-20,f),w.forEach(M=>h.lineTo(...M)),h.lineTo(o+20,f),h.fillStyle=b,h.fill();let y=Ne(v+40);h.strokeStyle="rgba(246,226,190,.3)",h.lineWidth=1.2;for(let[M,T]of w)if(T<f-14)for(let z=0;z<3;z++){let q=y()*12;h.beginPath(),h.moveTo(M+q,T+6+z*8),h.lineTo(M+q+8+y()*10,T+18+z*11),h.stroke()}let k=h.createLinearGradient(0,f-s*.1,0,f);k.addColorStop(0,"rgba(246,220,178,0)"),k.addColorStop(1,`rgba(246,220,178,${.5-v*.1})`),h.fillStyle=k,h.fillRect(0,f-s*.1,o,s*.1)});let u=h.createLinearGradient(0,f,0,s);u.addColorStop(0,"#f0cfa4"),u.addColorStop(.18,"#a9b0b4"),u.addColorStop(.6,"#4d6c86"),u.addColorStop(1,"#22384e"),h.fillStyle=u,h.fillRect(0,f,o,s-f),h.fillStyle=h.strokeStyle="#1b2632";let m=o*.56,g=s*.84;h.beginPath(),h.moveTo(m,g),h.lineTo(o,g+s*.05),h.lineTo(o,g+s*.08),h.lineTo(m,g+9),h.fill(),h.lineWidth=6;for(let b=0;b<9;b++){let x=b/8,v=m+8+(o-m)*x,w=g+s*.05*x;h.beginPath(),h.moveTo(v,w-14-x*10),h.lineTo(v,w+40+x*50),h.stroke()}}let l=performance.now(),c=h=>{(o!==innerWidth||s!==innerHeight)&&r();let f=(h-l)/1e3,d=s*.6;t.drawImage(n,0,0);let p=o*.64+Math.sin(f*.05)*24,u=s*.24;t.fillStyle="rgba(252,240,220,.9)";for(let[g,b,x]of[[-70,8,24],[-36,-6,34],[6,-14,40],[48,-2,32],[84,9,20],[10,10,34]])t.beginPath(),t.ellipse(p+g,u+b+Math.sin(f*.3+g)*2,x*1.3,x*.72,0,0,7),t.fill();let m=Ne(9);t.strokeStyle="rgba(252,234,204,.6)";for(let g=0;g<90;g++){let b=m()**1.6,x=d+3+b*(s-d),v=(m()*o+f*(4+b*16))%o,w=(8+m()*46)*(.4+b*1.6),y=Math.sin(f*(.6+m())+g);y<0||(t.globalAlpha=y*.75,t.lineWidth=1+b*2.2,t.beginPath(),t.moveTo(v,x),t.lineTo(v+w,x),t.stroke())}t.globalAlpha=1,a=requestAnimationFrame(c)};return a=requestAnimationFrame(c),()=>setTimeout(()=>cancelAnimationFrame(a),900)}function Zc(e,t={}){bl();let a={items:{},jiama:{},materials:{},skills:{},el:{},heroes:{},taste:{ku:"苦",tian:"甜",wei:"回味"},difficulty:{easy:{name:"轻松"},standard:{name:"标准"},hard:{name:"硬核"}},statsAt:null,expNeed:null},o={root:e,opts:t,data:a,codex:Ai,stampEl:Wo,spatial:D0,nameOf:p0,game:null},s={};o.sfxAlias=s,o.snd=(u,m)=>{try{o.game?.audio?.sfx?.(s[u]||u,m)}catch{}},o.unlockAudio=()=>{try{o.game?.audio?.unlock?.()}catch(u){console.warn(u)}},o.hud=zc(e,o),o.dialog=Ul(e,o),o.choice=Vl(e,o),Object.assign(o,_c(e,o)),o.menu=Vc(e,o),o.title=Kc(e,o);let n=_("div.fade");e.append(n);let i=null,r=u=>{let m=i;m&&(i=null,u>.02?(m.style.transition=`opacity ${u}s linear`,m.style.opacity=0,setTimeout(()=>m.remove(),u*1e3+60)):m.remove())};o.cut=()=>{let u=o.game?.eng,m=u?.renderer?.domElement;if(t.fast||!m||o.isBlack())return;try{u.render()}catch{return}let g=Math.min(1,1100/Math.max(m.width,m.height)),b=document.createElement("canvas");b.width=m.width*g|0,b.height=m.height*g|0,b.getContext("2d").drawImage(m,0,0,b.width,b.height),b.className="cutstill",e.insertBefore(b,n),i=b,b.offsetWidth,b.style.transform="scale(1.035)"},o.fade=(u,m=.6)=>{if(t.fast&&(m=0),i){if(u==="in")return r(m),n.style.transition="none",n.style.opacity=0,at(m*1e3);setTimeout(()=>r(0),m*1e3)}return n.style.transition=`opacity ${m}s linear`,n.offsetWidth,n.style.opacity=u==="out"?1:0,at(m*1e3)},o.isBlack=()=>!!i||n.style.opacity==="1",o.isStill=()=>!!i;let l=_("div.toasts");e.append(l),o.toast=(u,m=2400)=>{if([...l.children].some(b=>b.textContent===u))return;let g=_("div.lift",_("div.toast",u));for(l.append(g);l.children.length>3;)l.firstChild.remove();setTimeout(()=>{g.firstChild.classList.add("bye"),setTimeout(()=>g.remove(),320)},m+u.length*70)};let c={汗:'<svg viewBox="0 0 40 40" width="25"><path d="M20 5c8 11 11 16 11 21a11 11 0 0 1-22 0c0-5 3-10 11-21Z" fill="#4c86a8" stroke="#1c1a1a" stroke-width="3"/></svg>',心:'<svg viewBox="0 0 40 40" width="26"><path d="M20 35C8 26 4 20 5 13 6 5 16 4 20 12c4-8 14-7 15 1 1 7-3 13-15 22Z" fill="#c8402f"/></svg>',怒:'<svg viewBox="0 0 40 40" width="28"><path d="M14 4v10H4M26 4v10h10M14 36V26H4M26 36V26h10" fill="none" stroke="#c8402f" stroke-width="5"/></svg>',zzz:'<b style="font-size:17px">zZ</b>'},h=new Set;o.emote=(u,m,g=1500)=>{let b={"！":"!","？":"?","...":"…"}[u]||u,x=_("div.emote",_("div",{html:c[b]||""},c[b]?null:b));"!怒".includes(b)&&(x.style.color="#c8402f"),e.append(x);let v={e:x,getPos:m};return h.add(v),f(v),o.snd("emote",{vol:.4}),at(t.fast?0:650).then(()=>{setTimeout(()=>{x.classList.add("bye"),setTimeout(()=>{x.remove(),h.delete(v)},260)},t.fast?0:g-650)})};let f=u=>{let m=u.getPos();u.e.style.display=m&&m.visible!==!1?"":"none",m&&(u.e.style.transform=`translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px)`)};o.frame=u=>{for(let m of h)f(m);o.hud.frame(u)};let d=!1;o.savedMark=(u=!0)=>{e.querySelector(".savedot")?.remove();let m=_("div.savedot",u?"自动存好了":"没存进手机");e.append(m),setTimeout(()=>m.remove(),1500),!u&&!d&&(d=!0,o.toast('手机存不下了，关掉就没了。去邮包的"存档"里抄一份存档码',6500)),S.ch>=1&&Ve.ok&&!Ve.get("codehint")&&(Ve.set("codehint","1"),setTimeout(()=>o.toast('进度存在这个浏览器里。想换设备，去邮包的"存档"里抄存档码',6500),1600))},o.layer=(u,m)=>{o.hud.hide("mini");let g=vt({name:u,...m});return()=>{g(),o.hud.show("mini")}},o.pool=u=>(o.game?.story?.scenes.get(u)?.ops||[]).map(m=>m.text).filter(Boolean),o.itemInfo=u=>(u.startsWith("stamp_")?Ai.stamp(u):0)||a.items[u]||kc[u]||a.materials[u]||{name:u,desc:""},o.statsOf=u=>a.statsAt?.(u.id,u.lv)||{hp:100+u.lv*14,atk:20+u.lv*3,def:10+u.lv*2,spd:100},o.maxHp=u=>o.statsOf(u).hp,o.expNeed=u=>a.expNeed?.(u)||30+u*20,o.skillsOf=u=>Object.entries(a.skills).filter(([m,g])=>g.who===u.id&&(u.skills?.includes(m)||(g.lv||99)<=u.lv)).map(([m,g])=>({id:m,...g})),o.useItem=(u,m)=>{let g=!1,b=()=>{},x=new Proxy({rng:()=>.99,heal(v,w){let y=o.maxHp(v),k=v.hp??y,M=Math.min(y,Math.round(k+y*w));M>k&&(g=!0),v.hp=M>=y?null:M},revive(v,w){x.heal(v,w)}},{get:(v,w)=>v[w]||b});try{a.items[u].use(x,m[0],m,S.party.some(v=>S.jiama.equipped[v.id]?.includes("zaojun"))?1+a.jiama.zaojun.passive.itemPow:1)}catch(v){console.warn(v)}return g},o.readFuture=async u=>{let{LETTERS:m}=await Promise.resolve(globalThis.__B["story/letters.js"]);m._future={from:u.name||"一年前的你",to:u.name||"你",addr:"一年后",date:new Date(u.date).toLocaleDateString("zh-CN"),paper:"line",env:{returns:0},body:u.text,sign:u.name||""},await o.letter("_future",{}),delete S.letters._future,Al({...u,opened:!0})};let p=()=>{document.documentElement.classList.toggle("still",!!S.settings.reduceMotion)};return p(),Is(p),o}var e1={};X(e1,{createStage:()=>Jc});var io=(e,t)=>{let a=parseFloat(e);return Number.isFinite(a)?a:t},z4=new Set(["n","s","e","w"]);function Jc(e){let t=()=>e.eng,a=new Set,o=new Map,s=0,n=0;function i(g){let b=t();if(!b)return null;if(g==="zhouyi")return b.player;let x=b.npcs?.get?.(g);if(x)return x;let v=b.followers?.list?.find(w=>w.id===g);if(v)return v;for(let[w,y]of b.npcs||[])if(w.startsWith(g+"_")||y.charId===g)return y;return null}let r=g=>{let b=e.mapDef,x=b?.points?.[g]||b?.spawns?.[g];return x||console.warn(`[stage] ${b?.id} 没有点 @${g}`),x?Array.isArray(x)?{x:x[0],z:x[1],face:x[2]}:x:null};function l(g){return g[0]?.startsWith("@")?[r(g[0].slice(1)),g.slice(1)]:[{x:io(g[0],0),z:io(g[1],0)},g.slice(2)]}let c=g=>(t().followers?.list?.includes(g)&&(g.free=!0,a.add(g)),g),h=g=>{if(e.ui.isBlack()||g.visible===!1||!g.obj?.parent)return!1;let b=g.obj.position.y;return[.2,.9].some(x=>{let v=t().project({x:g.x,y:b+x*1.5,z:g.z});return v.visible&&v.x>-60&&v.x<t().w+60&&v.y>-60&&v.y<t().h+60})},f=g=>g._op0??g.char?.opacity??1,d=(g,b=.4)=>{let x=f(g);g._op0=x,g.char?.setOpacity?.(0),g.char?.setOpacity?.(x,b),setTimeout(()=>{g._op0=void 0,g.char?.setOpacity?.(x)},b*1e3+120)};async function p(g,b){if(!e.skipping()&&!e.opts.fast&&g.char?.setOpacity&&h(g)){let v=f(g);g._op0=v,g.char.setOpacity(0,.25),await e.wait(.28),g.char.setOpacity(0),await new Promise(w=>requestAnimationFrame(w)),g.teleport(b.x,b.z,b.face),d(g,.3)}else g.teleport(b.x,b.z,b.face),!e.skipping()&&!e.opts.fast&&g.char?.setOpacity&&h(g)&&d(g,.3)}let u=g=>!e.skipping()&&!e.opts.fast&&g.char?.setOpacity&&h(g),m={find:i,pointOf:r,ghost:p,seen:h,late:0,long:[],async move(g,b){let x=i(g);if(!x)return console.warn("[stage] 走不了，没这个人",g);let[v,w]=l(b);if(!v)return;if(c(x),w.includes("tp")&&!e.skipping()&&h(x))return p(x,v);if(w.includes("tp")||e.skipping()){x.teleport(v.x,v.z,v.face);return}let y=w.includes("direct")?null:t().seatNear?.(v.x,v.z),k=x.moveTo(v.x,v.z,{run:w.includes("run"),direct:w.includes("direct"),seat:y,speed:w.includes("slow")?1.25:void 0}).then(()=>{v.face!==void 0&&x.face(v.face)});if(w.includes("nowait"))return;let M=x,T=0;for(let q of x.path||[])T+=Math.hypot(q.x-M.x,q.z-M.z),M=q;let z=T/(x.pathSpeed||(x.pathRun?4.6:x.speed||2.4))*1.5+2;m.long.push([g,b.join(" "),+T.toFixed(1),+((z-2)/1.5).toFixed(1)]),await e.hold(z,{tap:!1,until:k}),Math.hypot(x.x-v.x,x.z-v.z)>.8&&(m.late++,await p(x,v))},turn(g,b){let x=i(g);if(!x)return;if(z4.has(b))return x.face(b);if(/^-?[\d.]+$/.test(b))return x.face(+b);if(b?.startsWith("@")){let w=r(b.slice(1));w&&x.lookAt(w);return}let v=i(b);v&&x.lookAt(v)},anim(g,b,x,v){let w=i(g);if(!w)return;if(b==="idle"){w.unhold();return}c(w);let y=w.play(b,{loop:x});return v&&!x?e.hold(4,{until:y}):void 0},face(g,b){i(g)?.char?.face?.(b)},emote(g,b){let x=i(g);if(x)return e.ui.emote(b,()=>{let v=x.obj.position;return t().project({x:v.x,y:v.y+(x.char?.height||1.55)+.12,z:v.z})})},show(g,b){let[x]=l(b);if(!x)return;let v=i(g);if(v){v.visible=!0,v.obj&&(v.obj.visible=!0),v.it&&(v.it.on=!0),c(v),v.teleport(x.x,x.z,x.face),u(v)&&d(v);return}v=t().addNpc?.({id:g,char:g,x:x.x,z:x.z,face:x.face??"s",talk:!1}),v&&(o.set(g,v),u(v)&&d(v))},hide(g){let b=i(g);if(b){if(o.has(g)){b.remove(),o.delete(g);return}b.visible=!1,b.obj&&(b.obj.visible=!1),b.it&&(b.it.on=!1),c(b)}},cam(g,b){let x=t().cam;if(x){if(g==="focus"){let v=b[0]?.startsWith("@")?r(b[0].slice(1)):i(e.charId(b[0]));if(!v)return;let w=e.skipping()?.01:io(b[2],1),y=v.obj?{x:v.x,z:v.z}:v;return x.focus(y,{dist:b[1]!==void 0?io(b[1]):void 0,time:w}),b.includes("nowait")?void 0:e.hold(Math.min(w,1.2))}if(g==="release"){x.release(e.skipping()?.01:io(b[0],1));return}if(g==="pull"){x.pullBack(io(b[0],.5),e.opts.fast?.01:io(b[1],3));return}}},speak(g,b,x){let v=i(g);v&&(v.char?.face?.(b),!x&&!v.hold&&!v.path&&g!=="zhouyi"&&(v.char?.play?.("talk",{loop:!0,fade:.2}),v._talking=!0,v.anim="talk",v.hold=!0))},hush(g){let b=i(g);b?._talking&&(b._talking=!1,b.anim==="talk"&&b.unhold())},setLift(g,b){n=g?b??(innerHeight>innerWidth?.24:innerHeight<520?.12:.1):0},update(g){if(s===n&&!s)return;s+=(n-s)*(1-Math.exp(-g*5)),Math.abs(s-n)<.0015&&(s=n);let b=t().camera;if(!b?.setViewOffset)return;let x=t().w||innerWidth,v=t().h||innerHeight;s?b.setViewOffset(x,v,0,s*v,x,v):b.clearViewOffset()},release(){for(let g of a)g.free=!1,g.hold&&!g._keep&&g.unhold();for(let g of t()?.followers?.list||[])g.free&&(g.free=!1,g.yOff=0,g.hold&&!g._keep&&g.unhold());if(a.clear(),!e.mapDef?.solo){for(let[g,b]of[...o])if(b.visible!==!1&&e.S.party.some(x=>x.id===g)){let x={x:b.x,z:b.z,a:b.angle};b.remove(),o.delete(g),e.onParty(),t().followers?.list.find(v=>v.id===g)?.teleport(x.x,x.z,x.a)}}},clear(){a.clear(),o.clear()}};return m}var f1={};X(f1,{createWorld:()=>h1});var a1={};X(a1,{fontsFor:()=>t1,laterFonts:()=>Ji});var q4=["滓","歉"],T4=/^(office|plane)$/,Pd=null,Ji=()=>Pd||=Promise.all(q4.map((e,t)=>e?document.fonts.load(`${t?700:400} 20px WenKai`,e):0)).then(()=>!0,()=>(Pd=null,!1)),t1=e=>T4.test(e)?null:Promise.race([Ji(),new Promise(t=>setTimeout(t,25e3))]);var i1={};X(i1,{createStubEngine:()=>o1,stubAudio:()=>s1,stubMap:()=>n1});var Bd=(e,t)=>Math.max(-t,Math.min(t,e)),Ko=class{constructor(t={}){Object.assign(this,{id:t.id,x:t.x||0,z:t.z||0,visible:!0,enabled:!0,color:t.color||"#3d5a80",it:null,speed:3}),this.obj={position:{x:this.x,y:0,z:this.z},visible:!0},this.char={height:1.55}}teleport(t,a){this.path=null,this.x=t,this.z=a,this.sync()}sync(){this.obj.position.x=this.x,this.obj.position.z=this.z}face(){}lookAt(){}stop(){this.path=null}play(){return Promise.resolve()}unhold(){}setModel(t){this.model=t}moveTo(t,a,o={}){return this.path?.r(),new Promise(s=>{this.path={x:t,z:a,r:s,run:o.run}})}update(t){let a=this.path;if(!a)return;let o=a.x-this.x,s=a.z-this.z,n=Math.hypot(o,s),i=(a.run?6:3)*t;n<=i?(this.x=a.x,this.z=a.z,this.path=null,a.r(!0)):(this.x+=o/n*i,this.z+=s/n*i),this.sync()}};function o1({canvas:e}){let t={},a=(u,m)=>((t[u]||=new Set).add(m),()=>t[u].delete(m)),o=(u,m)=>t[u]&&[...t[u]].forEach(g=>g(m)),s=e.getContext("2d"),n=new Set,i=new Set,r=0,l=0,c=0,h=()=>{},f=()=>Promise.resolve(),d={enabled:!0,on:(u,m)=>a("in:"+u,m),emit:(u,m)=>o("in:"+u,m)};addEventListener("keydown",u=>{/^(TEXTAREA|INPUT)$/.test(u.target.tagName)||(n.add(u.code),["KeyE","Space","Enter"].includes(u.code)&&!u.repeat&&d.emit("interact"))}),addEventListener("keyup",u=>n.delete(u.code));let p={stub:!0,canvas:e,input:d,on:a,emit:o,scene:null,camera:null,npcs:new Map,enemies:new Map,interactables:[],triggerList:[],near:null,paused:!1,wind:{},player:new Ko({id:"player",color:"#4a5058"}),followers:{list:[],set(u=[]){this.list=u.map((m,g)=>new Ko({id:m.id,x:p.player.x+1+g,z:p.player.z+1,color:"#1f3a5f"}))},snap:h},cam:{focus:f,release:f,pullBack:f,setBounds:h,follow:h,shake:h},fx:{burst:h,weather:h,confetti:h,clear:h},setTimeOfDay(u){p.tod=u},setGrade:h,setWind:h,setQuality:h,setBattleStage:h,pauseWorld(u){p.paused=u},onUpdate(u){return i.add(u),()=>i.delete(u)},project:u=>({x:innerWidth/2+(u.x-p.player.x)*34,y:innerHeight*.58+(u.z-p.player.z)*24-(u.y||0)*34,visible:!0}),addNpc(u){let m=new Ko(u);return m.name=u.name,p.npcs.set(u.id,m),u.talk!==!1&&(m.it=p.addInteract({id:u.id,kind:"npc",label:u.label||u.name||"",r:1.6,npc:m})),m.remove=()=>{p.npcs.delete(u.id),m.it?.remove()},m},addEnemy(u){let m=new Ko({...u,color:"#8a2f22"});return m.troop=u.troop,m.cool=0,p.enemies.set(u.id,m),m.remove=()=>p.enemies.delete(u.id),m},addInteract(u){return u.on=!0,u.pos=()=>u.npc||u,u.remove=()=>{p.interactables=p.interactables.filter(m=>m!==u)},p.interactables.push(u),u},async sit(){return f},async loadMap(u,m){p.unloadMap(),p.map=u;let g=u.spawns?.[m]||u.spawns?.default||{x:0,z:0},b=()=>new Proxy(function(){},{get:(v,w)=>w==="then"?void 0:w===Symbol.toPrimitive?()=>0:b(),apply:b,construct:b}),x={THREE:b(),eng:p,scene:b(),kit:b(),env:b(),rng:Math.random,add:v=>v,remove:h,collider:h,wall:h,height:h,heightAt:()=>0,walkable:h,platform:h,lamp:h,npc:p.addNpc,enemy:p.addEnemy,interact:v=>p.addInteract({kind:"thing",r:1.3,...v}),bench:v=>p.addInteract({kind:"bench",r:1.5,...v}),trigger:v=>{p.triggerList.push({w:2,d:2,...v})},onUpdate:p.onUpdate};try{await u.build?.(x)}catch(v){console.warn("[stub] 地图 build 需要真引擎",v.message)}p.player.teleport(g.x,g.z);for(let v of p.triggerList)v.inside=Math.abs(g.x-v.x)<v.w/2&&Math.abs(g.z-v.z)<v.d/2},unloadMap(){p.npcs.clear(),p.enemies.clear(),p.interactables=[],p.triggerList=[],p.near=null,o("near",null)},start(){cancelAnimationFrame(r),l=performance.now();let u=m=>{r=requestAnimationFrame(u),p.step(Math.min(.05,(m-l)/1e3)),l=m};r=requestAnimationFrame(u)},stop(){cancelAnimationFrame(r)},step(u){c+=u;let m=p.player;if(!p.paused){if(m.enabled&&d.enabled){let k=z=>n.has(z)?1:0,M=k("KeyD")+k("ArrowRight")-k("KeyA")-k("ArrowLeft"),T=k("KeyS")+k("ArrowDown")-k("KeyW")-k("ArrowUp");if(M||T){m.stop();let[z,q]=p.map?.size||[40,40];m.x=Bd(m.x+M*u*5,z/2),m.z=Bd(m.z+T*u*5,q/2),m.sync()}}for(let k of[m,...p.npcs.values(),...p.followers.list])k.update(u);for(let k of p.triggerList){let M=Math.abs(m.x-k.x)<k.w/2&&Math.abs(m.z-k.z)<k.d/2;M&&!k.inside&&o("trigger",k.id),k.inside=M}for(let k of p.enemies.values())k.cool-=u,m.enabled&&k.cool<=0&&Math.hypot(k.x-m.x,k.z-m.z)<.8&&(k.cool=2,o("enemy",{id:k.id,troop:k.troop,enemy:k,ambush:"none"}));let w=null,y=9;if(m.enabled)for(let k of p.interactables){let M=k.pos(),T=Math.hypot(M.x-m.x,M.z-m.z);k.on&&T<k.r&&T<y&&(y=T,w=k)}w!==p.near&&(p.near=w,o("near",w))}for(let w of[...i])w(u,c);let g=e.width=innerWidth,b=e.height=innerHeight,x=s.createLinearGradient(0,0,0,b);x.addColorStop(0,"#7f97a8"),x.addColorStop(.32,"#d9cba8"),x.addColorStop(.33,"#93a083"),x.addColorStop(1,"#6d7c60"),s.fillStyle=x,s.fillRect(0,0,g,b);let v=(w,y,k,M)=>{let T=p.project({x:w.x,z:w.z});s.fillStyle="rgba(0,0,0,.25)",s.beginPath(),s.ellipse(T.x,T.y,y,y*.4,0,0,7),s.fill(),s.fillStyle=k,s.beginPath(),s.ellipse(T.x,T.y-y*1.3,y*.7,y*1.3,0,0,7),s.fill(),s.fillStyle="#f0dabd",s.beginPath(),s.arc(T.x,T.y-y*2.7,y*.75,0,7),s.fill(),M&&(s.fillStyle="#fff",s.font="13px WenKai",s.fillText(M,T.x-14,T.y+16))};for(let w of p.triggerList){let y=p.project({x:w.x-w.w/2,z:w.z-w.d/2}),k=p.project({x:w.x+w.w/2,z:w.z+w.d/2});s.strokeStyle="rgba(255,255,255,.5)",s.strokeRect(y.x,y.y,k.x-y.x,k.y-y.y)}for(let w of p.interactables)if(!w.npc){let y=p.project(w);s.fillStyle="#e0a83a",s.fillRect(y.x-8,y.y-14,16,14)}for(let w of[...p.npcs.values(),...p.enemies.values(),...p.followers.list,m])w.visible&&v(w,14,w.color,w.name)}};return p}function s1(){let e=()=>{};return{stub:!0,unlock:e,music:e,stop:e,sfx:e,ambience:e,setMuffle:e,setLayers:e,duck:e,vol:{music:1,sfx:1,amb:1}}}var n1=e=>({id:e,name:e,size:[40,30],tod:"noon",isStub:!0,spawns:new Proxy({default:{x:0,z:4,face:"n"}},{get:(t,a)=>t[a]||t.default}),points:new Proxy({},{get:(t,a)=>({x:String(a).length*3%9-4,z:0})}),build(t){if(t.eng.stub)return;let{THREE:a}=t,o=new a.Mesh(new a.PlaneGeometry(40,30).rotateX(-Math.PI/2),new a.MeshStandardMaterial({color:"#9aa583"}));o.receiveShadow=!0,t.add(o)}});var c1={};X(c1,{placeFinds:()=>l1});import*as _0 from"three";var r1={};X(r1,{FINDS:()=>tn});var ct=e=>(!e.c3_dingfeng||e.c5_done)&&!(e.c1_song&&!e.c1_done),en=e=>e.c0_open&&!e.c0_ticket,tn=[{id:"of_coffee",map:"office",ch:[0,0],when:en,x:-9.9,z:-2.2,r:1,h:.7,name:"没人取的快递",verb:"翻翻",item:"meishi",text:`
> 一堆没人取的快递，中间夹着一杯冰美式。小票：周一，14:05 送达。备注：放门口就行，在开会。
（周逸）：我点的。
（周逸）：……哪天的 14:05。`},{id:"of_case",map:"office",ch:[0,0],when:en,x:1.4,z:-3.6,r:.9,h:.8,name:"登机箱",verb:"打开",item:"chongdianbao",text:`
> 他自己的登机箱，常年放在工位边上。一件衬衫，一个充电宝。
（周逸）：随时能走。
（周逸）：放了三年。`},{id:"of_cake",map:"office",ch:[0,0],when:en,x:6.3,z:3.8,r:1,h:.9,name:"空工位",verb:"翻翻",item:"xianhuabing",text:`
> 桌上半盒鲜花饼，云南带的。盒盖上写着：自取。
（周逸）：保质期到今天。
> 他看了一眼表。还有十一分钟。`},{id:"of_balm",map:"office",ch:[0,0],when:en,x:-6.6,z:3.8,r:1,h:.9,name:"抽屉",verb:"拉开",item:"xingjun",text:`
> 抽屉里一盒清凉油，压着张条：借用请放回。底下签了七个"已放回"，七种笔迹。
（周逸）：第八个。`},{id:"of_leave",map:"office",ch:[0,0],when:en,x:5.7,z:-3,r:.95,h:.9,name:"抽屉",verb:"拉开",text:`
> 抽屉里一沓年假单，填得很工整，一张都没交。最早那张是去年三月的。
（周逸）：这人去年五月就走了。
> 他把抽屉推了回去。`},{id:"sh_nest",map:"shop",when:e=>e.c1_print&&ct(e),x:-8.6,z:1.1,r:1,h:.8,name:"周二的窝",verb:"掏掏",money:5,text:`
> 窝里有半片乳扇，一只耳塞，一张五块钱。
> 他把乳扇和耳塞放回去了。`},{id:"sh_key",map:"shop",when:e=>e.c1_print&&ct(e),x:3.4,z:3.05,r:.95,h:.7,name:"花盆",verb:"掀开",text:`
> 花盆底下压着铺子的备用钥匙，锈在石板上了，抠不下来。
（周逸）：那扇门，好像从来没锁过。`},{id:"sh_plum",map:"shop",when:e=>e.c1_print&&ct(e),x:4.2,z:.55,r:1,h:.7,name:"小茶桌",verb:"翻翻",item:"diaomei",n:2,text:`
> 桌子底下藏着一只小坛子，泡的雕梅。坛口贴着条：一人一颗。
> 旁边又添了一行，铅笔的：周一可以两颗。`},{id:"ot_table",map:"oldtown",when:ct,x:20.3,z:.7,r:.95,h:.7,name:"小桌",verb:"扶一下",money:5,text:`
> 桌子有点晃。桌脚底下垫着一张五块钱，折了四折。
> 周逸拿外卖单折了一张一样厚的，换进去。不晃了。`},{id:"ot_chair",map:"oldtown",when:ct,x:-6.2,z:.3,r:.8,h:.8,name:"竹椅",verb:"掏掏",money:10,text:`
> 椅子缝里夹着一张刮刮乐，没刮。
> 票价十块。周逸拿工牌刮开，中了十块。
（周逸）：挺公平。`},{id:"ot_melon",map:"oldtown",when:ct,x:-26,z:-5.8,r:1,h:.6,name:"菜筐",verb:"翻翻",item:"kugua",text:`
> 筐底一只饭盒，凉拌苦瓜。盖上写着：瓜长得太弯，没人买，拌了。要吃自己拿。`},{id:"ot_wheel",map:"oldtown",when:ct,x:5.1,z:-14.8,r:.95,h:.8,name:"花盆",verb:"看看",item:"fengche",text:`
> 花盆后头塞着一只纸风车，杆上写着：捡到的人吹一下。
> 他左右看了看，吹了一下。`},{id:"pi_basket",map:"pier",ch:[1,9],when:ct,x:1.3,z:5.4,r:1,h:.9,name:"车筐",verb:"翻翻",item:"baba",text:`
> 车筐里一个喜洲粑粑，纸包得好好的。纸上写着：谁饿谁吃。我减肥。`},{id:"pi_bin",map:"pier",ch:[1,9],when:ct,x:13.6,z:5.4,r:1,h:1.1,name:"回收箱",verb:"翻翻",text:`
> 全是奶茶杯。杯子中间有一张登机牌。
（周逸）：不是我的。
（周逸）：……也是九点的。`},{id:"pi_tree",map:"pier",ch:[1,9],when:ct,x:21.6,z:5.2,r:1,h:.8,name:"大树底下",verb:"翻翻",item:"bingfen",text:`
> 石头圈里头放着一碗冰粉，盖着盖。条子上写：老板多给了一碗，谁热谁吃。`},{id:"zc_bike",map:"zhoucheng",when:e=>e.c2_xizhou&&ct(e),x:-24.7,z:1.7,r:1,h:.9,name:"车筐",verb:"翻翻",text:`
> 车筐里一个喜洲粑粑，咬了一口。袋子上写着：说好的咸的。`},{id:"zc_cloth",map:"zhoucheng",when:e=>e.c2_letter&&ct(e),x:11,z:-10.4,r:.95,h:.6,name:"布头筐",verb:"翻翻",item:"diaomei",n:2,text:`
> 一筐碎布头。最底下有个小布包，包着几颗雕梅。
!if !party:小满 q
小满：她还藏这儿。
#q`},{id:"zc_flower",map:"zhoucheng",when:e=>e.c2_letter&&ct(e),x:4.9,z:-1.95,r:1,h:.8,name:"山茶",verb:"看看",item:"shancha",text:`
> 盆边落了一圈山茶，整朵整朵的。插着块小牌子：树上的别动，地上的随便。`},{id:"cs_stone",map:"cangshan",when:e=>e.c3_up&&!e.c3_boss||e.c3_done&&!e.cs_hut,x:-17.5,z:8,r:1.1,h:.8,name:"大石头",verb:"看看",item:"kudingcha",text:`
> 石头背后长着几丛苦丁，给人掐过，又长出来了。
> 周逸掐了一把，嚼了一片。
（周逸）：……嗯。醒了。`},{id:"cs_table",map:"cangshan",when:e=>e.c3_done&&!e.cs_hut,x:4.6,z:-2.4,r:1,h:.9,name:"小圆桌",verb:"翻翻",item:"xianhuabing",text:`
> 桌板底下拿胶带粘着一袋鲜花饼。袋上写着：下午茶只有一颗葡萄。三号房留。
> 周逸拿了一个，剩下的照原样粘了回去。`},{id:"cs_ice",map:"cangshan",when:e=>e.c3_done&&e.cs_hut,x:1.3,z:0,r:1.1,h:.6,name:"雪地",verb:"看看",item:"binggun",text:`
> 石头边上的雪里插着一根冰棍，包装纸上印着苍山。
（周逸）：连冰箱都省了。`},{id:"sl_pepper",map:"shuanglang",x:15.9,z:-1.3,r:1,h:.8,name:"花盆",verb:"看看",item:"huajiao",text:`
> 盆里种的是花椒。牌子上写：摘一把可以，别连盆端。上回那个盆还没还。`},{id:"sl_scooter",map:"shuanglang",x:12.2,z:2.5,r:1.1,h:1,name:"小黄车",verb:"翻翻",item:"yingguang",text:`
> 车筐里一盏月亮灯，还亮着。
> 隔壁有人喊，拿走拿走，晃了我三天了。`},{id:"ho_tile",map:"hotel",when:e=>e.c4_lobby&&!e.c4_done,x:-32,z:6.9,r:1,h:.8,name:"长椅",verb:"翻翻",item:"majiang",text:`
> 坐垫底下有一张红中。
（周逸）：这楼里不许出声。
（周逸）：……他们胡了怎么办。`},{id:"ho_box",map:"hotel",when:e=>e.c4_lobby&&!e.c4_done,x:7.6,z:7.7,r:1,h:.8,name:"长椅",verb:"看看",item:"erkuai",text:`
> 长椅底下有个饭盒，两个烤饵块。盖上贴着条：夜班公用，拿的时候说一声。
> 墙上又写着，请勿出声。
> 他拿了一个，冲饭盒点了点头。`},{id:"mw_seat",map:"maze_wind",when:e=>e.c1_maze_ayun,x:46.7,z:16.7,r:.95,h:.7,name:"草墩",verb:"翻翻",money:6,text:`
> 草墩底下压着六块钱，和一张条：占座，马上回来。
> 条子已经黄了。`},{id:"md_returns",map:"maze_dye",x:-6.9,z:39.6,r:1,h:.8,name:"布筐",verb:"翻翻",money:5,text:`
> 一筐退货。第一张单子写着：太蓝了。第二张：不够蓝。
> 筐底还有五块钱，运费。`},{id:"mf_cup",map:"maze_fog",x:-2.6,z:-25.1,r:1,h:1,name:"牌子",verb:"看看",item:"tiancha",text:`
> 牌子背面挂着一只保温杯，贴着条：歇够了再喝。
（周逸）：怎么算够。
> 底下还有一行小字，渴了就算。`},{id:"pc_01",card:"01",map:"pier",ch:[1,9],when:ct,x:-6.4,z:6.3,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，面朝下，被一颗小石头压着。压得很认真，人忘了。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_02",card:"02",map:"oldtown",when:ct,x:30.6,z:1.9,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，贴着城墙根。奶茶店的收银条跟它粘在一起。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_03",card:"03",map:"oldtown",when:ct,x:9.6,z:2.2,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，踩了半个鞋印。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_04",card:"04",map:"zhoucheng",when:e=>e.c2_xizhou&&ct(e),x:-24.2,z:3.6,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，右下角油得透明。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_05",card:"05",map:"zhoucheng",when:e=>e.c2_letter&&ct(e),x:15.4,z:-3.2,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，夹在两块布中间掉下来的。边上染了一点蓝。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_06",card:"06",map:"erhai_road",when:e=>e.c2_ride&&ct(e),x:7.2,z:-6.2,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，折过，揣在裤兜里坐过的那种折。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_07",card:"07",map:"cangshan",when:e=>e.c3_up&&!e.c3_boss||e.c3_done&&!e.cs_hut,x:-14.6,z:7.4,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，潮了，晾一晾还能写。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_08",card:"08",map:"shuanglang",x:.6,z:-2.9,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片。一角被啄过。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_09",card:"09",map:"shuanglang",x:-9.6,z:3.6,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，字很少。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_10",card:"10",map:"oldtown",when:ct,x:-2.4,z:-17.4,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，上头落了两片花。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_11",card:"11",map:"shop",when:e=>e.c1_print&&ct(e),x:-6.2,z:3.4,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 一张明信片，周二坐在上头。请了三次才起来。
!if pcs seen
（周逸）：写好了，没寄。
（周逸）：顺手的事。
#seen`},{id:"pc_12",card:"12",map:"shop",when:e=>(e.pcs||0)>=11&&ct(e),x:-3.6,z:-.6,r:1,h:.3,name:"明信片",verb:"捡起来",text:`
> 柜台底下还有一张。一面空的，什么都没印。
> 翻过来，也没有字。邮戳是盖了的。
（周逸）：……
（周逸）：这也有人寄。`}];var ro=e=>"find_"+e.id,E4=Object.fromEntries(tn.map(e=>[e.id,e])),er=e=>!S.flags[ro(e)]&&(!e.ch||S.ch>=e.ch[0]&&S.ch<=e.ch[1])&&(!e.when||!!e.when(S.flags)),Dd=!1;function S4(e){Dd=!0,e.story.add(tn.map(t=>`@scene ${ro(t)}
${t.text.trim()}
${t.card?`!call card_show ${t.card}
`:""}!call find_take ${t.id}`).join(`

`),"finds"),e.registerCall("card_show",(t,a)=>Xs(t.ui,a)),e.registerCall("find_take",(t,a)=>{let o=E4[a];if(!(!o||S.flags[ro(o)])){if(j0(ro(o),1),t.eng.interactables.find(s=>s.id===ro(o))?.remove(),o.paper?.removeFromParent(),o.paper=null,o.card){Ma("cards",o.card);let s=S.flags.pcs=S.cards.length;t.ui.snd("stamp"),t.ui.toast(s<12?`寄出去了。明信片 ${s} / 12`:"十二张，都寄出去了。")}if(o.money&&(S.money+=o.money,t.ui.snd("coin"),t.ui.toast(`收下：${o.money} 块钱`)),o.item){let s=o.n||1;sa(o.item,s),t.ui.snd("item"),t.ui.toast(`收下：${t.ui.itemInfo(o.item).name}${s>1?" ×"+s:""}`)}}})}var tr=null;function R4(e){if(!tr){let s=document.createElement("canvas");s.width=96,s.height=64;let n=s.getContext("2d");for(let[r,...l]of[["#fbf7ea",0,0,96,64],["#e6cf96",7,7,82,24],["#7fa3bd",7,24,82,16],["#1f3a5f",7,38,82,19],["#c8402f",62,12,11,11]])n.fillStyle=r,n.fillRect(...l);let i=new _0.CanvasTexture(s);i.colorSpace=_0.SRGBColorSpace,tr=new _0.MeshStandardMaterial({map:i,roughness:.85,side:_0.DoubleSide}),tr.userData.shared=i.userData.shared=!0}let t=new _0.PlaneGeometry(.42,.28,4,1),a=t.attributes.position;for(let s=0;s<a.count;s++)a.setZ(s,a.getX(s)**2*.7);t.rotateX(-Math.PI/2),t.computeVertexNormals();let o=new _0.Mesh(t,tr);return o.receiveShadow=!0,o.name="postcard_"+e.card,o}function l1(e){Dd||S4(e);let{eng:t}=e,a=e.mapDef.id,o=tn.filter(r=>r.map===a&&!S.flags[ro(r)]);if(!o.length||!t.ctx?.onUpdate)return;let s=o.map(r=>t.addInteract({id:ro(r),kind:"thing",x:r.x,z:r.z,r:r.r,h:r.h,label:r.verb,verb:r.verb,name:r.name,turn:!1,on:er(r),find:r}));for(let r of o)r.card&&(t.ctx.add(r.paper=R4(r),r.x,r.z,+r.card*1.7%3,1,{y:.035,collide:!1}),r.paper.visible=er(r));let n=0,i=1.5;t.ctx.onUpdate(r=>{if((n+=r)<.2)return;let l=n;n=0;let c=t.player;if(!c?.enabled||e.story.running)return;let h=S.goalAt&&t.interactables.find(u=>u.id===S.goalAt&&u.on),f=h?.pos(),d=f&&Math.hypot(f.x-c.x,f.z-c.z)<h.r+.3;for(let u of s)u.on=!d&&er(u.find),u.find.paper&&(u.find.paper.visible=er(u.find));if((i-=l)>0||S.settings.reduceMotion)return;let p=s.filter(u=>u.on&&Math.hypot(u.x-c.x,u.z-c.z)<5).sort((u,m)=>Math.hypot(u.x-c.x,u.z-c.z)-Math.hypot(m.x-c.x,m.z-c.z))[0];i=p?3.2:.6,p&&t.fx.burst("star",{x:p.x,y:t.nav.heightAt(p.x,p.z)+(p.h||.7),z:p.z},{n:1,scale:.5,speed:.2})})}var Hd=/^(说话|看看|坐下|坐一会儿|摸摸|拿|拿起|进去|出去|进门|出门|回去|上楼|下楼|上车|敲门|打开|翻翻|点上|烧掉|捡起来|尝尝|买点|推|拉|听听|照照|浸一下|等等|上船|下船|歇歇)$/;function h1(e){let{ui:t}=e,a=e.eng,o={},s={map:null,spawn:"default"},n=0,i=null,r=null,l=0,c=null,h=!1,f=!1;async function d(A,F){if(o[A])return o[A];let G;try{G=(await Et(new URL(`../maps/${A}.js`,import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"game/world.js").href,{must:F})).default}catch(fe){if(!e.opts.stub)throw fe;G=n1(A)}return G.place&&ec(A,G.place),o[A]=G}let p=(A,...F)=>typeof A=="function"?A(S,...F):A;function u(A,F){if(!A)return null;for(let G of Array.isArray(A)?A:[A])if(typeof G=="string"?G={scene:G}:typeof G=="function"&&(G={do:G}),!(G.if&&!Qs(G.if))&&!(G.ch!==void 0&&S.ch!==G.ch)&&!((G.once??(F&&!!G.scene))&&(G.scene?S.seen[G.scene]:S.flags["once:"+G.id])))return G;return null}async function m(A,F){if(!A)return!1;if(A.once&&!A.scene&&A.id&&j0("once:"+A.id),A.do){n++,b(!0);try{await A.do(e,F)}catch(G){console.error("[map] 规则出错",G)}finally{n--,!n&&!e.story.running&&(b(!1),a.cam?.release?.(1),k())}return!0}return e.story.run(A.scene)}let g=()=>!n&&!e.story.running&&e.mode==="explore"&&a.player.enabled;function b(A){a.player.enabled=!A,a.input.enabled=!A,A&&a.player.stop?.()}function x(A){let F=t.pool(A==="hotel"?"bark_hotel":S.ch&&Math.random()<.4?"tips":"load"),G=F.filter(fe=>fe!==x.last);return x.last=G[Math.random()*G.length|0]||""}async function v(A,F="default",{pos:G,fromStory:fe,quiet:$}={}){n++,b(!0);let V=await d(A,!0),le=t1(A);t.isBlack()||await t.fade("out",$?.2:.45),await t.dialog.close(),t.hud.near(null),e.stage.clear(),await le,S.map=A,S.visited[A]=!0,s={map:A,spawn:F};let ce={...V,tod:p(V.tod,F),music:p(V.music,F),wind:p(V.wind,F),name:p(V.name,F),amb:p(V.amb,F)};e.mapDef=ce,r=new Set;let Y=u(V.on?.enter,!0);Y?.scene&&e.preloadScene(Y.scene);let ge=e.opts.fast||t.isStill?.()?null:await Dc(t.root,ce.name||"",x(A));e.artBusy?.(!0);try{await a.loadMap(ce,F)}finally{e.artBusy?.(!1),ge?.()}if(G){let oe=a.nav?.nearest?a.nav.nearest(G.x,G.z):G;oe&&a.player.teleport(oe.x,oe.z,G.face)}l1(e),e.onParty();for(let[oe,Ke]of[...a.enemies])S.flags[`won:${A}:${oe}`]&&!V.respawn&&Ke.remove();S.sat!==void 0&&a.setGrade?.({saturation:S.sat}),t.hud.maze(!!V.maze),t.hud.refresh(),e.mode="explore",hl(),y(),!V.noSave&&!fe&&T();let he=u(V.on?.enter,!0),ye=he?.scene?e.story.scenes.get(he.scene)?.ops.slice(0,16)||[]:[],Ee=(oe,Ke)=>ye.some(Oe=>Oe.t==="cmd"&&Oe.name===oe&&(!Ke||Oe.args[0]===Ke));if(he?.scene&&await e.preloadScene(he.scene,1500),!Ee("music")&&ce.music&&e.audio.music(ce.music,{fade:1.5}),Ee("amb")||e.audio.ambience(ce.amb||[]),n--,fe){c=he;return}await w(he,Ee("fade","in"),$)}async function w(A,F,G){!F&&t.isBlack()&&(t.fade("in",.6),!G&&!e.mapDef.isStub&&!e.mapDef.maze&&t.place(e.mapDef.name,e.mapDef.sub)),A?await m(A):!n&&!e.story.running&&b(!1)}function y(){let A=a.player;S.map&&(S.pos={x:+A.x.toFixed(2),z:+A.z.toFixed(2),face:+(A.angle||0).toFixed(2)})}function k(){e.mode==="explore"&&S.map&&!e.story.running&&!e.mapDef?.noSave&&T()}let M=()=>{n||k()};document.addEventListener("visibilitychange",()=>{document.hidden&&M()}),addEventListener("pagehide",M);function T(){return h=!1,y(),eo("auto")}let z=null,q=null;function E(A){z?.(),z=null,q?.remove(),q=null,A&&(q=_("div.stcatch",{onpointerup:()=>{$e.held<420&&Ei()}}),t.root.append(q),z=vt({name:"story",repeat:!0,key:(F,G)=>{F==="ok"?G.repeat?$e.key(!0):Ei():F==="skip"?$e.key(!0):F==="log"&&t.dialog.openLog()},keyup:F=>{(F==="ok"||F==="skip")&&$e.key(!1)}}))}function C(A){E(!0),e.preloadScene(A),b(!0),t.hud.hide("story"),e.stage.setLift(!0),i=$s()}async function R(){if(l=performance.now(),E(!1),await t.dialog.reset(),e.stage.release(),e.stage.setLift(!1),f)return f=!1,zl(i),S.party.forEach(F=>{F.hp=null}),t.hud.show("story"),v(s.map,s.spawn);let A=c;if(c=null,A){let F=e.story.scenes.get(A.scene)?.ops.slice(0,16)||[];return t.hud.show("story"),y(),e.mapDef?.noSave||T(),w(A,F.some(G=>G.t==="cmd"&&G.name==="fade"&&G.args[0]==="in"))}t.isBlack()&&!n&&await t.fade("in",.5),t.hud.show("story"),t.hud.refresh(),t.hud.party(),h&&e.mode==="explore"?t.savedMark(T()):n||k(),n||(b(!1),a.cam?.release?.(1))}async function P(A,F=1.6,G=""){let fe=a.player,$=e.stage.pointOf(A);if(!$)return;let V=()=>Math.hypot(fe.x-$.x,fe.z-$.z)>F;if(e.skipping()||a.stub){V()&&fe.teleport($.x,$.z,$.face);return}let le=[S.goal,S.goalAt],ce=a.interactables.filter(Y=>Y.on);ce.forEach(Y=>{Y.on=!1}),G&&(S.goal=G,S.goalAt=A),E(!1),e.stage.setLift(!1),a.cam?.release?.(1.2),fe.hold&&fe.unhold(),t.hud.show("story"),t.hud.refresh(!0),b(!1),e.opts.autoplay&&fe.moveTo($.x,$.z),await new Promise(Y=>{let ge=0,he=0,ye=a.onUpdate(Ee=>{ge+=Ee,ge>45&&!fe.path&&(he+=Ee)>6&&(he=0,fe.moveTo($.x,$.z)),(!V()||ge>90||e.skipping())&&(ye(),Y())})}),b(!0),V()&&fe.teleport($.x,$.z,$.face),ce.forEach(Y=>{Y.on=!0}),[S.goal,S.goalAt]=le,t.hud.refresh(),t.hud.hide("story"),e.stage.setLift(!0),E(!0)}let L=A=>A?.id?.startsWith?.("cat_");function H(A){if(!A)return t.hud.near(null);let F=A.verb||(L(A)?"摸摸":A.kind==="npc"?"说话":A.kind==="bench"?"坐下":Hd.test(A.label||"")?A.label:"看看"),G=A.name||(A.kind==="npc"?A.npc?.name||(L(A)?"":A.label):Hd.test(A.label||"")||A.kind==="bench"?"":A.label);t.hud.near({...A,label:F,name:G||"",y:A.npc?1.75:A.h??1,pos:A.pos})}a.on("near",H),a.on("triggerExit",A=>r?.delete(A)),a.onUpdate(()=>{if(!r||!g())return;let A=r;r=null;for(let F of A){let G=u(e.mapDef?.on?.trigger?.[F],!0);if(G?.scene)return void m(G,F)}}),a.on("trigger",A=>{if(!g())return void r?.add(A);let F=u(e.mapDef?.on?.trigger?.[A],!0);F&&m(F,A)}),a.input.on("interact",A=>N(A)),a.on("enemy",async A=>{if(!g())return;n++,b(!0);let F=await e.battle(A.troop,{ambush:A.ambush,enemyId:A.id});if(n--,F.escaped)return v(s.map,s.spawn);if(F.win){j0(`won:${S.map}:${A.id}`),(A.enemy||a.enemies.get(A.id))?.remove?.();let G=u(e.mapDef?.on?.win?.[A.id],!0);if(G)return m(G,A)}else A.enemy&&(A.enemy.cool=5);b(!1),t.hud.party(),k()});async function N(A=a.near){if(!A?.id||!g()||performance.now()-l<420)return;let F=e.mapDef?.on||{},G=A.id;if(t.snd("confirm",{vol:.5}),A.npc?.lookAt&&!L(A)&&A.turn!==!1&&(A.npc.lookAt(a.player),a.player.lookAt?.(A.npc)),L(A))return U(A,F);if(A.kind==="bench")return K(A,F);let fe=u(F[A.kind==="npc"?"talk":"interact"]?.[G]??F.talk?.[G]??F.interact?.[G],!1);if(fe?.scene&&A.npc&&await j(A.npc),fe)return m(fe,A);if(A.scene)return m({scene:A.scene});if(A.text){b(!0),t.hud.hide("story"),await t.dialog.narrate(A.text),await t.dialog.close(),t.hud.show("story"),b(!1);return}if(e.story.has(G))return m({scene:G})}async function j(A){let F=a.player,G=F.x-A.x;if(F.z-A.z<.2||Math.abs(G)>.6||!a.nav?.walkable)return;let $=G<0?-1:1,V=[$,-$].map(le=>({x:A.x+le*.95,z:A.z+.5})).find(le=>a.nav.walkable(le.x,le.z));V&&(b(!0),await Promise.race([F.moveTo(V.x,V.z,{direct:!0}),e.wait(.7)]),F.stop?.(),F.lookAt(A),A.lookAt?.(F))}async function K(A,F){n++,b(!0),t.hud.hide("bench");let G=A.id.replace(/^bench_/,""),fe=Ma("benches",G),$=t.codex.bench(G),V=A.view?.tod&&a.lights?.hold?.();A.view?.tod&&a.setTimeOfDay(A.view.tod,8);let le=await a.sit(A,{time:7}),ce=_("div.caption");t.root.append(ce);let Y=u(F.bench?.[G]??F.bench?.[A.id]??(e.story.has("bench_"+G)?"bench_"+G:null),!0);Y?await m(Y,A):(await e.wait(2.2),ce.append(_("p",A.line||$.line))),S.benches.length>=12&&!S.seen.benches_all&&e.story.has("benches_all")&&await m({scene:"benches_all"}),S.party.forEach(ge=>{ge.hp=null}),fe?(e.gainExp?.(18+S.ch*22),await e.wait(1.4),t.toast(`坐过了：${$.name}　心力回满，长了点心得`)):t.toast("心力回满"),await new Promise(ge=>{let he=_("div.sitbar",_("button.btn.on",{onclick:()=>Ee()},"起身"));t.root.append(he);let ye=t.layer("bench",{key:oe=>{(oe==="ok"||oe==="back")&&Ee()}}),Ee=()=>{ye(),he.remove(),ge()};e.opts.autoplay&&setTimeout(Ee,e.opts.fast?10:1500)}),ce.remove(),V?.(4),await le(),n--,t.hud.show("bench"),t.hud.party(),b(!1),T()}async function U(A,F){n++,b(!0);let G=A.id.slice(4),fe=A.npc||A;a.player.lookAt?.(fe),a.player.play?.("give",{})?.catch?.(()=>{}),t.snd("meow"),await t.emote("心",()=>{let ce=fe.obj?.position||fe;return a.project({x:ce.x,y:(ce.y||0)+.7,z:ce.z})});let $=Ma("cats",G),V=t.codex.cat(G);$?await t.gotCat(V):t.toast(`${V.name}：${["呼噜。","看了你一眼。","翻了个身。","假装不认识你。"][Math.random()*4|0]}`),n--;let le=u(F.talk?.[A.id]??(e.story.has(A.id)?A.id:null),!0);if(S.cats.length>=12&&!S.flags.allcats&&(j0("allcats"),t.toast("十二只，齐了")),le)return m(le,A);b(!1),k()}return{gotoMap:v,quietSave:k,interact:N,lock:b,walkTo:P,storyLayer:E,syncPos:y,mapDef:d,pick:u,storyStart:C,storyEnd:R,free:g,autosave(){e.story.running||e.mode!=="explore"?h=!0:t.savedMark(T())},escape(){f=!0},get last(){return s}}}var u1={};X(u1,{registerMinigame:()=>ar,runMinigame:()=>d1});var jd={};function ar(e,t){jd[e]=t}async function d1(e,t,a={}){let o=jd[t];if(!o)return console.warn("[mini] 没有小游戏",t),{score:1,missing:!0};try{return await o(e,a)||{score:1}}catch(s){return console.error("[mini] "+t,s),{score:1,error:!0}}}var an=(e,t)=>ar(e,async(a,o)=>(await Et(new URL(t,import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"game/minigames.js").href,{must:!0})).default(a,o));an("shoudao","../ui/mini/shoudao.js");an("akun","../ui/mini/akun.js");an("print","../ui/mini/print.js");an("futureletter","../ui/mini/futureletter.js");an("amu","../ui/mini/amu.js");var N1={};X(N1,{Actor:()=>ra,FX_KINDS:()=>E1,TOD:()=>lo,createEngine:()=>i6,faceAngle:()=>ho,placeholderChar:()=>fo});var m1={};X(m1,{SOLIDS:()=>Id,addSolids:()=>p1});var Id={zhoucheng:[[13.3,-13.8,1.1,.5],[20.7,-13.9,.5,.5]],cangshan:[[4.4,2.3,.22],[2.65,2.85,.22],[5.4,-1.25,.22],[3.45,-1.25,.22],[-14.72,-4.62,.2],[-12.55,-4.62,.2]],oldtown:[[-6.15,1,.24],[-4.35,.2,.24],[-11.7,.5,.24],[-10.05,-.4,.24],[27.8,8.25,.24],[20.2,8.25,.24]],pier:[[-5.9,-22.2,.2]],hotel:[[-30.7,5.3,.3]],shop:[[-1.9,-2.6,1.15,.14,-.3]]},p1=(e,t)=>{for(let[a,o,s,n,i]of Id[t]||[])e.addCollider(n?{type:"box",x:a,z:o,w:s,d:n,rot:i}:{type:"circle",x:a,z:o,r:s})};import*as xe from"three";var g1={};X(g1,{LightRig:()=>on,TOD:()=>lo,resolveTod:()=>b1});import*as je from"three";var Fd={light:[228,50],lightCol:"#ffeccb",lightInt:3.7,shadowSoft:2.2,shadowInt:.92,hemiSky:"#bfd9ff",hemiGround:"#8d8a68",hemiInt:1.35,sun:[330,24],sunSize:.6,glow:"#fff0c8",glowInt:.5,zenith:"#1f74dc",horizon:"#b4e0f6",stars:0,clouds:.45,cloudShadow:.28,fog:"#c3e0ee",fogDen:.0036,fogStart:26,mist:.12,mistH:1.6,wet:0,deep:"#0f6a94",shallow:"#4fc0b0",rough:.4,reflect:.86,lamp:0,snowline:.7,exposure:1.06,saturation:1.12,contrast:1.06,warmth:.015,vignette:.09,bloom:.3,bloomThr:1,shTint:"#7f8fb0",hiTint:"#fff4e0",split:.12,paper:0,ink:"#1c1a1a",paperCol:"#f3ecdc",accent:"#1f3a5f"},lo={dawn:{light:[118,19],lightCol:"#ffc48f",lightInt:3.5,shadowSoft:3.4,shadowInt:.8,hemiSky:"#b4cdfa",hemiGround:"#b5a59c",hemiInt:1.7,sun:[22,3.4],sunSize:.7,glow:"#ffbf8c",glowInt:.75,zenith:"#5a97e0",horizon:"#ffb896",clouds:.4,cloudShadow:.1,fog:"#e6d3da",fogDen:.0048,fogStart:24,mist:.42,mistH:2.4,deep:"#4a8cb4",shallow:"#93d0c8",rough:.28,exposure:1.06,saturation:1.12,contrast:1.03,warmth:.01,vignette:.08,bloom:.34,bloomThr:.95,shTint:"#8d9ccc",hiTint:"#ffe9d6",split:.18},noon:{},golden:{light:[256,21],lightCol:"#ffa95a",lightInt:4,shadowSoft:2.6,shadowInt:.9,hemiSky:"#b4bff0",hemiGround:"#cf9f76",hemiInt:1.85,sun:[341,5.6],sunSize:.6,glow:"#ffa84e",glowInt:1,zenith:"#5b7fc6",horizon:"#ffc27c",clouds:.55,cloudShadow:.12,fog:"#f3c08c",fogDen:.0042,fogStart:28,mist:.16,mistH:2,deep:"#2c5f7a",shallow:"#c2a878",rough:.45,exposure:1.08,saturation:1.1,contrast:1.03,warmth:.04,vignette:.14,bloom:.45,bloomThr:1.05,lamp:.2,shTint:"#6a6cae",hiTint:"#ffdf9e",split:.22},dusk:{light:[262,24],lightCol:"#c9a2e6",lightInt:1.25,shadowSoft:5,shadowInt:.6,hemiSky:"#7f94e2",hemiGround:"#8c6f84",hemiInt:1.7,sun:[340,-2],sunSize:0,glow:"#ff8a5e",glowInt:.85,zenith:"#33459a",horizon:"#f59b80",stars:.35,clouds:.45,cloudShadow:0,fog:"#9a86b4",fogDen:.0048,fogStart:25,mist:.22,mistH:2,deep:"#26336e",shallow:"#6d6f9e",rough:.35,lamp:.85,exposure:1.08,saturation:1.1,contrast:1.04,warmth:0,vignette:.18,bloom:.5,bloomThr:.85,shTint:"#4a58a8",hiTint:"#ffc9a8",split:.24},night:{light:[235,48],lightCol:"#8fb0ff",lightInt:.95,shadowSoft:4,shadowInt:.7,hemiSky:"#5877c4",hemiGround:"#34395c",hemiInt:1.3,sun:[20,40],sunSize:0,glow:"#5d7fc8",glowInt:.35,zenith:"#070f2c",horizon:"#2a4478",stars:1,clouds:.3,cloudShadow:0,fog:"#1d2f5c",fogDen:.0075,fogStart:20,mist:.2,mistH:1.8,deep:"#0a1a3c",shallow:"#234a68",rough:.4,lamp:1,exposure:1,saturation:1.04,contrast:1.05,vignette:.28,bloom:.6,bloomThr:.8,shTint:"#2a3f86",hiTint:"#ffe6bc",split:.2},moon:{light:[218,42],lightCol:"#b4ccff",lightInt:1.75,shadowSoft:2.6,shadowInt:.85,hemiSky:"#5b7ccc",hemiGround:"#36426a",hemiInt:1.35,sun:[345,5.4],sunSize:1.35,glow:"#b4d0ff",glowInt:.5,zenith:"#0a1738",horizon:"#3d5e98",stars:.75,clouds:.35,cloudShadow:.1,fog:"#2c4474",fogDen:.0062,fogStart:22,mist:.32,mistH:2,deep:"#0d2148",shallow:"#3b6884",rough:.4,lamp:.9,exposure:1.04,saturation:.98,contrast:1.06,vignette:.26,bloom:.5,bloomThr:.85,shTint:"#2c4690",hiTint:"#e6efff",split:.22},overcast:{light:[205,66],lightCol:"#e8eef4",lightInt:1.15,shadowSoft:7,shadowInt:.55,hemiSky:"#d3dde6",hemiGround:"#96938a",hemiInt:1.95,sun:[340,30],sunSize:0,glow:"#eef2f4",glowInt:.15,zenith:"#8fa3b5",horizon:"#dbe2e6",clouds:.95,cloudShadow:0,fog:"#cbd5db",fogDen:.0095,fogStart:20,mist:.4,mistH:3,wet:.45,deep:"#4a6876",shallow:"#8aa9a4",rough:.55,exposure:1.08,saturation:.96,contrast:1,warmth:-.01,vignette:.24,bloom:.25,shTint:"#7d8ea4",hiTint:"#f3f6f8",split:.12,lamp:.25},office:{light:[200,74],lightCol:"#dcf3ff",lightInt:2.1,shadowSoft:6,shadowInt:.62,hemiSky:"#bcd9e0",hemiGround:"#5a6a76",hemiInt:1.5,sun:[0,-20],sunSize:0,glow:"#4a6a90",glowInt:0,zenith:"#05080f",horizon:"#16243a",stars:0,clouds:0,cloudShadow:0,fog:"#0c1420",fogDen:.012,fogStart:24,mist:0,mistH:1,lamp:1,deep:"#0a1420",shallow:"#22364a",exposure:.98,saturation:.82,contrast:1.1,warmth:-.04,vignette:.32,bloom:.42,bloomThr:1,shTint:"#2f5560",hiTint:"#e8fbff",split:.24}},or={light:[222,46],lightCol:"#fff6e6",lightInt:2.7,shadowSoft:1.2,shadowInt:1,hemiSky:"#fff4e2",hemiGround:"#d8cbb4",hemiInt:1.5,sun:[340,9],sunSize:2.6,glow:"#c8402f",glowInt:0,stars:0,clouds:.5,cloudShadow:0,zenith:"#efe6d3",horizon:"#f6f0e2",fog:"#f3ecdc",fogDen:.011,fogStart:19,mist:.5,mistH:1.6,exposure:.95,saturation:.92,contrast:1.05,vignette:.16,bloom:.08,bloomThr:1.4,split:0,paper:1,lamp:.6};Object.assign(lo,{"paper:风":{...or,accent:"#1f3a5f",ink:"#15202e",deep:"#2b4d74",shallow:"#a9bccb",glow:"#1f3a5f"},"paper:花":{...or,accent:"#c8402f",ink:"#3a1512",deep:"#b8442f",shallow:"#e8b49a",horizon:"#f8ecda",glow:"#c8402f"},"paper:雪":{...or,accent:"#6f9fbd",ink:"#22394a",paperCol:"#f1f3f0",zenith:"#dfe9ec",horizon:"#f4f6f2",fog:"#eff3f1",deep:"#7fa8c0",shallow:"#d3e2e8",glow:"#6f9fbd",hemiSky:"#eef6fb"},"paper:月":{...or,accent:"#2f4d8c",ink:"#0b1430",paperCol:"#cfd9e8",zenith:"#1d3166",horizon:"#5874a8",fog:"#4c6899",lightCol:"#dbe6ff",lightInt:2.1,hemiSky:"#8fa8dc",hemiGround:"#4a5c8c",hemiInt:1.2,deep:"#1b2f5e",shallow:"#6f8cb8",glow:"#f0dca0",glowInt:.5,sunSize:3,stars:.6,vignette:.3,bloom:.35,lamp:1,exposure:.95}});var A4=e=>typeof e=="string";function b1(e){typeof e=="string"&&(lo[e]||console.warn("[engine] 未知时间预设",e),e=lo[e]||{}),e.base&&(e={...lo[e.base],...e});let t={};for(let a in Fd){let o=e[a]??Fd[a];t[a]=A4(o)?new je.Color(o).toArray():Array.isArray(o)?[...o]:o}return t}function C4(e,t,a){let o={};for(let s in t){let n=e[s],i=t[s];if(Array.isArray(i)){if(o[s]=i.map((r,l)=>Ze(n[l],r,a)),s==="light"||s==="sun"){let r=((i[0]-n[0])%360+540)%360-180;o[s][0]=n[0]+r*a}}else o[s]=Ze(n,i,a)}return o}var Od=([e,t],a)=>{let o=e*Math.PI/180,s=t*Math.PI/180;return a.set(Math.sin(o)*Math.cos(s),Math.sin(s),-Math.cos(o)*Math.cos(s))},on=class{constructor(t){this.eng=t,this.name="noon",this.cur=b1("noon"),this.from=this.to=null,this.t=1,this.dur=0;let a=this.key=new je.DirectionalLight(16777215,3);a.castShadow=!0,a.shadow.bias=-4e-4,a.shadow.normalBias=.035;let o=a.shadow.camera;o.near=1,o.far=90,lc(a),this.hemi=new je.HemisphereLight(16777215,8947848,1),this.root=new je.Group,this.root.name="lights",this.root.add(a,a.target,this.hemi),this.pool=[],this.lamps=[],this.lampFactor=1,this.halo=this._makeHalo(),this.root.add(this.halo),this._v=new je.Vector3,this._q=new je.Quaternion,this._m=new je.Matrix4}setPool(t){for(;this.pool.length<t;){let a=new je.PointLight(16777215,0,8,1.6);a.userData.w=0,this.pool.push(a),this.root.add(a)}for(;this.pool.length>t;){let a=this.pool.pop();this.root.remove(a),a.dispose()}}setShadow(t){let a=this.key.shadow;if(!t){this.key.castShadow=!1;return}this.key.castShadow=!0,a.mapSize.x!==t&&(a.mapSize.set(t,t),a.map?.dispose(),a.map=null)}set(t,a=0){this.name=typeof t=="string"?t:t.name||t.base||"custom";let o=b1(t);a<=0?(this.cur=o,this.to=null):(this.from=this.cur,this.to=o,this.t=0,this.dur=a)}hold(){let t=this.name,a=this.to||this.cur;return(o=2)=>{this.name=t,this.from=this.cur,this.to=a,this.t=0,this.dur=Math.max(o,.01)}}addLamp(t,a){let o={x:0,y:2,z:0,color:"#ffc878",intensity:1,range:7,halo:1,...t,obj:a,c:new je.Color(t.color||"#ffc878"),p:new je.Vector3,ph:Math.random()*9};return this.lamps.push(o),()=>{let s=this.lamps.indexOf(o);s>=0&&this.lamps.splice(s,1)}}clearLamps(){this.lamps.length=0,this.pool.forEach(t=>{t.intensity=0,t.userData.e=null})}update(t,a,o){this.to&&(this.t+=t/this.dur,this.t>=1?(this.cur=this.to,this.to=null):this.cur=C4(this.from,this.to,y0(this.t)));let s=this.cur,n=this.key,i=this._v;n.color.setRGB(...s.lightCol),n.intensity=s.lightInt,this.hemi.color.setRGB(...s.hemiSky),this.hemi.groundColor.setRGB(...s.hemiGround),this.hemi.intensity=s.hemiInt,n.shadow.radius=s.shadowSoft,n.shadow.intensity=s.shadowInt,Od(s.light,i);let r=o,l=n.shadow.camera;l.right!==r&&(l.left=-r,l.right=r,l.top=r,l.bottom=-r,l.updateProjectionMatrix());let c=2*r/n.shadow.mapSize.x;this._m.lookAt(i,this._v0??=new je.Vector3,this._up??=new je.Vector3(0,1,0)),this._q.setFromRotationMatrix(this._m);let h=(this._f??=new je.Vector3).copy(a);h.z-=r*.32;let f=(this._qi??=new je.Quaternion).copy(this._q).invert();h.applyQuaternion(f),h.x=Math.round(h.x/c)*c,h.y=Math.round(h.y/c)*c,h.applyQuaternion(this._q),n.target.position.copy(h),n.position.copy(h).addScaledVector(i,45);let d=(g,b,x)=>{se[g]=b[0],se[g+1]=b[1],se[g+2]=b[2],se[g+3]=x};se[Le.misc+2]=s.lamp*this.lampFactor,se[Le.misc+3]=s.paper,se[Le.light]=i.x,se[Le.light+1]=i.y,se[Le.light+2]=i.z,se[Le.light+3]=s.lightInt,d(Le.lightCol,s.lightCol,s.cloudShadow),Od(s.sun,i),se[Le.sun]=i.x,se[Le.sun+1]=i.y,se[Le.sun+2]=i.z,se[Le.sun+3]=s.sunSize,d(Le.glow,s.glow,s.glowInt),d(Le.zenith,s.zenith,s.stars),d(Le.horizon,s.horizon,s.clouds),d(Le.fog,s.fog,s.fogDen),se[Le.fogP]=s.fogStart*(this.eng.cam?.fogScale||1),se[Le.fogP+1]=s.mistH,se[Le.fogP+2]=s.mist,se[Le.fogP+3]=Math.max(s.wet,this.eng.fx?.wet||0);let p=s.hemiInt/Math.PI,u=s.hemiSky,m=s.hemiGround;d(Le.amb,[(u[0]*.65+m[0]*.35)*p,(u[1]*.65+m[1]*.35)*p,(u[2]*.65+m[2]*.35)*p],s.snowline),d(Le.deep,s.deep,s.rough),d(Le.shallow,s.shallow,s.reflect),this._updateLamps(t,a,s.lamp*this.lampFactor)}_updateLamps(t,a,o){let s=this.lamps,n=se[5];for(let d of s)d.obj?d.p.set(d.x,d.y,d.z).applyMatrix4(d.obj.matrixWorld):d.p.set(d.x,d.y,d.z),d.d=(d.p.x-a.x)**2+(d.p.z-a.z+2)**2-(d.held?14:0);let i=[...s].filter(d=>d.d<900&&d.intensity>0).sort((d,p)=>d.d-p.d).slice(0,this.pool.length);for(let d of this.pool){let p=d.userData;p.e&&!i.includes(p.e)&&(p.w-=t*3,(p.w<=0||!s.includes(p.e))&&(p.e.held=!1,p.e=null,p.w=0))}for(let d of i)if(!d.held){let p=this.pool.find(u=>!u.userData.e);p&&(p.userData.e=d,d.held=!0)}for(let d of this.pool){let p=d.userData,u=p.e;if(!u){d.intensity=0;continue}i.includes(u)&&(p.w=Math.min(1,p.w+t*3)),d.position.copy(u.p),d.color.copy(u.c),d.distance=u.range*1.35,d.intensity=9*u.intensity*p.w*(u.always?Math.max(o,u.always):o)*(1+.05*Math.sin(n*7+u.ph)*(u.flicker??1))}let r=this.halo.geometry,l=r.attributes.position,c=r.attributes.color,h=r.attributes.size,f=0;for(let d of s)f>=256||!d.halo||(l.setXYZ(f,d.p.x,d.p.y,d.p.z),c.setXYZ(f,d.c.r,d.c.g,d.c.b),h.setX(f,d.halo*(.9+d.range*.16)*(d.always?Math.max(o,d.always):o)),f++);r.setDrawRange(0,f),l.needsUpdate=c.needsUpdate=h.needsUpdate=f>0,this.halo.visible=f>0&&o>.01}_makeHalo(){let t=new je.BufferGeometry,a=256;t.setAttribute("position",new je.BufferAttribute(new Float32Array(a*3),3)),t.setAttribute("color",new je.BufferAttribute(new Float32Array(a*3),3)),t.setAttribute("size",new je.BufferAttribute(new Float32Array(a),1));let o=new je.ShaderMaterial({transparent:!0,depthWrite:!1,blending:je.AdditiveBlending,uniforms:{map:{value:dc()},uPx:{value:500}},vertexShader:`#include <common>
        attribute float size; attribute vec3 color; varying vec3 vC; uniform float uPx;
        void main(){ vC=color; vec4 v=viewMatrix*vec4(vistaBend(position),1.); v.xyz*=(1.-.5/length(v.xyz)); gl_Position=projectionMatrix*v; gl_PointSize=size*uPx/max(1.,-v.z)*1.5; }`,fragmentShader:"uniform sampler2D map; varying vec3 vC; void main(){ float a=texture2D(map,gl_PointCoord).a; gl_FragColor=vec4(vC*a*.42+a*a*a*vec3(.5,.42,.3),1.); }"}),s=new je.Points(t,o);return s.frustumCulled=!1,s.renderOrder=50,s.name="halo",s}};var x1={};X(x1,{Post:()=>sn});import*as we from"three";var L4="varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",$d=new we.BufferGeometry;$d.setAttribute("position",new we.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));var P4=new we.Camera,Qo=(e,t={},a={})=>new we.ShaderMaterial({vertexShader:L4,fragmentShader:e,uniforms:t,defines:a,depthTest:!1,depthWrite:!1,blending:we.NoBlending}),Ae=e=>({value:e}),sn=class{constructor(t){this.r=t,this.quad=new we.Mesh($d),this.quad.frustumCulled=!1,this.scene=new we.Scene,this.scene.add(this.quad),this.user={saturation:1,warmth:0,vignette:0,exposure:1,contrast:1,bloom:1,blur:0,tint:[1,1,1],fade:0},this.userFrom=null,this.shake=[0,0],this.dof=1,this.ao=!1,this.samples=4,this.rts=null,this._mats()}_mats(){let t=u0();this.mDown=Qo(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float thr;
      vec3 S(vec2 u){ vec3 c=texture2D(t,u).rgb; bvec3 n=isnan(c); return n.x||n.y||n.z?vec3(0.):clamp(c,0.,12.); }   // 一个坏点不许传成一片光
      void main(){ vec3 a=S(vUv)*4.;
        a+=S(vUv+px*vec2(1,1))+S(vUv+px*vec2(-1,1))+S(vUv+px*vec2(1,-1))+S(vUv+px*vec2(-1,-1));
        a/=8.; a=min(a,vec3(12.));
        if(thr>=0.){ float l=max(a.r,max(a.g,a.b)); a*=smoothstep(thr*.75,thr*1.6,l); }
        gl_FragColor=vec4(a,1.); }`,{t:Ae(null),px:Ae(new we.Vector2),thr:Ae(-1)}),this.mUp=Qo(`varying vec2 vUv; uniform sampler2D t,b; uniform vec2 px; uniform float k;
      void main(){ vec3 a=texture2D(t,vUv+px*vec2(-2,0)).rgb+texture2D(t,vUv+px*vec2(2,0)).rgb+texture2D(t,vUv+px*vec2(0,2)).rgb+texture2D(t,vUv+px*vec2(0,-2)).rgb;
        a+=2.*(texture2D(t,vUv+px*vec2(-1,1)).rgb+texture2D(t,vUv+px*vec2(1,1)).rgb+texture2D(t,vUv+px*vec2(1,-1)).rgb+texture2D(t,vUv+px*vec2(-1,-1)).rgb);
        gl_FragColor=vec4(texture2D(b,vUv).rgb+a/12.*k,1.); }`,{t:Ae(null),b:Ae(null),px:Ae(new we.Vector2),k:Ae(1)}),this.mBlur=Qo(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; 
      void main(){ vec3 s=texture2D(t,vUv).rgb; float w=1.;
        for(int i=0;i<14;i++){ float a=float(i)*2.39996, r=sqrt((float(i)+.6)/14.)*3.6; vec3 c=min(texture2D(t,vUv+vec2(cos(a),sin(a))*r*px).rgb,vec3(6.)); float k=1.+dot(c,vec3(.25)); s+=c*k; w+=k; }
        gl_FragColor=vec4(s/w,1.); }`,{t:Ae(null),px:Ae(new we.Vector2)}),this.mAO=Qo(`varying vec2 vUv; uniform sampler2D tD; uniform vec4 pr; uniform vec2 nf, px; uniform float rad;
      float dz(vec2 u){ float d=texture2D(tD,u).x; return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      vec3 vp(vec2 u){ float z=dz(u); return vec3((u*2.-1.)*pr.xy*z,-z); }
      void main(){ vec3 p=vp(vUv); if(-p.z>75.){ gl_FragColor=vec4(1.); return; }
        vec3 r1=vp(vUv+vec2(px.x,0.))-p, r2=p-vp(vUv-vec2(px.x,0.)), u1=vp(vUv+vec2(0.,px.y))-p, u2=p-vp(vUv-vec2(0.,px.y));
        vec3 n=normalize(cross(abs(r1.z)<abs(r2.z)?r1:r2, abs(u1.z)<abs(u2.z)?u1:u2));
        float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831, o=0.;
        float R=rad/(-p.z)/pr.y*.5;
        for(int i=0;i<12;i++){ float a=ph+float(i)*2.39996, r=sqrt((float(i)+.5)/12.)*R; vec2 q=vUv+vec2(cos(a)*pr.y/pr.x,sin(a))*r;
          vec3 d=vp(q)-p; float l2=dot(d,d); o+=max(0.,dot(d,n)-.03-.0016*-p.z)/(l2+.06)*max(0.,1.-l2/(rad*rad)); }
        gl_FragColor=vec4(pow(clamp(1.-o*rad*.26,0.,1.),1.3)); }`,{tD:Ae(null),pr:Ae(new we.Vector4),nf:Ae(new we.Vector2),px:Ae(new we.Vector2),rad:Ae(.9)}),this.mAOb=Qo("varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ float s=0.; for(int y=-1;y<3;y++)for(int x=-1;x<3;x++) s+=texture2D(t,vUv+(vec2(x,y)-.5)*px).r; gl_FragColor=vec4(s/16.); }",{t:Ae(null),px:Ae(new we.Vector2)}),this.mOut=Qo(Rt+`
      varying vec2 vUv;
      uniform sampler2D tC,tD,tBl,tB,tA,tN; uniform vec2 px,nf,shake; uniform vec4 g1,g2,g3; uniform vec3 shT,hiT,ink,paperC,accent,tint;
      uniform float focus,dofK,fade,blurK,aspect;
      float dz(vec2 u){ float d=texture2D(tD,u).x; return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;
        return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
      float luma(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
      vec3 fetch(vec2 u){
        vec3 c=texture2D(tC,u).rgb; bvec3 cn=isnan(c); if(cn.x||cn.y||cn.z){ c=texture2D(tC,u+px*2.).rgb; cn=isnan(c); if(cn.x||cn.y||cn.z) c=vec3(0.); }
        #ifdef FXAA
        // 低画质没有 MSAA：便宜的边缘柔化
        vec3 a=texture2D(tC,u+px*vec2(.75,.25)).rgb,b=texture2D(tC,u+px*vec2(-.25,.75)).rgb,d=texture2D(tC,u+px*vec2(-.75,-.25)).rgb,e=texture2D(tC,u+px*vec2(.25,-.75)).rgb;
        vec3 m=(a+b+d+e)*.25; float hi=max(max(luma(a),luma(b)),max(luma(d),luma(e))),lo=min(min(luma(a),luma(b)),min(luma(d),luma(e)));
        c=mix(c,m,smoothstep(.12,.4,(hi-lo)/(hi+.05)));
        #endif
        return c; }
      void main(){
        vec2 uv=vUv+shake; vec3 c=fetch(uv);
        #ifdef AO
        float ao=texture2D(tA,uv).r; c*=mix(vec3(.30,.27,.38),vec3(1.),ao);
        #endif
        #ifdef DOF
        float z=dz(uv);
        // 轻移轴：主角所在深度带清晰，近处和远处才虚；人和字永远在清晰带
        float coc=smoothstep(focus+12.,focus+240.,z)*.40 + smoothstep(focus*.80,focus*.52,z)*.8;
        coc=clamp(coc*dofK+blurK,0.,1.)*(1.-ePaper*.85); c=mix(c,texture2D(tBl,uv).rgb,coc);
        #else
        if(blurK>0.) c=mix(c,texture2D(tBl,uv).rgb,blurK);
        #endif
        c+=texture2D(tB,uv).rgb*g2.x;
        c*=g1.x*tint;
        c=max(c,0.);
        vec3 t1=aces(c*.92), t2=1.-exp(-c*1.22); // 混一点保色相的曲线，花和招牌不会发灰
        c=mix(t1,t2,.35);
        c=pow(c,vec3(1./2.2));
        // 分离色调：暗部偏冷、亮部偏暖
        float L=luma(c);
        c=mix(c,c*shT*1.9,g2.y*(1.-smoothstep(0.,.55,L))); c=mix(c,c*hiT*1.06,g2.y*smoothstep(.45,1.,L));
        c.r*=1.+g1.w; c.b*=1.-g1.w;
        c=mix(vec3(luma(c)),c,g1.y);
        c=mix(vec3(.5),c,g1.z); 
        vec2 q=(vUv-.5)*vec2(mix(1.,aspect,.35),1.); 
        #ifdef PAPER
        if(ePaper>.001){
          vec2 fp=gl_FragCoord.xy/g3.x; vec4 nz=texture2D(tN,fp/vec2(340.)), n2=texture2D(tN,fp/vec2(97.)+nz.r*.1);
          // 墨线：深度突变 + 明度突变，线宽有刀味
          float w=(.9+nz.b*1.0)*max(1.,g3.x*.85); vec2 e=px*w; float d0=dz(uv);
          float ed=abs(dz(uv+vec2(e.x,0.))+dz(uv-vec2(e.x,0.))-2.*d0)+abs(dz(uv+vec2(0.,e.y))+dz(uv-vec2(0.,e.y))-2.*d0);
          float line=smoothstep(.012,.05,ed/d0*(1.-smoothstep(60.,160.,d0)));
          float le=length(vec2(luma(texture2D(tC,uv+vec2(e.x,0.)).rgb)-luma(texture2D(tC,uv-vec2(e.x,0.)).rgb),luma(texture2D(tC,uv+vec2(0.,e.y)).rgb)-luma(texture2D(tC,uv-vec2(0.,e.y)).rgb)));
          line=max(line,smoothstep(.16,.5,le)*.7); line*=.72+.4*n2.b; if(uEnv[19].z>.001) line*=smoothstep(.03,.2,length(texture2D(tC,uv).rgb-eFogCol)); // 浓雾里不许露出轮廓线
          // 刀痕排线分四阶
          float carve=sin((fp.y+fp.x*.18+nz.r*24.)*1.45)*.5+.5; float lc=luma(c); float tn=lc+(carve-.5)*.075+(n2.b-.5)*.08;
          vec3 mono=mix(ink,accent,smoothstep(.13,.19,tn)); mono=mix(mono,mix(accent,paperC,.58),smoothstep(.36,.42,tn)); mono=mix(mono,paperC,smoothstep(.60,.66,tn));
          float mx=max(c.r,max(c.g,c.b)), sat=(mx-min(c.r,min(c.g,c.b)))/(mx+.02);
          vec3 col=floor(c*5.+.5+(carve-.5)*.35)/5.; col=mix(col,col*paperC,.6);
          float warm=smoothstep(-.02,.10,c.r-c.g), keep=smoothstep(.2,.55,sat)*mix(.22,1.,warm); col=mix(col,mono,.25*(1.-warm)); float act=1.-smoothstep(.05,.3,abs(texture2D(tC,uv).a-.5)); if(uEnv[19].z>.001) act*=smoothstep(.02,.14,length(texture2D(tC,uv).rgb-eFogCol)); col=mix(col,pow(c,vec3(.85)),act*.75); vec3 p=mix(mono,col,clamp(.12+keep*.8+act,0.,1.));
          p=mix(p,ink,line*.88);
          p*=.93+.1*texture2D(tN,fp/vec2(520.,190.)).b; p*=.97+.05*n2.a; // 纸纤维
          float ed2=max(abs(vUv.x-.5),abs(vUv.y-.5))*2.+(nz.r-.5)*.09; p=mix(p,paperC*.94,smoothstep(.955,1.0,ed2)*.55);
          c=mix(c,p,ePaper);
        }
        #endif
        c*=1.-g2.z*smoothstep(.12,.62,dot(q,q))*1.6;
        float gr=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(eTime)*97.,vec2(.06711056,.00583715)))); c+=(gr-.5)*g2.w;
        c=mix(c,vec3(0.),fade);
        gl_FragColor=vec4(clamp(c,0.,1.),1.);
      }`,{tC:Ae(null),tD:Ae(null),tBl:Ae(null),tB:Ae(null),tA:Ae(null),tN:Ae(t),px:Ae(new we.Vector2),nf:Ae(new we.Vector2),shake:Ae(new we.Vector2),g1:Ae(new we.Vector4),g2:Ae(new we.Vector4),g3:Ae(new we.Vector4),shT:Ae(new we.Vector3),hiT:Ae(new we.Vector3),ink:Ae(new we.Vector3),paperC:Ae(new we.Vector3),accent:Ae(new we.Vector3),tint:Ae(new we.Vector3(1,1,1)),focus:Ae(17),dofK:Ae(1),fade:Ae(0),blurK:Ae(0),aspect:Ae(1.7),uEnv:Ae(se)})}configure({samples:t=4,ao:a=!1,dof:o=!0,bloomLevels:s=4}){this.samples=t,this.ao=a,this.dofOn=o,this.levels=s;let n={};a&&(n.AO=""),o&&(n.DOF=""),t||(n.FXAA=""),this.mOut.defines.PAPER!==void 0&&(n.PAPER=""),this.mOut.defines=n,this.mOut.needsUpdate=!0,this.w&&this.setSize(this.w,this.h,!0)}setSize(t,a,o){if(t=Math.max(2,t|0),a=Math.max(2,a|0),!o&&this.w===t&&this.h===a)return;this.dispose(),this.w=t,this.h=a;let s={type:we.HalfFloatType,depthBuffer:!1,minFilter:we.LinearFilter,magFilter:we.LinearFilter},n=new we.WebGLRenderTarget(t,a,{...s,depthBuffer:!0,samples:this.samples});n.depthTexture=new we.DepthTexture(t,a,we.UnsignedIntType);let i=r=>new we.WebGLRenderTarget(Math.max(2,t/r|0),Math.max(2,a/r|0),s);this.rts={main:n,half:i(2),blur:i(2),down:[],up:[]};for(let r=0;r<this.levels;r++)this.rts.down.push(i(4<<r)),r<this.levels-1&&this.rts.up.push(i(4<<r));if(this.ao){let r={depthBuffer:!1};this.rts.ao=new we.WebGLRenderTarget(t/2|0,a/2|0,r),this.rts.ao2=new we.WebGLRenderTarget(t/2|0,a/2|0,r)}}dispose(){if(!this.rts)return;let{main:t,down:a,up:o,...s}=this.rts;t.depthTexture.dispose(),t.dispose(),[...a,...o,...Object.values(s)].forEach(n=>n.dispose()),this.rts=null}pass(t,a){this.nPass++,this.quad.material=t,this.r.setRenderTarget(a),this.r.render(this.scene,P4)}setGrade(t,a=0){let o={...this.user,...t};a<=0?(this.user=o,this.tw=null):this.tw={from:{...this.user},to:o,t:0,sec:a}}update(t){let a=this.tw;if(!a)return;a.t=Math.min(1,a.t+t/a.sec);let o=a.t*a.t*(3-2*a.t);for(let s in a.to){let n=a.from[s],i=a.to[s];this.user[s]=Array.isArray(i)?i.map((r,l)=>n[l]+(r-n[l])*o):n+(i-n)*o}a.t>=1&&(this.tw=null)}render(t,a,o,s,n=null){let i=this.rts,r=this.r,l=this.mOut.uniforms,c=this.user,h=o.paper>.001;if(this.nPass=0,h!==(this.mOut.defines.PAPER!==void 0)&&(h?this.mOut.defines.PAPER="":delete this.mOut.defines.PAPER,this.mOut.needsUpdate=!0),r.setRenderTarget(i.main),r.clear(),r.render(t,a),this.ao){let g=this.mAO.uniforms;g.tD.value=i.main.depthTexture,g.nf.value.set(a.near,a.far),g.px.value.set(1/this.w,1/this.h);let b=Math.tan(a.fov*Math.PI/360);g.pr.value.set(b*a.aspect,b,0,0),this.pass(this.mAO,i.ao),this.mAOb.uniforms.t.value=i.ao.texture,this.mAOb.uniforms.px.value.set(1/i.ao.width,1/i.ao.height),this.pass(this.mAOb,i.ao2),l.tA.value=i.ao2.texture}let f=this.mDown.uniforms,d=(g,b,x)=>{f.t.value=g.texture,f.px.value.set(1/g.width,1/g.height),f.thr.value=x,this.pass(this.mDown,b)};d(i.main,i.half,-1),(this.dofOn||c.blur>0)&&(this.mBlur.uniforms.t.value=i.half.texture,this.mBlur.uniforms.px.value.set(this.h/this.w/540,1/540),this.pass(this.mBlur,i.blur)),d(i.half,i.down[0],o.bloomThr);for(let g=1;g<this.levels;g++)d(i.down[g-1],i.down[g],-1);let p=i.down[this.levels-1],u=this.mUp.uniforms;for(let g=this.levels-2;g>=0;g--)u.t.value=p.texture,u.b.value=i.down[g].texture,u.px.value.set(1/p.width,1/p.height),u.k.value=.9,this.pass(this.mUp,i.up[g]),p=i.up[g];l.tC.value=i.main.texture,l.tD.value=i.main.depthTexture,l.tBl.value=i.blur.texture,l.tB.value=p.texture,l.px.value.set(1/this.w,1/this.h),l.nf.value.set(a.near,a.far),l.shake.value.set(this.shake[0]/this.w,this.shake[1]/this.h),l.g1.value.set(o.exposure*c.exposure,o.saturation*c.saturation,o.contrast*c.contrast,o.warmth+c.warmth),l.g2.value.set(o.bloom*c.bloom*.42,o.split,o.vignette+c.vignette,.014);let m=(g,b)=>{let x=v=>v<=.0031308?v*12.92:1.055*v**.4166666666666667-.055;g.value.set(x(b[0]),x(b[1]),x(b[2]))};m(l.shT,o.shTint),m(l.hiT,o.hiTint),m(l.ink,o.ink),m(l.paperC,o.paperCol),m(l.accent,o.accent),l.g3.value.set(this.pr||1,0,0,0),l.tint.value.set(...c.tint),l.focus.value=s,l.dofK.value=this.dof,l.fade.value=c.fade,l.blurK.value=c.blur,l.aspect.value=this.w/this.h,this.pass(this.mOut,n),r.setRenderTarget(null)}};var v1={};X(v1,{CamRig:()=>nn});import*as Zo from"three";var Wd=e=>e<0?0:e>1?1:e*e*e*(e*(e*6-15)+10),nn=class{constructor(t){this.eng=t,this.camera=new Zo.PerspectiveCamera(30,16/9,1.5,2400),this.camera.rotation.order="YXZ",this.base={dist:17,pitch:38,fov:30,horizon:.235,bendLen:8,lift:3,wide:8},this.target=null,this.pos=new Zo.Vector3,this.vel=new Zo.Vector3,this.cur={x:0,y:0,z:0,dist:17,pitch:38,horizon:.2},this.k=0,this.foc=null,this.tw=null,this.pull=0,this.pullTw=null,this.bounds=null,this.shakeT=0,this.shakePx=0,this.shakeOn=!0,this.focusDist=17}follow(t,a=!1){return this.target=t,(a||!this._init)&&(this._init=!0,this.snap()),this}snap(){if(this.target&&(this._want(this.pos),this.vel.set(0,0,0),!this.tw)){let t=this.base;Object.assign(this.cur,this.foc||{x:this.pos.x,y:this.pos.y,z:this.pos.z,dist:t.dist,pitch:t.pitch,horizon:t.horizon})}}setBounds(t){this.bounds=t}config(t={}){let a=t.vista;this.base={dist:t.dist??17,pitch:t.pitch??38,fov:t.fov??30,horizon:a===!1||a===0?0:t.horizon??.235,bendLen:t.bendLen??8,lift:t.lift??3,wide:t.wide??8,at:t.at},this.k=0,this.foc=null,this.tw=null,this.pull=0,this.pullTw=null}_want(t){let a=this.target.position||this.target;t.set(a.x,a.y,a.z);let o=this.bounds;return o&&(t.x=o.x0<o.x1?We(t.x,o.x0,o.x1):(o.x0+o.x1)/2,t.z=o.z0<o.z1?We(t.z,o.z0,o.z1):(o.z0+o.z1)/2),t}focus(t,{dist:a,time:o=1,pitch:s,horizon:n}={}){(t?.isObject3D||t?.position)&&(t=t.position);let i=t.y??this.eng.nav?.heightAt(t.x,t.z)??0,r={x:t.x,y:i,z:t.z,dist:a??this.base.dist,pitch:s??this.base.pitch,horizon:n??this.base.horizon};return this.tw={from:{...this.cur},to:r,t:0,dur:Math.max(.001,o),end:"focus"},new Promise(l=>{this.tw.done=l})}release(t=1){return!this.foc&&!this.tw&&!this.pull?Promise.resolve():(this.pull&&this.pullBack(0,t),this.tw={from:{...this.cur},to:null,t:0,dur:Math.max(.001,t),end:"follow"},new Promise(a=>{this.tw.done=a}))}pullBack(t,a=3){return this.pullTw={from:this.pull,to:t,t:0,dur:Math.max(.001,a)},new Promise(o=>{this.pullTw.done=o})}shake(t=3,a=120){this.shakeOn&&(this.shakePx=Math.min(3,t),this.shakeT=this.shakeDur=Math.min(120,a)/1e3)}update(t){let a=this.cur,o=this.base;if(this.target){let i=this._want(this._w??=new Zo.Vector3);for(let r of["x","y","z"]){let l=r==="y"?.35:.16,c=2/l,h=c*t,f=1/(1+h+.48*h*h+.235*h*h*h),d=this.pos[r]-i[r],p=(this.vel[r]+c*d)*t;this.vel[r]=(this.vel[r]-c*p)*f,this.pos[r]=i[r]+(d+p)*f}}let s={x:this.pos.x,y:this.pos.y,z:this.pos.z,dist:o.dist,pitch:o.pitch,horizon:o.horizon},n=this.foc||s;if(this.tw){let i=this.tw;i.t=Math.min(1,i.t+t/i.dur);let r=Wd(i.t),l=i.to||s;n={};for(let c in l)n[c]=Ze(i.from[c],l[c],r);i.t>=1&&(this.foc=i.end==="focus"?i.to:null,this.tw=null,i.done?.())}if(Object.assign(a,n),this.pullTw){let i=this.pullTw;i.t=Math.min(1,i.t+t/i.dur),this.pull=Ze(i.from,i.to,Wd(i.t)),i.t>=1&&(this.pullTw=null,i.done?.())}this._apply(t)}_apply(t){let a=this.cur,o=this.pull,s=this.camera,n=s.aspect,i=Math.PI/180,r=a.dist*(1+o*.75),l=a.pitch*(1-o*.42),c=a.horizon>0?a.horizon+o*.2:0,h=this.base.fov,f=We((1.45-n)/.95,0,1);h=Ze(h,h+17,f);let d=Math.tan(h*i/2),p=Ze(0,this.base.wide||8,f),u=d*n;r=Math.min(r*1.42,Math.max(r*(1+.1*f),p/(2*u)*(r/this.base.dist))),this.fogScale=1+(r-17)/17*.8,s.fov!==h&&(s.fov=h,s.updateProjectionMatrix());let m=(c>0?l-7*(1-o):l)*i,g=this.base.at&&c<=0?this.base.at:c>0?Ze(.625,.71,o):.53,b=a.x,x=a.y+.8,v=a.z;s.position.set(b,x+Math.sin(m)*r,v+Math.cos(m)*r);let w=m-Math.atan(d*(2*g-1));s.rotation.set(-w,0,0),s.updateMatrixWorld(),this.focusDist=r;let y=0;if(c>0&&(y=Math.max(0,w-Math.atan(d*(1-2*c)))),y>.01){let M=r/17,T=this.base.lift*M,z=s.position.y-a.y,q=this.base.bendLen*M,E=We((z-T)/Math.tan(y)-Math.cos(m)*r,1.5*M,15*M);se[0]=a.z-Math.max(.6,E-q/2),se[1]=q/y}se[2]=y>.01?y:0,se[4]=a.y;let k=this.eng.post.shake;if(this.shakeT>0){this.shakeT-=t;let M=this.shakePx*Math.max(0,this.shakeT/this.shakeDur)*this.eng.pixelRatio;k[0]=Math.sin(this.shakeT*190)*M,k[1]=Math.cos(this.shakeT*150)*M*.6}else k[0]=k[1]=0}};var w1={};X(w1,{Nav:()=>ln,overlap:()=>cn});var bt=.28,rn=.19,M0=.3,Yo=4,ln=class{constructor(t){this.eng=t,this._soft=0,this.reset([40,40])}reset(t=[40,40],a=[0,0]){this.size=t,this.x0=a[0]-t[0]/2,this.z0=a[1]-t[1]/2,this.x1=this.x0+t[0],this.z1=this.z0+t[1],this.base=()=>0,this.mask=null,this.waterLevel=-1/0,this.wade=.18,this.platforms=[],this.static=new Set,this.dyn=new Set,this.surf=null,this.hash=new Map,this.dirty=!0}heightAt(t,a){let o=this.base(t,a),s=o;for(let n of this.platforms){let i=y1(n,t,a);i!==null&&i>s&&(s=i)}return s}platformAt(t,a){let o=null,s=-1e9;for(let n of this.platforms){let i=y1(n,t,a);i!==null&&i>s&&(s=i,o=n)}return o}addPlatform(t){let a={rot:0,surface:"wood",...t};return a.c=Math.cos(a.rot),a.s=Math.sin(a.rot),this.platforms.push(a),this.dirty=!0,()=>{let o=this.platforms.indexOf(a);o>=0&&(this.platforms.splice(o,1),this.dirty=!0)}}surfaceAt(t,a){let o=this.platformAt(t,a);return o&&y1(o,t,a)>=this.base(t,a)?o.surface:this.surf?.(t,a)||"dirt"}addCollider(t){let a={...t,rot:t.rot||0};return a.type==="box"?(a.c=Math.cos(a.rot),a.s=Math.sin(a.rot),a.br=Math.hypot(a.w,a.d)/2):a.br=a.r,this.static.add(a),this._link(a,!0),this.dirty=!0,()=>{this.static.delete(a)&&(this._link(a,!1),this.dirty=!0)}}addDynamic(t){return this.dyn.add(t),()=>this.dyn.delete(t)}_link(t,a){let o=t.br+1;for(let s=Math.floor((t.x-o)/Yo);s<=Math.floor((t.x+o)/Yo);s++)for(let n=Math.floor((t.z-o)/Yo);n<=Math.floor((t.z+o)/Yo);n++){let i=s*7919+n,r=this.hash.get(i);a?(r||this.hash.set(i,r=new Set),r.add(t)):r?.delete(t)}}_near(t,a){return this.hash.get(Math.floor(t/Yo)*7919+Math.floor(a/Yo))}_push(t,a,o){let s=!1,n=this._near(t.x,t.z);if(n)for(let i of n)Nd(i,t,a)&&(s=!0,i.type==="circle"&&(this._round=i));for(let i of this.dyn)i!==o&&i.on!==!1&&Nd({type:"circle",x:i.x,z:i.z,r:i.r-this._soft},t,a)&&(s=!0,this._round={x:i.x,z:i.z,br:i.r});return s}_ground(t,a){return t<this.x0+bt||t>this.x1-bt||a<this.z0+bt||a>this.z1-bt?!1:this.platforms.length&&this.platformAt(t,a)?!0:this.mask&&!this.mask(t,a)?!1:this.base(t,a)>this.waterLevel-this.wade}walkable(t,a,o=bt){if(!this._ground(t,a))return!1;let s=this._near(t,a);if(s){for(let n of s)if(cn(n,t,a,o-.02))return!1}return!0}move(t,a,o,s=bt,n){let i=t.x,r=t.z,l=Math.hypot(a,o);if(l<1e-6)return 0;let c=Math.ceil(l/.12);for(let h=0;h<c;h++){let f=this.heightAt(t.x,t.z);if(this._try(t,a/c,o/c,s,n,f))continue;let d=!1;for(let p of[.3,-.3,.65,-.65,1,-1,1.3,-1.3]){let u=Math.cos(p),m=Math.cos(p),g=Math.sin(p);if(this._try(t,(a*m-o*g)*u/c,(a*g+o*m)*u/c,s,n,f)){d=!0;break}}if(!d)break}return Math.hypot(t.x-i,t.z-r)}glide(t,a,o,s=bt,n){let i=t.x,r=t.z,l=Math.hypot(a,o);if(l<1e-6)return 0;let c=a/l,h=o/l,f=Math.ceil(l/.1),d=l/f;this._soft=.06,this._gt>0?this._gt-=l:this._gs=0;let p=s;for(let u=0;u<f;u++){this._sq&&!this._over(t.x,t.z,p-.02,n)&&(this._sq=0),s=this._sq||p;let m=this.heightAt(t.x,t.z),g={x:t.x+c*d,z:t.z+h*d};this._round=null;let b=!1;for(let T=0;T<5&&this._push(g,s,n);T++)b=!0;let x=this._stand(g,m)&&!(b&&this._over(g.x,g.z,s-.02,n)),v=g.x-t.x,w=g.z-t.z,y=(v*c+w*h)/d;if(x&&(!b||y>.97)){t.x=g.x,t.z=g.z;continue}let k=this._round;if(k&&k.br<1.3){let T=t.x-k.x,z=t.z-k.z,q=Math.hypot(T,z)||1,E=c*z-h*T,C=this._gs||(E>0?1:-1);if(this._side(t,z/q*C,-T/q*C,d*.96,s,n,m)){this._gs=C,this._gt=.5;continue}if(this._side(t,-z/q*C,T/q*C,d*.96,s,n,m)){this._gs=-C,this._gt=.5;continue}}if(x&&y>.1){let T=Math.hypot(v,w),z=d*Math.min(1,T/d*1.35);t.x=g.x,t.z=g.z,z>T+1e-4&&this._side(t,v/T,w/T,z-T,s,n,m);continue}let M=!1;for(let T of[.12,.24,.36,.48,.6]){for(let z of this._gs<0?[-1,1]:[1,-1]){let q=-h*z,E=c*z;if(this._gap(t,q,E,T,c,h,s,n)&&this._side(t,q,E,Math.min(d*.96,T),s,n,m)){this._gs=z,this._gt=.4,M=!0;break}}if(M)break}if(!M){if(b&&s>rn){for(let T of[0,.1,.2,.3,.4]){for(let z of[1,-1]){let q=-h*z,E=c*z;if(!this._gap(t,q,E,T,c,h,rn,n))continue;if(T?this._side(t,q,E,Math.min(d*.96,T),rn,n,m):this._side(t,c,h,d*.8,rn,n,m)){this._sq=rn,M=!0;break}}if(M)break}if(M)continue}if(!b)for(let T of[.3,-.3,.65,-.65,1,-1,1.25,-1.25]){let z=Math.cos(T),q=Math.sin(T);if(this._side(t,c*z-h*q,c*q+h*z,d*Math.max(z,.7),s,n,m)){M=!0;break}}if(!M)break}}return this._soft=0,Math.hypot(t.x-i,t.z-r)}_stand(t,a){return t.x>=this.x0+bt&&t.x<=this.x1-bt&&t.z>=this.z0+bt&&t.z<=this.z1-bt&&this._ground(t.x,t.z)&&Math.abs(this.heightAt(t.x,t.z)-a)<=.42}_over(t,a,o,s){let n=this._near(t,a);if(n){for(let i of n)if(cn(i,t,a,o))return!0}for(let i of this.dyn)if(i!==s&&i.on!==!1&&Math.hypot(i.x-t,i.z-a)<i.r-this._soft+o)return!0;return!1}_side(t,a,o,s,n,i,r){let l={x:t.x+a*s,z:t.z+o*s};for(let c=0;c<4&&this._push(l,n,i);c++);return!this._stand(l,r)||this._over(l.x,l.z,n-.02,i)||(l.x-t.x)*a+(l.z-t.z)*o<s*.3?!1:(t.x=l.x,t.z=l.z,!0)}_gap(t,a,o,s,n,i,r,l){let c=(d,p)=>this._ground(d,p)&&!this._over(d,p,r-.02,l),h=this.heightAt(t.x,t.z),f=(d,p)=>{if(!c(d,p))return!1;let u=this.heightAt(d,p);return Math.abs(u-h)>.4?!1:(h=u,!0)};for(let d=.12;d<s+.01;d+=.12)if(!f(t.x+a*d,t.z+o*d))return!1;for(let d=.12;d<.7;d+=.12)if(!f(t.x+a*s+n*d,t.z+o*s+i*d))return!1;return!0}_try(t,a,o,s,n,i){let r={x:t.x+a,z:t.z+o};for(let l=0;l<4&&this._push(r,s,n);l++);return r.x=We(r.x,this.x0+bt,this.x1-bt),r.z=We(r.z,this.z0+bt,this.z1-bt),!this._ground(r.x,r.z)||Math.abs(this.heightAt(r.x,r.z)-i)>.42||(r.x-t.x)*a+(r.z-t.z)*o<1e-5*.1?!1:(t.x=r.x,t.z=r.z,!0)}_build(){if(!this.dirty)return;let t=this.gw=Math.ceil(this.size[0]/M0),a=this.gh=Math.ceil(this.size[1]/M0);this.grid=new Uint8Array(t*a),this.gy=new Float32Array(t*a);for(let o=0;o<a;o++)for(let s=0;s<t;s++){let n=this.x0+(s+.5)*M0,i=this.z0+(o+.5)*M0;this.walkable(n,i)&&(this.grid[o*t+s]=1,this.gy[o*t+s]=this.heightAt(n,i))}this.dirty=!1}_cell(t,a){return[We((t-this.x0)/M0|0,0,this.gw-1),We((a-this.z0)/M0|0,0,this.gh-1)]}_snap(t,a){let o=this.gw,s=this.gh;if(this.grid[a*o+t])return a*o+t;for(let n=1;n<40;n++){let i=-1,r=1e9;for(let l=-n;l<=n;l++)for(let c=-n;c<=n;c++){if(Math.max(Math.abs(c),Math.abs(l))!==n)continue;let h=t+c,f=a+l;if(h<0||f<0||h>=o||f>=s||!this.grid[f*o+h])continue;let d=c*c+l*l;d<r&&(r=d,i=f*o+h)}if(i>=0)return i}return-1}nearest(t,a){if(this.walkable(t,a,bt-.06))return{x:t,z:a};this._build();let o=this._snap(...this._cell(t,a));return o<0?null:{x:this.x0+(o%this.gw+.5)*M0,z:this.z0+((o/this.gw|0)+.5)*M0}}los(t,a){let o=Math.hypot(a.x-t.x,a.z-t.z),s=Math.ceil(o/.14),n=this.heightAt(t.x,t.z);for(let i=1;i<=s;i++){let r=t.x+(a.x-t.x)*i/s,l=t.z+(a.z-t.z)*i/s;if(!this.walkable(r,l,bt+.04))return!1;let c=this.heightAt(r,l);if(Math.abs(c-n)>.4)return!1;n=c;for(let h of this.dyn)if(h.on!==!1&&!h.self&&h!==t&&Math.hypot(h.x-r,h.z-l)<h.r+bt)return!1}return!0}path(t,a){if(this._build(),this.walkable(a.x,a.z)&&this.los(t,a))return[{x:a.x,z:a.z}];let o=this.gw,s=this.gh,n=this._snap(...this._cell(t.x,t.z)),i=this._snap(...this._cell(a.x,a.z));if(n<0||i<0)return null;let r=o*s,l=new Float32Array(r).fill(1e9),c=new Int32Array(r).fill(-1),h=new Uint8Array(r),f=i%o,d=i/o|0,p=new Set;for(let z of this.dyn)if(z.on!==!1&&!z.self&&z!==t){let[q,E]=this._cell(z.x,z.z),C=Math.ceil((z.r+bt)/M0);for(let R=-C;R<=C;R++)for(let P=-C;P<=C;P++)Math.hypot(P,R)*M0<z.r+bt&&p.add((E+R)*o+q+P)}p.delete(n),p.delete(i);let u=z=>{let q=Math.abs(z%o-f),E=Math.abs((z/o|0)-d);return Math.max(q,E)+.414*Math.min(q,E)},m=[],g=new Float32Array(r),b=z=>{let q=m.push(z)-1;for(;q;){let E=q-1>>1;if(g[m[E]]<=g[z])break;m[q]=m[E],q=E}m[q]=z},x=()=>{let z=m[0],q=m.pop(),E=m.length;if(E){let C=0;for(;;){let R=2*C+1;if(R>=E||(R+1<E&&g[m[R+1]]<g[m[R]]&&R++,g[m[R]]>=g[q]))break;m[C]=m[R],C=R}m[C]=q}return z};l[n]=0,g[n]=u(n),b(n);let v=n,w=u(n);for(;m.length;){let z=x();if(h[z])continue;if(h[z]=1,z===i){v=i;break}let q=u(z);q<w&&(w=q,v=z);let E=z%o,C=z/o|0;for(let R=-1;R<2;R++)for(let P=-1;P<2;P++){if(!P&&!R)continue;let L=E+P,H=C+R;if(L<0||H<0||L>=o||H>=s)continue;let N=H*o+L;if(h[N]||!this.grid[N]||p.has(N)||Math.abs(this.gy[N]-this.gy[z])>.4||P&&R&&(!this.grid[C*o+L]||!this.grid[H*o+E]))continue;let j=l[z]+(P&&R?1.414:1);j<l[N]&&(l[N]=j,c[N]=z,g[N]=j+u(N),b(N))}}let y=[];for(let z=v;z>=0&&z!==n;z=c[z])y.push({x:this.x0+(z%o+.5)*M0,z:this.z0+((z/o|0)+.5)*M0});if(y.reverse(),!y.length)return null;v===i&&this.walkable(a.x,a.z)&&(y[y.length-1]={x:a.x,z:a.z});let k=[],M={x:t.x,z:t.z},T=0;for(;T<y.length;){let z=Math.min(y.length-1,T+60);for(;z>T&&!this.los(M,y[z]);)z--;k.push(y[z]),M=y[z],T=z+1}return k}};function y1(e,t,a){let o=t-e.x,s=a-e.z,n=o*e.c-s*e.s,i=o*e.s+s*e.c;return Math.abs(n)>e.w/2||Math.abs(i)>e.d/2?null:e.y2===void 0?e.y:e.y+(e.y2-e.y)*(i/e.d+.5)}function cn(e,t,a,o){let s=t-e.x,n=a-e.z;if(e.type==="circle")return s*s+n*n<(e.r+o)**2;let i=Math.abs(s*e.c-n*e.s)-e.w/2,r=Math.abs(s*e.s+n*e.c)-e.d/2;return i>o||r>o?!1:i<0||r<0?!0:i*i+r*r<o*o}function Nd(e,t,a){let o=t.x-e.x,s=t.z-e.z;if(e.type==="circle"){let g=Math.hypot(o,s),b=e.r+a;return g>=b?!1:g<1e-4?(t.x+=b,!0):(t.x=e.x+o/g*b,t.z=e.z+s/g*b,!0)}let n=o*e.c-s*e.s,i=o*e.s+s*e.c,r=e.w/2,l=e.d/2,c=We(n,-r,r),h=We(i,-l,l),f=n-c,d=i-h,p=Math.hypot(f,d);if(p>=a)return!1;let u,m;if(p>1e-5)u=c+f/p*a,m=h+d/p*a;else{let g=r-Math.abs(n),b=l-Math.abs(i);g<b?(u=Math.sign(n||1)*(r+a),m=i):(u=n,m=Math.sign(i||1)*(l+a))}return t.x=e.x+u*e.c+m*e.s,t.z=e.z-u*e.s+m*e.c,!0}var _1={};X(_1,{Input:()=>hn});var k1={};X(k1,{Emitter:()=>co});var co=class{constructor(){this._h=new Map}on(t,a){return this._h.has(t)||this._h.set(t,new Set),this._h.get(t).add(a),()=>this.off(t,a)}once(t,a){let o=this.on(t,s=>{o(),a(s)});return o}off(t,a){this._h.get(t)?.delete(a)}emit(t,a){let o=this._h.get(t);if(o)for(let s of[...o])try{s(a)}catch(n){console.error("[engine] 事件处理出错",t,n)}}};var sr=42,B4=e=>{let t=Math.PI/2,a=Math.round(e/t)*t,o=e-a,s=Math.abs(o)*180/Math.PI;return s>=20?e:a+Math.sign(o)*(s<8?s*.3:2.4+(s-8)*17.6/12)*Math.PI/180},hn=class extends co{constructor(t){super(),this.eng=t,this.enabled=!0,this.keys=new Set,this.stick={x:0,y:0,on:!1},this.canvas=t.canvas,this.pt=new Map,this._off=[];let a=(n,i,r,l)=>{n.addEventListener(i,r,l),this._off.push(()=>n.removeEventListener(i,r,l))},o=n=>{let i=n.target;return i&&(i.tagName==="INPUT"||i.tagName==="TEXTAREA"||i.isContentEditable)};a(window,"keydown",n=>{if(o(n)||n.ctrlKey||n.metaKey)return;let i=n.code;/^(Arrow|Space$)/.test(i)&&n.preventDefault(),!n.repeat&&(this.keys.add(i),i==="KeyE"||i==="Space"||i==="Enter"||i==="NumpadEnter"?this.emit("interact"):i==="Escape"||i==="KeyX"||i==="Backspace"?this.emit("cancel"):(i==="KeyM"||i==="Tab")&&(n.preventDefault(),this.emit("menu")),this.emit("key",i))}),a(window,"keyup",n=>this.keys.delete(n.code)),a(window,"blur",()=>{this.keys.clear(),this._endStick(),this.pt.clear(),this.hold=null});let s=this.canvas;s.style.touchAction="none",a(s,"contextmenu",n=>n.preventDefault()),a(s,"pointerdown",n=>this._down(n)),a(window,"pointermove",n=>this._move(n)),a(window,"pointerup",n=>this._up(n)),a(window,"pointercancel",n=>this._up(n,!0))}axis(){if(!this.enabled)return{x:0,z:0,run:!1};let t=this.keys,a=r=>t.has(r)?1:0,o=a("KeyD")+a("ArrowRight")-a("KeyA")-a("ArrowLeft"),s=a("KeyS")+a("ArrowDown")-a("KeyW")-a("ArrowUp");o=Math.sign(o),s=Math.sign(s);let n=(t.has("ShiftLeft")||t.has("ShiftRight"))===(this.eng.map?.id==="maze_fog"),i=Math.hypot(o,s);if(i>1&&(o/=i,s/=i),this.stick.on){o=this.stick.x,s=this.stick.y;let r=Math.hypot(o,s);n=this._runOn=r>(this._runOn?.45:.6)}return{x:o,z:s,run:n}}_xy(t){let a=this.canvas.getBoundingClientRect();return[t.clientX-a.left,t.clientY-a.top]}_down(t){if(t.button>0)return;let[a,o]=this._xy(t);this.pt.set(t.pointerId,{x:a,y:o,x0:a,y0:o,t:performance.now(),touch:t.pointerType!=="mouse",drag:!1}),t.pointerType==="mouse"&&(this._tap(a,o),this.hold={x:a,y:o,t:0})}_move(t){let a=this.pt.get(t.pointerId);if(!a)return;if([a.x,a.y]=this._xy(t),!a.touch){this.hold&&(this.hold.x=a.x,this.hold.y=a.y);return}let o=a.x-a.x0,s=a.y-a.y0,n=Math.hypot(o,s);if(!a.drag&&n>8&&!this.stick.on&&this.enabled&&(a.drag=!0,this.stick.on=!0,this._runOn=!1,this.stick.id=t.pointerId,this._showStick(a.x0,a.y0),this.emit("stick",!0)),a.drag){let i=Math.min(1,n/sr),r=i<.1?0:i,l=B4(Math.atan2(s,o));this.stick.x=Math.cos(l)*r,this.stick.y=Math.sin(l)*r,n>sr&&(a.x0=a.x-o/n*sr,a.y0=a.y-s/n*sr,this._showStick(a.x0,a.y0)),this.nub.style.transform=`translate(${o/(n||1)*i*34}px,${s/(n||1)*i*34}px)`}}_up(t,a){let o=this.pt.get(t.pointerId);if(o){if(this.pt.delete(t.pointerId),!o.touch){this.hold=null;return}o.drag?this._endStick():!a&&performance.now()-o.t<500&&this._tap(o.x,o.y)}}_tap(t,a){this.emit("tap",{x:t,y:a}),this.enabled&&this.eng._tapWorld(t,a)}update(t){let a=this.hold;!a||!this.enabled||(a.t+=t,a.t>.35&&(a.t=.23,this.eng._tapWorld(a.x,a.y,!0)))}_showStick(t,a){if(!this.pad){let o=this.pad=document.createElement("div"),s=this.nub=document.createElement("div");o.style.cssText="position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;pointer-events:none;z-index:5;opacity:0;transition:opacity .15s;background:radial-gradient(circle,rgba(243,236,220,.05) 40%,rgba(243,236,220,.2) 66%,rgba(28,26,26,.34) 69%,rgba(28,26,26,.06) 72%,transparent 73%)",s.style.cssText="position:absolute;left:36px;top:36px;width:40px;height:40px;border-radius:46% 54% 50% 50%;background:radial-gradient(circle at 40% 35%,#d9604d,#b03527 70%);box-shadow:0 0 0 3px rgba(243,236,220,.75),0 2px 6px rgba(0,0,0,.3)",o.appendChild(s),(this.canvas.parentElement||document.body).appendChild(o)}this.pad.style.left=this.canvas.offsetLeft+t+"px",this.pad.style.top=this.canvas.offsetTop+a+"px",this.pad.style.opacity=1}_endStick(){this.stick.on&&this.emit("stick",!1),this.stick.on=!1,this.stick.x=this.stick.y=0,this.pad&&(this.pad.style.opacity=0)}dispose(){this._off.forEach(t=>t()),this.pad?.remove()}};var q1={};X(q1,{Actor:()=>ra,Enemy:()=>un,FACE:()=>Ud,Followers:()=>dn,Player:()=>fn,faceAngle:()=>ho,markActor:()=>nr,offSeat:()=>ir,placeholderChar:()=>fo,seatFrame:()=>z1,toSeat:()=>Vd});import*as ke from"three";var Ud={s:0,e:Math.PI/2,n:Math.PI,w:-Math.PI/2,down:0,right:Math.PI/2,up:Math.PI,left:-Math.PI/2},ho=e=>e==null?0:typeof e=="number"?e:Ud[e]??0,M1=e=>(e=(e+Math.PI)%(Math.PI*2),e<0&&(e+=Math.PI*2),e-Math.PI);function fo(e="#3d5a80"){let t=new ke.Group,a=d=>new ke.MeshStandardMaterial({color:d,roughness:.8}),o=(d,p,u,m=0,g=0)=>{let b=new ke.Mesh(d,a(p));return b.position.set(g,u,m),b.castShadow=b.receiveShadow=!0,t.add(b),b},s=o(new ke.CapsuleGeometry(.21,.42,6,14),e,.62),n=o(new ke.SphereGeometry(.27,20,14),"#f0cfb0",1.22),i=o(new ke.SphereGeometry(.29,20,10,0,6.3,0,1.75),"#2a2320",1.26,-.03),r=o(new ke.CapsuleGeometry(.08,.2,4,8),"#2c3140",.2,0,-.1),l=o(new ke.CapsuleGeometry(.08,.2,4,8),"#2c3140",.2,0,.1);o(new ke.SphereGeometry(.03,8,8),"#1c1a1a",1.22,.25,-.09),o(new ke.SphereGeometry(.03,8,8),"#1c1a1a",1.22,.25,.09);let c="idle",h=Math.random()*5,f=1;return{obj:t,height:1.55,isPlaceholder:!0,play(d,p={}){return c=d,f=p.speed||1,Promise.resolve()},face(){},look(){},setTint(){},opacity(){},attach(){},update(d){h+=d*f;let p=c==="walk"?9:c==="run"?13:0,u=p?.16:0;r.position.z=Math.sin(h*p)*u,l.position.z=-Math.sin(h*p)*u;let m=p?Math.abs(Math.sin(h*p))*.045:Math.sin(h*2.2)*.012;s.position.y=.62+m,n.position.y=1.22+m*1.2,i.position.y=1.26+m*1.2}}}function nr(e){let t=0;return e.traverse(a=>{for(let o of[].concat(a.material||[]))t++,o.defines?.ENV_ACTOR===void 0&&(o.defines={...o.defines,ENV_ACTOR:""},o.needsUpdate=!0,o.transparent&&o.blending===ke.NormalBlending&&(o.blending=ke.CustomBlending,o.blendSrc=ke.SrcAlphaFactor,o.blendDst=ke.OneMinusSrcAlphaFactor,o.blendSrcAlpha=ke.ZeroFactor,o.blendDstAlpha=ke.OneFactor))}),t}var Gd=.44;function z1(e,t){let a=ho(t.face??"n"),o=[Math.sin(a),Math.cos(a)],s=[o[1],-o[0]],n=[],i=-(t.half??.85),r=-i;if(t.half===void 0)for(let m of e._near(t.x,t.z)||[]){let g=m.x-t.x,b=m.z-t.z;if(m.type==="circle"){if(Math.hypot(g,b)<m.r+.1&&m.r<.8){let k=g*s[0]+b*s[1];i=k-m.r,r=k+m.r,n.push(m)}continue}let x=-g*m.c+b*m.s,v=-g*m.s-b*m.c;if(Math.abs(x)>m.w/2+.1||Math.abs(v)>m.d/2+.1||Math.max(m.w,m.d)>3.2)continue;n.push(m);let w=g*s[0]+b*s[1],y=Math.abs(m.c*s[0]-m.s*s[1])*m.w/2+Math.abs(m.s*s[0]+m.c*s[1])*m.d/2;i=w-y,r=w+y}let l=(m,g)=>({x:t.x+o[0]*m+s[0]*g,z:t.z+o[1]*m+s[1]*g}),c=e.heightAt(t.x,t.z),h=m=>{if(Math.abs(e.heightAt(m.x,m.z)-c)>.5||!(e.platformAt(m.x,m.z)||e.base(m.x,m.z)>e.waterLevel-e.wade))return!1;for(let g of e._near(m.x,m.z)||[])if(!n.includes(g)&&cn(g,m.x,m.z,.2))return!1;return!0},f=(m,g)=>{let b=Math.ceil(Math.hypot(g.x-m.x,g.z-m.z)/.15)||1;for(let x=0;x<=b;x++)if(!h({x:m.x+(g.x-m.x)*x/b,z:m.z+(g.z-m.z)*x/b}))return!1;return!0},d=m=>[(m.x-t.x)*o[0]+(m.z-t.z)*o[1],(m.x-t.x)*s[0]+(m.z-t.z)*s[1]],p=[i-Gd,r+Gd].map(m=>({B:l(-.42,m),Q:l(.44,m),e:m})),u=l(.44,0);return{rel:d,ok:h,clear:f,front:u,sides:p.filter(m=>h(m.B)&&h(m.Q)&&f(m.B,m.Q)&&f(m.Q,u))}}var F0=e=>({...e,d:!0}),D4=(e,t,a)=>{let o=a.x-t.x,s=a.z-t.z,n=Math.max(0,Math.min(1,((e.x-t.x)*o+(e.z-t.z)*s)/(o*o+s*s||1)));return Math.hypot(e.x-t.x-o*n,e.z-t.z-s*n)};function Vd(e,t,a,o){let s=z1(e,a),n=F0({x:a.x,z:a.z}),[i]=s.rel(t);if(i>.3&&s.ok(s.front)&&(e.walkable(s.front.x,s.front.z)||Math.hypot(t.x-s.front.x,t.z-s.front.z)<1.2))return[s.front,F0(s.front),n];let r=null,l=1e9;for(let c of s.sides){let h=Math.hypot(t.x-c.B.x,t.z-c.B.z);e.walkable(c.B.x,c.B.z)||(h+=2);for(let f of e.dyn)f!==o&&f.on!==!1&&D4(f,c.Q,s.front)<.4&&(h+=4);h<l&&(l=h,r=c)}return r?[r.B,F0(r.B),F0(r.Q),F0(s.front),n]:[s.front,n]}function ir(e,t,a){let o=z1(e,t),s=e.walkable(o.front.x,o.front.z);if(s&&!(a&&o.rel(a)[0]<.1))return[F0(o.front)];let n=null,i=1e9;for(let r of o.sides){let l=(a?Math.hypot(a.x-r.B.x,a.z-r.B.z):0)+(e.walkable(r.B.x,r.B.z)?0:9);l<i&&(i=l,n=r)}return n?[F0(o.front),F0(n.Q),F0(n.B)]:s?[F0(o.front)]:[]}var Ra=new ke.Sphere,H4=new ke.Vector3,j4=new ke.Vector3,I4=(e,t,a,o,s)=>{let n=new Map,i=new ke.Matrix4,r=new ke.Matrix4,l=new ke.Vector3,c=new ke.Vector3,h=(f,d,p)=>{let u=f.attributes.position,m=f.index?.array,g=!u.isInterleavedBufferAttribute&&!u.normalized&&u.itemSize===3?u.array:null;l.set(t,a,o).applyMatrix4(i.copy(d).invert());let b=d.elements,x=s/Math.max(1e-6,Math.min(Math.hypot(b[0],b[1],b[2]),Math.hypot(b[4],b[5],b[6]),Math.hypot(b[8],b[9],b[10]))),v=[l.x-x,l.y-x,l.z-x],w=[l.x+x,l.y+x,l.z+x],y=g?(q,E)=>g[q*3+E]:(q,E)=>E?E>1?u.getZ(q):u.getY(q):u.getX(q),k=d.determinant()<0,M=Math.max(0,f.drawRange.start),T=Math.min(m?m.length:u.count,f.drawRange.start+f.drawRange.count),z=n.get(p);z||n.set(p,z=[]);for(let q=M;q+2<T;q+=3){let E=m?m[q]:q,C=m?m[q+1]:q+1,R=m?m[q+2]:q+2,P=!0;for(let L=0;L<3;L++){let H=y(E,L),N=y(C,L),j=y(R,L);if(H<v[L]&&N<v[L]&&j<v[L]||H>w[L]&&N>w[L]&&j>w[L]){P=!1;break}}if(P)for(let L of k?[E,R,C]:[E,C,R])c.set(y(L,0),y(L,1),y(L,2)).applyMatrix4(d),z.push(c.x,c.y,c.z)}};for(let f of e){let d=f.geometry,p=[].concat(f.material)[0].side;if(f.isInstancedMesh)for(let u=0;u<f.count;u++)f.getMatrixAt(u,r),r.premultiply(f.matrixWorld),Ra.copy(d.boundingSphere).applyMatrix4(r),Math.hypot(Ra.center.x-t,Ra.center.y-a,Ra.center.z-o)<Ra.radius+s&&h(d,r,p);else h(d,f.matrixWorld,p)}return[...n].filter(([,f])=>f.length).map(([f,d])=>new ke.Mesh(new ke.BufferGeometry().setAttribute("position",new ke.Float32BufferAttribute(d,3)),new ke.MeshBasicMaterial({side:f})))},ra=class{constructor(t,a,o={}){this.eng=t,this.id=o.id,this.obj=new ke.Group,this.obj.name="actor:"+(o.id||""),this.x=o.x||0,this.z=o.z||0,this.yOff=o.y||0,this.r=o.r??.3,this.on=o.solid!==!1,this.angle=this.want=ho(o.face),this.speed=2.4,this.vel=0,this.anim="",this.idle=o.idle||"idle",this.blob=o.blob??.42,this.visible=!0,this.turnK=11,a&&this.setModel(a),this.sync(0,!0)}get pos(){return this.obj.position}setModel(t){this.char&&this.obj.remove(this.char.obj),this.char=t,t&&(this.obj.add(t.obj),this._mk=0,this.anim="",this._play(this.idle))}_play(t,a=1){if(this.anim===t&&Math.abs((this._sp||1)-a)<.08)return;let o=this.anim===t;return this.anim=t,this._sp=a,o&&this.char?.setSpeed?this.char.setSpeed(a):this.char?.play?.(t,{loop:!0,fade:.16,speed:a})}play(t,a={}){let o=this.hold&&this._loop;this.hold=!0,this.anim=t;let s=this.char?.play?.(t,a);if(a.loop)return this._loop={n:t,o:a},s;let n=this._pk=(this._pk||0)+1;return Promise.resolve(s).then(()=>{this.anim!==t||n!==this._pk||(o&&this._loop===o?this.play(o.n,o.o):(this.hold=!1,this.anim=""))})}unhold(){this.hold=!1,this.anim="",this._loop=null}setIdle(t){this.idle=t,this.anim=""}teleport(t,a,o){this.stop(),this._seat=null,this.x=t,this.z=a,o!==void 0&&(this.angle=this.want=ho(o)),this.vel=0,this.sync(0,!0)}face(t){this.want=ho(t)}lookAt(t){let a=t.position||typeof t.pos=="object"&&t.pos||t;this.want=Math.atan2(a.x-this.x,a.z-this.z)}stop(){let t=this._res;this.path=null,this._res=null,t?.(!1)}moveTo(t,a,{run:o=!1,direct:s=!1,speed:n,seat:i}={}){this.stop(),this.unholdIfIdle();let r=this.eng.nav,l=!s&&this._seat&&Math.hypot(this._seat.x-this.x,this._seat.z-this.z)<.35?ir(r,this._seat,i||{x:t,z:a}):[];this._seat=null;let c=l.length?l[l.length-1]:this,h=i&&!s?Vd(r,c,i,this):null,f=h?h[0]:{x:t,z:a},d=s?[{x:t,z:a}]:r.path(c,f);if(!d){if(!h&&!l.length)return Promise.resolve(!1);d=[]}return d=[...l,...d,...h?h.slice(1):[]],this._to=i&&!s?i:null,this.path=d,this.pathRun=o,this.pathSpeed=n,this.stuck=0,this.direct=s,this._end=s?{x:t,z:a}:null,new Promise(p=>{this._res=p})}walkTo(t,a,o){return this.moveTo(t,a,o)}unholdIfIdle(){this.hold&&this.unhold()}async seatAt(t,a){let o=this.moveTo(t.x,t.z,{...a,seat:t}),s=this,n=0;for(let i of this.path||[])n+=Math.hypot(i.x-s.x,i.z-s.z),s=i;await Promise.race([o,new Promise(i=>setTimeout(i,n/(a?.speed||this.speed||2.4)*1500+2e3))]),this.stop(),this.x=t.x,this.z=t.z,this._seat=t,this.face(t.face??"n")}_arrive(){if(this._end&&(this.x=this._end.x,this.z=this._end.z,this.vel=0,this._end=null),this._to){let a=this._seat=this._to;this._to=null,this.x=a.x,this.z=a.z,this.vel=0}let t=this._res;this.path=null,this._res=null,t?.(!0)}_steer(){if(!this.path)return null;let t=this.path[0],a=t.x-this.x,o=t.z-this.z,s=Math.hypot(a,o);for(;s<.06||s<.22&&this.path.length>1&&(this.direct||this.path[1].d||this.eng.nav.los(this,this.path[1]));){if(this.path.shift(),!this.path.length)return this._arrive(),null;t=this.path[0],a=t.x-this.x,o=t.z-this.z,s=Math.hypot(a,o)}return{x:a/s,z:o/s,d:s,last:this.path.length===1}}_aside(t,a){let o=this.eng;if(this.thru||this.self&&this.enabled||this.vel<.3)return void(this._sd=0);let s=0,n=this.path[this.path.length-1],i=f=>{if(!f||f===this||f.thru||f.visible===!1||!f.char||f.r<.2||Math.abs((f.yOff||0)-this.yOff)>.5)return;let d=f.x-this.x,p=f.z-this.z,u=Math.hypot(d,p);if(u>.85||u<.001||d*t.x+p*t.z<-.12||Math.hypot(n.x-f.x,n.z-f.z)<.5)return;let g=d*t.z-p*t.x;if(Math.abs(g)>.5)return;let b=(1-Math.abs(g)/.5)*Math.min(1,(.85-u)/.35);s+=(g>.02||Math.abs(g)<=.02&&!(this._sd<0)?1:-1)*b};for(let f of o.npcs.values())i(f);for(let f of o.followers.list)i(f);if(i(o.player),s=Math.max(-1,Math.min(1,s)),this._sd=w0(this._sd||0,s,10,a),Math.abs(this._sd)<.02)return;let r=this._sd*1.15,l=Math.cos(r),c=Math.sin(r),h=t.x;t.x=h*l-t.z*c,t.z=t.z*l+h*c}step(t,a,o){let s=Math.min(o*t,a.d??9);return(this.direct||this.path?.[0]?.d)&&this.path?(this.x+=a.x*s,this.z+=a.z*s,s/t):this.self&&!this.path?this.eng.nav.glide(this,a.x*s,a.z*s,this.navR,this)/Math.max(t,1e-4):this.eng.nav.move(this,a.x*s,a.z*s,this.r>.28?.28:this.r,this)/Math.max(t,1e-4)}update(t){let a=this._steer(),o=0;if(a){let s=this.pathSpeed||(this.pathRun?4.6:this.speed);if(this.vel=w0(this.vel,s,9,t),this._aside(a,t),this.want=Math.atan2(a.x,a.z),o=this.step(t,a,this.vel),this.stuck=o<this.vel*.2?this.stuck+t:0,this.stuck>.6){let n=this._res;this.path=null,this._res=null,n?.(!1)}}else this.vel=w0(this.vel,0,14,t);this.hold||(this.path?this._play(this.pathRun?"run":"walk",this.vel/(this.pathRun?4.6:2.4)):this._play(this.idle)),this.sync(t)}_seatFit(){let t=this.char,a=t.clip?.name,o=t.playing?.o;if(!(a&&!this.path&&(a==="sit"||a==="sleepSit"||o?.base==="sit")&&!o?.nofit)){this._fit="";return}let n=this.eng.nav.heightAt(this.x,this.z)+this.yOff,i=`${this.x.toFixed(1)},${this.z.toFixed(1)},${this.want.toFixed(1)},${n.toFixed(1)}`,r=performance.now();if(i===this._fit&&(t.seatFwd||this._fitN>2||r<this._fitT))return;this._fitN=i===this._fit?this._fitN+1:0,this._fitT=r+700,this._fit=i,t.seatFwd=t.seatUp=0,this.eng.scene.updateMatrixWorld();let l=this._rc??=new ke.Raycaster,c=Math.sin(this.want),h=Math.cos(this.want),f=[];l.layers.enableAll();let d=0;this.eng.scene.traverseVisible(v=>{if(!v.isMesh||v.isSkinnedMesh||!v.geometry.attributes.position||v.geometry.isInstancedBufferGeometry)return;let w=[].concat(v.material)[0];if(w.transparent||w.isShaderMaterial)return;let y=v.geometry;if(y.boundingSphere||y.computeBoundingSphere(),v.isInstancedMesh){f.push(v);return}Ra.copy(y.boundingSphere).applyMatrix4(v.matrixWorld),Ra.center.distanceTo(this.obj.position)<Ra.radius+.8&&f.push(v)});let p=I4(f,this.x,n+.35,this.z,.95),u=(v,w,y,k,M,T,z)=>(l.set(H4.set(v,n+w,y),j4.set(k,M,T)),l.far=z,l.intersectObjects(p,!1)),m=o.seat??.4;for(let v=.1;v<m+.13;v+=v>.3?.035:.1)for(let w of u(this.x+c*.62,v,this.z+h*.62,-c,0,-h,.6)){let y=.62-w.distance;if(!(y>.5)){d=Math.max(d,y);break}}d>.02&&(t.seatFwd=Math.min(.36,Math.max(0,d-.145*(t.scale||1))));let g=d>.02?d-.07:0,b=u(this.x+c*g,m+.2,this.z+h*g,0,-1,0,.5)[0],x=b?m+.2-b.distance:m;t.seatUp=Math.abs(x-m)<.16?x-m:0}_lodPick(){let t=this.eng,a=t.lod.px(this.char.height||1.5,this.x,this.obj.position.y+.7,this.z),o=this._lv===0?.88:1.05,s=t.Q.lodPx;this._lv=a>s*o?0:a>42?1:2,this.char.setLod(this._lv);let n=t.project({x:this.x,y:this.obj.position.y+.7,z:this.z}),i=160;this._skip??=Math.random()*4|0,this._far=n.x<-i||n.x>t.w+i||n.y<-i||n.y>t.h+i}sync(t,a){this.angle=a?this.want:this.angle+M1(this.want-this.angle)*(1-Math.exp(-this.turnK*t));let o=this.eng.nav.heightAt(this.x,this.z)+this.yOff,s=this.obj.position;if(s.x=this.x,s.z=this.z,s.y=a?o:w0(s.y,o,16,t),this.obj.rotation.y=this.angle,this.obj.visible=this.visible,this.char&&t){if(this.char.setLod&&(this._lt=(this._lt??Math.random()*12|0)+1)%12===0&&this._lodPick(),this._far&&!this.hold&&!this.self){if(this._acc=(this._acc||0)+t,++this._skip%4)return this._mark();t=Math.min(this._acc,.1),this._acc=0}if(this._lv>0&&!this.hold&&!this.self&&!this.follow&&this.vel<.05&&!this.path&&t<.02){if(this._ac2=(this._ac2||0)+t,++this._skip%2)return this._mark();t=Math.min(this._ac2,.1),this._ac2=0}this.char.playing&&this._seatFit(),this.char.update?.(t)}this._mark()}_mark(){this.char&&this._mk>=0&&this._mk++%12===0&&nr(this.char.obj)&&(this._mk=-1)}},fn=class extends ra{constructor(t){super(t,null,{id:"player"}),this.self=!0,this.enabled=!0,this.speed=2.6,this.runSpeed=4.6,this.run=!1,this.running=!1,this.navR=.26,this.block=0,this.dir={x:0,z:1},this.stepAcc=0,this.trail=[],this.pushes=[0,0,0],t.nav.addDynamic(this)}setModel(t){return super.setModel(t),this}teleport(t,a,o){super.teleport(t,a,o),this.trail.length=0,this.eng.followers?.snap()}update(t){let a=null,o=!1,s=1,n=this.eng.input.axis(),i=Math.hypot(n.x,n.z);if(this.enabled&&i>.01)this.path&&this.stop(),this.hold&&this.unhold(),a={x:n.x/i,z:n.z/i},o=n.run||this.run,s=o?We(i*1.15,.8,1):We(i/.6,.4,1),this.eng._pending=null;else{let h=this._steer();h&&(this._aside(h,t),a=h,o=this.pathRun)}let r=0;if(a){let h=(o?this.runSpeed:this.speed)*(this.path?this.pathSpeed?this.pathSpeed/(o?this.runSpeed:this.speed):1:s);this.vel=w0(this.vel,h,this.path?12:34,t);let f=Math.atan2(a.x,a.z);this.want=f,r=this.step(t,a,this.vel),this.dir.x=a.x,this.dir.z=a.z,this.path&&(this.stuck=r<this.vel*.15?this.stuck+t:0,this.stuck>.5&&this.stop())}else this.vel>.05?(this.vel=w0(this.vel,0,45,t),this.vel>.6&&(r=this.step(t,{...this.dir,d:9},this.vel))):this.vel=0;if(this.running=o&&!!a,this.moving=!!a,this.actual=r,this.block=a&&!this.path&&r<this.vel*.12?this.block+t:0,!this.hold)if(a&&this.vel>.4&&this.block<.14){let h=this.vel>(this.speed+this.runSpeed)/2&&o;this._play(h?"run":"walk",We(this.vel/(h?this.runSpeed:this.speed),.5,1.4))}else this._play(this.idle);if(this.sync(t),r>.3){this.stepAcc+=r*t;let h=this.running?1.15:.72;if(this.stepAcc>h){this.stepAcc=0;let f=this.eng.nav.surfaceAt(this.x,this.z);this.eng.emit("step",{surface:f,run:this.running,x:this.x,z:this.z}),this.running&&f!=="water"&&this.eng.fx?.burst(f==="grass"?"grass":"dust",{x:this.x,y:this.pos.y+.05,z:this.z},{n:3,scale:.6})}}let l=this.trail,c=l[0];(!c||Math.hypot(c.x-this.x,c.z-this.z)>.12)&&(l.unshift({x:this.x,z:this.z}),l.length>60&&l.pop()),se[Le.player]=this.x,se[Le.player+1]=this.pos.y,se[Le.player+2]=this.z,se[Le.player+3]=r;for(let h=0;h<3;h++){let f=l[Math.min(l.length-1,h*4)]||this,d=Le.push+h*4;se[d]=f.x,se[d+1]=f.z,se[d+2]=.62-h*.08,se[d+3]=1-h*.3}}},dn=class{constructor(t){this.eng=t,this.list=[]}set(t=[]){let a=this.list,o=i=>a.find(r=>r.id===i.id&&r.char===i.char&&r.obj.parent===this.eng.actorRoot),s=t.map((i,r)=>{let l=o(i);if(l)return l.gap=1.15*(r+1),l;let c=new ra(this.eng,i.char||i,{id:i.id||"follower"+r,solid:!1});return c.gap=1.15*(r+1),c._new=!0,c}),n=new Set(s.map(i=>i.char));for(let i of a)s.includes(i)||(i.stop(),i.obj.removeFromParent(),n.has(i.char)||i.char?.dispose?.());this.list=s;for(let i of s)if(i._new){this.eng.actorRoot.add(i.obj),this.place(i,s.indexOf(i)),i._new=!1;let r=this.eng._gone?.[i.id];r&&Math.hypot(r.x-this.eng.player.x,r.z-this.eng.player.z)<12&&i.teleport(r.x,r.z,r.a)}return this.eng._gone&&(this.eng._gone={}),this.list}snap(){this.list.forEach((t,a)=>{t.free||this.place(t,a)})}place(t,a){let o=this.eng.player,s=a%2?.5:-.5,n=t.gap*.8,i=o.x-Math.sin(o.angle)*n+s,r=o.z-Math.cos(o.angle)*n;this.eng.nav.walkable(i,r)||(i=o.x+s*1.5,r=o.z+.25,this.eng.nav.walkable(i,r)||(i=o.x,r=o.z)),t.teleport(i,r,o.angle)}_yield(t,a){let o=this.eng.player,s=this.eng.nav,n=0;for(let i of[o,...this.list.slice(0,this.list.indexOf(t))]){let r=t.id==="ayun"||i.id==="ayun"?1.02:.6,l=t.x-i.x,c=t.z-i.z,h=Math.hypot(l,c);if(h>=r+1.3||i.visible===!1)continue;let f=Math.sin(i.angle),d=Math.cos(i.angle),p=We((i.vel||0)/2,0,1),u=Math.max(0,(l*f+c*d)/(h||1)),m=Math.abs(l*d-c*f);if(u>.6&&m<r&&(r+=Math.min(1.25,(i.vel||0)*.26)),h>=r)continue;h<.02?(l=d,c=-f,h=1):(l/=h,c/=h);let g=t._side&&t._sideT>0?t._side:l*d-c*f>=0?1:-1;t._side=g,t._sideT=.5;let b=Math.min((r-Math.hypot(t.x-i.x,t.z-i.z))*9,Math.max((i.vel||0)*1.7,1.8));for(let x of[g,-g]){let v=l+d*x*2.6*p,w=c-f*x*2.6*p,y=Math.hypot(v,w)||1;if(v=t.x+v/y*b*a,w=t.z+w/y*b*a,s.walkable(v,w)){t.x=v,t.z=w,n=Math.max(n,b);break}t._side=-g}}return t._sideT=Math.max(0,(t._sideT||0)-a),n}update(t){let a=this.eng.player,o=a.trail;for(let s of this.list){if(s.free||s.path){s.update(t);continue}let n=0,i=a,r=null,l;for(let f of o){let d=Math.hypot(f.x-i.x,f.z-i.z);if(n+d>=s.gap){let p=(s.gap-n)/(d||1);r=i.x+(f.x-i.x)*p,l=i.z+(f.z-i.z)*p;break}n+=d,i=f}let c=Math.hypot(a.x-s.x,a.z-s.z),h=0;if(r!==null&&c>s.gap*.7){let f=r-s.x,d=l-s.z,p=Math.hypot(f,d);p>.03&&(h=Math.min(p/Math.max(t,.001),We(p*5,0,Math.max(a.vel*1.25,2.2))),s.x+=f/p*h*t,s.z+=d/p*h*t,h>.5&&(s.want=Math.atan2(f,d)))}h=Math.max(h,this._yield(s,t)),c>12&&s.teleport(a.x,a.z,a.angle),s.vel=w0(s.vel,h,10,t),s.hold||(s.vel>.45?s._play(s.vel>4.1?"run":"walk",We(s.vel/(s.vel>4.1?5.4:3),.5,1.4)):s._play(s.idle)),s.sync(t)}}},un=class extends ra{constructor(t,a,o){super(t,a,{...o,solid:!1}),Object.assign(this,{troop:o.troop,patrol:o.patrol||null,sight:o.sight??4.5,chase:o.chase??3.3,home:{x:o.x,z:o.z},pi:0,wait:0,alive:!0,speed:o.speed??1.5,touch:o.touch??.75,cool:0})}update(t){if(!this.alive){this.obj.visible=!1;return}let a=this.eng.player,o=a.x-this.x,s=a.z-this.z,n=Math.hypot(o,s),i=Math.cos(M1(Math.atan2(o,s)-this.angle));if(this.cool-=t,n<this.touch&&this.cool<=0&&a.enabled){let l=Math.cos(M1(Math.atan2(-o,-s)-a.angle));this.cool=2,this.eng.emit("enemy",{id:this.id,troop:this.troop,enemy:this,ambush:i<-.2?"pre":l<-.3&&this.chasing?"back":"none"})}let r=a.enabled&&this.cool<=0&&n<this.sight*(this.chasing?1.6:1)&&(i>.25||this.chasing)&&Math.hypot(this.x-this.home.x,this.z-this.home.z)<9;if(r!==!!this.chasing&&(this.chasing=r,this.stop(),r&&this.eng.emit("enemySee",this)),r){this.want=Math.atan2(o,s),this.vel=w0(this.vel,this.chase,5,t),this.step(t,{x:o/n,z:s/n,d:n},this.vel),this.hold||this._play("run"),this.sync(t);return}if(!this.path&&(this.wait-=t,this.wait<=0&&this.patrol?.length)){let l=this.patrol[this.pi++%this.patrol.length];this.moveTo(l.x??l[0],l.z??l[1]),this.wait=1.2}super.update(t)}};var S1={};X(S1,{FX_KINDS:()=>E1,Fx:()=>pn});import*as de from"three";var Xd=`
  // 形状库：返回 alpha，uv 在 -1..1
  float shp(int k, vec2 p){
    float r=length(p);
    if(k==0) return pow(max(0.,1.-r),1.6);
    if(k==1){ p.x+=p.y*p.y*.18; float w=(1.-p.y*p.y)*.42*(1.-.25*p.y); return smoothstep(.06,-.03,abs(p.x)-w)*(.82+.18*smoothstep(.0,.05,abs(p.x))); } // 叶
    if(k==2){ float w=(1.-p.y*p.y)*.62*(.75+.35*p.y); w-=smoothstep(.72,1.,p.y)*.35*step(abs(p.x),.2); return smoothstep(.08,-.03,abs(p.x)-w); } // 花瓣
    if(k==3){ vec2 q=abs(p*mat2(.96,.28,-.28,.96)); float e=max(q.x*1.25,q.y*1.5)+sin(p.x*9.)*.06+sin(p.y*13.)*.05; return smoothstep(.86,.78,e); } // 纸灰
    if(k==4){ float a=atan(p.y,p.x); float e=r+.13*sin(a*5.+1.)+.07*sin(a*11.); return smoothstep(.75,.62,e); } // 墨点
    if(k==5) return smoothstep(.13,.02,abs(r-.82)); // 圈
    if(k==6){ return pow(max(0.,1.-r),3.)+pow(max(0.,1.-abs(p.x)*9.),2.)*max(0.,1.-abs(p.y))*.7+pow(max(0.,1.-abs(p.y)*9.),2.)*max(0.,1.-abs(p.x))*.7; } // 火星/闪光
    if(k==7){ p.y=-p.y*1.15+.2; p.x*=1.1; float q=p.x*p.x+pow(p.y+.0-sqrt(abs(p.x))*.62,2.); return smoothstep(.62,.55,q); } // 心
    if(k==8) return smoothstep(.95,.8,r); // 雪粒
    return step(max(abs(p.x),abs(p.y)),.9);
  }`,Kd="vec3 envLit(vec3 c,float n){ return c*(eAmb*2.2+eLightCol*(.12+.2*n)); }",T1={rain:{n:1500,box:[26,15,26],fall:15,wind:3.2,size:[.011,.42],shape:9,col:"#cfe0ee",a:.34,streak:1},snow:{n:1300,box:[28,13,28],fall:.95,wind:1.6,size:[.034,.034],shape:8,col:"#ffffff",a:.92,sway:.5},petals:{n:260,box:[26,9,24],fall:.6,wind:2.2,size:[.085,.1],shape:2,col:"#ffc3cf",col2:"#ff8fa8",a:1,sway:.7,tumble:1},leaves:{n:200,box:[26,9,24],fall:.8,wind:2.6,size:[.1,.14],shape:1,col:"#e0a63c",col2:"#b9632c",a:1,sway:.8,tumble:1},ash:{n:340,box:[24,10,22],fall:.32,wind:1.4,size:[.06,.06],shape:3,col:"#2a2626",col2:"#6b625a",a:.9,sway:.6,tumble:1},motes:{n:240,box:[22,7,20],fall:.04,wind:.35,size:[.035,.035],shape:0,col:"#ffe9b8",a:.8,sway:.9,glow:1},fireflies:{n:70,box:[26,2.6,22],fall:0,wind:.05,size:[.13,.13],shape:0,col:"#d8ff7a",a:1,sway:2,glow:2.6,blink:1}},Qd=()=>{let e=new de.InstancedBufferGeometry;return e.setAttribute("position",new de.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]),e},Yd={dust:{s:0,n:5,v:.6,up:.5,g:-.1,drag:2.5,life:.7,size:.2,grow:1.6,col:["#cdbf9f","#b9ab8e"],a:.32},grass:{s:1,n:4,v:.9,up:1.5,g:5,drag:1,life:.5,size:.06,col:["#7fa63f","#a5c25a"],a:1,spin:6},leaf:{s:1,n:12,v:1.6,up:1.8,g:1.4,drag:1.4,life:2.2,size:.12,col:["#e0a63c","#b9632c","#8aa04a"],a:1,spin:4},petal:{s:2,n:18,v:1.6,up:2.2,g:1.3,drag:1.3,life:2.4,size:.1,col:["#ffc3cf","#ff8fa8","#fff0f2"],a:1,spin:4},ash:{s:3,n:26,v:1.5,up:2.4,g:-.25,drag:1.5,life:2.2,size:.1,col:["#2a2626","#4c4540","#8a8076"],a:1,spin:4},paper:{s:3,n:22,v:2.2,up:2.6,g:1.6,drag:1.2,life:2,size:.14,col:["#f3ecdc","#e8dcc0","#c8402f","#1f3a5f"],a:1,spin:6},ink:{s:4,n:14,v:3,up:1.6,g:5,drag:1.6,life:.8,size:.13,col:["#1c1a1a","#1f3a5f"],a:.95,spin:1},spark:{s:6,n:14,v:3.2,up:2,g:3,drag:2,life:.6,size:.17,col:["#ffe3a0","#ffb95e","#ffffff"],glow:3},star:{s:6,n:8,v:1,up:1.4,g:-.2,drag:2,life:1.2,size:.24,col:["#fff3c0","#ffd77a"],glow:2.5},heart:{s:7,n:5,v:.5,up:1.4,g:-.5,drag:1.5,life:1.4,size:.15,col:["#e2574c","#f08a86"],a:1},splash:{s:0,n:9,v:1.1,up:2.6,g:9,drag:.5,life:.5,size:.06,col:["#eaf6fa","#bfe0ea"],a:.9},ring:{s:5,n:1,v:0,up:0,g:0,drag:0,life:.9,size:.12,grow:6,col:["#eef8fa"],a:.55,flat:1},snow:{s:8,n:12,v:1.2,up:1.6,g:4,drag:1.5,life:.8,size:.06,col:["#ffffff"],a:.95},smoke:{s:0,n:6,v:.25,up:.8,g:-.35,drag:.8,life:2.4,size:.3,grow:2.2,col:["#d9d5cd","#c4c0b8"],a:.22},confetti:{s:9,n:60,v:3.4,up:4.5,g:3,drag:1.7,life:3,size:.07,col:["#c8402f","#e0a83a","#1f3a5f","#5d7a52","#f3ecdc"],a:1,spin:8}},Zd=700,pn=class{constructor(t){this.eng=t,this.root=new de.Group,this.root.name="fx",this.wx={},this.wet=0,this.q=1,this.acc=0,this._pool(),this.markers=[],this._mk=this._marker()}weather(t,a=1,o=2){let s={motes:1,fireflies:1};for(let n in this.wx)(t==="none"||n!==t&&!s[n]&&!s[t])&&this._to(n,0,o);if(t&&t!=="none"){if(!T1[t])return console.warn("[engine] 未知天气",t);this._to(t,a,o)}}_to(t,a,o){let s=this.wx[t]||(this.wx[t]=this._mkWx(t));s.from=s.amt,s.to=a,s.t=0,s.sec=Math.max(.001,o)}_mkWx(t){let a=T1[t],o=Qd(),s=_t(t.length*977+5),n=new Float32Array(a.n*4);for(let l=0;l<n.length;l++)n[l]=s();o.setAttribute("rnd",new de.InstancedBufferAttribute(n,4)),o.instanceCount=0;let i=new de.ShaderMaterial({transparent:!0,depthWrite:!1,side:de.DoubleSide,blending:de.CustomBlending,blendSrc:de.OneFactor,blendDst:de.OneMinusSrcAlphaFactor,uniforms:{box:{value:new de.Vector3(...a.box)},drift:{value:new de.Vector3},cen:{value:new de.Vector3},size:{value:new de.Vector2(...a.size)},c1:{value:new de.Color(a.col)},c2:{value:new de.Color(a.col2||a.col)},vel:{value:new de.Vector3},par:{value:new de.Vector4(a.a,a.sway||0,a.glow||0,a.blink||0)}},vertexShader:`#include <common>
        attribute vec4 rnd; uniform vec3 box,drift,cen,vel; uniform vec2 size; uniform vec4 par; varying vec2 vP; varying vec4 vA;
        void main(){ vec3 p=mod(rnd.xyz*box+drift*(.75+.5*rnd.w)-cen,box)-box*.5; float edge=1.-smoothstep(.36,.5,max(abs(p.x)/box.x,abs(p.z)/box.z)); p+=cen;
          float t=eTime, id=rnd.w*40.; p.x+=sin(t*(.7+rnd.x)+id)*par.y*.5; p.z+=cos(t*(.6+rnd.y)+id)*par.y*.35; p.y+=sin(t*.9+id)*par.y*.12;
          vec4 v=viewMatrix*vec4(vistaBend(p),1.); vec2 q=position.xy; float s=.7+.6*rnd.w;
          ${a.streak?"vec3 vd=normalize((viewMatrix*vec4(vel,0.)).xyz); vec2 a=normalize(vd.xy+1e-4); s*=smoothstep(2.5,7.,-v.z); v.xy+=(vec2(-a.y,a.x)*q.x*size.x+a*q.y*size.y)*s;":a.tumble?"float r=t*(1.2+rnd.x*2.)+id, f=cos(t*(1.8+rnd.y*2.)+id*2.); mat2 M=mat2(cos(r),sin(r),-sin(r),cos(r)); v.xy+=M*(q*vec2(size.x*(.25+.75*abs(f)),size.y))*s;":"v.xy+=q*size*s;"}
          vP=q; float bl=par.w>0.?smoothstep(.35,1.,sin(t*(.8+rnd.x)+id*3.)):1.; vA=vec4(rnd.z,edge*bl*par.x,rnd.x,0.); gl_Position=projectionMatrix*v; }`,fragmentShader:Rt+Xd+Kd+`uniform vec3 c1,c2; uniform vec4 par; varying vec2 vP; varying vec4 vA;
        void main(){ float a=shp(${a.shape},vP)*vA.y; if(a<.01) discard; vec3 c=mix(c1,c2,vA.x); c=par.z>0.?c*par.z*1.4:envLit(c,vA.z*2.); gl_FragColor=vec4(c*a,par.z>0.?0.:a); }`}),r=new de.Mesh(o,i);return r.frustumCulled=!1,r.renderOrder=60,r.name="wx:"+t,this.root.add(r),{o:r,d:a,amt:0,from:0,to:0,t:1,sec:1}}_pool(){let t=Qd(),a=s=>{let n=new de.InstancedBufferAttribute(new Float32Array(Zd*s),s);return n.setUsage(de.DynamicDrawUsage),n};t.setAttribute("ip",this.ip=a(4)),t.setAttribute("ic",this.ic=a(4)),t.setAttribute("ir",this.ir=a(4)),t.instanceCount=0;let o=new de.ShaderMaterial({transparent:!0,depthWrite:!1,side:de.DoubleSide,blending:de.CustomBlending,blendSrc:de.OneFactor,blendDst:de.OneMinusSrcAlphaFactor,vertexShader:`#include <common>
        attribute vec4 ip,ic,ir; varying vec2 vP; varying vec4 vC; varying vec3 vR;
        void main(){ vP=position.xy; vC=ic; vR=ir.yzw; float c=cos(ir.x),s=sin(ir.x); vec2 q=mat2(c,s,-s,c)*position.xy*ip.w; vec4 v;
          if(ir.w>.5) v=viewMatrix*vec4(vistaBend(ip.xyz+vec3(q.x,0.02,q.y)),1.); else { v=viewMatrix*vec4(vistaBend(ip.xyz),1.); v.xy+=q; v.z+=.15; }
          gl_Position=projectionMatrix*v; }`,fragmentShader:Rt+Xd+Kd+"varying vec2 vP; varying vec4 vC; varying vec3 vR; void main(){ float a=shp(int(vR.x+.5),vP)*vC.a; if(a<.01) discard; vec3 c=vR.y>0.?vC.rgb*vR.y:envLit(vC.rgb,1.4); gl_FragColor=vec4(c*a,vR.y>0.?0.:a); }"});this.pm=new de.Mesh(t,o),this.pm.frustumCulled=!1,this.pm.renderOrder=61,this.pm.name="burst",this.root.add(this.pm),this.ps=[]}burst(t,a,o={}){let s=Yd[t];if(!s)return console.warn("[engine] 未知粒子",t);let n=a.y??this.eng.nav.heightAt(a.x,a.z)+.1,i=Math.ceil((o.n??s.n)*(o.n?1:this.q)),r=o.scale??1,l=o.speed??1;for(let c=0;c<i&&this.ps.length<Zd;c++){let h=Math.random()*6.283,f=s.v*l*(.4+Math.random()*.8),d=new de.Color(o.color||s.col[Math.random()*s.col.length|0]),p=o.spread??.12;this.ps.push({d:s,x:a.x+(Math.random()-.5)*p*2,y:n+(Math.random()-.5)*p,z:a.z+(Math.random()-.5)*p*2,vx:Math.cos(h)*f+(o.dir?.[0]||0),vy:s.up*l*(.4+Math.random()*.8)+(o.dir?.[1]||0),vz:Math.sin(h)*f+(o.dir?.[2]||0),t:0,life:s.life*(.7+Math.random()*.6)*(o.life??1),s:s.size*r*(.7+Math.random()*.6),r:s.flat?0:Math.random()*6.283,w:(Math.random()-.5)*2*(s.spin||0),c:d})}}confetti(t,a){this.burst("confetti",t,{spread:.4,...a})}godrays({x:t=0,z:a=0,y:o=0,h:s=7,count:n=5,width:i=3.4,tilt:r=.55,color:l="#ffe2ae",intensity:c=.3,parent:h}={}){let f=new de.BufferGeometry,d=[],p=[],u=[],m=_t(t*13+a*7+3|0);for(let x=0;x<n;x++){let v=.25+m()*.7,w=(x/(n-1||1)-.5)*i+m()*.3,y=(m()-.5)*i*.6,k=s*r,M=d.length/3,T=m();d.push(w-v*.8+0,0,y,w+v*.8,0,y,w+v*.5+k,s,y-.6,w-v*.5+k,s,y-.6),p.push(0,0,T,1,0,T,1,1,T,0,1,T),u.push(M,M+1,M+2,M,M+2,M+3)}f.setAttribute("position",new de.Float32BufferAttribute(d,3)),f.setAttribute("uvw",new de.Float32BufferAttribute(p,3)),f.setIndex(u);let g=new de.ShaderMaterial({transparent:!0,depthWrite:!1,side:de.DoubleSide,blending:de.AdditiveBlending,uniforms:{col:{value:new de.Color(l)},k:{value:c}},vertexShader:`#include <common>
attribute vec3 uvw; varying vec3 vU; void main(){ vU=uvw; vec3 transformed=position; 
#include <project_vertex>
}`,fragmentShader:Rt+"uniform vec3 col; uniform float k; varying vec3 vU; void main(){ float e=sin(vU.x*3.1416); float a=e*e*smoothstep(0.,.25,vU.y)*smoothstep(1.,.55,vU.y)*(.6+.4*sin(eTime*.35+vU.z*20.)); gl_FragColor=vec4(col*a*k,1.); }"}),b=new de.Mesh(f,g);return b.position.set(t,o,a),b.renderOrder=55,b.name="godrays",(h||this.eng.mapRoot||this.root).add(b),()=>{b.removeFromParent(),f.dispose(),g.dispose()}}_marker(){let t=new de.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!0,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{t:{value:9}},vertexShader:`#include <common>
varying vec2 vP; void main(){ vP=position.xz; vec3 transformed=position*.42;
#include <project_vertex>
}`,fragmentShader:`varying vec2 vP; uniform float t; void main(){ float r=length(vP),a=atan(vP.y,vP.x); float w=.1*sin(a*3.+1.)+.05*sin(a*7.);
        float ring=smoothstep(.12,.04,abs(r+w*.4-mix(.95,.5,min(1.,t*4.))))*(.75+.25*sin(a*2.+2.)); float dot_=smoothstep(.22,.14,r+w*.5); float k=(1.-smoothstep(.5,.9,t))*min(1.,t*12.); vec3 c=mix(vec3(.02,.018,.02),vec3(.5,.045,.025),dot_); gl_FragColor=vec4(c,max(ring*.7,dot_*.9)*k); }`}),a=new de.Mesh(new de.PlaneGeometry(2,2).rotateX(-Math.PI/2),t);return a.visible=!1,a.renderOrder=40,a.name="marker",this.root.add(a),a}marker(t,a){let o=this._mk;o.position.set(t,this.eng.nav.heightAt(t,a)+.05,a),o.material.uniforms.t.value=0,o.visible=!0}clear(){for(let t in this.wx){let a=this.wx[t];a.o.geometry.dispose(),a.o.material.dispose(),this.root.remove(a.o)}this.wx={},this.ps.length=0,this.wet=0}update(t,a){let o=this.eng.wind,s=this._mk;s.visible&&(s.material.uniforms.t.value+=t,s.material.uniforms.t.value>1&&(s.visible=!1));let n=0;for(let f in this.wx){let d=this.wx[f],p=d.o.material.uniforms,u=d.d;d.t<1&&(d.t=Math.min(1,d.t+t/d.sec),d.amt=Ze(d.from,d.to,d.t)),d.o.geometry.instanceCount=Math.round(u.n*We(d.amt,0,1)*this.q),d.o.visible=d.amt>0;let m=o.strength*u.wind;p.vel.value.set(o.x*m,-u.fall,o.z*m),p.drift.value.addScaledVector(p.vel.value,t);for(let[g,b]of[["x",0],["y",1],["z",2]])Math.abs(p.drift.value[g])>4e3&&(p.drift.value[g]=0);if(p.cen.value.set(a.x,a.y+u.box[1]*.5-.3,a.z-3),f==="rain"&&d.amt>0)for(n=Math.max(n,Math.min(1,d.amt*1.3)),this.acc+=t*60*d.amt*this.q;this.acc>1;){this.acc--;let g=a.x+(Math.random()-.5)*18,b=a.z-3+(Math.random()-.5)*15,x=Math.max(this.eng.nav.heightAt(g,b),this.eng.nav.waterLevel);this.burst("ring",{x:g,y:x+.03,z:b},{n:1,scale:.24,life:.45})}d.amt<=0&&d.to<=0&&d.t>=1&&(d.o.geometry.dispose(),d.o.material.dispose(),this.root.remove(d.o),delete this.wx[f])}this.wet+=(n-this.wet)*Math.min(1,t*.5);let i=this.ps,r=this.ip.array,l=this.ic.array,c=this.ir.array,h=0;for(let f=0;f<i.length;f++){let d=i[f],p=d.d;if(d.t+=t,d.t>=d.life){i[f]=i[i.length-1],i.pop(),f--;continue}let u=Math.exp(-p.drag*t),m=(p.g<2?.9:.15)*t*o.strength;d.vx=d.vx*u+o.x*m,d.vz=d.vz*u+o.z*m,d.vy=d.vy*u-p.g*t,d.x+=d.vx*t,d.y+=d.vy*t,d.z+=d.vz*t,d.r+=d.w*t;let g=d.t/d.life,b=h*4,x=d.s*(1+(p.grow||0)*g),v=(p.a??1)*(g<.1?g*10:1-Math.max(0,g-.5)*2);r[b]=d.x,r[b+1]=d.y,r[b+2]=d.z,r[b+3]=x,l[b]=d.c.r,l[b+1]=d.c.g,l[b+2]=d.c.b,l[b+3]=v,c[b]=d.r,c[b+1]=p.s,c[b+2]=p.glow||0,c[b+3]=p.flat||0,h++}this.pm.geometry.instanceCount=h,this.pm.visible=h>0,h&&(this.ip.needsUpdate=this.ic.needsUpdate=this.ir.needsUpdate=!0)}},E1={weather:Object.keys(T1),burst:Object.keys(Yd)};var yn={};X(yn,{ENV_GLSL:()=>Rt,LAYERS:()=>bn,SKY_GLSL:()=>$1,bindEngine:()=>j1,distToPath:()=>au,fbm2:()=>po,makeClouds:()=>Y4,makeFarShore:()=>t6,makeGrass:()=>O1,makeGround:()=>U4,makeMountains:()=>J4,makePath:()=>F1,makeSky:()=>Q4,makeWater:()=>s6,noise2:()=>ts,noiseTex:()=>u0,rngOf:()=>_t,smoothstep:()=>$4});import*as W from"three";var B1={};X(B1,{LAYERS:()=>bn,groundArrays:()=>P1,rebakeGround:()=>L1});import*as lt from"three";var R1={};X(R1,{AutoQuality:()=>mn,LADDER:()=>S0,Pacer:()=>Jo,isPhone:()=>la});var la=typeof matchMedia<"u"&&matchMedia("(pointer:coarse)").matches&&Math.min(screen.width,screen.height)<900,Jo=class{constructor(t=60){this.cap=t,this.raw=[],this.hz=60,this.last=0,this.prev=0}get target(){return 1e3/this.hz*this.every}get every(){return Math.max(1,Math.floor(this.hz/this.cap+.15))}reset(){this.last=this.prev=0,this.raw.length=0}due(t){if(this.prev){let a=t-this.prev;if(a>2&&a<60&&(this.raw.push(a),this.raw.length>=40)){let o=this.raw.sort((s,n)=>s-n);this.hz=Math.max(30,Math.round(1e3/o[8])),this.raw=[]}}return this.prev=t,this.last&&t-this.last<this.target-500/this.hz?!1:(this.last=t,!0)}},S0=[["high",1],["high",.85],["medium",1],["medium",.86],["medium",.74],["low",1],["low",.85],["low",.7]],F4=90,mn=class{constructor(t){this.top=this.i=Math.max(0,S0.findIndex(a=>a[0]===t)),this.f=[],this.bad=0,this.good=0,this.need=12,this.skip=30,this.climbed=0,this.banned=new Set,this.stall=0}get cur(){return S0[this.i]}hold(t=45){this.skip=Math.max(this.skip,t),this.f.length=0}tick(t,a=1e3/60){if(t>400){if(this.f.length=0,++this.stall<5)return null;this.stall=0;let r=S0.findIndex(l=>l[0]==="low");return this._to(this.i<r?r:this.i+1)}if(this.stall=0,this.skip>0)return this.skip--,null;let o=this.f;if(o.push(t),o.length<F4&&!(o.length>=24&&o.reduce((r,l)=>r+l)>2500))return null;let s=o.sort((r,l)=>r-l),n=s[s.length>>1],i=s[Math.floor(s.length*.8)];if(this.f=[],n>a*1.17||i>a*1.6){this.good=0;let r=n>a*2;return this.climbed>0?(this.climbed=0,this.need=Math.min(150,this.need*3),this._to(this.i+1)):++this.bad<2&&!r?null:this._to(this.i+(r?2:1))}return this.bad=0,this.climbed&&this.climbed--,++this.good>=this.need&&this.i>this.top&&S0[this.i-1][0]===this.cur[0]?(this.climbed=3,this._to(this.i-1)):null}onMap(){return this.hold(60),this.i<=this.top||this.good<6||S0[this.i-1][0]===this.cur[0]||this.banned.has(this.i)?null:(this.banned.add(this.i),this.climbed=3,this._to(this.i-1))}_to(t){return t=Math.min(S0.length-1,Math.max(this.top,t)),this.bad=this.good=0,this.skip=30,t===this.i?null:(this.i=t,this.cur)}};var bn={grass:[0,4.5,1,.45],dirt:[1,4.5,1,.9],sand:[2,5,1,.6],slab:[3,3.9,0,1],cobble:[4,3.2,0,1],bluestone:[5,5.4,0,.8],snow:[6,6,1,.55],paddy:[7,3.6,0,1],planks:[8,3,0,.9],concrete:[9,5,1,.4],carpet:[10,4,0,.35],forest:[11,4.5,1,1],paper:[12,5,1,.25],gravel:[13,3.4,0,1]},A1=14,O4=`
precision highp float; varying vec2 vUv; uniform float layer; uniform int mode;
float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vn(vec2 p,vec2 per){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  float a=h1(mod(i,per)),b=h1(mod(i+vec2(1,0),per)),c=h1(mod(i+vec2(0,1),per)),d=h1(mod(i+vec2(1,1),per)); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fb(vec2 u,float p,int o){ float s=0.,a=.5,n=0.; for(int i=0;i<o;i++){ s+=a*vn(u*p+float(i)*7.,vec2(p)); n+=a; a*=.5; p*=2.; } return s/n; }
float fb2(vec2 u,vec2 p,int o){ float s=0.,a=.5,n=0.; for(int i=0;i<o;i++){ s+=a*vn(u*p,p); n+=a; a*=.5; p*=2.; } return s/n; }
// 平铺 voronoi：x=到最近点, y=到边, z=编号
vec3 vor(vec2 u,float p,float jit){ vec2 q=u*p,i=floor(q),f=fract(q); float d=9.; vec2 mr,mg; 
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=mix(vec2(.5),h2(mod(i+g,p)),jit),r=g+o-f; float e=dot(r,r); if(e<d){d=e;mr=r;mg=g;} }
  float ed=9.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 g=mg+vec2(x,y),o=mix(vec2(.5),h2(mod(i+g,p)),jit),r=g+o-f; if(dot(mr-r,mr-r)>1e-5) ed=min(ed,dot(.5*(mr+r),normalize(r-mr))); }
  return vec3(sqrt(d),ed,h1(mod(i+mg,p)+3.7)); }
// 错缝石板：rows 行，每行约 cols 块，宽度不等。返回 (到边距离 米/格, 编号, 块内u, 块内v)
vec4 slabs(vec2 u,float rows,float cols,float vary,float ratio){ float q=u.y*rows, r=floor(q); // 行高也不等
  float r0=r+(h1(vec2(mod(r,rows),71.))-.5)*vary*.7, r1=r+1.+(h1(vec2(mod(r+1.,rows),71.))-.5)*vary*.7; if(q<r0){ r-=1.; r1=r0; r0=r+(h1(vec2(mod(r,rows),71.))-.5)*vary*.7; } else if(q>r1){ r+=1.; r0=r1; r1=r+1.+(h1(vec2(mod(r+1.,rows),71.))-.5)*vary*.7; }
  float rm=mod(r,rows), fy=(q-r0)/(r1-r0), ey=min(q-r0,r1-q); cols+=floor(h1(vec2(rm,55.))*3.)-1.; float off=h1(vec2(rm,17.)); float x=fract(u.x+off)*cols; float i=floor(x),f=fract(x);
  float a=(h1(vec2(i,rm+40.))-.5)*vary*(i<.5?0.:1.), b=(h1(vec2(i+1.,rm+40.))-.5)*vary*(i>cols-1.5?0.:1.);
  if(f<a){ i-=1.; b=a; a=(h1(vec2(i,rm+40.))-.5)*vary*(i<.5?0.:1.); f+=1.; b+=1.; } else if(f>1.+b){ i+=1.; f-=1.; a=b; b=(h1(vec2(i+1.,rm+40.))-.5)*vary*(i>cols-1.5?0.:1.); b+=1.; } else b+=1.;
  float ex=min(f-a,b-f)*ratio; return vec4(min(ex,ey),h1(vec2(i,rm)+9.1),(f-a)/(b-a),fy); }
struct M{ vec3 c; float h,r,id; };
vec3 hx(float r,float g,float b){ return pow(vec3(r,g,b)/255.,vec3(2.2)); }
M mk(vec2 u){ M m; m.id=.5; m.r=.9; float n=fb(u,5.,5), n2=fb(u+.31,18.,4), n3=fb(u+.7,60.,3);
  if(layer<.5){ // 草皮
    float bl=0.; for(int k=0;k<3;k++){ float fk=float(k); vec2 q=u+vec2(fk*.37,fk*.19); q.x+=.012*sin(q.y*6.2832*(3.+fk)); bl=max(bl,fb2(q,vec2(70.+fk*20.,18.+fk*6.),2)*(.8+.2*fk)); }
    m.h=clamp(bl*.75+n2*.35-.08,0.,1.); m.c=mix(hx(66.,92.,36.),hx(140.,164.,74.),smoothstep(.25,.8,m.h)); m.c=mix(m.c,hx(170.,168.,88.),smoothstep(.55,.85,n)*.35); m.c*=.86+.28*n3; }
  else if(layer<1.5){ // 土路
    vec3 v=vor(u,22.,1.); float peb=smoothstep(.42,.1,v.x)*step(.72,v.z); m.h=n*.45+n2*.3+peb*.35; m.c=mix(hx(128.,98.,68.),hx(186.,154.,112.),n*.5+n2*.5); m.c=mix(m.c,hx(176.,166.,150.)*(.7+.5*v.z),peb*.8); m.c*=.85+.3*n3; }
  else if(layer<2.5){ float rp=sin((u.y*14.+fb(u,4.,3)*2.2)*6.2832)*.5+.5; m.h=rp*.35+n2*.3+n*.3; m.c=mix(hx(205.,182.,140.),hx(236.,220.,184.),m.h)*(.92+.16*n3); }
  else if(layer<3.5){ // 青石板：错缝不等宽，边角磨圆，缝里有苔
    vec2 w=u+(vec2(fb(u,9.,3),fb(u+.5,9.,3))-.5)*.006; vec4 s=slabs(w,7.,4.,.6,1.75); float e=s.x+(n2-.5)*.05; float st=smoothstep(.025,.075,e); m.id=s.y;
    float chip=smoothstep(.66,.78,fb(u+s.y,26.,3)); float face=.72+.16*(s.y-.5)+.1*n2-.09*chip+.05*(s.z-.5)*(h1(vec2(s.y,2.))-.5)*4.; m.h=st*face*smoothstep(-.02,.16,e+.05);
    vec3 a=mix(hx(138.,146.,148.),hx(180.,182.,174.),s.y); a=mix(a,hx(172.,160.,142.),step(.75,h1(vec2(s.y,5.)))*.5); a*=.82+.36*n2; a*=1.-.22*chip; 
    m.c=mix(mix(hx(96.,88.,70.),hx(96.,112.,60.),smoothstep(.4,.62,n)),a,st); m.r=mix(.95,.5+.2*n2,st); }
  else if(layer<4.5){ vec3 v=vor(u,15.,.8); float st=smoothstep(.03,.12,v.y); float dome=sqrt(clamp(1.-pow(v.x*1.35,2.),0.,1.)); m.id=v.z; m.h=st*(.35+.6*dome); vec3 a=mix(hx(112.,110.,106.),hx(182.,172.,156.),v.z); a=mix(a,hx(140.,116.,98.),step(.82,h1(vec2(v.z,1.)))); m.c=mix(hx(84.,76.,60.),a*(.84+.3*n3),st); m.r=mix(.95,.55,st); }
  else if(layer<5.5){ // 青石条（古城主街）
    vec4 s=slabs(u,12.,4.,.35,3.); float e=s.x+(n3-.5)*.02; float st=smoothstep(.02,.06,e); m.id=s.y; float wear=fb2(u,vec2(6.,40.),3); m.h=st*(.75+.12*(s.y-.5)+.1*wear); vec3 a=mix(hx(108.,120.,130.),hx(150.,158.,162.),s.y)*(.84+.32*wear); m.c=mix(hx(62.,62.,58.),a,st); m.r=mix(.95,.38+.2*wear,st); }
  else if(layer<6.5){ m.h=n*.7+n2*.2+n3*.1; m.c=mix(hx(206.,220.,238.),hx(250.,251.,253.),smoothstep(.2,.7,m.h)); m.r=.75; }
  else if(layer<7.5){ // 稻田：一行行秧苗
    float rw=abs(fract(u.y*12.)-.5)*2.; float cl=vn(vec2(u.x*36.,floor(u.y*12.)),vec2(36.,12.)); float pl=smoothstep(.75,.15,rw+(1.-cl)*.35); m.h=pl*(.5+.5*n3); m.c=mix(hx(104.,112.,62.),mix(hx(122.,162.,58.),hx(190.,206.,92.),n3),pl); m.r=mix(.45,.9,pl); }
  else if(layer<8.5){ // 旧木板（沿 X 铺，一格 12 块）
    float r=floor(u.y*12.),f=fract(u.y*12.); float id=h1(vec2(r,3.)); float ox=fract(u.x+id); float je=min(ox,1.-ox)*12.; float e=min(min(f,1.-f),je*1.5); float st=smoothstep(.02,.09,e); float g=fb2(u+vec2(id,0.),vec2(5.,150.),3), g2=fb2(u+vec2(id*3.,0.),vec2(12.,60.),3); m.id=id; m.h=st*(.7+.15*(id-.5)+.22*(g-.5));
    vec3 a=mix(hx(128.,104.,80.),hx(178.,156.,126.),id*.6+g2*.4); a=mix(a,hx(150.,148.,142.),.35); a*=.72+.5*g; float nail=smoothstep(.012,.006,length(vec2((abs(ox-.5)-.47)*.35,(f-.5)/12.)-vec2(0.,(f>.5?1.:-1.)*.02))); m.c=mix(hx(38.,32.,28.),a,st)*(1.-.6*nail); m.r=.8; }
  else if(layer<9.5){ float ck=vor(u+(n2-.5)*.03,4.,1.).y; float cr=smoothstep(.012,.003,ck)*smoothstep(.45,.6,n); m.h=.6+.2*n3-.4*cr; m.c=mix(hx(118.,120.,122.),hx(152.,152.,148.),n)*(.88+.24*n3)*(1.-.5*cr); m.r=.88; }
  else if(layer<10.5){ vec2 q=u*8.; vec2 g=floor(q),f=fract(q); float o=mod(g.x+g.y,2.); float ln=o<.5?f.x:f.y; float st=smoothstep(.0,.03,min(min(f.x,1.-f.x),min(f.y,1.-f.y))); m.h=.4+.3*n3+.12*sin(ln*180.)*.5; m.c=mix(hx(92.,104.,120.),hx(99.,111.,127.),o)*(.8+.4*n3)*(.86+.14*st)*(.96+.08*h1(g)); m.r=.97; m.id=h1(g); }
  else if(layer<11.5){ vec3 v=vor(u+(n2-.5)*.04,30.,1.); float lf=smoothstep(.55,.2,v.x)*step(.45,v.z); m.h=n2*.4+lf*.5; vec3 a=mix(hx(82.,74.,48.),hx(104.,108.,58.),n); a=mix(a,mix(hx(150.,104.,58.),hx(186.,146.,84.),h1(vec2(v.z,3.))),lf*.8); m.c=a*(.8+.36*n3); }
  else if(layer<12.5){ float fi=fb2(u,vec2(14.,90.),3)*.5+fb2(u.yx,vec2(18.,70.),3)*.5; m.h=.5+.3*(fi-.5); m.c=hx(243.,236.,220.)*(.93+.12*fi)*(.97+.05*n); m.c=mix(m.c,hx(196.,176.,140.),smoothstep(.83,.9,n2)*.25); m.r=1.; }
  else { vec3 v=vor(u,34.,1.); float st=smoothstep(.02,.12,v.y); m.id=v.z; m.h=st*(.4+.5*v.z); m.c=mix(hx(96.,88.,76.),mix(hx(134.,130.,122.),hx(196.,188.,172.),v.z)*(.85+.3*n3),st); m.r=.8; }
  return m; }
void main(){ M m=mk(vUv); if(mode==0){ gl_FragColor=vec4(sqrt(clamp(m.c,0.,1.)),m.h); return; }
  float e=1./512.; float a=mk(vUv+vec2(e,0.)).h-mk(vUv-vec2(e,0.)).h, b=mk(vUv+vec2(0.,e)).h-mk(vUv-vec2(0.,e)).h; vec2 g=-vec2(a,b)*2.6; g/=sqrt(1.+dot(g,g));
  gl_FragColor=vec4(g*.5+.5,m.r,m.id); }`,rr=null,C1=null,L1=e=>{rr&&C1(e)};function P1(e,t=la?384:512){if(rr)return rr;let a=()=>{let n=new lt.WebGLArrayRenderTarget(t,t,A1,{depthBuffer:!1,generateMipmaps:!0,minFilter:lt.LinearMipmapLinearFilter,magFilter:lt.LinearFilter,wrapS:lt.RepeatWrapping,wrapT:lt.RepeatWrapping,anisotropy:Math.min(8,e.capabilities.getMaxAnisotropy())});return n.texture.name="groundArray",n.texture.userData={shared:!0},n},o=a(),s=a();return C1=n=>{let i=new lt.BufferGeometry;i.setAttribute("position",new lt.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let r=new lt.ShaderMaterial({vertexShader:"varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:O4,uniforms:{layer:{value:0},mode:{value:0}},depthTest:!1,depthWrite:!1,blending:lt.NoBlending}),l=new lt.Scene,c=new lt.Mesh(i,r);c.frustumCulled=!1,l.add(c);let h=new lt.Camera,f=n.getRenderTarget();for(let[d,p]of[[o,0],[s,1]])for(let u=0;u<A1;u++)d.texture.generateMipmaps=u===A1-1,r.uniforms.layer.value=u,r.uniforms.mode.value=p,n.setRenderTarget(d,u),n.render(l,h);n.setRenderTarget(f),i.dispose(),r.dispose()},C1(e),rr={alb:o.texture,nrm:s.texture}}var D1={};X(D1,{Lod:()=>xn,MASK:()=>Aa,addProxies:()=>gn,halfWidthAt:()=>cr,strideIndex:()=>es});import*as Ye from"three";var uo=(...e)=>e.reduce((t,a)=>t|1<<a,0),Aa={main:uo(0,1,4,5),shadow:uo(0,1,2),refl:uo(0,3,5)},Jd=uo(1);function gn(e,t,a=e.layers.mask===Jd){let o=[],s=e.geometry,n=t.shadow,i=a?null:t.refl,r=(l,c)=>{let h=new Ye.BufferGeometry;for(let d in s.attributes)h.setAttribute(d,s.attributes[d]);h.setIndex(l.isBufferAttribute?l:new Ye.BufferAttribute(l,1)),h.boundingSphere=s.boundingSphere||(s.computeBoundingSphere(),s.boundingSphere);let f;return e.isSkinnedMesh?(f=new Ye.SkinnedMesh(h,e.material),f.bind(e.skeleton,e.bindMatrix)):e.isInstancedMesh?(f=new Ye.InstancedMesh(h,e.material,e.count),f.instanceMatrix=e.instanceMatrix,f.instanceColor=e.instanceColor,f.boundingSphere=e.boundingSphere):f=new Ye.Mesh(h,e.material),e.isSkinnedMesh&&(f.boundingSphere=e.boundingSphere),f.customDepthMaterial=e.customDepthMaterial,f.receiveShadow=e.receiveShadow,f.renderOrder=e.renderOrder,f.frustumCulled=e.frustumCulled,f.layers.mask=c,f.matrixAutoUpdate=!1,f.raycast=()=>{},f.userData={proxyOf:e,_scanned:!0,kitMat:e.userData.kitMat},f.name="lod",e.add(f),o.push(f),f};return n&&i===n?r(n,uo(2,3)):(n&&r(n,uo(2)),i&&r(i,uo(3))),(n||i)&&(e.layers.mask=1<<(n?i||a?4:5:1)),o}var lr=class e{constructor(t){this.m=t,this.n=t.count;let a=this.M=t.instanceMatrix.array.slice(0,this.n*16);this.C=t.instanceColor?.array.slice(0,this.n*3),t.userData.proxyOf&&(t.instanceMatrix=new Ye.InstancedBufferAttribute(a.slice(),16),this.C&&(t.instanceColor=new Ye.InstancedBufferAttribute(this.C.slice(),3)));let o=t.geometry;o.boundingSphere||o.computeBoundingSphere();let s=this.S=new Float32Array(this.n*4),n=new Ye.Vector3,i=new Ye.Matrix4;t.updateWorldMatrix(!0,!1);for(let r=0;r<this.n;r++)i.fromArray(a,r*16).premultiply(t.matrixWorld),n.copy(o.boundingSphere.center).applyMatrix4(i),s.set([n.x,n.y,n.z,o.boundingSphere.radius*i.getMaxScaleOnAxis()+.8],r*4);this.ver=t.instanceMatrix.version,this.key=""}run(t){let{m:a,S:o,M:s,C:n,n:i}=this;if(a.instanceMatrix.version!==this.ver){this.dead=!0,a.count=i;return}let r=a.instanceMatrix.array,l=a.instanceColor?.array,c=0,h=7,f=e.tmp;for(let d=0;d<i;d++)t(o[d*4],o[d*4+1],o[d*4+2],o[d*4+3])&&(f[c++]=d,h=Math.imul(h,31)+d|0);if(!(h===this.sig&&c===a.count)){this.sig=h,a.count=c,a.visible=c>0||!a.userData.proxyOf;for(let d=0;d<c;d++){let p=f[d];if(!(r[d*16+12]===s[p*16+12]&&r[d*16+14]===s[p*16+14]&&r[d*16]===s[p*16])){for(let u=0;u<16;u++)r[d*16+u]=s[p*16+u];if(l)for(let u=0;u<3;u++)l[d*3+u]=n[p*3+u]}}a.instanceMatrix.needsUpdate=!0,l&&(a.instanceColor.needsUpdate=!0),this.ver=a.instanceMatrix.version}}};lr.tmp=new Uint16Array(65536);var xn=class{constructor(t){this.eng=t,this.proxies=new Set,this.cull=[],this.view=[],this._F=new Ye.Frustum,this._m=new Ye.Matrix4,this._s=new Ye.Sphere,this._v=new Ye.Vector3}clear(){this.proxies.clear(),this.cull.length=0,this.view.length=0}forget(t){t.traverse(o=>{this.proxies.delete(o)});let a=o=>{for(;o;){if(o===t)return!0;o=o.parent}return!1};this.cull=this.cull.filter(o=>!a(o.m)),this.view=this.view.filter(o=>!a(o))}install(t){let a=[];t.traverse(o=>{o.userData._lod||a.push(o)});for(let o of a){if(o.userData._lod=!0,o.userData.viewCull&&this.view.push(o),!o.isMesh||o.userData.proxyOf||o.isSkinnedMesh)continue;if(o.layers.mask===1&&this.eng.Q.reflect<.5&&!o.isInstancedMesh&&!o.userData.keepRefl){let r=o.geometry;r.boundingSphere||r.computeBoundingSphere(),r.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<.75&&(o.layers.mask=Jd)}let s=o.geometry.userData.low,n=o.isInstancedMesh&&o.userData.cull&&o.count>5,i=[];if(s&&!Array.isArray(o.material)?i.push(...gn(o,{shadow:o.castShadow?s:null,refl:s})):n&&o.castShadow&&o.geometry.index&&i.push(...gn(o,{shadow:o.geometry.index})),i.forEach(r=>this.proxies.add(r)),n)for(let r of[o,...i])r.frustumCulled=!1,this.cull.push(new lr(r))}}track(t){this.proxies.add(t)}update(){let{camera:t,lights:a}=this.eng;if(!this.cull.length&&!this.view.length)return;let o=this._F.setFromProjectionMatrix(this._m.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)),s=o.planes,n=this._v,i=se[2]>0,r=(x,v,w,y)=>{n.set(x,v,w),i&&se[0]-w+y>0&&(Go(n),y*=1.15);for(let k=0;k<4;k++)if(s[k].distanceToPoint(n)<-y)return!1;return s[4].distanceToPoint(n)>-y&&s[5].distanceToPoint(n)>-y},l=this.eng._water,c=l?.userData.water.level??0,h=(x,v,w,y)=>r(x,2*c-v,w,y),f=a.key,d=f.shadow.camera,p=d.right,u=this._qi??=new Ye.Quaternion;u.copy(a._q).invert();let m=f.target.position,g=(x,v,w,y)=>(n.set(x-m.x,v-m.y,w-m.z).applyQuaternion(u),Math.abs(n.x)<p+y&&Math.abs(n.y)<p+y),b=this.eng.reflecting;for(let x of this.cull){if(x.dead)continue;let v=x.m,w=v.layers.mask,y=w&Aa.shadow&&v.castShadow,k=w&Aa.main,M=w&Aa.refl&&b;x.run((T,z,q,E)=>k&&r(T,z,q,E)||M&&h(T,z,q,E)||y&&g(T,z,q,E))}for(let x of this.view)x.visible&&x.userData.viewCull(t,b)}beforeShadow(){for(let t of this.proxies){let a=t.userData.proxyOf;t.castShadow=a.castShadow,t.isInstancedMesh&&!a.userData.cull&&(t.count=a.count)}}px(t,a,o,s){let n=this.eng.camera,i=Math.hypot(a-n.position.x,o-n.position.y,s-n.position.z);return t*this.eng.post.h/(2*Math.tan(n.fov*Math.PI/360)*Math.max(.5,i))}};function es(e,t,a,o,s){let n=(d,p)=>{let u=[];for(let m=0;m<d-1;m+=p)u.push(m);return u.push(d-1),u},i=n(e,a),r=n(t,o),l=(i.length-1)*(r.length-1)*6,c=e*t>65535?new Uint32Array(l):new Uint16Array(l),h=0,f=(d,p)=>{let u=r[p]*e+i[d],m=r[p+1]*e+i[d],g=r[p]*e+i[d+1],b=r[p+1]*e+i[d+1];c[h++]=u,c[h++]=m,c[h++]=g,c[h++]=g,c[h++]=m,c[h++]=b};if(s)for(let d=0;d<i.length-1;d++)for(let p=0;p<r.length-1;p++)f(d,p);else for(let d=0;d<r.length-1;d++)for(let p=0;p<i.length-1;p++)f(p,d);return{index:c,cols:i.length-1,perCol:(r.length-1)*6,X:i}}function cr(e,t,a=0){return e.aspect*Math.tan(e.fov*Math.PI/360)*Math.hypot(e.position.z-t,e.position.y+a)}var Mt=null,j1=e=>{Mt=e},fr=(e,t)=>Mt?Mt.nav.base(e,t):0;function au(e,t,a){let o=e.length,s=hr(e[0]),n=hr(e[o-1]),i=eu.get(e);if(!i||i.n!==o||i.f[0]!==s[0]||i.f[1]!==s[1]||i.f[o*2-2]!==n[0]||i.f[o*2-1]!==n[1]){let c=new Float64Array(o*2);e.forEach((h,f)=>{let d=hr(h);c[f*2]=d[0],c[f*2+1]=d[1]}),eu.set(e,i={n:o,f:c})}let r=i.f,l=1e18;for(let c=0;c<o*2-2;c+=2){let h=r[c],f=r[c+1],d=r[c+2]-h,p=r[c+3]-f,u=((t-h)*d+(a-f)*p)/(d*d+p*p||1);u=u<0?0:u>1?1:u;let m=h+d*u-t,g=f+p*u-a,b=m*m+g*g;b<l&&(l=b)}return o<2?1e9:Math.sqrt(l)}var eu=new WeakMap,hr=e=>Array.isArray(e)?e:[e.x,e.z],$4=(e,t,a)=>y0((a-e)/(t-e));function ts(e,t,a=0){let o=(l,c)=>{let h=Math.imul(l,374761393)+Math.imul(c,668265263)+a*1274126177|0;return h=Math.imul(h^h>>>13,1274126177),((h^h>>>16)>>>0)/4294967296},s=Math.floor(e),n=Math.floor(t),i=y0(e-s),r=y0(t-n);return Ze(Ze(o(s,n),o(s+1,n),i),Ze(o(s,n+1),o(s+1,n+1),i),r)}var po=(e,t,a=0,o=4)=>{let s=0,n=.5,i=0;for(let r=0;r<o;r++)s+=n*ts(e,t,a+r*31),i+=n,n*=.5,e*=2.03,t*=2.03;return s/i};function as(e,t,a,o){let s=[],n=Math.max(1,Math.round((t-e)/a));for(let i=0;i<=n;i++)s.push(e+(t-e)*i/n);if(o>0){let i=a,r=0;for(;r<o;)i=Math.min(i*1.45,90),r=Math.min(o,r+i),s.push(t+r),s.unshift(e-r)}return s}function I1(e,t,a){let o=e.length,s=t.length,n=new Float32Array(o*s*3),i=new(o*s>65535?Uint32Array:Uint16Array)((o-1)*(s-1)*6),r=0;for(let c of t)for(let h of e)n[r++]=h,n[r++]=a?a(h,c):0,n[r++]=c;r=0;for(let c=0;c<s-1;c++)for(let h=0;h<o-1;h++){let f=c*o+h;i[r++]=f,i[r++]=f+o,i[r++]=f+1,i[r++]=f+1,i[r++]=f+o,i[r++]=f+o+1}let l=new W.BufferGeometry;return l.setAttribute("position",new W.BufferAttribute(n,3)),l.setIndex(new W.BufferAttribute(i,1)),l}var W4=`
uniform sampler2DArray tAlb, tNrm; uniform sampler2D tNoise;
varying vec3 vGW;
vec2 rot2(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(p.x*c-p.y*s,p.x*s+p.y*c); }
// L = (层号, 每米重复, 有机?, 法线强度)
void layerAt(vec4 L, float rot, vec2 p, vec2 dx, vec2 dy, float mixn, out vec4 a, out vec4 n){
  vec2 u=rot2(p,rot)*L.y, ux=rot2(dx,rot)*L.y, uy=rot2(dy,rot)*L.y;
  a=textureGrad(tAlb,vec3(u,L.x),ux,uy); n=textureGrad(tNrm,vec3(u,L.x),ux,uy);
  if(L.z>.5){ // 有机材质：旋转放大后再采一次，按低频噪声混，去掉重复感
    vec2 v=rot2(u,2.4)*.61+.37; vec4 a2=textureGrad(tAlb,vec3(v,L.x),rot2(ux,2.4)*.61,rot2(uy,2.4)*.61), n2=textureGrad(tNrm,vec3(v,L.x),rot2(ux,2.4)*.61,rot2(uy,2.4)*.61);
    n2.xy=rot2(n2.xy-.5,-2.4)+.5; float k=smoothstep(.35,.65,mixn); a=mix(a,a2,k); n=mix(n,n2,k); }
  a.rgb*=a.rgb;
}
float cloudShade(vec2 p){ vec2 q=(p-eDrift.zw*1.6)/95.; float c=texture2D(tNoise,q).r*.65+texture2D(tNoise,q*2.7+.3).r*.35; return 1.-uEnv[5].w*smoothstep(.48,.66,c); }
`,N4=`
  vec3 gN0=normalize((vec4(normal,0.)*viewMatrix).xyz);
  normal=normalize((viewMatrix*vec4(normalize(gN0+vec3(gNrm.x,0.,gNrm.y)),0.)).xyz);
`,G4=`
  { vec3 V=normalize(cameraPosition-vGW); vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz); float f=pow(1.-clamp(dot(V,wn),0.,1.),4.); float gl=(1.-gRough); vec3 sk=mix(eHorizon,eZenith,.35);
    outgoingLight=mix(outgoingLight,sk,clamp(f*gl*gl*.8+gWet*(.05+.55*f),0.,.75)); outgoingLight*=cloudShade(vGW.xz); }
`;function ou(e){let{alb:t,nrm:a}=P1(Mt.renderer),o=new W.MeshStandardMaterial({roughness:.9,metalness:0,...e.mat}),s={tAlb:{value:t},tNrm:{value:a},tNoise:{value:u0()},...e.uniforms};return o.onBeforeCompile=n=>{Object.assign(n.uniforms,s),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGW;`+(e.vPars||"")).replace("#include <fog_vertex>",`#include <fog_vertex>
vGW=(modelMatrix*vec4(transformed,1.)).xyz;`+(e.vMain||"")),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
`+W4+(e.fPars||"")).replace("#include <map_fragment>",e.fMain).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(gRough,.05,1.);").replace("#include <normal_fragment_maps>",N4).replace("#include <opaque_fragment>",G4+`
#include <opaque_fragment>`)},o.customProgramCacheKey=()=>"ground:"+e.key,o.userData.uni=s,o}var su=(e,t={},a)=>{let o=bn[e];if(!o)throw new Error("[env] 未知地面材质 "+e+"，可用："+Object.keys(bn));return new W.Vector4(o[0],1/(t[e]||o[1]),o[2],o[3])};function U4(e={}){let t=Mt?.map,a=e.size||(t?[t.size[0]+24,t.size[1]+24]:[60,60]),[o,s]=e.center||[0,0],n=e.height||fr,i=(e.layers||["grass","dirt"]).slice(0,8),r=e.splat||(()=>({[i[0]]:1})),l=e.outer||i[0],c=(e.seg||.5)*(Mt?.Q.detail<1?1.4:1),h=e.apron||0,f=o-a[0]/2,d=s-a[1]/2,p=e.farY??0,u=h?(E,C)=>{let R=Math.max(Math.abs(E-o)-a[0]/2,Math.abs(C-s)-a[1]/2);return R<=0?n(E,C):Ze(n(E,C),p,y0(R/Math.min(45,h*.5)))}:n,m=I1(as(f,f+a[0],c,h),as(d,d+a[1],c,h),u);m.computeVertexNormals();let g=e.splatRes||3,b=Math.min(1024,Math.ceil(a[0]*g)),x=Math.min(1024,Math.ceil(a[1]*g)),v=[new Uint8Array(b*x*4),new Uint8Array(b*x*4)],w=Math.max(0,i.indexOf(l));for(let E=0;E<x;E++)for(let C=0;C<b;C++){let R=f+(C+.5)/b*a[0],P=d+(E+.5)/x*a[1],L=r(R,P)||{},H=h?y0(Math.min(C,E,b-1-C,x-1-E)/g/6):1,N=(E*b+C)*4,j=0,K=i.map(U=>{let A=Math.max(0,L[U]||0);return j+=A,A});j<=0&&(K[0]=1,j=1);for(let U=0;U<i.length;U++)v[U>>2][N+(U&3)]=255*Ze(U===w?1:0,K[U]/j,H)}let y=v.map(E=>{let C=new W.DataTexture(E,b,x);return C.magFilter=C.minFilter=W.LinearFilter,C.needsUpdate=!0,C}),k=i.length,M=e.tint||{},T=e.rot||{},z=ou({key:"g"+k,uniforms:{tS0:{value:y[0]},tS1:{value:y[1]},uRect:{value:new W.Vector4(f,d,a[0],a[1])},uWarp:{value:e.warp??.5},uL:{value:i.map(E=>su(E,e.tile))},uTint:{value:i.map(E=>new W.Color(M[E]||"#ffffff"))},uRot:{value:i.map(E=>T[E]||0)}},fPars:`#define NL ${k}
uniform sampler2D tS0,tS1; uniform vec4 uRect; uniform float uWarp; uniform vec4 uL[NL]; uniform vec3 uTint[NL]; uniform float uRot[NL];`,fMain:`
      vec2 gP=vGW.xz, gdx=dFdx(gP), gdy=dFdy(gP); vec4 nA=texture2D(tNoise,gP/21.), nB=texture2D(tNoise,gP/5.3+.37), nC=texture2D(tNoise,gP/63.+.11);
      vec2 suv=(gP+(vec2(nB.r,nB.b)-.5)*uWarp*2.-uRect.xy)/uRect.zw; vec4 s0=texture2D(tS0,suv), s1=texture2D(tS1,suv);
      vec3 gCol=vec3(0.); vec2 gNrm=vec2(0.); float gRough=0., gW=0., gH=0.;
      for(int i=0;i<NL;i++){ float w=i<4?s0[i]:s1[i-4]; if(w<.015) continue; vec4 a,nn; layerAt(uL[i],uRot[i],gP,gdx,gdy,nA.r,a,nn);
        w=pow(w*(.28+a.a),3.); vec3 c=a.rgb*uTint[i]; if(uL[i].z<.5) c*=.86+.28*fract(nn.a*7.3+floor(nC.r*3.)*.37); // 每块石头深浅不同
        gCol+=c*w; gNrm+=(nn.xy-.5)*2.*uL[i].w*w; gRough+=nn.z*w; gH+=a.a*w; gW+=w; }
      gCol/=gW; gNrm/=gW; gRough/=gW; gH/=gW;
      // 大尺度色彩起伏：一片偏黄、一片偏青，像画出来的
      gCol*=mix(vec3(.80,.86,.92),vec3(1.16,1.10,.98),nA.r*.6+nC.r*.4); gCol*=.9+.2*nB.g;
      float gWet=uEnv[11].w; if(gWet>.01){ float pud=smoothstep(.62,.45,gH+nA.b*.5)*gWet; gCol*=mix(1.,.62,gWet*.8); gRough=mix(gRough,mix(.42,.08,pud),gWet*.85); gNrm*=1.-pud*.9; gWet=gWet*(.35+.65*pud); }
      diffuseColor.rgb*=gCol;`}),q=new W.Mesh(m,z);return q.receiveShadow=!0,q.castShadow=e.castShadow??!1,q.name="ground",q.userData.noReflect=!0,Mt&&(Mt.nav.surf=(E,C)=>{let R=r(E,C)||{},P=i[0],L=-1;for(let H in R)R[H]>L&&(L=R[H],P=H);return H1[P]||P}),q.userData.dispose=()=>y.forEach(E=>E.dispose()),q}var H1={grass:"grass",forest:"grass",paddy:"grass",dirt:"dirt",sand:"dirt",gravel:"dirt",slab:"stone",cobble:"stone",bluestone:"stone",concrete:"stone",snow:"snow",planks:"wood",carpet:"carpet",paper:"paper"};function F1(e){let t=e.width||2.4,a=e.height||fr,o=e.points.map(x=>{let[v,w]=hr(x);return new W.Vector3(v,0,w)}),s=e.smooth===!1?null:new W.CatmullRomCurve3(o,!!e.closed,"centripetal"),n=[];if(s){let x=s.getLength(),v=Math.max(2,Math.ceil(x/.4));for(let w=0;w<=v;w++)n.push(s.getPointAt(w/v))}else for(let x=0;x<o.length-1;x++){let v=Math.max(1,Math.ceil(o[x].distanceTo(o[x+1])/.4));for(let w=x?1:0;w<=v;w++)n.push(o[x].clone().lerp(o[x+1],w/v))}let i=8,r=[],l=[],c=[],h=[],f=0,d=e.edge??.25,p=t/2+d;for(let x=0;x<n.length;x++){let v=n[Math.max(0,x-1)],w=n[Math.min(n.length-1,x+1)],y=w.x-v.x,k=w.z-v.z,M=Math.hypot(y,k)||1,T=-k/M,z=y/M;x&&(f+=n[x].distanceTo(n[x-1]));for(let q=0;q<=i;q++){let E=(q/i*2-1)*p,C=n[x].x+T*E,R=n[x].z+z*E;r.push(C,a(C,R)+(e.y??.03),R),l.push(E,f),c.push(T,z)}if(x)for(let q=0;q<i;q++){let E=(x-1)*(i+1)+q,C=E+i+1;h.push(E,E+1,C,E+1,C+1,C)}}let u=new W.BufferGeometry;if(u.setAttribute("position",new W.Float32BufferAttribute(r,3)),u.setAttribute("puv",new W.Float32BufferAttribute(l,2)),u.setAttribute("ptg",new W.Float32BufferAttribute(c,2)),u.setIndex(h),u.computeVertexNormals(),u.attributes.normal.getY(0)<0){for(let x=0;x<h.length;x+=3){let v=h[x];h[x]=h[x+1],h[x+1]=v}u.setIndex(h),u.computeVertexNormals()}let m=e.mat||"slab",g=ou({key:"path",mat:{transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2},uniforms:{uL1:{value:su(m,{[m]:e.tile})},uTint1:{value:new W.Color(e.tint||"#ffffff")},uHalf:{value:new W.Vector3(t/2,d,f)}},vPars:"attribute vec2 puv,ptg; varying vec4 vPv;",vMain:"vPv=vec4(puv,ptg);",fPars:"uniform vec4 uL1; uniform vec3 uTint1,uHalf; varying vec4 vPv;",fMain:`
      vec2 gP=vPv.xy; vec4 a,nn; vec4 nA=texture2D(tNoise,vGW.xz/21.), nB=texture2D(tNoise,vGW.xz/3.1), nC=texture2D(tNoise,vGW.xz/63.+.11);
      layerAt(uL1,0.,gP,dFdx(gP),dFdy(gP),nA.r,a,nn); vec3 gCol=a.rgb*uTint1; if(uL1.z<.5) gCol*=.86+.28*fract(nn.a*7.3+.2);
      vec2 tn=(nn.xy-.5)*2.*uL1.w; vec2 gNrm=vPv.zw*tn.x+vec2(-vPv.w,vPv.z)*tn.y*-1.; float gRough=nn.z, gH=a.a;
      gCol*=mix(vec3(.80,.86,.92),vec3(1.14,1.09,.98),nA.r*.6+nC.r*.4);
      float ed=min((uHalf.x+uHalf.y-abs(vPv.x)), min(vPv.y,uHalf.z-vPv.y)+uHalf.y*.6)/max(.01,uHalf.y*2.); float al=smoothstep(.38,.62,ed+(nB.r-.5)*.7+(gH-.5)*.7); diffuseColor.a*=al;
      gCol*=.72+.28*smoothstep(.4,1.4,ed);
      float gWet=uEnv[11].w; if(gWet>.01){ float pud=smoothstep(.62,.45,gH+nA.b*.5)*gWet; gCol*=mix(1.,.62,gWet*.8); gRough=mix(gRough,mix(.34,.06,pud),gWet*.85); gNrm*=1.-pud*.9; gWet=gWet*(.35+.65*pud); }
      diffuseColor.rgb*=gCol;`}),b=new W.Mesh(u,g);if(b.receiveShadow=!0,b.renderOrder=-5+(e.order||0)*.1,b.name="path",b.userData.noReflect=!0,b.userData.surface=H1[m],Mt&&e.surface!==!1){let x=Mt.nav.surf,v=n.filter((w,y)=>y%3===0||y===n.length-1);Mt.nav.surf=(w,y)=>au(v,w,y)<t/2?H1[m]||m:x?.(w,y)||"dirt"}return b}function V4(e,t,a,o=2){let s=_t(t),n=[],i=[],r=[],l=[];for(let h=0;h<e;h++){let f=s()*6.283,d=Math.sqrt(s())*a,p=Math.cos(f)*d,u=Math.sin(f)*d,m=s()*6.283,g=.024+s()*.02,b=.55+s()*.45,x=.12+s()*.3,v=Math.cos(f+s())*x,w=Math.sin(f+s())*x,y=Math.cos(m)*g,k=Math.sin(m)*g,M=n.length/3,T=s();for(let q=0;q<o;q++){let E=q/o,C=E*E;n.push(p-y*(1-E*.5)+v*C*b,E*b,u-k*(1-E*.5)+w*C*b,p+y*(1-E*.5)+v*C*b,E*b,u+k*(1-E*.5)+w*C*b),i.push(v,1,w,v,1,w),l.push(T,T)}n.push(p+v*b,b,u+w*b),i.push(v,1,w),l.push(T);for(let q=0;q<o-1;q++){let E=M+q*2;r.push(E,E+1,E+2,E+1,E+3,E+2)}let z=M+(o-1)*2;r.push(z,z+1,z+2)}let c=new W.BufferGeometry;return c.setAttribute("position",new W.Float32BufferAttribute(n,3)),c.setAttribute("normal",new W.Float32BufferAttribute(i,3)),c.setAttribute("aT",new W.Float32BufferAttribute(l,1)),c.setIndex(r),c}function X4(){let e=[],t=[],a=[],o=[],s=(c,h,f,d)=>(e.push(c,h,f),t.push(c*3,1,f*3),a.push(d),e.length/3-1);o.push(s(-.01,0,0,-1),s(.01,0,0,-1),s(0,1,0,-1));let n=s(0,.985,0,2),i=.085;for(let c=0;c<5;c++){let h=c*1.2566,f=h+.42,d=h-.42;o.push(n,s(Math.cos(d)*i*.8,1,Math.sin(d)*i*.8,.3),s(Math.cos(h)*i*1.15,1.03,Math.sin(h)*i*1.15,1),n,e.length/3-1,s(Math.cos(f)*i*.8,1,Math.sin(f)*i*.8,.3))}let r=s(-.026,1.03,-.026,2);s(.026,1.03,-.026,2),s(0,1.035,.032,2),o.push(r,r+2,r+1);let l=new W.BufferGeometry;return l.setAttribute("position",new W.Float32BufferAttribute(e,3)),l.setAttribute("normal",new W.Float32BufferAttribute(t,3)),l.setAttribute("aT",new W.Float32BufferAttribute(a,1)),l.setIndex(o),l}function tu(e,t,a){let o=new W.MeshLambertMaterial({side:W.DoubleSide}),s={tNoise:{value:u0()},gA:{value:new W.Color(t[0])},gB:{value:new W.Color(t[1])},gC:{value:new W.Color(t[2])},uStiff:{value:a}};return o.onBeforeCompile=n=>{Object.assign(n.uniforms,s),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
      attribute vec4 aI; attribute vec4 aS; attribute float aT; varying vec3 vGc; varying vec2 vGk; uniform sampler2D tNoise; uniform vec3 gA,gB,gC; uniform float uStiff;`).replace("#include <begin_vertex>",`
      float ca=cos(aI.w), sa=sin(aI.w); vec3 lp=position; float hh=lp.y; lp.xz=mat2(ca,sa,-sa,ca)*lp.xz*aS.x; lp.y*=aS.y;
      vec2 root=aI.xz+lp.xz; vec2 wd=windAt(root)*uStiff; float bend=hh*hh*aS.y; vec2 dp=wd*bend*.55; float sq=1.;
      for(int i=0;i<3;i++){ vec4 q=uEnv[12+i]; vec2 d=root-q.xy; float l=length(d); float f=q.w*(1.-smoothstep(q.z*.25,q.z,l))*step(abs(aI.y-ePlayer.y),1.); dp+=d/(l+.05)*f*.34*hh*min(1.,aS.y*2.5); sq=min(sq,1.-.62*f); }
      vec3 transformed=vec3(root.x+dp.x, aI.y+lp.y*sq-dot(dp,dp)*.35, root.y+dp.y);`).replace("#include <fog_vertex>",`#include <fog_vertex>
      float mA=texture2DLodEXT(tNoise,aI.xz/21.,0.).r, mC=texture2DLodEXT(tNoise,aI.xz/63.+.11,0.).r; vec3 mac=mix(vec3(.80,.86,.92),vec3(1.16,1.10,.98),mA*.6+mC*.4);
      ${e?"vGc=aT<-.5?gA*(.6+.6*hh):aT>1.5?vec3(.85,.55,.08):aS.w>.66?mix(gC,vec3(1.),.35*aT):aS.w>.33?mix(gB,vec3(1.),.3*aT):mix(vec3(.92),vec3(1.),aT);":"vec3 cl=mix(gA,gB,smoothstep(0.,.75,hh)); cl=mix(cl,gC,smoothstep(.55,1.,hh)*(.25+.5*aT)); cl=mix(cl,gC*vec3(1.15,.98,.6),step(.86,aS.w)*hh*.6); vGc=cl*mac*(.86+.28*aS.z);"}
      vGk=vec2(hh,dot(wd,wd));`).replace("#include <defaultnormal_vertex>",`#include <defaultnormal_vertex>
transformedNormal=normalize((viewMatrix*vec4(normalize(normal*vec3(.6,1.,.6)),0.)).xyz);`),n.vertexShader=n.vertexShader.replaceAll("texture2DLodEXT","textureLod"),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vGc; varying vec2 vGk; uniform sampler2D tNoise;`).replace("#include <map_fragment>","diffuseColor.rgb=vGc*mix(.66,1.12,smoothstep(0.,.6,vGk.x));").replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal; float faceDirection=1.;").replace("#include <opaque_fragment>",`outgoingLight+=vGc*eLightCol*vGk.x*vGk.x*(1.-eLightDir.y)*.085*getShadowMaskApprox();
#include <opaque_fragment>`).replace("void main() {",`float getShadowMaskApprox(){ return 1.; }
void main() {`)},o.customProgramCacheKey=()=>"grass"+(e?1:0),o}function O1(e={}){let t=Mt?.map,a=e.area||{x:0,z:0,w:t.size[0]+8,d:t.size[1]+8},o=e.y||fr,s=_t(e.seed||11),n=e.mask||(()=>1),i=e.height??.3,r=e.vary??.5,l=e.chunk||11,c=new W.Group;c.name="grass",c.userData.noReflect=!0;let h=(p,u,m,g,b)=>{let x=Math.max(1,Math.round(a.w/l)),v=Math.max(1,Math.round(a.d/l)),w=a.w/x,y=a.d/v;for(let k=0;k<v;k++)for(let M=0;M<x;M++){let T=[],z=[],q=Math.round(w*y*m),E=a.x-a.w/2+M*w,C=a.z-a.d/2+k*y,R=1e9,P=-1e9;for(let j=0;j<q;j++){let K=E+s()*w,U=C+s()*y,A=n(K,U);if(A<=.02||s()>A)continue;let F=o(K,U),G=.75+.5*po(K*.22,U*.22,5,2)*1.4-.25;R=Math.min(R,F),P=Math.max(P,F),T.push(K,F,U,s()*6.283),z.push(b*(.8+s()*.5),g*G*(1-r/2+s()*r)*(.55+.45*A),s(),s())}if(!T.length)continue;let L=new W.InstancedBufferGeometry;for(let j in p.attributes)L.setAttribute(j,p.attributes[j]);L.setIndex(p.index),L.setAttribute("aI",new W.InstancedBufferAttribute(new Float32Array(T),4)),L.setAttribute("aS",new W.InstancedBufferAttribute(new Float32Array(z),4));let H=T.length/4;L.instanceCount=H,L.boundingSphere=new W.Sphere(new W.Vector3(E+w/2,(R+P)/2+g/2,C+y/2),Math.hypot(w,y)/2+g+.4);let N=new W.Mesh(L,u);N.receiveShadow=!0,N.userData.n=H,N.userData.noReflect=!0,c.add(N)}},f=e.colors||["#64832f","#94b348","#cfd87e"];h(V4(e.blades||6,3,e.spread??.16,i>.7?3:2),tu(!1,f,e.stiff??1),e.density??5,i,1);let d=e.flowers;if(d){let p=d.colors||["#f2b8cc","#e9d36a"];h(X4(),tu(!0,[f[0],p[0],p[1]||p[0]],.8),d.density??.25,d.height??.34,d.size??1)}return c.userData.quality=p=>c.children.forEach(u=>{u.geometry.instanceCount=Math.ceil(u.userData.n*p)}),Mt&&c.userData.quality(Mt.Q.grass),c}var $1=`
vec3 skyBase(vec3 d){ // d 已展平：y=0 是地平线
  float e=max(d.y,0.); vec3 c=mix(eHorizon,eZenith,1.-exp(-e*8.5)); 
  float sd=max(0.,dot(d,eSunDir)); vec2 q=d.xz*eSunDir.xz; float az=max(0.,(q.x+q.y)/(length(d.xz)*length(eSunDir.xz)+1e-4));
  c+=eGlow.rgb*eGlow.w*(pow(sd,900.)*.9+pow(sd,90.)*.5+pow(sd,14.)*.2+pow(az,5.)*exp(-e*7.)*.30); return c; }
`,K4="vec3 flatten_(vec3 d){ float t=uEnv[0].z, c=cos(t), s=sin(t); return vec3(d.x, d.y*c-d.z*s, d.y*s+d.z*c); }";function Q4(e={}){let t=new W.BufferGeometry;t.setAttribute("position",new W.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let a=new W.ShaderMaterial({depthWrite:!1,uniforms:{tNoise:{value:u0()},uCir:{value:e.cirrus??1}},vertexShader:`#include <common>
varying vec3 vD; void main(){ vec4 p=vec4(position.xy,1.,1.); gl_Position=p; vec3 v=vec3(p.x/projectionMatrix[0][0],p.y/projectionMatrix[1][1],-1.); vD=transpose(mat3(viewMatrix))*v; }`,fragmentShader:Rt+$1+K4+`
      varying vec3 vD; uniform sampler2D tNoise; uniform float uCir;
      void main(){ vec3 d=flatten_(normalize(vD)); if(eMirror) d.y=abs(d.y); float e=d.y; vec3 c=skyBase(d);
        // 星星：天空格子里撒点，亮的会眨
        float st=uEnv[8].w; if(st>.01&&e>0.){ vec2 q=vec2(atan(d.x,-d.z)*46.,e*50.); vec2 i=floor(q),f=fract(q)-.5; float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),k=fract(h*57.3); vec2 o=(vec2(h,k)-.5)*.7; float s=smoothstep(.10*(.35+k),.0,length(f-o))*step(.62,h); s*=.55+.45*sin(eTime*(1.+k*3.)+h*40.); c+=vec3(.85,.92,1.)*s*st*(.35+1.9*k*k)*smoothstep(.0,.07,e); 
          float mw=exp(-pow((d.x*.8+e*1.3-.52)*4.2,2.)); c+=mw*st*vec3(.10,.12,.2)*(.4+texture2D(tNoise,vec2(d.x,e)*1.7).r)*smoothstep(.02,.25,e); }
        // 日月轮
        float R=eSunDir.y>-.05?uEnv[6].w*.022:0.; if(R>0.){ float a=acos(clamp(dot(d,eSunDir),-1.,1.)); vec2 mp=(d.xy-eSunDir.xy)/R; float disc=smoothstep(R,R*.93,a); float mar=1.; if(st>.3) mar=.82+.26*smoothstep(.35,.6,texture2D(tNoise,mp*.14+.2).r); c=mix(c,mix(eGlow.rgb,vec3(1.),.65)*(st>.3?1.75*mar:14.),disc); }
        // 卷云
        float cv=uEnv[9].w; if(e>.004&&uCir>0.){ vec2 u=d.xz/(e+.12)*.11+eTime*.0011*eWind.xy; float n=texture2D(tNoise,u*vec2(.55,1.5)).r*.55+texture2D(tNoise,u*vec2(1.6,3.6)+.4).r*.3+texture2D(tNoise,u*vec2(4.,8.)).b*.15; float a=smoothstep(.68-cv*.36,1.02-cv*.3,n)*smoothstep(.01,.12,e)*.72*uCir; vec3 cc=mix(eAmb*2.2+eHorizon*.35,vec3(1.)*max(max(eHorizon.r,eHorizon.g),eHorizon.b)*1.08+eGlow.rgb*eGlow.w*.25*pow(max(0.,dot(d,eSunDir)),6.),.72); c=mix(c,cc,a*.8); }
        c=mix(eFogCol,c,smoothstep(-.012,.05+uEnv[11].z*.05,e)*.8+.2*step(.0,e));
        gl_FragColor=vec4(c,1.); }`}),o=new W.Mesh(t,a);return o.frustumCulled=!1,o.renderOrder=900,o.name="sky",o}var Z4=`
  uniform sampler2D tNoise; varying vec2 vP; varying vec4 vS; varying vec3 vW; varying float vDp;
  float dens(vec2 p){ // p: -1..1 x 0..1，平底积云
    vec2 q=p*vS.xy*.5+vS.z*vec2(3.1,1.7); float t=eTime*.006*(1.+eWind.z); 
    float n=texture2D(tNoise,q*.105+vec2(t,0.)).r*.6+texture2D(tNoise,q*.29+vec2(t*1.6,t*.4)).r*.27+texture2D(tNoise,q*.8-vec2(t,0.)).b*.17;
    float env=1.-pow(abs(p.x),2.2); float bump=.62+.38*sin(p.x*4.+vS.z*9.)*sin(p.x*7.3+vS.z*4.); env*=smoothstep(1.02,.12,p.y/max(.15,bump)); env*=smoothstep(-.02,.16,p.y+(n-.5)*.16); return env*1.12+n*.95-1.12; }
  void main(){ float d=dens(vP); float a=smoothstep(.0,.2,d); if(a<.01) discard;
    vec2 L=normalize(vec2(eSunDir.x*1.2+eLightDir.x*.6,.75)); float d2=dens(vP+L*vec2(.09,.13)), d3=dens(vP+L*vec2(.2,.3)); float sh=clamp(.5+(d-d2)*1.5+(d-d3)*.8,0.,1.); sh=mix(sh,1.,smoothstep(.35,.0,d)*.4); sh*=.62+.5*smoothstep(.0,.7,vP.y);
    float lum=max(eHorizon.r,max(eHorizon.g,eHorizon.b)); vec3 dark=mix(eAmb*1.5+eZenith*.22,eHorizon,.34), lite=mix(vec3(lum*1.08),eLightCol*.36+eAmb*.9,.55); vec3 c=mix(dark,lite,clamp(sh,0.,1.));
    float sd=pow(max(0.,dot(normalize(vec3(vW.x-cameraPosition.x,0.,vW.z-cameraPosition.z)),normalize(vec3(eSunDir.x,0.,eSunDir.z)))),10.); c+=eGlow.rgb*eGlow.w*sd*(.18+.5*smoothstep(.25,.0,d));
    c=mix(c,eFogCol,vS.w*(1.-.5*vP.y)); gl_FragColor=vec4(c,a*(1.-vS.w*.35)); }`;function Y4(e={}){let t=_t(e.seed||5),a=e.z??-1080,o=(l,c)=>{let h=l??c;return Array.isArray(h)?h[0]+t()*(h[1]-h[0]):h},s=e.list||Array.from({length:e.count??7},(l,c)=>{let h=e.x||[-620,620],f=e.count??7;return{x:h[0]+(c+.2+t()*.6)/f*(h[1]-h[0]),y:o(e.y,[62,120]),z:a-t()*40,w:o(e.w,[160,330]),h:o(e.h,[42,80])}}),n=new W.InstancedBufferGeometry;n.setAttribute("position",new W.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),n.setIndex([0,1,2,0,2,3]),n.instanceCount=s.length,s.sort((l,c)=>l.z-c.z),n.setAttribute("aP",new W.InstancedBufferAttribute(new Float32Array(s.flatMap(l=>[l.x,l.y,l.z,l.haze??.22])),4)),n.setAttribute("aW",new W.InstancedBufferAttribute(new Float32Array(s.flatMap(l=>[l.w,l.h,l.seed??t()])),3));let i=new W.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:{tNoise:{value:u0()},uDr:{value:e.drift??.5}},vertexShader:`#include <common>
      attribute vec4 aP; attribute vec3 aW; varying vec2 vP; varying vec4 vS; varying vec3 vW; varying float vDp; uniform float uDr;
      void main(){ vP=position.xy; vS=vec4(aW.x/aW.y*2.,2.,aW.z,aP.w); vec3 w=aP.xyz+vec3(position.x*aW.x*.5+sin(eTime*.01*uDr+aW.z*6.)*15.*uDr,position.y*aW.y,0.); vW=w; vec4 v=viewMatrix*vec4(vistaBend(w),1.); vDp=-v.z; gl_Position=projectionMatrix*v; }`,fragmentShader:Rt+Z4}),r=new W.Mesh(n,i);return r.frustumCulled=!1,r.renderOrder=-30,r.name="clouds",r.userData.list=s,r}function J4(e={}){let t=e.layers??5,a=e.near??-300,o=e.far??-1e3,s=e.width??2e3,[n,i]=e.height||[14,108],r=e.seed||7,l=new W.Group;l.name="mountains";for(let c=0;c<t;c++){let h=t>1?c/(t-1):1,f=Ze(a,o,Math.pow(h,.85)),d=Ze(n,i,Math.pow(h,1.12)),p=-f*Ze(.22,.18,h),u=260,m=16,g=r+c*13,b=Ze(3.6,5.2,h)/-f,x=L=>{let H=L*b+g*3.7,N=Math.floor(H),j=0;for(let A=-1;A<2;A++){let F=N+A,G=F+.5+(ts(F,3,g)-.5)*.7,fe=.5+.5*ts(F,9,g),$=.75+.35*ts(F,5,g),V=Math.abs(H-G)/$;j=Math.max(j,fe*Math.max(0,1-Math.pow(V,1.12)*.82))}let K=po(L*b*5,1.5,g,4)-.5,U=1-Math.abs(po(L*b*9,4.5,g+5,3)*2-1);return d*Math.max(.12,j*.92+K*.3*(.35+j)+(U-.7)*.12)},v=new Float32Array((u+1)*(m+1)*3),w=new Float32Array((u+1)*(m+1)),y=0;for(let L=0;L<=m;L++)for(let H=0;H<=u;H++){let N=(H/u-.5)*s,j=L/m,K=x(N),U=1-Math.abs(po(N*b*3.2+j*.9*(ts(N*b,7,g)-.5)*4,j*1.3,g+3,4)*2-1),A=K*Math.pow(1-j,1.25)*1+(U-.55)*d*.34*Math.sin(j*3.14)*(1-j*.3);v[y]=N,v[y+1]=Math.max(-.6,A)-(L===m?1.5:0),v[y+2]=j*p+(U-.5)*p*.25*Math.sin(j*3.1),w[y/3]=U,y+=3}let k=new W.BufferGeometry;k.setAttribute("position",new W.BufferAttribute(v,3)),k.setAttribute("aA",new W.BufferAttribute(w,1));let M=es(u+1,m+1,1,1,!0),T=es(u+1,m+1,1,2,!0),z=es(u+1,m+1,2,2,!0),q=M;k.setIndex(new W.BufferAttribute(M.index,1)),k.computeVertexNormals();let E=(e.snow??.6)>0?We(h*1.5-.45+Math.max(0,.5-(e.snow??.6))*5,0,1):0,C=new W.ShaderMaterial({uniforms:{tNoise:{value:u0()},uH:{value:d},uHaze:{value:Ze(.16,.54,Math.pow(h,.8))},uSnow:{value:new W.Vector2(E,e.snow??.6)},uT:{value:h},cA:{value:new W.Color(e.forest||"#3c5a3c")},cB:{value:new W.Color(e.rock||"#6d7a86")}},vertexShader:`#include <common>
attribute float aA; varying vec3 vN,vW; varying float vA,vY; void main(){ vec3 transformed=position; vN=normalize(normal); vA=aA; vY=position.y;
#include <project_vertex>
vW=envWorld; }`,fragmentShader:Rt+`
        uniform sampler2D tNoise; uniform float uH,uHaze,uT; uniform vec2 uSnow; uniform vec3 cA,cB; varying vec3 vN,vW; varying float vA,vY;
        void main(){ float y=vY/uH; vec2 q=vec2(vW.x,vY*1.6+vW.z*.4)/uH; vec4 n1=texture2D(tNoise,q*.55), n2=texture2D(tNoise,q*2.3+.3);
          vec3 N=normalize(vN+vec3(n1.r-.5,0.,n2.r-.5)*vec3(1.3,0.,.7)); 
          vec3 c=mix(cA*(.62+.75*n2.r),cB*(.7+.5*n1.b),smoothstep(.34,.72,y+(n1.r-.5)*.5+(vA-.5)*.2)*(.35+.65*uT)); 
          float L=max(0.,dot(N,eLightDir)); float ridgeAO=.55+.6*vA; 
          vec3 lit=c*(eAmb*2.6*ridgeAO+eLightCol*(L*.42+.05));
          float sn=uSnow.x*smoothstep(uSnow.y-.12,uSnow.y+.16,y+(n1.r-.5)*.42+(n2.b-.5)*.22+(N.y-.5)*.3+(uEnv[15].w-.7)*-1.); lit=mix(lit,vec3(.93,.96,1.)*(eAmb*3.0+eLightCol*(L*.36+.10)),sn*.95);
          // 空气透视：越远越接近天空，山脚沉进雾里
          vec3 V=normalize(vW-cameraPosition); float sd=pow(max(0.,dot(normalize(V.xz),normalize(eSunDir.xz+1e-4))),6.); vec3 air=mix(mix(eHorizon,eZenith,.30+.12*(1.-uT)),eGlow.rgb,sd*.42*min(1.,eGlow.w)); 
          float hz=uHaze*(.78+uEnv[11].z*.35)*mix(1.12,.80,smoothstep(0.,1.,y)); lit=mix(lit,air,clamp(hz,0.,.94));
          float mist=exp(-max(0.,vY)/(uH*(.10+.26*uEnv[11].z)+.5)); lit=mix(lit,mix(eFogCol,air,.25),clamp(mist*(.45+.6*uEnv[11].z)*(.75+.5*n1.r),0.,.96));
          gl_FragColor=vec4(lit,1.); }`}),R=new W.Mesh(k,C);R.position.set(e.x||0,0,f),R.renderOrder=100+c,R.name="ridge"+c,R.frustumCulled=!1,l.add(R);let[P]=gn(R,{refl:z.index});if(R.userData.noProxy=!0,R.userData.quality=L=>{q=L>=1?M:L>.5?T:z,k.index.array!==q.index&&k.setIndex(new W.BufferAttribute(q.index,1))},R.userData.viewCull=L=>{let H=R.matrixWorld.elements,N=cr(L,H[14]-p*.15,0)+s/u*2,j=K=>(L.position.x+K*N-H[12])/H[0]/s+.5;for(let[K,U]of[[k,q],[P?.geometry,z]]){if(!K)continue;let A=Math.max(0,Math.floor(j(-1)*U.cols)),F=Math.min(U.cols,Math.ceil(j(1)*U.cols));K.setDrawRange(A*U.perCol,Math.max(0,F-A)*U.perCol)}},e.belt!==!1&&c>0){let L=c===Math.max(1,Math.round((t-1)*.5)),H=d*(L?.34:.26),N=L?d*.42:-d*.04,j=new W.Mesh(new W.PlaneGeometry(s,H,1,1).translate(0,H/2,0),e6(L,s/H));j.position.set(e.x||0,N,f+p*(L?.8:.62)+12),j.renderOrder=-40-c,j.frustumCulled=!1,j.name="belt"+c,l.add(j)}}return l.position.y=e.y||0,l}function e6(e,t){return new W.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:{tNoise:{value:u0()},uA:{value:e?1.05:.6},uAsp:{value:t}},vertexShader:`#include <common>
varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec3 transformed=position;
#include <project_vertex>
vW=envWorld; }`,fragmentShader:Rt+`uniform sampler2D tNoise; uniform float uA,uAsp; varying vec2 vU; varying vec3 vW;
      float f(vec2 u){ vec2 q=vec2(u.x*uAsp,u.y); float t=eTime*.004; return texture2D(tNoise,q*vec2(.055,.30)+vec2(t,0.)).r*.6+texture2D(tNoise,q*vec2(.17,.7)+vec2(t*1.7,.3)).r*.28+texture2D(tNoise,q*vec2(.5,1.5)+vec2(t*2.,.0)).b*.14; }
      void main(){ float n=f(vU); float gap=texture2D(tNoise,vec2(vU.x*uAsp*.012+eTime*.0006,.3)).r; float top=.30+1.15*(gap-.36); float e=smoothstep(0.,.34,vU.y+(n-.5)*.35)*smoothstep(top+.22,top-.22,vU.y+(n-.5)*.9); float a=e*smoothstep(.20,.52,n+e*.25)*smoothstep(.30,.50,gap)*uA; 
        float n2=f(vU+vec2(0.0006,.12)); float sh=clamp(.55+(n-n2)*2.2+vU.y*.5,0.,1.); float lum=max(eHorizon.r,max(eHorizon.g,eHorizon.b)); vec3 V=normalize(vW-cameraPosition); float sd=pow(max(0.,dot(normalize(V.xz),normalize(eSunDir.xz+1e-4))),6.);
        vec3 c=mix(mix(eAmb*1.8,eHorizon,.5),mix(vec3(lum*1.05),eLightCol*.34+eAmb,.5),sh)+eGlow.rgb*eGlow.w*sd*.22; gl_FragColor=vec4(c,clamp(a*1.15,0.,.95)); }`})}function t6(e={}){let t=_t(e.seed||21),a=e.z??-200,o=e.width??640,s=e.depth??34,n=e.height??2.4,i=new W.Group;i.name="farshore";let r=(y,k)=>n*y0(We(k/(s*.6),0,1))*(.6+.8*po(y*.03,k*.05,3,3))-.1,l=y=>(po(y*.018,2,8,3)-.5)*26,c=()=>new W.ShaderMaterial({vertexColors:!0,uniforms:{tNoise:{value:u0()}},vertexShader:`#include <common>
      attribute vec4 iP; attribute vec4 iS; varying vec3 vC,vN,vW,vL; varying float vR; 
      void main(){ vec3 p=position; vec3 n=normal; vC=color; vL=position; vR=0.;
      #ifdef INST
        float c=cos(iP.w),s=sin(iP.w); p*=iS.xyz; p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; if(color.g>color.r*1.12&&color.g>color.b*1.12){ p.x+=windAt(iP.xz*.1).x*p.y*.03; } p+=iP.xyz; vC*=.82+.36*fract(iS.w*7.7); vR=iS.w;
      #endif
      vec3 transformed=p; vN=n;
      #include <project_vertex>
      vW=envWorld; }`,fragmentShader:Rt+`varying vec3 vC,vN,vW,vL; varying float vR; uniform sampler2D tNoise;
      void main(){ vec3 N=normalize(vN); vec3 c=vC; 
        #ifndef INST
        float q=texture2D(tNoise,vW.xz*vec2(.012,.05)).r, q2=texture2D(tNoise,vW.xz*vec2(.05,.12)).r; c=mix(c,vec3(.50,.46,.16),smoothstep(.55,.7,q)*.8); c*=.75+.5*q2;
        #endif
        float wn=0.; vec3 l=c*(eAmb*2.5+eLightCol*(max(0.,dot(N,eLightDir))*.36+.03));
        #ifdef INST
        if(vC.r>.6&&vC.b>.5&&abs(N.y)<.3&&eLamp>.05){ vec2 g=vec2((vL.x+vL.z)*3.,vL.y*2.6); vec2 f=abs(fract(g)-.5); float on=step(.45,fract(sin(dot(floor(g),vec2(12.9,78.2))+vR*91.)*4375.5)); wn=on*step(max(f.x*1.2,f.y),.27)*eLamp; }
        #endif
        float dp=length(vW-cameraPosition); l=envFog(l,dp*.45,vW,vW-cameraPosition); l=mix(l,vec3(1.25,.58,.13),wn*.9); gl_FragColor=vec4(l,1.); }`}),h=[],f=[];for(let y=0;y<=110;y++)h.push((y/110-.5)*o);for(let y=0;y<=10;y++)f.push(-s*2.2+s*2.2*y/10);let d=I1(h,f,()=>0),p=d.attributes.position;for(let y=0;y<p.count;y++){let k=-p.getZ(y),M=p.getX(y);p.setY(y,k<.01?-.6:r(M,k)),p.setZ(y,p.getZ(y)+l(M))}d.computeVertexNormals();let u=new Float32Array(p.count*3),m=new W.Color("#7d9a4c");for(let y=0;y<p.count;y++)m.toArray(u,y*3);d.setAttribute("color",new W.BufferAttribute(u,3));let g=new W.Mesh(d,c());g.position.set(0,0,0),i.add(g);let b=(y,k)=>{if(!k.length)return;let M=new W.InstancedBufferGeometry;for(let L in y.attributes)M.setAttribute(L,y.attributes[L]);M.setIndex(y.index),M.setAttribute("iP",new W.InstancedBufferAttribute(new Float32Array(k.flatMap(L=>L.slice(0,4))),4)),M.setAttribute("iS",new W.InstancedBufferAttribute(new Float32Array(k.flatMap(L=>L.slice(4))),4)),M.instanceCount=k.length;let T=c();T.defines={INST:""};let z=new W.Mesh(M,T);z.frustumCulled=!1,i.add(z);let q=M.attributes.iP,E=M.attributes.iS,C=q.array.slice(),R=E.array.slice(),P="";z.userData.viewCull=L=>{let H=z.matrixWorld.elements,N=L.position.x-H[12],j=cr(L,H[14]-s*2.2)/H[0]+6,K=Math.round(N/2)+"|"+Math.round(j/2);if(K===P)return;P=K;let U=0;for(let A=0;A<k.length;A++)if(Math.abs(C[A*4]-N)<j+3){for(let F=0;F<4;F++)q.array[U*4+F]=C[A*4+F],E.array[U*4+F]=R[A*4+F];U++}M.instanceCount=U,q.needsUpdate=E.needsUpdate=!0}},x=[],v=[],w=e.villages??7;for(let y=0;y<w;y++){let k=((y+.5)/w-.5)*o*.86+(t()-.5)*o*.08,M=Math.round((e.houses??18)*(.6+t()*.8));for(let T=0;T<M;T++){let z=k+(t()+t()-1)*26,q=1.5+t()*s*.8;x.push([z,r(z,q)-.1,-q+l(z),(t()<.75?0:1.57)+(t()-.5)*.3,2.4+t()*1.6,1.9+t()*1.3,2+t()*.8,t()])}}for(let y=0;y<(e.trees??460);y++){let k=(t()-.5)*o,M=.8+t()*t()*s*1.6,T=1.1+t()*1.9,z=t()<.22;v.push([k,r(k,M)-.1,-M+l(k),t()*6,z?T*.5:T,z?T*2.3:T*1.15,z?T*.5:T,t()])}return b(a6(),x),b(o6(),v),i.position.set(e.x||0,e.y||0,a),i}function vn(e,t){e=e.index?e.toNonIndexed():e;let a=e.attributes.position.count,o=new Float32Array(a*3),s=new W.Color(t);for(let n=0;n<a;n++)s.toArray(o,n*3);return e.setAttribute("color",new W.BufferAttribute(o,3)),e.deleteAttribute("uv"),e}function nu(e){let t=new W.BufferGeometry;for(let a of["position","normal","color"]){let o=e.reduce((i,r)=>i+r.attributes[a].array.length,0),s=new Float32Array(o),n=0;for(let i of e)s.set(i.attributes[a].array,n),n+=i.attributes[a].array.length;t.setAttribute(a,new W.BufferAttribute(s,3))}return t}function a6(){let e=new W.CylinderGeometry(.001,.82,.5,4,1).rotateY(Math.PI/4).scale(1.02,1,1.05).translate(0,1.22,0),t=new W.BufferGeometry,a=.58,o=.6,s=.96,n=1.4;t.setAttribute("position",new W.Float32BufferAttribute([-a,s,o,a,s,o,a,n,0,-a,s,o,a,n,0,-a,n,0,a,s,-o,-a,s,-o,-a,n,0,a,s,-o,-a,n,0,a,n,0,-.5,1,.5,-.5,n-.02,0,-.5,1,-.5,.5,1,-.5,.5,n-.02,0,.5,1,.5],3)),t.computeVertexNormals(),e.dispose();let i=vn(t,"#4c5662"),r=i.attributes.color;for(let l=12;l<18;l++)r.setXYZ(l,.8,.78,.72);return nu([vn(new W.BoxGeometry(1,1,1).translate(0,.5,0),"#e9e5da"),i])}function o6(){return nu([vn(new W.SphereGeometry(.62,7,4).scale(1,.9,1).translate(0,.85,0),"#4f6f38"),vn(new W.SphereGeometry(.42,5,3).translate(.34,.62,.2),"#5f8040"),vn(new W.CylinderGeometry(.07,.1,.5,3,1,!0).translate(0,.2,0),"#5a4632")])}function s6(e={}){let t=Mt?.map,a=e.rect||{x:0,z:0,w:(t?.size[0]||60)+24,d:(t?.size[1]||40)+24},o=e.level??-.25,s=e.far??1100,n=e.height||fr,i=e.seg||1.2,r=e.posts||[],l=a.x-a.w/2,c=a.z-a.d/2,h=I1(as(l,l+a.w,i,s),as(c,c+a.d,i,s)),f=e.res||3,d=Math.min(768,Math.ceil(a.w*f)),p=Math.min(768,Math.ceil(a.d*f)),u=new Uint16Array(d*p*2),m=W.DataUtils.toHalfFloat;for(let E=0;E<p;E++)for(let C=0;C<d;C++){let R=l+(C+.5)/d*a.w,P=c+(E+.5)/p*a.d;u[(E*d+C)*2]=m(We(o-n(R,P),-2,8))}let g=new Float32Array(d*p).fill(3),b=d/a.w,x=p/a.d;for(let E of r){let C=E.r||.15,R=3+C,P=Math.max(0,Math.floor((E.x-R-l)*b)),L=Math.min(d-1,Math.ceil((E.x+R-l)*b)),H=Math.max(0,Math.floor((E.z-R-c)*x)),N=Math.min(p-1,Math.ceil((E.z+R-c)*x));for(let j=H;j<=N;j++)for(let K=P;K<=L;K++){let U=Math.hypot(l+(K+.5)/b-E.x,c+(j+.5)/x-E.z)-C,A=j*d+K;U<g[A]&&(g[A]=U)}}for(let E=0;E<d*p;E++)u[E*2+1]=m(g[E]);let v=new W.DataTexture(u,d,p,W.RGFormat,W.HalfFloatType);v.magFilter=v.minFilter=W.LinearFilter,v.needsUpdate=!0;let w=as(l,l+a.w,i,s).length,y=as(c,c+a.d,i,s).length,k=h.index,M=new W.BufferAttribute(es(w,y,2,2).index,1),T=e.color?1:0,z=new W.ShaderMaterial({transparent:!0,depthWrite:!0,uniforms:{tW:{value:hc()},tNoise:{value:u0()},tDepth:{value:v},tRef:{value:null},uRefOn:{value:0},uRect:{value:new W.Vector4(l,c,a.w,a.d)},uP:{value:new W.Vector4(e.swell??1,e.foam??1,e.clarity??1,T)},uCd:{value:new W.Color(e.color?.deep||"#14617f")},uCs:{value:new W.Color(e.color?.shallow||"#58b7a6")},uRes:{value:new W.Vector2(1,1)},uFar:{value:s>0?1:0}},vertexShader:`#include <common>
      uniform vec4 uP; varying vec3 vW,vB; varying float vDp,vWa; 
      void main(){ vec3 transformed=position; vec2 p=position.xz; float s=uP.x*(.012+.075*eWind.z*eWind.z); vec2 d=normalize(eWind.xy+1e-3); float t=eTime;
        float w=sin(dot(p,d)*.55-t*1.1)*.5+sin(dot(p,vec2(d.y,-d.x)*.4+d)*.9-t*1.5+1.)*.3+sin(p.x*1.3+p.y*.7+t*1.9)*.2; vWa=w; transformed.y+=w*s;
        #include <project_vertex>
        vW=envWorld; vB=vistaBend(envWorld); vDp=-mvPosition.z; }`,fragmentShader:Rt+$1+`
      uniform sampler2D tW,tNoise,tDepth,tRef; uniform float uRefOn,uFar; uniform vec4 uRect,uP; uniform vec3 uCd,uCs; uniform vec2 uRes; varying vec3 vW,vB; varying float vDp,vWa;
      void main(){ if(eMirror) discard; vec2 P=vW.xz; float t=eTime, wn=eWind.z; vec2 wd=normalize(eWind.xy+1e-3);
        vec2 du=(P-uRect.xy)/uRect.zw; vec2 dz=texture2D(tDepth,clamp(du,.002,.998)).rg; vec2 ed=abs(du-.5); float outk=smoothstep(.44,.5,max(ed.x,ed.y))*uFar; float dep=mix(dz.x,6.,outk), post=mix(dz.y,3.,outk);
        if(dep<-.12) discard;
        // 三层法线：大涌、中浪、碎波；远处压平防闪
        float far1=1./(1.+vDp*.012), far2=1./(1.+vDp*.035), far3=1./(1.+vDp*.09);
        vec3 a=texture2D(tW,P*.045-eDrift.xy*.020).rgb, b=texture2D(tW,P.yx*vec2(.11,-.11)+vec2(.3)-eDrift.yx*.032).rgb, c=texture2D(tW,P*.31-eDrift.xy*.075+a.xy*.05).rgb;
        vec2 n=(a.xy-.5)*.55*far1+(b.xy-.5)*.7*far2+(c.xy-.5)*.75*far3; float rg=uEnv[16].w; float amp=(.16+.95*rg)*(.45+.95*wn)*uP.x; amp=min(amp,1.5)*(.35+.65*smoothstep(0.,.7,dep)); n*=amp;
        // 桩子周围一圈圈涟漪
        if(post<1.4){ float k=sin(post*17.-t*3.2)*exp(-post*3.2); n+=k*.10*vec2(cos(P.x*3.),sin(P.y*3.)); }
        // 视线按弯曲“展平”，近处看得透、远处像镜子
        vec3 V=normalize(cameraPosition-vB); float al=clamp((uEnv[0].x-vW.z)/max(1.,uEnv[0].y),0.,uEnv[0].z); float ca=cos(al),sa=sin(al); V=vec3(V.x,V.y*ca-V.z*sa,V.y*sa+V.z*ca);
        vec3 N=normalize(vec3(n.x,1.,n.y)); float nv=clamp(dot(N,V),0.,1.); float F=.03+.97*pow(1.-nv,4.2); F=clamp(F*1.15+.05,0.,.94)*uEnv[17].w;
        vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 rc=skyBase(normalize(vec3(R.x,R.y*.8,R.z)));
        if(uRefOn>.5){ vec2 su=gl_FragCoord.xy/uRes; su.x=1.-su.x; vec2 off=vec2(-n.x*.045,-abs(n.y)*.10-n.y*.03)*clamp(26./vDp,.12,1.)*1.6; vec3 rf=texture2D(tRef,clamp(su+off,.001,.999)).rgb*.7+texture2D(tRef,clamp(su+off*1.9,.001,.999)).rgb*.3; rc=mix(rc,rf,.92); }
        vec3 dC=mix(eDeep,uCd,uP.w), sC=mix(eShallow,uCs,uP.w); float cl=uP.z; float dk=1.-exp(-max(0.,dep)*1.05/cl); vec3 body=mix(sC,dC,dk);
        body*=.92+.22*(a.z-.5)+.10*vWa; float sss=smoothstep(.55,.9,a.z*.6+b.z*.4)*(1.-dk*.4); body+=sC*sss*.16;
        body*=1.-.3*uEnv[5].w*smoothstep(.45,.7,texture2D(tNoise,(P-eDrift.zw*1.6)/95.).r);
        float alpha=clamp(1.-exp(-max(0.,dep+.03)*3.0/cl),0.,1.); alpha=mix(alpha*.93,.985,dk*dk);
        // 水底焦散
        float cau=pow(max(0.,1.-abs(texture2D(tW,P*.23+t*.018).b-texture2D(tW,P*.27-t*.021+.4).b)*3.4),5.); vec3 add=eLightCol*cau*.10*exp(-dep*2.2)*smoothstep(.02,.2,dep)*(1.-ePaper);
        vec3 col=mix(body,rc,F);
        // 光路：日/月方向的碎金。高频闪点 × 宽瓣 × 随距离收束
        vec3 S=normalize(vec3(eSunDir.x,max(.03,eSunDir.y),eSunDir.z)); vec3 N2=normalize(vec3(n.x*1.5+(c.x-.5)*.35,1.,n.y*1.5+(c.y-.5)*.35)); vec3 R2=reflect(-V,N2); float sp=max(0.,dot(normalize(R2),S));
        float az=max(0.,dot(normalize(-V.xz),normalize(S.xz))); float path=pow(az,mix(60.,240.,smoothstep(10.,120.,vDp))); vec2 sq=P*vec2(3.6,5.2)*mix(1.,.2,smoothstep(20.,140.,vDp)); float tw=texture2D(tNoise,sq*.09+eDrift.xy*.03).b*texture2D(tNoise,sq*.13-eDrift.yx*.041).b; float spark=smoothstep(.34,.52,tw+(c.z-.5)*.30);
        float g=eGlow.w; add+=eGlow.rgb*g*(pow(sp,260.)*2.6+pow(sp,40.)*.22+path*(.03+spark*2.6)*smoothstep(4.,26.,vDp)); 
        // 主光在碎波上的点点反光（只在近处，跟着法线走）
        vec2 m1=texture2D(tW,P*.83-eDrift.xy*.11).xy-.5, m2=texture2D(tW,P.yx*.61+t*.03).xy-.5; vec3 N3=normalize(vec3(n.x+(m1.x+m2.x)*.55,1.,n.y+(m1.y+m2.y)*.55)); vec3 Hf=normalize(V+eLightDir);
        add+=eLightCol*pow(max(0.,dot(N3,Hf)),420.)*1.1*(1.-smoothstep(16.,46.,vDp))*(1.-ePaper)*smoothstep(.05,.5,dep);
        // 岸边泡沫：两道往上推的水线 + 薄泡
        float fn=texture2D(tNoise,P*.16+eDrift.xy*.012).r*.6+texture2D(tNoise,P*.55-eDrift.xy*.02).b*.4; float sw=.5+.5*sin(t*.85+fn*4.); float ln1=smoothstep(.10,.0,abs(dep-.05-.10*sw-(fn-.5)*.14)); float ln2=smoothstep(.09,.0,abs(dep-.30-.16*sw-(fn-.5)*.3))*.45; float foam=(ln1+ln2)*smoothstep(.30,.62,fn+.15*wn);
        foam+=smoothstep(.16,.0,post+(fn-.5)*.14)*.55; 
        float cap=smoothstep(.60,.80,a.z*.55+b.z*.45+vWa*.10+(wn-.75)*.35)*smoothstep(.45,.62,texture2D(tNoise,P*.4-eDrift.xy*.06).b+(wn-.7)*.15)*smoothstep(.45,1.,wn); foam+=cap*.85*far1;
        foam=clamp(foam*uP.y,0.,1.); vec3 fc=eAmb*2.2+eLightCol*.24; fc=mix(fc,vec3(1.)*max(eHorizon.r,max(eHorizon.g,eHorizon.b)),.35);
        col=mix(col,fc,foam*.85); alpha=max(alpha,foam*.9); alpha*=smoothstep(-.10,.03,dep+(fn-.5)*.06);
        if(ePaper>.01){ float ink=smoothstep(.05,.0,abs(fract(a.z*3.+b.z*1.5+t*.03)-.5)-.03); col=mix(col,mix(sC,dC,ink),ePaper*.8); alpha=max(alpha,ePaper*.9); }
        col+=add; col=envFog(col,vDp,vW,vW-cameraPosition); gl_FragColor=vec4(col,alpha); }`}),q=new W.Mesh(h,z);return q.position.y=o,q.name="water",q.renderOrder=-20,q.frustumCulled=!1,q.userData.noReflect=!0,q.userData.water={level:o,reflect:e.reflect!==!1},q.userData.quality=E=>{h.setIndex(E<.5?M:k)},q.userData.dispose=()=>v.dispose(),q.userData.set=E=>{let C=z.uniforms.uP.value;E.swell!==void 0&&(C.x=E.swell),E.foam!==void 0&&(C.y=E.foam),E.clarity!==void 0&&(C.z=E.clarity),E.level!==void 0&&(q.position.y=E.level,q.userData.water.level=E.level)},Mt&&(Mt.nav.waterLevel=Math.max(Mt.nav.waterLevel,o)),q}var iu={high:{name:"high",pr:2,maxPx:37e5,samples:4,ao:!0,dof:!0,shadow:2048,shadowR:1,shadowEvery:1,lights:8,reflect:.5,reflEvery:1,grass:1,fx:1,bloomLevels:5,lodPx:260,detail:1},medium:{name:"medium",pr:1.75,maxPx:13e5,samples:la?2:4,ao:!1,dof:!0,shadow:1536,shadowR:1,shadowEvery:la?2:1,lights:4,reflect:.33,reflEvery:2,grass:.7,fx:.7,bloomLevels:4,lodPx:300,detail:1},low:{name:"low",pr:1.25,maxPx:75e4,samples:0,ao:!1,dof:!1,shadow:1024,shadowR:.72,shadowEvery:2,lights:2,reflect:0,reflEvery:1,grass:.42,fx:.45,bloomLevels:3,lodPx:430,detail:.5},mini:{name:"mini",pr:1,maxPx:42e4,samples:0,ao:!1,dof:!1,shadow:512,shadowR:.6,shadowEvery:3,lights:1,reflect:0,reflEvery:1,grass:.2,fx:.25,bloomLevels:2,lodPx:600,detail:.5}},n6=()=>la||(navigator.hardwareConcurrency||8)<=4?"medium":"high",W1=class extends co{constructor(t){super(),this.canvas=t.canvas,this.noShadow=!!t.noShadow;let a=this.renderer=new xe.WebGLRenderer({canvas:t.canvas,antialias:!1,alpha:!1,powerPreference:t.power||"high-performance",stencil:!1,preserveDrawingBuffer:!!t.preserve});a.toneMapping=xe.NoToneMapping,a.shadowMap.enabled=!0,a.shadowMap.type=xe.PCFShadowMap,a.autoClear=!1,a.setClearColor(0,1),a.info.autoReset=!1,a.outputColorSpace=xe.LinearSRGBColorSpace,this._ps={shadow:[0,0],refl:[0,0],post:[0,0]},this._wrapShadow(),this.scene=new xe.Scene,this.scene.fog=new xe.Fog(16777215,1,100),this.clock={t:0,dt:0,frame:0},this.wind={x:1,z:0,strength:.35,at:(o,s)=>this._windAt(o,s)},this._wTo=null,this.auto=!1,this.scaleStep=1,this.pixelRatio=1,this.pacer=new Jo(t.fps||60),this.nav=new ln(this),this.post=new sn(a),this.cam=new nn(this),this.camera=this.cam.camera,this.camera.layers.mask=Aa.main,this.lod=new xn(this),this.lights=new on(this),this.scene.add(this.lights.root),this.fx=new pn(this),this.scene.add(this.fx.root),this.actorRoot=new xe.Group,this.actorRoot.name="actors",this.scene.add(this.actorRoot),this.input=new hn(this),this.player=new fn(this),this.actorRoot.add(this.player.obj),this.followers=new dn(this),this.blobs=this._makeBlobs(),this.scene.add(this.blobs),this.map=null,this.mapRoot=null,this.npcs=new Map,this.enemies=new Map,this.interactables=[],this.triggerList=[],this.near=null,this.triggers={list:()=>this.triggerList,on:(o,s)=>this.on(o,s)},this._ups=new Set,this._objUps=[],this.paused=!1,this.reflCam=new xe.PerspectiveCamera,this.reflCam.matrixAutoUpdate=!1,this.reflCam.layers.mask=Aa.refl,this.cam.follow(this.player.obj,!0),j1(this),this._mods={},this.useChars=t.chars!==!1,this.useKit=t.kit!==!1,this.qMem=t.qMem,this.setQuality(t.quality||"auto"),this.lights.set("noon"),this._ro=typeof ResizeObserver<"u"?new ResizeObserver(()=>{let o=t.canvas,s=o.clientWidth===this.w&&Math.abs(o.clientHeight-this.h)<this.h*.18;this._resizeAt=performance.now()+(s&&this.h?160:0)}):null,this._ro?.observe(t.canvas),this.resize(),this._loop=this._loop.bind(this),document.addEventListener("visibilitychange",this._vis=()=>{this._last=0,this.pacer.reset(),this.autoQ?.hold()}),t.canvas.addEventListener("webglcontextlost",this._lostFn=o=>{o.preventDefault(),this.lost=!0,this.emit("contextlost")}),t.canvas.addEventListener("webglcontextrestored",this._backFn=()=>{setTimeout(()=>{try{this.lost=!1,this._wrapShadow(),L1(a),this._mods.kit?.restoreTextures?.(),this._mods.chars?.restoreFaces?.(),this.post.setSize(this.post.w,this.post.h,!0),this._refl?.dispose(),this._refl=null;let o=this.lights.key.shadow;o.map?.dispose(),o.map=null,this._fresh=3,this._last=0,this.autoQ?.hold(120),this.emit("contextrestored")}catch(o){console.error("[engine] 画面恢复失败",o),this.lost=!0,this.emit("contextdead",o)}},0)})}_wrapShadow(){let t=this.renderer,a=this._ps,o=t.info.render,s=t.shadowMap.render;t.shadowMap.render=(n,i,r)=>{let l=o.triangles,c=o.calls,h=r.layers.mask;n.length&&this.lod.beforeShadow(),r.layers.mask=Aa.shadow,s.call(t.shadowMap,n,i,r),r.layers.mask=h,a.shadow[0]+=o.triangles-l,a.shadow[1]+=o.calls-c}}setQuality(t){this.auto=t==="auto";let a=this.auto?n6():iu[t]?t:"medium";this.autoQ=this.auto?new mn(a):null,this.scaleStep=1;let o=this.auto?S0.findIndex(s=>s.join()===this.qMem?.get()):-1;if(o>this.autoQ?.i)return this.autoQ.i=o,this.scaleStep=S0[o][1],this._applyQ(S0[o][0]);this._applyQ(a)}setShadows(t){this.noShadow=!t,this.blobs.material.uniforms.k.value=t?1:1.5,this.lights.setShadow(t?this.Q.shadow:0)}setFps(t){this.pacer=new Jo(t||60),this.autoQ?.hold()}_applyQ(t,a){let o=this.Q=iu[t];this.quality=t,(!a||!this.map)&&this.lights.setPool(o.lights),this.lights.setShadow(this.noShadow?0:o.shadow),this.fx.q=o.fx,this.post.configure(o),this.mapRoot?.traverse(s=>s.userData.quality?.(o.grass)),!o.reflect&&this._refl&&(this._refl.dispose(),this._refl=null),this.resize(!0),this.emit("quality",t)}resize(t){let a=this.canvas,o=a.clientWidth||a.width||960,s=a.clientHeight||a.height||540,n=Math.min(window.devicePixelRatio||1,this.Q.pr,Math.sqrt(this.Q.maxPx/Math.max(1,o*s)))*this.scaleStep;!t&&this.w===o&&this.h===s&&this.pixelRatio===n||(this.w=o,this.h=s,this.pixelRatio=n,this.renderer.setPixelRatio(1),this.renderer.setSize(Math.round(o*n),Math.round(s*n),!1),this.post.pr=n,this.post.setSize(o*n,s*n),this.camera.aspect=o/s,this.camera.updateProjectionMatrix(),this._refl?.dispose(),this._refl=null,this._fresh=2)}_shift([t,a]){this.scaleStep=a,t!==this.quality?this._applyQ(t,!0):this.resize(!0),this.qMem?.set([t,a].join()),this.emit("autoquality",{q:t,k:a})}start(){this.running||(this.running=!0,this._last=0,this._raf=requestAnimationFrame(this._loop))}stop(){this.running=!1,cancelAnimationFrame(this._raf)}_loop(t){if(!this.running||(this._raf=requestAnimationFrame(this._loop),this.lost||!this.pacer.due(t)))return;let a=this._last?t-this._last:16.7;if(this._last=t,this.frameMs=a,this.autoQ&&!document.hidden&&this._built){let s=this.autoQ.tick(a,this.pacer.target);s&&(this.stage?(this.scaleStep=s[0]===this.quality?s[1]:Math.min(this.scaleStep,.74),this.resize(!0),this._late=s):this._shift(s))}if(this._loading)return;let o=performance.now();this.step(Math.min(a/1e3,.05)),this.cpuMs=performance.now()-o}onUpdate(t){return this._ups.add(t),()=>this._ups.delete(t)}step(t=1/60,a=!0){this._resizeAt&&performance.now()>=this._resizeAt&&(this._resizeAt=0,this.resize());let o=this.clock;if(o.dt=t,o.t+=t,o.frame++,this._updateWind(t),se[Le.misc+1]=o.t%7200,this.input.update(t),!this.paused&&!this.stage){this.player.update(t),this.followers.update(t);for(let n of this.npcs.values())n.update(t);for(let n of this.enemies.values())n.update(t);this._triggers()}else if(!this.stage){this.player.char?.update?.(t);for(let n of this.npcs.values())n.char?.update?.(t);for(let n of this.followers.list)n.char?.update?.(t)}for(let n of[...this._ups])try{n(t,o.t)}catch(i){console.error("[engine] onUpdate",i)}for(let n of this._objUps)try{n.userData.update(t,o.t,this.wind)}catch(i){n.userData._err||(n.userData._err=1,console.error("[engine] 物件 update 出错",n.name,i))}this.cam.update(t);let s=this._focus??=new xe.Vector3;s.set(this.cam.cur.x,this.cam.cur.y,this.cam.cur.z),this.lights.update(t,s,We(this.cam.focusDist*1.12+2.5,13,30)*this.Q.shadowR),this.fx.update(t,s),this.post.update(t),this._blobs(),this._occluders(t),a&&this.render()}render(t=null){let a=this.renderer.info.render,o=this._ps;this.renderer.info.reset(),o.shadow[0]=o.shadow[1]=0,this.scene.updateMatrixWorld(),this.reflecting=!!(this._water?.visible&&this.Q.reflect&&this._water.userData.water.reflect&&!this.stage),this.lod.update(),this._reflect(),this.Q.shadowEvery>1?(this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=this._fresh>0||this.clock.frame%this.Q.shadowEvery===1):this.renderer.shadowMap.autoUpdate=!0,this._fresh>0&&this._fresh--,o.refl[0]=a.triangles,o.refl[1]=a.calls,this.lights.halo.material.uniforms.uPx.value=this.post.h/(2*Math.tan(this.camera.fov*Math.PI/360)),this.post.render(this.scene,this.camera,this.lights.cur,this.cam.focusDist,t),o.post[0]=this.post.nPass,o.post[1]=this.post.nPass}_reflect(){let t=this._water;if(!t||!t.visible)return;let a=t.material.uniforms;if(a.uRes.value.set(this.post.w,this.post.h),!this.Q.reflect||!t.userData.water.reflect||this.stage){a.uRefOn.value=0;return}let o=this.renderer,s=this.reflCam;if(this._refl&&!this._fresh&&this.clock.frame%this.Q.reflEvery)return;this._refl||(this._refl=new xe.WebGLRenderTarget(Math.round(this.post.w*this.Q.reflect),Math.round(this.post.h*this.Q.reflect),{type:xe.HalfFloatType,generateMipmaps:!1})),s.projectionMatrix.copy(this.camera.projectionMatrix),s.projectionMatrix.elements[0]*=-1,s.projectionMatrixInverse.copy(s.projectionMatrix).invert(),s.matrixWorld.copy(this.camera.matrixWorld),s.matrixWorldInverse.copy(this.camera.matrixWorldInverse),s.matrixWorldAutoUpdate=!1,se[3]=t.userData.water.level+1e3,a.uRefOn.value=0;let n=o.shadowMap.autoUpdate;o.shadowMap.autoUpdate=!1;let i=this.scene.matrixWorldAutoUpdate;this.scene.matrixWorldAutoUpdate=!1,o.setRenderTarget(this._refl),o.clear(),o.render(this.scene,s),o.shadowMap.autoUpdate=n,this.scene.matrixWorldAutoUpdate=i,se[3]=0,a.tRef.value=this._refl.texture,a.uRefOn.value=1}setTimeOfDay(t,a=0){this.lights.set(t,a),this._fresh=2,this.emit("tod",t)}setGrade(t,a=0){this.post.setGrade(t,a)}setWind(t,a,o,s=0){let n=Math.hypot(t,a)||1,i={x:t/n,z:a/n,s:o??this.wind.strength};s<=0?(this.wind.x=i.x,this.wind.z=i.z,this.wind.strength=i.s,this._wTo=null):this._wTo={a:Math.atan2(this.wind.z,this.wind.x),b:Math.atan2(i.z,i.x),s0:this.wind.strength,s1:i.s,t:0,sec:s}}_updateWind(t){let a=this.wind,o=this._wTo;if(o){o.t=Math.min(1,o.t+t/o.sec);let n=y0(o.t),i=((o.b-o.a)%6.28319+9.42478)%6.28319-3.14159,r=o.a+i*n;a.x=Math.cos(r),a.z=Math.sin(r),a.strength=Ze(o.s0,o.s1,n),o.t>=1&&(this._wTo=null)}se[Le.wind]=a.x,se[Le.wind+1]=a.z,se[Le.wind+2]=a.strength,se[Le.wind+3]=(se[Le.wind+3]+t*(1.2+a.strength*1.6))%6283.1853;let s=Le.drift;se[s]+=a.x*t,se[s+1]+=a.z*t,se[s+2]+=a.x*a.strength*t,se[s+3]+=a.z*a.strength*t,a.phase=se[Le.wind+3],a.gust=a.strength*(.8+.45*Math.sin(-a.phase)+.2*Math.sin(this.clock.t*.9))}_windAt(t,a){let o=this.wind,s=this.clock.t,n=.55+.45*Math.sin((t*o.x+a*o.z)*.32-o.phase)+.28*Math.sin((-t*o.z+a*o.x)*.55+s*.9)+.12*Math.sin(s*3.1+t*1.7+a*2.3);return{x:o.x*o.strength*n,z:o.z*o.strength*n}}async loadMap(t,a="default"){let o=t.default||t,s=performance.now(),n=this.loadLog={};this.unloadMap();let i=this._loading={};try{this._mods.kit?.resetSigns?.();let r=this._tok={};if(this.useKit&&!this._mods.kit&&(this._mods.kit=await Et(new URL("../kit/index.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"engine/index.js").href,{must:!0}).catch(u=>(console.warn("[engine] kit 未就绪",u.message),{}))),this.useChars&&!this._mods.chars&&(this._mods.chars=await Et(new URL("../chars/index.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"engine/index.js").href,{must:!0}).catch(u=>(console.warn("[engine] chars 未就绪",u.message),{}))),r!==this._tok)return;let l=this._mods.kit;if(l?.config){l.config.detail=this.Q.detail,(la||this.quality==="low"||this.quality==="mini")&&l.setTexSize?.(this.quality==="mini"?256:384);let u=this.quality==="low"||this.quality==="mini";this._kq!==u&&(this._kq=u,l.setQuality?.(u?"low":this.quality))}this.map=o,this.mapId=o.id;{let u=this.autoQ?.onMap();u&&this._shift(u)}this.lights.setPool(this.Q.lights),this.nav.reset(o.size||[40,40],o.center),this.nav.addDynamic(this.player);let c=this.mapRoot=new xe.Group;c.name="map:"+o.id,this.scene.add(c),this.setTimeOfDay(o.tod||"noon");let h=o.wind||[1,0,.35];if(this.setWind(h[0],h[1],h[2]),this.fx.clear(),this.cam.config({...o.camera,...o.indoor&&o.camera?.vista===void 0?{vista:0}:{}}),o.bounds!==null){let u=o.bounds||{x0:this.nav.x0+6,x1:this.nav.x1-6,z0:this.nav.z0+3,z1:this.nav.z1-4};this.cam.setBounds(u)}else this.cam.setBounds(null);let f=this.ctx=this._ctx(o,c);if(n.pre=performance.now()-s,await o.build?.(f),p1(this.nav,o.id),n.build=performance.now()-s-n.pre,r!==this._tok){this._disposeTree(c),c.removeFromParent();return}if(await Promise.race([Promise.all([...this.npcs.values()].map(u=>u.char?.ready)),new Promise(u=>setTimeout(u,5e3))]).catch(()=>{}),r!==this._tok){this._disposeTree(c),c.removeFromParent();return}n.chars=performance.now()-s-n.pre-n.build,this._scan(c),this.lod.install(c),this._built=!0;let d=o.spawns?.[a]||o.spawns?.default||{x:0,z:0};this.player.teleport(d.x,d.z,d.face??"s"),this.cam.follow(this.player.obj,!0),this.cam.snap();for(let u of this.triggerList)u.inside=ru(u,this.player.x,this.player.z);this.nav._build(),this._fresh=3,this.step(1/60,!1);let p=performance.now();return await this.warm(),r!==this._tok?void 0:(n.warm=performance.now()-p,n.total=performance.now()-s,this._loading=null,this.emit("map",o.id),o)}finally{this._loading===i&&(this._loading=null)}}async prepare(){let t=this._mods.kit||=await Et(new URL("../kit/index.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"engine/index.js").href,{must:!0});(la||this.quality==="low"||this.quality==="mini")&&t.setTexSize?.(this.quality==="mini"?256:384),await t.prepare?.()}async prewarm(t=[]){let a=this._mods.kit,o=this._mods.chars;if(this._warm||this.lost||!a?.Clay)return;let s=this._warm=new xe.Group,n=r=>new a.Clay(1).box(.1,.1,.1,r?{m:r}:{}).build("warm");s.add(n(),n("glass"),n("glow"),a.instanced(()=>n(),[{x:0},{x:1}])),s.add(F1({points:[[0,0],[1,0]],height:()=>0,surface:!1}),O1({area:{x:0,z:0,w:2,d:2},y:()=>0,flowers:{}}));for(let r of t)try{let l=o?.createChar(r);l&&(await l.ready,s.add(l.obj),nr(l.obj))}catch{}let i=this.renderer;try{i.setRenderTarget(this.post.rts.main);let r=i.compileAsync(s,this.camera,this.scene);i.setRenderTarget(null),await r}catch(r){i.setRenderTarget(null),console.warn("[engine] 预热",r)}}async warm(){if(this.lost||this.noWarm)return;let t=this.renderer;try{t.setRenderTarget(this.post.rts.main);let a=t.compileAsync(this.scene,this.camera);t.setRenderTarget(null),await Promise.race([a,new Promise(o=>setTimeout(o,6e3))])}catch(a){console.warn("[engine] 预编译",a)}this.map&&this._dryRun(),this.map&&this.running&&(this.step(1/60),await new Promise(a=>requestAnimationFrame(a))),this._last=0,this.autoQ?.hold(60)}_dryRun(){let t=new xe.Mesh(new xe.BoxGeometry(.01,.01,.01),this._warm||=new xe.MeshStandardMaterial({shadowSide:xe.DoubleSide}));t.castShadow=t.receiveShadow=!0,t.layers.enableAll(),this.scene.add(t);let a=[],o=[];this.scene.traverse(i=>{i.isMesh&&i.frustumCulled&&(i.frustumCulled=!1,a.push(i))}),this.mapRoot?.traverse(i=>{!i.visible&&!i.userData.proxyOf&&(i.visible=!0,o.push(i))});let s=this._occ||[],n=i=>{for(let r of s)if(r.a>=1)for(let l of r.mats||[])l.m.material=i?l.cl:l.org};try{this._fresh=Math.max(1,this._fresh),this.render(),s.length&&(s.forEach(i=>this._occMats(i)),n(!0),this._fresh=1,this.render())}catch(i){console.warn("[engine] 预画",i)}finally{n(!1),t.removeFromParent(),t.geometry.dispose();for(let i of a)i.frustumCulled=!0;for(let i of o)i.visible=!1;this._fresh=3}}unloadMap(){if(this._tok=null,this._built=!1,!this.map&&!this.mapRoot)return;this.setBattleStage(!1),this.player.stop(),this.player.hold&&this.player.unhold();for(let a of this.npcs.values())a.stop(),a.obj.removeFromParent(),this._disposeChar(a);for(let a of this.enemies.values())a.stop(),a.obj.removeFromParent(),this._disposeChar(a);this.npcs.clear(),this.enemies.clear(),this.interactables.length=0,this.triggerList.length=0,this._setNear(null),this._pending=null,this._ctxUps?.forEach(a=>this._ups.delete(a)),this._ctxUps=null,this._objUps.length=0,this._occ=[],this.lights.clearLamps(),this.fx.clear(),this.lod.clear(),this.mapRoot&&(this._disposeTree(this.mapRoot),this.mapRoot.removeFromParent()),this._water=null,this._refl?.dispose(),this._refl=null,this.mapRoot=null;let t=this.map?.id;this.map=null,this.ctx=null,this.nav.reset(),this.nav.addDynamic(this.player),this.emit("unmap",t)}_disposeChar(t){t.char?.dispose?t.char.dispose():this._disposeTree(t.obj)}_disposeTree(t){let a=new Set;t.traverse(o=>{o.userData.dispose?.(),o.geometry&&!o.geometry.userData?.shared&&o.geometry.dispose(),o.isInstancedMesh&&o.dispose();for(let s of[].concat(o.material||[])){for(let n in s){let i=s[n];i?.isTexture&&!i.userData?.shared&&a.add(i)}for(let n in s.uniforms||{}){let i=s.uniforms[n]?.value;i?.isCanvasTexture&&!i.userData?.shared&&a.add(i)}s.userData?.shared||s.dispose()}}),a.forEach(o=>o.dispose())}_scan(t){t.traverse(a=>{let o=a.userData;if(!o._scanned){if(o._scanned=!0,o.update&&this._objUps.push(a),o.lights)for(let s of o.lights)this.lights.addLamp(s,a);o.water&&(this._water=a),(o.noReflect||o.sky)&&a.layers.set(1),o.quality&&o.quality(this.Q.grass)}})}_ctx(t,a){let o=this,s=this._ctxUps=[],n=t.seed??[...t.id||"m"].reduce((l,c)=>l*31+c.charCodeAt(0)|0,7),i=(l,c,h,f,d,p)=>{l.position.set(c,(p.y??0)+(p.y===void 0||p.ground?o.nav.heightAt(c,h):0),h),f&&(l.rotation.y=f),d!==1&&(typeof d=="number"?l.scale.multiplyScalar(d):l.scale.multiply(new xe.Vector3(...d)))};return{THREE:xe,eng:o,scene:a,kit:this._mods.kit||{},env:yn,rng:_t(n),add(l,c=0,h=0,f=0,d=1,p={}){if(i(l,c,h,f,d,p),(p.parent||a).add(l),l.updateMatrixWorld(!0),p.collide!==!1&&l.userData.colliders){let u=typeof d=="number"?d:d[0],m=Math.cos(f),g=Math.sin(f);l.userData._rm=l.userData.colliders.map(b=>{let x=(b.x||0)*u,v=(b.z||0)*u;return o.nav.addCollider({...b,x:c+x*m+v*g,z:h-x*g+v*m,w:(b.w||0)*u,d:(b.d||0)*u,r:(b.r||0)*u,rot:(b.rot||0)+f})})}return(p.occluder||l.userData.occluder)&&o.addOccluder(l),o._scan(l),o._built&&o.lod.install(l),l},remove(l){o.lod.forget(l),l.userData._rm?.forEach(c=>c()),o._objUps=o._objUps.filter(c=>{let h=c;for(;h;){if(h===l)return!1;h=h.parent}return!0}),o.lights.lamps=o.lights.lamps.filter(c=>{let h=c.obj;for(;h;){if(h===l)return!1;h=h.parent}return!0}),l.removeFromParent()},collider:(l,c,h,f,d)=>o.nav.addCollider(typeof l=="object"?l:{type:"box",x:l,z:c,w:h,d:f,rot:d}),wall:(l,c,h,f,d=.3)=>o.nav.addCollider({type:"box",x:(l+h)/2,z:(c+f)/2,w:Math.hypot(h-l,f-c)+d,d,rot:-Math.atan2(f-c,h-l)}),height:l=>{o.nav.base=l,o.nav.dirty=!0},heightAt:(l,c)=>o.nav.heightAt(l,c),walkable:l=>{o.nav.mask=l,o.nav.dirty=!0},platform:l=>o.nav.addPlatform(l),lamp:l=>o.lights.addLamp(l),npc:l=>o.addNpc(l),enemy:l=>o.addEnemy(l),interact:l=>o.addInteract({kind:"thing",r:1.1,...l}),trigger:l=>{let c={once:!1,...l,w:l.w||2,d:l.d||2};return o.triggerList.push(c),()=>{let h=o.triggerList.indexOf(c);h>=0&&o.triggerList.splice(h,1)}},bench:l=>o.addInteract({kind:"bench",r:1.3,label:"坐一会儿",...l}),onUpdate:l=>(s.push(l),o.onUpdate(l))}}addNpc(t){let a=this._mods.chars?.createChar,o=typeof t.char=="object"&&t.char?.obj?t.char:null;if(!o)try{o=a?a(t.char||t.id,t.opts||(t.variant?{variant:t.variant}:void 0)):fo(t.color)}catch(n){console.warn("[engine] 角色创建失败",t.char,n.message),o=fo(t.color)}let s=new ra(this,o,{r:.32,...t,id:t.id});return s.name=t.name,t.expr&&o.face?.(t.expr),this.npcs.set(t.id,s),this.actorRoot.add(s.obj),this.nav.addDynamic(s),t.talk!==!1&&(s.it=this.addInteract({id:t.id,kind:"npc",label:t.label||t.name||"",r:t.talkR||1.35,npc:s})),s.remove=()=>{s.stop(),s.visible!==!1&&s.obj.parent&&((this._gone||={})[t.id]={x:s.x,z:s.z,a:s.angle}),s.obj.removeFromParent(),this.npcs.delete(t.id),this.nav.dyn.delete(s),s.it&&s.it.remove()},s}addEnemy(t){let a=t.char?.obj?t.char:null;!a&&typeof t.char=="string"&&this._mods.chars?.createChar&&(a=this._mods.chars.createChar(t.char)),a||(a=t.obj?{obj:t.obj,play(){},update:t.obj.userData.update?void 0:()=>{}}:fo("#8a2f22"));let o=new un(this,a,t);return this.enemies.set(t.id,o),this.actorRoot.add(o.obj),t.obj&&this._scan(t.obj),o.remove=()=>{o.alive=!1,o.obj.removeFromParent(),this.enemies.delete(t.id)},o}addInteract(t){return t.on=t.on!==!1,t.remove=()=>{let a=this.interactables.indexOf(t);a>=0&&this.interactables.splice(a,1),this.near===t&&this._setNear(null)},t.pos=()=>t.npc?t.npc:t.obj?t.obj.position:t,this.interactables.push(t),t}_triggers(){if(this._loading)return;let t=this.player;for(let s of[...this.triggerList]){let n=ru(s,t.x,t.z);n!==!!s.inside&&(s.inside=n,this.emit(n?"trigger":"triggerExit",s.id),n&&s.once&&this.triggerList.splice(this.triggerList.indexOf(s),1))}let a=null,o=1e9;if(t.enabled)for(let s of this.interactables){if(!s.on||s.npc&&!s.npc.visible)continue;let n=s.pos(),i=n.x-t.x,r=n.z-t.z,l=Math.hypot(i,r),c=s.r+(s===this.near?.25:0);if(l>c)continue;let h=l-.45*((i*Math.sin(t.angle)+r*Math.cos(t.angle))/(l||1))-(s===this.near?.2:0);h<o&&(o=h,a=s)}this._setNear(a)}_setNear(t){this.near!==t&&(this.near=t,this.emit("near",t))}_tapWorld(t,a,o){let s=this.player;if(!s.enabled||this.paused||this.stage||!this.map)return;if(!o){let i=null,r=46;for(let l of this.interactables){if(!l.on)continue;let c=l.pos(),h=this.project({x:c.x,y:this.nav.heightAt(c.x,c.z)+(l.npc?.8:l.h??.4),z:c.z});if(!h.visible)continue;let f=Math.hypot(h.x-t,h.y-a);f<r&&(r=f,i=l)}if(i&&r>24&&!i.npc){let l=this.pick(t,a),c=i.pos();l&&Math.hypot(l.x-c.x,l.z-c.z)>i.r+.3&&(i=null)}if(i){let l=i.pos();if(i===this.near)return s.stop(),s.lookAt(l),this.input.emit("interact",i);let c=Math.hypot(l.x-s.x,l.z-s.z),h=Math.max(0,c-i.r*.72)/c;this._pending=i;let f=i.npc||i.stop!==void 0?{x:s.x+(l.x-s.x)*h,z:s.z+(l.z-s.z)*h}:l;s.moveTo(f.x,f.z,{run:c>6}).then(()=>{if(this._pending!==i)return;this._pending=null;let d=i.pos();Math.hypot(d.x-s.x,d.z-s.z)<i.r+.35&&(s.lookAt(d),this._setNear(i),this.input.emit("interact",i))});return}}let n=this.pick(t,a);n&&(this._pending=null,!(o&&Math.hypot(n.x-s.x,n.z-s.z)<.5)&&(s.moveTo(n.x,n.z,{run:Math.hypot(n.x-s.x,n.z-s.z)>6.5}),o||this.fx.marker(n.x,n.z)))}pick(t,a){let o=this.camera,s=new xe.Vector3().setFromMatrixPosition(o.matrixWorld),n=new xe.Vector3(t/this.w*2-1,1-a/this.h*2,.5).unproject(o).sub(s).normalize(),i=new xe.Vector3,r=c=>(i.copy(n).multiplyScalar(c).add(s),cc(i),i.y-Math.max(this.nav.heightAt(i.x,i.z),this.nav.waterLevel)),l=1;for(let c=1.5;c<90;c+=.35){if(r(c)<0){let h=c;for(let f=0;f<14;f++){let d=(l+h)/2;r(d)<0?h=d:l=d}return r(h),{x:i.x,y:i.y,z:i.z}}l=c}return null}project(t){let a=Go(new xe.Vector3(t.x,t.y??0,t.z)).project(this.camera);return{x:(a.x+1)/2*this.w,y:(1-a.y)/2*this.h,visible:a.z<1&&Math.abs(a.x)<1.05&&Math.abs(a.y)<1.05}}seatNear(t,a,o=.75){for(let s of this.interactables)if(s.kind==="bench"||s.id==="sit"){let n=s.pos();if(Math.hypot(n.x-t,n.z-a)<o&&s.anim!=="sitGround"&&!s.open)return{x:t,z:a,face:s.face??"n"}}return null}pauseWorld(t){this.paused=!!t,t&&this.player.stop()}async sit(t,{time:a=6}={}){let o=this.player;o.enabled=!1;let s=t.anim==="sitGround"||t.open;return s?await o.moveTo(t.x,t.z,{direct:Math.hypot(o.x-t.x,o.z-t.z)<2}):await o.seatAt(t),o.x=t.x,o.z=t.z,o.yOff=t.y||0,o.face(t.face??"n"),o.play(t.anim||"sit",{loop:!0}),t.view?.x!==void 0&&this.cam.focus(t.view,{dist:t.view.dist,pitch:t.view.pitch,horizon:t.view.horizon,time:a}),this.cam.pullBack(t.view?.pull??1,a),async()=>{let n=s?[]:ir(this.nav,t);o.unhold(),o.yOff=0;let i=this.cam.release(1.6);o._seat=null;for(let r of n)await Promise.race([o.moveTo(r.x,r.z,{direct:!0,speed:1.9}),new Promise(l=>setTimeout(l,2500))]);o.stop(),o.enabled=!0,await i}}setBattleStage(t,a={}){if(t&&!this.stage){let o=this.stage=new xe.Group;return o.name="battleStage",this.scene.add(o),this.mapRoot&&(this.mapRoot.visible=!1),this.actorRoot.visible=!1,this.blobs.visible=!1,this.lights.lampsKeep=this.lights.lamps,this.lights.lamps=[],this._stage={tod:this.lights.name,cur:this.lights.to||this.lights.cur,cam:{...this.cam.base},foc:this.cam.foc,tgt:this.cam.target,bounds:this.cam.bounds,input:this.input.enabled},this.input.enabled=!1,this.cam.setBounds(null),this.cam.target={x:0,y:0,z:0},this.cam.foc=null,this.cam.tw=null,a.camera&&this.cam.config(a.camera),this.cam.snap(),a.tod&&this.setTimeOfDay(a.tod),o}if(!t&&this.stage){this._disposeTree(this.stage),this.stage.removeFromParent(),this.stage=null;let o=this._stage;this.mapRoot&&(this.mapRoot.visible=!0),this.actorRoot.visible=!0,this.blobs.visible=!0,this.lights.lamps=this.lights.lampsKeep,this.lights.cur=o.cur,this.lights.to=null,this.lights.name=o.tod,this.cam.base=o.cam,this.cam.foc=o.foc,this.cam.target=o.tgt,this.cam.bounds=o.bounds,this.cam.snap(),this.input.enabled=o.input;let s=this._late;this._late=null,s&&this.auto&&this._shift(this.autoQ?.cur||s)}return this.stage}addOccluder(t){t.updateMatrixWorld(!0),(this._occ??=[]).push({obj:t,box:new xe.Box3().setFromObject(t),a:1})}_occMats(t){t.mats||(t.mats=[],t.obj.traverse(a=>{if(a.isMesh){let o=a.material,s=[].concat(o).map(n=>{let i=n.clone();return i.onBeforeCompile=n.onBeforeCompile,i.customProgramCacheKey=n.customProgramCacheKey,i.transparent=!0,i.userData.o=n.opacity,i});t.mats.push({m:a,org:o,cl:Array.isArray(o)?s:s[0]})}}))}_occluders(t){if(!this._occ?.length)return;let a=this.camera.position,o=this.player.pos,s=this._ray??=new xe.Ray,n=this._hv??=new xe.Vector3;s.origin.set(o.x,o.y+.9,o.z),s.direction.copy(a).sub(s.origin).normalize();for(let i of this._occ){let r=(i.box.min.z+i.box.max.z)/2>o.z&&s.intersectBox(i.box,n)?.22:1;if(i.a!==r){i.a=Math.abs(i.a-r)<.02?r:w0(i.a,r,9,t),this._occMats(i);for(let l of i.mats){l.m.material=i.a>=1?l.org:l.cl;for(let c of[].concat(l.cl))c.opacity=c.userData.o*i.a}}}}_makeBlobs(){let a=new xe.ShaderMaterial({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{k:{value:this.noShadow?1.5:1}},vertexShader:`#include <common>
varying vec2 vP; void main(){ vP=position.xz; vec3 transformed=position;
#include <project_vertex>
}`,fragmentShader:"uniform float k; varying vec2 vP; void main(){ float r=length(vP); gl_FragColor=vec4(.03,.03,.07,.5*k*pow(max(0.,1.-r),1.5)); }"}),o=new xe.PlaneGeometry(2,2).rotateX(-Math.PI/2),s=new xe.InstancedMesh(o,a,64);return s.frustumCulled=!1,s.renderOrder=5,s.name="blobs",s.layers.set(1),s}_blobs(){let t=this.blobs,a=this._bm??=new xe.Matrix4,o=0,s=n=>{if(o<64&&n.visible&&n.blob&&n.obj.visible){let i=n.blob;a.makeScale(i,1,i),a.setPosition(n.x,n.obj.position.y-n.yOff+.025,n.z),t.setMatrixAt(o++,a)}};s(this.player),this.followers.list.forEach(s),this.npcs.forEach(s),this.enemies.forEach(s),t.count=o,t.instanceMatrix.needsUpdate=!0}passStats(){let t=this.renderer.info.render,a=this._ps,o=a.refl,s=a.shadow,n=a.post;return{tris:t.triangles,calls:t.calls,shadow:s[0],refl:o[0],post:n[0],main:t.triangles-s[0]-o[0]-n[0],cShadow:s[1],cRefl:o[1],cPost:n[1],cMain:t.calls-s[1]-o[1]-n[1]}}stats(){let t=this.renderer.info;return{calls:t.render.calls,tris:t.render.triangles,geometries:t.memory.geometries,textures:t.memory.textures,programs:t.programs?.length,quality:this.quality,pr:this.pixelRatio}}dispose(){this.stop(),this.unloadMap(),this.input.dispose(),this._ro?.disconnect(),document.removeEventListener("visibilitychange",this._vis),this.canvas.removeEventListener("webglcontextlost",this._lostFn),this.canvas.removeEventListener("webglcontextrestored",this._backFn),this.post.dispose(),this.renderer.dispose()}},ru=(e,t,a)=>Math.abs(t-e.x)<e.w/2&&Math.abs(a-e.z)<e.d/2;async function i6(e){let t=new W1(e);return t.player.char||t.player.setModel(fo("#4a5058")),t}var gh={};X(gh,{CAT_COLORS:()=>gs,CAT_COLOR_IDS:()=>Tr,CHAR_IDS:()=>Ru,CLIPS:()=>Ca,clipsOf:()=>A6,createChar:()=>q6,preload:()=>T6,restoreFaces:()=>ah,setFill:()=>R6,setWind:()=>E6,tick:()=>S6,wind:()=>ca});var hh={};X(hh,{CharBase:()=>us,Human:()=>Tn});import*as be from"three";var U1={};X(U1,{CH:()=>cu,REST:()=>wn,Rig:()=>go,basis:()=>r0,eul:()=>i0,mixPose:()=>G1,newPose:()=>kn,wind:()=>ca});import*as m0 from"three";var Ct=m0.Vector3,O0=m0.Quaternion,$0=Math.PI/180,ca={x:1,z:.3,s:.25},wn=(()=>{let e={hx:0,hy:0,hz:0,hrx:0,hry:0,hrz:0,sx:0,sy:0,sz:0,cx:0,cy:0,cz:0,nx:0,ny:0,nz:0,dx:0,dy:0,dz:0,legFK:0,kup:0,sq:0,breath:0};for(let t of"LR")Object.assign(e,{["sh"+t]:0,["a"+t+"x"]:0,["a"+t+"z"]:9,["a"+t+"y"]:0,["e"+t]:14,["w"+t+"x"]:0,["w"+t+"y"]:0,["w"+t+"z"]:0,["g"+t]:12,["k"+t]:0,["t"+t+"x"]:0,["t"+t+"y"]:0,["t"+t+"z"]:0,["p"+t+"x"]:.6,["p"+t+"y"]:-.6,["p"+t+"z"]:-.6,["f"+t+"x"]:0,["f"+t+"y"]:0,["f"+t+"z"]:0,["f"+t+"p"]:0,["f"+t+"w"]:6,["ko"+t]:6,["l"+t+"x"]:0,["l"+t+"z"]:0,["l"+t+"k"]:0});return e})(),cu=Object.keys(wn),kn=()=>({...wn});function G1(e,t,a,o){for(let s of"LR"){let n="k"+s;if(t[n]<.01&&a[n]>.01)for(let i of"xyz")t["t"+s+i]=a["t"+s+i],t["p"+s+i]=a["p"+s+i];else if(a[n]<.01&&t[n]>.01)for(let i of"xyz")a["t"+s+i]=t["t"+s+i],a["p"+s+i]=t["p"+s+i]}for(let s of cu)e[s]=t[s]+(a[s]-t[s])*o;return e}var r6=new m0.Euler,At=new O0,s0=new O0,hu=new m0.Matrix4,mo=new Ct,os=new Ct,n0=new Ct,ss=new Ct,It=new Ct,zt=new Ct,lu=new Ct,bo=new Ct,ns=new Ct,i0=(e,t,a,o,s="YXZ")=>e.setFromEuler(r6.set(t*$0,a*$0,o*$0,s));function r0(e,t,a){return bo.copy(t).normalize(),ns.copy(a).addScaledVector(bo,-a.dot(bo)),ns.lengthSq()<1e-8&&ns.set(0,0,1).addScaledVector(bo,-bo.z),ns.normalize(),lu.crossVectors(bo,ns),e.setFromRotationMatrix(hu.makeBasis(lu,bo,ns))}var go=class{constructor(t,a){this.head=t,this.B=t.bones.map((l,c)=>({...l,i:c,pos:new Ct(...l.o),mp:new Ct(...l.o),mq:new O0,off:l.p>=0?new Ct(...l.o).sub(new Ct(...t.bones[l.p].o)):new Ct(...l.o),show:1})),this.i={},this.bones=this.B.map(l=>{let c=new m0.Bone;return c.name=l.n,c.position.copy(l.pos),a.add(c),this.i[l.n]=l,l.node=c,c}),this.skeleton=new m0.Skeleton(this.bones,this.B.map(l=>new m0.Matrix4().makeTranslation(-l.pos.x,-l.pos.y,-l.pos.z))),this.ver=0;let o=this.skeleton,s=o.update.bind(o),n=this,i=-1;o.update=()=>{i!==n.wver&&(i=n.wver,s())},this.wver=0,this.spr=this.B.filter(l=>l.d).map(l=>{let c=new Ct(...l.t).sub(l.pos),h=c.length();return{b:l,d:l.d,par:this.B[l.p],dir:c.clone().normalize(),len:h,cur:new Ct,prev:new Ct,init:!1}}),this.human=!!this.i.thighL;let r=this.B.filter(l=>l.d&&l.d.skirt!==void 0);if(this.shortSkirt=r.length>0&&!r.some(l=>l.d.lv),this.human)for(let l of"LR"){let c=g=>this.i[g+l],h=c("arm"),f=c("fore"),d=c("hand"),p=c("thigh"),u=c("shin"),m=c("foot");this["c"+l]={A:h,F:f,H:d,G:c("fing"),T:p,S:u,K:m,aU:h.pos.distanceTo(f.pos),aF:f.pos.distanceTo(d.pos),lU:p.pos.distanceTo(u.pos),lF:u.pos.distanceTo(m.pos),rA:r0(new O0,mo.subVectors(f.pos,h.pos),os.set(0,0,-1)).invert(),rF:r0(new O0,mo.subVectors(d.pos,f.pos),os.set(0,0,-1)).invert(),rT:r0(new O0,mo.subVectors(u.pos,p.pos),os.set(0,0,1)).invert(),rS:r0(new O0,mo.subVectors(m.pos,u.pos),os.set(0,0,1)).invert(),m:l==="L"?1:-1}}this.gustT=Math.random()*100}child(t,a,o,s){let n=this.B[t.p];t.mp.copy(t.off).applyQuaternion(n.mq).add(n.mp),i0(At,a,o,s),t.mq.copy(n.mq).multiply(At)}solve(t){this.sitK=Math.min(1,t.kup/.9);let a=this.i,o=a.hips;o.mp.set(o.pos.x+t.hx,o.pos.y+t.hy,o.pos.z+t.hz),i0(o.mq,t.hrx,t.hry,t.hrz),this.child(a.spine,t.sx,t.sy,t.sz),this.child(a.chest,t.cx,t.cy,t.cz),this.child(a.neck,t.nx,t.ny,t.nz),this.child(a.head,t.dx,t.dy,t.dz);for(let s of"LR")this.arm(t,s),this.leg(t,s);for(let s of this.B)if(s.prop){let n=this.B[s.p];s.mp.copy(s.off).applyQuaternion(n.mq).add(n.mp),s.mq.copy(n.mq)}}arm(t,a){let o=this["c"+a],s=o.m,n=this.i.chest;o.A.mp.copy(o.A.off),o.A.mp.y+=t["sh"+a],o.A.mp.applyQuaternion(n.mq).add(n.mp),i0(At,-t["a"+a+"x"],s*t["a"+a+"y"],s*t["a"+a+"z"],"ZXY");let i=mo.set(0,-1,0).applyQuaternion(At),r=os.set(0,0,1).applyQuaternion(At),l=t["e"+a]*$0,c=n0.copy(i).multiplyScalar(Math.cos(l)).addScaledVector(r,Math.sin(l)),h=ss.copy(r).negate();i.applyQuaternion(n.mq),c.applyQuaternion(n.mq),h.applyQuaternion(n.mq);let f=t["k"+a];if(f>.001){let p=It.copy(o.A.mp).addScaledVector(i,o.aU).addScaledVector(c,o.aF);zt.set(s*t["t"+a+"x"],t["t"+a+"y"],t["t"+a+"z"]).applyQuaternion(n.mq).add(n.mp),p.lerp(zt,f),zt.set(s*t["p"+a+"x"],t["p"+a+"y"],t["p"+a+"z"]).applyQuaternion(n.mq),h.lerp(zt,f).normalize(),this.ik(o.A.mp,p,o.aU,o.aF,h,i,c)}r0(o.A.mq,i,h).multiply(o.rA),o.F.mp.copy(o.A.mp).addScaledVector(i,o.aU),r0(o.F.mq,c,h).multiply(o.rF),o.H.mp.copy(o.F.mp).addScaledVector(c,o.aF);let d=s*this.armA();s0.setFromAxisAngle(zt.set(0,0,1),d),i0(At,t["w"+a+"z"],s*t["w"+a+"y"],-s*t["w"+a+"x"]),o.H.mq.copy(o.F.mq).multiply(s0).multiply(At).multiply(s0.invert()),o.G.mp.copy(o.G.off).applyQuaternion(o.H.mq).add(o.H.mp),s0.setFromAxisAngle(zt.set(0,0,1),d),i0(At,0,0,-s*t["g"+a]),o.G.mq.copy(o.H.mq).multiply(s0).multiply(At).multiply(s0.invert())}armA(){return this._aa??=Math.atan2(this.cL.H.pos.x-this.cL.A.pos.x,this.cL.A.pos.y-this.cL.H.pos.y)}ik(t,a,o,s,n,i,r){let l=i.subVectors(a,t),c=Math.min(Math.max(l.length(),Math.abs(o-s)+.004),(o+s)*.9995);l.normalize(),n.addScaledVector(l,-n.dot(l)).normalize();let h=(o*o-s*s+c*c)/(2*c),f=Math.sqrt(Math.max(o*o-h*h,0)),d=l.x*h+n.x*f,p=l.y*h+n.y*f,u=l.z*h+n.z*f,m=l.x*c,g=l.y*c,b=l.z*c;i.set(d/o,p/o,u/o),r.set((m-d)/s,(g-p)/s,(b-u)/s)}leg(t,a){let o=this["c"+a],s=o.m,n=this.i.hips;o.T.mp.copy(o.T.off).applyQuaternion(n.mq).add(n.mp),i0(At,-t["l"+a+"x"],0,s*t["l"+a+"z"],"ZXY");let i=mo.set(0,-1,0).applyQuaternion(At),r=ss.set(0,0,1).applyQuaternion(At),l=n0,c=t["l"+a+"k"]*$0,h=t.legFK;l.copy(i).multiplyScalar(Math.cos(c)).addScaledVector(r,-Math.sin(c)),i.applyQuaternion(n.mq),l.applyQuaternion(n.mq),r.applyQuaternion(n.mq);let f=s0,d=null;if(h<.999){let p=It.copy(o.T.mp).addScaledVector(i,o.lU).addScaledVector(l,o.lF);zt.set(o.K.pos.x+s*t["f"+a+"x"],o.K.pos.y+t["f"+a+"y"],o.K.pos.z+t["f"+a+"z"]);let u=t["f"+a+"p"]*$0,m=.065,g=.035;u>0?(zt.y+=Math.sin(u)*m,zt.z+=(1-Math.cos(u))*m):zt.y+=Math.sin(-u)*g,p.lerp(zt,1-h),zt.set(Math.sin((s*t["ko"+a]+t.hry*.5)*$0),t.kup,Math.cos((s*t["ko"+a]+t.hry*.5)*$0)),r.lerp(zt,1-h).normalize(),this.ik(o.T.mp,p,o.lU,o.lF,r,i,l)}r0(o.T.mq,i,r).multiply(o.rT),o.S.mp.copy(o.T.mp).addScaledVector(i,o.lU),r0(o.S.mq,l,r).multiply(o.rS),o.K.mp.copy(o.S.mp).addScaledVector(l,o.lF),i0(f,t["f"+a+"p"],s*t["f"+a+"w"],0),h>.001&&(d=At.copy(o.S.mq).multiply(i0(new O0,t["f"+a+"p"],0,0)),f.slerp(d,h)),o.K.mq.copy(f)}springs(t,a,o,s=1){if(!this.spr.length)return;let n=a.matrixWorld;this.gustT+=t;let i=this.gustT,r=Math.max(1,Math.min(4,Math.round(t*60))),l=Math.min(t/r,1/40);At.setFromRotationMatrix(hu.extractRotation(n));let c=this._oq||(this._oq=new O0);c.copy(At);let h=this._iq||(this._iq=new O0);h.copy(c).invert();let f=ca.s*(1+.45*Math.sin(i*1.9)+.3*Math.sin(i*4.3+1)),d=this.human?[this.cL,this.cR]:null;for(let p of this.spr){let u=p.b,m=p.par;u.mp.copy(u.off).applyQuaternion(m.mq).add(m.mp);let g=mo.copy(u.mp).applyMatrix4(n),b=p.len*o,x=os.copy(p.dir),v=-1,w=null,y=0;if(p.d.skirt!==void 0&&d){let E=Math.sin(p.d.skirt),C=Math.cos(p.d.skirt),R=p.d.lv?-9:0;s0.copy(this.i.hips.mq).invert();for(let L of d){n0.copy(p.d.lv?L.K.mp:L.S.mp).sub(p.d.lv?L.S.mp:L.T.mp).applyQuaternion(s0);let H=n0.length()||1,N=.82+.18*Math.sign(L.T.off.x)*E,j=(n0.x*E+n0.z*C)/H*N+(p.d.lv?0:.1);j>R&&(R=j,w=L)}let P=x.x*E+x.z*C;if(v=Math.min(Math.max(R,0)*1.08,.97),v>P){let L=Math.sqrt(1-v*v)*Math.sign(x.y||-1);x.set(E*v,L,C*v)}else v=-1;this.sitK>.01&&R>(p.d.lv?-.2:.45)?(n0.copy(p.d.lv?w.K.mp:w.S.mp),n0.x=this.i.hips.mp.x+E*.15,n0.sub(u.mp).applyQuaternion(s0),n0.y+=p.d.lv?.035:.082,p.d.lv&&(n0.z+=.085),n0.normalize().applyQuaternion(this.i.hips.mq).applyQuaternion(s0.copy(m.mq).invert()),x.lerp(n0,this.sitK).normalize(),v=-1,y=this.sitK):u.sy&&(u.sy=1)}x.applyQuaternion(m.mq).applyQuaternion(c);let k=n0.copy(g).addScaledVector(x,b);(!p.init||p.cur.distanceToSquared(k)>1)&&(p.cur.copy(k),p.prev.copy(k),p.init=!0);let M=(p.d.stiff*s*15)**2+30,T=Math.exp(-p.d.drag*22*l),z=(p.d.skirt!==void 0?Math.min(f,1.35):f)*p.d.wind*7,q=i*7+g.x*3+u.i;for(let E=0;E<r;E++){ss.subVectors(p.cur,p.prev).multiplyScalar(T),p.prev.copy(p.cur);let C=p.cur,R=Math.min(M*l*l,.8);C.x+=ss.x+(k.x-C.x)*R+ca.x*z*l*l*(1+.5*Math.sin(q)),C.y+=ss.y+(k.y-C.y)*R-p.d.grav*9*l*l+f*p.d.wind*1.2*l*l*Math.sin(q*.8),C.z+=ss.z+(k.z-C.z)*R+ca.z*z*l*l*(1+.5*Math.cos(q)),It.subVectors(C,g).normalize();let P=It.dot(x),L=Math.cos(p.d.max*$0);P<L&&(zt.copy(It).addScaledVector(x,-P).normalize(),It.copy(x).multiplyScalar(L).addScaledVector(zt,Math.sin(p.d.max*$0))),C.copy(g).addScaledVector(It,b)}if(It.subVectors(p.cur,g).normalize().applyQuaternion(h).applyQuaternion(s0.copy(m.mq).invert()),v>0){let E=Math.sin(p.d.skirt),C=Math.cos(p.d.skirt),R=It.x*E+It.z*C,P=v*.94;R<P&&(It.x+=E*(P-R),It.z+=C*(P-R),It.normalize())}y&&(x.applyQuaternion(s0.copy(c).invert()).applyQuaternion(s0.copy(m.mq).invert()),It.lerp(x,y*.8).normalize(),p.d.lv&&(zt.copy(It).applyQuaternion(m.mq),u.sy=zt.y<-.5?1+y*(Math.max(1,Math.min(1.8,(u.mp.y-w.K.mp.y+.03)/(-zt.y*p.len)))-1):1)),At.setFromUnitVectors(p.dir,It),u.mq.copy(m.mq).multiply(At)}}reset(){for(let t of this.spr)t.init=!1}commit(){this.ver++;for(let t of this.B){let a=t.node;a.position.copy(t.mp),a.quaternion.copy(t.mq),t.prop?a.scale.setScalar(Math.max(t.show,1e-4)):t.sy&&(a.scale.y=t.sy)}}};var Q1={};X(Q1,{CLIPS:()=>Ca,gait:()=>X1,hold2:()=>V1,kf:()=>Ce,ss:()=>_e});var{sin:Q,cos:Lt,PI:ha,max:ot,min:qt,abs:ur,floor:Fy}=Math,He=ha*2,_e=(e,t,a)=>{let o=qt(ot((a-e)/(t-e),0),1);return o*o*(3-2*o)},ae=(e,t,a)=>e+(t-e)*a,l6={io:e=>e*e*(3-2*e),in:e=>e*e*e,out:e=>1-(1-e)**3,lin:e=>e,back:e=>1+(1.9+1)*(e-1)**3+1.9*(e-1)**2,el:e=>e>=1?1:1-Math.pow(2,-9*e)*Lt(e*13)},Ce=(e,t)=>{if(e<=t[0][0])return t[0][1];for(let a=1;a<t.length;a++)if(e<t[a][0])return ae(t[a-1][1],t[a][1],l6[t[a][2]||"io"]((e-t[a-1][0])/(t[a][0]-t[a-1][0])));return t[t.length-1][1]},Ie=(e,t)=>{for(let a in t)for(let o of"LR")e[a.replace("?",o)]=t[a]},b0=(e,t)=>{for(let a in t)e[a]=t[a]},Te=(e,t)=>{for(let a in t)e[a]+=t[a]},dr=!1,ee=(e,t,a,o,s,n={})=>{if(dr&&n.k<1){let i=ot(0,n.k);a=ae(e["t"+t+"x"],a,i),o=ae(e["t"+t+"y"],o,i),s=ae(e["t"+t+"z"],s,i),n={...n,k:1}}e["k"+t]=n.k??1,e["t"+t+"x"]=a,e["t"+t+"y"]=o,e["t"+t+"z"]=s,n.p&&(e["p"+t+"x"]=n.p[0],e["p"+t+"y"]=n.p[1],e["p"+t+"z"]=n.p[2]),n.w&&(e["w"+t+"x"]=n.w[0],e["w"+t+"y"]=n.w[1],e["w"+t+"z"]=n.w[2]),n.g!==void 0&&(e["g"+t]=n.g)};function V1(e){for(let t of["L","R"])ee(e,t,.05,-.085,.19,{p:[1,-.7,-.1],w:[4,0,0],g:46})}function gt(e,t,a,o=1){let s=a.st,n=Q(t*He/(s.brT||3.6)),i=Q(t*He/(s.brT||3.6)-.7),r=s.slump||0,l=s.upright||0,c=Q(t*.43+(a.seed||0))*.5+Q(t*.27+2)*.5;b0(e,{hy:-.005-.003*r+n*-.002,hx:c*.009,hrz:c*1.6,hrx:2*r-1.5*l,sx:4.5*r-2*l+n*-.6*o,sz:-c*1.2,cx:5*r-2.5*l+i*-1.3*o,cz:-c*1.1,nx:8*r-2*l+i*.8,dx:-13*r-8+i*.4,dz:c*1.2,dy:Q(t*.31+1)*3}),Ie(e,{"sh?":-.004*r+n*.0022*o,"a?z":10+i*.9+(s.fat||0)*6,"a?x":3*r+2+n*.8,"e?":13+5*r+i*1.4,"w?x":3,"g?":16}),e.aLx+=c*1.5,e.aRx-=c*1.5,s.fem&&Ie(e,{"f?x":-.022,"f?w":3,"ko?":0,"a?z":8+i}),s.back&&(e.hrx+=0),s.stoop&&Te(e,{hrx:4*s.stoop,sx:9*s.stoop,cx:9*s.stoop,nx:3*s.stoop,dx:-25*s.stoop,hy:-.014*s.stoop}),s.handsBack&&a.rest&&Ie(e,{"k?":1,"t?x":.045,"t?y":-.1,"t?z":-.135,"p?x":1,"p?y":-.1,"p?z":-.3,"w?x":25}),s.handsFront&&a.rest&&(ee(e,"L",.012,-.075+n*.002,.15,{p:[1,-.5,-.1],w:[12,20,0],g:24}),ee(e,"R",.03,-.088+n*.002,.138,{p:[1,-.5,-.1],w:[12,20,0],g:24}))}function X1(e,t,a){e=ot(e,.25);let o=a?_e(1.25,2.7,e):_e(1.4,3.2,e),s=ae(qt(.095+.062*e,.178),qt(.13+.024*e,.215),o)*(t.stride||1),n=ae(.6,.36,o);return{g:o,s,sf:n,T:2*s/(n*e)}}function fu(e,t,a){let o=a.st,{g:s,s:n,sf:i}=a.gait,r=o.limp||0,l=o.float||0,c=o.slump||0,h=o.bounce??1,f=1-.72*l,d=a.ph%1;r&&(d=(d+.055*r*Q(He*d))%1),gt(e,t,a,.4),Ie(e,{"k?":o.handsBack?1:0});let p=(k,M)=>{let T=k==="L"?1:-1,z=r&&k==="R"?r:0,q=n*(1-.22*z),E,C=0,R,P=ae(.05,.115,s)*(o.lift||1)*(1-.55*z)*(1-.5*l);if(M<i){let L=M/i;E=ae(q,-q,L),R=-ae(20,6,s)*(1-_e(0,.2,L))*f*(1-.5*c)+ae(42,50,s)*_e(.6,1,L)*f*(1-.5*z)}else{let L=(M-i)/(1-i),H=L*L*(3-2*L);E=ae(-q,q*1.04,ae(L,H,.75)),C=P*Q(ha*qt(1,L*1.04))**.9*(1.15-.4*L),R=ae(ae(42,60,s)*f,-ae(22,8,s)*f,_e(0,.82,L))*(1-.5*z)}e["f"+k+"z"]=E+.012+s*-.02,e["f"+k+"y"]=C,e["f"+k+"p"]=R,e["f"+k+"x"]=-(o.fem?.04:.02)-.012*s,e["f"+k+"w"]=o.fem?1:5+c*5+z*14,e["ko"+k]=o.fem?-2:4+c*3};p("L",d),p("R",(d+.5)%1);let u=Lt(He*2*(d-i*.5)),m=Lt(He*d),g=Lt(He*(d-.06)),b=Lt(He*(d-.12)),x=Lt(He*(d-i*.5)),v=s*.026*h;b0(e,{hy:-ae(.017,.032,s)*(1+c*.25)+(s<.5?u:-u)*ur(s-.5)*2*ae(.0105,.024,s)*h*f+v,hx:x*ae(.014,.006,s)*(1+(o.sway||0)),hry:-m*ae(7,10,s)*f,hrz:x*ae(-2.6,-2,s)*(1+(o.sway||0)*1.3)*f,hrx:ae(2,9,s)+2*c}),b0(e,{sx:3*c+ae(1,5,s),sy:m*ae(5,8,s)*f,sz:x*1.6*f,cx:6*c+ae(0,4,s)+u*.8,cy:b*ae(6.5,11,s)*f,cz:x*1.4*f,nx:9*c+1,ny:-m*2,dx:-13*c-7-ae(1,13,s)-Lt(He*2*(d-i*.5-.06))*1.4*f,dy:-b*ae(3,7,s)*f,dz:-x*1.4});let w=(o.arm??1)*ae(25,46,s)*(1-.8*l),y=ae(18,82,s)*(o.elbow||1);if(!o.handsBack&&!o.handsFront)for(let[k,M]of[["L",-1],["R",1]]){let T=M*g,z=M*b;e["a"+k+"x"]=T*w+ae(2,-6,s),e["a"+k+"z"]=ae(11,17,s)+(o.fat||0)*6,e["a"+k+"y"]=-ae(4,26,s),e["e"+k]=y+ot(0,z)*ae(17,18,s),e["w"+k+"z"]=-z*8,e["g"+k]=ae(18,60,s),e["sh"+k]=-.004*c+s*.006}if(o.handsFront&&(ee(e,"L",.012,-.075+u*.004,.15,{p:[1,-.5,-.1],w:[12,20,0],g:24}),ee(e,"R",.03,-.088+u*.004,.138,{p:[1,-.5,-.1],w:[12,20,0],g:24})),r){let k=ot(0,Lt(He*(d-.5-i*.42)))**2;Te(e,{hy:-.016*r*k,hrz:6*r*k,sz:-5*r*k,cz:-3*r*k,dz:2.5*r*k,hx:-.012*r*k}),e.aRz+=5*k}if(o.bounce>1.1){Te(e,{dz:x*2.4,dx:-2}),Ie(e,{"g?":34});for(let k of"LR")e["a"+k+"z"]+=6}o.carry&&c6(e,t,a)}function c6(e,t){ee(e,"L",.06,-.02,.16,{w:[0,0,0]}),ee(e,"R",.06,-.02,.16)}function is(e,t,a){gt(e,t,a);let o=((a.o.seat??.4)+(a.up||0))/a.scale,s=a.st.slump||0;Ie(e,{"k?":0}),b0(e,{kup:.9,hy:o+.075-a.D.pelvis,hz:-.02,hrx:-4+4*s,sx:e.sx+4,cx:e.cx+2});let n=Q(t*.5)*.5;Ie(e,{"f?z":.2,"f?x":a.st.fem?-.03:.012,"f?w":a.st.fem?2:10,"ko?":a.st.fem?-4:10});let i=ot(0,o-.26);Ie(e,{"f?y":i*.86}),i>.06&&(e.fLp=12+10*Q(t*1.7),e.fRp=12-10*Q(t*1.7),e.fLz=.19+.02*Q(t*1.7),e.fRz=.19-.02*Q(t*1.7)),ee(e,"L",.075,-.135+.003*Q(t*1.7),.165,{p:[1,-.35,-.5],w:[18,8,0],g:18}),ee(e,"R",.075,-.135+.003*Q(t*1.7+.4),.165,{p:[1,-.35,-.5],w:[18,8,0],g:18}),a.fwd&&(e.hz+=a.fwd,e.fLz+=a.fwd,e.fRz+=a.fwd),a.o.foot!==void 0&&(Ie(e,{"f?y":a.o.foot/a.scale,"f?z":.215+(a.fwd||0),"f?p":0}),e.fLz+=.02)}function K1(e,t,a){gt(e,t,a);let o=a.D,s=Q(t*He/4),n=(a.o.seat??0)/a.scale;if(Ie(e,{"k?":0}),a.st.lotus||a.o.lotus){b0(e,{hy:n+.078-o.pelvis,hrx:2,sx:-1+s*-.8,cx:-2-s,nx:0,dx:-6}),Ie(e,{"f?x":-.115,"f?z":.135,"f?y":n-.026,"f?p":30,"f?w":-70,"ko?":68}),e.fLz=.165,ee(e,"L",.155,-.115,.115,{p:[1,-.4,-.4],w:[-40,70,0],g:30}),ee(e,"R",.155,-.115,.115,{p:[1,-.4,-.4],w:[-40,70,0],g:30});return}b0(e,{hy:n+.078-o.pelvis,hz:-.09,hrx:-9,sx:7+s*-.6,cx:8-s,nx:2,dx:-13,kup:2.2}),Ie(e,{"f?z":.245,"f?x":a.st.fem?-.028:.01,"f?w":a.st.fem?2:7,"ko?":a.st.fem?0:7,"f?y":n}),e.fLz=.275,a.short&&(Ie(e,{"f?z":.315}),e.fLz=.335,e.hrx=-5),ee(e,"L",.04,-.115,.285,{p:[1,-.4,-.3],w:[18,10,0],g:26}),ee(e,"R",.045,-.105,.27,{p:[1,-.4,-.3],w:[18,10,0],g:26})}function Ft(e,t,a){let o=a.o.base;if(!o)return gt(e,t,a);(o==="sitGround"?K1:is)(e,t,a),dr=!0}var pr={},Me=(e,t,a,o,s={})=>pr[e]={name:e,dur:t,loop:a,fn:(n,i,r)=>{dr=!1,o(n,i,r),dr=!1},fade:.22,...s};Me("idle",8,!0,(e,t,a)=>{gt(e,t,a);let o=a.st,s=(t+(a.seed||0)*3)%11;if(o.fidget==="tired"&&s>6&&s<8.6){let n=Ce(s,[[6,0],[6.6,1],[8,1],[8.6,0]]);ee(e,"R",ae(.1,.055,n),.235+.008*Q(s*9),-.055,{k:n,p:[1,.3,.3],w:[30,0,0],g:40}),Te(e,{dz:7*n,dx:7*n,cz:2*n})}if(o.fidget==="bounce"&&(Te(e,{hy:-.004+.005*Q(t*3.4),dz:1.6*Q(t*1.7)}),!o.handsBack&&!o.handsFront)){let n=_e(5,5.5,s)*(1-_e(9.5,10,s));ee(e,"L",.115,-.105,.015,{k:n,p:[1,.05,-.35],w:[30,-40,0],g:60}),ee(e,"R",.115,-.105,.015,{k:n,p:[1,.05,-.35],w:[30,-40,0],g:60})}if(o.fidget==="watch"&&s>5&&s<7.4){let n=Ce(s,[[5,0],[5.5,1],[6.9,1],[7.4,0]]);ee(e,"L",-.005,.06,.19,{k:n,p:[1,-.3,0],w:[0,40,0]}),Te(e,{dx:14*n,dy:6*n,nx:4*n})}if(o.fidget==="look"){let n=Ce(s,[[3,0],[3.5,1],[5,1],[5.6,-1],[7,-1],[7.6,0]]);Te(e,{dy:20*n,ny:8*n,cy:4*n})}o.fidget==="sway"&&Te(e,{hx:.01*Q(t*1.1),hrz:1.5*Q(t*1.1),cz:-1.4*Q(t*1.1-.4),dz:1.8*Q(t*1.1-.8)})});Me("walk",1,!0,fu,{gait:1});Me("run",1,!0,fu,{gait:2});Me("sit",8,!0,is);Me("sitGround",8,!0,K1);Me("talk",6,!0,(e,t,a)=>{Ft(e,t,a);let o=t*He/3,s=ot(0,Q(o))**.8,n=ot(0,Q(o+2.6))**.8,i=Q(t*5.2)*.5,r=a.st.gesture??1;ee(e,"R",ae(.13,.135,s),ae(-.1,.035,s)+i*.006,ae(.07,.165,s),{k:s*qt(1,r),p:[.9,-.7,-.3],w:[-24*s,45*s,0],g:12}),ee(e,"L",ae(.13,.14,n),ae(-.1,.02,n)+i*.006,ae(.07,.155,n),{k:n*qt(1,r),p:[.9,-.7,-.3],w:[-24*n,45*n,0],g:12}),Te(e,{dx:2.6*Q(t*4.4)*r+2*s,dz:2.6*Q(o*.5)*r,dy:4*Q(o*.5+1),cx:1.5*s,cy:3*(n-s),hx:.006*Q(o*.5),hy:-.003*s})},{talk:1});Me("wave",1.9,!1,(e,t,a)=>{Ft(e,t,a);let o=Ce(t,[[0,0],[.12,-.12,"out"],[.42,1,"back"],[1.5,1],[1.9,0]]),s=Q((t-.4)*He*2.4)*_e(.35,.5,t)*(1-_e(1.35,1.6,t));e.kR=ot(0,o),ee(e,"R",.295+s*.04,.285-ur(s)*.012,.07,{k:ot(0,qt(o,1)),p:[.6,-1,-.1],w:[-6+26*s,0,0],g:2}),e.aRz+=-14*qt(o,0),Te(e,{shR:.012*o,cz:3.5*o,hrz:-1.5*o,dz:-5*o+s*1.6,dx:-3*o,hy:.004*o})},{back:"idle"});Me("nod",.95,!1,(e,t,a)=>{Ft(e,t,a);let o=Ce(t,[[0,0],[.1,-5,"out"],[.3,17],[.5,-1],[.66,9],[.95,0]]);Te(e,{dx:o,nx:o*.35,cx:o*.12})});Me("shake",1.1,!1,(e,t,a)=>{Ft(e,t,a);let o=_e(0,.12,t)*(1-_e(.8,1.1,t)),s=Q(t*He*2.1)*o;Te(e,{dy:s*23,ny:s*7,cy:-s*2,dz:Q(t*He*2.1-.6)*3*o,dx:3*o})});Me("think",6,!0,(e,t,a)=>{Ft(e,t,a);let o=ot(0,Q(t*4))**6;ee(e,"R",0,.165+o*.005,.15,{p:[.75,-.9,.1],w:[-4,60,0],g:40}),ee(e,"L",-.03,-.012,.14,{p:[1,-.45,.1],w:[12,60,0],g:34}),Te(e,{dz:6+1.6*Q(t*.8),dx:2+Q(t*.9)*2.5,dy:-7+5*Q(t*.5),cz:1.5,hrz:-2.2,hx:-.008})});Me("surprised",1.5,!1,(e,t,a)=>{Ft(e,t,a);let o=Ce(t,[[0,0],[.07,-.35,"out"],[.2,1.15,"out"],[.36,.92],[1.1,.85],[1.5,0]]),s=t>.08&&t<.36?Q((t-.08)/.28*ha):0,n=ot(0,o);Te(e,{hy:.055*s-.014*ot(0,-o)-.01*n,hz:-.035*n,hrx:-4*n,sx:-6*n,cx:-6*n,nx:-4*n,dx:1*n}),Ie(e,{"f?y":.04*s,"f?p":22*s,"f?x":.014*n,"sh?":.02*n}),ee(e,"L",.155,.055+.012*s,.125,{k:qt(1,n),p:[.8,-.8,-.4],w:[-34,60,0],g:-6}),ee(e,"R",.155,.07+.012*s,.125,{k:qt(1,n),p:[.8,-.8,-.4],w:[-34,60,0],g:-6})});Me("sad",5,!0,(e,t,a)=>{Ft(e,t,a);let o=Q(t*He/5);Ie(e,{"k?":0,"a?x":7,"a?z":5,"e?":10}),Te(e,{hy:-.006,sx:5,cx:9-o*1.5,nx:13,dx:12+o*1.5,dz:3,shL:-.01,shR:-.01})});Me("laugh",1.6,!0,(e,t,a)=>{Ft(e,t,a);let o=ur(Q(t*He*2.5)),s=Q(t*He/1.6);Te(e,{hy:-.01+.007*o,hrx:3,sx:-6+o*2,cx:-8+o*4+s*2,nx:-5,dx:-9+s*3,dz:3*s}),Ie(e,{"sh?":.006+.01*o}),ee(e,"L",.012,-.055+o*.004,.148,{p:[1,-.3,-.2],w:[18,30,0],g:22}),a.st.fem?ee(e,"R",-.02,.215+o*.004,.195,{p:[.7,-.8,0],w:[-8,60,0],g:26}):ee(e,"R",.045,-.03+o*.004,.15,{p:[1,-.3,-.2],w:[18,30,0],g:22})});Me("cry",2.4,!0,(e,t,a)=>{Ft(e,t,a);let o=ur(Q(t*He*1.25))**2,s=Q(t*He/1.2);Te(e,{hy:-.012,sx:6,cx:10+o*3,nx:11,dx:9-o*3}),Ie(e,{"sh?":.014+.01*o}),ee(e,"L",.022+.012*s,.222,.178,{p:[.8,-.8,-.1],w:[20,20,0],g:58}),ee(e,"R",.022-.012*s,.222,.178,{p:[.8,-.8,-.1],w:[20,20,0],g:58})});Me("point",1.7,!1,(e,t,a)=>{Ft(e,t,a);let o=Ce(t,[[0,0],[.2,-.28,"out"],[.42,1.06,"out"],[.56,1],[1.3,1],[1.7,0]]);Te(e,{aRx:86*o,aRz:5*o,eR:-11*o,wRy:18*o,gR:8*o,cy:13*o,sy:7*o,hry:3*o,dy:-11*o,hz:.012*o,cx:3*o,shR:.012*o}),o>0&&(e.kR=0)});Me("give",2,!1,(e,t,a)=>{Ft(e,t,a);let o=Ce(t,[[0,0],[.18,-.1],[.6,1,"out"],[1.55,1],[2,0]]),s=qt(1,ot(0,o));ee(e,"R",.012,.02,.255,{k:s,p:[.9,-.7,-.2],w:[6,50,0],g:34}),ee(e,"L",.03,.01,.245,{k:s,p:[.9,-.7,-.2],w:[-20,60,0],g:20}),Te(e,{hrx:5*o,sx:5*o,cx:6*o,nx:3*o,dx:-8*o,hz:-.015*o})},{props:["letter"],propT:[.12,1.75]});Me("bow",1.9,!1,(e,t,a)=>{gt(e,t,a);let o=Ce(t,[[0,0],[.12,-.06],[.62,1],[1.15,1],[1.8,0]]);Te(e,{hrx:20*o,sx:13*o,cx:11*o,nx:10*o,dx:15*o,hz:-.05*o}),Ie(e,{"a?x":24*o,"a?z":-3*o})});Me("phone",7,!0,(e,t,a)=>{Ft(e,t,a);let o=ot(0,Q(t*6))**4*(Q(t*.9)>0?1:0);ee(e,"R",.015,.04+.002*Q(t*1.7),.185,{p:[.9,-.8,-.2],w:[-22,62,0],g:42}),Q(t*.45)>-.2&&ee(e,"L",-.03,.03+o*.01,.18,{k:_e(-.2,0,Q(t*.45)),p:[.9,-.8,-.2],w:[-5,50,0],g:50}),Te(e,{nx:7,dx:15+Q(t*.7),dy:-4,cx:4,dz:-2})},{props:["phone"]});Me("sleep",6,!0,(e,t,a)=>{let o=Q(t*He/5),s=(a.o.seat??0)/a.scale;b0(e,{hy:s+.092-a.D.pelvis,hz:a.D.pelvis*0,hrx:-90,legFK:1,sx:2+o*.7,cx:3-o*1.2,nx:8,dx:3,dy:16+o,dz:4}),Ie(e,{"l?x":5,"l?z":7,"l?k":5,"f?p":28}),ee(e,"L",0,-.06,.128+o*.004,{p:[1,0,-.15],w:[12,20,0]}),ee(e,"R",.012,-.085,.126+o*.004,{p:[1,0,-.15],w:[12,20,0]}),e.lRx=24,e.lRk=44,e.lRz=9},{eyes:0,lie:1});Me("sleepSit",6,!0,(e,t,a)=>{is(e,t,a);let o=Q(t*He/5),s=Ce(t%6,[[0,0],[3.6,1],[4,-.25,"out"],[4.6,.1],[6,0]]);Te(e,{cx:6,nx:14+7*s+o,dx:14+12*s,dz:8+4*s})},{eyes:0});Me("typing",4,!0,(e,t,a)=>{is(e,t,a);let o=t*13,s=ot(0,Q(o))*(Q(t*2.1)>-.6?1:0),n=ot(0,Q(o*1.19+2))*(Q(t*2.1+.5)>-.6?1:0);ee(e,"L",.05+.012*Q(t*3),-.055+s*.012,.215,{p:[1,-.6,-.4],w:[14,10,0],g:24+s*22}),ee(e,"R",.05+.012*Q(t*2.6+1),-.055+n*.012,.215,{p:[1,-.6,-.4],w:[14,10,0],g:24+n*22}),Te(e,{sx:4,cx:6,nx:8,dx:-4+Q(t*1.3),dy:4*Q(t*.8)})});Me("cheer",1.5,!0,(e,t,a)=>{gt(e,t,a);let o=t%.75/.75,s=o>.3&&o<.85?Q((o-.3)/.55*ha):0,n=Ce(o,[[0,0],[.22,1],[.36,0],[.84,0],[.92,.8],[1,0]]),i=Ce(o,[[0,.75],[.22,.55],[.42,1,"out"],[.8,1],[1,.75]]);Te(e,{hy:.085*s-.035*n,sx:-3+7*n,cx:-5+6*n,dx:-7+6*n}),Ie(e,{"f?y":.07*s,"f?p":34*s,"sh?":.018*i});let r=ae(.14,.315,i);ee(e,"L",.275,r,.05,{p:[1,-.5,.1],w:[-6,60,0],g:50}),ee(e,"R",.275,r,.05,{p:[1,-.5,.1],w:[-6,60,0],g:50})});var _n=(e,t,a)=>{gt(e,t,a);let o=Q(t*He/1.5);b0(e,{hy:-.03+o*.005,hry:-14,sy:3,cy:6,dy:6,fLz:.055,fRz:-.055,fRw:22,fLx:.018,fRx:.022}),Ie(e,{"k?":0,"a?x":20,"a?z":16,"e?":58+o*4,"g?":60})};Me("battle",1.5,!0,_n,{props:["weapon"]});Me("attack",1.05,!1,(e,t,a)=>{_n(e,t,a);let o=Ce(t,[[0,0],[.3,-1,"out"],[.36,-1.02],[.47,1.12,"out"],[.62,1],[.78,.9],[1.05,0]]),s=ot(0,o),n=ot(0,-o),i=a.st.attack||"swing";Te(e,{hz:.1*s-.045*n,hy:-.022*s-.014*n,hry:24*s-18*n,sy:10*s-12*n,cy:16*s-20*n,dy:-34*s+32*n,hrx:8*s-3*n,cx:9*s-5*n}),e.fRz+=.07*s,e.fRp=42*s,e.fLz+=.075*_e(.3,.46,t)*(1-_e(.8,1.05,t)),e.fLy=.05*ot(0,Q(_e(.28,.46,t)*ha)),i==="thrust"||i==="throw"?ee(e,"R",ae(.13,.02,s),.1+.05*n,ae(-.02-.05*n,.275,s),{k:qt(1,ot(s,n)),p:[1,-.2,-.6],w:[0,40*s,0],g:i==="throw"?ae(60,0,s):60}):i==="strum"?(ee(e,"R",.02+.03*o,-.03-.07*s+.03*n,.185,{p:[1,0,-.1],g:40}),ee(e,"L",.175,.045,.15,{p:[.8,-.9,0],w:[-20,70,0],g:55})):ee(e,"R",Ce(t,[[0,.13],[.3,.15],[.42,.12],[.5,-.1],[.62,-.12],[1.05,.13]]),Ce(t,[[0,0],[.3,.27,"out"],[.4,.2],[.5,-.045],[.62,-.065],[1.05,0]]),Ce(t,[[0,.1],[.3,-.05],[.42,.22],[.5,.21],[.62,.16],[1.05,.1]]),{k:_e(0,.12,t)*(1-_e(.85,1.05,t)),p:[1,-.1,-.5],w:[Ce(t,[[0,0],[.3,-26],[.5,10],[1.05,0]]),0,0],g:66}),Te(e,{aLx:-34*s,aLz:24*s})},{props:["weapon"],hitT:.46});Me("cast",1.5,!1,(e,t,a)=>{_n(e,t,a);let o=Ce(t,[[0,0],[.55,1],[.62,1],[.78,0,"out"],[1.5,0]]),s=Ce(t,[[0,0],[.6,0],[.8,1.05,"out"],[1.1,1],[1.5,0]]),n=Q(t*40)*.002*o;ee(e,"L",ae(.02,.15,s),ae(.055,.165,s)+n,ae(.15,.215,s),{k:qt(1,o+s),p:[1,-.4,-.2],w:[ae(0,-58,s),60,0],g:ae(24,-4,s)}),ee(e,"R",ae(.02,.15,s),ae(.035,.165,s)+n,ae(.15,.215,s),{k:qt(1,o+s),p:[1,-.4,-.2],w:[ae(0,-58,s),60,0],g:ae(24,-4,s)}),Te(e,{hy:-.026*o+.012*s,hry:14*(o+s),cx:8*o-7*s,sx:3*o-5*s,nx:6*o-3*s,dx:7*o-4*s,dy:-6*(o+s)}),Ie(e,{"sh?":.01*s})},{hitT:.7});Me("hit",.7,!1,(e,t,a)=>{_n(e,t,a);let o=Ce(t,[[0,0],[.07,1,"out"],[.26,.75],[.7,0]]),s=Q(t*26)*(1-_e(.1,.55,t));Te(e,{hz:-.075*o,hy:-.022*o,hrx:-9*o,sx:-10*o,cx:-12*o,nx:9*o,dx:13*o,dz:7*s*o,cy:12*o,cz:2*s}),Ie(e,{"a?x":24*o,"a?z":28*o,"sh?":.018*o,"g?":-30*o}),e.fRz-=.05*o,e.fLp=-14*o});Me("guard",1.6,!0,(e,t,a)=>{_n(e,t,a);let o=Q(t*He/.8)*.5;b0(e,{hy:-.052+o*.003,sx:9,cx:11,nx:9,dx:2,hrx:4}),ee(e,"L",-.015,.125+o*.003,.165,{p:[1,-.6,.1],w:[0,20,0],g:62}),ee(e,"R",-.015,.1+o*.003,.18,{p:[1,-.6,.1],w:[0,20,0],g:62}),Ie(e,{"sh?":.014})},{props:["weapon"]});Me("down",1.3,!1,(e,t,a)=>{gt(e,t,a,.5);let o=Ce(t,[[0,0],[.18,.15,"out"],[.55,.62],[.7,.6],[1.15,1]]),s=qt(1,o*1.6),n=Q(t*1.6)*_e(1.2,2,t);Ie(e,{"k?":0}),b0(e,{hy:ae(0,.082-a.D.pelvis,s),hz:-.03*s,hrx:ae(0,-4,o),sx:ae(0,16,o)+n,cx:ae(0,19,o)+n,nx:16*o,dx:ae(-5,20,o),dz:7*o}),Ie(e,{legFK:s}),e.lLx=82*s,e.lRx=80*s,e.lLz=16*s,e.lRz=14*s,e.lLk=12*s,e.lRk=26*s,Ie(e,{"f?p":0}),e.fLp=e.fRp=-8*s,ee(e,"L",.1,-.15,.1,{k:_e(.45,1,o),p:[1,.2,-.6],w:[20,0,0]}),ee(e,"R",.1,-.15,.1,{k:_e(.45,1,o),p:[1,.2,-.6],w:[20,0,0]})},{hold:1,eyes:.35});Me("rest",4,!0,(e,t,a)=>{K1(e,t,a);let o=Q(t*He/4);a.st.lotus||(b0(e,{hrx:-20,sx:2-o,cx:-2-2*o,nx:-2,dx:-8+2*o,dz:3*Q(t*.8)}),ee(e,"L",.135,-.155,-.135,{p:[.7,.1,-1],w:[-30,-30,0],g:0}),ee(e,"R",.135,-.155,-.135,{p:[.7,.1,-1],w:[-30,-30,0],g:0}),e.fLz=.29,e.fLp=-6)});Me("victory",2.6,!0,(e,t,a)=>{gt(e,t,a);let o=a.st.victory||"pump";if(o==="relief"){let s=Ce(t%2.6,[[0,0],[.8,1],[1.2,1],[2.2,0],[2.6,0]]);ee(e,"R",.01,.08+.006*s,.15,{p:[1,-.5,-.1],w:[14,40,0],g:14}),Te(e,{cx:-4-4*s,sx:-3,dx:-4,dz:4}),Ie(e,{"sh?":.012*s})}else if(o==="umbrella")Te(e,{hry:6*Q(t*He/2.6),dz:5,dx:-4,hy:.004*Q(t*He/1.3)});else{let s=t%1.3/1.3,n=Ce(s,[[0,.8],[.2,.4],[.38,1,"back"],[1,.8]]);ee(e,"R",.255,ae(.1,.325,n),.06,{p:[1,-.6,.1],g:66}),ee(e,"L",.115,-.105,.015,{p:[1,.05,-.35],w:[30,-40,0],g:60}),Te(e,{hy:-.012+.016*n,cz:4,hrz:-3,dz:-4,dx:-8,sx:-3}),e.fRz=.02}});Me("umbrella",8,!0,(e,t,a)=>{gt(e,t,a)});Me("strum",2,!0,(e,t,a)=>{(a.o.seat?is:gt)(e,t,a);let o=Q(t*He*2),s=Q(t*He);ee(e,"R",.018+.01*o,-.052-.038*o,.185,{p:[1,0,-.1],w:[16*o,10,0],g:34}),ee(e,"L",.19+.014*Q(t*ha),.052,.14,{p:[.8,-.9,.1],w:[-18,80,0],g:58}),Te(e,{hx:.01*s,hrz:2*s,cz:-2*s,dz:4*Q(t*He-.5),dx:5+3*o*.4,dy:9,hy:.003*o}),a.o.seat||(e.fRp=12*ot(0,o))},{guitar:1});Me("sing",4,!0,(e,t,a)=>{pr.strum.fn(e,t,a),Te(e,{dx:-13+3*Q(t*ha),dy:-6})},{guitar:1,talk:1});Me("ride",2,!0,(e,t,a)=>{a.o.seat??=.55,is(e,t,a);let o=Q(t*9)*.0018;if(e.hy+=o,ee(e,"L",.085,-.015,.235,{p:[1,-.5,-.3],w:[10,0,0],g:70}),ee(e,"R",.085,-.015,.235,{p:[1,-.5,-.3],w:[10,0,0],g:70}),Te(e,{dz:1.5*Q(t*2),sx:3,cx:2}),Ie(e,{"f?z":.15,"f?y":(a.o.seat-.4)/a.scale*.8,"f?p":0}),a.o.foot!==void 0&&Ie(e,{"f?y":a.o.foot/a.scale,"f?z":.245}),a.o.bar){let[s,n,i]=a.o.bar,r=a.D,l=(e.hrx+e.sx+e.cx)*ha/180,c=r.chest-r.pelvis,h=r.pelvis+e.hy+c*Lt(l*.6),f=e.hz+c*Q(l*.6),d=n/a.scale-h,p=i/a.scale-f;for(let u of"LR")ee(e,u,s/a.scale,d*Lt(l)+p*Q(l),p*Lt(l)-d*Q(l),{p:[1,-.6,-.3],w:[8,0,0],g:78})}});Me("stretch",2.8,!1,(e,t,a)=>{gt(e,t,a);let o=Ce(t,[[0,0],[.25,-.1],[1.1,1],[2,1.03],[2.5,0,"out"],[2.8,0]]),s=ot(0,o),n=Q(t*30)*.001*_e(1,1.3,t)*(1-_e(1.9,2.1,t));ee(e,"L",ae(.1,.035,s),ae(0,.4,s)+n,.02,{k:s,p:[1,.1,.3],w:[-30,0,0],g:20}),ee(e,"R",ae(.1,.035,s),ae(0,.4,s)+n,.02,{k:s,p:[1,.1,.3],w:[-30,0,0],g:20}),Te(e,{sx:-7*o,cx:-9*o,dx:-9*o,hy:.012*o,cz:4*Q(ot(0,t-1)*2)*o}),Ie(e,{"sh?":.022*o,"f?p":20*o})});Me("pickup",1.5,!1,(e,t,a)=>{gt(e,t,a);let o=Ce(t,[[0,0],[.5,1],[.8,1],[1.4,0]]);Te(e,{hy:-.17*o,hz:-.05*o,hrx:26*o,sx:15*o,cx:14*o,dx:-6*o}),e.fRz=-.09*o,e.fRp=40*o,ee(e,"R",.02,-.13,.235,{k:o,p:[1,0,-.4],g:ae(0,60,_e(.5,.75,t))}),e.aLx+=20*o});Me("vat",2.4,!0,(e,t,a)=>{gt(e,t,a,.6);let o=Q(t*He/1.2),s=Lt(t*He/1.2);ee(e,"L",.07,-.05+o*.02,.42+s*.025,{p:[1,.1,-.4],w:[18,0,0],g:40}),ee(e,"R",.07,-.05-o*.02,.42-s*.025,{p:[1,.1,-.4],w:[18,0,0],g:40}),Te(e,{hrx:17,sx:15,cx:14+o*1.2,nx:-4,dx:-8,cy:o*2.4,hy:-.012,hz:-.02})});Me("work",1.6,!0,(e,t,a)=>{gt(e,t,a);let o=Q(t*He/.8),s=Lt(t*He/.8);ee(e,"L",.055,-.06+o*.035,.205+s*.02,{p:[1,-.4,-.3],w:[10,10,0],g:50}),ee(e,"R",.055,-.06-o*.035,.205-s*.02,{p:[1,-.4,-.3],w:[10,10,0],g:50}),Te(e,{hrx:7,sx:9,cx:9+o*1.5,nx:7,dx:-2,cy:o*3,hy:-.012})});Me("sweep",1.6,!0,(e,t,a)=>{gt(e,t,a);let o=Q(t*He/1.6);ee(e,"L",-.02+o*.05,.03,.18,{p:[1,-.5,-.2],g:60}),ee(e,"R",.04-o*.05,-.07,.2,{p:[1,-.4,-.2],g:60}),Te(e,{sy:o*12,cy:o*14,cx:9,sx:6,nx:8,dx:-4,dy:-o*10,hx:o*.015})});Me("lean",6,!0,(e,t,a)=>{gt(e,t,a),Ie(e,{"k?":0}),ee(e,"L",-.055,.035,.14,{p:[1,-.25,.05],w:[8,60,0],g:34}),ee(e,"R",-.045,.015,.155,{p:[1,-.25,.05],w:[8,60,0],g:34}),Te(e,{hz:-.04,hrx:-5,sx:-1,dx:-1,dz:3}),b0(e,{fRx:-.09,fRz:.07,fRy:0})});Me("listen",5,!0,(e,t,a)=>{Ft(e,t,a),ee(e,"R",.165,.235,.045,{p:[1,-.7,-.1],w:[-10,30,0],g:24}),Te(e,{dz:-9,dy:14,cz:-3,dx:-2+Q(t)})});Me("kneel",4,!0,(e,t,a)=>{gt(e,t,a),b0(e,{hy:-.215+.002*Q(t*1.6),hrx:6,sx:7,cx:6,dx:-2,fRz:-.16,fRp:62,fLz:.1,hz:-.02}),ee(e,"L",.06,-.11,.16,{}),ee(e,"R",.02,-.07,.18,{w:[0,30,0]})});Me("jump",.8,!1,(e,t,a)=>{gt(e,t,a);let o=t>.2&&t<.6?Q((t-.2)/.4*ha):0,s=Ce(t,[[0,0],[.17,1],[.24,0],[.58,0],[.66,1],[.8,0]]);Te(e,{hy:.16*o-.06*s,sx:8*s,cx:7*s}),Ie(e,{"f?y":.14*o,"f?p":40*o,"a?x":60*o-20*s,"a?z":24*o})});Me("eat",2.6,!1,(e,t,a)=>{Ft(e,t,a);let o=Ce(t,[[0,0],[.42,1,"out"],[.82,1],[1.1,.52],[1.5,.55],[1.78,.97],[2.02,.97],[2.6,0]]),s=Ce(t,[[0,0],[.2,.7],[2.2,.7],[2.6,0]]),n=_e(.4,.52,t)*(1-_e(.66,.8,t))+.6*_e(1.76,1.86,t)*(1-_e(1.94,2.06,t)),i=_e(.8,.95,t)*(1-_e(1.6,1.75,t))+_e(2,2.1,t)*(1-_e(2.45,2.6,t));ee(e,"R",ae(.055,.004,o),ae(-.06,.188,o),ae(.185,.176,o),{k:qt(1,o*1.5),p:[.85,-.9,0],w:[ae(4,-14,o),56,0],g:46}),ee(e,"L",.018,ae(-.06,.062,o),.198,{k:s,p:[1,-.55,-.1],w:[-46,40,0],g:26}),Te(e,{dx:9*n-3*o+i*2.4*Q(t*21),nx:5*n,cx:3*n+2*o,dz:i*2.2*Q(t*10.5),hy:-.003*n})},{food:1,talkT:[[.8,1.65],[2,2.5]]});Me("drink",2.4,!1,(e,t,a)=>{Ft(e,t,a);let o=Ce(t,[[0,0],[.5,1,"out"],[1.45,1],[2.1,.1],[2.4,0]]),s=_e(.55,.85,t)*(1-_e(1.3,1.55,t));ee(e,"R",.018,ae(-.05,.178,o)+.012*s,ae(.19,.172,o),{k:qt(1,o*1.4),p:[.95,-.8,0],w:[-10-26*s,46,0],g:40}),ee(e,"L",.022,ae(-.06,.166,o)+.012*s,ae(.19,.168,o),{k:qt(1,o*1.4),p:[.95,-.8,0],w:[-10-26*s,46,0],g:34}),Te(e,{dx:-15*s+3*o,nx:-6*s,cx:-3*s})},{food:2,eyes:void 0});Me("rub_wrist",3.6,!1,(e,t,a)=>{Ft(e,t,a);let o=a.um,s=Ce(t,[[0,0],[.5,1],[2.75,1],[3.05,.7],[3.6,0]]),n=Ce(t,[[0,0],[.35,0],[.75,1,"out"],[2.6,1],[2.95,0]]),i=(t-.75)*He/.95,r=_e(.7,.9,t)*(1-_e(2.45,2.65,t)),l=_e(2.75,2.85,t)*(1-_e(3.2,3.4,t))*Q(t*34);o||ee(e,"R",.036+.004*Q(i)*r,.022+.005*Lt(i)*r,.196,{k:s,p:[1,-.75,-.15],w:[-4+20*Lt(i)*r+30*l,34+30*Q(i)*r,16*Q(i)*r],g:24+18*r*Q(i)});let c=o?-.096:.016,h=o?.012:.05,f=o?.15:.188;ee(e,"L",ae(.09,c,n)+.006*Q(i)*r,ae(-.06,h,n)+.004*Lt(i*2)*r,f+.013*Lt(i)*r,{k:n,p:[1,-.35,.05],w:[16+6*Q(i)*r,o?30:4,o?0:-10],g:62+16*r*Q(i*2)}),Te(e,{dx:13*s,nx:6*s,dy:(o?-9:-6)*s,dz:-3*s,cx:3*s,shR:.004*s})});for(let e of["talk","wave","nod","shake","think","surprised","sad","laugh","cry","point","give","phone","listen","eat","drink","rub_wrist"])pr[e].seatable=!0;var Ca=pr;var J1={};X(J1,{makeMaterials:()=>Y1,shared:()=>ls});import*as Je from"three";var rs=24,ls={uTime:{value:0},uFill:{value:.12}},h6=`
float ch21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float cn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch21(i),ch21(i+vec2(1,0)),f.x),mix(ch21(i+vec2(0,1)),ch21(i+vec2(1,1)),f.x),f.y);}
float cfbm(vec2 p){return cn2(p)*.55+cn2(p*2.1+3.7)*.3+cn2(p*4.3+9.1)*.15;}
float cline(float x,float w){float a=fwidth(x)+1e-5;return 1.-smoothstep(w-a,w+a,abs(fract(x-.5)-.5));}
// p:绑定姿势坐标 n:法线  返回颜色
vec3 charPattern(int id,vec3 base,vec3 B,vec3 C,vec3 p,vec3 n,float sc){
  vec3 q=p*sc; float ang=atan(p.x,p.z+.0001);
  vec2 uv=vec2(ang*.115*sc,q.y); // 绕身体展开
  if(id==1){ // 扎染：靛蓝底，白色晕染花朵 + 细裂纹
    vec2 g=uv*9.; vec2 c=floor(g); vec3 col=base*(.78+.42*cfbm(uv*16.)); float m=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 k=c+vec2(i,j); float h=ch21(k); vec2 o=k+.5+.32*(vec2(h,fract(h*17.3))-.5); vec2 d=g-o; float r=length(d),a=atan(d.y,d.x)+h*6.28;
      float pet=.27+.075*cos(a*floor(5.+h*3.99)); float w=.05+.03*cfbm(g*2.5); m=max(m,smoothstep(w,0.,abs(r-pet))); m=max(m,smoothstep(.10,.05,r)); m=max(m,smoothstep(w*.6,0.,abs(r-pet*1.45))*.45*step(.0,cos(a*22.)));}
    return mix(col,B,m*.93); }
  if(id==2){ float a=cline(ang*18.*sc,.18); return base*(1.-.16*a); }
  if(id==3){ float t=sin((q.x+q.y+q.z)*700.); float f=1.-smoothstep(.0,.004,fwidth(q.y)); return mix(base,B,.16+.10*cfbm(uv*30.)+.12*t*f); }
  if(id==4){ float a=cline(uv.x*11.,.22),b=cline(uv.y*11.,.22),c2=cline(uv.x*11.+.35,.04)+cline(uv.y*11.+.35,.04); vec3 col=mix(base,B,(a+b)*.42); return mix(col,C,min(c2,1.)*.55); }
  if(id==5){ // 刺绣：一排小花 + 边线
    vec2 g=vec2(uv.x*17.,uv.y*17.); vec2 c=floor(g); float h=ch21(c); vec2 d=fract(g)-.5; float r=length(d),a=atan(d.y,d.x); vec3 col=base;
    float pet=.24+.10*cos(a*5.); col=mix(col,h>.5?B:C,smoothstep(.05,.0,r-pet)); col=mix(col,vec3(.98,.86,.35),smoothstep(.12,.07,r)); vec2 e=abs(fract(g+.5)-.5); col=mix(col,vec3(.30,.55,.36),smoothstep(.10,.05,length(e))); return col; }
  if(id==6){ vec2 g=uv*13.; vec2 c=floor(g); float h=ch21(c); vec2 d=fract(g)-.5-.35*(vec2(h,fract(h*31.))-.5); float r=length(d),a=atan(d.y,d.x)+h*6.; vec3 col=base; float s=step(.25,h);
    col=mix(col,h>.6?B:C,s*smoothstep(.04,0.,r-(.2+.07*cos(a*5.)))); col=mix(col,vec3(1.,.9,.55),s*smoothstep(.09,.05,r)); return col; }
  if(id==7){ // 石头 + 水草苔
    float a=cfbm(p.xy*14.+p.z*9.),b=cfbm(p.zy*7.+p.x*11.); vec3 col=base*(.72+.5*a); col=mix(col,B,smoothstep(.52,.72,b+.22*n.y)); col=mix(col,C,smoothstep(.74,.80,cfbm(p.xz*40.+p.y*31.))*.6); return col; }
  if(id==9){ float a=sin(length(p.xz)*420.*sc)*.5+.5,b=sin(ang*70.)*.5+.5; float f=1.-smoothstep(.002,.006,fwidth(p.y)+fwidth(p.x)); return base*(.86+.20*mix(.5,abs(a-b),f)); }
  if(id==10){ // 油纸伞：稀疏的手绘花枝，伞面微透光
    vec2 g=p.xz*7.5+3.; vec2 c=floor(g); float h=ch21(c+2.); vec2 d=fract(g)-.5-.3*(vec2(h,fract(h*31.))-.5); float r=length(d),a=atan(d.y,d.x)+h*6.; vec3 col=base*(.95+.10*cfbm(p.xz*30.)); float s=step(.52,h);
    col=mix(col,h>.78?C:B,s*smoothstep(.05,0.,r-(.20+.06*cos(a*5.)))); col=mix(col,vec3(1.,.88,.5),s*smoothstep(.08,.04,r)); return col; }
  if(id==11){ float a=smoothstep(-.1,.1,sin(uv.y*sc*190.)); return mix(base,B,a); }
  if(id==12){ float a=cfbm(vec2(p.x*60.,p.y*8.)+p.z*20.); return base*(.78+.4*a); }
  if(id==13){ float a=cfbm(vec2(uv.x*160.,uv.y*18.))*.5+cfbm(vec2(uv.x*18.,uv.y*160.))*.5; return mix(base,B,smoothstep(.35,.75,a)*.38); }
  if(id==14){ vec2 g=uv*16.; g.x+=.5*mod(floor(g.y),2.); float r=length(fract(g)-.5); return mix(base,B,1.-smoothstep(.2,.2+fwidth(g.y)*1.2,r)); }
  if(id==15){ float a=cn2(vec2(ang*26.+cn2(q.xy*9.)*2.,q.y*5.)); return base*(.90+.22*a); }
  return base;
}
// 猫毛：mask.r=白腹白手套 g=重点色区 b=头；mode 0纯色 1虎斑 2三花/玳瑁 3奶牛
vec3 catCoat(vec3 m,vec3 A,vec3 B,vec3 C,float mode,float white,float pts,vec3 p){
  vec3 col=A; float n=cfbm(p.zy*22.+p.x*17.);
  if(mode>.5&&mode<1.5){ float bodyS=sin((p.z+abs(p.x)*.35)*118.+n*3.2),legS=sin(p.y*230.+n*2.),headS=sin(abs(p.x)*210.+(p.z-.12)*40.)*step(.238,p.y),tailS=sin((p.y-p.z)*105.);
    float s=mix(bodyS,legS,smoothstep(.10,.075,p.y)); s=mix(s,tailS,smoothstep(-.145,-.165,p.z)); s=mix(s,headS,smoothstep(.10,.13,p.z)*smoothstep(.19,.21,p.y)); col=mix(A,B,smoothstep(.25,.62,s)*.85); col=mix(col,A*1.12,smoothstep(.0,.8,-s)*.4); }
  else if(mode>1.5&&mode<2.5){ float a=cn2(p.zx*15.+vec2(p.y*9.,3.)),b=cn2(p.zx*17.+vec2(7.,p.y*11.)); col=mix(col,B,smoothstep(.50,.56,a)); col=mix(col,C,smoothstep(.56,.62,b)); }
  else if(mode>2.5){ float a=cn2(p.zx*vec2(13.,19.)+vec2(p.y*8.+1.7,.4)); col=mix(col,B,smoothstep(.50,.55,a)); }
  col=mix(col,C,m.g*pts); col=mix(col,vec3(.93,.90,.85),smoothstep(.45,.62,m.r)*white); return col*(.94+.12*n);
}`,du={};function uu(e,t,a){e.onBeforeCompile=o=>{Object.assign(o.uniforms,t,ls);let s=o.vertexShader,n=o.fragmentShader,i=du[a?"f":"b"];if(i&&i.vi===s&&i.fi===n){o.vertexShader=i.v,o.fragmentShader=i.f,e.userData.shader=o;return}o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
      attribute vec4 aCol; ${a?"":"attribute float aMat; flat varying int vMat;"} varying vec4 vCol; varying vec3 vBind; varying vec3 vBN; uniform float uCloud; uniform float uTime; uniform float uFold; uniform vec4 uFoldP;
      // 收伞：伞面沿伞骨折下来，花跟着布一起折（花样按没折时的位置画）。uFoldP=伞柄 x,z、伞顶 y、伞面材质号
      void foldUp(inout vec3 p,inout vec3 n,float mt){ vec2 d=p.xz-uFoldP.xy; float r=length(d),k=uFold; if(r<.024) return; vec2 u=d/r; if(abs(mt-uFoldP.w)>.5){ p.xz=uFoldP.xy+u*mix(r,.012,k); p.y-=k*r*.5; return; }
        float dy=uFoldP.z-p.y,L=length(vec2(r,dy)),a=mix(atan(dy,r),1.50,k),t=L/.5,rib=abs(fract(atan(u.x,u.y)*12./6.28319)-.5)*2.,q=L*cos(a)*mix(1.,.86+.34*rib,k)+.012*k*(1.-.5*t),tw=k*t*.16; u=vec2(u.x*cos(tw)+u.y*sin(tw),u.y*cos(tw)-u.x*sin(tw)); p=vec3(uFoldP.x+u.x*q,uFoldP.z-L*sin(a),uFoldP.y+u.y*q); n=normalize(mix(n,vec3(u.x,.15,u.y),smoothstep(0.,.5,k))); }`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
      ${a?"":"if(uFold>.001){ vec3 fp=position; foldUp(fp,objectNormal,aMat); }"}`).replace("#include <begin_vertex>",`#include <begin_vertex>
      ${a?"":"if(uFold>.001){ vec3 fn=normal; foldUp(transformed,fn,aMat); }"}
      vCol = ${a?"vec4(1.)":"aCol"}; vBind = position; vBN = normal; ${a?"":"vMat = int(aMat+.5);"}`).replace("#include <skinning_vertex>",`#include <skinning_vertex>
      if(uCloud>0.){ float h=position.y; float k=smoothstep(h*.45,h*.45+.55,uCloud*1.25); vec3 w=vec3(sin(uTime*1.3+h*7.+position.x*9.),.8+.5*sin(position.x*23.+h*11.),cos(uTime*1.1+h*6.+position.z*9.)); transformed+=w*k*k*.38; transformed.xz*=1.+k*.5; }`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
      ${a?"":"flat varying int vMat;"} varying vec4 vCol; varying vec3 vBind; varying vec3 vBN; uniform float uCloud; uniform float uRain; uniform float uTime; uniform vec3 uTint; uniform float uTintA; uniform float uGlow; uniform vec3 uGlowC; uniform float uOpacity; uniform float uCrack; uniform float uFill; uniform float uFold; uniform vec2 uSkin; float gCrack=0.;
      ${a?"":`uniform vec4 uA[${rs}]; uniform vec4 uB[${rs}]; uniform vec4 uC[${rs}]; uniform vec4 uD[${rs}]; uniform vec4 uE[${rs}];
      vec3 hueRot( vec3 c, vec4 e ){ float s = sin( e.x ), k = cos( e.x ); vec3 a = vec3( .57735 ); c = c * k + cross( a, c ) * s + a * dot( a, c ) * ( 1. - k ); float l = dot( c, vec3( .3, .6, .1 ) ); return max( mix( vec3( l ), c, e.y ) * e.z, 0. ); }`}
      float gSSS=0.; float gRim=.5; float gAO=1.;`+h6).replace("#include <lights_physical_pars_fragment>",Je.ShaderChunk.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;",`
        float rawNL = dot( geometryNormal, directLight.direction );
        float wrapNL = saturate( ( rawNL + .32 ) / 1.32 );
        float toon = smoothstep( .02, .62, wrapNL );
        float lit = mix( dotNL, toon * .86, .55 );
        vec3 irradiance = vec3( lit );
        // 明暗交界处透一点暖色（皮肤最明显）
        float term = smoothstep( .0, .28, wrapNL ) * ( 1. - smoothstep( .28, .62, wrapNL ) );
        irradiance += vec3( .20, .05, .02 ) * term * gSSS;
        irradiance *= directLight.color;`).replace("irradiance * specularBRDF * material.multiScatteringCompensation","irradiance * specularBRDF * clamp( material.multiScatteringCompensation, vec3( 0. ), vec3( 2.5 ) )")).replace("#include <map_fragment>",a?`
        vec4 ft = texture2D( map, vMapUv ); float fa = ft.a; vec3 fc = ft.rgb / max( fa, .004 );
        diffuseColor.rgb = pow( fc, vec3( 2.2 ) ); diffuseColor.a = fa * max( uOpacity, uSkin.x ); gSSS=.8; gRim=.0; gAO=1.;`:`
        vec4 mA=uA[vMat],mB=uB[vMat],mC=uC[vMat],mD=uD[vMat];
        vec3 cb = hueRot( pow( clamp( vCol.rgb, 0., 1. ), vec3( 2.2 ) ) * mA.rgb, uE[vMat] ); vec3 c0 = cb; cb = charPattern( int(mA.a+.5), cb, mB.rgb, mC.rgb, vBind, vBN, mD.y ); if( uFold > .001 && mA.a > 9.5 && mA.a < 10.5 ) cb = mix( cb, c0, .5 * uFold );
        if( mA.a > 7.5 && mA.a < 8.5 ) { cb = catCoat( vCol.rgb, mA.rgb, mB.rgb, mC.rgb, mD.y, mD.z, mD.w, vBind ); mD = vec4( .3, 1., 0., 0. ); }
        if( mA.a > 6.5 && mA.a < 7.5 ) { vec3 cp = vBind * 3.1 + .35 * vec3( cn2( vBind.yz * 6. ), cn2( vBind.zx * 6. ), cn2( vBind.xy * 6. ) ); float d1 = 9., d2 = 9.; vec3 ci = floor( cp ); for( int i = -1; i <= 1; i++ ) for( int j = -1; j <= 1; j++ ) for( int k = -1; k <= 1; k++ ) { vec3 g = ci + vec3( i, j, k ); vec3 o = g + vec3( ch21( g.xy + g.z * 7.1 ), ch21( g.yz + g.x * 3.7 ), ch21( g.zx + g.y * 5.3 ) ); float d = length( cp - o ); if( d < d1 ) { d2 = d1; d1 = d; } else if( d < d2 ) d2 = d; } float cr = 1. - smoothstep( .0, .055, d2 - d1 ); cr *= smoothstep( .35, .6, cn2( vBind.zy * 3. + 4. ) ); cb *= 1. - .55 * cr; gCrack = cr + .22 * ( 1. - smoothstep( .0, .22, d2 - d1 ) ) * smoothstep( .30, .75, cn2( vBind.zy * 3. + 4. ) ); }
        gAO = clamp( vCol.a, 0., 1. ); gSSS = mD.z; gRim = mC.a; if( ! gl_FrontFacing ) cb *= mix( .6, .92, uFold ); diffuseColor.rgb = cb; diffuseColor.a = abs( float( vMat ) - uSkin.y ) < .5 ? max( uOpacity, uSkin.x ) : uOpacity;`).replace("#include <normal_fragment_begin>",Je.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0","1.0")+`
 if( ! ( dot( normal, normal ) > .5 ) ) normal = normalize( vViewPosition );
`).replace("#include <roughnessmap_fragment>",a?"float roughnessFactor = .55;":"float roughnessFactor = mB.a;").replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
        // AO：暗部带一点本色的饱和，不发灰
        vec3 aoT = mix( vec3( gAO ), pow( vec3( gAO ), vec3( .88, 1.03, 1.0 ) ), gSSS );
        reflectedLight.indirectDiffuse *= aoT; reflectedLight.indirectSpecular *= gAO;
        reflectedLight.directDiffuse *= mix( vec3( 1. ), aoT, .55 ); reflectedLight.directSpecular *= gAO * ${a?"1.":"mD.x"};
        { vec3 sky = ambientLightColor;
        #if NUM_HEMI_LIGHTS > 0
          sky += hemisphereLights[0].skyColor;
        #endif
        #if NUM_DIR_LIGHTS > 0
          sky = sky*.6 + directionalLights[0].color * .22;
        #endif
        float ndv = dot( normal, normalize( vViewPosition ) ); float fr = pow( 1. - saturate( ndv ), 3.2 ) * smoothstep( -.02, .22, ndv );
        if( ndv < .03 || ! ( reflectedLight.directSpecular.r < 100. ) ) reflectedLight.directSpecular = vec3( 0. ); reflectedLight.directSpecular = min( reflectedLight.directSpecular * smoothstep( .02, .15, ndv ), vec3( .8 ) ); reflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular, vec3( .5 ) );
        vec3 wn = inverseTransformDirection( normal, viewMatrix );
        ${a?"":"reflectedLight.indirectDiffuse += sky * diffuseColor.rgb * mD.w;"} reflectedLight.indirectDiffuse += sky * diffuseColor.rgb * uFill; reflectedLight.indirectDiffuse += sky * fr * gRim * ( .35 + .65 * saturate( wn.y * .7 + .5 ) ) * gAO * mix( vec3( .10 ), diffuseColor.rgb, .7 ); }`).replace("#include <opaque_fragment>",`
        outgoingLight = mix( outgoingLight, uTint, uTintA );
        outgoingLight += uGlowC * uGlow * ( .25 + pow( 1. - saturate( dot( normal, normalize( vViewPosition ) ) ), 2. ) );
        outgoingLight += vec3( 1., .74, .42 ) * gCrack * uCrack * 1.15;   // 灶台熄火以后那种暖
        #include <opaque_fragment>
        if( uCloud > 0. ){ float cl = cfbm( vBind.xy * 9. + vBind.z * 5. + vec2( 0., -uTime * .25 ) ); float h = smoothstep( vBind.y * .45 - .1, vBind.y * .45 + .5, uCloud * 1.2 ); float a = 1. - smoothstep( cl * .75, cl * .75 + .22, h ); gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( .95, .97, 1. ), saturate( h * 2.2 ) ); gl_FragColor.a *= a; if( gl_FragColor.a < .01 ) discard; }
        // 化雨：从衣角往上慢慢变透，上半身跟着一起淡（不要让头单独留下来）
        if( uRain > 0. ){ float rh = vBind.y + ( cfbm( vBind.xy * 5. + vec2( 0., -uTime * .3 ) ) - .5 ) * .22, re = smoothstep( uRain * 2.7 - 2.05, uRain * 2.7, rh ) * ( 1. - smoothstep( .22, .86, uRain ) ); gl_FragColor.rgb = mix( vec3( .62, .82, .92 ), gl_FragColor.rgb, .72 + .28 * re ); gl_FragColor.a *= re; if( gl_FragColor.a < .01 ) discard; }`),e.userData.shader=o,du[a?"f":"b"]={vi:s,fi:n,v:o.vertexShader,f:o.fragmentShader}},e.customProgramCacheKey=()=>"dali-char-"+(a?"face":"body")}var Z1=e=>{let t=new Je.Color().setRGB(e[0],e[1],e[2],Je.SRGBColorSpace);return[t.r,t.g,t.b]};function Y1(e,t,a={}){let o={uCloud:{value:0},uRain:{value:0},uTint:{value:new Je.Color(1,1,1)},uTintA:{value:0},uGlow:{value:0},uGlowC:{value:new Je.Color(1,.85,.5)},uOpacity:{value:1},uCrack:{value:0},uFold:{value:0},uSkin:{value:new Je.Vector2(0,-1)},uFoldP:{value:new Je.Vector4}},s=[],n=[],i=[],r=[],l=[];for(let f=0;f<rs;f++){let d=e.mats[f]||e.mats[0];a[d.name]&&(d={...d,...a[d.name]}),s.push(new Je.Vector4(...Z1(d.a),d.pat)),n.push(new Je.Vector4(...Z1(d.b),d.rough)),i.push(new Je.Vector4(...Z1(d.c),d.rim)),r.push(new Je.Vector4(d.spec,d.sc,d.sss,d.trans||0)),l.push(new Je.Vector4((d.hue||0)*Math.PI/180,d.sat??1,d.val??1,0))}let c=new Je.MeshStandardMaterial({roughness:.8,metalness:0,side:Je.DoubleSide,shadowSide:Je.FrontSide});uu(c,{...o,uA:{value:s},uB:{value:n},uC:{value:i},uD:{value:r},uE:{value:l}},!1);let h=null;return t&&(h=new Je.MeshStandardMaterial({map:t,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),uu(h,o,!0)),{body:c,face:h,U:o}}var oh={};X(oh,{EXPR:()=>gr,Face:()=>xo,exprName:()=>hs,faces:()=>xr,restoreFaces:()=>ah});import*as cs from"three";var mr=512,br=368,pu=typeof matchMedia<"u"&&matchMedia("(pointer:coarse)").matches,eh={open:1,smile:0,lid:0,tilt:0,pupil:1,by:0,ba:0,bc:0,bs:0,mw:7,mc:.35,mo:0,ms:0,mt:0,mp:0,blush:0,tear:0,shade:0,gx:0,gy:0,sweat:0},gr={normal:{},smile:{smile:.38,mc:1,mw:9.5,by:.5,blush:.35,bc:.4},laugh:{open:0,smile:1,mc:1.05,mw:11,mo:1,mt:1,by:2.2,bc:.8,blush:.6},sad:{open:.82,lid:.12,ba:-1,by:.6,mc:-.8,mw:6.5,gy:-.3,bc:-.2},angry:{open:.86,lid:.22,ba:1.15,by:-2.4,mc:-.75,mw:7.5,tilt:.5,bc:-.2},surprised:{open:1.14,pupil:.74,by:4.6,bc:.9,mw:4.2,mo:.85,mc:0,mp:1},tired:{open:.5,lid:.55,by:-.6,ba:-.35,mc:-.18,mw:6,gy:-.25,bc:-.2},content:{open:0,smile:.85,mc:1.05,mw:8,by:1.2,blush:.6,bc:.5},rest:{open:0,smile:.3,mc:.85,mw:7,by:.3,blush:.4,bc:.3},closed:{open:0,smile:0,mc:.3,mw:6,by:-.4},cry:{open:.62,smile:.34,ba:-1.25,by:1.2,mc:-.85,mw:7,tear:1,blush:.6},moved:{open:.78,smile:.62,pupil:.78,ba:-1,by:1.9,bc:.3,mc:1,mw:9,tear:.85,blush:.8,gy:-.1},teary:{open:.7,smile:.7,ba:-1.1,by:1.4,mc:1.05,mw:10,mo:.45,mt:1,tear:1,blush:.6},wet:{open:.96,ba:-.6,by:1,mc:.12,mw:6,tear:.5,blush:.45},quiet:{mc:-.12,mw:6,by:.5,ba:-.15},blush:{smile:.25,mc:.75,mw:5.5,blush:1.15,by:1,ba:-.4,gx:.45,gy:-.35},smug:{open:.72,lid:.42,bs:1,mc:.8,mw:9,ms:1,by:.3},deadpan:{open:.6,lid:.85,by:-1.2,bc:-.7,mc:0,mw:7.5,bs:0}},f6={平常:"normal",微笑:"smile",大笑:"laugh",难过:"sad",生气:"angry",惊讶:"surprised",疲惫:"tired",闭眼:"closed",安心:"rest",哭:"cry",又哭又笑:"teary",含泪:"moved",红着眼:"wet",安静:"quiet",脸红:"blush",得意:"smug",无语:"deadpan"},hs=e=>gr[e]?e:f6[e]||"normal",th=Object.keys(eh),mu=Object.fromEntries(th.map(e=>[e,{gx:5,gy:4,mo:5,open:9,mw:2,by:5}[e]||14])),La=(e,t)=>{let a=parseInt(e.slice(1),16),o=s=>Math.max(0,Math.min(255,Math.round(t<0?s*(1+t):s+(255-s)*t)));return`rgb(${o(a>>16)},${o(a>>8&255)},${o(a&255)})`},xr=new Set,bu=0,xo=class{constructor(t,a=!1){let o=this.k=a&&pu?.5:1;this.minor=a,this.s={ex:24.5,ey:-6,ew:10.2,eh:13.6,iris:"#4a3428",brow:"#2a2220",browW:1,browY:0,lash:"#241b1c",mouthY:-36,bags:0,fem:0,old:0,eyeW:1,eyeH:1,restSmile:0,lip:"#9c4a3e",...t},this.cv=document.createElement("canvas"),this.cv.width=mr*o,this.cv.height=br*o,this.g=this.cv.getContext("2d"),this.pool=new Map,this.max=o<1?6:pu?12:18,this.tex=this._new(),this.cur={...eh,...gr.normal},this.tgt={...this.cur},this.expr="normal",this.blinkT=1+Math.random()*3,this.blink=0,this.talk=0,this.mouth=0,this.t=Math.random()*10,this.gaze=[0,0],this.sig="",this.forceClose=0,this.tr=1,xr.add(this),this.draw(this.cur)}_new(){let t=new cs.CanvasTexture(this.cv);return t.premultiplyAlpha=!0,t.colorSpace=cs.NoColorSpace,t.anisotropy=4,t.generateMipmaps=!0,t.minFilter=cs.LinearMipmapLinearFilter,t.onUpdate=()=>{t.userData.up=1},t}show(t,a){let o=this.pool,s=o.get(t);if(s?.userData.up){o.delete(t),o.set(t,s),this.use(s);return}if(s)o.delete(t);else for(let[n,i]of o)if(!i.userData.up&&i!==this.tex){o.delete(n),s=i;break}if(!s&&o.size>=this.max){for(let[n,i]of o)if(i!==this.tex){o.delete(n),s=i;break}}!s&&this.tex&&!o.size&&(s=this.tex),s||(s=this._new()),s.userData.up=0,o.set(t,s),this.use(s),this.draw(a)}forget(){for(let t of this.pool.values())t.dispose();this.pool.clear(),this.sig="",this.use(this._new()),this.draw(this.cur)}use(t){this.tex!==t&&(this.tex=t,this.onTex?.(t))}set(t,a){this.expr=hs(t),this.tgt={...eh,...this.s.base||{},...gr[this.expr]},this.expr==="normal"&&(this.tgt.mc+=this.s.restSmile),a?(this.cur={...this.tgt},this.tr=1):(this.from={...this.cur},this.tr=0)}update(t){this.t+=t;let a=this.cur;if(this.tr<1){this.tr=Math.min(1,this.tr+t/.16);let r=this.tr<.3?.3:this.tr<.62?.66:this.tr<1?.9:1;for(let l of th)a[l]=this.from[l]+(this.tgt[l]-this.from[l])*r}this.blinkT-=t,this.blinkT<0&&(this.blinkT=Math.random()<.18?.24:2+Math.random()*3.6,this.blink=1);let o=1;if(this.blink>0){this.blink=Math.max(0,this.blink-t/.17);let r=1-this.blink;o=r<.35?1-r/.35:(r-.35)/.65,o=Math.round(o*o*(3-2*o)*3)/3}let s=0;if(this.talk){let r=this.t*9.5;s=Math.max(0,Math.sin(r)*.6+Math.sin(r*1.73+1)*.5)*(Math.sin(r*.31)>-.75?1:0)}this.mouth+=(s-this.mouth)*Math.min(1,t*30);let n={...a};n.open*=o*(1-this.forceClose),n.gx+=this.gaze[0],n.gy+=this.gaze[1],this.mouth>.02&&(n.mo=Math.max(n.mo*.5,this.mouth*.75),n.mw*=1-.18*this.mouth);let i="";for(let r of th){let l=Math.round(n[r]*mu[r]);i+=l+",",n[r]=l/mu[r]}if(a.tear>.3&&(i+=Math.floor(this.t*12)),i!==this.sig){if(this.minor&&!this.pool.get(i)?.userData.up){let r=performance.now();if(r-bu<13)return;bu=r}this.sig=i,this.show(i,n)}}draw(t){let a=this.g,o=this.s,s=o.AZ,n=o.E0,i=o.E1;a.setTransform(1,0,0,1,0,0),a.clearRect(0,0,mr,br);let r=mr/(2*s),l=br/(i-n);a.setTransform(r*this.k,0,0,-l*this.k,mr/2*this.k,(br+n*l)*this.k),a.lineCap="round",a.lineJoin="round";let c=o.skin,h=La(c,-.42),f=La(c,-.2),d=(g,b,x,v,w,y)=>{a.save(),a.translate(g,b),a.scale(x,v);let k=a.createRadialGradient(0,0,0,0,0,1);k.addColorStop(0,w),k.addColorStop(.5,w.replace(/[\d.]+\)$/,parseFloat(w.match(/([\d.]+)\)$/)[1])*.55+")")),k.addColorStop(1,w.replace(/[\d.]+\)$/,"0)")),a.fillStyle=k,a.globalAlpha=y,a.beginPath(),a.arc(0,0,1,0,7),a.fill(),a.restore()},p=(o.cheek??.28)+t.blush*.75;for(let g of[-1,1])d(g*39,-23,13,9,"rgba(236,96,84,.62)",Math.min(1,p));if(t.blush>.8){a.strokeStyle="rgba(214,80,70,.6)",a.lineWidth=.9;for(let g of[-1,1])for(let b=-1;b<2;b++)a.beginPath(),a.moveTo(g*39+b*4-1,-25.5),a.lineTo(g*39+b*4+1,-20.5),a.stroke()}d(0,-21.5,6.5,3.2,"rgba(150,70,50,.42)",1),o.stubble&&(d(0,-47,40,17,"rgba(70,60,60,.34)",o.stubble),d(0,-28.5,13,4,"rgba(70,60,60,.34)",o.stubble)),o.old&&this.wrinkles(a,o,h);let u=o.ew*o.eyeW,m=o.eh*o.eyeH;for(let g of[-1,1])this.eye(a,g,t,o,u,m,h,f);this.mouthDraw(a,t,o,h),o.moustache&&this.stache(a,o,t),t.tear>.05&&this.tears(a,t,o,u,m),this.tex.needsUpdate=!0}tears(t,a,o,s,n){let i=Math.min(1,a.tear),r=(l,c,h,f)=>{let d=t.createRadialGradient(l,c,0,l,c,h);d.addColorStop(0,`rgba(226,92,80,${f})`),d.addColorStop(1,"rgba(226,92,80,0)"),t.fillStyle=d,t.fillRect(l-h,c-h,h*2,h*2)};r(0,-17,9,.34*i);for(let l of[-1,1])r(l*(o.ex+s*.7),o.ey-n*.75,10,.22*i);for(let l of[-1,1]){let c=o.ey-n*.42+(a.smile>.3?a.smile*n*.1:-n*.42),h=l*o.ex;if(t.globalAlpha=i,t.strokeStyle="rgba(214,238,250,.95)",t.lineWidth=2.4,t.beginPath(),t.moveTo(h-l*s*.62,c-.2),t.quadraticCurveTo(h,c+(a.smile>.3?2.6:-1.6),h+l*s*.84,c-.8),t.stroke(),t.fillStyle="#fff",t.beginPath(),t.ellipse(h+l*s*.55,c+.7,2.2,1.1,0,0,7),t.fill(),t.globalAlpha=1,a.tear<.6)continue;let f=(this.t*.42+(l>0?0:.55))%1,d=f<.28?0:(f-.28)/.72,p=h+l*s*.74,u=d*d*.55+d*.45,m=p+l*(3.2*Math.sin(u*2.2)),g=c-2.4-u*24,b=f<.28?1.6+f*7.5:3.7,x=d>.82?(1-d)/.18:1;d>.02&&(t.globalAlpha=.3*i*x,t.strokeStyle="#f4fbff",t.lineWidth=1.7,t.beginPath(),t.moveTo(p,c-2),t.quadraticCurveTo(p+l*2.4,(c+g)/2,m,g),t.stroke()),t.globalAlpha=i*x;let v=d>.02?2.3:1.25;t.beginPath(),t.moveTo(m,g+b*v),t.bezierCurveTo(m+b*.55,g+b*.9,m+b,g+b*.35,m+b,g-b*.1),t.arc(m,g-b*.1,b,0,-Math.PI,!0),t.bezierCurveTo(m-b,g+b*.35,m-b*.55,g+b*.9,m,g+b*v),t.closePath();let w=t.createLinearGradient(0,g+b,0,g-b*1.1);w.addColorStop(0,"rgba(236,248,255,.62)"),w.addColorStop(.55,"rgba(196,226,244,.72)"),w.addColorStop(1,"rgba(240,250,255,.95)"),t.fillStyle=w,t.fill(),t.strokeStyle="rgba(84,128,170,.85)",t.lineWidth=1,t.stroke(),t.fillStyle="#fff",t.beginPath(),t.ellipse(m-b*.35,g+b*.25,b*.26,b*.42,.3,0,7),t.fill(),t.globalAlpha=1}}eye(t,a,o,s,n,i,r,l){let c=a*s.ex,h=s.ey,f=Math.max(0,o.open),d=o.smile,p=h-i*.42,u=i*1.42,m=u*f*(1-.28*o.lid),g=-i*.58*Math.min(1,f*1.6)*(1-d*1.15)+(d>.3?d*i*.12:0),b=c-a*n,x=c+a*n,v=o.tilt*3+(s.tilt||0)*3,w=p-v*.5+o.ba*-0,y=p+v*.5;s.bags&&(t.strokeStyle="rgba(96,70,110,.50)",t.lineWidth=2.2,t.beginPath(),t.moveTo(c-n*.75,h-i*1.03),t.quadraticCurveTo(c,h-i*1.36,c+n*.75,h-i*1.03),t.stroke(),t.save(),t.globalAlpha=.38*s.bags,t.fillStyle="rgb(120,88,130)",t.beginPath(),t.ellipse(c,h-i*1.02,n*.92,i*.24,0,0,7),t.fill(),t.restore());let k=o.lid,M=()=>{t.bezierCurveTo(b+a*n*(.12-.1*k),w+m*1.22*(1-.1*k),x-a*n*(.12-.1*k),y+m*1.26*(1-.12*k),x,y)},T=()=>{t.bezierCurveTo(x-a*n*.2,y+g*1.3,b+a*n*.2,w+g*1.3,b,w)};if(f>.1){t.save(),t.beginPath(),t.moveTo(b,w),M(),T(),t.closePath(),t.fillStyle="#fffaf3",t.fill(),t.clip();let j=c-a*n*.06+o.gx*n*.34,K=h+o.gy*i*.28+(1-f)*-i*.1,U=n*.8,A=i*.93,F=t.createLinearGradient(0,K+A,0,K-A);if(F.addColorStop(0,La(s.iris,-.62)),F.addColorStop(.45,La(s.iris,-.12)),F.addColorStop(1,La(s.iris,.42)),t.fillStyle=F,t.beginPath(),t.ellipse(j,K,U,A,0,0,7),t.fill(),t.lineWidth=1.3,t.strokeStyle=La(s.iris,-.72),t.stroke(),t.fillStyle="#140e10",t.beginPath(),t.ellipse(j,K+A*.06,U*.5*o.pupil,A*.55*o.pupil,0,0,7),t.fill(),t.fillStyle=La(s.iris,.62),t.globalAlpha=.55,t.beginPath(),t.ellipse(j,K-A*.62,U*.5,A*.2,0,0,7),t.fill(),t.globalAlpha=1,t.fillStyle="rgba(40,24,40,.30)",t.beginPath(),t.moveTo(b,w),M(),t.lineTo(x,y-3),t.bezierCurveTo(x-a*n*.12,y+m*1.26-5.2,b+a*n*.12,w+m*1.22-5.2,b,w-3),t.fill(),t.fillStyle="#fff",t.beginPath(),t.ellipse(j-U*.34,K+A*.4,U*.34,A*.27,-.3,0,7),t.fill(),t.globalAlpha=.9,t.beginPath(),t.ellipse(j+U*.36,K-A*.4,U*.16,A*.13,0,0,7),t.fill(),t.globalAlpha=1,o.tear>.1){let G=Math.min(1,o.tear),fe=Math.max(K-A*.62,Math.min(w,y)+g*.9+1.5),$=t.createLinearGradient(0,K+A*.15,0,fe);$.addColorStop(0,"rgba(190,226,246,0)"),$.addColorStop(1,"rgba(206,236,252,.85)"),t.globalAlpha=G,t.fillStyle=$,t.fillRect(c-n*1.1,fe-6,n*2.2,K+A*.15-fe+6),t.fillStyle="#fff",t.beginPath(),t.ellipse(j-U*.3,K+A*.34,U*.42,A*.3,-.3,0,7),t.fill(),t.beginPath(),t.ellipse(j+U*.4,K+A*.02,U*.17,A*.14,0,0,7),t.fill(),t.strokeStyle="#fff",t.lineWidth=2.3,t.beginPath(),t.moveTo(b+a*n*.1,w+.6),t.bezierCurveTo(b+a*n*.3,w+g*1.02+1.5,x-a*n*.3,y+g*1.02+1.5,x-a*n*.1,y+.6),t.stroke(),t.globalAlpha=1}t.restore(),t.strokeStyle=l,t.globalAlpha=.75,t.lineWidth=1.1,t.beginPath(),t.moveTo(x-a*n*.25,y+g*.72),t.bezierCurveTo(x-a*n*.5,y+g*1.08,b+a*n*.5,w+g*1.08,b+a*n*.3,w+g*.74),t.stroke(),t.globalAlpha=1}t.fillStyle=s.lash;let z=s.fem?3.9:3.1,q=f<=.1?d>.5?i*.72:-i*.3:m;t.beginPath(),t.moveTo(b,w-.5),t.bezierCurveTo(b+a*n*.12,w+q*1.22,x-a*n*.12,y+q*1.26,x,y),s.fem?(t.lineTo(x+a*3.6,y+(f>.1?3.2:1.6)),t.quadraticCurveTo(x+a*1.4,y+2.6+q*.35,x-a*.4,y+q*.62+2)):t.lineTo(x+a*1.1,y+1),t.bezierCurveTo(x-a*n*.16,y+q*1.26+z*1.15,b+a*n*.2,w+q*1.22+z*.95,b-a*.6,w+.9),t.closePath(),t.fill(),f>.35&&!s.monolid&&(t.strokeStyle=r,t.globalAlpha=.5,t.lineWidth=.9,t.beginPath(),t.moveTo(b+a*n*.35,w+m*.98+z+1.6),t.quadraticCurveTo(c+a*n*.3,h+m*.66+z+2.6,x+a*.3,y+m*.5+z+1.5),t.stroke(),t.globalAlpha=1);let E=h+i*1+7.2+s.browY+o.by+(a>0?o.bs*3.4:-o.bs*.6),C=n*1.02,R=2.5*s.browW,P=o.ba*3.6+(s.browA||0)*3,L=E-P,H=E+P*.55-1.6,N=E+2+o.bc*1.8;t.fillStyle=s.brow,t.globalAlpha=s.browAlpha??.95,t.beginPath(),t.moveTo(c-a*C*.92,L-R*.35),t.quadraticCurveTo(c,N-R*.55,c+a*C*1.1,H-.3),t.quadraticCurveTo(c+a*C*.3,N+R*1.15,c-a*C*.96,L+R*.75),t.closePath(),t.fill(),t.globalAlpha=1}mouthDraw(t,a,o,s){let n=o.mouthY,i=a.mw*(o.mouthW||1),r=a.mc*4.2,l=a.ms*2.2,c=-i,h=i,f=n+r*.5-l*.4,d=n+r*.5+l;if(a.mo>.06){let p=a.mo*(a.mp>.5?9.5:9),u=n-r*.5+(a.mp>.3?p*.4:0);t.save(),t.beginPath(),t.moveTo(c,f),t.bezierCurveTo(c*.5,u+1.2,h*.5,u+1.2,h,d),t.bezierCurveTo(h*.92,n-r*.9-p*1.1,c*.92,n-r*.9-p*1.1,c,f),t.closePath(),t.fillStyle="#7d2b2e",t.fill(),t.clip(),t.fillStyle="#e8847a",t.beginPath(),t.ellipse(0,n-r-p*.92,i*.62,p*.42,0,0,7),t.fill(),a.mt>.3&&(t.fillStyle="#fffaf2",t.beginPath(),t.moveTo(c,f+1),t.bezierCurveTo(c*.5,u+2,h*.5,u+2,h,d+1),t.bezierCurveTo(h*.6,u-1.6,c*.6,u-1.6,c,f+1),t.fill()),t.restore(),t.strokeStyle=La("#7d2b2e",-.2),t.lineWidth=1.2,t.beginPath(),t.moveTo(c,f),t.bezierCurveTo(c*.5,u+1.2,h*.5,u+1.2,h,d),t.stroke()}else{if(t.strokeStyle=o.fem?"#a8443f":"#84402f",t.lineWidth=2.1,t.beginPath(),t.moveTo(c,f),t.bezierCurveTo(c*.45,n-r*.78,h*.45,n-r*.78+l*.3,h,d),t.stroke(),Math.abs(a.mc)>.5){t.lineWidth=1.2;for(let[p,u,m]of[[c,f,-1],[h,d,1]])t.beginPath(),t.moveTo(p+m*.1,u+1.1),t.lineTo(p+m*.9,u-.7*Math.sign(a.mc)),t.stroke()}o.fem?(t.fillStyle="rgba(214,92,84,.36)",t.beginPath(),t.ellipse(0,n-r*.45-2.6,i*.5,1.7,0,0,7),t.fill()):(t.strokeStyle=s,t.globalAlpha=.28,t.lineWidth=1.2,t.beginPath(),t.moveTo(-2.6,n-r*.5-4.6),t.lineTo(2.6,n-r*.5-4.6),t.stroke(),t.globalAlpha=1)}}wrinkles(t,a,o){t.strokeStyle=o,t.lineWidth=1.2,t.globalAlpha=.42*a.old;let s=(...n)=>{t.beginPath(),t.moveTo(n[0],n[1]),t.quadraticCurveTo(n[2],n[3],n[4],n[5]),t.stroke()};for(let n of[-1,1])s(n*15,-24,n*22,-30,n*20,-40),s(n*38,-8,n*42,-7,n*45,-4),s(n*38,-11,n*43,-12,n*46,-12),s(n*17,-20.5,n*25,-25,n*33,-21),a.old>.8&&s(n*36,-30,n*40,-36,n*36,-43);a.old>.7&&(s(-13,24,0,26.5,13,24),s(-10,28.5,0,30.5,10,28.5)),t.globalAlpha=1}stache(t,a,o){t.fillStyle=a.moustache;let s=a.mouthY+5.6;for(let n of[-1,1])t.beginPath(),t.moveTo(0,s+2.4),t.bezierCurveTo(n*5,s+4,n*12,s+1,n*15,s-4.5),t.bezierCurveTo(n*10,s-3.4,n*5,s-2.6,0,s-1.4),t.fill();a.goatee&&(t.beginPath(),t.moveTo(-6,a.mouthY-9),t.quadraticCurveTo(0,a.mouthY-7,6,a.mouthY-9),t.quadraticCurveTo(4,a.mouthY-19,0,a.mouthY-20),t.quadraticCurveTo(-4,a.mouthY-19,-6,a.mouthY-9),t.fill())}dispose(){xr.delete(this),this.tex.dispose();for(let t of this.pool.values())t.dispose();this.pool.clear()}},ah=()=>{for(let e of xr)e.forget()};var nh={};X(nh,{cached:()=>sh,load:()=>Mn});import*as fa from"three";var gu=new Map,vr=new Map,sh=e=>gu.get(e);function Mn(e){return vr.has(e)||vr.set(e,Et(new URL(`./data/${e}.js`,import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"chars/load.js").href).then(d6).then(t=>(gu.set(e,t),t)).catch(t=>{throw vr.delete(e),t})),vr.get(e)}async function d6({head:e,bin:t}){let a=atob(t),o=new Uint8Array(a.length);for(let g=0;g<a.length;g++)o[g]=a.charCodeAt(g);let s=await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer(),n=e.layout,i=(g,b)=>new g(s,n[b][0],n[b][1]),r=g=>{let b=i(Int16Array,g),x=new Float32Array(b.length);for(let v=0;v<b.length;v++)x[v]=b[v]/12e3;return x},l=(g,b,x)=>new fa.BufferAttribute(g,b,x),c=g=>{let b=i(Int8Array,g),x=b.length/3,v=new Int8Array(x*4);for(let y=0;y<x;y++)v[y*4]=b[y*3],v[y*4+1]=b[y*3+1],v[y*4+2]=b[y*3+2];let w=new fa.InterleavedBuffer(v,4);return new fa.InterleavedBufferAttribute(w,3,0,!0)},h=i(Uint8Array,"mat"),f=h.length,d=new Float32Array(f);d.set(h);let p={head:e,attr:{position:l(r("pos"),3),normal:c("nor"),aCol:l(i(Uint8Array,"col"),4,!0),aMat:l(d,1),skinIndex:l(i(Uint8Array,"si"),4),skinWeight:l(i(Uint8Array,"sw"),4,!0)}},m=[i(Uint16Array,"idx"),...(e.lods||[]).map((g,b)=>i(Uint16Array,"idx"+(b+1)))];if(p.levels=m.length,p.indexFor=(g,b=0)=>{let x=m[b],v=(b?e.lods[b-1]:e.groups).filter(([k])=>!g?.(k)),w=new Uint16Array(v.reduce((k,M)=>k+M[2],0)),y=0;for(let[,k,M]of v)w.set(x.subarray(k,k+M),y),y+=M;return new fa.BufferAttribute(w,1)},n.fpos[1]){let g=p.face=new fa.BufferGeometry,b=r("fpos"),x=b.length/3,v=e.bones.findIndex(k=>k.n==="head"),w=new Uint8Array(x*4),y=new Uint8Array(x*4);for(let k=0;k<x;k++)w[k*4]=v,y[k*4]=255;g.setAttribute("position",l(b,3)),g.setAttribute("normal",c("fnor")),g.setAttribute("uv",l(i(Uint16Array,"fuv"),2,!0)),g.setAttribute("skinIndex",l(w,4)),g.setAttribute("skinWeight",l(y,4,!0)),g.setIndex(l(i(Uint16Array,"fidx"),1))}return p}var ih={};X(ih,{HOOKS:()=>kr});import*as Ot from"three";var wr=Math.PI/180,xu=new Ot.Euler,fs=new Ot.Quaternion,qn=new Ot.Vector3,g0=(e,t,a)=>e+(t-e)*a,yr=[[0,.15],[.1,.142],[.3,.112],[.55,.066],[.8,.02],[.94,-.006],[1,-.018]],u6=.47,zn=new Ot.Vector3,vu=new Ot.Quaternion,p6=e=>{for(let t=1;t<yr.length;t++)if(e<=yr[t][0]){let a=yr[t-1],o=yr[t];return a[1]+(o[1]-a[1])*(e-a[0])/(o[0]-a[0])}return 9};function m6(e){let t=e.rig.i.head,a=e.geos[0].attributes,o=a.position,s=a.skinIndex,n=a.skinWeight,i=[];for(let l=0;l<o.count;l++){let c=0;for(let h=0;h<4;h++)s.getComponent(l,h)===t.i&&(c+=n.getComponent(l,h));c>.8&&i.push([o.getX(l)-t.pos.x,o.getY(l)-t.pos.y,o.getZ(l)-t.pos.z])}let r=new Set;for(let l=0;l<140;l++){let c=1-l/69.5*.5-0,h=l*2.39996,f=Math.sqrt(Math.max(0,1-c*c)),d=Math.cos(h)*f,p=Math.sin(h)*f,u=null,m=-9;for(let g of i){let b=g[0]*d+g[1]*c+g[2]*p;b>m&&(m=b,u=g)}u&&r.add(u)}return[...r]}function b6(e,t,a){e._hullG!==e.geos?.[0]&&(e._hullG=e.geos?.[0],e._hull=e._hullG?m6(e):[]);let o=e.rig.i.head,s=0;vu.copy(t.mq).invert();for(let n of e._hull){zn.set(n[0],n[1],n[2]).applyQuaternion(o.mq).add(o.mp).sub(t.mp).applyQuaternion(vu);let i=Math.hypot(zn.x,zn.z)/u6;i<1.02&&(s=Math.max(s,zn.y-(.59+p6(Math.min(i,1))-.012)+.012))}s=Math.min(s,.14),e._ul=a===0||e._ul===void 0||s>e._ul?s:g0(e._ul,s,1-Math.exp(-a*5)),t.mp.addScaledVector(zn.set(0,1,0).applyQuaternion(t.mq),e._ul)}var kr={ayun:{mirror:new Set(["wave","point","give","think","listen","phone","pickup","cry","laugh","eat"]),pre(e,t,a,o){let s=e.rig.i.umbrella,n=s?s.show:0;if(n<.02||e._lean)return;let i={attack:1,cast:1,cheer:1}[o.name];e._um=g0(e._um??1,i?0:1,Math.min(1,a*10));let r=n*e._um,l=Math.sin(e.t*1.3)*.003;t.kR=g0(t.kR,1,r),t.tRx=g0(t.tRx,.15,r),t.tRy=g0(t.tRy,-.015+l,r),t.tRz=g0(t.tRz,.125,r),t.pRx=g0(t.pRx,.7,r),t.pRy=g0(t.pRy,-.8,r),t.pRz=g0(t.pRz,-.3,r),t.wRx=g0(t.wRx,6,r),t.wRy=g0(t.wRy,10,r),t.gR=g0(t.gR,72,r)},post(e,t,a,o){let s=e.rig.i.umbrella;if(!s||s.show<.02)return;if(e._lean){let d=e.rig.i.chest;s.mp.set(-.105,.035,.085).applyQuaternion(d.mq).add(d.mp)}let n=e._um??1,i=e._sw||={x:0,z:0,vx:0,vz:0},r=Math.sin(e.t*.9),l=o.gait?Math.cos((e.ph||0)*Math.PI*4):0,c=-33+r*1.2+l*1.6,h=8+Math.sin(e.t*.7+1)*1.2;if(o.name==="attack"){let d=e.rig.i.handR;s.mq.copy(d.mq),fs.setFromAxisAngle(qn.set(1,0,0),70*wr),s.mq.multiply(fs);return}e._lean?(c=-40+r,h=13):(o.name==="cast"||o.name==="cheer")&&(c=-8,h=4),o.name==="guard"&&(c=52,h=0),o.name==="victory"?s._sp=(s._sp||0)+a*3:s._sp=(s._sp||0)+a*.12;let f=Math.min(a,.033);i.vx+=((c-i.x)*60-i.vx*9)*f,i.x+=i.vx*f,i.vz+=((h-i.z)*60-i.vz*9)*f,i.z+=i.vz*f,(a===0||!i.i)&&(i.x=c,i.z=h,i.i=1),xu.set(i.x*wr,0,i.z*wr,"YXZ"),s.mq.setFromEuler(xu),fs.setFromAxisAngle(qn.set(0,1,0),s._sp),s.mq.multiply(fs),b6(e,s,a)}}},wu=(e,t,a)=>{let o=new Ot.Vector3(e,t,0).normalize(),s=new Ot.Vector3(0,0,a),n=new Ot.Vector3().crossVectors(s,o);return new Ot.Quaternion().setFromRotationMatrix(new Ot.Matrix4().makeBasis(o,n,s))},yu=24*wr,g6=wu(Math.cos(yu),Math.sin(yu),1),x6=wu(-.74,.67,-1).multiply(g6.clone().invert()),v6=new Ot.Vector3(.035,-.085,-.152),y6=new Ot.Quaternion;kr.akun={post(e,t,a,o){let s=e.rig.i.guitar;if(!s)return;let n=e.rig.i.chest,i=o.guitar||o.name==="attack"||o.name==="battle"?1:0;e._gt=e._gt===void 0||a===0?i:g0(e._gt,i,1-Math.exp(-a*11));let r=e._gt;qn.copy(s.off).lerp(v6,1-r),qn.x-=Math.sin(r*Math.PI)*.16,fs.copy(x6).slerp(y6,r),s.mp.copy(qn).applyQuaternion(n.mq).add(n.mp),s.mq.copy(n.mq).multiply(fs)}};var ch={};X(ch,{PALETTES:()=>lh});var ue=(e,t=1,a=1)=>({hue:e,sat:t,val:a}),rh=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255),Pe=(e,t,a)=>({a:rh(e),...t&&{b:rh(t)},...a&&{c:rh(a)}}),lh={anai:[null,{blouse:{pat:0,hue:-95,sat:.8,val:.72},velvet:{hue:-118,sat:.55,val:2.6}}],tourist1:[null,{shawl:ue(210),hair:ue(0,.8,.5)},{shawl:ue(40,.9,1.2),dress:ue(120,1,.95),hair:ue(0,1,1.3)},{shawl:ue(280,.8),dress:ue(200)}],tourist2:[null,{canvas:ue(100,.8),shirt:ue(150)},{canvas:ue(-40,1.1,1.1),shirt:ue(60),cloth:ue(180)},{canvas:ue(0,.2,.7),shirt:ue(220)}],tourist3:[null,{shell:ue(180,.6,.9),canvas:ue(170,.8)},{shell:ue(100,.8,.8),canvas:ue(-60)},{shell:ue(28,.75,1.2),canvas:ue(20),hair:ue(10,1,2)}],tourist4:[null,{dye:ue(130,.9),hair:ue(0,.7,.5)},{dye:ue(-90,.8,1.1)},{dye:ue(60,.9),hair:ue(0,1,1.6)}],villager1:[null,{velvet:ue(210,.9,.8)},{velvet:ue(-40,.9,.7)},{velvet:ue(110,.7,.8)}],villager2:[null,{blouse:ue(160,.5,.8),scarf:ue(150)},{blouse:ue(80,.5,.9),scarf:ue(-60)},{blouse:ue(-130,.7,.8),scarf:ue(90)}],villager3:[null,{shirt:ue(100,.8,.8)},{shirt:ue(-60,.6,1.2)},{shirt:ue(180,.8,.8)}],villager4:[null,{mao:ue(0,.3,.7),cap:ue(0,.3,.7)},{mao:ue(-100,.7,.9),cap:ue(-100,.7,.9)},{mao:ue(160,1,.7),cap:ue(160,.5,.6)}],child1:[null,{dress:ue(-50,.9,.9),hair:ue(0,.8,.6)},{dress:ue(150,.7,1)},{dress:ue(75,.7,.9),hair:ue(0,1,.8)}],child2:[null,{stripe:ue(200),denim:ue(-20,.6,.7)},{stripe:ue(110),denim:ue(180,.5)},{stripe:ue(-70),denim:ue(140,.5,.7)}],worker1:[null,{cardi:Pe("#5d7f78"),shirt:Pe("#f6eee0","#e2d6c0"),pants:Pe("#3a3d48"),hair:Pe("#2c2424")},{cardi:Pe("#e6d9c2"),shirt:Pe("#b9cfe4","#9db8d2"),pants:Pe("#7a5f50"),hair:Pe("#7a4c32")}],worker2:[null,{shirt:Pe("#b5685a","#6d2f2c","#f0e0c8"),shirtp:Pe("#b5685a"),pants:Pe("#4a4f5c")},{shirt:Pe("#8aa583","#46664a","#f3ecd6"),shirtp:Pe("#8aa583"),pants:Pe("#6a6d74"),hair:Pe("#5e5856")}],worker3:[null,{hoodie:Pe("#a795cf"),phones:Pe("#f2ece2"),pants:Pe("#4d5670","#3a425a"),hair:Pe("#2b2427")},{hoodie:Pe("#e8e3d8"),phones:Pe("#d8606a"),pants:Pe("#6d7f63","#55664c"),hair:Pe("#9a5f3c")}],worker4:[null,{shell:Pe("#7a3f3a"),yoke:Pe("#3c3f46"),pants:Pe("#4a5468")},{shell:Pe("#6f7a55"),yoke:Pe("#c9bf9f"),pants:Pe("#3d3f45")}],rider:[null,{helmet:Pe("#2b86d9"),shell:Pe("#2b86d9")},{helmet:Pe("#37ac68"),shell:Pe("#37ac68")},{shell:Pe("#6b7078")}],rider2:[null,{helmet:Pe("#2b86d9"),shell:Pe("#2b86d9")},{helmet:Pe("#37ac68"),shell:Pe("#37ac68")},{shell:Pe("#d9a59c")}]};var _r=be.Vector3,ku=Math.PI/180,Xt=new _r,Zy=new be.Quaternion;var us=class{constructor(t,a={}){this.id=t,this.opt=a,this.obj=new be.Group,this.obj.name="char:"+t,this.inner=new be.Group,this.obj.add(this.inner),this.slots={},this.pending=[],this.height=1.55,this.clip=null,this.t=0,this.expr="normal",this.opacity=1,this.alive=!0,this.lookT=null,this.lookW=new _r,this.lk={y:0,p:0,gy:0,gp:0},this.lastP=new _r,this.v=0,this.moved=!1,this.seed=a.seed??Math.random()*10,this.dissolve=0,this.cloud=null,this.lazyMatrix();let o=this.fileOf(t),s=sh(o);this.ready=s?Promise.resolve(this):Mn(o).then(n=>(this.alive&&this.build(n),this)),s&&this.build(s)}lazyMatrix(){let t=this.obj,a=be.Object3D.prototype.updateMatrixWorld,o=new be.Matrix4,s=-1,n=null,i=0;t.updateMatrixWorld=r=>{t.updateMatrix(),t.parent?t.matrixWorld.multiplyMatrices(t.parent.matrixWorld,t.matrix):t.matrixWorld.copy(t.matrix);let l=this.rig;l&&s===l.ver&&n===t.visible&&o.equals(t.matrixWorld)&&++i<20||(i=0,s=l?l.ver:-1,n=t.visible,o.copy(t.matrixWorld),l&&l.wver++,a.call(t,!0))}}fileOf(t){return t}makeMesh(t,a,o){let s=new be.BufferGeometry;for(let l of["position","normal","aCol","aMat","skinIndex","skinWeight"])s.setAttribute(l,t.attr[l]);s.setIndex(t.indexFor(o)),s.boundingSphere=new be.Sphere(new _r(0,.75,0),1.5);let n=null;t.face&&(this.faceCv=new(this.FaceCls||xo)({...t.head.face,...this.faceOver||{}},/^(tourist|villager|child|monk|worker|rider)/.test(this.id)),n=this.faceCv.tex);let i=this.mats=Y1(t.head,n,a);this.faceCv&&i.face&&(this.faceCv.onTex=l=>{i.face.map=l});let r=this.mesh=new be.SkinnedMesh(s,i.body);r.castShadow=r.receiveShadow=!0,r.boundingSphere=s.boundingSphere.clone(),r.bind(this.rig.skeleton,new be.Matrix4),this.inner.add(r),this.geos=[s];for(let l=1;l<(t.levels||1);l++){let c=new be.BufferGeometry;for(let h in s.attributes)c.setAttribute(h,s.attributes[h]);c.setIndex(t.indexFor(o,l)),c.boundingSphere=s.boundingSphere,this.geos.push(c)}if(this.geos[2]){let l=this.shadowMesh=new be.SkinnedMesh(this.geos[2],i.body);l.userData.proxyOf=r,l.receiveShadow=!0,l.boundingSphere=r.boundingSphere,l.bind(this.rig.skeleton,r.bindMatrix),l.layers.mask=12,l.matrixAutoUpdate=!1,r.layers.mask=16,r.add(l)}if(t.face){let l=this.faceMesh=new be.SkinnedMesh(t.face,i.face);l.receiveShadow=!0,l.boundingSphere=s.boundingSphere.clone(),l.bind(this.rig.skeleton,new be.Matrix4),l.renderOrder=1,l.layers.mask=2,this.inner.add(l)}this.pre=new be.SkinnedMesh(s,this.preMat=new be.MeshBasicMaterial({colorWrite:!1,polygonOffset:!0,polygonOffsetFactor:0,polygonOffsetUnits:2})),this.pre.bind(this.rig.skeleton,new be.Matrix4),this.pre.boundingSphere=r.boundingSphere,this.pre.visible=!1,this.pre.renderOrder=-1,this.inner.add(this.pre)}setLod(t){this.small=t>0;let a=this.geos?.[Math.min(t,this.geos.length-1)];a&&this.mesh.geometry!==a&&(this.mesh.geometry=a,this.pre.geometry=a)}attach(t,a){return this.rig?(this.slot(t).add(a),a):(this.pending.push([t,a]),a)}detach(t){t.parent?.remove(t)}setTint(t,a=.5){return this._tint=[t,a],this.mats&&(this.mats.U.uTint.value.set(t??"#fff"),this.mats.U.uTintA.value=t==null?0:a),this}setGlow(t,a=.5){return this._glow=[t,a],this.mats&&(this.mats.U.uGlowC.value.set(t??"#fff"),this.mats.U.uGlow.value=t==null?0:a),this}setOpacity(t,a=0){return a>0?(this._op=[this.opacity,t,0,a],this):(this.opacity=t,this.mats&&this.applyOpacity(),this)}applyOpacity(){let t=this.opacity,a=t<.995||this.dissolve>0,{body:o,U:s}=this.mats;s.uOpacity.value=t,s.uCloud.value=this.dissolve,o.transparent!==a&&(o.transparent=a,o.needsUpdate=!0),o.depthFunc=a&&!this.dissolve?be.LessDepth:be.LessEqualDepth,this.pre.visible=a&&!this.dissolve,this.preMat.transparent=a,this.pre.renderOrder=a?57:-1,this.mesh.renderOrder=a?58:0,this.mesh.castShadow=t>.35&&this.dissolve<.4,this.inner.visible=t>.004&&this.dissolve<.999,this.faceMesh&&(this.faceMesh.renderOrder=a?59:1)}setRain(t){if(!this.mats)return this;let{body:a,U:o}=this.mats;return o.uRain.value=t,t>0&&!a.transparent&&(a.transparent=!0,a.needsUpdate=!0),t>0&&(a.depthFunc=t<.985?be.LessDepth:be.LessEqualDepth,this.pre.visible=t<.985,this.preMat.transparent=!0,this.pre.renderOrder=57,this.mesh.renderOrder=58,this.faceMesh&&(this.faceMesh.renderOrder=59)),this.mesh.castShadow=t<.45,this.inner.visible=t<.999,this}toCloud(t=3,a=!1){return new Promise(o=>{this.cloud={t:0,sec:t,reverse:a,r:o}})}tickFx(t){if(ls.uTime.value=performance.now()/1e3%3600,this._op){let a=this._op;a[2]+=t;let o=Math.min(1,a[2]/a[3]);this.opacity=a[0]+(a[1]-a[0])*o,o>=1&&(this._op=null),this.mats&&this.applyOpacity()}if(this.cloud&&this.mats){let a=this.cloud;a.t+=t;let o=Math.min(1,a.t/a.sec);this.dissolve=a.reverse?1-o:o,this.applyOpacity(),o>=1&&(this.cloud=null,a.r())}}dispose(){this.alive=!1,this.obj.parent?.remove(this.obj);for(let t of[...Object.values(this.slots),...this.pending.map(a=>a[1])])t.traverse(a=>{a.geometry&&!a.geometry.userData?.shared&&a.geometry.dispose();for(let o of[].concat(a.material||[]))o.userData?.shared||o.dispose()});this.mats&&(this.mats.body.dispose(),this.mats.face?.dispose(),this.preMat.dispose(),this.geos.forEach(t=>t.dispose()),this.faceCv?.dispose(),this.rig.skeleton.dispose())}measure(t){this.obj.updateWorldMatrix(!0,!1),Xt.setFromMatrixPosition(this.obj.matrixWorld),(this.warm||=0)<2&&(this.lastP.copy(Xt),this.rig.reset(),t>0&&this.warm++);let a=Math.hypot(Xt.x-this.lastP.x,Xt.z-this.lastP.z);if(this.lastP.copy(Xt),t>0&&a<.6){let i=a/t;this.v+=(i-this.v)*Math.min(1,t*14)}this.v>.15&&(this.moved=!0);let o=this.obj.matrixWorld.elements,s=Math.atan2(o[8],o[10]),n=Math.abs((s-(this.lastYaw??s)+Math.PI*3)%(Math.PI*2)-Math.PI);this.lastYaw=s,(n>1.2||a>=.6)&&this.rig.reset()}lookAngles(t=[62,30]){let a=this.lookT;if(!a)return null;a.obj?.isObject3D?(a.obj.getWorldPosition(this.lookW),this.lookW.y+=(a.height||1.4)*.82):a.isObject3D?(a.getWorldPosition(this.lookW),a.name?.startsWith("char:")&&(this.lookW.y+=1.25)):this.lookW.set(a.x,a.y??1.2,a.z),Xt.copy(this.lookW),this.obj.worldToLocal(Xt),Xt.y-=this.eyeY||1.15;let o=Math.atan2(Xt.x,Xt.z)/ku,s=-Math.atan2(Xt.y,Math.hypot(Xt.x,Xt.z))/ku;return Math.abs(o)>118?[0,0]:[Math.max(-t[0],Math.min(t[0],o)),Math.max(-t[1],Math.min(t[1],s))]}look(t){return this.lookT=t,this}};function w6(e){for(let t in e)if(/^(sh|a|e|w|g|k|t|p)R/.test(t)){let a=t.replace("R","L"),o=e[t];e[t]=e[a],e[a]=o}for(let t of["sy","sz","cy","cz","ny","nz","dy","dz"])e[t]=-e[t]}var k6={phone:new be.Quaternion().setFromEuler(new be.Euler(-.45,Math.PI,0,"YXZ")),letter:new be.Quaternion().setFromEuler(new be.Euler(-.45,0,0))},ds=null;function _6(){if(!ds){let t=document.createElement("canvas");t.width=t.height=160;let a=t.getContext("2d");a.fillStyle="#b4382c",a.beginPath(),a.arc(80,80,79,0,7),a.fill(),a.strokeStyle="#f6e8d2",a.lineWidth=5,a.beginPath(),a.arc(80,80,66,0,7),a.stroke(),a.fillStyle="#fbf0dc",a.textAlign="center",a.textBaseline="middle",a.font="700 36px WenKai, serif",a.fillText("98.6%",80,62),a.fillText("满意",80,102),ds=new be.CanvasTexture(t),ds.colorSpace=be.SRGBColorSpace,ds.anisotropy=4,ds.userData.shared=!0}let e=new be.Mesh(new be.CircleGeometry(.036,22),new be.MeshStandardMaterial({map:ds,roughness:.4}));return e.position.set(-.07,.088,.108),e.rotation.set(-.12,-.3,.05),e.name="badge",e}var Tn=class extends us{constructor(t,a){super(t,a),this.wire(),this.clip||this.play("idle",{fade:0})}wire(){let t=kr[this.id];t&&!this.hook&&(this.mirrorArms=t.mirror,this.hook=t.pre&&((a,o,s)=>t.pre(this,a,o,s)),this.postSolve=t.post&&((a,o,s)=>t.post(this,a,o,s)))}build(t){this.wire();let a=t.head;this.head=a,this.scale=a.scale,this.inner.scale.setScalar(a.scale),this.rig=new go(a,this.inner);let o=this.rig.i;this.D={...a.dims,pelvis:o.hips.pos.y,chest:o.chest.pos.y},this.st={...a.style,...this.styleOver||{},...this.opt.style||{}},this.height=(a.dims.hc[1]+a.dims.hs*1.2)*a.scale,this.eyeY=a.dims.hc[1]*a.scale;let s=a.variants,n=this.opt.variant&&s[this.opt.variant]?this.opt.variant:"default";this.tags=new Set(s[n]||[]),this.makeMesh(t,this.opt.recolor||lh[this.id]?.[this.opt.palette]||void 0,i=>i&&!this.tags.has(i)),this.pose=kn(),this.pA=kn(),this.pB=kn(),this.props={};for(let i of this.rig.B)i.prop&&(i.show=0,this.props[i.n]=0);o.umbrella&&(this.opt.umbrella??!0)&&this.tags.has("umbrella")&&(this.props.umbrella=1),this._tint&&this.setTint(...this._tint),this._glow&&this.setGlow(...this._glow),this.applyOpacity(),this.face(this.expr,!0),this.id==="luozong"&&this.slot("chest").add(_6());for(let[i,r]of this.pending)this.slot(i).add(r);this.pending=[],this.update(0)}slot(t){if(this.slots[t])return this.slots[t];let a=new be.Group,o=this.rig.i,s={handR:"handR",handL:"handL",back:"chest",head:"head",chest:"chest",hips:"hips"}[t]||"chest";o[s].node.add(a);let n=t==="handL"?1:-1,i=this.rig.armA();return t.startsWith("hand")?(a.position.set(n*Math.sin(i)*.05,-Math.cos(i)*.05,0),a.rotation.z=n*i):t==="back"?a.position.set(0,.05,-.1):t==="head"&&a.position.set(0,this.D.hc[1]+this.D.hs-o.head.pos.y,.01),a.scale.setScalar(1/this.scale),this.slots[t]=a}prop(t,a){return this.props&&(this.props[t]=a?1:0),(this.opt.props||={})[t]=a,this}play(t,a={}){let o=Ca[t]||Ca.idle,s=o.hold?!1:a.loop??o.loop;if(this.clip===o&&o.hold&&this.pose)return Promise.resolve();if(this.clip===o&&s&&this.playing?.loop){let i=this.playing.o;return o.seatable&&i?.base&&!a.base&&(a={...a,base:i.base,seat:a.seat??i.seat}),this.playing.speed=a.speed??1,this.playing.o=a,Promise.resolve()}if(o.seatable&&!a.base){let i=this.playing,r=/^(sit|typing|sleepSit)$/.test(this.clip?.name)?"sit":this.clip?.name==="sitGround"?"sitGround":this.clip?.seatable&&i?.o?.base;r&&(a={...a,base:r,seat:a.seat??i?.o?.seat})}let n=a.fade??o.fade;return this.pose&&this.clip?(Object.assign(this.pA,this.pose),this.fadeT=0,this.fadeD=Math.max(n,.001)):(this.fadeT=1,this.fadeD=1),this.done?.(),this.done=null,this.clip=o,this.t=0,this.playing={loop:s,speed:a.speed??1,o:a,next:a.next},s?Promise.resolve():new Promise(i=>this.done=i)}face(t,a){return this.expr=hs(t),this.faceCv?.set(this.expr,a),this}talking(t){return this._talk=t,this}update(t){if(this.tickFx(t),this.shadowMesh&&(this.shadowMesh.castShadow=this.mesh.castShadow),!this.rig||!this.inner.visible&&!this.cloud)return;t=Math.min(t,.1),this.measure(t);let a=this.clip||Ca.idle,o=this.playing||{speed:1,o:{}},s=this.st;if(this.t+=t*o.speed,a.dur&&!o.loop&&this.t>=a.dur){if(this.done){let l=this.done;this.done=null,l()}if(!a.hold&&this.clip===a&&this.t>=a.dur)return this.play(o.next||this.restClip||"idle",{fade:.18}),this.update(0);this.t=Math.min(this.t,a.dur+1e3)}let n=this.ctx||(this.ctx={});if(n.st=s,n.D=this.D,n.o=o.o,n.um=(this.rig.i.umbrella?.show||0)>.5,n.scale=this.scale,n.short=this.rig.shortSkirt,n.fwd=a.name==="ride"?0:(this.seatFwd||0)/this.scale,n.up=a.name==="ride"?0:this.seatUp||0,n.seed=this.seed,n.rest=/^(idle|walk|run|nod|shake|umbrella)$/.test(a.name),a.gait){let l=(a.gait===2?3:1.15)*(s.pace||1),c=(this.moved&&this.v>.1?this.v:l*o.speed)/this.scale,h=X1(Math.min(c,4.2),s,a.gait===2);n.gait=h,this.gs&&(h.g=this.gs.g+(h.g-this.gs.g)*Math.min(1,t*8)),this.gs=h,this.ph=((this.ph||0)+t/h.T*Math.max(1,c/4.2))%1,n.ph=this.ph}let i=this.pB;if(Object.assign(i,wn),a.fn(i,this.t,n),this.carrying&&/^(idle|walk|run|talk|nod)$/.test(a.name)&&V1(i),this.mirrorArms?.has(a.name)&&w6(i),this.fadeT<this.fadeD){this.fadeT+=t;let l=_e(0,1,this.fadeT/this.fadeD);G1(this.pose,this.pA,i,l)}else Object.assign(this.pose,i);let r=this.pose;this.hook?.(r,t,a),this.applyLook(r,t,a);for(let l in this.props){let c=this.rig.i[l],h=this.props[l];a.props?.includes(l)&&(h=!a.propT||this.t>a.propT[0]&&this.t<a.propT[1]?1:0),l==="umbrella"&&(a.lie||a.name==="down")&&(h=0),c.show+=(h-c.show)*Math.min(1,t*16+(t===0?1:0))}(a.food||this.food)&&this.holdFood(a.food,t),this.rig.solve(r);for(let l of["phone","letter"]){let c=this.rig.i[l];c&&c.show>.02&&(c.mq.copy(this.rig.i.chest.mq).multiply(k6[l]),Xt.set(0,l==="phone"?.048:.022,l==="phone"?.004:.018).applyQuaternion(c.mq),c.mp.add(Xt))}if(this.postSolve?.(r,t,a),this.rig.springs(t,this.obj,this.scale),this.rig.commit(),this.faceCv){let l=this.faceCv;l.talk=this._talk??(a.talkT?a.talkT.some(c=>this.t>c[0]&&this.t<c[1]):!!a.talk),l.forceClose+=((a.eyes===void 0?0:1-a.eyes)-l.forceClose)*Math.min(1,t*8+(t===0?1:0)),t>0&&(this._fd=(this._fd||0)+t,(!this.small||this._fd>.045)&&(l.update(this._fd),this._fd=0))}}holdFood(t,a){if(t&&this.food?.kind!==t){this.food?.removeFromParent();let n=t===2?new be.CylinderGeometry(.026,.017,.034,12):new be.CylinderGeometry(.036,.03,.013,9);this.food=new be.Mesh(n,new be.MeshStandardMaterial({color:t===2?"#efe6d2":"#e2b063",roughness:.6})),this.food.kind=t,this.food.castShadow=!0;let i=this.mirrorArms?.has("eat")?"handL":"handR";this.slot(i).add(this.food),this.food.position.set(0,-.028,.024),this.food.rotation.set(t===2?.2:1.15,0,0),this.food.k=0}let o=this.food,s=t?t===1?this.t>2.05?0:this.t>.56?.72:1:this.t<2.1?1:0:0;o.k+=(s-o.k)*Math.min(1,a*14),o.scale.setScalar(Math.max(o.k,.001)),o.visible=o.k>.02,!t&&!o.visible&&(o.removeFromParent(),o.geometry.dispose(),o.material.dispose(),this.food=null)}applyLook(t,a,o){let s=o.lie?null:this.lookAngles(),n=this.lk,i=1-Math.exp(-a*7),r=s?s[0]:0,l=s?s[1]:0;n.gy+=(r-n.gy)*(1-Math.exp(-a*18)),n.gp+=(l-n.gp)*(1-Math.exp(-a*18)),n.y+=(r-n.y)*i,n.p+=(l-n.p)*i,t.dy+=n.y*.52,t.ny+=n.y*.22,t.cy+=n.y*.14,t.sy+=n.y*.06,t.dx+=n.p*.5,t.nx+=n.p*.2,this.faceCv&&(this.faceCv.gaze[0]=Math.max(-1,Math.min(1,(n.gy-n.y*.8)/26)),this.faceCv.gaze[1]=Math.max(-1,Math.min(1,-(n.gp-n.p*.7)/26)))}reset(){this.rig?.reset()}};var bh={};X(bh,{BEAST_CLIPS:()=>mh,CAT_COLORS:()=>gs,CAT_COLOR_IDS:()=>Tr,Cat:()=>Rn,Cormorant:()=>An,Shiluozi:()=>Cn});import*as Pa from"three";var{sin:re,cos:dh,PI:da,max:z0,min:yo,abs:uh}=Math,bs=da*2,qr=Pa.Vector3,En=new qr,fh=new qr,M6=new qr,_u=new qr,Mr=new Pa.Quaternion,ms=(e,t,a)=>e+(t-e)*a,Sn=class extends us{constructor(t,a){super(t,a),this.clip||this.play("idle",{fade:0})}build(t){let a=t.head;this.head=a,this.scale=a.scale*(this.opt.scale||1),this.inner.scale.setScalar(this.scale),this.rig=new go(a,this.inner),this.rig.human=!1;let o=a.variants||{},s=o[this.opt.variant]?this.opt.variant:"default";this.tags=new Set(o[s]||[]),this.makeMesh(t,this.recolor,n=>n&&!this.tags.has(n)),this.n=this.rig.B.length,this.P=new Float32Array(this.n*6+16),this.A=this.P.slice(),this.C=this.P.slice(),this.setup?.(),this.applyOpacity(),this.face(this.expr,!0);for(let[n,i]of this.pending)this.slot(n).add(i);this.pending=[],this.lidK=0,this.blinkT=2,this.update(0)}slot(t){if(this.slots[t])return this.slots[t];let a=new Pa.Group,o=this.rig.i;return(o[t]||o[{back:"chest",head:"head"}[t]]||o.head||o.hips).node.add(a),a.scale.setScalar(1/this.scale),this.slots[t]=a}play(t,a={}){let o=this.clips,s=o[t]||o[this.alias?.[t]]||o.idle,n=a.loop??s.loop;return this.clip===s&&n&&this.playing?.loop?(this.playing.speed=a.speed??1,Promise.resolve()):(this.P&&this.clip?(this.A.set(this.P),this.fadeT=0,this.fadeD=z0(a.fade??s.fade??.3,.001)):this.fadeT=this.fadeD=1,this.done?.(),this.done=null,this.clip=s,this.t=0,this.playing={loop:n,speed:a.speed??1,o:a},n?Promise.resolve():new Promise(i=>this.done=i))}face(t,a){return this.expr=hs(t),this.faceCv?.set(this.expr,a),this}talking(t){return this._talk=t,this}prop(){return this}b(t,a=0,o=0,s=0,n=0,i=0,r=0){let l=this.rig.i[t].i*6,c=this.C;c[l]+=a,c[l+1]+=o,c[l+2]+=s,c[l+3]+=n,c[l+4]+=i,c[l+5]+=r}update(t){if(this.tickFx(t),!this.rig||!this.inner.visible)return;t=yo(t,.1),this.measure(t),this.clip||this.play("idle",{fade:0});let a=this.clip,o=this.playing;if(this.t+=t*o.speed,!o.loop&&this.t>=a.dur&&(this.done?.(),this.done=null,this.clip===a))return this.play(this.restClip||"idle"),this.update(0);if(this.C.fill(0),this.dt=t,a.fn(this,this.t,o.o),this.fadeT<this.fadeD){this.fadeT+=t;let c=_e(0,1,this.fadeT/this.fadeD);for(let h=0;h<this.P.length;h++)this.P[h]=this.A[h]+(this.C[h]-this.A[h])*c}else this.P.set(this.C);let s=this.lookAngles([70,35]),n=1-Math.exp(-t*6),i=this.lk,r=s&&!a.lie;i.y+=((r?s[0]:0)-i.y)*n,i.p+=((r?s[1]:0)-i.p)*n,this.applyLook(i);let l=this.P;for(let c of this.rig.B){if(c.d)continue;let h=c.i*6;if(c.p<0)c.sc=c.own||1,c.mp.set(c.pos.x+l[h+3],c.pos.y+l[h+4],c.pos.z+l[h+5]),i0(c.mq,l[h],l[h+1],l[h+2]);else{let f=this.rig.B[c.p];c.sc=f.sc*(c.own||1),c.mp.copy(c.off).multiplyScalar(f.sc),c.mp.x+=l[h+3],c.mp.y+=l[h+4],c.mp.z+=l[h+5],c.mp.applyQuaternion(f.mq).add(f.mp),i0(Mr,l[h],l[h+1],l[h+2]),c.mq.copy(f.mq).multiply(Mr)}}this.post?.(t,a),this.rig.springs(t,this.obj,this.scale),this.rig.commit();for(let c of this.rig.B)c.sc&&c.sc!==1&&c.node.scale.setScalar(c.sc);this.faceCv&&(this.faceCv.talk=this._talk??!!a.talk,this.faceCv.forceClose+=((a.eyes===void 0?0:1-a.eyes)-this.faceCv.forceClose)*yo(1,t*7+(t===0?1:0)),t&&this.faceCv.update(t))}applyLook(t){let a=this.P,o=this.rig.i.head.i*6,s=(this.rig.i.neck||this.rig.i.n1).i*6;a[o+1]+=t.y*.6,a[s+1]+=t.y*.4,a[o]+=t.p*.6,a[s]+=t.p*.3}lids(t,a,o,s=.45){this.blinkT-=t,this.blinkT<0&&(this.blinkT=2.5+Math.random()*4,this.bk=1);let n=0;this.bk>0&&(this.bk-=t/s,n=re(z0(0,this.bk)*da));let i=z0(1-a,n);this.lidK+=(i-this.lidK)*yo(1,t*18+(t===0?1:0));for(let[r,l]of[["L",1],["R",-1]]){let c=this.rig.i["lid"+r],h=this.rig.i.head;i0(Mr,0,0,-l*(o[0]+(o[1]-o[0])*this.lidK)),c.mq.copy(h.mq).multiply(Mr)}}},gs={orange:{cn:"橘猫",a:"#e8a254",b:"#c06f2c",c:"#c06f2c",mode:1,white:.9,iris:"#c9a23a"},tabby:{cn:"狸花",a:"#a8957a",b:"#4d4236",c:"#4d4236",mode:1,white:0,iris:"#a8b84a"},black:{cn:"黑猫",a:"#3a383e",b:"#2a2a2e",c:"#2a2a2e",mode:0,white:0,iris:"#e0b83a",dark:1},white:{cn:"白猫",a:"#f6f2ea",b:"#e8e2d6",c:"#e8e2d6",mode:0,white:0,iris:"#6fb0d8"},calico:{cn:"三花",a:"#f6f0e4",b:"#e09a4a",c:"#4a4240",mode:2,white:.85,iris:"#a8b04a"},tuxedo:{cn:"警长",a:"#3b3a41",b:"#3b3a41",c:"#2c2b30",mode:0,white:1,iris:"#d0c04a",dark:1},cow:{cn:"奶牛",a:"#f6f2ea",b:"#38373d",c:"#38373d",mode:3,white:.9,iris:"#c9b84a"},siamese:{cn:"暹罗",a:"#e9dcc6",b:"#5a4438",c:"#5a4438",mode:0,white:0,pts:1,iris:"#5aa0dc"},tortie:{cn:"玳瑁",a:"#5a463c",b:"#c47a38",c:"#332c2c",mode:2,white:0,iris:"#c9a23a",dark:1},cream:{cn:"奶油",a:"#f0dcb8",b:"#dcb98a",c:"#dcb98a",mode:1,white:.8,iris:"#c98a4a"},blue:{cn:"蓝猫",a:"#8d97a6",b:"#7a8494",c:"#7a8494",mode:0,white:0,iris:"#e0a03a"},orangewhite:{cn:"橘白",a:"#f8f3e8",b:"#e39a48",c:"#d08a3c",mode:3,white:.9,iris:"#a8b84a"}},Tr=Object.keys(gs),ph=class extends xo{draw(t){let a=this.g,o=this.s,s=this.cv.width,n=this.cv.height;a.setTransform(1,0,0,1,0,0),a.clearRect(0,0,s,n);let i=n/(o.E1-o.E0);a.setTransform(s/(2*o.AZ),0,0,-i,s/2,n+o.E0*i),a.lineCap=a.lineJoin="round";let r=o.dark?"#141216":"#3a2a28",l=o.dark?"rgba(240,235,225,.85)":"rgba(255,255,255,.9)";for(let h of[-1,1]){let f=h*27,d=2,p=12.5,u=13.5,m=z0(0,t.open)*(1-.3*t.lid),g=t.smile;if(m>.14){a.save(),a.beginPath(),a.moveTo(f-h*p,d-2.5),a.bezierCurveTo(f-h*p*.7,d+u*1.25*m,f+h*p*.5,d+u*1.35*m,f+h*p*1.05,d+2.5),a.bezierCurveTo(f+h*p*.7,d-u*1.1*(1-g*.7),f-h*p*.5,d-u*1.15*(1-g*.7),f-h*p,d-2.5),a.closePath(),a.fillStyle=o.iris,a.fill(),a.lineWidth=2.4,a.strokeStyle=o.dark?"#0d0c0f":r,a.stroke(),a.clip();let b=a.createLinearGradient(0,d+u,0,d-u);b.addColorStop(0,"rgba(20,20,10,.45)"),b.addColorStop(.6,"rgba(255,255,220,.0)"),b.addColorStop(1,"rgba(255,255,220,.45)"),a.fillStyle=b,a.fillRect(f-20,d-20,40,40),a.fillStyle="#100c10",a.beginPath(),a.ellipse(f+t.gx*3,d+t.gy*3,5.8*t.pupil,10,0,0,7),a.fill(),a.fillStyle="#fff",a.beginPath(),a.ellipse(f-3.2,d+4.4,3.2,3.6,0,0,7),a.fill(),a.beginPath(),a.ellipse(f+3.6,d-4.8,1.6,1.8,0,0,7),a.fill(),a.restore()}else{a.strokeStyle=o.dark?"#cfc8bd":r,a.lineWidth=2.6,a.beginPath();let b=g>.4?8:-5;a.moveTo(f-p*.85,d-1),a.quadraticCurveTo(f,d+b,f+p*.85,d-1),a.stroke()}a.strokeStyle=l,a.lineWidth=.9;for(let[b,x]of[[-15,-12],[-19,-19],[-23,-26]])a.beginPath(),a.moveTo(h*22,b),a.quadraticCurveTo(h*42,b+1.5,h*60,x),a.stroke()}a.strokeStyle=o.dark?"#d8cfc4":"#5a3a36",a.lineWidth=1.7,a.beginPath(),a.moveTo(0,-16),a.lineTo(0,-20),a.stroke();let c=t.mo*7;a.beginPath(),a.moveTo(-9,-21.5),a.quadraticCurveTo(-5.5,-26.5,0,-20.5),a.quadraticCurveTo(5.5,-26.5,9,-21.5),a.stroke(),c>.8&&(a.fillStyle="#a8484a",a.beginPath(),a.ellipse(0,-24-c*.4,4,c*.7,0,0,7),a.fill()),this.tex.needsUpdate=!0}},Mu=[["fL",0],["fR",0],["bL",1],["bR",1]],st=(e,t,a,o,s={})=>({name:e,dur:t,loop:a,fn:o,...s}),z6=(e,t)=>{let a=re(t*2.4);e.b("hips",0,0,0,0,a*8e-4,0),e.b("chest",a*-.6),e.b("head",-4+re(t*.7)*3,re(t*.43)*14,re(t*.6)*3),e.tail(t,1),t%5.3<.25&&e.b("earL",0,0,-18*re(t%5.3/.25*da)),t%7.1>6.8&&e.b("earR",0,0,18*re((t%7.1-6.8)/.3*da))},zu=(e,t,a=1)=>{let o=re(t*2.2);e.b("hips",-40*a,0,0,0,(-.082+o*8e-4)*a,.008*a),e.b("spine",-8*a),e.b("chest",-2*a+o*.7),e.b("neck",24*a),e.b("head",20*a+re(t*.7)*3,re(t*.37)*16,re(t*.5)*3);for(let s of["bL","bR"])e.paw(s,(s==="bL"?1:-1)*.014*a,0,.06*a);for(let s of["fL","fR"])e.paw(s,(s==="fL"?-1:1)*.006*a,0,-.052*a);e.b("t0",24*a,26*a),e.b("t1",-26*a,40*a),e.b("t2",-30*a,48*a),e.b("t3",-27*a,44*a+re(t*1.6)*10*a),t%5.3<.25&&e.b("earL",0,0,-18*re(t%5.3/.25*da))},qu={idle:st("idle",8,!0,(e,t)=>z6(e,t)),sit:st("sit",8,!0,(e,t)=>zu(e,t),{fade:.45}),walk:st("walk",1,!0,(e,t)=>e.gait(t,.42)),run:st("run",1,!0,(e,t)=>e.gait(t,1.7)),sleep:st("sleep",6,!0,(e,t)=>{let a=re(t*1.3);e.b("hips",4,-38,6,.02,-.101+a*.0016,.03),e.b("spine",2,34,0),e.b("chest",6+a,40,0),e.b("neck",30,30,0),e.b("head",-22,20,-14);for(let o of["fL","fR","bL","bR"]){let s=o[0]==="f";e.paw(o,s?.045:.035,.01,s?-.02:.055)}e.b("t0",-20,-42),e.b("t1",-26,-50),e.b("t2",-36,-50),e.b("t3",-34,-44),e.b("earL",0,0,-8),e.b("earR",0,0,8)},{fade:.7,eyes:0,lie:1}),stretch:st("stretch",2.6,!1,(e,t)=>{let a=Ce(t,[[0,0],[.7,1],[1.7,1.04],[2.5,0],[2.6,0]]),o=re(t*40)*.4*_e(.9,1.2,t)*(1-_e(1.5,1.8,t));e.b("hips",24*a,0,0,0,.004*a,-.03*a),e.b("spine",6*a),e.b("chest",2*a+o),e.b("neck",-30*a),e.b("head",-22*a),e.paw("fL",0,0,.07*a),e.paw("fR",0,0,.062*a),e.tail(t,1-a),e.b("t0",-20*a),e.b("t1",-24*a),e.b("t2",-16*a)},{eyes:.15}),pet:st("pet",3,!0,(e,t)=>{let a=re(t*bs/1.5);e.b("hips",5+a*2,0,0,0,.004,.006),e.b("chest",-5-a*2,0,a*2),e.b("neck",-10+a*5,a*8,0),e.b("head",-12+a*7,a*12,16*a),e.b("t0",16),e.b("t1",10),e.b("t2",-4+re(t*22)*2),e.b("t3",-20+re(t*22+1)*4),e.paw(a>0?"fL":"fR",0,z0(0,uh(a)-.3)*.014,0),e.b("earL",0,0,-10),e.b("earR",0,0,10)},{eyes:0,happy:1}),groom:st("groom",2.4,!0,(e,t)=>{zu(e,t*.3);let a=re(t*bs/.8);e.b("head",14+a*6,-18,10),e.b("neck",4,-8),e.paw("fL",-.012,.125+a*.014,.055)},{fade:.4,eyes:0}),roll:st("roll",4,!0,(e,t)=>{let a=re(t*bs/2);e.b("hips",0,0,158+a*12,0,-.085,0),e.b("spine",0,a*10),e.b("chest",0,a*12),e.b("neck",-10,a*14),e.b("head",-10,a*16,a*10),e.loose=1;for(let[o,s]of[["fL",1],["fR",-1]])e.b(o.replace("f","fA"),-30+a*12*s),e.b(o.replace("f","fB"),-60);for(let[o,s]of[["bL",1],["bR",-1]])e.b(o.replace("b","bA"),20+a*14*s),e.b(o.replace("b","bB"),30)},{eyes:.3})},Rn=class extends Sn{constructor(t={}){super("cat",t)}get clips(){return qu}get alias(){return{sitGround:"sit",rest:"sit",laugh:"pet",victory:"pet",phone:"groom",down:"sleep",wave:"groom"}}get FaceCls(){return ph}get cc(){let t=this.opt.color;return gs[t]||gs[Tr[(typeof t=="number"?t:0)%12]]}get recolor(){let t=this.cc,a=o=>{let s=parseInt(o.slice(1),16);return[(s>>16)/255,(s>>8&255)/255,(s&255)/255]};return{coat:{a:a(t.a),b:a(t.b),c:a(t.c),sc:t.mode,sss:t.white,trans:t.pts||0},...t.dark?{pink:{a:[.55,.45,.48]}}:{}}}get faceOver(){return{iris:this.cc.iris,dark:this.cc.dark}}setup(){this.height=.4,this.eyeY=.27;let t=this.rig.i;t.head.own=1.13,this.legs={};for(let[a,o]of Mu){let s=a[0],n=a[1],i=t[s+"A"+n],r=t[s+"B"+n],l=t[s+"C"+n],c=_u.set(0,0,o?1:-1);this.legs[a]={A:i,B:r,C:l,hind:o,l1:i.pos.distanceTo(r.pos),l2:r.pos.distanceTo(l.pos),rA:r0(new Pa.Quaternion,En.subVectors(r.pos,i.pos),c).invert(),rB:r0(new Pa.Quaternion,En.subVectors(l.pos,r.pos),c).invert(),o:this.n*6+Mu.findIndex(h=>h[0]===a)*4}}}paw(t,a,o,s,n=0){let i=this.legs[t].o,r=this.C;r[i]+=a,r[i+1]+=o,r[i+2]+=s,r[i+3]+=n}tail(t,a=1){let o=t*1.7;zr(this,"t0",-18*a+re(o)*5,re(o*.7)*12*a),zr(this,"t1",-4*a,re(o*.7-.7)*16*a),zr(this,"t2",6*a,re(o*.7-1.4)*20*a),zr(this,"t3",18*a,re(o*.7-2.1)*24*a)}gait(t,a){let o=z0((this.moved&&this.v>.08?this.v:a)/this.scale,.15),s=_e(.7,1.6,o),n=ms(.04+.02*o,.085,s),i=ms(.64,.36,s),r=2*n/(i*yo(o,3.2));this.ph=((this.ph||0)+this.dt/r)%1;let l=this.ph,c=s<.5?{bL:0,fL:.25,bR:.5,fR:.75}:{bL:0,bR:.1,fL:.45,fR:.55};for(let f in c){let d=(l+c[f])%1,p,u=0;if(d<i)p=ms(n,-n,d/i);else{let m=(d-i)/(1-i);p=ms(-n,n,m*m*(3-2*m)),u=re(m*da)*ms(.022,.04,s)}this.paw(f,f[1]==="L"?-.008:.008,u,p,d>i?30:0)}let h=l*bs;this.b("hips",s*14*re(h+.6),re(h)*4*(1-s),re(h)*2.5*(1-s),0,-.006+re(h*2)*.002*(1-s)+s*.012*re(h),0),this.b("spine",-s*12*re(h+.6),-re(h)*5*(1-s)),this.b("chest",-s*12*re(h),0,re(h+1.5)*2.5*(1-s)),this.b("neck",6+s*8*re(h),re(h)*2),this.b("head",-5+dh(h*2)*2,0,0),this.tail(t,1-s*.5),this.b("t0",s*-8)}post(t,a){let o=this.P;if(!(a.name==="roll"&&this.fadeT>=this.fadeD)){for(let s in this.legs){let n=this.legs[s],i=M6.set(n.C.pos.x+o[n.o],n.C.pos.y+o[n.o+1],n.C.pos.z+o[n.o+2]),r=_u.set(0,0,n.hind?1:-1),l=z0(1,n.A.mp.distanceTo(i)/((n.l1+n.l2)*.998)),c=n.l1*l,h=n.l2*l;this.rig.ik(n.A.mp,i,c,h,r,En,fh),r0(n.A.mq,En,r).multiply(n.rA),n.B.mp.copy(n.A.mp).addScaledVector(En,c),r0(n.B.mq,fh,r).multiply(n.rB),n.C.mp.copy(n.B.mp).addScaledVector(fh,h),i0(n.C.mq,o[n.o+3],0,0)}this.faceCv&&(a.happy?this.faceCv.tgt.smile=1:this.expr==="normal"&&(this.faceCv.tgt.smile=0))}}},zr=(e,t,a,o)=>e.b(t,a,o),vo=(e,t,a=1)=>{let o=re(t*1.7),s=t%9;e.b("hips",-5+o*.5,0,re(t*.5)*1.5),e.b("chest",-7+o*1.4),e.b("n0",-6+o),e.b("n1",4,0),e.b("head",9+3*re(t*.6),Ce(s,[[1,0],[1.6,34],[3.2,34],[3.9,-30],[5.6,-30],[6.3,0]])*a,re(t*.4)*3);for(let[n,i]of[["L",1],["R",-1]])e.b("w"+n,10,0,i*(2+o)),e.b("v"+n,14,0,-i*12);e.b("tail",4+o*2)},Tu={idle:st("idle",9,!0,(e,t)=>vo(e,t)),walk:st("walk",1,!0,(e,t)=>{let a=z0(e.moved&&e.v>.06?e.v:.32,.12),o=yo(1.1,.24/a+.18);e.ph=((e.ph||0)+e.dt/o)%1;let s=e.ph*bs,n=re(s),i=e.ph*2%1;vo(e,t,0),e.b("hips",0,n*6,n*9,n*.012,uh(dh(s))*.008),e.b("chest",0,-n*4,-n*5),e.b("n0",Ce(i,[[0,-6],[.25,10,"out"],[1,-6,"lin"]])),e.b("head",Ce(i,[[0,4],[.25,-8,"out"],[1,4,"lin"]]),0,-n*4);for(let[r,l]of[["L",1],["R",-1]]){let c=re(s+(l>0?0:da));e.b("leg"+r,-c*30,0,-n*9),e.b("foot"+r,c*30+z0(0,dh(s+(l>0?0:da)))*24,0,0)}}),talk:st("talk",3,!0,(e,t)=>{vo(e,t,.3);let a=z0(0,re(t*11)*.6+re(t*17)*.5);e.b("beak",20*a),e.b("head",-10+6*re(t*3.1)-a*5,6*re(t*1.3)),e.b("n0",-5+3*re(t*3.1))}),nod:st("nod",1.1,!1,(e,t)=>{vo(e,t,0);let a=Ce(t,[[0,0],[.35,1],[.6,.1],[.8,.6],[1.1,0]]);e.b("n1",16*a),e.b("head",26*a)}),shake:st("shake",1.2,!1,(e,t)=>{vo(e,t,0);let a=re(t*bs*3)*(1-_e(.8,1.2,t));e.b("head",0,34*a,14*a),e.b("n1",0,10*a),e.b("chest",0,0,4*a);for(let[o,s]of[["L",1],["R",-1]])e.b("w"+o,0,0,s*uh(a)*12)}),spread:st("spread",4,!0,(e,t)=>{vo(e,t,.4);let a=yo(1,t*3),o=re(t*5)*4;for(let[s,n]of[["L",1],["R",-1]])e.b("w"+s,-14*a,n*-14*a,n*(82+o)*a),e.b("v"+s,-10*a,0,n*(26+o)*a);e.b("chest",-8*a),e.b("head",-8*a)}),sleep:st("sleep",5,!0,(e,t)=>{let a=re(t*1.2);e.b("hips",4,0,0,0,-.045),e.b("chest",6+a),e.b("n0",-26),e.b("n1",44),e.b("head",28+a*1.5,24,10);for(let[o,s]of[["L",1],["R",-1]])e.b("w"+o,6,0,s*2),e.b("leg"+o,-40),e.b("foot"+o,40)},{lie:1,open:0}),surprised:st("surprised",1.2,!1,(e,t)=>{vo(e,t,0);let a=Ce(t,[[0,0],[.12,1.2,"out"],[.9,.9],[1.2,0]]);e.b("n0",-10*a),e.b("n1",6*a,0,0,0,.012*a),e.b("beak",22*a);for(let[o,s]of[["L",1],["R",-1]])e.b("w"+o,0,0,s*46*a)})},An=class extends Sn{constructor(t={}){super("cormorant",t)}get clips(){return Tu}get alias(){return{run:"walk",cast:"spread",attack:"spread",cheer:"spread",victory:"spread",sit:"sleep",sitGround:"sleep",rest:"sleep",down:"sleep",bow:"nod",think:"idle",laugh:"talk"}}setup(){this.height=.66,this.eyeY=.56,this.rig.i.head.own=1.42}post(t,a){let o={closed:0,tired:.4,deadpan:.55,sad:.6,smug:.5,surprised:1}[this.expr]??.72;this.lids(t,a.open??o,[-34,92],.32)}},ps=(e,t,a=0)=>{let o=re(t*.8);e.b("chest",o*.5),e.b("n0",9-17*a+o*.7),e.b("n1",7-9*a+o*.5),e.b("head",8-11*a+re(t*.5)*1.4,re(t*.23)*3,re(t*.31)*1.5);let s=t%6.5;for(let[n,i]of[["L",1],["R",-1]])e.b("ear"+n,14-14*a,0,-i*(10-8*a)+(i>0&&s<.5?12*re(s/.5*da):0))},Eu={idle:st("idle",8,!0,(e,t)=>ps(e,t)),raise:st("raise",8,!0,(e,t)=>ps(e,t,1),{fade:2.2}),still:st("still",4,!0,e=>{e.b("n0",9),e.b("n1",7),e.b("head",8);for(let[t,a]of[["L",1],["R",-1]])e.b("ear"+t,14,0,-a*10)},{open:0,fade:1.5}),sleep:st("sleep",8,!0,(e,t)=>ps(e,t,-.35),{open:0,fade:1.6}),talk:st("talk",6,!0,(e,t)=>{ps(e,t,.8),e.b("jaw",5*z0(0,re(t*3.3))*(re(t*.9)>-.3?1:0)),e.b("head",2*re(t*1.1))},{fade:1.4}),nod:st("nod",2.6,!1,(e,t)=>{let a=Ce(t,[[0,0],[.8,1],[1.3,1],[2.6,0]]);ps(e,t,.8),e.b("n1",9*a),e.b("head",14*a)},{fade:.8}),nuzzle:st("nuzzle",5,!0,(e,t)=>{ps(e,t,.1),e.b("head",6,10+5*re(t*1.2),9*re(t*1.2)),e.b("n0",6)},{open:.25,fade:1.6})},Cn=class extends Sn{constructor(t={}){super("shiluozi",t)}get recolor(){return this.opt.recolor||{stone:{b:[.44,.53,.43]},weed:{sat:.75,val:.8}}}get clips(){return Eu}get alias(){return{look:"raise",cheer:"raise",surprised:"raise",smile:"raise",sad:"idle",down:"sleep",sit:"idle",rest:"idle",laugh:"talk",bow:"nod",closed:"still"}}setup(){this.height=1.65,this.eyeY=1.2,this.setGlowCrack(this._gl??0)}glow(t,a=1.5){return this._g=[this._gl??0,t,0,z0(a,.001)],this}setGlowCrack(t){this._gl=t,this.mats&&(this.mats.U.uCrack.value=t)}post(t,a){if(this._g){let s=this._g;s[2]+=t;let n=yo(1,s[2]/s[3]);this.setGlowCrack(ms(s[0],s[1],n)),n>=1&&(this._g=null)}this._gl>0&&(this.mats.U.uCrack.value=this._gl*(.82+.18*re(this.t*1.6)));let o={closed:0,sad:.55,tired:.35,smile:.6,laugh:.2,cry:.5,surprised:1}[this.expr]??.78;this.lids(t,a.open??o,[-30,88],.9)}},mh={cat:qu,cormorant:Tu,shiluozi:Eu};var Su={cat:(e,t)=>new Rn(t),cormorant:(e,t)=>new An(t),shiluozi:(e,t)=>new Cn(t)},Ru=["zhouyi","xiaoman","ayun","anai","luozong","duansanye","sufen","akun","luyiming","dapeng","xiaolin","monk","tourist1","tourist2","tourist3","tourist4","villager1","villager2","villager3","villager4","child1","child2","worker1","worker2","worker3","worker4","rider","rider2","shiluozi","cormorant","cat"];function q6(e,t={}){return Su[e]?Su[e](e,t):new Tn(e,t)}var T6=e=>Promise.all((e||Ru).map(t=>Mn(t))),E6=(e,t,a)=>{ca.x=e,ca.z=t,ca.s=a},S6=()=>{},R6=e=>{ls.uFill.value=e},A6=e=>Object.keys(mh[e]||Ca);var b2={};X(b2,{Clay:()=>Be,DOOR:()=>Pt,DYE:()=>Bt,FLW:()=>zo,FONT:()=>_s,GOODS:()=>L0,HUA:()=>Pr,JIAMA:()=>q0,LAYERS:()=>xa,LETTER:()=>T0,MUR:()=>Fe,PAL:()=>B,POSTER:()=>C0,SCREEN:()=>Un,THREE:()=>Z,WIN:()=>Q0,addPlatforms:()=>Yu,ashPile:()=>Im,bambooGrove:()=>$p,bambooStems:()=>Vn,banner:()=>Up,banyan:()=>yp,basket:()=>b5,basketP:()=>Ua,baxianTable:()=>Z5,bed:()=>om,bench:()=>Jp,bicycle:()=>H5,bins:()=>s5,boardP:()=>Qt,boardRect:()=>On,bougainP:()=>To,bougainvillea:()=>rp,brazier:()=>v5,brushText:()=>ne,buoy:()=>X5,bush:()=>Rp,cabin:()=>o2,cafeTableSet:()=>h5,camelliaTree:()=>Ep,catHouse:()=>M5,chair:()=>f5,chairP:()=>Kn,cherry:()=>Sp,cityGate:()=>bp,clamp:()=>te,clockRect:()=>Zn,clothP:()=>Z0,columnP:()=>Wa,config:()=>l0,cormorantRack:()=>V5,cosmos:()=>Lp,counter:()=>Q5,crop:()=>Bp,cup:()=>O5,daisies:()=>Pp,deadTree:()=>r2,desk:()=>hm,deskIsland:()=>fm,deskP:()=>Yn,doorP:()=>Qh,dyeCloth:()=>Qp,dyeRack:()=>Zp,dyeVat:()=>Yp,ebike:()=>D5,exhibit:()=>Em,fence:()=>r5,fenghuolun:()=>B5,fir:()=>Tp,firePit:()=>sm,fishingBoat:()=>U5,flowersOn:()=>Tt,gableRoofP:()=>Ga,gateHouse:()=>cp,gateHouseP:()=>Jh,giantBadge:()=>Om,giantBubble:()=>Wm,giantClock:()=>$m,giantPhone:()=>Km,giantProgress:()=>Nm,glassRail:()=>qm,glowPlant:()=>o3,grassTuft:()=>Ap,guitar:()=>y5,guitarCase:()=>_5,hackberry:()=>wp,hipSkirt:()=>Ir,hotelBed:()=>Mm,hotelBench:()=>Am,hotelColumn:()=>Sm,hotelCounter:()=>_m,house:()=>np,houseP:()=>jr,inkGate:()=>Hm,instanced:()=>ep,jellyfish:()=>t3,jiamaStall:()=>N5,jiamaString:()=>qo,lantern:()=>Np,lanternP:()=>nt,lanternString:()=>Gp,layerPreview:()=>Bh,leafPile:()=>Op,lerp:()=>J,letterString:()=>Br,letterWall:()=>am,longBench:()=>J5,lotus:()=>Wp,make:()=>I,makeFadable:()=>Xu,makeRng:()=>Gh,marketStall:()=>W5,material:()=>Nn,mergeStatic:()=>Ju,micStand:()=>k5,milkTeaStall:()=>I5,mirror:()=>zm,mix:()=>ie,monitor:()=>cm,monitorP:()=>Gr,mountainInn:()=>xp,mushroom:()=>g5,mushroomP:()=>Or,nightWindow:()=>um,noise3:()=>Kt,noticeBoard:()=>S5,officeChair:()=>dm,ottelia:()=>Dp,pagodas:()=>gp,paperBoat:()=>Vm,paperCloud:()=>Um,paperCrane:()=>Xm,paperHouse:()=>Pm,paperLantern:()=>Bm,paperTree:()=>Dm,paperUmbrella:()=>R5,paperWall:()=>Gm,parasolSet:()=>l5,parcels:()=>d5,pendant:()=>Rm,pentP:()=>Hr,photoProps:()=>T5,pier:()=>G5,pine:()=>qp,place:()=>ap,planeCabin:()=>ym,planeSeat:()=>wm,planeSeatP:()=>Jn,plinth:()=>z5,poplar:()=>zp,postShop:()=>mp,postbox:()=>pp,postboxP:()=>Fr,pot:()=>p5,potP:()=>x0,potRow:()=>m5,pothos:()=>bm,prayerFlags:()=>Xp,prepare:()=>Ch,printer:()=>xm,railP:()=>zs,reeds:()=>Cp,reef:()=>Qm,refreshFonts:()=>Lr,rep:()=>kt,resetSigns:()=>Fh,restoreTextures:()=>Lh,ridgeP:()=>Dr,robotVacuum:()=>Tm,rock:()=>jp,rocks:()=>Ip,room:()=>K5,rosette:()=>Xn,rug:()=>im,rushanStall:()=>$5,screen4:()=>lm,seaBed:()=>a3,seaPillar:()=>e3,sealStone:()=>jm,seaweed:()=>Zm,setNight:()=>Gu,setQuality:()=>Vu,setSnow:()=>Uu,setTexSize:()=>Ah,shade:()=>Ku,shelf:()=>tm,shell:()=>Ym,shellP:()=>ei,shipwreck:()=>Jm,shopFront:()=>ip,shopFrontP:()=>Zh,signRect:()=>ve,signpost:()=>n5,silentSign:()=>Cm,slopeP:()=>Y0,smooth:()=>Gn,snackCart:()=>km,snowHut:()=>vp,snowPile:()=>Fp,sofa:()=>gm,speaker:()=>w5,stallBase:()=>Qn,standSign:()=>i5,stats:()=>tp,steps:()=>dp,stoneBridge:()=>up,stoneLantern:()=>L5,stoneStool:()=>e5,stoneTable:()=>t5,stove:()=>rm,strawStool:()=>em,streamer:()=>Kp,streetLamp:()=>a5,succulents:()=>Hp,suitcase:()=>u5,swing:()=>E5,table:()=>Y5,teaSet:()=>x5,teaSetP:()=>Es,tree:()=>kp,tricycle:()=>j5,tubeLight:()=>vm,umbrellaP:()=>$r,umbrellaSky:()=>A5,uniforms:()=>K0,update:()=>$a,utilityPole:()=>o5,wall:()=>t2,wallDecor:()=>nm,wallP:()=>e2,wallPost:()=>fp,waterCooler:()=>mm,waterTree:()=>Mp,weddingArch:()=>q5,well:()=>C5,wheelP:()=>Wr,whiteboard:()=>pm,willow:()=>_p,windChime:()=>Vp,windStopper:()=>Lm,windowP:()=>va,windowWall:()=>hp,woodcutWave:()=>Fm,yardJunk:()=>P5,zhaobi:()=>lp,zhaobiP:()=>Yh});var Vh={};X(Vh,{Clay:()=>Be,LAYERS:()=>xa,THREE:()=>Z,addPlatforms:()=>Yu,clamp:()=>te,instanced:()=>ep,lerp:()=>J,makeFadable:()=>Xu,makeRng:()=>Gh,material:()=>Nn,mergeStatic:()=>Ju,mix:()=>ie,noise3:()=>Kt,place:()=>ap,setNight:()=>Gu,setQuality:()=>Vu,setSnow:()=>Uu,shade:()=>Ku,smooth:()=>Gn,stats:()=>tp,uniforms:()=>K0,update:()=>$a});import*as Z from"three";var Dh={};X(Dh,{CUT_START:()=>In,DYE_RANGE:()=>ba,LAYERS:()=>xa,PRINT_RANGE:()=>jn,config:()=>l0,getLayerTexture:()=>Ph,inkScene:()=>Bn,layerIndex:()=>Rh,layerPreview:()=>Bh,paintCity:()=>Th,prepare:()=>Ch,restoreLayers:()=>Lh,setTexSize:()=>Ah});import*as W0 from"three";var wh={};X(wh,{DYES:()=>Ln,butterfly:()=>yh});var pa=Math.PI*2;function ua(e,t,a,{len:o=9,step:s=4,a:n=.95,eye:i=!0,closed:r=!1}={}){r&&(t=[...t,t[0]]);let l=e.canvas.width;for(let c=0;c<t.length-1;c++){let[h,f]=t[c],[d,p]=t[c+1],u=Math.hypot(d-h,p-f)||1,m=-(p-f)/u,g=(d-h)/u;for(let b=0;b<u;b+=s*(.8+a()*.4)){let x=h+(d-h)*b/u,v=f+(p-f)*b/u,w=o*(.55+a()*.7);e.strokeStyle=`rgba(255,255,255,${n*(.55+a()*.45)})`,e.lineWidth=s*(.35+a()*.35),e.beginPath(),e.moveTo(x-m*w,v-g*w),e.lineTo(x+m*w,v+g*w),e.stroke()}}i&&(e.save(),e.setLineDash([l*.006,l*.009]),e.strokeStyle="rgba(0,0,0,.8)",e.lineWidth=l*.0035,e.beginPath(),t.forEach((c,h)=>h?e.lineTo(...c):e.moveTo(...c)),e.stroke(),e.restore())}var xh=(e,t,a,o=40,s=0,n)=>Array.from({length:o},(i,r)=>{let l=r/o*pa,c=a*(1+(s?(n()-.5)*s:0));return[e+Math.cos(l)*c,t+Math.sin(l)*c]});function Ba(e,t,a,o,s,n=14){for(let i=0;i<n;i++){let r=i/n*pa+s()*.2,l=o*(.75+s()*.35);e.strokeStyle=`rgba(255,255,255,${.7+s()*.3})`,e.lineWidth=o*(.14+s()*.12),e.beginPath(),e.moveTo(t+Math.cos(r)*o*.22,a+Math.sin(r)*o*.22),e.lineTo(t+Math.cos(r)*l,a+Math.sin(r)*l),e.stroke()}e.strokeStyle="rgba(255,255,255,.8)",e.lineWidth=o*.12,e.beginPath(),e.arc(t,a,o*.55,0,pa),e.stroke()}function vh(e,t,a,o,s,n=.5){e.save(),e.beginPath(),t.forEach((r,l)=>l?e.lineTo(...r):e.moveTo(...r)),e.closePath(),e.clip();let i=e.canvas.width;for(let r=0;r<t.length*3;r++){let l=t[Math.floor(s()*t.length)];e.strokeStyle=`rgba(255,255,255,${n*(.3+s()*.7)})`,e.lineWidth=i*.004*(.5+s()),e.beginPath(),e.moveTo(...l);let c=.25+s()*.5;e.lineTo(l[0]+(a-l[0])*c,l[1]+(o-l[1])*c),e.stroke()}e.restore(),ua(e,t,s,{len:i*.013,step:i*.008,closed:!0})}var xs=(e,t=48)=>Array.from({length:t},(a,o)=>e(o/t));function yh(e,t,a,o,s,n){e.save(),e.translate(t,a),e.rotate(s);for(let i of[-1,1])vh(e,xs(r=>{let l=r*pa,c=o*(.42+.13*Math.cos(l-.7)+.05*Math.cos(3*l));return[i*(o*.46+Math.cos(l)*c),-o*.3+Math.sin(l)*c*-.78]}),i*o*.05,0,n,.7),vh(e,xs(r=>{let l=r*pa,c=o*(.27+.07*Math.cos(l+.9));return[i*(o*.32+Math.cos(l)*c),o*.34+Math.sin(l)*c*1.05]}),i*o*.05,o*.1,n,.7),Ba(e,i*o*.56,-o*.32,o*.15,n,12),Ba(e,i*o*.34,o*.36,o*.1,n,10),ua(e,xs(r=>[i*(o*.03+r*r*o*.3),-o*.42-r*o*.42+r*r*o*.08],12),n,{len:o*.02,step:o*.025,eye:!1});ua(e,[[0,-o*.42],[0,o*.45]],n,{len:o*.05,step:o*.03}),e.restore()}function Au(e,t,a,o,s,n,i=0){for(let r=0;r<s;r++){let l=i+r/s*pa,c=t+Math.cos(l)*o*.62,h=a+Math.sin(l)*o*.62;vh(e,xs(f=>{let d=f*pa,p=o*.42*(1+.15*Math.cos(d)),u=o*.27,m=Math.cos(d)*p,g=Math.sin(d)*u;return[c+m*Math.cos(l)-g*Math.sin(l),h+m*Math.sin(l)+g*Math.cos(l)]},26),t,a,n,.6)}Ba(e,t,a,o*.25,n,14)}var Ln={butterfly(e,t,a){ua(e,xh(t/2,t/2,t*.34,60),a,{len:t*.018,step:t*.009}),ua(e,xh(t/2,t/2,t*.375,60),a,{len:t*.007,step:t*.01,eye:!1}),yh(e,t/2,t*.52,t*.29,.06,a);for(let[o,s,n]of[[.14,.14,.8],[.86,.14,-.8],[.14,.86,2.3],[.86,.86,-2.3]])yh(e,o*t,s*t,t*.095,n,a);for(let o=0;o<4;o++){let s=[[.5,.075],[.5,.925],[.075,.5],[.925,.5]][o];Au(e,s[0]*t,s[1]*t,t*.055,6,a)}for(let o=0;o<26;o++){let s=(o+.5)/26;for(let[n,i]of[[s,.012],[s,.988],[.012,s],[.988,s]])Ba(e,n*t,i*t,t*.012,a,7)}},rings(e,t,a){for(let o=.035;o<.74;o+=.047+a()*.006)ua(e,xh(t/2,t/2,o*t,Math.ceil(20+o*90),.025,a),a,{len:t*(.008+o*.008),step:t*.0085,eye:Math.round(o*100)%3===0,closed:!0});Ba(e,t/2,t/2,t*.032,a,12)},net(e,t,a){let s=t/6;for(let n=-1;n<=6;n++)for(let i=-1;i<=6;i++){let r=(i+(n&1?.5:0)+.5)*s,l=(n+.5)*s,c=s*.52,h=xs(f=>{let d=f*pa,p=c*(1+.05*Math.cos(6*d));return[r+Math.cos(d)*p*.98,l+Math.sin(d)*p]},26);ua(e,h,a,{len:t*.008,step:t*.0075,eye:!1,a:.85,closed:!0}),Ba(e,r,l,s*.13,a,8)}},flowers(e,t,a){let o=(s,n,i,r,l)=>{for(let c of[-t,0,t])for(let h of[-t,0,t])s+c>-i&&s+c<t+i&&n+h>-i&&n+h<t+i&&Au(e,s+c,n+h,i,r,a,l)};o(t*.25,t*.25,t*.2,8,.2),o(t*.75,t*.75,t*.2,8,.5),o(t*.75,t*.25,t*.11,6,0),o(t*.25,t*.75,t*.11,6,.4);for(let[s,n]of[[.5,.5],[0,0],[1,0],[0,1],[1,1],[.5,0],[.5,1],[0,.5],[1,.5]])Ba(e,s*t,n*t,t*.04,a,12)},dots(e,t,a){let s=t/9;for(let n=0;n<9;n++)for(let i=0;i<9;i++)Ba(e,(i+.5)*s+(a()-.5)*4,(n+.5)*s+(a()-.5)*4,s*((i+n)%3?.23:.34),a,9)},waves(e,t,a){for(let o=0;o<13;o++){let s=(o+.5)/13*t,n=t*.018,i=2+o%2;ua(e,xs(r=>[r*t*1.03,s+Math.sin(r*pa*i+o)*n],60),a,{len:t*(o%3?.012:.022),step:t*.0065,eye:o%3===0})}},strips(e,t,a){let s=t/4;for(let n=0;n<4;n++)for(let i=0;i<4;i++){let r=(n+.5)*s,l=(i+.5)*s;for(let c of[.46,.3,.14])ua(e,[[r,l-s*c],[r+s*c,l],[r,l+s*c],[r-s*c,l]],a,{len:t*.007,step:t*.008,closed:!0,eye:c===.3})}},plain(){}};var l0={texSize:512,detail:1},ze=Math.PI*2,Dn=e=>{let t=e*7919+13;return()=>(t=t*16807%2147483647,t/2147483647)};function vs(e,t,a,o,s,n){for(let i of[-t,0,t])for(let r of[-t,0,t])a+i>-s&&a+i<t+s&&o+r>-s&&o+r<t+s&&(e.save(),e.translate(a+i,o+r),n(e),e.restore())}function Xe(e,t,a){e.fillStyle=a,e.fillRect(0,0,t,t)}function R0(e,t,a,o,s,n,i,r){for(let l=0;l<o;l++){let c=(s+a()*(n-s))*t,h=a()*t,f=a()*t,d=i[Math.floor(a()*i.length)],p=r*(.4+a()*.6);vs(e,t,h,f,c,u=>{let m=u.createRadialGradient(0,0,0,0,0,c);m.addColorStop(0,`rgba(${d},${p})`),m.addColorStop(1,`rgba(${d},0)`),u.fillStyle=m,u.fillRect(-c,-c,c*2,c*2)})}}function N0(e,t,a,o,s,n,i){for(let r=0;r<o;r++){e.fillStyle=`rgba(${n[Math.floor(a()*n.length)]},${i*a()})`;let l=s*(.4+a());e.fillRect(a()*t,a()*t,l,l*(.5+a()))}}function ys(e,t,a,o,s,n,i,r,l=0,c=.3){for(let h=0;h<o;h++){let f=a()*t,d=a()*t,p=s*(.5+a()),u=l+(a()-.5)*c,m=`rgba(${i[Math.floor(a()*i.length)]},${r*(.3+a()*.7)})`,g=n*(.4+a()),b=(a()-.5)*n*3;vs(e,t,f,d,p,x=>{x.rotate(u),x.strokeStyle=m,x.lineWidth=g,x.lineCap="round",x.beginPath(),x.moveTo(-p/2,0),x.quadraticCurveTo(0,b,p/2,0),x.stroke()})}}function Sr(e,t,a,o,s,n,i=.22,r=.05){let l=Math.min(o,s)*i,c=()=>(n()-.5)*Math.min(o,s)*r*2;e.beginPath(),e.moveTo(t+l+c(),a+c()),e.lineTo(t+o-l+c(),a+c()),e.quadraticCurveTo(t+o,a,t+o+c(),a+l),e.lineTo(t+o+c(),a+s-l),e.quadraticCurveTo(t+o,a+s,t+o-l,a+s+c()),e.lineTo(t+l,a+s+c()),e.quadraticCurveTo(t,a+s,t+c(),a+s-l),e.lineTo(t+c(),a+l),e.quadraticCurveTo(t,a,t+l,a+c()),e.closePath()}var ft=(e,t=1)=>`rgba(${e},${e},${e},${t})`,$t=(e,t=6,a=1)=>`rgba(${Math.round(e+t)},${Math.round(e)},${Math.round(e-t)},${a})`;function Bn(e,t,a,o,s,n,{tint:i="52,72,92",bg:r="#f3efe2",kind:l=0}={}){if(e.save(),e.beginPath(),e.rect(t,a,o,s),e.clip(),e.fillStyle=r,e.fillRect(t,a,o,s),l===1){e.strokeStyle="rgba(60,42,34,.85)",e.lineCap="round";let c=t+o*.02,h=a+s*.9;e.lineWidth=s*.05;let f=[];for(let d=0;d<7;d++){let p=t+o*(.12+d*.13),u=a+s*(.85-d*.1+(n()-.5)*.18);e.beginPath(),e.moveTo(c,h),e.lineTo(p,u),e.stroke(),e.lineWidth*=.86,c=p,h=u,f.push([p,u])}for(let[d,p]of f)for(let u=0;u<3;u++){let m=d+(n()-.5)*s*.5,g=p+(n()-.6)*s*.5,b=s*(.05+n()*.06);for(let x=0;x<5;x++)e.fillStyle=`rgba(${n()>.35?"176,58,62":"214,128,120"},.8)`,e.beginPath(),e.arc(m+Math.cos(x*1.257)*b,g+Math.sin(x*1.257)*b,b*.62,0,ze),e.fill();e.fillStyle="#e0a83a",e.fillRect(m-1,g-1,2,2),e.fillStyle="rgba(74,104,72,.75)",e.beginPath(),e.ellipse(m+b*2,g+b,b*1.5,b*.5,n()*3,0,ze),e.fill()}e.restore();return}for(let c=0;c<3;c++){let h=a+s*(.58+c*.13),f=s*(.42-c*.1);e.beginPath(),e.moveTo(t,a+s);let d=n()*9,p=n()*9;for(let m=0;m<=40;m++){let g=m/40;e.lineTo(t+g*o,h-f*Math.pow(Math.abs(Math.sin(g*3.4*(o/s)*.35+d)),1.6)*(.55+.45*Math.sin(g*9+p)))}e.lineTo(t+o,a+s),e.closePath();let u=e.createLinearGradient(0,h-f,0,h+s*.1);u.addColorStop(0,`rgba(${i},${.32+c*.2})`),u.addColorStop(1,`rgba(${i},0.02)`),e.fillStyle=u,e.fill(),e.strokeStyle=`rgba(${i},${.35+c*.15})`,e.lineWidth=Math.max(.7,s*.008),e.stroke()}for(let c=0;c<7;c++){e.strokeStyle=`rgba(${i},.28)`,e.lineWidth=1;let h=a+s*(.84+n()*.13),f=t+n()*o*.7;e.beginPath(),e.moveTo(f,h),e.lineTo(f+o*.2*n()+8,h),e.stroke()}for(let c=0;c<Math.max(2,o/s*1.4);c++){let h=t+o*n(),f=a+s*(.9+n()*.06),d=s*(.22+n()*.16);e.strokeStyle="rgba(38,34,32,.8)",e.lineWidth=s*.016,e.beginPath(),e.moveTo(h,f),e.quadraticCurveTo(h+d*.15,f-d*.5,h-d*.05,f-d),e.stroke();for(let p=0;p<9;p++)e.fillStyle=`rgba(40,58,54,${.3+n()*.4})`,e.beginPath(),e.ellipse(h+(n()-.5)*d*.8,f-d*(.55+n()*.55),d*.2,d*.08,0,0,ze),e.fill()}e.restore()}var dt={},G0={},A0={},wt={};dt.plaster=(e,t,a,o)=>{Xe(e,a,"#fbf8f0"),R0(e,a,o,26,.1,.32,["255,255,250","234,229,214","224,221,212","244,235,214"],.45),ys(e,a,o,150,a*.16,a*.02,["255,255,250","212,206,192"],.16,.25,1.4),e.strokeStyle="rgba(120,108,92,.22)";for(let s=0;s<5;s++){let n=o()*a,i=o()*a;e.lineWidth=.9,e.beginPath(),e.moveTo(n,i);for(let r=0;r<7;r++)n+=(o()-.5)*a*.07,i+=o()*a*.05,e.lineTo(n,i);e.stroke()}N0(e,a,o,260,2.4,["150,136,112","255,255,255"],.3)};dt.roof=(e,t,a,o)=>{let i=a/8,r=a/8;Xe(e,a,"#8d8f90"),Xe(t,a,"#555");for(let l=0;l<8;l++)for(let c=0;c<8;c++){let h=l*i,f=c*r,d=188+(o()-.5)*56,p=(o()-.25)*18,u=e.createLinearGradient(h,0,h+i*.5,0);u.addColorStop(0,$t(d*.62,p)),u.addColorStop(.42,$t(d*1.14,p)),u.addColorStop(1,$t(d*.6,p)),e.fillStyle=u,e.fillRect(h,f,i*.5+.5,r);let m=146+(o()-.5)*44;u=e.createLinearGradient(h+i*.5,0,h+i,0),u.addColorStop(0,$t(m*.5,p)),u.addColorStop(.5,$t(m,p)),u.addColorStop(1,$t(m*.5,p)),e.fillStyle=u,e.fillRect(h+i*.5,f,i*.5+.5,r);for(let[b,x]of[[0,1],[.5,-1]])e.strokeStyle="rgba(16,18,22,.62)",e.lineWidth=r*.09,e.beginPath(),e.moveTo(h+i*b,f+r*.96),e.quadraticCurveTo(h+i*(b+.25),f+r*(.96+.1*x),h+i*(b+.5),f+r*.96),e.stroke(),e.strokeStyle="rgba(255,252,240,.26)",e.lineWidth=r*.05,e.beginPath(),e.moveTo(h+i*(b+.06),f+r*.87),e.quadraticCurveTo(h+i*(b+.25),f+r*(.87+.1*x),h+i*(b+.44),f+r*.87),e.stroke();let g=t.createLinearGradient(0,f,0,f+r);g.addColorStop(0,"#4a4a4a"),g.addColorStop(.92,"#b0b0b0"),g.addColorStop(1,"#303030"),t.fillStyle=g,t.fillRect(h,f,i,r)}R0(e,a,o,9,.05,.13,["124,132,92","92,98,70","190,176,140"],.34),N0(e,a,o,420,3,["120,128,84","40,42,46","210,205,190"],.35)};function Pu(e,t,a,o,s,n,i){let r=a()*t,l=a()*t,c=t*(o+a()*(s-o)),h=(a()-.5)*8,f=(a()-.5)*8;e.strokeStyle=a()>.5?`rgba(66,44,28,${i})`:`rgba(255,244,224,${i})`,e.lineWidth=.7+a()*n;for(let d of[0,-t])e.beginPath(),e.moveTo(r,l+d),e.bezierCurveTo(r+h,l+d+c*.3,r+f,l+d+c*.6,r,l+d+c),e.stroke()}dt.plank=(e,t,a,o)=>{let n=a/6;for(let i=0;i<6;i++)e.fillStyle=$t(196+(o()-.5)*44,7),e.fillRect(i*n,0,n+1,a);for(let i=0;i<380;i++)Pu(e,a,o,.1,.5,1.7,.17);for(let i=0;i<7;i++){let r=(Math.floor(o()*6)+.3+o()*.4)*n,l=o()*a;for(let c=4;c>0;c--)e.strokeStyle="rgba(66,40,24,.35)",e.lineWidth=1.2,e.beginPath(),e.ellipse(r,l,c*2.2,c*4,0,0,ze),e.stroke()}t.drawImage(e.canvas,0,0);for(let i=0;i<6;i++)e.fillStyle="rgba(30,18,10,.72)",e.fillRect(i*n-1.6,0,3.4,a),e.fillStyle="rgba(255,240,214,.3)",e.fillRect(i*n+2,0,1.6,a),t.fillStyle="#000",t.fillRect(i*n-2,0,4,a)};dt.wood=(e,t,a,o)=>{Xe(e,a,"#cbbfae");for(let s=0;s<520;s++)Pu(e,a,o,.2,.8,2.4,.2);R0(e,a,o,10,.08,.2,["96,66,44","255,246,226"],.22)};function Bu(e,t,{gap:a=.012,base:o="#6f6a62",lo:s=176,vr:n=50,warmth:i=6,rad:r=.16,jit:l=.25}={}){return(c,h,f,d)=>{Xe(c,f,o),Xe(h,f,"#1c1c1c");let p=f/e,u=a*f;for(let m=0;m<e;m++){let g=t,b=m%2*.5+d()*.1,x=Array.from({length:g},(v,w)=>(w+b+(d()-.5)*l)/g);for(let v=0;v<g;v++){let w=x[v]*f,y=(v+1<g?x[v+1]:x[0]+1)*f,k=s+(d()-.5)*n,M=i+(d()-.5)*12,T=Math.floor(d()*1e6);for(let z of[0,-f])for(let[q,E]of[[c,0],[h,1]]){let C=Dn(T+1);if(Sr(q,w+z+u/2,m*p+u/2,y-w-u,p-u,C,r),q.fillStyle=E?ft(170+(k-s)):$t(k,M),q.fill(),E)continue;q.save(),q.clip();let R=q.createLinearGradient(0,m*p,0,(m+1)*p);R.addColorStop(0,"rgba(255,255,248,.34)"),R.addColorStop(.25,"rgba(255,255,248,0)"),R.addColorStop(.75,"rgba(20,20,26,0)"),R.addColorStop(1,"rgba(20,20,26,.3)"),q.fillStyle=R,q.fillRect(w+z,m*p,y-w,p);for(let P=0;P<7;P++){q.strokeStyle=`rgba(${C()>.5?"255,255,250":"70,66,60"},.12)`,q.lineWidth=1+C()*2;let L=m*p+C()*p,H=w+z+C()*(y-w);q.beginPath(),q.moveTo(H,L),q.lineTo(H+(C()-.3)*40,L+(C()-.5)*16),q.stroke()}q.restore()}}}N0(c,f,d,700,2.4,["60,58,54","255,255,246"],.24)}}dt.ashlar=Bu(4,3,{gap:.014,lo:186,vr:44,warmth:8});dt.brick=Bu(12,4,{gap:.008,base:"#b9b4a8",lo:142,vr:34,warmth:0,rad:.06,jit:.04});dt.flag=(e,t,a,o)=>{Xe(e,a,"#5e5b52"),Xe(t,a,"#181818");let s=[0,.19,.4,.57,.8,1];for(let n=0;n<5;n++){let i=s[n]*a,r=s[n+1]*a,l=2+(n%3?1:0)+(n===3?1:0),c=o()*.4;for(let h=0;h<l;h++){let f=(h+c)/l*a,d=a/l,p=178+(o()-.5)*52,u=(o()-.35)*14,m=Math.floor(o()*1e6);for(let g of[0,-a])for(let[b,x]of[[e,0],[t,1]]){let v=Dn(m+3);if(Sr(b,f+g+4,i+4,d-8,r-i-8,v,.12,.035),b.fillStyle=x?ft(160+(p-178)):$t(p,u),b.fill(),!x){b.save(),b.clip();for(let w=0;w<26;w++){b.strokeStyle=`rgba(${v()>.5?"255,254,244":"66,66,64"},.12)`,b.lineWidth=1+v()*4;let y=i+v()*(r-i),k=f+g+v()*d;b.beginPath(),b.moveTo(k,y),b.lineTo(k+(v()-.5)*70,y+(v()-.5)*20),b.stroke()}b.strokeStyle="rgba(255,255,246,.3)",b.lineWidth=5,Sr(b,f+g+4,i+5,d-8,r-i-8,Dn(m+3),.12,.035),b.stroke(),b.restore()}}}}R0(e,a,o,14,.04,.12,["108,124,84","70,70,66"],.26),N0(e,a,o,600,2.4,["60,58,54","255,255,246"],.28)};dt.pebble=(e,t,a,o)=>{Xe(e,a,"#8a7e6a"),Xe(t,a,"#202020");let s=[],n=0;for(;s.length<210&&n++<9e3;){let i=a*(n<2500?.036+o()*.036:.014+o()*.02),r=o()*a,l=o()*a;s.every(c=>{let h=Math.abs(c[0]-r),f=Math.abs(c[1]-l);return h=Math.min(h,a-h),f=Math.min(f,a-f),Math.hypot(h,f*1.25)>(c[2]+i)*.94})&&s.push([r,l,i])}for(let[i,r,l]of s){let c=170+(o()-.5)*80,h=(o()-.3)*24,f=(o()-.5)*.7,d=.72+o()*.2;vs(e,a,i,r,l*1.3,p=>{p.rotate(f),p.fillStyle="rgba(40,32,24,.55)",p.beginPath(),p.ellipse(0,l*.14,l*1.06,l*d*1.06,0,0,ze),p.fill();let u=p.createRadialGradient(-l*.3,-l*.35,0,0,0,l*1.15);u.addColorStop(0,$t(Math.min(250,c*1.2),h)),u.addColorStop(.65,$t(c,h)),u.addColorStop(1,$t(c*.62,h)),p.fillStyle=u,p.beginPath(),p.ellipse(0,0,l,l*d,0,0,ze),p.fill()}),vs(t,a,i,r,l*1.3,p=>{p.rotate(f);let u=p.createRadialGradient(0,0,0,0,0,l);u.addColorStop(0,"#fff"),u.addColorStop(.6,"#ccc"),u.addColorStop(1,"#333"),p.fillStyle=u,p.beginPath(),p.ellipse(0,0,l,l*d,0,0,ze),p.fill()})}N0(e,a,o,500,2.4,["60,50,40","255,250,236"],.25)};dt.bark=(e,t,a,o)=>{Xe(e,a,"#b0a595");for(let s=0;s<260;s++){let n=o()*a,i=o()*a,r=a*(.08+o()*.25),l=2+o()*7,c=o()>.5?"rgba(48,36,26,.4)":"rgba(240,230,210,.3)";vs(e,a,n,i,r,h=>{h.strokeStyle=c,h.lineWidth=l,h.lineCap="round",h.beginPath(),h.moveTo(0,-r/2),h.bezierCurveTo(8,-r/5,-8,r/5,2,r/2),h.stroke()})}R0(e,a,o,14,.05,.12,["110,126,84","220,214,196"],.35)};dt.rock=(e,t,a,o)=>{Xe(e,a,"#c0bdb6"),R0(e,a,o,36,.06,.24,["244,242,234","132,130,126","168,160,146"],.5),ys(e,a,o,130,a*.13,a*.016,["96,94,90","250,248,240"],.26,.6,.9),N0(e,a,o,900,3,["70,68,64","255,255,250"],.3),R0(e,a,o,8,.03,.08,["124,138,92","196,178,110"],.35)};dt.fabric=(e,t,a,o)=>{Xe(e,a,"#eeeae2");for(let s=0;s<a;s+=4)e.fillStyle=`rgba(90,80,70,${.025+o()*.045})`,e.fillRect(s,0,1.6,a),e.fillRect(0,s,a,1.6);R0(e,a,o,14,.1,.3,["255,255,255","190,184,176"],.25)};dt.weave=(e,t,a,o)=>{Xe(e,a,"#7a6240");let s=16,n=a/s;for(let i=0;i<s;i++)for(let r=0;r<s;r++){let l=(r+i)%2;e.fillStyle=$t(205+(o()-.5)*50,16),l?e.fillRect(r*n-n*.12,i*n+n*.14,n*1.24,n*.74):e.fillRect(r*n+n*.14,i*n-n*.12,n*.74,n*1.24),e.fillStyle="rgba(50,34,16,.25)",l?e.fillRect(r*n,i*n+n*.7,n,n*.18):e.fillRect(r*n+n*.7,i*n,n*.18,n)}};dt.floor=(e,t,a,o)=>{Xe(e,a,"#9a958a"),Xe(t,a,"#222");let s=4,n=a/s;for(let i=0;i<s;i++)for(let r=0;r<s;r++){let l=206+(o()-.5)*26,c=3+o()*6;for(let[h,f]of[[e,0],[t,1]])h.fillStyle=f?"#bbb":$t(l,c),h.fillRect(r*n+2,i*n+2,n-4,n-4)}ys(e,a,o,60,a*.2,2,["120,118,112","255,255,250"],.16,.5,2),N0(e,a,o,500,2,["90,88,84","255,255,255"],.22)};dt.carpet=(e,t,a,o)=>{Xe(e,a,"#c9c9c9");for(let n=0;n<9e3;n++)e.fillStyle=ft(o()>.5?240:120,.25),e.fillRect(o()*a,o()*a,2,3);let s=a/2;for(let n=0;n<2;n++)for(let i=0;i<2;i++)e.fillStyle=ft((i+n)%2?255:90,.12),e.fillRect(i*s,n*s,s,s)};dt.snow=(e,t,a,o)=>{Xe(e,a,"#f2f5fb"),R0(e,a,o,30,.08,.25,["255,255,255","206,218,238","222,228,242"],.5),N0(e,a,o,300,2,["255,255,255","180,196,224"],.6)};dt.soil=(e,t,a,o)=>{Xe(e,a,"#c8bba6"),R0(e,a,o,40,.04,.18,["112,92,66","236,226,206","150,132,102"],.4),N0(e,a,o,1500,4,["84,66,46","250,242,226"],.4)};dt.metal=(e,t,a,o)=>{Xe(e,a,"#d9d9d6"),R0(e,a,o,16,.08,.3,["255,255,255","160,160,158"],.3),ys(e,a,o,90,a*.12,1.4,["255,255,255","110,110,108"],.22,.1,.4),N0(e,a,o,60,4,["142,90,56","90,84,78"],.4)};dt.shingle=(e,t,a,o)=>{Xe(e,a,"#4b3c2e");let s=8,n=8,i=a/s,r=a/n;for(let l=0;l<n;l++){for(let h=-1;h<=s;h++)e.fillStyle=$t(186+(o()-.5)*60,9),Sr(e,(h+l%2*.5)*i+2,l*r+1,i-4,r-5,o,.16,.05),e.fill();let c=e.createLinearGradient(0,l*r,0,l*r+r);c.addColorStop(0,"rgba(20,12,6,.45)"),c.addColorStop(.4,"rgba(0,0,0,0)"),e.fillStyle=c,e.fillRect(0,l*r,a,r)}};var zh="#6b432a",qh="#40261a",C6="#f3e2bd";function Pn(e,t,a,o,s,n,i,{wood:r=zh,dark:l=qh,paper:c=C6,fr:h=.055}={}){let f=e.createLinearGradient(0,a,0,a+s);f.addColorStop(0,"#d9c190"),f.addColorStop(.3,c),f.addColorStop(1,"#e6cf9c"),e.fillStyle=n===3?c:f,e.fillRect(t,a,o,s);let d=Math.min(o,s)*h,p=d*.55,u=x=>t+d+x*(o-2*d),m=x=>a+d+x*(s-2*d),g=o/s,b=(x,v,w,y)=>{e.lineCap="butt",e.strokeStyle=l,e.lineWidth=p*1.5,e.beginPath(),e.moveTo(x,v+1.5),e.lineTo(w,y+1.5),e.stroke(),e.strokeStyle=r,e.lineWidth=p,e.beginPath(),e.moveTo(x,v),e.lineTo(w,y),e.stroke()};if(e.save(),e.beginPath(),e.rect(t,a,o,s),e.clip(),n===0){let v=Math.max(3,Math.round(4*s/o));for(let w=1;w<4;w++)b(u(w/4),a,u(w/4),a+s);for(let w=1;w<v;w++)b(t,m(w/v),t+o,m(w/v));for(let w=0;w<4;w++)for(let y=0;y<v;y++)if((w+y)%2){e.fillStyle=r;let k=u((w+.5)/4),M=m((y+.5)/v),T=d*.75;e.beginPath();for(let z=0;z<8;z++)e.lineTo(k+Math.cos(z*.785)*T*(z%2?.5:1.1),M+Math.sin(z*.785)*T*(z%2?.5:1.1));e.fill()}}else if(n===1){for(let x of[.16,.34])b(u(x),m(x*g),u(1-x),m(x*g)),b(u(x),m(1-x*g),u(1-x),m(1-x*g)),b(u(x),m(x*g),u(x),m(1-x*g)),b(u(1-x),m(x*g),u(1-x),m(1-x*g));b(u(.5),a,u(.5),m(.34*g)),b(u(.5),m(1-.34*g),u(.5),a+s),b(t,m(.5),u(.34),m(.5)),b(u(.66),m(.5),t+o,m(.5)),e.strokeStyle=r,e.lineWidth=p*1.2,e.beginPath(),e.arc(u(.5),m(.5),o*.11,0,ze),e.stroke();for(let x of[-1,1])for(let v of[-1,1])b(u(.5+x*.5),m(.5+v*.5),u(.5+x*.34),m(.5+v*(.5-.16*g)))}else if(n===2){let x=[];for(let v=0;v<9;v++)x.push([u((v%3+.2+i()*.6)/3),m((Math.floor(v/3)+.2+i()*.6)/3)]);for(let v=0;v<9;v++){let[w,y]=x[v];v%3<2?b(w,y,...x[v+1]):b(w,y,t+o,y+10),v<6?b(w,y,...x[v+3]):b(w,y,w+8,a+s),v%3===0&&b(w,y,t,y-8),v<3&&b(w,y,w-6,a)}}else b(u(.5),a,u(.5),a+s),b(t,m(.36),t+o,m(.36));e.restore(),e.strokeStyle=l,e.lineWidth=d*2.3,e.strokeRect(t+d*.6,a+d*.6,o-d*1.2,s-d*1.2),e.strokeStyle=r,e.lineWidth=d*1.5,e.strokeRect(t+d*.75,a+d*.75,o-d*1.5,s-d*1.5),e.strokeStyle="rgba(255,214,160,.3)",e.lineWidth=1.2,e.strokeRect(t+1.5,a+1.5,o-3,s-3)}G0.window=(e,t,a,o)=>{let s=a/2;Pn(e,0,0,s,s,0,o),Pn(e,s,0,s,s,1,o),Pn(e,0,s,s,s,2,o),Pn(e,s,s,s,s,3,o,{wood:"#7c5636",paper:"#cfe0df"})};function Er(e,t,a,o,s,n,i=zh){e.fillStyle=qh,e.fillRect(t,a,o,s),e.fillStyle=i,e.fillRect(t+3,a+3,o-6,s-6),e.fillStyle="rgba(30,14,6,.5)",e.fillRect(t+o*.1,a+s*.1,o*.8,s*.8),e.save(),e.beginPath(),e.rect(t+o*.1,a+s*.1,o*.8,s*.8),e.clip(),e.lineCap="round";for(let r=0;r<5;r++){let l=t+o*(.25+n()*.5),c=a+s*(.2+n()*.6),h=Math.min(o,s)*(.12+n()*.08);for(let f=0;f<6;f++)e.fillStyle=f%2?"#a5744a":"#8d5f3b",e.beginPath(),e.ellipse(l+Math.cos(f*1.047)*h*.7,c+Math.sin(f*1.047)*h*.7,h*.55,h*.34,f*1.047,0,ze),e.fill();e.fillStyle="#c89a62",e.beginPath(),e.arc(l,c,h*.25,0,ze),e.fill(),e.strokeStyle="#8d5f3b",e.lineWidth=2.4,e.beginPath(),e.moveTo(l,c+h),e.quadraticCurveTo(l+o*.2,c+h*1.5,t+o*n(),a+s*n()),e.stroke()}e.restore(),e.strokeStyle="rgba(240,190,130,.35)",e.lineWidth=1.2,e.strokeRect(t+o*.1,a+s*.1,o*.8,s*.8)}G0.door=(e,t,a,o)=>{let s=a/4;for(let n=0;n<2;n++){let i=n*s;e.fillStyle=qh,e.fillRect(i,0,s,a),e.fillStyle=zh,e.fillRect(i+3,0,s-6,a),Er(e,i+6,6,s-12,a*.1,o),Pn(e,i+6,a*.12,s-12,a*.5,n?1:0,o,{fr:.07}),Er(e,i+6,a*.635,s-12,a*.09,o),Er(e,i+6,a*.74,s-12,a*.245,o)}{let n=2*s;for(let i=0;i<4;i++){let r=.9+o()*.25;e.fillStyle=`rgb(${112*r},${66*r},${40*r})`,e.fillRect(n+i*s/4,0,s/4+1,a),e.fillStyle="rgba(20,8,2,.6)",e.fillRect(n+i*s/4,0,2,a)}for(let i=0;i<50;i++){e.strokeStyle="rgba(30,14,6,.25)",e.lineWidth=1;let r=n+o()*s,l=o()*a;e.beginPath(),e.moveTo(r,l),e.lineTo(r+2,l+60*o()),e.stroke()}for(let i of[.16,.5,.86]){e.fillStyle="#4b2c1a",e.fillRect(n+2,a*i,s-4,a*.035);for(let r=0;r<5;r++)e.fillStyle="#d2a552",e.beginPath(),e.arc(n+(r+.5)*s/5,a*(i+.017),3.4,0,ze),e.fill()}e.strokeStyle="#d9ae58",e.lineWidth=5,e.beginPath(),e.arc(n+s*.78,a*.58,11,0,ze),e.stroke(),e.fillStyle="#b98a3a",e.beginPath(),e.arc(n+s*.78,a*.555,8,0,ze),e.fill()}{let n=3*s;e.fillStyle="#5a3b27",e.fillRect(n,0,s,a);let i=e.createLinearGradient(n,0,n+s,a*.7);i.addColorStop(0,"#ffe9bd"),i.addColorStop(.5,"#e9c98c"),i.addColorStop(1,"#a98a62"),e.fillStyle=i,e.fillRect(n+10,12,s-20,a*.7),e.fillStyle="rgba(80,50,30,.35)";for(let r=0;r<9;r++)e.fillRect(n+14+o()*(s-40),a*(.35+o()*.3),8+o()*14,10+o()*30);e.fillStyle="rgba(255,255,255,.28)",e.beginPath(),e.moveTo(n+16,a*.4),e.lineTo(n+s*.6,14),e.lineTo(n+s*.8,14),e.lineTo(n+16,a*.55),e.fill(),e.fillStyle="#5a3b27",e.fillRect(n+s/2-3,0,6,a*.7),e.fillStyle="#d9ae58",e.fillRect(n+s*.86,a*.44,5,a*.12),Er(e,n+8,a*.74,s-16,a*.23,o)}};G0.mural=(e,t,a,o)=>{Xe(e,a,"#f4f0e4");let s="#33383e",n="#2c4a72";{e.fillStyle="#e9e5d8",e.fillRect(0,0,a,104);for(let[r,l,c]of[[0,.27,0],[.27,.12,9],[.39,.22,1],[.61,.12,9],[.73,.27,0]]){let h=r*a+4,f=l*a-8;if(c===9){e.save(),e.beginPath(),e.rect(h,10,f,84),e.clip(),e.fillStyle="#7d868c",e.fillRect(h,10,f,84),e.strokeStyle="#f4f0e4",e.lineWidth=2;for(let d=0;d<4;d++)for(let p=0;p<5;p++){let u=h+(d+p%2/2)*f/3,m=12+p*80/4;e.beginPath();for(let g=0;g<=6;g++)e.lineTo(u+Math.cos(g*1.047)*11,m+Math.sin(g*1.047)*11);e.stroke()}e.restore(),e.strokeStyle=s,e.lineWidth=3,e.strokeRect(h,10,f,84)}else Bn(e,h+5,14,f-10,76,o,{kind:c,bg:"#f7f3e6"}),e.strokeStyle=s,e.lineWidth=3.4,e.strokeRect(h+3,12,f-6,80),e.strokeStyle=n,e.lineWidth=1.6,e.strokeRect(h+9,18,f-18,68)}e.fillStyle=s,e.fillRect(0,0,a,5),e.fillRect(0,99,a,5)}{e.fillStyle="#f4f0e4",e.fillRect(0,104,a,64),e.fillStyle=n,e.fillRect(0,104,a,4),e.fillRect(0,162,a,5),e.strokeStyle=n,e.lineCap="round";let l=8,c=a/l;for(let h=0;h<l;h++){let f=h%2?-1:1,d=(h+.5)*c,p=104+64/2;e.lineWidth=5,e.beginPath();for(let u=0;u<9.4;u+=.25){let m=3+u*2;e.lineTo(d+Math.cos(u*f+(f<0?3.14:0))*m,p+Math.sin(u*f)*m*.86)}e.stroke(),e.lineWidth=3,e.beginPath(),e.moveTo(d-c*.5,p+f*16),e.quadraticCurveTo(d-c*.2,p+f*26,d+c*.1,p+f*20),e.stroke(),e.fillStyle="rgba(44,74,114,.35)",e.beginPath(),e.ellipse(d+c*.42,p-f*14,9,5,f,0,ze),e.fill()}}{e.fillStyle=n,e.fillRect(0,168,a,40),e.strokeStyle="#f0ecdf",e.lineWidth=3.4;let l=12,c=a/l;for(let h=0;h<l;h++){let f=h*c+5,d=c-10,p=175,u=201;e.beginPath(),e.moveTo(f,u),e.lineTo(f,p),e.lineTo(f+d,p),e.lineTo(f+d,u-2),e.lineTo(f+d*.35,u-2),e.lineTo(f+d*.35,p+10),e.lineTo(f+d*.68,p+10),e.stroke()}}{e.fillStyle="#8d959a",e.fillRect(0,208,a,48),e.strokeStyle="#eeeadd",e.lineWidth=2.4;for(let r=0;r<2;r++)for(let l=0;l<=9;l++)e.strokeRect((l-r%2/2)*a/8,208+r*24,a/8,24);e.fillStyle=s,e.fillRect(0,208,a,3),e.fillRect(0,253,a,3)}{e.fillStyle="#f4f0e4",e.fillRect(0,256,256,256),e.strokeStyle=n,e.lineCap="round";for(let l of[-1,1])for(let c=0;c<4;c++){e.lineWidth=7-c;let h=128+l*(30+c*23),f=416-c*3+c%2*30;e.beginPath();for(let d=0;d<7.4;d+=.25){let p=2+d*(3.6-c*.45);e.lineTo(h+l*Math.cos(d+2.6)*p,f+Math.sin(d+2.6)*p)}e.stroke()}for(let l=0;l<8;l++)e.save(),e.translate(128,372),e.rotate(l*.785),e.fillStyle=l%2?"#8b979f":"#5f7387",e.beginPath(),e.ellipse(0,-27,12,24,0,0,ze),e.fill(),e.strokeStyle=s,e.lineWidth=2,e.stroke(),e.restore();e.fillStyle="#c8402f",e.beginPath(),e.arc(128,372,11,0,ze),e.fill(),e.strokeStyle=s,e.lineWidth=2.5,e.stroke(),e.strokeStyle=n,e.lineWidth=5,e.beginPath(),e.moveTo(128,320),e.lineTo(128,288),e.stroke();for(let l of[-1,1])e.beginPath(),e.moveTo(128,314),e.quadraticCurveTo(128+l*34,300,128+l*26,332),e.stroke()}e.fillStyle="#f4f0e4",e.fillRect(256,256,256,256),Bn(e,266,264,236,116,o,{}),e.strokeStyle=s,e.lineWidth=5,e.strokeRect(264,262,240,120),e.strokeStyle=n,e.lineWidth=2,e.strokeRect(271,269,226,106),[320,446].forEach((i,r)=>{e.save(),e.beginPath(),e.arc(i,446,54,0,ze),e.clip(),Bn(e,i-56,390,112,112,o,{kind:r}),e.restore(),e.strokeStyle=s,e.lineWidth=6,e.beginPath(),e.arc(i,446,55,0,ze),e.stroke()})};G0.marble=(e,t,a,o)=>{Xe(e,a,"#eceae2");for(let s=0;s<9;s++){let n=a*(.2+s*.08),i=o()*9;e.beginPath(),e.moveTo(0,a);for(let c=0;c<=60;c++){let h=c/60;e.lineTo(h*a,n+a*.12*Math.sin(h*5+i)*Math.sin(h*2.2+i*2)+a*.018*Math.sin(h*27+i)-a*.1*Math.exp(-Math.pow((h-.3-s*.05)*5,2)))}e.lineTo(a,a);let r=e.createLinearGradient(0,n-a*.12,0,n+a*.16),l=["74,86,96","110,118,112","92,84,74"][s%3];r.addColorStop(0,`rgba(${l},${.34+o()*.2})`),r.addColorStop(1,`rgba(${l},0)`),e.fillStyle=r,e.fill()}ys(e,a,o,80,a*.2,5,["255,255,252","120,128,130"],.2,.1,.8)};function Cu(e,t,a,o,s,n,i){e.save(),e.translate(t,a);let r=["#eed9a0","#f0c9b4","#e9dfc6","#dfe0c0"][i%4],l=["#1c1a1a","#1c1a1a","#8c2f22","#1f3a5f"][i%4];e.fillStyle=r,e.fillRect(2,2,o-4,s-4);for(let f=0;f<40;f++)e.fillStyle=`rgba(120,80,40,${n()*.12})`,e.fillRect(n()*o,n()*s,12*n(),1.5);e.strokeStyle=e.fillStyle=l,e.lineWidth=o*.035,e.strokeRect(o*.08,s*.05,o*.84,s*.9),e.lineWidth=o*.015,e.strokeRect(o*.13,s*.085,o*.74,s*.83),e.fillRect(o*.36,s*.11,o*.28,s*.12),e.fillStyle=r;for(let f=0;f<3;f++)e.fillRect(o*.4,s*(.13+f*.03),o*.2,s*.012);e.fillStyle=l,e.lineCap="round",e.lineWidth=o*.045;let c=f=>f*o,h=f=>f*s;if(i%3===0){e.beginPath(),e.moveTo(c(.26),h(.6)),e.quadraticCurveTo(c(.5),h(.48),c(.68),h(.55)),e.lineTo(c(.78),h(.36)),e.lineTo(c(.86),h(.41)),e.lineTo(c(.76),h(.62)),e.quadraticCurveTo(c(.5),h(.7),c(.28),h(.67)),e.fill();for(let[f,d]of[[.3,.2],[.38,.4],[.68,.62],[.74,.84]])e.beginPath(),e.moveTo(c(f),h(.64)),e.lineTo(c((f+d)/2+.03),h(.74)),e.lineTo(c(d),h(.84)),e.stroke();e.beginPath(),e.moveTo(c(.27),h(.6)),e.quadraticCurveTo(c(.14),h(.5),c(.17),h(.7)),e.stroke(),e.lineWidth=o*.014;for(let f=0;f<6;f++)e.beginPath(),e.moveTo(c(.16+f*.03),h(.3+f*.03)),e.quadraticCurveTo(c(.4),h(.26+f*.035),c(.6),h(.34+f*.02)),e.stroke()}else if(i%3===1){e.beginPath(),e.arc(c(.5),h(.36),o*.11,0,ze),e.fill(),e.beginPath(),e.moveTo(c(.38),h(.47)),e.lineTo(c(.62),h(.47)),e.lineTo(c(.76),h(.86)),e.lineTo(c(.24),h(.86)),e.closePath(),e.fill(),e.strokeStyle=r,e.lineWidth=o*.02;for(let f=0;f<5;f++)e.beginPath(),e.moveTo(c(.5),h(.5)),e.lineTo(c(.3+f*.1),h(.84)),e.stroke();e.fillStyle=r,e.beginPath(),e.arc(c(.5),h(.37),o*.065,0,ze),e.fill(),e.fillStyle=l,e.fillRect(c(.46),h(.36),2,2),e.fillRect(c(.52),h(.36),2,2),e.strokeStyle=l;for(let f=0;f<9;f++){let d=f/9*3.14+3.14;e.beginPath(),e.moveTo(c(.5)+Math.cos(d)*o*.16,h(.36)+Math.sin(d)*o*.16),e.lineTo(c(.5)+Math.cos(d)*o*.24,h(.36)+Math.sin(d)*o*.24),e.stroke()}}else{for(let f=0;f<4;f++){e.lineWidth=o*.03;for(let d=0;d<3;d++)e.beginPath(),e.arc(c(.28+d*.22+f%2*.05),h(.55+f*.09),o*.09,3.14,ze),e.stroke()}e.beginPath(),e.moveTo(c(.22),h(.32)),e.quadraticCurveTo(c(.42),h(.28),c(.5),h(.42)),e.quadraticCurveTo(c(.58),h(.28),c(.8),h(.3)),e.quadraticCurveTo(c(.62),h(.38),c(.5),h(.47)),e.quadraticCurveTo(c(.4),h(.38),c(.22),h(.32)),e.fill()}e.restore()}G0.papers=(e,t,a,o)=>{Xe(e,a,"#d9c8a4");for(let n=0;n<8;n++)Cu(e,n*64,0,64,112,o,n),Cu(e,n*64,112,64,112,o,n+3);let s=128;for(let n=0;n<8;n++){let i=n%4*s,r=224+Math.floor(n/4)*88,l=s,c=88;if(e.fillStyle=["#efe6cf","#e2caa0","#f4efe2","#d7dfe2","#e9d8b8","#f2e4d6","#cfd9c6","#ece4d4"][n],e.fillRect(i+1,r+1,l-2,c-2),n%3===0)for(let h=0;h<11;h++){e.fillStyle=h%2?"#c8402f":"#2c4a72";for(let f of[r+1,r+c-7])e.beginPath(),e.moveTo(i+5+h*11,f),e.lineTo(i+h*11+12,f),e.lineTo(i+h*11+8,f+6),e.lineTo(i+h*11+1,f+6),e.fill()}else e.strokeStyle="rgba(90,60,30,.35)",e.lineWidth=1.5,e.beginPath(),e.moveTo(i+3,r+3),e.lineTo(i+l/2,r+c*.5),e.lineTo(i+l-3,r+3),e.stroke();e.fillStyle=["#c8402f","#1f3a5f","#5d7a52","#e0a83a"][n%4],e.fillRect(i+l-34,r+13,22,26),e.fillStyle="rgba(255,255,255,.55)",e.fillRect(i+l-30,r+18,14,15),e.strokeStyle="rgba(40,30,30,.55)",e.lineWidth=1.8,e.beginPath(),e.arc(i+l-44,r+32,14,0,ze),e.stroke();for(let h=0;h<3;h++){e.strokeStyle="rgba(40,40,50,.6)",e.beginPath();let f=i+14,d=i+64+o()*20;for(e.moveTo(f,r+46+h*11);f<d;)f+=4,e.lineTo(f,r+46+h*11+(o()-.5)*5);e.stroke()}}for(let n=0;n<4;n++){let i=n*s,r=400,l=112;if(n<2)Bn(e,i+6,r+6,s-12,l-12,o,{tint:n?"40,104,140":"92,74,120",bg:n?"#cfe6ea":"#f4d9b6"});else{e.fillStyle=n===2?"#c8402f":"#f0dfb0",e.fillRect(i+4,r+4,s-8,l-8),e.fillStyle=n===2?"#f0dfb0":"#1f3a5f",e.beginPath(),e.arc(i+64,r+50,26,0,ze),e.fill();for(let c=0;c<4;c++)e.fillRect(i+20,r+84+c*6,60+o()*28,3)}e.strokeStyle="rgba(255,252,240,.9)",e.lineWidth=5,e.strokeRect(i+4,r+4,s-8,l-8)}};G0.screens=(e,t,a,o)=>{let s=a/2,n=(r,l)=>{e.fillStyle=l,e.fillRect(r%2*s,Math.floor(r/2)*s,s,s)};n(0,"#141a26");let i=["#7fd1c7","#e0a83a","#c792ea","#8fa8c8","#f07178"];for(let r=0;r<22;r++){let l=14+Math.floor(o()*4)*12,c=14+r*11;e.fillStyle="#3c465c",e.fillRect(4,c,6,4);for(let h=0,f=1+o()*4;h<f;h++){let d=10+o()*44;if(l+d>s-10)break;e.fillStyle=i[Math.floor(o()*5)],e.fillRect(l,c,d,5),l+=d+7}}n(1,"#0f2033"),e.strokeStyle="#36c2d6",e.lineWidth=4,e.beginPath();for(let r=0;r<=20;r++)e.lineTo(s+16+r*11,110-r*3.2+Math.sin(r*1.3)*14);e.stroke();for(let r=0;r<12;r++){let l=14+o()*62;e.fillStyle=r%4===2?"#e8603f":"#3f7fd0",e.fillRect(s+16+r*19,236-l,12,l)}e.fillStyle="#ffd36b",e.fillRect(s+16,14,70,14),e.fillStyle="#7fe0a0",e.fillRect(s+170,14,60,28),n(2,"#e9edf1");for(let r=0;r<9;r++){let l=r%4===3,c=60+o()*110,h=s+12+r*27,f=l?s-34-c:36;e.fillStyle=l?"#95dd6c":"#fff",e.fillRect(f,h,c,19),e.fillStyle="rgba(40,50,60,.65)",e.fillRect(f+8,h+8,c-20,4),e.fillStyle=["#e0805a","#6f8fd0","#d0a040","#57a08a"][r%4],e.fillRect(l?s-28:10,h,19,19)}n(3,"#dfe6dc"),e.save(),e.beginPath(),e.rect(s,s,s,s),e.clip(),e.translate(s,s),e.strokeStyle="#fff",e.lineWidth=9;for(let r=0;r<6;r++)e.beginPath(),e.moveTo(0,r*48+10),e.lineTo(s,r*48+24*(o()-.3)),e.stroke(),e.beginPath(),e.moveTo(r*48+12,0),e.lineTo(r*48+30*(o()-.3),s),e.stroke();e.strokeStyle="#2f7df0",e.lineWidth=8,e.beginPath(),e.moveTo(28,220),e.lineTo(66,150),e.lineTo(150,142),e.lineTo(168,70),e.lineTo(226,40),e.stroke(),e.fillStyle="#e8432f",e.beginPath(),e.arc(226,38,11,0,ze),e.fill(),e.restore()};G0.goods=(e,t,a,o)=>{e.fillStyle="#c79a66",e.fillRect(0,0,256,256),ys(e,256,o,60,60,2,["150,108,64","226,186,134"],.3,0,.1),e.fillStyle="rgba(232,212,170,.85)",e.fillRect(0,112,256,30),e.fillStyle="#f5f2e8",e.fillRect(142,160,96,76),e.fillStyle="#222";for(let r=0;r<26;r++)e.fillRect(150+r*3,168,1+o()*2,22);for(let r=0;r<4;r++)e.fillRect(150,198+r*8,40+o()*36,3);e.strokeStyle="rgba(90,56,24,.6)",e.lineWidth=5,e.strokeRect(0,0,256,256);for(let r=0;r<6;r++)e.fillStyle=$t(150+o()*40,26),e.fillRect(256,r*43,256,41),e.fillStyle="rgba(40,22,10,.7)",e.fillRect(256,r*43+40,256,3);e.fillStyle="rgba(96,60,32,.9)";for(let r of[0,222])e.fillRect(256+r,0,34,256);let n=["#c8402f","#f3ecdc","#1f3a5f","#f3ecdc"];for(let r=0;r<16;r++)e.fillStyle=n[r%4],e.fillRect(r*16,256,16,256);let i=["#e2607a","#e0a83a","#6fae8a","#f3ecdc","#c8402f"];e.fillStyle="#23344f",e.fillRect(256,256,256,256);for(let r=0;r<4;r++)for(let l=0;l<4;l++){let c=288+l*64,h=288+r*64;for(let f=0;f<8;f++)e.fillStyle=i[(l+r+f%2)%5],e.beginPath(),e.ellipse(c+Math.cos(f*.785)*14,h+Math.sin(f*.785)*14,8,5,f*.785,0,ze),e.fill();e.fillStyle="#e0a83a",e.beginPath(),e.arc(c,h,6,0,ze),e.fill()}for(let r=0;r<32;r++){e.fillStyle=i[r%5];for(let l of[258,256*2-10])e.beginPath(),e.moveTo(256+r*8,l),e.lineTo(256+r*8+4,l+8),e.lineTo(256+r*8+8,l),e.fill()}};function Th(e,t,a){let o=Dn(77),s=a*.36,n=e.createLinearGradient(0,0,0,s);n.addColorStop(0,"#0c1430"),n.addColorStop(.7,"#2a3560"),n.addColorStop(1,"#6d5a70"),e.fillStyle=n,e.fillRect(-4,-4,t+8,s+4);for(let i=0;i<40;i++)e.fillStyle=`rgba(150,140,170,${.05+o()*.07})`,e.beginPath(),e.ellipse(o()*t,s*(.3+o()*.55),50+o()*90,5+o()*9,0,0,ze),e.fill();e.fillStyle="#131a34",e.beginPath(),e.moveTo(0,s);for(let i=0;i<=40;i++)e.lineTo(i/40*t,s-7-13*Math.abs(Math.sin(i*.31+1))*(.6+.4*Math.sin(i*.9)));e.lineTo(t,s),e.fill();for(let i=0;i<90;i++)e.fillStyle=`rgba(255,214,150,${.3+o()*.5})`,e.fillRect(o()*t,s-3-o()*5,2,1.6);n=e.createLinearGradient(0,s,0,a*.62),n.addColorStop(0,"#2c3a62"),n.addColorStop(.25,"#141f40"),n.addColorStop(1,"#0c142c"),e.fillStyle=n,e.fillRect(-4,s,t+8,a-s+4);for(let i=0;i<260;i++)e.fillStyle=`rgba(${o()>.5?"255,208,140":"150,176,220"},${.06+o()*.16})`,e.fillRect(o()*t,s+5+o()*a*.2,8+o()*22,1.3);{let i=r=>s+24-13*Math.sin(r/t*2.6+.35);e.strokeStyle="#8b90ab",e.lineWidth=3,e.beginPath();for(let r=0;r<=t;r+=8)e.lineTo(r,i(r));e.stroke();for(let r=0;r<t;r+=24)e.fillStyle="#39415f",e.fillRect(r,i(r),2.4,13);for(let r of[t*.4,t*.53]){let l=i(r);e.strokeStyle="#c9cbe0",e.lineWidth=3.4,e.beginPath(),e.moveTo(r,l+4),e.lineTo(r+5,l-46),e.stroke(),e.lineWidth=.9,e.strokeStyle="rgba(214,220,255,.6)";for(let c=1;c<9;c++)for(let h of[-1,1])e.beginPath(),e.moveTo(r+5,l-46+c*2),e.lineTo(r+h*c*7.5,i(r+h*c*7.5)),e.stroke();e.fillStyle="#ff5544",e.fillRect(r+3,l-50,4,4)}for(let r=3;r<t;r+=9.5)e.fillStyle="#ffdf9a",e.fillRect(r,i(r)-4,3,3),e.fillStyle="rgba(255,214,130,.24)",e.fillRect(r,i(r)+9,3,15)}for(let i=0;i<3;i++)for(let r=-14+i*9;r<t+20;){let l=30+o()*38+i*8,c=Math.abs((r+l/2)/t-.5),h=a*([.4,.32,.24][i]+o()*.2+(c>.27?.17:-.05)-i*.02),f=a-h;n=e.createLinearGradient(r,0,r+l,0),n.addColorStop(0,["#1d2a4c","#172140","#0e1529"][i]),n.addColorStop(.7,["#2f4270","#24335c","#18213d"][i]),n.addColorStop(1,"#0b1122"),e.fillStyle=n;let d=Math.floor(o()*3);e.beginPath(),e.moveTo(r,a),e.lineTo(r,f+(d===1?16:0)),d===2?e.quadraticCurveTo(r+l/2,f-18,r+l-3,f):e.lineTo(r+l-3,f),e.lineTo(r+l-3,a),e.fill();let p=.26+o()*.3,u=o();for(let m=f+18;m<a-4;m+=7){if(o()<.12){e.fillStyle="rgba(190,220,255,.8)",e.fillRect(r+4,m,l-11,3);continue}for(let g=r+4;g<r+l-8;g+=6)o()<p&&(e.fillStyle=o()>.55?"#ffd993":u>.5?"#bfe0ff":"#f2b768",e.globalAlpha=.35+o()*.65,e.fillRect(g,m,4,3.6),e.globalAlpha=1)}o()>.55&&(e.fillStyle=["#4fd6e8","#ff6fa0","#8f8bff","#ffb84a"][Math.floor(o()*4)],e.fillRect(r+l-6,f+10,2.4,h*.7)),o()>.6&&(e.fillStyle="#ff4433",e.fillRect(r+l/2,f-14,3,4)),r+=l*(.86+o()*.4)}}function ga(e,t="#f00"){e.strokeStyle=e.fillStyle=t,e.lineCap="round",e.lineJoin="round"}function Da(e,t,a,o,s,n,i){let r=Math.hypot(o-t,s-a)||1,l=-(s-a)/r,c=(o-t)/r,h=(t+o)/2+l*(i()-.5)*n*2,f=(a+s)/2+c*(i()-.5)*n*2;e.beginPath(),e.moveTo(t,a),e.quadraticCurveTo(h+l*n,f+c*n,o,s),e.quadraticCurveTo(h-l*n,f-c*n,t,a),e.fill()}function Rr(e,t){e.save(),e.globalCompositeOperation="lighter",e.fillStyle="#0000b0",t(),e.restore(),ga(e)}function ws(e,t,a){Xe(e,t,"#00d000");for(let o=0;o<800;o++)e.fillStyle=a()>.5?"rgba(0,250,0,.35)":"rgba(0,120,0,.3)",e.fillRect(a()*t,a()*t,24*a()+2,1.5)}function Eh(e,t,a,o,s,n,i){for(let[r,l,c,h]of[[t,a,t+o,a],[t+o,a,t+o,a+s],[t+o,a+s,t,a+s],[t,a+s,t,a]])for(let f=0;f<3;f++){let d=()=>(i()-.5)*n*.7;e.lineWidth=n*(.6+i()*.4),e.beginPath(),e.moveTo(r+d(),l+d()),e.lineTo((r+c)/2+d(),(l+h)/2+d()),e.lineTo(c+d(),h+d()),e.stroke()}}A0.pface=(e,t,a,o)=>{ws(e,a,o),ga(e),Eh(e,a*.02,a*.02,a*.96,a*.96,a*.035,o);for(let s=0;s<26;s++){let n=s/26;Da(e,a*(.96-n*.36),a*.97,a*.97,a*(.97-n*.6),a*.007,o)}for(let s=0;s<14;s++)Da(e,a*(.05+o()*.5),a*(.1+o()*.8),a*(.1+o()*.5),a*(.1+o()*.8),a*.002,o)};A0.pwall=(e,t,a,o)=>{A0.pface(e,t,a,o),ga(e);for(let s of[a*.1,a*.68]){let n=a*.26,i=a*.22,r=a*.26;Rr(e,()=>e.fillRect(s,n,i,r)),Eh(e,s,n,i,r,a*.016,o);for(let l=1;l<4;l++)Da(e,s+i*l/4,n,s+i*l/4,n+r,a*.006,o),Da(e,s,n+r*l/4,s+i,n+r*l/4,a*.006,o)}e.fillRect(a*.39,a*.4,a*.22,a*.6),e.fillStyle="#00d000";for(let s=0;s<5;s++)e.fillRect(a*(.42+s*.035),a*.44,a*.008,a*.54);ga(e);for(let s=0;s<9;s++)Da(e,a*.04,a*(.1+s*.012),a*.96,a*(.1+s*.012+o()*.01),a*.0035,o)};A0.proof=(e,t,a,o)=>{ws(e,a,o),ga(e);let s=7;for(let n=0;n<=s;n++)e.lineWidth=a*.02,e.beginPath(),e.moveTo(n*a/s,0),e.lineTo(n*a/s+(o()-.5)*6,a),e.stroke();for(let n=0;n<s;n++)for(let i=0;i<8;i++)e.lineWidth=a*.011,e.beginPath(),e.arc((n+.5)*a/s,i*a/8,a*.06,.2,2.94),e.stroke(),o()<.3&&Rr(e,()=>e.fillRect(n*a/s,i*a/8,a/s,a/8));Eh(e,6,6,a-12,a-12,a*.03,o)};A0.pwave=(e,t,a,o)=>{ws(e,a,o);let s=6,n=a/s;for(let i=0;i<12;i++)for(let r=-1;r<=s;r++){let l=(r+(i%2?.5:0)+.5)*n,c=i*n*.52+n*.4;e.fillStyle="#00cc00",e.beginPath(),e.arc(l,c,n*.56,0,ze),e.fill(),ga(e);for(let[h,f]of[[.54,.022],[.4,.014],[.27,.011],[.14,.01]])e.lineWidth=a*f,e.beginPath(),e.arc(l,c,n*h,3.1+o()*.1,6.32),e.stroke();((r+s)%s*7+i*3)%4===0&&Rr(e,()=>{e.beginPath(),e.arc(l,c,n*.4,3.14,ze),e.fill()})}};A0.pwood=(e,t,a,o)=>{ws(e,a,o),ga(e);for(let s=0;s<90;s++){let n=o()*a,i=o()*a,r=a*(.1+o()*.3),l=a*(.002+o()*.006),c=(o()-.5)*12;Da(e,i,n,i+r,n+c,l,o),i+r>a&&Da(e,i-a,n,i+r-a,n+c,l,o)}};A0.pplain=(e,t,a,o)=>{ws(e,a,o),ga(e);for(let s=0;s<9;s++)Da(e,o()*a,o()*a,o()*a,o()*a,a*.0012,o)};A0.pleaf=(e,t,a,o)=>{ws(e,a,o);for(let s=0;s<90;s++){let n=o()*a,i=o()*a,r=a*(.03+o()*.03),l=o()*ze,c=o()<.35;vs(e,a,n,i,r*2,h=>{h.rotate(l),c&&Rr(h,()=>{h.beginPath(),h.ellipse(0,0,r,r*.5,0,0,ze),h.fill()}),ga(h),h.lineWidth=a*.006,h.beginPath(),h.moveTo(-r,0),h.quadraticCurveTo(0,-r*.9,r,0),h.quadraticCurveTo(0,r*.9,-r,0),h.stroke(),h.lineWidth=a*.0035,h.beginPath(),h.moveTo(-r,0),h.lineTo(r,0),h.stroke()})}};function Hn(e,t,a,o,s,n,i,r=!0){e.save(),e.translate(t,a),e.rotate(n),e.fillStyle=ft(Math.min(255,i)),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(o*.45,-s,o,0),e.quadraticCurveTo(o*.45,s,0,0),e.fill(),e.fillStyle=ft(Math.min(255,i*1.14),.55),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(o*.45,-s,o,0),e.closePath(),e.fill(),r&&(e.strokeStyle=ft(i*.7,.6),e.lineWidth=Math.max(1,s*.1),e.beginPath(),e.moveTo(0,0),e.lineTo(o*.92,0),e.stroke()),e.restore()}var Sh=(e,t,a,o,s)=>(n,i,r,l)=>{n.strokeStyle="#8a7a66",n.lineWidth=r*.012;for(let c=0;c<5;c++){let h=l()*ze;n.beginPath(),n.moveTo(r/2,r/2),n.lineTo(r/2+Math.cos(h)*r*.3,r/2+Math.sin(h)*r*.3),n.stroke()}for(let c=0;c<e;c++){let h=c/e,f=c*2.4+l(),d=Math.sqrt(1-h)*(.72+l()*.36)*s*r,p=r*(t+l()*(a-t));Hn(n,r/2+Math.cos(f)*(d-p*.45),r/2+Math.sin(f)*(d-p*.45),p,p*o,f+(l()-.5)*3.6,112+h*112+l()*30)}};wt.leaf=Sh(150,.085,.13,.4,.42);wt.leafS=Sh(230,.055,.085,.46,.44);wt.maple=Sh(48,.12,.17,.72,.42);wt.needle=(e,t,a,o)=>{for(let s=0;s<7;s++){let n=-1.57+(s-3)*.42,i=a*(.42+o()*.06),r=a/2+Math.cos(n)*i,l=a*.9+Math.sin(n)*i*1.7;e.strokeStyle="#7b6a55",e.lineWidth=a*.012,e.beginPath(),e.moveTo(a/2,a*.92),e.lineTo(r,l),e.stroke();for(let c=0;c<26;c++){let h=.12+c/26*.9,f=a/2+(r-a/2)*h,d=a*.92+(l-a*.92)*h;for(let p of[-1,1]){let u=n+p*(.75-h*.2),m=a*.1*(1.1-h*.5);e.strokeStyle=ft(140+o()*105),e.lineWidth=a*.0095,e.beginPath(),e.moveTo(f,d),e.lineTo(f+Math.cos(u)*m,d+Math.sin(u)*m),e.stroke()}}}};wt.fir=(e,t,a,o)=>{e.strokeStyle="#6f5f4c",e.lineWidth=a*.018,e.beginPath(),e.moveTo(a*.02,a*.5),e.lineTo(a*.96,a*.5),e.stroke(),e.lineCap="round";for(let s=0;s<17;s++){let n=s/17,i=a*(.03+n*.9),r=a*(.32+o()*.1)*Math.pow(1-n,.75)+a*.05;for(let l of[-1,1]){let c=i+r*.62,h=a*.5+l*r;e.strokeStyle=ft(120+o()*50),e.lineWidth=a*.024,e.beginPath(),e.moveTo(i,a*.5),e.lineTo(c,h),e.stroke(),e.strokeStyle=ft(175+o()*70),e.lineWidth=a*.012,e.beginPath(),e.moveTo(i,a*.5-2),e.lineTo(c,h-3),e.stroke()}}};wt.willow=(e,t,a,o)=>{for(let s=0;s<11;s++){let n=a*(.07+s*.086),i=a*(.7+o()*.28),r=(o()-.5)*.08;e.strokeStyle="#a9a878",e.lineWidth=a*.006,e.beginPath(),e.moveTo(n,0),e.lineTo(n+r*i,i),e.stroke();for(let l=a*.02;l<i-a*.04;l+=a*.026)Hn(e,n+r*l,l,a*(.07+o()*.03),a*.013,1.57+(o()-.5)*1.3,150+o()*100,!1)}};wt.bamboo=(e,t,a,o)=>{for(let s=0;s<9;s++){let n=a*(.36+o()*.28),i=a*(.12+o()*.42);for(let r=0;r<5;r++)Hn(e,n,i,a*(.24+o()*.1),a*.028,.5+r*.52+o()*.3,140+o()*110,!0)}};wt.blossom=(e,t,a,o)=>{e.strokeStyle="#6d5648",e.lineWidth=a*.012;for(let s=0;s<4;s++){let n=o()*ze;e.beginPath(),e.moveTo(a/2,a/2),e.lineTo(a/2+Math.cos(n)*a*.36,a/2+Math.sin(n)*a*.36),e.stroke()}for(let s=0;s<96;s++){let n=s/96,i=s*2.4+o(),r=Math.sqrt(1-n)*a*(.22+.13*Math.sin(i*3+1)+o()*.12),l=a/2+Math.cos(i)*r,c=a/2+Math.sin(i)*r,h=a*(.024+o()*.013),f=158+n*80+o()*17;for(let d=0;d<5;d++)e.fillStyle=ft(Math.min(255,f-d%2*14)),e.beginPath(),e.arc(l+Math.cos(d*1.257+i)*h*.75,c+Math.sin(d*1.257+i)*h*.75,h*.68,0,ze),e.fill();e.fillStyle="rgba(214,120,110,.9)",e.beginPath(),e.arc(l,c,h*.26,0,ze),e.fill()}};wt.bougain=(e,t,a,o)=>{for(let s=0;s<40;s++){let n=s/40,i=s*2.4+o(),r=Math.sqrt(1-n)*a*(.26+o()*.18),l=a/2+Math.cos(i)*r,c=a/2+Math.sin(i)*r,h=a*(.055+o()*.02),f=o()*ze,d=168+n*80;for(let p=0;p<3;p++)e.save(),e.translate(l,c),e.rotate(f+p*2.094),e.fillStyle=ft(Math.min(255,d-p*13)),e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(-h*.75,-h*.4,-h*.4,-h*1.05,0,-h*1.2),e.bezierCurveTo(h*.4,-h*1.05,h*.75,-h*.4,0,0),e.fill(),e.strokeStyle="rgba(120,120,120,.35)",e.lineWidth=1.2,e.beginPath(),e.moveTo(0,0),e.lineTo(0,-h),e.stroke(),e.restore();e.fillStyle="#fff6c8",e.beginPath(),e.arc(l,c,h*.14,0,ze),e.fill()}};wt.grass=(e,t,a,o)=>{for(let s=0;s<46;s++){let n=a*(.2+o()*.6),i=a*(.4+o()*.55),r=(o()-.5)*a*.34,l=a*.013,c=140+o()*100,h=e.createLinearGradient(0,a,0,a-i);h.addColorStop(0,ft(c*.55)),h.addColorStop(1,ft(Math.min(255,c*1.1))),e.fillStyle=h,e.beginPath(),e.moveTo(n-l,a),e.quadraticCurveTo(n,a-i*.6,n+r,a-i),e.quadraticCurveTo(n+l*1.5,a-i*.5,n+l,a),e.fill()}};wt.reed=(e,t,a,o)=>{for(let s=0;s<9;s++){let n=a*(.14+s*.085),i=a*(.7+o()*.25),r=a*(.02+o()*.07);e.strokeStyle="#a7b07a",e.lineWidth=a*.009,e.beginPath(),e.moveTo(n,a),e.quadraticCurveTo(n,a-i*.6,n+r,a-i),e.stroke();for(let l=0;l<3;l++)Hn(e,n,a-i*(.2+l*.18),a*.2,a*.014,-1.57+(o()-.5)*1.6,170,!1);for(let l=0;l<34;l++){let c=l/34;e.strokeStyle=`rgba(${235+o()*20},${215+o()*25},${175+o()*30},.95)`,e.lineWidth=a*.006;let h=n+r*(1-c*.2),f=a-i+c*a*.17;e.beginPath(),e.moveTo(h,f),e.lineTo(h+a*(.01+o()*.035),f+a*.03),e.stroke()}}};wt.flowers=(e,t,a,o)=>{let s=a/2,n=(i,r,l)=>{e.strokeStyle="#7c9a58",e.lineWidth=a*.007,e.beginPath(),e.moveTo(i,r),e.quadraticCurveTo(i+(o()-.5)*20,(r+l)/2,i,l),e.stroke()};for(let i=0;i<7;i++){let r=s*(.14+i%4*.24+o()*.05),l=s*(.2+o()*.32),c=s*.105;n(r,s,l);for(let h=0;h<8;h++)e.save(),e.translate(r,l),e.rotate(h*.785),e.fillStyle=ft(h%2?255:226),e.beginPath(),e.ellipse(0,-c*.62,c*.34,c*.56,0,0,ze),e.fill(),e.restore();e.fillStyle="#f2b836",e.beginPath(),e.arc(r,l,c*.26,0,ze),e.fill()}for(let i=0;i<9;i++){let r=s+s*(.1+i*.1),l=s*(.12+o()*.25);n(r,s,l);for(let c=0;c<16;c++){let h=o()*ze,f=s*.07*Math.sqrt(o()),d=r+Math.cos(h)*f,p=l+Math.sin(h)*f*1.3+s*.03;e.fillStyle=ft(216+o()*39);for(let[u,m]of[[-1,0],[1,0],[0,-1],[0,1]])e.beginPath(),e.arc(d+u*3.4,p+m*3.4,3.5,0,ze),e.fill()}}for(let i=0;i<26;i++){let r=s*(.06+o()*.88),l=s+s*(.15+o()*.6);n(r,a,l),e.fillStyle=ft(236+o()*19);for(let c=0;c<5;c++)e.beginPath(),e.arc(r+Math.cos(c*1.257)*5.4,l+Math.sin(c*1.257)*5.4,4.8,0,ze),e.fill();e.fillStyle="#f2c84e",e.beginPath(),e.arc(r,l,3,0,ze),e.fill()}e.save(),e.beginPath(),e.rect(s+2,s+2,s-4,s-2),e.clip();for(let i=0;i<34;i++)Hn(e,s+s*(.5+(o()-.5)*.3),a-3,s*(.45+o()*.42),s*.045,-1.57+(o()-.5)*2.6,120+o()*120);e.restore()};wt.fan=(e,t,a,o)=>{for(let s=0;s<22;s++){let n=s*2.4,i=s/22,r=Math.sqrt(1-i)*a*.33,l=a*.11,c=130+i*110;e.save(),e.translate(a/2+Math.cos(n)*r,a/2+Math.sin(n)*r),e.rotate(n+1.57),e.fillStyle=ft(Math.min(250,c)),e.beginPath(),e.moveTo(0,l*.45),e.bezierCurveTo(-l*1.2,l*.9,-l,-l*.6,0,-l*1.25),e.bezierCurveTo(l,-l*.6,l*1.2,l*.9,0,l*.45),e.fill(),e.strokeStyle=ft(c*.72,.7),e.lineWidth=2.6,e.beginPath(),e.moveTo(0,l*.4),e.lineTo(0,-l),e.stroke(),e.restore()}};wt.net=(e,t,a)=>{e.strokeStyle="#d8d2c0",e.lineWidth=a*.012;let o=12,s=a/o;for(let n=-o;n<o*2;n++)e.beginPath(),e.moveTo(n*s,0),e.lineTo(n*s+a,a),e.stroke(),e.beginPath(),e.moveTo(n*s,a),e.lineTo(n*s+a,0),e.stroke()};wt.huachuang=(e,t,a)=>{let o=a/2;for(let s=0;s<4;s++){e.save(),e.translate(s%2*o,Math.floor(s/2)*o),e.beginPath(),e.rect(0,0,o,o),e.clip(),e.lineWidth=o*.05,e.strokeStyle="#cfcabd",e.strokeRect(o*.03,o*.03,o*.94,o*.94);let n=o/2,i=o/2;if(s===0)for(let r=0;r<3;r++)for(let l=0;l<3;l++)e.beginPath(),e.arc((r+.5)*o/3,(l+.5)*o/3,o*.17,0,ze),e.stroke();if(s===1){e.beginPath(),e.arc(n,i,o*.45,0,ze),e.stroke();for(let r=0;r<8;r++)e.save(),e.translate(n,i),e.rotate(r*.785),e.beginPath(),e.ellipse(0,-o*.24,o*.09,o*.22,0,0,ze),e.stroke(),e.restore()}if(s===2){for(let r=1;r<4;r++){let l=r*o/8;e.strokeRect(l,l,o-2*l,o-2*l)}e.beginPath(),e.moveTo(n,0),e.lineTo(n,o),e.moveTo(0,i),e.lineTo(o,i),e.stroke()}if(s===3)for(let r=-2;r<5;r++)e.beginPath(),e.moveTo(r*o/3,0),e.lineTo(r*o/3+o,o),e.moveTo(r*o/3+o/3,0),e.lineTo(r*o/3-2*o/3,o),e.stroke();e.restore()}};wt.weed=(e,t,a,o)=>{for(let s=0;s<13;s++){let n=a*(.1+s*.065),i=a*(.55+o()*.42),r=o()*6,l=a*(.012+o()*.012);e.fillStyle=ft(130+o()*110),e.beginPath();for(let c of[-1,1])for(let h=0;h<=24;h++){let f=(c<0?h:24-h)/24;e.lineTo(n+Math.sin(f*7+r)*a*.06*f+c*l*(1-f*.7),a-f*i)}e.fill()}};wt.streamer=(e,t,a,o)=>{for(let s=0;s<5;s++){let n=a*(.02+s*.196);e.fillStyle=ft(s%2?255:225),e.fillRect(n,0,a*.17,a*.97);for(let i=0;i<8;i++)e.clearRect(n+i*a*.0213,a*(.93+o()*.03),a*.011,a*.1)}};var ma=Object.keys,Mh=ma(dt).length,Lu=ma(G0).length,L6=ma(Ln).length,P6=ma(A0).length,xa=[null,...ma(dt),...ma(G0),...ma(Ln).map(e=>"dye:"+e),...ma(A0),...ma(wt)],ba=[1+Mh+Lu,1+Mh+Lu+L6],jn=[ba[1],ba[1]+P6],In=jn[1],B6=new Map(xa.map((e,t)=>[e,t]));function Rh(e){if(!e)return 0;let t=B6.get(e);if(t===void 0)throw new Error("[kit] 没有这层贴图："+e);return t}var D6=Uint8Array.from({length:256},(e,t)=>{let a=t/255;return Math.round(255*(a<=.0031308?a*12.92:1.055*Math.pow(a,1/2.4)-.055))}),kh=e=>D6[Math.max(0,Math.min(255,Math.round(e)))];function _h(e,t,a){let o=(n,i)=>{let r=Math.sin(n%t*127.1+i%t*311.7+a*17.3)*43758.5453;return r-Math.floor(r)},s=new Float32Array(e*e);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let r=i/e*t,l=n/e*t,c=Math.floor(r),h=Math.floor(l),f=r-c,d=l-h,p=f*f*(3-2*f),u=d*d*(3-2*d);s[n*e+i]=(o(c,h)*(1-p)+o(c+1,h)*p)*(1-u)+(o(c,h+1)*(1-p)+o(c+1,h+1)*p)*u}return s}var ko=null;function*Du(){let t=l0.texSize,a=xa.length,o=new Uint8Array(t*t*4*a),s=u=>{let m=document.createElement("canvas");return m.width=m.height=u,[m,m.getContext("2d",{willReadFrequently:!0})]},[n,i]=s(512),[r,l]=s(512),[,c]=s(t),[,h]=s(t),f=_h(t,9,1),d=_h(t,34,2),p=_h(t,3,3);for(let u=1;u<a;u++){u>1&&(yield);let m=xa[u],g=Dn(u*37+5);for(let E of[i,l])E.reset?E.reset():(E.setTransform(1,0,0,1,0,0),E.globalAlpha=1,E.globalCompositeOperation="source-over"),E.clearRect(0,0,512,512);let b=u>=In,x=u>=ba[0]&&u<ba[1],v=u<=Mh,w=!b&&u>=ba[0];x?(Xe(i,512,"#000"),Ln[m.slice(4)](i,512,g)):(dt[m]||G0[m]||A0[m]||wt[m])(i,l,512,g),c.clearRect(0,0,t,t),c.imageSmoothingQuality="high",c.drawImage(n,0,0,t,t);let y=c.getImageData(0,0,t,t).data,k=null;v&&(h.clearRect(0,0,t,t),h.drawImage(l.getImageData(512/2,512/2,1,1).data[3]?r:n,0,0,t,t),k=h.getImageData(0,0,t,t).data);let M=0,T=0,z=0,q=0;if(b){for(let E=0;E<y.length;E+=4)y[E+3]>200&&(M+=y[E],T+=y[E+1],z+=y[E+2],q++);M/=q||1,T/=q||1,z/=q||1}for(let E=0;E<t;E++)for(let C=0;C<t;C++){let R=E*t+C,P=R*4,L=(u*t*t+(t-1-E)*t+C)*4,H=y[P],N=y[P+1],j=y[P+2],K=y[P+3];if(x&&(H=Math.min(255,H*(.78+.3*d[R])+10*f[R]),N=255*(.18+.34*f[R]+.2*d[R]+.28*p[R]),j=0),w&&(H=kh(H),N=kh(N),j=kh(j)),b&&K<250){let U=K/255;H=H*U+M*(1-U),N=N*U+T*(1-U),j=j*U+z*(1-U)}v?K=k[P]*.3+k[P+1]*.59+k[P+2]*.11:b||(K=128),o[L]=H,o[L+1]=N,o[L+2]=j,o[L+3]=K}}return o}var H6=e=>{let t;do t=e.next();while(!t.done);return t.value},wo=null,Ah=e=>{!ko&&!wo&&(l0.texSize=e)},Hu=()=>{let e=wo||Du();return wo=null,H6(e)};async function Ch(){if(ko||wo)return;let e=wo=Du();for(;wo===e;){let t=performance.now(),a;do a=e.next();while(!a.done&&performance.now()-t<5);if(a.done){wo=(function*(){return a.value})();return}await new Promise(o=>setTimeout(o,12))}}function ju(e){e.image.data=Hu(),e.onUpdate=()=>{e.image.data=null,e.onUpdate=null},e.needsUpdate=!0}function Lh(){ko&&ju(ko)}function Ph(){if(ko)return ko;let e=l0.texSize,t=new W0.DataArrayTexture(null,e,e,xa.length);return t.colorSpace=W0.SRGBColorSpace,t.wrapS=t.wrapT=W0.RepeatWrapping,t.magFilter=W0.LinearFilter,t.minFilter=W0.LinearMipmapLinearFilter,t.generateMipmaps=!0,t.anisotropy=4,t.userData.shared=!0,ju(t),ko=t}function Bh(e){let t=Hu(),a=l0.texSize,o=document.createElement("canvas");o.width=o.height=a;let s=o.getContext("2d"),n=s.createImageData(a,a);for(let i=0;i<a;i++)n.data.set(t.subarray((e*a+(a-1-i))*a*4,(e*a+(a-i))*a*4),i*a*4);if(e<In)for(let i=3;i<n.data.length;i+=4)n.data[i]=255;return s.putImageData(n,0,0),o}var Oh={};X(Oh,{FONT:()=>_s,boardRect:()=>On,brushText:()=>ne,refreshFonts:()=>Lr,resetSigns:()=>Fh,signRect:()=>ve,signScale:()=>Cr,signTexture:()=>jh,woodBg:()=>Fu});import*as Ar from"three";var _s='"LXGW WenKai","LXGW WenKai Screen","Ma Shan Zheng","STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif',_o=2048,ks=4096,Ia=3,Cr={value:ks/_o},Oa=_o,ja,U0,V0,Ha=[],Fn=new Map,Hh=!1;function Iu(){if(!ja){ja=document.createElement("canvas"),ja.width=_o,ja.height=Oa,U0=ja.getContext("2d"),U0.fillStyle="#888",U0.fillRect(0,0,_o,Oa),V0=new Ar.CanvasTexture(ja),V0.colorSpace=Ar.SRGBColorSpace,V0.flipY=!1,V0.anisotropy=4,V0.userData.shared=!0;try{document.fonts?.addEventListener?.("loadingdone",()=>Lr())}catch{}}}function jh(){return Iu(),V0}function j6(e,t){e+=Ia*2,t+=Ia*2;let a=null;for(let s of Ha)s.h>=t&&s.h<t*1.35+6&&s.x+e<=_o&&(!a||s.h<a.h)&&(a=s);if(!a){let s=Ha.length?Ha[Ha.length-1].y+Ha[Ha.length-1].h:0;if(s+t>Oa&&Oa<ks&&I6(),s+t>Oa)return Hh||(Hh=!0,console.warn("[kit] 文字图集满了，换地图时请调用 kit.resetSigns()")),{x:0,y:0};Ha.push(a={y:s,h:t,x:0})}let o={x:a.x+Ia,y:a.y+Ia};return a.x+=e,o}function I6(){Oa=ks,ja.height=Oa,Cr.value=ks/Oa,V0.dispose();for(let e of Fn.values())Ih(e);V0.needsUpdate=!0}function Ih(e){U0.save(),U0.beginPath(),U0.rect(e.x-Ia,e.y-Ia,e.w+Ia*2,e.h+Ia*2),U0.clip(),U0.translate(e.x,e.y),e.draw(U0,e.w,e.h),U0.restore()}function ve(e,t,a,o){Iu();let s=Fn.get(e);return s||(s={...j6(t,a),w:t,h:a,draw:o},Fn.set(e,s),Ih(s),V0.needsUpdate=!0),[s.x/_o,(s.y+s.h)/ks,(s.x+s.w)/_o,s.y/ks]}function Lr(){if(ja){for(let e of Fn.values())Ih(e);V0.needsUpdate=!0}}function Fh(){Ha=[],Fn.clear(),Hh=!1}var Fa=e=>{let t=Math.sin(e*91.7)*43758.5;return t-Math.floor(t)};function Fu(e,t,a,o="#5a3825",s=1,n=!1){e.fillStyle=o,e.fillRect(-4,-4,t+8,a+8);let i=n?t:a,r=n?a:t;for(let l=0;l<i*.7;l++){e.strokeStyle=Fa(l+s)>.5?"rgba(20,8,2,.16)":"rgba(255,210,150,.08)",e.lineWidth=.6+Fa(l*3+s)*1.6;let c=Fa(l*7+s)*i;e.beginPath();for(let h=0;h<=r;h+=16){let f=c+Math.sin(h*.02+l)*2.4;n?e.lineTo(f,h):e.lineTo(h,f)}e.stroke()}}function ne(e,t,a,o,s,n,{weight:i="bold",align:r="center",spacing:l=1.05,vertical:c=!1,maxW:h=0,dry:f=.25}={}){e.save(),e.textAlign="center",e.textBaseline="middle";let d=[...t],p=s;h&&d.length*p*l>h&&(p=h/(d.length*l)),e.font=`${i} ${p}px ${_s}`,e.fillStyle=n;let u=(d.length-1)*p*l;/[\x20-\x7e]/.test(t)&&!c?(e.textAlign=r,e.fillText(t,a,o)):d.forEach((g,b)=>{let x=(r==="left"?p/2:-u/2)+b*p*l;e.save(),e.translate(c?a:a+x,c?o+x:o),e.rotate((Fa(b+p)-.5)*.05),e.fillText(g,0,0),e.restore()}),f&&(e.globalCompositeOperation="source-over"),e.restore()}function On(e,{style:t="wood",w:a=320,h:o=96,sub:s="",vertical:n=!1}={}){return ve(`board|${e}|${t}|${a}x${o}|${s}|${n}`,a,o,i=>{let r={wood:["#5d3a24","#f0cf86"],dark:["#26201d","#e9c877"],red:["#8e2f22","#f7dfa4"],indigo:["#27497a","#f3f1e6"],white:["#efe9da","#25211f"],paper:["#e8d9b4","#3a2a22"],green:["#2f5b42","#f1ead2"],light:["#b98a57","#3b2314"],neon:["#201c2a","#ffd9a0"]}[t]||["#5d3a24","#f0cf86"];if(["wood","dark","red","green","light","neon"].includes(t))Fu(i,a,o,r[0],e.length*3+a,n);else{i.fillStyle=r[0],i.fillRect(-4,-4,a+8,o+8);for(let c=0;c<60;c++)i.fillStyle=`rgba(90,60,30,${Fa(c)*.05})`,i.fillRect(Fa(c*3)*a,Fa(c*5)*o,20*Fa(c*9),3)}i.strokeStyle=r[1],i.globalAlpha=.75,i.lineWidth=Math.max(2,o*.025);let l=Math.min(a,o)*.075;if(i.strokeRect(l,l,a-l*2,o-l*2),i.globalAlpha=1,n){let c=[...e].length;ne(i,e,a/2,o/2,Math.min(a*.66,o*.86/c/1.05),r[1],{vertical:!0})}else ne(i,e,a/2,s?o*.42:o*.52,o*(s?.5:.62),r[1],{maxW:a*.84}),s&&ne(i,s,a/2,o*.79,o*.17,r[1],{weight:"normal",maxW:a*.8})})}function Gh(e=1){let t=e*2654435761>>>0||1,a=()=>{t=t+1831565813|0;let o=Math.imul(t^t>>>15,1|t);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296};return a.range=(o,s)=>o+(s-o)*a(),a.pick=o=>o[Math.floor(a()*o.length)%o.length],a.sign=()=>a()<.5?-1:1,a}var K0={uLayers:{value:null},uSigns:{value:null},uSignK:Cr,uTime:{value:0},uWind:{value:new Z.Vector3(1,0,.35)},uWindS:{value:.35},uNight:{value:0},uSnow:{value:0},uBump:{value:.03}};function Gu(e){K0.uNight.value=e}function Uu(e){K0.uSnow.value=e}function $a(e,t,a){if(K0.uTime.value=t,!a)return;let o,s,n;Array.isArray(a)?[o,s,n]=a:(o=a.x??a.dirX??a.dx??a.dir?.x??1,s=a.z??a.dirZ??a.dz??a.dir?.z??a.dir?.y??0,n=a.strength??a.s??a.power??Math.hypot(o,s));let i=Math.hypot(o,s)||1;K0.uWind.value.set(o/i,0,s/i),K0.uWindS.value=n}var F6=`
attribute vec4 aMisc;   // 图层+1, 夜光*32, 常亮*32, 粗糙度*255
attribute vec4 aWind;   // 摆幅/4, 抖幅/2, 相位/2π, 积雪
uniform float uTime, uWindS; uniform vec3 uWind;
flat varying float vLayer; varying vec3 vGlowR; varying vec2 vKuv; varying float vSnowA; varying vec3 vWpos; varying vec3 vWnor;
mat4 kitModel(){
  #ifdef USE_INSTANCING
    return modelMatrix * instanceMatrix;
  #else
    return modelMatrix;
  #endif
}
const vec3 KW = vec3(2.6, 1.9, 2.6);
float kitWaveArg(vec3 p){ return dot(p, KW) - uTime * (2.2 + 2.6 * uWindS) + aWind.z * 6.2832; }
vec3 kitWind(vec3 p, vec3 n){
  float bend = aWind.x * 4.0, fl = aWind.y * 2.0;
  if (bend + fl < 0.001) return p;
  mat4 M = kitModel(); mat3 M3 = mat3(M);
  vec3 wp = (M * vec4(p, 1.0)).xyz;
  float ph = aWind.z * 6.2832;
  float gust = 0.62 + 0.38 * sin(uTime * 0.8 + wp.x * 0.16 - wp.z * 0.12) * sin(uTime * 0.37 + wp.z * 0.09);
  float sway = sin(uTime * 1.6 + ph + wp.x * 0.35 + wp.z * 0.2) * (0.05 + 0.16 * uWindS) + sin(uTime * 3.7 + ph * 2.0 + wp.x) * 0.05 * uWindS;
  float side = sin(uTime * 1.13 + ph * 1.7 + wp.z * 0.4) * (0.035 + 0.07 * uWindS);
  vec3 d = uWind * (uWindS * 0.42 * gust + sway) + vec3(-uWind.z, 0.0, uWind.x) * side;
  d.y = -0.45 * dot(d.xz, d.xz);
  vec3 w = d * bend;
  // 世界位移转回局部（假定等比缩放）
  p += (transpose(M3) * w) / max(dot(M3[0], M3[0]), 1e-4);
  float a = kitWaveArg(position);
  p += n * fl * (sin(a) * 0.6 + sin(a * 1.9 + 1.3) * 0.25 + uWindS * 0.5) * (0.25 + 0.75 * min(uWindS, 1.3));
  return p;
}
`,Ou=`
precision highp sampler2DArray;
uniform sampler2DArray uLayers; uniform sampler2D uSigns;
uniform float uNight, uSnow, uBump, uSignK;
flat varying float vLayer; varying vec3 vGlowR; varying vec2 vKuv; varying float vSnowA; varying vec3 vWpos; varying vec3 vWnor;
const float DYE0 = ${ba[0]}.0, DYE1 = ${ba[1]}.0, CUT0 = ${In}.0, PR0 = ${jn[0]}.0, PR1 = ${jn[1]}.0;
vec4 kitTex(){
  vec4 a = texture(uLayers, vec3(vKuv, max(vLayer, 1.0)));
  vec4 s = texture2D(uSigns, vec2(vKuv.x, vKuv.y * uSignK));
  if (vLayer > 0.5) return a;
  if (vLayer < -0.5) return s;          // 文字图集里透明的地方镂空
  return vec4(1.0);
}
`,$u=`
  if ((vLayer >= CUT0 || vLayer < -0.5) && kTex.a < 0.42) discard;
`,O6=0;function Wh(e,{depth:t=!1}={}){return e.onBeforeCompile=a=>{Object.assign(a.uniforms,K0),e.userData.uFade&&(a.uniforms.uFade=e.userData.uFade);let o=e.userData.uFade?`#define KIT_FADE
uniform float uFade;
`:"";if(a.vertexShader=F6+a.vertexShader.replace("#include <beginnormal_vertex>",`
        vec3 objectNormal = vec3(normal);
        { float fl = aWind.y * 2.0;
          if (fl > 0.001) {
            float a = kitWaveArg(position);
            float g = fl * (cos(a) * 0.6 + cos(a * 1.9 + 1.3) * 0.47) * (0.25 + 0.75 * min(uWindS, 1.3));
            objectNormal = normalize(objectNormal - (KW - dot(KW, objectNormal) * objectNormal) * g);
          } }`).replace("#include <begin_vertex>",`
        vec3 transformed = kitWind(position, normal);
        vLayer = aMisc.x - 1.0; vGlowR = vec3(aMisc.y / 32.0, aMisc.z / 32.0, aMisc.w / 255.0);
        vKuv = uv; vSnowA = aWind.w;
        { mat4 KM = kitModel(); vWpos = (KM * vec4(transformed, 1.0)).xyz; vWnor = mat3(KM) * normal; }`),t){a.fragmentShader=Ou+a.fragmentShader.replace("#include <map_fragment>",`
        vec4 kTex = kitTex(); ${$u}`);return}a.fragmentShader=Ou+o+a.fragmentShader.replace("#include <map_fragment>",`
        #ifdef KIT_FADE
          { float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            if (ign >= uFade) discard; }
        #endif
        vec4 kTex = kitTex(); ${$u}
        vec3 kCol = pow(vColor.rgb, vec3(2.2));   // 顶点色按 sRGB 存、这里转线性
        vec3 kBase;
        if (vLayer >= DYE0 && vLayer < DYE1) {    // 扎染：r=防染留白 g=深浅
          vec3 dye = kCol * mix(0.62, 1.45, kTex.g);
          kBase = mix(dye, vec3(0.86, 0.87, 0.84) , kTex.r * 0.94);
        } else if (vLayer >= PR0 && vLayer < PR1) { // 木刻套印：r=墨线 g=纸纹 b=第二色
          vec3 c = mix(kCol, kCol * 0.55 + vec3(0.10, 0.05, 0.02), kTex.b);
          kBase = mix(c * mix(0.8, 1.08, kTex.g), vec3(0.012, 0.010, 0.010), kTex.r);
        } else kBase = kCol * kTex.rgb;
        { // 积雪：朝上的面 + 一点世界噪声破边
          float up = vWnor.y / max(length(vWnor), 1e-6);
          float nz = sin(vWpos.x * 5.1 + sin(vWpos.z * 3.7)) * sin(vWpos.z * 4.3 + sin(vWpos.x * 2.9)) * 0.12;
          float sn = smoothstep(0.38, 0.62, up + nz) * max(uSnow, 0.0) * (vLayer >= CUT0 ? 0.75 : 1.0);
          float cov = 0.5 + 0.2 * sin(vWpos.x * 1.7 + sin(vWpos.z * 2.3)) * sin(vWpos.z * 1.9 + sin(vWpos.x * 1.3)) + 0.22 * sin(vWpos.x * 7.1 + vWpos.z * 3.0) * sin(vWpos.z * 6.3);
          float sa = smoothstep(1.0 - vSnowA * 1.45, 1.45 - vSnowA * 1.45, cov * 0.45 + 0.55 * (1.0 - kTex.r)) * step(0.01, vSnowA) * smoothstep(-0.15, 0.45, up + nz); // 0..1 = 覆盖率，边缘成片
          if (vLayer >= CUT0) { float hold = smoothstep(0.28, 0.6, kTex.r); sa *= hold * 0.9; sn *= hold; } // 叶子只在亮处挂雪
          sn = max(sn, sa);
          kBase = mix(kBase, vec3(0.86, 0.90, 0.96), sn);
        }
        diffuseColor.rgb = kBase;
        diffuseColor.a *= vColor.a;`).replace("#include <color_fragment>","").replace("#include <roughnessmap_fragment>","float roughnessFactor = vGlowR.z;").replace("#include <normal_fragment_maps>",`
        if (vLayer >= CUT0) normal = dot(vNormal, vNormal) > 1e-12 ? normalize(vNormal) : vec3(0.0, 0.0, 1.0); else if (!(dot(normal, normal) > 0.0)) normal = vec3(0.0, 0.0, 1.0);   // 叶片用球面法线，正反不翻
        #ifdef KIT_BUMP
        if (vLayer > 0.5 && vLayer < DYE0) {
          vec2 dx = dFdx(vKuv), dy = dFdy(vKuv);
          float hx = texture(uLayers, vec3(vKuv + dx, vLayer)).a - kTex.a;
          float hy = texture(uLayers, vec3(vKuv + dy, vLayer)).a - kTex.a;
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 R1 = cross(sy, normal), R2 = cross(normal, sx);
          float det = dot(sx, R1);
          vec3 gr = sign(det) * (hx * R1 + hy * R2) * uBump;
          vec3 nb = abs(det) * normal - gr; if (dot(nb, nb) > 1e-24 && dot(nb, nb) < 1e12) normal = normalize(nb); // 退化三角形 det=0 会出 NaN，泛光后变成亮斑
        }
        #endif`).replace("#include <emissivemap_fragment>",`
        #ifdef ENV_DECL
          float kNight = max(uNight, eLamp);   // 引擎的「灯亮度」自动带上，地图不用管
        #else
          float kNight = uNight;
        #endif
        totalEmissiveRadiance += kBase * vec3(1.0, 0.66, 0.34) * (vGlowR.x * kNight) + kBase * vGlowR.y;`)},e.customProgramCacheKey=()=>"kit"+(t?"D":"")+(e.userData.uFade?"F":"")+(e.defines?.KIT_BUMP?"B":""),e}var Wn={};function Nn(e="solid"){if(Wn[e])return Wn[e];K0.uLayers.value||=Ph(),K0.uSigns.value||=jh();let t;return e==="depth"?t=Wh(new Z.MeshDepthMaterial({side:Z.DoubleSide}),{depth:!0}):(t=new Z.MeshStandardMaterial({vertexColors:!0,side:Z.DoubleSide,roughness:1,metalness:0}),t.defines={...t.defines,KIT_BUMP:1},t.name="kit-"+e,t.userData.shared=!0,e==="glass"&&Object.assign(t,{transparent:!0,depthWrite:!1}),e==="glow"&&Object.assign(t,{transparent:!0,depthWrite:!1,blending:Z.AdditiveBlending,fog:!1}),Wh(t)),Wn[e]=t}function Vu(e){for(let t in Wn){let a=Wn[t];a.isMeshStandardMaterial&&(e==="low"?delete a.defines.KIT_BUMP:a.defines.KIT_BUMP=1,a.needsUpdate=!0)}}function Xu(e){let t={value:1};return e.traverse(a=>{if(!a.isMesh)return;let o=a.material,s=o.clone();s.userData={uFade:t,id:++O6},s.defines={...o.defines},a.material=Wh(s)}),e.userData.setFade=a=>{t.value=a},e.userData.fadable=!0,e}var Ms=new Z.Color,xt=new Z.Vector3,X0=new Z.Vector3,Wu=new Map;function Mo(e){if(Array.isArray(e))return e;let t=Wu.get(e);return t||(Ms.set(e),Ms.convertLinearToSRGB(),t=[Ms.r,Ms.g,Ms.b],Wu.set(e,t)),t}var ie=(e,t,a)=>{let o=Mo(e),s=Mo(t);return[0,1,2].map(n=>o[n]+(s[n]-o[n])*a)},Ku=(e,t)=>Mo(e).map(a=>Math.min(1,a*t)),J=(e,t,a)=>e+(t-e)*a,te=(e,t=0,a=1)=>Math.min(a,Math.max(t,e)),Gn=(e,t,a)=>{let o=te((a-e)/(t-e));return o*o*(3-2*o)},Be=class{constructor(t=1){this.rng=Gh(t),this.parts={},this.stack=[new Z.Matrix4],this.colliders=[],this.lights=[],this.platforms=[],this.def={}}_part(t){return this.parts[t]||={pos:[],nor:[],uv:[],col:[],misc:[],wind:[],idx:[],low:[],n:0}}get M(){return this.stack[this.stack.length-1]}at(t,a,o,s){return typeof a=="number"?(s=o,o=a,a=null):typeof a=="function"?(s=a,a=null,o=1):typeof o=="function"&&(s=o,o=1),this.stack.push(this.M.clone().multiply(Nh(t,a,o))),s(this),this.stack.pop(),this}with(t,a){let o=this.def;return this.def={...o,...t},a(this),this.def=o,this}emit(t,a,o,s,n={},i=s){let r={...this.def,...n},l=this._part(r.m||"solid"),c=this.M;(r.p||r.r||r.s)&&(c=c.clone().multiply(Nh(r.p,r.r,r.s)));let h=c.determinant()<0,f=new Z.Matrix3().getNormalMatrix(c),d=Mo(r.c??"#ffffff"),p=r.a??1,u=(typeof r.l=="number"?r.l:r.l==="sign"?-1:Rh(r.l))+1,m=Math.min(255,(r.g||0)*32),g=Math.min(255,(r.e||0)*32),b=Math.round((r.ro??.92)*255),x=((r.ph??0)%1+1)%1*255,v=(r.snow||0)*255,w=r.sh,y=l.n,k=t.length/3,M=r.j||0;for(let T=0;T<k;T++){let z=t[T*3],q=t[T*3+1],E=t[T*3+2],C=a[T*3],R=a[T*3+1],P=a[T*3+2],L=1;w&&(L=typeof w=="function"?w(z,q,E,C,R,P):J(w[1],w[3],te((q-w[0])/(w[2]-w[0]||1))));let H=r.cf?Mo(r.cf(z,q,E,C,R,P)):d,N=typeof r.bend=="function"?r.bend(z,q,E):r.bend||0,j=typeof r.fl=="function"?r.fl(z,q,E):r.fl||0;if(M&&(z+=M*$h(z,q,E,1),q+=M*$h(z,q,E,2)*.6,E+=M*$h(z,q,E,3)),xt.set(z,q,E).applyMatrix4(c),X0.set(C,R,P).applyMatrix3(f).normalize(),l.pos.push(xt.x,xt.y,xt.z),l.nor.push(X0.x*127,X0.y*127,X0.z*127,0),r.rect){let K=r.rect;l.uv.push(J(K[0],K[2],o[T*2]),J(K[1],K[3],o[T*2+1]))}else{let K=r.uv??.5,U=r.uo||0;l.uv.push(o[T*2]*K+U,o[T*2+1]*K+U*.37)}l.col.push(te(H[0]*L)*255,te(H[1]*L)*255,te(H[2]*L)*255,p*255),l.misc.push(u,m,g,b),l.wind.push(te(N/4)*255,te(j/2)*255,x,v)}for(let T=0;T<s.length;T+=3)h?l.idx.push(y+s[T],y+s[T+2],y+s[T+1]):l.idx.push(y+s[T],y+s[T+1],y+s[T+2]);for(let T=0;T<i.length;T++)l.low.push(y+i[T]);return l.n+=k,this}box(t,a,o,s={}){let n=Math.min(s.bev??Math.min(.03,t*.18,a*.18,o*.18),t/2-1e-4,a/2-1e-4,o/2-1e-4,l0.detail<1&&!(s.bev>.06)?0:9),i=t/2,r=o/2,l=s.tx??1,c=s.tz??1,h=[],f=[],d=[],p=[],u=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]],m={},g=(s.l??this.def.l)==="wood",b=t>=a&&t>=o?0:a>=o?1:2;for(let[z,q]of u)for(let E of[-1,1])for(let C of[-1,1]){let R=[0,0,0];R[z]=q;let P=(z+1)%3,L=(z+2)%3;R[P]=E,R[L]=C;let H=[R[0]*i,(R[1]+1)*a/2,R[2]*r],N=[0,0,0];N[P]=-E*n,N[L]=-C*n;let j=H[0]+N[0],K=H[1]+N[1],U=H[2]+N[2],A=K/a;j*=J(1,l,A),U*=J(1,c,A),m[`${z}${R.join()}`]=h.length/3,h.push(j,K,U);let F=[0,0,0];if(F[z]=q,f.push(...F),s.fit)d.push(z===0?.5-q*U/o:.5+(z===2?q:1)*j/t,z===1?.5-q*U/o:K/a);else if(g&&z!==b){let G=[j,K,U];d.push(G[3-z-b],G[b])}else d.push(z===0?-q*U:j,z===1?-q*U:K)}let x=(z,q)=>m[`${z}${q.join()}`],v=(z,q,E)=>{let C=[h[z*3],h[z*3+1]-a/2,h[z*3+2]],R=[h[q*3],h[q*3+1]-a/2,h[q*3+2]],P=[h[E*3],h[E*3+1]-a/2,h[E*3+2]],L=R.map((K,U)=>K-C[U]),H=P.map((K,U)=>K-C[U]),N=[L[1]*H[2]-L[2]*H[1],L[2]*H[0]-L[0]*H[2],L[0]*H[1]-L[1]*H[0]],j=[0,1,2].map(K=>f[z*3+K]+f[q*3+K]+f[E*3+K]);N[0]*j[0]+N[1]*j[1]+N[2]*j[2]>=0?p.push(z,q,E):p.push(z,E,q)},w=(z,q,E,C)=>{v(z,q,E),v(q,C,E)},y=s.skip||"";for(let[z,q]of u){if(z===1&&q<0&&y.includes("b")||z===1&&q>0&&y.includes("t")||z===2&&q<0&&y.includes("k"))continue;let E=(C,R)=>{let P=[0,0,0];return P[z]=q,P[(z+1)%3]=C,P[(z+2)%3]=R,x(z,P)};w(E(-1,-1),E(1,-1),E(-1,1),E(1,1))}if(n>.0011){for(let z=0;z<3;z++){let q=(z+1)%3,E=(z+2)%3;for(let C of[-1,1])for(let R of[-1,1]){let P=L=>{let H=[0,0,0];return H[z]=L,H[q]=C,H[E]=R,H};w(x(q,P(-1)),x(q,P(1)),x(E,P(-1)),x(E,P(1)))}}for(let z of[-1,1])for(let q of[-1,1])for(let E of[-1,1])v(x(0,[z,q,E]),x(1,[z,q,E]),x(2,[z,q,E]))}let k=(z,q,E)=>x(2,[z,q,E]),M=(z,q,E,C)=>[z,q,E,q,C,E],T=n>.0011?[...M(k(-1,-1,1),k(1,-1,1),k(-1,1,1),k(1,1,1)),...M(k(1,-1,-1),k(-1,-1,-1),k(1,1,-1),k(-1,1,-1)),...M(k(1,-1,1),k(1,-1,-1),k(1,1,1),k(1,1,-1)),...M(k(-1,-1,-1),k(-1,-1,1),k(-1,1,-1),k(-1,1,1)),...M(k(-1,1,1),k(1,1,1),k(-1,1,-1),k(1,1,-1)),...y.includes("b")?[]:M(k(-1,-1,-1),k(1,-1,-1),k(-1,-1,1),k(1,-1,1))]:p;return this.emit(h,f,d,p,s.fit?{...s,rect:[0,0,1,1]}:{uo:this.rng(),...s},T)}lathe(t,a=12,o={}){l0.detail<1&&a>5&&(a=Math.max(5,Math.ceil(a*.65)));let s=[],n=[],i=[],r=[],l=t.length,c=t.map((b,x)=>{let v=0,w=0;for(let k of[x-1,x])if(k>=0&&k<l-1){let M=t[k+1][0]-t[k][0],T=t[k+1][1]-t[k][1],z=Math.hypot(M,T)*(o.flatN?1:Math.hypot(M,T)),q=Math.hypot(M,T)||1;v+=T/q*z,w+=-M/q*z}let y=Math.hypot(v,w)||1;return[v/y,w/y]}),h=o.arc??Math.PI*2,f=o.a0??0,d=0;for(let b=0;b<l;b++){b&&(d+=Math.hypot(t[b][0]-t[b-1][0],t[b][1]-t[b-1][1]));let x=o.uR??Math.max(...t.map(v=>v[0]));for(let v=0;v<=a;v++){let w=f+v/a*h,y=Math.sin(w),k=Math.cos(w);s.push(t[b][0]*y,t[b][1],t[b][0]*k),n.push(c[b][0]*y,c[b][1],c[b][0]*k),o.uv01?i.push(v/a,b/(l-1)):i.push(v/a*h*x,d)}}for(let b=0;b<l-1;b++)for(let x=0;x<a;x++){let v=b*(a+1)+x,w=v+1,y=v+a+1,k=y+1;t[b][0]>1e-5&&r.push(v,w,y),t[b+1][0]>1e-5&&r.push(w,k,y)}let p=Math.max(...t.map(b=>b[0])),u=$n(a,p<.08?4:6),m=t.map((b,x)=>x).filter(b=>b===0||b===l-1||Math.hypot(t[b][0]-t[b-1][0],t[b][1]-t[b-1][1])>.035),g=[];for(let b=0;b<m.length-1;b++)for(let x=0;x<u.length-1;x++){let v=m[b]*(a+1),w=m[b+1]*(a+1),y=v+u[x],k=v+u[x+1],M=w+u[x],T=w+u[x+1];t[m[b]][0]>1e-5&&g.push(y,k,M),t[m[b+1]][0]>1e-5&&g.push(k,T,M)}return this.emit(s,n,i,r,{uo:this.rng(),...o},g.length<r.length?g:r)}cyl(t,a,o,s=10,n={}){let i=n.bev??Math.min(.02,t*.3+.001,o*.2),r=[];return n.open||r.push([0,0]),i>.001?r.push([Math.max(t-i,0),0],[t,i],[a,o-i],[Math.max(a-i,0),o]):r.push([t,0],[a,o]),n.open||r.push([0,o]),this.lathe(r,s,n)}blob(t,a=t,o=t,s={}){let n=Math.max(5,Math.ceil((s.seg??10)*(l0.detail<1?.75:1))),i=s.rings??Math.max(4,Math.round(n*.6)),r=s.noise??0,l=s.nseed??this.rng()*50,c=s.cut??-1,h=(f,d)=>{let p=f*Math.PI*2,u=Math.PI*(1-d),m=Math.sin(u)*Math.sin(p),g=Math.cos(u),b=Math.sin(u)*Math.cos(p),x=1+(r?r*Kt(m*1.7+l,g*1.7,b*1.7-l):0);return g<c&&(g=c),[m*t*x,g*a*(g<=c?1:x),b*o*x]};return this.grid(h,n,i,{wrapU:!0,uvw:[t*6,a*3],...s})}grid(t,a,o,s={}){let n=[],i=[],r=[],l=s.uvw||[1,1],c=s.uvf,h=a+1;for(let d=0;d<=o;d++)for(let p=0;p<=a;p++){let u=p/a,m=d/o;n.push(...t(s.wrapU&&p===a?0:u,m)),c?i.push(...c(u,m)):i.push(u*l[0],m*l[1])}for(let d=0;d<o;d++)for(let p=0;p<a;p++){let u=d*h+p,m=u+1,g=u+h,b=g+1;r.push(u,m,g,m,b,g)}let f=r;if(a>5||o>5){f=[];let d=$n(a,a>5?Math.ceil(a/2):a),p=$n(o,o>5?Math.ceil(o/2):o);for(let u=0;u<p.length-1;u++)for(let m=0;m<d.length-1;m++){let g=p[u]*h+d[m],b=p[u]*h+d[m+1],x=p[u+1]*h+d[m],v=p[u+1]*h+d[m+1];f.push(g,b,x,b,v,x)}}return this.mesh(n,i,r,{weld:s.wrapU?h:0,low:f,...s})}mesh(t,a,o,s={}){if(s.facet){let r=[],l=[],c=[],h=[];for(let f=0;f<o.length;f+=3){let[d,p,u]=[o[f],o[f+1],o[f+2]],m=Nu(t,d,p,u);if(!(m[3]<1e-9))for(let g of[d,p,u])r.push(t[g*3],t[g*3+1],t[g*3+2]),l.push(a[g*2],a[g*2+1]),c.push(m[0]/m[3],m[1]/m[3],m[2]/m[3]),h.push(h.length)}return this.emit(r,c,l,h,s)}let n=new Array(t.length).fill(0),i=[];for(let r=0;r<o.length;r+=3){let[l,c,h]=[o[r],o[r+1],o[r+2]],f=Nu(t,l,c,h);if(!(f[3]<1e-10)){i.push(l,c,h);for(let d of[l,c,h])n[d*3]+=f[0],n[d*3+1]+=f[1],n[d*3+2]+=f[2]}}if(s.weld)for(let r=0;r<t.length/3;r+=s.weld){let l=r+s.weld-1;for(let c=0;c<3;c++){let h=n[r*3+c]+n[l*3+c];n[r*3+c]=n[l*3+c]=h}}if(s.nfn)for(let r=0;r<t.length;r+=3){let l=s.nfn(t[r],t[r+1],t[r+2]);n[r]=l[0],n[r+1]=l[1],n[r+2]=l[2]}for(let r=0;r<n.length;r+=3){let l=Math.hypot(n[r],n[r+1],n[r+2]);if(l<1e-12){let c=Math.hypot(t[r],t[r+1],t[r+2])||1;n[r]=t[r]/c,n[r+1]=t[r+1]/c,n[r+2]=t[r+2]/c}else n[r]/=l,n[r+1]/=l,n[r+2]/=l}return this.emit(t,n,a,i,s,s.low||i)}tube(t,a,o=6,s={}){l0.detail<1&&(o=Math.max(3,o-2));let n=t.map(y=>new Z.Vector3(...y)),i=n;s.div&&(i=new Z.CatmullRomCurve3(n,!1,"centripetal").getPoints(s.div));let r=i.length,l=[],c=[],h=[],f=[],d=new Z.Vector3(.123,1,.077).normalize(),p=0,u=new Z.Vector3,m=new Z.Vector3,g=new Z.Vector3;for(let y=0;y<r;y++){u.subVectors(i[Math.min(y+1,r-1)],i[Math.max(y-1,0)]).normalize(),y===0&&Math.abs(u.dot(d))>.9&&d.set(1,.1,.05).normalize(),m.crossVectors(d,u).normalize(),g.crossVectors(u,m).normalize(),d.copy(g),y&&(p+=i[y].distanceTo(i[y-1]));let k=typeof a=="function"?a(y/(r-1)):a;for(let M=0;M<=o;M++){let T=M/o*Math.PI*2,z=Math.cos(T),q=Math.sin(T),E=m.x*z+g.x*q,C=m.y*z+g.y*q,R=m.z*z+g.z*q;l.push(i[y].x+E*k,i[y].y+C*k,i[y].z+R*k),h.push(E,C,R),c.push(M/o*k*6.28,p)}}for(let y=0;y<r-1;y++)for(let k=0;k<o;k++){let M=y*(o+1)+k,T=M+1,z=M+o+1,q=z+1;f.push(M,T,z,T,q,z)}if(s.caps!==!1)for(let[y,k]of[[0,-1],[r-1,1]]){if((typeof a=="function"?a(y?1:0):a)<.006)continue;let T=l.length/3,z=new Z.Vector3().subVectors(i[Math.min(y+1,r-1)],i[Math.max(y-1,0)]).normalize().multiplyScalar(k);l.push(i[y].x,i[y].y,i[y].z),h.push(z.x,z.y,z.z),c.push(0,0);for(let q=0;q<=o;q++){let E=y*(o+1)+q;l.push(l[E*3],l[E*3+1],l[E*3+2]),h.push(z.x,z.y,z.z),c.push(0,0)}for(let q=0;q<o;q++)k>0?f.push(T,T+1+q,T+2+q):f.push(T,T+2+q,T+1+q)}let b=typeof a=="function"?Math.max(a(0),a(.5),a(1)):a,x=$n(o,b<.03?3:4),v=$n(r-1,r>6?Math.ceil((r-1)/2):r-1),w=[];for(let y=0;y<v.length-1;y++)for(let k=0;k<x.length-1;k++){let M=v[y]*(o+1)+x[k],T=v[y]*(o+1)+x[k+1],z=v[y+1]*(o+1)+x[k],q=v[y+1]*(o+1)+x[k+1];w.push(M,T,z,T,q,z)}return this.emit(l,h,c,f,s,w.length<f.length?w:f)}extrude(t,a,o={}){let s=t.map(g=>new Z.Vector2(g[0],g[1]));Z.ShapeUtils.isClockWise(s)&&s.reverse();let n=s.length,i=l0.detail<1?0:o.bev??Math.min(.015,a*.3),r=Z.ShapeUtils.triangulateShape(s,[]),l=s.map((g,b)=>{let x=s[(b+n-1)%n],v=s[(b+1)%n],w=new Z.Vector2(g.y-x.y,x.x-g.x).normalize(),y=new Z.Vector2(v.y-g.y,g.x-v.x).normalize(),k=w.clone().add(y),M=k.length()||1;return k.divideScalar(M),{n:k,q:g.clone().addScaledVector(k,-i/Math.max(.5,k.dot(w))),n1:w,n2:y}}),c=[],h=[],f=[],d=[];for(let g of[1,-1]){let b=c.length/3;l.forEach(x=>{c.push(x.q.x,x.q.y,g*a/2),h.push(0,0,g),f.push(x.q.x,x.q.y)}),r.forEach(x=>g>0?d.push(b+x[0],b+x[1],b+x[2]):d.push(b+x[0],b+x[2],b+x[1]))}let p=0,u=d.slice(),m=o.smooth;for(let g=0;g<n;g++){let b=(g+1)%n,x=s[g],v=s[b],w=x.distanceTo(v),y=m?l[g].n:l[g].n2,k=m?l[b].n:l[g].n2,M=c.length/3,T=a/2-i;c.push(x.x,x.y,T,v.x,v.y,T,x.x,x.y,-T,v.x,v.y,-T),h.push(y.x,y.y,0,k.x,k.y,0,y.x,y.y,0,k.x,k.y,0),f.push(p,a,p+w,a,p,0,p+w,0),p+=w,d.push(M,M+2,M+1,M+1,M+2,M+3),u.push(M,M+2,M+1,M+1,M+2,M+3),i>0&&(d.push(g,M,b,b,M,M+1),d.push(n+g,n+b,M+2,n+b,M+3,M+2))}return this.emit(c,h,f,d,{uo:this.rng(),...o},u)}quad(t,a,o={}){let s=o.nx||1,n=o.ny||1;return this.grid((i,r)=>[(i-.5)*t,r*a,0],s,n,{uvw:o.rect||o.l==="sign"?[1,1]:[t,a],...o})}leaves(t,a,o,s,n,i,r,l,c={}){let h=this.rng,f=Mo(c.c2??c.c??"#fff"),d=Mo(c.c??"#fff"),p=c.flat??0;for(let u=0;u<r;u++){let m=(u+.5)/r,g=1-2*m*(c.hemi?.72:1),b=u*2.39996+h()*.7,x=Math.sqrt(Math.max(0,1-g*g)),v=x*Math.sin(b),w=x*Math.cos(b),y=h.range(c.in??.7,1.06),k=t+v*s*y,M=a+g*n*y,T=o+w*i*y,z=l0.detail<1,q=l*h.range(.75,1.25)*(z?1.18:1);X0.set(v+h.range(-.7,.7),g*(1-p)+h.range(-.4,.7),w+h.range(-.7,.7)+.25).normalize();let E=new Z.Quaternion().setFromUnitVectors(new Z.Vector3(0,0,1),X0);E.multiply(new Z.Quaternion().setFromAxisAngle(new Z.Vector3(0,0,1),c.upright?h.range(-.4,.4):h()*6.28));let C=new Z.Vector3(q/2,0,0).applyQuaternion(E),R=new Z.Vector3(0,q/2,0).applyQuaternion(E),P=[],L=[],H=[],N=te(g*.5+.5),j=[v,g*.9+.25,w],K=Math.hypot(...j);for(let[$,V]of[[-1,-1],[1,-1],[-1,1],[1,1]])P.push(k+C.x*$+R.x*V,M+C.y*$+R.y*V,T+C.z*$+R.z*V),L.push(j[0]/K,j[1]/K,j[2]/K),H.push(($+1)/2,(V+1)/2);let U=te(Math.pow(N,1.2)*.85+h.range(-.12,.2)),A=J(.72,1.06,N),F=[0,1,2].map($=>te(J(d[$],f[$],U)*A)),G=c.alt&&h()<(c.altP??.12),fe=c.windH??4;(!z||u%3)&&this.emit(P,L,H,[0,1,2,1,3,2],{l:c.l,rect:[0,0,1,1],...c,c:G?c.alt:F,cf:null,bend:(c.bendK??.12)*te(M/fe,.15,1.6),fl:c.fl0??.05,ph:h()})}return this}hit(t,a,o,s,n,i=0){return this.colliders.push(...Uh(this.M,[t==="box"?{type:t,x:a,z:o,w:s,d:n,rot:i}:{type:t,x:a,z:o,r:s}])),this}deck(t,a,o,s,n,i,r=0,l="wood"){return this.platforms.push({x:t,z:a,w:o,d:s,y:n,...i!==void 0?{y2:i}:{},rot:r,surface:l}),this}light(t,a,o,s="#ffb765",n=1,i=6){return xt.set(t,a,o).applyMatrix4(this.M),this.lights.push({x:xt.x,y:xt.y,z:xt.z,color:s,intensity:n,range:i}),this}build(t="",{cast:a=!0,receive:o=!0}={}){let s=Object.entries(this.parts).map(([i,r])=>{let l=$6(r),c=new Z.Mesh(l,Nn(i));return Qu(c,i,a,o,r),c}),n;return s.length===1?n=s[0]:(n=new Z.Group,n.add(...s)),n.name=t,n.userData.kit=t,n.userData.colliders=this.colliders,n.userData.lights=this.lights,this.platforms.length&&(n.userData.platforms=this.platforms),s.some(i=>i.userData.windy)&&(n.userData.update=$a),n}};function Qu(e,t,a,o,s){e.userData.kitMat=t,e.castShadow=a&&t==="solid",e.receiveShadow=o&&t==="solid",t==="solid"?e.customDepthMaterial=Nn("depth"):e.renderOrder=t==="glow"?3:2,e.userData.windy=s?s.wind.some((n,i)=>i%4<2&&n>.5):!1,e.userData.windy&&(e.geometry.computeBoundingSphere(),e.geometry.boundingSphere.radius+=.6)}function $n(e,t){return t=Math.min(e,t),Array.from({length:t+1},(a,o)=>Math.round(o*e/t))}function $6(e){let t=new Z.BufferGeometry,a=s=>{let n=new Int8Array(s.length);for(let i=0;i<s.length;i++)n[i]=Math.round(s[i]);return n},o=s=>{let n=new Uint8Array(s.length);for(let i=0;i<s.length;i++)n[i]=Math.round(s[i]);return n};return t.setAttribute("position",new Z.BufferAttribute(new Float32Array(e.pos),3)),t.setAttribute("normal",new Z.BufferAttribute(a(e.nor),4,!0)),t.setAttribute("uv",new Z.BufferAttribute(new Float32Array(e.uv),2)),t.setAttribute("color",new Z.BufferAttribute(o(e.col),4,!0)),t.setAttribute("aMisc",new Z.BufferAttribute(o(e.misc),4,!1)),t.setAttribute("aWind",new Z.BufferAttribute(o(e.wind),4,!0)),t.setIndex(e.n>65535?new Z.BufferAttribute(new Uint32Array(e.idx),1):new Z.BufferAttribute(new Uint16Array(e.idx),1)),e.low.length<e.idx.length*.85&&(t.userData.low=e.n>65535?new Uint32Array(e.low):new Uint16Array(e.low)),t}function Nh(e,t,a){let o=new Z.Matrix4,s=a==null?[1,1,1]:typeof a=="number"?[a,a,a]:a;return o.compose(new Z.Vector3(...e||[0,0,0]),new Z.Quaternion().setFromEuler(new Z.Euler(...t||[0,0,0],"YXZ")),new Z.Vector3(...s)),o}function Nu(e,t,a,o){let s=e[a*3]-e[t*3],n=e[a*3+1]-e[t*3+1],i=e[a*3+2]-e[t*3+2],r=e[o*3]-e[t*3],l=e[o*3+1]-e[t*3+1],c=e[o*3+2]-e[t*3+2],h=n*c-i*l,f=i*r-s*c,d=s*l-n*r;return[h,f,d,Math.hypot(h,f,d)]}function $h(e,t,a,o){let s=Math.sin(Math.round(e*200)*12.9898+Math.round(t*200)*78.233+Math.round(a*200)*37.719+o*11.13)*43758.5453;return(s-Math.floor(s))*2-1}function Kt(e,t,a){let o=Math.floor(e),s=Math.floor(t),n=Math.floor(a),i=e-o,r=t-s,l=a-n,c=(m,g,b)=>{let x=Math.sin(m*127.1+g*311.7+b*74.7)*43758.5453;return(x-Math.floor(x))*2-1},h=m=>m*m*(3-2*m),f=h(i),d=h(r),p=h(l),u=J;return u(u(u(c(o,s,n),c(o+1,s,n),f),u(c(o,s+1,n),c(o+1,s+1,n),f),d),u(u(c(o,s,n+1),c(o+1,s,n+1),f),u(c(o,s+1,n+1),c(o+1,s+1,n+1),f),d),p)}function Uh(e,t){let a=e.elements,o=Math.atan2(-a[2],a[0]),s=Math.hypot(a[0],a[1],a[2]);return t.map(n=>{let i=a[0]*n.x+a[8]*n.z+a[12],r=a[2]*n.x+a[10]*n.z+a[14];return n.type==="box"?{type:"box",x:i,z:r,w:n.w*s,d:n.d*s,rot:(n.rot||0)+o}:{type:"circle",x:i,z:r,r:n.r*s}})}function Zu(e,t){let a=e.elements,o=Math.atan2(-a[2],a[0]),s=Math.hypot(a[0],a[1],a[2]);return t.map(n=>({...n,x:a[0]*n.x+a[8]*n.z+a[12],z:a[2]*n.x+a[10]*n.z+a[14],w:n.w*s,d:n.d*s,rot:(n.rot||0)+o,y:n.y*s+a[13],...n.y2!==void 0?{y2:n.y2*s+a[13]}:{}}))}function Yu(e,t){t.updateMatrix();for(let a of Zu(t.matrix,t.userData.platforms||[]))e.platform(a);return t}function W6(e){let t=0,a=0,o=0;for(let{g:d}of e)t+=d.attributes.position.count,a+=d.index.count,o+=d.userData.low?.length??d.index.count;let s={position:new Float32Array(t*3),normal:new Int8Array(t*4),uv:new Float32Array(t*2),color:new Uint8Array(t*4),aMisc:new Uint8Array(t*4),aWind:new Uint8Array(t*4)},n=t>65535?new Uint32Array(a):new Uint16Array(a),i=t>65535?new Uint32Array(o):new Uint16Array(o),r=0,l=0,c=0,h=new Z.Matrix3;for(let{g:d,M:p}of e){let u=d.attributes,m=u.position.count,g=u.position.array,b=u.normal.array;h.getNormalMatrix(p);for(let w=0;w<m;w++){xt.set(g[w*3],g[w*3+1],g[w*3+2]).applyMatrix4(p),s.position.set([xt.x,xt.y,xt.z],(r+w)*3),X0.set(b[w*4],b[w*4+1],b[w*4+2]).applyMatrix3(h).normalize();let y=(r+w)*4;s.normal[y]=X0.x*127,s.normal[y+1]=X0.y*127,s.normal[y+2]=X0.z*127}s.uv.set(u.uv.array,r*2),s.color.set(u.color.array,r*4),s.aMisc.set(u.aMisc.array,r*4),s.aWind.set(u.aWind.array,r*4);let x=d.index.array,v=p.determinant()<0;for(let w=0;w<x.length;w+=3)n[l+w]=x[w]+r,n[l+w+1]=x[w+(v?2:1)]+r,n[l+w+2]=x[w+(v?1:2)]+r;{let w=d.userData.low||x;for(let y=0;y<w.length;y++)i[c+y]=w[y]+r;c+=w.length}r+=m,l+=x.length}let f=new Z.BufferGeometry;return f.setAttribute("position",new Z.BufferAttribute(s.position,3)),f.setAttribute("normal",new Z.BufferAttribute(s.normal,4,!0)),f.setAttribute("uv",new Z.BufferAttribute(s.uv,2)),f.setAttribute("color",new Z.BufferAttribute(s.color,4,!0)),f.setAttribute("aMisc",new Z.BufferAttribute(s.aMisc,4,!1)),f.setAttribute("aWind",new Z.BufferAttribute(s.aWind,4,!0)),f.setIndex(new Z.BufferAttribute(n,1)),o<a*.85&&(f.userData.low=i),f}function Ju(e,{chunk:t=24,name:a="merged"}={}){let o={},s=new Z.Group,n=[],i=[],r=[],l=[],c=new Z.Vector3;for(let h of e){if(!h)continue;h.updateMatrix(),h.updateMatrixWorld(!0);let f=h.parent?h.parent.matrixWorld.clone().invert():new Z.Matrix4;h.userData.colliders&&n.push(...Uh(h.matrix,h.userData.colliders)),h.userData.platforms&&r.push(...Zu(h.matrix,h.userData.platforms));for(let u of h.userData.lights||[])xt.set(u.x,u.y,u.z).applyMatrix4(h.matrix),i.push({...u,x:xt.x,y:xt.y,z:xt.z});if(h.userData.update&&h.userData.update!==$a&&l.push(h.userData.update),h.userData.fadable){s.add(h);continue}let d=[],p=u=>{if(u!==h&&u.userData.moving){d.push(u);return}if(u.isInstancedMesh||u.isMesh&&!u.userData.kitMat||u.isSprite||u.isPoints){d.push(u);return}if(u.isMesh){let m=f.clone().multiply(u.matrixWorld);c.setFromMatrixPosition(h.matrix);let g=`${u.userData.kitMat}|${Math.floor(c.x/t)}|${Math.floor(c.z/t)}|${u.castShadow?1:0}`;(o[g]||=[]).push({g:u.geometry,M:m,windy:u.userData.windy,cast:u.castShadow})}u.children.forEach(p)};p(h);for(let u of d){let m=new Z.Group;f.clone().multiply(u.parent?u.parent.matrixWorld:G6).decompose(m.position,m.quaternion,m.scale),m.name=u.name+"@",m.add(u),s.add(m)}h.removeFromParent()}for(let h in o){let f=o[h],d=h.split("|")[0],p=new Z.Mesh(W6(f),Nn(d));Qu(p,d,f[0].cast,!0,null),p.userData.windy=f.some(u=>u.windy),p.geometry.computeBoundingSphere(),p.userData.windy&&(p.geometry.boundingSphere.radius+=.8),p.matrixAutoUpdate=!1,p.name=`${a}:${h}`,s.add(p)}return s.name=a,Object.assign(s.userData,{colliders:n,lights:i,platforms:r,update:(h,f,d)=>{$a(h,f,d);for(let p of l)p(h,f,d)}}),s}function ep(e,t,{variants:a=1,args:o={},cast:s=!0,name:n}={}){let i=new Z.Group,r=[],l=[];a=Math.max(1,Math.min(a,t.length));for(let c=0;c<a;c++){let h=typeof e=="function"?e({seed:11+c*7,...o}):e;h.updateMatrixWorld(!0);let f=t.filter((p,u)=>u%a===c),d=[];for(let p of f){let u=p.s??1,m=Nh([p.x||0,p.y||0,p.z||0],[p.rx||0,p.rot||0,p.rz||0],u);d.push(m),r.push(...Uh(m,h.userData.colliders||[]));for(let g of h.userData.lights||[])xt.set(g.x,g.y,g.z).applyMatrix4(m),l.push({...g,x:xt.x,y:xt.y,z:xt.z})}h.traverse(p=>{if(!p.isMesh)return;let u=new Z.InstancedMesh(p.geometry,p.material,f.length);d.forEach((m,g)=>u.setMatrixAt(g,N6.multiplyMatrices(m,p.matrixWorld))),f.some(m=>m.tint)&&f.forEach((m,g)=>u.setColorAt(g,Ms.set(m.tint||"#fff").convertLinearToSRGB())),u.castShadow=s&&p.castShadow,u.receiveShadow=p.receiveShadow,u.customDepthMaterial=p.customDepthMaterial,u.renderOrder=p.renderOrder,u.computeBoundingSphere(),u.boundingSphere.radius+=.8,u.userData.cull=!0,i.add(u)})}return i.name=n||"instanced",Object.assign(i.userData,{colliders:r,lights:l,update:$a}),i}var N6=new Z.Matrix4,G6=new Z.Matrix4;function tp(e){let t=0,a=0;return e.traverse(o=>{o.isMesh&&(a++,t+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1))}),{tris:Math.round(t),calls:a}}function ap(e,t,a,o=0,s=0,n=1){return e.position.set(t,s,a),e.rotation.y=o,e.scale.setScalar(n),e}var Xh={};X(Xh,{DOOR:()=>Pt,FLW:()=>zo,FONT:()=>_s,GOODS:()=>L0,HUA:()=>Pr,JIAMA:()=>q0,LETTER:()=>T0,MUR:()=>Fe,PAL:()=>B,POSTER:()=>C0,SCREEN:()=>Un,WIN:()=>Q0,bambooStems:()=>Vn,boardP:()=>Qt,boardRect:()=>On,brushText:()=>ne,clothP:()=>Z0,columnP:()=>Wa,flowersOn:()=>Tt,jiamaString:()=>qo,lanternP:()=>nt,letterString:()=>Br,make:()=>I,potP:()=>x0,rep:()=>kt,rosette:()=>Xn,signRect:()=>ve});var B={wall:"#fffcf4",wallOld:"#ece3d0",tile:"#b9bfc0",tileOld:"#b3b2a6",wood:"#94613d",woodDark:"#643f29",woodRed:"#8e3f2a",woodOld:"#a58a6c",woodPale:"#d2a876",stone:"#c9c3b6",stoneDark:"#9b968c",brick:"#aab2b6",indigo:"#24446f",indigoDeep:"#182f52",cinnabar:"#c8402f",ochre:"#e0a83a",cream:"#f3ecdc",ink:"#1c1a1a",moss:"#5d7a52",post:"#2f7d4f",leaf:"#4f7d3d",leaf2:"#a3b957",bark:"#7d6a57",metal:"#8b9092",dark:"#33302e",rope:"#b79a6b",gold:"#d9ae58",paper:"#f1e6c8",warmGlow:"#ffd08a"},I=(e,t)=>(a={})=>{let o=new Be(a.seed??1);return t(o,a),o.build(e)},Ue=(e,t,a,o)=>[e/512,1-o/512,a/512,1-t/512],Fe={A:Ue(0,1,512,103),B:Ue(0,105,512,167),C:Ue(0,169,512,207),D:Ue(0,209,512,255),gable:Ue(3,260,253,509),scene:Ue(263,261,505,383),round1:Ue(265,391,375,501),round2:Ue(391,391,501,501)},Q0=[Ue(1,1,255,255),Ue(257,1,511,255),Ue(1,257,255,511),Ue(257,257,511,511)],Pt=[0,1,2,3].map(e=>Ue(e*128+1,1,e*128+127,511)),q0=Array.from({length:16},(e,t)=>Ue(t%8*64+2,Math.floor(t/8)*112+2,t%8*64+62,Math.floor(t/8)*112+110)),T0=Array.from({length:8},(e,t)=>Ue(t%4*128+2,224+Math.floor(t/4)*88+2,t%4*128+126,224+Math.floor(t/4)*88+86)),C0=[0,1,2,3].map(e=>Ue(e*128+3,403,e*128+125,509)),Un=[Ue(1,1,255,255),Ue(257,1,511,255),Ue(1,257,255,511),Ue(257,257,511,511)],L0=Un,Pr=[Ue(1,1,255,255),Ue(257,1,511,255),Ue(1,257,255,511),Ue(257,257,511,511)],zo=[Ue(2,2,254,254),Ue(258,2,510,254),Ue(2,258,254,510),Ue(258,258,510,510)],kt=(e,t)=>[e[0],e[1],e[0]+(e[2]-e[0])*t,e[3]];function nt(e,{p:t=[0,0,0],s:a=1,color:o="#d8452f",drop:s=.25,long:n=!1,text:i="",glow:r=1.7,light:l=!0}={}){let c=(n?.62:.4)*a,h=(n?.17:.25)*a,f=e.rng();e.at(t,d=>{let p=(u,m)=>Math.min(.5,-m*.3+.02);d.with({bend:p,ph:f},()=>{d.tube([[0,0,0],[0,-s,0]],.012,4,{c:B.dark,caps:!1});let u=-s-c,m=5,g=[];for(let b=0;b<=m;b++){let x=b/m;g.push([h*(.5+.5*Math.pow(Math.sin(Math.PI*te(x,.03,.97)),.6)),u+x*c])}d.lathe(g,10,{c:o,g:r,l:"fabric",uv:1,ro:.7,sh:(b,x,v)=>.86+.2*Math.abs(Math.cos(Math.atan2(b,v)*5))});for(let b of[u-.035*a,u+c-.01*a])d.cyl(h*.52,h*.52,.045*a,8,{p:[0,b,0],c:"#3b2a1e",bev:.006});d.tube([[0,u,0],[0,u-.2*a,0]],.018*a,5,{c:B.ochre}),i&&d.grid((b,x)=>{let v=(b-.5)*1.5,w=(x-.5)*h*1.25,y=h*(1-.18*Math.pow(2*w/c,2))+.012;return[Math.sin(v)*y,u+c/2+w,Math.cos(v)*y]},6,4,{l:"sign",c:"#fff",rect:ve(`lan|${i}`,100,96,(b,x,v)=>{b.clearRect(-3,-3,x+6,v+6),ne(b,i,x/2,v/2,82,"#2a120c")})})}),l&&d.light(0,-s-c/2,.1,"#ffb066",1.1*a,6)})}function Qt(e,t,{p:a=[0,0,0],r:o,w:s=2,h:n=.6,style:i="wood",sub:r="",vertical:l=!1,glow:c=.35,tilt:h=.12}={}){e.at(a,o||[h,0,0],f=>{let d={wood:"#5a3823",dark:"#2b2320",red:"#7e2a1f",indigo:"#1d355a",white:"#a98a62",paper:"#a98a62",green:"#29503a",light:"#9a7046",neon:"#201c2a"}[i]||"#5a3823";f.box(s+.09,n+.09,.07,{p:[0,-.045,0],c:d,l:"wood",bev:.02}),f.quad(s,n,{p:[0,0,.041],l:"sign",rect:On(t,{style:i,w:Math.round(te(l?100:s/n*96,72,560)),h:Math.round(l?te(n/s*100,100,480):96),sub:r,vertical:l}),g:c,ro:.6})})}function qo(e,{p:t=[0,0,0],r:a,w:o=3,n:s=0,s:n=.26,sag:i=.08,seed:r=0}={}){let l=e.rng,c=s||Math.round(o/(n*1.25));e.at(t,a||[0,0,0],h=>{let f=d=>-i*4*d*(1-d);h.tube(Array.from({length:7},(d,p)=>[(p/6-.5)*o,f(p/6),0]),.008,3,{c:B.rope,caps:!1});for(let d=0;d<c;d++){let p=(d+.5)/c,u=n*l.range(.85,1.1),m=l();h.grid((g,b)=>[(p-.5)*o+(g-.5)*u,f(p)-(1-b)*u*1.7,(1-b)*(1-b)*.05*(l()>2,1)],1,2,{l:"papers",rect:q0[Math.floor(l()*16)],bend:(g,b)=>te(-b*.9,0,.6),fl:(g,b)=>te(-b*.14,0,.1),ph:m,g:.12,r:[0,l.range(-.25,.25),l.range(-.05,.05)]})}})}function Br(e,t,a,{n:o=9,s=.24,sag:n=.18}={}){let i=e.rng,r=c=>[J(t[0],a[0],c),J(t[1],a[1],c)-n*4*c*(1-c),J(t[2],a[2],c)];e.tube(Array.from({length:9},(c,h)=>r(h/8)),.009,3,{c:B.rope,caps:!1});let l=Math.atan2(-(a[2]-t[2]),a[0]-t[0]);for(let c=0;c<o;c++){let h=r((c+.5)/o),f=s*i.range(.8,1.15),d=i()<.35;e.at(h,[0,l+i.range(-.2,.2),i.range(-.09,.09)],p=>{p.quad(f*(d?.9:1.15),f*.78,{p:[0,-f*.78+.01,.006],l:"papers",rect:d?C0[Math.floor(i()*4)]:T0[Math.floor(i()*8)],bend:.12,fl:.03,ph:i(),g:.12}),p.box(.022,.06,.022,{p:[0,-.03,.01],c:B.woodPale,bev:0})})}}function Z0(e,{p:t=[0,0,0],r:a,w:o=.9,h:s=.7,color:n=B.indigo,pattern:i="plain",text:r="",split:l=1,rod:c=!0,fg:h="#f3ecdc",sway:f=.9,scallop:d=!1}={}){e.at(t,a||[0,0,0],p=>{let u=p.rng();c&&p.tube([[-o/2-.08,0,0],[o/2+.08,0,0]],.022,6,{c:B.wood});for(let m=0;m<l;m++){let g=o/l-(l>1?.03:0),b=((m+.5)/l-.5)*o,x=r?ve(`cl|${r}|${n}|${h}|${o}x${s}|${l}|${m}`,Math.round(te(g*200,60,320)),Math.round(te(s*200,60,420)),(w,y,k)=>{w.fillStyle=n,w.fillRect(-3,-3,y+6,k+6);for(let q=0;q<50;q++)w.fillStyle=`rgba(255,255,255,${.04*(q%3)})`,w.fillRect(0,q*k/50,y,1);let M=[...r],T=l>1?[M[m]??""]:M,z=k>y*1.2;w.strokeStyle=h,w.globalAlpha=.6,w.lineWidth=3,w.strokeRect(y*.06,k*.05,y*.88,k*.9),w.globalAlpha=1,ne(w,T.join(""),y/2,k/2,z?Math.min(y*.7,k*.8/T.length):Math.min(k*.6,y*.84/T.length),h,{vertical:z})}):[m/l,0,(m+1)/l,Math.min(1,s/o)].map((w,y)=>(y%2,w)),v=!r;p.grid((w,y)=>[b+(w-.5)*g,-(1-y)*(s+(d?.05*Math.abs(Math.sin(w*9.4)):0)),.02*Math.sin(w*7+m)*(1-y)],3,5,{l:v?"dye:"+i:"sign",c:v?n:"#fff",rect:v&&s>o?[x[0],0,x[2],s/o]:x,bend:(w,y)=>te(-y*f*.35,0,1.2),fl:(w,y)=>te(-y*.07,0,.09),ph:u+m*.13,ro:.95})}})}function x0(e,{p:t=[0,0,0],s:a=1,kind:o="camellia",pot:s=null}={}){let n=e.rng,i=s||n.pick(["#b5613c","#a9563a","#5f7f86","#e3dccb","#3f5f7c"]);e.at(t,[0,n()*6,0],a,r=>{if(r.lathe([[0,0],[.11,0],[.13,.02],[.18,.24],[.2,.25],[.2,.3],[.17,.3],[.16,.26],[0,.25]],10,{c:i,ro:.7,l:"plaster",uv:1,sh:[0,.7,.3,1.05]}),o==="camellia"&&(r.tube([[0,.25,0],[.02,.45,.01]],.02,5,{c:B.bark}),r.leaves(0,.62,0,.24,.26,.24,12,.3,{l:"leafS",c:"#2f5a35",c2:"#6f9a4c",windH:2}),Tt(r,0,.62,0,.25,.27,7,.075,[B.cinnabar,"#e2607a","#f4e9e2"])),o==="succulent")for(let l=0;l<7;l++)Xn(r,n.range(-.1,.1),.28,n.range(-.1,.1),n.range(.05,.1),n.pick(["#8fb58a","#b98fa0","#7fa7a0","#c7c48a"]));if(o==="herb"&&r.leaves(0,.4,0,.2,.18,.2,9,.28,{l:"fan",c:"#3f7238",c2:"#8dbb55",windH:2}),o==="orchid")for(let l=0;l<6;l++){let c=n()*6.28;r.quad(.4,.5,{p:[0,.24,0],r:[.25,c,0],l:"flowers",rect:zo[3],c:"#5d8a45",bend:(h,f)=>f*.2,ph:n()})}o==="cactus"&&(r.blob(.09,.2,.09,{p:[0,.44,0],c:"#5d8a55",seg:8}),r.blob(.05,.09,.05,{p:[.1,.46,0],c:"#6d9a5f",seg:6})),o==="bamboo"&&Vn(r,4,.12,1.1,.014,5,.34)})}function Vn(e,t,a,o,s,n,i){let r=e.rng;for(let l=0;l<t;l++){let c=r()*6.28,h=Math.sqrt(r())*a,f=o*r.range(.8,1.15),d=Math.cos(c)*h,p=Math.sin(c)*h,u=r.range(-.12,.12)*o,m=r.range(-.1,.1)*o,g=r.pick(["#7f9a4a","#93a955","#6b8a42"]),b=r(),x=[0,.33,.66,1].map(w=>[d+u*w*w,f*w,p+m*w*w]),v=(w,y)=>y/o*(y/o)*.14*o;e.tube(x,w=>s*(1-w*.6),5,{c:g,bend:v,ph:b,sh:(w,y)=>Math.abs(y/o*9%1)<.12?.7:1,div:9});for(let w=0;w<n;w++){let y=.42+.58*(w/n),k=f*y;e.quad(i*1.4,i*1.2,{p:[d+u*y*y,k-i*.75,p+m*y*y],r:[r.range(-.3,.3),r()*6.28,0],l:"bamboo",rect:[0,0,1,1],c:ie("#4f7a35","#a5c05a",y*r.range(.6,1.1)),bend:(M,T)=>((k+T)/o)**2*.16*o,fl:.05,ph:b,nfn:()=>[.2,.8,.5]})}}}function Xn(e,t,a,o,s,n){for(let r=0;r<2;r++)for(let l=0;l<6;l++){let c=l/6*6.283+r*.5,h=s*(r?.62:1);e.blob(h*.42,h*.16,h*.6,{p:[t+Math.sin(c)*h*.55,a+s*.25+r*s*.22,o+Math.cos(c)*h*.55],r:[-.5-r*.35,c,0],c:n,seg:5,rings:3,sh:(f,d,p)=>.8+p/h*.5})}}function Tt(e,t,a,o,s,n,i,r,l,c=!0,h=s){let f=e.rng;for(let d=0;d<i;d++){let p=(d+.5)/i,u=c?1-1.3*p:1-2*p,m=d*2.4+f(),g=Math.sqrt(Math.max(0,1-u*u)),b=f.pick(l),x=r*f.range(.8,1.25);e.at([t+Math.sin(m)*g*s,a+u*n,o+Math.cos(m)*g*h],[-Math.asin(te(u,-.6,.95))*.8,m,0],v=>{v.lathe([[0,0],[x*.5,x*.2],[x,x*.52],[x*.78,x*.46],[0,x*.22]],7,{r:[1.57,0,0],c:b,bend:.1,sh:(w,y,k)=>.75+Math.hypot(w,k)/x*.4}),v.blob(x*.24,x*.24,x*.24,{p:[0,0,x*.35],c:"#f0c04a",seg:5,rings:3,bend:.1})})}}function Wa(e,t,a,o,{y:s=0,r:n=.13,color:i=B.woodRed,base:r=!0}={}){r&&e.lathe([[0,0],[n*1.9,0],[n*1.95,.07],[n*1.55,.13],[n*1.7,.2],[n*1.15,.27],[0,.27]],10,{p:[t,s,a],c:B.stone,l:"rock",uv:1.2,sh:[0,.72,.25,1]}),e.lathe([[n,r?.24:0],[n*1.02,o*.4],[n*.9,o]],9,{p:[t,s,a],c:i,l:"wood",uv:.8,ro:.65,sh:(l,c)=>J(.82,1.05,te(c/.8))*J(1,.68,te((c-o+.7)/.7))})}var a2={};X(a2,{bougainP:()=>To,bougainvillea:()=>rp,doorP:()=>Qh,flowersOn:()=>Tt,gableRoofP:()=>Ga,gateHouse:()=>cp,gateHouseP:()=>Jh,house:()=>np,houseP:()=>jr,pentP:()=>Hr,railP:()=>zs,ridgeP:()=>Dr,shopFront:()=>ip,shopFrontP:()=>Zh,slopeP:()=>Y0,steps:()=>dp,stoneBridge:()=>up,wall:()=>t2,wallP:()=>e2,wallPost:()=>fp,windowP:()=>va,windowWall:()=>hp,zhaobi:()=>lp,zhaobiP:()=>Yh});var sp=e=>.7*e+.3*e*e;function Y0(e,{w:t,run:a,rise:o,y:s,lift:n=.22,ridgeLift:i=.16,pitch:r=.25,nv:l=4,fine:c=!0,color:h=B.tile,wadang:f=!0,snow:d=0,z:p=0}){let u=Math.max(4,Math.round(t/r)),m=t/u,g=c?[[0,0],[.12,.8],[.25,1],[.38,.8],[.5,0],[.75,-.3]]:[[0,0],[.25,1],[.5,0]],b=.06,x=(R,P)=>s+o*sp(P)+n*Math.pow(Math.abs(2*R/t),5)*(1-P)*(1-P)+i*Math.pow(Math.abs(2*R/t),3)*P,v=[];for(let R=0;R<u;R++)for(let[P,L]of g)v.push([R*m+P*m-t/2,L,(R+P)/8]);v.push([t/2,0,u/8]);let w=v.length-1,y=Math.hypot(a,o),k=l,M=(R,P)=>{let[L,H]=v[R];return[L,x(L,P)+H*b,p-a*P+n*.7*Math.pow(Math.abs(2*L/t),6)*(1-P)*(1-P)]},T=[],z=[],q=[];for(let R=0;R<=k;R++)for(let P=0;P<=w;P++)T.push(...M(P,R/k)),z.push(v[P][2],R/k*y/2);for(let R=0;R<k;R++)for(let P=0;P<w;P++){let L=R*(w+1)+P;q.push(L,L+1,L+w+1,L+1,L+w+2,L+w+1)}e.mesh(T,z,q,{l:"roof",uv:1,c:h,ro:.72,snow:d,cf:(R,P,L)=>{let H=(p-L)/a,N=Math.sin(R*1.3+2)*Math.sin(L*1.7+R*.4);return ie(h,N>0?"#cfc8b4":"#8f999c",Math.abs(N)*.4+(H<.12?.08:0))}});let E=8,C=(R,P,L)=>{let H=(R-.5)*t,N=M(Math.round(R*w),0);return[H,x(H,0)+P,N[2]+L]};if(e.grid((R,P)=>C(R,P?-.01:-.15,P?-.01:-.05),E,1,{c:B.woodDark,l:"wood",sh:()=>.8}),e.grid((R,P)=>{let L=C(R,-.13,-.04);return[L[0],J(L[1],L[1]+o*.3,P),J(L[2],p-a*.45,P)]},E,1,{c:"#6b4a34",l:"plank",sh:()=>.5}),f)for(let R=0;R<u;R++){let P=(R+.25)*m-t/2,L=C((P+t/2)/t,0,.012),H=m*.3,N=[L[0],L[1]+.005,L[2]+.012],j=[0,0],K=[];for(let F=0;F<7;F++){let G=F/7*6.283;N.push(L[0]+Math.sin(G)*H,L[1]+.005+Math.cos(G)*H,L[2]),j.push(0,0),K.push(0,1+(F+1)%7,1+F)}e.mesh(N,j,K,{c:"#c3c4bd",ro:.7});let U=(R+.75)*m-t/2,A=C((U+t/2)/t,0,.01);e.mesh([A[0]-m*.24,A[1]-.005,A[2],A[0]+m*.24,A[1]-.005,A[2],A[0],A[1]-.11,A[2]+.01],[0,0,0,0,0,0],[0,2,1],{c:"#b2b5b0",ro:.7})}return{H:x,at:M}}function Dr(e,{w:t,y:a,z:o=0,ridgeLift:s=.16,h:n=.26,horn:i=.34,center:r=!0,snow:l=0}){let h=t/2+.06,f=m=>s*Math.pow(Math.abs(m/h),3),d=[],p=[],u=[];for(let m=0;m<=12;m++){let g=(m/12-.5)*2*h,b=i*Math.pow(Math.abs(g/h),9);p.push([g,a+f(g)-.06]),d.push([g,a+f(g)+n+b]),u.push([g*1.03,a+f(g)+n+b*1.25+.09])}e.extrude([...p,...d.slice().reverse()],.2,{p:[0,0,o],c:"#ebe5d6",l:"plaster",uv:.7,bev:.02,snow:l,sh:(m,g)=>J(.75,1,te((g-a)/.15))}),e.extrude([...d.map(([m,g])=>[m*1.015,g-.01]),...u.reverse()],.28,{p:[0,0,o],c:"#8b9395",l:"roof",uv:.5,bev:.025,snow:l}),r&&e.lathe([[0,0],[.13,.02],[.09,.1],[.15,.2],[.08,.32],[.05,.42],[0,.5]],8,{p:[0,a+n+.05,o],c:"#7d8689",ro:.6})}function Ga(e,{w:t,d:a,y:o,rise:s,over:n=.55,side:i=.18,lift:r=.22,ridgeLift:l=.16,snow:c=0,color:h,fineBack:f=!1,center:d=!0,nv:p=4,gable:u=!0,horn:m=.34}){let g=t+i*2,b=a/2+n,x={w:g,run:b,rise:s,y:o,lift:r,ridgeLift:l,color:h,snow:c,nv:p},v;e.at([0,0,0],()=>{v=Y0(e,{...x,z:b}).H}),e.at([0,0,0],[0,Math.PI,0],()=>Y0(e,{...x,z:b,nv:2,fine:f,wadang:f})),Dr(e,{w:g-.1,y:o+s,ridgeLift:l,center:d,snow:c,horn:m});for(let w of[-1,1]){for(let y of[1,-1])e.tube(Array.from({length:6},(k,M)=>{let T=M/5;return[w*(g/2-.05),v(g/2,T)+.09,y*b*(1-T)+y*r*.6*(1-T)**2]}),.095,6,{c:"#a3aaab",l:"roof",uv:.6,snow:c});if(u){let y=t/2,k=[];for(let M=0;M<=8;M++){let T=(M/8-.5)*a,z=1-Math.abs(T)/b;k.push([T,o+s*sp(z)-.04])}e.at([w*(y-.085),0,0],[0,w*Math.PI/2,0],()=>{e.extrude([[-a/2,o-.3],[a/2,o-.3],...k.map(([T,z])=>[T,z]).reverse()],.2,{c:B.wall,l:"plaster",bev:.01});let M=Math.min(1.5,s*1.1);e.quad(M,M,{p:[0,o+s*.3-M*.32,.115],l:"mural",rect:Fe.gable})})}}return v}function Hr(e,{w:t,run:a=.7,rise:o=.4,y:s,z:n=0,lift:i=.12,snow:r=0,brackets:l=0,color:c}){Y0(e,{w:t,run:a,rise:o,y:s,z:n+a,lift:i,ridgeLift:i*.4,nv:2,snow:r,color:c}),e.box(t-.04,.14,.14,{p:[0,s+o-.03,n+.04],c:"#e4ded0",l:"plaster",bev:.03,snow:r});for(let h=0;h<l;h++){let f=((h+.5)/l-.5)*(t-.5);e.extrude([[0,-.42],[.07,-.42],[.12,-.2],[a*.8,.02],[a*.8,.1],[0,.1]],.09,{p:[f,s+.05,n],r:[0,-Math.PI/2,0],c:B.wood,l:"wood"})}}var Na=e=>(t,a)=>J(.8,1,Gn(0,.9,a))*J(1,.74,Gn(e-.55,e,a));function op(e,t,a,o,{y:s=0,foot:n=.65,footL:i="ashlar",pier:r=!0,color:l=B.wall,band:c=!0,back:h=!1}={}){if(e.box(t,a,o,{p:[0,s,0],c:l,l:"plaster",uv:.45,bev:.03,skip:"bt",sh:Na(a)}),n&&e.box(t+.1,n,o+.1,{p:[0,s-.02,0],c:i==="pebble"?"#cfc3b0":B.stone,l:i,uv:.5,bev:.04,skip:"b",sh:[0,.74,n,1.02]}),r)for(let f of[-1,1])e.box(.36,a-n,o+.07,{p:[f*(t/2-.15),s+n-.02,0],c:B.brick,l:"brick",uv:.55,bev:.02,skip:"bt",sh:(d,p)=>Na(a)(d,p+n)});if(c){let d=t-.7;e.quad(d,.44,{p:[0,s+a-.44-.38,o/2+.012],l:"mural",rect:kt(Fe.A,Math.max(1,Math.round(d/2.2))),sh:()=>.93}),e.quad(d,.13,{p:[0,s+a-.44-.53,o/2+.014],l:"mural",rect:kt(Fe.C,Math.max(1,Math.round(d/1.7)))});for(let p of[-1,1])e.at([p*(t/2),0,0],[0,p*Math.PI/2,0],()=>{e.quad(o-.1,.44,{p:[0,s+a-.44-.38,.012],l:"mural",rect:kt(Fe.A,Math.max(1,Math.round(o/2.2))),sh:()=>.93}),e.quad(o-.1,.13,{p:[0,s+a-.44-.53,.014],l:"mural",rect:kt(Fe.C,Math.max(1,Math.round(o/1.7)))})})}}function va(e,{p:t=[0,0,0],r:a,w:o=1.1,h:s=1.1,kind:n=0,glow:i=1.5,sill:r=!0,hood:l=!1,shutters:c=0,flower:h=!1}){e.at(t,a||[0,0,0],()=>{if(e.box(o+.16,s+.16,.08,{p:[0,-.08,0],c:B.woodDark,l:"wood",bev:.015,skip:"k"}),e.quad(o,s,{p:[0,0,.046],l:"window",rect:Q0[n],g:i,sh:[0,1.02,s,.86]}),r&&e.box(o+.34,.09,.2,{p:[0,-.16,.05],c:B.stone,l:"rock",bev:.02}),l&&e.box(o+.34,.1,.18,{p:[0,s+.07,.05],c:B.wood,l:"wood",bev:.02}),c)for(let f of[-1,1])e.box(o*.5,s,.045,{p:[f*(o*.5+o*.25*Math.cos(c)),0,.06+o*.25*Math.sin(c)],r:[0,-f*c,0],c:"#4b7186",l:"plank",uv:.6,bev:.01});h&&(e.box(o*.92,.16,.2,{p:[0,-.1,.17],c:"#8a5a3a",l:"plank",uv:1}),e.leaves(0,.13,.18,o*.42,.13,.13,9,.3,{l:"leafS",c:"#3f6a35",c2:"#8fb055"}),Tt(e,0,.13,.2,o*.4,.17,9,.055,["#e2607a","#c8402f","#f4e9e2","#e0a83a"],!0,.16))})}function U6(e,{x:t=0,y:a=0,z:o=0,w:s,h:n,n:i,glow:r=1.4,kind:l=0,open:c=-1}){let h=s/i;for(let f=0;f<i;f++){let d=t+(f+.5)*h-s/2;if(f===c){e.box(h,n,.05,{p:[d-h/2,a,o-h/2],r:[0,1.4,0],c:B.wood,l:"wood",bev:.01}),e.quad(h,n,{p:[d,a,o-.6],c:"#6b4a30",g:.7});continue}e.quad(h*.985,n,{p:[d,a,o+f%2*.02],l:"door",rect:Pt[(l+(f%2,0))%4],g:r,sh:[0,.86,n,.9]})}}function Qh(e,{p:t=[0,0,0],r:a,w:o=1.5,h:s=2.25,head:n=!0,leaf:i=2,couplet:r="",step:l=!0,z:c=0,glow:h=.2,lantern:f=!1}){e.at(t,a||[0,0,0],()=>{e.box(o+.5,s+.28,.16,{p:[0,0,0],c:B.brick,l:"brick",uv:.55,bev:.02,skip:"k"}),e.box(o+.18,s+.12,.2,{p:[0,0,.02],c:B.woodDark,l:"wood",bev:.02,skip:"k"});for(let d of[-1,1])e.quad(o/2-.012,s,{p:[d*o/4,0,.128],s:[d<0?1:-1,1,1],l:"door",rect:Pt[i],g:i===2?0:h*5,sh:[0,.8,s,.92]});if(l)for(let d=0;d<2;d++)e.box(o+.9-d*.3,.1,.5-d*.22,{p:[0,d*.1-.02,.36-d*.1],c:B.stone,l:"flag",uv:.6,bev:.025});for(let d of[-1,1])e.lathe([[0,0],[.13,0],[.15,.1],[.1,.16],[.14,.24],[.15,.32],[.08,.42],[0,.44]],8,{p:[d*(o/2+.12),0,.24],c:B.stone,l:"rock",uv:1,sh:[0,.7,.3,1]});if(r){let[d,p,u]=r.split("|");[[d,1],[p,-1]].forEach(([m,g])=>m&&e.quad(.2,1.35,{p:[g*(o/2+.17),.62,.135],l:"sign",rect:ve("cp|"+m,44,300,(b,x,v)=>{b.fillStyle="#b9352a",b.fillRect(-3,-3,x+6,v+6);for(let w=0;w<30;w++)b.fillStyle=`rgba(255,190,120,${.05*(w%3)})`,b.fillRect(0,w*10,x,2);ne(b,m,x/2,v/2,Math.min(36,280/[...m].length),"#1d1210",{vertical:!0})})})),u&&e.quad(1,.22,{p:[0,s+.03,.135],l:"sign",rect:ve("cpt|"+u,200,44,(m,g,b)=>{m.fillStyle="#b9352a",m.fillRect(-3,-3,g+6,b+6),ne(m,u,g/2,b/2,34,"#1d1210",{spacing:1.25})})})}if(n&&(Hr(e,{w:o+1.05,run:.55,rise:.36,y:s+.42,lift:.2,brackets:2}),e.quad(o+.4,.26,{p:[0,s+.26,.1],l:"mural",rect:Fe.B})),f)for(let d of[-1,1])nt(e,{p:[d*(o/2+.28),s+.42,.55],s:.85})})}function zs(e,{x:t=0,y:a=0,z:o=0,w:s,h:n=.8,color:i=B.woodRed,n:r=0}){let l=r||Math.round(s/.22);e.box(s,.07,.09,{p:[t,a+n-.07,o],c:i,l:"wood",bev:.02}),e.box(s,.06,.06,{p:[t,a+.1,o],c:i,l:"wood",bev:0}),e.box(s,.05,.05,{p:[t,a+n*.62,o],c:i,bev:0});for(let c=0;c<=l;c++)e.box(.04,n-.1,.04,{p:[t+(c/l-.5)*(s-.05),a+.05,o],c:i,bev:0,sh:()=>.92})}function jr(e,t={}){let{w:a=6,d:o=4.4,floors:s=1,shop:n="",snow:i=0,lantern:r=!0,couplet:l="",bougain:c=!1,foot:h="ashlar",door:f=!0,old:d=!1}=t,p=t.style||(n?"shop":"wall"),u=e.rng,m=3.1,g=s>1?2.5:0,b=m+g+(s>1?0:.25),x=o*.25,v=Math.max(2,Math.round(a/2.1)),w=d?B.wallOld:B.wall,y=o/2;e.hit("box",0,0,a,o);let k=p==="wood"?.95:0;if(!k)op(e,a,b,o,{footL:h,color:w});else{e.at([0,0,-k/2],()=>op(e,a,b,o-k,{footL:h,color:w,band:!1}));for(let z of[-1,1])e.box(.3,b,k+.1,{p:[z*(a/2-.15),0,y-k/2],c:w,l:"plaster",skip:"bt",sh:Na(b)}),e.box(.36,b-.6,.12,{p:[z*(a/2-.15),.6,y],c:B.brick,l:"brick",uv:.55}),e.box(.42,.62,k+.14,{p:[z*(a/2-.15),0,y-k/2],c:B.stone,l:"ashlar",uv:.5});e.box(a+.1,.16,k+.2,{p:[0,0,y-k/2+.05],c:B.stone,l:"flag",uv:.5,bev:.03});for(let z=1;z<v;z++)Wa(e,(z/v-.5)*(a-.5),y-.12,b-.12,{y:.12});e.box(a-.4,.24,.12,{p:[0,b-.34,y-.12],c:B.wood,l:"wood"}),e.quad(a-.6,.22,{p:[0,b-.33,y-.05],l:"mural",rect:kt(Fe.B,Math.round(a/2.2))});for(let z=0;z<v;z++){let q=(a-.5)/v,E=((z+.5)/v-.5)*(a-.5);e.extrude([[-q/2,0],[-q/2,-.4],[-q/2+.12,-.36],[-q/2+.3,-.1],[q/2-.3,-.1],[q/2-.12,-.36],[q/2,-.4],[q/2,0]],.05,{p:[E,b-.34,y-.1],c:"#a5744a",l:"wood"})}}let M=y-k,T=a-.75;if(p==="wood")for(let z=0;z<v;z++){let q=T/v,E=((z+.5)/v-.5)*T;e.box(q-.02,2.62,.08,{p:[E,.14,M+.02],c:B.woodDark,l:"wood",bev:.01,skip:"k"}),U6(e,{x:E,y:.16,z:M+.075,w:q-.16,h:2.4,n:Math.max(3,Math.round(q/.52)),kind:z%2})}else if(p==="shop")Zh(e,{w:T,h:2.5,z:y,sign:n,kind:t.kind,open:t.open??!0,signStyle:t.signStyle,banner:t.banner,awning:t.awning,goods:t.goods,seed:t.seed});else{let z=t.doorX??(a>5?-a*.2:0);f&&Qh(e,{p:[z,0,y],couplet:l,lantern:!1});let q=a>5?[a*.24]:f?[]:[0];a>8&&q.push(a*.4),f||q.push(-a*.24),q.forEach((E,C)=>va(e,{p:[E,1.05,y+.02],w:1.25,h:1.05,kind:(C+(t.seed||0))%3,hood:!0,flower:u()<.55})),r&&f&&nt(e,{p:[z+1.12,2.55,y+.42],s:.9})}if(s>1){let z=m+.12;p!=="wood"?(e.box(a+.06,.16,o+.06,{p:[0,m-.1,0],c:B.brick,l:"brick",uv:.6,bev:.02}),p!=="shop"&&Hr(e,{w:a-.2,run:.5,rise:.3,y:m-.12,z:y,lift:.1,snow:i})):(e.box(a-.4,.2,k,{p:[0,m-.18,y-k/2],c:B.wood,l:"wood"}),zs(e,{w:a-.5,y:m,z:y-.12}));let q=p==="wall"?Math.max(2,v-1):v,E=p==="wall"?a-1.2:T;if(p==="wall")for(let C=0;C<q;C++)va(e,{p:[((C+.5)/q-.5)*E,z+.42,y+.02],w:1.15,h:.95,kind:(C+(t.seed||0))%3,flower:u()<.35,glow:u()<.75?1.5:.1});else{e.box(E,1.5,.08,{p:[0,z+.12,M+.02],c:B.woodDark,l:"wood",bev:.01,skip:"k"}),e.box(E,.4,.06,{p:[0,z+.12,M+.05],c:B.wood,l:"plank",uv:.8,bev:.01});let C=Math.round(E/.72),R=E/C;for(let P=0;P<C;P++)e.quad(R*.95,1.05,{p:[((P+.5)/C-.5)*E,z+.54,M+.075],l:"window",rect:Q0[(Math.floor(P/2)+(t.seed||0))%2],g:u()<.7?1.4:.15,sh:[0,1,1,.85]})}}if(Ga(e,{w:a,d:o,y:b,rise:x,over:.45,snow:i,color:d?B.tileOld:B.tile,horn:s>1?.4:.32}),p!=="wall")for(let z=0;z<(r?2:0);z++)nt(e,{p:[(z?1:-1)*a*.33,p==="shop"&&s>1?m-.02:b-.05,y+.4],s:.95});c&&To(e,{p:[a/2-.5,0,y+.1],h:b-.2,w:2.2})}var np=I("house",jr);function Zh(e,{w:t=5,h:a=2.5,z:o=0,sign:s="小店",kind:n="tea",open:i=!0,signStyle:r="dark",banner:l="",awning:c="",goods:h=!0,sub:f=""}={}){let d=e.rng;e.at([0,0,o],()=>{e.box(t,a+.14,.1,{p:[0,0,-.02],c:B.woodDark,l:"wood",bev:.02,skip:"k"});let u=1.35,m=-t/2+u+.2,g=t-u-.4;e.quad(u-.1,a-.12,{p:[-t/2+.1+u/2,0,.035+.02],c:"#c08a52",g:.9,l:"plank",uv:.8,sh:(x,v)=>J(.42,.95,v/a)});for(let x=0;x<3;x++)e.box(u*.8,.04,.02,{p:[-t/2+.1+u/2,.7+x*.5,.05],c:"#6b4528",bev:0});for(let x=0;x<10;x++)Kh(e,n,-t/2+.28+d()*(u-.4),.74+x%3*.5,.09,d.range(.1,.17),d.range(.14,.28));i?e.quad(.62,a-.12,{p:[-t/2+.12,0,.36],r:[0,1.25,0],l:"door",rect:Pt[1],g:.4}):e.quad(u-.1,a-.12,{p:[-t/2+.1+u/2,0,.07],l:"door",rect:Pt[3],g:1}),Z0(e,{p:[-t/2+.1+u/2,a-.12,.12],w:u-.16,h:.62,split:3,color:n==="dye"?B.indigo:d.pick(["#8e3b2a",B.indigo,"#46624a","#7a5a3a"]),pattern:"dots"}),e.box(g,.86,.18,{p:[m+g/2,0,.06],c:B.wood,l:"plank",uv:.7,bev:.02,sh:[0,.7,.8,1]}),e.quad(g-.1,a-1.02,{p:[m+g/2,.9,.035+.02],c:"#c08a4c",g:1.05,sh:(x,v)=>J(.95,.5,v/1.4)}),e.box(g+.1,.07,.42,{p:[m+g/2,.86,.12],c:B.woodPale,l:"wood",bev:.02});for(let x=0;x<2;x++){e.box(g-.2,.035,.03,{p:[m+g/2,1.3+x*.42,.07],c:"#5f3d25",bev:0});for(let v=0;v<Math.round(g*3.2);v++){let w=d.range(.06,.15),y=d.range(.09,.26);Kh(e,n,m+.18+d()*(g-.36),1.335+x*.42,.08,w,y)}}let b=Math.max(2,Math.round(g/.8));for(let x=0;x<=b;x++)e.box(.07,a-.92,.09,{p:[m+.02+x/b*(g-.04),.9,.09],c:B.woodDark,l:"wood",bev:.012});if(h)for(let x=0;x<Math.round(g*2.2);x++)Kh(e,n,m+.15+d()*(g-.3),.93,.2+d()*.08,d.range(.09,.17),d.range(.08,.22));if(e.box(t+.1,.13,.2,{p:[0,a+.05,.04],c:B.wood,l:"wood",bev:.02}),Qt(e,s,{p:[m+g/2-(t-g)*.18,a-.14,.3],w:Math.min(g*.96,.62*[...s].length+.5),h:.56,style:r,sub:f,tilt:.16}),c&&e.grid((x,v)=>[(x-.5)*(g+.3)+m+g/2,a-.2-(1-v)*.5-(v<.2?.1:0),.18+(1-v)*1+(v<.2?.02:0)],6,5,{l:"goods",rect:[0,0,.5*Math.round(g),.5],c:c===!0?"#fff":c,fl:(x,v)=>v<a-.6?.05:.012,ro:.95}),l){let x=t/2+.12;e.tube([[x-.1,a+.25,.1],[x-.1,a+.25,.86]],.025,5,{c:B.woodDark}),Z0(e,{p:[x-.1,a+.23,.52],r:[0,Math.PI/2-.5,0],w:.42,h:1.25,text:l,color:d.pick([B.cream,B.indigo,B.ochre]),fg:B.ink,rod:!1})}e.box(t+.2,.12,.5,{p:[0,-.02,.2],c:B.stone,l:"flag",uv:.6,bev:.03})})}function Kh(e,t,a,o,s,n,i){let r=e.rng,l={tea:["#8f5a34","#d9c69a","#5f7a4c","#b5452f"],cafe:["#f1ead9","#7a4a2c","#c98a4a","#5b7f86"],noodle:["#e9e3d2","#3f6d8c","#c8402f"],dye:[B.indigo,"#5f86b5","#e6edf2","#2f5688"],silver:["#dfe4e6","#b9c3c8","#8fa0a8"],craft:["#c8402f","#e0a83a","#3f7d6a","#24446f"],book:["#8e3b2a","#24446f","#5d7a52","#e0c890","#5a4a6a"],bar:["#2f6a4c","#7a3a24","#c79a3e","#d9e4e0"],grocery:["#c8402f","#e0a83a","#4f8a4a","#f1ead9"],rice:["#f1ead9","#c79a66","#9a6a3c"]}[t]||["#c98a4a","#9a4a34","#e6cfa0"],c=r.pick(l);if(t==="book")return e.box(n*.5,i*1.1,.12,{p:[a,o,s],c,bev:0,g:.35});if(t==="dye")return e.box(n*1.7,i*.5,.14,{p:[a,o,s],c,l:r()<.5?"dye:dots":"dye:flowers",uv:2,bev:.02,g:.3});r()<.5?e.lathe([[0,0],[n*.35,0],[n*.5,i*.4],[n*.42,i*.75],[n*.22,i*.85],[n*.26,i],[0,i]],6,{p:[a,o,s],c,ro:.5,g:.35}):e.box(n,i*.8,n*.7,{p:[a,o,s],c,bev:0,g:.35})}var ip=I("shopFront",(e,t)=>{let{w:a=5.2,d:o=3.2}=t;jr(e,{w:a,d:o,floors:1,...t,shop:t.sign||"小店"})});function To(e,{p:t=[0,0,0],h:a=3,w:o=2,color:s="#c22f7c",color2:n="#f07ab4",dens:i=1}={}){let r=e.rng;e.at(t,()=>{for(let c=0;c<3;c++){let h=r.range(-.18,.18),f=c-1,d=[[h,0,.12]];for(let p=1;p<=5;p++)d.push([h+f*o*.36*Math.pow(p/5,1.6)+r.range(-.08,.08),a*.86*p/5,.1+r()*.06]);e.tube(d,p=>.055*(1-p*.7),5,{c:B.bark,l:"bark",div:8})}let l=Math.round(12*i*Math.sqrt(o*a/6));for(let c=0;c<l;c++){let h=Math.sqrt((c+.6)/l),f=c%5===4,d=a*(f?r.range(.35,.6):.4+h*.58),p=f?r.sign()*o*r.range(.36,.5):(r()-.5)*o*(.25+h*.85),u=(f?.26:r.range(.34,.48))*(.8+h*.3);e.leaves(p,d-.06,.14,u*1.1,u*.8,.2,5,.5,{l:"leafS",c:"#3a6632",c2:"#86ab50",bendK:.06,hemi:!0}),e.leaves(p,d+.03,.22,u*1.1,u*.8,.26,8,.38,{l:"bougain",c:ie(s,n,r()*.5),c2:n,bendK:.08,hemi:!0,in:.55})}})}var rp=I("bougainvillea",To);function Yh(e,{w:t=8,h:a=4.2,text:o="清白传家",snow:s=0,plants:n=!0,art:i="text"}={}){let r=t*.52,l=(t-r)/2,c=a*.72,h=.5;e.hit("box",0,0,t,h+.2);let f=(d,p,u,m)=>e.at([d,0,0],()=>{e.box(p,u,h,{c:B.wall,l:"plaster",uv:.45,skip:"bt",sh:Na(u)}),e.box(p+.12,.62,h+.22,{c:B.stone,l:"ashlar",uv:.55,bev:.05,skip:"b",sh:[0,.72,.6,1.03]}),e.box(p+.16,.1,h+.3,{p:[0,.6,0],c:"#d9d3c6",l:"rock",bev:.03});for(let g of m?[-1,1]:[Math.sign(d)])e.box(.3,u-.7,h+.1,{p:[g*(p/2-.13),.68,0],c:B.brick,l:"brick",uv:.55,skip:"bt",sh:(b,x)=>Na(u)(b,x+.7)});for(let g of[1,-1])e.at([0,0,0],[0,g>0?0:Math.PI,0],()=>{let b=h/2+.014,x=p-(m?.72:.5),v=u-.2;e.quad(x,.5,{p:[0,v-.5,b],l:"mural",rect:kt(Fe.A,Math.max(1,Math.round(x/2.4)))}),e.quad(x,.16,{p:[0,v-.68,b],l:"mural",rect:kt(Fe.C,Math.max(1,Math.round(x/2)))});let w=v-.68-.95,y=.86;if(m){let k=x-.1;e.quad(k,w,{p:[0,y,b],c:"#3a5674"}),e.quad(k-.1,w-.1,{p:[0,y+.05,b+.004],c:"#fbf8ef",l:"plaster",uv:.5});for(let M of[-1,1])for(let T of[0,1])e.quad(.34,.34,{p:[M*(k/2-.24),y+(T?w-.41:.07),b+.012],l:"mural",rect:Fe.gable});i==="marble"?(e.lathe([[0,0],[w*.42,0],[w*.42,.05],[w*.37,.06],[0,.03]],24,{p:[0,y+w/2,b],r:[Math.PI/2,0,0],c:"#4b5e70",ro:.6}),e.grid((M,T)=>{let z=M*6.2832,q=T*w*.37;return[Math.sin(z)*q,Math.cos(z)*q,0]},20,1,{p:[0,y+w/2,b+.065],l:"marble",uv:1,uvf:(M,T)=>[.5+Math.sin(M*6.283)*T*.48,.5+Math.cos(M*6.283)*T*.48],ro:.35})):e.quad(k-.1,w-.1,{p:[0,y+.05,b+.006],l:"sign",rect:ve(`zb|${o}|${k.toFixed(1)}`,Math.round(k*150),Math.round(w*150),(M,T,z)=>{M.fillStyle="#fbf8ee",M.fillRect(-3,-3,T+6,z+6);for(let q=0;q<70;q++)M.fillStyle=`rgba(${q%2?"190,176,150":"255,255,255"},.09)`,M.beginPath(),M.ellipse(q*97.3%T,q*53.7%z,60,22,q,0,7),M.fill();ne(M,o,T/2,z*.52,z*.62,"#22282e",{spacing:1.14,maxW:T*.8})})})}else{let k=Math.min(x-.1,w*.86);e.quad(x,w,{p:[0,y,b],c:"#4b5e70"}),e.quad(x-.09,w-.09,{p:[0,y+.045,b+.004],c:"#f4f0e4",l:"plaster"}),e.quad(k,k,{p:[0,y+(w-k)/2,b+.008],l:"mural",rect:d*g<0?Fe.round1:Fe.round2})}});for(let g of[0,Math.PI])e.at([0,0,0],[0,g,0],()=>Y0(e,{w:p+(m?.7:.35),run:h/2+.5,rise:.5,y:u-.02,z:h/2+.5,lift:m?.42:.26,ridgeLift:m?.2:.1,nv:3,snow:s,fine:g===0,pitch:.22}));Dr(e,{w:p+(m?.6:.25),y:u+.46,ridgeLift:m?.2:.1,h:.18,horn:m?.42:.26,center:m,snow:s})});if(f(-r/2-l/2+.02,l,c,!1),f(r/2+l/2-.02,l,c,!1),f(0,r,a,!0),n){e.box(t*.8,.42,.7,{p:[0,0,h/2+.45],c:"#d5cbb8",l:"pebble",uv:.8,bev:.05,sh:[0,.7,.4,1]}),e.box(t*.8-.16,.06,.54,{p:[0,.38,h/2+.45],c:"#6b563f",l:"soil",bev:0}),e.hit("box",0,h/2+.45,t*.8,.7);for(let d=0;d<5;d++){let p=(d/4-.5)*t*.7,u=d%2?.34:.26;e.leaves(p,.44+u*.9,h/2+.5,u*1.15,u,u,9,.44,{l:"leafS",c:"#2f5a35",c2:"#7ba04c"}),d%2?Tt(e,p,.44+u*.9,h/2+.5,u*1.1,u,7,.075,[B.cinnabar,"#e2607a"]):Tt(e,p,.44+u,h/2+.5,u,u,7,.055,["#e0a83a","#f4e9e2"])}}}var lp=I("zhaobi",Yh);function Jh(e,{w:t=4.2,h:a=4.4,text:o="有风小院",open:s=!0,snow:n=0,lantern:i=!0}={}){let h=(t-1.9)/2;for(let f of[-1,1])e.hit("box",f*(1.9/2+h/2),0,h,.9),e.at([f*(1.9/2+h/2),0,0],()=>{e.box(h,a-.6,.9,{c:B.wall,l:"plaster",skip:"bt",sh:Na(a-.6)}),e.box(h+.08,.7,.9+.12,{c:B.stone,l:"ashlar",uv:.6,bev:.04,sh:[0,.72,.7,1]}),e.box(.24,a-1.3,.9+.08,{p:[f*(h/2-.1),.7,0],c:B.brick,l:"brick",uv:.55});let d=h-.42;for(let p=0;p<3;p++)e.box(d+.1,.72,.05,{p:[-f*.08,.9+p*.86,.9/2],c:"#52667a",bev:.012}),e.quad(d,.62,{p:[-f*.08,.95+p*.86,.9/2+.03],l:"mural",rect:[Fe.scene,Fe.round2,Fe.scene][p]});s&&e.quad(1.9/2-.02,2.55,{p:[-f*(h/2+.02),0,-.05],r:[0,-f*1.35,0],l:"door",rect:Pt[2],sh:[0,.8,2.55,.95]})});if(!s){for(let f of[-1,1])e.quad(1.9/2,2.55,{p:[f*1.9/4,0,0],s:[f<0?1:-1,1,1],l:"door",rect:Pt[2]});e.hit("box",0,0,1.9,.3)}e.box(1.9+.1,a-.6-2.55,.9-.1,{p:[0,2.55,0],c:B.woodRed,l:"wood",bev:.02}),e.quad(1.9,.3,{p:[0,2.55+.05,.9/2-.03],l:"mural",rect:kt(Fe.B,1)}),o&&Qt(e,o,{p:[0,2.55+.42,.9/2+.06],w:1.9*.86,h:.5,style:"dark"});for(let f=0;f<2;f++)for(let d=0;d<9;d++){let p=(d/8-.5)*(t-.3);e.box(.13,.14,.2+f*.2,{p:[p,a-.6+f*.17,.9/2+.02+f*.1],c:f?"#2f6486":"#a5442f",bev:.02}),e.box(.26,.07,.12,{p:[p,a-.5+f*.17,.9/2+.14+f*.18],c:f?"#d9ae58":"#3f7d6a",bev:.015})}if(e.box(t,.36,.9,{p:[0,a-.6,0],c:"#7a3a28",l:"wood",bev:.02}),Ga(e,{w:t-.1,d:.9,y:a-.22,rise:.75,over:.75,side:.4,lift:.62,ridgeLift:.24,snow:n,gable:!1,horn:.55,nv:4,fineBack:!0}),i)for(let f of[-1,1])nt(e,{p:[f*(1.9/2+.05),a-.5,.9/2+.55],s:1.05,text:f<0?"有":"信"});e.box(1.9+.6,.12,.9+.7,{p:[0,-.03,.05],c:B.stone,l:"flag",uv:.6,bev:.03})}var cp=I("gateHouse",Jh);function e2(e,{len:t=4,h:a=2.2,win:o=0,style:s="plaster",cap:n=!0,vine:i=!1,snow:r=0,band:l=!0,d:c=.36}={}){e.hit("box",0,0,t,c+.1);let h=s==="pebble",f=(d,p,u,m,g)=>e.box(p,m,c,{p:[d,u,0],c:h?"#d8cdb9":B.wall,l:h?"pebble":"plaster",uv:h?.55:.45,bev:.025,skip:"bt",sh:(b,x)=>Na(a)(b,x+u)});if(o){f(0,t,0,.95),f(0,t,.95+.95,a-.95-.95);let u=-t/2;for(let m=0;m<o;m++){let g=((m+.5)/o-.5)*t,b=g-.95/2;f((u+b)/2,b-u,.95,.95),u=b+.95,e.box(.95+.14,.07,c+.08,{p:[g,.95-.07,0],c:B.brick}),e.box(.95+.14,.07,c+.08,{p:[g,.95+.95,0],c:B.brick});for(let x of[-1,1])e.box(.09,.95,c+.08,{p:[g+x*(.95/2+.03),.95,0],c:B.brick});for(let x of[-.035,.035])e.quad(.95,.95,{p:[g,.95,x],l:"huachuang",rect:Pr[(m+(e.rng()*4|0))%4],c:"#e9e4d6",nfn:()=>[0,.2,1]})}f((u+t/2)/2,t/2-u,.95,.95)}else f(0,t,0,a);if(h||e.box(t+.02,.45,c+.1,{c:B.stone,l:"ashlar",uv:.55,bev:.03,skip:"b",sh:[0,.72,.45,1]}),l&&!h&&e.quad(t,.2,{p:[0,a-.24,c/2+.012],l:"mural",rect:kt(Fe.B,Math.max(1,Math.round(t/1.8)))}),n){for(let d of[0,Math.PI])e.at([0,0,0],[0,d,0],()=>Y0(e,{w:t,run:c/2+.2,rise:.24,y:a-.02,z:c/2+.2,lift:0,ridgeLift:0,nv:1,fine:!1,wadang:d===0,snow:r,pitch:.24}));e.box(t,.13,.16,{p:[0,a+.2,0],c:"#7a8386",l:"roof",bev:.04,snow:r})}i&&To(e,{p:[t*.2,0,c/2],h:a+.15,w:Math.min(t*.7,3),color:i===!0?void 0:i})}var t2=I("wall",e2),hp=(e={})=>t2({win:2,len:5,...e}),fp=I("wallPost",(e,{h:t=2.4}={})=>{e.hit("box",0,0,.55,.55),e.box(.5,t,.5,{c:B.brick,l:"brick",uv:.55,sh:Na(t)}),e.box(.62,.4,.62,{c:B.stone,l:"ashlar"}),e.box(.7,.12,.7,{p:[0,t,0],c:B.stone,l:"rock"}),e.box(.6,.22,.6,{p:[0,t+.12,0],tx:.2,tz:.2,c:"#7a8386",l:"roof"})}),dp=I("steps",(e,{w:t=3,n:a=5,rh:o=.16,rd:s=.34,side:n=!0}={})=>{for(let i=0;i<a;i++)e.box(t,o*(i+1),s+.02,{p:[0,0,-s*(i+.5)],c:i%2?"#cbc5b8":"#d3ccbd",l:"flag",uv:.55,bev:.03,skip:"bk",j:.012,sh:(r,l)=>l>o*i+.05?1.03:.78});if(e.deck(0,-s*a/2,t,s*a+.1,o*a,0,0,"stone"),n)for(let i of[-1,1])e.extrude([[.06,0],[.06,.16],[-s*a,o*a+.16],[-s*a-.3,o*a+.16],[-s*a-.3,0]],.26,{p:[i*(t/2+.12),0,0],r:[0,-Math.PI/2,0],c:B.stone,l:"ashlar",uv:.5}),e.hit("box",i*(t/2+.12),-s*a/2,.28,s*a+.3)});function up(e={}){let{len:t=8,w:a=2.6,rise:o=1.55,seed:s=1}=e,n=new Be(s),i=p=>o*Math.pow(Math.cos(te(Math.abs(p)/(t/2))*Math.PI/2),1.1),r=t*.29,l=18,c=[];for(let p=0;p<=l;p++){let u=(p/l-.5)*t;c.push([u,i(u)+.04])}let h=[];for(let p=0;p<=14;p++){let u=Math.PI*(p/14);h.push([Math.cos(u)*r,Math.sin(u)*(o-.32+.5)-.5])}n.extrude([[-t/2,-.6],[-r,-.6],...h.slice().reverse(),[r,-.6],[t/2,-.6],...c.slice().reverse()],a,{c:"#cfc6b4",l:"ashlar",uv:.55,bev:.03,sh:(p,u)=>J(.66,1,te((u+.6)/1.4))});for(let p of[-1,1]){for(let u=0;u<13;u++){let m=Math.PI*((u+.5)/13),g=.26,b=o+.18,x=Math.hypot(Math.sin(m)*r,Math.cos(m)*b);n.box(x*Math.PI/13*.95,g,.1,{p:[Math.cos(m)*r,Math.sin(m)*b-.5,p*(a/2)],r:[0,0,Math.atan2(-Math.cos(m)*b,Math.sin(m)*r)],c:u%2?"#dcd5c5":"#beb6a6",l:"rock",bev:.02})}for(let u=0;u<=8;u++){let m=(u/8-.5)*(t-.4),g=i(m);if(n.box(.18,.66,.18,{p:[m,g-.02,p*(a/2-.13)],c:B.stone,l:"rock",bev:.03}),n.blob(.11,.1,.11,{p:[m,g+.7,p*(a/2-.13)],c:"#c2bbac",l:"rock",seg:7,rings:4}),u<8){let b=((u+1)/8-.5)*(t-.4),x=i(b),v=Math.hypot(b-m,x-g),w=Math.atan2(x-g,b-m);n.box(v-.14,.34,.1,{p:[(m+b)/2-Math.sin(w)*.14,(g+x)/2+.12,p*(a/2-.13)],r:[0,0,w],c:"#d5cebf",l:"rock",bev:.02})}}n.hit("box",0,p*(a/2-.1),t,.25)}let f=20;for(let p=0;p<f;p++){let u=((p+.5)/f-.5)*t,m=i(u);n.box(t/f-.02,.1,a-.44,{p:[u,m-.03,0],c:p%2?"#bfb8a8":"#d0c9b9",l:"rock",uv:.5,bev:.03,j:.012})}for(let p=0;p<10;p++){let u=(p/10-.5)*t,m=((p+1)/10-.5)*t;n.deck((u+m)/2,0,a-.3,t/10+.02,i(u)+.07,i(m)+.07,Math.PI/2,"stone")}let d=n.build("stoneBridge");return d.userData.height=(p,u)=>Math.abs(p)<t/2&&Math.abs(u)<a/2?i(p)+.07:null,d}var s2={};X(s2,{cabin:()=>o2,cityGate:()=>bp,hipSkirt:()=>Ir,mountainInn:()=>xp,pagodas:()=>gp,postShop:()=>mp,postbox:()=>pp,postboxP:()=>Fr,snowHut:()=>vp});function Fr(e,{p:t=[0,0,0],r:a,s:o=1,text:s="邮政",color:n="#2b8152"}={}){e.at(t,a||[0,0,0],o,()=>{let i=(c,h,f)=>J(.72,1.06,te(h/.9))*(.94+.1*f);e.lathe([[0,0],[.3,0],[.31,.05],[.29,.14],[.25,.17],[.25,.98],[.3,1],[.31,1.07],[.27,1.13],[.2,1.23],[.1,1.29],[0,1.3]],16,{c:n,ro:.42,sh:i}),e.blob(.05,.05,.05,{p:[0,1.32,0],c:B.gold,seg:7,ro:.4});for(let c of[.2,.94])e.lathe([[.255,0],[.264,.015],[.255,.03]],16,{p:[0,c,0],c:B.gold,ro:.4});e.box(.27,.075,.06,{p:[0,.8,.235],c:"#1d5a39",bev:.02,ro:.4}),e.box(.2,.026,.03,{p:[0,.82,.262],c:"#0e1a14",bev:0}),e.box(.3,.03,.1,{p:[0,.875,.25],r:[.3,0,0],c:n,bev:.01});let r=1.25,l=ve("pb|"+s,128,150,(c,h,f)=>{c.fillStyle=n,c.fillRect(-3,-3,h+6,f+6),ne(c,s,h/2,34,44,"#f3e6b8"),c.fillStyle="#f3ecdc",c.fillRect(16,66,h-32,66),c.strokeStyle="#c8402f",c.lineWidth=3,c.strokeRect(20,70,h-40,58),ne(c,"慢信 不急",h/2,88,18,"#1c1a1a",{spacing:1.05}),ne(c,"取件看缘",h/2,112,15,"#1c1a1a",{spacing:1.05})});e.grid((c,h)=>{let f=(c-.5)*r;return[Math.sin(f)*.256,.27+h*.46,Math.cos(f)*.256]},6,1,{l:"sign",rect:l,ro:.45,sh:()=>1.05})})}var pp=I("postbox",(e,t)=>{Fr(e,t),e.hit("circle",0,0,.32)});function mp(e={}){let{seed:t=7,snow:a=0}=e,o=new Be(t),s=o.rng,n=6.6,i=5,r=3.05,l=2.45,c=i/2,h=r+l,f=m=>(g,b)=>J(.8,1,te(b/.9))*J(1,.72,te((b-m+.6)/.6));o.hit("box",0,0,n,i),o.hit("box",-4.55,-.5,2.7,4),o.hit("box",.9,c+.25,3.7,.5),o.box(n,h,i-.7,{p:[0,0,-.35],c:B.wall,l:"plaster",uv:.45,skip:"bt",sh:f(h)});for(let m of[-1,1])o.box(.34,h,.95,{p:[m*(n/2-.17),0,c-.42],c:B.wall,l:"plaster",skip:"bt",sh:f(h)}),o.box(.4,h-.7,.1,{p:[m*(n/2-.17),.7,c+.03],c:B.brick,l:"brick",uv:.55,sh:f(h)}),o.quad(.26,.5,{p:[m*(n/2-.17),h-.85,c+.09],l:"mural",rect:Fe.scene}),o.quad(.26,.5,{p:[m*(n/2-.17),r-.72,c+.09],l:"mural",rect:Fe.scene});o.box(n+.12,.7,i+.02,{c:B.stone,l:"ashlar",uv:.5,bev:.04,skip:"bt",sh:[0,.74,.7,1.02],s:[1,1,.99]});let d=n-.75,p=c-.62;o.quad(d,r-.3,{p:[0,.1,p],c:"#9b6a3b",g:.75,l:"plank",uv:.8,sh:(m,g)=>J(1,.6,g/2.6)}),o.quad(d,.62,{p:[0,.12,p+.6],r:[-Math.PI/2,0,0],c:"#b08254",l:"plank",uv:.6,g:.4});{o.box(3.7+.12,1.6+.1,.05,{p:[-.75+3.7/2,.95-.05,p+.03],c:"#4a2f1d",g:.25,bev:0});for(let y=0;y<=5;y++)o.box(3.7+.12,.035,.2,{p:[-.75+3.7/2,.95+y/5*1.6,p+.12],c:"#a87446",bev:0,g:.35});for(let y=0;y<=11;y++)o.box(.03,1.6,.19,{p:[-.75+y/11*3.7,.95,p+.12],c:"#99683e",bev:0,g:.3});for(let y=0;y<5;y++)for(let k=0;k<11;k++){let M=s()<.82?1+(s()*2|0):0;for(let T=0;T<M;T++)o.quad(.27,.19+s()*.07,{p:[-.75+(k+.5)/11*3.7+(s()-.5)*.05,.95+y/5*1.6+.03,p+.15+T*.03],r:[-.12,0,(s()-.5)*.22],l:"papers",rect:T0[s()*8|0],g:.6})}}o.light(.8,1.9,c-.1,"#ffc27a",2.2,8),nt(o,{p:[1,r-.35,c-.35],s:.7,color:"#f3dfae",drop:.12,glow:2.2,light:!1});for(let m of[-n/2+.42,-1.32,n/2-.42])Wa(o,m,c-.02,r-.1,{r:.12,color:"#8a4a30"});o.box(d+.05,.26,.16,{p:[0,r-.36,c-.02],c:B.wood,l:"wood"}),o.quad(d-.1,.2,{p:[0,r-.33,c+.065],l:"mural",rect:kt(Fe.B,3)});{for(let g of[-1,1])o.quad(.62,2.45,{p:[-2.1+g*.68,.1,c-.32],r:[0,g*1.2,0],l:"door",rect:Pt[1],g:.6});Z0(o,{p:[-2.1,r-.42,c+.1],w:1.28,h:.92,split:2,color:B.indigo,text:"有信"}),o.box(1.7,.14,.62,{p:[-2.1,-.02,c+.22],c:B.stone,l:"flag",uv:.6,bev:.03}),o.box(1.25,.14,.34,{p:[-2.1,.08,c+.06],c:"#d8d1c2",l:"flag",uv:.6,bev:.03})}{o.box(3.7,.92,.34,{p:[.86,0,c+.08],c:"#8f5d38",l:"plank",uv:.6,bev:.025,sh:[0,.68,.9,1.02]}),o.box(3.7+.18,.08,.66,{p:[.86,.92,c+.12],c:"#c4935d",l:"wood",uv:.7,bev:.025,ro:.6});for(let x=0;x<4;x++){let v=.86+(x-1.5)*.88;o.box(.76,.6,.03,{p:[v,.16,c+.26],c:"#7b4d2d",l:"wood",bev:.012}),(x===1||x===2)&&(o.box(.42,.1,.03,{p:[v,.58,c+.285],c:B.gold,ro:.4,bev:.012}),o.box(.32,.03,.02,{p:[v,.615,c+.298],c:"#1a1210",bev:0}),o.quad(.4,.16,{p:[v,.36,c+.29],l:"sign",rect:ve("slot"+x,120,48,(w,y,k)=>{w.fillStyle="#ecdcb4",w.fillRect(-3,-3,y+6,k+6),ne(w,x===1?"寄慢信":"更慢",y/2,k/2,32,"#3a2416")})}))}let b=(x,v,w,y,k,M,T=1)=>o.at([x,T,v],[0,M,0],()=>{o.box(w,y,k,{c:"#c79a66",bev:.012}),o.quad(w*.96,y*.96,{p:[0,.005,k/2+.004],l:"goods",rect:L0[0]}),o.box(.03,y+.006,k+.012,{p:[w*.12,0,0],c:B.rope,bev:0})});b(2.35,c+.14,.44,.3,.34,.1),b(2.36,c+.12,.3,.2,.26,-.3,1.3),b(-.55,c+.12,.3,.16,.24,.35),o.cyl(.13,.11,.07,10,{p:[1.6,1,c+.14],c:"#3f6d58",ro:.5}),o.box(.24,.02,.24,{p:[1.6,1.13,c+.14],c:"#d8d4c8",ro:.4,bev:.006}),o.cyl(.015,.015,.07,5,{p:[1.6,1.07,c+.14],c:B.metal});for(let x=0;x<5;x++)o.quad(.26,.18,{p:[.55+(s()-.5)*.12,1.005+x*.008,c+.3],r:[-Math.PI/2,0,(s()-.5)*.6],l:"papers",rect:T0[x]});o.lathe([[0,0],[.05,0],[.055,.1],[.04,.12],[0,.11]],8,{p:[.95,1,c+.2],c:"#28457a",ro:.4}),o.tube([[.95,1.08,c+.2],[.99,1.3,c+.17]],.012,4,{c:B.woodPale}),o.at([.86,r-.42,c+.12],[-1.05,0,0],()=>{for(let x=0;x<3;x++)o.box(1.18,.05,1.05,{p:[(x-1)*1.22,-.02,-.5],r:[Math.PI,0,0],c:B.wood,l:"wood",bev:.012})});for(let x of[-.8,2.5])o.tube([[x,r-.9,c+.02],[x,r-.02,c+1]],.018,4,{c:B.woodDark})}Y0(o,{w:n+.5,run:1.05,rise:.55,y:r+.02,z:c+1,lift:.3,ridgeLift:.05,nv:3,snow:a}),o.box(n+.1,.16,.16,{p:[0,r+.52,c-.02],c:"#e8e2d3",l:"plaster"}),o.at([.35,r+.33,c+.62],[-.02,0,0],()=>Qt(o,"有信慢递",{p:[0,0,0],w:2.9,h:.78,style:"dark",glow:.55,tilt:.2}));for(let m of[-.9,1.6])o.tube([[m,r+.3,c+.5],[m,r+.98,c+.44]],.03,5,{c:B.woodDark});{let m=r+.75,g=c-.02;o.box(d,h-m-.2,.1,{p:[0,m,g],c:B.woodDark,l:"wood",skip:"k",bev:.01});let b=8,x=d/b;for(let v=0;v<b;v++){let w=v===5;o.box(x*.96,.36,.05,{p:[(v+.5)*x-d/2,m+.03,g+.05],c:"#8a5735",l:"wood",bev:.01}),w?(o.quad(x*.94,1.12,{p:[(v+.5)*x-d/2,m+.42,g+.056],c:"#d79a55",g:1.1,sh:[0,1,1,.7]}),o.quad(x*.94,1.12,{p:[(v+1)*x-d/2+.1,m+.42,g+.4],r:[0,1.15,0],l:"window",rect:Q0[1],g:.8})):o.quad(x*.94,1.12,{p:[(v+.5)*x-d/2,m+.42,g+.056],l:"window",rect:Q0[v%3===1?1:0],g:v===1?.2:1.4,sh:[0,1.02,1.1,.82]})}x0(o,{p:[1.86,m+.4,c+.2],s:.62,kind:"camellia",pot:"#5f7f86"}),o.box(.9,.05,.3,{p:[1.86,m+.34,c+.18],c:B.wood,l:"wood"})}Ga(o,{w:n,d:i,y:h,rise:1.4,over:.7,lift:.3,ridgeLift:.22,snow:a,center:!1,horn:.46,side:.22});{let m=h+1.66;o.tube([[.4,m,0],[.4,m+.75,0]],.022,5,{c:B.dark}),o.extrude([[-.42,.02],[-.3,.12],[-.22,.02],[-.3,-.18],[-.24,-.2],[-.13,-.02],[.08,-.03],[.17,-.2],[.23,-.17],[.17,0],[.24,.12],[.34,.12],[.36,.18],[.27,.27],[.2,.26],[.1,.12],[-.2,.13],[-.36,.2]],.03,{p:[.4,m+.86,0],r:[0,.35,0],c:"#2a2523",ro:.5}),o.tube([[.05,m+.62,-.1],[.75,m+.62,.12]],.014,4,{c:B.dark}),o.blob(.05,.05,.05,{p:[.4,m+.62,0],c:B.gold,seg:6})}qo(o,{p:[0,r-.02,c+.92],w:n-.2,s:.27,sag:.05}),qo(o,{p:[0,h-.08,c+.5],w:n-.6,s:.22,sag:.09,n:17}),Br(o,[-3.15,r-.3,c+.5],[-1.35,r-.36,c+.55],{n:5,sag:.05,s:.22}),nt(o,{p:[-n/2-.02,r+.02,c+.78],s:1,text:"有",color:"#e8573a"}),nt(o,{p:[n/2+.02,r+.02,c+.78],s:1,text:"信",color:"#e8573a"}),Qt(o,"收件要本人签收",{p:[n/2-.17,.78,c+.13],w:.32,h:1.5,style:"light",vertical:!0,tilt:0}),o.at([-4.55,0,-.5],()=>{o.box(2.7,2.6,4,{c:"#d9ccb6",l:"pebble",uv:.5,skip:"bt",sh:f(2.6)}),o.box(2.7+.02,.5,4+.02,{p:[0,2.6-.5,0],c:B.wall,l:"plaster",bev:.02,sh:()=>.88}),o.quad(2.7-.1,.34,{p:[0,2.6-.44,4/2+.022],l:"mural",rect:Fe.A}),o.box(1.5,.12,.14,{p:[.1,1.86,4/2+.02],c:B.woodDark,l:"wood"}),va(o,{p:[.1,.95,4/2+.01],w:1.2,h:.9,kind:0,shutters:.5}),Y0(o,{w:2.7+.5,run:4+.75,rise:1.15,y:2.6-.04,z:4/2+.55,lift:.18,ridgeLift:.05,nv:4,snow:a}),o.box(2.7+.5,.2,.24,{p:[0,2.6+1.08,-4/2-.15],c:"#e8e2d3",l:"plaster"})}),To(o,{p:[-3.45,0,c-.02],h:3.1,w:1.5}),x0(o,{p:[-5.55,0,1.95],s:1.15,kind:"camellia"}),x0(o,{p:[-5.1,0,2.15],s:.8,kind:"succulent"}),x0(o,{p:[3.62,0,c+.2],s:1.2,kind:"bamboo",pot:"#3f5f7c"}),x0(o,{p:[3.3,0,c+.5],s:.8,kind:"herb"}),Fr(o,{p:[-.98,0,c+.72],r:[0,.12,0],text:"慢递"}),o.hit("circle",-.98,c+.72,.32),o.box(1.15,.07,.34,{p:[-4.35,.42,1.95],c:"#a8764a",l:"wood",bev:.02});for(let m of[-4.8,-3.9])o.box(.08,.42,.28,{p:[m,0,1.95],c:"#8a5c38",l:"wood"});o.hit("box",-4.35,1.95,1.2,.4),o.blob(.24,.06,.17,{p:[-4.55,.52,1.95],c:"#c8583f",l:"fabric",seg:10}),o.blob(.2,.17,.1,{p:[-4.02,.63,1.95],c:B.post,l:"fabric",seg:9}),o.box(.36,.14,.08,{p:[-4.02,.66,2.02],r:[.2,0,0],c:"#266b44",l:"fabric"}),o.box(.06,.04,.03,{p:[-4.02,.66,2.07],c:B.gold,ro:.4,bev:.008}),o.box(.62,.5,.42,{p:[1.9,0,c+.62],r:[0,-.18,0],c:"#c79a66"});for(let[m,g,b]of[[-.18,.62,.6]])o.at([1.9,0,c+g],[0,m,0],()=>o.quad(b,.48,{p:[0,.01,.216],l:"goods",rect:L0[0]}));o.hit("box",1.9,c+.62,.6,.4);let u=o.build("postShop");return u.userData.doorPos={x:-2.1,z:c+.7},u}function bp(e={}){let{seed:t=3,text:a="大理",w:o=17,snow:s=0}=e,n=new Be(t),i=5.2,r=5,l=3.4,c=3.6,h=(u,m)=>J(.72,1.02,te(m/2.4))*J(1,.85,te((m-4)/1)),f=(o-l)/2;for(let u of[-1,1])n.hit("box",u*(l/2+f/2),0,f,i);{let u=[];for(let m=0;m<=12;m++){let g=Math.PI*(m/12);u.push([Math.cos(g)*l/2,c-l/2+Math.sin(g)*l/2])}n.extrude([[-o/2-.2,0],[-l/2,0],...u.slice().reverse(),[l/2,0],[o/2+.2,0],[o/2,r],[-o/2,r]],i,{c:"#b9bdb9",l:"brick",uv:.42,bev:.04,sh:h});for(let m of[1,-1]){for(let g=0;g<15;g++){let b=Math.PI*((g+.5)/15),x=l/2+.2;n.box(x*Math.PI/15*.96,.42,.14,{p:[Math.cos(b)*(x-.18),c-l/2+Math.sin(b)*(x-.18),m*(i/2+.02)],r:[0,0,b-Math.PI/2],c:g%2?"#cfd0c8":"#a4a9a6",l:"rock",bev:.02})}for(let g of[-1,1])n.box(.42,c-l/2,.14,{p:[g*(l/2+.2),0,m*(i/2+.02)],c:"#c4c6bf",l:"ashlar",uv:.6})}for(let m of[-1,1])n.box(f+.3,.9,i+.36,{p:[m*(l/2+f/2+.16),-.02,0],c:"#c6bda9",l:"ashlar",uv:.42,bev:.05,skip:"b",sh:[0,.7,.9,1.02]})}for(let u of[-1,1])for(let m of[i/2-.05,-i/2+.05])n.quad(l/2-.05,2.9,{p:[u*(l/2-.12),0,m-Math.sign(m)*.9],r:[0,-u*1.42,0],c:"#c05a40",l:"door",rect:Pt[2]});n.box(2.7,1.05,.14,{p:[0,c+.32,i/2+.03],c:"#4b5e70",bev:.04}),n.quad(2.46,.84,{p:[0,c+.42,i/2+.105],l:"sign",g:.3,rect:ve("gate|"+a,330,112,(u,m,g)=>{u.fillStyle="#f4efe0",u.fillRect(-3,-3,m+6,g+6),u.strokeStyle="#24446f",u.lineWidth=5,u.strokeRect(7,7,m-14,g-14),ne(u,a,m/2,g/2+3,84,"#1c1a1a",{spacing:1.3})})}),n.box(o+.24,.2,i+.24,{p:[0,r-.02,0],c:"#d2cfc4",l:"rock",bev:.04});let d=Math.round(o/.98);for(let u=0;u<d;u++)for(let m of[1,-1])n.box(.62,.62,.34,{p:[((u+.5)/d-.5)*o,r+.42,m*(i/2-.12)],c:"#b3b8b4",l:"brick",uv:.5,bev:.03,skip:"b"});for(let u of[1,-1])n.box(o,.28,.32,{p:[0,r+.16,u*(i/2-.12)],c:"#a9aeaa",l:"brick",uv:.5});let p=(u,m,g,b,x,v,w)=>{n.box(m-1.1,b,g-1,{p:[0,u,0],c:"#8c3f2b",l:"wood",bev:.02,sh:[0,.95,b,.62]});for(let k of[1,-1])for(let M=0;M<=x;M++)Wa(n,(M/x-.5)*(m-.3),k*(g/2-.15),b,{y:u,r:.13,color:"#a04a32",base:!1});let y=(m-1.3)/x;for(let k=0;k<x;k++){let M=((k+.5)/x-.5)*(m-1.2);for(let T=0;T<2;T++)n.quad(y*.47,b-.42,{p:[M+(T-.5)*y*.49,u+.08,g/2-.485],l:"door",rect:Pt[T],g:1.35,sh:[0,.9,b,.75]})}zs(n,{y:u,z:g/2-.12,w:m-.4,h:.62,color:"#a04a32",n:26});for(let k of[-1,1])n.at([k*(m/2-.12),0,0],[0,Math.PI/2,0],()=>zs(n,{y:u,w:g-.4,h:.62,color:"#a04a32",n:10}));n.box(m-.1,.3,g-.1,{p:[0,u+b-.32,0],c:"#2f6486",l:"wood",bev:.02});for(let k of[1])n.quad(m-.3,.24,{p:[0,u+b-.29,k*(g/2-.04)],l:"mural",rect:kt(Fe.B,5)});for(let k=0;k<x*3;k++){let M=((k+.5)/(x*3)-.5)*(m-.1);n.box(.13,.13,.34,{p:[M,u+b-.02,g/2+.06],c:k%2?"#a5442f":"#2f7d6a",bev:.02}),n.box(.24,.08,.16,{p:[M,u+b+.1,g/2+.2],c:B.gold,bev:.015})}n.box(m-.3,.26,g-.3,{p:[0,u+b-.02,0],c:"#7a3a28",bev:.02}),w?(Ir(n,m,g,u+b+.12,1.05,.7,v,s),n.at([0,u+b+.74,0],()=>Ga(n,{w:m-1.3,d:g-1,y:.05,rise:1.5,over:.2,lift:0,ridgeLift:.25,snow:s,horn:.6}))):Ir(n,m,g,u+b+.12,1,.62,v,s)};n.box(11.4,.3,i-.9,{p:[0,r+.16,0],c:"#cfc9bb",l:"flag"}),p(r+.42,10.8,4.2,2.5,5,.6,!1),n.box(8.6,.6,2.8,{p:[0,r+3.5,0],c:"#7a3a28",l:"wood"}),p(r+3.9,8.6,3.3,2,4,.6,!0);for(let u of[-4.9,-2.45,0,2.45,4.9])nt(n,{p:[u,r+2.62,2.35],s:1.15,light:Math.abs(u)<3});for(let u of[-1,1])nt(n,{p:[u*2.5,c+.5,i/2+.4],s:1.6,text:"福"});return n.build("cityGate")}function Ir(e,t,a,o,s,n,i,r=0){for(let[l,c,h]of[[0,t,a],[Math.PI,t,a],[Math.PI/2,a,t],[-Math.PI/2,a,t]])e.at([0,0,0],[0,l,0],()=>{let f=c+s*1.6,d=Math.round(f/.25),p=f/d,u=[[0,0],[.15,.85],[.35,.85],[.5,0],[.75,-.25]],m=[],g=[],b=[],x=[];for(let k=0;k<d;k++)for(let[M,T]of u)x.push([(k+M)*p-f/2,T,(k+M)/8]);x.push([f/2,0,d/8]);let v=x.length,w=3,y=(k,M)=>{let T=J(f/2,c/2-.6,M),z=Math.abs(k)/(f/2);return[te(k,-T,T),o+n*(.65*M+.35*M*M)+i*Math.pow(z,6)*(1-M)**2,h/2+s*.8-(s*.8+.6)*M+i*.4*Math.pow(z,8)*(1-M)]};for(let k=0;k<=w;k++)for(let[M,T,z]of x){let q=y(M,k/w);m.push(q[0],q[1]+T*.055,q[2]),g.push(z,k/w*(s+.5)/2)}for(let k=0;k<w;k++)for(let M=0;M<v-1;M++){let T=k*v+M;b.push(T,T+1,T+v,T+1,T+v+1,T+v)}e.mesh(m,g,b,{l:"roof",uv:1,c:B.tile,ro:.72,snow:r}),e.grid((k,M)=>{let T=y((k-.5)*f,0);return[T[0],T[1]-.14*(1-M),T[2]-.02]},12,1,{c:"#8c3f2b",l:"wood"}),e.grid((k,M)=>{let T=y((k-.5)*f,0);return[T[0]*(1-M*.12),J(T[1]-.13,o+.1,M),T[2]-M*s*.7]},10,1,{c:"#5b3324",l:"plank",sh:()=>.6}),e.tube(Array.from({length:5},(k,M)=>{let T=M/4,z=y(f/2,T);return[z[0],z[1]+.1,z[2]]}),.085,5,{c:"#737c80",l:"roof",snow:r}),e.blob(.09,.14,.09,{p:[y(f/2,0)[0]-.02,y(f/2,0)[1]+.2,y(f/2,0)[2]-.02],c:"#6b7477",seg:6,rings:4})})}function gp(e={}){let{seed:t=1,s:a=1,single:o=!1}=e,s=new Be(t),n=(i,r,l,c,h,f)=>s.at([i,0,r],[0,f===4?0:.3,0],()=>{let d=f,p=f===4?Math.PI/4:0,u=c*.17,m=Math.SQRT2,g=0;s.box(l*1.7,c*.02,l*1.7,{c:B.stone,l:"ashlar",uv:.3}),g+=c*.02;let b=l/2*(f===4?m:1.06),x=y=>b*(1-.1*y-.42*Math.pow(y,2.6));s.lathe([[b*.98,g],[b,g+u]],d,{a0:p,c:"#f3e7cf",l:"plaster",uv:.3,sh:[0,.8,u,1],flatN:!0}),g+=u;let v=c*.68/h;for(let y=0;y<h;y++){let k=x(y/h),M=v*(1.12-.24*(y/h));if(s.lathe([[k,g],[k*1.1,g+M*.14],[k*1.17,g+M*.26],[k*1.14,g+M*.34],[x((y+1)/h)*.99,g+M*.5],[x((y+1)/h),g+M]],d,{a0:p,c:y%2?"#f0e2c6":"#f6ebd6",l:"plaster",uv:.3,sh:(T,z)=>z<g+M*.3&&z>g+.01?.8:1,flatN:!0}),f===4)for(let T=0;T<4;T++)s.box(k*.2,M*.34,.1,{p:[Math.sin(T*Math.PI/2)*k/m,g+M*.55,Math.cos(T*Math.PI/2)*k/m],r:[0,T*Math.PI/2,0],c:"#5a4a3a",bev:0,g:.8});g+=M}let w=x(1);s.lathe([[w*1.15,0],[w*.7,c*.015],[w*.3,c*.03],[w*.42,c*.045],[w*.2,c*.06],[w*.3,c*.075],[w*.12,c*.09],[w*.16,c*.1],[0,c*.125]],10,{p:[0,g,0],c:"#b98e45",ro:.4})});return s.at([0,0,0],[0,0,0],a,()=>{n(0,0,4,26,16,4),o||(n(-8.5,-4,2.3,16,10,8),n(8.5,-4,2.3,16,10,8))}),s.hit("box",0,0,7*a,7*a),s.build("pagodas")}function xp(e={}){let{seed:t=5,snow:a=0,w:o=9,text:s="云上"}=e,n=new Be(t),i=4.6,r=.6,l=3.5,c=i/2;n.hit("box",0,-.55,o,i-1.1),n.deck(0,0,o+1.3,i+1.3,r+.05,void 0,0,"stone"),n.deck(0,c+1.3,2.2,1.4,r+.05,0,0,"stone"),n.box(o+1.2,r,i+1.2,{c:"#cfc4b0",l:"pebble",uv:.5,bev:.05,sh:[0,.72,r,1]}),n.box(o+1.3,.1,i+1.3,{p:[0,r-.05,0],c:"#d6d0c2",l:"flag",uv:.5,bev:.03,snow:a*.7});for(let h=0;h<4;h++)n.box(2.2,.16*(h+1),.34,{p:[0,0,i/2+.6+.17+(3-h)*.32],c:B.stone,l:"flag",uv:.6,snow:a*.5});return n.at([0,r,0],()=>{n.box(o-.4,l,i-1.1,{p:[0,0,-.55],c:"#b04a34",l:"plaster",uv:.5,skip:"bt",sh:[0,.8,l,.8]});let h=5,f=(o-.5)/h;for(let d=0;d<=h;d++)Wa(n,(d/h-.5)*(o-.4),c-.3,l,{color:"#8a5236"});for(let d=0;d<h;d++){let p=((d+.5)/h-.5)*(o-.5),u=d===2;if(n.box(f-.2,l-.5,.06,{p:[p,.02,c-1.07],c:B.woodDark,l:"wood",bev:.01}),u){for(let m of[-1,1])n.quad(f*.4,l-.62,{p:[p+m*f*.62,.04,c-.8],r:[0,m*1.1,0],l:"door",rect:Pt[0],g:.7});n.quad(f*.8,l-.66,{p:[p,.04,c-1.03],c:"#c98a4c",g:1})}else for(let m=0;m<3;m++)n.quad((f-.26)/3,l-.62,{p:[p+(m-1)*(f-.24)/3,.04,c-1.03],l:"door",rect:Pt[m%2],g:1.3,sh:[0,.95,l,.7]})}n.box(o-.3,.3,.16,{p:[0,l-.34,c-.3],c:B.wood,l:"wood"}),n.quad(o-.5,.24,{p:[0,l-.31,c-.21],l:"mural",rect:kt(Fe.B,4)}),Qt(n,s,{p:[0,l-.5,c-.1],w:1.5,h:.62,style:"dark"}),Ga(n,{w:o+.3,d:i+.2,y:l,rise:1.5,over:.35,side:.5,lift:.5,ridgeLift:.3,snow:a,horn:.6,color:"#7b7f7c"});for(let d of[-1,1])nt(n,{p:[d*f,l-.3,c+.1],s:1,color:"#f0dcae",glow:2});Z0(n,{p:[-o/2+.7+f*.4,l-.36,c-.28],w:f-.5,h:.4,split:1,color:B.indigo,pattern:"waves",rod:!1});for(let d=0;d<3;d++)n.blob(.27,.09,.27,{p:[-o/2+1.1+d*.75,.08,c-.35],c:["#6b7f8c","#a98a5a","#7c8b6a"][d],l:"fabric",seg:10})}),n.build("mountainInn")}function o2(e={}){let{seed:t=4,snow:a=0,w:o=4.6,d:s=3.3,light:n=!0}=e,i=new Be(t),r=2.5,l=s/2,c=1.45,h=.42;i.hit("box",0,0,o,s),i.box(o+.3,.32,s+.3,{p:[0,-.02,0],c:B.stoneDark,l:"pebble",uv:.7,bev:.06});let f=9,d=r/f/2+.012;for(let m=0;m<f;m++){let g=.3+(m+.5)*(r/f),b=ie("#8f6440","#a97c52",i.rng());for(let x of[-1,1])i.tube([[-o/2-.16,g,x*(l-.1)],[o/2+.16,g,x*(l-.1)]],d,7,{c:b,l:"wood",uv:.8}),i.tube([[x*(o/2-.1),g+d,-l-.16],[x*(o/2-.1),g+d,l+.16]],d,7,{c:b,l:"wood",uv:.8})}let p=r+.3;for(let m of[-1,1])i.extrude([[-l,p],[l,p],[0,p+c*(l/(l+h))+.12]],.14,{p:[m*(o/2-.12),0,0],r:[0,Math.PI/2,0],c:"#8a6242",l:"plank",uv:.5});let u=m=>i.at([0,0,0],[0,m,0],()=>{let g=l+h;if(i.grid((b,x)=>[(b-.5)*(o+.9)+.03*Math.sin(x*30+b*4),p-.12+c*x+.02*Math.sin(b*19),g*(1-x)],10,8,{l:"shingle",uv:.55,uvw:[o,2.8],c:"#a98c6e",snow:a}),i.grid((b,x)=>[(b-.5)*(o+.9),p-.2+c*x,g*(1-x)-.03],1,1,{c:"#5b402c",l:"plank",sh:()=>.6}),i.box(o+.92,.14,.06,{p:[0,p-.23,g],c:"#6e4c32",l:"wood",bev:.015}),a>.05&&i.grid((b,x)=>{let v=1-Math.pow(Math.abs(2*b-1),6),w=.2*a*Math.pow(Math.sin(Math.PI*te(x*.92+.08,0,1)),.35)*(.5+.5*v);return[(b-.5)*(o+.98),p-.1+c*x+w+.035*Math.sin(b*23+x*5)+.03*Math.sin(b*9-x*11),g*(1-x)+(x<.06?.05+.03*Math.sin(b*31):0)]},26,9,{l:"snow",uv:.4,uvw:[o,2.8],c:"#fbfdff",ro:.8}),a>.5)for(let b=0;b<13;b++){let x=.1+i.rng()*.26;i.lathe([[0,-x],[.022,0]],5,{p:[(i.rng()-.5)*o*1.1,p-.2,g+.03],c:"#cfe4f2",ro:.15})}});u(0),u(Math.PI),i.tube([[-o/2-.5,p+c-.06,0],[o/2+.5,p+c-.06,0]],.1,7,{c:"#7a563a",l:"wood",snow:a});for(let m=0;m<1;m++)V6(i,-o*.2,l+.06),va(i,{p:[o*.2,1.1,l+.06],w:1.05,h:.85,kind:3,glow:2.2,hood:!0});i.box(.62,p+c+.55,.6,{p:[o/2-.7,0,-l+.35],c:"#c0b6a6",l:"pebble",uv:.8,bev:.05,snow:a*.8}),i.box(.74,.12,.72,{p:[o/2-.7,p+c+.55,-l+.35],c:B.stoneDark,l:"rock",snow:a});for(let m=0;m<13;m++){let g=m<5?0:m<9?1:2,b=g===0?m:g===1?m-5+.5:m-9+1;b>4||i.tube([[o/2-.05-b*.19-.12,.42+g*.165,l+.12],[o/2-.05-b*.19-.12,.42+g*.165,l+.56]],.09,7,{c:ie("#8a6544","#c69c6c",i.rng()),l:"wood",snow:a*.6,p:[0,-.32,0]})}if(a>.05)for(let m=0;m<7;m++)i.blob(.5+i.rng()*.3,.17,.32,{p:[(m/6-.5)*(o+.6),.02,l+.25+m%2*.1],c:"#f8fbff",l:"snow",noise:.2,seg:9,cut:-.2});return n&&nt(i,{p:[-o*.2+.75,p-.1,l+.38],s:.72,color:"#f3c46a",glow:2.4}),i.build("cabin")}function V6(e,t,a){e.box(1.16,2.18,.1,{p:[t,.28,a-.02],c:B.woodDark,l:"wood",bev:.02}),e.box(.98,2.04,.08,{p:[t,.3,a+.02],c:"#a5744a",l:"plank",uv:.9,bev:.02});for(let o of[.6,1.8])e.box(.9,.12,.05,{p:[t,o,a+.06],c:"#7a5233",l:"wood"});e.blob(.04,.04,.04,{p:[t+.36,1.25,a+.09],c:B.gold,seg:6,ro:.4}),e.box(1.5,.16,.6,{p:[t,0,a+.3],c:B.stone,l:"flag",bev:.03})}var vp=(e={})=>o2({snow:1,seed:9,w:4.2,...e});var l2={};X(l2,{bambooGrove:()=>$p,banyan:()=>yp,bush:()=>Rp,camelliaTree:()=>Ep,cherry:()=>Sp,cosmos:()=>Lp,crop:()=>Bp,daisies:()=>Pp,deadTree:()=>r2,fir:()=>Tp,grassTuft:()=>Ap,hackberry:()=>wp,leafPile:()=>Op,lotus:()=>Wp,ottelia:()=>Dp,pine:()=>qp,poplar:()=>zp,reeds:()=>Cp,rock:()=>jp,rocks:()=>Ip,snowPile:()=>Fp,succulents:()=>Hp,tree:()=>kp,waterTree:()=>Mp,willow:()=>_p});var n2=(e,t,a)=>e.map((o,s)=>J(o,t[s],a));function c0(e,t,a,o,{seg:s=6,div:n=6,c:i=B.bark,windH:r=8,l="bark",snow:c=0,k:h=.1,uv:f=.6}={}){e.tube(t,d=>J(a,o,d),s,{div:n,c:i,l,uv:f,caps:!1,snow:c,bend:(d,p)=>h*Math.pow(te(p/r),1.6)*r*.25,sh:(d,p)=>J(.72,1.05,te(p/1.6))})}function ya(e,t,a,o,s,n,i,r,l,c){let h=c.core??.66;e.blob(s*h,n*h*.91,i*h,{p:[t,a-n*.14,o],c:c.inner||ie(c.c,"#0c1a10",.45),l:"fabric",seg:8,rings:5,noise:c.core?.9:.4,bend:c.bendK*te(a/c.windH,.15,1.6)}),e.leaves(t,a,o,s,n,i,r,l,c)}var qs={banyan:{l:"leaf",c:"#2f5c30",c2:"#93b850"},hack:{l:"leafS",c:"#4a7434",c2:"#bccb62"},gold:{l:"leafS",c:"#b5701f",c2:"#f3c44a"},camellia:{l:"leafS",c:"#234d30",c2:"#5f8f48"},poplar:{l:"leafS",c:"#4f7f38",c2:"#c3d068"}},yp=I("banyan",(e,{s:t=1,seat:a=!0,ribbons:o=!0,dens:s=1}={})=>{let n=e.rng,i=8.4;e.hit("circle",0,0,(a?2.05:1)*t),e.at([0,0,0],[0,0,0],t,()=>{for(let c=0;c<9;c++){let h=c/9*6.283+n()*.3,f=.9,d=n.range(.3,.46);c0(e,[[Math.cos(h)*1.35,-.05,Math.sin(h)*1.35],[Math.cos(h+.15)*.78,.35,Math.sin(h+.15)*.78],[Math.cos(h+f*.5)*.52,1.5,Math.sin(h+f*.5)*.52],[Math.cos(h+f)*.62,3.1,Math.sin(h+f)*.62]],d,d*.8,{seg:7,div:8,windH:i,k:0})}e.lathe([[.75,0],[.62,1],[.6,2.4],[.7,3.2],[.3,3.7]],9,{c:"#6b5a49",l:"bark",uv:.5});let r=[];for(let c=0;c<9;c++){let h=c/9*6.283+.2,f=n.range(3.1,4.3),d=n.range(4.7,5.8),p=[Math.cos(h)*f,d,Math.sin(h)*f*.92];c0(e,[[Math.cos(h)*.5,2.8,Math.sin(h)*.5],[Math.cos(h)*f*.42,3.9,Math.sin(h)*f*.42],p],.3,.1,{windH:i}),r.push(p)}r.push([.2,6.9,.2],[-1.5,6.6,1],[1.7,6.5,-.7],[1.2,6.3,1.5],[-.9,6.4,-1.4]),c0(e,[[0,3,0],[.2,5,0],[.3,6.7,-.2]],.4,.1,{windH:i});let l={...qs.banyan,windH:i,bendK:.16,alt:"#c9cc5a",altP:.02};r.forEach(([c,h,f],d)=>ya(e,c,h+.55,f,n.range(1.55,2),n.range(1.05,1.35),n.range(1.5,1.9),Math.round(56*s),.98,l));for(let c=0;c<7;c++){let h=c*.9+.4,f=n.range(1.4,2.6);ya(e,Math.cos(h)*f,n.range(5.9,6.6),Math.sin(h)*f,1.5,1.05,1.5,Math.round(34*s),.98,l)}for(let c=0;c<15;c++){let h=n()*6.283,f=n.range(1.3,3.5),d=n.range(4,4.9),p=c<4?0:n.range(1.6,3),u=Math.cos(h)*f,m=Math.sin(h)*f;e.tube([[u,d,m],[u+n.range(-.08,.08),(d+p)/2,m],[u+n.range(-.12,.12),p,m]],c<4?.06:.02,4,{c:"#7f6a55",caps:!1,bend:(g,b)=>c<4?0:(d-b)*.12})}if(o)for(let c=0;c<12;c++){let h=n()*6.283,f=Math.cos(h)*.86,d=Math.sin(h)*.86,p=n.range(1.2,2.5);e.grid((u,m)=>[f*1.05+(u-.5)*.09*-Math.sin(h),p-(1-m)*.6,d*1.05+(u-.5)*.09*Math.cos(h)],1,3,{c:n.pick(["#d8432f","#e6503a","#c8402f"]),l:"fabric",bend:(u,m)=>(p-m)*.5,fl:(u,m)=>(p-m)*.06,ph:n()})}if(o&&e.lathe([[.93,0],[.98,.09],[.93,.18]],12,{p:[0,1.5,0],c:"#d8432f",l:"fabric"}),a){e.lathe([[1.45,0],[2.02,0],[2.02,.4],[1.45,.42]],20,{c:"#d2c7b2",l:"pebble",uv:.7,sh:[0,.72,.4,1]});for(let c=0;c<14;c++){let h=(c+.5)/14*6.283;e.box(.86,.11,.62,{p:[Math.sin(h)*1.78,.38,Math.cos(h)*1.78],r:[0,h,0],c:c%2?"#d6d0c2":"#c6bfb0",l:"rock",bev:.035,j:.01})}e.lathe([[0,.36],[1.5,.34]],14,{c:"#77654d",l:"soil",uv:.5})}})}),wp=I("hackberry",(e,{s:t=1,autumn:a=0,dens:o=1}={})=>{let s={...a?qs.gold:qs.hack,windH:7,bendK:.17};i2(e,{s:t,H:7,trunk:.24,spread:2.5,o:s,dens:o})}),kp=I("tree",(e,{s:t=1,h:a=5,spread:o=1.7,c1:s="#3f6e35",c2:n="#a3bd58",dens:i=1,leaf:r="leafS"}={})=>i2(e,{s:t,H:a,trunk:.17,spread:o,dens:i,o:{l:r,c:s,c2:n,windH:a,bendK:.16}}));function i2(e,{s:t,H:a,trunk:o,spread:s,o:n,dens:i=1,fork:r=.42,leafK:l=1}){let c=e.rng;e.hit("circle",0,0,(o+.12)*t),e.at([0,0,0],[0,c()*6,0],t,()=>{let h=[c.range(-.25,.25),c.range(-.2,.2)],f=a*r,d=[h[0],f,h[1]];e.lathe([[o*1.9,-.02],[o*1.25,.18],[o,.5]],8,{c:B.bark,l:"bark",uv:.8,sh:[0,.65,.5,.85]}),c0(e,[[0,.3,0],[h[0]*.3,f*.5,h[1]*.6],d],o,o*.72,{seg:8,windH:a});let p=6;for(let u=0;u<p;u++){let m=u/p*6.283+c()*.5,g=s*c.range(.62,.92),b=a*c.range(.62,.8),x=[d[0]+Math.cos(m)*g,b,d[2]+Math.sin(m)*g];c0(e,[d,n2(d,x,.5).map((v,w)=>w===1?v-.12:v),x],o*.55,.035,{seg:5,windH:a,div:5}),ya(e,x[0],x[1]+.2,x[2],s*c.range(.46,.58),a*c.range(.12,.155),s*.52,Math.round(27*i),a*.15*l,n)}ya(e,d[0],a*.88,d[2],s*.66,a*.15,s*.62,Math.round(36*i),a*.155*l,n),ya(e,d[0]+.2,a*.74,d[2],s*.75,a*.16,s*.7,Math.round(28*i),a*.155*l,n),c0(e,[d,[d[0],a*.8,d[2]]],o*.6,.04,{seg:5,windH:a})})}var _p=I("willow",(e,{s:t=1,green:a=!0}={})=>{let o=e.rng,s=5.4;e.hit("circle",0,0,.4*t),e.at([0,0,0],t,()=>{let n=[.5,2.7,.1];e.lathe([[.42,0],[.3,.2],[.24,.6]],8,{c:B.bark,l:"bark"}),c0(e,[[0,.3,0],[.12,1.5,.05],n],.24,.2,{seg:8,windH:s});let i=a?"#6d9440":"#a89a4e",r=a?"#c4d86e":"#e0cf7c";for(let l=0;l<8;l++){let c=l/8*6.283,h=o.range(1.2,1.8),f=o.range(4.2,5),d=[n[0]+Math.cos(c)*h,f,n[2]+Math.sin(c)*h];c0(e,[n,n2(n,d,.55).map((p,u)=>u===1?p+.45:p),d],.11,.03,{seg:5,windH:s});for(let p=0;p<7;p++){let u=c+o.range(-.9,.9),m=o.range(.35,1.25),g=n[0]+Math.cos(u)*h*m,b=n[2]+Math.sin(u)*h*m,x=o.range(1.9,3.1),v=1.15,w=f+o.range(-.2,.55)-m*.25,y=o()*6.28,k=o(),M=Math.cos(u),T=Math.sin(u);e.grid((z,q)=>[(z-.5)*v,-(1-q)*x,.16*Math.sin((1-q)*1.6)],1,4,{p:[g,w,b],r:[0,y,0],l:"willow",rect:[0,0,1,1],cf:(z,q)=>ie(r,i,te(-q/x+.1)),bend:(z,q)=>te(-q*.42+.06,0,1.5),ph:k,nfn:()=>[Math.sin(-y)*T+Math.cos(y)*M,.55,Math.cos(y)*T+Math.sin(y)*M]})}}for(let l=0;l<4;l++)ya(e,n[0]+o.range(-.7,.7),4.95,n[2]+o.range(-.6,.6),.9,.45,.85,9,.75,{l:"leafS",c:i,c2:r,windH:s,bendK:.14})})}),r2=I("deadTree",(e,{s:t=1,water:a=!1,leaves:o=0,h:s=4.6,snow:n=0}={})=>{let i=e.rng;e.hit("circle",0,0,.35*t);let r=[];e.at([0,0,0],[0,i()*6,0],t,()=>{let l="#8e8376";a||e.lathe([[.42,-.02],[.26,.15],[.17,.5]],7,{c:l,l:"bark"});let c=(h,f,d,p,u)=>{let m=[h[0]+f[0]*d,h[1]+f[1]*d,h[2]+f[2]*d],g=n2(h,m,.5).map(v=>v+i.range(-.1,.1)*d);if(c0(e,[h,g,m],p,p*.6,{seg:u>2?6:u>1?5:4,div:4,c:l,windH:s*1.3,snow:n,k:.08}),!u){r.push(m);return}let b=u>2?3:2+(i()>.5?1:0),x=i()*6;for(let v=0;v<b;v++){let w=x+v/b*6.283,y=i.range(.55,.9),k=[f[0]*.55+Math.cos(w)*y,Math.max(.15,f[1]*.75+i.range(-.1,.25)),f[2]*.55+Math.sin(w)*y],M=Math.hypot(...k);c(m,k.map(T=>T/M),d*i.range(.62,.8),p*.58,u-1)}};c([0,a?-.8:.3,0],[i.range(-.12,.12),1,.05],s*.36+(a?.8:0),.19,3),o&&r.forEach(h=>{i()<o&&e.leaves(h[0],h[1]+.05,h[2],.42,.3,.42,5,.5,{l:"leafS",c:"#7d9148",c2:"#d3d57f",windH:s,bendK:.12})}),a&&e.lathe([[.2,-.02],[.42,.005],[.5,0]],12,{c:"#dfeceb",a:.5,m:"glass"})})}),Mp=(e={})=>r2({water:!0,leaves:.95,h:5,...e}),zp=I("poplar",(e,{s:t=1,h:a=9,autumn:o=0}={})=>{let s=e.rng;e.hit("circle",0,0,.3*t),e.at([0,0,0],t,()=>{c0(e,[[0,0,0],[.06,a*.4,0],[0,a*.94,.04]],.19,.03,{seg:7,windH:a,c:"#c5bfae"});let n={...o?qs.gold:qs.poplar,windH:a,bendK:.18};for(let i=0;i<9;i++){let r=i/8,l=a*(.26+r*.7),c=(.42+.5*Math.sin(Math.PI*te(r*.85+.12)))*.95;ya(e,s.range(-.14,.14),l,s.range(-.14,.14),c,a*.085,c,13,.86,n)}})}),qp=I("pine",(e,{s:t=1,h:a=6.5,snow:o=0}={})=>{let s=e.rng;e.hit("circle",0,0,.32*t),e.at([0,0,0],[0,s()*6,0],t,()=>{let n=s.range(-.5,.5),i=r=>[n*r*r+.1*Math.sin(r*5),a*r,.12*Math.sin(r*4)];c0(e,[i(0),i(.3),i(.6),i(.96)],.22,.05,{seg:7,div:8,c:"#8d6850",windH:a,snow:o*.4});for(let r=0;r<9;r++){let l=.38+r/8*.6,c=r*2.4+s(),h=(1-l)*1.9+.35,f=i(l),d=[f[0]+Math.cos(c)*h,f[1]+.15+(1-l)*.15,f[2]+Math.sin(c)*h];c0(e,[f,d],.07,.025,{seg:4,div:2,c:"#8d6850",windH:a});let p=.62+(1-l)*.5;e.leaves(d[0]*.85+f[0]*.15,d[1]+.12,d[2]*.85+f[2]*.15,p,.24,p,15,.72,{l:"needle",c:"#2a5238",c2:"#7ba05a",upright:!0,windH:a,bendK:.14,snow:o,hemi:!0})}e.leaves(i(1)[0],a*.98,0,.5,.42,.5,13,.7,{l:"needle",c:"#2f5a3a",c2:"#86aa60",upright:!0,windH:a,bendK:.16,snow:o})})}),Tp=I("fir",(e,{s:t=1,h:a=7,snow:o=0,dens:s=1}={})=>{let n=e.rng;e.hit("circle",0,0,.35*t),e.at([0,0,0],[0,n()*6,0],t,()=>{c0(e,[[0,0,0],[0,a*.5,0],[0,a,0]],.2,.02,{seg:6,div:3,c:"#6d594a",windH:a});let i=10;for(let r=0;r<i;r++){let l=r/(i-1),c=a*(.13+l*.8),h=J(1.75,.3,Math.pow(l,.85)),f=Math.round(J(11,5,l)*s),d=n();e.lathe([[h*.62,c-h*.32],[h*.3,c+.08],[.02,c+a*.075]],8,{c:"#1f3f30",sh:()=>.9,snow:o*.8,bend:.1*l});for(let p=0;p<f;p++){let u=p/f*6.283+r*.7+n()*.2,m=h*n.range(.92,1.12),g=m*.95+.12,b=.36+n()*.14,x=n.range(.85,1.12);e.grid((v,w)=>{let y=v*m;return[y*Math.cos(u)-(w-.5)*g*Math.sin(u),c+.12-y*b*(.5+.6*v)-Math.abs(w-.5)*g*.22,y*Math.sin(u)+(w-.5)*g*Math.cos(u)]},2,2,{l:"fir",rect:[0,0,1,1],cf:(v,w,y)=>ie("#23483a","#7a9d68",te(Math.hypot(v,y)/h*.7)*x),snow:o,bend:(v,w,y)=>.05*(c/a)+.05*Math.hypot(v,y),ph:d,nfn:()=>[Math.cos(u)*.55,.85,Math.sin(u)*.55]})}}o>.3&&e.blob(.09,.2,.09,{p:[0,a-.05,0],c:"#fff",l:"snow",seg:6})})}),Ep=I("camelliaTree",(e,{s:t=1,color:a="#c8322f",bloom:o=1}={})=>{let s=e.rng;e.hit("circle",0,0,.3*t),e.at([0,0,0],t,()=>{for(let r=0;r<3;r++){let l=r*2.1;c0(e,[[0,0,0],[Math.cos(l)*.12,.6,Math.sin(l)*.12],[Math.cos(l)*.45,1.5,Math.sin(l)*.4]],.09,.035,{windH:3,seg:6})}let i={...qs.camellia,windH:3,bendK:.1};for(let[r,l,c,h]of[[0,1.75,0,.95],[.55,1.45,.3,.62],[-.55,1.5,.2,.65],[0,2.3,-.1,.62]])ya(e,r,l,c,h,h*.82,h,Math.round(26*h),.62,i),Tt(e,r,l,c,h*1.02,h*.86,Math.round(11*h*o),.13,[a,ie(a,"#ff9a9a",.35),a]);for(let r=0;r<9;r++)e.lathe([[0,.02],[.09,.035],[.05,.03],[0,.03]],6,{p:[s.range(-1,1),.01,s.range(-.7,1)],c:a})})}),Sp=I("cherry",(e,{s:t=1,color:a="#e2718f",color2:o="#fde3e8"}={})=>i2(e,{s:t,H:4.8,trunk:.17,spread:2.1,fork:.34,dens:2.1,leafK:.86,o:{l:"blossom",c:a,c2:o,core:.4,inner:ie(a,"#7a3450",.42),windH:4.8,bendK:.16}})),Rp=I("bush",(e,{s:t=1,flower:a="",c1:o="#35602f",c2:s="#8db352"}={})=>{let n=e.rng;e.hit("circle",0,0,.5*t),e.at([0,0,0],t,()=>{for(let i=0;i<3;i++){let r=(i-1)*.36,l=n.range(.38,.5);ya(e,r,l*.72,n.range(-.1,.1),l,l*.8,l,11,.5,{l:"leafS",c:o,c2:s,windH:2,bendK:.08,hemi:!0}),a&&Tt(e,r,l*.8,0,l,l*.8,6,.075,[a])}})}),Ts=(e,t,a,o,s,n,i,r,l,c=.35)=>{let h=e.rng;for(let f=0;f<a;f++){let d=f*2.4,p=Math.sqrt(f/a)*l,u=h.range(.8,1.2),m=h();e.grid((g,b)=>[(g-.5)*o*u,b*s*u,b*b*.12*s],1,2,{p:[Math.cos(d)*p,-.02,Math.sin(d)*p],r:[0,h()*6.28,0],l:t,rect:n||[0,0,1,1],cf:(g,b)=>ie(i,r,te(b/s)),bend:(g,b)=>(b/s)**2*s*c,ph:m,nfn:()=>[0,.9,.45]})}},Ap=I("grassTuft",(e,{s:t=1,c1:a="#567a35",c2:o="#b3c566"}={})=>e.at([0,0,0],t,()=>Ts(e,"grass",4,.75,.55,null,a,o,.16))),Cp=I("reeds",(e,{s:t=1,n:a=9}={})=>e.at([0,0,0],t,()=>{Ts(e,"reed",a,1.25,2.1,null,"#8f9a55","#fbf0d2",.7,.32),Ts(e,"grass",5,1.1,1.1,null,"#5d7a3c","#aab75f",.6)})),Lp=I("cosmos",(e,{s:t=1,n:a=7,spread:o=.6}={})=>e.at([0,0,0],t,()=>{let s=e.rng;for(let n of["#e85f96","#f7eef2","#c43a7c","#f3a8c4"])Ts(e,"flowers",Math.ceil(a/3),.62,.8,zo[0],ie("#7fae62",n,.35),n,o,.3);Ts(e,"grass",3,.7,.4,null,"#4f7435","#9db55a",o*.7)})),Pp=I("daisies",(e,{s:t=1,spread:a=.45}={})=>e.at([0,0,0],t,()=>Ts(e,"flowers",5,.6,.5,zo[2],"#8fb06a","#ffffff",a))),Bp=I("crop",(e,{kind:t="rape",w:a=6,d:o=4,dens:s=1,ridge:n=!0}={})=>{let i=e.rng,r={rape:["flowers",zo[1],.85,"#6f9a3c","#ffd92e",.3],rice:["grass",null,.62,"#4f8433","#b9d45a",.29],riceGold:["grass",null,.72,"#a07b2c","#f3cd58",.29],seedling:["grass",null,.36,"#4f8f3a","#bfe068",.42],veg:["fan",null,.34,"#3d7a37","#a7d06a",.46],corn:["grass",null,1.5,"#4d7f33","#a8c552",.42]}[t],[l,c,h,f,d,p]=r,u=p/Math.sqrt(s);t==="seedling"?(e.box(a,.06,o,{p:[0,-.04,0],c:"#6d5a42",l:"soil",bev:0}),e.grid((b,x)=>[(b-.5)*a,.07,(.5-x)*o],1,1,{c:"#86bfd0",a:.6,m:"glass",ro:.12})):e.box(a,.12,o,{p:[0,-.08,0],c:"#80694c",l:"soil",uv:.5,bev:.02});let m=Math.max(1,Math.floor(o/u)),g=Math.max(1,Math.floor(a/(u*1.15)));for(let b=0;b<m;b++)for(let x=0;x<g;x++){let v=((x+.5+i.range(-.2,.2))/g-.5)*a,w=((b+.5)/m-.5)*o,y=i.range(.85,1.15),k=t==="veg",M=1+Kt(v*.4,1,w*.4)*.16,T=(v*.13+w*.09)%1;if(k){for(let z of[0,1.2])e.quad(.5*y,.5*y,{p:[v,.05+z*.05,w+.24],r:[-1.25,z*.2,0],l,rect:[0,0,1,1],c:ie(f,d,i()*.7+.2),nfn:()=>[0,.4,1]});continue}e.grid((z,q)=>[(z-.5)*u*2.1*y,q*h*y*M,q*q*.08],1,2,{p:[v,0,w],r:[0,i.range(-.5,.5),0],l,rect:c||[0,0,1,1],cf:(z,q)=>ie(f,d,Math.pow(te(q/h),1.3)),bend:(z,q)=>(q/h)**2*h*.34,ph:T,nfn:()=>[0,.92,.4]})}if(n)for(let b of[-1,1])e.box(a+.5,.2,.3,{p:[0,-.05,b*(o/2+.12)],c:"#94835f",l:"soil",bev:.07,j:.02}),e.box(.3,.2,o,{p:[b*(a/2+.12),-.05,0],c:"#94835f",l:"soil",bev:.07})}),Dp=I("ottelia",(e,{r:t=1.4,n:a=16}={})=>{let o=e.rng;for(let s=0;s<a;s++){let n=o()*6.28,i=Math.sqrt(o())*t,r=Math.cos(n)*i,l=Math.sin(n)*i,c=o.range(.09,.13);e.tube([[r+o.range(-.3,.3),-.7,l+o.range(-.2,.2)],[r,0,l]],.012,3,{c:"#7f9c58",caps:!1});for(let h=0;h<3;h++){let f=h*2.094+n;e.blob(c*.78,.018,c*.62,{p:[r+Math.cos(f)*c*.62,.035,l+Math.sin(f)*c*.62],r:[0,-f,.22],c:"#ffffff",seg:7,rings:3})}e.blob(c*.34,c*.22,c*.34,{p:[r,.05,l],c:"#f3c63a",seg:6,rings:3})}for(let s=0;s<a*.5;s++){let n=o()*6.28,i=Math.sqrt(o())*t,r=o.range(.4,.8);e.grid((l,c)=>[(l-.5)*r,.006,(c-.5)*.09*Math.sin(Math.PI*te(l,.05,.95))],4,1,{p:[Math.cos(n)*i,0,Math.sin(n)*i],r:[0,o()*6,0],c:"#6d9148",ro:.4})}}),Hp=I("succulents",(e,{n:t=14,r:a=.45,planter:o=!0}={})=>{let s=e.rng;o&&(e.box(a*2.3,.22,a*1.3,{c:"#8a6a4c",l:"plank",uv:1}),e.box(a*2.15,.04,a*1.15,{p:[0,.19,0],c:"#5d4c3a",l:"soil",bev:0}));for(let n=0;n<t;n++)Xn(e,s.range(-.85,.85)*a,o?.22:0,s.range(-.42,.42)*a,s.range(.07,.13),s.pick(["#8fb58a","#c48f9f","#7fa7a0","#c7c48a","#9a86ae","#d9a48f"]))}),jp=I("rock",(e,{s:t=1,color:a="#c2bcae",moss:o=.3,snow:s=0,flat:n=.7,collide:i=!0}={})=>{let r=e.rng,l=r()*40;i&&e.hit("circle",0,0,.55*t),e.at([0,0,0],[0,r()*6,0],t,()=>{let c=(h,f,d,p,u)=>e.grid((m,g)=>{let b=m*6.283,x=Math.PI*(1-g),v=Math.sin(x)*Math.sin(b),w=Math.cos(x),y=Math.sin(x)*Math.cos(b),k=1+.3*Kt(v*1.6+u,w*1.6,y*1.6+u)+.12*Kt(v*4+u,w*4,y*4);return[v*h*k,Math.max(-.12,w*f*k*(w>0?1:.4)),y*d*k]},9,6,{p,wrapU:!0,facet:!0,uvw:[4,2],l:"rock",uv:.5,snow:s,cf:(m,g,b,x,v)=>ie(a,"#6f7f4a",v>.45&&Kt(m*3,g*3,b*3+u)>.5-o?.55:0),sh:(m,g)=>J(.68,1.05,te(g/(f*.7)))});c(.62,.62*n,.52,[0,0,0],l),r()<.75&&c(.3,.3*n,.28,[r.range(-.6,.6),0,.38],l+5)})}),Ip=I("rocks",(e,{n:t=5,r:a=1.2,snow:o=0,color:s}={})=>{let n=e.rng;e.hit("circle",0,0,a*.8);for(let i=0;i<t;i++){let r=n()*6.28,l=n()*a*.7,c=n.range(.25,.6),h=n()*40;e.grid((f,d)=>{let p=f*6.283,u=Math.PI*(1-d),m=Math.sin(u)*Math.sin(p),g=Math.cos(u),b=Math.sin(u)*Math.cos(p),x=1+.32*Kt(m*1.6+h,g*1.6,b*1.6);return[m*c*x*1.1,Math.max(-.1,g*c*x*.75),b*c*x]},8,5,{p:[Math.cos(r)*l,0,Math.sin(r)*l],wrapU:!0,facet:!0,uvw:[3,2],l:"rock",c:s||n.pick(["#bdb8ab","#a9a69d","#cdc4b0"]),snow:o,sh:(f,d)=>J(.68,1.05,te(d/(c*.6)))})}}),Fp=I("snowPile",(e,{s:t=1}={})=>{let a=e.rng;for(let o=0;o<3;o++)e.blob(a.range(.5,.9)*t,a.range(.22,.36)*t,a.range(.45,.7)*t,{p:[a.range(-.5,.5)*t,0,a.range(-.25,.25)*t],c:"#fafcff",l:"snow",uv:.6,noise:.22,seg:12,cut:-.12,sh:(s,n)=>J(.86,1.02,te(n/(.2*t)))})}),Op=I("leafPile",(e,{s:t=1,color:a="gold"}={})=>{let o=e.rng,s=a==="gold"?["#e0a02e","#c9742a","#f0c552","#a85a2a"]:["#7d8a45","#a89a4e","#8a6a3a"];e.blob(.62*t,.17*t,.5*t,{c:"#8a5a2a",noise:.3,seg:9,cut:-.1});for(let n=0;n<46;n++){let i=o()*6.28,r=Math.sqrt(o())*.85*t,l=o.range(.07,.12),c=.2*t*Math.max(0,1-(r/(.72*t))**2)+.02;e.mesh([-l,0,0,0,.02,-l*.55,l,0,0,0,.025,l*.55],[0,0,0,0,0,0,0,0],[0,3,1,1,3,2],{p:[Math.cos(i)*r,c,Math.sin(i)*r],r:[o.range(-.4,.4),o()*6,o.range(-.4,.4)],c:o.pick(s)})}}),$p=I("bambooGrove",(e,{n:t=9,r:a=.9,h:o=4.2}={})=>{e.hit("circle",0,0,a),Vn(e,t,a,o,.045,8,.85);for(let s=0;s<6;s++)e.blob(.3,.05,.26,{p:[e.rng.range(-a,a),0,e.rng.range(-a,a)],c:"#a08a55",l:"soil",seg:7,noise:.3})}),Wp=I("lotus",(e,{n:t=9,r:a=1.2}={})=>{let o=e.rng;for(let s=0;s<t;s++){let n=o()*6.28,i=Math.sqrt(o())*a,r=o.range(.2,.34),l=o()<.4?o.range(.15,.4):.02;l>.1&&e.tube([[Math.cos(n)*i,-.2,Math.sin(n)*i],[Math.cos(n)*i,l,Math.sin(n)*i]],.013,4,{c:"#6b8a4a"}),e.lathe([[0,0],[r*.6,.02],[r,l>.1?.09:.015]],11,{p:[Math.cos(n)*i,l,Math.sin(n)*i],c:o.pick(["#5f9150","#79a85a","#4f8048"]),bend:l*.2,sh:(c,h,f)=>.8+.25*Math.hypot(c,f)/r}),s%4===0&&Tt(e,Math.cos(n)*i+.2,l+.2,Math.sin(n)*i,.01,.01,1,.13,["#f3a5bd"])}});var c2={};X(c2,{DYE:()=>Bt,banner:()=>Up,basket:()=>b5,basketP:()=>Ua,bench:()=>Jp,bins:()=>s5,brazier:()=>v5,cafeTableSet:()=>h5,catHouse:()=>M5,chair:()=>f5,chairP:()=>Kn,dyeCloth:()=>Qp,dyeRack:()=>Zp,dyeVat:()=>Yp,fence:()=>r5,guitar:()=>y5,guitarCase:()=>_5,lantern:()=>Np,lanternString:()=>Gp,micStand:()=>k5,mushroom:()=>g5,mushroomP:()=>Or,noticeBoard:()=>S5,paperUmbrella:()=>R5,parasolSet:()=>l5,parcels:()=>d5,photoProps:()=>T5,plinth:()=>z5,pot:()=>p5,potRow:()=>m5,prayerFlags:()=>Xp,signpost:()=>n5,speaker:()=>w5,standSign:()=>i5,stoneLantern:()=>L5,stoneStool:()=>e5,stoneTable:()=>t5,streamer:()=>Kp,streetLamp:()=>a5,suitcase:()=>u5,swing:()=>E5,teaSet:()=>x5,teaSetP:()=>Es,umbrellaP:()=>$r,umbrellaSky:()=>A5,utilityPole:()=>o5,weddingArch:()=>q5,well:()=>C5,windChime:()=>Vp,yardJunk:()=>P5});var Np=I("lantern",(e,t)=>nt(e,t)),Gp=I("lanternString",(e,{w:t=8,h:a=3.8,n:o=6,sag:s=.5,colors:n=["#d8452f","#e8783a","#f0c46a"],s:i=.8,bulbs:r=!1}={})=>{let l=c=>a-s*4*c*(1-c);e.tube(Array.from({length:11},(c,h)=>[(h/10-.5)*t,l(h/10),0]),.014,4,{c:B.dark,caps:!1});for(let c=0;c<o;c++){let h=(c+.5)/o,f=[(h-.5)*t,l(h),0];r?(e.cyl(.03,.03,.07,6,{p:[f[0],f[1]-.08,0],c:B.dark,bev:0}),e.blob(.055,.075,.055,{p:[f[0],f[1]-.13,0],c:"#ffd58a",g:3,e:.2,seg:7,rings:5}),c%4===1&&e.light(f[0],f[1]-.2,0,"#ffce85",.8,5)):nt(e,{p:f,s:i*e.rng.range(.9,1.1),color:n[c%n.length],drop:.12,light:c%2===0})}}),Up=I("banner",(e,{w:t=.6,h:a=1.4,y:o=2.6,text:s="",color:n=B.cream,fg:i=B.ink,pattern:r="plain",pole:l=!1,split:c=1}={})=>{l&&(e.hit("circle",0,0,.12),e.cyl(.05,.04,o+.35,7,{c:B.wood,l:"wood"}),e.tube([[0,o+.05,0],[t+.16,o+.05,0]],.022,5,{c:B.wood}),e.lathe([[0,0],[.22,0],[.2,.12],[.07,.16]],8,{c:B.stone,l:"rock"})),Z0(e,{p:[l?t/2+.1:0,o,0],w:t,h:a,text:s,color:n,fg:i,pattern:r,rod:!l,split:c})}),Vp=I("windChime",(e,{y:t=2.2,kind:a="brass"}={})=>{let o=e.rng,s={brass:"#d0a04a",bamboo:"#b9a35c",shell:"#f3e6da"}[a];e.at([0,t,0],()=>{e.tube([[0,0,0],[0,-.16,0]],.008,3,{c:B.rope,caps:!1}),e.lathe([[0,0],[.13,-.005],[.135,.03],[0,.035]],10,{p:[0,-.2,0],c:B.wood,bend:.03});for(let n=0;n<6;n++){let i=n/6*6.283,r=Math.cos(i)*.1,l=Math.sin(i)*.1,c=.2+n%3*.05,h=o();e.tube([[r,-.2,l],[r,-.3,l]],.004,3,{c:B.rope,bend:.05,ph:h,caps:!1}),a==="shell"?e.blob(.045,.05,.012,{p:[r,-.36,l],c:s,seg:7,rings:4,bend:.16,ph:h}):e.cyl(.014,.014,c,6,{p:[r,-.3-c,l],c:s,ro:.35,bend:.16,ph:h})}e.quad(.08,.16,{p:[0,-.82,0],l:"papers",rect:q0[3],bend:.35,fl:.03}),e.tube([[0,-.2,0],[0,-.68,0]],.004,3,{c:B.rope,bend:.2,caps:!1})})}),Xp=I("prayerFlags",(e,{a:t=[-3,3,0],b:a=[3,3.4,0],n:o=14,sag:s=.5,s:n=.42,colors:i=["#3f74b5","#f4efe2","#d8452f","#4f9a5a","#f0c040"]}={})=>{let r=c=>[J(t[0],a[0],c),J(t[1],a[1],c)-s*4*c*(1-c),J(t[2],a[2],c)],l=Math.atan2(-(a[2]-t[2]),a[0]-t[0]);e.tube(Array.from({length:13},(c,h)=>r(h/12)),.01,3,{c:B.rope,caps:!1});for(let c=0;c<o;c++){let h=r((c+.5)/o);e.at(h,[0,l,0],()=>{let f=.9+c%3*.1;e.grid((d,p)=>[(d-.5)*n*.86,-(1-p)*n*f,0],2,3,{c:i[c%5],l:"fabric",uv:1.5,bend:(d,p)=>-p*.8,fl:(d,p)=>-p*.16,ph:c*.13}),e.quad(n*.4,n*.55,{p:[0,-n*.78,.008],l:"papers",rect:q0[c%16],c:ie(i[c%5],"#ffffff",.3),bend:n*.4,fl:n*.08,ph:c*.13})})}}),Kp=I("streamer",(e,{h:t=4.4,color:a="#e8573a"}={})=>{e.hit("circle",0,0,.1),e.tube([[0,0,0],[.02,t*.6,0],[.12,t,0]],o=>.035*(1-o*.5),6,{c:"#d9cfb6",bend:(o,s)=>(s/t)**2*.4,div:6}),e.grid((o,s)=>[.1+o*.55,t*(.36+s*.62),0],3,7,{c:a,l:"fabric",bend:(o,s)=>(s/t)**2*.4+(o-.1)*.7,fl:o=>(o-.1)*.22,ph:0})}),Bt={pale:"#8fb4cf",sky:"#5b8fbd",mid:"#34699f",indigo:"#24507f",deep:"#173a63",night:"#10294a",red:"#a83a34",yellow:"#c79a2e",green:"#3f7d5a",purple:"#6a4a86"},Qp=I("dyeCloth",(e,{color:t="indigo",pattern:a="butterfly",w:o=1.6,h:s=2.1,y:n=2.5,poles:i=!0,pins:r=!0,fold:l=1,solid:c=!0}={})=>{let h=Bt[t]||t,f=e.rng(),d=Math.max(1,Math.round(o/s)),p=["butterfly","rings"].includes(a);if(i){for(let b of[-1,1]){for(let x of[-1,1])e.tube([[b*(o/2+.16),0,x*.4],[b*(o/2+.16),n+.16,-x*.05]],.032,6,{c:"#b7a25f",sh:(v,w)=>Math.abs(w*2.2%1)<.08?.75:1});e.tube([[b*(o/2+.16),n-.04,-.06],[b*(o/2+.16),n-.04,.06]],.055,6,{c:B.rope})}e.tube([[-o/2-.42,n+.02,0],[o/2+.42,n+.02,0]],.03,7,{c:"#c4b06c",sh:b=>Math.abs(b*2.4%1)<.08?.75:1}),c&&e.hit("box",0,0,o+.45,.35)}let u=Math.max(5,Math.round(o*5)),m=Math.max(6,Math.round(s*4)),g=p?s>o*1.15?[0,.5-s/o/2,1,.5+s/o/2]:[0,0,d,1]:[0,0,o/1.05,s/1.05];if(e.grid((b,x)=>{let v=(1-x)*s;return[(b-.5)*o*(1-.03*Math.sin(x*3)),n-v,l*(.05*Math.sin(b*o*6.5+.6)+.025*Math.sin(b*o*14))*(.35+.65*(1-x))]},u,m,{l:"dye:"+a,c:h,rect:g,bend:(b,x)=>te((n-x)*.3,0,1.4),fl:(b,x)=>te((n-x)*.075,0,.16),ph:f,ro:.95,sh:(b,x)=>.93+.1*Math.cos(b*6.5+.6)}),e.grid((b,x)=>[(b-.5)*o,n-.02+x*.05,Math.sin((x-.5)*3)*.045+0],u,2,{l:"dye:plain",c:h,rect:[0,0,1,.1]}),r)for(let b=0;b<Math.round(o*2);b++)e.box(.028,.1,.05,{p:[((b+.5)/Math.round(o*2)-.5)*o,n-.02,.03],c:B.woodPale,bev:.006})}),Zp=I("dyeRack",(e,{n:t=3,w:a=1.3,h:o=2,y:s=2.6,colors:n=["indigo","mid","pale","deep","sky"],patterns:i=["butterfly","net","flowers","rings","dots","waves","strips"]}={})=>{let r=t*(a+.12);for(let l=0;l<=t;l+=Math.max(1,Math.ceil(t/2))){let c=(l/t-.5)*(r+.3);for(let h of[-1,1])e.tube([[c,0,h*.55],[c,s+.2,-h*.06]],.036,6,{c:"#b7a25f"})}e.tube([[-r/2-.5,s+.03,0],[r/2+.5,s+.03,0]],.034,7,{c:"#c4b06c"}),e.hit("box",0,0,r+.3,.4);for(let l=0;l<t;l++){let c=((l+.5)/t-.5)*r,h=e.rng(),f=i[(l+(e.rng()*2|0))%i.length],d=o*e.rng.range(.85,1.05),p=f==="butterfly"||f==="rings";e.grid((u,m)=>[c+(u-.5)*a,s-(1-m)*d,(.05*Math.sin(u*a*6.5+l)+.02*Math.sin(u*a*15))*(1.1-m)],7,7,{l:"dye:"+f,c:Bt[n[l%n.length]]||n[l%n.length],rect:p?[0,.5-d/a/2,1,.5+d/a/2]:[0,0,a/1.05,d/1.05],bend:(u,m)=>te((s-m)*.3,0,1.4),fl:(u,m)=>te((s-m)*.075,0,.16),ph:h})}}),Yp=I("dyeVat",(e,{color:t="#1c3f6e",wood:a=!0,s:o=1,cloth:s=!0}={})=>{e.hit("circle",0,0,.62*o),e.at([0,0,0],o,()=>{if(a){for(let n=0;n<16;n++){let i=n/16*6.283;e.box(.235,.86+e.rng()*.03,.055,{p:[Math.sin(i)*.55,0,Math.cos(i)*.55],r:[0,i,0],c:ie("#8a5f3c","#6d4b30",e.rng()),l:"wood",bev:.012,cf:(r,l)=>l>.66?ie("#8a5f3c","#26466e",te((l-.6)*4)):"#83593a"})}for(let n of[.16,.62])e.lathe([[.585,0],[.605,.02],[.585,.06]],18,{p:[0,n,0],c:"#5b5a55",ro:.5})}else e.lathe([[.34,0],[.52,.2],[.6,.5],[.54,.8],[.6,.86],[.5,.88],[.48,.7]],16,{c:"#6f4a35",ro:.5,l:"plaster",uv:.6});e.lathe([[0,0],[.53,0]],18,{p:[0,.74,0],c:t,ro:.12});for(let n=0;n<9;n++){let i=e.rng()*6.28,r=Math.sqrt(e.rng())*.42;e.blob(.06,.012,.05,{p:[Math.cos(i)*r,.745,Math.sin(i)*r],c:"#7fa6c8",seg:7,rings:3})}e.tube([[.1,.55,0],[.62,1.42,-.25]],.026,6,{c:"#b99664",l:"wood"}),s&&e.grid((n,i)=>{let r=J(-.2,1.5,n),l=.55+(i>.5?(i-.5)*.24:-(.5-i)*.3);return[Math.sin(r)*l,.9-Math.abs(i-.5)*(i>.5?1.05:.4),Math.cos(r)*l]},7,6,{l:"dye:flowers",c:Bt.indigo,rect:[0,0,1.2,1]})})}),Jp=I("bench",(e,{len:t=1.7,style:a="wood"}={})=>{if(e.hit("box",0,0,t,.55),a==="stone"){e.box(t,.13,.5,{p:[0,.36,0],c:"#d4cdbd",l:"rock",bev:.04,j:.012});for(let o of[-1,1])e.box(.26,.38,.42,{p:[o*(t/2-.24),0,0],c:"#b9b2a3",l:"rock",bev:.04});return}for(let o=0;o<3;o++)e.box(t,.05,.13,{p:[0,.42,-.14+o*.155],c:o%2?"#a8754a":"#b58253",l:"wood",bev:.015,r:[0,0,0]});for(let o=0;o<2;o++)e.box(t,.13,.045,{p:[0,.6+o*.18,-.25-o*.045],r:[-.18,0,0],c:o?"#b58253":"#a8754a",l:"wood",bev:.015});for(let o of[-1,1]){let s=o*(t/2-.16);e.box(.07,.44,.07,{p:[s,0,.16],c:"#4b4a47",ro:.5}),e.box(.07,.96,.07,{p:[s,0,-.2],r:[-.12,0,0],c:"#4b4a47",ro:.5}),e.box(.06,.05,.46,{p:[s,.37,-.02],c:"#4b4a47"}),e.box(.08,.05,.44,{p:[s,.64,0],c:"#8a5a38",l:"wood"}),e.box(.05,.22,.05,{p:[s,.43,.17],c:"#4b4a47"})}}),e5=I("stoneStool",(e,{s:t=1}={})=>{e.hit("circle",0,0,.26*t),e.lathe([[0,0],[.19,0],[.26,.14],[.26,.28],[.2,.42],[0,.43]],12,{s:t,c:"#cfc8b9",l:"rock",uv:.9,sh:[0,.7,.4,1.04]})}),t5=I("stoneTable",(e,{chess:t=!0}={})=>{if(e.hit("circle",0,0,.62),e.lathe([[0,0],[.32,0],[.24,.1],[.2,.5],[.3,.6]],12,{c:"#bdb6a8",l:"rock"}),e.lathe([[0,0],[.6,0],[.63,.05],[.6,.1],[0,.11]],18,{p:[0,.6,0],c:"#d6d0c2",l:"rock"}),t){e.quad(.62,.62,{p:[0,.716,.31],r:[-Math.PI/2,0,0],l:"sign",rect:ve("chess",128,128,(o,s)=>{o.fillStyle="#d9c9a0",o.fillRect(-3,-3,s+6,s+6),o.strokeStyle="#4a3a28",o.lineWidth=1.4;for(let n=0;n<9;n++)o.beginPath(),o.moveTo(8+n*14,8),o.lineTo(8+n*14,120),o.moveTo(8,8+n*14),o.lineTo(120,8+n*14),o.stroke()})});let a=e.rng;for(let o=0;o<13;o++)e.cyl(.035,.035,.03,9,{p:[(Math.floor(a()*7)-3)*.068,.717,(Math.floor(a()*7)-3)*.068],c:o%2?"#c8402f":"#2a2a2a",bev:.008})}}),a5=I("streetLamp",(e,{h:t=3.1,style:a="old"}={})=>{if(e.hit("circle",0,0,.2),a==="modern"){e.lathe([[0,0],[.14,0],[.1,.1],[.05,.3],[.035,t*1.2]],8,{c:"#4a5257",ro:.45}),e.tube([[0,t*1.18,0],[0,t*1.32,.12],[0,t*1.33,.75]],.035,6,{c:"#4a5257",div:7}),e.box(.2,.05,.5,{p:[0,t*1.3,.8],c:"#5d666b"}),e.quad(.16,.42,{p:[0,t*1.298,.6],r:[Math.PI/2,0,0],c:"#fff3d0",g:4}),e.light(0,t*1.25,.8,"#ffe2ac",1.6,9);return}e.box(.36,.3,.36,{c:B.stone,l:"rock",bev:.04}),e.box(.14,t-.5,.14,{p:[0,.28,0],c:"#5d3b29",l:"wood",bev:.02});let o=t-.24;e.box(.4,.05,.4,{p:[0,o,0],c:"#5d3b29"}),e.box(.32,.42,.32,{p:[0,o+.05,0],tx:1.12,tz:1.12,c:"#ffe2a8",g:1.9,bev:.01});for(let s=0;s<4;s++)e.at([0,0,0],[0,s*Math.PI/2,0],()=>{e.quad(.33,.4,{p:[0,o+.06,.175],r:[.05,0,0],l:"window",rect:Q0[s%2],g:1.9})});for(let[s,n]of[[1,1],[1,-1],[-1,1],[-1,-1]])e.tube([[s*.17,o+.04,n*.17],[s*.19,o+.48,n*.19]],.018,4,{c:"#5d3b29"});e.lathe([[.42,0],[.36,.05],[.12,.2],[0,.24]],4,{p:[0,o+.47,0],a0:Math.PI/4,c:B.tile,l:"roof",uv:.8,flatN:!0}),e.blob(.045,.07,.045,{p:[0,o+.74,0],c:"#7d8689",seg:6}),e.light(0,o+.3,.1,"#ffc878",1.5,8)}),o5=I("utilityPole",(e,{h:t=6.2,wires:a=[[12,0]],junk:o=!0}={})=>{let s=e.rng;e.hit("circle",0,0,.18),e.lathe([[.15,0],[.1,t]],8,{c:"#b9b4a8",l:"plaster",uv:.6,sh:[0,.7,1,1]}),e.box(1.5,.09,.09,{p:[0,t-.6,.1],c:"#7a7d7c",l:"metal"}),e.box(1,.09,.09,{p:[0,t-1.15,.1],c:"#7a7d7c",l:"metal"});for(let n of[-.65,-.3,.3,.65])e.lathe([[.03,0],[.05,.05],[.03,.08],[.045,.12],[0,.17]],6,{p:[n,t-.51,.1],c:"#e8e4da",ro:.4});o&&(e.box(.34,.46,.2,{p:[0,2.6,.2],c:"#a9b0b2",l:"metal"}),e.quad(.3,.36,{p:[.02,1.35,.143],l:"papers",rect:C0[2]}),e.tube([[.1,2.6,.12],[.13,1.2,.13],[.12,.1,.12]],.018,4,{c:"#444"}));for(let[n,i,r=.6]of a)for(let l of[-.65,.3,.65])e.tube(Array.from({length:9},(c,h)=>{let f=h/8;return[l+n*f,t-.36-r*4*f*(1-f),.1+i*f]}),.012,3,{c:"#33312f",caps:!1})}),s5=I("bins",(e,{n:t=4}={})=>{let a=[["#2f6fb0","可回收"],["#4f8f4a","厨余"],["#c8402f","有害"],["#6d7376","其他"]];e.hit("box",0,0,t*.55,.55);for(let o=0;o<t;o++){let s=(o-(t-1)/2)*.55,[n,i]=a[o%4];e.box(.46,.78,.46,{p:[s,.08,0],tx:1.12,tz:1.12,c:n,bev:.05,ro:.6,sh:[0,.75,.8,1.05]}),e.box(.56,.1,.58,{p:[s,.86,0],c:ie(n,"#ffffff",.12),bev:.04,ro:.55}),e.quad(.34,.34,{p:[s,.36,.252],r:[.06,0,0],l:"sign",rect:ve("bin"+o,80,80,(r,l,c)=>{r.fillStyle=n,r.fillRect(-3,-3,l+6,c+6),r.strokeStyle="#fff",r.lineWidth=4,r.beginPath(),r.arc(l/2,28,16,.4,6),r.stroke(),ne(r,i,l/2,64,22,"#fff",{maxW:74})})});for(let r of[-1,1])e.cyl(.07,.07,.05,8,{p:[s+r*.18,.07,-.2],r:[0,0,Math.PI/2],c:"#2c2c2c"})}}),n5=I("signpost",(e,{texts:t=[["人民路","r"],["南城门","l"],["有信慢递","r"]],h:a=2.3}={})=>{e.hit("circle",0,0,.16),e.cyl(.075,.06,a,8,{c:"#7d5638",l:"wood",sh:[0,.7,1,1]}),e.lathe([[0,0],[.24,0],[.2,.12],[.07,.15]],8,{c:"#a9a294",l:"pebble"}),t.forEach(([o,s],n)=>{let i=a-.42-n*.38,r=.24*[...o].length+.42,l=s==="l"?-1:1;e.at([l*.12,i,.07],[0,e.rng.range(-.14,.14),e.rng.range(-.05,.05)],()=>{e.extrude([[-r/2,0],[r/2-(l>0?.15:0),0],...l>0?[[r/2+.03,.15]]:[],[r/2-(l>0?.15:0),.3],[-r/2+(l<0?.15:0),.3],...l<0?[[-r/2-.03,.15]]:[]].map(([c,h])=>l<0&&h===0&&c<0?[c+.15,h]:[c,h]),.05,{c:["#b98a57","#a8774a","#c29a68"][n%3],l:"wood"}),e.quad(r-.4,.25,{p:[0,.025,.03],l:"sign",rect:ve("sp|"+o+n%3,Math.round((r-.4)*180),46,(c,h,f)=>{c.fillStyle=["#b98a57","#a8774a","#c29a68"][n%3],c.fillRect(-3,-3,h+6,f+6),ne(c,o,h/2,f/2,38,"#33200f",{maxW:h})})})})})}),i5=I("standSign",(e,{text:t="今日有信",sub:a="",style:o="black",w:s=.62,h:n=.9}={})=>{e.hit("box",0,0,s,.5);for(let i of[1,-1])e.at([0,0,i*.2],[-i*.2,0,0],()=>{e.box(s,n,.045,{c:B.wood,l:"wood",bev:.015}),i>0&&e.quad(s-.1,n-.14,{p:[0,.07,.026],l:"sign",g:.15,rect:ve(`st|${t}|${a}|${o}`,130,190,(r,l,c)=>{let h=o==="black";r.fillStyle=h?"#2c3632":"#efe6d0",r.fillRect(-3,-3,l+6,c+6);let f=h?"#f1ecdc":"#2a211a";t.split("|").forEach((p,u)=>ne(r,p,l/2,40+u*34,30,u===0&&h?"#f3cf72":f,{maxW:l*.88})),a&&a.split("|").forEach((p,u)=>ne(r,p,l/2,c-46+u*22,17,f,{maxW:l*.88,weight:"normal"}))})})})}),r5=I("fence",(e,{len:t=4,h:a=.9,style:o="wood",snow:s=0}={})=>{let n=e.rng;if(e.hit("box",0,0,t,.16),o==="bamboo"){let r=Math.round(t/.13);for(let l=0;l<r;l++)e.tube([[(l/(r-1)-.5)*t,0,0],[(l/(r-1)-.5)*t+n.range(-.015,.015),a*n.range(.92,1.06),0]],.03,5,{c:ie("#b7a25f","#8f8a4a",n()),snow:s});for(let l of[.25,.75])e.tube([[-t/2,a*l,.035],[t/2,a*l,.035]],.025,5,{c:"#a8925a",snow:s});return}let i=Math.max(2,Math.round(t/1.3));for(let r=0;r<=i;r++)e.box(.12,a*n.range(1,1.1),.12,{p:[(r/i-.5)*t,-.02,0],r:[0,n.range(-.1,.1),n.range(-.03,.03)],c:"#8f6d4c",l:"wood",bev:.025,snow:s});for(let r of[.32,.68])for(let l=0;l<i;l++)e.box(t/i+.08,.09,.045,{p:[((l+.5)/i-.5)*t,a*r,.065],r:[0,0,n.range(-.025,.025)],c:ie("#a68460","#8a6a4a",n()),l:"wood",bev:.015,snow:s})}),l5=I("parasolSet",(e,{color:t="#f3ecdc",color2:a="#c8583f",chairs:o=2,table:s=!0,h:n=2.35}={})=>{e.hit("circle",0,0,.45),e.cyl(.24,.2,.09,10,{c:"#6b6b68"}),e.cyl(.03,.03,n,7,{c:"#b58253",l:"wood"});let i=8;for(let r=0;r<i;r++){let l=r/i*6.283,c=(r+1)/i*6.283,h=1.32;e.grid((f,d)=>{let p=J(l,c,f),u=d*h,m=1-.045*Math.sin(f*Math.PI)*d;return[Math.sin(p)*u*m,n+.1-.42*d*d-(d>.99,0),Math.cos(p)*u*m]},3,4,{c:r%2?t:a,l:"fabric",bend:.04}),e.grid((f,d)=>{let p=J(l,c,f);return[Math.sin(p)*h,n-.32-(1-d)*(.13+.03*Math.sin(f*3.14)),Math.cos(p)*h]},3,1,{c:r%2?t:a,l:"fabric",fl:(f,d)=>d<n-.36?.06:0,bend:.05,ph:r/i})}e.blob(.05,.07,.05,{p:[0,n+.13,0],c:"#b58253",seg:6}),s&&c5(e);for(let r=0;r<o;r++)Kn(e,{p:[Math.cos(r*Math.PI)*.95,0,.12],r:[0,r?Math.PI/2:-Math.PI/2,0]})});function c5(e,t=.72){e.lathe([[0,0],[.44,0],[.45,.02],[.43,.045],[0,.045]],16,{p:[0,t,0],c:"#c79a68",l:"wood",ro:.6});for(let[a,o,s]of[[.18,.12,"#f3ecdc"],[-.2,.05,"#5f7f86"]])e.lathe([[0,0],[.04,0],[.055,.07],[.045,.07],[.04,.05],[0,.05]],8,{p:[a,t+.045,o],c:s,ro:.4})}var h5=I("cafeTableSet",(e,{chairs:t=2}={})=>{e.hit("circle",0,0,.45),e.cyl(.22,.05,.08,10,{c:"#4a4a48"}),e.cyl(.035,.035,.72,7,{c:"#4a4a48"}),c5(e);for(let a=0;a<t;a++){let o=a/t*6.283+Math.PI/2;Kn(e,{p:[Math.sin(o)*.9,0,Math.cos(o)*.9],r:[0,o+Math.PI,0]})}});function Kn(e,{p:t=[0,0,0],r:a=[0,0,0],color:o="#a8754a"}={}){e.at(t,a,()=>{e.box(.42,.05,.42,{p:[0,.42,0],c:o,l:"weave",uv:2,bev:.018});for(let[s,n]of[[1,1],[-1,1]])e.box(.045,.43,.045,{p:[s*.18,0,n*.18],c:o,l:"wood",bev:.01});for(let s of[1,-1])e.box(.045,.92,.045,{p:[s*.18,0,-.19],r:[-.06,0,0],c:o,l:"wood",bev:.01});for(let s=0;s<3;s++)e.box(.36,.06,.025,{p:[0,.56+s*.125,-.23-s*.008],c:o,l:"wood",bev:.01})})}var f5=I("chair",(e,t)=>{Kn(e,t),e.hit("box",0,0,.42,.42)}),d5=I("parcels",(e,{n:t=6,w:a=1.4}={})=>{let o=e.rng,s=[];e.hit("box",0,0,a,.8);let n=(r,l,c,h,f,d,p)=>e.at([r,l,c],[0,p,0],()=>{e.box(h,f,d,{c:ie("#c79a66","#b5854f",o()),bev:.012,ro:.95}),e.quad(h*.96,f*.94,{p:[0,f*.02,d/2+.003],l:"goods",rect:L0[0]}),e.box(h+.004,.004,.07,{p:[0,f,0],c:"#e3cfa6",bev:0})}),i=-a/2+.25;for(;i<a/2-.1&&t>0;){let r=o.range(.4,.56),l=o.range(.3,.44),c=o.range(.36,.46);if(n(i,0,o.range(-.08,.08),r,l,c,o.range(-.15,.15)),t--,t>0&&o()<.75){let h=o.range(.2,.34);n(i+o.range(-.06,.06),l,0,r*.8,h,c*.8,o.range(-.4,.4)),t--,t>0&&o()<.5&&(n(i,l+h,0,r*.5,.18,c*.55,o.range(-.5,.5)),t--)}i+=r+.06}}),u5=I("suitcase",(e,{color:t="#8a959c",sticker:a=!0,handle:o=!0}={})=>{e.hit("box",0,0,.44,.28),e.box(.42,.6,.24,{p:[0,.07,0],c:t,bev:.05,ro:.4});for(let s=0;s<5;s++)e.box(.035,.52,.012,{p:[(s-2)*.075,.11,.121],c:ie(t,"#ffffff",.2),bev:.005,ro:.4});if(e.box(.43,.02,.25,{p:[0,.36,0],c:"#5a6268"}),o){for(let s of[-1,1])e.box(.018,.36,.018,{p:[s*.1,.66,-.07],c:"#b9c0c4",ro:.35,bev:.004});e.box(.24,.035,.035,{p:[0,1,-.07],c:"#33383b",bev:.012})}for(let s of[-1,1])for(let n of[-1,1])e.cyl(.035,.035,.03,8,{p:[s*.16+.015,.035,n*.08],r:[0,0,Math.PI/2],c:"#222"});a&&e.quad(.14,.1,{p:[.07,.46,.134],r:[0,0,.2],l:"papers",rect:C0[1]})}),p5=I("pot",(e,t)=>{x0(e,t),e.hit("circle",0,0,.2*(t.s||1))}),m5=I("potRow",(e,{n:t=5,w:a=2.2,kinds:o=["camellia","succulent","herb","orchid","cactus"]}={})=>{e.hit("box",0,0,a,.4);for(let s=0;s<t;s++)x0(e,{p:[((s+.5)/t-.5)*a,0,e.rng.range(-.08,.08)],s:e.rng.range(.75,1.15),kind:o[s%o.length]})});function Ua(e,{p:t=[0,0,0],s:a=1,fill:o="empty",flat:s=!1}={}){let n=e.rng,i=s?.1:.3;e.at(t,a,()=>{e.lathe([[0,0],[.2,0],[.24,i*.3],[.29,i],[.31,i+.01],[.3,i+.035],[.26,i],[.2,i*.5]],12,{c:"#d9b878",l:"weave",uv:2.4});let r=i*(s?.5:.75);if(o!=="empty"&&e.lathe([[0,.05],[.26,0]],10,{p:[0,r-.02,0],c:{mushroom:"#8a6a4a",veg:"#4a7a3a",plum:"#5a2a3a",rice:"#f0e6cc",cloth:"#24507f",chili:"#a82a1c",cheese:"#f3e3b4"}[o]||"#8a6a4a"}),o==="mushroom")for(let l=0;l<13;l++)Or(e,{p:[Math.cos(l*2.4)*.2*Math.sqrt(l/13),r,Math.sin(l*2.4)*.2*Math.sqrt(l/13)],s:n.range(.7,1.15),kind:l%5});if(o==="veg")for(let l=0;l<7;l++)e.leaves(Math.cos(l*2.4)*.15,r+.09,Math.sin(l*2.4)*.15,.09,.09,.09,3,.22,{l:"fan",c:"#3f7a35",c2:"#a7d06a",bendK:0});if(["plum","chili"].includes(o))for(let l=0;l<30;l++){let c=l*2.4,h=.23*Math.sqrt(l/30);e.blob(o==="plum"?.034:.016,.032,o==="plum"?.034:.05,{p:[Math.cos(c)*h,r+.05-h*.1,Math.sin(c)*h],r:[0,l,0],c:o==="plum"?n.pick(["#7a2c48","#93384a","#5d2240","#a8a04a"]):n.pick(["#c8301f","#e0482a"]),ro:.4,seg:6,rings:4})}if(o==="cheese")for(let l=0;l<9;l++)e.box(.09,.012,.34,{p:[(l-4)*.045,r+.02+l%2*.012,0],r:[.1,l*.05,.25],c:"#f7ebc6",bev:0});if(o==="cloth")for(let l=0;l<4;l++)e.box(.34,.05,.26,{p:[0,r+l*.05,0],r:[0,l*.2,0],c:["#24507f","#5b8fbd","#173a63","#34699f"][l],l:"dye:dots",uv:3})})}var b5=I("basket",(e,t)=>{Ua(e,t),e.hit("circle",0,0,.3*(t.s||1))});function Or(e,{p:t=[0,0,0],s:a=1,kind:o=0}={}){let s=[["#a8642e","#e8c24a"],["#7a4a2c","#e9d9b4"],["#b9a78c","#f3ecdc"],["#d0703a","#f0b27a"],["#8fa66a","#f3ecdc"]][o%5];e.at(t,[e.rng.range(-.3,.3),e.rng()*6,0],a,()=>{e.lathe([[.026,0],[.034,.02],[.022,.09]],6,{c:s[1]}),e.lathe([[.02,.075],[.075,.08],[.082,.1],[.06,.135],[0,o===2?.17:.15]],8,{c:s[0],ro:.6,sh:(n,i)=>i<.09?.75:1.05})})}var g5=I("mushroom",(e,{n:t=3,s:a=1.6,kind:o=0}={})=>{for(let s=0;s<t;s++)Or(e,{p:[Math.cos(s*2.2)*.12*s*.6,0,Math.sin(s*2.2)*.1*s*.6],s:a*(1-s*.18),kind:o})});function Es(e,{p:t=[0,0,0],s:a=1,tray:o=!0}={}){e.at(t,a,()=>{o&&e.box(.62,.03,.4,{c:"#6d452c",l:"wood",bev:.012});let s=o?.03:0;e.lathe([[0,0],[.06,0],[.09,.05],[.085,.1],[.04,.135],[0,.14]],10,{p:[-.16,s,0],c:"#8a4a32",ro:.5}),e.tube([[-.08,s+.05,0],[-.03,s+.09,0],[-.01,s+.13,0]],.012,5,{c:"#8a4a32"}),e.tube([[-.22,s+.11,0],[-.29,s+.08,0],[-.24,s+.03,0]],.01,4,{c:"#8a4a32",div:5}),e.blob(.014,.014,.014,{p:[-.16,s+.15,0],c:"#8a4a32",seg:5}),["#7a4a26","#c9862e","#a86a4a"].forEach((n,i)=>{let r=[.03+i*.105,s,.07-i%2*.13];e.lathe([[0,0],[.025,0],[.042,.045],[.036,.045],[.03,.03],[0,.03]],9,{p:r,c:"#f3efe4",ro:.35}),e.lathe([[0,.034],[.032,.034]],8,{p:r,c:n,ro:.15})})})}var x5=I("teaSet",(e,t)=>Es(e,t)),v5=I("brazier",(e,{teapot:t=!0,s:a=1}={})=>{let o=e.rng;e.hit("circle",0,0,.42*a),e.at([0,0,0],a,()=>{for(let s=0;s<3;s++){let n=s*2.094;e.tube([[Math.cos(n)*.34,0,Math.sin(n)*.34],[Math.cos(n)*.28,.24,Math.sin(n)*.28]],.025,5,{c:"#3a3836"})}e.lathe([[0,.14],[.26,.16],[.38,.3],[.42,.32],[.41,.35],[.34,.32],[.24,.24],[0,.23]],14,{c:"#4a4744",l:"metal",ro:.6});for(let s=0;s<16;s++){let n=s*2.4,i=.25*Math.sqrt(s/16),r=o();e.blob(.055,.04,.05,{p:[Math.cos(n)*i,.27+o()*.03,Math.sin(n)*i],c:r>.4?"#ff7a2a":"#3a2a24",e:r>.4?1.6:0,seg:5,rings:3,noise:.3})}if(t){for(let s=0;s<3;s++){let n=s*2.094+.5;e.tube([[Math.cos(n)*.2,.28,Math.sin(n)*.2],[Math.cos(n)*.17,.4,Math.sin(n)*.17]],.013,4,{c:"#2c2a28"})}e.lathe([[.165,0],[.185,.012],[.165,.024]],12,{p:[0,.39,0],c:"#2c2a28"}),e.lathe([[0,0],[.12,0],[.16,.07],[.14,.16],[.06,.2],[0,.21]],11,{p:[0,.41,0],c:"#b0703a",ro:.35}),e.tube([[.13,.47,0],[.22,.54,0],[.24,.61,0]],.018,5,{c:"#b0703a",ro:.35}),e.tube([[-.11,.57,0],[-.09,.72,0],[.09,.72,0],[.11,.57,0]],.012,5,{c:"#3a2a20",div:8})}e.light(0,.6,0,"#ff8a3a",1.4,5)})}),y5=I("guitar",(e,{lean:t=.18,color:a="#c98a48",stand:o=!0}={})=>{if(e.at([0,o?.12:.02,0],[-t,0,.04],()=>{let s=[];for(let n=0;n<26;n++){let i=n/26*6.283,r=-Math.cos(i),l=.19+.045*Math.cos(2*i)-.022*Math.cos(i)+(Math.abs(i-Math.PI)<1.2?-.01:0);s.push([Math.sin(i)*l*(r>0?.86:1.04),.25+r*.25])}e.extrude(s,.1,{c:"#8a5630",bev:.012,smooth:!0,ro:.4}),e.extrude(s.map(([n,i])=>[n*.95,.25+(i-.25)*.95]),.012,{p:[0,0,.05],c:a,l:"wood",bev:.003,smooth:!0,ro:.4}),e.cyl(.05,.05,.006,14,{p:[0,.32,.056],r:[Math.PI/2,0,0],c:"#1c1310",bev:0}),e.lathe([[.052,0],[.062,.002]],14,{p:[0,.32,.063],r:[Math.PI/2,0,0],c:"#efe0b8"}),e.box(.13,.025,.014,{p:[0,.14,.063],c:"#3a2418"}),e.box(.046,.5,.03,{p:[0,.42,.05],c:"#5a3a26",bev:.008}),e.box(.07,.14,.026,{p:[0,.91,.044],r:[-.15,0,0],c:"#5a3a26",bev:.012});for(let n of[-1,1])for(let i=0;i<3;i++)e.cyl(.009,.009,.03,5,{p:[n*.05,.94+i*.035,.04],r:[0,0,1.57],c:"#d8d8d0",ro:.3});for(let n=0;n<4;n++)e.tube([[(n-1.5)*.009,.155,.072],[(n-1.5)*.009,.93,.07]],.0016,3,{c:"#e8e4d8",caps:!1})}),o){for(let s of[-1,1])e.tube([[0,.5,-.16],[s*.2,0,.1]],.012,5,{c:"#2b2b2b"});e.tube([[0,.5,-.16],[0,0,-.32]],.012,5,{c:"#2b2b2b"}),e.box(.26,.02,.12,{p:[0,.11,.05],c:"#2b2b2b"})}}),w5=I("speaker",(e,{h:t=.62,sticker:a=!0}={})=>{e.hit("box",0,0,.42,.36),e.box(.4,t,.32,{c:"#2c2b2d",bev:.03,ro:.7}),e.box(.35,t-.06,.01,{p:[0,.03,.161],c:"#3a393c",l:"fabric",uv:4});for(let[o,s]of[[t*.32,.125],[t*.75,.07]])e.lathe([[s,0],[s*.95,.015],[s*.3,-.015],[s*.25,.01],[0,.015]],14,{p:[0,o,.166],r:[Math.PI/2,0,0],c:"#59585c",ro:.5});e.tube([[-.08,t,0],[-.07,t+.05,0],[.07,t+.05,0],[.08,t,0]],.014,5,{c:"#1f1f20",div:6}),a&&e.quad(.1,.13,{p:[.11,.04,.17],r:[0,0,-.15],l:"papers",rect:q0[2]})}),k5=I("micStand",(e,{h:t=1.2}={})=>{e.hit("circle",0,0,.14),e.lathe([[0,0],[.15,0],[.14,.03],[.02,.05]],12,{c:"#2b2b2b"}),e.cyl(.012,.012,t,6,{c:"#4a4a4c",ro:.4}),e.tube([[0,t-.02,0],[0,t+.06,.12]],.014,5,{c:"#2b2b2b"}),e.lathe([[.016,0],[.026,.12]],7,{p:[0,t+.03,.09],r:[.6,0,0],c:"#2b2b2b"}),e.blob(.036,.042,.036,{p:[0,t+.14,.17],c:"#a8a8aa",l:"fabric",uv:3,seg:8,ro:.5}),e.tube([[.02,t,.06],[.12,t*.5,.05],[.05,.03,.12],[.4,.01,.3]],.007,3,{c:"#222",div:10})}),_5=I("guitarCase",e=>{e.hit("box",0,0,1.15,.5);let t=[];for(let a=0;a<20;a++){let o=a/20*6.283;t.push([Math.cos(o)*(.56+(Math.cos(o)>0,0)),Math.sin(o)*(.2-.09*Math.cos(o))])}e.extrude(t,.09,{p:[0,.05,0],r:[-Math.PI/2,0,0],c:"#2a2624",smooth:!0}),e.extrude(t.map(([a,o])=>[a*.93,o*.88]),.01,{p:[0,.1,0],r:[-Math.PI/2,0,0],c:"#8a2f2a",l:"fabric",bev:.002,smooth:!0}),e.extrude(t,.05,{p:[0,.3,-.27],r:[-.25,0,0],c:"#2a2624",smooth:!0});for(let a=0;a<7;a++)e.quad(.1,.05,{p:[e.rng.range(-.35,.3),.107+a*.001,e.rng.range(-.06,.1)],r:[-1.57,0,e.rng()*3],c:e.rng.pick(["#8fae7a","#c98a7a","#a0a8c8","#d9c08a"])});for(let a=0;a<9;a++)e.cyl(.014,.014,.004,7,{p:[e.rng.range(-.3,.3),.107,e.rng.range(-.08,.1)],c:"#d8c88a",ro:.3,bev:0})}),M5=I("catHouse",(e,{name:t="主任办",style:a="box"}={})=>{e.hit("box",0,0,.72,.6),e.box(.7,.04,.56,{c:"#b5854f"});for(let o of[-1,1])e.box(.03,.46,.56,{p:[o*.34,0,0],c:"#c79a66",bev:.006});e.box(.7,.46,.03,{p:[0,0,-.265],c:"#b98a55",bev:.006});for(let o of[-1,1])e.box(.42,.025,.66,{p:[o*.18,.57,0],r:[0,0,-o*.52],c:"#c79a66",bev:.006});e.blob(.27,.09,.22,{p:[0,.08,.02],c:"#d98a5a",l:"fabric",seg:10}),e.box(.7,.13,.03,{p:[0,0,.265],c:"#c79a66",bev:.006}),Qt(e,t,{p:[0,.015,.29],w:.34,h:.1,style:"light",tilt:0}),e.lathe([[0,0],[.09,0],[.11,.05],[.09,.05],[.08,.02],[0,.02]],10,{p:[.52,0,.18],c:"#5f7f9a",ro:.4}),e.lathe([[0,.035],[.085,.035]],9,{p:[.52,0,.18],c:"#8a5a34"})}),z5=I("plinth",(e,{w:t=1.8,d:a=1.1,h:o=.55,moss:s=!0}={})=>{if(e.hit("box",0,0,t,a),e.box(t,o*.4,a,{c:"#a9a497",l:"ashlar",uv:.6,bev:.05,j:.015,sh:[0,.7,.3,1]}),e.box(t*.86,o*.45,a*.82,{p:[0,o*.38,0],c:"#b9b4a6",l:"rock",uv:.6,bev:.04,j:.012}),e.box(t*.95,o*.2,a*.92,{p:[0,o*.8,0],c:"#c6c0b1",l:"rock",uv:.6,bev:.04,j:.012}),s)for(let n=0;n<9;n++)e.blob(.14,.03,.1,{p:[e.rng.range(-t,t)*.45,o*(n%2?.4:1),e.rng.range(-a,a)*.42],c:"#6d8450",seg:7,rings:3,noise:.4})}),q5=I("weddingArch",(e,{w:t=2.4,h:a=2.6}={})=>{for(let i of[-1,1])e.hit("circle",i*t/2,0,.2);let o=i=>{let r=Math.PI*(1-i);return[Math.cos(r)*t/2,a-t/2+Math.sin(r)*t/2,0]},s=[[-t/2,0,0],[-t/2,(a-t/2)*.6,0],...Array.from({length:9},(i,r)=>o(r/8)),[t/2,(a-t/2)*.6,0],[t/2,0,0]];e.tube(s,.035,6,{c:"#f7f4ec",ro:.5});let n=e.rng;for(let i=0;i<17;i++){let r=i/16,l=r<.2?[-t/2,a*(.25+r*1.6),0]:r>.8?[t/2,a*(.25+(1-r)*1.6),0]:o((r-.2)/.6);e.leaves(l[0],l[1],l[2],.2,.18,.18,4,.34,{l:"leafS",c:"#6f8f6a",c2:"#c4d3ac",bendK:.03}),Tt(e,l[0],l[1],l[2]+.05,.18,.18,4,.075,["#fff6f0","#f6c9cf","#fbe6d8"])}for(let i of[-1,1])e.grid((r,l)=>[i*(t/2+.02+.16*Math.sin(r*5)*(1-l)+r*.2*(1-l)),a*.8*l,.1+.12*Math.cos(r*7)*(1-l*.6)],6,6,{c:"#ffffff",a:.62,m:"glass",fl:(r,l)=>(1-l/(a*.8))*.14,bend:(r,l)=>(1-l/(a*.8))*.6})}),T5=I("photoProps",e=>{e.hit("box",0,0,1.6,.8),e.lathe([[0,0],[.46,0],[.47,.015],[.46,.03],[0,.03]],20,{p:[-.6,.5,0],r:[1.25,.3,0],c:"#f1f0ea",ro:.25}),e.tube([[-.6,.5,-.05],[-.7,0,-.4]],.015,4,{c:"#333"});for(let t=0;t<3;t++){let a=t*2.094+.4;e.tube([[.5,1.12,0],[.5+Math.cos(a)*.36,0,Math.sin(a)*.36]],.017,5,{c:"#2c2c2e"})}e.box(.2,.15,.12,{p:[.5,1.14,0],c:"#29292b",ro:.5}),e.cyl(.055,.06,.13,10,{p:[.5,1.21,.05],r:[1.57,0,0],c:"#1d1d1f",ro:.4}),e.lathe([[0,0],[.045,0]],10,{p:[.5,1.21,.183],r:[1.57,0,0],c:"#5b7f9a",ro:.1}),e.box(.44,.24,.3,{p:[1.02,0,.18],c:"#4a4540",l:"fabric"})}),E5=I("swing",(e,{w:t=1.8,h:a=2.6}={})=>{for(let s of[-1,1]){e.hit("circle",s*(t/2+.2),0,.2);for(let n of[-1,1])e.tube([[s*(t/2+.25),0,n*.6],[s*(t/2),a,0]],.05,6,{c:"#c9b28a",l:"wood"})}e.tube([[-t/2-.2,a,0],[t/2+.2,a,0]],.055,7,{c:"#c9b28a",l:"wood"});let o=(s,n)=>(a-n)*.16;for(let s of[-1,1])e.tube([[s*.42,a,0],[s*.42,.55,0]],.014,4,{c:B.rope,bend:o});e.box(1,.06,.34,{p:[0,.5,0],c:"#d6bd92",l:"wood",bend:o});for(let s of[-1,1])for(let n=0;n<4;n++)e.leaves(s*.42,.8+n*.42,0,.1,.16,.1,3,.24,{l:"leafS",c:"#5d8a4a",c2:"#b9cc8a",bendK:.06}),Tt(e,s*.42,.85+n*.42,.04,.09,.12,2,.06,["#fff","#f6c9cf"])}),S5=I("noticeBoard",(e,{w:t=1.8,h:a=1.1,title:o="便民告示"}={})=>{let s=e.rng;e.hit("box",0,0,t,.2);for(let n of[-1,1])e.box(.1,a+.95,.1,{p:[n*(t/2-.02),0,0],c:"#7d5638",l:"wood"});e.box(t,a,.06,{p:[0,.72,0],c:"#b98a57",l:"plank",uv:.8}),e.box(t+.3,.07,.42,{p:[0,a+.9,.05],r:[.2,0,0],c:"#8a5c3c",l:"shingle",uv:.8}),Qt(e,o,{p:[0,a+.62,.06],w:t*.5,h:.2,style:"dark",tilt:0});for(let n=0;n<11;n++){let i=s()<.4;e.quad(i?.26:.3,i?.24:.2,{p:[s.range(-.42,.42)*t,.78+s()*(a-.42),.036+n*.002],r:[0,0,s.range(-.2,.2)],l:"papers",rect:i?C0[n%4]:T0[n%8],fl:.012,ph:s()})}}),$r=(e,{p:t=[0,0,0],r:a=[0,0,0],color:o="#e9d3a6",s=1,open:n=!0,ribs:i=16}={})=>e.at(t,a,s,()=>{if(e.tube([[0,0,0],[0,.92,0]],.012,5,{c:"#8a5a34"}),!n){e.lathe([[.02,.2],[.045,.3],[.035,.86],[.01,.92]],8,{c:o});return}e.lathe([[.72,.62],[.5,.74],[.25,.83],[.02,.88]],i,{c:o,ro:.6,g:.1,sh:(r,l,c)=>.92+.1*Math.cos(Math.atan2(r,c)*i)}),e.lathe([[.71,0],[.725,.012],[.7,.02]],i,{p:[0,.615,0],c:"#8a3f2a"}),e.lathe([[.44,0],[.46,.012]],i,{p:[0,.77,0],c:"#c8583f"});for(let r=0;r<8;r++){let l=r/8*6.283;e.tube([[Math.sin(l)*.7,.625,Math.cos(l)*.7],[0,.5,0]],.005,3,{c:"#a8794a",caps:!1})}e.lathe([[.04,0],[.02,.05],[0,.08]],7,{p:[0,.87,0],c:"#8a3f2a"}),Tt(e,.3,.8,.24,.02,.02,2,.045,["#c8402f"])}),R5=I("paperUmbrella",(e,t)=>$r(e,t)),A5=I("umbrellaSky",(e,{w:t=6,d:a=3,h:o=4,n:s=9}={})=>{let n=e.rng;for(let i=0;i<s;i++)$r(e,{p:[n.range(-.5,.5)*t,o+n.range(-.2,.2),n.range(-.5,.5)*a],r:[n.range(-.25,.25),0,n.range(-.25,.25)],s:1.15,color:n.pick(["#e9d3a6","#c8583f","#3f6f9a","#e0a83a","#6f9a7a"])})}),C5=I("well",(e,{roof:t=!0}={})=>{if(e.hit("circle",0,0,.75),e.lathe([[.7,0],[.72,.5],[.66,.6],[.5,.6],[.48,.1]],14,{c:"#c6bfae",l:"pebble",uv:.8,sh:[0,.7,.5,1]}),e.lathe([[0,.2],[.5,.2]],12,{c:"#1d3038",ro:.1}),!!t){for(let a of[-1,1])e.box(.1,1.7,.1,{p:[a*.62,.4,0],c:B.wood,l:"wood"});e.tube([[-.68,1.55,0],[.68,1.55,0]],.06,7,{c:B.woodPale,l:"wood"}),e.tube([[.1,1.5,0],[.1,.95,0]],.012,4,{c:B.rope}),e.lathe([[0,0],[.12,0],[.15,.2],[.13,.2],[.1,.05],[0,.05]],9,{p:[.1,.74,0],c:"#9a7046",l:"wood"});for(let a of[0,Math.PI])e.grid((o,s)=>[(o-.5)*1.8,2.05+s*.42,.62*(1-s)],1,1,{r:[0,a,0],c:B.tile,l:"roof",uv:.6,uvw:[1.8,.75]})}}),L5=I("stoneLantern",e=>{e.hit("circle",0,0,.25),e.lathe([[0,0],[.24,0],[.22,.1],[.1,.18],[.09,.6],[.2,.68],[.2,.74],[0,.74]],6,{c:B.stone,l:"rock"}),e.box(.28,.26,.28,{p:[0,.74,0],c:"#ffdca0",g:2,bev:.02});for(let[t,a]of[[1,1],[1,-1],[-1,1],[-1,-1]])e.box(.06,.27,.06,{p:[t*.12,.74,a*.12],c:B.stone,l:"rock"});e.lathe([[.3,0],[.28,.05],[.1,.18],[.05,.27],[0,.29]],6,{p:[0,1,0],c:B.stoneDark,l:"rock"}),e.light(0,.9,.1,"#ffc070",.9,4)}),P5=I("yardJunk",e=>{e.hit("box",0,0,1.3,.4),e.tube([[-.5,0,.05],[-.42,1.3,-.12]],.018,5,{c:"#c4b06c"}),e.lathe([[.16,0],[.12,.2],[.03,.4]],8,{p:[-.5,0,.05],c:"#c9a85c",l:"bark",uv:2}),e.lathe([[0,0],[.15,0],[.18,.26],[.165,.26],[.14,.04],[0,.04]],11,{p:[-.05,0,.05],c:"#5f86a8",ro:.5}),e.lathe([[.2,0],[.24,.1],[.25,.1],[.21,0]],12,{p:[.42,.06,0],c:"#e6e2d4"}),Ua(e,{p:[.45,0,0],s:.9})});var h2={};X(h2,{bicycle:()=>H5,buoy:()=>X5,cormorantRack:()=>V5,cup:()=>O5,ebike:()=>D5,fenghuolun:()=>B5,fishingBoat:()=>U5,jiamaStall:()=>N5,marketStall:()=>W5,milkTeaStall:()=>I5,pier:()=>G5,rushanStall:()=>$5,stallBase:()=>Qn,tricycle:()=>j5,wheelP:()=>Wr});function Wr(e,{r:t=.24,w:a=.09,hub:o="#d9dcda",tire:s="#2b2a2b",spokes:n=6,wire:i=!1}={}){e.at([0,0,0],[0,0,Math.PI/2],()=>{let r=a/2;e.lathe([[t*.72,-r*.8],[t*.93,-r],[t,-r*.55],[t,r*.55],[t*.93,r],[t*.72,r*.8],[t*.72,-r*.8]],18,{c:s,ro:.85}),e.lathe([[t*.73,-r*.85],[t*.64,-r*.7],[t*.64,r*.7],[t*.73,r*.85]],18,{c:o,ro:.4}),i||e.lathe([[0,-r*.5],[t*.66,-r*.35],[t*.66,r*.35],[0,r*.5]],14,{c:ie(o,"#7a7f80",.3),ro:.5}),e.cyl(t*.2,t*.2,a*1.15,9,{p:[0,-a*.575,0],c:"#8f9596",ro:.4})});for(let r=0;r<n;r++){let l=r/n*Math.PI*2;if(i)e.tube([[a*.2*(r%2?1:-1),0,0],[0,Math.cos(l)*t*.7,Math.sin(l)*t*.7]],.005,3,{c:"#c9cdcd",caps:!1,ro:.4});else for(let c of[-1,1])e.blob(.014,t*.075,t*.075,{p:[c*a*.3,Math.cos(l)*t*.42,Math.sin(l)*t*.42],c:"#3a3d3e",seg:6,rings:3})}}function X6(e,t="wheel"){let a=new Be(1);Wr(a,e);let o=a.build(t);return o.userData.moving=!0,o}function Nr(e,t,a,o){let s=new Z.Group,n=t.build(e+"Body");s.add(n);let i=a.map(({x:r,y:l,z:c,o:h,parent:f})=>{let d=X6(h);return d.position.set(r,l,c),d.userData.r=h.r,(f||s).add(d),d});return o&&s.add(o),s.name=e,Object.assign(s.userData,{kit:e,colliders:t.colliders,lights:t.lights,roll:r=>i.forEach(l=>{l.rotation.x+=r/l.userData.r}),steer:r=>{o&&(o.rotation.y=r)},update:n.userData.update}),s}function B5(e={}){let{seed:t=2,load:a=!0,canopy:o=!0,mended:s=!1}=e,n=new Be(t),i="#c5402c",r="#8e2b1f",l="#f6eed8",c="#f29a2c",h=n.rng;n.hit("box",0,0,1.15,2.7);let f={ro:.38};n.box(1.1,.1,1.42,{p:[0,.42,-.6],c:"#3f4a48",l:"metal",bev:.02}),n.box(1.1,.05,1.42,{p:[0,.52,-.6],c:"#a8794c",l:"plank",uv:.8,bev:.01});for(let x of[-1,1])n.box(.05,.36,1.42,{p:[x*.545,.5,-.6],c:i,bev:.018,...f}),n.box(.07,.045,1.46,{p:[x*.545,.85,-.6],c:l,bev:.018,...f}),n.quad(1.3,.3,{p:[x*.573,.53,-.6],r:[0,x*Math.PI/2,0],l:"sign",ro:.4,rect:ve("fhl"+(x>0?"R":"L")+(s?"2":""),390,90,(v,w,y)=>{v.fillStyle=i,v.fillRect(-3,-3,w+6,y+6);let k=(q,E,C)=>{v.fillStyle=q,v.beginPath();let R=P=>x>0?P:w-P;v.moveTo(R(0),y),v.lineTo(R(0),y*.2+C);for(let P=0;P<6;P++){let L=P*44*E,H=L+44*E;v.quadraticCurveTo(R(L+12),y*(.95-P*.06),R(H+16),y*(.24+P*.09)+C)}v.lineTo(R(290*E),y),v.fill()};k("#f8c33c",.6,0),k(c,.48,10),k("#fff0b8",.34,22);let M=w*(x>0?.7:.3),T=M+63,z=y*.5;if(ne(v,"风火",M-31.6,z,62,"#fff8e4",{spacing:1.02}),s)v.save(),v.translate(T+1,z-3),v.rotate(.17),v.fillStyle="#dd4a31",v.beginPath(),v.ellipse(0,1,37,36,.2,0,7),v.fill(),ne(v,"轮",0,0,65,"#ffffff",{}),v.restore();else{ne(v,"轮",T,z,62,"#fff8e4",{});let q=E=>{v.beginPath(),[[-4,-40],[3,-24],[-5,-15],[4,-6],[-9,2],[-1,11],[-14,17],[-7,26],[-16,40],[40,40],[40,-40]].forEach(([C,R],P)=>v[P?"lineTo":"moveTo"](T+C-E,z+R)),v.closePath(),v.fill()};v.save(),v.beginPath(),v.rect(T-34,6,72,y-12),v.clip(),v.fillStyle="#7d3a2e",q(3),v.fillStyle="#a8402f",q(-1),v.fillStyle="#8f8a82";for(let E=0;E<9;E++)v.beginPath(),v.ellipse(T+6+E*37%27,z-28+E*53%58,2+E%4,1.5+E%3,E,0,7),v.fill();v.fillStyle="#fff8e4";for(let[E,C,R]of[[14,-22,3],[22,4,2.4],[9,20,2.6]])v.beginPath(),v.ellipse(T+E,z+C,R*1.5,R,E,0,7),v.fill();v.restore()}v.strokeStyle=l,v.lineWidth=3,v.strokeRect(3,3,w-6,y-6)})}),n.lathe([[.3,-.13],[.33,-.12],[.33,.1],[.3,.12]],14,{p:[x*.55,.27,-.72],r:[0,0,Math.PI/2],arc:Math.PI*1.02,a0:-Math.PI*.01,c:r,...f,s:[1,1,1]});n.box(1.1,.36,.05,{p:[0,.5,-1.3],c:i,bev:.018,...f}),n.box(1.14,.045,.07,{p:[0,.85,-1.3],c:l,bev:.018,...f}),n.quad(.46,.15,{p:[0,.6,-1.328],r:[0,Math.PI,0],l:"sign",rect:ve("plate",150,50,(x,v,w)=>{x.fillStyle="#fbf7ea",x.fillRect(-3,-3,v+6,w+6),x.strokeStyle="#24446f",x.lineWidth=4,x.strokeRect(4,4,v-8,w-8),ne(x,"大理慢0001",v/2,w/2+1,25,"#24446f",{spacing:1})})});for(let x of[-1,1])n.box(.12,.07,.03,{p:[x*.42,.66,-1.33],c:"#e8402a",g:1.6,bev:.01,...f});n.box(.74,.3,.46,{p:[0,.36,.28],c:i,bev:.05,...f}),n.box(.72,.13,.46,{p:[0,.64,.28],c:Bt.indigo,l:"dye:dots",uv:2.2,bev:.05}),n.box(.72,.3,.1,{p:[0,.76,.05],r:[-.12,0,0],c:Bt.indigo,l:"dye:dots",uv:2.2,bev:.045}),n.box(.8,.07,.72,{p:[0,.28,.72],c:"#4b5654",l:"metal",bev:.02}),n.box(.7,.012,.5,{p:[0,.35,.72],c:"#2d2c2b",l:"weave",uv:2,bev:0});let d=(x,v)=>{let w=(x-.5)*2.1,y=J(.42,.37,v),k=.1*Math.sin(Math.PI*te(v*.9+.1));return[Math.sin(w)*y,.36+v*.62,.72+Math.cos(w)*(.32+k)+v*-.06]};n.grid(d,12,6,{c:i,...f,sh:(x,v)=>J(.8,1.05,(v-.36)/.6)}),n.grid((x,v)=>{let w=d(x,v);return[w[0]*.93,w[1],w[2]-.045]},10,3,{c:l,ro:.6}),n.tube(Array.from({length:13},(x,v)=>d(v/12,1)),.024,6,{c:l,...f}),n.grid((x,v)=>{let w=d(.27+x*.46,.02+v*.3);return[w[0],w[1],w[2]+.012]},7,2,{c:l,...f});for(let x of[-1,1])n.at([x*.17,.76,1.115],[-.05,x*.32,0],()=>{n.lathe([[.108,-.03],[.115,.02],[.1,.04],[.09,.02]],16,{r:[Math.PI/2,0,0],c:"#dfe2de",ro:.25}),n.lathe([[.094,0],[.06,.035],[0,.048]],14,{r:[Math.PI/2,0,0],c:"#fff2c4",g:3,e:.12,ro:.2}),n.cyl(.034,.03,.012,10,{p:[-x*.018,0,.042],r:[Math.PI/2,0,0],c:"#2c2a28",bev:0}),n.box(.2,.028,.07,{p:[0,.1,.02],r:[0,0,x*.16],c:r,...f})}),n.blob(.03,.03,.02,{p:[x*.33,.64,1],c,g:1.5,seg:7});n.tube(Array.from({length:7},(x,v)=>{let w=v/6;return[(w-.5)*.26,.53-.045*Math.sin(Math.PI*w),1.135-Math.abs(w-.5)*.07]}),.012,5,{c:"#3a3a38"});for(let x of[-1,1])n.blob(.035,.02,.01,{p:[x*.2,.58,1.115],c:"#f29a86",seg:7});n.grid((x,v)=>{let w=(x-.5)*1.75;return[Math.sin(w)*.4,1+v*.5,.66+Math.cos(w)*.32-v*.17]},8,2,{c:"#cfe9ee",a:.3,m:"glass",ro:.08}),n.tube(Array.from({length:9},(x,v)=>{let w=(v/8-.5)*1.75;return[Math.sin(w)*.4,1.5,.49+Math.cos(w)*.32]}),.016,5,{c:l,...f});for(let x of[-1,1])n.tube([[x*.31,1,.87],[x*.31,1.5,.7]],.016,5,{c:l,...f});for(let x of[-1,1])n.tube([[x*.34,1.08,.86],[x*.5,1.2,.85]],.011,4,{c:"#5a6060"}),n.blob(.075,.055,.022,{p:[x*.54,1.23,.85],c:i,seg:10,...f}),n.blob(.062,.043,.008,{p:[x*.54,1.23,.828],c:"#dff0f4",seg:9,ro:.1});if(o){for(let v of[-1,1])n.tube([[v*.5,.86,-1.24],[v*.5,1.86,-1.2]],.022,6,{c:"#c4b06c"}),n.tube([[v*.4,.98,.03],[v*.47,1.9,.02]],.022,6,{c:"#c4b06c"}),n.tube([[v*.47,1.9,.02],[v*.42,1.84,.95]],.018,6,{c:"#c4b06c"}),n.tube([[v*.31,1.5,.7],[v*.42,1.84,.95]],.014,5,{c:"#c4b06c"});let x=(v,w)=>{let y=(v-.5)*1.22,k=J(1.04,-1.34,w);return[y,1.9+.13*Math.cos((v-.5)*Math.PI)-.03*Math.cos(w*12.56)-.06*Math.pow(Math.abs(w-.45)*2,3),k]};n.grid(x,8,10,{l:"dye:butterfly",c:Bt.indigo,rect:[0,0,1,2],fl:.012});for(let v of[0,1])n.grid((w,y)=>{let k=x(v,w);return[k[0],k[1]-(1-y)*(.13+.03*Math.abs(Math.sin(w*22))),k[2]]},22,1,{l:"dye:plain",c:Bt.indigo,rect:[0,0,1,.1],fl:(w,y)=>y<1.85?.05:0});for(let v of[0,1])n.grid((w,y)=>{let k=x(w,v);return[k[0],k[1]-(1-y)*(.13+.03*Math.abs(Math.sin(w*14))),k[2]]},14,1,{l:"dye:plain",c:Bt.indigo,rect:[0,0,1,.1],fl:(w,y)=>y<1.85?.05:0});nt(n,{p:[.5,1.84,-1.32],s:.5,drop:.05,text:"信"})}if(n.at([.36,1.03,1.02],[.1,.3,0],()=>{n.tube([[0,0,0],[0,.3,0]],.007,4,{c:B.woodPale});for(let x=0;x<4;x++)n.mesh([0,0,.02,.1,.02,.02,.09,.09,.035],[0,0,0,0,0,0],[0,1,2],{p:[0,.3,0],r:[0,0,x*1.571],c:[c,"#f8c33c","#d8402a","#fff6e0"][x]});n.blob(.015,.015,.015,{p:[0,.3,.03],c:"#fff",seg:5})}),a){let x=(v,w,y,k,M,T,z)=>n.at([v,w,y],[0,z,0],()=>{n.box(k,M,T,{c:"#c79a66",bev:.012});for(let q of[0,1,2,3])n.at([0,0,0],[0,q*Math.PI/2,0],()=>n.quad((q%2?T:k)*.95,M*.95,{p:[0,.004,(q%2?k:T)/2+.003],l:"goods",rect:L0[0]}))});x(-.24,.57,-1,.46,.34,.4,.05),x(.27,.57,-1.04,.4,.26,.36,-.12),x(-.2,.91,-1.02,.32,.22,.28,.3),n.box(.4,.28,.17,{p:[.27,.83,-1],c:B.post,l:"fabric",bev:.05}),n.box(.42,.15,.19,{p:[.27,.99,-1],c:"#276b43",l:"fabric",bev:.04}),n.box(.05,.05,.02,{p:[.27,.97,-.9],c:B.gold,ro:.4,bev:.006}),n.tube([[.18,1.1,-.96],[.29,1.22,-1],[.4,1.1,-.98]],.014,4,{c:"#7a5a34",div:6}),n.quad(.18,.09,{p:[.27,.855,-.912],l:"sign",rect:ve("bag邮",60,40,(v,w,y)=>{v.fillStyle="#2f7d4f",v.fillRect(-3,-3,w+6,y+6),ne(v,"邮",w/2,y/2,34,"#f6e6b0")})})}n.box(.9,.05,.3,{p:[0,.72,-.42],c:"#b58253",l:"wood",bev:.015});for(let x of[-1,1])n.box(.05,.18,.26,{p:[x*.4,.55,-.42],c:"#8a5c38"});n.tube([[-.36,.95,.98],[-.37,1.06,.98]],.03,6,{c:"#c8402f",ro:.4}),n.lathe([[.02,0],[.03,.05],[.075,.12]],10,{p:[-.37,1.04,.98],r:[1.3,0,0],c:"#d9ae58",ro:.3}),n.blob(.035,.035,.035,{p:[-.37,1.04,.94],c:"#2c2a28",seg:7}),n.light(0,.8,1.6,"#fff0c0",1.4,6);let p=new Be(3);p.tube([[0,.08,.16],[0,.6,.02],[0,.86,-.15]],.028,6,{c:"#4a5150"});for(let x of[-1,1])p.tube([[x*.075,0,.18],[x*.075,.28,.12],[0,.36,.09]],.018,5,{c:"#8f9695",ro:.4}),p.tube([[0,.86,-.15],[x*.15,.89,-.2],[x*.29,.83,-.34]],.017,6,{c:"#8f9695",ro:.4}),p.tube([[x*.2,.876,-.246],[x*.3,.826,-.35]],.025,7,{c:"#2b2a2a"});p.box(.16,.09,.08,{p:[0,.86,-.16],r:[-.5,0,0],c:"#3a4140",bev:.02}),p.lathe([[.25,-.075],[.275,-.05],[.275,.05],[.25,.075]],12,{p:[0,0,.18],r:[.5,0,Math.PI/2],arc:2.3,a0:.2,c,ro:.38});let u=p.build("fork"),m=new Z.Group;m.position.set(0,.24,.86),m.userData.moving=!0,m.add(u);let g={r:.24,w:.11,hub:"#f3d27a"},b=Nr("fenghuolun",n,[{x:-.55,y:.24,z:-.72,o:g},{x:.55,y:.24,z:-.72,o:g},{x:0,y:0,z:.18,o:{...g,w:.1},parent:m}],m);return b.userData.seats={driver:{x:0,y:.77,z:.26},passenger:{x:.25,y:.77,z:-.42},back:{x:-.25,y:.77,z:-.42}},b}function D5(e={}){let{seed:t=1,color:a="#e9a3a6",basket:o=!0,delivery:s=!1}=e,n=new Be(t),i={ro:.38},r=s?"#f0b52c":a;n.hit("box",0,0,.5,1.6),n.extrude([[-.62,.42],[-.34,.36],[-.12,.24],[.22,.24],[.34,.5],[.42,.92],[.34,.94],[.2,.42],[.02,.36],[-.12,.44],[-.16,.66],[-.6,.7],[-.7,.62]],.26,{r:[0,-Math.PI/2,0],c:r,bev:.05,...i}),n.box(.285,.09,.62,{p:[0,.68,-.38],c:"#3a3330",bev:.04,ro:.6}),n.box(.3,.06,.4,{p:[0,.22,.1],c:"#4a4745",bev:.02}),n.tube([[0,.24,.62],[0,.6,.5],[0,1,.36]],.028,6,{c:"#7c8283"});for(let h of[-1,1])n.tube([[0,1,.36],[h*.17,1.03,.34],[h*.3,.99,.25]],.015,5,{c:"#8f9695"}),n.tube([[h*.21,1.018,.3],[h*.31,.985,.245]],.023,6,{c:"#2b2a2a"}),n.tube([[h*.2,1.02,.32],[h*.25,1.17,.32]],.008,4,{c:"#555"}),n.blob(.05,.035,.012,{p:[h*.26,1.19,.32],c:r,seg:8});if(n.blob(.13,.12,.1,{p:[0,.98,.38],c:r,seg:10,...i}),n.lathe([[.065,0],[.04,.02],[0,.028]],12,{p:[0,.98,.475],r:[1.57,0,0],c:"#fff2c4",g:3,ro:.2}),n.lathe([[.26,-.05],[.28,0],[.26,.05]],10,{p:[0,.24,.62],r:[.4,0,Math.PI/2],arc:2,a0:.4,c:r,...i}),o&&(n.box(.3,.2,.22,{p:[0,.7,.6],tx:1.12,tz:1.12,c:"#caa565",l:"weave",uv:2.5,bev:.02}),s||n.leaves(0,.95,.6,.13,.1,.1,5,.22,{l:"fan",c:"#4f8a3a",c2:"#a7d06a",bendK:0})),s){n.box(.46,.44,.44,{p:[0,.76,-.62],c:r,bev:.04,ro:.6});for(let[h,f]of[[Math.PI,.224],[Math.PI/2,.234],[-Math.PI/2,.234]])n.at([0,.84,-.62],[0,h,0],()=>n.quad(.34,.26,{p:[0,0,f],l:"sign",rect:ve("kuaidao",120,92,(d,p,u)=>{d.fillStyle="#f0b52c",d.fillRect(-3,-3,p+6,u+6),ne(d,"快到",p/2,u*.42,50,"#2a2015"),d.fillStyle="#c8402f",d.fillRect(14,u*.78,p-28,9)})}))}else n.box(.2,.03,.26,{p:[0,.73,-.72],c:"#6b7071"}),n.box(.1,.05,.04,{p:[0,.58,-.7],c:"#e8402a",g:1.5});n.tube([[.1,.3,0],[.26,.01,.06]],.013,4,{c:"#555"});let l={r:.24,w:.08,hub:"#c9cdcc"},c=Nr("ebike",n,[{x:0,y:.24,z:.62,o:l},{x:0,y:.24,z:-.55,o:l}]);return c.userData.seats={driver:{x:0,y:.77,z:-.28},back:{x:0,y:.77,z:-.58}},c}function H5(e={}){let{seed:t=1,style:a="city",color:o}=e,s=new Be(t),n=o||(a==="post"?"#2b6e4a":"#5f8fa8"),i=(d,p,u=.016)=>s.tube([d,p],u,5,{c:n,ro:.4});s.hit("box",0,0,.45,1.6);let r=.33,l=-.52,c=.56,h=r;i([0,.32,-.06],[0,.86,-.2]),i([0,.32,-.06],[0,.78,.38]),i([0,.8,-.18],[0,.86,.36]);for(let d of[-1,1])i([d*.05,h,l],[d*.03,.32,-.06],.01),i([d*.05,h,l],[0,.8,-.18],.01),i([d*.05,h,c],[d*.03,.72,.42],.012);i([0,.7,.43],[0,1.02,.34]),s.tube([[-.29,1,.16],[-.24,1.06,.3],[0,1.03,.35],[.24,1.06,.3],[.29,1,.16]],.013,5,{c:"#c9cdcc",div:12,ro:.3});for(let d of[-1,1])s.tube([[d*.285,1.005,.18],[d*.292,.985,.07]],.02,6,{c:"#4a3226"});s.blob(.085,.035,.13,{p:[0,.92,-.22],c:"#6b442a",seg:9,ro:.5}),s.tube([[0,.8,-.18],[0,.9,-.21]],.012,4,{c:"#c9cdcc"}),s.cyl(.085,.085,.015,14,{p:[.05,.32,-.06],r:[0,0,1.57],c:"#8f9695",ro:.3});for(let d of[-1,1])s.tube([[d*.05,.32,-.06],[d*.07,.32+d*.13,.02*d-.06]],.01,4,{c:"#8f9695"}),s.box(.09,.02,.06,{p:[d*.12,.31+d*.13,.02*d-.06],c:"#2b2b2b",bev:.005});for(let d of[l,c])s.lathe([[r+.015,-.03],[r+.03,0],[r+.015,.03]],12,{p:[0,h,d],r:[d>0?.6:-.3,0,Math.PI/2],arc:2.2,a0:.2,c:n,ro:.4});if(s.box(.13,.015,.36,{p:[0,.72,-.5],c:"#8f9695",ro:.4,bev:.004}),a==="post"){for(let d of[-1,1])s.box(.13,.34,.4,{p:[d*.14,.4,-.5],c:"#2f7d4f",l:"fabric",bev:.04}),s.box(.145,.15,.41,{p:[d*.142,.6,-.5],c:"#276b43",l:"fabric",bev:.03}),s.at([d*.216,.46,-.5],[0,d*1.571,0],()=>s.quad(.18,.14,{l:"sign",rect:ve("yz",90,60,(p,u,m)=>{p.fillStyle="#2f7d4f",p.fillRect(-3,-3,u+6,m+6),ne(p,"邮政",u/2,m/2,36,"#f6e6b0")})}));s.box(.24,.1,.32,{p:[0,.74,-.5],c:"#c79a66"})}else s.box(.28,.19,.2,{p:[0,.78,.6],tx:1.12,tz:1.12,c:"#caa565",l:"weave",uv:2.5}),s.leaves(0,1.02,.6,.14,.1,.1,4,.22,{l:"leafS",c:"#5d8a4a",c2:"#a9c97a",bendK:0}),Tt(s,0,1.02,.6,.13,.1,6,.045,["#f4e9e2","#e2607a","#f0c04a"]);s.tube([[.06,.3,-.42],[.2,0,-.36]],.01,4,{c:"#8f9695"});let f={r,w:.045,hub:"#d9dcda",wire:!0,spokes:14};return Nr("bicycle",s,[{x:0,y:h,z:c,o:f},{x:0,y:h,z:l,o:f}])}function j5(e={}){let{seed:t=1,load:a="veg"}=e,o=new Be(t);o.hit("box",0,0,1,2.3);let s="#4a6f8c";o.box(.95,.06,1.2,{p:[0,.5,-.45],c:"#a8794c",l:"plank",uv:.8});for(let i of[-1,1])o.box(.05,.18,1.2,{p:[i*.46,.54,-.45],c:"#8a5c38",l:"wood"}),o.tube([[i*.44,.34,-.5],[i*.44,.52,-.5]],.03,5,{c:s});if(o.tube([[0,.48,.1],[0,.42,.45],[0,.9,.95]],.022,6,{c:s}),o.tube([[0,.42,.45],[0,.88,.28]],.02,5,{c:s}),o.blob(.1,.04,.14,{p:[0,.92,.27],c:"#4a3226",seg:8}),o.tube([[0,.33,1.1],[0,1.02,.9]],.02,5,{c:s}),o.tube([[-.28,1,.74],[0,1.05,.9],[.28,1,.74]],.014,5,{c:"#c9cdcc",div:7}),a)for(let i=0;i<4;i++)Ua(o,{p:[(i%2?1:-1)*.22,.56,-.18-Math.floor(i/2)*.55],s:.82,fill:[a,"chili","plum",a][i]});let n={r:.33,w:.05,wire:!0,spokes:12};return Nr("tricycle",o,[{x:0,y:.33,z:1.1,o:n},{x:.52,y:.33,z:-.5,o:n},{x:-.52,y:.33,z:-.5,o:n}])}function Qn(e,{w:t=2.2,d:a=1,h:o=.85,color:s="#c8583f",color2:n="#f3ecdc",roof:i=2.35,sign:r="",signStyle:l="light",counter:c="#a8754a",wheels:h=!0,cloth:f=""}){if(e.hit("box",0,0,t,a),e.box(t,o-.18,a,{p:[0,.18,0],c,l:"plank",uv:.8,bev:.025,sh:[0,.75,o,1.02]}),e.box(t+.14,.06,a+.14,{p:[0,o,0],c:"#c99a66",l:"wood",bev:.02}),h)for(let u of[-1,1])e.at([u*(t/2+.05),.27,-.1],()=>Wr(e,{r:.27,w:.06,hub:"#b58253"}));f&&e.grid((u,m)=>[(u-.5)*(t+.06),o-.02-(1-m)*.5,a/2+.05+.015*Math.sin(u*22)],12,3,{l:"dye:"+f,c:Bt.indigo,rect:[0,0,t/1.05,.48],fl:(u,m)=>(o-m)*.05});for(let u of[-1,1])e.box(.06,i-o,.06,{p:[u*(t/2-.04),o,-a/2+.05],c:"#7d5638",l:"wood"}),e.box(.06,i-o-.22,.06,{p:[u*(t/2-.04),o,a/2-.05],c:"#7d5638",l:"wood"});let d=Math.round(t/.3),p=(t+.5)/d;for(let u=0;u<d;u++){let m=(u+.5)*p-(t+.5)/2,g=u%2?s:n;e.grid((b,x)=>[m+(b-.5)*p,i+.02-.3*(1-x)-.03*Math.sin(x*3.14),a/2+.42-(1-(1-x))*(a+.62)],1,4,{c:g,l:"fabric",bend:.02}),e.grid((b,x)=>[m+(b-.5)*p,i-.28-(1-x)*(.13+.05*Math.sin(b*3.14)),a/2+.42],3,1,{c:g,l:"fabric",fl:(b,x)=>x<i-.32?.05:0,ph:u/d})}r&&Qt(e,r,{p:[0,i+.02,a/2+.16],w:Math.min(t*.9,[...r].length*.34+.4),h:.38,style:l,tilt:.1,glow:.8})}var I5=I("milkTeaStall",(e,{sign:t="有风奶茶"}={})=>{let a=e.rng;Qn(e,{w:2.3,color:"#7fb0a4",color2:"#fbf4e6",sign:t,signStyle:"green",cloth:"flowers"});let o=.91;for(let s=0;s<3;s++)e.lathe([[0,0],[.12,0],[.13,.03],[.13,.3],[.14,.32],[.09,.37],[0,.38]],12,{p:[-.8+s*.32,o,-.2],c:"#d6dad8",ro:.3}),e.box(.03,.05,.05,{p:[-.8+s*.32,o+.05,-.06],c:"#2c2c2c"});for(let s=0;s<7;s++)F5(e,.18+s%4*.13,o,.16+(s>3?.13:0),["#d9a878","#c98aa0","#a8bf7a","#e8c27a","#b9835a"][s%5]);for(let s=0;s<4;s++)e.lathe([[0,0],[.04,0],[.055,.12+s*.05]],9,{p:[.95,o+s*.02,-.2+s%2*.13],c:"#fbf6ea"});for(let s=0;s<3;s++)e.lathe([[0,0],[.075,0],[.075,.15],[.05,.18],[0,.18]],10,{p:[.3+s*.2,o,-.28],c:["#6a3f2a","#e0a83a","#8fae6a"][s],ro:.3});for(let s=0;s<6;s++)e.blob(.045,.045,.045,{p:[-.5+s%3*.085,o+.04+(s>2?.06:0),.28],c:s%2?"#f0b03a":"#d9d04a",seg:8,ro:.5});e.quad(.5,.36,{p:[-.78,1,.44],r:[-.15,0,0],l:"sign",g:.4,rect:ve("nc-menu",170,122,(s,n,i)=>{s.fillStyle="#2c3632",s.fillRect(-3,-3,n+6,i+6),ne(s,"玫瑰乳扇奶茶",n/2,24,22,"#f3cf72",{maxW:156}),["苦 · 甜 · 回味","少糖 不催单","大杯 十二"].forEach((r,l)=>ne(s,r,n/2,54+l*25,17,"#f1ecdc",{weight:"normal",maxW:150}))})}),nt(e,{p:[.95,2.02,.75],s:.6,drop:.08,color:"#f0c46a"})});function F5(e,t,a,o,s){e.lathe([[0,0],[.034,0],[.047,.12],[.05,.125],[.048,.14],[.02,.165],[0,.166]],10,{p:[t,a,o],c:s,ro:.3}),e.lathe([[.0475,0],[.05,.02],[.044,.035]],10,{p:[t,a+.12,o],c:"#fff",ro:.3}),e.tube([[t,a+.1,o],[t+.015,a+.25,o]],.007,4,{c:"#c8402f"})}var O5=I("cup",(e,{color:t="#d9a878",s:a=1}={})=>e.at([0,0,0],a,()=>F5(e,0,0,0,t))),$5=I("rushanStall",(e,{sign:t="大鹏烤乳扇"}={})=>{let a=e.rng;Qn(e,{w:2,color:"#e0a83a",color2:"#fbf4e6",sign:t,signStyle:"dark",counter:"#8a5c3c"});let o=.91;e.box(.86,.17,.4,{p:[-.38,o,.12],c:"#3b3a39",l:"metal",bev:.02});for(let s=0;s<18;s++)e.blob(.05,.03,.05,{p:[-.38+a.range(-.36,.36),o+.15,.12+a.range(-.13,.13)],c:a()<.65?"#ff7a2a":"#3a2a24",e:a()<.65?1.3:0,seg:5,rings:3});for(let s=0;s<9;s++)e.tube([[-.8+s*.105,o+.19,-.08],[-.8+s*.105,o+.19,.32]],.006,3,{c:"#777"});for(let s=0;s<4;s++)e.tube([[-.7+s*.2,o+.22,.52],[-.7+s*.2,o+.22,-.02]],.007,4,{c:B.woodPale}),e.grid((n,i)=>{let r=n*7,l=.02+n*.028;return[-.7+s*.2+Math.cos(r)*l,o+.225+Math.sin(r)*l,.02+i*.22]},12,1,{c:ie("#f7e6b0","#d99a4a",s/4),ro:.7});Ua(e,{p:[.42,o,0],s:.9,fill:"cheese",flat:!0});for(let s=0;s<3;s++)e.lathe([[0,0],[.055,0],[.06,.1],[.05,.12],[0,.12]],9,{p:[.75,o,-.25+s*.15],c:["#a02a3a","#6a3a1f","#f0d27a"][s],ro:.35});for(let s=0;s<7;s++)e.grid((n,i)=>[-.62+s*.2+(n-.5)*.13,1.92-(1-i)*.42,-.36],1,2,{c:"#f7ebc6",bend:(n,i)=>(1.92-i)*.25,ph:s*.2});e.light(-.4,1.2,.2,"#ff9a4a",1.2,4),nt(e,{p:[.85,2.02,.72],s:.6,drop:.08})}),W5=I("marketStall",(e,{kind:t="mix",w:a=2.4,umbrella:o=!0,sign:s=""}={})=>{let n=e.rng;e.hit("box",0,.1,a,1),e.box(a,.07,.8,{p:[0,.36,-.05],c:"#a8794c",l:"plank",uv:.8});for(let l of[-1,1])e.box(.08,.37,.66,{p:[l*(a/2-.16),0,-.05],c:"#7d5638",l:"wood"});e.grid((l,c)=>[(l-.5)*a,.44-(c<.3?.24*(1-c/.3):0),c<.3?.36:J(.36,-.44,(c-.3)/.7)],8,7,{l:"goods",rect:[.5,0,.5+.5*2,.5],c:"#fff",fl:(l,c)=>c<.4?.02:0});let i={empty:["empty"],mushroom:["mushroom"],veg:["veg","chili","veg"],plum:["plum"],mix:["mushroom","plum","veg","chili","mushroom","cheese"]}[t],r=Math.round(a/.58);for(let l=0;l<2;l++)for(let c=0;c<r;c++)Ua(e,{p:[((c+.5)/r-.5)*a*.94,l?.44:0,l?-.1:.66],s:.88,fill:i[(c+l*2)%i.length],flat:(c+l)%3===0});e.at([a/2-.25,.44,.2],()=>{e.box(.22,.05,.17,{c:"#d9dcd8",ro:.4}),e.box(.2,.012,.16,{p:[0,.06,-.01],c:"#b9bfbe",ro:.3})});for(let l=0;l<3;l++)e.quad(.2,.15,{p:[((l+.6)/3-.5)*a*.9,.62,.02],r:[-.3,0,n.range(-.1,.1)],l:"sign",rect:ve("px"+t+l,68,50,(c,h,f)=>{c.fillStyle="#c79a66",c.fillRect(-3,-3,h+6,f+6),ne(c,["见手青","雕梅","小瓜"][l%3],h/2,16,19,"#2a1c10",{maxW:62}),ne(c,["炒熟","八元","两元"][l%3],h/2,37,15,"#a02a1c",{maxW:56})})});o&&e.at([-.35,0,-.5],()=>{e.cyl(.03,.025,2.35,6,{c:"#c9ccca"});for(let l=0;l<8;l++)e.grid((c,h)=>{let f=J(l,l+1,c)*.7854,d=h*1.45;return[Math.sin(f)*d,2.42-.4*h*h,Math.cos(f)*d]},2,3,{c:l%2?"#3f7fae":"#e8e4d6",l:"fabric",bend:.03})}),s&&Qt(e,s,{p:[0,.05,.98],w:.8,h:.26,style:"light"})}),N5=I("jiamaStall",(e,{sign:t="印甲马"}={})=>{let a=e.rng;Qn(e,{w:2,color:"#24446f",color2:"#f3ecdc",sign:t,signStyle:"paper",wheels:!1,cloth:"net"});let o=.91;for(let s=0;s<5;s++)e.box(.2,.035,.3,{p:[-.75+s*.27,o,.22],r:[0,a.range(-.1,.1),0],c:"#6a4028",l:"wood",bev:.01}),e.quad(.17,.27,{p:[-.75+s*.27,o+.038,.355],r:[-1.5708,0,0],l:"papers",rect:q0[s+3],c:"#c9a58a"});for(let s=0;s<4;s++)e.box(.2,.03+s*.012,.3,{p:[-.7+s*.3,o,-.2],c:["#eed9a0","#f0c9b4","#e9dfc6","#dfe0c0"][s],bev:.004});e.lathe([[0,0],[.09,0],[.1,.05],[.085,.05],[.08,.02],[0,.02]],10,{p:[.72,o,.2],c:"#3a3a3a"}),e.lathe([[0,.035],[.082,.035]],9,{p:[.72,o,.2],c:"#0e0d0d",ro:.15}),e.lathe([[0,0],[.055,.01],[.06,.05],[.02,.08],[.022,.14]],9,{p:[.72,o,-.05],c:"#8a5a34"}),qo(e,{p:[0,2.02,.4],w:1.8,s:.24,sag:.04})});function G5(e={}){let{seed:t=3,len:a=9,w:o=2.2,h:s=.55,platform:n=!0,rail:i=!1,lamp:r=!0}=e,l=new Be(t),c=l.rng,h=o+2.4,f=2.8,d=(x,v,w,y)=>{let k=Math.round(y/.23);for(let M=0;M<k;M++){let T=c();if(l.box(w+c.range(-.09,.09),.065,y/k-.022,{p:[x+c.range(-.03,.03),s-.065+c.range(-.012,.008),v-(M+.5)*(y/k)],r:[0,c.range(-.012,.012),c.range(-.008,.008)],c:ie("#a98c6b",T>.8?"#c4aa84":"#8d7458",T),l:"wood",uv:.7,bev:.014}),M%2===0)for(let z of[-1,1])l.box(.025,.012,.025,{p:[x+z*(w/2-.16),s,v-(M+.5)*(y/k)],c:"#4a4642",bev:0})}for(let M of[-1,1])l.box(.13,.15,y,{p:[x+M*(w/2-.2),s-.21,v-y/2],c:"#6d563f",l:"wood",bev:.02})},p=(x,v,w=.35,y=!1)=>{let k=s+w+1.1,M=ie("#8a7258","#6d5a45",c());if(l.cyl(.105,.095,k,8,{p:[x,-1.1,v],r:[c.range(-.03,.03),0,c.range(-.03,.03)],l:"wood",uv:.8,bev:.02,cf:(T,z)=>z<1.16?"#46503c":z<1.3?"#6a6650":M}),y)for(let T=0;T<3;T++)l.lathe([[.11,0],[.135,.022],[.11,.044]],10,{p:[x,s+w*.35+T*.045,v],c:B.rope})};d(0,0,o,a);let u=1.7,m=Math.round(a/u);for(let x=0;x<=m;x++)for(let v of[-1,1])p(v*(o/2+.03),-.15-x/m*(a-.3),x%2?.08:.42,x%2===0);if(n){d(0,-a,h,f);for(let[x,v]of[[-1,-.1],[1,-.1],[-1,-f+.1],[1,-f+.1],[0,-f+.1]])p(x*(h/2),-a+v,.5,!0)}if(i)for(let x of[-1,1])for(let v of[.3])l.tube(Array.from({length:m*2+1},(w,y)=>[x*(o/2+.03),s+v-(y%2?.1:0),-.15-y/(m*2)*(a-.3)]),.022,5,{c:B.rope});if(r){let x=n?h/2-.1:o/2,v=-a-(n?f-.12:.2);l.tube([[x,s,v],[x,s+1.9,v],[x-.18,s+2.05,v],[x-.42,s+2,v]],.035,6,{c:"#6d563f",l:"wood",div:9}),nt(l,{p:[x-.42,s+2,v],s:.75,drop:.06,color:"#f3c46a",glow:2.2})}l.lathe([[.1,0],[.2,.02],[.23,.06],[.2,.1],[.1,.12]],12,{p:[-o/2+.35,s,-a*.62],c:B.rope}),l.lathe([[.08,.08],[.17,.1],[.18,.14],[.08,.17]],12,{p:[-o/2+.36,s,-a*.62],c:"#c4a878"}),l.deck(0,-a/2+.1,o,a+.2,s),n&&l.deck(0,-a-f/2,h,f,s);let g=l.build("pier"),b=n?[-h/2,h/2,-a-f,-a]:null;return g.userData.height=(x,v)=>Math.abs(x)<o/2&&v<.1&&v>-a-.1||b&&x>b[0]&&x<b[1]&&v>b[2]&&v<b[3]+.05?s:null,g.userData.deck={h:s,len:a,w:o,platform:b},g}function U5(e={}){let{seed:t=2,len:a=4.2,color:o="#3f7f8f",canopy:s=!0,net:n=!0,bob:i=!0}=e,r=new Be(t),l=.72;r.hit("box",0,0,1.4,a);let c=(p,u,m=1)=>{let g=(p-.5)*a,b=Math.abs(2*p-1),x=l*m*Math.pow(1-Math.pow(b,2.6),.62)+.03,v=.34+.34*Math.pow(b,2.4),w=u*Math.PI,y=-Math.cos(w)*x,k=J(v,-.16+.3*Math.pow(b,3),Math.pow(Math.sin(w),.7));return[y,k,g]};r.grid((p,u)=>c(1-p,u),16,10,{l:"wood",uv:.8,uvw:[a,1.4],cf:(p,u)=>u>.24?"#f1ead8":u>.02?o:"#54483c",ro:.7}),r.grid((p,u)=>{let m=c(p,u,.92);return[m[0],Math.max(.09,m[1]+.035),m[2]*.97]},14,8,{c:"#a8835c",l:"plank",uv:.8,uvw:[a,1.4],sh:(p,u)=>J(.62,1,te(u/.35))});for(let p of[0,1])r.tube(Array.from({length:15},(u,m)=>{let g=c(m/14,p);return[g[0],g[1]+.01,g[2]]}),.035,5,{c:"#8a5c38",l:"wood"});for(let p of[-1.1,.15,1.15])r.box(l*1.75,.05,.26,{p:[0,.24,p],c:"#b58a5c",l:"wood",bev:.015});if(s){r.grid((p,u)=>{let m=J(-.08,Math.PI+.08,p);return[-Math.cos(m)*.68,.36+Math.sin(m)*.82,-.55+(u-.5)*1.35]},12,4,{c:"#c4a565",l:"weave",uv:1.2,uvw:[2.4,1.3]});for(let p of[-1.22,-.55,.12])r.tube(Array.from({length:9},(u,m)=>{let g=m/8*Math.PI;return[-Math.cos(g)*.7,.36+Math.sin(g)*.84,p]}),.022,5,{c:"#8f7a44"});nt(r,{p:[0,1.17,.2],s:.45,drop:.03,color:"#f3c46a"})}if(n){r.blob(.36,.14,.34,{p:[0,.3,1.5],c:"#5f7f6a",l:"fabric",noise:.4,seg:9});for(let p=0;p<6;p++)r.blob(.05,.05,.05,{p:[Math.cos(p*1.3)*.28,.4,1.5+Math.sin(p*1.3)*.24],c:p%2?"#e8573a":"#f3ecdc",seg:7})}r.tube([[.5,.42,-1.6],[.42,.5,1.7]],.02,5,{c:"#c9b28a",l:"wood"}),r.extrude([[-.07,0],[.07,0],[.05,.5],[-.05,.5]],.025,{p:[.42,.5,1.95],r:[-1.57,0,0],c:"#b58a5c"});let h=r.build("fishingBoat"),f=new Z.Group;h.userData.moving=i,f.add(h),f.name="fishingBoat";let d=r.rng()*6;return Object.assign(f.userData,{kit:"fishingBoat",colliders:r.colliders,lights:r.lights,update:(p,u,m)=>{h.userData.update?.(p,u,m),i&&(h.position.y=Math.sin(u*.9+d)*.035,h.rotation.z=Math.sin(u*.7+d)*.03,h.rotation.x=Math.sin(u*.53+d*2)*.016)}}),f}var V5=(e={})=>{let{seed:t=1,w:a=2.2,h:o=1.3}=e,s=new Be(t);s.hit("box",0,0,a,.25);for(let i of[-1,0,1])s.cyl(.055,.045,o+.9,7,{p:[i*a/2,-.8,0],r:[0,0,i*-.04],c:"#7d6a52",l:"wood",cf:(r,l)=>l<.9?"#46503c":"#8d7759"});s.tube([[-a/2-.3,o,.02],[a/2+.3,o+.05,0]],.04,6,{c:"#9a8360",l:"wood"}),s.tube([[-a/2-.1,o*.6,.05],[a/2+.1,o*.58,.04]],.032,6,{c:"#8a7452",l:"wood"});for(let i of[-1,0,1])s.lathe([[.06,0],[.085,.04],[.06,.08]],8,{p:[i*a/2,o-.05,.01],c:B.rope});s.grid((i,r)=>[.2+i*.8,o-(1-r)*.62*(.8+.2*Math.sin(i*6)),.05],6,4,{l:"net",rect:[0,0,1,.8],c:"#c9d3c0",bend:(i,r)=>(o-r)*.3});let n=s.build("cormorantRack");return n.userData.perches=[{x:-a*.3,y:o+.05,z:0},{x:a*.32,y:o+.08,z:0}],n},X5=(e={})=>{let{seed:t=1,color:a="#e8573a",s:o=1}=e,s=new Be(t);s.at([0,0,0],o,()=>{s.lathe([[0,-.22],[.2,-.16],[.26,0],[.24,.1],[.1,.24],[.07,.62],[0,.63]],12,{c:a,ro:.5,cf:(l,c)=>c>.02&&c<.13?"#fbf6ea":a}),s.blob(.055,.065,.055,{p:[0,.68,0],c:"#ffe08a",g:2.6,seg:8})});let n=s.build("buoy"),i=new Z.Group,r=s.rng()*6;return n.userData.moving=!0,i.add(n),Object.assign(i.userData,{kit:"buoy",colliders:[{type:"circle",x:0,z:0,r:.3}],lights:[{x:0,y:.7,z:0,color:"#ffd98a",intensity:.5,range:3}],update:(l,c)=>{n.position.y=Math.sin(c*1.3+r)*.05,n.rotation.z=Math.sin(c*1.1+r)*.14,n.rotation.x=Math.sin(c*.9+r*2)*.1}}),i};var f2={};X(f2,{baxianTable:()=>Z5,bed:()=>om,clockRect:()=>Zn,counter:()=>Q5,firePit:()=>sm,letterWall:()=>am,longBench:()=>J5,room:()=>K5,rug:()=>im,screen4:()=>lm,shelf:()=>tm,stove:()=>rm,strawStool:()=>em,table:()=>Y5,wallDecor:()=>nm});var K5=I("room",(e,{w:t=8,d:a=6,h:o=3,wall:s="plaster",floor:n="plank",windows:i=2,beams:r=!0,door:l="",skirting:c=!0,night:h=!1,winKind:f=1}={})=>{let d={plank:["#b98a5c","plank",.42],tile:["#d8cfbd","floor",.5],carpet:["#77828e","carpet",.5],marble:["#f1efea","floor",.25],stone:["#cfc7b6","flag",.42]}[n]||["#b98a5c","plank",.42],p={plaster:[B.wall,"plaster",.45],wood:["#a87850","plank",.45],office:["#e4e8ea","plaster",.3],hotel:["#f6f5f1",null,1],cabin:["#b0855c","plank",.4]}[s]||[B.wall,"plaster",.45],u=.22;e.box(t+u*2,.24,a+u,{p:[0,-.24,-u/2],c:d[0],l:d[1],uv:d[2],bev:.03,sh:(b,x,v)=>J(1,.72,te((-v-a/2+1.1)/1.1))*J(1,.8,te((Math.abs(b)-t/2+.7)/.7))});let m=(b,x)=>J(.72,1,te(x/.8))*J(1,.9,te((x-o+.6)/.6))*J(1,.84,te((Math.abs(b)-t/2+.6)/.6));e.grid((b,x)=>[(b-.5)*t,x*o,0],6*2,6,{p:[0,0,-a/2],c:p[0],l:p[1],uv:p[2],uvw:[t,o],sh:m}),e.box(t+u*2,o+.02,u,{p:[0,0,-a/2-u/2-.005],c:"#8b8071",bev:.02});for(let b of[-1,1]){let x=l===(b<0?"l":"r");e.at([b*t/2,0,0],[0,-b*Math.PI/2,0],()=>{let v=(w,y,k,M)=>e.grid((T,z)=>[J(w,y,T),J(k,M,z),0],4,4,{c:p[0],l:p[1],uv:p[2],uvw:[y-w,M-k],sh:(T,z)=>.94*m(0,z)});x?(v(-a/2,-.6,0,o),v(.6,a/2,0,o),v(-.6,.6,2.3,o),e.box(.1,2.3,.3,{p:[-.62,0,0],c:B.wood,l:"wood"}),e.box(.1,2.3,.3,{p:[.62,0,0],c:B.wood,l:"wood"}),e.box(1.4,.12,.3,{p:[0,2.28,0],c:B.wood,l:"wood"}),e.quad(1.16,2.28,{p:[0,0,-.16],c:"#3a2c22"})):v(-a/2,a/2,0,o)}),e.box(u,o+.02,a+.01,{p:[b*(t/2+u/2+.005),0,0],c:"#8b8071",bev:.02}),x?(e.hit("box",b*(t/2+.11),-a/4-.3,u,a/2-.6),e.hit("box",b*(t/2+.11),a/4+.3,u,a/2-.6)):e.hit("box",b*(t/2+.11),0,u,a),c&&e.box(.04,.14,a-.02,{p:[b*(t/2-.02),0,0],c:s==="hotel"||s==="office"?"#c9cccb":B.woodDark,bev:.01})}e.hit("box",0,-a/2-.11,t+.4,u),c&&e.box(t-.02,.14,.04,{p:[0,0,-a/2+.02],c:s==="hotel"||s==="office"?"#c9cccb":B.woodDark,bev:.01});for(let b=0;b<i;b++)va(e,{p:[((b+.5)/i-.5)*t*.86,1.05,-a/2+.03],w:1.25,h:1.2,kind:f,glow:h?.1:0});if(r){e.box(t,.22,.2,{p:[0,o-.22,-a/2+.1],c:B.wood,l:"wood"}),e.quad(t-.3,.2,{p:[0,o-.46,-a/2+.012],l:"mural",rect:kt(Fe.B,Math.max(1,Math.round(t/2)))});let b=Math.max(2,Math.round(t/2.6));for(let x=0;x<=b;x++){let v=(x/b-.5)*(t-.24);e.box(.18,o,.16,{p:[v,0,-a/2+.09],c:B.wood,l:"wood",sh:[0,.8,o,.85]})}}}),Q5=I("counter",(e,{w:t=2.6,d:a=.65,h:o=.98,props:s=!0,color:n="#94613d"}={})=>{e.hit("box",0,0,t,a),e.box(t,o-.06,a-.06,{c:n,l:"plank",uv:.7,bev:.03,sh:[0,.72,o,1.02]}),e.box(t+.12,.07,a+.08,{p:[0,o-.07,0],c:"#c4935d",l:"wood",uv:.7,bev:.025,ro:.55});let i=Math.round(t/.62);for(let r=0;r<i;r++)e.box(t/i-.12,o-.32,.03,{p:[((r+.5)/i-.5)*(t-.06),.13,a/2-.02],c:ie(n,"#5a3822",.3),l:"wood",bev:.012});if(s){e.blob(.055,.045,.055,{p:[t*.36,o+.02,.12],c:B.gold,ro:.25,seg:10,cut:-.3}),e.at([-t*.3,o,.05],[0,.2,0],()=>{e.box(.42,.035,.2,{c:"#5a3822",bev:.01});for(let r=0;r<9;r++)for(let l=0;l<4;l++)e.blob(.017,.012,.017,{p:[-.17+r*.042,.045,-.06+l*.036+r%3*.012],c:"#2b1c14",seg:6,rings:3,ro:.3})});for(let r=0;r<5;r++)e.quad(.26,.18,{p:[.12,o+.004+r*.007,.12],r:[-1.57,0,r*.17],l:"papers",rect:T0[r+2]})}}),Z5=I("baxianTable",(e,{benches:t=4,tea:a=!0,s:o=1}={})=>{e.hit("box",0,0,1.05*o,1.05*o),e.at([0,0,0],o,()=>{let s="#7e4b30";e.box(1.02,.06,1.02,{p:[0,.74,0],c:"#96603f",l:"wood",ro:.5,bev:.02}),e.box(.9,.12,.9,{p:[0,.62,0],c:s,l:"wood",bev:.015});for(let n of[0,1,2,3])e.at([0,0,0],[0,n*1.5708,0],()=>{e.extrude([[-.44,.62],[-.44,.42],[-.36,.5],[-.22,.58],[.22,.58],[.36,.5],[.44,.42],[.44,.62]],.03,{p:[0,0,.44],c:"#8d583a",l:"wood"}),e.box(.075,.7,.075,{p:[.44,0,.44],c:s,l:"wood",bev:.015}),n<t&&e.at([0,0,.86],()=>{e.box(.98,.05,.22,{p:[0,.42,0],c:"#96603f",l:"wood",bev:.015});for(let i of[-.36,.36])for(let r of[-.07,.07])e.box(.05,.43,.05,{p:[i,0,r],r:[r*1.2,0,-i*.2],c:s,l:"wood",bev:.008});e.hit("box",0,0,.95,.22)})});a&&Es(e,{p:[.02,.8,.02],s:1.1})})}),Y5=I("table",(e,{w:t=1.5,d:a=.75,h:o=.74,color:s="#a8754a",props:n=""}={})=>{e.hit("box",0,0,t,a),e.box(t,.055,a,{p:[0,o-.055,0],c:s,l:"wood",uv:.8,bev:.018,ro:.6});for(let i of[-1,1])for(let r of[-1,1])e.box(.065,o-.05,.065,{p:[i*(t/2-.07),0,r*(a/2-.07)],c:ie(s,"#4a2c1a",.3),l:"wood",bev:.012});if(e.box(t-.2,.08,.03,{p:[0,o-.14,a/2-.08],c:ie(s,"#4a2c1a",.2)}),n==="tea"&&Es(e,{p:[0,o,0]}),n==="jiama"){for(let i=0;i<3;i++)e.box(.2,.035,.3,{p:[-.45+i*.27,o,.05],c:"#6a4028",l:"wood"}),e.quad(.17,.27,{p:[-.45+i*.27,o+.037,.185],r:[-1.57,0,0],l:"papers",rect:q0[i*2],c:"#c9a58a"});e.lathe([[0,0],[.08,0],[.09,.05],[.07,.03],[0,.03]],10,{p:[.5,o,0],c:"#262626"})}if(n==="letters")for(let i=0;i<9;i++)e.quad(.26,.18,{p:[e.rng.range(-.4,.4)*t,o+.003+i*.002,e.rng.range(-.1,.3)*a],r:[-1.57,0,e.rng.range(-.8,.8)],l:"papers",rect:T0[i%8]});if(n==="food")for(let[i,r,l]of[[-.3,.05,"#a8432a"],[.05,-.1,"#6f8f3a"],[.35,.08,"#d9a84a"]])e.lathe([[0,0],[.07,0],[.13,.045],[.12,.045],[0,.025]],12,{p:[i,o,r],c:"#f3efe4",ro:.35}),e.blob(.095,.04,.095,{p:[i,o+.035,r],c:l,noise:.5,seg:8})}),J5=I("longBench",(e,{w:t=1.1}={})=>{e.hit("box",0,0,t,.24),e.box(t,.055,.24,{p:[0,.42,0],c:"#a8754a",l:"wood",bev:.015});for(let a of[-1,1])for(let o of[-.07,.07])e.box(.05,.43,.05,{p:[a*(t/2-.12),0,o],r:[o*1.2,0,0],c:"#7e4b30",l:"wood",bev:.008})}),em=I("strawStool",(e,{s:t=1}={})=>{e.hit("circle",0,0,.22*t),e.lathe([[0,0],[.2,0],[.23,.05],[.2,.17],[.23,.3],[.19,.35],[0,.34]],12,{s:t,c:"#d9b56a",l:"weave",uv:2.2,sh:[0,.7,.3,1.04]}),e.lathe([[.2,0],[.222,.015],[.2,.03]],12,{s:t,p:[0,.16*t,0],c:"#a83a34"})}),tm=I("shelf",(e,{w:t=1.4,h:a=2,d:o=.34,rows:s=4,fill:n="books"}={})=>{let i=e.rng,r="#8f5d38";e.hit("box",0,0,t,o),e.box(t,a,.03,{p:[0,0,-o/2+.015],c:"#6b4429",l:"plank",uv:.7,sh:()=>.75});for(let l of[-1,1])e.box(.05,a,o,{p:[l*(t/2-.025),0,0],c:r,l:"wood",bev:.012});for(let l=0;l<=s;l++)e.box(t-.06,.04,o-.02,{p:[0,.06+l/s*(a-.1),0],c:r,l:"wood",bev:.01});for(let l=0;l<s;l++){let c=.1+l/s*(a-.1),h=(a-.1)/s-.05,f=-t/2+.09;for(;f<t/2-.12;)if(n==="jars"||n==="mixed"&&l%2){let d=i.range(.05,.085);e.lathe([[0,0],[d*.8,0],[d,d*.8],[d*.9,d*2],[d*.5,d*2.3],[d*.55,d*2.6],[0,d*2.6]],9,{p:[f+d,c,.02],c:i.pick(["#7a4a30","#3f5f7c","#e3dccb","#5f7a4c","#a8693c"]),ro:.45}),f+=d*2+.04}else{let d=i.range(.03,.065),p=h*i.range(.6,.94);if(i()<.12){f+=.1;continue}e.box(d,p,o*.7,{p:[f+d/2,c,0],r:[0,0,i()<.1?-.12:0],c:i.pick(["#8e3b2a","#24446f","#5d7a52","#e0c890","#5a4a6a","#c98a4a","#e9e2d0","#2f6a6a"]),bev:.004}),f+=d+.004}}}),am=I("letterWall",(e,{w:t=4,h:a=2.4,cell:o=.3,empty:s=.12,labels:n=!0}={})=>{let i=e.rng,r=Math.round(t/o),l=Math.round(a/(o*.92)),c=t/r,h=a/l,f=.26;e.hit("box",0,0,t,f+.1),e.at([0,.12,0],()=>{e.box(t+.1,a+.08,.03,{p:[0,-.04,-f/2],c:"#523420",l:"plank"});for(let d=0;d<=r;d++)e.box(.026,a,f,{p:[(d/r-.5)*t,0,0],c:"#a06c42",l:"wood",bev:0});for(let d=0;d<=l;d++)e.box(t+.03,.028,f+.01,{p:[0,d/l*a-.014,0],c:"#b07a4b",l:"wood",bev:0});for(let d of[-1,1])e.box(.1,a+.2,f+.06,{p:[d*(t/2+.05),-.12,0],c:"#8a5a38",l:"wood"});e.box(t+.32,.12,f+.14,{p:[0,a+.02,.02],c:"#8a5a38",l:"wood",bev:.03});for(let d=0;d<l;d++)for(let p=0;p<r;p++){let u=((p+.5)/r-.5)*t,m=d/l*a+.02;if(i()>=s){let g=1+Math.floor(i()*3);for(let b=0;b<g;b++)e.quad(c*i.range(.74,.9),h*i.range(.6,.82),{p:[u+i.range(-.02,.02),m,-.04+b*.05],r:[-.14,0,i.range(-.12,.12)],l:"papers",rect:i()<.8?T0[Math.floor(i()*8)]:C0[Math.floor(i()*4)]})}n&&e.quad(c*.42,.045,{p:[u,m-.026,f/2+.008],c:i()<.2?"#e0a83a":"#f1e6c8"})}})}),om=I("bed",(e,{w:t=1.5,d:a=2.05,color:o=Bt.mid,pattern:s="butterfly",style:n="wood"}={})=>{e.hit("box",0,0,t,a);let i=n==="hotel",r=i?"#e6e3dc":"#96603f";e.box(t,.3,a,{c:r,l:i?null:"wood",bev:.03}),e.box(t-.04,.2,a-.08,{p:[0,.28,0],c:"#fbf8f0",l:"fabric",bev:.07}),e.box(t,i?1.2:.95,.08,{p:[0,0,-a/2+.02],c:r,l:i?null:"wood",bev:.03}),i||e.quad(t-.3,.4,{p:[0,.48,-a/2+.065],l:"mural",rect:kt(Fe.B,2),c:"#d9b48a"});for(let c of[-1,1])e.blob(.29,.1,.19,{p:[c*t*.23,.53,-a/2+.33],c:"#ffffff",l:"fabric",seg:11});let l=(c,h)=>{let f=(c-.5)*(t+.12),d=Math.abs(c-.5)*2,p=J(a/2+.05,-a*.16,h);return[f,.53-.32*Math.pow(d,14)-(h<.06?.25:0)+.015*Math.sin(c*14+h*9),p]};e.grid(l,14,9,{l:i?"fabric":"dye:"+s,c:i?"#eef0ef":o,rect:i?null:[0,0,1,1],uvw:i?[t,a]:void 0,uv:1}),e.grid((c,h)=>{let f=l(c,.98);return[f[0],f[1]+.02-.02*h,f[2]-.02+h*.3]},14,2,{c:"#fbf8f0",l:"fabric"})}),sm=I("firePit",(e,{s:t=1,kettle:a=!0}={})=>{let o=e.rng;e.hit("box",0,0,1.25*t,1.25*t),e.at([0,0,0],t,()=>{for(let s of[0,1,2,3])e.at([0,0,0],[0,s*1.5708,0],()=>e.box(1.25,.17,.2,{p:[0,0,.52],c:"#b9b1a1",l:"rock",uv:.8,bev:.035,j:.012}));e.box(.9,.05,.9,{c:"#8f8a84",l:"soil",bev:0});for(let s=0;s<24;s++){let n=s*2.4,i=.28*Math.sqrt(s/24),r=o()<.6;e.blob(.06,.045,.055,{p:[Math.cos(n)*i,.08+(.28-i)*.25,Math.sin(n)*i],c:r?"#ff7a2a":"#3a2a24",e:r?1.6:0,seg:5,rings:3,noise:.3})}for(let s=0;s<5;s++){let n=s*1.26;e.tube([[Math.cos(n)*.42,.08,Math.sin(n)*.42],[Math.cos(n)*.08,.2,Math.sin(n)*.08]],.045,6,{c:"#6b4a34",l:"bark",cf:(i,r,l)=>Math.hypot(i,l)<.18?"#2a1c18":"#7a5840"})}for(let s=0;s<6;s++){let n=s*1.05,i=o.range(.22,.42);e.grid((r,l)=>[(r-.5)*.17*(1-l)*(1+.3*Math.sin(l*6)),l*i,0],2,4,{p:[Math.cos(n)*.09,.14,Math.sin(n)*.09],r:[0,n,0],cf:(r,l)=>ie("#ffb33a","#ff5a1e",l/i),e:2,bend:(r,l)=>l*.8,fl:(r,l)=>l*.15,ph:o()})}if(a){for(let s=0;s<3;s++){let n=s*2.094+.5;e.tube([[Math.cos(n)*.42,.1,Math.sin(n)*.42],[0,1.15,0]],.016,5,{c:"#2f2d2b"})}e.tube([[0,1.12,0],[0,.78,0]],.008,4,{c:"#2f2d2b"}),e.lathe([[0,0],[.11,0],[.16,.08],[.13,.18],[.05,.22],[0,.23]],11,{p:[0,.5,0],c:"#4a4542",ro:.5}),e.tube([[.14,.58,0],[.24,.66,0],[.26,.72,0]],.02,5,{c:"#4a4542"})}e.light(0,.6,.1,"#ff8a3a",2,7)})}),nm=I("wallDecor",(e,{type:t="clock",w:a=.5,y:o=1.7,text:s=""}={})=>{e.at([0,o,.02],()=>{t==="clock"?(e.lathe([[0,0],[a/2,0],[a/2+.03,.03],[a/2-.01,.06],[a/2-.03,.035],[0,.035]],22,{r:[1.571,0,0],c:"#8a5a38",ro:.5}),e.quad(a*.86,a*.86,{p:[0,-a*.43,.042],l:"sign",rect:Zn(!1)})):t==="jiamaFrame"?(e.box(a,a*1.6,.04,{p:[0,-a*.8,0],c:"#5d3b29",l:"wood"}),e.quad(a*.86,a*1.45,{p:[0,-a*.725,.024],l:"papers",rect:q0[Math.floor(e.rng()*16)]})):t==="cloth"?(e.tube([[-a/2-.06,0,.02],[a/2+.06,0,.02]],.02,6,{c:"#c4b06c"}),e.grid((n,i)=>[(n-.5)*a,-(1-i)*a,.02+.01*Math.sin(n*12)],6,4,{l:"dye:butterfly",c:Bt.indigo,rect:[0,0,1,1]})):t==="calendar"?e.quad(a*.7,a,{p:[0,-a/2,.012],l:"sign",rect:ve("cal"+s,110,156,(n,i,r)=>{n.fillStyle="#f7f1e2",n.fillRect(-3,-3,i+6,r+6),n.fillStyle="#c8402f",n.fillRect(-3,-3,i+6,34),ne(n,s||"小满",i/2,90,46,"#c8402f",{maxW:100}),ne(n,"宜 发呆",i/2,136,18,"#3a2a22")})}):t==="map"&&(e.box(a*1.5,a,.03,{p:[0,-a/2,0],c:"#7d5638",l:"wood"}),e.quad(a*1.42,a*.9,{p:[0,-a*.45,.018],l:"sign",rect:ve("ehmap",240,152,(n,i,r)=>{n.fillStyle="#ecdcb0",n.fillRect(-3,-3,i+6,r+6),n.fillStyle="#7fb0b8",n.beginPath(),n.moveTo(130,8),n.bezierCurveTo(175,30,150,70,172,100),n.bezierCurveTo(180,130,150,150,140,144),n.bezierCurveTo(110,120,135,80,112,50),n.bezierCurveTo(104,24,116,6,130,8),n.fill(),n.strokeStyle="#3f6f7a",n.lineWidth=2,n.stroke(),n.fillStyle="#6f7f58";for(let l=0;l<19;l++)n.beginPath(),n.moveTo(42+l%2*12,10+l*7),n.lineTo(52+l%2*12,-4+l*7),n.lineTo(62+l%2*12,10+l*7),n.fill();n.strokeStyle="#c8402f",n.setLineDash([4,3]),n.beginPath(),n.moveTo(96,128),n.lineTo(98,80),n.lineTo(100,40),n.stroke(),n.setLineDash([]);for(let[l,c,h]of[["古城",88,126],["喜洲",90,38],["洱海",142,74],["苍山",26,74]])ne(n,l,c,h,16,"#3a2a22")})}))})});function Zn(e,t=200){return ve("clock"+e+t,t,t,(a,o)=>{a.fillStyle=e?"#efe2c0":"#fbf7ea",a.fillRect(-3,-3,o+6,o+6);let s=o/2;a.strokeStyle=a.fillStyle="#1c1a1a",a.lineWidth=o*.03,a.beginPath(),a.arc(s,s,o*.46,0,7),a.stroke();let n=["十二","一","二","三","四","五","六","七","八","九","十","十一"];for(let i=0;i<12;i++){let r=i/12*6.283;e?ne(a,n[i],s+Math.sin(r)*o*.36,s-Math.cos(r)*o*.36,o*.075,i===9?"#c8402f":"#1c1a1a",{vertical:!1}):(a.save(),a.translate(s,s),a.rotate(r),a.fillRect(-o*.012,-o*.43,o*.024,o*(i%3?.05:.09)),a.restore())}for(let[i,r,l]of e?[]:[[4.5,.24,.035],[4.71,.35,.022]])a.save(),a.translate(s,s),a.rotate(i-0),a.fillRect(-o*l/2,-o*r,o*l,o*(r+.05)),a.restore();a.beginPath(),a.arc(s,s,o*.03,0,7),a.fill()})}var im=I("rug",(e,{w:t=2.2,d:a=1.5,pattern:o="dye:strips",color:s=Bt.red}={})=>{let n=o.startsWith("dye:"),i=Math.ceil(a/.6);for(let r=0;r<i;r++)e.box(t,.025,a/i,{p:[0,0,((r+.5)/i-.5)*a],c:n?s:"#fff",bev:0});e.quad(t-.06,a-.06,{ny:i*2,p:[0,.027,a/2-.03],r:[-1.5708,0,0],l:o==="mat"?"weave":o==="embroid"?"goods":o,c:n?s:o==="mat"?"#d9c48a":"#fff",...o==="embroid"?{rect:L0[3]}:o==="mat"?{uv:1.2}:{rect:[0,0,t/1.4,a/1.4]}});for(let r of[-1,1])for(let l=0;l<Math.round(a*12);l++)e.box(.07,.008,.014,{p:[r*(t/2+.03),.005,((l+.5)/Math.round(a*12)-.5)*a],c:"#efe6d0",bev:0})}),rm=I("stove",e=>{e.hit("box",0,0,1.8,.85),e.box(1.8,.78,.85,{c:"#e9e2d2",l:"plaster",bev:.05,sh:[0,.7,.7,1]}),e.box(1.84,.06,.9,{p:[0,.77,0],c:"#b9b1a1",l:"rock"}),e.quad(1.7,.2,{p:[0,.54,.43],l:"mural",rect:Fe.B});for(let t of[-1,1])e.box(.34,.28,.02,{p:[t*.45,.14,.42],c:"#2a201c"}),e.blob(.11,.07,.04,{p:[t*.45,.2,.43],c:"#ff7a2a",e:t<0?1.5:0,seg:7}),e.lathe([[0,.02],[.2,.05],[.31,.16],[.33,.16],[.33,.13]],14,{p:[t*.45,.75,0],c:"#3a3836",ro:.5});e.lathe([[0,0],[.3,0],[.3,.05],[.05,.07],[.05,.12],[0,.12]],14,{p:[.45,.9,0],c:"#b98a57",l:"wood"}),e.box(.4,1.7,.3,{p:[.62,.8,-.27],c:"#e9e2d2",l:"plaster"}),e.light(-.45,.4,.6,"#ff8a3a",1,4)}),lm=I("foldingScreen",(e,{n:t=4,h:a=1.8,kind:o="lattice"}={})=>{e.hit("box",0,0,t*.62*.9,.35);for(let n=0;n<t;n++){let i=n%2?1:-1;e.at([(n-(t-1)/2)*.62*.93,0,0],[0,i*.38,0],()=>{e.box(.62,a,.05,{p:[0,.05,0],c:"#6d452c",l:"wood",bev:.015});for(let r of[1,-1])e.quad(.62-.08,a-.1,{p:[0,.1,r*.028],r:[0,r>0?0:Math.PI,0],...o==="dye"?{l:"dye:flowers",c:Bt.indigo,rect:[n*.5,0,n*.5+.5,1.6]}:{l:"door",rect:Pt[n%2],g:.3}})})}});var u2={};X(u2,{desk:()=>hm,deskIsland:()=>fm,deskP:()=>Yn,exhibit:()=>Em,glassRail:()=>qm,hotelBed:()=>Mm,hotelBench:()=>Am,hotelColumn:()=>Sm,hotelCounter:()=>_m,mirror:()=>zm,monitor:()=>cm,monitorP:()=>Gr,nightWindow:()=>um,officeChair:()=>dm,pendant:()=>Rm,planeCabin:()=>ym,planeSeat:()=>wm,planeSeatP:()=>Jn,pothos:()=>bm,printer:()=>xm,robotVacuum:()=>Tm,silentSign:()=>Cm,snackCart:()=>km,sofa:()=>gm,tubeLight:()=>vm,waterCooler:()=>mm,whiteboard:()=>pm,windStopper:()=>Lm});function Gr(e,{p:t=[0,0,0],r:a,s:o=1,screen:s=0,text:n="",on:i=!0,w:r=.62,h:l=.36}={}){e.at(t,a||[0,0,0],o,()=>{e.box(.24,.02,.17,{c:"#3a3f44",bev:.008,ro:.5}),e.box(.05,.2,.035,{p:[0,0,-.03],c:"#3a3f44"}),e.box(r+.03,l+.03,.035,{p:[0,.14,0],c:"#23272b",bev:.012,ro:.5});let c=n?ve("mon|"+n,186,108,(h,f,d)=>{h.fillStyle="#10202e",h.fillRect(-3,-3,f+6,d+6),h.fillStyle="#c8402f",h.fillRect(-3,-3,f+6,20),ne(h,n,f/2,d*.6,40,"#ffe9b0",{maxW:f*.86})}):Un[s%4];e.quad(r,l,{p:[0,.155,.0185],l:n?"sign":"screens",rect:c,c:i?"#fff":"#22282c",e:i?.95:0,ro:.35})})}var cm=I("monitor",(e,t)=>Gr(e,t));function Yn(e,{p:t=[0,0,0],r:a,w:o=1.5,style:s="tidy",screens:n=1,partition:i=!0,seed:r=0}={}){let l=e.rng,c=.73;e.at(t,a||[0,0,0],()=>{e.box(o,.04,.75,{p:[0,c-.04,0],c:"#efeae0",bev:.012,ro:.5});for(let h of[-1,1])e.box(.045,c-.04,.66,{p:[h*(o/2-.05),0,0],c:"#a9b1b6",bev:.012,ro:.5});e.box(.38,.55,.5,{p:[o/2-.3,.02,.03],c:"#c9ced1",bev:.02,ro:.5});for(let h=0;h<3;h++)e.box(.14,.018,.02,{p:[o/2-.3,.15+h*.17,.285],c:"#8b9499",bev:.004});i&&(e.box(o,.46,.045,{p:[0,c-.04,-.375],c:"#6f8fa3",l:"fabric",uv:1.6,bev:.015}),e.box(o,.025,.055,{p:[0,c+.42,-.375],c:"#d9dee0"}));for(let h=0;h<n;h++)Gr(e,{p:[(h-(n-1)/2)*.68-.08,c,-.18],r:[0,n>1?h?-.22:.22:0,0],screen:(r+h)%4});if(e.box(.44,.02,.14,{p:[-.06,c,.14],c:"#e6e9ea",bev:.006}),e.box(.41,.006,.11,{p:[-.06,c+.02,.14],c:"#9aa3a8",l:"weave",uv:5,bev:0}),e.blob(.03,.018,.048,{p:[.27,c+.012,.15],c:"#e6e9ea",seg:8}),s!=="tidy"){for(let h=0;h<3;h++)e.lathe([[0,0],[.034,0],[.046,.12],[.048,.128],[0,.13]],9,{p:[.45+h%2*.12,c,-.18+h*.13],c:["#7a4f33","#f1ead9","#8a5a3a"][h],ro:.6});for(let h=0;h<7;h++)e.quad(.21,.29,{p:[-o/2+.22,c+.004+h*.006,.23],r:[-1.57,0,l.range(-.2,.2)],c:"#fbfaf5"});if(i)for(let h=0;h<6;h++)e.quad(.075,.075,{p:[-.62+h*.1,c+.27+l()*.07,-.348],r:[0,0,l.range(-.15,.15)],c:["#ffe06a","#ff9a8a","#9ad8b0","#8ac0ea"][h%4]})}s==="zhouyi"?(e.lathe([[0,0],[.032,0],[.034,.13],[.014,.18],[.016,.215],[0,.216]],9,{p:[.4,c,.24],c:"#a8322a",ro:.35}),e.quad(.05,.075,{p:[.4,c+.03,.276],l:"sign",rect:ve("liangcha",40,60,(h,f,d)=>{h.fillStyle="#f3cf5a",h.fillRect(-3,-3,f+6,d+6),ne(h,"凉茶",f/2,d/2,24,"#8a1f18",{vertical:!0})})}),e.tube([[-.62,c+.03,.04],[-.36,c+.03,.09]],.028,7,{c:"#2f4f74",l:"fabric"}),e.cyl(.018,.018,.05,6,{p:[-.36,c+.03,.09],r:[0,0,-1.57],c:"#23272b"}),x0(e,{p:[-.6,c,-.22],s:.42,kind:"succulent",pot:"#f1ead9"}),e.quad(.13,.09,{p:[.06,c+.15,-.347],l:"papers",rect:C0[1]})):s==="mess"&&(e.box(.2,.07,.15,{p:[-.5,c,.02],c:"#f1efe8",bev:.012}),e.box(.17,.012,.12,{p:[-.5,c+.071,.02],c:"#c8643a"}))})}var hm=I("desk",(e,t)=>{Yn(e,t),e.hit("box",0,0,t.w||1.5,.78)}),fm=I("deskIsland",(e,{n:t=3,w:a=1.5}={})=>{e.hit("box",0,0,t*a,1.56);for(let o=0;o<t;o++){let s=(o-(t-1)/2)*a;Yn(e,{p:[s,0,.4],w:a-.02,style:o%2?"mess":"tidy",screens:1+o%2,seed:o}),Yn(e,{p:[s,0,-.4],r:[0,Math.PI,0],w:a-.02,partition:!1,seed:o+2})}}),dm=I("officeChair",(e,{color:t="#39424a",coat:a=""}={})=>{e.hit("circle",0,0,.3);for(let o=0;o<5;o++){let s=o*1.257;e.tube([[0,.12,0],[Math.sin(s)*.28,.07,Math.cos(s)*.28]],.022,5,{c:"#565e63"}),e.blob(.032,.032,.032,{p:[Math.sin(s)*.28,.034,Math.cos(s)*.28],c:"#22262a",seg:7,rings:4})}e.cyl(.03,.03,.32,7,{p:[0,.1,0],c:"#8b9499",ro:.4}),e.box(.48,.08,.46,{p:[0,.42,0],c:t,l:"fabric",bev:.035}),e.grid((o,s)=>[(o-.5)*J(.4,.46,s),.56+s*.52,-.24-.05*Math.sin(s*2.2)+.05*Math.pow(Math.abs(o-.5)*2,2)],5,5,{c:t,l:"fabric"}),e.grid((o,s)=>[(o-.5)*J(.4,.46,s),.56+s*.52,-.285-.05*Math.sin(s*2.2)+.05*Math.pow(Math.abs(o-.5)*2,2)],5,5,{c:ie(t,"#000000",.3)}),e.box(.05,.3,.03,{p:[0,.4,-.27],c:"#565e63"});for(let o of[-1,1])e.tube([[o*.22,.45,-.02],[o*.28,.52,-.02],[o*.28,.64,-.02]],.014,5,{c:"#565e63"}),e.box(.055,.03,.24,{p:[o*.28,.64,.02],c:"#2b3136",bev:.012});if(a){let o=a==="shirt"?"#7fb2c4":"#6a7378";for(let s of[1,-1])e.grid((n,i)=>[(n-.5)*(.5+.08*(1-i)),1.13-(1-i)*(s>0?.3:.62),-.27+s*(.045+.05*(1-i))+.012*Math.sin(n*15)],6,4,{c:o,l:"fabric",bend:.01});for(let s of[-1,1])e.tube([[s*.24,1.08,-.27],[s*.31,.92,-.27],[s*.3,a==="shirt"?.86:.6,-.25]],a==="shirt"?.07:.05,7,{c:o,l:"fabric"})}}),um=I("nightWindow",(e,{w:t=8,h:a=3,n:o=0,day:s=!1}={})=>{let n=o||Math.round(t/1.6);e.hit("box",0,0,t,.2),e.quad(t,a,{p:[0,0,-.06],l:"sign",rect:ve("shenzhen-bay",1080,420,Th),e:s?.2:.95,c:"#ffffff"}),e.quad(t,a,{p:[0,0,.02],c:"#9fc4e8",a:.08,m:"glass",ro:.05});for(let i=0;i<=n;i++)e.box(.07,a,.12,{p:[(i/n-.5)*t,0,0],c:"#3b444c",ro:.45,bev:.012});for(let i of[0,.95,a-.09])e.box(t,i===.95?.045:.09,.12,{p:[0,i,0],c:"#3b444c",ro:.45,bev:.012})}),pm=I("whiteboard",(e,{w:t=1.8,h:a=1.1,text:o="再快一分钟"}={})=>{e.hit("box",0,0,t,.5);for(let s of[-1,1])e.box(.045,1.85,.045,{p:[s*t/2,.06,0],c:"#9aa3a8",ro:.4}),e.box(.05,.05,.52,{p:[s*t/2,.05,0],c:"#9aa3a8"});e.box(t,a,.04,{p:[0,.72,0],c:"#c9ced1",bev:.012}),e.quad(t-.08,a-.08,{p:[0,.76,.022],l:"sign",ro:.3,rect:ve("wb|"+o,330,200,(s,n,i)=>{s.fillStyle="#fcfcfa",s.fillRect(-3,-3,n+6,i+6),ne(s,o,n/2,34,36,"#c8402f",{maxW:n*.86}),s.strokeStyle="#2f5f9a",s.lineWidth=3,s.beginPath(),s.moveTo(26,176),s.lineTo(26,74),s.moveTo(26,176),s.lineTo(168,176),s.stroke(),s.strokeStyle="#c8402f",s.lineWidth=4,s.beginPath(),s.moveTo(32,88),s.bezierCurveTo(70,96,90,150,164,168),s.stroke(),["对齐颗粒度","打通闭环","倒排日期","昨天要"].forEach((r,l)=>{ne(s,l+1+". "+r,188,80+l*29,20,"#2a3a4a",{align:"left",weight:"normal"})}),s.strokeStyle="#c8402f",s.beginPath(),s.ellipse(226,168,48,16,0,0,7),s.stroke()})}),e.box(t*.5,.025,.07,{p:[0,.72,.05],c:"#9aa3a8"});for(let s=0;s<3;s++)e.cyl(.012,.012,.12,6,{p:[-.2+s*.16,.756,.06],r:[0,0,1.57],c:["#c8402f","#2f5f9a","#2b2b2b"][s]})}),mm=I("waterCooler",e=>{e.hit("box",0,0,.36,.36),e.box(.34,.95,.34,{c:"#eef0ef",bev:.03,ro:.45}),e.box(.26,.26,.02,{p:[0,.6,.165],c:"#5a646b"});for(let t of[-1,1])e.box(.035,.05,.05,{p:[t*.06,.76,.19],c:t<0?"#c8402f":"#2f6fb0",bev:.01});e.lathe([[.05,0],[.07,.03],[.14,.08],[.145,.16],[.135,.18],[.145,.2],[.145,.36],[.1,.4],[0,.4]],14,{p:[0,.94,0],c:"#8fc4e6",a:.55,m:"glass",ro:.1}),e.lathe([[0,.09],[.135,.09],[.135,.28],[0,.28]],12,{p:[0,.94,0],c:"#6fb0dc",ro:.15})}),bm=I("pothos",(e,{stand:t=!0,s:a=1}={})=>{let o=e.rng;e.hit("circle",0,0,.25),e.at([0,0,0],a,()=>{let s=t?.85:0;if(t)for(let n=0;n<4;n++){let i=n*1.571+.78;e.tube([[Math.cos(i)*.18,0,Math.sin(i)*.18],[Math.cos(i)*.13,s,Math.sin(i)*.13]],.014,5,{c:"#c9a878"})}e.lathe([[0,0],[.13,0],[.17,.22],[.155,.22],[0,.2]],12,{p:[0,s,0],c:"#f1efe8",ro:.4}),e.leaves(0,s+.3,0,.23,.17,.23,14,.3,{l:"fan",c:"#2f7a3a",c2:"#9ccf62",bendK:.02});for(let n=0;n<6;n++){let i=n*1.05+.3,r=o.range(.35,.75)*(t?1:.3),l=Math.cos(i)*.19,c=Math.sin(i)*.19;e.tube([[l*.8,s+.23,c*.8],[l*1.15,s+.1,c*1.15],[l*1.2,s+.18-r,c*1.2]],.006,3,{c:"#5a8a42",caps:!1});for(let h=0;h<4;h++)e.leaves(l*1.2,s+.12-r*h/4,c*1.2,.04,.05,.04,1,.16,{l:"fan",c:"#3a8a42",c2:"#a9d86a",bendK:.02})}})}),gm=I("sofa",(e,{w:t=1.7,color:a="#8fa3a8"}={})=>{e.hit("box",0,0,t,.8),e.box(t,.32,.78,{p:[0,.08,0],c:a,l:"fabric",bev:.06});for(let o=0;o<2;o++)e.box(t/2-.16,.14,.58,{p:[(o-.5)*(t/2-.13),.37,.07],c:ie(a,"#ffffff",.12),l:"fabric",bev:.05});e.box(t-.1,.46,.2,{p:[0,.36,-.3],r:[-.1,0,0],c:a,l:"fabric",bev:.07});for(let o of[-1,1])e.box(.17,.5,.76,{p:[o*(t/2-.08),.08,0],c:a,l:"fabric",bev:.06})}),xm=I("printer",e=>{e.hit("box",0,0,.62,.6),e.box(.6,.62,.56,{c:"#d9dddf",bev:.03,ro:.5}),e.box(.64,.24,.6,{p:[0,.62,0],c:"#59636a",bev:.03,ro:.5}),e.box(.44,.02,.22,{p:[0,.6,.34],c:"#f5f5f2"}),e.quad(.14,.08,{p:[.18,.866,.2],r:[-1.3,0,0],c:"#7fd0ea",e:.8})}),vm=I("tubeLight",(e,{w:t=1.5,y:a=2.8,on:o=!0}={})=>{for(let s of[-1,1])e.tube([[s*t*.35,a+.3,0],[s*t*.35,a,0]],.006,3,{c:"#777"});e.box(t,.05,.13,{p:[0,a,0],c:"#dfe3e5",bev:.012}),e.box(t-.06,.02,.09,{p:[0,a-.018,0],c:"#f4fbff",e:o?2:0,bev:.006}),o&&e.light(0,a-.1,0,"#e8f2ff",1.2,6)}),ym=I("planeCabin",(e,{rows:t=5,night:a=!0,wing:o=!0}={})=>{let s=t*.95+.8,n=3;e.box(s,.16,n,{p:[0,-.16,0],c:"#4d5f78",l:"carpet",uv:.8}),e.grid((r,l)=>{let c=J(-.15,1.25,l);return[(r-.5)*s,1.05+Math.sin(c-.35)*1.65+.55*(l>.98,0),-n/2-Math.cos(c-.35)*.42+.4*l]},10,10,{c:"#eef0ee",ro:.5,sh:(r,l)=>J(.76,1,te(l/.9))}),e.box(s,.42,.1,{p:[0,0,-n/2-.32],c:"#cfd6d9",bev:.02});let i=t;for(let r=0;r<i;r++){let l=((r+.5)/i-.5)*(s-.8);e.at([l,1.12,-n/2-.2],[-.02,0,0],()=>{if(e.extrude(d2(.17,.235),.07,{p:[0,.2,.02],c:"#fdfdfb",smooth:!0,bev:.025,ro:.4}),e.extrude(d2(.125,.185),.01,{p:[0,.2,.058],c:a?"#1a2850":"#9fd0f0",e:a?.35:.9,smooth:!0,bev:.001}),a)for(let c=0;c<4;c++)e.blob(.006,.006,.003,{p:[e.rng.range(-.08,.08),.2+e.rng.range(-.1,.14),.065],c:"#fff",e:2,seg:4,rings:2});else e.blob(.08,.03,.003,{p:[0,.12,.064],c:"#fff",e:.8,seg:8});r%2&&e.extrude(d2(.13,.19).map(([c,h])=>[c,Math.max(h,.02)]),.012,{p:[0,.2,.062],c:"#e6e6e0",bev:.002})})}e.box(s,.34,.6,{p:[0,2.12,-n/2+.24],c:"#f7f8f6",bev:.09,ro:.4});for(let r=0;r<i;r++)e.box(.88,.012,.02,{p:[((r+.5)/i-.5)*(s-.8),2.18,-n/2+.55],c:"#c0c6c8"});e.box(s,.025,.07,{p:[0,2.09,-n/2+.5],c:"#bfe0ff",e:1.4}),e.light(0,1.9,-.6,"#bcd8ff",1.2,7);for(let r=0;r<i;r++){let l=((r+.5)/i-.5)*(s-.8)-.1;for(let c of[-1.05,-.5])Jn(e,{p:[l,0,c],r:[0,Math.PI/2,0],n:1});e.hit("box",l,-.78,.6,1.1)}for(let r=0;r<i;r++){let l=((r+.5)/i-.5)*(s-.8)-.1;r%2===0&&Jn(e,{p:[l,0,1.05],r:[0,Math.PI/2,0],low:!0})}}),d2=(e,t,a=18)=>Array.from({length:a},(o,s)=>{let n=s/a*6.283,i=.75;return[Math.sign(Math.cos(n))*Math.pow(Math.abs(Math.cos(n)),i)*e,Math.sign(Math.sin(n))*Math.pow(Math.abs(Math.sin(n)),i)*t]});function Jn(e,{p:t,r:a,color:o="#2f5a86",low:s=!1}={}){e.at(t,a||[0,0,0],()=>{let n=s?.5:.78;e.box(.44,.13,.46,{p:[0,.38,.02],c:o,l:"fabric",bev:.04}),e.box(.44,n,.12,{p:[0,.45,-.24],r:[-.14,0,0],c:o,l:"fabric",bev:.045}),s||e.box(.34,.2,.06,{p:[0,1,-.265],r:[-.14,0,0],c:"#f3ecdc",l:"fabric",bev:.025});for(let i of[-1,1])e.box(.055,.05,.36,{p:[i*.24,.6,0],c:"#c9ced1",bev:.018}),e.box(.03,.42,.05,{p:[i*.2,0,.02],c:"#8b9499"});e.box(.34,.22,.015,{p:[0,.62,-.345],r:[-.14,0,0],c:"#d9dddf",bev:.006})})}var wm=I("planeSeat",(e,{color:t}={})=>{Jn(e,{p:[0,0,0],color:t}),e.hit("box",0,0,.5,.55)}),km=I("snackCart",e=>{e.hit("box",0,0,.36,.7),e.box(.32,.86,.66,{p:[0,.07,0],c:"#c9d2d8",l:"metal",bev:.025,ro:.4}),e.box(.34,.03,.68,{p:[0,.93,0],c:"#59636a"});for(let t=0;t<6;t++)e.cyl(.03,.03,.12+t%3*.04,8,{p:[(t%2-.5)*.14,.96,-.22+t*.09],c:["#c8402f","#f0b03a","#6fae8a"][t%3],ro:.35})}),Eo="#f7f6f2",_m=I("hotelCounter",(e,{w:t=3.2,text:a="静"}={})=>{e.hit("box",0,0,t,.8),e.box(t,1,.7,{p:[0,.05,0],c:Eo,bev:.06,ro:.3}),e.box(t-.1,.05,.62,{c:"#ffe7bd",e:.5,bev:.01}),e.box(t+.1,.05,.8,{p:[0,1.04,0],c:"#ecebe6",bev:.02,ro:.2}),e.quad(.5,.5,{p:[0,.32,.362],l:"sign",rect:ve("ht|"+a,120,120,(o,s,n)=>{o.fillStyle="#f7f6f2",o.fillRect(-3,-3,s+6,n+6),ne(o,a,s/2,n/2,92,"#9aa3a2",{weight:"normal"})})}),e.lathe([[0,0],[.05,0],[.09,.1],[.03,.22],[.035,.26]],14,{p:[t*.36,1.09,0],c:Eo,ro:.25}),e.tube([[t*.36,1.3,0],[t*.36+.05,1.6,0],[t*.36+.2,1.78,.02]],.007,4,{c:"#6b5648"});for(let o=0;o<3;o++)e.blob(.028,.028,.028,{p:[t*.36+.06+o*.06,1.62+o*.07,.02],c:"#fff",seg:6})}),Mm=I("hotelBed",e=>{e.hit("box",0,0,2,2.1),e.box(2.2,.16,2.2,{p:[0,.08,0],c:Eo,bev:.04}),e.box(2,.05,2,{p:[0,.03,0],c:"#ffe7bd",e:.4}),e.box(1.9,.3,2,{p:[0,.24,0],c:"#ffffff",l:"fabric",bev:.09}),e.box(1.94,.14,1.3,{p:[0,.44,.32],c:"#e9ecec",l:"fabric",bev:.06});for(let t of[-1,1])e.blob(.36,.13,.22,{p:[t*.45,.62,-.7],c:"#fff",l:"fabric",seg:11});e.box(2.4,1.15,.1,{p:[0,0,-1.08],c:"#dcd8ce",l:"fabric",bev:.04})}),zm=(e={})=>{let{w:t=1.4,h:a=2.3,frame:o="#e9e6dd",seed:s=1}=e,n=new Be(s);n.hit("box",0,0,t,.25),n.box(t+.12,a+.12,.07,{p:[0,0,0],c:o,bev:.025,ro:.3}),n.grid((r,l)=>[(r-.5)*t,.06+l*a,.038],6,10,{ro:.06,cf:(r,l)=>{let c=Math.sin((r+l*.55)*4.2);return ie("#9fb9c8","#eef6fa",te(.35+c*.35+l/a*.2))},e:.18}),n.box(t*.7,.05,.35,{c:o,bev:.02});let i=n.build("mirror");return i.userData.mirror={w:t,h:a,y:.06,z:.04},i},qm=I("glassRail",(e,{w:t=3,h:a=1.05}={})=>{e.hit("box",0,0,t,.14);let o=Math.max(1,Math.round(t/1.2));e.box(t,.08,.1,{c:"#d9dcda",bev:.02,ro:.3});for(let s=0;s<o;s++)e.box(t/o-.05,a-.14,.03,{p:[((s+.5)/o-.5)*t,.07,0],c:"#cfe6ea",a:.28,m:"glass",bev:.006,ro:.05});e.box(t,.045,.07,{p:[0,a-.06,0],c:"#c9cdcb",bev:.018,ro:.25})});function Tm(e={}){let{seed:t=1,light:a="#7fe0d0",cute:o=!0}=e,s=new Be(t);s.lathe([[0,.012],[.19,.012],[.205,.03],[.205,.07],[.19,.09],[0,.094]],22,{c:"#f4f4f0",ro:.3}),s.lathe([[.2,0],[.21,.01],[.2,.02]],22,{p:[0,.042,0],c:"#9fa7a6",ro:.4}),s.lathe([[0,0],[.055,0],[.055,.025],[.045,.034],[0,.034]],14,{p:[0,.093,-.03],c:"#3a4246",ro:.3}),s.grid((c,h)=>{let f=(c-.5)*1.5;return[Math.sin(f)*.208,.034+h*.03,Math.cos(f)*.208]},8,1,{c:"#22292c",ro:.2});for(let c of[-1,1])s.blob(.014,o?.014:.006,.006,{p:[c*.05,.05,.206],c:a,e:2,seg:8,rings:5});s.lathe([[.03,0],[.036,.004]],14,{p:[0,.095,.11],c:a,e:1.6});let n=new Z.Group,i=s.build("vac");n.add(i);let r=new Be(2);for(let c=0;c<3;c++){let h=c*2.094;r.tube([[0,.01,0],[Math.cos(h)*.085,.006,Math.sin(h)*.085]],.005,3,{c:"#8fa3a0"})}let l=r.build("brush");return l.position.set(.14,0,.14),l.userData.moving=!0,n.add(l),n.name="robotVacuum",Object.assign(n.userData,{kit:"robotVacuum",moving:!1,colliders:[{type:"circle",x:0,z:0,r:.22}],lights:[],update:c=>{l.rotation.y+=c*9}}),n}var Em=I("exhibit",(e,{kind:t="bell",label:a="禁止触碰"}={})=>{e.hit("box",0,0,.6,.6),e.box(.56,.95,.56,{c:Eo,bev:.03,ro:.3}),e.box(.5,.03,.5,{p:[0,.95,0],c:"#ffe7bd",e:.5}),e.at([0,1,0],()=>{if(t==="bell")e.lathe([[.15,0],[.13,.04],[.09,.2],[.03,.26],[0,.265]],14,{p:[0,.03,0],c:"#c9963e",ro:.3}),e.tube([[-.03,.29,0],[0,.34,0],[.03,.29,0]],.01,5,{c:"#c9963e"});else if(t==="drum")e.lathe([[.15,0],[.18,.12],[.15,.24]],16,{p:[0,.02,0],c:"#b0402f",ro:.5}),e.lathe([[0,.24],[.15,.24],[.155,.25],[0,.262]],16,{p:[0,.02,0],c:"#efe2c4"});else if(t==="bird")e.mesh([-.15,.2,0,.12,.16,0,0,.12,.05,0,.12,-.05,-.02,.34,.14,-.02,.34,-.14,.2,.24,0],new Array(14).fill(0),[0,2,1,0,1,3,0,2,4,2,1,4,0,5,3,3,5,1,1,2,6,1,6,3],{c:"#fbf6ea",facet:!0});else{e.tube([[0,.45,0],[0,.36,0]],.006,3,{c:"#777"});for(let o=0;o<5;o++)e.cyl(.012,.012,.16+o*.02,6,{p:[Math.cos(o*1.257)*.07,.12,Math.sin(o*1.257)*.07],c:"#d0a04a",ro:.3});e.cyl(.09,.09,.015,12,{p:[0,.34,0],c:"#8a5a38"})}e.box(.46,.5,.46,{c:"#d9eef2",a:.2,m:"glass",bev:.02,ro:.05})}),e.quad(.3,.09,{p:[0,.68,.286],l:"sign",rect:ve("ex|"+a,120,36,(o,s,n)=>{o.fillStyle="#e9e7e0",o.fillRect(-3,-3,s+6,n+6),ne(o,a,s/2,n/2,22,"#6b7573",{weight:"normal",maxW:112})})})}),Sm=I("hotelColumn",(e,{h:t=3.4,r:a=.28}={})=>{e.hit("circle",0,0,a+.05),e.lathe([[a*1.15,0],[a*1.15,.05],[a,.07],[a,t]],20,{c:Eo,ro:.35,sh:[0,.84,.6,1]}),e.lathe([[a*1.02,0],[a*1.05,.02],[a*1.02,.04]],20,{p:[0,.07,0],c:"#ffe7bd",e:.8})}),Rm=I("pendant",(e,{y:t=2.6,kind:a="moon"}={})=>{e.tube([[0,t+1,0],[0,t+.2,0]],.006,4,{c:"#888"}),a==="moon"?e.blob(.3,.3,.3,{p:[0,t,0],c:"#fff3d2",e:.7,g:.8,seg:18,rings:12,l:"rock",uv:.4}):e.lathe([[.3,0],[.28,.04],[.05,.2]],18,{p:[0,t,0],c:"#efece4",e:.4}),e.light(0,t,.1,"#fff0cc",1.3,7)}),Am=I("hotelBench",(e,{w:t=1.8}={})=>{e.hit("box",0,0,t,.5),e.box(t,.14,.46,{p:[0,.3,0],c:"#e6e3da",l:"fabric",bev:.05});for(let a of[-1,1])e.box(.05,.3,.4,{p:[a*(t/2-.2),0,0],c:"#c9cdcb",ro:.3})}),Cm=I("silentSign",(e,{text:t="请勿发声"}={})=>{e.hit("circle",0,0,.2),e.lathe([[0,0],[.18,0],[.17,.02],[.02,.035]],18,{c:"#c9cdcb",ro:.3}),e.cyl(.013,.013,1.05,6,{c:"#c9cdcb",ro:.3}),e.box(.34,.46,.02,{p:[0,1,.01],r:[-.12,0,0],c:Eo,bev:.008}),e.quad(.31,.42,{p:[0,1.02,.024],r:[-.12,0,0],l:"sign",rect:ve("ss|"+t,110,150,(a,o,s)=>{a.fillStyle="#f7f6f2",a.fillRect(-3,-3,o+6,s+6),a.strokeStyle="#8b9694",a.lineWidth=4,a.beginPath(),a.arc(o/2,50,28,0,7),a.stroke(),a.beginPath(),a.moveTo(o/2-18,50),a.lineTo(o/2+18,50),a.stroke(),ne(a,t,o/2,112,22,"#6b7573",{weight:"normal"})})})});function Lm(e={}){let{h:t=6,seed:a=1,active:o=!0}=e,s=new Be(a);s.hit("circle",0,0,.9),s.lathe([[.85,0],[.85,.2],[.55,.32],[.32,t*.5],[.24,t]],18,{c:Eo,ro:.3,sh:[0,.8,1,1]});for(let c=0;c<5;c++)s.lathe([[.42-c*.03,0],[.45-c*.03,.03],[.42-c*.03,.06]],18,{p:[0,.9+c*t*.17,0],c:"#8fe0d6",e:o?1.1:.05});s.quad(.34,1.7,{p:[0,1.3,.5],r:[-.07,0,0],l:"sign",e:o?.4:0,rect:ve("dingfeng",60,300,(c,h,f)=>{c.fillStyle="#f2ede0",c.fillRect(-3,-3,h+6,f+6),ne(c,"定风",h/2,f/2,54,"#2a3a3a",{vertical:!0,spacing:1.6})})});let n=new Z.Group,i=s.build("ws");n.add(i);let r=new Be(2);r.lathe([[1,-.05],[1.12,0],[1,.05],[.95,0],[1,-.05]],32,{c:"#e9e6dc",ro:.3});for(let c=0;c<8;c++){let h=c*.785;r.box(.2,.28,.02,{p:[Math.sin(h)*1.12,-.14,Math.cos(h)*1.12],r:[0,h,0],c:"#c8402f"}),r.quad(.13,.23,{p:[Math.sin(h)*1.135,-.115,Math.cos(h)*1.135],r:[0,h,0],l:"papers",rect:[.502+0,.79,.62,.99]})}let l=r.build("ring");return l.position.y=t*.86,l.userData.moving=!0,n.add(l),s.at,n.name="windStopper",Object.assign(n.userData,{kit:"windStopper",colliders:s.colliders,lights:[{x:0,y:t*.8,z:.6,color:"#8fe0d6",intensity:1,range:8}],update:c=>{o&&(l.rotation.y+=c*.5)}}),n}var p2={};X(p2,{ashPile:()=>Im,giantBadge:()=>Om,giantBubble:()=>Wm,giantClock:()=>$m,giantPhone:()=>Km,giantProgress:()=>Nm,inkGate:()=>Hm,paperBoat:()=>Vm,paperCloud:()=>Um,paperCrane:()=>Xm,paperHouse:()=>Pm,paperLantern:()=>Bm,paperTree:()=>Dm,paperWall:()=>Gm,sealStone:()=>jm,woodcutWave:()=>Fm});var Dt={indigo:"#4f7aa8",red:"#d2553f",yellow:"#e6b655",cream:"#f3ecdc",moss:"#86a06f",ink:"#3a3634"},ut=e=>Dt[e]||e,Ur=(e,t,a,o,s)=>e.box(t,a,o,{fit:!0,l:"pface",bev:.012,ro:.95,...s}),K6=(e,t,a,o,s,n)=>e.mesh([...t,...a,...o,...s],[0,0,1,0,0,1,1,1],[0,1,2,1,3,2],{l:"pface",rect:[0,0,1,1],ro:.95,...n}),Pm=I("paperHouse",(e,{w:t=3.4,d:a=2.6,h:o=2.6,floors:s=1,color:n="cream",roof:i="indigo",lit:r=.9,lean:l=0}={})=>{e.hit("box",0,0,t,a);let c=o*s;e.at([0,0,0],[0,0,l],()=>{for(let u=0;u<s;u++){let m=u*o,g=1-u*.07;Ur(e,t*g,o,a*g,{p:[0,m,0],c:ut(n)}),e.quad(t*g,o,{p:[0,m,a*g/2+.012],l:"pwall",rect:u?[0,.3,1,1]:[0,0,1,1],c:ut(n),g:0});for(let b of[-1,1])u||e.quad(t*g*.19,o*.22,{p:[b*t*g*.29,m+o*.49,a*g/2+.016],c:"#ffcf7a",e:r*.75,l:"pwall",rect:[.115,.5,.305,.72]});if(s>1&&u<s-1)for(let b of[1])K6(e,[-t*.56,m+o-.12,a/2+.42],[t*.56,m+o-.12,a/2+.42],[-t*.5,m+o+.2,a/2-.12],[t*.5,m+o+.2,a/2-.12],{l:"proof",c:ut(i)})}let h=.42,f=t/2+.3,d=a*.42,p=.34;for(let u of[1,-1]){let m=u*(a/2+h),g=(b,x)=>[b,c+d*x-.14+(1-x)*p*Math.pow(Math.abs(b)/f,3),m*(1-x)];for(let b=0;b<4;b++){let x=J(-f,f,b/4),v=J(-f,f,(b+1)/4),w=g(x*u,0),y=g(v*u,0),k=g(x*u,1),M=g(v*u,1);e.mesh([...w,...y,...k,...M],[b/4,0,(b+1)/4,0,b/4,1,(b+1)/4,1],[0,1,2,1,3,2],{l:"proof",rect:[0,0,1,1],c:ut(i),facet:!0,ro:.95})}}e.extrude([[-f-.05,0],[f+.05,0],[f+.3,.42],[f-.25,.17],[-f+.25,.17],[-f-.3,.42]],.1,{p:[0,c+d-.16,0],c:Dt.ink,l:"pwood",uv:.6});for(let u of[-1,1])e.mesh([u*t/2,c,a/2,u*t/2,c,-a/2,u*t/2,c+d-.12,0],[0,0,1,0,.5,1],[0,1,2],{l:"pface",rect:[0,0,1,1],c:ut(n)})})}),Bm=I("paperLantern",(e,{y:t=0,s:a=1,color:o="red",lit:s=1,text:n="",hang:i=!1}={})=>{e.at([0,t,0],a,()=>{let l=[[.16,0],[.34,.2],[.34,.5],[.16,.72]];i&&e.tube([[0,.72,0],[0,1.3,0]],.008,3,{c:Dt.ink,caps:!1});for(let c=0;c<6;c++)for(let h=0;h<3;h++){let f=c/6*6.283,d=(c+1)/6*6.283,[p,u]=l[h],[m,g]=l[h+1];e.mesh([Math.sin(f)*p,u,Math.cos(f)*p,Math.sin(d)*p,u,Math.cos(d)*p,Math.sin(f)*m,g,Math.cos(f)*m,Math.sin(d)*m,g,Math.cos(d)*m],[0,0,1,0,0,1,1,1],[0,1,2,1,3,2],{l:"pface",rect:[0,0,1,1],c:ut(o),e:s*.55,facet:!0,bend:i?.1:0})}for(let c of[-.04,.7])e.lathe([[.17,0],[.17,.06]],6,{p:[0,c,0],c:Dt.ink,a0:0,bend:i?.1:0});n&&e.quad(.34,.34,{p:[0,.19,.302],l:"sign",e:s*.4,rect:ve("pl|"+n,90,90,(c,h,f)=>{c.fillStyle="#f0dfb0",c.fillRect(-3,-3,h+6,f+6),c.strokeStyle="#1c1a1a",c.lineWidth=5,c.strokeRect(5,5,h-10,f-10),ne(c,n,h/2,f/2,62,"#1c1a1a")})}),e.light(0,.4,.3,"#ffb060",1.1*s,5)})}),Dm=I("paperTree",(e,{h:t=3.6,color:a="moss",kind:o="round",planes:s=3}={})=>{let n=e.rng;e.hit("circle",0,0,.3);let i=[];if(o==="pine"){i.push([.14,t*.2]);for(let c=0;c<4;c++){let h=c/4,f=t*.3*(1-h*.75);i.push([f,t*(.24+h*.72)]),i.push([f*.45,t*(.24+(h+.62/4)*.72)])}i.push([0,t*1.02])}else for(let l=0;l<=13;l++){let c=-1.35+l/13*2.92,h=t*.29*(1+.1*Math.sin(l*2.4));i.push([Math.max(0,Math.cos(c)*h),t*.68+Math.sin(c)*h*1.05])}let r=[...i,...i.slice().reverse().map(([l,c])=>[-l,c])].filter((l,c,h)=>!c||Math.hypot(l[0]-h[c-1][0],l[1]-h[c-1][1])>.02);for(let l=0;l<s;l++)e.at([0,0,0],[0,l/s*Math.PI+.12,0],()=>{e.extrude(r,.03,{c:ie(ut(a),l%2?"#1f3a5f":"#f3ecdc",l%2?.16:.1),l:"pleaf",uv:.42,bev:.004,bend:(c,h)=>(h/t)**2*.25}),e.extrude(r.map(([c,h])=>[c*1.035,t*.66+(h-t*.66)*1.035]),.012,{c:Dt.ink,bev:.001,bend:(c,h)=>(h/t)**2*.25}),e.extrude([[-.2,0],[.2,0],[.09,t*.2],[.08,t*.6],[-.08,t*.6],[-.09,t*.2]],.05,{c:"#8a6a4c",l:"pwood",uv:.9,bev:.006})})}),Hm=I("inkGate",(e,{w:t=2,h:a=2.8,on:o=!0,text:s="",color:n="#1c1a1a",glow:i="#ffe9b8"}={})=>{let r=e.rng,l=(c,h,f,d)=>{let p=[];for(let u=0;u<=8;u++){let m=u/8;p.push([J(c[0],h[0],m)+r.range(-.025,.025),J(c[1],h[1],m)+r.range(-.025,.025),r.range(-.02,.02)])}e.tube(p,u=>J(f,d,u)*(.72+.5*Math.sin(Math.PI*te(u*.9+.1)))*(1+.16*Math.sin(u*21)),6,{c:n,ro:.5,l:"pwood",uv:1})};for(let c of[-1,1])e.hit("circle",c*t/2,0,.2);l([-t/2-.04,0],[-t/2,a],.12,.08),l([t/2,a+.1],[t/2+.05,0],.09,.13),l([-t/2-.5,a-.05],[t/2+.55,a+.12],.13,.05),l([-t/2-.2,a-.5],[t/2+.2,a-.44],.06,.045);for(let c=0;c<7;c++)e.blob(r.range(.02,.06),.008,r.range(.02,.05),{p:[r.range(-.7,.7)*t,.01,r.range(.1,.5)],c:n,seg:7,rings:3,ro:.4});o&&(e.grid((c,h)=>[(c-.5)*(t-.1),h*(a-.48),-.02],6,8,{c:i,m:"glow",a:.5,e:.5,sh:(c,h)=>te(1.1-Math.abs(c)/t*1.3)*J(1,.35,h/a),fl:.02}),e.light(0,a*.4,.5,i,1.6,6)),s&&e.quad(.3*[...s].length+.2,.36,{p:[0,a-.44,.07],l:"sign",rect:ve("ig|"+s,60*[...s].length+40,72,(c,h,f)=>{c.fillStyle="#f0e3c0",c.fillRect(-3,-3,h+6,f+6),ne(c,s,h/2,f/2,54,"#1c1a1a")})})}),jm=I("sealStone",(e,{s:t=1,text:a="收",pressed:o=!1,color:s="red",pushable:n=!0}={})=>{let i=o?.3:.85;e.hit("box",0,0,.9*t,.9*t),e.at([0,0,0],t,()=>{Ur(e,.9,i,.9,{c:ie(ut(s),"#f3ecdc",.35),bev:.05}),e.quad(.78,.78,{p:[0,i+.004,.39],r:[-Math.PI/2,0,0],l:"sign",rect:ve("seal|"+a+s,130,130,(r,l)=>{r.fillStyle="#c23b2b",r.fillRect(-3,-3,l+6,l+6),r.strokeStyle="#f6ead0",r.lineWidth=7,r.strokeRect(11,11,l-22,l-22),ne(r,a,l/2,l/2+2,82,"#f6ead0");for(let c=0;c<70;c++)r.fillStyle=c%2?"rgba(194,59,43,.8)":"rgba(246,234,208,.25)",r.fillRect(c*37.7%l,c*71.3%l,3,2)}),ro:.6})})}),Im=I("ashPile",(e,{s:t=1,ember:a=!0}={})=>{let o=e.rng;e.blob(.5*t,.13*t,.42*t,{c:"#5a5552",noise:.4,seg:10,cut:-.1,l:"soil"});for(let s=0;s<26;s++){let n=s*2.4,i=Math.sqrt(s/26)*.68*t,r=o.range(.05,.12)*t,l=.14*t*Math.max(0,1-(i/(.55*t))**2)+.015,c=a&&o()<.2;e.mesh([-r,0,0,r*.4,.012,-r*.7,r,.02,r*.2,-r*.2,.01,r*.6],new Array(8).fill(0),[0,3,1,1,3,2],{p:[Math.cos(n)*i,l,Math.sin(n)*i],r:[o.range(-.7,.7),o()*6,o.range(-.7,.7)],c:c?"#ff8a3a":o.pick(["#2e2b2a","#6f6964","#a8a096","#e6d9b8"]),e:c?1.4:0})}}),Fm=I("woodcutWave",(e,{len:t=6,h:a=1.2,layers:o=2,color:s="indigo",foam:n=!0}={})=>{for(let i=0;i<o;i++){let r=-i*.55,l=a*(1+i*.35),c=Math.round(t*5),h=[],f=t/Math.max(1,Math.round(t/1.6));for(let d=0;d<=c;d++){let p=(d/c-.5)*t,u=((p+t/2+i*.8)%f/f+1)%1;h.push([p+(u>.62?(u-.62)*-.5:0),l*(.52+.48*Math.pow(Math.sin(Math.PI*Math.pow(u,1.7)),1.4))])}e.extrude([[-t/2,-.05],[t/2,-.05],...h.slice().reverse()],.05,{p:[0,0,r],c:ie(ut(s),i?"#1f3a5f":"#f3ecdc",i?.3:.12),l:"pwave",uv:.45,bev:.006,bend:(d,p)=>p/l*.35,ph:i*.4}),n&&e.extrude([...h.map(([d,p])=>[d,p-.03]),...h.slice().reverse().map(([d,p],u)=>[d,p+.075+.03*Math.sin(u*2.1)])],.07,{p:[0,0,r+.012],c:Dt.cream,l:"pplain",bev:.01,bend:(d,p)=>p/l*.35,ph:i*.4})}}),Om=I("giantBadge",(e,{h:t=3.2,name:a="周逸",title:o="派单算法 产品经理",id:s="工号 009527",tilt:n=.12,lanyard:i=!0}={})=>{let r=t*.66;e.hit("box",0,0,r,.5),e.at([0,-.12,0],[-.06,0,n],()=>{if(Ur(e,r,t,.12,{c:Dt.cream,bev:.05}),e.quad(r*.9,t*.92,{p:[0,t*.04,.066],l:"sign",rect:ve("badge|"+a+o,260,390,(l,c,h)=>{l.fillStyle="#f3ecdc",l.fillRect(-3,-3,c+6,h+6),l.fillStyle="#1f3a5f",l.fillRect(-3,-3,c+6,84),ne(l,"快到",c/2,44,52,"#e0a83a"),l.strokeStyle="#1c1a1a",l.lineWidth=6,l.strokeRect(c/2-62,104,124,140),l.fillStyle="#d9c8a4",l.fillRect(c/2-59,107,118,134),l.fillStyle="#1c1a1a",l.beginPath(),l.ellipse(c/2,162,30,36,0,0,7),l.fill(),l.beginPath(),l.moveTo(c/2-52,241),l.quadraticCurveTo(c/2,178,c/2+52,241),l.fill(),l.fillStyle="#d9c8a4",l.beginPath(),l.ellipse(c/2,170,21,25,0,0,7),l.fill(),l.strokeStyle="#1c1a1a",l.lineWidth=4;for(let f of[-1,1])l.beginPath(),l.moveTo(c/2+f*16,168),l.lineTo(c/2+f*5,168),l.stroke();l.beginPath(),l.moveTo(c/2-7,184),l.lineTo(c/2+7,184),l.stroke(),ne(l,a,c/2,278,46,"#1c1a1a"),ne(l,o,c/2,316,21,"#1c1a1a",{maxW:c*.9}),ne(l,s,c/2,346,18,"#c8402f",{maxW:c*.8});for(let f=0;f<40;f++)l.fillStyle="#1c1a1a",l.fillRect(48+f*4.1,362,1+f*7%3,20)})}),e.box(r*.28,.1,.16,{p:[0,t-.17,.01],c:Dt.ink,bev:.03}),i)for(let l of[-1,1])e.tube([[l*.1,t-.1,0],[l*.35,t+.7,-.15],[l*.9,t+.9,-.3],[l*1.5,t*.5,-.5],[l*1.3,.05,-.4]],.045,4,{c:ut("indigo"),l:"pwood",div:14})})});function $m(e={}){let{r:t=1.7,stand:a=!0,seed:o=1,speed:s=.12}=e,n=new Be(o),i=a?t+.5:0;a&&n.hit("box",0,0,t*1.6,.6),n.at([0,i,0],()=>{n.lathe([[0,-.12],[t,-.12],[t+.09,-.06],[t+.09,.1],[t-.03,.14],[t-.1,.06],[0,.06]],30,{r:[Math.PI/2,0,0],c:ut("red"),l:"pwood",uv:.6}),n.quad(t*1.8,t*1.8,{p:[0,-t*.9,.068],l:"sign",rect:Zn(!0,380),sh:()=>1});for(let d of[-1,1])n.lathe([[.3,0],[.26,.16],[.1,.27],[0,.3]],12,{p:[d*t*.62,t*.86,0],r:[0,0,-d*.6],c:ut("yellow"),l:"pwood"}),a&&n.extrude([[-.14,0],[.1,0],[.16,.9],[-.12,.9]],.16,{p:[d*t*.55,-t-.5,0],r:[0,0,d*.26],c:Dt.ink,l:"pwood"})});let r=new Z.Group;r.add(n.build("clock"));let l=(d,p,u,m)=>{let g=new Be(2);g.extrude([[-p,-.18],[p,-.18],[p*.8,d*.8],[0,d],[-p*.8,d*.8]],.035,{c:u,bev:.004});let b=g.build("hand");return b.position.set(0,i,m),b.userData.moving=!0,r.add(b),b},c=l(t*.42,.075,Dt.ink,.1),h=l(t*.62,.05,Dt.ink,.13),f=l(t*.74,.022,"#c8402f",.16);return r.name="giantClock",Object.assign(r.userData,{kit:"giantClock",colliders:n.colliders,lights:[],hands:[c,h,f],update:d=>{let p=Math.floor(r.userData.t=(r.userData.t||0)+d*s*60)/60;f.rotation.z=-p*6.283,h.rotation.z=-p*.5-1.2,c.rotation.z=-p*.05+1.1}}),r}var Wm=I("giantBubble",(e,{text:t="在吗",side:a="l",h:o=1.1,y:s=.45,badge:n=""}={})=>{let i=[...t].length,r=Math.max(1.4,i*o*.52+.5),l=a==="r"?1:-1,c=a==="r"?"#a9c77c":"#f3ecdc",h=.2,f=[],d=(p,u,m)=>{for(let g=0;g<=3;g++){let b=m+g/3*1.571;f.push([p+Math.cos(b)*h,u+Math.sin(b)*h])}};if(d(r/2-h,h,-1.571),d(r/2-h,o-h,0),d(-r/2+h,o-h,1.571),d(-r/2+h,h,3.142),e.hit("box",0,0,r,.5),e.at([0,s,0],[-.05,0,0],()=>{e.extrude(f,.16,{c,l:"pplain",bev:.03}),e.extrude(f.map(([p,u])=>[p*(1+.1/r),o/2+(u-o/2)*(1+.1/o)]),.1,{p:[0,0,-.02],c:Dt.ink,bev:.01}),e.extrude([[l*(r/2-.35),.1],[l*(r/2+.24),-.22],[l*(r/2-.05),.45]],.12,{c,l:"pplain",bev:.012}),e.quad(r-.34,o-.3,{p:[0,.15,.084],l:"sign",rect:ve("gb|"+t+a,Math.round((r-.34)*110),Math.round((o-.3)*110),(p,u,m)=>{p.fillStyle=c,p.fillRect(-3,-3,u+6,m+6),ne(p,t,u/2,m*.54,m*.78,"#1c1a1a",{maxW:u*.96})})}),n&&(e.cyl(.2,.2,.08,16,{p:[-l*r/2,o,.06],r:[Math.PI/2,0,0],c:"#c8402f"}),e.quad(.3,.2,{p:[-l*r/2,o-.1,.146],l:"sign",rect:ve("bd"+n,60,40,(p,u,m)=>{p.fillStyle="#c8402f",p.fillRect(-3,-3,u+6,m+6),ne(p,n,u/2,m/2,30,"#fff",{maxW:56})})}))}),s>.2)for(let p of[-1,1])e.extrude([[-.05,0],[.05,0],[.035,s+.1],[-.035,s+.1]],.05,{p:[p*r*.3,0,-.04],c:"#8a6a4c",l:"pwood"})});function Nm(e={}){let{w:t=5,h:a=.7,value:o=.99,text:s="加载中",y:n=.6,seed:i=1}=e,r=new Be(i);r.hit("box",0,0,t,.5),r.at([0,n,0],()=>{r.box(t+.2,a+.2,.2,{p:[0,-.1,-.04],c:Dt.ink,l:"pwood",bev:.05}),r.box(t,a,.06,{p:[0,0,.05],c:"#e6d8b4",l:"pplain",bev:.02}),r.quad([...s].length*.34+.3,.42,{p:[0,a+.2,.05],l:"sign",rect:ve("gp|"+s,[...s].length*46+40,56,(f,d,p)=>{f.fillStyle="#f0e3c0",f.fillRect(-3,-3,d+6,p+6),f.strokeStyle="#1c1a1a",f.lineWidth=4,f.strokeRect(3,3,d-6,p-6),ne(f,s,d/2,p/2,38,"#1c1a1a")})})});for(let f of[-1,1])r.extrude([[-.09,0],[.09,0],[.06,n],[-.06,n]],.12,{p:[f*t*.38,0,0],c:"#8a6a4c",l:"pwood"});let l=new Z.Group;l.add(r.build("gp"));let c=new Be(2);c.box(1,a-.14,.09,{p:[.5,0,0],c:ut("red"),l:"pwood",uv:.8,bev:.02});for(let f=0;f<9;f++)c.extrude([[0,0],[.045,0],[.09,a-.2],[.045,a-.2]],.012,{p:[f*.105+.02,.03,.047],c:ut("yellow"),bev:.001});let h=c.build("fill");return h.userData.moving=!0,h.position.set(-t/2+.07,n+.07,.1),l.add(h),l.name="giantProgress",Object.assign(l.userData,{kit:"giantProgress",colliders:r.colliders,lights:[],set:f=>{h.scale.x=Math.max(.001,(t-.14)*te(f))}}),l.userData.set(o),l}var Gm=I("paperWall",(e,{len:t=3,h:a=2,color:o="cream",kind:s="plain",text:n="",torn:i=!0}={})=>{let r=e.rng;e.hit("box",0,0,t,.3);let l=Math.round(t*5),c=Array.from({length:l+1},(f,d)=>[(d/l-.5)*t,a+(i?r.range(-.09,.09):0)]),h=[[-t/2,0],[t/2,0],...c.slice().reverse()];if(e.extrude(h,.1,{c:ut(o),l:s==="wave"?"pwave":"pwood",uv:s==="wave"?.4:.34,bev:.008}),e.extrude(h.map(([f,d])=>[f*(1+.07/t),d<.01?0:d+.045]),.05,{c:Dt.ink,bev:.004}),n){let f=[...n].length,d=Math.min(a*.6,t*.86/f);e.quad(d*f,d,{p:[0,a*.24,.056],l:"sign",rect:ve("pw|"+n+o,f*96,96,(p,u,m)=>{p.fillStyle=ut(o),p.fillRect(-3,-3,u+6,m+6),ne(p,n,u/2,m/2,80,"#1c1a1a")})})}for(let f of[-1,1])e.extrude([[0,0],[.42,0],[0,.8]],.05,{p:[f*t*.4,0,-.03],r:[0,Math.PI/2,0],c:ie(ut(o),"#1c1a1a",.2),l:"pwood"})}),Um=I("paperCloud",(e,{w:t=2.2,y:a=0,color:o="cream",swirl:s=!0}={})=>{let n=t/2.2,i=[];for(let[r,l,c,h,f]of[[.75,.28,.32,-1.5,1.2],[.25,.55,.42,.2,2.2],[-.4,.45,.36,.7,2.7],[-.85,.24,.26,1.2,4.6]])for(let d=0;d<=5;d++){let p=J(h,f,d/5);i.push([(r+Math.cos(p)*c)*n,(l+Math.sin(p)*c)*n])}e.at([0,a,0],()=>{if(e.extrude(i,.06,{c:ut(o),l:"pplain",bev:.01,bend:.25}),e.extrude(i.map(([r,l])=>[r*1.045,.35*n+(l-.35*n)*1.07]),.03,{p:[0,0,-.01],c:Dt.ink,bev:.002,bend:.25}),s)for(let[r,l,c]of[[-.35,.42,1],[.35,.5,-1],[.72,.26,1]])e.tube(Array.from({length:14},(h,f)=>{let d=f*.55*c,p=.02+f*.014;return[(r+Math.cos(d)*p)*n,(l+Math.sin(d)*p)*n,.036]}),.013*n,4,{c:ut("indigo"),bend:.25})})}),Vm=I("paperBoat",(e,{s:t=1,color:a="cream"}={})=>e.at([0,0,0],t,()=>{let o=(s,n)=>e.mesh(s,new Array(s.length/3*2).fill(0).map((i,r)=>r*.37%1),n,{c:ut(a),l:"pplain",facet:!0,ro:.95});o([-.6,.35,0,.6,.35,0,.36,0,.12,-.36,0,.12,0,.12,.24],[0,3,4,3,2,4,2,1,4]),o([-.6,.35,0,.6,.35,0,.36,0,-.12,-.36,0,-.12,0,.12,-.24],[0,4,3,3,4,2,2,4,1]),o([-.3,.12,.06,.3,.12,.06,0,.62,0,-.3,.12,-.06,.3,.12,-.06],[0,1,2,4,3,2])})),Xm=I("paperCrane",(e,{s:t=1,color:a="cream",y:o=0,hang:s=!1}={})=>e.at([0,o,0],t,()=>{let n=s?.3:.06,i=(r,l,c=1)=>e.mesh(r,new Array(r.length/3*2).fill(0).map((h,f)=>f*.37%1),l,{c:ie(ut(a),"#1c1a1a",1-c),l:"pplain",facet:!0,bend:n});s&&e.tube([[0,.2,0],[0,1.2,0]],.004,3,{c:Dt.ink,bend:.1,caps:!1}),i([0,0,-.16,0,0,.16,-.09,.12,0,.09,.12,0],[0,1,2,0,3,1]),i([0,.02,.1,.02,.36,.34,-.02,.36,.34,0,.1,.02],[0,1,3,0,3,2]),i([0,.36,.34,.012,.3,.36,0,.26,.48],[0,1,2],.8),i([0,.02,-.1,.02,.4,-.38,-.02,.4,-.38,0,.1,-.02],[0,3,1,0,2,3]);for(let r of[-1,1])i([0,.06,.13,0,.06,-.13,r*.5,.34,-.03],r>0?[0,1,2]:[1,0,2],r>0?1:.88)})),Km=I("giantPhone",(e,{h:t=3,text:a="99+",color:o="indigo"}={})=>{let s=t*.5;e.hit("box",0,0,s,.4),e.at([0,-.05,0],[-.08,0,.05],()=>{Ur(e,s,t,.16,{c:Dt.ink,bev:.08}),e.quad(s*.88,t*.88,{p:[0,t*.06,.087],l:"sign",e:.35,rect:ve("gph|"+a,170,340,(n,i,r)=>{n.fillStyle="#f0e3c0",n.fillRect(-3,-3,i+6,r+6),["在吗","急","尽快","今晚能给吗","?","收到请回复"].forEach((c,h)=>{let f=h===4,d=26+[...c].length*21,p=116+h*36;n.fillStyle=h%3===1?"#d2553f":"#fbf6ea",n.strokeStyle="#1c1a1a",n.lineWidth=3,n.beginPath(),n.rect(f?i-d-10:10,p,d,28),n.fill(),n.stroke(),ne(n,c,f?i-d/2-10:10+d/2,p+15,20,"#1c1a1a")}),n.fillStyle="#c8402f",n.beginPath(),n.arc(i/2,58,46,0,7),n.fill(),ne(n,a,i/2,60,44,"#fff",{maxW:82})})})})});var m2={};X(m2,{glowPlant:()=>o3,jellyfish:()=>t3,reef:()=>Qm,seaBed:()=>a3,seaPillar:()=>e3,seaweed:()=>Zm,shell:()=>Ym,shellP:()=>ei,shipwreck:()=>Jm});var So={ro:.42},Qm=I("reef",(e,{s:t=1,tall:a=!1,algae:o=!0,color:s="#a9bcc2",n=4}={})=>{let i=e.rng;e.hit("circle",0,0,.95*t),e.at([0,0,0],[0,i()*6,0],t,()=>{for(let r=0;r<n;r++){let l=r*2.2+i(),c=r?i.range(.45,.8):0,h=r?i.range(.35,.65):.85,f=h*(a?i.range(1.5,2.3):i.range(.7,1.05)),d=i()*40;e.grid((p,u)=>{let m=p*6.283,g=Math.PI*(1-u),b=Math.sin(g)*Math.sin(m),x=Math.cos(g),v=Math.sin(g)*Math.cos(m),w=1+.3*Kt(b*1.8+d,x*2.4,v*1.8)+.13*Kt(b*5+d,x*5,v*5);return[b*h*w,Math.max(-.12,x*f*w),v*h*w]},11,8,{p:[Math.cos(l)*c,0,Math.sin(l)*c],wrapU:!0,facet:!0,uvw:[4,2],l:"rock",...So,cf:(p,u,m,g,b)=>ie(ie("#5d7480",s,te(u/f+.35)),"#8fbf95",b>.5&&Kt(p*4,3,m*4)>0?.6:0)})}if(o)for(let r=0;r<5;r++){let l=i()*6.28;e.grid((c,h)=>[(c-.5)*.8,h*.9,0],1,3,{p:[Math.cos(l)*.9,-.03,Math.sin(l)*.9],r:[0,i()*6,0],l:"weed",rect:[0,0,1,1],cf:(c,h)=>ie("#2c6a5a","#8fd0a0",h/.9),bend:(c,h)=>h*.5,ph:i(),nfn:()=>[0,.8,.6]})}for(let r=0;r<4;r++)ei(e,{p:[i.range(-.8,.8),.02,i.range(.6,1)],s:.5,kind:r%3})})}),Zm=I("seaweed",(e,{s:t=1,n:a=6,h:o=1.7,glow:s=.35,color:n="#2d7a68",color2:i="#9fe0b4"}={})=>{let r=e.rng;e.at([0,0,0],t,()=>{for(let l=0;l<a;l++){let c=l*2.4,h=Math.sqrt(l/a)*.5,f=o*r.range(.65,1.1),d=r(),p={bend:(u,m)=>(m/o)**1.4*o*.42,fl:(u,m)=>m/o*.06,ph:d,nfn:()=>[0,.75,.65]};e.grid((u,m)=>[(u-.5)*.95,m*f,0],1,5,{p:[Math.cos(c)*h,-.03,Math.sin(c)*h],r:[0,r()*3.1,0],l:"weed",rect:[0,0,1,1],cf:(u,m)=>ie(n,i,Math.pow(m/f,1.4)),e:s*.4,...p})}})});function ei(e,{p:t=[0,0,0],s:a=1,kind:o=0,color:s}={}){let n=e.rng;e.at(t,[0,n()*6,0],a,()=>{if(o===1){let l=Array.from({length:26},(c,h)=>{let f=h*.62,d=h/25,p=.2*(1-d);return[Math.cos(f)*p,.1+d*.34,Math.sin(f)*p]});e.tube(l,c=>.13*(1-c)+.008,7,{c:s||"#e6c9a8",r:[0,0,1.2],p:[0,.08,0],cf:(c,h)=>ie("#e9cfae","#b9785a",.5+.5*Math.sin(h*60)),ro:.35});return}let i=o===2,r=l=>e.grid((c,h)=>{let f=J(-1.25,1.25,c),d=h*(.3+.025*Math.cos(c*6.283*(i?5:9))),p=.1*Math.sin(h*Math.PI*.85)*(1+.16*Math.cos(c*6.283*(i?5:9)));return[Math.sin(f)*d,p,Math.cos(f)*d]},i?24:22,6,{r:[l,0,0],c:s||(i?"#c9d6dc":"#f0b9a4"),ro:.3,cf:(c,h,f)=>ie(s||(i?"#dfe9ec":"#f7dccb"),i?"#7f9fb0":"#d8836a",te(Math.hypot(c,f)/.3)*(.4+.4*Math.sin(Math.hypot(c,f)*70)))});i?(e.at([0,.02,0],()=>{r(-.08),e.at([0,.02,0],[0,0,Math.PI],()=>r(.72)),e.blob(.075,.075,.075,{p:[0,.07,.12],c:"#fff0dc",e:.45,seg:12,rings:8,ro:.15})}),e.light(0,.2,.2,"#fff0dc",.35,3)):r(-.16)})}var Ym=I("shell",(e,t)=>ei(e,t)),Jm=I("shipwreck",(e,{len:t=7,glow:a=!0}={})=>{let o=e.rng,s=1.25;e.hit("box",-.3,0,t*.8,2.2),e.at([0,.25,0],[.16,0,.16],()=>{let n=(i,r)=>{let l=(i-.5)*t,c=Math.min(1,Math.abs(2*i-1)),h=s*Math.pow(1-Math.pow(c,2.4),.6)+.04,f=1.05+.6*Math.pow(c,2.2);return[l,J(f,-.35+.5*Math.pow(c,3),Math.pow(Math.sin(r),.75)),-Math.cos(r)*h]};for(let i=0;i<9;i++)for(let r=0;r<6;r++){if(o()<(r===3&&i>4?.85:.1))continue;let l=r/6+.004,c=(r+1)/6+o.range(-.012,.01),h=i/9*Math.PI,f=(i+.94)/9*Math.PI,d=ie("#8a8272","#a3b5a4",o());e.grid((p,u)=>n(J(l,c,p),J(h,f,u)),4,1,{c:d,l:"wood",uv:.7,uvw:[1.2,.3],...So}),e.grid((p,u)=>{let m=n(J(l,c,p),J(h,f,u));return[m[0],m[1]+.05,m[2]*.95]},4,1,{c:ie(d,"#2a3a40",.35),l:"wood"})}for(let i=0;i<8;i++){let r=.09+i*.117;e.tube(Array.from({length:9},(l,c)=>{let h=n(r,J(.02,Math.PI-.02,c/8));return[h[0],h[1]+.05+(c===0||c===8?o.range(0,.35):0),h[2]*.93]}),.06,5,{c:"#93896f",l:"wood",...So})}e.tube([[.2,-.2,0],[.5,2.2,.1],[.75,3.3,.15]],i=>.13*(1-i*.5),7,{c:"#9a8c70",l:"wood",...So}),e.tube([[.45,2.3,-1.1],[.6,2.5,1.2]],.055,6,{c:"#9a8c70",l:"wood"}),e.grid((i,r)=>[.55+.1*i,2.45-(1-r)*(1+.4*Math.sin(i*9)),J(-.95,.9,i)],7,6,{l:"net",rect:[0,0,1.4,1],c:"#8aa89a",bend:(i,r)=>(2.45-r)*.3}),a&&(e.lathe([[.1,0],[.13,.08],[.1,.2]],8,{p:[-2.6,1.55,.2],c:"#8fe6d8",e:1.6}),e.light(-2.6,1.8,.3,"#8fe6d8",1.2,5))});for(let n=0;n<6;n++)e.blob(o.range(.6,1.2),.22,o.range(.4,.7),{p:[o.range(-.45,.45)*t,0,o.sign()*o.range(.9,1.3)],c:"#a8a48c",l:"soil",noise:.25,seg:9,cut:-.2})}),e3=I("seaPillar",(e,{h:t=3.4,broken:a=!1,glow:o=.7,r:s=.42}={})=>{let n=e.rng,i=a?t*.5:t;if(e.hit("circle",0,0,s*1.6),e.box(s*3.2,.3,s*3.2,{c:"#a9b9bb",l:"rock",j:.03,bev:.06,...So}),e.lathe([[s*1.35,.28],[s*1.4,.4],[s*1.05,.55],[s,.7],[s*.94,i]],10,{c:"#8fa0a3",l:"rock",uv:.6,j:.02,...So,cf:(r,l,c)=>ie("#7f979c","#cfdcda",te(l/i+Kt(r*2,l,c*2)*.3))}),a?e.grid((r,l)=>{let c=r*6.283;return[Math.sin(c)*s*.94*l,i+(l<.5?.16:0)+.12*Kt(Math.sin(c)*2,l*3,Math.cos(c)*2),Math.cos(c)*s*.94*l]},10,2,{c:"#a9b6b4",l:"rock",facet:!0}):(e.lathe([[s*.95,0],[s*1.3,.14],[s*1.35,.26],[0,.28]],10,{p:[0,i-.02,0],c:"#b9c8c8",l:"rock"}),e.box(s*2.9,.2,s*2.9,{p:[0,i+.24,0],c:"#c9d6d4",l:"rock",j:.02,bev:.05})),o)for(let r=0;r<3;r++){let l=J(.95,i-.4,r/2.5);e.tube(Array.from({length:34},(c,h)=>{let f=-1.5+h/33*3;return[Math.sin(f)*(s*1+.012),l+.07*Math.sin(h*.95)*(h%2?1:.4),Math.cos(f)*(s+.012)]}),.013,4,{c:"#3fd0c2",e:o*1.3})}for(let r=0;r<3;r++){let l=n()*6.28;e.grid((c,h)=>[(c-.5)*.7,h*.7,0],1,3,{p:[Math.cos(l)*s*1.6,0,Math.sin(l)*s*1.6],r:[0,-l+1.57,0],l:"weed",rect:[0,0,1,1],c:"#4f9a80",bend:(c,h)=>h*.5,ph:n()})}});function t3(e={}){let{seed:t=1,s:a=1,y:o=2.2,color:s="#8fd8ff",color2:n="#f3b6ff",drift:i=.35}=e,r=new Be(t),l=r.rng;r.at([0,0,0],a,()=>{let d=p=>{let u=[];for(let m=0;m<=8;m++){let g=m/8*1.75;u.push([Math.sin(g)*.4*p,Math.cos(g)*.32*p])}return u.reverse()};r.lathe(d(1),16,{m:"glass",a:.5,c:s,e:.45,ro:.15,cf:(p,u)=>ie(n,s,te(u/.3+.3))}),r.lathe(d(.62),12,{m:"glow",c:ie(n,"#7a5ad0",.4),a:.5,e:.25});for(let p=0;p<8;p++){let u=p/8*6.283,m=l.range(.6,1.15),g=l();r.grid((b,x)=>[Math.cos(u)*.34+(b-.5)*.045*(.4+x),-.05-(1-x)*m,Math.sin(u)*.34],1,6,{m:"glow",c:ie(s,n,l()),a:.4,e:.2,bend:(b,x)=>-x*.55,fl:(b,x)=>-x*.12,ph:g})}for(let p=0;p<4;p++){let u=p*1.57+.4;r.grid((m,g)=>[Math.cos(u)*.1+(m-.5)*.14,-(1-g)*.75,Math.sin(u)*.1],2,6,{m:"glow",c:n,a:.28,e:.2,bend:(m,g)=>-g*.4,fl:(m,g)=>-g*.22,ph:p*.2})}});let c=new Z.Group,h=r.build("jelly");h.position.y=o,h.userData.moving=!0,c.add(h),c.name="jellyfish";let f=l()*6.28;return Object.assign(c.userData,{kit:"jellyfish",colliders:[],lights:[{x:0,y:o,z:0,color:s,intensity:.9*a,range:4}],update:(d,p,u)=>{$a(d,p,u);let m=Math.sin(p*1.5+f);h.position.set(Math.sin(p*.31+f)*i,o+Math.sin(p*.55+f)*.28,Math.cos(p*.27+f)*i),h.scale.set(1+m*.07,1-m*.1,1+m*.07),h.rotation.z=Math.sin(p*.4+f)*.12}}),c}var a3=I("seaBed",(e,{r:t=1.4,n:a=14}={})=>{let o=e.rng;for(let s=0;s<a;s++){let n=o()*6.28,i=Math.sqrt(o())*t,r=[Math.cos(n)*i,0,Math.sin(n)*i];if(s%4===0)ei(e,{p:r,s:o.range(.35,.7),kind:s%8===0?1:0});else{let l=o.range(.05,.14);e.blob(l,l*.55,l*.8,{p:r,r:[0,o()*6,0],c:o.pick(["#8fa0a0","#6f8086","#b9bca8","#a89a86"]),l:"rock",seg:7,rings:4,noise:.2,...So})}}}),o3=I("glowPlant",(e,{s:t=1,color:a="#7fe8dc",n:o=7}={})=>{let s=e.rng;e.at([0,0,0],t,()=>{for(let n=0;n<o;n++){let i=n*2.4,r=s.range(.35,.8),l=s(),c=Math.cos(i)*.16,h=Math.sin(i)*.16;e.tube([[c*.3,0,h*.3],[c,r*.55,h],[c*2,r,h*2]],f=>.026*(1-f*.6),5,{c:"#3f7f78",bend:(f,d)=>d*.25,ph:l,div:5}),e.blob(.055,.065,.055,{p:[c*2,r+.03,h*2],c:ie(a,"#1fa598",.4),e:1.2,seg:9,bend:r*.25,ph:l})}e.light(0,.6,.1,a,.4,3)})});var v2={};X(v2,{CAT_COLOR_IDS:()=>Ff,ENEMY_IDS:()=>xi,EXPR_IDS:()=>uf,ICON_IDS:()=>al,JIAMA_IDS:()=>gi,JIAMA_NAMES:()=>Pf,ORNAMENT_IDS:()=>jf,PORTRAIT_IDS:()=>ol,POSES:()=>sl,STAMP_IDS:()=>Df,cacheInfo:()=>db,ensure:()=>oi,foeSize:()=>nl,icon:()=>eb,jiamaArt:()=>J6,jiamaThumb:()=>lb,ornament:()=>tb,paper:()=>Y6,paperLater:()=>cb,portrait:()=>Z6,portraitLater:()=>hb,preload:()=>fb,setBusy:()=>sb,setQuality:()=>Q6});var Ss=typeof screen<"u"&&Math.min(screen.width,screen.height)<620,Rs={portrait:Ss?768:1024,paper:Ss?.7:.9,boss:Ss?.7:1,jiama:Ss?.75:1,budget:(Ss?64:220)*1e6};function Q6(e){Object.assign(Rs,e),J0.clear(),ti=0}var J0=new Map,ti=0,s3=e=>e.width*e.height*4;function n3(e,t){if(!t||J0.has(e))return t;J0.set(e,t),ti+=s3(t);for(let[a,o]of J0){if(ti<=Rs.budget||a===e)break;J0.delete(a),ti-=s3(o)}return t}function As(e){let t=J0.get(e);return t&&(J0.delete(e),J0.set(e,t)),t}var Ro=e=>e[0]+"|"+e[1]+"|"+(e[2]??"")+"|"+(e[3]?JSON.stringify(e[3]):""),ai=e=>{let t=Ro(e);return As(t)||n3(t,il[e[0]](e[1],e[2],e[3]))},Wt={portrait:(e,t="normal",a={})=>["portrait",e,t,{h:Rs.portrait,...a}],paper:(e,t="idle",a={})=>["paper",e,t,{scale:xi.includes(e)&&nl(e).boss?Rs.boss:Rs.paper,...a}],jiama:(e,t={})=>["jiama",e,"",{scale:Rs.jiama,...t}],icon:(e,t=128)=>["icon",String(e).replace(/^item:/,""),Math.round(t)],ornament:(e,t={})=>["ornament",e,"",{scale:1,...t}]},Z6=(e,t,a)=>ai(Wt.portrait(e,t,a)),Y6=(e,t,a)=>ai(Wt.paper(e,t,a)),J6=(e,t)=>ai(Wt.jiama(e,t)),eb=(e,t)=>ai(Wt.icon(e,t)),tb=(e,t)=>ai(Wt.ornament(e,t)),ab=["normal","smile","surprised","deadpan","tired","laugh","sad","angry"];function ob(e){let[t,a]=String(e).split(":"),[o,s]=t.split("@"),n=s?{variant:s}:{};return t==="icon"?[Wt.icon(a)]:t==="ornament"?[Wt.ornament(a)]:t==="icons"?al.map(i=>Wt.icon(i)):t==="jiama"?(a?[a]:gi).map(i=>Wt.jiama(i)):ol.includes(o)?(a?[a]:o==="cat"||o==="shiluozi"||o==="cormorant"||o==="monk"?["normal","closed"]:ab).map(i=>Wt.portrait(o,i,n)):xi.includes(t)?(a?[a]:sl).map(i=>Wt.paper(t,i)):gi.includes(t)?[Wt.jiama(t)]:[]}var x2;function i3(){if(typeof Worker>"u"||typeof OffscreenCanvas>"u")return x2||=Promise.resolve(null);let e=new URL("./worker.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"art/index.js").href,t=(a,o)=>new Promise(s=>{let n,i=()=>{clearTimeout(r);try{n?.terminate()}catch{}o&&URL.revokeObjectURL(a),s(null)},r=setTimeout(i,5e3);try{n=o?new Worker(a):new Worker(a,{type:"module"}),n.onerror=i,n.onmessage=()=>{clearTimeout(r),n.onmessage=null,n.onerror=null,s(n)}}catch{i()}});return x2||=t(e).then(a=>{if(a)return a;try{return t(URL.createObjectURL(new Blob([`import(${JSON.stringify(e)})`],{type:"text/javascript"})),!0)}catch{return null}})}var r3=!1,sb=e=>{r3=e},nb=0,g2=new Map;function ib(e,t){return e.onmessage||(e.onmessage=({data:a})=>{let o=g2.get(a.n);g2.delete(a.n),o&&o(a)}),new Promise(a=>{let o=++nb;g2.set(o,a),e.postMessage({n:o,job:t})})}var rb=()=>new Promise(e=>typeof requestAnimationFrame>"u"||document.hidden?setTimeout(e,0):requestAnimationFrame(()=>setTimeout(e,0))),Vr=new Map;function oi(e,t){let a=Ro(e),o=As(a);if(o)return Promise.resolve(o);if(Vr.has(a))return Vr.get(a);let s=(async()=>{let n=null;if(t===void 0&&(t=await i3()),t){let i=await ib(t,e);i.b&&(n=hf(i.b.width,i.b.height),n.getContext("2d").drawImage(i.b,0,0),i.b.close())}if(!n){do await rb();while(r3);try{n=il[e[0]](e[1],e[2],e[3])}catch(i){console.warn("[art] "+a,i)}}return n3(a,n)})().finally(()=>Vr.delete(a));return Vr.set(a,s),s}var lb=e=>{let t=Wt.jiama(e,{scale:Ss?.45:.6});return As(Ro(Wt.jiama(e)))||As(Ro(t))||oi(t)},cb=(e,t)=>{let a=Wt.paper(e,t);return As(Ro(a))||oi(a)},hb=(e,t,a)=>{let o=Wt.portrait(e,t,a);return As(Ro(o))||oi(o)};async function fb(e,t){let a=new Set,o=[].concat(e||[]).flatMap(ob).filter(i=>{let r=Ro(i);return a.has(r)||J0.has(r)?!1:(a.add(r),!0)});if(!o.length){t?.(1);return}let s=o.length>1||x2?await i3():null,n=0;for(let i of o)await oi(i,s),t?.(++n/o.length)}var db=()=>({n:J0.size,mb:Math.round(ti/1e6)});var I2={};X(I2,{ALIAS:()=>Zr,AMB:()=>wi,SFX:()=>Gt,SONGS:()=>wa,akunChart:()=>Tg,audio:()=>T3,bank:()=>De,default:()=>qg,getSong:()=>ta,makeChart:()=>E3,rawSfx:()=>Rg,renderOffline:()=>Eg,renderStems:()=>Sg,resolve:()=>ui});var _2={};X(_2,{Bank:()=>Xa,FrozenPlayer:()=>Qa,LOOK:()=>Ya,Mixer:()=>Ka,SongPlayer:()=>ea,TrackPlayer:()=>ni,bank:()=>De,irNeed:()=>Za});var Va=()=>performance.now(),Xa=class e{constructor(){this.map=new Map,this.queue=[],this.running=!1,this.ws=0,this.w=null,this.fly=null,this.seq=0,this.fast=0,this.bytes=0,this.cap=typeof matchMedia<"u"&&matchMedia("(pointer:coarse)").matches?48e6:8e7,this.stat={ms:0,n:0,sync:0}}static need(t,a){if(t.notes){let r=a[t.tid].inst;return{key:"p:"+t.key,sr:d0[r].sr,make:()=>d0[r].render(t.notes),job:["inst",r,t.notes]}}if(t.drum){let r=d0[t.drum],l=t.rr%r.vars;return{key:`d:${t.drum}:${l}`,sr:r.sr,make:()=>r.render(l),job:["inst",t.drum,l]}}let o=a[t.tid],s=d0[o.inst];if(!s)throw new Error("没有乐器 "+o.inst);let n=Math.round(t.midi/s.step)*s.step,i=s.layers>1&&t.vel>.68?1:0;return{key:`n:${o.inst}:${n}:${i}`,sr:s.sr,root:n,make:()=>s.render(n,i),job:["inst",o.inst,n,i]}}static*asGen(t){return t&&typeof t.next=="function"?yield*t:t}get(t){let a=this.map.get(t);return a&&a.data?(a.used=Va(),a.data):null}request(t,a=3){let o=this.map.get(t.key);return o?a<o.pri&&(o.pri=a):(o={...t,pri:a,data:null,used:Va()},o.done=new Promise(s=>o.resolve=s),this.map.set(t.key,o),this.queue.push(o),this.kick()),o}drop(t){this.queue=this.queue.filter(a=>a.pri!==2||t.has(a.key)?!0:(this.map.delete(a.key),a.resolve(),!1))}store(t,a){let o=Array.isArray(a)?a:[a];t.data={ch:o,sr:t.sr,root:t.root,bufs:new Map},t.gen=null;for(let s of o)this.bytes+=s.byteLength;t.resolve(),this.stat.n++}sync(t){let a=this.request(t);if(!a.data){let o=Va(),s=this.queue.indexOf(a);s>=0&&this.queue.splice(s,1),this.store(a,yi(a.gen||e.asGen(a.make()))),this.stat.sync++,this.stat.ms+=Va()-o}return a.used=Va(),a.data}kick(){this.ws||(this.ws=1,l3().then(t=>{this.w=t,this.ws=2,t&&(t.onmessage=({data:a})=>this.back(a),t.onerror=()=>{this.w=null,this.fly=null,this.kick()}),this.kick()})),this.ws===2&&this.send(),!this.running&&(this.running=!0,setTimeout(()=>this.tick(),0))}best(t){let a=null;for(let o of this.queue)t(o)&&(!a||o.pri<a.pri)&&(a=o);return a}take(t){let a=this.queue.indexOf(t);a>=0&&this.queue.splice(a,1)}send(){if(!this.w||this.fly)return;let t=this.best(a=>a.job);t&&(this.take(t),this.fly=t,this.w.postMessage({n:++this.seq,job:t.job}))}back({n:t,ch:a,err:o}){let s=this.fly;t!==this.seq||!s||(this.fly=null,s.data||(a?this.map.get(s.key)===s?this.store(s,a):s.resolve():(console.warn("[audio] 后台合成",s.key,o),s.job=null,this.queue.push(s),this.kick())),this.send())}tick(){let t=Va(),a=n=>!n.job||this.ws===2&&!this.w||this.ws===1&&this.fast>0,o=this.fast>0&&!this.w?24:this.w?3:6,s;for(;(s=this.best(a))&&Va()-t<o;){s.gen||=e.asGen(s.make());let n=s.gen.next();n.done&&(this.take(s),this.store(s,n.value))}this.stat.ms+=Va()-t,this.best(a)?setTimeout(()=>this.tick(),this.fast>0&&!this.w?0:16):this.running=!1}trim(t){if(!(this.bytes<this.cap))for(let[a,o]of[...this.map].filter(([s,n])=>n.data&&!t.has(s)&&!/^(ir|s|a):/.test(s)).sort((s,n)=>s[1].used-n[1].used)){for(let s of o.data.ch)this.bytes-=s.byteLength;if(this.map.delete(a),this.bytes<this.cap*.7)break}}buffer(t,a){let o=a.bufs.get(0);return o||(o=t.createBuffer(a.ch.length,a.ch[0].length,a.sr),a.ch.forEach((s,n)=>o.copyToChannel(s,n)),a.bufs.set(0,o),a.ch=a.ch.map((s,n)=>o.getChannelData(n))),o}};function l3(){if(typeof Worker>"u"||typeof document>"u")return Promise.resolve(null);let e=new URL("./worker.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"audio/player.js").href,t=(a,o)=>new Promise(s=>{let n,i=()=>{clearTimeout(r);try{n?.terminate()}catch{}o&&URL.revokeObjectURL(a),s(null)},r=setTimeout(i,6e3);try{n=o?new Worker(a):new Worker(a,{type:"module"}),n.onerror=i,n.onmessage=()=>{clearTimeout(r),n.onerror=n.onmessage=null,s(n)}}catch{i()}});return t(e).then(a=>{if(a)return a;try{return t(URL.createObjectURL(new Blob([`import(${JSON.stringify(e)})`],{type:"text/javascript"})),!0)}catch{return null}})}var De=new Xa,Za=(e,t)=>({key:`ir:${e}:${t}`,sr:t,make:()=>Nf(t,Gf[e]),job:["ir",e,t]}),Ka=class{constructor(t,a=t.destination){this.ctx=t;let o=(c=1)=>{let h=t.createGain();return h.gain.value=c,h};this.master=o(.84),this.lim=t.createDynamicsCompressor(),Object.assign(this.lim.threshold,{value:-4}),this.lim.knee.value=3,this.lim.ratio.value=14,this.lim.attack.value=.003,this.lim.release.value=.16;let s=t.createWaveShaper(),n=2049,i=new Float32Array(n);for(let c=0;c<n;c++){let h=c/(n-1)*2-1,f=Math.abs(h);i[c]=Math.sign(h)*(f<.86?f:.86+.1*Math.tanh((f-.86)/.1))}s.curve=i,this.master.connect(this.lim).connect(s).connect(a),this.music=o(),this.duckG=o(),this.amb=o(),this.sfx=o();let r=()=>{let c=t.createBiquadFilter();return c.type="lowpass",c.frequency.value=2e4,c.Q.value=.4,c},l=t.createBiquadFilter();l.type="highshelf",l.frequency.value=3800,l.gain.value=4.5,this.muf=[r(),r()],this.mufS=r(),this.mufG=o(),this.music.connect(this.duckG).connect(l).connect(this.muf[0]).connect(this.mufG).connect(this.master),this.amb.connect(this.muf[1]).connect(this.master),this.sfx.connect(this.mufS).connect(this.master),this.revs={}}reverb(t,a="music"){let o=t+":"+a;if(this.revs[o])return this.revs[o];let s=this.ctx.createConvolver();s.normalize=!1;let n=this.ctx.sampleRate,i=De.sync(Za(t,n)).ch,r=this.ctx.createBuffer(2,i[0].length,n);i.forEach((c,h)=>r.copyToChannel(c,h)),s.buffer=r;let l=this.ctx.createGain();return l.gain.value=t==="water"?.6:t==="valley"?.8:.9,s.connect(l).connect(this[a]),this.revs[o]=s}setMuffle(t,a=1){let o=this.ctx.currentTime,s=2e4*Math.pow(420/2e4,pt(t,0,1)),n=Math.max(.03,a),i=(r,l,c)=>{r.cancelScheduledValues(o),r.setValueAtTime(Math.max(r.value,1e-4),o),c?r.exponentialRampToValueAtTime(l,o+n):r.linearRampToValueAtTime(l,o+n)};this.muf.forEach(r=>i(r.frequency,s,!0)),i(this.mufS.frequency,2e4*Math.pow(1800/2e4,pt(t,0,1)),!0),i(this.mufG.gain,1-.12*t)}},Ya=1.6,ea=class{constructor(t,a,{layers:o=99,solo:s=null,gain:n=1,bare:i=!1}={}){this.mx=t,this.c=a,this.ctx=t.ctx;let r=this.ctx,l=a.song;this.out=r.createGain(),this.out.gain.value=0,this.level=n*vi(Vf[a.id]??0);let c=this.out;if(l.fx?.wow){let h=r.createDelay(.1);h.delayTime.value=.03;for(let[f,d]of l.fx.wow){let p=r.createOscillator(),u=r.createGain();p.frequency.value=f,u.gain.value=d,p.connect(u).connect(h.delayTime),p.start(),(this.osc||=[]).push(p)}c.connect(h),c=h}if(l.fx?.band)for(let[h,f,d]of l.fx.band){let p=r.createBiquadFilter();p.type=h,p.frequency.value=f,p.Q.value=d,c.connect(p),c=p}if(c.connect(t.music),this.tail=c,this.wet=r.createGain(),this.space=l.space||"hall",this.trk={},this.layers=o,!i)for(let[h,f]of Object.entries(l.tracks)){let d=r.createGain(),p=r.createGain();d.gain.value=vi(f.vol??0)*(f.inst&&!f.kit?d0[f.inst].trim:1),p.gain.value=this.on(f,o)&&(!s||s.includes(h))?1:0,d.connect(p);let u=p;if(f.lp){let g=r.createBiquadFilter();g.type="lowpass",g.frequency.value=f.lp,g.Q.value=.5,u.connect(g),u=g}if(f.pan){let g=r.createStereoPanner();g.pan.value=f.pan,u.connect(g),u=g}u.connect(this.out);let m=r.createGain();m.gain.value=f.send??.25,u.connect(m).connect(this.wet),this.trk[h]={in:d,l:p,T:f,solo:!s||s.includes(h)}}this.main=a.events,this.loop=a.events.filter(h=>h.b===void 0?h.t>=a.loopStart-1e-6:h.b>=a.loopBeat-1e-9),this.live=new Set}on(t,a){return(t.layer||1)<=a&&!(t.upto&&a>t.upto)}setLayers(t,a=1.5){this.layers=t;let o=this.ctx.currentTime;for(let s of Object.values(this.trk)){let n=s.l.gain;n.cancelScheduledValues(o),n.setTargetAtTime(this.on(s.T,t)&&s.solo?1:0,o,Math.max(.02,a/3))}}needs(t=1/0){let a=new Map;for(let o of this.main){if(o.t>t)break;let s=Xa.need(o,this.c.song.tracks);a.has(s.key)||a.set(s.key,s)}return a}async prepare(t=5){let a=this.needs(),o=this.needs(t);this.keys=new Set(a.keys()),De.drop(this.keys);let s=[De.request(Za(this.c.song.space||"hall",this.ctx.sampleRate),0).done];for(let[n,i]of a){let r=De.request(i,o.has(n)?0:2);o.has(n)&&s.push(r.done)}await Promise.all(s)}start(t,a=1){this.wet.connect(this.mx.reverb(this.space)),this.t0=t,this.origin=t,this.i=0,this.list=this.main,this.pass=0;let o=this.out.gain;o.setValueAtTime(a>.05?1e-4:this.level,t),a>.05&&o.linearRampToValueAtTime(this.level,t+a),this.playing=!0}pump(t,a=!1){if(this.playing)for(;;){if(this.i>=this.list.length&&(this.c.once||this.origin+this.c.length>t||(this.origin+=this.c.length-this.c.loopStart,this.list=this.loop,this.i=0,this.pass++,!this.list.length)))return;let o=this.list[this.i],s=this.origin+o.t;if(s>t)return;let n=Xa.need(o,this.c.song.tracks),i=De.get(n.key);if(!i){if(!a&&s-this.ctx.currentTime>.3){De.request(n,0);return}i=De.sync(n)}(a||s>this.ctx.currentTime-.08)&&this.play(o,Math.max(s,a?0:this.ctx.currentTime),i),this.i++}}play(t,a,o){let s=this.ctx,n=this.trk[t.tid],i=n.T,r=De.buffer(s,o),l=s.createGain(),c=s.createBufferSource();c.buffer=r,c.connect(l).connect(n.in);let h=(m,g)=>{this.live.add(m),m.onended=()=>{this.live.delete(m),g.disconnect()}};if(t.notes){c.start(a),h(c,l);return}if(t.drum){let m=d0[t.drum];l.gain.value=Math.pow(t.vel,1.5)*Math.pow(m.trim,.55)*vi(i.mix&&i.mix[t.drum]||0),c.playbackRate.value=(.985+t.rr%7*.005)*(i.tune||1),c.start(a),h(c,l);return}let f=d0[i.inst],d=Math.pow(2,(t.midi-o.root)/12),p=Math.pow(t.vel,1.55);if(f.kind==="sus"){let m=Math.min(i.att??f.att,t.d*.6),g=i.rel??f.rel;c.loop=!0,c.playbackRate.value=d,l.gain.value=0,l.gain.setValueAtTime(0,a),l.gain.linearRampToValueAtTime(p,a+m),l.gain.setTargetAtTime(0,a+Math.max(m,t.d-.05),g/3),c.start(a,t.midi*.37%(r.duration*.9)),c.stop(a+t.d+g*3),h(c,l);return}if(t.roll){c.disconnect();let m=Math.max(2,Math.round(t.d/t.roll)),g=!0;for(let b=0;b<m;b++)for(let x of t.ps||[t.midi]){let v=b/m,w=a+b*t.d/m+b%2*.006,y=s.createBufferSource(),k=s.createGain();y.buffer=r,y.playbackRate.value=Math.pow(2,(x-o.root)/12)*(1+(b%3-1)*6e-4);let M=p*(.55+.4*Math.sin(Math.PI*Math.min(1,v*1.2+.12)))*(b%2?.82:1)*(g?1.2:1);g=!1,y.start(w),k.gain.value=M,b<m-1&&(k.gain.setTargetAtTime(0,w+t.d/m*1.15,.03),y.stop(w+t.d/m*1.15+.2)),y.connect(k).connect(n.in),h(y,k)}return}let u=c.playbackRate;if(u.value=d,t.glide){let m=Math.min(.09,t.d*.4);u.setValueAtTime(d*Math.pow(2,pt(t.glide,-5,5)/12),a),u.setValueAtTime(d*Math.pow(2,pt(t.glide,-5,5)/12),a+.03),u.exponentialRampToValueAtTime(d,a+.03+m)}else if(t.vib&&t.d>.35){let g=new Float32Array(48),b=Math.min(t.d,1.8);for(let x=0;x<48;x++){let v=x/47*b;g[x]=d*Math.pow(2,.28*pt((v-.1)/.3,0,1)*Math.sin(2*Math.PI*5.4*v)*(1-v/b*.5)/12)}g[47]=d,u.setValueCurveAtTime(g,a+.005,b)}if(l.gain.value=p,c.start(a),!f.ring){let m=i.rel??f.rel,g=a+Math.max(.03,t.d);l.gain.setTargetAtTime(0,g,m/2.5),c.stop(g+m*2.6)}h(c,l)}fadeOut(t=1){let a=this.ctx.currentTime,o=this.out.gain;o.cancelScheduledValues(a),o.setValueAtTime(o.value,a),o.linearRampToValueAtTime(0,a+t);let s=this.live;this.playing=!1,setTimeout(()=>{for(let n of s)try{n.stop()}catch{}},t*1e3+60),setTimeout(()=>{try{this.out.disconnect(),this.tail.disconnect(),this.wet.disconnect(),(this.osc||[]).forEach(n=>n.stop())}catch{}},t*1e3+400)}time(t=this.ctx.currentTime){let a=t-this.t0,o=this.c.length,s=this.c.loopStart;return a<o||this.c.once?a:s+(a-s)%(o-s)}},c3,y2,ub=0,si=new Map,w2=new Set,pb=()=>c3||=l3().then(e=>(y2=e,e&&(e.onmessage=({data:t})=>{si.get(t.n)?.(t.ch),si.delete(t.n)},e.onerror=e.onmessageerror=()=>k2()),e));function k2(){try{y2?.terminate()}catch{}y2=null,c3=Promise.resolve(null),w2.clear();for(let e of si.values())e(null);si.clear()}function mb(e,t,a,o,s){return new Promise(n=>{let i=++ub,r=o.map(d=>d.slice()),l=performance.now(),c=()=>{document.hidden||performance.now()-l>9e3&&!h?(h=1,f=setTimeout(c,2500)):k2()},h=0,f=setTimeout(c,7e3);si.set(i,d=>{clearTimeout(f),n(d||null)}),e.postMessage({n:i,conv:t,ir:w2.has(t)?null:a,x:r,far:s},r.map(d=>d.buffer)),w2.add(t)})}var bb=10,gb=6,Qa=class e extends ea{constructor(t,a,o={}){super(t,a,{...o,bare:!0}),this.lay=o.layers??99,this.st=null,this.old=[],this.stat={n:0,ms:0,late:0}}static get ok(){return!e.off&&typeof OfflineAudioContext<"u"}sig(t){return Object.entries(this.c.song.tracks).filter(([,a])=>this.on(a,t)).map(([a])=>a).join()}between(t,a){let o=this.c.length,s=this.c.loopStart,n=[];for(let i of this.main)i.t>=t&&i.t<a&&(i.t<o||this.c.once)&&n.push([i.t,i]);if(!this.c.once&&a>o-.1){let i=o-s;for(let r=Math.max(1,Math.floor((t-o)/i));r*i+s-.1<a;r++)for(let l of this.loop){let c=l.t+r*i;c>=t&&c<a&&l.t<o&&n.push([c,l])}}return n.sort((i,r)=>i[0]-r[0])}async render(t,a,o,s=0,n=!1){let i=this.between(t-s,a),r=performance.now(),l=this.ctx.sampleRate,c=Za(this.space,l),h=[],f=i.map(([,q])=>De.request(Xa.need(q,this.c.song.tracks),1));await Promise.all([De.request(c,0).done,...f.map(q=>q.done)]);let d=a;i.forEach(([q,E],C)=>{let R=f[C].data||De.sync(Xa.need(E,this.c.song.tracks));h.push(R);let P=E.drum?d0[E.drum]:d0[this.c.song.tracks[E.tid].inst],L=R.ch[0].length/R.sr;d=Math.max(d,q+(E.notes||E.drum||P.ring?L/(E.midi&&R.root?Math.pow(2,(E.midi-R.root)/12):1):E.d+(this.c.song.tracks[E.tid].rel??P.rel)*3))});let p=De.sync(c).ch,u=p[0].length/l,m=Math.min(d-t+u*.8,a-t+9)+s,g=1/this.level,b=(this.space==="water"?.6:this.space==="valley"?.8:.9)*g,x=n?null:await pb(),v=new OfflineAudioContext(x?4:2,Math.ceil(m*l),l),w=x&&v.createChannelMerger(4),y=(q,E)=>{let C=v.createChannelSplitter(2),R=v.createGain();R.channelCount=2,R.channelCountMode="explicit",q.connect(R).connect(C),C.connect(w,0,E),C.connect(w,1,E+1)},k=v.createGain();x?(v.destination.channelInterpretation="discrete",y(k,0),w.connect(v.destination)):k.connect(v.destination);let M=new ea({ctx:v,music:k},{...this.c,song:{...this.c.song,fx:null}},{layers:o});if(M.out.gain.value=1,x)y(M.wet,2);else{let q=v.createConvolver();q.normalize=!1;let E=v.createBuffer(2,p[0].length,l);p.forEach((R,P)=>E.copyToChannel(R,P)),q.buffer=E;let C=v.createGain();C.gain.value=b,M.wet.connect(q).connect(C).connect(v.destination)}let T=performance.now();for(let q=0;q<i.length;q++)M.play(i[q][1],Math.max(0,i[q][0]-t+s),h[q]),performance.now()-T>4&&(await new Promise(E=>setTimeout(E)),T=performance.now());let z=await v.startRendering();if(M.live.clear(),x){let q=[0,1,2,3].map(C=>z.getChannelData(C)),E=await mb(x,c.key,p,q,b);if(!E)return k2(),this.render(t,a,o,s,!0);z=this.ctx.createBuffer(2,q[0].length,l),E.forEach((C,R)=>z.copyToChannel(C,R))}return this.stat.n++,this.stat.ms+=performance.now()-r,this.stat.k=(performance.now()-r)/1e3/(a-t),{a:t,b:a,pre:s,buf:z}}async prepare(t=5){await super.prepare(t),!(this.c.once&&!this.c.length)&&(this.head=await this.render(0,2.5,this.lay))}start(t,a=1){let o=this.out.gain;this.t0=t,o.setValueAtTime(a>.05?1e-4:this.level,t),a>.05&&o.linearRampToValueAtTime(this.level,t+a),this.playing=!0,this.st=this.stream(this.lay,this.head.b),this.put(this.st,this.head),this.head=null,this.pump()}stream(t,a){let o=this.ctx.createGain();return o.connect(this.out),{lay:t,next:a,g:o,busy:!1}}put(t,a){if(!this.playing||t.dead&&a.a>=t.until)return;let o=this.ctx.createBufferSource(),s=this.ctx.currentTime;o.buffer=a.buf,o.connect(t.g);let n=this.t0+a.a,i=a.pre;if(n<s+.01){let r=s+.01-n;if(a.a>0&&this.stat.late++,n+=r,i+=r,i>=a.buf.duration)return}o.start(n,i),this.live.add(o),o.onended=()=>{this.live.delete(o),o.disconnect(),o.buffer=null}}pump(){let t=this.st;if(!this.playing||!t||t.busy||this.c.once&&t.next>=this.c.length+1)return;let a=this.ctx.currentTime-this.t0;if(t.next>a+bb)return;t.next<a&&(t.next=a+.3);let o=t.next,s=o+(o<4?3.5:gb);t.busy=!0,t.next=s,this.render(o,s,t.lay).then(n=>{t.busy=!1,t.fail=0,this.put(t,n),this.pump()},n=>{t.busy=!1,t.fail=(t.fail||0)+1,t.next=o,t.fail>=2&&(e.off=1,this.onDead?.()),console.warn("[audio] 预录",n)})}setLayers(t,a=1.5){if(this.layers=t,!this.playing){this.sig(t)!==this.sig(this.lay)&&(this.lay=t,this.head=null);return}if(this.sig(t)===this.sig(this.lay)){this.lay=t;return}this.lay=t;let o=this.sw=(this.sw||0)+1;(async()=>{let n=Math.max(0,this.ctx.currentTime-this.t0)+.35+Math.min(1.5,(this.stat.k||.2)*9),i=this.stream(t,n+3),r=await this.render(n,n+3,t,Math.min(4,n));if(o!==this.sw||!this.playing){i.g.disconnect();return}let l=this.st,c=Math.max(this.t0+n,this.ctx.currentTime+.02,Math.min(l.full||0,this.t0+n+2.6)),h=Math.max(.05,a*.8);i.full=c+h,l.dead=!0,l.until=c+h-this.t0,l.g.gain.setValueAtTime(1,c),l.g.gain.linearRampToValueAtTime(0,c+h),setTimeout(()=>l.g.disconnect(),(c+h-this.ctx.currentTime)*1e3+200),i.g.gain.setValueAtTime(1e-4,this.ctx.currentTime),i.g.gain.setValueAtTime(1e-4,c),i.g.gain.linearRampToValueAtTime(1,c+h),this.st=i,this.put(i,r),this.pump()})().catch(n=>{this.lay=this.st.lay,console.warn("[audio] 换层",n)})}};var ni=class{constructor(t,a){this.ctx=t.ctx,this.c={id:a.id,bpm:a.bpm,song:{meter:4},meter:4,length:a.len};let o=this.ctx;this.src=o.createBufferSource(),this.src.buffer=a.buf,this.skip=a.skip,this.g=o.createGain(),this.g.gain.value=a.gain/.84*.87;let s=o.createBiquadFilter();s.type="highshelf",s.frequency.value=3800,s.gain.value=-4.5,this.src.connect(s).connect(this.g).connect(t.music)}start(t,a=0){this.t0=t-a,this.src.start(t,this.skip+a),this.playing=!0,this.src.onended=()=>{this.playing=!1,this.g.disconnect()}}time(t=this.ctx.currentTime){return t-this.t0}pump(){}setLayers(){}fadeOut(t=1){let a=this.ctx.currentTime;if(this.playing){this.g.gain.setTargetAtTime(0,a,Math.max(.01,t/3));try{this.src.stop(a+t*1.6)}catch{}}}};var D2={};X(D2,{SONGS:()=>wa,getSong:()=>ta});var z2={};X(z2,{default:()=>ii});var M2={};X(M2,{THEME:()=>qe});var qe={pick:"0h 0e 5,e 1 2 |",A:"6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h V | 3q. 2e 1q 2 | 2h. 0q |",Achords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 5 | 4^9 | 5s4",A2:"0h 0e (3)5e 6 1' | (1')6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 5e/ 3 | 6,h 0e 6,e 1 2 | 5q. 6e 5q 3 | 3q. 2e 3h V | 1'q. 6e 1'q 2'/ | 2'h 0e 5e 6 1' |",A2body:"(1)6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 5e/ 3 | 6,h 0e 6,e 1 2 | 5q. 6e 5q 3 | 3q. 2e 3h V | 1'q. 6e 1'q 2'/ | 2'h. 0q |",A2chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 37 | 6m9 | 2m9 5s4",B:"1'h. 6e 1' | 2'q. 1'e 6q 5 | 5h. 3e 5 | 6h. 5e 6 V | 1'h. 6e 1' | 2'q. 3'e/ 2'q 7 | 3'hv ~q 1'e 6 | 2'h. 0q |",Bchords:"4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5s4 37 | 6m9 | 2m9 5s4",C:"3'q. 2'e 1'q 6 | 2'q. 1'e b6q 5 | 5h. 3e 5 | 6q. 5e 3h | 3q. 2e 1q 6, | 1q 2 3 5 | 6h. 5e 3 | 2h. 0q |",Cchords:"4^7 | 4m6 | 1/3 | 6m7 | 2m9 | 5s4 5 | 4^9 | 5s4 5",Z:"5'q. 3'e 2'q 1' | 2'q. 1'e 6q 5 V | 5h. 6e 1' | 1'h. 6e 1' | 5q. 6e 1'q 2' | 2'q. 1'e 1'h | 1'w | ~h. 0q |",Zchords:"4^9 | 5s4 5 | 1/3 | 6m9 | 4^9 | 4m6 | 1add9 | 1add9"};var Xr=62,xb={id:"theme",title:"等风停",bpm:73,key:Xr,space:"hall",tracks:{gtr:{inst:"nylon",vol:-5,pan:-.18,send:.22,layer:1,voicing:"gtr"},pad:{inst:"pad",vol:-15,send:.4,layer:1},lead:{inst:"xiao",vol:-3.5,pan:.06,send:.38,layer:2},dizi:{inst:"dizi",vol:-5,pan:.08,send:.4,layer:2},pno:{inst:"piano",vol:-3,pan:.22,send:.28,layer:3,voicing:"high"},bass:{inst:"bass",vol:-7,send:.05,layer:3},str:{inst:"strings",vol:-13,send:.4,layer:4,voicing:"pad"},vc:{inst:"cello",vol:-9,pan:-.25,send:.35,layer:4,oct:-1},hum:{inst:"hum",vol:-13,pan:-.1,send:.5,layer:4},perc:{kit:1,vol:-11,pan:.12,send:.2,layer:4},fx:{kit:1,vol:-15,pan:.35,send:.5,layer:1}},sections:{I:{bars:4,dyn:.7,chords:"4^9 | 5/4 | 3m7 | 6m9 5s4",gtr:{pick:"B.321232"},pad:{hold:1,n:3},fx:{div:1,perc:{chimes:"x...|.*3"}},lead:`0w | 0w | 0w | ${qe.pick}`},A:{bars:8,dyn:.76,chords:qe.Achords,gtr:{pick:"B.321232|B.321232|B.321232|B.3212b3"},pad:{hold:1,n:3},lead:qe.A,pno:{pick:"........|....1.2.|........|....2.1.|........|........|........|..3.2.1.",dyn:.7}},A2:{bars:8,dyn:.82,chords:qe.A2chords,gtr:{pick:"B.321232"},pad:{hold:1,n:3},lead:qe.A2body,bass:{bass:"1.....5.|1.....a."},str:{hold:1,dyn:.75},vc:"1h 3 | 2w | 7,h 5, | 1w | 4h 1 | 7,h #5, | 6,w | 4h 5q 0 |",fx:{div:1,perc:{pengling:"o...|.*3"}}},B:{bars:8,dyn:.92,chords:qe.Bchords,gtr:{pick:"B.321232|B.32123b"},pad:{hold:1,n:3},dizi:qe.B,hum:qe.B,bass:{bass:"1..15.1.|1..15.a."},str:{hold:1},pno:{pick:"P.3.2.1.|..3.2.1.",dyn:.75},vc:"6,h 1 | 7,w | 5,h 7, | 1w | 6,h 1 | 1h #5, | 6,h 1 | 4h 5 |",perc:{perc:{dum:"X.....x.|X..x..x.",tap:"..o.o..o",shaker:",o,o,o,o"}},fx:{div:1,perc:{chimes:"o...|.*7"}}},C:{bars:8,dyn:.86,chords:qe.Cchords,pno:[{mel:qe.C},{pick:"B.4.3.4.",dyn:.6,range:[50,66]}],pad:{hold:1,n:3},vc:"0w | 0w | 0w | 0w | 4h 1 | 1h 7, | 1w | 1h 7,q 0 |",gtr:{pick:"........*4|B...3.2.*4",dyn:.7}},O:{bars:6,dyn:.72,chords:"4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5s4",gtr:{pick:"B.321232"},pad:{hold:1,n:3},lead:`6h. 5e 3 | 2w | 0h 3q 2e 1 | 6,w | 0w | ${qe.pick}`,fx:{div:1,perc:{chimes:"....|....|x...|.*3"}}}},form:["I","A","A2","B","C",{s:"B",dyn:.96},"O"],loopFrom:1},Ao={id:"theme_full",title:"等风停（人民路全奏）",bpm:78,key:Xr,space:"hall",tracks:{gtr:{inst:"steel",vol:-7,pan:-.25,send:.16,voicing:"gtr"},nyl:{inst:"nylon",vol:-9,pan:.3,send:.2,voicing:"gtr"},dizi:{inst:"dizi",vol:-4,pan:.05,send:.36},har:{inst:"harmonica",vol:-6,pan:-.12,send:.3},hum:{inst:"hum",vol:-10,send:.45},sx:{inst:"sanxian",vol:-7,pan:.28,send:.2},pno:{inst:"piano",vol:-9,pan:.15,send:.25,voicing:"high"},bass:{inst:"bass",vol:-5.5,send:.04},str:{inst:"strings",vol:-11,send:.4,voicing:"pad"},hi:{inst:"strings",vol:-14,send:.45,oct:1,att:.2},vc:{inst:"cello",vol:-9,pan:-.25,send:.35,oct:-1},choir:{inst:"choir",vol:-14,send:.5,voicing:"pad"},drums:{kit:1,vol:-9.5,send:.14},fx:{kit:1,vol:-15,pan:-.3,send:.45}},sections:{I:{bars:4,dyn:.7,chords:"4add9 | 5s4 | 3m7 | 6m7 5s4",gtr:{pick:"B.321232"},har:`0w | 0w | 0w | ${qe.pick}`,fx:{div:1,perc:{chimes:"o...|.*3"}}},A:{bars:8,dyn:.78,chords:qe.Achords,gtr:{pick:"B.321232|B.3212b3"},har:qe.A,bass:{bass:"1.......|1.....a."},str:{hold:1,dyn:.6},drums:{perc:{tap:"..o...o.",dum:"x......."}}},A2:{bars:8,dyn:.86,chords:qe.A2chords,gtr:{pick:"D..uD.du"},nyl:{pick:"B.321232"},dizi:qe.A2body,bass:{bass:"1..1..5.|1..1..a."},str:{hold:1,dyn:.8},vc:"1h 3 | 2w | 7,h 5, | 1w | 4h 1 | 7,h #5, | 6,w | 4h 5q 0 |",drums:{perc:{dum:"X..x..x.",tap:"..x...x.",shaker:"o,o,o,o,"},fill:{dum:"X..x.xxx",tone:"....xx.x"}}},B:{bars:8,dyn:.98,chords:qe.Bchords,gtr:{pick:"D.uUD.uU"},nyl:{pick:"B.321232"},dizi:qe.B,hum:qe.B,hi:{mel:qe.B},bass:{bass:"1..1.15.|1..1.1a."},str:{hold:1},pno:{pick:"P.321.21"},choir:{hold:1,n:3},vc:"6,h 1 | 7,w | 5,h 7, | 1w | 6,h 1 | 1h #5, | 6,h 1 | 4h 5 |",drums:{perc:{kick:"X..x..x.",snare:"..o...x.",shaker:"xoxoxoxo",dum:".......o"}},fx:{div:1,perc:{bo:"o...|.*7"}}},C:{bars:8,dyn:.74,chords:qe.Cchords,sx:"3'q. 2'e 1'qt 6 | 2'q. 1'e b6q 5 | 5ht ~q 3e 5 | 6q. 5e 3ht | 3q. 2e 1q 6, | 1q 2 3 5 | 6ht ~q 5e 3 | 2ht ~q 0 |",nyl:{pick:"B.32123."},str:{hold:1,dyn:.7},bass:{bass:"1......."},drums:{perc:{tap:"o..o..o."}},fx:{div:1,perc:{swell:"....|....|....|....|....|....|....|.x.."}}},Z:{bars:8,dyn:.88,chords:qe.Zchords,rit:.72,gtr:{pick:"B.321232|B.321232|B.321232|B.321232|B.321232|B...3.2.|D.......|........"},dizi:qe.Z,hum:qe.Z,bass:{bass:"1.....5.|1.....a.|1.....5.|1.....a.|1.......*4"},str:{hold:1},vc:"1h 6, | 1h 7, | 1h 5 | 3w | 1w | b6,w | 5,w | ~h. 0q |",pno:{pick:"P.3.2.1."},drums:{perc:{dum:"x.......|.*7",shaker:",,,,,,,,|........*7"}},fx:{div:1,perc:{pengling:"....*6|x...|...."}}}},form:["I","A","A2","B","C",{s:"B",key:2},{s:"Z",key:2}]},vb={id:"theme_credits",title:"收到（片尾）",bpm:86,key:Xr,space:"hall",tracks:{...Ao.tracks,xiao:{inst:"xiao",vol:-4,pan:.1,send:.38},hulusi:{inst:"hulusi",vol:-6,pan:.15,send:.3}},sections:{I:{bars:8,dyn:.7,chords:"1add9 | 5/7 | 6m7 | 4add9 | 1/3 | 2m7 | 4add9 | 5s4",gtr:{pick:"B.321232|B.3212b3"},har:"0w | 0w | 0w | 0w | 0e 3e 3 2 3q 5 | 6e 5 5 3 ~h | 0e 1e 2 3 5q 3 | 2h 0e 5,e 1 2 |"},A:{...Ao.sections.A,har:null,xiao:qe.A,drums:{perc:{tap:"..o...o.",dum:"x.....o.",shaker:",,,,,,,,"}}},A2:{...Ao.sections.A2,dizi:null,har:qe.A2body},B:Ao.sections.B,X:{bars:8,dyn:.84,chords:"1 | 4 | 1 | 5 | 1 | 6m7 | 2m7 5s4 | 5s4",gtr:{pick:"D.duD.du"},sx:"1'e 1's 6 5e 6 1'q 5 | 6e 6s 5 3e 5 6h | 5e 5s 3 2e 3 5q 1' | 2'e 2's 1' 6e 1' 2'h | 3'e 3's 2' 1'e 2' 3'q 1' | 6e 1's 6 5e 3 6h | 2e 3 5 6 5q 2 | 2h. 0q |",hulusi:"0w | 0h 0e 1'e 2' 1' | 0w | 0h 0e 5'e/ 3' 2' | 0w | 0h 0e 3'e 2' 1' | 0w | 0w |",bass:{bass:"1.5.1.5.|1.5.1.a."},drums:{perc:{dum:"X..x..x.",clap:"..x...x.",shaker:"xoxoxoxo"}}},C:{...Ao.sections.C,sx:null,pno:[{mel:qe.C,dyn:1.15},{pick:"B.4.3.4.",dyn:.6,range:[50,66]}],nyl:null},Z:{...Ao.sections.Z,har:"0w | 0w | 0w | 0w | 0h 0e 5e 6 1' | 1'w | 0w | 0w |"},E:{bars:6,dyn:.6,rit:.7,chords:"4^9 | 5/4 | 3m7 | 4^9 | 1add9 | 1add9",nyl:[{pick:"B...3.2.|B...3.2.|B...3.2.|B...3.2.|B.4.3.2.|1......."},{mel:"6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 5,q 6, 2 1 | 1w | ~h. 0q |"}]}},form:["I","A","A2","B","X","C",{s:"B",key:2},{s:"Z",key:2},{s:"E",key:2}]},yb={id:"letter",title:"见字如面",bpm:62,key:65,space:"wood",tracks:{pno:{inst:"piano",vol:-4,pan:-.05,send:.32,jit:.025,voicing:"keys"},box:{inst:"musicbox",vol:-11,pan:.3,send:.45,oct:1,layer:2},pad:{inst:"glass",vol:-18,send:.5},vc:{inst:"cello",vol:-12,pan:-.3,send:.4,oct:-1,layer:2}},sections:{A:{bars:8,dyn:.66,chords:"1add9 | 4^9 | 6m9 | 3m7 | 4^9 | 1/3 | 2m9 | 5s4",pad:{hold:1,n:3},pno:[{mel:"0h 5,e 1 2q | 6q. 5e 3h | 0q 3e 2 1h | 5,h. 0q | 0q 6,e 1 2q 3 | 5h. 3e 2 | 1h 6,h | 2h. 0q |"},{pick:"B...4...|B...3...",dyn:.72,range:[48,62]}]},B:{bars:8,dyn:.72,chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 4m6 | 1/3 | 5s4",pad:{hold:1,n:3},pno:[{mel:"1'h. 6e 5 | 5q. 6e 2h | 5h. 3e 5 | 6h. 0q | 0q 6e 5 3q 5 | b6q. 5e 1'h | 5h. 3e 2 | 2h. 0q |"},{pick:"B...4.3.",dyn:.7,range:[48,62]}],vc:"1w | 7,w | 5,w | 1w | 4w | 4w | 3w | 2h. 0q |",box:"0w | 0h 0e 5e 2' 1' | 0w | 0h 0e 3'e 2' 1' | 0w | 0w | 0h 0e 5e 1' 2' | 0w |"}},form:["A","B",{s:"A",with:{box:"0w | 0h 0e 3'e 2' 1' | 0w | 0h 0q 5 | 0w | 0h 0e 2'e 3' 5' | 0w | 0h 5'q 2' |"}},{s:"B",dyn:.94}]},wb={id:"rain",title:"每一场雨",bpm:69,key:Xr,space:"hall",tracks:{drop:{inst:"celesta",vol:-11,pan:.32,send:.55,oct:1,jit:.05,lead:!1},drop2:{inst:"kalimba",vol:-10,pan:-.35,send:.5,jit:.05,lead:!1},pno:{inst:"piano",vol:-5,send:.3,voicing:"keys"},pad:{inst:"pad",vol:-15,send:.4},hum:{inst:"hum",vol:-7.5,pan:-.08,send:.5},xiao:{inst:"xiao",vol:-5,pan:.12,send:.42},str:{inst:"strings",vol:-12,send:.4,voicing:"pad"},vc:{inst:"cello",vol:-9,pan:-.22,send:.35,oct:-1},bass:{inst:"bass",vol:-7,send:.05},fx:{kit:1,vol:-16,pan:.2,send:.5}},sections:{I:{bars:4,dyn:.6,chords:"1add9 | 4^9/1 | 1add9 | 4^9/1",drop:"0h. 5'q | 0e 3'e 0h 2'q | 0q 1'q 0h | 0h 0e 5e 0q |",drop2:"0w | 0h 3'e 0e 0q | 0e 5'e 0h 3'q | 0q 2'e 0e 0h |",pad:{hold:1,n:3},fx:{div:1,perc:{chimes:"....|o...|....|...."}}},R:{bars:8,dyn:.7,chords:"4^9 | 1/3 | 2m9 | 6m9 | 4^9 | 1/3 | 2m9 5s4 | 1add9",pno:[{mel:"5'q. 3'e 2'q 1' | 5h. 0q | 3'q. 2'e 1'q 6 | 3h. 0q | 2'q. 1'e 6q 5 | 3h. 5e 6 | 1'q 6 5 2 | 1h. 0q |"},{pick:"B.4.3.2.",dyn:.7,range:[50,66]}],pad:{hold:1,n:3},drop:"0w | 0h 5'e 3' 2' 1' | 0w | 0h 3'e 2' 1' 6 | 0w | 0h 5'e 3' 2' 1' | 0w | 0q 5'e 3' 2' 1' 5q |",vc:"1w | 5,w | 4w | 1w | 6,w | 5,w | 4h 2 | 1h. 0q |"},A:{bars:8,dyn:.8,chords:"4^9 | 1/3 | 2m9 | 6m9 | 4^9 | 5s4 5 | 4^9/1 | 1add9",hum:"6h. 5e 3 | 3h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 2h V | 1h. 6,e 1 | 1h. 0q |",pno:{pick:"B.432.32",range:[55,72]},str:{hold:1,dyn:.8},bass:{bass:"1......."},vc:"1w | 1w | 4h 6 | 5h 3 | 1w | 1h 7, | 6,w | 5,h. 0q |",drop:"0w | 0h. 5'e 3' | 0w | 0h. 3'e 1' | 0w | 0h. 5'e 2' | 0w | 0h 3'e 2' 1' 5 |"},Z:{bars:8,dyn:.86,chords:"4^9 | 5s4 5 | 1/3 | 6m9 | 4^9 | 4m6 | 1add9 | 1add9",xiao:"5'q. 3'e 2'q 1' | 2'q. 1'e 6q 5 V | 5h. 6e 1' | 1'h. 6e 1' | 5q. 6e 1'q 2' | 2'q. 1'e 1'h | 1'w | ~h. 0q |",hum:"5h. 3e 1 | 2h. 0q | 3h 5 | 3h. 0q | 1h. 2e 3 | 4h b6 | 5w | ~h. 0q |",pno:{pick:"P.432.32",range:[55,72]},str:{hold:1},bass:{bass:"1.....5.|1......."},vc:"1h 6, | 1h 7, | 1h 5, | 1w | 1w | b6,w | 5,w | ~h. 0q |",fx:{div:1,perc:{pengling:"....*6|x...|...."}}}},form:["I","R","A","Z",{s:"R",dyn:.9}],loopFrom:0},ii=[xb,Ao,vb,yb,wb];var q2={};X(q2,{default:()=>ri});var kb={id:"office",title:"23:47",bpm:112,key:55,space:"dead",tracks:{drone:{inst:"drone",vol:-17,send:.2,voicing:"low"},blip:{inst:"blip",vol:-12,pan:.25,send:.25,lead:!1},blip2:{inst:"blip",vol:-17,pan:-.45,send:.3,oct:1,lead:!1,layer:2},ep:{inst:"epiano",vol:-8,pan:-.1,send:.35},bass:{inst:"ebass",vol:-9,layer:2,lp:700,send:0},keys:{kit:1,vol:-15,pan:.15,send:.18,jit:.02},heart:{kit:1,vol:-9,send:0,layer:2}},sections:{A:{bars:8,dyn:.66,chords:"6m9 | 6m9 | 4^7#11 | 4^7#11 | 6m9 | 6m9 | 2m9 | 3m7",drone:{hold:1,n:2,range:[43,58]},blip:{mel:"6s 0 3' 0 6 2' 0 3 6 0 3' 0 5 2' 0 0 |",loop:1},keys:{div:4,perc:{key:"x.o,.xo..,x.oo.,|.xo.x..,o.x.,..o|x..ox.,.....x.ox|o.x,..........X."}},ep:"0w | 0h 5,e 1 2q | ~h 0h | 0w | 0w | 0h 5,e 1 2q | 1h 0h | 0w |"},B:{bars:8,dyn:.74,chords:"6m9 | 6m9 | 4^7#11 | 4^7#11 | 2m9 | 2m9 | 3m7 | 3m7",drone:{hold:1,n:2,range:[43,58]},blip:{mel:"6s 0 3' 0 6 2' 0 3 6 0 3' 0 5 2' 3' 0 |",loop:1},blip2:{mel:"0h 0s 2' 0 1' 0q | 0q 0s 3' 0 5' 0h |",loop:1},bass:{bass:"1..1..1.|1..1.1.."},keys:{div:4,perc:{key:"x.o,xxo..,x.oox,|xxo.x.o,oxx.,.xo",keyUp:"..o....o......o."}},heart:{div:2,perc:{heart:"x.....o."}},ep:"3'q. 2'e 0h | 0w | 3'q. 1'e 0h | 0w | 0h 5,e 1 2q | 0h 5,e 1 2q | 2q 5,e 1 2q 1 | 0w |"},C:{bars:8,dyn:.6,chords:"4^9 | 4^9 | 3m7 | 3m7 | 2m9 | 2m9 | 3m7 | 3m7",drone:{hold:1,n:3,range:[43,60]},ep:"0h 5,e 1 2q | ~w | 0h 5,e 1 2q | ~q 1 5,h | 0h 5,e 1 3q | 2w | 0w | 0w |",keys:{div:4,perc:{key:"x..,............|................|..x.o...........|................"}}},D:{bars:8,dyn:.84,chords:"6m9 | 6m9 | 4^7#11 | 4^7#11 | 2m9 | 2m9 | 37 | 37",drone:{hold:1,n:2,range:[43,58]},blip:{mel:"6s 3' 6 3' 5 2' 5 3 6 3' 6 3' 1' 2' 3' 6 |",loop:1},blip2:{mel:"3's 0 0 3' 0 0 3' 0 0 3' 0 0 5' 0 3' 0 |",loop:1},bass:{bass:"1.111.1.|1.1.1111"},keys:{div:4,perc:{key:"xxoxxxo.oxxoxxo.|xoxxxoxx.xxoxxxX",keyUp:"o.o.o..o..o.o.o."}},heart:{perc:{heart:"x.o.x.o."}}}},form:["A","B","C","B","D"]},_b="5e 6 1' 6 5e 3 5q | 6e 1' 6 5 3ht | 2e 3 5 3 2e 1 6,q | 5,q. 6,e 2e 3 2q | 3e 5 3 2 1e 2 3q | 6q. 5e 6e 1' 6q | 5e 3 2 1 2e 3 5 3 | 5ht ~q 0q |",Mb={id:"oldtown",title:"人民路",bpm:102,key:67,space:"alley",swing:.54,tracks:{gtr:{inst:"nylon",vol:-6.5,pan:-.28,send:.14,voicing:"gtr"},bass:{inst:"bass",vol:-7,send:.03},sx:{inst:"sanxian",vol:-3.5,pan:.16,send:.2,layer:2},dizi:{inst:"dizi",vol:-6,pan:-.06,send:.28,layer:2},yq:{inst:"yangqin",vol:-9,pan:.35,send:.25,layer:3,voicing:"high"},perc:{kit:1,vol:-9,pan:-.1,send:.14,layer:3},fx:{kit:1,vol:-15,pan:.4,send:.4,layer:3}},sections:{I:{bars:4,dyn:.7,chords:"1 | 6m7 | 4add9 | 5s4",gtr:{pick:"B.31b.31|B.31b.32"},bass:{bass:"1...5..."},sx:"0w | 0w | 0h 0e 3 5 6 | 5ht ~q 0q |",perc:{perc:{tap:"o.o.o.oo"}}},A:{bars:8,dyn:.8,chords:"1 | 6m7 | 2m7 | 5 | 1 | 4add9 | 2m7 | 5",gtr:{pick:"B.31b.31|B.31b.32"},bass:{bass:"1...5...|1...5.a."},sx:_b,perc:{perc:{dum:"x...o...",tap:"..o...oo",muyu:"....o..."}}},B:{bars:8,dyn:.84,chords:"4add9 | 1 | 4add9 | 5 | 3m7 | 6m7 | 2m7 | 5",gtr:{pick:"B.31b.31"},bass:{bass:"1...5...|1...5.a."},sx:"1'q 6e 1' 2'q 1' | 0w | 1'q 6e 1' 2'q 3' | 0w | 5'e 3' 2' 3' 5'q 3' | 0w | 2'q. 1'e 6q 1' | 0w |",dizi:"0w | 5h 0e 3 5 6 | 0w | 2'hv ~q 0q | 0w | 1'e 2' 1' 6 3'h | 0w | 5h ~q 0q |",yq:{pick:"..1.2.1.",dyn:.7},perc:{perc:{dum:"x..x..x.",tap:"..o...oo",shaker:",o,o,o,o"}}},C:{bars:8,dyn:.8,chords:"6m7 | 4add9 | 1/3 | 5 | 6m7 | 4add9 | 2m7 | 5s4",gtr:{pick:"B.3.1.2.|B.31b.32"},bass:{bass:"1.....5.|1.....a."},dizi:"3'q. 2'e 1'q (56)6 | 1'h. 6e 5 | 3q. 5e 6 5 3 2 | 2h. 0q | 3q. 5e 6q 1'/ | 2'q. 1'e 6h | 5e 3 2 1 2e 3 5 3 | 2h. 0q |",yq:{pick:"1.2.3.2.|1.2.1.3.",dyn:.66},perc:{perc:{dum:"x.....o.",tap:"....o...",shaker:",o,o,o,o"}},fx:{div:1,perc:{pengling:"o...|.*3"}}}},form:["I","A","B",{s:"A",with:{dizi:"0w | 0h 0q 5'e 3' | 0w | 0h 0e 5'e 3' 2' | 0w | 0h 0q 1'e 2' | 0w | 0e 2'e 3' 5' 2' 1' 5q |"}},"C",{s:"B",dyn:1.05},{s:"A",dyn:1.05,with:{yq:{pick:"1.2.1.3.",dyn:.7}}}],loopFrom:1},zb={id:"oldtown_night",title:"打烊以后",bpm:74,key:65,space:"alley",swing:.56,tracks:{gtr:{inst:"nylon",vol:-5.5,pan:-.22,send:.22,voicing:"gtr"},ep:{inst:"epiano",vol:-14,pan:.2,send:.35,voicing:"keys"},bass:{inst:"bass",vol:-7,send:.04,layer:2},lead:{inst:"hulusi",vol:-5,pan:.08,send:.4,layer:2},vb:{inst:"vibes",vol:-11,pan:.32,send:.45,layer:3,oct:0},perc:{kit:1,vol:-10,send:.2,layer:3}},sections:{I:{bars:4,dyn:.62,chords:"2m9 | 59s4 | 3m7 | 6m9",gtr:{pick:"B.3.2.1.|B.321..."},ep:{hold:1,n:3},vb:"0w | 0h 0e 2'e 3'q | 0w | 0h 5'q 3' |"},A:{bars:8,dyn:.7,chords:"2m9 | 59s4 | 3m7 | 6m9 | 2m9 | 59s4 5 | 4^9 | 5s4",gtr:{pick:"B.3.2.13|B.321.2."},ep:{hold:1,n:3},bass:{bass:"1....15.|1.....a."},lead:"0e 6,e 1 2 3q. 2e/ | 2h. 1e 2 | 3e 5 3 2 5q. 3e | 6,h. 0q | 0e 6e 5 3 5q. 6e/ | 2'q. 1'e 6h | 6q 5e 3 2q 1 | 2h. 0q |",perc:{perc:{brush:"..o...o.",tap:"o......."}}},B:{bars:8,dyn:.74,chords:"4^9 | 4m6 | 3m7 | 6m9 | 2m9 | 5s4 5 | 1^9 | 1^9",gtr:{pick:"B.3.2.13"},ep:{hold:1,n:3},bass:{bass:"1....15.|1.....a."},lead:"1'h. 6e 5 | 1'q. 2'e/ 1'h | 5q. 6e 5q 3 | 3h. 0q | 6q. 1'e/ 6q 5 | 5q. 3e 2h | 3wv | ~h. 0q |",vb:"0w | 0h 0e 4'e 2' 1' | 0w | 0h 0e 5'e 3' 1' | 0w | 0h 0q 5' | 0h 5'e 3' 2'q | 1'h 5h |",perc:{perc:{brush:"..o...oo",tap:"o.....,."}}},G:{bars:8,dyn:.7,chords:"2m9 | 59s4 | 3m7 | 6m9 | 2m9 | 59s4 5 | 4^9 | 5s4",bass:{bass:"1....15.|1.....a."},ep:{hold:1,n:3},gtr:[{mel:"0q 6s 1' 2' 1' 6q. 5e | 2q 3e 5 6h | 5e 3 2 3 5q 7 | 6h. 0q | 3's 2' 1' 6 1'e 6 5q. 6e | 5q. 3e 2h | 3e 5 6 1' 2'q 1' | 2'h. 0q |"},{pick:"B...3...",dyn:.7}],perc:{perc:{brush:"..o...o.",tap:"o......."}}}},form:["I","A","B","G",{s:"B",dyn:1.04}],loopFrom:1},qb={id:"shop",title:"有信慢递",bpm:116,key:65,space:"wood",tracks:{pno:{inst:"piano",vol:-3.5,pan:.05,send:.22,voicing:"keys"},clock:{kit:1,vol:-10,pan:-.4,send:.2,jit:.002},bass:{inst:"bass",vol:-9,send:.03,layer:2},vc:{inst:"cello",vol:-9,pan:-.2,send:.28,oct:-1,layer:3},kal:{inst:"kalimba",vol:-7,pan:.35,send:.3,layer:2,voicing:"high"},gtr:{inst:"nylon",vol:-7,pan:-.28,send:.18,layer:3,voicing:"gtr"}},sections:{I:{bars:4,dyn:.6,chords:"1add9 | 1add9 | 4^9/1 | 4^9/1",clock:{perc:{tick:"x.......",tock:"....x..."}},pno:{pick:"B.3.2.3."}},A:{bars:16,dyn:.7,chords:"1add9 | 3m7 | 4^9 | 5s4 | 1/3 | 6m9 | 2m9 | 5s4 | 1add9 | 3m7 | 4^9 | 5/4 | 1/3 | 6m9 | 2m9 5s4 | 1",clock:{perc:{tick:"x.......",tock:"....x..."}},pno:[{mel:"5h 3q 5 | 5q. 6e 5h | 6h 1'q 6 | 5h. 0q | 3h 5q 3 | 1h. 2e 3 | 3q. 2e 1q 6, | 2h. 0q | 5h 3q 5 | 5q. 6e 5q 7 | 1'h 6q 1' | 2'h. 0q | 1'h 5q 3 | 3q. 2e 1h | 2q 3 5 2 | 1h. 0q |"},{pick:"B...3.2.",dyn:.62,range:[50,64]}],bass:{bass:"1......."}},B:{bars:8,dyn:.74,chords:"4^9 | 4m6 | 3m7 | 6m9 | 2m9 | 37 | 6m9 | 5s4",clock:{perc:{tick:"x.......",tock:"....x..."}},vc:"0q 1'q 6 1' | 2'q. 1'e 1'h | 5h 3q 5 | 3h. 0q | 0q 1'q 6 5 | 3h #5 | 6wv | 5h. 0q |",pno:{pick:"B.3.2.3.",dyn:.8,range:[53,68]},gtr:{pick:"B.......|..3.2.1.",dyn:.7},bass:{bass:"1......."},kal:{pick:"......1.|....2...",dyn:.7}},W:{bars:8,dyn:.68,chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 | 1add9 | 1add9",clock:{perc:{tick:"x.......",tock:"....x..."}},pno:[{mel:"6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h. 0q | 5q. 3e 2q 1 | 2h. 0q | 5h. 6e 5 | 3h. 0q |"},{pick:"B...3.2.",dyn:.62,range:[50,64]}],bass:{bass:"1......."},kal:{pick:"1...2...|..3...2.",dyn:.6}}},form:["I","A","B","W",{s:"A",with:{kal:{pick:"......1.|..2.....",dyn:.6}}}],loopFrom:1},Tb={id:"erhai",title:"洱海",bpm:100,meter:3,key:67,space:"valley",tracks:{harp:{inst:"harp",vol:-6,pan:-.18,send:.28,voicing:"keys"},pad:{inst:"pad",vol:-14,send:.4},lead:{inst:"dizi",vol:-4.5,pan:.08,send:.38,layer:2},str:{inst:"strings",vol:-12,send:.4,layer:3,voicing:"pad"},hi:{inst:"strings",vol:-15,send:.45,layer:3,att:.25},bass:{inst:"bass",vol:-7,send:.04,layer:2},zh:{inst:"zheng",vol:-9,pan:.3,send:.32,layer:3},perc:{kit:1,vol:-11,send:.25,layer:3},fx:{kit:1,vol:-14,pan:.35,send:.5}},sections:{I:{bars:8,dyn:.66,chords:"1add9 | 1add9 | 4^9 | 4^9 | 1add9 | 1add9 | 4^9 | 5s4",harp:{pick:"B43212"},pad:{hold:1,n:3},fx:{div:1,perc:{chimes:"o..|.*7"}},lead:"0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0q. 5,e 1 2 |"},A:{bars:16,dyn:.76,chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 | 1add9 | 1add9 | 4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 | 1add9 | 1add9",harp:{pick:"B43212|B43123"},pad:{hold:1,n:3},bass:{bass:"1.....|1...5."},lead:"6h 5e 3 | 2q. 5,e 1 2 | 3h 2e 1 | 6,q. 6,e 1 2 | 5q. 3e 2 1 | 2h 3e 5 V | 5h. | 0q. 5,e 1 2 | 6h 1'e/ 6 | 5q. 5e 6 1' | 2'q. 1'e 6 5 | 6h 5e 6 V | 1'q. 6e 5 3 | 5q. 3e 2 1 | 3h. | ~q 0h |"},B:{bars:16,dyn:.88,chords:"4^9 | 4^9 | 5/4 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 | 4^9 | 4^9 | 5/4 | 37 | 6m9 | 6m9/5 | 4^9 | 5s4",harp:{pick:"B43212|B43123"},str:{hold:1},bass:{bass:"1.....|1...5."},lead:"3'h 2'e 1' | 6h. | 2'h 1'e 6 | 5h. V | 5q. 6e 1' 2'/ | 3'h 2'e 1' | 6q. 5e 3 5 | 2h. V | 3'h 5'e/ 3' | 1'h 6q | 2'q. 3'e 2' 1' | 3'h. | 1'q. 2'e 1' 6 | 5h 6q | 6q. 5e 3 5 | 2h. |",hi:"1'h. | ~h. | 7h. | ~h. | 5h. | 1'h. | 1'h. | 1'h. | 6'h. | 5'h. | 5'h. | #5'h. | 3'h. | 3'h. | 3'h. | 2'h. |",zh:"0h. | 0e 3e 5 6 1' 2' | 0h. | 0e 2e 5 6 1' 2' | 0h. | 0h. | 0h. | 5s 6 1' 2' 3' 5' 6' 5' 3' 2' 1' 6 | 0h. | 0e 3e 5 6 1' 3' | 0h. | 0h. | 0h. | 0h. | 0h. | 0e 5e 6 1' 2' 5' |",perc:{perc:{dum:"x.....|x...o.",shaker:"o,,o,,"}}},C:{bars:8,dyn:.66,chords:"6m9 | 4^9 | 1/3 | 5s4 | 6m9 | 4^9 | 2m9 | 5s4",harp:{pick:"B.3.1."},pad:{hold:1,n:3},zh:"3'hv 2'q | 1'q. 6e 5q | 3q. 5e 6q | 2h. | 3qv 5 6 | 1'h/ 6q | 5q. 3e 2 1 | 2q. 5,e 1 2 |"}},form:["I","A","B","C",{s:"A",dyn:1.08,with:{str:{hold:1,dyn:.7},zh:"0h. | 0e 5e 6 1' 2'q | 0h. | 0h. | 0h. | 0h. | 0e 1'e 2' 3' 5'q |"}}],loopFrom:1},Eb="5,e 1 2 3 ~q 5e 3 | 2q. 3e 2q 5, | 6,e 1 2 3 ~q 5e 6 | 5q. 3e 1h V | 5,e 1 2 3 ~q 5e 6 | 5q. 3e 2h V | 6q 6e 5 6q 1'/ | 2'h ~q 0q |",Sb={id:"ride",title:"风火轮",bpm:128,key:69,space:"room",tracks:{gtr:{inst:"steel",vol:-7.5,pan:-.3,send:.1,voicing:"gtr"},nyl:{inst:"nylon",vol:-10,pan:.32,send:.14,voicing:"gtr"},bass:{inst:"ebass",vol:-6.5,send:.02},dizi:{inst:"dizi",vol:-4.5,pan:.06,send:.26},sx:{inst:"sanxian",vol:-4.5,pan:.15,send:.16,oct:-1},har:{inst:"harmonica",vol:-7,pan:-.15,send:.22},str:{inst:"strings",vol:-14,send:.35,voicing:"pad"},drums:{kit:1,vol:-9.5,send:.08},fx:{kit:1,vol:-15,pan:.3,send:.35}},sections:{I:{bars:4,dyn:.78,chords:"1 | 5/7 | 6m7 | 4add9",gtr:{pick:"D.duU.du"},drums:{perc:{shaker:"xoxoxoxo",clap:"....|....|..x...x.|..x...xx"}},fx:{perc:{ling:"....x.x.|........*3"}}},A:{bars:8,dyn:.84,chords:"1 | 5/7 | 6m7 | 4add9 | 1 | 5/7 | 4add9 | 5s4",gtr:{pick:"D.duU.du"},nyl:{pick:"B.31.231"},bass:{bass:"1..1..5.|1..1..a."},dizi:Eb,drums:{perc:{kick:"X...x...",clap:"..x...x.",shaker:"xoxoxoxo",dum:"...o..o."},fill:{kick:"X...x...",dum:"...oxxxx"}}},B:{bars:8,dyn:.92,chords:"4add9 | 5 | 3m7 | 6m7 | 4add9 | 5 | 1 | 1/7",gtr:{pick:"D.uUd.uU"},nyl:{pick:"B.31.231"},str:{hold:1},bass:{bass:"1..1.11.|1..1.1a."},dizi:"1'q. 2'e 1'q 6 | 5q. 6e 5q 2 | 5q. 6e 5e 3 2 3 | 6,h. 0q | 1'q. 2'e 3'q 1' | 2'q. 1'e 2'q 5'/ | 3'hv ~h | ~h 0h |",har:"0w | 0w | 0w | 0q 6e 1' 2'q 3' | 0w | 0w | 0e 5'e 3' 2' 1'q 5 | 0e 5e 6 1' 2'h |",drums:{perc:{kick:"X..x..x.",snare:"..o...o.",shaker:"xoxoxoxo",tamb:"....o..."},fill:{kick:"X..x..x.",tone:"..xxx.xx",snare:"......xx"}}},C:{bars:8,dyn:.86,chords:"1 | 1 | 4add9 | 4add9 | 6m7 | 5 | 4add9 | 5s4",gtr:{pick:"D..uD.d."},bass:{bass:"1.5.1.5.|1.5.1.a."},sx:"1's 6 5 6 1'e 1' 2's 1' 6 1' 5q | 3s 5 6 5 3e 2 1s 2 3 5 3q | 6s 5 6 1' 6e 1' 2's 1' 6 5 6q | 1's 6 5 3 5e 6 1h | 3's 2' 1' 2' 3'e 3' 5's 3' 2' 1' 3'q | 2's 1' 6 1' 2'e 2' 5s 6 1' 2' 5q | 6s 1' 6 5 3e 5 6s 5 6 1' 2'q | 2'ht ~q 0q |",drums:{perc:{kick:"X...x...",clap:"..x...x.",muyu:"o.oo.oo.",shaker:"xoxoxoxo"}}},H:{bars:8,dyn:.7,chords:"4^9 | 3m7 | 2m7 | 5s4 | 4^9 | 3m7 | 2m7 | 5s4",nyl:{pick:"B.321.32"},str:{hold:1,dyn:.9},har:"6h. 5e 3 | 2q 3 5h | 5q. 3e 2q 1 | 2h. 0q | 6h. 5e 6 | 7q 5 2'h | 1'q. 6e 5q 6 | 2'h. 0q |",bass:{bass:"1......."},drums:{perc:{shaker:"o,o,o,o,",tap:"......o."},fill:{dum:"x.x.xxxx",shaker:"xxxxxxxx"}}}},form:["I","A","B","C","H",{s:"A",key:0},"B",{s:"A",key:2,with:{har:"0w | 0h 0q 5'e 3' | 0w | 0h 0e 3'e 2' 1' | 0w | 0h 0e 5'e 3' 2' | 0w | 0w |"}},{s:"B",key:2}],loopFrom:1},Rb={id:"dye",title:"一千种蓝",bpm:86,key:60,space:"wood",tracks:{zh:{inst:"zheng",vol:-1.5,pan:.14,send:.28,oct:0},gtr:{inst:"nylon",vol:-8,pan:-.26,send:.18,voicing:"gtr"},hl:{inst:"hulusi",vol:-4.5,pan:-.05,send:.34,oct:1,layer:2},bass:{inst:"bass",vol:-7,send:.03,layer:2},pad:{inst:"pad",vol:-16,send:.4},str:{inst:"strings",vol:-14,send:.4,voicing:"pad",layer:3},beat:{kit:1,vol:-7,pan:-.15,send:.22,layer:2},drip:{inst:"kalimba",vol:-10,pan:.4,send:.45,oct:1,lead:!1,layer:3}},sections:{A:{bars:8,dyn:.76,chords:"6m9 | 4^9 | 1add9 | 5s4 | 6m9 | 4^9 | 2m9 | 6m9",gtr:{pick:"B..31.2.|B..31.b."},pad:{hold:1,n:3},bass:{bass:"1..5....|1..5..a."},zh:"3'q. 2'e 1'q 6 | 1'e/ 6 5 3 5hv | 3q. 5e 6e 5 3 2 | 2hv ~q 0q | 3q. 5e 6q 1'/ | 6e 1' 6 5 3hv | 2e 3 5 3 2q 1 | 6,h. 0q |",beat:{perc:{dum:"x..o....",muyu:"....x.o.",tap:"..o....o"}},drip:{mel:"0h 0e 3'e 0q | 0w | 0q 0e 5'e 0h | 0h. 0e 6'e |",loop:1}},B:{bars:8,dyn:.82,chords:"2m9 | 5s4 | 1/3 | 6m9 | 4^9 | 3m7 | 2m9 | 5s4",gtr:{pick:"B.3.1.2.|B..31.b."},pad:{hold:1,n:3},str:{hold:1,dyn:.7},bass:{bass:"1..5....|1..5..a."},hl:"6q. 5e 6q 1'/ | 2'h. 1'e 6 | 5q. 3e 5h | 3hv ~q 0q | 6e 1' 2' 1' 6q 5 | 5q. 6e 5e 3 2q | 3e 2 1 2 6,q 1 | 2hv ~q 0q |",zh:"0w | 0h 0s 5s 6 1' 2' 3' 5' 6' | 0w | 0h 0e 3'e 2' 1' | 0w | 0w | 0w | 0q 2'e 1' 6 5 3 2 |",beat:{perc:{dum:"x..o..o.",muyu:"....x.o.",shaker:",o,o,o,o"}}},C:{bars:8,dyn:.68,chords:"4^9 | 4m6 | 1/3 | 6m9 | 2m9 | 37 | 6m9 | 5s4",gtr:{pick:"B.321.32"},pad:{hold:1,n:3},zh:"1'hv 6q 5 | 1'q. 2'e/ 1'h | 5hv 3q 5 | 6h. 0q | 6q. 1'e 6q 5 | 3h #5 | 6hv ~h | 5h. 0q |",drip:{mel:"0e 5'e 0q 0h | 0h 0e 1'e 0q | 0q 3'e 0e 0h | 0w |",loop:1}}},form:["A","B",{s:"A",with:{hl:"0w | 0h 0e 5e 3 2 | 0w | 0h 0e 1e 2 3 | 0w | 0w | 0w | 0h 3e 2 1q |"}},"C","B"]},Ab={id:"cangshan",title:"玉局峰",bpm:58,key:57,space:"valley",tracks:{glass:{inst:"glass",vol:-10,send:.4},pad:{inst:"pad",vol:-16,send:.4,layer:2},xiao:{inst:"xiao",vol:-4,pan:.05,send:.55,oct:1,layer:2},harp:{inst:"harp",vol:-6,pan:-.25,send:.45,voicing:"keys",jit:.03},cry:{inst:"crystal",vol:-11,pan:.35,send:.6,oct:1,lead:!1,jit:.05},bowl:{kit:1,vol:-9,send:.5},vc:{inst:"cello",vol:-12,pan:-.3,send:.45,layer:3,oct:0}},sections:{A:{bars:8,dyn:.7,chords:"4^9 | 4^9 | 5/4 | 5/4 | 3m7 | 3m7 | 6m9 | 6m9",glass:{hold:1,n:3},harp:{pick:"B...3.2.|....1..."},xiao:"0h 5,q 1e 2 | 6wv/ | 5h. 3e 5 | 2w | 0h 3q 2e 1 | 5,w | 0h 6,q 1e 2 | 3wv |",cry:"0w | 0h 0e 3'e 0q | 0w | 0q 0e 2'e 0q 5' | 0w | 0h 5'q 0q | 0w | 0h 0e 1'e 3'q |",bowl:{div:1,perc:{pengling:"o...|.*7"}}},B:{bars:8,dyn:.74,chords:"4^9 | 4^9 | 2m9 | 2m9 | b7^9 | b7^9 | 5s4 | 5s4",glass:{hold:1,n:3},pad:{hold:1,n:3},harp:{pick:"B...3.2.|..1.2..."},xiao:"0h 1'q 2'e 3' | 3'hv ~q 2'e 1' | 6wv | 0h 6q 5e 3 | 2'hv 1'q 2' | 6w | 0q 5 6 1' | 2'wv |",vc:"1w | ~h 3h | 4w | ~w | 2w | ~w | 1w | 5,h. 0q |",cry:"0w | 0w | 0h 0e 5'e 0q | 0w | 0q 6'q 0h | 0w | 0h 0e 5'e 2'q | 0w |"},C:{bars:8,dyn:.6,chords:"4^9 | 1/3 | 2m9 | 6m9 | 4^9 | 1/3 | 4^9 | 5s4",glass:{hold:1,n:3},harp:[{mel:"0h 5e 1' 2'q | 5'w | 0h 6e 2' 3'q | 3'w | 0h 5e 1' 2'q | 5'h 3'q 5 | 1'w | 2'w |"},{pick:"B.......",dyn:.8}],bowl:{div:1,perc:{pengling:"....|....|....|o..."}}}},form:["A","B","C"]},Cb={id:"snow",title:"睡了十一个小时",bpm:50,key:63,space:"hall",tracks:{pno:{inst:"piano",vol:-4,send:.42,jit:.04,voicing:"keys"},glass:{inst:"glass",vol:-15,send:.5},cry:{inst:"crystal",vol:-14,pan:.4,send:.6,oct:1,lead:!1,jit:.06},hum:{inst:"hum",vol:-14,pan:-.15,send:.6,layer:2}},sections:{A:{bars:10,dyn:.56,chords:"1add9 | 1add9 | 4^9 | 4^9 | 1add9 | 1add9 | 6m9 | 6m9 | 2m9 | 5s4",glass:{hold:1,n:3},pno:"[1,5,]q 0 3'h | 0w | [4,1]q 0 0e 5e 6q | 0w | [1,5,]q 0 5h | 0h 3q 2 | [6,,3,]q 0 1h | 0w | [2,6,]q 0 3q. 2e | 2w |",cry:"0w | 0h 0e 5'e 0q | 0w | 0q 3'q 0h | 0w | 0w | 0w | 0h 0e 3'e 0q | 0w | 0h 5'h |"},B:{bars:10,dyn:.6,chords:"4^9 | 3m7 | 6m9 | 6m9 | 4^9 | 4m6 | 1/3 | 1/3 | 2m9 | 5s4",glass:{hold:1,n:3},pno:"[4,1]q 0 0e 5e 1' 2' | 5'h. 0q | [6,,3,]q 0 3'h | 0w | [4,1]q 0 6q. 5e | b6h. 0q | [3,1]q 0 5h | 0w | [2,6,]q 0 0e 1e 2 3 | 2w |",hum:"0w | 0w | 0w | 0w | 1'w | ~h 2'q 1' | 5w | ~h. 0q | 0w | 0w |",cry:"0w | 0w | 0w | 0h 0e 2'e 5'q | 0w | 0w | 0w | 0h 3'q 0q | 0w | 0w |"}},form:["A","B"]},Lb={id:"shuanglang",title:"海东的月亮",bpm:88,meter:3,key:63,space:"hall",tracks:{pno:{inst:"piano",vol:-3,pan:.1,send:.3,voicing:"keys"},gtr:{inst:"nylon",vol:-8,pan:-.28,send:.22,voicing:"gtr"},bass:{inst:"bass",vol:-8,send:.04,layer:2},vc:{inst:"cello",vol:-6,pan:-.12,send:.36,oct:-1,layer:2},hum:{inst:"hum",vol:-8,pan:.05,send:.5,layer:3},str:{inst:"strings",vol:-13,send:.42,voicing:"pad",layer:3},vb:{inst:"vibes",vol:-11,pan:.36,send:.5,layer:2},glass:{inst:"glass",vol:-15,send:.5}},sections:{A:{bars:16,dyn:.72,chords:"1^9 | 1^9 | 3m7 | 3m7 | 4^9 | 4m6 | 1/3 | 6m9 | 2m9 | 57s4 | 3m7 | 6m9 | 2m9 | 4m6 | 5s4 | 5s4",pno:"0q 5 1' | 3'h 2'q | 2'q. 1'e 7q | 5h. | 6q 1' 3' | 2'h 1'q | 5h. | 0q 6 1' | 3'q. 2'e 1'q | 2'h 1'q | 5'q. 3'e 2'q | 1'h. | 6q. 1'e 2'q | b6q 1' 2' | 5h. | 0h. |",gtr:{pick:"B.3.2.|B.2.1."},bass:{bass:"1....."},glass:{hold:1,n:3},vb:"0h. | 0h. | 0h. | 0q 5'q 2' | 0h. | 0h. | 0q 3'q 5' | 0h. | 0h. | 0h. | 0h. | 0q 5'q 3' | 0h. | 0h. | 0q 2'q 5' | 0q 1' 2' |"},A2:{bars:16,dyn:.8,chords:"1^9 | 1^9 | 3m7 | 3m7 | 4^9 | 4m6 | 1/3 | 6m9 | 2m9 | 57s4 | 37 | 6m9 | 2m9 | 5s4 | 1add9 | 1add9",vc:"0q 5 1' | 3'h 2'q | 2'q. 1'e 7q | 5h. | 6q 1' 3'/ | 2'h 1'q | 5h. | 0q 6 1' | 3'q. 2'e 1'q | 2'h 1'q | 3'q. 2'e 7q | 1'h. | 6q. 1'e 2'q | 2'q. 1'e 2'q | 3'h.v | ~h 0q |",pno:{pick:"B.4.3.|..2.1.",dyn:.7},gtr:{pick:"B.3.2."},bass:{bass:"1.....|1...5."},str:{hold:1,dyn:.8}},B:{bars:16,dyn:.84,chords:"6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 5s4 | 5s4 | 6m9 | 6m9 | 4^9 | 4m6 | 1/3 | 2m9 | 5s4 | 5",hum:"3'h. | ~q 2'e 1' 6q | 5h. | ~h 6q | 1'h. | ~q 6e 5 3q | 2h. | ~h 0q | 3'h. | ~q 5'e 3' 2'q | 1'h.v | 2'h 1'q | 5h 3q | 5q. 6e 1'q | 2'h. | ~h 0q |",pno:{pick:"B43212|.43212",dyn:.62},gtr:{pick:"B.3.2."},bass:{bass:"1.....|1...5."},str:{hold:1},vc:"1h. | ~h. | 1h. | 3h. | 4h. | ~h. | 1h. | 5,h. | 1h. | 3h. | 1h. | b6,h. | 5,h. | 4h. | 1h. | 7,h 0q |"}},form:["A","A2","B"]},h3="5q. 3'e 2' 1' ~q | 6h. 0q | 6q. 1'e 3' 2' ~q | 5h. 0q | 7q. 2'e 5' 3' ~q | #1'h. 0q | 1'q. 6e 4 6 ~q | 5q b6e 5 4h |",Pb={id:"hotel",title:"满意度 98.6%",bpm:100,key:60,space:"room",swing:.5,fx:{wow:[[.21,.0016],[.063,.003]],band:[["highpass",170,.7],["lowpass",4600,.6]]},tracks:{vb:{inst:"vibes",vol:-5,pan:.12,send:.35},ep:{inst:"epiano",vol:-10,pan:-.2,send:.25,voicing:"keys"},bass:{inst:"bass",vol:-6,send:.05},perc:{kit:1,vol:-11,pan:.2,send:.15},glass:{inst:"glass",vol:-15,send:.6},hum:{inst:"hum",vol:-15,pan:-.4,send:.7,oct:1}},sections:{A:{bars:8,dyn:.7,chords:"1^9 | 6m7 | 2m9 | 59s4 | 3m7 | 67 | 2m9 | 57b9",vb:h3,ep:{pick:"C..C..C.|..C..C.."},bass:{bass:"1..51..5|1..51..a"},perc:{perc:{brush:"o,o,o,o,",tangguRim:"..,..,..|.,..,..."}}},A2:{bars:8,dyn:.64,chords:"1^9 | 6m7 | 2m9 | 59s4 | 3m7 | 67 | 2m9 | 57b9",vb:"5q. 3'e 0h | 6h. 0q | 0q. 1'e 3' 0e 0q | 5h. 0q | 7q. 0e 5' 3' ~q | 0w | 1'q. 0e 4 0e 0q | 0w |",ep:{pick:"C.....C.|..C....."},bass:{bass:"1...1..."},perc:{perc:{brush:"o,o,o,o,"}},glass:{hold:1,n:3,dyn:.6}},S:{bars:6,dyn:.6,chords:"1^7#11 | 1^7#11 | b7^7#11 | b7^7#11 | 1^7#11 | 57b9",glass:{hold:1,n:3},hum:"0w | 0h 5,e 1 2q | ~h 0h | 0w | 0h 5,e 1 2q | 0w |",vb:"0w | 0w | 0w | 0h 0e 6e 0q | 0w | 0w |",perc:{perc:{tick:",.......|....,..."}}},A3:{bars:8,dyn:.7,chords:"1^9 | 6m7 | 2m9 | 59s4 | 3m7 | 67 | 2m9 | 57b9",vb:h3,ep:{pick:"C..C..C.|..C..C.."},bass:{bass:"1..51..5"},glass:{hold:1,n:3,dyn:.7},perc:{perc:{brush:"o,o,o,o,",tangguRim:"..,..,.."}}}},form:["A","A2","S",{s:"A3",key:-1,bpm:94},{s:"S",key:-1}]},ri=[kb,Mb,zb,qb,Tb,Sb,Rb,Ab,Cb,Lb,Pb];var E2={};X(E2,{default:()=>T2});var f3="6e 1' 6 3 5 6 3 2 | 3e 5 3 1 2 3 1 6, | 6,e 1 2 3 5 3 6 5 | 3q. 5e 6h |",Bb={id:"maze_wind",title:"循环巷",bpm:96,key:60,space:"alley",tracks:{sx:{inst:"sanxian",vol:-4,pan:.35,send:.25},echo:{inst:"nylon",vol:-8,pan:-.5,send:.55,lp:2600,lead:!1},pad:{inst:"drone",vol:-15,send:.35},bass:{inst:"bass",vol:-7,send:.05},xiao:{inst:"xiao",vol:-6,pan:-.1,send:.55,oct:0,layer:2},perc:{kit:1,vol:-8,send:.3},fx:{kit:1,vol:-15,pan:.4,send:.6}},sections:{A:{bars:8,dyn:.74,chords:"6m7 | 6m7 | 6m7 | 6m7",sx:{mel:f3,loop:1},echo:{mel:`0w | ${f3} 6e 1' 6 3 5 6 3 2 | 3e 5 3 1 2 3 1 6, | 6,e 1 2 3 5 3 6 5 |`},pad:{hold:1,n:2,range:[45,60]},bass:{bass:"1.....5.|1..5...."},perc:{perc:{dum:"x..o....|x.....o.",muyu:"....o..o|..o.o..."}}},B:{bars:8,dyn:.8,chords:"6m7 | 6m7 | 4^9 | 4^9 | 2m7 | 2m7 | 3m7 | 3m7",sx:"3'e 1' 6 1' 3'e 2' 1'q | 6e 5 3 5 6q 3 | 1'e 6 5 6 1'e 6 5q | 3e 2 1 2 3q 1 | 2e 3 5 6 1' 6 5 3 | 2e 1 6, 1 2q 6, | 3e 5 6 5 3 2 3 5 | 7ht ~h |",echo:"0w | 3'e 1' 6 1' 3'e 2' 1'q | 0w | 1'e 6 5 6 1'e 6 5q | 0w | 2e 3 5 6 1' 6 5 3 | 0w | 3e 5 6 5 3 2 3 5 |",pad:{hold:1,n:2,range:[45,60]},bass:{bass:"1..1..5.|1..1..a."},xiao:"0w | 0h 0q 3e/ 6 | 3'hv ~h | 0w | 0h 0q 5e 6 | 1'hv/ ~h | 0w | 0h 3'e 2' 7 5 |",perc:{perc:{dum:"x..o..x.",muyu:"....o..o",shaker:",o,o,o,o"}},fx:{div:1,perc:{swell:"....|....|....|x..."}}},C:{bars:8,dyn:.66,chords:"4^9 | 4^9 | 6m9 | 6m9 | 4^9 | 4^9 | 3m7 | 3m7",pad:{hold:1,n:2,range:[45,60]},xiao:"0h 5e 1' 2'q | 3'wv | 0h 0q 1'e 6 | 3h. 0q | 0h 5e 1' 2'q | 6'w/ | 5'q. 3'e 2'h | 7w |",echo:{pick:"B...3.2.|..1...2.",dyn:.9},bass:{bass:"1......."},perc:{perc:{dum:"x.......|....o...",tap:"......o."}},fx:{div:1,perc:{chimes:"o...|.*3"}}}},form:["A","B","C",{s:"A",key:0,dyn:1.05,with:{xiao:"0w | 0w | 0h 0e 6e 1' 2' | 3'h. 0q | 0w | 0w | 0h 0e 3'e 2' 1' | 6h. 0q |"}},"B"]},Db={id:"maze_dye",title:"染布阵",bpm:108,meter:5,key:58,space:"wood",tracks:{kal:{inst:"kalimba",vol:-6,pan:.3,send:.35,oct:1,lead:!1},zh:{inst:"zheng",vol:-3,pan:-.15,send:.32,oct:1},hl:{inst:"hulusi",vol:-5.5,pan:.08,send:.38,oct:1},bass:{inst:"bass",vol:-7,send:.05},pad:{inst:"pad",vol:-14,send:.4},perc:{kit:1,vol:-7,send:.25,pan:-.2},vb:{inst:"vibes",vol:-10,pan:-.4,send:.45,oct:1,lead:!1}},sections:{A:{bars:8,dyn:.72,chords:"6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 3m7 | 3m7",kal:{mel:"6e 0 3 6 0 5 0 3 5 0 | 6e 0 3 5 0 6 0 3 2 0 |",loop:1},bass:{bass:"1.....5...|1.....1.5."},pad:{hold:1,n:3},perc:{perc:{dum:"x.....o...",muyu:"...o....o."}}},B:{bars:8,dyn:.78,chords:"6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 3m7 | 3m7",kal:{mel:"6e 0 3 6 0 5 0 3 5 0 | 6e 0 3 5 0 6 0 3 2 0 |",loop:1},bass:{bass:"1.....5...|1.....1.5."},pad:{hold:1,n:3},perc:{perc:{dum:"x.....o...",muyu:"...o....o.",shaker:"o,,o,,o,o,"}},zh:"3h. 2q 1 | 6,hv ~q 0h | 3q. 5e 6q 5 3 | 5hv ~q 0h | 6h. 5q 3 | 2hv ~q 0h | 5q. 3e 2q 3 5 | 7hv ~q 0h |"},C:{bars:8,dyn:.84,chords:"4^9 | 5s4 | 3m7 | 6m9 | 4^9 | 5s4 | 37 | 37",kal:"1'e 0 5 1' 0 6 0 5 6 0 | 1'e 0 5 1' 0 6 0 5 6 0 | 7e 0 5 7 0 2' 0 5 7 0 | 1'e 0 5 1' 0 6 0 5 6 0 | 1'e 0 5 1' 0 6 0 5 6 0 | 1'e 0 5 1' 0 6 0 5 6 0 | 7e 0 6 7 0 2' 0 3 7 0 | 7e 0 3 7 0 2' 0 3 7 0 |",bass:{bass:"1..1..5...|1..1..1.a."},pad:{hold:1,n:3},vb:"0h. 0e 5'e 3'q | 0w 0q | 0h. 0e 2'e 5'q | 0w 0q | 0h. 0e 3'e 6'q | 0w 0q | 0h. 0e 7e 3'q | 0w 0q |",hl:"1'h. 6q 1' | 2'h. 1'q 6 | 5h. 3q 5 | 6hv ~q 0h | 1'h. 2'q 1' | 2'h. 1'q 2'/ | 3'hv ~q 2'q 7 | #5hv ~q 0h |",zh:"0w 0q | 0h 5s 6 1' 2' 5'q 2' | 0w 0q | 0h 3s 5 6 1' 3'q 1' | 0w 0q | 0w 0q | 0w 0q | 0h 7e 2' 3'q 7 |",perc:{perc:{dum:"x..o..x...",muyu:"...o....oo",shaker:"o,,o,,o,o,"}}},D:{bars:4,dyn:.62,chords:"6m9 | 6m9 | 4^9 | 3m7",pad:{hold:1,n:3},zh:"6qv ~h 0h | 0w 0q | 5qv ~h 0h | 0w 0q |",kal:"0w 0q | 0q 3e 0 0q 6e 0 0q | 0w 0q | 0q 5e 0 0q 7e 0 0q |"}},form:["A","B","C","D","B",{s:"C",dyn:1.05}]},Hb={id:"maze_fog",title:"云雾径",bpm:56,key:62,space:"valley",tracks:{glass:{inst:"glass",vol:-10,send:.45},choir:{inst:"choir",vol:-17,send:.6,voicing:"pad"},cry:{inst:"crystal",vol:-9,pan:.35,send:.6,oct:1,jit:.05,lead:!1},pno:{inst:"piano",vol:-5,pan:-.2,send:.5,jit:.03},xiao:{inst:"xiao",vol:-7,pan:.1,send:.65,layer:2},sub:{inst:"drone",vol:-15,send:.3},fx:{kit:1,vol:-8,send:.6}},sections:{A:{bars:8,dyn:.68,chords:"1^7#11 | 1^7#11 | b7^7#11 | b7^7#11 | b6^7#11 | b6^7#11 | b7^7#11 | b7^7#11",glass:{hold:1,n:3},sub:{hold:1,n:1,range:[40,52]},cry:"0q 5'q 0h | 0w | 0h 0e 6'e 0q | 0w | 0q 5'q 0h | 0h 0q b3'q | 0w | 0q 2'q 0h |",pno:"1,q 0 5h | 0w | b7,q 0 4h | 0h 2h | b6,q 0 b3h | 0w | b7,q 0 2h | 0w |",fx:{perc:{heart:"o.,.....|........"}}},B:{bars:8,dyn:.7,chords:"1^7#11 | 1^7#11 | b3^7 | b3^7 | b6^7#11 | b6^7#11 | 5s4 | 5s4",glass:{hold:1,n:3},choir:{hold:1,n:3},sub:{hold:1,n:1,range:[40,52]},xiao:"0h 5,q 1e 2 | 5wv/ | 0h 5q b7e 1' | 2'wv | 0h 1'q b7e 5 | b3w | 0h 1q 2 | 5w |",cry:"0w | 0h 0e 2'e 0q | 0w | 0h 0q 5' | 0w | 0h 0e 5'e 0q | 0w | 0q 2'q 1'h |",fx:{div:1,perc:{chimes:"....|....|....|....|o...|.*3"}}}},form:["A","B",{s:"A",dyn:.95}]},jb={id:"maze_hotel",title:"静音楼",bpm:92,key:58,space:"dead",tracks:{piz:{inst:"nylon",vol:-4,pan:-.15,send:.35,gate:.3,rel:.06,lp:2200},bass:{inst:"bass",vol:-6,send:.15},vb:{inst:"vibes",vol:-11,pan:.35,send:.6,oct:1,lead:!1},tick:{kit:1,vol:-10,pan:.3,send:.3,jit:.002},glass:{inst:"glass",vol:-16,send:.6},hum:{inst:"hum",vol:-14,pan:-.45,send:.8,layer:2,oct:1},fx:{kit:1,vol:-10,send:.5}},sections:{A:{bars:8,dyn:.7,chords:"6m7 | 6m7 | 4^7 | 37 | 6m7 | 6m7 | 2h7 | 37",piz:"6,e 0 3 0 0 1 0q | 0q 6,e 0 3 0 1 0 | 4,e 0 1 0 0 3 0q | 0q 3,e 0 #5, 0 7, 0 | 6,e 0 3 0 0 1 0q | 0q 6,e 0 3 0 5 0 | 2e 0 4 0 0 b6 0q | 0q 7,e 0 3 0 #5 0 |",bass:{bass:"1...0...|....5.0."},tick:{perc:{tick:"x.......",tock:"....x..."}},vb:"0w | 0w | 0h 0e 3'e 0q | 0w | 0w | 0h 0e 1'e 0q | 0w | 0w |"},B:{bars:8,dyn:.74,chords:"4^7 | 4^7 | 6m7 | 6m7 | 2h7 | 2h7 | 37 | 37",glass:{hold:1,n:3},piz:"4,e 0 1 0 0 1 3 0 | 0w | 6,e 0 3 0 0 3 5 0 | 0w | 2e 0 4 0 0 4 b6 0 | 0w | 3e 0 #5 0 0 7 #5 0 | 3e 0 2 0 7, 0 #5, 0 |",bass:{bass:"1...0...|......5."},tick:{perc:{tick:"x.......",tock:"....x...",tangguRim:"........|......,."}},hum:"0w | 0h 5,e 1 3q | 0w | 0h 6,e 1 3q | 0w | 0h 1e 2 4q | 3w | 0w |",fx:{perc:{heart:"o.,.....|........"}}},N:{bars:2,dyn:.6,chords:"6m7 | 6m7",tick:{perc:{tick:"x.......",tock:"....x..."}}}},form:["A","B","N",{s:"A",key:1},{s:"B",key:1},"N"]},T2=[Bb,Db,Hb,jb];var R2={};X(R2,{default:()=>S2});var Ib="6e 6s 5 6e 1' 6e 5 3q | 3e 5s 3 2e 1 6,h | 1e 1s 2 3e 5 6e 5 6q | 5e 6s 5 3e 2 5h | 6e 6s 5 6e 1' 3'e 2' 1'q | 5e 3 5 6 5q 3 | 2e 2s 3 5e 3 2e 1 2q | 3q. 3e #5q 7 |",Fb={id:"battle",title:"再顶一下，还是歇",bpm:138,key:65,space:"room",tracks:{sx:{inst:"sanxian",vol:-3,pan:.12,send:.16},dizi:{inst:"dizi",vol:-4.5,pan:-.05,send:.28},gtr:{inst:"steel",vol:-8.5,pan:-.35,send:.1,voicing:"gtr"},yq:{inst:"yangqin",vol:-9,pan:.4,send:.2,voicing:"high"},bass:{inst:"ebass",vol:-5,send:.02},str:{inst:"strings",vol:-13,send:.3,voicing:"pad",att:.12},drums:{kit:1,vol:-7.5,send:.12,mix:{tanggu:1,shaker:-4}},fx:{kit:1,vol:-14,send:.3}},sections:{I:{bars:4,dyn:.86,chords:"6m | 6m | 4 | 5",sx:"6,s 6, 6, 6, 1e 6, 3 2 1 6, | 6,s 6, 6, 6, 1e 2 3 5 3q | 6,s 6, 6, 6, 1e 6, 3 2 1 6, | 5,s 5, 5, 5, 6,e 1 2 3 5q |",drums:{div:4,perc:{tanggu:"X.....x...x.....|X.....x...x.x.xx",shaker:"o,o,o,o,o,o,o,o,"}},bass:{bass:"1.......|........|1.......|1...1.1."},fx:{div:1,perc:{bo:"x...|.*3"}}},A:{bars:8,dyn:.88,chords:"6m | 6m7 | 4add9 | 5 | 6m | 1/3 | 2m7 | 37",sx:Ib,bass:{bass:"1.11.1.5|1.11.1a."},gtr:{pick:"x.xUx.xU"},drums:{div:4,perc:{kick:"X.....x.x.......|X.....x.x...x...",snare:"....x.......x...|....x..o....x..o",shaker:"x,o,x,o,x,o,x,o,",dum:"..........o...o."},fill:{kick:"X.....x.x.......",snare:"....x.....xxxxxx",dum:"........x.x....."}}},B:{bars:8,dyn:.94,chords:"4add9 | 5 | 6m9 | 6m9 | 4add9 | 5 | 1/3 | 37",dizi:"1'q. 2'e 3'h | 2'q. 1'e 2'q 5 | 3'hv ~q 2'e 1' | 6h. 3e 5 | 6q. 1'e 2'q 1' | 2'q. 3'e 2'q 5'/ | 5'q. 3'e 5'h | #5'hv 3'h |",str:{hold:1},gtr:{pick:"D.uUD.uU"},yq:{pick:"12321232",dyn:.8},bass:{bass:"1..1.15.|1..1.1a."},drums:{div:4,perc:{kick:"X.....x...x.....",snare:"....x.......x...",shaker:"x,o,x,o,x,o,x,o,",tamb:"....o.......o...",tanggu:"x...............|................"},fill:{kick:"X...X...X.X.X.X.",snare:"....x...x.x.xxxx"}}},C:{bars:8,dyn:.78,chords:"6m9 | 6m9 | 27 | 27 | 4^9 | 4^9 | 5s4 | 37",bass:{bass:"1..5..8.|5.3.1.5."},gtr:{pick:"B..2.1.2",dyn:.9},sx:"0w | 0h 0e 3e 6 1' | 2'ht ~q 0q | 0h 0e 6e 5 3 | 5ht ~q 0q | 0h 0e 1'e 2' 3' | 2'e 1' 6 5 2q 5 | 3q #5 7 3' |",drums:{div:4,perc:{kick:"x.......x.o.....",muyu:"..o.o..o..o.o...",muyuHi:"......o.......o.",tap:"....o.......o..."}}},D:{bars:8,dyn:.86,chords:"6m | 6m | 6m | 6m | 4 | 4 | 5 | 37",drums:{div:4,perc:{tanggu:"X..x..x.X..x..x.|X..x..x.x.xxx...",tangguRim:"..o..o....o..o..",kick:"X.......X......."},fill:{tanggu:"X.X.X.XXX.XXXXXX"}},dizi:"0h 3e 6 1'q | 3'hv ~h | 0h 0e 3'e 2' 1' | 6h. 0q | 0h 6e 1' 2'q | 3'hv ~q 6'q | 5'q. 3'e 2'q 5' | 3'hv ~h |",bass:{bass:"1.......|........|1.......|........|1.......|1...1...|1...1...|1.1.1111"},fx:{div:1,perc:{gong:"o...|.*7",swell:"....*6|x...|...."}}},E:{bars:8,dyn:.96,chords:"4add9 | 5 | 3m7 | 6m | 2m7 | 4add9 | 37s4 | 37",sx:"6s 1' 6 5 6e 1' 2's 1' 6 5 6q | 5s 6 5 3 2e 5 2's 1' 6 1' 2'q | 5's 3' 2' 1' 7e 2' 5's 3' 2' 3' 5'q | 3's 2' 1' 6 1'e 6 3's 5' 3' 2' 1'q | 2's 1' 6 5 4e 6 1's 6 5 3 5q | 6s 5 3 5 6e 1' 2's 3' 2' 1' 6q | 3'e 3' 2' 7 6 7 2'q | 3'ht #5'ht |",str:{hold:1},gtr:{pick:"D.uUD.uU"},bass:{bass:"1.11.115|1.11.1a."},drums:{div:4,perc:{kick:"X.....x.x.x.....",snare:"....x..o....x...",shaker:"x,o,x,o,x,o,x,o,",tanggu:"..............x."},fill:{kick:"X...X...X...X...",snare:"x.x.x.x.xxxxxxxx"}}}},form:["I","A","B","C","A","E","D","B","C"],loopFrom:1},Ob={id:"battle_boss",title:"催",bpm:148,key:63,space:"hall",tracks:{ost:{inst:"cello",vol:-3,pan:-.25,send:.18,oct:-1,lead:!1},low:{inst:"strings",vol:-10,send:.25,voicing:"low",att:.05,rel:.2},sx:{inst:"sanxian",vol:-3.5,pan:.18,send:.2},zh:{inst:"zheng",vol:-5,pan:.35,send:.25},dizi:{inst:"dizi",vol:-4,send:.32},choir:{inst:"choir",vol:-11,send:.45,voicing:"pad",att:.2},bass:{inst:"ebass",vol:-4.5,send:.02},drums:{kit:1,vol:-7,send:.16,mix:{shaker:-5}},fx:{kit:1,vol:-12,send:.4}},sections:{I:{bars:4,dyn:.88,chords:"6m | 6m | 6m | 37",bass:{bass:"1..1..1."},drums:{perc:{tanggu:"X..x..x.|X..x..x.|X..x..x.|X.xxxxxx"}},fx:{div:1,perc:{gong:"x...|.*3",swell:"....|....|.x..|...."}},zh:"0w | 0h 3's 2' 1' 7 6 5 3 2 | 0w | 0w |"},A:{bars:8,dyn:.9,chords:"6m | 6m | 4 | 37 | 6m | 6m | 2m | 37",ost:"6,e* 6,* 1* 6,* 6,* 2* 6,* 1* | 6,e* 6,* 3* 6,* 6,* 2* 6,* 1* | 4,e* 4,* 1* 4,* 4,* 3* 4,* 1* | 3,e* 3,* 7,* 3,* 3,* #5,* 3,* 7,* | 6,e* 6,* 1* 6,* 6,* 2* 6,* 1* | 6,e* 6,* 3* 6,* 6,* 5* 6,* 3* | 2,e* 2,* 6,* 2,* 2,* 4,* 2,* 6,* | 3,e* 3,* 7,* 3,* 3,* #5,* 3,* 7,* |",bass:{bass:"1..1..1.|1..1..1a"},sx:"6q. 6e 1' 6 5q | 3'q. 2'e 1'h | 6q. 5e 3 5 6q | 7ht #5ht | 6q. 6e 1' 6 5q | 3'q. 5'e 3'h | 4'q. 3'e 2' 1' 6q | 7ht 3'ht |",drums:{perc:{kick:"X..x..x.",snare:"...x..x.|...x..xx",shaker:"xoxoxoxo",tanggu:"x......."},fill:{kick:"X..x..x.",tanggu:"x..x..xx",snare:"r..r..rr"}}},B:{bars:8,dyn:.98,chords:"4 | 5 | 6m | 6m/5 | 4 | 5 | 37s4 | 37",low:{hold:1,n:3},choir:{hold:1,n:3},dizi:"3e* 6* 1'* 3'* ~h | 2'q. 5e 2'q 5'/ | 3'hv ~q 1'e 3' | 3'h. 0q | 3e* 6* 1'* 6'*/ ~h | 5'q. 3'e 2'q 5' | 6'h/ 3' | #5'hv ~h |",zh:{pick:"1232.232",range:[66,84],dyn:.8},bass:{bass:"11.11.1.|11.11.a."},drums:{perc:{kick:"X..x..x.",snare:"....x...",tamb:"o.o.o.o.",tanggu:"x.....x."},fill:{tanggu:"x.x.xxxx",snare:"....xxrr"}},fx:{div:1,perc:{bo:"x...|.*3"}}},C:{bars:8,dyn:.76,chords:"6m9 | 6m9 | b7 | b7 | 4^7 | 4^7 | 37 | 37",bass:{bass:"1.......|....1.1."},low:{hold:1,n:3,dyn:.8},zh:"0w | 0h 0e 3'e 1' 6 | 0w | 0h 0e 4'e 2' b7 | 0w | 0h 0e 3'e 1' 5 | 7qv 0h. | #5qv 0h. |",drums:{perc:{tanggu:"x.......|....o.o.",muyu:"..o..o..",heart:"x.o....."},fill:{tanggu:"o.o.xxXX"}},fx:{div:1,perc:{swell:"....*6|x...|...."}}},E:{bars:8,dyn:1,chords:"6m | 4 | 1/5 | 5 | 6m | 4 | 2m | 37",sx:"6s 6 6 6 1'e 6 3's 3' 3' 2' 1'e 6 | 6s 6 6 5 3e 5 6s 6 1' 6 5e 3 | 5s 5 5 6 1'e 3' 5's 5' 3' 2' 1'e 5 | 2's 2' 2' 1' 6e 1' 2's 2' 3' 5' 2'q | 6's 6' 5' 3' 1'e 3' 6's 6' 5' 3' 1'q | 6's 5' 3' 1' 6e 1' 3's 2' 1' 6 5q | 4's 4' 3' 2' 1'e 6 4's 3' 2' 1' 6q | 7ht 3'q #5' |",choir:{hold:1,n:3},low:{hold:1,n:3},bass:{bass:"1.11.11.|1.11.1a."},drums:{perc:{kick:"X..x..x.|X..x.x..",snare:"..x...x.",shaker:"xxxxxxxx",tanggu:"x..x...."},fill:{tanggu:"xxxxxxxx",snare:"r.r.r.rr"}}}},form:["I","A","B","C","A","E","C","B",{s:"E",dyn:1.02}],loopFrom:1},$b={id:"battle_luoquan",title:"定风",bpm:124,key:60,space:"hall",tracks:{vb:{inst:"vibes",vol:-2,pan:.25,send:.35},ep:{inst:"epiano",vol:-10,pan:-.3,send:.2,voicing:"keys"},vc:{inst:"cello",vol:-4,pan:-.1,send:.3,oct:-1},pno:{inst:"piano",vol:-8,pan:.1,send:.2,voicing:"keys"},str:{inst:"strings",vol:-11,send:.35,voicing:"pad",att:.08,rel:.25},glass:{inst:"glass",vol:-11,send:.6},bass:{inst:"ebass",vol:-5,send:.03},drums:{kit:1,vol:-8.5,send:.18},fx:{kit:1,vol:-12,send:.5},xiao:{inst:"xiao",vol:-7,pan:-.3,send:.6,oct:1}},sections:{I:{bars:8,dyn:.74,chords:"6m9 | 6m9 | 2m9 | 2m9 | 57 | 1^7 | 2h7 | 37b9",vb:"3q. 1'e 7 6 ~q | 3h. 0q | 4q. 6e 1' 7 ~q | 6h. 0q | 5q. 7e 4' 2' ~q | 3'h. 0q | 4'q. 2'e 1' b6 ~q | 7q 1'e 7 #5h |",ep:{pick:"C..C..C.|..C..C.."},bass:{bass:"1..5..5."},drums:{perc:{brush:"o,o,o,o,",tangguRim:"o..o..o."}}},A:{bars:8,dyn:.9,chords:"6m9 | 6m9 | 2m9 | 2m9 | 57 | 1^7 | 2h7 | 37b9",vc:"3q. 1'e 7 6 ~q | 3hv ~q 0q | 4q. 6e 1' 7 ~q | 6hv ~q 0q | 5q. 7e 4'/ 2' ~q | 3'hv ~q 0q | 4'q./ 2'e 1' b6 ~q | 7q 1'e 7 #5h |",pno:{pick:"B..CB.C.|B..CB.C."},str:{pick:"C..C..C.",dyn:.7},bass:{bass:"1..1..5.|1..1..a."},drums:{perc:{tanggu:"X..x..x.",snare:"......x.|......xx",kick:"X..x..x.",brush:"x,x,x,x,"}},fx:{div:1,perc:{bo:"o...|.*7"}}},S:{bars:4,dyn:.62,chords:"1^7#11 | 1^7#11 | b7^7#11 | 37b9",glass:{hold:1,n:3},vb:"0h 0e 7e 0q | 0w | 0h 0e 2'e 0q | 0w |",xiao:"0w | 0h 5,e 1 2q | ~h 0h | 0w |",fx:{perc:{tick:"o.......|....o...",swell:"........|........|........|x......."}}},B:{bars:8,dyn:.98,chords:"4^7 | 5 | 3m7 | 6m9 | 2m7 | 2h7 | 37s4 | 37",str:{hold:1},vc:"1'h/ 6q 1' | 2'q. 1'e 7q 5 | 7h/ 5q 7 | 1'h. 0q | 4'q. 3'e 2'q 1' | 4'q./ 2'e b6h | 6h 3' | #5hv ~h |",vb:{pick:"1.2.1.3.",range:[67,86],dyn:.8},pno:{pick:"B43212b2",dyn:.8},bass:{bass:"1..1.15.|1..1.1a."},drums:{perc:{kick:"X..x..x.",snare:"....x...",tanggu:"x.....xx",shaker:"xoxoxoxo"},fill:{tanggu:"x.xxxxxx",snare:"r.r.rrrr"}},fx:{div:1,perc:{bo:"o...|.*7"}}},P:{bars:8,dyn:.7,chords:"4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5/4 | 37s4 | 37",pno:[{mel:"6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h. 0q | 6h. 5e 3 | 2h. 0q | 3h 6 | #5h. 0q |"},{pick:"B...3.2.",dyn:.7,range:[50,64]}],glass:{hold:1,n:3},bass:{bass:"1......."},drums:{perc:{tick:"o.......",tock:"....o..."},fill:{tanggu:"o...x.xX"}}}},form:["I","A","B","S","A","P","B",{s:"A",key:1,dyn:1.03},"S"],loopFrom:1},Wb={id:"battle_final",title:"再使点劲",bpm:92,key:62,space:"valley",tracks:{pno:{inst:"piano",vol:-3,pan:.05,send:.3,voicing:"keys",layer:1},glass:{inst:"glass",vol:-13,send:.5,layer:1},vc:{inst:"cello",vol:-5,pan:-.18,send:.32,oct:-1,layer:2},xiao:{inst:"xiao",vol:-7,pan:.15,send:.45,layer:2},str:{inst:"strings",vol:-10.5,send:.35,voicing:"pad",layer:3,att:.15},bass:{inst:"ebass",vol:-6,send:.03,layer:3},harp:{inst:"zheng",vol:-10,pan:.35,send:.28,voicing:"zheng",layer:3},drums:{kit:1,vol:-7,send:.22,layer:4,mix:{shaker:-4}},hi:{inst:"strings",vol:-12,send:.4,att:.12,oct:1,layer:4},sx:{inst:"sanxian",vol:-6,pan:.25,send:.2,layer:5},choir:{inst:"choir",vol:-10,send:.45,voicing:"pad",layer:5,att:.3},boom:{kit:1,vol:-10,send:.35,layer:5}},sections:{A:{bars:8,dyn:.84,chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 5 | 4^9 | 5s4 5",pno:[{mel:"6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h | 3q. 2e 1q 2 | 2h 0e 5,e 1 2 |"},{pick:"B.4.3.4.",dyn:.72,range:[50,65]}],glass:{hold:1,n:3},vc:"1'h. 6e 1' | 7h. 0q | 5h. 7e 5 | 1'hv ~q 0q | 4'h 1' | 1'h 7 | 6hv ~h | 1'h 7 |",str:{hold:1},bass:{bass:"1..1..1.|1..1..a."},harp:{div:4,pick:"1234123412341234",dyn:.7},drums:{div:4,perc:{tanggu:"X.....x...x.....|X.....x...x.x.x.",kick:"X.......X.......",snare:"........x.......",shaker:"o,o,o,o,o,o,o,o,"}},hi:"3h 5 | 5w | 7h 5 | 5h 3 | 4h 6 | 1'h 2' | 5h 3 | 5w |",sx:"6s 6 6 6 6 6 5 3 6 6 6 6 5 5 3 3 | 2s 2 2 2 5 5 5 5 2 2 5 5 5, 5, 1 2 | 3s 3 3 3 5 5 7 7 3 3 3 3 2 2 1 1 | 6,s 6, 6, 6, 1 1 3 3 6 6 6 6 3 3 1 1 | 5s 5 5 3 2 2 1 1 2 2 3 3 5 5 6 6 | 2s 2 2 2 5 5 5 5 5 5 5 5 2 2 2 2 | 3s 3 3 2 1 1 1 1 6, 6, 1 1 2 2 3 3 | 2s 2 2 2 5 5 5 5 5, 5, 5, 5, 1 1 2 2 |",choir:{hold:1,n:3},boom:{div:1,perc:{boom:"x...|....",gong:"o...|....*7"}}},B:{bars:8,dyn:.94,chords:"4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5s4 37 | 6m9 | 2m9 5s4",pno:[{mel:"1'h. 6e 1' | 2'q. 1'e 6q 5 | 5h. 3e 5 | 6h. 5e 6 | 1'h. 6e 1' | 2'q. 3'e 2'q 7 | 3'h. 1'e 6 | 2'h. 0q |"},{pick:"B.4.3.4.",dyn:.72,range:[50,65]}],glass:{hold:1,n:3},xiao:"1'h.v 6e 1' | 2'q. 1'e 6q 5 | 5h.v 3e 5 | 6h. 5e 6 | 1'h.v 6e 1' | 2'q. 3'e/ 2'q 7 | 3'hv ~q 1'e 6 | 2'hv ~q 0q |",vc:"6h 1' | 7w | 5h 7 | 1'w | 6h 1' | 1'h 7 | 1'hv 6 | 1'w |",str:{hold:1},bass:{bass:"1..1..1.|1..1..a."},harp:{div:4,pick:"1234123412341234",dyn:.75},drums:{div:4,perc:{tanggu:"X..x..x...x.....|X..x..x...x.xxxx",kick:"X.......X.......",snare:"....x.......x...",shaker:"x,o,x,o,x,o,x,o,"}},hi:"1'h. 6e 1' | 2'q. 1'e 6q 5 | 5h. 3e 5 | 6h. 5e 6 | 1'h. 6e 1' | 2'q. 3'e 2'q 7 | 3'h. 1'e 6 | 2'h. 0q |",sx:"1's 1' 1' 1' 6 6 6 6 1' 1' 1' 1' 5 5 6 6 | 2's 2' 2' 2' 5 5 5 5 6 6 6 6 5 5 5 5 | 5s 5 5 5 7 7 7 7 5 5 5 5 3 3 5 5 | 6s 6 6 6 1' 1' 1' 1' 3' 3' 3' 3' 1' 1' 6 6 | 1's 1' 1' 1' 6 6 6 6 1' 1' 1' 1' 3' 3' 3' 3' | 2's 2' 2' 2' 5 5 5 5 2' 2' 2' 2' 3' 3' 3' 3' | 3's 3' 3' 3' 1' 1' 1' 1' 6 6 6 6 1' 1' 1' 1' | 2's 2' 2' 2' 6 6 6 6 2' 2' 2' 2' 5 5 5 5 |",choir:{hold:1,n:3},boom:{div:1,perc:{boom:"x...|x...",bo:"x...|....*7"}}},C:{bars:8,dyn:.88,chords:"6m9 | 6m9/5 | 4^7 | 4m6 | 1/3 | 2m9 | 37s4 | 37",pno:[{mel:"0e 3e 6 1' 3'h | 5'q. 3'e 1'h | 3'q. 2'e 1'q 6 | 2'q. 1'e b6h | 5h. 3e 5 | 6q. 5e 4h | 6h 3 | #5h. 0q |"},{pick:"B.4.3.4.",dyn:.72,range:[50,65]}],glass:{hold:1,n:3},vc:"6,h/ 1q 3 | 5h. 3q | 6hv 5q 3 | 4h/ 1 | 5hv 3 | 4h 6 | 3h 6, | 7,h #5, |",str:{hold:1},bass:{bass:"1..1..1."},harp:{div:4,pick:"1.3.2.4.1.3.2.4.",dyn:.75},drums:{div:4,perc:{tanggu:"X.....X.....X...",shaker:"o,o,o,o,o,o,o,o,",tangguRim:"..o...o.o...o.o."},fill:{tanggu:"X.x.X.x.XxXxXXXX",snare:"........x.x.xxxx"}},choir:{hold:1,n:3},boom:{div:1,perc:{boom:"x...|....",swell:"....*6|x...|...."}}}},form:["A","B","C",{s:"A",dyn:1.04},{s:"B",key:0,dyn:1.04},{s:"C",dyn:1.04}]},S2=[Fb,Ob,$b,Wb];var A2={};X(A2,{default:()=>li});var Nb={id:"ayun",title:"玉局峰上的人",bpm:62,key:62,space:"valley",tracks:{xiao:{inst:"xiao",vol:-2.5,pan:.04,send:.45},zh:{inst:"zheng",vol:-4,pan:-.25,send:.35,voicing:"zheng"},pad:{inst:"pad",vol:-13,send:.4},bowl:{inst:"bowl",vol:-9,pan:.2,send:.4,lead:!1},vc:{inst:"cello",vol:-9,pan:-.2,send:.4,oct:-1,layer:2},str:{inst:"strings",vol:-13,send:.45,voicing:"pad",layer:2},hum:{inst:"hum",vol:-11,send:.55,layer:3},dum:{kit:1,vol:-11,send:.35,layer:2}},sections:{I:{bars:2,dyn:.66,chords:"6m9 | 6m9",pad:{hold:1,n:3},bowl:"6,w | 0w |",zh:"0e 6,e 1 2 3h | 0w |",xiao:"0w | 0h 0e 3e 6 1'/ |"},A:{bars:8,dyn:.76,chords:"4^9 | 6m9 | 2m9 | 3m7 | 4^9 | 5s4 | 6m9 | 6m9",pad:{hold:1,n:3},zh:{pick:"B...3.2.|B...1.2."},bowl:"0w | 0w | 0w | 0w | 0w | 0w | 6,w | 0w |",xiao:"(3')5'hv ~q 3'e 2' | 1'h 0e 3e 6 1'/ | 2'hv ~q 1'e 6 | 5h. 3e 5 | (5)6q. 1'e 6q 5 | 5q. 3e 2h | 3wv | 0h 0e 3e 6 1'/ |"},A2:{bars:8,dyn:.82,chords:"4^9 | 6m9 | 2m9 | 3m7 | 4^9 | 5s4 | 6m9 | 6m9",pad:{hold:1,n:3},str:{hold:1,dyn:.7},zh:{pick:"B.4.3.2.|B.4.3.1."},xiao:"(3'5')6'hv ~q 5'e 3' | 1'h 0e 3e 6 1'/ | 2'q. 3'e/ 2'q 1'e 6 | 7h. 5e 7 | 1'q. 2'e 1'q 6 | 5q. 6e/ 2h | 3hv ~q 5e 3 | 6h. 0q |",vc:"1w | 3w | 4w | 5h 7, | 1w | 1h 2 | 1w | 6,h. 0q |",dum:{perc:{dum:"x.......",tap:"......o."}}},B:{bars:8,dyn:.88,chords:"6m9 | 5/7 | 4^9 | 1/3 | 2m9 | 37s4 37 | 6m9 | 6m9",str:{hold:1},pad:{hold:1,n:3},zh:{pick:"B4321234|B432.32."},xiao:"3'h 5'q 6'/ | 5'q. 3'e 2'h | 1'q. 2'e 3'q 1' | 5hv ~q 0q | 6q 1'e 2' 3'q 2'e 1' | 3'h 7 | 6wv | ~h. 0q |",hum:"3'w | 2'w | 1'w | 5h. 0q | 4'h 6 | 3'h 7 | 1'w | ~h. 0q |",vc:"6,w | 7,w | 1w | 3w | 4h 2 | 3w | 1w | 6,h. 0q |",dum:{perc:{dum:"x.....o.",tap:"...o....",tanggu:"o.......|........"}}},O:{bars:4,dyn:.62,chords:"4^9 | 5s4 | 6m9 | 6m9",pad:{hold:1,n:3},zh:{pick:"B...3..."},xiao:"6q. 1'e 6q 5 | 2h. 0q | 0w | 0h 0e 3e 6 1'/ |",bowl:"0w | 0w | 6,w | 0w |"}},form:["I","A","A2","B","O"],loopFrom:1},Gb="1'e 1's 6 5e 6 1'q 5 | 6e 6s 5 3e 5 6h | 5e 5s 3 2e 3 5q 1' | 2'e 2's 1' 6e 1' 2'h | 3'e 3's 2' 1'e 2' 3'q 1' | 6e 1's 6 5e 3 6h | 2e 3 5 6 5q 2 | 1h. 0q |",Ub={id:"xiaoman",title:"小满",bpm:116,key:67,space:"wood",swing:.53,tracks:{sx:{inst:"sanxian",vol:-3,pan:.12,send:.18,oct:0},kal:{inst:"kalimba",vol:-5,pan:-.35,send:.25,voicing:"high"},gtr:{inst:"nylon",vol:-8,pan:-.22,send:.14,voicing:"gtr"},bass:{inst:"bass",vol:-6.5,send:.03},hl:{inst:"hulusi",vol:-5,pan:0,send:.32},perc:{kit:1,vol:-8,send:.12,layer:2},str:{inst:"strings",vol:-14,send:.35,voicing:"pad",layer:2}},sections:{A:{bars:8,dyn:.82,chords:"1 | 4 | 1 | 5 | 1 | 6m7 | 2m7 5 | 1",sx:Gb,gtr:{pick:"B.3.b.3.|B.31b.31"},bass:{bass:"1...5...|1...5.a."},perc:{perc:{clap:"..x...x.",dum:"x...o...",tap:"...o.o.o"}}},B:{bars:8,dyn:.76,chords:"6m7 | 3m7 | 4^9 | 1/3 | 2m7 | 6m7 | 4^9 | 5s4",gtr:{pick:"B.321.32"},bass:{bass:"1.....5.|1.....a."},str:{hold:1,dyn:.8},hl:"3q. 2e 3q 5/ | 5q. 3e 2h | 1e 2 3 5 6q 5 | 3hv ~q 0q | 2e 3 5 6 1'q 6 | 3'q./ 2'e 1'h | 6e 1' 2' 1' 6q 5 | 2'hv ~q 0q |",kal:{pick:"..1.....|....2.1.",dyn:.7},perc:{perc:{shaker:"o,o,o,o,",tap:"....o..."}}},C:{bars:8,dyn:.84,chords:"4 | 4 | 1 | 1 | 2m7 | 5 | 1 | 1",kal:"1'e 6 0e 1' 6 5 6q | 0w | 5e 3 0e 5 3 2 3q | 0w | 6e 5 0e 6 5 3 2q | 0w | 1'e 1's 6 5e 6 1'q 5 | 0w |",sx:"0w | 1'e 6 0e 1' 6 5 6q | 0w | 5e 3 0e 5 3 2 5q | 0w | 2'e 1' 0e 6 5 6 2'q | 0w | 0q 5s 6 1' 2' 3'q 1' |",gtr:{pick:"x.x.x.x."},bass:{bass:"1.0.5.0."},perc:{perc:{muyu:"x.o.x.oo",muyuHi:"..o...o.",clap:"....|......x."}}}},form:["A","B","A","C",{s:"B",dyn:1.08},{s:"A",key:0,dyn:1.06,with:{kal:{pick:"..1.2.1.",dyn:.7}}}]},Vb={id:"sad",title:"最优解",bpm:60,key:60,space:"hall",tracks:{pno:{inst:"piano",vol:0,send:.35,jit:.025,voicing:"keys"},vc:{inst:"cello",vol:-4.5,pan:-.12,send:.36,oct:0,layer:2},str:{inst:"strings",vol:-14,send:.45,voicing:"pad",layer:2},glass:{inst:"glass",vol:-16,send:.5}},sections:{A:{bars:8,dyn:.62,chords:"6m9 | 4^9 | 1/3 | 5/7 | 6m9 | 2m9 | 4m6 | 5s4",glass:{hold:1,n:3},pno:[{mel:"0e 3e 6 1' 3'h | 3'q. 1'e 5'h | 5'q. 3'e 1'h | 2'h. 0q | 0e 3e 6 1' 3'h | 4'q. 3'e 1'h | b6'q. 5'e 1'h | 2'h. 0q |"},{pick:"B...3...|B...4.3.",dyn:.75,range:[50,64]}]},B:{bars:8,dyn:.74,chords:"6m9 | 4^9 | 1/3 | 5/7 | 6m9 | 2m9 | 37s4 37 | 6m9",str:{hold:1,dyn:.7},vc:"3h. 2e 1 | 5h/ 3q 1 | 5,h. 1e 3 | 2hv ~q 0q | 1h. 6,e 1 | 4h/ 3q 1 | 7,h #5, | 6,hv ~q 0q |",pno:{pick:"B.4.3.2.",dyn:.75,range:[52,67]}},C:{bars:8,dyn:.82,chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 4m6 | 1/3 | 5s4",str:{hold:1},vc:"6h/ 5q 3 | 2h. 1e 2 | 3h. 5e/ 3 | 6,hv ~q 0q | 6h/ 5q 4 | b6h. 5e 4 | 5hv 3 | 2hv ~q 0q |",pno:[{pick:"B.4.3.2.",dyn:.7,range:[52,67]}]}},form:["A","B","C",{s:"A",dyn:.95}]},Xb={id:"tender",title:"你走那天的蓝",bpm:80,meter:3,key:64,space:"wood",tracks:{gtr:{inst:"nylon",vol:-4.5,pan:-.15,send:.24,voicing:"gtr"},pno:{inst:"piano",vol:-5.5,pan:.18,send:.3},hum:{inst:"hum",vol:-8.5,send:.48,layer:2},pad:{inst:"pad",vol:-16,send:.4},bass:{inst:"bass",vol:-9,send:.03,layer:2},vc:{inst:"cello",vol:-10,pan:-.3,send:.36,oct:-1,layer:2}},sections:{I:{bars:4,dyn:.62,chords:"1add9 | 4^9/1 | 1add9 | 4^9/1",gtr:{pick:"B.3.21|B.3.2."},pad:{hold:1,n:3}},A:{bars:16,dyn:.7,chords:"1add9 | 5/7 | 6m7 | 3m7 | 4^9 | 1/3 | 2m9 | 5s4 | 1add9 | 5/7 | 6m7 | 3m7 | 4^9 | 5s4 | 1add9 | 1add9",gtr:{pick:"B.3.21|B.3.2."},pad:{hold:1,n:3},pno:"3q. 2e 3q | 5h 2q | 3q. 2e 1q | 5,h. | 1q 2 3 | 5h 3q | 2h. | ~h 0q | 3q. 2e 3q | 5h 6q | 1'q. 6e 5q | 3h. | 6q. 5e 3q | 2q. 3e 1q | 1h. | ~h 0q |"},B:{bars:16,dyn:.78,chords:"4^9 | 4m6 | 1/3 | 6m9 | 2m9 | 5s4 | 3m7 | 37 | 6m9 | 1/5 | 4^9 | 4m6 | 1/3 | 2m9 | 5s4 | 5s4",gtr:{pick:"B.3212"},pad:{hold:1,n:3},bass:{bass:"1....."},hum:"1'h 6q | 1'h b6q | 5h 3q | 5h/ 3q | 6h 5q | 2h. | 5q 6 7 | 7h 3'q/ | 1'h 6q | 5h. | 6q 1' 2' | 2'h 1'q | 5h. | 6q 5 3 | 2h. | ~h 0q |",vc:"1h. | ~h. | 5,h. | 6,h. | 4h. | ~h. | 5h. | #5,h. | 6,h. | 1h. | 1h. | b6,h. | 5,h. | 4h. | 1h. | ~h 0q |"}},form:["I","A","B",{s:"A",dyn:1.05,with:{hum:"0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0q 6 1' | 2'h. | 5h. | 5h. | 6h. | 5h. | 1'h. | 1'h. | 5h. | ~h 0q |"}}],loopFrom:1},Kb={id:"seabed",title:"海底的路",bpm:84,meter:3,key:62,space:"water",tracks:{harp:{inst:"harp",vol:-6,pan:-.2,send:.36,voicing:"keys"},cel:{inst:"celesta",vol:-9,pan:.35,send:.5,voicing:"high"},glass:{inst:"glass",vol:-11,send:.4},hum:{inst:"hum",vol:-5,pan:0,send:.5},xiao:{inst:"xiao",vol:-5.5,pan:.16,send:.5},str:{inst:"strings",vol:-11.5,send:.4,voicing:"pad"},hi:{inst:"strings",vol:-17,send:.5,att:.5,oct:1},vc:{inst:"cello",vol:-8,pan:-.25,send:.4,oct:-1},choir:{inst:"choir",vol:-15,send:.5,voicing:"pad"},bass:{inst:"bass",vol:-7,send:.08},bowl:{inst:"bowl",vol:-10,pan:-.3,send:.5,lead:!1},fx:{kit:1,vol:-13,pan:.4,send:.6}},sections:{I:{bars:8,dyn:.7,chords:"4^9 | 4^9 | 1/3 | 1/3 | 4^9 | 4^9 | 5s4 | 5s4",glass:{hold:1,n:3},harp:{pick:"B.4.3.|2.1.2."},bowl:"1h. | 0h. | 0h. | 0h. | 1h. | 0h. | 0h. | 0h. |",fx:{div:1,perc:{chimes:"...|...|o..|.*5"}},hum:"0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0q. 5,e 1 2 |"},A:{bars:16,dyn:.72,chords:"4^9 | 4^9 | 5/4 | 5/4 | 3m7 | 3m7 | 6m9 | 6m9 | 2m9 | 2m9 | 5s4 | 5 | 4^9 | 4^9 | 5s4 | 5s4",glass:{hold:1,n:3},harp:{pick:"B43212|343212"},bass:{bass:"1.....|......"},hum:"6h.v | ~h 5e 3 | 2h. | ~q. 5,e 1 2 V | 3h. | ~h 2e 1 | 6,h. | ~q. 6,e 1 2 V | 5h. | 3q 2 1 | 2h 3q | 5h. V | 3h. | 2q 1 2/ | 2h. | 0h. |",bowl:"1h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 1h. | 0h. | 0h. | 0h. |"},A2:{bars:16,dyn:.8,chords:"4^9 | 4^9 | 5/4 | 5/4 | 3m7 | 3m7 | 6m9 | 6m9 | 2m9 | 2m9 | 37s4 | 37 | 6m9 | 6m9 | 2m9 | 5s4",harp:{pick:"B43212|343212"},glass:{hold:1,n:3},str:{hold:1,dyn:.75},bass:{bass:"1.....|1...5."},cel:{pick:"1.....|..2.1.",dyn:.7},xiao:"(1')6h.v | ~h 5e 3 | 2h. | ~q. 5,e 1 2 V | 3h. | 5h/ 3q | 6,h. | ~q. 6,e 1 2 V | 5h. | 6h/ 5q | 3h. | ~h 3q V | 1'h. | 6q 1' 2'/ | 2'h. | ~q. 5e 6 1' |",vc:"1h. | 3h. | 2h. | ~h. | 7,h. | 5,h. | 1h. | ~h. | 4h. | 1h. | 6,h. | #5,h. | 6,h. | ~h. | 4h. | 5h. |"},B:{bars:16,dyn:.85,chords:"4^9 | 4^9 | 5/4 | 5s4/4 | 3m7 | 3m7 | 6m9 | 6m9 | 4^9 | 4^9 | 5s4 | 37 | 6m9 | 6m9 | 2m9 | 5s4",harp:{pick:"B43212|343212"},str:{hold:1},choir:{hold:1,n:3},bass:{bass:"1.....|1...5."},cel:{pick:"1.2.1.|..2.1.",dyn:.8},hum:"1'h.v | 6h 1'q | 2'h. | 1'q 6 5 V | 5h.v | 3h 5q | 6h. | 5h 6q V | 1'h.v | 6h 1'q | 2'h 3'q/ | 2'h 7q V | 3'h.v | ~h 1'e 6 | 2'h. | ~h. |",hi:"1'h. | 6h 1'q | 2'h. | 1'q 6 5 | 5h. | 3h 5q | 6h. | 5h 6q | 1'h. | 6h 1'q | 2'h 3'q | 2'h 7q | 3'h. | ~h 1'e 6 | 2'h. | ~h. |",vc:"6,h. | 1h. | 7,h. | ~h. | 5,h. | 7,h. | 1h. | ~h. | 6,h. | 1h. | 1h. | #5,h. | 6,h. | 1h. | 4h. | 5h. |",xiao:"0h. | 0h. | 0h. | 0h. | 0q 5'e 3' 2'q | 0h. | 0q 3'e 2' 1'q | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0q 6'e 5' 3'q | 2'h. |",fx:{div:1,perc:{bo:",..|.*15",chimes:"...*8|o..|...*7"}}},C:{bars:16,dyn:.78,chords:"4^7 | 4^7 | 4m6 | 4m6 | 1/3 | 1/3 | 6m9 | 6m9 | 2m9 | 2m9 | 5s4 | 5s4 | 4^9 | 4^9 | 5s4 | 5s4",harp:{pick:"B.4.3.|2....."},glass:{hold:1,n:3},bass:{bass:"1.....|......"},vc:"3'h. | 2'q 1' 6 | 2'h. | 1'q b6 5 | 5h.v | 3h 5q | 6h 5q | 3h. V | 3h 2q | 1h 6,q | 1h 2q | 3q 5h | 6h.v | 5h 3q | 2h. | ~h 0q |",choir:{hold:1,n:3,dyn:.6},bowl:"1h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 0h. | 1h. | 0h. | 0h. | 0h. |"}},form:["I","A","A2",{s:"B",key:0},"C",{s:"B",key:3,dyn:1.03},{s:"I",dyn:1}],loopFrom:1},d3="0e 3 3 2 3q 5 | 2e 2 1 2 ~h | 0e 1 1 6, 1q 3 | 2e 1 1 6, ~h | 0e 3 3 2 3q 5 | 6e 5 5 3 ~h | 0e 1 2 3 5q 3 |",Kr="6q. 6e 5 3 ~q | 2h 0e 5,e 1 2 | 5q. 5e 3 2 ~q | 1h 0e 6,e 1 2 | 3q. 2e 3 5 ~q | 5q 3e 2 2h | 1w |",Qb={id:"game_akun",title:"没写完的那首（阿坤）",bpm:88,key:67,space:"alley",once:!0,tracks:{gtr:{inst:"steel",vol:-6,pan:-.22,send:.14,voicing:"gtr"},lead:{inst:"nylon",vol:1.5,pan:.1,send:.2},har:{inst:"harmonica",vol:-4.5,pan:.05,send:.3},bass:{inst:"bass",vol:-6,send:.03},str:{inst:"strings",vol:-14,send:.4,voicing:"pad"},drums:{kit:1,vol:-8,send:.12},hum:{inst:"hum",vol:-11,send:.42}},sections:{I:{bars:4,dyn:.72,chords:"1add9 | 5/7 | 6m7 | 4add9",gtr:{pick:"B.321232"},drums:{perc:{tap:"........|........|o.o.X.o.|o.o.X.oo",dum:"........|........|x.......|x......."}}},V:{bars:8,dyn:.78,chords:"1add9 | 5/7 | 6m7 | 4add9 | 1/3 | 2m7 | 4add9 | 5s4 5",gtr:{pick:"B.321232|B.3212b3"},bass:{bass:"1.....5.|1.....a."},lead:`${d3} 2h. 0q |`,drums:{perc:{tap:"..o.X.o.",dum:"X......."}}},V2:{bars:8,dyn:.82,chords:"1add9 | 5/7 | 6m7 | 4add9 | 1/3 | 2m7 | 4add9 | 5s4 5",gtr:{pick:"B.321232|B.3212b3"},bass:{bass:"1..1..5.|1..1..a."},lead:`${d3} 2h 0e 5,e 1 2 |`,har:"0w | 0h 0e 5e 6 5 | 0w | 0h 0e 3e 5 6 | 0w | 0w | 0w | 0w |",drums:{perc:{tap:"..x...x.",dum:"x..x....",shaker:"o,o,o,o,"},fill:{dum:"x..x.xxx"}}},C:{bars:8,dyn:.94,chords:"4add9 | 5 | 3m7 | 6m7 | 2m7 | 5s4 5 | 1 | 1/7",gtr:{pick:"D.uUD.uU"},bass:{bass:"1..1.15.|1..1.1a."},har:`${Kr} 0h 0e 5,e 1 2 |`,lead:{mel:`${Kr} 0h 0e 5,e 1 2 |`,dyn:.8},str:{hold:1},drums:{perc:{kick:"X...x...|Xx....x.",dum:"X...X...|XX....X.",slap:".....X..|..X....X",shaker:"xoxoxoxo|xoxo..xo"},fill:{kick:"Xx......",dum:"XX......",slap:"..X.....",shaker:"xoxo...."}}},C2:{bars:8,dyn:.98,chords:"4add9 | 5 | 3m7 | 6m7 | 2m7 | 5s4 5 | 1 | 1",gtr:{pick:"D.uUD.uU"},bass:{bass:"1..1.15.|1..1.1a."},har:`${Kr} ~h. 0q |`,lead:{mel:`${Kr} ~h. 0q |`,dyn:.8},hum:"6h. 5e 3 | 2h. 0q | 5h. 3e 2 | 1h. 0q | 3h 5 | 5h 2 | 3w | ~h. 0q |",str:{hold:1},drums:{perc:{kick:"X...x...|Xx....x.",tamb:"......o.|........",dum:"X...X...|XX....X.",slap:".....X..|..X....X",shaker:"xoxoxoxo|xoxo..xo"},fill:{kick:"Xx......",dum:"XX......",slap:"..X.....",shaker:"xoxo...."}}},B:{bars:4,dyn:.7,chords:"4^9 | 4m6 | 1/3 | 5s4",gtr:{pick:"B.321232"},lead:"1'q. 6e 5q 3 | 1'q. b6e 5q 4 | 3q. 5e 3q 1 | 2h 0e 5,e 1 2 |",drums:{perc:{tap:"..o.X.o.",dum:"x......."},fill:{dum:"x.x.xxxx"}}},O:{bars:3,dyn:.72,rit:.75,chords:"4add9 | 5s4 | 1add9",gtr:{pick:"B.321232|B...3.2.|D......."},har:"0e 3e 5 6 5q 3 | 2q. 3e 2h | 1w |",bass:{bass:"1......."}}},form:["I","V","C","B","C2","O"]},Zb={id:"victory",title:"解开了",bpm:120,key:62,space:"hall",once:!0,tracks:{sx:{inst:"sanxian",vol:-4,pan:.15,send:.25},dizi:{inst:"dizi",vol:-5,send:.35},gtr:{inst:"steel",vol:-7,pan:-.25,send:.2,voicing:"gtr"},bass:{inst:"bass",vol:-6},str:{inst:"strings",vol:-13,send:.4,voicing:"pad"},dr:{kit:1,vol:-9,send:.25}},sections:{A:{bars:4,dyn:.92,chords:"4add9 5 | 6m7 5/7 | 1add9 | 1add9",rit:.8,sx:"5s 6 1' 2' 3'q 2's 3' 5'e 2'q | 1's 2' 3'e 1'q 2'e 3' 5'q | 3'ht ~h | ~w |",dizi:"1'q. 6e 2'h | 3'q. 1'e 2'h | 5'wv/ | ~h 0h |",gtr:{pick:"D.uUD.uU|D.uUD.uU|D.......|........"},bass:{bass:"1...1...|1...1...|1.......|........"},str:{hold:1},dr:{perc:{dum:"X..x.xx.|X..xxxxx|X.......|........",tamb:"....x...|....x...|x.......|........",pengling:"........|........|x.......|........"}}}},form:["A"]},Yb={id:"defeat",title:"歇会儿",bpm:72,key:62,space:"hall",once:!0,tracks:{pno:{inst:"piano",vol:0,send:.35,voicing:"keys"},xiao:{inst:"xiao",vol:-6,send:.45},pad:{inst:"pad",vol:-14,send:.4}},sections:{A:{bars:4,dyn:.64,chords:"6m9 | 4^9 | 2m9 | 5s4",rit:.75,pno:[{mel:"3'q. 2'e 1'q 6 | 5h. 0q | 0w | 0w |"},{pick:"B...3.2.",dyn:.7,range:[50,64]}],xiao:"0w | 0h 0e 3e 5 6 | 5q. 3e 2q 1 | 2w |",pad:{hold:1,n:3}}},form:["A"]},li=[Nb,Ub,Vb,Xb,Kb,Qb,Zb,Yb];var L2={};X(L2,{default:()=>C2});var u3=Object.fromEntries([...ii,...ri,...li].map(e=>[e.id,e]));function Ja(e,{tracks:t={},sections:a={},...o}){let s=u3[e],n={...s.tracks};for(let[r,l]of Object.entries(t))l?n[r]={...n[r],...l}:delete n[r];let i={};for(let[r,l]of Object.entries({...s.sections,...a})){let c={...s.sections[r],...l};for(let h of Object.keys(s.tracks))n[h]||delete c[h];i[r]=c}return{...s,loopFrom:0,...o,tracks:n,sections:i}}var hi=62,Jb={id:"dream",title:"梦里没有工位",bpm:84,meter:5,key:60,space:"water",tracks:{glass:{inst:"glass",vol:-13,send:.5},blip:{inst:"blip",vol:-15,pan:.35,send:.6,lead:!1},box:{inst:"musicbox",vol:-6,pan:-.15,send:.5,oct:1},bass:{inst:"bass",vol:-8,send:.15},xiao:{inst:"xiao",vol:-5,pan:.1,send:.6},fx:{kit:1,vol:-7,send:.5}},sections:{A:{bars:8,dyn:.72,chords:"6m9 | 6m9 | 4^7#11 | 4^7#11 | 2m9 | 2m9 | 3m7 | 3m7",glass:{hold:1,n:3},blip:{mel:"6s 0 3' 0 6 2' 0 3 6 0 3' 0 5 2' 0 0 0q |",loop:1},bass:{bass:"1.....5..."},box:"3q. 2e 1q 6,h | 0w 0q | 3q. 5e 6q 5h | 0w 0q | 6q. 5e 3q 2h | 0w 0q | 5q 3 2 7,h | 0w 0q |",fx:{perc:{paper:"......o...|...o....o.",heart:"x.o......."}}},B:{bars:8,dyn:.76,chords:"4^9 | 5/4 | 3m7 | 6m9 | 4^9 | 5/4 | 3m7 | 3m7",glass:{hold:1,n:3},bass:{bass:"1........."},xiao:"0h 0e 5,e 1 2 6q/ | 5h. 3q 2 | 0h 0e 5e 3 2 7,q | 6,wv 0q | 0h 0e 5,e 1 2 6q/ | 5h. 3q 2 | 3w 0q | 0w 0q |",box:"0w 0q | 0h. 0e 5'e 2'q | 0w 0q | 0h. 0e 3'e 1'q | 0w 0q | 0h. 0e 5'e 2'q | 0w 0q | 0q 5'q 3' 2' 7 |",fx:{div:1,perc:{chimes:"o....|.....*3",paper:"....o"}}}},form:["A","B"]},eg={id:"gale",title:"大风",bpm:104,key:hi,space:"valley",tracks:{zh:{inst:"zheng",vol:-9,pan:.3,send:.3,voicing:"zheng"},str:{inst:"strings",vol:-10,send:.4,voicing:"pad",att:.2},vc:{inst:"cello",vol:-5,pan:-.15,send:.32,oct:-1},xiao:{inst:"xiao",vol:-3.5,pan:.05,send:.48},bass:{inst:"bass",vol:-5,send:.05},drums:{kit:1,vol:-8,send:.35},choir:{inst:"choir",vol:-14,send:.5,voicing:"pad",layer:2}},sections:{A:{bars:8,dyn:.8,chords:"6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 5s4 | 5",zh:{div:4,pick:"4321432143214321|4321234143212341"},bass:{bass:"1.....1.|1..1..1."},drums:{perc:{tanggu:"x.....o.|..o...o.",shaker:"o,,o,,o,"}},xiao:"0h 0e 3e 6 1'/ | 3'hv ~h | 0h 0e 5e 1' 2'/ | 3'hv ~q 2'e 1' | 0h 0e 6e 1' 2'/ | 3'q. 2'e 1'h | 2'wv | 0w |",str:{hold:1,dyn:.7}},B:{bars:8,dyn:.92,chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 5 | 4^9 | 5s4",zh:{div:4,pick:"4321432143214321"},bass:{bass:"1..1..1.|1..1..a."},drums:{perc:{tanggu:"X..x..x.|X..x..xx",shaker:"xoxoxoxo"},fill:{tanggu:"X.x.xxxx"}},str:{hold:1},choir:{hold:1,n:3},vc:"6h./ 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h | 3q. 2e 1q 2 | 2wv |",xiao:"0w | 0h 0e 5e 1' 2'/ | 5'hv ~h | 0h 0e 6e 1' 2'/ | 6'hv 5'h | 0w | 0h 0e 1'e 2' 3' | 2'wv |"},C:{bars:4,dyn:.66,chords:"6m9 | 4^9 | 2m9 | 3m7",str:{hold:1,dyn:.8},vc:"3wv | 1w | 6,w | 7,h. 0q |",bass:{bass:"1......."},drums:{div:1,perc:{swell:"....|x...|....|x..."}}}},form:["A","B","C",{s:"A",dyn:1.05},{s:"B",key:3},"C"]},tg={id:"letter_theme",title:"每一场雨，我都收到了",bpm:58,key:hi,space:"water",tracks:{vc:{inst:"cello",vol:-2.5,pan:-.05,send:.34,oct:-1},harp:{inst:"harp",vol:-7,pan:.25,send:.4,voicing:"keys",jit:.03},glass:{inst:"glass",vol:-15,send:.5},hum:{inst:"hum",vol:-10,pan:.12,send:.55},cel:{inst:"celesta",vol:-11,pan:.4,send:.6,oct:1,lead:!1},bowl:{inst:"bowl",vol:-14,send:.4,lead:!1}},sections:{A:{bars:8,dyn:.7,chords:"1add9 | 4^9/1 | 6m9 | 3m7 | 4^9 | 1/3 | 2m9 | 5s4",glass:{hold:1,n:3},harp:{pick:"B...3...|....2..."},vc:"5q./ 3e 2q 1 | 1h. 0q | 3q. 2e 1q 6, | 5,h. 0q | 6,q. 1e 2q 3 | 5hv 3q 0 | 2q. 3e 2q 1 | 2hv ~q 0 |",bowl:"1w | 0w | 0w | 0w | 0w | 0w | 0w | 0w |"},B:{bars:10,dyn:.78,chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 4add9 4m6 | 1/3 | 5s4 5 | 1add9 | 1add9",glass:{hold:1,n:3},harp:{pick:"B.4.3.2."},vc:"6h/ 5q 3 | 2h. 0q | 5h/ 3q 2 | 1h. 0q | 4q./ 3e 2q 1 | 6,h b6, | 5,h. 6,e 1 | 1h 7, | 1wv | ~h. 0q |",hum:"0w | 0h 0q 5 | 5w | 0h 0q 6 | 6w | 4h 1' | 5w | 5h 5 | 5w | ~h. 0q |",cel:"0w | 0h 0e 5'e 2'q | 0w | 0h 0e 3'e 1'q | 0w | 0w | 0h 5'e 3' 2' 1' | 0w | 0q 5'e 3' 2' 1' 5q | 0w |"}},form:["A","B"]},Qr={id:"reunion",title:"松手",bpm:72,key:hi,space:"hall",tracks:{...u3.theme_full.tracks,nyl:void 0,gtr:void 0,sx:void 0,har:void 0,harp:{inst:"harp",vol:-8,pan:.25,send:.35,voicing:"keys"},pno:{inst:"piano",vol:-7,pan:.1,send:.3,voicing:"high"},xiao:{inst:"xiao",vol:-4,pan:.12,send:.42},drop:{inst:"celesta",vol:-12,pan:.38,send:.55,oct:1,jit:.05,lead:!1}},sections:{I:{bars:4,dyn:.62,chords:"4^9 | 1/3 | 2m9 | 5s4",harp:{pick:"B.432.32"},xiao:"6wv | 5h. 0q | 0h 0e 1'e 2' 3' | 2'wv |",drop:"0h. 5'q | 0e 3'e 0h 2'q | 0q 5'e 0e 0h | 0h 0e 2'e 5'q |",fx:{div:1,perc:{chimes:"x...|.*3",swell:"....|....|....|.x.."}}},B:{bars:8,dyn:.94,chords:"4^9 | 5s4/4 5/4 | 3m7 | 6m9 | 4^9 | 5s4 37 | 6m9 | 2m9 5s4",harp:{pick:"B4321234"},str:{hold:1},choir:{hold:1,n:3},hum:qe.B,dizi:qe.B,hi:qe.B,vc:"6,h 1 | 1h 7, | 5,h 7, | 1w | 6,h 1 | 1h #5, | 6,h 1 | 4h 5 |",bass:{bass:"1..15.1.|1..15.a."},pno:{pick:"P.3.2.1."},drums:{perc:{kick:"x.....x.",dum:"...o....",shaker:"o,o,o,o,"}},fx:{div:1,perc:{bo:"o...|.*7"}}},Z:{bars:8,dyn:.88,chords:qe.Zchords,harp:{pick:"B4321234|B4321234|B4321234|B4321234|B4321234|B.4.3.2.|B4321234|B......."},str:{hold:1},hum:qe.Z,hi:qe.Z,xiao:qe.Z,vc:"1h 6, | 1h 7, | 1h 5 | 3w | 1w | b6,w | 5,w | ~h. 0q |",bass:{bass:"1.....5.|1......."},pno:{pick:"P.3.2.1."},drop:"0w | 0w | 0w | 0h 5'e 3' 2' 1' | 0w | 0w | 0q 5'e 3' 2' 1' 5q | 0h 3'e 2' 1' 5 |",fx:{div:1,perc:{pengling:"....*6|x...|...."}}},O:{bars:4,dyn:.62,chords:"4^9/1 | 1add9 | 4^9/1 | 1add9",harp:{pick:"B.4.3.2."},str:{hold:1,dyn:.7},pno:"0h 5'e 3' 2' 1' | 5h. 0q | 0h 3'e 2' 1' 6 | 5h. 0q |",drop:"0w | 0h 0e 5'e 3'q | 0w | 0q 5'q 0h |"}},form:["I","B","Z","O",{s:"B",dyn:.94},"Z","O"],loopFrom:3};for(let e of Object.keys(Qr.tracks))Qr.tracks[e]||delete Qr.tracks[e];var p3="3q. 1'e 7 6 ~q | 3h. 0q | 4q. 6e 1' 7 ~q | 6h. 0q | 5q. 7e 4' 2' ~q | 3'h. 0q | 4'q. 2'e 1' b6 ~q | 7h #5q 0 |",ci={id:"luo",title:"罗总",bpm:96,key:60,space:"room",swing:.55,tracks:{vb:{inst:"vibes",vol:-6,pan:.2,send:.3},pno:{inst:"piano",vol:-6,pan:-.1,send:.2,voicing:"keys"},bass:{inst:"bass",vol:-5,send:.04},perc:{kit:1,vol:-10,pan:.15,send:.15},vc:{inst:"cello",vol:-8,pan:-.25,send:.3,oct:-1}},sections:{A:{bars:8,dyn:.74,chords:"6m9 | 6m9 | 2m9 | 2m9 | 57 | 1^7 | 2h7 | 37",vb:p3,pno:{pick:"C..C..C.|..C..C..",dyn:.85},bass:{bass:"1..5..5.|1..5..a."},perc:{perc:{brush:"o,o,o,o,",tangguRim:"..,...,."}}},B:{bars:8,dyn:.72,chords:"4^7 | 5 | 3m7 | 6m9 | 2m7 | 57s4 | 1^7 | 37",vc:"6h/ 5q 3 | 2h. 0q | 5h/ 3q 2 | 1h. 0q | 4q. 3e 2q 1 | 2h. 0q | 3wv | 7,h #5,q 0 |",pno:{pick:"C.....C.|..C.....",dyn:.85},bass:{bass:"1...5...|1...5.a."},perc:{perc:{brush:"o,o,o,o,"}},vb:"0w | 0h 0e 7e 2'q | 0w | 0h 0e 1'e 3'q | 0w | 0h 0e 1'e 2'q | 0w | 0w |"}},form:["A","B",{s:"A",dyn:1.04},"B"]},ag={...ci,id:"luo_night",title:"一整面玻璃",bpm:72,swing:.5,space:"hall",tracks:{...ci.tracks,glass:{inst:"glass",vol:-14,send:.5}},sections:{A:{...ci.sections.A,vb:null,perc:null,pno:[{mel:p3},{pick:"B...3...",dyn:.75,range:[50,64]}],bass:{bass:"1......."},glass:{hold:1,n:3}},B:{...ci.sections.B,perc:null,pno:{pick:"B...3.2.",dyn:.75},bass:{bass:"1......."},glass:{hold:1,n:3}}},form:["A","B"]},og={id:"shenzhen",title:"礼拜五上午",bpm:112,key:62,space:"room",tracks:{blip:{inst:"blip",vol:-13,pan:.3,send:.25,lead:!1},gtr:{inst:"steel",vol:-7.5,pan:-.28,send:.12,voicing:"gtr"},pno:{inst:"piano",vol:-2.5,pan:.08,send:.24},bass:{inst:"bass",vol:-5.5,send:.03},har:{inst:"harmonica",vol:-5,pan:-.1,send:.26},str:{inst:"strings",vol:-13,send:.35,voicing:"pad"},keys:{kit:1,vol:-8,pan:.2,send:.15},drums:{kit:1,vol:-10,send:.1}},sections:{A:{bars:8,dyn:.76,chords:"1add9 | 5/7 | 6m7 | 4add9 | 1add9 | 5/7 | 4add9 | 5s4",blip:{mel:"5s 0 5' 0 2' 6 0 5 2' 0 5' 0 2' 6 0 0 |",loop:1},gtr:{pick:"B.321.32"},bass:{bass:"1..1..5.|1..1..a."},keys:{div:4,perc:{key:"x.o,.xo..,x.oo.,|.xo.x..,o.x.,..o"}},drums:{perc:{shaker:"o,o,o,o,",tap:"..o...o."}},pno:"0e 5e 6 1' 2'q. 1'e | 7h. 0q | 0e 5e 6 1' 3'q. 2'e | 1'h. 0q | 0e 5e 6 1' 5'q. 3'e | 2'h. 0q | 0e 1'e 2' 3' 2'q 1' | 2'h. 0q |"},B:{bars:8,dyn:.86,chords:qe.Achords.replace("5/4","5"),gtr:{pick:"D..uD.du"},bass:{bass:"1..1..5.|1..1..a."},str:{hold:1},har:"6h. 5e 3 | 2h 0e 5,e 1 2 | 3h. 2e 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h | 3q. 2e 1q 2 | 2h. 0q |",blip:{mel:"2's 0 0 5 0 0 2' 0 0 0 5 0 0 0 0 0 |",loop:1},drums:{perc:{kick:"x...x...",clap:"..x...x.",shaker:"xoxoxoxo"}}},C:{bars:4,dyn:.74,chords:"4add9 | 5s4 5 | 1add9 | 1add9",gtr:{pick:"B.321.32"},bass:{bass:"1......."},pno:"6q. 1'e 2'q 3' | 2'q. 1'e 6q 7 | 1'wv | ~h. 0q |",drums:{perc:{shaker:"o,o,o,o,"}}}},form:["A","B","C",{s:"A",with:{har:"0w | 0h 0q 5 | 5h. 0q | 0h 0e 6e 5 3 | 3h. 0q | 0w | 0w | 0h 0e 5,e 1 2 |"}},"B","C"]},sg=Ja("theme",{id:"main_soft",title:"等风停（一把吉他）",bpm:66,space:"wood",tracks:{dizi:null,hum:null,perc:null,str:null,bass:null,lead:null,vc:{vol:-10},mel:{inst:"nylon",vol:-3,pan:.12,send:.26},gtr:{vol:-9}},sections:{A:{mel:qe.A.trim(),pno:null},A2:{mel:qe.A2body,vc:"1h 3 | 2w | 7,h 5, | 1w | 4h 1 | 7,h #5, | 6,w | 4h 5q 0 |"},Z:{bars:8,dyn:.74,chords:qe.Zchords,rit:.8,gtr:{pick:"B.321232|B.321232|B.321232|B.321232|B.321232|B...3.2.|B.4.3.2.|........"},pad:{hold:1,n:3},mel:qe.Z,vc:"1h 6, | 1h 7, | 1h 5, | 1w | 1w | b6,w | 5,w | ~h. 0q |"},I:{lead:null,mel:`0w | 0w | 0w | ${qe.pick}`}},form:["I","A",{s:"A2",mute:["str","bass"]},"Z"]}),ng={id:"theme_walk",title:"又一个礼拜",bpm:108,key:67,space:"wood",swing:.57,tracks:{gtr:{inst:"nylon",vol:-5.5,pan:-.25,send:.14,voicing:"gtr"},bass:{inst:"bass",vol:-5.5,send:.03},hl:{inst:"hulusi",vol:-5,pan:.05,send:.3},sx:{inst:"sanxian",vol:-5,pan:.2,send:.16,oct:-1},kal:{inst:"kalimba",vol:-3,pan:.35,send:.28,voicing:"high"},perc:{kit:1,vol:-8,send:.12},str:{inst:"strings",vol:-14,send:.35,voicing:"pad"}},sections:{I:{bars:4,dyn:.7,chords:"4add9 | 5 | 1add9 | 5s4",gtr:{pick:"B.3.b.31"},bass:{bass:"1...5..."},perc:{perc:{tap:"o.o.o.oo"}},hl:`0w | 0w | 0w | ${qe.pick}`},A:{bars:8,dyn:.8,chords:"4add9 | 5 | 3m7 | 6m7 | 2m7 | 5s4 5 | 4add9 | 5s4",gtr:{pick:"B.3.b.31"},bass:{bass:"1...5...|1...5.a."},hl:"6q. 6e 5q 3 | 2h 0e 5,e 1 2 | 3q. 3e 2q 1 | 6,h 0e 6,e 1 2 | 5q. 3e 2q 1 | 2q. 3e 5h | 3e 2 1 2 3q 2/ | 2h. 0q |",perc:{perc:{dum:"x...o...",clap:"..o...o.",shaker:"o,o,o,o,"}},kal:{pick:"..1...2.",dyn:.7}},B:{bars:8,dyn:.86,chords:"4add9 | 5 | 3m7 | 6m7 | 4add9 | 5s4 37 | 6m7 | 5s4",gtr:{pick:"B.31b.31"},bass:{bass:"1..15...|1..15.a."},str:{hold:1},sx:"1'q. 6e 1'e 1' 6 1' | 2'q 2'e 1' 6 5 5q | 5q. 3e 5e 5 3 5 | 6q 6e 5 6h | 1'q. 6e 1'e 1' 6 1' | 2'q. 3'e 2'q 7 | 3'ht ~q 1'e 6 | 2'ht ~q 0 |",perc:{perc:{dum:"x..x..x.",clap:"..o...o.",shaker:"xoxoxoxo"}}},Z:{bars:4,dyn:.78,chords:"4add9 | 5s4 5 | 1add9 | 1add9",gtr:{pick:"B.3.b.31"},bass:{bass:"1...5..."},hl:"5'q 3'e 2' 1'q 6 | 2'q. 1'e 6q 5 | 1'wv | ~h 0e 5,e 1 2 |",perc:{perc:{dum:"x...o...",shaker:"o,o,o,o,"}}}},form:["I","A","B",{s:"A",with:{sx:"0w | 0h 0q 5'e 3' | 0w | 0h 0q 3'e 1' | 0w | 0w | 0w | 0e 2'e 3' 2' 1' 6 5q |"}},"B","Z"],loopFrom:1},ig={id:"feast",title:"两张桌子拼起来",bpm:156,meter:3,key:67,space:"wood",tracks:{sx:{inst:"sanxian",vol:-3.5,pan:.15,send:.18,oct:-1},gtr:{inst:"steel",vol:-8,pan:-.28,send:.12,voicing:"gtr"},dizi:{inst:"dizi",vol:-5.5,pan:-.05,send:.28},har:{inst:"harmonica",vol:-6,pan:.1,send:.25},bass:{inst:"bass",vol:-5.5,send:.03},perc:{kit:1,vol:-8,send:.16},vc:{inst:"cello",vol:-9,pan:-.2,send:.3,oct:-1}},sections:{A:{bars:16,dyn:.82,chords:"1 | 1 | 4 | 1 | 6m7 | 6m7 | 2m7 | 5 | 1 | 1 | 4 | 1 | 2m7 | 5 | 1 | 1",gtr:{pick:"B.1b.1"},bass:{bass:"1..5.."},sx:"5e 6 1' 1'q 6e | 5e 3 5 5q. | 6e 1' 6 1'q 2'e | 3'q 2'e 1'q. | 3'e 2' 1' 6q 1'e | 6e 5 3 6q. | 2'e 1' 6 2'q 1'e | 5q. 5e 6 1' | 3'q 3'e 2' 1' 2' | 3'e 2' 1' 5q. | 6e 1' 6 1'q 2'e | 3'q 5'e 3'q. | 2'e 3' 2' 1'q 6e | 5e 6 1' 2'q. | 1'qt ~h | 0h. |",perc:{perc:{dum:"x..o..",clap:"...x..|...x.x",tamb:"...o.."}}},B:{bars:16,dyn:.84,chords:"4 | 4 | 1/3 | 1/3 | 2m7 | 5 | 1 | 1 | 4 | 4 | 3m7 | 6m7 | 2m7 | 5 | 1 | 1",gtr:{pick:"B.1b.1"},bass:{bass:"1..5..|1..5.a"},dizi:"1'q. 6q 1'e | 2'e 1' 6 1'q. | 5q. 3q 5e | 5h. | 6q. 2'q 1'e | 7e 6 5 2'q. | 3'h. | 0h. | 1'q. 6q 1'e | 2'e 3' 2' 1'q. | 7q. 5q 7e | 1'q. 6q. | 4'q 3'e 2'q 1'e | 7q 6e 5q 7e | 1'h.v | ~h 0q |",vc:"1h. | ~h. | 3h. | ~h. | 4h. | 5h. | 5,h. | ~h. | 1h. | ~h. | 7,h. | 1h. | 4h. | 5h. | 1h. | ~h 0q |",perc:{perc:{dum:"x..x.o",clap:"...x..",shaker:"o,,o,,"}}},C:{bars:8,dyn:.78,chords:"6m7 | 3m7 | 4 | 1/3 | 2m7 | 1/3 | 4 | 5s4",gtr:{pick:"B.1b.1"},bass:{bass:"1....."},har:"1'q. 3'q 2'e | 7q. 5q. | 6q 5e 6q 1'e | 5h. | 6q. 1'q 6e | 5q 3e 5q. | 6q 1'e 2'q 1'e | 2'h. |",perc:{perc:{tap:"o..o.o",shaker:"o,,o,,"}}}},form:["A","B","C",{s:"A",key:2,dyn:1.04},{s:"B",key:2},"C"]},rg={id:"market",title:"赶街",bpm:112,key:65,space:"alley",swing:.55,tracks:{yq:{inst:"yangqin",vol:-5,pan:.18,send:.18},piz:{inst:"nylon",vol:-5,pan:-.25,send:.12,voicing:"gtr",rel:.05,gate:.5},bass:{inst:"bass",vol:-5.5,send:.03},hl:{inst:"hulusi",vol:-6,pan:-.02,send:.26},perc:{kit:1,vol:-8,pan:.1,send:.14}},sections:{A:{bars:8,dyn:.78,chords:"1 | 1 | 4 | 5 | 1 | 6m7 | 2m7 5 | 1",yq:"5e 5s 6 1'e 5 3q 5 | 5e 5s 6 1'e 2' 3'q 1' | 6e 6s 1' 6e 5 6q 1' | 2'q 2'e 1' 2'h | 3'e 3's 2' 1'e 3' 5'q 3' | 6e 6s 1' 2'e 1' 6h | 2e 3 5 6 7q 5 | 1'h. 0q |",piz:{pick:"B.x.b.x."},bass:{bass:"1.0.5.0."},perc:{perc:{muyu:"x.oox.o.",muyuHi:"...o..o.",dum:"x...o..."}}},B:{bars:8,dyn:.76,chords:"4 | 1/3 | 2m7 | 6m7 | 4 | 1/3 | 2m7 | 5",hl:"6e 1' 6 5 6q. 5e | 3e 5 3 2 1h | 2e 3 5 3 6q. 5e | 3h/ ~q 0q | 6e 1' 6 5 6q. 1'e | 5e 6 5 3 5h | 6e 5 3 2 1e 2 3 6 | 5h ~q 0q |",piz:{pick:"B.x.b.x."},bass:{bass:"1.0.5.0.|1.0.5.a."},perc:{perc:{muyu:"x..ox.o.",clap:"....x...|....x.x.",shaker:"o,o,o,o,"}}},C:{bars:4,dyn:.7,chords:"6m7 | 4 | 2m7 | 5",yq:"6et 0 0q 1'et 0 0q | 0q 6e 5 3q 0 | 2et 0 0q 6et 0 0q | 0q 5s 6 7 2' 5'q 0 |",bass:{bass:"1.....5."},perc:{perc:{muyu:"x.x...o.",xiaoluo:"....o...|........|....o...|......o."}}}},form:["A","B","A","C","B"]},lg={id:"inn",title:"松弛感日报",bpm:88,key:60,space:"wood",swing:.6,tracks:{uke:{inst:"nylon",vol:-5,pan:-.2,send:.16,voicing:"high",range:[60,74]},har:{inst:"harmonica",vol:-5.5,pan:.1,send:.3},bass:{inst:"bass",vol:-5,send:.04},tick:{kit:1,vol:-1,pan:.35,send:.12,jit:.001},bell:{kit:1,vol:-14,pan:-.35,send:.4},vb:{inst:"vibes",vol:-11,pan:.3,send:.35}},sections:{A:{bars:8,dyn:.74,chords:"1^9 | 6m7 | 2m7 | 57s4 | 3m7 | 6m7 | 2m7 | 57",uke:{pick:"D..uU.D."},bass:{bass:"1...5...|1...5.a."},tick:{div:1,perc:{tick:"xooo"}},har:"0q 5e 6 1'q. 6e/ | 5h. 0q | 0q 6e 5 4q. 2e/ | 5h. 0q | 0q 5e 7 2'q. 7e/ | 1'h. 0q | 6q. 5e 4q 2 | 5hv ~q 0q |",bell:{div:1,perc:{pengling:"x...|.*7"}}},B:{bars:8,dyn:.7,chords:"4^7 | 4m6 | 3m7 | 6m7 | 2m7 | 57s4 | 1^9 | 57",uke:{pick:"D..uU.D."},bass:{bass:"1.....5."},tick:{div:1,perc:{tick:"xooo"}},vb:"3'q. 1'e 6h | 2'q. 1'e b6h | 7q. 5e 3h | 1'h. 0q | 6q. 4e 2h | 5q 6 1' 2' | 3'w | 0w |"}},form:["A","B",{s:"A",dyn:1.03}]},cg={id:"nowind",title:"无风",bpm:60,key:hi,space:"water",tracks:{glass:{inst:"glass",vol:-11,send:.45},vb:{inst:"vibes",vol:-8,pan:.2,send:.5},vb2:{inst:"vibes",vol:-14,pan:-.45,send:.6,lead:!1},pno:{inst:"piano",vol:-8,send:.35},sub:{inst:"drone",vol:-15,send:.3}},sections:{A:{bars:8,dyn:.7,chords:"1^7 | 1^7 | 3m7 | 3m7 | 1^7 | 1^7 | 4^7#11 | 4^7#11",glass:{hold:1,n:3},sub:{hold:1,n:1,range:[38,50]},vb:"0h 0e 5,e 1 2 | 2h. 0q | 0h 0e 5,e 1 2 | 2h. 0q | 0h 0e 5,e 1 2 | 3h. 0q | 0h 0e 5,e 1 2 | 1w |",vb2:"0w | 0h 5,e 1 2q | 0w | 0h 5,e 1 2q | 0w | 0h 5,e 1 3q | 0w | 0w |"},B:{bars:8,dyn:.68,chords:"6m9 | 6m9 | 4^7#11 | 4^7#11 | 2m9 | 2m9 | 5s4 | 5s4",glass:{hold:1,n:3},sub:{hold:1,n:1,range:[38,50]},pno:"[6,3]q 0 5h | 0w | [4,3]q 0 5h | 0w | [2,1]q 0 5h | 0h 3h | [5,2]q 0 1h | 0w |",vb2:"0w | 0h 0q 5 | 0w | 0h 0q 5 | 0w | 0w | 0w | 0h 0q 2 |"}},form:["A","B"]},hg={id:"wind_return",title:"全开了",bpm:100,key:hi,space:"valley",tracks:{str:{inst:"strings",vol:-8,send:.4,voicing:"pad",att:.15},hi:{inst:"strings",vol:-11,send:.45,att:.12,oct:1},dizi:{inst:"dizi",vol:-3.5,send:.4},choir:{inst:"choir",vol:-10,send:.5,voicing:"pad",att:.25},zh:{inst:"zheng",vol:-8,pan:.3,send:.3,voicing:"zheng"},bass:{inst:"bass",vol:-4,send:.05},drums:{kit:1,vol:-6,send:.3},vc:{inst:"cello",vol:-6,pan:-.2,send:.35,oct:-1}},sections:{I:{bars:2,dyn:.9,chords:"5s4 | 5s4",zh:"5,s 6, 1 2 3 5 6 1' 2' 3' 5' 6' 5' 3' 2' 1' | 5s 6 1' 2' 3' 5' 6' 5' 3' 2' 1' 6 5 6 1' 2' |",str:{hold:1},drums:{perc:{tanggu:"X.......|x.x.xxxx",gong:"x.......|........",swell:"........|x......."}}},B:{bars:8,dyn:.96,chords:"4^9 | 5s4/4 5/4 | 3m7 | 6m9 | 4^9 | 5s4 37 | 6m9 | 2m9 5s4",zh:{div:4,pick:"4321432143214321"},str:{hold:1},choir:{hold:1,n:3},dizi:qe.B,hi:qe.B,vc:"6,h 1 | 1h 7, | 5,h 7, | 1w | 6,h 1 | 1h #5, | 6,h 1 | 4h 5 |",bass:{bass:"1..1..1.|1..1..a."},drums:{perc:{tanggu:"X..x..x.|X..x..xx",bo:"x.......|........*3",shaker:"xoxoxoxo"}}},C:{bars:8,dyn:.7,chords:"6m9 | 6m9 | 4^9 | 4^9 | 2m9 | 2m9 | 3m7 | 3m7",str:{hold:1,dyn:.85},zh:{div:4,pick:"4.3.2.1.3.2.1.2."},bass:{bass:"1......."},dizi:"0h 3e 6 1'q/ | 3'hv ~h | 0w | 0h 0e 3'e 2' 1' | 6wv | 0w | 0h 0e 7e 5 3 | 7wv |",vc:"6,w | 1w | 1w | 3w | 4w | 2w | 7,w | ~h. 0q |",drums:{perc:{tanggu:"o......."}}}},form:["I","B","C",{s:"B",dyn:.95},"C"],loopFrom:1},fg={id:"snow_morning",title:"很厚的光",bpm:66,key:63,space:"hall",tracks:{pno:{inst:"piano",vol:-4,send:.36,voicing:"keys"},harp:{inst:"harp",vol:-9,pan:-.25,send:.35,voicing:"keys"},str:{inst:"strings",vol:-11,send:.45,voicing:"pad",att:.9},xiao:{inst:"xiao",vol:-5,pan:.12,send:.45},cry:{inst:"crystal",vol:-14,pan:.4,send:.6,oct:1,lead:!1},vc:{inst:"cello",vol:-9,pan:-.2,send:.4,oct:-1},bass:{inst:"bass",vol:-8,send:.05}},sections:{A:{bars:8,dyn:.66,chords:"1add9 | 1add9 | 4^9 | 4^9 | 1/3 | 2m9 | 4^9 | 5s4",pno:"[1,5,]q 0 3'h | 0h 0e 2'e 1'q | [4,1]q 0 6h | 0h 5e 6 1'q | [3,1]q 0 5'h | 4'q. 3'e 1'h | 3'q. 2'e 1'q 6 | 2'h. 0q |",str:{hold:1,dyn:.6},cry:"0w | 0h 0e 5'e 0q | 0w | 0w | 0w | 0w | 0w | 0h 0e 5'e 2'q |"},B:{bars:8,dyn:.78,chords:"4^9 | 5/4 | 3m7 | 6m9 | 2m9 | 5s4 5 | 1add9 | 1add9",harp:{pick:"B.432.32"},str:{hold:1},bass:{bass:"1......."},xiao:"1'h. 6e 1' | 2'q. 1'e 6q 5 | 5h. 3e 5 | 6h. 5e 6 | 1'q. 2'e 3'q 1' | 2'q. 3'e 2'h | 3'wv | ~h. 0q |",vc:"6,h 1 | 7,w | 5,h 7, | 1w | 4h 6, | 1h 7, | 1h 5, | 1h. 0q |"}},form:["A","B",{s:"A",dyn:1.08,with:{harp:{pick:"B...3.2."}}},"B"]},dg=Ja("ayun",{id:"story",title:"从前有个姑娘",bpm:56,space:"wood",tracks:{str:null,hum:null,dum:null,pad:{vol:-17},zh:{vol:-3.5,pan:-.1},xiao:{vol:-7,send:.6}},form:["I",{s:"A",dyn:.92},{s:"B",dyn:.78},"O",{s:"A2",dyn:.9},"O"],loopFrom:1}),ug=Ja("erhai",{id:"erhai_night",title:"洱海（夜）",bpm:76,tracks:{hi:null,perc:null,lead:{inst:"xiao",vol:-4.5},str:{vol:-15},zh:{vol:-12}},form:["I",{s:"A",dyn:.88},"C",{s:"B",dyn:.8},"C"],loopFrom:1}),pg=Ja("shop",{id:"shop_night",title:"有信慢递（炭炉边）",bpm:98,tracks:{kal:null,pno:{vol:-5},gtr:{vol:-7},vc:{vol:-8}},sections:{W:{gtr:{pick:"B...3.2."}},A:{gtr:{pick:"B.......|....3.2.",dyn:.8}}},form:["I",{s:"W",dyn:.95},{s:"B",dyn:.92},{s:"A",dyn:.9}],loopFrom:1}),mg=Ja("oldtown",{id:"oldtown_soft",title:"人民路（清早）",bpm:86,tracks:{yq:null,sx:{inst:"nylon",vol:-3,oct:-1},dizi:{inst:"xiao",vol:-5},perc:{vol:-14}},form:[{s:"I",only:["gtr","bass"]},{s:"C",dyn:.88},{s:"A",dyn:.88},{s:"B",dyn:.85}],loopFrom:1}),bg=Ja("ride",{id:"ride_soft",title:"风火轮（慢慢开）",bpm:98,key:64,tracks:{gtr:null,sx:null,bass:{inst:"bass"},drums:{vol:-13},dizi:{inst:"xiao",vol:-4.5},nyl:{vol:-6.5},har:{vol:-5.5}},form:["H",{s:"A",dyn:.84},{s:"B",dyn:.78,mute:["drums"]},"H"]}),gg=Ja("dye",{id:"ranfang_night",title:"第二道茶",bpm:70,tracks:{beat:null,zh:{vol:-5.5},hl:{vol:-5.5}},form:[{s:"C",dyn:1},{s:"B",dyn:.85},{s:"A",dyn:.86}]}),xg=Ja("shuanglang",{id:"xizhou_night",title:"田埂上的月亮",bpm:78,key:60,tracks:{hum:null,vc:{inst:"hulusi",oct:0,vol:-5,pan:.05},pno:{vol:-7},gtr:{vol:-5}},form:["A2","A"]}),C2=[Jb,eg,tg,Qr,ci,ag,og,sg,ng,ig,rg,lg,cg,hg,fg,dg,ug,pg,mg,bg,gg,xg];var B2={};X(B2,{PHR:()=>_3,compile:()=>P2,parseChord:()=>y3,parseMelody:()=>k3});var v3=[0,0,2,4,5,7,9,11],vg={w:4,h:2,q:1,e:.5,s:.25,x:1/3,y:2/3},m3={"":[0,4,7],m:[0,3,7],7:[0,4,7,10],"^7":[0,4,7,11],m7:[0,3,7,10],"^9":[0,4,7,11,14],m9:[0,3,7,10,14],9:[0,4,7,10,14],6:[0,4,7,9],69:[0,4,7,9,14],m6:[0,3,7,9],s4:[0,5,7],s2:[0,2,7],"7s4":[0,5,7,10],"9s4":[0,5,7,10,14],add9:[0,4,7,14],madd9:[0,3,7,14],h7:[0,3,6,10],o:[0,3,6],o7:[0,3,6,9],"+":[0,4,8],"7b9":[0,4,7,10,13],"7#5":[0,4,8,10],m11:[0,3,7,10,14,17],p:[0,7],"m^7":[0,3,7,11],"^7#11":[0,4,7,11,18]},b3=e=>{let t=0,a=0;for(;e[a]==="#"||e[a]==="b";)t+=e[a++]==="#"?1:-1;return v3[+e[a]]+t};function y3(e){let t=/^([#b]?[1-7])([^/]*)(?:\/([#b]?[1-7]))?$/.exec(e);if(!t||!(t[2]in m3))throw new Error("和弦写错: "+e);let a=b3(t[1]),o=m3[t[2]];return{name:e,root:a,bass:t[3]?b3(t[3]):a,pcs:o.map(s=>(a+s+24)%12),tones:o,minor:o.includes(3),dom:o.includes(4)&&o.includes(10)}}function yg(e,t,a,o){let s=e.split("|").map(i=>i.trim()).filter(Boolean),n=[];for(let i=0;i<a;i++){let r=s[i%s.length];r==="%"&&(r=s[i%s.length-1]);let l=r.split(/\s+/),c=l.map(p=>p.includes(":")?+p.split(":")[1]:null),h=t-c.reduce((p,u)=>p+(u||0),0),f=c.filter(p=>p==null).length,d=0;if(l.forEach((p,u)=>{let m=c[u]??h/f;n.push({b:i*t+d,d:m,ch:y3(p.split(":")[0])}),d+=m}),Math.abs(d-t)>1e-6)throw new Error(`${o} 第${i+1}小节和弦拍数 ${d}≠${t}`)}return n}var wg=/^(?:\(([^)]*)\))?(?:\[([^\]]*)\]|([#b]?)([0-7])([',]*))([whqesxy]?\.?)([/v^*t]*)$/,w3=(e,t,a)=>v3[+t]+(e==="#"?1:e==="b"?-1:0)+12*((a.match(/'/g)||[]).length-(a.match(/,/g)||[]).length),g3=e=>[...e.matchAll(/([#b]?)([1-7])([',]*)/g)].map(t=>w3(t[1],t[2],t[3]));function k3(e,t,a=""){let o=[],s=0,n=1,i=0,r=0,l=!0,c=1;for(let h of e.trim().split(/\s+/)){if(!h)continue;if(h==="|"){if(Math.abs(s-r-t)>1e-6)throw new Error(`${a} 第${i+1}小节 ${(s-r).toFixed(2)} 拍，应为 ${t}`);i++,r=s;continue}if(h==="V"){l=!0;continue}if(h[0]==="@"){c=+h.slice(1)/100;continue}if(h[0]==="~"){let u=n=x3(h.slice(1));if(o.length){let m=o[o.length-1];m.d+=u}s+=u;continue}let f=wg.exec(h);if(!f)throw new Error(`${a} 看不懂: ${h}`);if(f[6]&&(n=x3(f[6])),f[4]==="0"){s+=n,l=!0;continue}let d=f[7],p=f[2]?g3(f[2]):[w3(f[3],f[4],f[5])];o.push({b:s,d:n,ps:p,grace:f[1]?g3(f[1]):null,slide:d.includes("/"),vib:d.includes("v"),acc:d.includes("^"),tongue:d.includes("*")||d.includes("^"),trill:d.includes("t"),br:l,dyn:c}),l=!1,s+=n}if(Math.abs(s-r-t)>1e-6&&Math.abs(s-r)>1e-6)throw new Error(`${a} 末小节 ${(s-r).toFixed(2)} 拍`);return{notes:o,len:s}}var x3=e=>{let t=vg[e[0]];if(!t)throw new Error("时值? "+e);return e[1]==="."?t*1.5:t};function kg(e,t,a,[o,s],n=4){let i=[],r=(e.root+t)%12,l=[...new Set(e.pcs)].map(u=>(u+t)%12);for(let u=o;u<=s;u++)l.includes((u%12+12)%12)&&i.push(u);let c=[e.tones.find(u=>u===3||u===4||u===5||u===2),e.tones.find(u=>u===10||u===11||u===9),e.tones.find(u=>u>=13)].filter(u=>u!=null).map(u=>(e.root+u+t)%12),h=null,f=1e9,d=[],p=u=>{if(d.length===n){let m=0,g=d.map(b=>b%12);for(let b of c)g.includes(b)||(m+=14);m+=(n-new Set(g).size)*5;for(let b=1;b<n;b++){let x=d[b]-d[b-1];x===1?m+=b===n-1?30:9:x===2?m+=3:x>7&&(m+=(x-7)*2),x<4&&d[b-1]<52&&(m+=8)}if(a)for(let b=0;b<n;b++)m+=Math.abs(d[b]-a[b])*1.1;else m+=Math.abs(d[n-1]-(o+s*2)/3)*.5;m+=Math.abs((d[0]+d[n-1])/2-(o+s)/2)*.7,g[0]===r&&(m-=1),m<f&&(f=m,h=d.slice());return}for(let m=u;m<i.length;m++)d.push(i[m]),p(m+1),d.pop()};return p(0),h||i.slice(0,n)}var fi=(e,t)=>t-6+((e-(t-6))%12+12)%12;function di(e){let t=[];for(let a of e.split("|")){let o=/^(.*?)(?:\*(\d+))?$/s.exec(a.trim());for(let s=0;s<+(o[2]||1);s++)t.push(o[1].replace(/\s/g,""))}return t}var _g={X:1,x:.76,o:.5,",":.28,r:.7},Mg={gtr:[52,70],keys:[53,72],pad:[50,70],high:[62,82],low:[43,62],zheng:[57,79]};function P2(e){let{meter:t=4,key:a=62}=e,o=[],s=[],n=[],i=[],r=[],l=$f(Wf(e.id)),c={},h=0,f=0;e.form.forEach((b,x)=>{let v=typeof b=="string"?{s:b}:b,w=e.sections[v.s];if(!w)throw new Error(e.id+" 没有段落 "+v.s);let y=w.meter||t,k=w.bars,M=a+(v.key||0),T=(w.dyn??.8)*(v.dyn??1),z=`${e.id}/${v.s}`;x===(e.loopFrom||0)&&(f=h),i.push({s:v.s,b:h,bars:k,meter:y});let q=60/(v.bpm||w.bpm||e.bpm),E=v.rit??w.rit,C=k*y;for(let H=0;H<C;H+=.5){let N=q;if(E){let j=pt((H-(C-2*y))/(2*y),0,1);N=q*(1+(1/E-1)*j)}r.push([h+H,N])}let R=w.chords?yg(v.chords||w.chords,y,k,z):[];for(let H of R)s.push({b:h+H.b,d:H.d,ch:H.ch,key:M});let P=H=>{let N=R[0];for(let j of R)if(j.b<=H+1e-6)N=j;else break;return N};for(let[H,N]of Object.entries(e.tracks)){let j=v.with&&H in v.with?v.with[H]:w[H];if(!(j==null||v.mute&&v.mute.includes(H)||v.only&&!v.only.includes(H)))for(let K of Array.isArray(j)?j:[j])L(H,N,K)}function L(H,N,j){let K=_3.has(N.inst),U=M+12*(N.oct||0),A=typeof j=="string"?j:j.mel;if(A!=null){let{notes:V,len:le}=k3(A,y,`${z}/${H}`);if(le>C+1e-6)throw new Error(`${z}/${H} 太长 ${le}>${C}`);let ce=j.loop?Math.floor(C/le):1;for(let Y=0;Y<ce;Y++){let ge=null,he=Math.max(...V.map(Ee=>Ee.ps[0])),ye=Math.min(...V.map(Ee=>Ee.ps[0]));for(let Ee=0;Ee<V.length;Ee++){let oe=V[Ee],Ke=h+Y*le+oe.b,Oe=oe.b%y,Zt=V[Ee-1],Nt=he>ye?(oe.ps[0]-ye)/(he-ye):.5,tt=T*oe.dyn*(.8+.12*Nt+(Oe===0?.08:Oe%1===0?.03:-.05))*(oe.acc?1.22:1)*(1+(l()-.5)*.07);tt=pt(tt,.05,1.15);for(let Se of oe.ps)n.push({b:Ke,d:oe.d,midi:U+Se,tid:H,lead:N.lead!==!1&&oe.ps.length===1});if(K){let Se={b:Ke,d:oe.d,midi:U+oe.ps[0],vel:tt,slide:oe.slide,vib:oe.vib,tongue:oe.tongue||Zt&&Zt.ps[0]===oe.ps[0]&&!oe.grace,trill:oe.trill?2:0,grace:oe.grace&&oe.grace.map(ht=>U+ht)};oe.br||!ge?(ge={b:Ke,tid:H,phrase:[Se]},o.push(ge)):ge.phrase.push(Se)}else{let Se=(l()-.5)*(N.jit??.012);if(oe.grace&&oe.grace.forEach((ht,Yt)=>o.push({b:Ke,off:-.055*(oe.grace.length-Yt)+Se,tid:H,midi:U+ht,vel:tt*.6,d:.12})),oe.trill){let ht=N.roll||.085;o.push({b:Ke,tid:H,midi:U+oe.ps[0],vel:tt,d:oe.d,roll:ht,off:Se,ps:oe.ps.map(Yt=>U+Yt)})}else oe.ps.forEach((ht,Yt)=>o.push({b:Ke,off:Se+Yt*(N.strum??.014),tid:H,midi:U+ht,vel:tt*(Yt?.86:1),d:oe.d*(N.gate||1),glide:oe.slide&&Zt?Zt.ps[0]-oe.ps[0]:0,vib:oe.vib}))}}}return}let F=j.div||2,G=Math.round(y*F),fe=T*(j.dyn??1),$=N.jit??.01;if(j.pick||j.hold){let V=j.range||N.range||Mg[N.voicing||"keys"];if(R.forEach((Y,ge)=>{Y.v=kg(Y.ch,M,c[H],V,j.n||4),c[H]=Y.v,c[H].length<4&&j.n===void 0&&(c[H]=null);let he=N.voicing==="gtr"?45:N.voicing==="zheng"?54:43;Y.bass=fi((Y.ch.bass+M)%12,j.bassAt||he),Y.bass5=fi((Y.ch.root+(Y.ch.pcs.includes((Y.ch.root+6)%12)?6:7)+M)%12,he+3),Y.end=Y.b+Y.d}),j.hold){for(let Y of R)Y.v.forEach((ge,he)=>o.push({b:h+Y.b,tid:H,midi:ge+12*(N.oct||0),vel:fe*(he===0||he===Y.v.length-1?.8:.68),d:Y.d,off:he*(j.roll||0),hold:!0})),j.root&&o.push({b:h+Y.b,tid:H,midi:Y.bass,vel:fe*.8,d:Y.d,hold:!0});return}let le=di(j.pick),ce=j.fill&&di(j.fill);for(let Y=0;Y<k;Y++){let ge=ce&&Y===k-1?ce[0]:le[Y%le.length];for(let he=0;he<G;he++){let ye=ge[he%ge.length];if(ye==="."||ye==="0")continue;let Ee=Y*y+he/F,oe=P(Ee),Ke=h+Ee,Oe=(he===0?1.05:he%F===0?.92:.8)*(1+(l()-.5)*.12),Zt=oe.v.length-1,Nt=(()=>{let Se=he+1;for(;Se<G&&ge[Se%ge.length]!==ye&&ge[Se%ge.length]!=="0";)Se++;return Math.min((Se-he)/F,Math.max(.25,oe.end-Ee))})(),tt=(Se,ht,Yt=0,D3=Nt)=>o.push({b:Ke,off:Yt+(l()-.5)*$,tid:H,midi:Se+12*(N.oct||0),vel:pt(ht*fe,.04,1.1),d:D3});if(ye==="B")tt(oe.bass,Oe);else if(ye==="b")tt(oe.bass5,Oe*.85);else if(ye==="P")tt(oe.bass,Oe),tt(oe.v[Zt],Oe*.9,.006);else if(ye==="D"||ye==="d"){let Se=ye==="D"?1:.62;tt(oe.bass,Oe*.8*Se),oe.v.forEach((ht,Yt)=>tt(ht,Oe*(.62+.06*Yt)*Se,.009+Yt*.011))}else if(ye==="U"||ye==="u"){let Se=ye==="U"?1:.6;oe.v.slice(1).reverse().forEach((ht,Yt)=>tt(ht,Oe*(.62-.07*Yt)*Se,Yt*.009))}else if(ye==="C")oe.v.forEach((Se,ht)=>tt(Se,Oe*.72,ht*.006));else if(ye==="x")oe.v.slice(1).forEach((Se,ht)=>tt(Se,Oe*.4,ht*.006,.06));else{let Se=+ye;Se>=1&&tt(oe.v[Math.max(0,Zt-(Se-1))],Oe*(Se===1?.88:.76))}}}return}if(j.bass){let V=di(j.bass),le=j.at||N.at||40;for(let ce=0;ce<k;ce++){let Y=V[ce%V.length];for(let ge=0;ge<G;ge++){let he=Y[ge%Y.length];if(he==="."||he==="0")continue;let ye=ce*y+ge/F,Ee=P(ye),oe=P(Math.min(C-.01,ye+1)),Ke=fi((Ee.ch.bass+M)%12,le),Oe=fi((Ee.ch.root+M)%12,le),Zt=Se=>Ee.ch.tones.find(ht=>Se.includes(ht)),Nt=Ke;if(he==="5")Nt=Oe+(Ee.ch.tones.includes(6)?6:Ee.ch.tones.includes(8)?8:7)-(Oe+7>le+9?12:0);else if(he==="8")Nt=Ke+12;else if(he==="3")Nt=Oe+(Zt([3,4])??5);else if(he==="7")Nt=Oe+(Zt([9,10,11])??12)-0;else if(he==="a"){let Se=fi((oe.ch.bass+M)%12,le);Nt=Se===Ke?Ke+7-12:Se>Ke?Se-2:Se+2;let ht=((Nt-M)%12+12)%12;[0,2,4,5,7,9,11].includes(ht)||(Nt+=Se>Ke?1:-1)}let tt=ge+1;for(;tt<G&&Y[tt%Y.length]===".";)tt++;o.push({b:h+ye,off:(l()-.5)*$*.6,tid:H,midi:Nt,vel:pt(fe*(ge===0?1:.86)*(1+(l()-.5)*.06),0,1.1),d:(tt-ge)/F*(j.gate||.96)})}}return}if(j.perc)for(let[V,le]of Object.entries(j.perc)){let ce=di(le),Y=j.fill&&j.fill[V]&&di(j.fill[V]);for(let ge=0;ge<k;ge++){let he=Y&&ge===k-1?Y[0]:ce[ge%ce.length];for(let ye=0;ye<G;ye++){let Ee=_g[he[ye%he.length]];if(!Ee)continue;let oe={b:h+ge*y+ye/F,off:(l()-.5)*$*.8,tid:H,drum:V,vel:Ee*fe*(1+(l()-.5)*.14),rr:l()*97|0};o.push(oe),he[ye%he.length]==="r"&&o.push({...oe,b:oe.b+.5/F,vel:oe.vel*.75,rr:oe.rr+1})}}}}h+=C});let d=e.swing||.5,p=b=>{let x=Math.floor(b+1e-9),v=b-x;return x+(v<.5?v*2*d:d+(v-.5)*2*(1-d))},u=[0];for(let b=0;b<r.length;b++)u.push(u[b]+r[b][1]*.5);let m=b=>{let x=p(b)*2,v=pt(Math.floor(x),0,r.length-1);return u[v]+(x-v)*.5*r[v][1]},g=o.map(b=>{let x=Math.max(0,m(b.b)+(b.off||0));if(b.phrase){let v=m(b.b),w=b.phrase.map(y=>({...y,t:m(y.b)-v,d:m(y.b+y.d)-m(y.b)}));for(let y of w)delete y.b;return{t:v,tid:b.tid,notes:w,key:e.tracks[b.tid].inst+JSON.stringify(w.map(y=>[+y.t.toFixed(2),+y.d.toFixed(2),y.midi,+y.vel.toFixed(1),y.slide,y.vib,y.tongue,y.trill,y.grace]))}}return{...b,t:x,d:b.d?m(b.b+b.d)-m(b.b):0}}).sort((b,x)=>b.t-x.t);return{id:e.id,song:e,events:g,length:m(h),loopStart:m(f),beats:h,loopBeat:f,sec:m,harmony:s,melody:n,secs:i,once:!!e.once,bpm:e.bpm,meter:t}}var _3=new Set(["dizi","xiao","hulusi","harmonica","cello","hum"]);var wa=Object.fromEntries([...ii,...ri,...T2,...S2,...li,...C2].map(e=>[e.id,e])),M3=new Map;function ta(e){if(!wa[e])return null;let t=M3.get(e);return t||M3.set(e,t=P2(wa[e])),t}var Zr={music:{title:"theme",menu:"theme",main:"theme",credits:"theme_credits",town:"oldtown",night:"oldtown_night",lake:"erhai",erhai_day:"erhai",mountain:"cangshan",moon:"shuanglang",xizhou:"dye",zhoucheng:"dye",ranfang:"dye",maze_moon:"maze_hotel",boss:"battle_boss",final:"battle_final",luoquan:"battle_luoquan",akun:"game_akun",reunion_soft:"rain",luozong:"luo",sea:"seabed"},amb:{lake:"erhai",waves:"erhai",lake_night:["erhai","night"],erhai_night:["erhai","night"],oldtown:"town",crowd:"town",oldtown_night:"town_night",night_street:"town_night",insects:"night",crickets:"night",bird:"birds",cangshan:"mountain",water:"underwater",under:"underwater",seabed:"underwater",shop:"room",dye:"village",xizhou:"village",zhoucheng:"village",fair:"market",gale:"wind_strong"},sfx:{click:"ui_ok",ok:"ui_ok",confirm:"ui_ok",back:"ui_back",cancel:"ui_back",move:"ui_move",tick:"ui_move",open:"ui_open",close:"ui_close",error:"ui_error",type:"text",ding:"phone_ding",notify:"phone_ding",message:"phone_ding",msg:"phone_ding2",send:"phone_send",vibrate:"phone_buzz",phone_buzz_soft:"phone_buzz@.45",pay_ding:"coin",step:"step_stone",meow:"cat_meow",cat:"cat_meow",purr:"cat_purr",paper:"page",page_turn:"page",postmark:"stamp",wax:"seal",pen:"write",typing:"keyboard_burst",door:"door_open",bell:"bell_door",windchime:"bell_wind",chime:"bell_wind",gong:"bell_temple",tea:"pour",water:"splash",crack:"stone_crack",wind:"gust",wind_far:"gust@.4@.8",trike:"ebike_start",ebike:"ebike_start",horn:"ebike_horn",suitcase_loop:"luggage",shutter:"camera",sizzle:"fry",fire:"burn",umbrella_open:"umbrella",print:"print_rub",rub:"print_rub",roll:"ink_roll",join:"quest",tear:"paper_tear",ash:"paper_ash",good:"timing_good",perfect:"timing_perfect",miss:"timing_miss",break:"overload",collapse:"overload",loose:"loosen",shield:"guard",hit:"hit_light",wrench_hit:"wrench",splash_ink:"ink",flower:"skill_flower",snow:"skill_snow",moon:"skill_moon",get:"item",reward:"item"}},zg={akun:{id:"game_akun",bpm:88,url:()=>new URL("./akun_track.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"audio/index.js").href},night:{id:"amu_night",bpm:0,url:()=>new URL("./amu_track_night.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"audio/index.js").href},wind:{id:"amu_wind",bpm:0,url:()=>new URL("./amu_track_wind.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"audio/index.js").href}},h0=(e,t)=>Object.prototype.hasOwnProperty.call(e,t)?e[t]:void 0,H2=()=>globalThis.AudioContext||globalThis.webkitAudioContext,q3=new Set,Co=e=>{q3.add(e)},z3=new Set(["ui_ok","ui_back","ui_move","text","page","stamp","step_stone","phone_ding","seal"]),j2=class{constructor(){this.ctx=null,this.mx=null,this.bank=De,this.cur=null,this.curId=null,this.amb=new Map,this.layers=99,this.muffle=0,this.wind=1,this.space="room",this._want=null,this._wantAmb=null,this._seq=0,this.last=new Map,this.rr=new Map,this.nSfx=0;let t=this,a={music:.8,sfx:.9,amb:.8,master:1};this.vol={};for(let o of Object.keys(a))Object.defineProperty(this.vol,o,{enumerable:!0,get:()=>a[o],set:s=>{a[o]=pt(+s||0,0,1),t._vol()}});this._V=a,this.beatClock={get playing(){return!!t.cur?.playing},get bpm(){return t.cur?.c.bpm||0},get id(){return t.curId},get latency(){let o=t.ctx,s=o?pt(o.outputLatency||o.baseLatency||0,0,.5):0;return this._lt=this._lt==null?s:this._lt+(s-this._lt)*.05},get now(){let o=performance.now()/1e3,s=t.ctx.currentTime-o;if(this._of==null||s>this._of||this._of-s>.4)this._of=s,this._go=null,this._w=null;else{let n=this._w||=[o,s,s];if(n[2]=Math.max(n[2],s),o-n[0]>.5){let i=Math.max(n[1],n[2]);n[0]=o,n[1]=n[2],n[2]=s,this._of-i>.012&&(this._go=i)}if(this._go!=null){let i=Math.min(.05,o-(this._lp||o))*.4;this._of-this._go<=i?(this._of=this._go,this._go=null):this._of-=i}}return this._lp=o,o+this._of},relock(){this._of=null,this._go=null,this._w=null},get t(){return t.cur?t.cur.time(this.now-this.latency):0},get beat(){return this.t*this.bpm/60},get bar(){return Math.floor(this.beat/(t.cur?.c.meter||4))},get phase(){return this.beat%1},get length(){return t.cur?.c.length||0},at(o){return this.t-(performance.now()-o)/1e3}}}unlock(){if(!H2())return Promise.resolve(!1);if(!this.ctx){this.ctx=new(H2())({latencyHint:matchMedia("(pointer:coarse)").matches?.14:"balanced"}),this.mx=new Ka(this.ctx),this.fx=new(H2())({latencyHint:"interactive"}),this.fm=new Ka(this.fx),this._vol(!0);for(let a of[this.mx,this.fm])a.setMuffle(this.muffle,.03);this._timer=setInterval(()=>this._tick(),90),document.addEventListener("visibilitychange",()=>{if(!this._paused)for(let a of[this.ctx,this.fx])document.hidden?a.suspend():a.resume()}),this._bg()}this.fx.state!=="running"&&!this._paused&&this.fx.resume().catch(()=>{});let t=this.ctx.state!=="running"&&!this._paused?this.ctx.resume():Promise.resolve();if(this._want){let[a,o]=this._want;this._want=null,this.music(a,o)}if(this._wantAmb){let[a,o]=this._wantAmb;this._wantAmb=null,this.ambience(a,o)}return Promise.resolve(t).then(()=>!0,()=>!1)}_bg(){let t=Object.keys(Gt),a=[...z3].filter(o=>h0(Gt,o));for(let o of[...a,...t.filter(s=>!a.includes(s))])for(let s=0;s<Gt[o].vars;s++)De.request(this._sfxNeed(o,s),z3.has(o)?1:3);for(let o of["room","wood","hall","alley","valley","dead","water"])De.request(Za(o,this.ctx.sampleRate));for(let o of Object.keys(wa))De.request({key:"c:"+o,sr:8e3,make:()=>(ta(o),new Float32Array(1))});De.request({key:"end:memo",sr:8e3,make:()=>(Qf(),new Float32Array(1))})}_sfxNeed(t,a){return{key:`s:${t}:${a}`,sr:44100,make:()=>rl(t,a),job:["sfx",t,a]}}_vol(t){if(!this.mx)return;let a=this._V;for(let[o,s]of[["music","music"],["sfx","sfx"],["amb","amb"]]){let n=(a[s]/.8)**1.6*a.master;for(let i of[this.mx,this.fm])t?i[o].gain.value=n:i[o].gain.setTargetAtTime(n,i.ctx.currentTime,.05)}}_tick(){if(!this.ctx||this.ctx.state!=="running")return;let t=this.ctx.currentTime;this.cur&&this.cur.pump(t+Ya);for(let a of this.amb.values())a.tick(t)}async music(t,a={}){if(t==null||t==="none"||t==="stop")return this.stop(a.fade??1.5);if(t=ui("music",t)||t,!wa[t]){Co("没有曲子 "+t);return}if(a.layers!=null&&(this.layers=a.layers),!this.ctx){this._want=[t,a];return}if(this.curId===t&&!a.restart){a.layers!=null&&this.setLayers(a.layers);return}let o=++this._seq,s=null;this.curId=t;try{let n=ta(t),i=a.fade??1.5,r=new(Qa.ok?Qa:ea)(this.mx,n,{layers:this.layers});s=r,De.fast++;try{await r.prepare(a.lead??4)}finally{De.fast--}if(o!==this._seq){r.fadeOut(.02);return}for(r.setLayers(this.layers,.02);r.sig&&!r.head;){let h=await r.render(0,2.5,r.lay);if(o!==this._seq){r.fadeOut(.02);return}r.sig(this.layers)===r.sig(r.lay)?r.head=h:r.setLayers(this.layers)}this.cur&&this.cur.fadeOut(i);let l=!this.cur;De.trim(r.keys);let c=this.ctx.currentTime+.09+(a.delay||0)+(l?0:i*.35);return r.start(c,l?Math.min(i,.05):i*.5),this.cur=r,r.onDead=()=>{this.cur===r&&this.music(this.curId,{restart:!0,fade:.8})},r.pump(this.ctx.currentTime+Ya),c}catch(n){console.warn("[audio] "+t,n);try{s?.fadeOut(.02)}catch{}if(o!==this._seq)return;if(this.curId=this.cur?.c.id??null,Qa.ok)return Qa.off=1,this.music(t,a)}}stop(t=1.5){this._seq++,this._want=null,this.curId=null,this.cur&&(this.cur.fadeOut(t),this.cur=null)}async preload(t){De.fast++;try{for(let a of[].concat(t)){let o=ta(ui("music",a)||a);if(!o){Co("没有曲子 "+a);continue}let s=new Map;for(let n of o.events){let i=De.constructor.need(n,o.song.tracks);s.set(i.key,i)}await Promise.all([...s.values()].map(n=>De.request(n,1).done))}}finally{De.fast--}}track(t){let a=h0(zg,t);if(!a)return Co("没有伴奏 "+t),Promise.resolve();if(!this.ctx)return Promise.resolve();if(this._trk?.name===t)return this._trk.p;let o=(async()=>{let{mp3:n,len:i,gain:r}=await Et(a.url()),l=atob(n),c=new Uint8Array(l.length);for(let f=0;f<l.length;f++)c[f]=l.charCodeAt(f);let h=await new Promise((f,d)=>{this.ctx.decodeAudioData(c.buffer,f,d)?.catch?.(d)});return{name:t,id:a.id,bpm:a.bpm,buf:h,gain:r,len:i,skip:h.duration-i>.02?.025:0}})(),s=this._trk={name:t,p:o};return o.catch(()=>{this._trk===s&&(this._trk=null)}),o}akunTrack(){return this.track("akun")}dropTrack(){this._trk=null}async playTrack(t,{from:a=0,lead:o=.35,keep:s=!1}={}){this._seq++,this._want=null,this.cur&&this.cur.fadeOut(.4),this.curId=t.id;let n=this.cur=new ni(this.mx,t),i=this.ctx.currentTime+o;return n.start(i,a),s||(this._trk=null),i}_hitNeed(t){return h0(Gt,t)?this._sfxNeed(t,0):h0(d0,t)?De.constructor.need({drum:t,rr:0}):null}async readyHits(t){this.ctx&&(await Promise.all([...t.map(a=>this._hitNeed(a)),Za("alley",this.ctx.sampleRate),Za("alley",this.fx.sampleRate)].filter(Boolean).map(a=>De.request(a,0).done)),this.mx.reverb("alley","sfx"),this.fm.reverb("alley","sfx"))}hit(t,{at:a,vol:o=1,rate:s=1,pan:n=0,far:i=0}={}){let r=a===void 0?this.fx:this.ctx,l=a===void 0?this.fm:this.mx;if(!r||r.state!=="running")return;let c=this._hitNeed(t);if(!c){Co("没有鼓 "+t);return}let h=De.get(c.key);if(!h){De.request(c,0);return}let f=r.createBufferSource(),d=r.createGain();f.buffer=De.buffer(r,h),f.playbackRate.value=s,d.gain.value=o*(h0(Gt,t)?Math.pow(10,(Gt[t].vol+6)/20):d0[t].trim),f.connect(d);let p=d;n&&(p=r.createStereoPanner(),p.pan.value=pt(n,-1,1),d.connect(p)),p.connect(l.sfx);let u=r.createGain();return u.gain.value=i||.1,p.connect(u).connect(l.reverb("alley","sfx")),f.onended=()=>{d.disconnect(),p.disconnect(),u.disconnect()},f.start(Math.max(a??0,r.currentTime)),{stop:()=>{try{d.gain.setTargetAtTime(0,r.currentTime,.012),f.stop(r.currentTime+.08)}catch{}}}}async jingle(t){if(!this.ctx)return;let a=ta(ui("music",t)||t);if(!a)return Co("没有曲子 "+t);let o=new ea(this.mx,a,{gain:1/.35});return await o.prepare(9),this.duck(!0),o.start(this.ctx.currentTime+.05,0),o.pump(1/0),new Promise(s=>setTimeout(()=>{this.duck(!1),o.fadeOut(1),s()},a.length*1e3))}warm(t){if(this.ctx)for(let a of t){let o=h0(Gt,a)?a:String(h0(Zr.sfx,a)||"").split("@")[0];if(h0(Gt,o))for(let s=0;s<Gt[o].vars;s++)De.request(this._sfxNeed(o,s),1)}}sfx(t,a={}){let o=this.fx,s=this.fm;if(!o||o.state!=="running")return;t==="step"&&a.surface&&(t="step_"+a.surface);let[n,i=1,r=1]=String(h0(Gt,t)?t:h0(Zr.sfx,t)||t).split("@");t=n;let l=h0(Gt,t);if(!l){Co("没有音效 "+t);return}let c=o.currentTime,h=this.last.get(t)||0;if(c-h<.022&&!a.delay||(this.last.set(t,c),this.nSfx>40))return;let f=0;if(l.vars>1){let y=this.rr.get(t)??-1;do f=Math.random()*l.vars|0;while(f===y);this.rr.set(t,f)}let d=this._sfxNeed(t,f),p=De.get(d.key);if(!p){if(a._w)return;let y=performance.now();De.request(d,0).done.then(()=>{performance.now()-y<(/step|ui_|text|^page|dong|^da$|hit|timing/.test(t)?160:900)&&De.get(d.key)&&(this.last.delete(t),this.sfx(t,{...a,_w:1}))});return}let u=De.buffer(o,p),m=o.createBufferSource(),g=o.createGain();m.buffer=u,m.playbackRate.value=(a.rate||1)*+r*(l.vars>1?.97+Math.random()*.06:1),g.gain.value=Math.pow(10,(l.vol+6)/20)*(a.vol??1)*+i,m.connect(g);let b=g;if(a.pan){let y=o.createStereoPanner();y.pan.value=pt(a.pan,-1,1),g.connect(y),b=y}let x=a.bus==="amb"?"amb":"sfx";b.connect(s[x]);let v=null,w=a.far?.5:l.rev;return w>.02&&(v=o.createGain(),v.gain.value=w,b.connect(v).connect(s.reverb(l.space||this.space,x))),this.nSfx++,m.onended=()=>{this.nSfx--,g.disconnect(),b.disconnect(),v?.disconnect()},m.start(c+(a.delay||0)),{stop:(y=.05)=>{try{g.gain.setTargetAtTime(0,o.currentTime,y/3),m.stop(o.currentTime+y*2)}catch{}}}}ambience(t,a={}){let o=[].concat(t??[]).filter(n=>n&&n!=="none").flatMap(n=>ui("amb",n)||(Co("没有环境声 "+n),[]));if(o=[...new Set(o)],!this.ctx){this._wantAmb=[t,a];return}let s=a.fade??2.5;for(let[n,i]of this.amb)o.includes(n)||(i.stop(s),this.amb.delete(n));for(let n of o)if(!this.amb.has(n)){let i=new Yf(n,this);this.amb.set(n,i),i.start(s)}}setMuffle(t,a=1){this.muffle=pt(+t||0,0,1),this.mx?.setMuffle(this.muffle,a),this.fm?.setMuffle(this.muffle,a)}setLayers(t,a=1.5){this.layers=t??99,this.cur?.setLayers(this.layers,a)}setWind(t){this.wind=pt(+t||0,0,2.5);for(let a of this.amb.values())a.nextW=0}setSpace(t){this.space=t}duck(t,a=.4){if(!this.mx)return;let o=t===!0?.35:t===!1||t==null?1:pt(t,0,1);this.mx.duckG.gain.setTargetAtTime(o,this.ctx.currentTime,a/3)}pause(){return this._paused=!0,this.fx?.suspend(),this.ctx?.suspend()}resume(){return this._paused=!1,this.fx?.resume(),this.ctx?.resume()}get unknown(){return[...q3]}get ids(){return{music:Object.keys(wa),sfx:Object.keys(Gt),ambience:Object.keys(wi)}}},T3=new j2,qg=T3;function E3(e="game_akun",{tracks:t=["har","lead"],minGap:a=.33,lanes:o=4}={}){let s=ta(e),n=new Map;for(let f of t)for(let d of s.melody)if(d.tid===f){let p=Math.round(d.b*100);n.has(p)||n.set(p,d)}let i=[...n.values()].sort((f,d)=>f.b-d.b),r=[],l=-9,c=1,h=null;for(let f of i){let d=s.sec(f.b),p=Math.abs(f.b%1)<.01;if(d-l<a-.001){if(!(p&&r.length&&!r[r.length-1].on)||d-(r[r.length-2]?.t??-9)<a)continue;r.pop()}let u=h==null?1:c+Math.sign(f.midi-h)*(Math.abs(f.midi-h)>4?2:f.midi===h?0:1);u<0&&(u=1),u>=o&&(u=o-2);let m=s.sec(f.b+f.d)-d;r.push({t:+d.toFixed(3),lane:u,len:f.d>=2?+(m*.8).toFixed(3):0,on:p}),c=u,h=f.midi,l=d}for(let f=0;f<r.length-1;f++)r[f].len&&(r[f].len=+Math.min(r[f].len,r[f+1].t-r[f].t-.3).toFixed(3),r[f].len<.5&&(r[f].len=0));return r.map(({on:f,...d})=>d)}var Tg=E3();async function Eg(e,{seconds:t,layers:a=99,solo:o=null,muffle:s=0,sr:n=44100,gain:i=1,from:r=0}={}){let l=ta(e),c=t||l.length+3,h=new OfflineAudioContext(2,Math.ceil(c*n),n),f=new Ka(h);s&&f.setMuffle(s,.03);let d=new ea(f,l,{layers:a,solo:o,gain:i});d.start(0,0),d.pump(Ya,!0);for(let u=1;u<c-.1;u++)h.suspend(u).then(()=>{d.pump(u+Ya,!0),h.resume()});let p=await h.startRendering();for(let u of De.map.values())u.data?.bufs.delete(h);return p}async function Sg(e,t=32e3){let a=ta(e),o=Object.keys(a.song.tracks),s=a.length+1,n=new OfflineAudioContext(o.length,Math.ceil(s*t),t),i=new ea(new Ka(n,n.createGain()),a),r=n.createChannelMerger(o.length);o.forEach((l,c)=>{let h=n.createGain();h.channelCount=1,h.channelCountMode="explicit",i.trk[l].l.connect(h).connect(r,0,c)}),r.connect(n.destination),i.start(0,0),i.pump(Ya,!0);for(let l=1;l<s-.1;l++)n.suspend(l).then(()=>{i.pump(l+Ya,!0),n.resume()});return{ids:o,buf:await n.startRendering()}}function Rg(e,t=0){return yi(rl(e,t))}function ui(e,t){let a={music:wa,amb:wi,sfx:Gt}[e];if(h0(a,t))return t;let o=h0(Zr[e],t);return o&&[].concat(o).every(s=>h0(a,s.split("@")[0]))?o:null}var F2={};X(F2,{default:()=>Ag});var Ag={type:"text",page:"page",paper:"page",open:"ui_open",stamp:"stamp",chapter:"gust",item:"item",print:"print_peel",join:"levelup",pen:"write",confirm:"ui_ok",msg:"phone_ding",send:"phone_send",tick:"ui_move",wood:"ui_choice",roll:"ink_roll",rub:"print_rub",drip:"drip",eat:"eat",emote:"ui_move",quest:"quest",meow:"cat_meow",dong:"rhythm_hit",da:"rhythm_hit"};var O2={};X(O2,{default:()=>Cg});var Cg={id:"_title",name:"",size:[80,50],tod:"dawn",wind:[1,-.2,.45],camera:{dist:15,pitch:30,horizon:.34},bounds:null,spawns:{default:{x:0,z:1,face:"n"}},build(e){let{THREE:t,env:a,scene:o,rng:s}=e,{fbm2:n,smoothstep:i}=a,r=b=>.5+(n(b*.09,1,2,3)-.5)*5+Math.max(0,b-6)*-.12;e.height((b,x)=>{let v=x-r(b);return v>0?i(0,6,v)*.5:Math.max(-2.6,v*.22)}),o.add(a.makeGround({layers:["grass","dirt","sand","gravel"],apron:0,splat:(b,x)=>{let v=x-r(b);return{sand:1-i(.3,2.4,v),dirt:i(.6,.75,n(b*.16,x*.16,9,3))*.5}}}));let l=new t.MeshStandardMaterial({color:"#a88a66",roughness:.9}),c=new t.MeshStandardMaterial({color:"#5e4a38",roughness:.9}),h=[],f=56,d=new t.InstancedMesh(new t.BoxGeometry(1.9,.07,.245),l,f),p=new t.Matrix4,u=5;for(let b=0;b<f;b++)d.setMatrixAt(b,p.makeRotationZ((s()-.5)*.02).setPosition(u+(s()-.5)*.07,.22,2-b*.27));d.castShadow=d.receiveShadow=!0,o.add(d);for(let b=1.4;b>-13;b-=2.1)for(let x of[-1,1]){let v=new t.Mesh(new t.CylinderGeometry(.085,.1,2.4,8),c);v.position.set(u+x*.93,-.5,b),v.castShadow=!0,o.add(v),h.push({x:u+x*.93,z:b,r:.11})}let m=new t.Group,g=(b,x,v,w,y,k)=>{let M=new t.Mesh(new t.BoxGeometry(b,x,v),c);M.position.set(w,y,k),M.castShadow=!0,m.add(M)};g(1.3,.07,.42,0,.45,0),g(1.3,.3,.05,0,.8,.2);for(let b of[-.55,.55])g(.07,.45,.07,b,.22,-.15),g(.07,.95,.07,b,.47,.2);m.position.set(u,.25,-11.6),o.add(m),o.add(a.makeWater({level:-.25,posts:h}),a.makeSky(),a.makeFarShore(),a.makeMountains(),a.makeClouds({count:7})),o.add(a.makeGrass({area:{x:0,z:9,w:70,d:18},density:6,height:.3,mask:(b,x)=>i(1.4,3.4,x-r(b)),flowers:{density:.5,colors:["#f0a9c4","#f1d25c"]}})),o.add(a.makeGrass({area:{x:0,z:0,w:60,d:12},density:2.2,height:1.15,blades:5,spread:.2,stiff:1.3,seed:4,colors:["#6b7434","#a9a452","#e2cf92"],mask:(b,x)=>{let v=x-r(b);return Math.abs(b-u)<2.4?0:i(-1.6,-.2,v)*i(1.8,.4,v)*i(.45,.6,n(b*.22,x*.22,5,2))}}))},after(e){e.cam.focus({x:1.6,y:0,z:-4},{dist:17,pitch:27,horizon:.36,time:.01}),e.cam.pullBack(.35,14)}};var $2={};X($2,{default:()=>Lg});function Lg(e){let t=e.registerCall;t("zhouyi_postbag",a=>{a.setOutfit("postbag"),a.ui.snd("confirm")}),t("redlight_map_open",Hg),t("redlight_map_close",R3),t("env_show",Pg),t("env_hide",S3),t("p0_card",Bg),t("to_title",a=>{let o=()=>{if(a.story.running)return void setTimeout(o,60);!a.opts.fast&&!a.opts.autoplay&&a.toTitle(!1)};setTimeout(o,60)}),t("postcard_front",jg),t("credits",Ig)}var pi=null;function Pg(e,t="zhouyi"){S3(e,!0);let a=e.ui.envelope(t),o=_("div.envpeek",a),s=[...a.querySelectorAll(".ret")];for(let h of s)h.style.visibility="hidden";e.ui.root.append(o),e.ui.snd("paper");let n=e.ui.dialog.log.length,i=0,r=0,l=h=>{for(let f=0;f<h&&r<s.length;f++){let d=s[r++];setTimeout(()=>{d.style.visibility="",d.animate([{scale:2.1,opacity:0},{scale:.94,opacity:1,offset:.7},{scale:1}],190),e.ui.snd("stamp",{vol:.5,rate:.9+Math.random()*.2})},e.opts.fast?0:f*170)}},c=setInterval(()=>{let h=e.ui.dialog.log;for(;n<h.length;n++)/收件人正忙/.test(h[n].text)&&l([2,3,9][Math.min(2,i++)])},80);pi={el:o,id0:c}}function S3(e,t){if(!pi)return;clearInterval(pi.id0);let{el:a}=pi;pi=null,a.classList.add("bye"),setTimeout(()=>a.remove(),500),t||e.ui.snd("paper")}function Bg(e){let t=(a,o)=>_("div.r",_("span",a),_("b",o));return e.ui.card(".p0",_("div.lift",_("div.p0b",_("div.hd",_("b","P0"),_("span","异常工单　订单 #0000001")),_("div.bd",t("状态","已配送 3650 天，未签收"),t("寄件人","周逸"),t("收件人","周逸"),t("寄出地","大理·有信慢递"),t("处理要求","收件人本人到场")),_("div.ft",_("i","转派"),_("i","关闭")))),{minMs:900,hint:"轻点继续"})}var Cs=null,Dg=[[94,420],[150,420],[150,330],[262,318],[262,226],[372,214],[372,120],[498,108]];function Hg(e){R3(e,!0);let t=_("div.redmap",_("div.lift",Ut(`<svg viewBox="0 0 560 480"><defs><radialGradient id="oil"><stop offset="0" stop-color="#a87a30" stop-opacity=".34"/><stop offset=".8" stop-color="#a87a30" stop-opacity=".2"/><stop offset="1" stop-color="#a87a30" stop-opacity="0"/></radialGradient></defs>
    <path d="M12 20L180 9 356 18 548 8 541 160 552 318 544 470 372 462 190 473 9 466 17 300 8 150Z" fill="#e9d7ae"/><path d="M12 20L180 9 356 18 548 8 541 160 552 318 544 470 372 462 190 473 9 466 17 300 8 150Z" fill="none" stroke="#8a6a38" stroke-width="2"/>
    <path d="M185 10L190 472M10 238L550 232" stroke="#b7975c" stroke-width="1.6" opacity=".6"/><circle cx="440" cy="380" r="62" fill="url(#oil)"/><circle cx="112" cy="96" r="40" fill="url(#oil)"/><circle cx="330" cy="60" r="26" fill="url(#oil)"/>
    <path class="way" d="M${Dg.map(p=>p.join(" ")).join("L")}" fill="none" stroke="#1f3a5f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/><g class="lts" font-family="WenKai,serif" font-weight="700"></g>
    <g fill="#3a2f22" font-family="WenKai,serif"><path d="M50 408h40v26h-40z" fill="none" stroke="#1f3a5f" stroke-width="3.5"/><path d="M44 410L70 392 96 410" fill="none" stroke="#1f3a5f" stroke-width="3.5"/><text x="70" y="456" text-anchor="middle" font-size="19">站点</text><text x="505" y="86" text-anchor="middle" font-size="19">送到</text></g></svg>`)));e.ui.root.append(t);let a=t.querySelector(".lts"),o=t.querySelector(".way"),s="http://www.w3.org/2000/svg",n=Ne(41),i=e.ui.dialog.log.length,r=0,l=p=>{o.style.strokeDashoffset=100-p},c=p=>{let u=document.createElementNS(s,"g");u.innerHTML=p,u.setAttribute("class","pop1"),a.append(u),e.ui.snd("pen",{vol:.5})},h=(p,u,m,g=16,b=-14,x)=>c(`<circle cx="${p}" cy="${u}" r="${x?13:10}" fill="#c8402f" stroke="#1c1a1a" stroke-width="2.6"/><text x="${p+g}" y="${u+b}" font-size="${x?38:25}" fill="#c8402f">${m}</text>`),f=[[/四十秒/,()=>{l(20),h(150,420,40,16,26)}],[/五十五/,()=>{l(38),h(150,330,55,-40,-16)}],[/画了一根甘蔗/,()=>c('<path d="M196 372L214 296M200 354l11 3M204 338l11 3M208 322l11 3" stroke="#5d7a52" stroke-width="6" stroke-linecap="round"/><path d="M214 296q12-20 24-14M214 296q-6-20-18-20" stroke="#5d7a52" stroke-width="3" fill="none"/>')],[/三十五/,()=>{l(58),h(262,226,35,-40,-12)}],[/^七十八。/,()=>{l(80),h(372,214,78,20,32,!0)}],[/四十一个路口/,()=>{l(100);for(let p=0;p<37;p++)setTimeout(()=>{if(!Cs)return;let u=36+n()*480,m=36+n()*400;u<170&&m<165&&(m+=170),c(`<circle cx="${u}" cy="${m}" r="4.6" fill="#c8402f" stroke="#1c1a1a" stroke-width="1.4"/><text x="${u+8}" y="${m+5}" font-size="13" fill="#6a4a30">${20+n()*70|0}</text>`)},e.opts.fast?0:p*90)}],[/列了个竖式/,()=>c('<g fill="#1f3a5f" font-size="17"><text x="62" y="76">2 3 7 8</text><text x="46" y="98">÷　　4 1</text><path d="M42 108h96" stroke="#1f3a5f" stroke-width="2.4"/></g>')],[/等灯五十八秒/,()=>c('<text x="64" y="146" font-size="40" fill="#1f3a5f">58</text>')],[/这是我的啊/,()=>c('<path d="M50 130c-4-30 78-40 84-10 4 32-80 44-86 8" fill="none" stroke="#c8402f" stroke-width="4" stroke-linecap="round"/>')]],d=setInterval(()=>{let p=e.ui.dialog.log;for(;i<p.length;i++)for(;r<f.length&&f.slice(r).some(([u])=>u.test(p[i].text));){let u=f.findIndex(([m],g)=>g>=r&&m.test(p[i].text));f[u][1](),r=u+1}},120);Cs={el:t,id:d},l(4),e.ui.snd("paper")}function R3(e,t){if(!Cs)return;clearInterval(Cs.id);let{el:a}=Cs;Cs=null,a.classList.add("bye"),setTimeout(()=>a.remove(),600),t||e.ui.snd("paper")}function jg(e){let t=Math.min(innerWidth*.9,560,innerHeight*1.15),a=t*.68,[o,s]=yt(t,a),n=t/560,i=Ne(77);s.scale(n,n),s.fillStyle="#f3ecdc",s.fillRect(0,0,560,381),s.save(),s.beginPath(),s.rect(20,20,520,341),s.clip();let r=s.createLinearGradient(0,20,0,200);r.addColorStop(0,"#8aa0ae"),r.addColorStop(1,"#d8d4c2"),s.fillStyle=r,s.fillRect(0,0,560,210);for(let l=0;l<3;l++){s.fillStyle=["#8fa3ad","#64808c","#3f5c68"][l],s.beginPath(),s.moveTo(0,220);for(let c=0;c<=560;c+=34)s.lineTo(c,130+l*26-i()*44-Math.sin(c/90+l)*12);s.lineTo(560,220),s.fill()}s.fillStyle="#4b7486",s.fillRect(0,206,560,180),s.strokeStyle="rgba(232,240,236,.7)";for(let l=0;l<70;l++){let c=212+i()*150,h=i()*560;s.lineWidth=1+(c-206)/70,s.beginPath(),s.moveTo(h,c),s.lineTo(h+10+i()*40,c),s.stroke()}s.strokeStyle="rgba(28,38,46,.5)",s.lineWidth=1.5;for(let l=0;l<130;l++){let c=i()*580,h=i()*360;s.beginPath(),s.moveTo(c,h),s.lineTo(c-7,h+22),s.stroke()}for(let l=0;l<9;l++){let c=i()*560,h=i()*380,f=18+i()*60,d=s.createRadialGradient(c,h,f*.3,c,h,f);d.addColorStop(0,"rgba(243,236,220,.34)"),d.addColorStop(.86,"rgba(243,236,220,.2)"),d.addColorStop(.93,"rgba(60,80,90,.34)"),d.addColorStop(1,"rgba(60,80,90,0)"),s.fillStyle=d,s.fillRect(c-f,h-f,2*f,2*f)}return s.restore(),s.fillStyle="rgba(243,236,220,.9)",s.font="700 30px WenKai,serif",s.fillText("洱海",44,64),s.font="16px WenKai,serif",s.fillText("雨天",46,88),e.ui.snd("paper"),e.ui.card(".pcard",_("div.lift",{style:{transform:"rotate(-3deg)",animation:"rise .8s"}},o),{minMs:900,hint:"翻过来"})}async function Ig(e){let{ui:t}=e,a=(u,m)=>_("div.cr",_("span",u),_("b",m)),o=(u,...m)=>_("div.cs",_("h4",u),m),s=u=>{try{return _("div.cp",I0(u,"smile",260))}catch{return null}},n=_("div.roll",_("div.ct",Us("title_v",0,Math.min(300,innerHeight*.5),{light:!0,seal:!1})||_("b","等风停")),o("出场",a("一个请到假的人","周逸"),a("会算账","杨小满"),a("来得早","阿云"),a("从不输","董阿奶")),s("xiaoman"),o("签收",a("卖唱，暂停营业","阿坤"),a("一千种蓝","杨素芬"),a("睡着了","陆一鸣"),a("有信","石骡子")),s("akun"),o("也在",a("淋着雨","罗荃"),a("烤乳扇","大鹏"),a("听主任的","段三爷"),a("主任","主任"),a("见过太阳了","小林")),s("duansanye"),o(`《${e.S.flags.song||"等风停"}》`,t.pool("lyric_song").map(u=>_("p",u)),_("p",{style:{opacity:.6}},"词曲　阿坤　　鼓　阿木（寄来的）")),o("猫",_("p",qa.map(u=>u.name).join("　"))),o("没有出场",_("p","急　尽快　在吗"),_("p","今晚能给吗")),o("地点",_("p","大理　深圳")),_("div.cs.last",Jt({mid:"妥投",size:120,color:"#f3ecdc",waves:!1,rot:-8}),_("p","谢谢你来取信。"))),i=_("div.mini.cred",n);t.root.append(i),e.audio.music("credits",{fade:2});let r=!1,l=innerHeight,c=1,h=performance.now(),f=h,d=t.layer("mini",{repeat:!0,key:u=>{u==="back"&&performance.now()-f>2500&&(r=!0),u==="ok"&&(c=5)},keyup:()=>{c=1}});i.addEventListener("pointerdown",()=>{c=5});for(let u of["pointerup","pointercancel"])i.addEventListener(u,()=>{c=1});let p=()=>-(n.offsetHeight-innerHeight*.62);for(;!r&&l>p()&&!(t.opts.fast&&t.opts.autoplay);){await new Promise(requestAnimationFrame);let u=performance.now(),m=Math.min(50,u-h);h=u,l-=m*.042*c,n.style.transform=`translateY(${l.toFixed(1)}px)`}r||await e.hold(3.5),e.ui.isBlack&&!e.ui.isBlack()&&await e.ui.fade("out",.1),d(),i.classList.add("bye"),await at(t.opts.fast?0:600),i.remove()}var W2={};X(W2,{default:()=>Fg});var Fg={akun:{from:"阿木",to:"阿坤",addr:"大理古城 人民路",date:"五年前 冬",paper:"line",env:{returns:10},sign:"阿木",body:`阿坤：

瓷砖店生意可以。上礼拜铺一个卫生间，铺着铺着，手自己敲起来了。
就是你那个副歌。

当时我说，等你词写完我再打。这话说错了，应该我先打。

咚　咚哒　咚咚哒　（空）　咚哒

空的那一下别填，那是给你换气的。
词没写完你就哼。

又：你要是装修，给你七折。`},sufen:{from:"杨小满",to:"杨素芬",addr:"喜洲镇 周城村 杨家染坊",date:"二〇一六年八月三十日",paper:"graph",env:{returns:9},sign:"小满",body:`妈：

我走了。你不要来火车站，来了我就走不成了。

这里没有什么不好。是我昨天看你洗手，洗了很久，手还是蓝的。我就在门后面看，没有叫你。

我怕我像你一样，一辈子只染一种蓝。

说完了。我知道难听。你要是生气，等我回来再骂。

柜子上那罐水果糖我拿走了。`},luyiming:{from:"陆建国",to:"陆一鸣",addr:"大理 苍山 半山腰",date:"三年前 秋",paper:"line",env:{returns:10},sign:"爸",body:`一鸣：

没什么事，就是想起你了。`},shiluozi:{from:"",to:"玉局峰上的人",addr:"玉局峰",date:"",paper:"stone",env:{returns:40,worn:!0},slow:1.35,hush:!0,sign:"",body:`你每回吹，水都往我这边挤，怪沉的。

别吹了。手酸不酸？

你当你一回都没见着我。

云落下来，就是雨。

这一千二百年，每一场雨，
我都收到了。`},zhouyi:{from:"周逸",to:"周逸",addr:"以后的地址，还不知道",date:"十年前 十一月",paper:"line",env:{returns:10,stain:!0},hold:!0,sign:"周逸（二十二岁）",body:`你要是专程来取这封信的，说明你终于请到假了，恭喜。

我没什么要紧事。

今天洱海风很大。我吃了两个喜洲粑粑，坐了一下午，一次都没想以后。

明天去深圳报到，听说公司能看见海。

不知道你现在还会不会这样坐着。
会的话，就不用回信了。`},sanye:{from:"杨小满",to:"姓周的",addr:"当面",date:"今年 夏",paper:"graph",env:{returns:0},sign:"",body:`姓周的：

你好。（划掉。不好。）
我先自我介绍，我是粤海二站的站长，你关掉的那个。

第一，系统说我们站慢。电梯最慢的三栋楼都归我们，你们C座中午等电梯要七分钟。你天天坐，你不知道？

第二，深南大道那个灯，七十五秒。我拿秒表掐的，掐了一个礼拜，保安以为我要偷井盖。

第三，老陈跑了六年，一次投诉都没有，系统给他打的分是"中"。中你个头。

第四，你回我"收到"。收到了你倒是看啊。

第五，大鹏到今天还说是他自己不小心。我最气的就是这个。

你肯定要跟我讲道理。你讲一句我顶一句，我都练过了。

第六，没有了。我气忘了。

█████████████`},postcard:{from:"洱海底下",to:"周逸",addr:"深圳 南山",date:"有雨",paper:"blue",env:{returns:0},hand:"ayun",sign:"阿云",body:`周逸：

水底下很好。他睡觉占地方。

大鹏的乳扇，我又数了一遍，是四十三串。烦你替我改。

下回下雨，劳你出来站一站。

又：海底看得清了。从前看不清，是我自己在上头，挡着光。`}};var N2={};X(N2,{ITEMS:()=>$g,TASTE:()=>Og});var f0=(e,t=0)=>(a,o,s,n)=>s.forEach(i=>{a.heal(i,e*n,o,!0),t&&a.addBang(i,-Math.round(t*n))}),Og={ku:"苦",tian:"甜",wei:"回味"},$g={kucha:{name:"烤苦茶",taste:"ku",to:"ally",price:12,desc:"绷降三十五。",flavor:"罐子烤得噼啪响，喝下去人也噼啪响。",use:f0(.08,35)},meishi:{name:"冰美式",taste:"ku",to:"ally",price:18,desc:"立刻轮到他，但绷加十五。",flavor:"南山带来的习惯。凉茶治上火，它治上班。",use:(e,t,a)=>a.forEach(o=>{e.clearStatus(o,"kun"),e.pull(o),e.addBang(o,15)})},kugua:{name:"凉拌苦瓜",taste:"ku",to:"party",price:30,desc:"全队绷降十八。",flavor:"没人爱吃。每次都光盘。",use:f0(.05,18)},yuxingcao:{name:"折耳根",taste:"ku",to:"enemy",price:15,desc:"塞给敌人：困一回合。头目只会愣半轮。",flavor:"爱的人很爱。它显然不是。",use:(e,t,a)=>a.forEach(o=>e.stun(o))},kudingcha:{name:"苍山苦丁",taste:"ku",to:"ally",price:26,desc:"绷清零，解除困、烦。",flavor:"一口下去，前半生都清楚了。",use:(e,t,a)=>a.forEach(o=>{e.addBang(o,-100),e.cleanse(o)})},rushan:{name:"烤乳扇",taste:"tian",to:"ally",price:14,desc:"回四成心力。",flavor:"大鹏烤的。卷起来像一封信。",use:f0(.4)},baba:{name:"喜洲粑粑",taste:"tian",to:"ally",price:20,desc:"回六成心力，绷降十。",flavor:"甜的咸的？这是个能打起来的问题。",use:f0(.6,10)},xianhuabing:{name:"鲜花饼",taste:"tian",to:"party",price:32,desc:"全队回两成五心力。",flavor:"每个游客买三盒。每个办公室剩两盒。",use:f0(.25)},tiancha:{name:"核桃甜茶",taste:"tian",to:"party",price:38,desc:"全队回两成心力，绷降十。",flavor:"红糖、核桃、乳扇丝。第二道。",use:f0(.2,10)},diaomei:{name:"雕梅",taste:"tian",to:"ally",price:16,desc:"回两成五心力，闲加一。",flavor:"一颗梅子上刻一朵花。闲人干的，所以加闲。",use:(e,t,a,o)=>{f0(.25)(e,t,a,o),e.addXian(1)}},bingfen:{name:"玫瑰冰粉",taste:"tian",to:"ally",price:12,desc:"回三成心力，解除烦。",flavor:"晃一下，心也晃一下。",use:(e,t,a,o)=>{f0(.3)(e,t,a,o),a.forEach(s=>e.cleanse(s))}},huiweicha:{name:"回味茶",taste:"wei",to:"party",price:45,desc:"全队回一成五，绷降十五。",flavor:"蜂蜜、花椒、姜。第三道。喝完要坐一会儿。",use:f0(.15,15)},suanlayu:{name:"酸辣鱼",taste:"wei",to:"party",price:48,desc:"全队回三成心力。",flavor:"段三爷说鱼是买的。「主任」不信。",use:f0(.3)},junzi:{name:"炒菌子",taste:"wei",to:"ally",price:28,desc:"回五成。有两成机会看见小人：攻击翻倍，但困一回合。",flavor:"炒熟，炒熟，炒熟。",use:(e,t,a,o)=>{f0(.5)(e,t,a,o),a.forEach(s=>{e.rng()<.2&&(e.addStatus(s,"jin",9),e.addStatus(s,"kun",1),e.say(s,"好多小人……在跳舞……"))})}},erkuai:{name:"烤饵块",taste:"wei",to:"ally",price:15,desc:"回三成五心力，护两回合。",flavor:"抹酱，夹油条。扛饿，也扛揍。",use:(e,t,a,o)=>{f0(.35)(e,t,a,o),a.forEach(s=>e.addStatus(s,"hu",2))}},tudou:{name:"烤土豆",taste:"wei",to:"ally",price:10,desc:"回三成心力，绷降十。",flavor:"用纸包着，还烫手。掰开冒白气。",use:f0(.3,10)},huajiao:{name:"一把花椒",taste:"wei",to:"enemies",price:24,desc:"撒出去：敌方全体往后推三成。",flavor:"第三道茶里那几粒。单独吃是武器。",use:(e,t,a)=>a.forEach(o=>e.delay(o,.3))},fengmi:{name:"野蜂蜜",taste:"wei",to:"ally",price:22,desc:"回两成五，接下来两回合出招耗时减半。",flavor:"蜂也是要排班的。",use:(e,t,a,o)=>{f0(.25)(e,t,a,o),a.forEach(s=>e.addStatus(s,"kuai",2))}},binggun:{name:"苍山雪冰棍",el:"xue",to:"enemy",price:20,desc:"扔过去：雪属性伤害，打掉一个结。",flavor:"其实是冰箱里的。包装纸上印着苍山。",use:(e,t,a,o)=>a.forEach(s=>e.itemHit(t,s,"xue",1.5*o))},yingguang:{name:"月亮灯",el:"yue",to:"enemy",price:20,desc:"月属性伤害，打掉一个结。",flavor:"古城九块九，还送电池。",use:(e,t,a,o)=>a.forEach(s=>e.itemHit(t,s,"yue",1.5*o))},fengche:{name:"纸风车",el:"feng",to:"enemy",price:20,desc:"风属性伤害，打掉一个结。",flavor:"不吹自转。阿云在旁边装没事。",use:(e,t,a,o)=>a.forEach(s=>e.itemHit(t,s,"feng",1.5*o))},shancha:{name:"山茶花束",el:"hua",to:"enemy",price:20,desc:"花属性伤害，打掉一个结。",flavor:"送出去的姿势比较重。",use:(e,t,a,o)=>a.forEach(s=>e.itemHit(t,s,"hua",1.5*o))},erji:{name:"降噪耳机",to:"party",price:60,desc:"全队三回合免疫「催」。",flavor:"他摘下来了，但没扔。偶尔还是要用的。",use:(e,t,a)=>a.forEach(o=>e.addStatus(o,"yidu",3))},chongdianbao:{name:"充电宝",to:"self",price:40,desc:"闲加二。",flavor:"给手机充的。人看着它充，也算歇。",use:e=>e.addXian(2)},majiang:{name:"一张红中",to:"party",price:80,desc:"全队立刻轮到。",flavor:"阿奶塞的：「关键时候，打出去。」",use:(e,t,a)=>a.forEach(o=>e.pull(o))},xingjun:{name:"清凉油",to:"ally",price:24,revive:!0,desc:"把倒下或崩掉的人叫起来，回五成心力。",flavor:"抹太阳穴。千万别揉眼睛。",use:(e,t,a,o)=>a.forEach(s=>e.revive(s,Math.min(1,.5*o)))},jiqipiao:{name:"过期登机牌",to:"self",price:0,key:!0,desc:"必定逃走。用不坏。",flavor:"九点整那班。已经飞走好几回了。",use:e=>e.forceFlee()}};var G2={};X(G2,{JIAMA:()=>Ng,MATERIALS:()=>Wg,SETS:()=>A3,activeSets:()=>Gg});var Wg={mianzhi:{kind:"paper",name:"绵纸",desc:"鹤庆的，透光，有筋。"},huangzhi:{kind:"paper",name:"黄表纸",desc:"香火味的。"},xinzhi:{kind:"paper",name:"旧信纸",desc:"有信铺的存货，抬头还是八几年的。"},songyan:{kind:"ink",name:"松烟墨",desc:"黑得很老实。"},guodi:{kind:"ink",name:"锅底灰",desc:"阿奶说一样用。真的一样用。"},dianlan:{kind:"color",name:"板蓝根靛",desc:"素芬缸里舀的。"},zhusha:{kind:"color",name:"朱砂",desc:"一点就精神。"},zhizi:{kind:"color",name:"黄栀子",desc:"泡出来像月亮。"},taihua:{kind:"color",name:"苍山苔绿",desc:"石头上刮的，刮完跟石头道了谢。"}},Yr=(e,t,a)=>(o,s)=>o.foes(s).forEach(n=>{o.burnHit(s,n,e,t),a&&a(o,s,n)}),ka=(e,t)=>e.allies(t),Ng={kailu:{name:"开路",god:"开路神",passive:{start:.3},pdesc:"开战时全队抢先一步。",bdesc:"全队立刻往前赶大半轮。",flavor:"第一张都是它。没有它，信走不到人跟前。",recipe:{paper:"mianzhi",ink:"songyan"},burn:(e,t)=>ka(e,t).forEach(a=>e.delay(a,-.6))},zhuihun:{name:"追魂",god:"追魂使者",passive:{looseDmg:.25},pdesc:"对松动的敌人多打两成五。",bdesc:"指一个敌人，结全部打掉（头目掉三个）。",to:"enemy",flavor:"你跑得再快，它也有你的地址。",recipe:{paper:"huangzhi",ink:"songyan",color:"zhusha"},burn:(e,t,a)=>e.knock(a,a.boss?3:99,t)},fengbo:{name:"风伯",god:"风伯",el:"feng",passive:{elFeng:.2},pdesc:"风属性加两成。",bdesc:"下关风：全体风属性伤害。",flavor:"下关的老住户。",recipe:{paper:"mianzhi",ink:"songyan",color:"taihua"},burn:Yr("feng",1.7)},huashen:{name:"花神",god:"花神",el:"hua",passive:{elHua:.2},pdesc:"花属性加两成。",bdesc:"上关花：全体花属性伤害，各浸一次。",flavor:"一年十二个月都在加班开花。",recipe:{paper:"mianzhi",ink:"songyan",color:"zhusha"},burn:Yr("hua",1.5,(e,t,a)=>e.addStain(a,1))},xueshan:{name:"雪山",god:"雪山太子",el:"xue",passive:{elXue:.2,xueBasic:1},pdesc:"雪属性加两成；普攻顺带算雪，能打雪克的弱点。",bdesc:"苍山雪：全体雪属性伤害，往后推两成。",flavor:"苍山十九峰，他排行没人敢问。",recipe:{paper:"mianzhi",ink:"songyan",color:"dianlan"},burn:Yr("xue",1.5,(e,t,a)=>e.delay(a,.2))},yuegong:{name:"月宫",god:"太阴月宫",el:"yue",passive:{elYue:.2},pdesc:"月属性加两成。",bdesc:"洱海月：全体月属性伤害。",flavor:"水里那个也算她的。",recipe:{paper:"mianzhi",ink:"songyan",color:"zhizi"},burn:Yr("yue",1.7)},benzhu:{name:"本主",god:"本主",passive:{lastStand:1},pdesc:"每场一次：有人要倒下时，留一口气。",bdesc:"全队回五成心力。",flavor:"一个村一位，管得细，谁家猫丢了也找他。",recipe:{paper:"huangzhi",ink:"songyan",color:"zhusha"},burn:(e,t)=>ka(e,t).forEach(a=>e.heal(a,.5,t))},zaojun:{name:"灶君",god:"灶君",passive:{itemPow:.3},pdesc:"吃喝的效果加三成。",bdesc:"不用喝，直接来一轮【三道茶】。",flavor:"腊月二十三上天汇报。汇报材料是糖。",recipe:{paper:"huangzhi",ink:"guodi"},burn:(e,t)=>e.teaCeremony(t)},caomasheng:{name:"草马",god:"草马神",passive:{spd:.08},pdesc:"全队脚程快百分之八。",bdesc:"全队两回合内出招耗时减半。",flavor:"不吃油，不充电，吃草，也吃你行李。",recipe:{paper:"mianzhi",ink:"guodi",color:"taihua"},burn:(e,t)=>ka(e,t).forEach(a=>e.addStatus(a,"kuai",2))},longwang:{name:"龙王",god:"洱海龙王",passive:{regen:.04},pdesc:"轮到他时回百分之四心力。",bdesc:"涨水：敌方全体往后推半轮（头目少一些）。",flavor:"禁渔之后，睡得很好。",recipe:{paper:"xinzhi",ink:"songyan",color:"dianlan"},burn:(e,t)=>e.foes(t).forEach(a=>e.delay(a,.5))},qiaolu:{name:"桥路",god:"桥神路神",passive:{comboCheap:1},pdesc:"合击少耗一格闲。",bdesc:"闲立刻加三。",flavor:"一位管桥，一位管路，共用一张纸，省版。",recipe:{paper:"xinzhi",ink:"songyan"},burn:e=>e.addXian(3)},jiaohun:{name:"叫魂",god:"叫魂娘娘",passive:{collapseShort:1},pdesc:"崩了只躺一回合。",bdesc:"把倒下的、崩掉的全叫起来，回四成，绷清零。",flavor:"「回来吃饭喽——」这句最灵。",recipe:{paper:"huangzhi",ink:"guodi",color:"zhusha"},burn:(e,t)=>e.revive(null,.4,t)},mabo:{name:"马伯",god:"马伯",passive:{delayPow:.3},pdesc:"推迟敌人的效果加三成。",bdesc:"指一个敌人，推后一整轮（头目小半轮）。",to:"enemy",flavor:"走茶马古道的人贴在鞍上：慢点，稳当。",recipe:{paper:"mianzhi",ink:"guodi"},burn:(e,t,a)=>e.delay(a,a.boss?.5:1)},shuishen:{name:"水神",god:"水神",passive:{healPow:.25},pdesc:"他得到的回复都加两成五。",bdesc:"全队回三成，洗掉坏状态。",flavor:"管十八溪，按溪发工资。",recipe:{paper:"mianzhi",ink:"songyan",color:"dianlan",plate:2},burn:(e,t)=>ka(e,t).forEach(a=>{e.heal(a,.3,t),e.cleanse(a)})},shushen:{name:"树神",god:"大青树神",passive:{def:.1},pdesc:"全队少受一成伤。",bdesc:"一人一把伞：各挡一次攻击。",flavor:"村口那棵。下面的象棋他全看得懂，忍着不说。",recipe:{paper:"mianzhi",ink:"guodi",color:"taihua",plate:2},burn:(e,t)=>ka(e,t).forEach(a=>e.addStatus(a,"san",9))},lushen:{name:"路神",god:"路神",passive:{fleeSure:1,expUp:.1},pdesc:"逃跑必成；心得多一成。",bdesc:"敌人的打算全部作废，换一招轻的（头目只推后一点）。",flavor:"岔路口问他，他会说「都行」。",recipe:{paper:"xinzhi",ink:"guodi"},burn:(e,t)=>e.foes(t).forEach(a=>e.scramble(a))},mishen:{name:"迷神",god:"迷神",passive:{dodge:.1},pdesc:"敌人有一成机会打空。",bdesc:"指一个敌人，困一回合（头目推后半轮）。",to:"enemy",flavor:"你走丢那回，他也在找路。",recipe:{paper:"huangzhi",ink:"songyan",color:"dianlan"},burn:(e,t,a)=>e.stun(a)},shanshen:{name:"山神",god:"苍山神",passive:{calmGuard:.25},pdesc:"绷不到三十时，少受两成五伤。",bdesc:"全队两回合少受三成伤，并各还一次手。",flavor:"坐着的。一直坐着的。",recipe:{paper:"huangzhi",ink:"songyan",color:"taihua"},burn:(e,t)=>ka(e,t).forEach(a=>{e.addStatus(a,"hu",2),e.addStatus(a,"huan",2)})},xiaoren:{name:"小人",god:"口舌小人",passive:{cuiRes:.4},pdesc:"「催」的效果少四成。",bdesc:"指一个敌人，这一场攻击打七五折。",to:"enemy",flavor:"不是拜的，是用鞋底打的。",recipe:{paper:"xinzhi",ink:"guodi",color:"zhusha"},burn:(e,t,a)=>e.addStatus(a,"kan",99)},jinma:{name:"金马",god:"金马神",pair:"biji",passive:{tenseAtk:.2},pdesc:"绷到六十以上，伤害再加两成。",bdesc:"全队下一次攻击翻倍。",flavor:"太阳落山那一下最威风。",recipe:{paper:"huangzhi",ink:"songyan",color:"zhizi"},burn:(e,t)=>ka(e,t).forEach(a=>e.addStatus(a,"jin",9))},biji:{name:"碧鸡",god:"碧鸡神",pair:"jinma",passive:{restHeal:.08,restBang:12},pdesc:"「歇」多回八分心力，多降十二绷。",bdesc:"全队当场歇一口：绷降五十，闲加一。",flavor:"打鸣是兼职。",recipe:{paper:"huangzhi",ink:"songyan",color:"taihua",plate:2},burn:(e,t)=>{ka(e,t).forEach(a=>e.addBang(a,-50)),e.addXian(1)}},yudai:{name:"玉带云",god:"玉带云神",passive:{openGuard:2},pdesc:"开战头两回合，全队受伤减三成。",bdesc:"两回合内，全队出招不涨绷。",flavor:"苍山腰上那一条。夏天才系。",recipe:{paper:"mianzhi",ink:"songyan",color:"zhizi",plate:2},burn:(e,t)=>ka(e,t).forEach(a=>e.addStatus(a,"fengyan",2))},wangfu:{name:"望夫云",god:"望夫云神",pair:"shiluo",passive:{breakHeal:.1},pdesc:"每打松一个敌人，全队回一成心力。",bdesc:"指一个敌人：风、雪两段重击。",to:"enemy",flavor:"版很老了。阿云看了一眼，说鼻子刻高了。",recipe:{paper:"xinzhi",ink:"songyan",color:"dianlan",plate:3},burn:(e,t,a)=>{e.burnHit(t,a,"feng",2.2),e.burnHit(t,a,"xue",2.2)}},shiluo:{name:"石骡子",god:"石骡子",pair:"wangfu",passive:{restGuard:.5},pdesc:"「歇」过之后到下回合，受伤减半。",bdesc:"接下来三次敌方出手，都由石骡子替全队扛。",flavor:"在水底坐着，不急。",recipe:{paper:"xinzhi",ink:"songyan",color:"taihua",plate:3},burn:e=>e.setShield(3)}},A3=[{id:"sijing",name:"风花雪月·三缺一",need:3,of:["fengbo","huashen","xueshan","yuegong"],passive:{weakDmg:.2,weakKnot:1},desc:"打中弱点多打两成，多掉一个结。"},{id:"jinmabiji",name:"金马碧鸡",of:["jinma","biji"],passive:{tenseRest:1},desc:"绷到六十以上再歇，闲多加一。"},{id:"chongfeng",name:"望夫云",of:["wangfu","shiluo"],passive:{restTeam:.06},desc:"一人歇，全队回六分心力。"},{id:"chamadao",name:"茶马道",of:["caomasheng","mabo"],passive:{spd:.05,delayPow:.2},desc:"自己更快，敌人更慢。"},{id:"shanshui",name:"山水",of:["shanshen","shuishen"],passive:{calmGuard:.1,regen:.03},desc:"绷不到三十时更扛打，每回合回一点心力。"},{id:"zhaohun",name:"喊魂回家",of:["jiaohun","zhuihun"],passive:{looseXian:1},desc:"打松一个敌人，闲多加一。"},{id:"xiyan",name:"流水席",of:["zaojun","qiaolu"],passive:{itemFast:1},desc:"吃东西几乎不占时间。"},{id:"duanlu",name:"一路顺风",of:["kailu","lushen"],passive:{start:.2,startXian:2},desc:"开战再快一步，自带两格闲。"},{id:"fangxiaoren",name:"门神",of:["xiaoren","benzhu"],passive:{def:.08},desc:"全队再少受百分之八伤。"}],Gg=e=>A3.filter(t=>t.of.filter(a=>e.includes(a)).length>=(t.need||t.of.length));var X2={};X(X2,{COMBOS:()=>Vg,EL:()=>U2,SKILLS:()=>V2,STATUS:()=>Qg,learnAt:()=>Kg,skillsOf:()=>Xg,weakOf:()=>Ug});var U2={feng:{name:"风",color:"#5d7a52",beats:"hua"},hua:{name:"花",color:"#c8402f",beats:"xue"},xue:{name:"雪",color:"#7f9bb0",beats:"yue"},yue:{name:"月",color:"#e0a83a",beats:"feng"}},Ug=e=>Object.keys(U2).find(t=>U2[t].beats===e)||null,V2={gongpai:{who:"zhouyi",name:"甩工牌",el:"yue",to:"enemy",power:1,bang:14,time:1,lv:1,basic:!0,fx:"slash",desc:"用工牌抽它。",flavor:"挂绳是公司发的，结实。"},duiqi:{who:"zhouyi",name:"对齐",el:"yue",to:"enemy",power:.85,bang:17,time:1,lv:1,fx:"grid",desc:"打一下，并把口径对齐：下一个打它的人必定打中弱点。",flavor:"「我们先对齐一下。」没人知道对齐了什么，但有用。",do:(e,t,a)=>a.forEach(o=>e.addStatus(o,"qi",2))},shoudao:{who:"zhouyi",name:"收到",el:"yue",to:"self",bang:14,time:.9,lv:2,fx:"stance",desc:"摆好架势到下回合：单体攻击都冲他来，伤害减四成五，每挨一下还一下。",flavor:"条件反射，十年功力。",do:(e,t)=>e.addStatus(t,"shoudao",1)},paiqi:{who:"zhouyi",name:"排期",el:"yue",to:"enemy",power:.6,bang:20,time:.9,lv:3,fx:"calendar",desc:"把它的行动往后推大半轮（头目小半轮）。急单的倒计时也加一。",flavor:"「这个排到下周。」「哪个下周？」「下周。」",do:(e,t,a)=>a.forEach(o=>{e.delay(o,.65),"fuse"in o.mem&&(o.mem.fuse++,e.refreshIntent(o))})},shuaiguo:{who:"zhouyi",name:"甩锅",el:null,to:"enemy",bang:20,time:.75,lv:5,fx:"pot",desc:"让它这回合的招打向自己人。没有别人时打自己。头目只会被甩掉一半力道。",flavor:"锅是圆的，所以能滚。",do:(e,t,a)=>a.forEach(o=>e.addStatus(o,"guo",1))},lengchuli:{who:"zhouyi",name:"冷处理",el:"xue",to:"enemy",power:1.35,bang:24,time:1,lv:7,fx:"snow",desc:"雪属性重击，并抹掉它身上的强化。",flavor:"先放一放。放着放着就凉了。",do:(e,t,a)=>a.forEach(o=>e.dispel(o))},fadai:{who:"zhouyi",name:"发呆",el:null,to:"self",bang:0,time:1.1,lv:9,plot:"ch3",restLike:!0,fx:"rest",desc:"深深歇一口：绷清掉八十，闲加二，回两成心力，烦心事全忘。",flavor:"什么也没想。真的什么也没想。",do:(e,t)=>{e.addBang(t,-80),e.addXian(2),e.heal(t,.2,t),e.cleanse(t),e.onRest(t)}},yidubuhui:{who:"zhouyi",name:"已读不回",el:null,to:"party",bang:14,time:.9,lv:10,plot:"ch4",fx:"mute",desc:"三回合内全队免疫「催」。谁催，谁自己掉一个结。",flavor:"看见了。就是看见了。",do:(e,t,a)=>a.forEach(o=>e.addStatus(o,"yidu",3))},xiaban:{who:"zhouyi",name:"下班",el:"yue",to:"enemies",power:2.3,bang:0,xian:3,time:1.2,lv:12,plot:"ch4",knot:1,fx:"moonfall",desc:"关灯，走人。全体月属性大伤害，并多打掉一个结；自己的绷清零。",flavor:"六点整。他站起来了。全场安静。",do:(e,t)=>e.addBang(t,-100)},banshou:{who:"xiaoman",name:"抡扳手",el:"hua",to:"enemy",power:1.05,bang:15,time:1,lv:1,basic:!0,fx:"smash",desc:"十七号两用扳手，专治各种松动。",flavor:"修风火轮也是这把。"},zharan:{who:"xiaoman",name:"扎染·浸",el:"hua",to:"enemy",power:.75,bang:14,time:.85,lv:1,fx:"dye",desc:"浸一次，叠一层蓝（最多三浸）。每层让它多受一成二的伤。",flavor:"头一遍都浅。急不得。",do:(e,t,a)=>a.forEach(o=>e.addStain(o,1))},fenghuolun:{who:"xiaoman",name:"风火轮",el:"hua",to:"enemies",power:.8,bang:26,time:1.1,lv:2,fx:"ram",desc:"电三轮横着过去，全体有份。",flavor:"限速二十五。她说那是「建议」。"},kanjia:{who:"xiaoman",name:"讨价还价",el:"hua",to:"enemy",power:.35,bang:11,time:.65,lv:4,fx:"coin",desc:"出手快。它的攻击打七五折，三回合；顺手摸点东西。",flavor:"「一百？二十。」「……四十？」「十五。」",do:(e,t,a)=>a.forEach(o=>{e.addStatus(o,"kan",3),e.pilfer(t,o)})},chaixian:{who:"xiaoman",name:"拆线",el:"hua",to:"enemy",power:.9,bang:28,time:1.1,lv:5,fx:"unthread",desc:"把几层蓝一次拆开：每浸一次加九成威力。三浸时直接扯掉两个结。",flavor:"扎了三天，拆就一下。好看全在这一下。",pre:(e,t,a)=>({power:.9+.9*(a.st.ran?.v||0),knot:(a.st.ran?.v||0)>=3?2:0}),do:(e,t,a)=>a.forEach(o=>e.clearStatus(o,"ran"))},baiyizhuo:{who:"xiaoman",name:"摆一桌",el:null,to:"party",bang:4,xian:1,time:1,lv:7,fx:"feast",desc:"全队回两成五心力，绷各降十五。",flavor:"折叠桌，折叠凳，不折叠的饭量。",do:(e,t,a)=>a.forEach(o=>{e.heal(o,.25,t),e.addBang(o,-15)})},jizhang:{who:"xiaoman",name:"记账",el:null,to:"self",bang:8,time:.6,lv:8,fx:"ledger",desc:"记下接下来全队挨的每一笔。她下一次出手，连本带利一起还。",flavor:"本子是笑着掏出来的。最吓人的就是这个。",do:(e,t)=>{e.addStatus(t,"zhang",9),t.mem.zhang=0}},qianlan:{who:"xiaoman",name:"一千种蓝",el:"hua",els:["hua","feng","xue","yue"],to:"enemy",power:.85,hits:4,bang:16,xian:3,time:1.2,lv:11,plot:"ch2",fx:"blues",desc:"四块布，四种属性，依次抽过去。总有一块克它。",flavor:"「你说的蓝，是哪一种？」",do:(e,t,a)=>a.forEach(o=>e.addStain(o,1))},hu:{who:"ayun",name:"呼——",el:"feng",to:"enemy",power:.9,bang:11,time:.9,lv:1,basic:!0,fx:"gust",desc:"吹它一下。轻轻的。她觉得轻轻的。",flavor:"隔壁三桌的菜单都飞了。"},chuichui:{who:"ayun",name:"吹吹就好",el:null,to:"ally",bang:11,time:.9,lv:1,fx:"heal",desc:"给一个人回三成五心力，绷降二十。",flavor:"她对谁都这么吹。包括摔了的手机。",do:(e,t,a)=>a.forEach(o=>{e.heal(o,.35,t),e.addBang(o,-20)})},jiesan:{who:"ayun",name:"借伞",el:null,to:"ally",bang:11,time:.8,lv:3,fx:"umbrella",desc:"把伞借给一个人，完全挡下一次攻击。",flavor:"「记得还。」她说。一千年来没人还过。",do:(e,t,a)=>a.forEach(o=>e.addStatus(o,"san",9))},luoyu:{who:"ayun",name:"小雨",el:null,to:"party",bang:18,time:1.1,lv:5,fx:"rain",desc:"下一阵小雨，全队回两成二心力，洗掉困和烦。",flavor:"只下在这一小块。旁边是晴的。",do:(e,t,a)=>a.forEach(o=>{e.heal(o,.22,t),e.cleanse(o)})},chuisan:{who:"ayun",name:"吹散",el:"feng",to:"enemies",power:.75,bang:25,time:1,lv:4,fx:"gale",desc:"一阵横风，全体受伤，强化统统吹掉。",flavor:"「我没用力。」",do:(e,t,a)=>a.forEach(o=>e.dispel(o))},kuaile:{who:"ayun",name:"快了快了",el:null,to:"party",bang:8,xian:2,time:1,lv:7,fx:"hurry",desc:"队友马上再动一次——可是每人涨绷二十。",flavor:"她说了一千二百年。每次都是真心的。",do:(e,t,a)=>a.forEach(o=>{o!==t&&(e.pull(o),e.addBang(o,20))})},yujuxue:{who:"ayun",name:"玉局峰的雪",el:"xue",to:"enemies",power:1.05,bang:27,time:1.1,lv:9,plot:"ch3",fx:"snowfall",desc:"全体雪属性伤害，把每个都往后推一小步。",flavor:"山上的，新鲜的，早上刚下的。",do:(e,t,a)=>a.forEach(o=>e.delay(o,.2))},fengyan:{who:"ayun",name:"风眼",el:null,to:"party",bang:0,xian:2,time:.9,lv:11,plot:"ch4",fx:"eye",desc:"两回合内，全队出招不涨绷，伤害减三成。",flavor:"风最大的地方，中间是不刮风的。",do:(e,t,a)=>a.forEach(o=>{e.addStatus(o,"fengyan",2),e.addStatus(o,"hu",2)})},chuihai:{who:"ayun",name:"吹海",el:"feng",to:"enemies",power:2.6,bang:30,xian:3,time:1.3,lv:13,knot:1,fx:"seasplit",desc:"风属性，全体巨大伤害，多打掉一个结，全体往后推。",flavor:"她吹这个，已经很熟了。",do:(e,t,a)=>a.forEach(o=>e.delay(o,.3))}},Vg={luxian:{name:"最优路线",who:["zhouyi","xiaoman"],els:["yue","hua"],to:"enemy",power:1.5,hits:2,bang:10,xian:2,time:1.1,lv:3,fx:"route",delay:.5,desc:"周逸指路，小满踩油门。月、花两段，打完它往后退半轮（头目少些）。",flavor:"「前方直行！」「前方是河！」"},liangbu:{name:"晾布",who:["xiaoman","ayun"],els:["hua","feng"],to:"enemies",power:.85,hits:2,bang:10,xian:2,time:1.1,lv:4,fx:"cloth",stain:1,desc:"一整排湿布迎风抖开。花、风两段打全体，每个浸一次。",flavor:"在周城，这叫天气好。"},haidiyue:{name:"海底月",who:["zhouyi","ayun"],els:["yue","feng"],to:"enemy",power:1.35,hits:2,bang:10,xian:2,time:1.1,lv:4,fx:"seamoon",drain:.3,desc:"风分开水，月亮在下面。月、风两段，伤害的三成化成全队心力。",flavor:"「看得清吗？」「看得清。」"},fenghuaxueyue:{name:"风花雪月",who:["zhouyi","xiaoman","ayun"],els:["feng","hua","xue","yue"],to:"enemies",power:.95,hits:4,bang:0,xian:5,time:1.2,lv:8,fx:"fhxy",relax:35,desc:"五格闲全用掉。四种属性轮番落到全体头上，全队绷各降三十五。",flavor:"下关风，上关花，苍山雪，洱海月。门票零元。"}},Xg=(e,t,a=[])=>Object.entries(V2).filter(([o,s])=>s.who===e&&(s.lv<=t||a.includes(o))).map(([o])=>o),Kg=(e,t)=>Object.entries(V2).filter(([,a])=>a.who===e&&a.lv===t).map(([a])=>a),Qg={qi:{ch:"齐",name:"口径一致",bad:!0,desc:"下一次挨打必定算打中弱点。"},ran:{ch:"浸",name:"浸染",bad:!0,desc:"每浸一次，多受一成二伤害。"},kan:{ch:"折",name:"砍价",bad:!0,desc:"攻击打七五折。"},guo:{ch:"锅",name:"背锅",bad:!0,desc:"下一招打向自己人。"},kun:{ch:"困",name:"困",bad:!0,desc:"下回合睁不开眼。"},fan:{ch:"烦",name:"烦",bad:!0,desc:"每回合涨绷十。"},jing:{ch:"嘘",name:"静音",bad:!0,desc:"只能普攻、歇、吃东西。"},ding:{ch:"定",name:"定",bad:!0,desc:"被叫停了。一回合动不了。"},dian:{ch:"点",name:"被点歌",bad:!0,desc:"下回合得重复上一招，否则涨绷十八。"},huan:{ch:"还",name:"还手",desc:"谁打他，他当场还一下。"},shoudao:{ch:"收",name:"收到",desc:"替大家挨打，减伤，挨一下还一下。"},san:{ch:"伞",name:"伞",desc:"完全挡下一次攻击。"},hu:{ch:"护",name:"护",desc:"受伤减三成。"},yidu:{ch:"读",name:"已读不回",desc:"催不动。"},fengyan:{ch:"眼",name:"风眼",desc:"出招不涨绷。"},zhang:{ch:"账",name:"记账",desc:"挨的打都记着呢。"},kuai:{ch:"快",name:"脚快",desc:"耗时减半。"},jin:{ch:"劲",name:"憋着劲",desc:"下一次攻击翻倍。"},zhuang:{ch:"涨",name:"上头",desc:"攻击提高。"}};var Q2={};X(Q2,{DIFFICULTY:()=>ax,HEROES:()=>C3,MAX_LV:()=>Zg,expFor:()=>tx,expNeed:()=>K2,gainExp:()=>ex,statsAt:()=>Yg});var Zg=20,K2=e=>Math.round(28*Math.pow(e,1.3)+12),C3={zhouyi:{name:"周逸",el:"yue",join:1,hp:[118,15],atk:[20,3.1],def:[12,2.2],spd:[100,.8],role:"控场·反击",portrait:"zhouyi"},xiaoman:{name:"小满",el:"hua",join:2,hp:[106,13],atk:[22,3.5],def:[9,1.8],spd:[95,.8],role:"爆发·道具",portrait:"xiaoman"},ayun:{name:"阿云",el:"feng",join:3,hp:[96,12],atk:[18,2.9],def:[8,1.7],spd:[110,1],role:"加速·照应",portrait:"ayun"}};function Yg(e,t){let a=C3[e],o=([s,n])=>Math.round(s+n*(t-1));return{hp:o(a.hp),atk:Jg(a.atk,t),def:o(a.def),spd:o(a.spd)}}var Jg=([e,t],a)=>+(e+t*(a-1)).toFixed(1);function ex(e,t){let a=[];for(e.exp=(e.exp||0)+t;e.lv<20&&e.exp>=K2(e.lv);)e.exp-=K2(e.lv),e.lv++,a.push(e.lv);return e.lv>=20&&(e.exp=0),a}var tx=(e,t,a)=>Math.round(e*Math.min(2.2,Math.max(.25,1+.3*(t-a)))),ax={easy:{name:"轻松",hp:.82,atk:.6,cui:.6,win:1.5,cap:.55,desc:"看剧情的。敌人都没睡醒。"},standard:{name:"标准",hp:1,atk:1,cui:1,win:1,cap:.72,desc:"该歇就歇，刚刚好。"},hard:{name:"硬核",hp:1.15,atk:1.35,cui:1.25,help:0,win:.75,cap:1.5,desc:"周一早高峰。"}};var Z2={};X(Z2,{default:()=>ox});var ox=String.raw`
@scene ch0_open
!set ch 0
!tod office 0
!sat 0.8 0
!muffle 0.5 0
!music office
!amb office_hum
!anim zhouyi typing loop
!cam focus zhouyi 8.6 0
!fade in 0.9
!place 深圳 南山|十九楼　周五 23:47
!wait 1.5
小林(疲惫)：逸哥。
周逸：嗯。
小林：评审材料我打出来了，在打印机那边。我腿麻了，站不起来。
周逸(无语)：坐了多久？
小林：从昨天。
!anim zhouyi idle
!cam release 0.9
!tip move
!quest q0_print 开始 去打印机拿评审材料 @office#printer
!set c0_open 1

@scene ch0_zhoubao
// 拿完打印件往回走，路过小林。必经（没碰到触发区的，坐下前补上）
小林(疲惫)：逸哥，我那个周报，你看了吗？
周逸：看了。第三页漏斗少一层，第五页"显著提升"改成数字。你晚饭没吃，抽屉第二格有饼干，没花生的。
小林(惊讶)：……你怎么知道我花生过敏？
周逸：入职那天你自己说的。
小林：我说过？
周逸：你说了四件事。花生过敏，养过仓鼠，不会喝酒，热爱挑战。
周逸：最后一件，我建议你撤回。
!emote xiaolin …
> 十一月，小林穿着短袖，外面裹一条空调毯。
!set c0_zhoubao 1

@scene ch0_print
> 打印机吐着热气。首页：《再快一分钟：派单时效专项三期》。
（周逸）：一期减了四分钟，二期减了一分五十。现在大家管剩下那一分钟叫"最后一公里"。
（周逸）：一分钟怎么是公里。算了，我写的。
!sfx phone_buzz
!wait 0.4
!sfx phone_buzz
!sfx phone_buzz
!emote zhouyi 汗
（周逸）：来了。
!set c0_print 1
!quest q0_print 完成
!quest q0_desk 开始 回工位，看群消息 @office#desk

@scene look_baiban
> 白板。写着二期遗留问题。
> 1. 台风天系数（已上线，可照常派单）
> 2. 等电梯时长
> 3. 等红绿灯时长（低优，暂缓）
（周逸）：第三条在上面写了两年，擦不掉了。得用酒精。
!set saw_baiban 1

@scene look_bianlitie
> 显示器边上贴着一层便利贴。最底下一张卷了边。
> "逸哥，楼下有位老太太等你，说是送信的。穿个棉袄。我说你在开会。——前台，3月14日"
（周逸）：三月的。
（周逸）：……现在十一月。
!set saw_note 1

@scene look_lvluo
> 一盆绿萝。叶子很绿，绿得没有破绽。
（周逸）：塑料的。小林每周一给它浇水。
（周逸）：没人忍心告诉他。

@scene look_window0
> 落地窗。楼群的灯一直铺到海边，再过去是黑的，黑里面有一串灯，是跨海大桥。
!wait 1
（周逸）：海景工位。入职那天行政说，这个算福利。
（周逸）：走下去二十分钟。
!wait 0.8
（周逸）：……一直没排上。
> 往下看，街角有块空地，水泥上还留着四个桩印子。
（周逸）：以前有个蓝棚子，修车的吧。什么时候拆的？
!set saw_sea 1

@scene look_coffee0
> 咖啡机。屏幕提示：今日已出杯 211。
（周逸）：其中六杯是我。
!sfx coffee
（周逸）：七杯。

@scene look_biaoyu
> 电梯口的灯箱，淡蓝色的："来了，就是深圳人。"
> 底下是访客须知：未登记者，不得入内。

@scene npc_qishou_0
// 电梯口，一个骑手。可选，拿完打印件以后
> 电梯口站着个骑手，头盔没摘，一只手提着汤，一只手举着手机。电梯停在三十二楼不动。
骑手：哥，麻烦问一下，你们这电梯，平时要等多久？
周逸：中午七分钟，晚上三分钟。
骑手：你们自己都知道啊？
周逸：……知道。
!wait 1
> 骑手的手机响了：您有一笔订单即将超时。
骑手：来得及来得及，就差一点。
!sfx elevator
> 电梯门开了，一整箱人，没有一个往外走的。门又关上了。
!wait 1
? 
* 这层是谁点的？我帮你拿进去 -> help
* 走楼梯，左转第二个门 -> stair
#help
骑手：C区，姓林的。
（周逸）：小林。
（周逸）：……我以为他没吃。他点了。
骑手：谢谢哥！谢谢啊！
> 骑手已经跑到楼梯口了，谢谢是从楼道里传上来的。
!set help_rider 1
!goto fin
#stair
骑手：十九楼是吧，来得及。
周逸：你已经在十九楼了。
骑手：我下一单，在你们二十六楼。
#fin
!wait 1
（周逸）：等电梯，二期第二条。没排上。
!set c0_rider 1

@scene npc_xiaolin_0
!if c0_print after
小林：打印机在窗户那头，往亮的地方走。
小林：……整层都是亮的。那你往响的地方走。
!end
#after
小林：逸哥，你手机在桌上跳，像条鱼。

@scene ch0_shoudao
!anim zhouyi typing loop
!cam focus zhouyi 9 1
> 群聊：再快一分钟·作战室（47）
老K：兄弟们，辛苦，同步几个点。
老K：看到的回个收到。
!toast 点"收到"。别漏。
!minigame shoudao
!music none
!title 序章 收到|深圳 南山 周五 23:47
!wait 0.8
（周逸）：……
!anim zhouyi idle
（周逸）：撤回。撤回撤回。
> 超过两分钟的消息不能撤回。
（周逸）：哪来的两分钟。
!wait 1
> 妈妈：好
> 妈妈：早点睡
!wait 1.5
? 
* 回：吃了 -> a
* 回：妈，刚才点错了 -> b
* 放下手机 -> c
#a
> 周逸：吃了
（周逸）：今天吃的什么来着。
!set mom0 1
!goto fin
#b
> 周逸：妈，刚才点错了
> 妈妈：知道，你忙
!set mom0 2
!goto fin
#c
> 屏幕自己暗了。
!set mom0 3
#fin
!cam release 1
!music office
!set c0_shoudao 1
!quest q0_desk 完成
!wait 0.8
小林：逸哥。
周逸：嗯。
小林：你上次看见太阳是什么时候？
!emote zhouyi ?
周逸：什么口径？
小林：啊？
周逸：直射，反射，隔玻璃的算不算。
小林：就……太阳。
!wait 1.6
周逸：你要这个数据干什么？
小林：不干什么。我刚才想了一下我自己的。没想起来。
!wait 1
周逸：周报改完了没有？
小林：没。
周逸：改。
!sfx alarm_p0
!emote zhouyi !
> 【P0】异常工单。
!call p0_card
周逸：……谁拿我名字做测试数据？
小林：三千六百五十天，那是十年。十年前有我们公司吗？
周逸：有。一天两百单，用表格派。
周逸：编号不对。一号单是老K点的麻辣烫，小票裱在楼下呢。这个是后台补录的，站长端有个洞，订单号随便填。
小林：这么大个洞？
周逸：已知问题。
小林：那怎么不修？
周逸：我评的低优。
!wait 0.6
> 周逸点了关闭。
> 系统提示：该工单仅录单人可关闭。
> 周逸点了转派。
> 系统提示：请勿派实习生。
小林(惊讶)：它认识我！
!sfx phone_buzz
> 老K：@周一 看板上那个P0怎么回事
> 老K：过两天集团来看大屏，不能有红的
> 老K：你亲自去闭个环
? 
* 收到 -> r1
* 老K，这明显是脏数据 -> r2
* 现在快十二点了 -> r3
#r1
> 周逸：收到
!goto book
#r2
> 周逸：老K，这明显是脏数据
> 老K：那脏数据为什么会红
!wait 0.8
> 周逸：收到
!goto book
#r3
> 周逸：现在快十二点了
> 老K：对，还有时间
> 周逸：收到
#book
!wait 0.6
> 深圳 — 大理　周六 07:15 起飞　直飞
> 大理 — 深圳　周日 09:00 起飞　直飞
周逸：落地到返程，二十三个小时。路上两小时，签收一分钟。
小林：那剩下的呢？
周逸：冗余。
小林：逸哥，大理有洱海。
周逸：嗯。
小林：还有苍山。
周逸：小林。
小林：嗯？
周逸：大理的 WiFi 怎么样？
!wait 1
小林：……我帮你查。
!ticket 周日 09:00　大理 → 深圳（已出票）
!fade out 1.5
!set c0_ticket 1
!map plane default

@scene ch0_plane
!tod dawn 0
!amb plane
!fade in 1.5
!anim zhouyi sit loop
> 三万英尺。周逸在改 PPT。
大叔：小伙子，去大理耍？
周逸：出差。
大叔：去几天？
周逸：明天早上回。
大叔(惊讶)：那你坐这个飞机，是图它稳？
周逸：……
大叔：我姑娘给我装了个软件，说手机里就能看洱海。我看了，蓝的。我说那我还是得去一趟。
大叔：她问为什么。我说，我想看看它动不动。
周逸：它是湖。
大叔：湖也动的嘛。
!wait 0.8
（周逸）：第七页。"用户价值"和"业务价值"换个位置。
（周逸）：换回来。
!anim zhouyi sleepSit loop
（周逸）：换……
大叔：哎，窗户边上，云下头，你看……
!wait 1
> 大叔伸手，把遮光板拉下来一半。
!fade out 2
!set c0_plane 1
!tod paper:风 0
!music dream
!call dream_stage
!fade in 1
（周逸）：这什么地方。工位呢。
> 天上往下掉纸。每张纸上两个字。
> 在吗
> 在吗
> 在吗
周逸：在。
!call dream_answer
!sfx paper_big
!wait 0.4
周逸(惊讶)：……不该答应的。
!battle weidu_0
!fade out 1
!tod dawn 0
!call plane_wake
!amb plane
!fade in 1.2
!sfx plane_ding
> 广播：前方到达大理。地面温度十六度，有风。
!wait 1
> 旁边的座位空了。小桌板上放着半包瓜子，用餐巾纸包好的。
（周逸）：睡了四十分钟。这个月最长的一次。
!fade out 1
!set c0_done 1
!save
!map pier arrive

@scene data_shoudao
// 小游戏「收到」的消息池，按顺序弹，越来越快。小游戏直接读这一段的 say（who + text）。
// 最后一条固定是妈妈；界面上不要给任何特别提示，只有头像不一样，让玩家自己手滑。
老K：明早十点对齐口径，看到回复
运营Sunny：大促文案第9版，请各位过目
数据阿哲：昨日大盘波动已归因，见附件
老K：三期目标再收一收，60秒收到55秒
设计Momo：按钮蓝改好了，第4种蓝
测试大周：预发环境又挂了，辛苦看下
运营Sunny：第10版，把"快"字放大了
客服小谢：用户投诉饭是凉的，已安抚
站点反馈：深南大道等灯没算进时长，骑手只能抢，第4次申诉
老K：@所有人 过两天集团来看大屏
行政：三楼男厕维修，请移步五楼
数据阿哲：刚才那个归因撤回一下
运营Sunny：第9版更好，用回第9版
人事Cathy：年假12月31日过期清零
老K：辛苦了兄弟们
老K：再坚持一下
老K：快了快了
妈妈：吃饭了吗
`;var Y2={};X(Y2,{default:()=>sx});var sx=String.raw`
@scene ch1_arrive
!set ch 1
!tod noon 0
!wind 1 0 0.6 0
!sat 0.8 0
!muffle 0.55 0
!music erhai
!amb lake
!show driver @car
!turn zhouyi driver
!call erhai_open
!fade in 0.1
!title 第一章 风|下关风
> 导航："您已到达目的地附近。目的地位于您前方三百米，水下。"
!wait 1
周逸(无语)：师傅，这是湖。
师傅：导航叫我停这点嘛。
周逸：我要去的是个铺子，有信慢递。
师傅：定位漂了噶。你这个软件哪家做的？
周逸：……
周逸：我们家。
师傅(大笑)：那你自己修修。古城往西，看见塔，左转。
!move driver @car_door walk
!hide driver
!sfx car_leave
!wait 0.6
（周逸）：定位漂移三点八公里。漂进湖里。提个缺陷，优先级……
（周逸）：低优。没人往湖里送外卖。
> 他掏出登机牌，想核对一下明早的登机口。
!wind 1 0 1.4 0.5
!sfx gust
!call boardingpass_fly
!emote zhouyi !
周逸(惊讶)：哎！
!quest q1_pass 开始 追回登机牌，它往码头那头飞了 @pier#chase1
!set c1_arrive 1

@scene ch1_chase1
!wind 1 0 1.2 0.3
> 登机牌停在栏杆上。周逸伸手。
!wait 0.5
!sfx gust
!call boardingpass_hop
（周逸）：它等我走近了才飞。
（周逸）：这是有反馈机制的。
!quest q1_pass 开始 追回登机牌，它往码头那头飞了 @pier#chase2
!set c1_chase1 1

@scene ch1_chase2
!sfx gust
!call boardingpass_hop
> 又飞了。路过一个钓鱼的大叔，帽子也跟着走了。
钓鱼大叔：今天这风，专门的嘛！
（周逸）：专门的？
!quest q1_pass 开始 追回登机牌，它往码头那头飞了 @pier#ayun
!set c1_chase2 1

@scene ch1_ayun
!wind 1 0 0.8 0.5
!cam focus ayun 13 2
> 码头尽头站着个人，白衣服，打着一把油纸伞。
> 天上一片云都没有。
> 登机牌落在她脚边。她用伞尖轻轻按住了。
!move zhouyi @side walk
!turn zhouyi ayun
!turn ayun zhouyi
!wait 0.8
撑伞的姑娘：这位相公。
!emote zhouyi ?
!turn zhouyi w
!wait 0.45
!turn zhouyi 1.2
> 他左右看了看。左边是湖，右边也是湖。
!turn zhouyi ayun
周逸：……叫我？
撑伞的姑娘：今天，海底看得清么？
周逸：您先把脚下那张纸给我。
撑伞的姑娘：你先看。
? 
* 低头看一眼 -> look
* 我赶时间 -> rush
* 您是景区工作人员吗 -> staff
#rush
撑伞的姑娘(微笑)：我也赶。
撑伞的姑娘：你看嘛，不费工夫的。
!goto look
#staff
撑伞的姑娘：（想了想）……算是。
撑伞的姑娘：很久了，没有领过钱。
（周逸）：志愿者。
!goto look
#look
!turn zhouyi @water
!turn ayun @water
!anim zhouyi think
!cam focus @water 9 1.5
> 水很亮。碎的，一块一块往这边推。
!wait 2
周逸：看不清。反光。
阿云：嗯。
阿云：我也看不清。快了，快了。
!anim zhouyi idle
!turn ayun zhouyi
!turn zhouyi ayun
!cam focus ayun 12 1
> 她把登机牌捡起来，捧到眼前，读得很认真。
阿云：周、逸。安逸的逸？
!wait 0.8
周逸(惊讶)：……对。
（周逸）：十年了。第一次有人不用我解释是哪个逸。
阿云：好名字。
周逸：他们都叫我周一。
阿云：为何？
周逸：因为没人喜欢周一。
阿云：你得罪他了？
周逸：周一不是人。
阿云(惊讶)：你怎么骂他。
!emote zhouyi 汗
? 她叫你什么好？
* 就叫周逸 -> n1
* 周一就行，习惯了 -> n2
* （随她吧） -> n3
#n1
阿云(微笑)：周逸。
!set call_yi 1
!goto name
#n2
阿云：周一。
阿云：……不好听。我先叫着。
!set call_one 1
!goto name
#n3
阿云：那便还叫相公。
周逸：换一个。
阿云：周相公。
周逸：……行。
!set call_xg 1
!goto name
#name
周逸：没下雨，您打什么伞？
阿云：不打就下了。
周逸：什么？
!move ayun -1.85 -25.35 walk direct
!turn ayun zhouyi
阿云：（她把伞往自己这边收了收，很有分寸地离他远了半步）怕滴着你。
（周逸）：……景区的保密话术？
周逸：您在这儿等人？等多久了？
阿云：我来得早。
!wait 0.6
!cam focus @wrist 8 1
!turn ayun -0.7
!anim ayun rub_wrist
!wait 0.9
!turn zhouyi 0.75
!anim zhouyi rub_wrist
> 她抬手揉了揉右手腕。周逸发现自己也正在揉。
!emote zhouyi …
!turn zhouyi ayun
!turn ayun zhouyi
!cam focus ayun 12 1
阿云：你要去的那家铺子，门口有棵树，不要从左边走，左边有人泼水。
周逸：我没说我要去哪家铺子。
阿云：来这里带这样重的包，又不看水的人，都是去找董阿奶的。
阿云(微笑)：一年有好几个。
!wind 1 0 0.3 2
!cam release 1
!move ayun @pier_end walk nowait
> 她转回去看湖。
（周逸）：什么人啊。
（周逸）：……
（周逸）：她长什么样来着？
!set c1_ayun 1
!quest q1_shop 开始 进古城，找到"有信慢递" @shop#town
!save

@scene ch1_nanmen
!tod noon 1
!wind 0.3 0 0.4 0
!music oldtown
!amb crowd
!sfx suitcase_loop
!fade in 1
> 行李箱的轮子压在石板上，哐啷哐啷，半条街都在回头。
!anim zhouyi idle
!wait 0.5
!anim zhouyi listen
> 他戴上了降噪耳机。
!sfx headphone_on
!muffle 0.85 1
!wait 1
!anim zhouyi idle
（周逸）：好了。
大鹏(大笑)：哥！来个乳扇！玫瑰的！刚烤的！
（周逸）：嘴在动。估计是卖东西的。
大鹏：哥？
大鹏：……哥戴耳机呢。
!call hand dapeng rushan 60 keep
!cam focus @dp_cam 11 1.2 nowait
!move dapeng @dp_near walk
!turn dapeng zhouyi
!turn zhouyi dapeng
!anim dapeng point
> 大鹏从摊子后面绕出来。他走路微微有点瘸，不耽误快。他把一片乳扇举到周逸鼻子底下。
周逸：（他摘下一边耳机）不用，谢谢。有信慢递怎么走？
大鹏：直走，第二个巷口，闻见米线味右拐，闻见墨味就到了。
周逸：有没有不用鼻子的版本？
大鹏(大笑)：没有！
!emote dapeng ♪
大鹏：哥，尝一口再走，不要钱。你这脸色，跟我以前的站……跟我以前一个朋友一样。
? 
* 尝一口 -> eat
* 真赶时间 -> no
#eat
!call hand_off dapeng
!anim zhouyi eat
!wait 0.8
大鹏：咋样？
周逸：热的。
大鹏(惊讶)：……没了？
周逸：谢谢。
大鹏(平常)：哥你是真赶时间。
!set ate_rushan 1
!goto end
#no
大鹏：行！回来再吃，我一天都在。
!goto end
#end
!call hand_off dapeng
!cam release 1.2
!move dapeng @dp_home walk nowait
!muffle 0.85 0.5
!quest q1_shop 开始 去有信慢递：直走，第二个巷口右拐 @shop#to_shop
!set c1_nanmen 1

@scene look_shangmen
> 铺子门口一棵冬樱花，开得满满的，粉的。门上一块匾：有信慢递。匾底下贴着红纸：
> "本店不急。急件出门左转，有快递站，也不一定快。"
!set saw_tree 1

@scene ch1_shop
!tod noon 0
!music shop
!amb shop
!show zhouyi @door
!show mao_zhouer @door_in
!cam focus @door_cam 12.5 0
!fade in 1
> 门槛上横着一只猫，睡得很宽。
周逸：让一下。
!wait 1.2
> 猫把一条后腿伸直了，更宽了。
!wait 1.5
> 周逸把行李箱放下，蹲在门口等。
!anim zhouyi sitGround loop
!wait 1.5
!call xm_stop
!turn xiaoman zhouyi
> 柜台后面有人在修一把凳子，扳手停了。
小满：你跨过来嘛。
周逸：它在睡。
小满：它叫周二。它一天睡二十二个钟头，你要等到明天。
周逸：为什么叫周二？
小满(微笑)：比周一强一点。
!wait 0.8
周逸(无语)：……
!call cat_yield
> 猫站起来，走了。走之前在他鞋上踩了一脚。
!cam release 1
!move zhouyi @counter_w walk
!turn zhouyi xiaoman
!turn xiaoman zhouyi
!anim xiaoman idle
> 小满的目光落在他胸口的工牌上，停住了。
!cam focus xiaoman 9 1
小满：快到。南山。
小满：算法策略部。
!wait 1
小满：周、逸。
小满：……真来了啊。
周逸：什么叫真来了？
!anim xiaoman shake
小满：没什么。
!call stool_break
> 她拿扳手往凳子腿上敲了一下。凳子腿断了。
小满(微笑)：欢迎。
!cam release 1
周逸：我来处理一个异常件。订单号七个零带个一，寄件人和收件人都写的我。应该是脏数据，麻烦帮我点个签收，我拍张照就走。
!turn xiaoman @backdoor
小满：阿奶！你的十年来了！
!show anai @backdoor
!move anai @shelf_in walk direct
!anim anai wave
> 一个老太太掀帘子出来，手上全是墨。她先去擦了擦架子最高处的一只小木匣，擦完才看他。
!move anai @counter_in walk direct
!turn anai zhouyi
!turn zhouyi anai
!turn xiaoman zhouyi
阿奶：来了？
周逸：您好，我是——
阿奶：不慌。
!wait 1
!anim anai give
> 她拉开一个抽屉，摸出一封信，搁在柜台上。
!cam focus @letter 7 1.5
!call env_show zhouyi
> 信封黄了，右下角有一块油渍。正面密密麻麻盖着十个戳，一个叠一个：
> 收件人正忙，改日再投。
> 收件人正忙，改日再投。
> 收件人正忙，改日再投。
!wait 1.5
> 寄件人那一栏，是他自己的字。年轻一点，也潦草一点。
周逸：……这是我写的？
阿奶：你问我？
周逸：我什么时候……
（周逸）：十年前。去深圳报到之前，来过一趟大理。跟谁来的？自己。住哪儿？
（周逸）：往上翻。翻不到头。
!call env_hide
!cam release 1
周逸：行。那就是真件。我签。
!anim zhouyi point
!anim anai work
> 阿奶的手按在信上。
!anim anai idle
阿奶：收件要本人签收。
周逸：我就是本人。身份证、工牌、人脸，您挑一个。
阿奶：签收要本人在场。
周逸：我在场。
阿奶：外头今天刮的什么风？
周逸：……西北？
阿奶：门口那棵树，开的什么花？
（周逸）：有树？
? 
* 桃花 -> q1
* 有树？ -> q2
* 您直接说要什么材料吧 -> q3
#q1
小满：十一月。
!goto q
#q2
!turn zhouyi xiaoman
小满：你行李箱现在就靠着它。
!turn zhouyi anai
!goto q
#q3
阿奶：要人。
!goto q
#q
阿奶：最后一个。你刚才在门口，等的是什么？
周逸：猫。
!wait 0.8
> 阿奶看了他一会儿。
阿奶：猫倒是看见了。
阿奶：算你一条腿进来了。你人是来了，魂还在路上，不算在场。
!anim anai pickup
> 她把信收回抽屉。
周逸：阿姨，我们聊一下流程。能不能先签收，后补在场？
阿奶：哪样？
小满：他说先上车后买票。
阿奶：憨包。
周逸：或者我出个授权书，委托我自己……
!turn anai xiaoman
阿奶：小满，拿信。
!turn xiaoman n
!anim xiaoman wave
!wait 1
!turn xiaoman zhouyi
!anim xiaoman give
!turn anai zhouyi
!anim anai shake
> 小满从架子上抽出三封信，又看了看架子最高处的木匣。阿奶摇了一下头。
阿奶：我这铺子有四封信，跟你那封一样，退了十回了。人都在，就是送不到。
阿奶：你把这四封送到，你那封，我给你。
周逸：为什么是我？
阿奶：你不是干这个的？
!wait 1
> 周逸张了张嘴。
周逸：……四单，同城。平均一单四十五分钟，三小时。
!turn zhouyi xiaoman
小满：哈。
周逸：我明早九点的飞机，来得及。
小满(大笑)：哈哈哈哈。
周逸：你笑什么？
小满：没有，我爱笑。
!turn zhouyi anai
!call hand anai bag 3
阿奶：把你那个箱子放下，穿这个。
!call hand_off anai
!call zhouyi_postbag
!sfx cloth
> 一只邮差绿的斜挎包，带子磨得发白。背上去，正好。
!toast 换上了邮包
（周逸）：电脑包还在背上。现在是两份工。
阿奶：这个是小满。她跑腿，你跟着她跑腿。
周逸：您孙女？
小满：她想得美。我是来上班的。
阿奶：上了一年半，修坏我五把凳子。
!turn zhouyi xiaoman
小满：你好呀，周、一。
周逸：你怎么知道他们叫我周一？
!wait 0.6
小满：工牌上写着呢。花名，周一。
!emote xiaoman 汗
阿奶：先吃饭。
!set c1_shop 1
!goto eat
#eat
!fade out 0.8
!wait 0.5
!show zhouyi @table
!show xiaoman @table2
!show anai @table3
!anim zhouyi sit loop
!anim xiaoman sit loop
!anim anai sit loop
!cam focus @tea_cam 11.5 0
!fade in 0.8
> 小院。扒肉饵丝，三大碗，汤上面一层油，撒了葱和薄荷。
!anim zhouyi eat
> 周逸一只手吃，一只手回消息。
!wait 0.8
!anim xiaoman eat
小满：好吃吗？
周逸：热的。
小满：我问好不好吃，你回我温度。
周逸：（他低头看了看碗）……肉的。
!emote anai …
阿奶：他尝不出来。莫问了，吃饱就行。
周逸：我尝得出来，就是在想事。
阿奶：想哪样？
周逸：想三封信的路线。
阿奶：四封。
周逸：架子上只给了三封。
阿奶：第四封你还拿不动。
!wait 0.5
!anim zhouyi idle
!cam focus @wash_cam 11.5 1.2 nowait
!move zhouyi @wash walk
!anim zhouyi work loop
!sfx drip
> 他吃完了，站起来，把自己的碗洗了。顺手把另外两只也洗了，扣好，擦了台面。
!call bowls_off
> 小满看着他，嘴张了一下，又闭上了。
小满：（小声）……烦死了。
周逸：什么？
小满：没什么。你们C座楼下那家肠粉，还开着吗？
!anim zhouyi idle
!turn zhouyi xiaoman
周逸：开着。换老板了，酱油也换了。
!wait 0.8
周逸：你怎么知道我在C座？
小满：工牌背面。
> 周逸翻过工牌。背面夹着一张过期的咖啡券。
!emote xiaoman 汗
!cam release 1.2
!move xiaoman @pr_xm walk nowait
!move anai @pr_an walk nowait
小满：下午教你印甲马！
!set c1_eat 1
!quest q1_print 开始 在小院里跟小满学印甲马 @shop#xiaoman

@scene ch1_print
!tod noon 0.5
!music shop
!cam focus @pr_cam 12.5 1.2 nowait
!move zhouyi @pr_zy walk
!turn zhouyi xiaoman
!turn xiaoman zhouyi
小满：甲马，认得吧？
周逸：打游戏的那个装备？
小满：差不多。木头版子，刷墨，盖纸，刮。印出来烧了，神仙就收到了。
周逸：异步通信。
小满：……
周逸：单向，无回执，不保证送达。
小满：你说话一直这样吗？
周逸：工作日比较严重。
小满：今天礼拜六。
周逸：对啊。
!wait 0.8
!call hand xiaoman brush 2.6
小满：（她把刷子塞给他）刷。
? 
* 有操作手册吗 -> h
* 烧了真的有用？ -> u
#h
小满：有手就行，不用册。
!goto go
#u
小满：你们发出去的那些消息真的有用？
周逸：……有的有。
小满：那就一样。
!goto go
#go
小满：墨要匀，纸不要抖，刮的时候手莫急。这张叫"开路"。收件人魂不在，信送不到，就烧一张，路自己开。
!minigame print
!wait 0.5
!jiama kailu
!equip zhouyi kailu
> 纸揭下来。一匹小马，四条腿都在跑，跑得不太齐。
小满：哟。可以啊。
周逸：第三条腿错版了。
小满：错了才好认。印得一模一样的，神仙分不清是谁寄的。
!wait 0.6
!anim xiaoman work loop
> 她把信、面单、回执理成一摞，在本子上飞快地记。
小满：一号件阿坤，人民路，自提点没有，敲门无应答算C17，打电话不接满三次才能报异常……
周逸：C17？
!emote xiaoman !
小满：什么？
周逸：拒收无应答，C17。那是我们家的内部码。
小满：……谁没点过外卖。
周逸：用户端看不见这个。
!anim xiaoman idle
小满：（她把本子合上了）走不走？天都要黑了。
（周逸）：现在下午两点。
!join xiaoman
!toast 杨小满 加入了
!give kucha 2
!give rushan 2
!set c1_print 1
!quest q1_akun 开始 去人民路，把第一封信给卖唱的阿坤 @oldtown#akun
!tip jiama

@scene ch1_walk
!tod noon 0
!music oldtown
!amb crowd
> 人民路是条下坡路。银器铺子叮叮当当，手鼓店咚咚咚咚，卖鲜花饼的敲着铁皮，每一家都想先被听见。
!cam focus @wk2 12.5 1.4 nowait
!move xiaoman @wk1 walk nowait
!move zhouyi @wk2 walk nowait
> 周逸戴着耳机，走在正中间。
!turn xiaoman zhouyi
!turn zhouyi xiaoman
小满：你把那个摘了。
周逸：我听得见。它有通透模式。
小满：我刚才说你头发上有只虫。
!turn xiaoman zhouyi
!turn zhouyi xiaoman
周逸：听见了。
!wait 1
周逸：……有虫？
小满：飞走半天了。
!wait 0.6
> 一家店门口立着块牌子：来都来了。隔壁那家也立着一块：来都来了，进来坐坐。
周逸：第二家转化率高。
小满：为什么？
周逸：多了一个动作指令。
小满：第一家是我表嫂开的。第二家也是。
!wait 0.6
周逸：……她在做对照实验？
小满：她写错了一块，舍不得扔。
!wait 0.6
!cam focus @dj_cam 11 1.2 nowait
!move xiaoman @dj1 walk nowait
!move zhouyi @dj2 walk
!turn npc_dajie xiaoman
!call hand npc_dajie erkuai
> 路边有个大姐在烤饵块，拿竹片抹酱，抹得很厚。小满走过去，还没开口，大姐已经夹了一个给她。
!anim xiaoman eat
大姐：小满，这个是谁？
小满：收件人。
大姐：噢——瘦的嘛。
!turn npc_dajie zhouyi
!call hand npc_dajie erkuai
> 大姐又抹了一层酱，塞给周逸。
!anim zhouyi eat
大姐：送到哪一步了？
小满：人到了。
大姐：那还早。
!tod golden 40
!wait 0.8
!turn zhouyi xiaoman
!turn xiaoman zhouyi
周逸：你们这儿，都知道"在场"这回事？
小满：我阿奶在这条街上念了半辈子，狗都知道。
!set c1_walk 1

@scene ch1_akun
!tod golden 10
!music none
!move xiaoman @ak_xm walk nowait
!move zhouyi @ak_zy walk nowait
!cam focus @ak_cam 11.5 1.4 nowait
!turn akun s
> 人民路中段。一把吉他，一个音箱，一张塑封的歌单：三首歌，三个价钱，都是三十。
阿坤：点歌扫码，三十块一首。
周逸：阿坤？你的信。
阿坤：三十一首。
周逸：不点歌，送信。有信慢递。
小满：坤哥，我，小满。
阿坤：（他摘下一只监听耳机）哦，小满。你阿奶让你来催房租？
小满：她早不要你那份了。信。
!anim xiaoman give
> 阿坤看了一眼信封上的字，手没有伸过来。
!wait 1.2
阿坤：这人搬走了。
周逸：你不就是阿坤？
阿坤：我是卖唱的阿坤。这信给写歌那个的。
阿坤：他搬走五年了。
周逸：搬哪儿了，方便留个地址吗？
阿坤(微笑)：你这个人还挺负责。
阿坤：没留。
!wait 0.8
路人：老板，《小城慢慢》！
阿坤：好嘞。
!sfx guitar_loop
> 前奏响起来，跟刚才在街口听见的一模一样。连中间那声"大理的朋友你们好吗"的停顿都一样。
周逸：他唱歌的时候没在听。
小满：你怎么知道？你戴着耳机呢。
周逸：他耳机里放的是计时器。我刚才看见屏幕了。三分四十秒，到点收尾。
!wait 1
小满：……你眼睛倒是好使。
周逸：职业习惯。
小满：那这个，按你们的职业，怎么弄？
周逸：连续三次投递失败，退回寄件人。
小满：退了十回了。
!wait 1
周逸：那就是地址错了。
小满：地址没错。人不在。
!turn xiaoman zhouyi
!anim xiaoman give
> 她从包里抽出那张印歪了的小马。
小满：走，找个没人的巷子。
!set c1_akun 1
!goto burn
#burn
!fade out 0.8
!show zhouyi @alley1
!show xiaoman @alley2
!cam focus @alley_cam 12 0.01
!tod dusk 0
!fade in 1
> 背街的小巷。墙头挂着一盏灯笼。
周逸：古城里能动明火？
小满：我们有证。消防的，八八年发的。
周逸：过期了吧。
小满：你把信拿好，挨着火。心里想着收件人。
周逸：想他什么？
小满：你随便想。
（周逸）：三分四十秒。
!anim xiaoman cast
!sfx match
!call burn_jiama
!wait 1
> 纸灰没有往上飘，往墙里飘。
> 墙上起了褶子，像一张纸被人从中间折了一下。
周逸(惊讶)：……这是投影？
小满：你往前走一步就知道了。
周逸：有没有免责声明？
小满：有。
!anim xiaoman point
!sfx paper_big
!fade out 0.6
小满：免责。
!set c1_kailu 1
!map maze_wind start

@scene ch1_maze_in
!tod paper:风 0
!music maze_wind
!muffle 0.6 0
!wind 1 0 0.5 0
!fade in 1.2
!title 纸境|循环巷
> 还是那条巷子。灯笼是画的，墙是画的，月亮是一个圆圆的戳。
!move xiaoman -20.1 51.3 walk nowait
!move zhouyi @wall_in walk
!anim zhouyi point
!wait 0.4
周逸：（他摸了摸墙）纸。
!turn zhouyi xiaoman
!turn xiaoman zhouyi
周逸：我是不是还在飞机上？
小满：你掐自己一下。
周逸：（掐了）……
周逸：疼。但我工作的时候也这样。
小满：听好。这是阿坤的心里头，他把自己绕丢了。路上那些纸片人，都是缠着他的东西，打散就行，打不坏的。
周逸：你来过几次？
小满：阿奶带我来过两回。
周逸：那它的规则是什么？
小满：不知道。每个人的不一样。
周逸：没有文档。
小满：没有。
!wait 0.6
周逸：好吧。右手贴墙，一直走。理论上，所有迷宫都能出去。
小满：你们这些人真的好爱说理论上。
!set c1_maze_in 1
!quest q1_maze 开始 走出循环巷，找到阿坤 @maze_wind

@scene ch1_maze_couple
> 一男一女两个纸片人站在路中间，举着手机。
纸片男：再来一张。
纸片女：刚才那张我闭眼了。
纸片男：来都来了。
纸片女：来都来了。
周逸：麻烦让一下。
纸片男：帮我们拍张照吧。
? 
* 帮他们拍 -> pai
* 绕过去 -> rao
#pai
!anim zhouyi phone
!sfx shutter
> 取景框里只有两个手机壳。
周逸：好了。
纸片女：我闭眼了吗？
周逸：你没有眼睛。
纸片女：……那正好，不用修了。
!stamp stamp_laidou
!goto end
#rao
> 他们绕过去了。
#end
!set c1_maze_couple 1

@scene ch1_maze_again
// 再走一圈，又遇见他们。绕回来这件事让玩家自己先看见，再由台词说破
纸片男：再来一张。
纸片女：刚才那张我闭眼了。
!emote zhouyi ?
!wait 0.6
小满(无语)：……周一。
周逸：嗯。
小满：你那个右手贴墙。
周逸：理论上。
!call look_lantern
周逸：我们第三次看见这盏灯笼了。
小满：你怎么知道是同一盏？
周逸：左下角错版了，跟你教我印的那匹马一个毛病。
!cam release 1
!set c1_maze_again 1

@scene ch1_maze_ayun
!wind 1 0 1.0 1
!sfx gust
> 灯笼一下子全歪向同一边。
> 前面拐角，一把油纸伞。
!call ayun_near
周逸(惊讶)：是你？
阿云：是我。
小满：你好你好，我叫杨小满，慢递铺的。你是？
阿云：你上回也这么说。
小满：上回？
阿云：去年立冬。还有今年立冬。
!emote xiaoman ?
周逸：等等，你怎么进来的？这不是得烧纸吗？
阿云：窗户开着，我就进来了。
（周逸）：哪来的窗户。
阿云：你们走反了。
周逸：我们没有方向，走的是右手法则。
阿云：你们顺着风走的。
!wait 0.8
!anim ayun point
> 她抬手指指灯笼。灯笼歪向他们来的那一头。
阿云：顺着风好走，好走就又回来了。风从哪里进来，哪里才有口子。
小满：要顶着风走？
阿云：我一直都是顶着的。
!cam focus ayun 9 0.8
!anim ayun rub_wrist
阿云：也没有很难。就是费手。
周逸：费手？
阿云：你们快去。我还要……
!wait 0.5
阿云：（她看着周逸包里露出来的一角乳扇）那是什么？
周逸：……乳扇。
? 
* 给她 -> give
* 换她带路 -> trade
#give
!take rushan 1
!anim ayun eat
!goto ate
#trade
阿云(平常)：好。
!take rushan 1
> 她答应得非常快。
!goto ate
#ate
!wait 1.2
!wind 1 0 1.8 0.2
!sfx gust
阿云(惊讶)：甜的。
!wind 1 0 0.8 1
小满：哎哟，风怎么突然……
阿云：甜的呀。
> 她又吃了一口，吃得很严肃。
!join ayun
!toast 阿云 暂时同行
!toast 看灯笼和布幌往哪边歪，逆着风走
!set c1_maze_ayun 1
!quest q1_maze 开始 逆着风走，找到阿坤 @maze_wind

@scene ch1_maze_fan
!cam focus @fan_cam 11.5 1.2 nowait
!move zhouyi @fan_zy walk nowait
> 巷子拐角摆着一排小板凳，纸糊的。都空着，只有最后一张上坐着个纸片姑娘，抱着膝盖。
周逸：您在这儿等人？
纸片听众：嘘。等副歌。
> 远处飘过来半句"大理的朋友你们好吗"。
纸片听众：不是这首。
!wait 1
纸片听众：五年前，有天晚上下小雨，人都走光了，他以为没人，哼过一首没有词的。
纸片听众：我蹲在那边屋檐底下系鞋带。我系了七分钟。
!wait 1
小满：你没跟他说？
纸片听众：我怕我一站起来，他就停了。
!wait 1.5
> 她从怀里掏出一张点歌单，三十块钱，叠得整整齐齐。歌名那一栏，写的是"那天那首"。
纸片听众：我来过四回。他说歌单上没有。
!wait 1
? 
* 替她带进去 -> take
* "你再等等，今晚可能有。" -> wait
#take
!set fan_note 1
周逸：我带给他。
!goto fin
#wait
!set fan_wait 1
纸片听众：我等的。我鞋带长。
#fin
!set c1_maze_fan 1

@scene ch1_maze_band
!cam focus @stage_cam 11 1.3 nowait
> 一个纸做的小舞台。两个纸片人，一个抱吉他，一个坐在鼓后面。
纸片阿坤：再等我两天。
纸片阿木：棚都订了。
纸片阿坤：词就差一点了。快了快了。
纸片阿木：你先哼着，我把鼓垫上。
纸片阿坤：哼的不算。写完再说。
纸片阿木：……那等你词写完，我再打。
!wait 0.6
纸片阿木：那我回楚雄了。
纸片阿坤：再等我两天。
!wait 1
> 舞台转了一圈，从头开始。
!call band_turn
纸片阿坤：再等我两天。
> 第二遍，鼓后面没有人。
纸片阿坤：词就差一点了。快了快了。
!wait 1.5
!emote ayun …
阿云：他说快了。
小满：说快了的都没快过。
!wait 0.8
> 周逸和阿云谁也没接话。
!set c1_maze_band 1

@scene ch1_boss_pre
!wind 1 0 1.5 1
!music none
!cam focus @boss 14 1.5
> 巷子的尽头，没有墙了。一台喇叭那么高的留声机，身上糊满了点歌单。阿坤坐在喇叭里，抱着吉他，嘴一张一合。
留声机：大理的朋友，你们好吗。
周逸：阿坤！
阿坤：三十一首。
小满：坤哥，回家了！
阿坤：三十一首。
周逸：（他掏出钱包）我点一首。
!wait 0.6
阿坤：唱哪首？
!if fan_note fn
周逸：没写完的那首。
!goto bx
#fn
> 周逸把那张点歌单递上去。阿坤念出来。
阿坤："那天那首。"
#bx
!wait 1.5
!sfx record_scratch
> 所有的点歌单一起翻了个面。背面也是点歌单。
留声机：没有这首歌。
留声机：没有这首歌。没有这首歌。没有这首歌。
阿云：他生气了。
周逸：他害怕了。
!cam release 0.5
!set c1_boss_pre 1
!battle boss_xunhuan
!goto post
#post
!tod paper:风 0
!music none
> 点歌单一张一张往下掉。最底下压着一张手写的，墨都淡了。
> "副歌那里可以不唱词。哼就行。"
!wait 1.5
!cam focus @boss 14 1.6 nowait
> 喇叭里，阿坤抬起头。他好像听见了什么，侧过耳朵。
阿坤：……谁在外面？
周逸：送信的。
!wait 1
阿坤：哦。
阿坤：进来吧。
!fade out 1.2
!leave ayun
!set c1_boss 1
!map oldtown akun_night

@scene ch1_letter
!tod night 0
!amb night_street
!wind 0.2 0 0.2 0
!show akun @akun_seat
!anim akun sit loop
!show xiaoman @akun_xm
!cam focus @akun_cam 12.5 0
!call hand akun letter 600 keep
!fade in 1.5
> 人民路。人少了，摊子收了一半。阿坤坐在音箱上，信在他手里。
!wait 1
阿坤：是阿木的字。以前给我打鼓的。
阿坤：他肯定骂我。
小满：你拆嘛。
阿坤：棚费我自己赔的，没让他出。
阿坤：就跟他说，等我两天。五年了。
阿坤：你们说他会写几页？
周逸：一页。很薄，超不过二十克。
!wait 1
> 阿坤拆开了。
!letter akun
!wait 1.5
!call hand_off akun
!anim akun typing loop
> 阿坤的手指在琴箱上敲起来。敲到第三下，空了一下。
> 又敲了一遍，还是空那一下。
!anim akun sit loop
阿坤：（他笑了一声）瓷砖七折。
!anim akun cry
!wait 2
小满：坤哥……
阿坤：他打鼓从来不等人。就这一下，他每回都等我。我一直以为是他打慢了。
!wait 1.5
!anim akun sit loop
!turn akun zhouyi
阿坤：（他抬起头，看周逸）你。会打鼓吗？
周逸：不会。
阿坤：会数数吧？
周逸：……会。
!call hand akun none
!call drum_on
> 一只手鼓塞进他怀里。
阿坤：我敲一遍给你。
!call akun_demo
阿坤：空的那下，千万别填。
!emote zhouyi 汗
周逸：填了会怎么样？
阿坤：我没气了。
阿坤：副歌最后还有一回，要空很久。你就停着，等我。
!set c1_letter 1
!goto song
#song
!wait 0.5
!move akun @stage walk
!anim akun strum loop
!cam focus @akun_cam 13.5 1.2
阿坤：各位，不好意思。今天最后一首，不收钱。没名字，词也没写完。
路人：老板，《小城慢慢》！
阿坤(微笑)：卖完了。
!muffle 0.3 6
!minigame akun
!anim akun sing loop
!wait 0.5
> 副歌那里，阿坤没有词，就哼。哼着哼着，唱出了声。
> 唱到第二遍，整条街都会了。
> 空的那一下，谁也没出声，都在等他。
> 对面屋檐底下蹲着个姑娘，在系鞋带。系好了，拆开，又系了一遍。
!wait 1
> 周逸发现自己戴着耳机。
!anim zhouyi nod
!sfx headphone_off
!muffle 0 3
!call sound_returns
!wait 3
> 有人在笑。有人在洗碗。远处有一条狗，近处有一双拖鞋。
> 风从街口进来，把布幌子一面一面翻过去，每一面的声音都不一样。
!wait 2.5
（周逸）：……
（周逸）：一直这么吵吗。
!wait 1.5
!turn xiaoman zhouyi
!turn zhouyi xiaoman
小满：你怎么了？
周逸：没事。
周逸：你刚才说话，尾音是往上走的。
小满：……我一直这样啊。
周逸：我不知道。
!wait 1
!turn zhouyi akun
!turn xiaoman akun
!turn akun zhouyi
阿坤：哥们儿，鼓打得可以。漏了两下，不过漏得挺诚恳。
阿坤：你帮我想个名字吧，这歌。
? 给这首歌起个名字
* 《等风停》 -> s1
* 《米线坨了》 -> s2
* 《瓷砖七折》 -> s3
#s1
!set song_name 1
!set song 等风停
阿坤：等风停……下关的风不停的。
阿坤：行。就叫这个。
!goto rec
#s2
!set song_name 2
!set song 米线坨了
阿坤(大笑)：米线坨了！
阿坤：第二段正好有这句。你听词了。
!goto rec
#s3
!set song_name 3
!set song 瓷砖七折
阿坤(大笑)：他听了得跟我收版权费。
阿坤：行，就这个。
!goto rec
#rec
!call drum_off
!anim akun idle
!wait 0.6
!anim xiaoman give
小满：坤哥，签个字。写"收到"。
> 阿坤接过笔，写了两个字，又在后面画了一个休止符。
!receipt akun
!sfx stamp
!add delivered 1
!stamp stamp_akun
!jiama fengbo
阿坤：小满，跟阿奶说，写歌那个，搬回来了。
阿坤：房租还是不交啊。
!set c1_song 1
!quest q1_tea 开始 回慢递铺交回执 @shop#to_shop
!tip map
!save

@scene ch1_tea
!tod night 0
!music shop_night
!amb crickets
!show zhouyi @table
!show xiaoman @table2
!show anai @table3
!anim xiaoman sit loop
!anim anai sit loop
!cam focus @tea_cam 13 0
!fade in 1
> 小院里点着一盏灯。炭炉上架着个小砂罐，茶叶在里头跳。
!anim zhouyi sit loop
阿奶：听见了？
周逸：听见什么？
阿奶：你说听见什么。
!wait 1
> 罐子里嗞啦一声。墙外有人骑车过去，铃响了两下，第二下轻一点。
周逸：……听见了。
阿奶：喝茶。
!turn anai zhouyi
!call hand anai cup
> 一只牛眼那么大的盅子，浅浅一口，黑的。
!turn anai s
小满：阿奶以前送信，一天三道，走到山顶还能骂人，靠的就是这个。
阿奶：走到山顶哪个骂人。没有力气。下山才骂。
!wait 1
阿奶：有一年雪大，我背一封信上去，走了两天。那家就一个老头，信是他弟弟写的，就问他家的狗还在不在。
周逸：两天，就为一条狗？
阿奶：他蹲在门口，念给狗听。念了三遍。
!wait 1.5
阿奶：我在旁边烤火。那个火，我现在还觉得暖。
!wait 1
小满：头道茶，苦的。慢点啊，我第一次喝——
!anim zhouyi drink
> 他一口干了。
小满：……脸皱了三天。
!wait 1.5
周逸：嗯。
小满(惊讶)：不苦？
周逸：热的。
!wait 1
!emote xiaoman …
阿奶：莫急。他耳朵才回来，舌头还没到。
周逸：阿奶，您白天说我魂在路上。具体丢了什么，有清单吗？
阿奶：四样。
阿奶：听见。看见。睡着。惦记。
周逸：我睡得着。
阿奶：你昨晚睡几点？
周逸：……
周逸：剩下的能不能并行处理？
阿奶：憨包。
!move anai @shelf_in walk nowait
!wait 0.8
> 她起身，又去擦架子最高处那只小木匣。
（周逸）：一单，用时九小时十一分。还剩三单。
（周逸）：明早九点的飞机。
!wait 1
> 他掏出手机，划了两下。
!anim zhouyi phone
小满：干吗呢？
周逸：改签。预估有误，我修正一下排期。
小满：哈。改到什么时候？
周逸：后天。最晚后天。
!ticket 周一 09:00　大理 → 深圳（改签 1 次，手续费 210 元）
小满：后天哪够。
周逸：够。今天是学习成本。
!sfx phone_buzz
> 老K：红的那个关了没
> 周逸：快了快了，就差一点
!set c1_tea 1
!quest q1_night 开始 睡不着。去才村码头走走 @pier
!goto bed
#bed
!move anai @tea_back walk
!turn anai zhouyi
!turn zhouyi anai
阿奶：阁楼给你铺好了。
周逸：谢谢阿奶。
!wait 0.8
!fade out 1.2
!wait 1
> 01:20。
> 02:05。
> 02:48。
> 楼板底下，有人在洗牌，压着嗓子说话。
> 小满：阿奶，他怎么不像啊。
> 阿奶：不像哪样？
> 小满：……不像我想的那样。
> 阿奶：你想的哪样？
!wait 1
> 小满：没什么。碰。
（周逸）：阁楼上能听见所有的声音。这是好事吗。
!map pier night

@scene ch1_night
!tod moon 0
!music erhai_night
!amb lake_night
!wind 1 0 0.7 0
!hide xiaoman
!show ayun @pier_end
!move zhouyi -2.9 -21.6 tp
!turn zhouyi n
!wait 0.3
!fade in 1.5
> 码头尽头，伞还在那里。
周逸：你不用回家？
阿云：再吹一会儿。
周逸：吹什么？
阿云：吹风。
（周逸）：也行。
!move zhouyi @bench walk
!anim zhouyi sit loop
周逸：坐吗？
阿云：不坐。坐下就不想起来了。
!wait 1.5
!cam focus @moonw 15 3 nowait
> 月亮在水里，被推得一截一截的。
!wait 1.2
!cam focus @nt1 10.5 1.6 nowait
!sfx phone_buzz
> 老K：预计几点
!anim zhouyi phone
> 周逸：快了快了
阿云：你也在等水开？
周逸：等什么？
阿云：水开。
周逸：……不是，我在等一个工单关掉。你烧水了？
!wait 1
!anim ayun point
阿云：吹开。（她朝湖面抬了抬下巴）只差一点了。前几日，那边，开了这样宽一条缝。
!turn ayun -0.8
!call hand ayun none
> 她比了一下，两根手指的宽度。
!turn ayun n
周逸：那离湖底还有多少？
阿云：很多。
!wait 1.2
阿云：不过快了。
（周逸）：……这话我刚打出去。
!cam focus @nt1 7.6 1.2
!turn ayun -0.8
!anim ayun rub_wrist
> 她揉了揉右手腕。
周逸：你手怎么了？
!anim zhouyi rub_wrist
阿云：老毛病。你呢？
> 周逸低头。他自己的右手也握着自己的手腕。
周逸：鼠标手。
阿云：（她肃然起敬）你还养这个。
!emote zhouyi 汗
? 
* 跟她解释鼠标 -> mouse
* 不解释了 -> skip
#mouse
周逸：一个工具，手放上去，一天点几千下。
阿云：点了会怎样？
周逸：外卖快一点。
阿云：快了的那一点，给谁？
!wait 1.5
周逸：……
周逸：没人问过这个。
!set mouse_talk 1
!goto after
#skip
> 她郑重地点了点头，没有追问。
!goto after
#after
!wait 1.5
!turn ayun n
!cam focus @moonw 17 4 nowait
周逸：我上班的地方也能看见海。
阿云：那海底看得清么？
周逸：……没去看过。二十分钟的路。
阿云：（她很体谅）你也忙。
!wait 1.5
!cam focus @nt1 10 1.6 nowait
阿云：你今天那个鼓，我听见了。
周逸：你在街上？
!turn ayun -0.8
阿云：我在上头。
!anim ayun wave
> 她指了指天，又觉得不妥，改指了指屋顶。
!turn ayun n
阿云：中间空一下，那里最好。
周逸：阿坤说那是换气的。
阿云：换气。
!wait 1.5
> 她把这两个字小声念了一遍。
!wait 1
!sfx phone_buzz
> 妈妈：吃饭了吗
!anim zhouyi phone
!wait 1.5
> 周逸：吃了。饵丝。
> 妈妈：什么丝
!wait 1
> 他抬起头想说句什么。伞下的人看着湖。
（周逸）：……奇怪。我刚才还看着她的脸。
阿云：怎么了？
周逸：没事。
周逸：我记人挺准的，一般。
阿云(微笑)：不打紧。都这样。
!cam pull 1 4
!wait 3
!fade out 2
!set c1_done 1
!add talk_ayun 1
!save
!map shop morning

@scene data_akun
// 小游戏字幕，"> 小节 词"。副歌没有词，阿坤哼着哼着唱出声
> 4 下关的风　吹了一整夜
> 6 吹翻谁家晾着的蓝
> 8 你说等等　等风停了就走
> 10 我说好啊　反正也不急
> 12 啦——
> 16 啦——啦——
> 20 米线坨了　你还没来
> 22 那我先坐下　你慢慢来
> 24 （整条街）啦——
> 28 （整条街）啦——啦——

@scene lyric_song
// 主题曲完整歌词（片尾字幕用）。副歌第二行后面"（空）"= 换气那一下
> 下关的风吹了一整夜
> 吹翻谁家晾着的蓝
> 你说等等，等风停了就走
> 我说好啊，反正也不急
> 等风停　等到茶都凉
> 等风停　（空）　等到米线坨了
> 等风停　你先坐下来
> 啦啦啦　（空）　啦啦啦啦
> 苍山顶上谁还没睡
> 灯也不关，窗也不关
> 你说快了，快了，就差一点
> 我说嗯，我给你留着门
> 等风停　等到月亮偏
> 等风停　（空）　等到猫都困了
> 等风停　你先坐下来
> 坐到忘了　在等哪一阵风

@scene npc_dapeng_1
!if m_dp1 again
大鹏(大笑)：哥！回来啦！
周逸：你腿怎么了？
大鹏：哦这个，打篮球扭的。投三分，帅，落地没落好。
周逸：……你这个走法不像脚踝。
大鹏：哥你还懂这个。乳扇吃不吃？玫瑰的，原味的，还有巧克力的，巧克力的我不推荐，但年轻人爱点。
!wait 0.5
大鹏：对了，你见没见着一个人，在我这儿赊了三串。
周逸：长什么样？
大鹏：（他想了很久）……白的？
!emote dapeng ?
大鹏：怪了。我记账从来记脸。
!set m_dp1 1
!end
#again
大鹏：哥，那三串变五串了。我还是没看清是谁。

@scene npc_anai_1
!if c1_song late
!if c1_print mid
阿奶：吃完了就去干活。
!end
#mid
> 阿奶在刻版子，刻的是一匹马。旁边那只小木匣被她擦得发亮。
周逸：阿奶，那匣子里是什么？
阿奶：信。
周逸：给谁的？
阿奶：晓得给谁，还放在这儿？
!end
#late
阿奶：茶要凉了。

@scene npc_xiaoman_1
!if c1_print b
小满：墨在缸里，纸在架上，手在你身上。来嘛。
!end
#b
!if c1_akun c
小满：阿坤下午都在人民路中间，你听见"大理的朋友你们好吗"就是他。
!end
#c
小满：走嘛，愣着干吗。

@scene npc_akun_1
!if c1_song sung
阿坤：三十一首。……哎是你。你站着听，不收钱，别往前凑。
!end
#sung
阿坤：我在给第三段填词。
阿坤：不急。填不出来就哼。

@scene npc_ayun_1
阿云：你忙你的。我看着水。

@scene npc_xiezhen_1
摄影师：新娘子，看我，看远方，看我，笑，不要笑到牙。
新娘：我看远方还是看你？
摄影师：看我身后的远方。
（周逸）：需求冲突。

@scene npc_nanmen_dashu
大叔：小伙子，你说这个城门是古的吧？
周逸：应该是。
大叔：我也觉得是。可我又看见一根网线。
`;var J2={};X(J2,{default:()=>nx});var nx=String.raw`
@scene ch2_morning
!set ch 2
!tod dawn 0
!sat 0.85 0
!wind 0.5 0 0.5 0
!music shop
!amb morning
!show zhouyi @stairs
!show anai @counter_in
!show xiaoman @counter2
!turn xiaoman w
!fade in 1.5
!title 第二章 花|上关花
> 阁楼。周逸睁着眼睛，听完了一条狗、两拨鸡，和一个很早就起来磨豆浆的人。
（周逸）：五点四十一睡着，六点二十醒。三十九分钟。
（周逸）：比飞机上还少一分钟。
!move zhouyi @counter_w walk
!turn zhouyi anai
!anim anai drink
> 楼下，阿奶坐在柜台后面，喝一碗豆浆。
!turn anai zhouyi
阿奶：起了？
周逸：起了。二号件呢？今天早点出发。
!anim anai give
!wait 0.5
!turn anai xiaoman
> 阿奶把一封信推过来。推到一半，拐了个弯，推给了旁边的小满。
!wait 0.6
!anim xiaoman surprised
!emote xiaoman !
> 小满看了一眼信封。信封就不见了。
小满：这封，地址糊了。
周逸：我看看。
小满：糊了，看不出来。喜洲那边吧，大概。先去喜洲。
周逸：一个字都看不清？
小满：能看清，看清了是糊的。
（周逸）：她心虚的时候字会变多。
!wait 0.8
!anim anai drink
> 阿奶喝豆浆，眼睛从碗沿上面看过来。
阿奶：小满。
小满：嗯。
阿奶：空手上门不好看。带点东西。
小满：……晓得了。
!show ayun @door
!wind 0.8 0 0.8 0.5
!sfx gust
!cam focus @door_in 13 1.4 nowait
!turn zhouyi ayun
!turn xiaoman ayun
!move ayun @door_in walk
!turn ayun zhouyi
> 门帘掀起来，又落下去。阿云站在门口。外头露水很重，她伞上一滴都没有。
阿云：听说今日要去喜洲。
周逸：听谁说的？
阿云(平常)：粑粑，要趁热。
!anim xiaoman wave
小满：你好你好，我叫杨小满，慢递铺——
阿云：我晓得。
!wait 0.6
小满：我们见过？
周逸：昨天，阿坤那条巷子里。她给我们带的路。
小满：对对对！……对。她？
!wait 0.8
!anim xiaoman work loop
> 小满从耳朵后面摸出一支笔，在手心里写字。
周逸：写什么？
小满：记一下。"阿云，白衣服，能吃。"
!anim xiaoman idle
阿云(微笑)：是我。
!join ayun
!set c2_morning 1
!quest q2_market 开始 去古城菜市场，买三样东西带上门 @oldtown#market

@scene ch2_market
!tod dawn 0
!music market
!amb market
!move zhouyi @mk_z walk nowait
!cam focus @mk_c 13.5 1.6 nowait
!fade in 1
> 菜市场。水珠，鱼腥，香菜根上的泥，一整面墙的干辣椒。
小满：听好了，核桃、红糖、乳扇。还价这个事情，你看我。
!move xiaoman @stall1 walk
小满：嬢嬢，核桃咋卖？
卖菜嬢嬢：二十二。
小满：二十二？隔壁十八。
卖菜嬢嬢：那你去隔壁。
小满：隔壁的没有你的薄嘛，我这不是来你这里了。十八，我拿三斤，下回还来。
卖菜嬢嬢：十九。
!call hand xiaoman none
小满：好嘞。
!wait 0.4
!turn xiaoman zhouyi
小满：看懂没？
周逸：先锚定竞品价，再肯定差异化，最后拿复购换折扣。
小满：……我就是会买菜。
!move xiaoman @mk_x walk nowait
!move zhouyi @stall1 walk
> 周逸没跟上来。他站在嬢嬢的摊子前面，看她找零钱。
周逸：嬢嬢，您惯用右手，钱盒子放左边，每一单要转一次身，三秒。葱卖得最快，放在最里头。
? 
* 我帮您挪一下 -> move
* （算了，不是我的事） -> nah
#move
!move zhouyi @mk_z2 run
!anim zhouyi work
!sfx shuffle
!wait 0.6
!fade out 0.4
!sfx coin
!call market_sold
!wait 0.5
!move zhouyi @stall1 walk tp
!fade in 0.5
> 三分钟以后，摊子变了个样。又过了二十分钟，葱卖完了，菜也卖完了。
卖菜嬢嬢：哎哟！小伙子板扎！平时要卖到十一点呢！
（周逸）：提效百分之两百。
!wait 1
!anim npc_niangniang sit loop
> 嬢嬢收了秤，在空摊子后头坐下来。左右看了看。
卖菜嬢嬢：那我现在做哪样？
周逸：您可以回家了。
卖菜嬢嬢：回家也是我一个人坐着。在这里还有人跟我讲讲话。
!wait 1.8
!call hand npc_niangniang veg 2.6
卖菜嬢嬢：没事没事，你好心。来，这把香菜给你，我藏了一把。
!toast 得到：一把香菜
!set market_opt 1
!goto fin
#nah
> 嬢嬢转身，三秒，找钱。转身，三秒，跟旁边卖豆腐的说了句话。
（周逸）：……那三秒她在聊天。
#fin
!turn xiaoman zhouyi
!turn zhouyi xiaoman
小满：走啦！周一！
!move ayun -23.4 -2.6 walk tp
!call hand ayun pile 300 keep
!move ayun @mk_a walk nowait
!turn xiaoman ayun
!turn zhouyi ayun
> 阿云抱着一捧东西从人群里出来：两块米糕，一根黄瓜，半个梨，一条活的泥鳅。
阿云：他们让我尝的。
小满：谁让你尝的？
阿云：都让。
阿云：这个还没有尝。
!emote xiaoman !
小满(惊讶)：那个不是让你尝的！
!call hand_off ayun
!give rushan 2
!give kucha 1
!set c2_market 1
!quest q2_market 完成
!quest q2_ride 开始 去南门外，坐小满的电三轮去喜洲 @oldtown#trike

@scene ch2_ride
!tod noon 0
!wind 0.6 0 0.5 0
!music ride
!amb lake
!show xiaoman @trike
!call ride_ready
!cam focus @sign 5.2 0
!fade in 1
> 一辆电三轮，车斗漆成红的，两边各写三个字：风火轮。两个"轮"字，都掉了一半漆。
!cam release 1.4 nowait
周逸：你有驾照吗？
小满：有。你坐后头，跟她一起，抓稳。
周逸：安全带？
小满：那条麻绳。
> 阿云已经站在车斗里了，一只手扶着栏杆，目视前方。
周逸：您坐下来，危险。
阿云：我站惯了。
!minigame ride1
!stamp stamp_fenghuolun
!set c2_ride 1
!goto ch2_stop

@scene ch2_stop
!call stop_ready
!cam pull .5 3
> 车停在一排大青树底下。一边是洱海，一边是田，路就这么窄。
!cam focus @stop_mid 15.5 2.2 nowait
!sfx kickstand
小满：歇五分钟，车烫了。
!wait 1.5
周逸：导航说再开十一分钟就到。
小满：车烫了。
（周逸）：电三轮烫什么。
!wait 1
> 水鸟在远处排成一条线，散开，又排成一条线。
!wait 2
!anim zhouyi phone loop
!turn ayun zhouyi
阿云：这是何物？
!anim ayun point
> 她指着周逸的手机。
!anim zhouyi idle
!turn zhouyi ayun
周逸：手机。能打电话、看路、拍照。
阿云：拍照。
小满：你没拍过照？来来来，合影！周一，你手长，你拿。
!turn zhouyi s
!turn ayun s
!anim zhouyi phone
小满：你往中间来，哎呀伞收一下，挡我脸了。
阿云：伞不能收。
小满：那歪一点。好好好，就这样！茄——子！
阿云(平常)：茄子。
!sfx shutter
!call photo
!wait 0.8
> 照片里：左边周逸，眼睛半闭。右边小满，笑得只剩牙。
> 中间一片白。
小满：逆光了。
周逸：太阳在那边。
小满：那就是糊了。
!wait 1
阿云：我好看么？
? 
* 好看 -> a
* 有点曝光过度 -> b
#a
阿云(得意)：我就知道。
!goto end2
#b
阿云：过度？
周逸：就是……太亮了。
阿云(脸红)：过奖。
#end2
!call photo_off
!set photo 1
小满：走了走了，车凉了。
!quest q2_ride 完成
!set c2_stop 1
!map zhoucheng xizhou

@scene ch2_xizhou
!tod noon 1
!music xizhou
!amb field
!call xizhou_cast
!cam focus @xz_sign 15 0.01
!fade in 1.2
> 喜洲。村口一大片稻子，黄得发亮，边上立着牌子：本田不收割，供拍照，10 元。
!cam focus @xz_mid 14.5 1.6 nowait
周逸：别处都割完了。
小满：就留这一块，给你们拍的。
周逸：谁种的？
小满：我二叔。他说现在种地主要是种个背景。
!wait 0.8
> 炉子前头排着队。上下两层炭火，中间烤着面饼，油滋滋地响。
小满：喜洲粑粑。甜的包玫瑰豆沙，咸的包葱花肉末，吃哪个？
? 
* 甜的 -> sweet
* 咸的 -> salty
* 哪个快拿哪个 -> fast
#sweet
!set baba 1
!goto eat
#salty
!set baba 2
!goto eat
#fast
小满：都要七分钟。
周逸：那都行。
小满：没有"都行"这个味道。
!wait 0.8
周逸：……咸的。
!set baba 2
#eat
!anim zhouyi eat
!wait 1.5
小满：别说热的。
!wait 0.8
周逸：烫。
小满(大笑)：行，有进步。
!anim ayun eat
!wind 1 0 1.2 0.5
> 阿云已经吃完第三个了。她每吃一个，稻子就整片矮下去一次，再慢慢站起来。
!wait 1
!wind 0.6 0 0.5 1
小满：吃完带你们看个照壁，再看个大青树，再去看我二叔家的鸭子……
周逸：小满。
小满：鸭子特别好看。
> 她围裙口袋里露出一个信封角。
（周逸）：信封上那个"收"字，最后一笔拖着个小钩。
（周逸）：慢递铺的价签，"八毛起收"，也有这个钩。
（周逸）：寄件人是她。
? 
* "信是你写的吧。" -> say
* （陪她看鸭子） -> duck
#say
!set xm_say 1
!anim xiaoman surprised
小满：……你偷看了？
周逸：没有。"收"字那个钩。
!wait 1.5
小满：你这个人，干吗把聪明用在这种地方。
周逸：只会用在这种地方。
!wait 1
小满：我十八岁写的。写得很难听。给我妈的。
周逸：那今天先不送也行。
小满：你不是赶时间吗？
周逸：鸭子不是还没看吗。
!wait 1
小满：鸭子有什么好看的。走，送信。
!goto go
#duck
!set xm_wait 1
周逸：鸭子有几只？
小满：……七只。
周逸：看看吧。
!fade out 0.8
!wait 0.5
!call ducks
!fade in 0.8
> 七只鸭子。看了四十分钟。
> 其中一只走路外八。
!wait 1.2
小满：……看完了。
周逸：嗯。
小满：你也不问我。
周逸：问什么？
!wait 1.2
!call pocket_out
!call hand xiaoman letter 6
> 小满把那封信从口袋里拿出来，正面朝上，自己看了一会儿。
小满：你什么时候知道的？
周逸：早上七点十分。
小满：那你陪我逛了五个钟头？
周逸：粑粑挺好的。
!wait 1
小满：走，送信。给我妈的。写得很难听，你有个准备。
#go
!stamp stamp_xizhou
!give baba 2
!set c2_xizhou 1
!quest q2_sufen 开始 去周城杨家染坊，把信给小满的妈妈 @zhoucheng#yard_in

@scene ch2_sufen
!call yard_cast
!tod noon 1
!music ranfang
!amb yard
!cam focus @yard_far 21 0.01
!fade in 1
!cam focus @yard_mid 14.5 5 nowait
> 院子里挂满了布，一样长，一样宽，一样的蓝。三口大缸，一股发酵的草味。
> 一个女人站在缸前面，两只手插在缸里。手抬起来，十个指头是蓝的。
!anim xiaoman wave
小满：妈。
素芬：放那儿。
小满：我还没说放什么呢。
素芬：饭在锅里。
周逸：阿姨好，我是慢递铺——
素芬：放那儿。
!cam focus @desk_c 9.5 1.4
!turn zhouyi @desk_c
> 周逸看了看"那儿"。那儿有一张桌子，上面放着一摞账单、半个馒头、一盒没拆的护手霜、一部正在响的手机，和去年的日历。
!call hand ayun pear 4 keep
!move ayun @desk_l walk
!anim ayun give
!sfx wood
!call desk_add pear
!call hand_off ayun
> 阿云把手里的半个梨也放了上去。
阿云：放好了。
!cam focus @yard_mid 13.5 1.4 nowait
!wait 0.6
小满：这么多布，做什么用？
素芬：订单。
小满：多少？
素芬：三千。
小满(惊讶)：三千条？谁要的？
素芬：罗荃文旅。同款蓝，月底交。
小满：你手还要不要了？
素芬：要一样的，才给钱。
小满：你以前说扎染没有两块一样的！
素芬：你以前还说不回来。
!wait 1.2
!emote xiaoman 怒
!move xiaoman @by_vat walk
!turn xiaoman sufen
!anim xiaoman give
> 小满把信往前一递。递得太快，像递一张罚单。
小满：有你一封信。
素芬：放那儿。
小满：你看一眼。
素芬：看见了。忙完看。
> 她的手一直没从缸里出来。
小满：什么时候忙完？
素芬：快了。
!wait 1.5
!move ayun @behind walk nowait
!cam focus @kitchen_c 14 1.4 nowait
!move xiaoman @kitchen run
!sfx cup
> 小满转身进了灶房。锅盖掀开，又盖上。
小满：……你自己吃了没有？
素芬：吃了。
小满：这锅饭一粒都没少！
素芬：早上吃的。
小满：早上的馒头还在桌上，咬了一口！
!wait 1
!cam focus @desk_c 11 1.4 nowait
!call hand xiaoman bowl 20 keep
!move xiaoman @desk_r walk
!turn xiaoman @desk_c
!anim xiaoman give
!wait 0.5
!call hand_off xiaoman
!call desk_add bowl
!sfx wood
> 她盛了一碗出来，夹了三筷子菜，摁得实实的，往"那儿"一放。桌子都响了一声。
小满：放这儿了啊！
!wait 1
!wind 0.2 0 0.02 0.5
!move ayun @ay_look walk tp
!cam focus @ay_look_c 11.5 1.4 nowait
!wait 0.8
!turn ayun sufen
> 风停了一小会儿。阿云转过头，看了素芬一眼。
!move ayun @behind walk nowait
!set c2_sufen 1
!goto ch2_luozong

@scene ch2_luozong
!sfx car_quiet
!wind 0.6 0 0.4 1.5
!show luozong @gate
!cam focus @gate_in 13 1.4
!move luozong @gate_in walk
!turn luozong sufen
!wait 0.4
!anim luozong bow wait
!move luozong @yard walk nowait
!cam focus @yard_mid 14 3 nowait
!move xiaoman @by_vat walk nowait
> 一辆电动车停在门外，没有声音。进来一个人，新中式的褂子，手串，先在门口把鞋底擦干净了。
罗总(微笑)：杨老师，打扰您了。我路过，看看您。
素芬：货没好。
罗总：不急。我们从来不催人，您慢慢来。
!sfx phone_buzz
> 素芬的手机亮了。
> 罗荃文旅小助理：姐，在吗，今晚能先给一批吗
!wait 0.8
罗总(微笑)：年轻人。我回去说他。
!turn luozong zhouyi
!turn zhouyi luozong
!turn xiaoman luozong
罗总：您是外地来的朋友？睡得不好吧。
周逸：你怎么看出来的？
罗总：您站着的时候，脚后跟是抬着的。
!wait 1
!anim zhouyi think
> 周逸低头看了看。是抬着的。
!anim luozong give
罗总：罗荃文旅，做疗愈的。七十二小时，高效放松，满意度百分之九十八点六。
周逸：样本量多少？
罗总(微笑)：您是同行。
周逸：剩下那百分之一点四呢？
罗总：睡着了，没填问卷。
!wait 0.8
（周逸）：这个回答很好。他有团队。
!wind 0.8 0 0.7 0.5
!move ayun @chair_side walk
!anim ayun think
> 阿云从布后面绕出来，手指上沾了一点蓝，正在闻。
> 罗总捻手串的手停住了。
!turn luozong ayun
!cam focus @chair_c 11 1.8 nowait
!wait 1.5
> 他走到墙边，搬了一把竹椅过来，掏出手帕，把椅面擦了一遍。
!call chair
!turn luozong ayun
!turn ayun luozong
!anim ayun idle
罗总：您坐会儿。站久了，腰受不住。
阿云：我不坐。
罗总：我知道。
!wait 1.2
罗总：椅子放在这里。您什么时候想坐都行。
阿云(微笑)：你人真好。
!wait 1
!turn luozong ayun
!wait 0.4
!anim luozong bow wait
> 罗总笑着往后退了一步，微微欠了欠身，走了。
!move luozong @gate walk
!hide luozong
!cam focus @yard_mid 13 1.4 nowait
!turn xiaoman ayun
!turn ayun xiaoman
小满：他谁啊，对你这么客气？
阿云：不认得。
阿云：……有点眼熟。
!wait 0.8
!turn xiaoman sufen
小满：妈，那信……
素芬：放那儿。
!wait 1
!turn zhouyi sufen
周逸：她人在这儿。
小满：嗯。
周逸：不在场。
小满：……嗯。
!wait 0.8
> 小满抽出一张"开路"。她拿打火机的手很稳，打了三次才着。
!anim xiaoman cast
!call burn_jiama
!sfx paper_big
!fade out 0.8
!set c2_kailu 1
!map maze_dye start

@scene ch2_maze_in
!tod paper:花 0
!music maze_dye
!wind 0.3 0 0.3 0
!fade in 1.2
!title 纸境|染布阵
> 布。从天上垂下来，看不见顶。一块挡着一块。
!move xiaoman @door4x walk nowait
!move zhouyi @door4 walk
!call hand zhouyi none
> 周逸推了推面前的布，推不动。
周逸：门禁。
小满：你看这个颜色。
> 布上有个戳：四。旁边摆着一口缸。
小满：这是浸了四道的。浸一道叫月白，两道天青，三道缸青，四道就深了。
!move xiaoman @vat0x walk nowait
!move zhouyi @vat0 walk
!turn xiaoman zhouyi
> 她把周逸的袖子拽过去，按进缸里。
周逸：这是我唯一一件外套！
小满：一。
!sfx dip
!call hand zhouyi none
!call dye_to 1
小满：二。三。四。
!call dye_to 4
!move xiaoman @door4x walk nowait
!move zhouyi @door4 walk
!call hand zhouyi none
!wait 0.4
!call dye_open d4
> 她把袖子拎出来，往布上一贴。布自己掀开了。
周逸：……权限分级。
小满：颜色一样才让你过。浸多了退不回去的啊，那边有清水缸，能淡一道。
!wait 0.5
!cam focus @vat0 12.5 1.2 nowait
!move ayun @vat0 walk
!call hand ayun none
!sfx dip
> 阿云把袖口放进缸里，拿出来。还是白的，一滴水都没沾。
!call hand ayun none
!sfx dip
> 她又放进去，拿出来。
阿云(难过)：我染不上。
小满：……你这什么料子？
!toast 在染缸浸布改变颜色，同色的布会放行
!set c2_maze_in 1
!quest q2_maze 开始 穿过染布阵，找到素芬 @maze_dye

@scene ch2_maze_same
!cam focus @same 15 1.4 nowait
!move xiaoman @same_x walk nowait
!move ayun @same_a walk nowait
!move zhouyi @same_z walk
> 一排纸片人堵在路上，每人手里举着一张图。
纸片客：老板，和图片不一样。
纸片客：有色差。
纸片客：我要跟她那条一模一样的。
纸片客：我也要跟她那条一模一样的。
小满：手工的，每条都不一样，这就是好看的地方！
纸片客：那我怎么知道我这条是对的？
!wait 1
小满：你说句话啊，你们不是最懂用户吗？
? 
* "你手上这条，全世界就一条。" -> one
* "支持七天无理由。" -> seven
#one
> 纸片客们安静了一下。
纸片客：那我要是洗坏了呢？
周逸：那就更只有一条了。
!wait 0.8
!call cust_leave
> 有一个纸片客低头看了看手里的布，自己走开了。剩下的还举着图。
!goto after
#seven
纸片客：那我先拍十条，留一条。
小满(生气)：周一！
周逸：职业反射。
#after
阿云：她们为何都拿着同一张图？
周逸：怕选错。
阿云：选错了会怎样？
!wait 1
周逸：……会再选一次。
阿云：那不是很好么。
!set c2_maze_same 1

@scene ch2_maze_chain
!cam focus @ring 16 1.6 nowait
!move xiaoman @ring_x walk nowait
!move ayun @ring_a walk nowait
!move zhouyi @ring_z walk
> 布与布中间有条窄路，站着一长串纸片人，每个人都拍着前面那个人的肩膀。
纸片助理：姐，在吗，今晚能先给一批吗？
纸片主管：小助理，那批货怎么还没到？客户等着呢。
纸片客户：主管，老板问我三遍了。
纸片老板：小客户啊，平台那边倒计时都挂出来了。
小满：总得有个头吧。谁先催的？
周逸：查一下链路。
> 他从队尾往前走。助理，主管，客户，老板，平台，一个戴着爆款面具的买家，买家的室友，室友的妈。
> 走了一圈，前面是助理的后背。
!wait 1
小满：……是个圈？
纸片助理：能不能问一下，我前面是谁？我都不敢回头。
周逸：你前面就是你后面那个人。
纸片助理：那他急什么？
周逸：他前面有人急。
!wait 1.5
!move zhouyi @ring_gap walk
> 周逸看见这一圈人中间有个空位，肩膀那么宽，地上两个脚印，挺旧了。
> 他把自己的鞋放上去比了比。正好。
!wait 1.5
!move zhouyi @ring_z walk
> 他把脚拿开了。
阿云：你们在做什么游戏？
周逸：……没什么。绕过去吧。
? 
* 拍拍助理：你今晚先回家 -> home
* 直接走 -> pass
#home
纸片助理：可以吗？
周逸：你不催，他就不急；他不急，绕一圈，你也没事。
纸片助理：你怎么知道？
周逸：猜的。没人试过。
> 助理把手从前面那个人肩上拿下来。整个圈晃了一下，慢下来一点点。
!set chain_home 1
#pass
!set c2_maze_chain 1

@scene ch2_maze_baby
!music none
!amb yard_soft
!cam focus @baby 12 2.2 nowait
!move xiaoman @baby_x walk nowait
!move ayun @baby_a walk nowait
!move zhouyi @baby_z walk
> 一块旧布后头，有人在哼歌。
> 一个纸片的年轻女人，背上用布带绑着个孩子，两只手在缸里。孩子伸着手抓她的头发。
!wait 1.5
纸片商人：杨姐，这个蓝现在卖不动了，人家要浅的。
年轻素芬：嗯。
纸片商人：你别老一天染一样，费工。
年轻素芬：嗯。放那儿。
!wait 0.8
> 商人走了。女人把手从缸里抽出来，伸到肩膀后头。孩子一把抓住她的手指，抓了一手蓝。
> 孩子高兴坏了，一巴掌拍在布上。
!sfx pat
!call baby_print
!wait 1.5
> 一个小手印。五个指头，歪的。
> 女人回过头，看着那块布。看着看着，她拿起剪子，把那一角剪下来，揣进怀里。
!wait 2
周逸：那是你？
小满：我不记得。
!wait 1
小满：我都不知道她会唱歌。
!set c2_maze_baby 1

@scene ch2_maze_wash
!cam focus @girl 11.5 2 nowait
!move zhouyi @girl_z walk nowait
!move ayun @girl_a walk nowait
!move xiaoman @girl_x walk
> 一个水盆。一个十八岁的姑娘蹲在那儿，拿刷子刷自己的指甲，刷得很用力。
!wait 1.5
小满：别看了。
!wait 1
小满：走的前一天晚上。我手上也有蓝，淡的，帮她晾布沾的。
小满：我不想带着去深圳。
周逸：洗掉了吗？
小满：没有。在火车上还在抠。
!wait 1
小满：过了两个多月，有天洗手，忽然看见没了。干干净净的。
小满：我可高兴了，下楼给自己买了个蛋糕。
!wait 1.5
周逸：然后呢？
小满：吃到一半不想吃了。
小满：太甜了嘛，那家的。
!wait 1
!move ayun @girl_near walk
!anim ayun pickup
> 阿云蹲下来，把掉在盆边的那把刷子捡起来，放正了。
!set c2_maze_wash 1

@scene ch2_boss_pre
!music none
!cam focus @boss 15 1.5
!move ayun @b_a walk nowait
!move zhouyi @b_z walk nowait
> 布全都没了。空地上站着一个人，长着一张很标准的脸。
> 她旁边还有一个。旁边还有一个。旁边还有。
爆款：家人们。
爆款：家人们。
爆款：家人们，这个颜色，闭眼入。
> 她们中间，素芬坐着小板凳，一条接一条地往缸里放布，头也不抬。
!move xiaoman @b_x run
小满：妈！
素芬：放那儿。
爆款：还差两千八百条。跟上一条一样。跟上一条一样。
小满(生气)：你给我起开！
爆款：亲，您这张脸，有点不标准哦。
!wait 0.6
小满：……周一，帮我拿着包。
周逸：你要干吗？
!sfx wrench
小满：差评。
!cam release 0.5
!set c2_boss_pre 1
!battle boss_baokuan
!tod paper:花 0
!music none
!cam focus @boss 15 0.01
!call faces_fall
> 一千张脸一张一张掉下来，背面是空的。
!wait 1.5
> 素芬的手停了。缸里没有布了。
!cam focus @b_close 9.5 2.5 nowait
!move xiaoman @b_near walk
!anim xiaoman give
小满：妈，有你的信。
!wait 1.8
!turn sufen xiaoman
> 素芬在围裙上擦了擦手，擦得很慢。
素芬：拿来。
!fade out 1.5
!skill 小满 qianlan
!set c2_boss 1
!quest q2_maze 完成
!map zhoucheng ranfang_dusk

@scene ch2_cabinet
!tod golden 0
!music none
!amb yard_soft
!wind 0.2 0 0.2 0
!sat 0.85 0
!call dusk_cast
!call hand sufen letter 600 keep
!fade in 1.5
> 堂屋门槛。素芬坐着，把信拆开了。
!letter sufen
!wait 2
> 素芬看完了。又从头看了一遍。
> 她把信按原来的折痕折好，放进围裙口袋，拍了拍。
!call hand_off sufen
!wait 2
小满(难过)：妈，你说句话。
!wait 1.5
小满(难过)：我那时候十八，我懂个屁。
!wait 1.5
小满(难过)：你骂我两句嘛。
!wait 1.5
> 素芬站起来，进了里屋。
!call sufen_in
!anim xiaoman sad
小满(难过)：完了。她不骂人的时候最吓人。
> 屋里传来拉抽屉的声音。很沉，卡了一下，又拉开了。
素芬：过来。
!move xiaoman @cabinet walk
!cam focus @cabinet 8 2
!call cabinet_open
!wait 1.5
> 一整面墙的柜子，一格一格。每一格都是蓝布头，叠得整整齐齐，每块上别着一张小纸条。
!wait 2
!call hand xiaoman cloth 5
> 小满拿起最上头、最旧的一块。布角上有个小手印。
> "九八年五月二十一。小满生。天晴。"
!wait 1.5
> "五月二十二。哭了一夜。她哭，我没哭。"
> "九九年六月初三。会走了。扶着缸走的。"
> "零四年九月一日。上学。回来说同桌叫阿花，不好相处。"
> "九月二日。阿花来家吃饭。"
!wait 1.5
小满(大笑)：你记这个干吗。
> "一二年冬月。跟我吵。染深了。"
> "第二天。还在吵。更深了。"
!wait 1.5
!cam focus @cab_day 6.4 5 nowait
> 她的手停在一格上。
> "一六年八月三十。走了。"
!wait 2.5
> 下一张纸条，别在一块白布上。没有染过。
!amb none
> "八月三十一。没开缸。"
!wait 3
!amb yard_soft
!cam focus @cabinet 7.6 5 nowait
> "九月一。打电话来，说到深圳了。十一分钟。"
> "二零年三月。说当站长了。我问，站长是管火车的吗。"
> "二三年九月。深圳台风。电话打不通。染坏了四块。"
> "二四年春，三个月没打电话。不敢打过去，怕她在忙。"
> "二四年六月初九。回来了。瘦了。"
!wait 2.5
!call hand xiaoman cloth 6
> 小满把两块布举到光底下，叠在一起。又换了两块。
!turn xiaoman sufen
小满(惊讶)：……不一样。
小满(惊讶)：这两块也不一样。
!wait 1
小满(惊讶)：每天的都不一样？
!turn sufen xiaoman
素芬：看天。那天天是什么样，就染什么样。
!wait 1
!move ayun @ay_door walk nowait
!cam focus @hall_mid 9.5 2.4 nowait
> 阿云站在门口，看着那面柜子，一动不动。
阿云：这块是下雨前的。
阿云：这块……腊月初九。那天我没什么力气。
!turn sufen ayun
> 素芬转过头看了看她。
素芬：对。那天天淡。
!wait 2
!turn xiaoman sufen
!turn sufen xiaoman
!move ayun 19.6 -11 walk nowait
!cam focus @cabinet 6.8 2.4 nowait
小满(难过)：你怎么不跟我说！
素芬：你没问。
小满(生气)：我写了信的！
素芬：寄哪去了？
小满(难过)：……阿奶那儿。
素芬：几年了？
小满(难过)：……九年。
素芬：那你怪哪个？
!wait 1.5
!call touch_in
> 小满张着嘴。她先笑了一声，接着就笑不下去了。
!anim xiaoman cry
!wait 2.5
!call touch_half
> 素芬抬起手，想摸她的脸。抬到一半，看见自己手上是蓝的，又放下去了。
!wait 1.5
!call touch_hold
> 小满抓住那只手，按在自己脸上。
!wait 2
素芬：这个不好洗。
!call touch_grin
小满(又哭又笑)：这边也来一个。
!call touch_both
!wait 0.6
!anim xiaoman idle
!face xiaoman 又哭又笑
!music tender
素芬：我不会写信。
!wait 1.5
!call touch_out
!call color_drain
> 周逸退到院子里去了。他站在缸边上，看着缸，看了很长时间。
!wait 1.5
!call hang_wet
> 素芬从缸沿上拿下今天的布头，还湿着。她拧了拧，挂在绳子上。
!call color_returns
!sat 1.15 5
!sfx color_bloom
!cam pull 1.5 5
!wait 4
> 绳子上的蓝。缸里的蓝。墙根的苔。山茶花的红，一朵一朵的，不知道在那儿开了多久。
!wait 2
!cam pull 0 2.4
!move zhouyi 14.7 -6.4 walk nowait
!cam focus @rope_c 10 2.4
!turn xiaoman zhouyi
!turn zhouyi xiaoman
!wait 0.6
周逸：小满。
小满：干吗？
周逸：你耳朵边上那朵花是红的。
!wait 1
小满：……我天天戴着！
周逸：我以为是灰的。
!wait 1.5
!turn xiaoman sufen
!turn sufen xiaoman
!face sufen 微笑
> 小满转过头。脸上一边一个蓝手印。素芬看着她，笑了。
!wait 1
!anim xiaoman give
小满(微笑)：妈，签个字。写"收到"。
> 素芬写得很慢，像小学生。写完了，看了看，又按了个手印。蓝的。
!receipt sufen
!sfx stamp
!add delivered 1
!stamp stamp_landie
!jiama huashen
!wait 0.6
!cam focus @desk_c 11 1.8 nowait
!move sufen @desk_l walk
!anim sufen phone
> 她拿起桌上那部响了一天的手机。
素芬：喂。……一样的没有了。
!wait 0.8
素芬：不一样的，要不要？
!wait 1.2
素芬：那算了。
!call hand sufen none
!sfx wood
> 她挂了电话，把手机搁回桌上。
素芬：放那儿。
!move sufen @rope walk nowait
!set c2_letter 1
!quest q2_sufen 完成
!quest q2_tea 开始 素芬在院子里等你，她要你也扎一块布 @zhoucheng#sufen

@scene ch2_tie
!call tie_cast
!tod golden 1
!music ranfang
!call hand sufen white
> 素芬拿了一块白布给周逸，又给他一根针，一卷线。
素芬：扎一个。
周逸：扎什么？
素芬：随便。
周逸：有图样吗？
素芬：没有。
（周逸）：需求不清晰。
!wait 1
!call hand zhouyi white 40 keep
!anim zhouyi work loop
> 他开始折。先对折，再对折，每一道边都对得整整齐齐。
!anim zhouyi idle
素芬：太齐了。
周逸：齐不好吗？
素芬：齐的，机器扎。
!wait 1
!anim zhouyi work loop
> 他拆了，揪起一团，拿线绕。绕了三圈。
!minigame zharan tie
!if mini_zharan tied
素芬：紧点。
> 又绕了五圈。
素芬：再紧点。线要勒进去。松了，颜色就跑进去了，什么都留不住。
> 他勒得手指发白。
素芬：好了。松手。
#tied
!anim zhouyi idle
周逸：……这就好了？
素芬：该紧的紧完了，剩下是缸的事。
!wait 1.5
!cam focus @tie_vat 10.5 2 nowait
!move zhouyi @tie_dip walk nowait
!move sufen @tie_sit walk
!move zhouyi @tie_dip walk
!call vat_sit
!call hand zhouyi white 1.4
!sfx dip
> 布团沉下去，冒了一串泡。素芬坐在缸沿上，什么也没干。
!turn zhouyi sufen
周逸：现在做什么？
素芬：等。
周逸：等多久？
素芬：它不催你，你也莫催它。
!tod dusk 38
!wait 2
> 墙头的光一点一点往上收。
!wait 1.5
!cam focus @tie_cat 10 2.6 nowait
!anim xiaoman sitGround loop
!sfx cat_happy
> 小满蹲在旁边，拿草棍逗那只蓝脚的猫，嘴里小声哼着什么。哼到一半，发现是白天在布阵里听来的那支。
!cam focus @tie_vat 10.5 3 nowait
> 素芬听见了，没有回头，接着往下哼了半句。
!wait 2.5
!sfx cloth
!anim xiaoman idle
!move xiaoman @tie_xm walk nowait
!move ayun @tie_ay walk nowait
!tod dusk 14
!minigame zharan open
!call tie_show
> 布拎出来，拆线，抖开。一团歪歪扭扭的白，边上毛毛的，说不出来是什么。
小满：……海星？
阿云：是云。
周逸：是我没扎好。
素芬：好看。
!wait 1
!call tie_hide
!call vat_up
!move sufen @hall_in walk nowait
!cam focus @hall_c 12 2.6 nowait
> 她拿剪子剪下一个角，别上一张小纸条，走进里屋，拉开了柜子。
!wait 1.5
周逸：她写的什么？
小满：（她伸着脖子看）"周逸来。手笨。认真。"
!wait 1.5
!set c2_tie 1
!quest q2_tea 更新 歇下来，喝杯茶 @zhoucheng#tea

@scene ch2_tea
!music ranfang_night
!call tea_cast
!anim sufen work loop
> 素芬切了核桃片，烤了乳扇，搓碎了丢进碗里，舀一勺红糖，热茶一冲，嗤的一声。
!anim sufen idle
小满：二道茶，甜的。这回你慢点。
!anim zhouyi drink
!wait 2
周逸：核桃。
!wait 1
周逸：红糖。后面还有一个，咸的，软的……
小满：乳扇。
周逸(惊讶)：它是这个味道？
小满：你昨天吃的什么？
周逸：热的。
小满(大笑)：哈哈哈哈。
!move ayun 19.8 -7.35 walk
!turn ayun sufen
!call hand ayun bowl 16
!turn sufen ayun
> 阿云举着空碗站在素芬旁边，等第三碗。她等得很有礼貌。
素芬：站着吃不消化。
阿云：我一直站着消化。
!wait 0.8
!sfx phone_ring
> 来电：老K
!wait 1
老K：周一啊，集团明天就来看大屏了，那个P0！
周逸：快了。遇到点依赖方问题，还剩两个节点。
老K：那屏怎么办？红的呀！
周逸：大屏切大促回顾，异常那栏先折叠，讲解词我十点前发小林。
!wait 0.5
老K：……行。你这脑子。几号回？
!wait 1.2
!anim xiaoman drink
> 小满把脸埋在碗里，没有看他。
周逸：下周。
老K：下周？！
周逸：下周六。信号不好，先挂了。
!sfx hangup
!wait 0.8
小满：信号满格的。
周逸：嗯。
!wait 0.8
!move zhouyi 17.5 -5.1 walk
!fade out 0.5
!sfx drip
!show zhouyi @desk_f
!call desk_add cups
!fade in 0.7
> 周逸把几只茶碗收到一起，拿去井边洗了。洗完没处放，倒扣在了"那儿"。
!turn zhouyi xiaoman
!ticket 下周六 09:00　大理 → 深圳（改签 2 次，手续费 460 元）
!set c2_tea 1
!quest q2_tea 完成
!quest q2_night 开始 去院子外的稻田边坐坐 @zhoucheng#field

@scene ch2_night
!fade out 0.8
!set xm_prints 0
!tod moon 0
!music xizhou_night
!amb field_night
!wind 0.5 0 0.4 0
!call night_cast
!fade in 1.5
> 稻田边。阿云一个人站在田埂上，伞在月光底下，像一朵蘑菇。
!call night_walk
!call night_sit
!turn ayun s
阿云：白天那个人。
周逸：罗总？
阿云：他以前没有头发。
!wait 0.8
小满(大笑)：你说他植发啊？
阿云：我想不起在哪里见过他了。
!turn ayun n
!call night_gust
> 她又转回去，看远处那一线洱海。风吹过来，稻子哗的一声，全倒向那边。
!wait 2
> 小满低头看自己手心，嘴里念了一遍。
周逸：你又忘了？
小满：没有！……差一点。
!wait 1.5
小满：我妈让我谢谢你。
周逸：谢什么？
小满：她说你喝完茶，把碗洗了。
周逸：她原话？
小满：她原话是"那个人，把碗放那儿了"。
!wait 1.5
> 两个人看着田。有只青蛙叫了两声，发现季节不对，停了。
!wait 2
? 
* "你在深圳做什么的？" -> what
* "你怎么从深圳回来的？" -> why
#why
小满：自愿的啊。自愿回乡，建设家乡。
周逸：你把"自愿"说了两遍。
小满：……你能不能别听那么仔细。
周逸：昨天刚恢复的功能。
!goto q
#what
小满：站长。
周逸：什么站？
!wait 0.8
小满：……公交站。
周逸：公交站没有站长。
小满：我们那个有。
周逸：哪个区？我在南山。
小满：……龙岗。远得很。
#q
!wait 2
小满：周一，我问你个事。
周逸：嗯。
小满：你们那个系统，关掉一个站点，是有个按钮吗？点一下？
周逸：没有按钮。是个阈值。
!wait 1
小满(无语)：什么叫阈值？
周逸：就是一条线。时效排最末百分之三，连续一个季度，系统自动列名单。
!wait 1.5
小满(无语)：自动的。
周逸：自动的。
小满(无语)：那条线谁画的？
周逸：我们组。
!wait 2.5
小满(无语)：哦。
!wait 1.5
周逸：怎么了？
!wait 2
!call night_up
> 小满站起来，拍拍裤子后面的土。
小满(疲惫)：没什么。困了。
!cam pull .3 9
!move xiaoman @gate walk
> 她走到门口，又停下来。
小满(疲惫)：周一。
周逸：嗯？
!wait 2
小满(疲惫)：……灯给你留着。
!hide xiaoman
!wait 1.5
!sfx phone_buzz
> 妈妈：吃饭了吗
!anim zhouyi phone
> 周逸：吃了。喜洲粑粑，一个面饼，两面火烤的，皮是脆的。
!wait 1
> 妈妈：甜的咸的
!wait 1.5
> 周逸笑了一下。他自己没发现。
!fade out 2
!set c2_done 1
!quest q2_night 完成
!save
!map cangshan morning

@scene npc_sufen_2
!if c2_letter late
素芬：放那儿。
!end
#late
素芬：吃了没？
周逸：吃了。
素芬：再吃点。锅里有。放……坐那儿。

@scene npc_xiaoman_2
!if c2_market a
小满：核桃、红糖、乳扇。菜市场就在前头，闻着走。
!end
#a
!if c2_ride b
小满：车在南门外头。红的，一眼就看见。
!end
#b
小满：你先走，我看看那边那个……那个云。

@scene npc_ayun_2
!if c2_letter b
阿云：这样多人，把一块布染成湖的样子，挂起来。
阿云：湖知道么？
!end
#b
阿云：她每天都看了天。
!wait 1
阿云：我从来不晓得有人在看。

@scene npc_anai_2
阿奶：我今天三缺一。你们快点回来。

@scene npc_dapeng_2
大鹏：哥，今天气色好一点！昨天是水泥色，今天是石灰色。
周逸：你腿不是打篮球扭的吧。
大鹏：谁说篮球了？追公交追的。
周逸：你昨天说的篮球。
大鹏：打着篮球追的公交。
!wait 0.8
大鹏(大笑)：吃乳扇！对了，那个赊账的，九串了。

@scene npc_erge_2
二叔：拍照十块。站进去拍，二十。躺下拍，我跟你拼命。

@scene npc_akun_2
阿坤：阿木回我消息了。
周逸：说什么？
阿坤：一个大拇指。
阿坤：对方正在输入，输入了五分钟。最后发了个大拇指。
`;var ef={};X(ef,{default:()=>ix});var ix=String.raw`
@scene ch3_up
!set ch 3
!tod dawn 0
!sat 1 0
!music cangshan
!amb forest
!wind 0.7 0 0.6 0
!call tree_lean
!fade in 1.5
!title 第三章 雪|苍山雪
> 苍山，玉带路往上。石阶，松针，一条很细的溪一直在旁边讲话。
> 周逸扶着一棵树。
周逸(疲惫)：海拔多少？
小满：两千六。
周逸：我公司在十九楼。
小满：嗯。
周逸：平时坐电梯。
小满：嗯。
!wait 1
（周逸）：她今天字变少了。
!wait 0.6
!call peak_look
!anim zhouyi idle
!move ayun @fork_yun tp
!turn zhouyi ayun
!turn xiaoman ayun
> 阿云走在最前头，一点都不喘。她在一个岔口停下来，仰着头看。云缝里露出一截山顶，白的。
周逸：那是什么？云？
阿云：雪。
!wait 1.2
周逸：……雪。
!cam release 2.5
小满：你没见过？
周逸：深圳不下。十年没见了。
周逸：冰箱里那种不算。
阿云：那边是玉局峰。我以前住那里。
小满：那上头有民宿？
阿云：……独栋。
周逸：景观位？
阿云：四面都是。就是风大。
周逸：物业不管吗？
阿云：……我管。
!wait 0.8
!sfx phone_buzz
!anim zhouyi phone loop
> 罗荃文旅给您发来一条短信：苍山半山"松弛感训练营"，三日见效，首日免费。回T退订。
> 他回了个 T。
> 回复：您退订得太快了。请放松后再试。
!wait 0.8
!anim zhouyi idle
!turn xiaoman zhouyi
小满：（她忽然笑了一声，又收住了）走吧。三号件在上头。
!set c3_up 1
!quest q3_inn 开始 沿石阶上山。半路有个土豆棚，先歇口气 @cangshan#stall

@scene ch3_early
!turn zhouyi luyiming
周逸：你好，请问——
!turn luyiming zhouyi
陆一鸣(闭眼)：来早了。三点才开始发呆。
周逸：发呆还分场次？
陆一鸣：早到不加分。
!wait 0.8
!turn xiaoman zhouyi
小满：走，后头有个棚子，烤土豆的。我饿了。
!fade out 0.6
!show zhouyi @stall_in
!show xiaoman @stall_in2
!show ayun @stall_in3
!cam focus @stall 13.5 0.01 nowait
!fade in 0.8
!goto ch3_stall

@scene ch3_stall
!tod noon 40
!amb forest_wind
!move xiaoman @stall_xm walk nowait direct
!move ayun @stall_yun walk nowait
!move zhouyi @stall_zy walk direct
!cam focus @stall 13.5 2 nowait
!turn zhouyi n
> 半山腰有个棚子，一位老奶奶守着一炉炭，烤土豆。棚子上写着：山泉水五块，坐着喝三块。
周逸：为什么坐着喝便宜？
土豆奶奶：站着喝的人喝完就走了，瓶子我还要下去捡。
!wait 0.8
!move xiaoman @stall_xm walk direct
!call stool_sit xiaoman
!call stool_sit zhouyi
> 三个人，两张凳子。阿云站着。
> 土豆烤得皮都裂了，掰开，冒白气，蘸一点辣椒面。
!anim zhouyi eat
周逸：这个……
!wait 1
周逸：这个是土豆味的。
土豆奶奶：（她很欣慰）城里来的都要跟我说"软糯"。你是老实人。
!wait 1.5
!turn xiaoman @box
!cam focus @box 9.5 2 nowait
> 小满拿着土豆，没有吃。她在看路边一只空的外卖箱，黄的，不知道谁拿来当花盆了，里面种着葱。
周逸：我们家的箱子。
小满：我晓得。
!wait 1
周逸：保温层拆了吧？那个拆了透气，适合种葱。
!wait 1.5
!turn xiaoman zhouyi
!cam focus @stall 11.5 2 nowait
!mood 小满 无语
小满：……你连箱子都这么清楚。
周逸：第三代，我跟过。背带改宽了两公分，骑手说勒肩膀。
!wait 2
小满：谁说的？
周逸：调研问卷上写的。
!wait 2
> 小满把土豆放回盘子里，站起来，先走了。
!anim xiaoman idle
!move xiaoman @path_up walk nowait
!wait 1.6
土豆奶奶：吵架了？
周逸：没有。
土豆奶奶：那就是快了。
!wait 1
!move 土豆奶奶 @nai_give walk
!turn 土豆奶奶 zhouyi
!turn zhouyi 土豆奶奶
!call hand 土豆奶奶 letter 2
> 她把小满那个没吃的土豆用纸包好，塞给周逸。
土豆奶奶：带着。吵完了会饿。
!give tudou 1
!anim zhouyi idle
!move zhouyi @stall_out walk direct
!move 土豆奶奶 @nai_home walk nowait
!cam release 1.5
!set c3_stall 1
!quest q3_inn 更新 去前头那家"半山松弛"，找民宿的陆一鸣 @cangshan#inn_door

@scene ch3_inn
!tod noon 10
!music inn
!move xiaoman @gate_xm walk nowait
!move ayun @gate_yun walk nowait
!move zhouyi @gate_zy walk
!cam focus @kpi 12 2 nowait
> 半山腰一座院子，视野好得过分。门口立着一块屏：
> 今日松弛感排行。第一名：禅定（猫）。第二名：陆一鸣，87 分，环比 +3。
!cam focus @gate 13 1.6 nowait
!turn zhouyi luyiming
!turn xiaoman luyiming
!turn ayun luyiming
> 一个男人穿着亚麻长衫，躺在摇椅上，手里掐着秒表。
陆一鸣(闭眼)：来了？先签到。
周逸：我们送信。
陆一鸣：先签到，再呼吸，再送信。流程是有温度的。
周逸：……
!cam focus @kpi 12 1.6 nowait
!move zhouyi @kpi_zy walk nowait
> 周逸看着那块屏。他往前走了一步，又走了一步。
!cam focus @gate 14 1.6 nowait
!turn zhouyi luyiming
周逸：放空时长，你们怎么埋的点？
陆一鸣：自己报。
周逸：那水分很大。
陆一鸣：所以有审计。
!cam focus @shenji 13 1.8 nowait
!turn 审计员 三号客人
> 廊下站着一个人，抱着平板，正在盯着一位客人发呆。
!wait 0.8
!cam focus @gate 14 1.8 nowait
!move zhouyi @gate_zy walk nowait
周逸：人均放空九十二分钟，可以啊。七日留存呢？
陆一鸣：百分之四。
周逸：漏斗断在哪儿？
陆一鸣：他们下山了。
!wait 1
!turn zhouyi luyiming
!turn luyiming zhouyi
> 陆一鸣睁开了眼睛。两个人对视了一会儿，像在地铁里碰见穿同一双鞋的人。
陆一鸣：你做什么的？
周逸：派单。你呢，以前？
陆一鸣：并购。三年睡了四千个小时。
周逸：我五千。
陆一鸣：那你效率比我低。
小满(无语)：你们俩能不能抬头看看，后面有座山。
!set c3_inn 1
!goto ch3_fadai

@scene ch3_fadai
陆一鸣：正好，三点，集体发呆。来都来了。
!move luyiming @fadai_lu walk nowait
!move 审计员 @fadai_sj walk nowait
!move 三号客人 @fadai_san walk nowait
!move xiaoman @fadai_xm walk nowait
!move ayun @fadai_yun walk nowait
!cam focus @fadai_cam 17 2.5 nowait
? 
* 参加 -> join
* 我站着看 -> watch
#join
!move zhouyi @fadai walk
!anim zhouyi sitGround loop
!set fadai_join 1
!goto go
#watch
!move zhouyi @fadai_stand walk
陆一鸣：旁听也计分。
#go
!call fadai_row
!anim luyiming sitGround loop
!anim 三号客人 sitGround loop
!sfx bell_small
> 十几个客人坐成一排，面朝洱海。陆一鸣对着袖子里的录音笔，压低声音。
陆一鸣：三点零二分。已放空。
!wait 1.5
陆一鸣：三点零二分四十秒。仍在放空。
!wait 1.5
!if !fadai_join nogame
!call fadai_game
#nogame
!cam focus @fadai_san 10 1.5 nowait
审计员：三号，您眨眼了。
三号客人：眨眼也扣分？
审计员：眨得有目的性。
!wait 1
!cam focus ayun 11 2 nowait
> 队伍最边上，阿云没有坐。她看着湖，一动不动，连衣角都不动。远处水面推开一道纹，慢慢地走。
!call yun_score
> 屏幕上，她的分数一直往上跳。九十五。九十八。一百。一百零四。
!move 审计员 @sj_yun walk nowait
审计员(惊讶)：这位女士！您练了多久？
阿云：一千……
审计员：一千小时？
!wait 0.6
!turn ayun 审计员
阿云：……嗯。
!call lu_letter up
!turn luyiming ayun
!cam focus @fadai_lu 11 1.5 nowait
陆一鸣：（他站了起来，摇椅还在后面晃）一万小时理论，她只用了一千？
!emote luyiming 汗
!wait 0.8
!move xiaoman @xm_letter walk
!turn xiaoman luyiming
!turn luyiming xiaoman
小满：你有一封信。
!anim xiaoman give
!call lu_letter take
> 她把信递过去。陆一鸣接过来，熟练地翻到背面，又翻回来。
!call lu_letter hold
陆一鸣：没有主题，没有抄送，没写优先级。
陆一鸣：对方什么诉求？
周逸：没写。
陆一鸣：那我处理不了。我现在只处理带诉求的，这是边界感。
陆一鸣：麻烦退回去，让他补充一下背景。
小满：退了十回了。
陆一鸣(闭眼)：那说明不重要。
!wait 1
> 信还捏在他手里。他没有还回来。
（周逸）：他把封口摸了三遍。
!wait 0.8
周逸：小满，烧吧。
小满：（她已经在找打火机了）嗯。
!turn xiaoman s
!anim xiaoman cast
!call burn_jiama
!sfx paper_big
!fade out 0.8
!set c3_kailu 1
!quest q3_inn 完成
!map maze_fog start

@scene ch3_maze_in
!tod paper:雪 0
!music maze_fog
!wind 0.1 0 0.1 0
!call fog_thick
!fade in 1.2
!title 纸境|云雾径
> 白。脚下有一小块地，别的都没有。
小满：路呢？
周逸：先往前。
!wait 0.5
!move zhouyi @in_zy walk nowait
!move xiaoman @in_xm walk nowait
!move ayun @in_yun walk nowait
> 他走了十步。雾更浓了。他走得更快。雾浓得能用手推。
周逸：……不对，越走能见度越低。
小满：那怎么办？
周逸：等一下，我查查。
!move zhouyi @in_zy walk
!anim zhouyi phone loop
!turn zhouyi w
> 他掏出手机，站在那里举着找信号。左边没有，右边没有。举高一点，没有。
!turn zhouyi e
!wait 1
!turn zhouyi n
!wait 1
!call fog_clear
> 雾自己散了。前面有路，一直都在。
!turn xiaoman zhouyi
小满(惊讶)：你查到了？
!anim zhouyi idle
!turn zhouyi xiaoman
周逸：没有。
!wait 0.8
!turn ayun zhouyi
!turn zhouyi ayun
阿云：你站住了。
!wait 0.8
周逸：……站住就行？
阿云：我不晓得。我没站住过。
!toast 越走雾越浓。站着不动，路会自己显出来
!call fog_free
!set c3_maze_in 1
!quest q3_maze 开始 穿过云雾径，找到陆一鸣 @maze_fog

@scene ch3_maze_calls
!move xiaoman @calls_xm walk nowait
!move ayun @calls_yun walk nowait
!move zhouyi @calls_zy walk
!cam focus @calls 13 1.5 nowait
> 雾里全是电话铃。五个纸片人围成一圈，中间坐着纸片的陆一鸣，两个肩膀各夹一只手机，手里还有三只。
纸片同事：有空电话吗？就两分钟。
纸片陆一鸣：有空。
纸片客户：在路上吗？拉个会。
纸片陆一鸣：在。有空。
纸片领导：睡了吗？
纸片陆一鸣：没有。有空。
!wait 1
!sfx phone_old
!cam focus @dad 7.5 1.4 nowait
> 地上还有一只小手机，老式的，响得很轻。屏幕上一个字：爸。
> 纸片陆一鸣用脚尖够到它，按了一下。
纸片陆一鸣：在开会，回头打。
!cam focus @calls 13 1.6 nowait
!wait 1.5
!call calls_turn
> 圈子转了一格，从头开始。
纸片同事：有空电话吗？就两分钟。
!wait 1
周逸：……五个他都说有空。
小满：那个小的，他说没空。
!wait 1.5
> 周逸摸了一下自己口袋里的手机。没有拿出来。
!cam release 1
!set c3_maze_calls 1

@scene ch3_maze_sheep
!move xiaoman @sheep_xm walk nowait
!move ayun @sheep_yun walk nowait
!move zhouyi @sheep_zy walk
!cam focus @sheep 13 1.5 nowait
> 雾里有栅栏，一只纸羊跳过去，又一只。旁边立着个计数器：4021。
!turn zhouyi @sheep
!turn xiaoman @sheep
纸羊：您好，第四千零二十二只。您还没睡？
周逸：没有。
纸羊：陆先生也没有。我们三班倒，跳了三年了。
小满：他数羊还派班？
纸羊：前年上的系统。以前我们是想跳就跳，现在每只间隔一点五秒，膝盖都不行了。
!wait 1
周逸：一点五秒太密了。得留着让他眼睛闭上。
纸羊：您懂行。那您一般数到多少？
周逸：我不数羊。我数工单。
纸羊：工单会跳吗？
周逸：会超时。
!wait 1.2
> 纸羊同情地看着他，把自己的一小撮毛揪下来，放在他手里。
纸羊：枕头底下。土办法。
!set sheep_wool 1
!cam release 1
!set c3_maze_sheep 1

@scene ch3_maze_bench
> 路中间横着一张长椅，牌子上写着：
> 请在此放空三十分钟。提前离开将影响您的评分。
周逸：绕过去。
> 绕不过去。长椅跟着他们挪。
小满：坐吧，坐吧。
!cam focus @seat_cam 11 1.5 nowait
!move xiaoman @seat_xm walk nowait
!move ayun @seat_yun walk nowait
!move zhouyi @seat_zy walk
!anim zhouyi sit loop
!anim xiaoman sit loop
> 阿云站在椅子旁边。椅子犹豫了一下，没有计较。
!wait 1.5
长椅：三十分钟，到。
周逸：好了。
> 他站不起来。
长椅：检测到您一直在等时间到。重新计时。
!wait 0.8
周逸：……这个有点东西。
小满：你别夸它！
!wait 1.5
? 
* 你吃过最难吃的外卖是什么？ -> food
* 我给你讲个笑话 -> joke
#food
小满：螺蛳粉，忘放粉了。
周逸：那是螺蛳汤。
小满：还没放螺蛳。
周逸：……那是热水。
小满：热水也没放，冷的！我给店家打电话，他说，姐，那你收到的是什么？我说，是个碗。
!wait 0.5
周逸(大笑)：哈。
!wait 0.6
小满(大笑)：哈哈哈哈是个碗！
!goto up
#joke
周逸：有一个产品经理，走进一家酒吧。
小满：然后呢？
周逸：没有然后。需求变了，不是酒吧了。
!wait 1
小满：……
小满：这什么玩意儿。
!wait 0.8
> 她憋了两秒，没憋住。
小满(大笑)：这什么玩意儿啊！
#up
!anim zhouyi idle
!anim xiaoman idle
!turn zhouyi xiaoman
!turn xiaoman zhouyi
> 两个人笑了好一会儿。笑完发现，不知道什么时候已经站起来了。
!call bench_gone
> 长椅不见了。
!wait 1
!mood 小满 无语
!move xiaoman @xm_front walk nowait
> 小满的笑先收了回去。她看了周逸一眼，走到前头去了。
!cam release 1
!set c3_maze_bench 1

@scene ch3_maze_xiaoman
!move zhouyi @xm_zy walk
!call fog_thick
!move xiaoman @xm_away tp
!move ayun @yun_away tp
!hush on
!anim zhouyi point
> 雾突然厚了。周逸伸出手，看不见自己的手指。
周逸：小满？
!wait 1
小满：在。
周逸：别动，等雾散。
小满：没动。
!wait 2
小满：周逸。
!wait 1
（周逸）：她第一次叫对。
周逸：嗯。
小满：你有没有回过什么话，回完就忘了的？
周逸：每天两百句。
小满：有没有哪句，你后来又想起来的？
!wait 1.5
周逸：有一句。回我妈的。
!wait 1.5
小满：没别的了？
!wait 1
周逸：应该还有吧。
周逸：怎么了？
!wait 2.5
!call fog_half
!hush off
!mood 小满 难过
> 雾散开了一点。小满站在三步远的地方，背对着他。
小满：走吧。
!call fog_free
!set c3_maze_xm 1

@scene ch3_boss_pre
!music none
!move xiaoman @boss_xm walk nowait
!move ayun @boss_yun walk nowait
!move zhouyi @boss_zy walk
!call fog_clear
!cam focus @boss_low 16 1.5
> 雾的尽头是一张巨大的吊床，用报表织的。吊床上面躺着一个东西，戴着眼罩，打着领带，一只手举着秒表。
躺平KPI：早安。今日松弛目标，一百二十分。
躺平KPI：昨日未达标者，今日加躺两小时。
> 陆一鸣挨着它躺着，笔直的，手放在两边，眼睛睁得很大。
陆一鸣：我很放松。
陆一鸣：我现在非常放松。
周逸：他在抖。
小满：陆老师！下来！
陆一鸣：不行，这一组还没做完。
!wait 0.6
躺平KPI：新学员三名。请先做一个松弛测评。
躺平KPI：第一题。您最近一次什么都没干，是哪一天，干得怎么样？
!wait 1.2
> 没有人答得上来。
躺平KPI：不及格。
!cam release 0.5
!set c3_boss_pre 1
!battle boss_tangping
!tod paper:雪 0
!music none
!call fog_clear
> 秒表掉在地上，弹了两下，停了。
!call boss_down
!cam focus @boss_lu 10 1.6 nowait
> 吊床松开了。陆一鸣滚下来，坐在地上，领口歪着，头发也歪着。
!wait 1.5
陆一鸣：几点了？
周逸：不知道。
!wait 1
> 陆一鸣坐着，等自己着急起来。没有等到。
陆一鸣：那封信，还在我手里吗？
周逸：在你手里。
!fade out 1.5
!skill 阿云 yujuxue
!set c3_boss 1
!quest q3_maze 完成
!map cangshan inn_golden

@scene ch3_letter
!tod golden 0
!music none
!amb mountain_eve
!wind 0.4 0 0.3 0
!call lu_page 1
!fade in 1.5
> 露台。客人们都去厨房了。陆一鸣坐在台阶上，信放在膝盖上。
!cam focus luyiming 11 2.5 nowait
!turn zhouyi luyiming
!move xiaoman @xm_let walk nowait
陆一鸣：我先预判一下。三年前寄的，那会儿我刚辞职。八成是借钱，或者劝我回去上班，或者安排相亲。三选一。
!turn xiaoman luyiming
小满：你拆嘛。
!wait 1
!call lu_page 2
> 他拆了。
!letter luyiming
!wait 1.5
> 陆一鸣把信纸翻过来。背面是空的。
陆一鸣：还有一页吧。
周逸：就一页。
陆一鸣：他教了三十年语文。他写东西，不会没有主题的。
> 他把信纸举起来，对着太阳照。
陆一鸣：想起我了，然后呢？
!wait 1.9
陆一鸣：……然后呢？
!wait 0.8
!call letter_light
> 纸透着光。上面那行字，写之前打过草稿，铅笔印子还在。有好几行，都擦掉了，剩下这一句。
!wait 1.9
!cam focus luyiming 8.5 3 nowait
!call lu_page 0
!anim luyiming cry loop
陆一鸣(哭)：他，他就是……没什么事。
!wait 2.2
!move xiaoman @lu_side walk
!turn xiaoman luyiming
!call hand xiaoman cloth 1.7
> 小满把自己的扎染手帕递过去。陆一鸣擦了脸，脸也蓝了一块。
!wait 1.1
!move xiaoman @xm_pack walk nowait
!anim luyiming phone loop
> 他掏出手机。屏幕上有四百一十二条未读。他一条也没点，拨了一个号码。
!sfx phone_dial
!wait 1.5
陆一鸣：爸。
陆一鸣的爸爸：哦，一鸣啊。什么事？
!wait 1.1
陆一鸣：没什么事。
!wait 1.1
陆一鸣的爸爸：没事你打什么电话。
陆一鸣：嗯。
!wait 1.5
陆一鸣的爸爸：……吃了没？
陆一鸣：还没。爸你呢？
陆一鸣的爸爸：吃了。面。
陆一鸣：什么面？
!wait 1
陆一鸣的爸爸：就是面。
!wait 1.2
陆一鸣的爸爸：卧了个鸡蛋。
!wait 1.5
!anim luyiming cry loop
!face 陆一鸣 微笑
> 陆一鸣笑了，拿手背捂着眼睛。
!wait 1.1
!anim luyiming idle
!cam release 2
> 审计员从厨房探出头来。
审计员：陆老师，五点四十了，日落复盘还做吗？
!wait 1
> 陆一鸣看了看西边。
陆一鸣：……今天就看看。
!wait 1.1
> 他在回执上写了两个字，手一顺，后面又写了个"待跟进"。
> 他看了看，把"待跟进"划掉了。
!receipt luyiming
!sfx stamp
!add delivered 1
!stamp stamp_cangshan
!call guests_in
!set c3_letter 1
!quest q3_rail 开始 去栏杆边上吹会儿风 @cangshan#rail
!save

@scene ch3_dingfeng
!quest q3_rail 完成
!music none
!move zhouyi @zy_rail walk nowait
!move ayun @yun_rail walk nowait
> 太阳快下山了。风从山口下来，凉的，有松针味。
!wait 0.2
!sfx car_quiet
!call guests_in
!move xiaoman @xm_pack walk nowait
!anim xiaoman work loop
!show luozong @terrace_in
!call luo_in
!turn luozong 三号客人
!music luo
> 罗总上来了，后面跟着几个扛机器的人。他先看了看栏杆边的客人，再看阿云，最后才看表。
!turn luozong luyiming
!turn luyiming luozong
罗总(微笑)：陆老师，打扰您。合同的事不急，我今天是来请各位看个东西。
陆一鸣：罗总，我今天不太会说话。
罗总：那就更好了。不说话，看。
!turn luozong n
!cam focus @lake_view 20 2.5
> 栏杆上插着一排纸风车，呼啦呼啦转。底下是整个洱海，风在上面走，一道一道的纹。
罗总：苍山十九峰。每座峰上，我们放了一台机器，叫"定风"。
罗总：洱海一年刮两百多天的风。照片拍出来，人人都在皱眉头。
罗总：从今天起，不会了。
!wait 1
!anim luozong phone loop
> 他对着手机，声音很轻。
罗总：开吧。
!anim luozong idle
!sfx dingfeng_on
!call dingfeng_start
!wind 1 0 0 4
!amb none
!hush on
!wait 2.6
> 风车慢下来。最边上那只还想再转一圈，转了半圈，停住了。
> 洱海上的纹一道一道地平了。整个湖像一面镜子，把天端端正正地放在里头。
!wait 1.5
审计员：倒影！快拍快拍！
!call phones_up
> 所有人都举起了手机。
!wait 1.1
!wait 1.6
（周逸）：没有声音了。
!walkto @yun_side 0.8 去看看阿云
!turn zhouyi ayun
!cam focus ayun 8 2
!call ayun_reach
> 阿云站在栏杆边上。她抬起手，想去够那只风车，抬到一半，停住了。
阿云：奇怪。
阿云：抬不动了。
!wait 0.6
!call ayun_fade1
!wait 1.1
> 周逸看着她的手。隔着那只手，他看见了后面的栏杆。
!emote zhouyi !
!hush off
!call dingfeng_back
!cam focus @yun_luo 12 1.6 nowait
!turn luozong ayun
罗总：您别使劲。今天起，都不用使劲了。
罗总：您坐。
!wait 1
!anim ayun idle
!turn ayun luozong
阿云：我……还差一点的。
罗总：我知道。
> 他说这三个字的时候，没有笑。
!wait 1.1
!cam release 1.5
!turn luozong zhouyi
!turn zhouyi luozong
罗总(微笑)：说起来，这事要谢谢周老师。
周逸：我？
罗总：这套系统的底子，是跟贵公司买的。叫什么来着。"再快一分钟"。
周逸(惊讶)：……调度内核？
罗总：风也是一单一单的。哪一阵从哪个山口出来，几点到，谁去接，怎么走最短。以前是乱来的，现在，派单。
!wait 0.8
周逸：延迟多少？
罗总：四百毫秒。
周逸(得意)：那可以啊。我们线上也就三百八。
!wait 1.1
!cam focus xiaoman 9 2.2
!mood 小满 无语
!anim xiaoman idle
!turn zhouyi xiaoman
> 小满在后面收拾邮包。她的手停了。
!turn xiaoman zhouyi
小满：好用吧。
!wait 0.8
周逸：啊？
小满：我问你。好用吧？
!music none
!cam release 1.5
!wait 1
!call luo_leave
> 罗总看了看她，又看了看周逸。他往后退了一步，微微欠身，带着人走了。
!call guests_out
!set c3_dingfeng 1
!goto ch3_tanpai

@scene ch3_tanpai
!tod dusk 6
!cam focus @duo 13 2 nowait
!move xiaoman @xm_pack walk nowait
!move zhouyi @zy_face walk
!turn xiaoman zhouyi
!cam focus @duo 11 2
!mood 小满 无语
!mood 周逸 无语
周逸：小满？
小满：粤海二站。听过没有？
!wait 1
周逸：南山的？……去年一季度合并掉的。
小满：合并。
周逸：就是……
!cam focus xiaoman 6.8 2.5 nowait
小满：我是站长。
!wait 2.5
小满：四十二个骑手。车棚在科苑路边上，下雨漏，你们C座从窗户往下看，看得见我那个蓝棚子。
!wait 1
小满：你看见过没有？
!wait 1.5
周逸：……看见过。我以为是修车的。
!wait 2
!cam focus @duo 10 4 nowait
小满：前年九月，刮台风。你们那条"台风天照常派单"刚上。
小满：大鹏接了一单，晚上九点，系统给他二十三分钟。路上要过深南大道，五个红灯。
小满：你猜系统给那五个红灯，算了几秒？
!wait 2
> 周逸知道。
小满：零。
!wait 1.5
小满：最后一个灯，七十八秒。他还剩五十秒，楼就在对面。
!mood 小满 难过
!cam focus xiaoman 5.6 5 nowait
小满：他就过去了。
!wait 2.5
小满：腿断了两处。人躺在地上，雨那么大，手机在旁边一直响。
小满：你知道响什么？
!wait 1.5
小满："您有一笔订单即将超时。"
!wait 3
!mood 小满 无语
!mood 周逸 难过
小满：送哪儿的？科技园，C座，十九楼。
!wait 2
周逸：……酸菜鱼。
!wait 1.5
!cam focus @duo 7.5 2 nowait
> 小满看着他。
小满：你怎么知道是酸菜鱼？
!wait 2
周逸：那天晚上，我们组上线。老K点的。
周逸：没送到。退了款，送了一张五块的券。
!wait 3
小满：我申诉了。
小满：等灯没算进去，我写得清清楚楚。路口，秒数，照片。申诉了十一次。
小满：前面十次，是机器回的。第十一次，是个人。
!anim xiaoman phone loop
> 她把手机拿出来，没有翻，直接递到他面前。那张截图，她一直置顶着。
!call shot_open
小满：夜里两点十四分。念。
!wait 2
小满：念啊。
周逸：……算法策略，周逸。
小满：后面。
!call shot_read
周逸：收到。
!wait 3.5
!call shot_close
!anim xiaoman idle
小满：你不记得了吧。
!wait 2
!cam focus xiaoman 5.6 4 nowait
小满：我那天，高兴坏了。
小满：我跟站里的人说，有人看见了。有个叫周逸的，半夜两点还没睡，他看见了。
小满：我买了两箱可乐。
!wait 3
小满：等了三个月。等来一张通知，粤海二站时效末位，关停。
小满：最底下落款，还是你。
!wait 3
!cam focus @duo 7.5 2.5 nowait
!anim zhouyi talk
周逸：我……当时每天的反馈量……
!wait 1.5
周逸：我们归因的口径……
!wait 2
周逸：我……
!anim zhouyi idle
> 后面没有了。他的嘴还张着。
!wait 2.5
小满：你对齐啊。
!wait 3
小满：你写的那个最优解，里头没有红绿灯。
!cam focus @duo 19 6 nowait
!tod night 7
!wait 4
> 天黑下来了。没有风，树一动不动。
!wait 1.5
!cam focus @duo 10.5 3 nowait
小满：那张工单，是我录的。
小满：站长账号到现在没人注销，你们连这个都没看见。
小满：我在铺子里理旧信，翻出来一封。寄件人周逸，收件人周逸。我想，天底下还有这么巧的事。
小满：我就是想把你骗来，当面骂一顿。词我都写好了。三页。
!wait 1.5
周逸：……那你怎么没骂？
!wait 3
> 小满低着头，把邮包的带子绕在手上，绕了两圈，又松开。
!mood 小满 难过
!cam focus xiaoman 5.6 3 nowait
小满：你把碗洗了。
!wait 2.5
小满：我想，那就明天再骂。明天又去了喜洲。
!wait 3
!cam focus @pages 11 2.5 nowait
!move xiaoman @xm_rail walk
!anim xiaoman give
!call pages_drop
> 她从围裙口袋里掏出几张折好的纸，放在栏杆上，拿一只纸风车压住了。
小满：剩下的你自己看吧。我不想念了。
!wait 1.5
小满：第四封你自己送。
!cam focus @farewell 15 2.5
!turn zhouyi @path_down
!move xiaoman @path_down walk
!turn zhouyi xiaoman
> 她走到石阶口。
!wait 2
小满：山上晚上冷。
!wait 1
!move xiaoman @path_exit walk
!hide xiaoman
!leave xiaoman
!turn zhouyi @path_down
!cam focus zhouyi 10.5 3 nowait
!wait 1.4
!move ayun @yun_near slow
!wait .8
> 周逸站着。阿云站在他旁边，淡得能看见她身后的灯。
> 谁也没说话。
!wait 1.5
!walkto @pages 1.5 栏杆上压着几张纸
!anim zhouyi give
!call pages_take
!wait 1.6
!fade out 2
!set c3_tanpai 1
!goto ch3_snow

@scene ch3_snow
!map cangshan snowpath
!tod night 0
!wind 0 0 0 0
!music none
!amb snow
!weather rain 0.3 0
!fade in 2
> 山道往上。该往下走的。他没有纠正自己。
!sfx phone_buzz
!anim zhouyi phone loop
> 老K：三期目标集团批了！55秒！兄弟们牛！
> 老K：@周一 看到回一下
> 输入框里有两个字，收到。
!call unsend
> 他一个字一个字地删掉了。
!wait 1.1
> 他点开另一个软件。
!ticket 明早 09:00　大理 → 深圳（改签 3 次，手续费 780 元）
!wait 1.1
（周逸）：六点半下山，来得及。
!sfx phone_off
> 手机没电了。屏幕里映出他自己。鼻子上有一个白点，化了。
!wait 1.1
> 又一个。
> 他抬起头。
!call snow_first
!cam pull 0.5 4
!weather snow 0.35 5
!wait 3
!turn zhouyi 2
!call reach zhouyi
> 他伸出手，掌心朝上，接了一片。
!wait 1.1
!anim zhouyi idle
!turn zhouyi ayun
!turn ayun zhouyi
阿云：今年下得不大。
> 她在前头，伞上落了雪，伞底下是空空的一点白。
阿云：我没什么力气。
!wait 1
阿云：前面有个屋子，采药人的，门不锁。你进去。
周逸：你呢？
阿云：我不怕冷。
!quest q3_hut 开始 往上走，去前面那间小屋 @cangshan#hut
!set c3_snow 1
!save

@scene ch3_hut
!tod night 0
!amb fire
!fade in 1
> 一张木床，一床旧被子，一个铁炉子。墙上钉着一张二〇〇八年的挂历，没人翻过。
!anim zhouyi kneel loop
> 周逸生了火。生了四次。
!move zhouyi @hut_stool walk direct
!call stool_sit zhouyi
!call page_on zhouyi 1
> 他把那三页纸摊在膝盖上。
!letter sanye
!wait 1.1
> 最后一行涂掉了，涂得很黑。他对着火看，看不出来是什么。
!wait 2.2
> 他把纸按原来的折痕折好，放进邮包最里面的一层。
!call page_on zhouyi 0
!wait 1.1
周逸：阿云。
阿云：嗯。
> 她在门外，靠着门框，没有进来。
周逸：我眯一会儿。手机没电了，六点半，你叫我一声。
阿云：好。
!call hut_sleep
!wait 1
!if sheep_wool wool
!goto s
#wool
> 他翻了翻口袋，摸出一小撮纸毛，看了看，塞到枕头底下。
#s
周逸(闭眼)：我一般睡不着的，我就是……
!wait 1.9
!cam pull 1 5
> 雪落在屋顶上。没有声音，但是能知道。
!wait 1.5
!fade out 4
!wait 3
!set c3_hut 1
!goto ch3_wake

@scene ch3_wake
!tod noon 0
!amb birds_snow
!weather none 0 0
!music snow_morning
!call hut_wake
!fade in 4
> 光。很厚的光。
!wait 1.5
（周逸）：……几点了。
> 枕头边上多了个充电宝，印着"半山松弛"。手机满格。他不记得有人来过。
!anim zhouyi phone
> 十点四十七分。
!wait 1.1
> 航空公司：您预订的 09:00 航班已起飞。祝您旅途愉快。
!ticket 09:00　已起飞（您不在上面）
!wait 1
（周逸）：……十一个小时。
!wait 1.1
> 他坐在床沿上，等着自己跳起来。
!wait 1.9
> 没有跳。
!skill 周逸 fadai
!stamp stamp_xue
!jiama xueshan
!move zhouyi @hut_door walk
!call snow_vista
!wait 2.2
> 门外一地的雪，干干净净，一个脚印都没有。对面是玉局峰，顶上停着一小片云，很薄。
> 阿云站在雪里，伞撑着。
!walkto @snow_yun 1.2 走过去。雪还没有人踩过
!turn zhouyi ayun
!turn ayun zhouyi
!call vista_close
周逸：你怎么没叫我？
阿云(惊讶)：你睡着了呀。
!wait 1.5
周逸：……嗯。
!wait 1
阿云：叫醒了，不就没有睡着了么。
周逸：飞机走了。
阿云：我看见了。它从我上头……从那边上头过去的。小小的。
!wait 1.1
!show luyiming @hut_path
!call lu_pot 1
!move luyiming @hut_yard walk
!turn luyiming zhouyi
!turn zhouyi luyiming
!turn ayun luyiming
> 陆一鸣深一脚浅一脚地上来了，端着一个保温桶。
陆一鸣：没什么事。
!wait 0.8
陆一鸣：我就是给你送碗面。
!call lu_pot 0
> 面上卧着一个鸡蛋。陆一鸣放下桶，在雪里站了一会儿，没有总结什么，就下去了。
!move luyiming @hut_path walk nowait
!call pot_take
!call vista_sit
!call yun_after
!move zhouyi @sill walk
!anim zhouyi sit loop
!call pot_open
!hide luyiming
> 周逸坐在门槛上吃面。阿云看着那个鸡蛋。
周逸：分你一半？
阿云：……我今日没什么胃口。
!call egg_put
> 他还是把鸡蛋夹开了，放了一半在碗盖上，往她那边推了推。
!wait 1.5
!call yun_near
阿云：我同你讲一个人吧。
周逸：谁？
阿云：我认识的一个人。不是我。
周逸：……好。
!goto ch3_story

@scene ch3_story
!call story_papercut
!music story
阿云：从前有个姑娘，家里管得严。她喜欢上一个打猎的，苍山上的，会爬树，不爱说话。问他想不想我，他说，今日鱼多。
阿云：他们两个就住在玉局峰上。她怕冷，他就去找一件冬暖夏凉的衣裳，在罗荃寺里。
周逸：罗荃？
阿云：嗯，庙的名字。
!wait 1
（周逸）：……以前没有头发。
阿云：寺里有个法师，不肯给。把他打进洱海里头，变成一块石头。一头石骡子。
阿云：（她想起来，补了一句）他本来不像骡子的。
!wait 1.1
阿云：那个姑娘等不到他，就变成了一朵云。
阿云：她想看看他。水太深，看不见，她就吹。每年冬天吹，想把水吹开。只要吹开一条缝，看一眼就好。
!wait 0.4
!call story_blow
周逸：吹开了吗？
阿云：快了。
!wait 1.5
周逸：……吹了多久？
阿云：我来得早。她……她来得早。
!wait 1.5
阿云：有时候她也撑不住。手一松，就漏一点下来。
周逸：漏什么？
阿云：水呀。滴滴答答的。山底下的人就收衣服。
阿云：她很不好意思，赶紧收回去，接着吹。那几日就白费了。
!wait 1.5
周逸：她歇过吗？
阿云：没有。一歇，前头就白吹了。
周逸：谁说的？
!wait 1.9
> 阿云张了张嘴。
阿云：……没有人说。
!wait 2.2
!call egg_gone
> 碗盖上的半个鸡蛋不知道什么时候没有了。
!wait 1
周逸：你认识的这个人，挺厉害的。
阿云：（她低下头，拿伞尖在雪上点了一个小坑）还好。
!wait 1.5
> 她的影子落在雪上，几乎没有。
周逸：你平时睡吗？
!wait 1.1
阿云：……我们下山罢。
!call story_end
!wait 1
!sfx phone_buzz
!anim zhouyi phone loop
> 妈妈：吃饭了吗
> 周逸拍了一张雪，发过去。
> 妈妈：哎呀！！！
> 妈妈：秋裤穿了没有
!wait 1.1
> 他低头看了看自己的脚踝，没有立刻回。
!wait 1
> 周逸：没有。我去买一条。
!fade out 2
!set c3_done 1
!quest q3_hut 完成
!save
!map oldtown nowind

@scene ch3_qiuku
// 下山途中/古城口，可选。第三章末到第四章初
> 山脚下一家小店，挂着拖鞋、雨伞、草帽、秋裤。
周逸：秋裤有吗？
店主婶婶：有，红的。
周逸：别的颜色？
店主婶婶：有，深红的。
!wait 1
> 他买了深红的。在店后头换上，走出来，站了一会儿。
店主婶婶：暖和吧？
周逸：……膝盖一直是凉的，我现在才知道。
!wait 1.5
!anim zhouyi phone
> 他拍了张照片，发出去。
> 妈妈：红的好！！！
> 妈妈：你爸说怎么像年画
!set qiuku 1

@scene npc_luyiming_3
!if c3_letter late
陆一鸣：你的脚后跟着地了。
周逸：你怎么看出来的？
陆一鸣：我以前雇过一个顾问，专门看这个。一天八万。
!end
#late
陆一鸣：今天没有排行。屏幕我拿来当桌子了。

@scene npc_xiaoman_3
小满：走你的。
!wait 0.6
小满：……台阶滑，看着脚底下。

@scene npc_ayun_3
阿云：这条溪我认得，它小时候没有这样宽。

@scene npc_shenji_3
审计员：您好，您刚才看山看了两分十秒，请问满意吗？
周逸：你自己看过没有？
审计员：我在上班。

@scene npc_sanhao_3
三号客人：我报的七天班，今天第三天。
周逸：放松了吗？
三号客人：排第十四。我昨天十一。我现在很焦虑。

@scene look_paihang
> 松弛感排行榜。第一名"禅定"，附照片：一只布偶猫，四脚朝天。
> 备注：该学员从未参加任何课程。

@scene look_guali
> 二〇〇八年的挂历，停在十一月。那格里有人拿铅笔写着：下大雪，药没采成，睡了一天，舒服。
`;var tf={};X(tf,{default:()=>rx});var rx=String.raw`
@scene ch4_down
!set ch 4
!tod overcast 0
!wind 0 0 0 0
!music nowind
!amb still
!fade in 1.5
!title 第四章 月|洱海月
> 古城。布幌子直直地垂着。炊烟升起来，升到屋檐那么高，不知道该往哪儿去，就停在那儿。
周逸：（他在街口站了一会儿）……好安静。
> 他想起自己有一副降噪耳机。在包里。他没有往外拿。
路人：今天拍照好看！头发一点都不乱！
另一个路人：就是有点闷。
路人：嗯。有点闷。
!wait 1
!call pass_through
> 阿云走在他后面半步。有人从她身上走了过去，说了句"不好意思"，自己也愣了一下，不知道在跟谁说。
!call ayun_fade2
!turn zhouyi ayun
!turn ayun zhouyi
阿云：我去看看水。
周逸：你一个人行吗？
阿云：我一直一个人的呀。
!wait 1
!move ayun @down_go walk
!leave ayun
!set c4_down 1
!quest q4_dapeng 开始 去找烤乳扇的大鹏 @oldtown#dapeng

@scene ch4_street
!cam focus @st_kid 9.5 1.6 nowait
> 没有风的第二天。巷口的小孩举着纸风车，站着等。
小孩：它坏了。
> 他把风车还给他妈妈，换了一只手，接着等。
!wait 1.5
!cam focus @st_comb 9.5 1.6 nowait
> 卖梳子的在扇扇子。隔壁卖扇子的在旁边看着，算了算，没有高兴起来。
卖扇子的：多卖了十一把。
卖梳子的：那你叹什么气？
卖扇子的：不晓得。就是想叹一口，它好像也飘不走。
!wait 1.5
!cam focus @st_barber 9.5 2.4 nowait
> 剃头铺的老师傅坐在门口。
剃头师傅：我剃了五十年，碎头发都是风帮我扫的。我现在才晓得它还干这个。
!cam release 1.6
!set c4_street 1

@scene ch4_dapeng
!music none
!move zhouyi @dp_stand walk
!turn zhouyi dapeng
!turn dapeng zhouyi
!cam focus @dp_cam 8.2 2.2 nowait
> 大鹏的炉子冒着烟。没有风，烟全在他自己脸上。
大鹏：哥！咳咳。回来了。
大鹏：小满跟你说了吧。
周逸：嗯。
大鹏：她就那样，记账。我的事她比我记得清楚。
> 周逸站在摊子前面。他在山上想了一路，想好了三种开头。
!wait 2
周逸：……哪条腿？
大鹏：左边。这条。阴天提前半天就知道，比手机准。
大鹏：这两天没风，它也不知道该咋办，一会儿酸一会儿不酸的。
!wait 1
!call dp_stool
> 大鹏从摊子底下勾出一张小板凳，拿脚推过来。
大鹏：坐。站着我看着累。
!move zhouyi @dapeng_stool walk direct
!anim zhouyi sit loop
!wait 1
大鹏：我那会儿躺着没事，就想，写这个系统的人，他自己点的外卖，几分钟到？
!wait 2
周逸：……我吃食堂。
!wait 1.5
!anim dapeng laugh loop
大鹏(大笑)：哈哈哈哈哈！
大鹏：食堂！哈哈哈哈，我想了半年，我就没想到食堂！
> 他笑得直拍大腿，拍的是右边那条。
!wait 2
!anim dapeng idle
周逸：那单酸菜鱼。
大鹏：嗯？
周逸：是我们组点的。十九楼。
!wait 2
> 大鹏手里的筷子停了一下，又接着翻。
大鹏：哦——备注写着，"在开会，别打电话，放门口"。
周逸：嗯。
大鹏：你们后来吃上没有？
!wait 2.5
周逸：没有。
大鹏：可惜了。那家好吃。
大鹏：洒了我一身，我躺那儿还在想，这汤怎么这么香。
!wait 3
!move dapeng @dp_give walk
!turn dapeng zhouyi
!call hand dapeng rushan 2.4
> 周逸低着头。大鹏把一串烤好的乳扇塞进他手里。玫瑰的。
!anim zhouyi eat
!wait 2
大鹏：咋样？
!wait 1.5
周逸：甜的。外面有点焦，焦的那块最好。
大鹏(微笑)：哎。这才像话。
!wait 1.5
周逸：你跟我讲讲那个路口。
大鹏：哪个？
周逸：都讲讲。你跑过的，每一个。
!wait 1
> 大鹏把围裙解下来，擦了擦手，眼睛亮了。
大鹏：那你算问着人了。
!set c4_dapeng 1
!goto ch4_map

@scene ch4_map
!tod golden 14
!turn dapeng zhouyi
!call redlight_map_open
> 一张包乳扇的油纸，铺在两张板凳中间。大鹏讲，周逸画。
大鹏：从我们棚子出来，科苑路，左转。第一个灯，四十秒。这个不用等，它跟下一个是联动的。
大鹏：学府路口，五十五。对面有个阿伯卖甘蔗，他一收摊，就是十点整。
周逸：甘蔗。
> 周逸在路口旁边画了一根甘蔗。
大鹏：高新南四道，三十五，但是出来的车多，要看，不能抢。
大鹏：然后就是深南大道。
!wait 1
大鹏：七十八。
!wait 1.5
周逸：我在那边十年了。
大鹏：没等过？
周逸：我坐地铁。地铁没有红灯。
!wait 1.5
大鹏：等灯的时候，其实挺好的。你往两边看，全是我们的人，黄的蓝的绿的，都停在那儿。有人啃包子，有人给家里发语音。灯一绿，哗，都走了。
大鹏：七十八秒，能听完一条我妈的语音。
!wait 2
> 天慢慢暗下来。油纸不够大了，又接了一张。
!fade out 0.8
!tod dusk 0
!fade in 0.8
> 四十一个路口。每一个旁边，都有一个小小的数。
周逸：我加一下。
> 他在纸边上列了个竖式。算完，又从头算了一遍。又算了一遍。
!wait 2.5
大鹏：算错了？
周逸：没有。
周逸：平均一单，等灯五十八秒。
!wait 1.5
周逸：我们三期，要再快一分钟。找了半年，找不到还能从哪儿省。
!wait 2
周逸：早就省掉了。从第一天起，就没算。
!wait 3
> 大鹏凑过来，看着那个数。
大鹏：五十八秒。
大鹏：这是我的啊。
周逸：……嗯。
!wait 1.5
大鹏(微笑)：那你还我。
!wait 2.5
周逸：好。
!call redlight_map_close
!set c4_map 1
!quest q4_dapeng 完成
!quest q4_xiaoman 开始 小满在慢递铺后院修车，去找她 @shop#to_shop

@scene ch4_xiaoman
!tod night 0
!music none
!amb crickets
!show zhouyi @fix0
!show xiaoman @fix2
!anim xiaoman sitGround loop
!cam focus @fix_cam 12.5 0
!fade in 1
> 后院。风火轮四脚朝天。小满坐在地上，满手机油，头也不抬。
!wait 1.5
!move zhouyi @fix1 walk
!anim zhouyi sitGround loop
!call oilmap_down
> 周逸把那张油纸铺在地上，四个角压上：扳手，螺丝盒，半块砖，周二。
> 周二叫了一声，没有走。
!wait 2
周逸：第二页第三行。
小满：什么？
周逸：你写深南大道那个口，七十五秒。大鹏说七十八。
!wait 1.5
> 小满瞟了一眼油纸。
小满：……七十八。我写的时候在气头上。
!call hand zhouyi page 4
> 周逸从包里把那三页纸拿出来，在"七十五"旁边改了一笔。
!wait 1.5
小满：你还给我改错别字。
周逸：错别字有四个，我没改。
周逸：……保安真以为你要偷井盖？
小满：他后来还给我搬了张凳子。
!wait 2
> 她拿扳手拧了两下，停下来，伸长脖子看。
小满：这儿不对。
周逸：哪儿？
小满：科苑路这个，早上七点半到九点，是六十五。学校门口，有个交警手动按的。
!move xiaoman @fix3 walk direct
!anim xiaoman point
> 她爬过来，手指头点在纸上，点出一个油印子。
小满：还有这儿。这儿下雨积水，要绕，绕过去多一个灯。
周逸：几秒？
小满：四十五。你写，雨天。
周逸：雨天。
!wait 1.5
小满：这个路口的灯坏过两个月，我们打了八次电话。
周逸：修好了没有？
小满：修好了。修好那天，站里那个老陈，专门绕过去等了一次。
!wait 2
!move zhouyi @fix4 walk direct
!anim zhouyi sitGround loop
> 油纸上的字越来越多。两个人越挪越近，谁也没发现。
!wait 2
小满：你别以为画张图就完了。
周逸：没完。
周逸：要写文档，过评审，老K不会同意。他不同意我就再写一版。灰度，看数据，数据肯定不好看，超时率会涨。再吵一轮。
周逸：最快两个月。
!wait 1.5
小满：你还要回去啊。
周逸：不回去谁改。
!wait 2.5
小满：……哈。
> 她把脸扭过去，用手背蹭了一下鼻子。鼻子黑了一块。
!wait 1.5
周逸：第三页最后一行，你涂掉了。写的什么？
小满：不告诉你。
周逸：骂我的？
小满：骂得最凶的一句。
!wait 1.5
小满：饿不饿？
周逸：饿。
小满(惊讶)：你会饿啊。
!wait 1
!fade out 0.8
!wait 0.5
!fade in 0.8
!anim zhouyi eat
!anim xiaoman eat
> 烤饵块，抹了酱，夹根油条，一人一个，蹲着吃。
> 周逸吃完，伸手去收碗。
小满：放那儿。
!wait 1
小满：我洗。
!wait 2
!join xiaoman
!skill 周逸 yidubuhui
!call fix_up
> 她站起来，看见自己左手手心。墨已经淡了，剩下半个字。
小满：我这儿写的什么？"阿……能吃"？
!wait 1.5
周逸：阿云。
小满：谁？
!wait 2
> 周逸看着她。她是真的不记得了。
!emote zhouyi !
周逸：……笔给我。
!call hand zhouyi none 2.4
> 他抓过她的手，重新写了一遍。写得很用力。
!wait 1.2
小满：那你怎么没忘？
!wait 1
!call hand zhouyi mobile 1.7
!wait 1.5
!anim zhouyi idle
!anim xiaoman phone loop
> 周逸把手机递给她。备忘录里置顶着一条，每天夜里改一次："阿云。白衣服。能吃。"
!wait 1
周逸：忘过两回。
!wait 2.4
!give erkuai 2
!set c4_xiaoman 1
!quest q4_xiaoman 完成
!quest q4_letter 开始 天亮了，进铺子里见阿奶 @shop#anai
!save
!goto ch4_roof

@scene ch4_roof
!tod night 0
!amb still
!music none
!fade out 0.6
!call roof_on
!fade in 1
> 慢递铺屋顶。瓦还留着一点白天的热。大鹏也上来了，抱着一袋瓜子。三个人坐成一排，谁也没提困。
!anim zhouyi sit loop
!anim xiaoman sit loop
!wait 2
大鹏：其实我来大理，是她骗来的。
小满：我那叫招工。
大鹏：她给我打电话，说她在古城开了个站，缺人，让我来当副站长。我拖着这条腿就来了，到了一看，一个老太太，一只猫。
大鹏：我说站呢？她说，你站着的这个地方，就是站。
!wait 0.8
周逸(大笑)：哈。
大鹏：我就笑了半天。我那会儿……半年没笑过了。
!wait 2
小满：站里四十二个人，后来都去哪儿了，我有个本子记着。
> 她没有把本子拿出来，就这么背。
小满：老陈回湖南了，开了个粉店。阿亮在东莞，进厂。小何还在跑，换了一家。胖子结婚了，请柬上写"谢谢站长没有扣我那次迟到"。
!wait 1.5
小满：我扣了。我就是后来又偷偷补给他了。
!wait 2
!call roof_shells
> 周逸把瓜子壳一颗一颗排在瓦缝里，排得很直。排到第十几颗，他停下来，把它们拨乱了。
!wait 5
大鹏：哥，你们那个楼，十九楼，晚上是不是一直亮着？
周逸：嗯。
大鹏：我们收工以后，在棚子底下喝酒，抬头就看见。老陈说，那肯定是在开发怎么给我们涨工资。
!wait 2.5
周逸：……
大鹏：开玩笑的嘛！
!wait 1.5
周逸：我知道。
周逸：我要是早下来一趟就好了。就几条街。
!wait 2.5
!call roof_pour
> 没有人接话。大鹏把瓜子往他那边倒了一把。
!wait 2
!fade out 1.5
!call roof_off
!skill 周逸 xiaban
!set c4_roof 1
!goto ch4_letter4

@scene ch4_letter4
!tod dawn 0
!music shop
!show zhouyi @counter
!show xiaoman @counter2
!anim zhouyi idle
!anim xiaoman idle
!show anai @counter_in
!call box_down
!fade in 1
> 阿奶今天没有打麻将。架子最高处那只小木匣，放在柜台正中间。
阿奶：三封了。
周逸：第三封，差点没送完。
阿奶：我晓得。
!wait 1
阿奶：这个，你现在拿得动了。
!sfx box_open
!call box_open
!cam focus @letter 7 1.5
> 匣子里一张纸，灰青色的，一道一道的纹，像石头切开的样子。摸着凉，拿起来，几乎没有分量。
阿奶：我师父的师父，在水边捡的。一场大风过后，漂在滩上，没有湿。
阿奶：他就开了这个铺子。
小满：……就为了一封信，开一个铺子？
阿奶：总要有个地方放嘛。
!wait 1.5
> 寄件人那里是空的。收件人的名字磨掉了，剩下半行：玉局峰上的人　收。
!wait 1
周逸：您送过吗？
阿奶：我走苍山邮路，四十年。玉局峰上去过一百七十三趟。
阿奶：采药的问过，放羊的问过，庙里看门的也问过。都不是他的。
!wait 1.5
阿奶：每回上去，云都在顶上。我就坐下吃个粑粑，下来。
!wait 2.5
!turn zhouyi xiaoman
!turn xiaoman zhouyi
> 周逸和小满对看了一眼。
小满：玉局峰。
周逸：独栋。四面都是景。
小满：风大。
!wait 1.5
小满(惊讶)：不会吧。
!cam release 1
!set c4_letter4 1
!quest q4_letter 完成
!quest q4_ayun 开始 带上最后一封信，去才村码头找阿云 @pier#gate_out

@scene ch4_busy
!tod overcast 0
!music none
!amb still
!wind 0 0 0 0
!show ayun @pier_end
!call ayun_fade3
!call busy_place
!fade in 1.2
> 码头尽头。伞还撑着，伞底下只剩一点白，要偏着头才看得见。
> 她抬着两只手，对着湖面，很用力的样子。湖面一动不动。
周逸：阿云。
阿云：稍等，我手上有点事。
!wait 1.5
周逸：那个认识的人，是你吧。
!wait 1
!call busy_turn 1
阿云(惊讶)：你怎么知道的？
阿云：我特意讲了"不是我"。
!wait 1
小满：等一下，等一下等一下。
小满：玉局峰上的云。吹洱海的。你是……望夫云？
阿云：他们是这样叫。我不大喜欢，听着像块石头。
小满：我从小听到大的那个望夫云？！我阿奶讲过一百遍的？！本人？！
阿云：本人。
小满：那你怎么在我二叔那儿吃了六个粑粑？！
!wait 1
阿云：……饿。
!wait 1.5
> 小满张着嘴，低头看看自己手心，又看看她。
小满：我一个本地人。我居然让你跟我自我介绍了三遍。
阿云：你介绍的。七遍。
!wait 1.5
周逸：有你的信。
!call busy_letter
> 他把那张石纹纸递过去，双手。
!wait 1.5
!call busy_turn 0
> 阿云看了一眼上头那行字，又转回去看湖。
阿云：玉局峰上人很多的，采药的，放羊的。
周逸：都问过了。
阿云：谁寄的？
周逸：没写。
阿云：那先放一放罢。我忙完这阵就看。
!wait 1
小满：什么时候忙完？
阿云：快了。只差一点了。
!wait 2.5
> 小满看了看周逸。周逸没有看她。
周逸：……我知道这个。
!wait 1.5
周逸：我知道这个。跟她说什么都没用的。她听得见，她就是……手上有事。
!wait 2
> 他把信翻过来。背面盖满了戳，一层压着一层，最底下的已经是另一个朝代的字体了。
> 收件人正忙，改日再投。
!wait 2.5
!call busy_push
> 阿云又使了一次劲。湖边上起了一道很小的纹，走了一步，没有了。
> 她的手又淡了一点。
阿云：怪了。以前不是这样的。
!wait 1
周逸：先把风还给她。
小满：然后呢？
周逸：然后她忙。她忙，我们等。信总得送到。
小满：机器都归罗总那栋楼管，在对岸，罗荃半岛。夜里不让进。
小满：双廊的三爷有船，走水路。
!call busy_turn 1
阿云：你们要出门？
!wait 0.6
阿云：我也去。
小满：你这样怎么去？
阿云：（她很认真地把伞递过来一点）我不占地方。
!call busy_end
!join ayun
!skill 阿云 fengyan
!set c4_busy 1
!quest q4_ayun 完成
!quest q4_duan 开始 去双廊渔村，找有船的段三爷 @shuanglang#duansanye
!tip duian

@scene ch4_duan
!tod golden 0
!music shuanglang
!amb still_harbor
!call duan_place
!fade in 1
> 双廊的小码头。船都趴在水上，一点都不晃。
> 一个老头坐在船头。旁边一只鸬鹚，站得笔直，脖子上系着个小红布条。
小满：三爷！
段三爷：莫跟我说。跟主任说。
周逸：哪位是主任？
!call zhuren look
> 鸬鹚看了他一眼。
!call duan_all
段三爷：退休了，正科级。禁渔以后就不下水了。每天早上八点，还是要来站着，站到下班。
周逸：……几点下班？
段三爷：看它心情。
（周逸）：弹性工作制。
!wait 0.8
小满：三爷，我们想借船，去罗荃半岛。
段三爷：主任，他们要去罗荃。
!call zhuren away
> 鸬鹚把头转向另一边。
!call duan_all
段三爷：主任说不合规。
小满：三爷！
段三爷：主任说，晚上，没风，水太平了，不吉利。它活这么大，没见过这么平的水。
!wait 1
? 
* 向主任汇报 -> report
* 给主任一条鱼 -> fish
#report
!turn zhouyi cormorant
!wait 0.3
!anim zhouyi bow
周逸：主任您好。向您同步一下背景。罗荃半岛有一台设备，把洱海的风停了。我们计划今晚过去，把它关掉。预计天亮前归还船只，风险可控，恳请批准。
!wait 1.5
!call zhuren nod
> 鸬鹚听完，点了一下头。
!call duan_all
段三爷(惊讶)：……它从来没对我点过头。
段三爷：你以前是干什么的？
周逸：开会的。
!set cormorant_ok 1
!goto ok
#fish
> 小满从桶里摸出一条小鱼，放在船帮上。鸬鹚看着鱼，又看着远处。
段三爷：主任不收这个。
> 鸬鹚没有动。段三爷转身去解缆绳。再回头，鱼没有了。
段三爷：主任说，下不为例。
#ok
!wait 0.8
段三爷：先吃饭。吃饱了天黑了再走。
!fade out 0.8
!tod dusk 0
!call dinner_place
!fade in 0.8
> 酸辣鱼，一口大锅，汤是红的，木瓜片在里头翻。主任有自己的碗。
!anim zhouyi eat
周逸：酸的。
!wait 0.5
周逸：辣。
!wait 0.5
周逸：后面还有一个……
段三爷：木瓜。
周逸：木瓜。
> 小满笑他。他没注意，又去舀了一勺。
!wait 1.5
周逸：三爷，这湖底下，有块石头？
段三爷：石骡子嘛。水清的时候，看得见两只耳朵。
段三爷：我年轻时候潜下去摸过一回。冬月里，水冷得骨头疼，那石头是温的。
!wait 1.5
> 阿云站在桌子旁边。她把头转过来了。
!call dinner_warm
阿云(惊讶)：温的？
段三爷：哎，像灶台熄火以后那种温。怪得很。
段三爷：还有一样怪。每回起大风，网都往那边漂。整个湖的水都往它那儿挤，好像它在底下招手一样。
!wait 2.5
段三爷：我爹说，那是风大。我说风哪有那么准的。
!wait 2
> 阿云看着那条鱼，难得地没有动筷子。
!wait 1.5
!give suanlayu 1
!fade out 0.8
!call dinner_end
!tod moon 0
!fade in 1
> 天黑透了。水面上一个月亮，天上一个月亮，分不清哪个是正的。
!set c4_duan 1
!quest q4_duan 完成
!quest q4_boat 开始 准备好了，就跟段三爷说开船 @shuanglang#duansanye

@scene ch4_boat
段三爷：走？
? 
* 走 -> go
* 再等等 -> no
#no
段三爷：主任也说不急。
!end
#go
!tod moon 0
!music none
!call boat_ride
> 桨下去，月亮碎了。桨起来，月亮又好了。
!wait 2
小满：（她压低声音）太安静了。
周逸：嗯。
小满：静得我能听见我欠谁钱。
!wait 2
> 段三爷把桨收了，让船自己滑。主任在船头打了个盹。
!wait 1.5
阿云：四封送完，你就回去了么？
!wait 1
周逸：嗯。
阿云：那边有海的。
周逸：有。
阿云：你去看一看。二十分钟的路。
!wait 1.5
周逸：……你还记得。
阿云：我记得的呀。都是旁人不记得我。
!wait 2.5
!if mouse_talk mt
!goto ed
#mt
阿云：还有一桩。你上回讲的那个小鼠，点几千下，快了一点。快了的那一点，后来给谁了，你想出来没有？
!wait 2
周逸：想出来了。
阿云：给谁？
周逸：谁都没给。是从别人那儿拿的。
!wait 1.5
阿云：那要还的。
周逸：嗯。
!wait 2
#ed
!anim xiaoman rest loop
小满：（她把手垫在脑袋底下，躺在船板上）阿云，你见着他，第一句要说什么？
!wait 2
阿云：我想过很多。
阿云：头一百年想的那些，都太长了。后来越想越短。
小满：现在是哪句？
!wait 2
阿云：……吃了没有。
!wait 3
> 前头半岛上一座楼，灯光很柔和，没有一扇窗户是亮得过分的。门口一行小字：静音楼。请勿惊扰您自己。
!stamp stamp_yue
!jiama yuegong
!set c4_boat 1
!quest q4_boat 完成
!map hotel lobby

@scene ch4_lobby
!tod hotel 0
!wind 0 0 0 0
!music maze_moon
!amb none
!call lobby_place
!fade in 1.2
!title 静音楼|罗荃半岛
> 大堂。地毯厚得没过鞋面。墙上一块屏：当前环境 11 分贝，优。
!call lobby_shh
> 周逸刚要张嘴。小满捂住了他。
!call lobby_monk
> 一个穿灰衣服的人从走廊那头滑过来，鞋底没有声音。他举着一块小牌子。
!call lobby_sign 1
> 牌子：您刚才的呼吸，42 分贝。
!wait 1.5
!call lobby_sign 2
> 牌子翻过来：请像云一样呼吸。
!wait 1
!call lobby_cloud
> 阿云指了指自己，很谦虚地点了点头。
!call lobby_off
> 灰衣人看不见她。他滑走了。
!wait 1
!call lobby_phone
!sfx phone_buzz_soft
> 小满：打字说
> 周逸：收到
!wait 0.8
> 周逸：不是那个收到。我是说我看到了
> 小满：知道！！
!wait 1
> 周逸：三个问题。机器在哪，巡逻几个人，阿云去哪了
!wait 1
!call lobby_chips
> 阿云站在自助台前面，正在看一盘无声薯片。牌子上写着：本品已软化处理。
!sfx stomach
!wait 0.5
!call lobby_growl
> 她的肚子叫了一声。
> 墙上的屏：62 分贝。
!emote zhouyi 汗
!call lobby_end
!toast 走慢一点。跑动、撞到东西都会被听见
!set c4_lobby 1
!quest q4_hotel 开始 避开静音管家，找到顶楼的"定风"机器 @hotel

@scene ch4_guest
!call guest_in
> 走廊里一扇门开着条缝。一只手伸出来，把周逸拽了进去。
> 一个客人，穿着浴袍，眼睛通红。
客人：（气声）你们带吃的了吗？脆的。
周逸：（气声）您住几天了？
!call guest_face
客人：（气声）第三天。七十二小时，还差五小时。我从昨天下午起就想打个喷嚏。
小满：（气声）那你打啊！
客人：（气声）打了就算不满意。押金两万。
!wait 1
> 床头放着一张问卷。您此刻放松吗？选项有两个：非常放松。放松。
周逸：（气声）百分之九十八点六。
!wait 1
? 
* 让他打 -> da
* [if item:rushan] 给他一片乳扇，悄悄走 -> zou
#da
周逸：（气声）我数三二一。小满你去开窗。
周逸：（气声）三。二。
!call guest_sneeze
!sfx sneeze_big
!wait 0.5
> 整层楼的灯都亮了。隔壁有人笑了一声。对面也有人笑了一声。有人打了个很长的哈欠，有人开始讲电话，有人唱了半句歌。
客人(大笑)：啊——！舒服！
!call guest_corridor
> 走廊里，灰衣人们举着牌子跑来跑去，不知道该先给谁看。
!set guest_sneeze 1
!goto fin
#zou
!take rushan 1
> 客人把乳扇含在嘴里，一点一点地化开。他流了一滴眼泪。
客人：（气声）谢谢。有味道。
#fin
!call guest_out
!set c4_guest 1

@scene ch4_steward
!call stew_place
> 转角。一个灰衣人堵在面前，来不及躲。他举起牌子。
> 牌子：请出示您的安静。
!wait 1
> 小满手忙脚乱地翻邮包，翻出一支笔，抓过他的牌子，在背面写。
!call stew_write 1
> 小满写：你累不累？
!wait 1.5
> 灰衣人看着这行字。他接过笔。
!call stew_write 2
> 他写：不可以问工作人员私人问题。
!call stew_write 3
> 他想了想，又写：累。
!wait 1.5
!call stew_write 4
> 周逸写：你以前做什么的？
!call stew_write 5
> 他写：说书。
!wait 1
!call stew_write 6
> 他又写，写得很快，牌子都不够用了：在茶馆。一天三场。讲望夫云。讲到法师那一段，惊堂木一拍，后排的老头都要站起来骂。
!wait 1.5
!call stew_write 7
> 小满写：那你怎么来这儿了？
!call stew_write 8
> 他写：茶馆关了。嗓子闲着，这里给钱。
!wait 1.5
!call stew_ayun
> 阿云凑过来，看着牌子上"望夫云"三个字，指了指自己。
!call stew_look
> 灰衣人看不见她。可是他停了一下，抬起头，朝着她站的地方看了一会儿。
!wait 2
!call stew_write 9
> 他写：你们往左走。右边那个同事比较严格。
!call stew_go
> 他让开了。走出几步，他又滑回来，把牌子举到他们面前。
> 牌子：要是哪天能大声说话了，叫我一声。
!call stew_end
!set c4_steward 1

@scene ch4_mirror
!call mirror_place
> 一条长廊，两边全是镜子。月光从天窗下来，一块一块的。
!call mirror_teeth
小满：（她对着镜子龇了龇牙）我鼻子上一直有块黑的？你怎么不告诉我？
周逸：我以为你知道。
小满：从昨晚到现在！
!wait 1
!call mirror_gap
> 镜子里有小满，有周逸。中间空着一块。
!call mirror_none
> 阿云站在空着的那一块前面。
阿云：没有我。
!wait 1.5
> 周逸抬头看了看天窗，伸手把旁边那面镜子转过来一点。月光拐了个弯，落在她身上。
!hush on
!call mirror_moon
!wait 2
> 镜子里慢慢有了一个人。白衣服，打着伞。
!wait 2
阿云：这是我？
小满：是你啊。
> 阿云凑近去看，近得快要贴上了。她把头往左偏，又往右偏。
!call mirror_mole
阿云：这里有一颗痣。
> 她指着自己左边的眉毛。眉毛里头，很小的一颗。
小满：真的哎。
阿云：他说过的。我当他骗我。
!wait 3
!call mirror_dark
!hush off
> 有云过来，月光移开了。镜子里又空了一块。
> 周逸站在那里，皱着眉头。
周逸：……刚才我们在看什么来着？
小满：看我鼻子。
!wait 1.5
> 阿云没有纠正他们。
!cam release 1.6
!set c4_mirror 1

@scene ch4_ledger
!call ledger_look
> 顶楼外间，一整面墙的本子。最里头的是一卷一卷的，往外是线装的，再往外是硬皮抄，最外头的，是一台平板。
> 周逸抽了一本。
!call ledger_page 1
> "冬月初三。起风。她今年比去年早两日。"
> "冬月十九。咳。"
> "腊月初八。念经。无用。"
!wait 1.5
> 他换了一本。
!call ledger_page 2
> "下水。搬石。未动。"
> 往后翻，一页。一页。一页。都是同一句。
> "下水。搬石。未动。"
!wait 2
> 小满抽的那本纸很新，圆珠笔写的。
!call ledger_page 3
> "八月廿一。落雨，约一刻钟。她自己吓了一跳，赶紧收回去了。"
> "不知为何，想笑。"
!wait 2
> 平板上是最后几条。
!call ledger_page 4
> "定风启动。她可以歇了。"
> "第二日。她没有坐。"
> "第三日。椅子搬近了一些。没有坐。"
!wait 2.5
!call ledger_close
小满：……他记了一千二百年。
!wait 1.5
> 周逸把本子一本一本放回去，照原来的顺序。
!cam release 1
!set c4_ledger 1

@scene ch4_luo
!tod moon 0
!music luo_night
!call luo_place
!call luo_shot all
!fade in 1.2
> 顶楼。一整面玻璃，外面是一整个不会动的洱海。屋子中间放着一台机器，不大，一直在轻轻地呼气，声音像有人在说"嘘"。
> 罗总坐在窗边。茶已经倒好了，三杯。椅子也摆好了，三把。
!call luo_shot tea
罗总(微笑)：慢慢来，不急。坐。
!wait 1
!call luo_shot him
!call ayun_circle
> 阿云绕着他走了半圈，看他的头顶。
阿云：你以前没有头发。
!wait 1
!call luo_act hair
罗总：植的。
罗总：一千二百年，总得有点进步。
!wait 1.5
!call luo_shot two
小满：……你就是那个法师？
!call luo_act look
!call luo_shot him
罗总：是。人是我打下去的。
罗总：一件袈裟，我当时觉得，规矩就是规矩。我年轻，东西看得比人重。
!wait 1.5
!call luo_act sad
罗总(疲惫)：后来我下水去搬过他，那头石骡子。搬了四百年。
阿云：他重么？
罗总：重。
!wait 1.5
阿云：他从前很瘦的。
!wait 2.5
!call luo_act beads
!call luo_shot slow
> 罗总捻着手串，捻了几颗，停下来。
罗总：每年冬月，她起风。腊月最大。到正月，嗓子就哑了，手也抬不稳，还在吹。三个月，一刻都不停。
!call luo_shot lake
罗总：头一个一百年，我在庙里念经。第二个一百年，我想，总该累了吧。
罗总：第三个一百年，我不念了。我搬了把椅子，坐在山上，看着她。
!wait 2
!call luo_act look
!call luo_shot tea
罗总：你们写诗，唱戏，刻碑，印成明信片，十块钱三张。人人都说她痴情，感人。
罗总：一千二百年了。有没有一个人，去跟她说一句，别吹了？
!wait 3
!call luo_act tired
!call luo_shot him
罗总(疲惫)：我说了。她不听。
罗总：您二位心里在想，那是她自己选的。
!wait 1.5
罗总：一千二百年没合过眼的人，她选的，算不算数？
!wait 2.5
罗总：所以我替她关了。
!wait 2.5
!call luo_act whisper
!call luo_shot two
小满：（她小声地，对周逸）……他说得，好像有点道理。
周逸：嗯。
!wait 1.5
!call luo_act down
!call luo_act look
!call luo_shot tea
罗总：周老师，您该懂的。你们公司，夜里两点，有没有人走到您桌子跟前，把您的电脑关了？
!wait 1
!call luo_shot me
周逸：没有。
罗总：要是有呢？您谢不谢他？
!wait 3
周逸：……谢。
!call luo_shot tea
!call luo_act push
> 罗总点了点头，把一杯茶往他这边推了推。
!wait 2
!call luo_shot me
周逸：等他走了，我会再打开。
!wait 1.5
罗总：为什么？
周逸：不知道。手自己开的。
!wait 1.5
!call luo_shot him
罗总：手自己开的。那就更得有个人来关。
!wait 2
!call luo_shot me
!call ayun_hands
周逸：前天晚上在山上，我睡着了，十一个小时。没人关我的灯。
周逸：……我也说不清楚。
!wait 2
> 他说不下去了。他转过头，看见阿云。
!call luo_act see
!call luo_shot hands
> 阿云站在那三把椅子中间。她没有坐。伞夹在肩窝里，两只手还抬着，朝着窗外那片湖，一直在抖，淡得快要看不见了。
!wait 2.5
周逸：罗总，您看。
周逸：风是停了。
!wait 1.5
周逸：她停了吗？
!wait 3
!call luo_act hers
!call luo_shot him
> 罗总看着那双手。他手里的珠子一颗也没有动。
!music none
!wait 2.5
罗总：……那是关得还不够。
周逸：罗总。
罗总：再关紧一点，她就松开了。您让让。
!call luo_shot all
阿云：我不坐。我还差一点。
!call luo_act shout
罗总(生气)：你差了一千二百年了！
!wait 1.5
> 他头一次提高了声音。墙上的屏跳了一下：88 分贝。
!wait 1.5
!call luo_act sad
罗总(难过)：风一起来，她又是三个月。
罗总(难过)：我看不了了。
!wait 1.5
!call luo_act stand
> 他站起来，把褂子的扣子扣好，把手串从腕上褪下来，拿在手里。
罗总(微笑)：得罪了。会有一点点紧，正常的。
!cam release 0.5
!set c4_luo 1
!battle boss_luoquan
!goto ch4_post

@scene ch4_post
!tod moon 0
!music none
!wind 0 0 0 0
!call luo_shot beads
!call beads_break
!sfx beads_break
> 手串断了。珠子滚了一地，每一颗都滚得很远，没有一颗回头。
!wait 2
!call luo_shot all
> 罗总看了看，走到那三把椅子跟前，挑了中间一把，自己坐下了。
!call luo_sit
!wait 2.5
!call luo_shot seat
罗总(疲惫)：……腰是真受不住。
!wait 2
罗总：开关在机器后头。绿的。
!wait 1.5
? 
* 让小满去按 -> xm
* 自己去按 -> me
#xm
!call luo_act press1
!call luo_shot mach
小满：绿的是哪个？这个是停还是开？
罗总：停下来的那个。
小满：你这个界面设计有问题。
!goto press
#me
!call luo_act press2
!call luo_shot mach
> 按钮上贴着标签：定风·运行中。底下一行小字：Powered by 快到。
周逸：……
#press
!call luo_act pressed
!sfx switch
!call dingfeng_off
!wait 3
> 机器不出声了。
> 什么也没有发生。
!wait 2.5
!call luo_act home
小满：没坏吧？
!wait 1.5
> 桌上那杯茶，水面上起了一个圈。
!wait 2
!set c4_post 1
!goto ch4_windback

@scene ch4_windback
!wind 1 0 0.4 2
!sfx wind_far
> 远处有声音过来，像很多人在跑。
罗总：我压了三天的。
!call luo_shot seat
罗总：……还有以前的。她每年漏掉的那些，我都收着。十九台机器，全满了。
周逸：全满了是多少？
!wait 1
罗总：您扶好。
!wind 1 0 3 3
!sfx wind_huge
!music wind_return
!call wind_returns
!wait 3
> 整面玻璃哗的一声，全开了。
> 阿云站在风的正中间。她的手，她的袖子，她的脸，一样一样地回来了，越来越白，越来越亮。
!call ayun_bright
!wait 2
小满：阿云！
!wait 1
> 她的脚离开了地面。
!call luo_act palm
!call luo_shot palm
周逸：阿云！信！你的信！
!wait 1.5
!call luo_shot her
> 她低下头来看他们，很有礼貌，像看两个在路上挡着道的人。
阿云：两位，是谁呀？
!wait 2.5
!call luo_act palm
!call luo_shot palm
小满：我是小满！杨小满！慢递铺的！
> 小满把左手举起来，手心朝着她。风太大，墨被吹花了。
!wait 1.5
!call luo_shot her
阿云：劳驾，让一让。
阿云：我赶时间。
!wait 2.5
!call ayun_rises
!leave ayun
!wait 3
> 月亮底下，一朵云从罗荃半岛升起来，往湖心去了。越去越大。
!wait 2
> 楼底下，所有的窗户都开了。有人的帽子飞了，有人在喊，有人在笑。一位客人打了一个很响的喷嚏。
> 有个穿灰衣服的人跑到院子当中，把手里的牌子往石桌上一拍，啪的一声。
灰衣人：列位——！话说这玉局峰上，有一朵云——！
!wait 2
罗总：开始了。
!wait 1
罗总：这一回，不止三个月。
!fade out 2
!set c4_done 1
!quest q4_hotel 完成
!save
!map pier gale

@scene npc_dapeng_4
!if c4_map a
大鹏：哥，坐嘛。
!end
#a
大鹏：那个赊账的，四十一串了。
大鹏：我昨天发誓我一定要看清楚他长什么样。我眼睛都没眨。
!wait 1
大鹏：我看清楚了。
大鹏：然后就忘了。

@scene npc_akun_4
!if song_name>=3 c
!if song_name>=2 b
阿坤：歌名叫《等风停》。现在好了，停了。
阿坤：唱起来像在打广告。
!end
#b
阿坤：没风，米线坨得都慢了。唱起来不押韵。
!end
#c
阿坤：阿木打电话来了，说歌名侵权，要抽我两块砖。

@scene npc_anai_4
!if c4_letter4 b
阿奶：小满在后院。你进去，莫讲"对不起"，她听了要打人。
!end
#b
> 阿奶在翻箱子，翻出一件很旧的绿衣服，对着光看有没有虫眼。
阿奶：看哪样。去干活。

@scene npc_sufen_4
素芬：没风，布不干。
!wait 0.8
素芬：天也不变。两天，一个蓝。
!wait 1
素芬：她人呢？那个站着喝茶的。
周逸：……您记得她？
素芬：我记得碗。

@scene npc_duansanye_4
!if c4_duan b
段三爷：跟主任说。
!end
#b
段三爷：主任说了，早去早回。

@scene npc_zhuren
> 鸬鹚看着湖面。
? 
* 汇报工作 -> a
* 陪它站一会儿 -> b
#a
周逸：主任，本周进展如下——
> 鸬鹚把头埋进翅膀里。
!end
#b
!wait 3
> 站了一会儿。
!wait 2
> 鸬鹚往旁边挪了半步，给他让出一点地方。
!stamp stamp_zhuren
!set zhuren_friend 1

@scene look_wuyin
> 菜单。无声薯片（已软化）。静音坚果（已去壳、去核、磨粉）。安静的汤。
> 备注：吃面请勿吸溜。

@scene look_manyi
> 满意度大屏：98.6%。
> 底下有一行很小的灰字：未填写问卷者计为满意。
（周逸）：……我们也这么算。
`;var af={};X(af,{default:()=>lx});var lx=String.raw`
@scene ch5_pier
!set ch 5
!tod moon 0
!wind 1 0 2.6 0
!music gale
!amb gale
!fade in 1.5
!title 第五章 签收|才村码头 夜
!cam focus @crowd 11.5 2.5
> 码头上全是人。阿坤抱着音箱，大鹏抱着柱子，素芬拿一匹布把三个小孩和一条狗捆在了一起。
!cam focus dapeng 8.5 0.8
大鹏(大笑)：哥！我炉子飞了！
周逸：什么？！
大鹏：炉子！飞！了！
!turn luyiming 0.35
!cam focus luyiming 9 1.2
陆一鸣：（他抱着一只布偶猫，头发全竖着）我带客人下来看看！他们说想看点没有评分的！
!wait 1
!turn luyiming n
> 湖中间，一朵云压得很低，白得发亮。云底下，水在往两边退。
!cam focus @sea_gate 20 3
!call sea_opens
!wait 4
> 退到最后，中间露出一条路。湿的，黑的，一直往下走，走到看不见的地方去。
!wait 2
> 没有人说话。连狗也没叫。
!wait 1.5
!sfx nav_ding
> 周逸口袋里的手机忽然响了。
> 导航："继续前行三百米，到达目的地。"
!wait 2.5
周逸：……
小满：你那个软件。
周逸：定位没漂。
!wait 1.5
!show anai @pier_in
!call anai_in
!move anai @pier_mid walk
!turn xiaoman anai
!turn zhouyi anai
> 人让开了一条道。阿奶走过来。
> 她穿着一件很旧的邮差绿制服，扣子扣到最上面一颗，左边挎着那只小木匣，右边胳膊底下夹着一个小马扎。
> 胸口的铝牌磨得发亮，还认得出三个字：董秀英。
小满：阿奶？！你回去！这么大的风！
阿奶：这封我自己送。
小满：你七十六了！
阿奶：我走了四十年山路。这条是平的。
!wait 1.5
!call tie_shoe
> 小满把嘴闭上了。她蹲下去，把阿奶的鞋带重新系了一遍，打了个死结。
!wait 1.5
!call headset
> 周逸从包里翻出那副降噪耳机，擦了擦，递过去。
周逸：阿奶，风大，戴这个。
!call headset_on
> 阿奶戴上了，眨了眨眼。
阿奶(惊讶)：哟。
阿奶：麻将桌上用得着。
!call headset_off
!wait 1
!save
!set c5_pier 1
!quest q5_walk 开始 沿着海底的路，往里走 @seabed#deep

@scene ch5_luo_edge
!cam focus @edge_c 9.5 1.6 nowait
!move zhouyi @edge_zy walk nowait
!move xiaoman @edge_xm walk nowait direct
!move anai @edge_anai walk nowait
> 路口的泥地上坐着一个人。新中式褂子，裤脚卷着，鞋整整齐齐地放在旁边。
!turn zhouyi luozong
!turn xiaoman luozong
罗总：我就到这儿了。
罗总：再往前，他不愿意见我。
!wait 1.5
周逸：您怎么知道？
罗总：……没问过。
!wait 1.5
!turn anai luozong
阿奶：（她耳朵上还戴着耳机，声音很大）他说哪样？
小满：他说不去！
阿奶：不去就帮我看着点！潮回来了喊一声！
!wait 1
> 罗总把腰坐直了。
罗总：……哎。
!cam release 1.2
!set c5_luo_edge 1

@scene ch5_walk1
!tod seabed 2
!music seabed
!amb under
!wind 0.5 0 0.5 2
!fade in 1.5
> 两边是水，水是站着的。月光从上面照进来，照得墙里头是绿的。
!call big_fish
> 一条很大的鱼在墙里慢慢地游，跟着他们走了一段，看清楚了是谁，又游开了。
!wait 3
!call touch_wall
小满：（她伸手，手指头进了墙里，拿出来，是湿的）我天。
!wait 1.5
!call hats_show
> 地上有东西。一顶草帽，一顶凉帽，一顶毡帽，一顶旅行社的小红帽，一顶不知道哪朝哪代的帽子。
> 几百顶，排着队，一直排到前头去。
周逸：……一千二百年的帽子。
小满：我小时候丢过一顶。黄的，有只鸭子。
!wait 1
> 她一边走一边低着头找。
!wait 2
!call duck_hat
小满：周逸！鸭子！
!set c5_walk1 1

@scene ch5_walk_phones
!call phones_look 0
> 再往下走，泥里插着一样亮晶晶的东西。一部手机，屏幕居然还亮着，全是水草。
> 又一部。又一部。
小满：全是拍照掉下来的。
> 周逸蹲下来看。屏幕上一条没发出去的：你看，我到洱海了，这里真
!wait 1.5
小满：真什么？
周逸：没打完，就掉下来了。
!wait 1.5
!call phones_look 1
> 旁边一部老式的，按键的，屏幕上是一条短信：到了没？
!wait 1.5
!sfx phone_buzz
!call phones_wave
> 屏幕一部接一部地亮起来，亮了一地。到了没。到哪了。还有多久。快点。
小满：不是没信号吗？
周逸：……攒的。
!battle hai_1
!call phones_dim
> 屏幕一部一部地暗下去。最后只剩那部老式的，还亮着：到了没？
!call phones_reply
> 周逸蹲下来，按了两个键，回了一条：到了。
!wait 1
!call phones_leave
> 信号格是空的。小马扎、木匣子、三个人的影子，在水墙上慢慢地往前走。
!set c5_walk_phones 1

@scene ch5_walk2
> 走到半路，阿奶停下来，把小马扎打开，坐下歇脚。
!call anai_rest
> 周逸和小满站在旁边等。
!wait 2
周逸：阿奶。要是她还是不签呢？
阿奶：那就明年再来。
周逸：您送了四十年了。您不急啊？
!wait 1.5
阿奶：急啊。
!wait 1
阿奶：我急得很。
!wait 2
周逸：……那怎么办？
> 阿奶拍了拍屁股底下的小马扎。
阿奶：带个这个。
!wait 2
> 坐够了，她站起来，把马扎夹回胳膊底下。
!call anai_up
阿奶：走。
!set c5_walk2 1

@scene ch5_stone
!cam focus @stone 10.5 3
> 路走到底，有一小块平地。
> 石骡子卧在那里。比想的要小。身上长着苔，两只耳朵，一只朝前，一只朝上。
!wait 2.5
!call stone_gather
> 小满把手放上去。
小满：温的。
!wait 2
!call look_up
> 他们抬起头。很高很高的地方，一个圆的口子，口子上全是云。云在抖。
> 上面有声音下来，很细，一直在说同一句话。
!wait 1.5
阿云(闭眼)：快了，快了。
阿云(闭眼)：再使点劲。
!wait 2
周逸：阿云！你看下面！
小满：你吹开了！吹开了！你低头！
!wait 2
阿云(闭眼)：再使点劲。再使点劲就看见了。
!wait 2
!call look_down
> 阿奶摘下耳机。
阿奶：她听不见。
周逸：她眼睛闭着的。
!wait 2
周逸：……使劲的时候，都闭着眼睛。
!wait 2
!sfx paper_huge
!call boss_descend
> 云里垂下来一个人，纸的，有山那么高，两只手撑着两边的水。她的指头全都裂了。
小满：上去帮她！
周逸：帮什么？
小满：帮她使劲啊！
!wait 1
> 阿奶找了块干净的地方，把小马扎打开，坐下了。
阿奶：你们打。我歇会儿。
!cam release 1
!set c5_stone 1
!battle boss_jin
!goto ch5_sit

@scene ch5_sit
!tod seabed 0
!music none
!wind 0 0 0 2
!hush on
!fade out 0.6
!call sit_place
!fade in 1.2
!wait 1.5
> 三个人都坐着。周逸，小满，阿奶。谁也没有看上面。
!wait 3
> 很久。
!call fish_look
!wait 1.5
> 有脚步声，很轻。
!show ayun @stone_side
!call ayun_lands
!wait 2
> 阿云站在他们旁边，两只手还举着。她看看左边的水，又看看右边的水。
阿云：我就下来看看。看完就上去的。
周逸：嗯。
!wait 2
阿云：你们不使劲么？
小满：歇会儿。
!wait 2
阿云：海要合上的。
周逸：合上再说。
!wait 2.5
!call ayun_eyes_stool
> 她站着。她看了一眼阿奶的小马扎。
!wait 2
!call stool_over
> 阿奶站起来，把小马扎往她那边挪了挪，拍了两下。
!wait 3
阿云：……坐下就不想起来了。
阿奶：坐嘛。
!wait 3.5
!call ayun_sits
!sfx sit_soft
> 阿云坐下了。
!wait 2.5
!call hands_down
> 她低头看自己的膝盖，看了半天，把手放上去。左手，右手。
!wait 2
!wait 1.2
阿云：手放这里就好了么？
周逸：放哪儿都行。
!wait 3
!call water_still
> 水没有合上。
!wait 2
阿奶：董秀英，有信慢递。你的信。
!call letter_give
> 她把木匣打开，两只手捧着，递过去。
阿奶：收件要本人签收。
!wait 1.5
> 阿云看了看信，又抬头看看阿奶。
阿云：我……现在有空的。
!wait 1.5
阿奶：嗯。在场。
!wait 1.5
!set c5_sit 1
!goto ch5_letter

@scene ch5_letter
!music letter_theme
!letter shiluozi
!call letter_hold
!wait 3.5
> 阿云没有动。
!wait 3
阿云：是他写的。
!wait 1
阿云(微笑)："怪沉的。"
!wait 2
阿云：他就是这样讲话的。
!wait 3
> 她又看了一遍。她的手指停在最后一行上。
阿云(惊讶)：每一场？
!wait 2.5
!call ear_drip
> 石骡子卧在那里。一滴水从它耳朵尖上掉下来。
!wait 2
阿云(脸红)：正月里那场呢？那场我哭得很难看。
!wait 1.5
!call ear_drip 2
> 又一滴。
!wait 1.5
!call look_at sit 1.8
阿云：……有一年秋天，我就打了个瞌睡，漏了半个时辰，就一点点，毛毛的。
!wait 2
!call ear_drip 3
> 又一滴。
!wait 2.5
阿云(难过)：我当是漏掉了。
!wait 3
阿云(难过)：我每回都赶紧收回去。
!wait 3.5
!call ayun_cry
> 她笑了，又哭了，拿袖子擦，袖子也是水。
!wait 3
!call ayun_scold
阿云(生气)：（她转过去，对着石头，很生气）你怎么不早讲！
!wait 2
!call anai_told
阿奶：讲了。
阿奶：你忙。
!wait 4
!call xiaoman_bury
> 小满把脸埋进膝盖里。
!wait 2
!call zhouyi_pen
> 周逸从包里拿出回执和笔。笔递过去，手有点抖。
周逸：写……就写两个字。
!wait 1
!receipt shiluozi
!sfx stamp
!add delivered 1
!wait 3
!set c5_letter 1
!goto ch5_rain

@scene ch5_rain
> 阿云把信折好，放进怀里，按了按。
!call ayun_to_stone
> 她把小马扎搬到石骡子旁边，背靠着它坐下，把腿伸直了。
!wait 2.5
阿云：周逸。
!if call_yi y
> 她头一回叫对了。
#y
周逸：嗯。
阿云：今天，海底看得清么？
!wait 2.5
!call look_at wide 3
> 他看了看。沙子，水草，几百顶帽子，一头卧着的石骡子，两只耳朵。
!call look_at all 2
周逸：看得清。
阿云(微笑)：嗯。
!wait 2.5
!call look_at two 2
阿云：小满。
小满：（她鼻子堵着）干吗？
!call look_at her 1.6
阿云(微笑)：你好，我叫阿云。
!wait 2.5
!call look_at two 1.6
小满(哭)：……我叫杨小满！我记得！我这回真的记得！
!wait 2.5
!call look_at all 2.2
阿云：烦你们同大鹏讲，乳扇，四十一串，记在我账上。
周逸：你有账吗？
阿云：没有。
!wait 1.5
阿云：还有，下雨的时候，衣服莫收得那样快。
!wait 2.5
!music none 5
!call look_at face 3
> 她把伞从肩上拿下来，看了看，摸了摸伞骨。
周逸：……不打就下了。
阿云：嗯。
!wait 1
阿云：下罢。
!wait 2.5
!call umbrella_close
> 她把伞收了。
!wait 3
!call first_drop
> 第一滴落在周逸的手背上。
!weather rain 0.12 5
!amb under drizzle
!call palms
!wait 3
!call ayun_elbow
> 阿云往后靠了靠，靠不舒服，拿胳膊肘顶了一下石头。
阿云：你往里头挪一挪。
!call stone_nudge
!wait 1.5
!call ayun_rain
!music reunion
!weather rain 0.5 14
!wait 12
!call rain_wide
> 雨落下来，一根一根的，都是直的。
!wait 4
!call rain_close
> 小马扎空了，上面放着一把伞。
!wait 5
!sfx water_far
!hush off
罗总的声音：（很远，喊得破了音）喂——！潮——回——来——了——！
!wait 1
!call rain_wide
小满(惊讶)：啊。
周逸(惊讶)：啊。
!wait 0.6
阿奶：看哪样！跑啊，憨包！
!sfx run
!call sea_closes
> 段三爷的船从水墙上头冲下来，船头站着一只鸬鹚，红布条飞得笔直。
!if cormorant_ok co
段三爷：上来！主任说下不为例！
!goto up
#co
段三爷：上来！主任批准了！它又点头了！
#up
!fade out 2
!set c5_rain 1
!save
!map pier rain

@scene ch5_shore
!tod dawn 0
!wind 0 0 0.05 0
!weather rain 0.6 0
!music reunion_soft
!amb rain
!sat 1.15 0
!fade in 3
> 天快亮了。雨很细，很密，落在湖上，一点声音都没有。
> 风停了。
!wait 2.2
> 码头上的人都站着，都没有躲。对面村子里，有人家晾着的床单，也没有人出来收。
!wait 1.9
!call shore_one sufen
> 素芬扯了一块白布，跟柜子里那些一样大，两只手举着，举在雨里。
素芬：今天的。
!wait 1.9
> 大鹏站在他炉子原来的地方，忽然一拍大腿。
!call shore_one dapeng
大鹏(惊讶)：我想起来了！！
大鹏(大笑)：是她！那个白衣服的！打伞的！四十一串！！
!wait 1
大鹏：阿云！
!wait 1.5
!call shore_two
> 周逸转过头，看小满。小满也正在看他。
周逸：她左边眉毛里，有颗痣。
小满：对。小小的。
!wait 1.5
小满：眼睛有点往下弯。笑的时候先看你一眼。
周逸：说话之前会停一下。
!wait 1.5
> 两个人都不说话了。
!wait 1.5
!call shore_palm
> 小满低头看自己的左手。手心里的字早被雨冲干净了。
!wait 2.2
!call shore_end
!stamp stamp_yun
!set c5_shore 1
!quest q5_luo 开始 罗总一个人坐在滩上。去看看他 @pier#luozong

@scene ch5_luo
!call luo_by
> 滩上，罗总坐在那儿，鞋还在旁边。一把很好的伞放在他膝盖上，没有打开。
!wait 1.5
罗总：她笑了没有？
周逸：笑了。
!wait 1.9
!call luo_turn
罗总(惊讶)：笑起来，什么样？
!wait 1.1
周逸：先看你一眼。
!wait 2.2
> 罗总点了点头。雨从他头发上流下来，他也没有擦。
罗总(疲惫)：……她坐下了没有？
周逸：坐下了。自己坐的。
!wait 1.9
罗总(难过)：……椅子我备错了。
周逸：什么？
罗总：矮的。她要的是个矮的。
!wait 2.2
? 
* 把伞给他撑开 -> open
* 陪他坐一会儿 -> sit
#open
> 周逸去拿那把伞。罗总按住了他的手。
罗总：不用。
!goto r
#sit
> 他们坐了一会儿。
周逸：您不打伞？
罗总：不打。
#r
!wait 1.1
罗总：一千二百年。我是头一回淋她的雨。
!wait 1.5
!call luo_drink
> 他伸出手，接了一点，看了看，喝了。
!wait 1.1
罗总：没有味道。
!wait 1.5
!call luo_alone
罗总：您先回去吧。我慢慢来。
!fade out 2.5
!set c5_luo 1
!quest q5_luo 完成
!map shop after_rain

@scene ch5_tea
!set ch 6
!tod dawn 0
!wind 0.3 0 0.2 0
!weather none 0 0
!music shop
!amb morning
!fade in 2
!title 终章 三道茶|慢递铺 清早
!call ep_shot door
> 早上。慢递铺门口，周二横在门槛上。
> 周逸蹲下来，挠了挠它的下巴，等着。
!anim zhouyi sitGround loop
!wait 1.9
> 周二翻了个身，把门让开了。他又挠了两下，才进去。
!anim zhouyi idle
!call cat_yield
!cam release 1
!move zhouyi @counter_l walk
!call ep_shot counter
周逸：阿奶，早。
周逸：门口的冬樱花让雨打掉一半，地上粉的。隔壁豆浆今天糊了，他在骂他儿子。
!wait 1.1
!call ep_env counter
> 阿奶看着他。她拉开抽屉，拿出那封信，搁在柜台上。
!wait 1.1
周逸：……不考了？
阿奶：考完了。
!wait 1
阿奶：先喝茶。
!fade out 0.8
!show zhouyi @table
!show xiaoman @table2
!show anai @table3
!anim zhouyi sit loop
!anim xiaoman sit loop
!anim anai sit loop
!call ep_env off
!call ep_tea
!call ep_shot cut
!call ep_shot tea 6
!fade in 0.8
> 蜂蜜，姜片，几粒花椒，一点桂皮。茶冲下去，满院子都是那个味道。
!call ep_shot all
小满：三道茶。这个没什么好说的，你自己喝。
!call ep_shot zy
!call ep_sip zhouyi
!wait 0.3
周逸：甜。麻。
!wait 1.1
周逸：……等一下，苦的在后面。头一天那个。还有核桃。都在里头。
!call ep_shot all
!call ep_sips
> 小满和阿奶都没有接话。各喝各的。
!wait 2.4
!call ep_shot zy 3
周逸：她还没喝过这个。
!wait 1.1
周逸：底下不知道有没有吃的。
!wait 1.5
!call ep_shot anai
!call ep_pour
!sfx pour
> 阿奶看了他一眼，伸手，给他添满了。
阿奶：四样，齐了。
!wait 1.5
!call ep_env table
!call ep_shot letter
!call ep_env held
> 周逸把信拿起来。十个戳，一个叠一个。
周逸：这十回，都是怎么退的？
!call ep_shot anai
阿奶：写信问，没人回。打电话，说你在忙。
!call ep_shot letter
> 她用手指点着最上头那个戳。
阿奶：今年三月这个，我自己去的。
!wait 1.1
!call ep_shot all
周逸：……穿着棉袄。
阿奶：大理冷嘛，哪晓得你们那里三月就穿短袖。
阿奶：你们门口写着，来了就是深圳人。我来了，他们叫我登记。
!call ep_shot xm
!call ep_face xiaoman laugh
小满(大笑)：阿奶！
!call ep_face xiaoman normal
!wait 1
!call ep_mem
!hush on
阿奶：前台那个小姑娘说你在开会。我问几时开得完，她就笑。
!call ep_pass
阿奶：我坐了一下午。你下来拿了三回咖啡，从我跟前过。
!wait 1.5
周逸：您怎么不叫我？
!call ep_called
阿奶：叫了。
!wait 1.5
阿奶：我说，周逸，有你的信。
!call ep_shoudao
阿奶：你说，收到。
!call ep_past
!wait 1
阿奶：头都没抬。
!wait 1.5
!call ep_back
!wait 1
> 周逸把信放在桌上，两只手压着。
!wait 1.9
!hush off
!call ep_shot all
小满：拆吧。
!set c5_tea 1
!goto ch5_zhouyi

@scene ch5_zhouyi
!music none
!call ep_env table
!call ep_shot zy 3
!wait 1
!letter zhouyi
!wait 4
!hush on
> 院子里有鸟叫。一只，后来是两只。
!wait 3
!call ep_env held
!call ep_shot stain 1.6
> 周逸翻到信封正面。右下角那块油渍，圆的，透亮。
!wait 2
!call ep_shot zy 2.2
周逸：吃了两个。
小满：什么？
周逸：粑粑。他一边吃一边写的。
!wait 3
小满：甜的咸的？
!wait 1.5
周逸：没写。
!wait 3
> 他笑了一下，又低头看那几行字。看着看着，把信举高了，挡住了脸。
!call ep_sheet 1
!call ep_tremble
!wait 1.5
> 阿奶起身，端着茶壶进屋去了。小满跟着站起来，走到一半，又回来，把周二抱过来，放在他膝盖上，走了。
!call ep_sheet 0
!call ep_leave
!hide anai
!hide xiaoman
!call ep_shot alone
!wait 4
> 茶凉了。
周逸：阿奶。
!wait 1
周逸：有笔吗？
!wait 1.5
!receipt zhouyi
!wait 3
!sfx stamp
!add delivered 1
!music main_soft
!wait 2
!hush off
!call ep_wash
> 他把笔帽盖好，站起来，把三只茶碗洗了。
!wait 2.2
!call ep_xm
周逸：我出去一趟。
小满：去哪儿？
周逸：坐一会儿。
!stamp stamp_anai
!call ep_clear
!fade out 1.2
!leave xiaoman
!set c5_zhouyi 1
!quest q5_sit 开始 去才村码头，坐一会儿 @pier#gate_out
!save

@scene ch5_sitting
!weather none 0 0
!tod noon 0
!wind 0.3 0 0.2 0
!amb lake
!move zhouyi -3 -17.6 tp
!turn zhouyi n
!wait 0.3
!fade in 1.2
!quest q5_sit 完成
!move zhouyi @bench walk
!anim zhouyi sit loop
!wait 1
!call sit_afternoon
!wait 1.8
> 他想起今天下午有个会。想了一下，忘了是什么会。
!wait 2
> 太阳从左边走到右边。
!wait 4
> 吃了两个粑粑。一个甜的，一个咸的。
!tod golden 6
!wait 1.8
!anim zhouyi phone
!ticket 退票　已提交（退款 37 元）
!goto ch5_week

@scene ch5_week
!music theme_walk 2
!call week_montage
> 礼拜五。帮卖菜的嬢嬢搬菜。钱盒子还是放在左边。
!wait 1.5
> 礼拜六。段三爷说，石骡子挪地方了，往里头挪了一尺多。
> "主任可以作证。"
!wait 2.5
> 礼拜天。上午学扎染，袖子全蓝了。下午陆一鸣在院子里睡着了，没有记录。
!wait 1.5
> 礼拜一。
!wait 1.5
> 礼拜一过得挺好的。
!wait 2.5
!if guest_sneeze sn
!goto t2
#sn
> 静音楼收到一条新评价，五颗星，就一个字：响。
!wait 1.5
#t2
> 礼拜二，睡过了头。
!wait 1.5
> 礼拜三，下了一场小雨。古城里没有人收衣服。
!sfx fry
!amb feast
!sfx crowd_laugh
!wait 1
!cut
!set c5_week 1
!goto ch5_feast

@scene ch5_feast
!music feast
!map shop feast
!tod night 0
!amb feast
!call fe_place
!fade in 0.5
> 走的前一天晚上。慢递铺的小院摆了两张桌子拼起来，还是不够坐。
!call fe_shot sufen
!wait 0.7
!call fe_shot boss 3
> 素芬端菜，阿奶骂人，段三爷剥蒜，主任站在椅背上，面前单独一只碗。
!call fe_shot dapeng
大鹏：让一让让一让！乳扇！新炉子烤的！
小满：陆老师，你别躺着了，搬凳子！
!call fe_shot lu
!call fe_lu
陆一鸣：来了来了。
> 他真的来了，跑着的，鞋都没穿好。
!wait 0.6
!call fe_shot akun
阿坤：我唱一个？
!call fe_shot anai
阿奶：吃完再唱，你一唱他们就不夹菜了。
!wait 0.6
!call fe_shot dish cut
!wait 0.4
!call fe_shot dish2
> 酸辣鱼，生皮，凉鸡，炒饵块。
!wait 1.9
!call fe_shot dish3
> 一大盆见手青，炒了二十五分钟。
!call fe_shot zy
周逸：这个，里头放了薄荷。这个是腌过的木瓜，不是醋。这个……这个是什么？
!call fe_shot sufen
素芬：树花。长在树上的，软的。
!call fe_shot zy
!anim zhouyi eat
> 他夹了三次。
!wait 0.7
!if market_opt mk
!goto lz
#mk
!call fe_shot nm
> 卖菜的嬢嬢也来了，坐在阿奶旁边，一晚上没停过嘴，香菜剩了一大把，谁也不许动，说是留给"那个挪摊子的"。
#lz
!show luozong @feast_door
!call fe_door
!call fe_shot door
> 门口有人敲了敲门框。罗总站在外头，提着一箱东西，鞋底擦得很干净。
罗总：我路过。
!wait 0.9
!call fe_xm
!call fe_shot box
> 小满放下筷子，走过去，低头看了看那个箱子。
小满：什么？
罗总：小板凳。矮的。
!wait 0.9
!call fe_back
!wait 0.4
!call fe_shot anai 1.8
> 小满回头看阿奶。阿奶夹了一块鱼，挑刺，头也没抬。
阿奶：人够高的，挡着灯了。进来坐。
!wait 0.9
!call fe_shot wide 2
!call fe_luo
!call fe_shot luo
> 罗总坐下了，坐在最边上，膝盖顶着下巴。段三爷看看他，看看主任。
段三爷：主任说，你把蒜剥了。
罗总：……哎。
!wait 0.9
!call fe_shot wide
> 吃到一半，下起了毛毛雨。谁也没有搬桌子。
!weather rain 0.15 3
!wait 0.7
!call fe_shot bowl
!call fe_bowl
> 桌子当中空着一个位子，放着碗筷，一直没有人问是给谁的。雨落进那只碗里，叮，叮，叮。
!wait 1.9
!call fe_shot bowl 1.6
!call fe_put
大鹏：（他往那只碗里放了一串乳扇）四十二。
!wait 1.2
!call fe_pair
!call fe_shot pair
小满：周一。
周逸：嗯。
小满：明天礼拜四。
周逸：嗯。
小满：你叫周逸。
!wait 0.7
周逸：我知道。
小满：我就是跟你说一声。
!wait 0.9
!call fe_shot akun
阿坤：吃完了没有？我唱了啊！
!sfx guitar_start
!call fe_shot wide 5
> 这一回，没有人点歌。
!wait 1
!cut
!weather none 0 0
!music oldtown_soft 2.5
!amb morning
!set c5_feast 1
!save
!map oldtown leave

@scene ch5_leave
!tod dawn 0
!wind 0.6 0 0.4 0
!music oldtown_soft
!show dapeng @nanmen1
!show akun @nanmen2
!show anai @nanmen3
!show xiaoman @trike
!call lv_place
!fade in 0.5
> 南门。风火轮停在路边，"轮"字的漆补上了，补得有点歪。
!call lv_shot all 1.6
!wait 0.8
!call lv_shot dp
!call lv_give dapeng
大鹏：哥，这个你带着，真空的，乳扇。
周逸：多少钱？
大鹏：有人付过了。
!wait 0.7
大鹏：昨天下雨，我收摊，碗里接了半碗水，底下沉着这么大一个贝壳。里头有颗珠子。
大鹏：我也不晓得值几串。就当清了。
!wait 1
!call lv_shot akun
!if song_name>=3 s3
!if song_name>=2 s2
阿坤：《等风停》。你回去听，记得把耳机摘了，外放。
!goto a
#s2
阿坤：《米线坨了》。昨天有人点了。三十一首，我没收他钱。
!goto a
#s3
阿坤：《瓷砖七折》。阿木说下个月过来，把那一下空拍，当面还我。
#a
!wait 0.7
!call lv_shot anai
!call lv_bag
> 周逸把那只邮差绿的挎包摘下来，擦了擦，还给阿奶。
阿奶：背着。
周逸：我那边不送信。
阿奶：哪个晓得呢。
!call lv_stool
> 她又从胳膊底下抽出一个小马扎，新的，塞进他怀里。
阿奶：这个也带着。
!wait 1
周逸：阿奶。
阿奶：莫讲。走。
!call lv_go
> 她转身就走，走得很快，一次都没有回头。走到巷口，拿袖子擦了一下脸。
!call lv_gone
!hide anai
!music ride_soft 2.5
!cut
!goto ch5_ride

@scene ch5_ride
!map erhai_road leave
!tod dawn 0
!wind 0.6 0 0.4 0
!music ride_soft
!fade in 0.5
!call leave_roll
> 风火轮沿着洱海走。车没有烫，小满还是停了一下。
!wait 1
> 水鸟排成一条线。
!if xm_wait duck
!goto sm
#duck
!call leave_ducks
> 路边田埂上，七只鸭子也排成一条线。最后那只外八，落在后头，不着急。
小满：八只了。
周逸：哪儿有八只？
> 外八的那只后面，还跟着一只很小的。
!wait 0.8
#sm
!wait 0.7
!call leave_close 1
小满：你那个评审，要是吵不赢，你打电话给我。我跟他们吵。
周逸：你很贵吗？
小满：贵得很。
!wait 1
!sfx paper
> 她从口袋里摸出手机，翻出那张合影。
小满：你说奇怪不奇怪。昨天我又看了一眼。
!call photo fixed
> 左边周逸，眼睛半闭。右边小满，笑得只剩牙。
> 中间，一把油纸伞，伞底下的人很认真地看着镜头，嘴张着，正说到"茄"字。
!wait 1.8
周逸：没糊。
小满：没糊。
!wait 1.5
!call photo_off
!call leave_close 2
周逸：第三页最后一行，是什么？
小满：你还记着呢。
!wait 1
> 她把车重新发动了，看着前头，声音混在电机里。
小满："万一你是个好人怎么办。"
!wait 1.8
!call leave_wide
小满：烦死了。坐稳！
!call leave_go
!amb city
!music shenzhen 2.5
!cut
!set c5_leave 1
!goto ch5_shenzhen

@scene ch5_shenzhen
!map office day
!tod noon 0
!music shenzhen
!amb city
!call crossroad_open
!fade in 0.5
!ticket 礼拜四 11:20　大理 → 深圳（没有订返程）
!where 深圳　科苑路口　礼拜五 上午
> 深南大道，科苑路口。周逸从地铁口多走了八百米，站在路边。
> 红灯。七十八。
> 等灯的骑手，黄的蓝的绿的，停了一排。有人在啃包子。
!wait 1.5
!sfx voice_play
!call crossroad_voice
> 他点开一条语音。妈妈的，六十秒，录满了。
妈妈：吃饭了吗？我也没什么事啊，我就是跟你讲，楼下那个谁，她家的狗生了，四只，三只黑的一只花的，我说你要不要，她说……
!wait 2
> 他从头听到了尾。
!call crossroad_wide
!wait 0.6
> 三，二，一。绿灯。
!sfx green
!call crossroad_green
> 哗的一下，都走了。
!wait 1.5
> 周逸：还没吃。妈，那只花的给谁了？
!cut
!call crossroad_close
!goto ch5_back

@scene ch5_back
!tod office 0
!amb office_hum
!call back_place
!fade in 0.4
> 十九楼。工位还是那个工位。显示器边上那层便利贴，最底下一张卷了边。
> 周逸把别的都揭了，把那一张压平，留着。
!wait 1.1
!call back_lin
小林(惊讶)：逸哥！你黑了！
周逸：嗯。
小林：你袖子怎么是蓝的？
周逸：洗不掉。
!wait 0.5
!call back_sleeve
周逸：好看吧。
!wait 0.8
!move zhouyi @window walk
!call back_window
> 周逸走到落地窗跟前，往下看。街角那块空地，四个桩印子。从这里看，连得起来一个方框。
!wait 1.2
!set c5_win 1
!call back_free
!quest q5_wipe 开始 白板还在那边 @office#wipe

@scene ch5_wipe
!quest q5_wipe 完成
!call wipe_board
!call wipe_after
> 他回到白板那儿。第三条，"等红绿灯时长（低优，暂缓）"。他从抽屉里翻出一瓶酒精，倒在纸巾上，把"低优，暂缓"擦掉了。手上凉了好一阵。
!wait 0.8
!cut
!goto ch5_review

@scene ch5_review
!call review_on
!fade in 0.3
> 一月。第四次评审。
!call rv_shot map
> 投影上是一张油纸的照片，四十一个路口，画着甘蔗、交警、水坑。
!wait 0.4
!call rv_shot k
老K：周一，第四版了。我一直想问，这根到底是什么？
!call rv_shot cane
周逸：甘蔗。
!call rv_shot k
老K：……需求文档里为什么有甘蔗？
!call rv_shot me
周逸：他收摊就是十点整。
!wait 0.6
周逸：路径规划，把等灯时间算进去。站点申诉过，我回了"收到"，没看。
周逸：代码改一行。平均送达，加五十八秒。
!call rv_k surprised
!call rv_shot k
老K：加？
周逸：加。
!call rv_k angry
老K：我们三期叫"再快一分钟"！
!call rv_shot me
周逸：嗯，这一分钟不是我们的。
!wait 1.5
!call rv_shot all
老K：超时率呢？集团问起来呢？
周逸：涨两个点。集团我去讲。
!call rv_k deadpan
!call rv_shot k
老K：……你去趟大理，回来搞我是吧。
!wait 1.1
!call rv_shot slow
周逸：老K，你点的那单酸菜鱼，大前年九月，台风那天。后来没送到。
老K：……什么酸菜鱼？
周逸：我给你讲讲。
!cut
!call review_off
!call rv_shot desk
!fade in 0.3
!call rv_shot desk2
> 晚上七点零五分。
!anim zhouyi typing
> 提交说明：路径规划计入等灯时长。还大鹏 58 秒。
!sfx enter_key
!wait 0.4
!sfx phone_buzz
> 站点反馈：高新南四道早高峰出车口也要等，能加吗
> 周逸点开了附件，把三张照片都看完了。
> 周逸：收到。是学府路往南第二个口吧？我明早八点过去站一会儿，看看是几秒。
!sfx order_done
> 【P0】异常工单　订单 #0000001
> 状态：已签收。关单人：粤海二站　杨小满
> 备注：处理人态度尚可。
> 过了一分钟，底下又多出一行：灯还给他留着。
!wait 1.2
!call back_plant
> 小林端着水壶，正在浇那盆绿萝。
!call back_ask
周逸：小林，那个是塑料的。
!call back_know
小林：我知道啊。
!call back_ask
周逸：……你知道？
!call back_know
小林：第一天就知道了。旁边那盆是真的，我浇完手里还剩点水。
!call rv_lin
!call rv_shot lin
小林：我看你每次都看着我，欲言又止的。我还以为你喜欢看人浇花。
!wait 1
小林：逸哥，你上次看见太阳是什么时候？
!wait 0.8
周逸：今天早上，七点十二。科苑路那边，从两栋楼中间出来的，有点扁。
!wait 1.1
周逸：你周报写完没有？
小林：没。
周逸：明天写。走。
小林：去哪儿？
!call rv_stool
> 周逸从桌子底下抽出一个小马扎。
周逸：楼下。走过去二十分钟。
!music reunion_soft 3
!amb waves
!cut
!call bay_walk
!fade in 0.6
> 深圳湾。海是黑的，有一点亮，一直在动。风是咸的。
!wait 2.2
!call bay_close
小林：……真的能走到啊。
周逸：嗯。
!wait 1.5
小林：逸哥，就一个马扎。
周逸：你坐。我站惯了。
!wait 1.5
周逸：……不对。我们轮流坐。
!wait 1.6
!call bay_far
!wait 5
!fade out 3
!set c5_done 1
!save
!call credits
!goto ch5_postcard

@scene ch5_postcard
!map office rain
!tod overcast 0
!amb rain_city
!weather rain 0.5 0
!music none
!fade in 2
> 又过了些日子。南山下雨。
!sfx phone_desk
> 前台：逸哥，楼下有你的信，湿的，你要不要……
!wait 0.6
> 话没有说完。椅子还在转，人已经下去了。
!wait 1.5
!call postcard_front
!letter postcard
!call lobby_in
!wait 2.2
> 周逸拿着明信片，在大堂站着。外面的人都在跑，都打着伞。
!wait 1.5
!call lobby_out
!move zhouyi @door_out walk direct
> 他出去站了一站。
!call rain_stand
!wait 0.6
!stamp stamp_yu
!music shop_night 2.5
!amb crickets
!cut
!goto ch5_you

@scene ch5_you
!tod dusk 0
!music shop_night
!amb crickets
!map shop future
!call ep_you in
!fade in 0.6
> 慢递铺。灯亮着。阿奶在柜台后面，摆开一张信纸，一支笔。
!wait 1.5
!call ep_you look
> 她抬起头，看着屏幕外面的你。
阿奶：来了？
!wait 1.5
阿奶：写一封。给一年以后的你。
阿奶：没什么要紧事也可以写。
!wait 1
!minigame futureletter
!wait 1.5
!call ep_you done
> 阿奶把信收进抽屉，擦了擦手。
阿奶：一年。一天都不提前。
!wait 1.5
阿奶：到时候，人要来啊。
!wait 2
!cam pull 2 6
!fade out 1.5
!set c5_you 1
!save
!call to_title

@scene npc_dapeng_5
大鹏：新炉子。旧的那个，有人说在下关看见过，还在滚。

@scene npc_duansanye_5
段三爷：石骡子真的挪了。我量过。
周逸：您下水量的？
段三爷：主任量的。

@scene npc_luozong_5
> 罗总在静音楼门口拆牌子。
罗总：改名了。
周逸：叫什么？
罗总：还没想好。先开着窗。
!wait 1
罗总：椅子我都换成矮的了。

@scene npc_luyiming_5
陆一鸣：我爸要来。下周。
周逸：什么事？
陆一鸣(得意)：没什么事。

@scene npc_sufen_5
素芬：那天那块，染出来了。
> 她抖开。很浅的灰蓝，上头有一点一点的白，雨点那么大。
素芬：不卖。

@scene npc_xiaoman_5
小满：你还不走啊？
周逸：不急。
小满：哦。
!wait 1
小满：那今天还能干活。

@scene npc_anai_5
阿奶：那只匣子空了。
周逸：那您以后擦什么？
阿奶：……擦桌子。

@scene npc_akun_5
阿坤：点歌四首，新的那首不要钱。
阿坤：就是唱到一半会停一下，莫急着鼓掌。
`;var of={};X(of,{default:()=>cx});var cx=String.raw`
// ============ 支线 ============
@scene side_yuyi
// 古城，卖雨衣的老板。三段：第一章起可接；第三章后；雨后
!if side_yuyi_b sold
!if c5_shore rain
!if side_yuyi_a mid
> 一个摊子，挂满雨衣，五颜六色。老板坐在底下，晒得黢黑。
雨衣老板：雨衣看一下，防水的。
周逸：今天没有雨。
雨衣老板：我晓得。我卖了六年，天天都说没有雨。
周逸：那为什么还卖？
雨衣老板：进多了。
!wait 0.8
周逸：（条件反射）可以清库存，打折，或者换品类，卖帽子。
雨衣老板：帽子？这个地方，风这么大。
周逸：所以会丢，会复购。
!wait 1
> 老板上下看了看他。
雨衣老板：你这个人，好坏。
!if party:阿云 ay
!goto fin
#ay
> 阿云摸了摸一件黄的雨衣。
阿云：对不住。我一直收得很紧。
雨衣老板：啥？
#fin
!set side_yuyi_a 1
!quest s_yuyi 开始 卖雨衣的老板，六年没等到一场像样的雨
!end
#mid
雨衣老板：没下。
周逸：嗯。
雨衣老板：你也不用天天来看，下了你会知道的。
!end
#rain
> 摊子空了。老板自己站在雨里，光着头，一件都没给自己留。
雨衣老板：卖完了！全卖完了！
周逸：恭喜。那你怎么不穿？
雨衣老板：忘了！
!wait 1
> 他从兜里摸出一张湿透的钞票，不知道该往哪儿晾，就举着。
!money 60
!set side_yuyi_b 1
!quest s_yuyi 完成
!end
#sold
雨衣老板：卖完了！
周逸：那今天还出摊？
雨衣老板：六年了，坐惯了。

@scene side_kite
// 小孩寄信给风筝。古城接 → 苍山取 → 古城还
!if side_kite_c done
!if side_kite_b give
!if side_kite_a wait
小孩：叔叔，你们是送信的吗？
周逸：……哥哥。
小孩：叔叔，我要寄这个。
> 一张作业纸，折了八折。收件人：燕子风筝。地址：天上。
小孩：它上礼拜飞走的。线断了。我想问它冷不冷。
周逸：这个地址……
? 
* 收下 -> take
* 告诉他风筝不识字 -> tell
#tell
小孩：我画了画的。
> 他把纸打开。画着一碗米线。
周逸：……收下了。
#take
!if party:阿云 ay
!if party:小满 xm
周逸：八毛。
> 小孩掏出一颗奶糖。周逸看了看，收了。
!goto fin
#xm
小满：八毛。
> 小孩掏出一颗奶糖。小满看了看，收了。
!goto fin
#ay
> 阿云蹲下来，看了看那张画。
阿云：燕子的，蓝肚子，尾巴缺一个角？
小孩(惊讶)：对！
阿云：我见过。在山上，半腰那棵歪脖子松树上，挂着。
阿云：是我不当心。
#fin
!set side_kite_a 1
!quest s_kite 开始 小孩的风筝挂在苍山半腰的歪脖子松树上 @cangshan
!end
#wait
小孩：它回信了吗？
周逸：还没。在路上。
!end
#give
> 周逸把风筝递过去。尾巴缺了一个角，身上沾着松针。
小孩(大笑)：它回来啦！
小孩：它冷不冷？
!wait 1
周逸：它说还行，就是饿。
> 小孩拉着风筝，往米线店的方向跑了。
!stamp stamp_yanzi
!money 5
!set side_kite_c 1
!quest s_kite 完成
!end
#done
小孩：它不肯吃米线。它吃风。

@scene look_kite
!if side_kite_b no
!if !side_kite_a who
> 歪脖子松树上挂着一只燕子风筝，蓝肚子。
> 他伸手，够不着。跳了一下，还是够不着。
> 树枝自己低下来了一点。
周逸：……谢谢。
!set side_kite_b 1
!quest s_kite 更新 把风筝还给古城里那个小孩 @oldtown
!end
#who
> 歪脖子松树上挂着一只燕子风筝，蓝肚子。不知道是谁的。
!end
#no
> 歪脖子松树。空的，轻松了的样子。

@scene side_chess
// 大青树下，两个下棋的老头
!if side_chess_b done
!if side_chess_a second
> 大青树底下，两个老头对着一盘棋。棋子上落了薄薄一层灰。
周逸：下多久了？
李大爷：三年。
张大爷：三年零两个月。
周逸：……卡在哪儿了？
李大爷：到他走。
张大爷：到他走。
!wait 1
> 两个人都很笃定。
周逸：（他绕着棋盘走了一圈）所以三年了，谁都没走。
李大爷：我等他。
张大爷：我不急。
!set side_chess_a 1
!quest s_chess 开始 大青树下的棋，三年没人走下一步
!end
#second
周逸：我帮你们看了，按残局推，这一步该……
? 
* 该李大爷走 -> li
* 该张大爷走 -> zhang
* 算了，你们俩一起走 -> both
#li
李大爷：那我走了，明天干什么？
!goto fin
#zhang
张大爷：那我走了，明天干什么？
!goto fin
#both
> 两个老头同时伸出手，又同时缩回去了。
李大爷：吓我一跳。
#fin
!wait 1
> 他们又坐回去了。张大爷给周逸倒了杯茶。
张大爷：你坐，你坐这边，太阳晒不着。
!set side_chess_b 1
!give kudingcha 1
!quest s_chess 完成
!end
#done
李大爷：到他走。
张大爷：到他走。
> 旁边多了一张小凳子。给周逸留的。

@scene side_review
// 客栈老板的差评
!if side_review_a done
客栈老板：兄弟，你是搞互联网的吧？救命。我收了个一星。
> 手机上写着："没有电梯，没有电视，早上被鸡叫醒。"
客栈老板：我想骂他。你帮我写个高级点的。
? 
* "亲，非常抱歉给您带来不便。" -> kf
* "鸡叫小红，六点上班，没有年假。" -> ji
* 不回 -> no
#kf
客栈老板：这不就是没说话吗。
周逸：对。这就是高级的。
!goto fin
#ji
客栈老板(大笑)：发了发了！
!wait 1
!sfx phone_buzz
> 对方回复：那我下次给小红带点米。
客栈老板：……他改成四星了。
周逸：还有一星呢？
客栈老板：楼梯。
!goto fin
#no
客栈老板：不回？那他以为我没看见。
周逸：你看见了吗？
客栈老板：看见了，看了一晚上。
周逸：那就行了，睡吧。
#fin
!give xianhuabing 1
!set side_review_a 1
!end
#done
客栈老板：小红今天歇了。我被自己叫醒的。

@scene side_postcard_girl
// 邮筒边，想把寄出去的明信片要回来的姑娘
!if side_pg_a done
> 邮筒旁边蹲着一个姑娘，胳膊伸进投信口，卡住了。
姑娘：别看我。
!if party:小满 xm1
周逸：你掏什么？
!goto q1
#xm1
小满：你掏什么？
#q1
姑娘：我昨天给前男友寄了张明信片。我写了"我挺好的"。
姑娘：我后来想了想，我不好。我不想让他觉得我好。
!wait 1
!if party:小满 xm2
周逸：寄出去的，退件八毛。
姑娘(惊讶)：能退？
周逸：能退。
!goto q2
#xm2
小满：寄出去的，退件八毛。
姑娘(惊讶)：能退？
小满：能退。
#q2
? 
* 帮她退 -> tui
* 帮她补寄一张 -> bu
#tui
!if party:小满 xm3
> 周逸开了邮筒，翻出那张。姑娘看了看上头的字，撕了，又去捡碎片。
!goto q3
#xm3
> 小满开了邮筒，翻出那张。姑娘看了看上头的字，撕了，又去捡碎片。
#q3
姑娘：……画的这个猫还挺可爱的。
> 她把有猫的那一片留下了。
!goto fin
#bu
> 姑娘想了半天，写："上一张是骗你的。这张也不用回。"
姑娘：两张一起到，他会不会有病。
周逸：慢递，两张隔一年到。
姑娘(大笑)：那更好了。
#fin
!stamp stamp_youtong
!set side_pg_a 1
!end
#done
> 姑娘在邮筒边吃米线，吃得很香。

@scene side_majiang
// 小院，阿奶的牌局。第二章以后
!if side_mj_a again
阿奶：三缺一。坐。
周逸：我不太会。
阿奶：会数数吧？
> 周逸坐下了。对家是卖豆腐的，上家是街道办退休的。
!fade out 0.6
!fade in 0.6
> 十分钟以后。
（周逸）：牌河里出了三张五筒，上家不要条子，对家听牌概率百分之七十四。
周逸：八万。
阿奶：胡。
!wait 1
周逸：……您听的是八万？您刚才拆了一对八万。
阿奶：哄你的嘛。
!wait 0.8
> 又十分钟。
周逸：（他把牌重新算了三遍）二条。
阿奶：胡。
!wait 0.8
卖豆腐的：小伙子，你算得太快了。你一算，眼睛就看左边那张。
周逸：……
阿奶：你慢点打，还能多输一会儿。
!money -30
!give majiang 1
!set side_mj_a 1
!end
#again
阿奶：今天不打你。没意思。

@scene side_wubai
// 寻猫启事 → 猫"发票"
!if seen:cat_fapiao found
> 墙上贴着一张寻猫启事，边都卷了。
> "寻猫。花的。胆小，爱吃鱼。提供线索者酬谢五百。"
> 底下有人拿圆珠笔添了一句："它就在你家房顶上。"
> 再底下，另一种笔迹："我知道。它不肯下来。"
!set side_wubai_a 1
!end
#found
> 寻猫启事底下又添了一句："今天下来吃了条鱼，又上去了。谢谢大家。"

@scene side_junzi
// 大鹏的冰柜。第二章以后可触发；炒得不够熟的彩蛋。老老实实等满的，下回还能再炒（菌子只给一回）
!if junzi_trip done
大鹏：哥，来都来了，吃不吃菌子？见手青，我夏天冻的。
周逸：安全吗？
大鹏：炒够二十分钟，安全得很。
? 
* 等满二十分钟 -> full
* 十五分钟应该差不多了吧 -> short
#full
!if party:小满 xm1
> 二十分钟。周逸看着锅，大鹏看着表。
!goto q1
#xm1
> 二十分钟。周逸看着锅，大鹏看着表，小满看着他俩。
#q1
> 鲜的，滑的，有一股青草和奶酪打架的味道。
周逸：……这个可以。
大鹏：是吧！
!if side_junzi_a end
!give junzi 1
!set side_junzi_a 1
!end
#short
!sfx sizzle
> 周逸吃了一口。鲜的。
!wait 1.5
!call tiny_people
> 桌子上站着一排小人，只有手指那么高，都戴着工牌。
小人甲：对齐一下。
小人乙：对齐一下。
小人丙：谁是负责人？
> 小人们一起抬头，看着周逸。
周逸：……不是我。
小人甲：收到。
> 小人们排着队，从桌沿上一个一个跳下去了。落地的时候，每个人都说了一句"辛苦了"。
!wait 1
!call tiny_people_end
!if party:小满 xm2
大鹏：哥？哥？你刚才跟醋瓶子开了四十分钟的会。
周逸：结论是什么？
大鹏：你给它批了年假。
!goto q2
#xm2
小满：周一？周一？你刚才跟醋瓶子开了四十分钟的会。
周逸：结论是什么？
小满：你给它批了年假。
#q2
!set junzi_trip 1
!stamp stamp_junzi
!set side_junzi_a 1
!end
#done
大鹏：不给你吃了，你上回把我板凳都拉进群了。

@scene side_xiezhen
// 婚纱照。第一章见过的新人，第二章在稻田边
!if side_xz_a done
摄影师：自然一点！不要看镜头！想想你们第一次见面！
新郎：第一次见面她骂我插队。
新娘：你就是插队了！
新郎：我那是去问路！
新娘：你问路问到最前头去了？！
> 两个人吵起来了。风把头纱整个掀到新郎脸上，他一边吵一边往下扒。
!sfx shutter
!wait 0.8
摄影师：……
> 他低头看了看相机屏幕，半天没说话。
摄影师：收工。
新娘：拍好了？我都没笑！
周逸：（他凑过去看了一眼）嗯，拍好了。
!stamp stamp_hunsha
!set side_xz_a 1
!end
#done
新郎：她说就用吵架那张。放大，挂客厅。

// ============ 十二只猫（id 与 ui/codex.js 的 CATS 一致；图鉴收集由 petCat 自动做） ============
@scene cat_zhouer
> 周二。一天睡二十二个钟头，剩下两个钟头在找地方睡。
> 你摸了摸它。它用尾巴把你的手推开，又把尾巴搭在你手上。

@scene cat_jingli
> 经理。黑白的，挨家挨户走一趟，在每个门口坐三分钟。
> 没给它虾皮的那家，它坐了六分钟。
（周逸）：……它在做巡检。

@scene cat_erkuai
> 饵块。白的，趴在炭炉边上，烤得一面热一面凉。
> 它自己翻了个身。
大姐：到时间了它晓得翻。

@scene cat_fapiao
> 发票。你走过去，它不见了。你走开，它又在原来的地方。
> 你假装系鞋带，它把下巴放在你鞋上。
（周逸）：先不要问它要。

@scene cat_laolai
> 老赖。趴在阿坤的音箱后头，嘴边沾着一点奶皮。
大鹏：就是它！我就说有人赊账！
> 他翻开小本子，对着猫看了看，又对着本子看了看。
大鹏：……不是它。它的二十一串，我单独记着呢。

@scene cat_moyu
> 摸鱼。永远背对着洱海坐。游客都在拍湖，只有它在看游客。
> 旁边钓鱼的桶盖着盖。盖上压着一块石头。石头上有爪印。

@scene cat_landian
> 蓝靛。四只脚和半张脸是蓝的。
素芬：洗不掉。
!wait 0.6
素芬：好看。

@scene cat_daoshu
> 倒数。蹲在田埂上看稻子，头一点一点的，点到第三下，睡着了。
> 你也数了数。数到二十七。
（周逸）：没赢它。它先睡着的。

@scene cat_chanding
> 禅定。四脚朝天，肚子一起一伏。你摸它，它没有睁眼，没有拒绝，也没有感谢。
陆一鸣：我研究它很久了。它没有方法论。

@scene cat_xuebing
> 你以为踩到的是雪。雪叫了一声。
> 雪饼站起来，在你鞋印里转了两圈，趴下了。鞋印的大小正好。

@scene cat_fuzong
> 副总。黑的，坐在"请勿出声"的牌子底下，看着你，张大了嘴。
> 喵。
> 整条走廊的灰衣人都低下了头，假装没听见。

@scene cat_yueliang
> 月亮。蹲在离鸬鹚三米远的地方，盯着主任脚底下那块木板。
段三爷：它想接班，想了四年了。
> 主任回头看了它一眼。它开始假装舔爪子。

@scene cats_all
// 集齐十二只（flag allcats 之后，跟小满说话）
小满：你都记得住？名字？
周逸：周二，经理，饵块，发票，老赖，摸鱼，蓝靛，倒数，禅定，雪饼，副总，月亮。
小满：你记它们干吗？
!wait 1.5
周逸：不干吗。
!give fengmi 3

// ============ 十二处发呆点 ============
@scene bench_caicun
// 才村码头。第一章起
（周逸）：我刚坐下的时候，想，坐十分钟。
!wait 2
（周逸）：然后我想，十分钟以后干什么。
!wait 2.5
（周逸）：然后有只鸟落在桩子上。
!wait 2
（周逸）：……十分钟应该到了。没人来通知我。

@scene bench_nanmen
// 南门城墙根，黄昏
（周逸）：门口进来的人都看手机，找路。出去的人都看手机，叫车。
!wait 2
（周逸）：有个小孩两样都没做。他在跟自己的影子赛跑。
!wait 2
（周逸）：影子赢了。他不服。

@scene bench_renmin
// 人民路台阶
> 台阶被太阳晒了一天，坐上去是烫的，过一会儿就正好。
!wait 2
（周逸）：对面卖梳子的，今天一把都没卖出去。她在给自己梳头。
!wait 2.5
（周逸）：梳得真好。

@scene bench_xiaoyuan
// 慢递铺小院
!if party:小满||ch<=1||c5_done xm
> 阿奶在刻版子，周二在睡。
!goto q
#xm
> 阿奶在刻版子，小满在算账，周二在睡。
#q
!wait 2
（周逸）：没人问我在干什么。
!wait 2
（周逸）：我以为我会有点慌。
!wait 2.5
> 一片叶子掉在茶碗里。他拿指头捏出来，放在边上。

@scene bench_dashu
// 骑行道，大青树下
!if party:小满 xm
（周逸）：上回小满说，车烫了。
!goto q
#xm
（周逸）：小满说车烫了。
#q
!wait 1.5
（周逸）：我摸过了，凉的。
!wait 2
（周逸）：我没说。

@scene bench_luoquan
// 罗荃塔下。第四章，或风回来以后
!if c4_done wind
> 塔底下，月亮在水里，一动不动。
!wait 2
（周逸）：太好看了。好看得我有点想回家。
!end
#wind
> 塔铃响了一声。隔了很久，又响了一声。
!wait 2
（周逸）：它自己也不知道下一声什么时候。
!wait 2.5
（周逸）：我刚才在等。等着等着，忘了在等。

@scene bench_daotian
// 喜洲稻田
（周逸）：我小时候写作文，写过"金黄的稻浪"。
!wait 2
（周逸）：那时候没见过。得了九十五分。
!wait 2.5
（周逸）：应该写，走近了闻，有点像刚煮好的米饭，又有点像狗。

@scene bench_shaibu
// 周城染坊屋顶晒台
> 一院子的布，每块都不一样。有一块比别的都淡，在最角上。
!wait 2
（周逸）：哪天染的？
!wait 2
（周逸）：……应该是我睡着那天。天很高，没什么颜色。

@scene bench_banshan
// 玉带路，山腰
> 从这里看，洱海是一长条，亮的。古城是一小块，灰的。看不见人。
!wait 2
（周逸）：在公司看地图也是这个角度。
!wait 2
（周逸）：那时候每个人是一个点。点会动，我就很高兴。
!wait 3
> 他看了很久，想找出哪个点是大鹏的炉子。冒烟的那个。

@scene bench_xuewu
// 雪屋门口。第三章后半
> 雪从树枝上滑下来，噗的一声。过很久，另一棵树，噗的一声。
!wait 3
（周逸）：……
!wait 3
（周逸）：我刚才什么都没想。
!wait 2
（周逸）：啊，想到这个就没了。

@scene bench_yucun
// 双廊码头，主任旁边
> 段三爷补网，主任站着。网早就不用了，补得很仔细。
!wait 2
周逸：三爷，补它干吗？
段三爷：破了嘛。
!wait 3

@scene bench_haidi
// 海底路上
> 坐在湖底，抬头。水面在很高的地方，月亮在水面上，被晃得忽大忽小。
!wait 2.5
> 一条鱼停在水墙里，跟他脸对脸。
!wait 2.5
（周逸）：你们平时，就在这儿看我们啊。
!wait 3

@scene benches_all
> 十二个地方，都坐过了。
（周逸）：最喜欢哪个？
!wait 2
（周逸）：……没排名。
!stamp stamp_fadai

// ============ 明信片（背面的话，都是陌生人写的） ============
@scene card_01
> 才村码头，清晨。
> "老板：我请的是年假，不是病假。上次说病假是骗你的。这次也有点像骗你的。"
@scene card_02
> 南门城楼。
> "妈，这个城楼是真的。旁边那个奶茶店也是真的。"
@scene card_03
> 人民路，夜。
> "写给下个月的房东：我尽量。"
@scene card_04
> 喜洲粑粑炉子。
> "给减肥的我自己：对不起。甜的。两个。"
@scene card_05
> 周城，晾布。
> "姐，我没买到你那条一样的，买了条不一样的。你先别生气，你看看。"
@scene card_06
> 骑行道，大青树。
> "师父：您教我的，累了就下来推。我推了四公里，风景很好。"
@scene card_07
> 苍山，雪线。
> "给二年级三班：雪是可以吃的。但是老师不让你们吃。老师吃了一口。"
@scene card_08
> 双廊，鸬鹚。
> "此鸟瞪我十分钟。我道歉了。我也不知道为什么。"
@scene card_09
> 洱海月。
> "本来想写很多，月亮出来了，先看月亮。"
@scene card_10
> 冬樱花。
> "你上次说想看，我来看了，很好看。你什么时候也来看一下，我就不描述了。"
@scene card_11
> 慢递铺门口，周二。
> "这只猫踩了我一脚。盖章为证。" 旁边一个泥爪印。
@scene card_12
> 一张空白的，什么都没印。
> 背面也没有字。邮戳是盖了的。有人把它认真地寄出来了。

// ============ 看一看（各地图互动物） ============
@scene look_jiamuqiang
// 铺子
> 一整面墙的甲马。路神，水神，花神，草马神。最角上一张没有名字，印着一朵云。
> 云的鼻子刻得有点高。
@scene look_jiamubiao
> 价目表。慢递：八毛起收。退件：八毛。加急：不办。
> "催一次，加八毛。"
@scene look_tuijianjia
> 退件架。每个格子都贴着名字。有一格是空的，积着灰，写着"已送达 1998"。
@scene look_zixingche
> 一辆二八大杠，后座磨得发亮，车铃还响。
小满：阿奶骑它，翻过十九座山。
周逸：骑？
小满：大部分时候是扛。
@scene look_majiangzhuo
> 麻将桌。三个方向的桌边都磨白了，只有阿奶那边是新的。
（周逸）：她不用扶桌子。
@scene look_jing
> 一口老井，井沿上全是绳子勒出来的沟。
> 旁边牌子：水可以喝，硬币不要扔，扔了也不灵，井会疼。
@scene look_youtong
> 绿邮筒。投信口底下贴着纸条："今日开筒时间：小满有空的时候。"
@scene look_gedan
> 阿坤的歌单，塑封的。《小城慢慢》三十。《下辈子当朵云》三十。《朋友别哭吧》三十。
!if c1_song sung
> 右下角有一小块，撕过什么东西，胶还在。
!end
#sung
> 底下拿圆珠笔添了一行：《{song}》，不要钱。
@scene look_haibao
> 海报。洱海像一面镜子。"罗荃文旅，还您一个没有风的假期。"
> 有人在旁边写：那来下关干吗？
@scene look_gaoshipai
> 码头告示：水深，风大，请勿靠近。
> 又一块，新的：即日起风平浪静，欢迎靠近。
@scene look_zhuangzi
> 系船的木桩，桩头磨得发亮，像有人常年把手搭在上面。
@scene look_rangang
> 染缸。揭开盖，一股青草沤过头的味道。水面浮着一层紫红的沫，底下的布捞出来是绿的，见了风，才变蓝。
（周逸）：……它要出来喘口气才变蓝。
@scene look_zhaobi
> 照壁。太阳落山的时候，光打在上面，折进院子里，一屋子都是亮的。
小满：以前没有电灯，写作业就靠它。
@scene look_shanbei
> 一块路碑：玉局峰，由此往上。箭头被人描过很多遍，最近一次用的是记号笔。
@scene look_yaoyi
> 陆一鸣的摇椅。扶手里嵌着一个计步器，今日摇摆 4218 次。
@scene look_kaoqin
> 船舱里钉着一张考勤表。姓名：主任。每一天都打着勾。
> 禁渔那天也打着勾。备注：到岗，未下水，情绪稳定。
@scene look_yuwang
> 渔网。补丁比网还多。每个补丁的线颜色都不一样。
@scene look_niaoming
> 走廊顶上一只小喇叭，写着"自然"。
@scene look_yijianxiang
> 意见箱。没有投信口。
@scene look_fangka
> 房卡套上印着：您已经很棒了。背面：损坏赔偿二百。
@scene look_zixingche2
// 海底
> 一辆共享单车，二维码上趴着一只螺蛳。
（周逸）：还在计费。
@scene look_jiezhi
// 海底
> 一只易拉罐拉环，套在水草上。旁边一只真的戒指，套在另一根水草上。
小满：哪个是先丢的？
@scene look_yuqiang
// 海底
> 水墙。把手贴上去，凉的，里头有心跳一样的东西，过了一会儿才明白是浪。
@scene look_kongwan
// ch5 之后，小院
> 院子里多了一只碗，放在露天底下，谁也不收。
> 里头有半碗雨水，和一小块乳扇。

// ============ 途中闲话：探索时头顶冒"…"，按互动键播放，可跳过 ============
@scene skit_shoes
// ch1 古城，组队后
小满：你这双鞋走不了路。
周逸：这是运动鞋。
小满：你运动吗？
周逸：……它的定位是运动场景。
小满：你脚的定位是起泡。

@scene skit_erkuai
// ch1 古城，经过饵块摊
> 小满买了一个烤饵块，掰成两半，递了一半过来。
周逸：多少钱，我转你。
小满：三块。
周逸：一半是一块五。
> 他真的转了一块五。
!sfx pay_ding
!wait 1
小满：我以后请人吃东西都要想起这一块五。

@scene skit_wrench
// ch1 循环巷，打过第一场以后
周逸：你为什么随身带扳手？
小满：风火轮会掉螺丝。
周逸：那你今天不开车。
小满：螺丝又不知道我今天不开车。

@scene skit_badge
// ch1 循环巷
小满：你就拿个工牌打？
周逸：挂绳很结实，公司统一采购的。
小满：用了几年了？
周逸：十年。就它没坏过。
!wait 1
> 小满看了看那张照片。照片上的人头发很多，笑得露着牙。
小满：这谁啊？
周逸：……入职那天。

@scene skit_ayun_phone
// ch2 骑行道
阿云：你那个小盒子，日日都响。是谁在里头？
周逸：很多人。
阿云：他们冷不冷？
周逸：……他们在各自家里。
阿云：那为何不出来说？
周逸：……怕打扰。
阿云：哦。
!wait 1
!sfx phone_buzz
阿云：他又来不打扰你了。

@scene skit_name
// ch2 喜洲
小满：哎，你叫什么来着？
阿云：阿云。
小满：等下，我手上有。
> 小满摊开手心，凑近对了对，拿笔又描了一遍。
小满：怪了，我记性很好的。我连去年谁欠我两块钱都记得。
周逸：谁？
小满：你别打岔，是我二叔。

@scene skit_blue
// ch2 染布阵
周逸：我们设计师也调蓝，调了四版。
小满：哪四版？
周逸：说不出来。都叫按钮蓝。
小满：素芬……我妈，光是早上的天，就分七种。
周逸：她怎么记？
小满：不记。她就看。

@scene skit_lunch
// ch2 染布阵
阿云：里头有没有卖吃的？
小满：这是我妈的心结，不是服务区。
!wait 1
阿云：心里头，也该摆点吃的。

@scene skit_breath
// ch3 山道
周逸：你们……不累吗？
小满：这才走了十五分钟。
周逸：我手表说……我完成了本周目标。
小满：今天礼拜一。

@scene skit_stream
// ch3 山道
> 阿云蹲在溪边，跟水说话。
阿云：长高了。
小满：（小声）她在跟谁说话？
周逸：水。
小满：哦。
!wait 1
小满：我居然觉得挺正常的。

@scene skit_fog
// ch3 云雾径
周逸：站着不动，这个我不太会。
阿云：我也不会。
小满：你们俩闭嘴，就会了。
!wait 2.5
周逸：现在……
小满：闭嘴。

@scene skit_nowind
// ch4 古城，一个人走
（周逸）：阿坤的声音往左飘，豆浆的声音往右飘。以前是风在搬。
!wait 1.5
（周逸）：现在每个声音都待在自己那儿，很客气。

@scene skit_hotel_slippers
// ch4 静音楼
> 小满：这拖鞋好软
> 周逸：别顺走
> 小满：我就试试
> 周逸：你包里露出来一只
> 小满：那是另一双

@scene skit_hotel_fish
// ch4 静音楼
阿云：（她对着一缸金鱼，小声地）你们也不让讲话？
> 金鱼张了张嘴。
阿云：……我懂的。

@scene skit_wrist
// ch3 山道，阿云在队
> 周逸走着走着，揉了揉右手腕。前头，阿云也揉了揉右手腕。
小满：你们俩是不是一个师父教的？

@scene skit_lamp
// ch4 静音楼
> 小满：你平时跟人吵架也打字？
> 周逸：嗯
> 小满：那怎么吵得痛快
> 周逸：句号
> 小满：什么句号
> 周逸：在每句话后面加个句号。对方就受不了了。
!wait 1
> 小满：。
> 周逸：对

@scene skit_dapeng_road
// ch4 古城，标完路口以后
大鹏：哥，你真把甘蔗也画上了。
周逸：你说他收摊就是十点整。
大鹏：对。
周逸：那是钟。

@scene npc_niangniang
// 卖菜嬢嬢，全程可搭话
!if c5_shore d
!if c4_down c
!if market_opt b
卖菜嬢嬢：买点什么？不买也行，站一下，我讲给你听隔壁豆腐家的事。
!end
#b
> 摊子又摆回了老样子，钱盒子在左边，葱在最里头。
卖菜嬢嬢：你莫动啊。我这样顺手。
周逸：不动。
!end
#c
卖菜嬢嬢：没得风，菜倒是不蔫了。就是苍蝇也不走。
!end
#d
卖菜嬢嬢：今天的葱你闻，下过雨的。

@scene npc_doufu
卖豆腐的：阿奶胡了我三十年。
周逸：您没赢过？
卖豆腐的：赢过一回。她第二天给我送信，把信举着让我跳起来拿。

@scene npc_dajie
// 烤饵块大姐
!if delivered>=4 d
!if delivered>=2 b
大姐：送到哪一步了？
周逸：还早。
大姐：不急，来，多抹一层。
!end
#b
大姐：哟，脸上有点颜色了。
!end
#d
大姐：到了？
周逸：到了。
大姐：我就说嘛。来，这个不收钱。
> 她收了三块。

// 单独打鼓的试玩（网址后面加 ?play=akun）
@scene play_akun
!show akun @akun_seat
!anim akun sit loop
!show xiaoman @akun_xm
!cam focus @akun_cam 12.5 0.01
!call drum_on
!fade in 0.8
阿坤：今天最后一首，不收钱。
? 
* 开始 -> go
* 先听你敲一遍 -> demo
#demo
!call akun_demo
阿坤：空的那下，千万别填。
阿坤：副歌最后还有一回，要空很久。你就停着，等我。
#go
!move akun @stage walk
!anim akun strum loop
!cam focus @akun_cam 13.5 0.8
!minigame akun
!anim akun sit loop
? 
* 再来一遍 -> go
* 去玩整个游戏 -> leave
#leave
!call play_leave

// 阿木的四关打鼓（网址后面加 ?play=amu）。选关、结果都在小游戏里
@scene play_amu
!show xiaoman 1.6 0.5
!turn xiaoman e
!call amu_on
!call drum_on drum
!cam focus @akun_cam 12.5 0.01
!fade in 0.8
阿木：阿坤那首，听说你打得挺松快。
阿木：那是我五年前写的。来，试试现在的。
!minigame amu
!call play_leave
`;var sf={};X(sf,{default:()=>hx});var hx=String.raw`
// ============ 路人 ============
@scene bark_oldtown_1
> 这个鲜花饼现烤的！现烤的！昨天现烤的！
> 妈，我在大理。对，出差。
> 你别拍了，菜都凉了。……等下，我也拍一张。
> 今天风怪得很，专门吹我这摊。
> 那个人行李箱好响。
> 三首歌，我都会背了。
> 房东说可以养猫。房东就是那只猫。
> 攻略上说这家要排两小时，我们排吧，来都来了。
> 我请了五天年假，三天在路上。
> 帽子！我的帽子！
> 老板，这个银镯子是手工的吗？——手拿出来卖的，是手工。
> 有个穿白衣服的刚过去，你看见没有？——哪个？
@scene bark_oldtown_2
> 昨晚阿坤唱新歌了，中间有一下没声音，我还以为我聋了。
> 他今天收三十一首，唱得比昨天慢。
> 早上菜市场有个小伙子，把葱卖完了。
> 我导师问我在干吗，我说在做田野调查。
> 你听，是不是有鸟？——一直都有啊。
> 米线要趁热，朋友圈可以凉。
@scene bark_oldtown_4
> 今天头发好看。……就是今天头发好看。
> 布幌子怎么不动了，看着像关门了。
> 我晾的衣服两天了，还是湿的。
> 电风扇卖断货了，有人买回去对着花吹。
> 怎么感觉大家说话都小声了。
> 风铃是不是坏了？
> 帽子戴得好好的，心里空落落的。
@scene bark_oldtown_5
> 下雨了！别收别收，让它淋着。
> 我那顶帽子找回来了！十二年前丢的！湿的！
> 静音楼现在晚上有人说书，吵死了，票都买不到。
> 你说那个打伞的姑娘？眉毛里有颗痣那个？记得啊。
> 风又起来了。小小的。
> 礼拜一？礼拜一怎么了？
@scene bark_market
> 便宜了便宜了！不是我的菜便宜了，是我的心便宜了！
> 折耳根要不要？——不要。——你不懂。——我懂，我不要。
> 这个菌子是干的，安全，看见小人算我的。
> 嬢嬢，葱送一把嘛。——葱是要钱的。拿去。
> 活鱼！刚才还是活的！
> 你站这里挡我太阳了。
@scene bark_pier
> 海鸥怎么不来？——来过两只，嫌风大，又走了。
> 我钓了三个小时。鱼没钓着，挺好的。
> 那边那个姑娘天天来。——哪个姑娘？
> 水里有块石头像骡子，我爷爷讲的。
> 别往前站，浪打鞋。
@scene bark_xizhou
> 拍照十块！躺下另算！
> 这个照壁写的什么？——"清白传家"。下面那行是"禁止停车"。
> 粑粑要排队，前面那个姑娘买了六个。
> 稻子为什么不割？——割了你拍什么。
> 我外婆家也有这么一片。没有人收门票。
@scene bark_zhoucheng
> 杨家那个姑娘回来了，天天跟她妈吵，她妈胖了两斤。
> 蓝手的都是我们村的，丢不了。
> 三千条的单子，她说退就退了，板扎。
> 这块布像什么？——像你昨天喝多了画的。
@scene bark_cangshan
> 还有多远？——快了。——你半小时前也说快了。
> 我膝盖在跟我讲话。
> 上面那朵云怎么不走？
> 手机没信号了！……没信号了。……还挺好看的。
> 松鼠拿走了我的证件照。
@scene bark_inn
> 我今天松弛了九十一分，你别跟我讲话，掉分。
> 他们家早餐是正念小米粥，一口嚼三十下，粥。
> 我偷偷睡了个午觉，没打卡。你别说出去。
> 那只猫又是第一。
@scene bark_shuanglang
> 段三爷跟鸟说话说习惯了，跟人说话也不看人。
> 主任今天早退了。——它站到五点半了，不算早退。
> 南边半岛上那个楼，晚上静得瘆人。
> 我儿子说这叫网红码头。我说这叫码头。
@scene bark_hotel
// 静音楼里只能写在牌子或手机上，气泡用小字
> （牌子）地毯已为您的脚步道歉。
> （牌子）本层鸟鸣为录音，09:00 起播放。
> （客人用口型说）你带辣条了吗。
> （手机备忘录）第二天。我开始想念楼上装修。
> （牌子）请在指定区域内心平静。
@scene bark_gale
> 我的雨棚！——那是我的雨棚！
> 抓住那条狗！不是，是狗抓住我！
> 湖，湖打开了！
> 哪个的炉子？！从我头上过去了！

// ============ 骑行闲聊（ride1，路上依次触发） ============
@scene ride_1
小满：坐稳啊，前头有个坎。
周逸：哪个坎？
!sfx bump
小满：刚才那个。
@scene ride_2
周逸：限速二十五，你开了三十一。
小满：表坏的。
周逸：那你怎么知道自己开多快？
小满：看你的脸。
@scene ride_3
阿云：那个田里的白鸟，单脚站着，不累么？
小满：它换脚的。
阿云：……它还能换脚。
@scene ride_4
小满：你平时骑车不？
周逸：不骑。我画骑车的路线。
小满：画得准不准？
周逸：准。误差九秒以内。
!wait 1
小满：哦。
@scene ride_5
周逸：为什么叫风火轮？
小满：左边这个轮子漏风，右边这个轮子冒过火。
@scene ride_6
> 对面来了一队骑车的学生，一个接一个地喊：你好——你好——你好——
周逸：……你好。
小满：声音大点！
周逸：你好！
!wait 0.6
阿云：你好。
> 一阵风过去，学生们全都快了十米。
@scene ride_7
周逸：前方三百米左转，再右转，能省四十秒。
小满：那边是我小学。左转右转我闭着眼睛都会。
周逸：那你怎么不走？
小满：那边看不见海。
@scene ride_leave
// 终章去机场路上用
> 骑车的学生又来了。你好——你好——
周逸：你好！

// ============ 战斗短句 ============
@scene fight_zhouyi_start
> 先对齐一下。
> 这个我来跟。
> 能不能开个短会解决？
@scene fight_zhouyi_attack
> 闭个环。
> 这条先关掉。
> 不好意思，借过。
> 工牌，别弄丢了。
@scene fight_zhouyi_attack_late
> 下班了，都。
> 看见了。
> 你也歇会儿吧。
@scene fight_zhouyi_hit
> 嘶。
> 这个不在排期里。
> 我电脑在包里！
@scene fight_zhouyi_low
> 我没事，我还能……
> 血条，也飘红了。
@scene fight_zhouyi_rest
> 站一会儿。
> 我就坐十秒。
> 手机我扣过来了。
@scene fight_zhouyi_collapse
> 等一下，我缓存满了。
@scene fight_zhouyi_win
> 可以了。
> 我以为要打到十点。
@scene fight_xiaoman_start
> 哪个先来？
> 排队，莫挤。
@scene fight_xiaoman_attack
> 让开让开！
> 这一下，八毛！
> 十七号的！
> 你给我起开！
@scene fight_xiaoman_hit
> 哎哟！记账了啊！
> 你等着。
> 我妈都没这么打过我！
@scene fight_xiaoman_low
> 我不累！我就是嗓子哑！
@scene fight_xiaoman_rest
> 喝口水再骂。
> 风火轮还要歇五分钟呢。
@scene fight_xiaoman_collapse
> 不行了，让我坐地上……
@scene fight_xiaoman_win
> 收摊！
> 走，吃东西。
@scene fight_ayun_start
> 诸位好。
> 你们也在吹什么吗？
@scene fight_ayun_attack
> 呼——
> 对不住，重了。
> 让一让，我赶时间。
@scene fight_ayun_hit
> 哎呀。
> 不疼。散了一点，不打紧。
@scene fight_ayun_low
> 我还可以的。快了。
@scene fight_ayun_rest
> 我……站着歇。
> 就一小会儿。
@scene fight_ayun_collapse
> （滴，滴，滴）
> 对不住，漏了。
@scene fight_ayun_win
> 有吃的么？
> 他们跑得真快。
@scene fight_combo
周逸：前方直行！
小满：前方是河！
@scene fight_final_rest
// 最终战里连续"歇"时用，越来越轻
周逸：坐。
小满：我腿伸直了啊。
周逸：嗯。
小满：……你看那条鱼。
周逸：哪条？
小满：游过去了。
周逸：哦。
阿奶：瓜子要不要？

// ============ 菜单、加载、存档小字 ============
@scene load
> 正在分拣……
> 正在盖戳，戳有点干。
> 邮差正在上坡。
> 周二挡在门口，请稍候。
> 本次加载不计入送达时长。
> 风有点大，信在路上。
> 正在等一个红灯。
@scene tips
> 绷得越高，打得越疼。到一百，自己先倒。
> "歇"也是一招。最难学会的那招。
> 苦、甜、回味，按顺序吃，全队都回得来。
> 看灯笼往哪边歪，逆着走。
> 同一种颜色的布，才肯让路。
> 雾大的时候，站一会儿。
> 路过长椅可以坐。坐下没有奖励。……有一点。
> 猫可以摸。城管也可以摸。
> 打不过就先去吃点东西。这句话在外面也管用。
> 有些信晚了很多年。晚了也送。
@scene menu
> 新的一封
> 接着送
> 收件人：你
> 邮包（装得下，别硬塞）
> 甲马（最多贴三张，神仙也要排班）
> 地图（不会漂移，修好了）
> 设置（这里可以把自己调轻一点）
> 存档：盖个戳，回头还从这儿走
> 自动存档已完成，不用回复。
> 确定退出？信给你留着。
@scene menu_ticket
// 机票卡底部小字，按改签次数
> 请提前两小时到达机场。
> 改签 1 次。航空公司表示理解。
> 改签 2 次。航空公司记住你了。
> 改签 3 次。客服姐姐问你是不是遇到什么事了。
> 退票。客服姐姐说，那你好好玩。
@scene menu_gameover
> 躺一会儿。
> 没关系，纸也有揉皱的时候。
> 要不要换成轻松模式？没有人会知道。周二知道，它不说。

// ============ 店家 ============
@scene shop_dapeng
> 玫瑰的原味的巧克力的！巧克力的我不推荐！
> 烤焦的那块给你，那块最香。
> 赊账可以，得让我看清脸。
@scene shop_market
> 自己挑，莫捏桃子。
> 秤是准的，我人也是准的。
@scene shop_qizhen
// 印甲马材料铺
> 纸有三种，墨有两种，脾气有一种。
> 朱砂少放，神仙也怕上火。
`;var O=e=>Object.defineProperty(Object.create(null,Object.getOwnPropertyDescriptors(e)),"__esModule",{value:!0});globalThis.__B={"net.js":O(fl),"ui/index.js":O(Yc),"ui/input.js":O(ul),"ui/dom.js":O(ml),"ui/textures.js":O(gl),"ui/dialog.js":O(Xl),"ui/artkit.js":O($l),"ui/handprint.js":O(vl),"art/face.js":O(pf),"art/press.js":O(df),"art/glyphs.js":O(cf),"art/portraits/xiaoman.js":O(gf),"art/hands.js":O(mf),"art/portraits/parts.js":O(bf),"state.js":O(Cl),"ui/icons.js":O(Ll),"ui/ff.js":O(Gl),"ui/cards.js":O(Mc),"ui/handwrite.js":O(Zl),"story/letters.js":O(Yl),"ui/pages/collect.js":O(xc),"ui/codex.js":O(oc),"ui/stamps.js":O(nc),"ui/postcards.js":O(bc),"ui/prints.js":O(mc),"engine/globals.js":O(uc),"story/engine.js":O(wc),"ui/hud.js":O(qc),"ui/menu.js":O(Xc),"ui/pages/bag.js":O(Sc),"ui/pages/map.js":O(Cc),"ui/pages/system.js":O(Uc),"ui/shell.js":O(Wc),"ui/title.js":O(Qc),"game/stage.js":O(e1),"game/world.js":O(f1),"ui/fontlater.js":O(a1),"game/stubs.js":O(i1),"game/finds.js":O(c1),"data/finds.js":O(r1),"game/minigames.js":O(u1),"engine/index.js":O(N1),"maps/_solids.js":O(m1),"engine/lighting.js":O(g1),"engine/post.js":O(x1),"engine/camera.js":O(v1),"engine/nav.js":O(w1),"engine/input.js":O(_1),"engine/emitter.js":O(k1),"engine/actors.js":O(q1),"engine/fx.js":O(S1),"engine/env.js":O(yn),"engine/groundtex.js":O(B1),"engine/pace.js":O(R1),"engine/lod.js":O(D1),"chars/index.js":O(gh),"chars/human.js":O(hh),"chars/rig.js":O(U1),"chars/clips.js":O(Q1),"chars/material.js":O(J1),"chars/face.js":O(oh),"chars/load.js":O(nh),"chars/hooks.js":O(ih),"chars/palettes.js":O(ch),"chars/beasts.js":O(bh),"kit/index.js":O(b2),"kit/core.js":O(Vh),"kit/textures.js":O(Dh),"kit/dye.js":O(wh),"kit/signs.js":O(Oh),"kit/parts.js":O(Xh),"kit/dali.js":O(a2),"kit/dali2.js":O(s2),"kit/nature.js":O(l2),"kit/props.js":O(c2),"kit/vehicles.js":O(h2),"kit/interior.js":O(f2),"kit/modern.js":O(u2),"kit/paper.js":O(p2),"kit/undersea.js":O(m2),"art/index.js":O(v2),"art/draw.js":O(Of),"art/portraits/zhouyi.js":O(xf),"art/portraits/ayun.js":O(vf),"art/portraits/anai.js":O(yf),"art/portraits/luozong.js":O(wf),"art/portraits/akun.js":O(kf),"art/portraits/sufen.js":O(_f),"art/portraits/luyiming.js":O(Mf),"art/portraits/duansanye.js":O(zf),"art/portraits/dapeng.js":O(qf),"art/portraits/xiaolin.js":O(Tf),"art/portraits/beasts.js":O(Ef),"art/enemies/ch1.js":O(Rf),"art/enemies/kit.js":O(Sf),"art/enemies/ch2.js":O(Af),"art/enemies/ch3.js":O(Cf),"art/enemies/ch45.js":O(Lf),"art/jiama.js":O(Bf),"art/icons.js":O(Hf),"art/ornaments.js":O(If),"audio/index.js":O(I2),"audio/dsp.js":O(Uf),"audio/player.js":O(_2),"audio/instruments.js":O(Kf),"audio/loudness.js":O(Xf),"audio/songs/index.js":O(D2),"audio/songs/title.js":O(z2),"audio/songs/motifs.js":O(M2),"audio/songs/world.js":O(q2),"audio/songs/maze.js":O(E2),"audio/songs/battle.js":O(R2),"audio/songs/story.js":O(A2),"audio/songs/scenes.js":O(L2),"audio/compose.js":O(B2),"audio/sfx.js":O(Zf),"audio/ambience.js":O(Jf),"ui/sounds.js":O(F2),"ui/titleScene.js":O(O2),"game/calls.js":O($2),"story/scripts/letters.js":O(W2),"data/items.js":O(N2),"data/jiama.js":O(G2),"data/skills.js":O(X2),"data/levels.js":O(Q2),"story/scripts/ch0.js":O(Z2),"story/scripts/ch1.js":O(Y2),"story/scripts/ch2.js":O(J2),"story/scripts/ch3.js":O(ef),"story/scripts/ch4.js":O(tf),"story/scripts/ch5.js":O(af),"story/scripts/side.js":O(of),"story/scripts/barks.js":O(sf)};var et=new URLSearchParams(location.search),Jr=e=>et.has(e)&&et.get(e)!=="0",P0={fast:Jr("fast"),autoplay:Jr("autoplay"),shot:Jr("shot"),stub:Jr("stub"),pick:et.has("pick")?+et.get("pick"):void 0},Ps=e=>document.querySelector(e);async function aa(e,t=!0){try{return await Et(new URL(e,import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"main.js").href,{must:t})}catch(a){return console.warn(`[boot] ${e} 不可用：${a.message}`),null}}var D={eng:null,ui:null,audio:s1(),S,story:null,stage:null,world:null,opts:P0,mode:"boot",mapDef:null,charId:rt,collect:null,dead:!1,wait:e=>new Promise(t=>setTimeout(t,P0.fast?0:e*1e3)),hold:(e,t)=>P0.fast?Promise.resolve(!0):Nl(e*1e3,t),skipping:()=>P0.fast||$e.on,registerCommand:Ni,registerCall:Zs,registerMinigame:ar,letters:Vt};Lc();window.game=D;D.startScene=e=>D.story.run(e);D.gotoMap=(e,t,a)=>D.world.gotoMap(e,t,a);D.interact=()=>D.world.interact();D.autosave=()=>D.world.autosave();D.syncPos=()=>D.world.syncPos();D.canTravel=()=>(D.mode==="explore"||D.mode==="menu")&&!!D.mapDef&&!D.story.running&&!D.mapDef.maze&&!D.mapDef.noTravel&&!S.flags.notravel;D.minigame=async(e,t)=>{let a=D.mode;D.mode="mini",D.world.storyLayer(!1);try{return await d1(D,e,t)}finally{D.mode=a,D.world.storyLayer(D.story.running)}};D.collect=async(e,t)=>Ma(e,t)?(e==="stamps"&&await D.ui.gotStamp(t),e==="cats"&&await D.ui.gotCat(D.ui.codex.cat(t)),!0):!1;D.quest=(e,t,a="")=>{let o=/^(完成|done|end|结束)$/.test(t),s=o?a:[/^(开始|更新|start|on)$/.test(t)?"":t,a].filter(Boolean).join(" ");if(S.quests[e]=o?"完成":"进行",/^(s|side)_/.test(e)&&S.goal){let i=s.replace(/@\S+\s*$/,"").trim();i&&!o&&(D.ui.toast("顺路："+i),D.ui.snd("quest",{vol:.4}));return}S.goal=s;let n=s.match(/@(\w+)(?:#([\w-]+))?\s*$/);S.goalMap=n?n[1]:S.goalMap,S.goalAt=n?.[2]||null,n&&(S.goal=s.slice(0,n.index).trim()),s||(S.goalMap=null),D.ui.hud.refresh(!0),s&&!o&&D.ui.snd("quest",{vol:.5})};var el,oa=null;D.battle=async(e,{ambush:t="none",story:a=!1}={})=>{let{ui:o,eng:s}=D,n=D.mode;D.mode="battle",o.hud.hide("battle"),D.world.storyLayer(!1);let i=D.audio.curId;el??=await aa("./battle/index.js");let r;if(!el?.startBattle||s.stub)await o.card(".g",_("div.lift",_("div.got.sheet",_("div",_("div.k","战斗"),_("div.n",String(e)),_("div.d","（替身模式，算你赢）")))),{minMs:200}),r={win:!0,exp:0,drops:{}};else try{r=await el.startBattle(s,{troop:e,ambush:t,variant:S.flags.outfit||(S.ch>0?"postbag":"work"),audio:D.audio,...D.mapDef?.battleBg?{bg:D.mapDef.battleBg}:{},...P0.autoplay?{auto:!0,speed:3}:{},onEvent:l=>D.onBattleEvent?.(l)})}catch(l){console.error("[battle] "+e,l),s.setBattleStage?.(!1),r={win:!0,error:!0}}return D.audio.setLayers?.(99),r.win&&e!=="boss_jin"&&D.audio.jingle?.("victory"),D.mode=n,o.hud.show("battle"),o.hud.party(),D.world.storyLayer(D.story.running),i&&D.audio.music(i,{fade:1.2}),r={...r,escaped:!r.win&&(a||!r.fled)},r.escaped&&a&&(D.world.escape(),D.story.abort()),r};D.gainExp=e=>{for(let t of S.party)(D.levels?.gainExp?.(t,e)||[]).length&&D.ui.toast(`${D.ui.nameOf(t.id)} 升到 ${t.lv} 级`)};var Ls=null,mi=null,rf="";D.onParty=()=>{let e=D.eng;if(!e?.followers)return;let t=D.mapDef?.solo?[]:S.party.map(n=>n.id).filter(n=>n!=="zhouyi"&&!e.npcs?.has?.(n)),a=D.mapDef?.id+t.join();if(a===rf&&e.followers.list.length===t.length)return;if(rf=a,e._goneAt!==e.mapRoot&&(e._goneAt=e.mapRoot,e._gone={}),e.stub)return e.followers.set(t.map(n=>({id:n})));mi&&e.followers.set(t.map(n=>({id:n,char:e.followers.list.find(i=>i.id===n&&i.obj.parent===e.actorRoot&&i._map===D.mapDef?.id)?.char||mi(n)}))).forEach(n=>{n._map=D.mapDef?.id});let o=e.followers.list.find(n=>n.id==="ayun"),s=S.flags.ayun_op;o&&s!==void 0&&s<1&&(o.char.setOpacity?.(s),o.blob=.42*s)};D.setOutfit=e=>{if(S.flags.outfit=e,mi){let t=D.eng.player,a=t.char;t.setModel(mi("zhouyi",{variant:e})),a?.dispose?.()}};var P3=e=>{let t=Ns(e)?.variant;return t?"@"+t:""};D.preloadScene=(e,t=0)=>{let a=D.story.scenes.get(e);if(!a||!oa?.preload)return;let o=[],s=a.ops.some(r=>r.args?.[0]==="zhouyi_postbag");for(let r of a.ops)if(r.t==="say"){let l=rt(r.who);oa.PORTRAIT_IDS?.includes(l)&&o.push(`${l}${l==="zhouyi"&&s?"@postbag":P3(l)}:${no[r.expr]||"normal"}`)}let n=[...new Set(o)];if(!n.length)return;let i=oa.preload(n.slice(0,4));return oa.preload(n),t?Promise.race([i,at(t)]):void 0};D.ensurePortrait=(e,t)=>oa?.PORTRAIT_IDS?.includes(e)?Promise.race([oa.preload([`${e}${P3(e)}:${t}`]),at(900)]):void 0;D.openMenu=async e=>{if(!D.world.free())return;D.mode="menu",D.world.lock(!0),D.world.syncPos(),D.eng.pauseWorld?.(!0);let t=await D.ui.menu.open(e);if(D.eng.pauseWorld?.(!1),D.mode="explore",t?.act==="travel")return D.gotoMap(t.map,t.spawn);if(t?.act==="load"||t?.act==="loaded")return B3(t);if(t?.act==="title")return tl(!1);D.world.quietSave(),D.world.lock(!1)};var fx=["letters","jiama","food","people","codex","map","settings","saves"];dl(e=>{if(D.mode!=="explore"||!D.world?.free())return!1;if(e==="back"||e==="menu"||e==="tab")return D.openMenu(),!0;let t=fx[e-1];return t?(D.openMenu(t),!0):!1});function L3(){let e=S.settings,t=D.audio,a=D.eng;t.vol&&(t.vol.music=e.music,t.vol.sfx=e.sfx,t.vol.amb=e.amb),t.setVol?.(e),a?.cam&&(a.cam.shakeOn=e.shake&&!e.reduceMotion),a?.setFps&&!a.stub&&a._fps!==(D.weak?30:e.fps)&&(a._fps=D.weak?30:e.fps,a.setFps(a._fps));let o=et.get("q")||e.quality;a?.setQuality&&!a.stub&&a._q!==o&&(a._q=o,D.weak=0,jc(),a.noShadow&&a.setShadows(!0),a.setQuality(o),a._fps=e.fps,a.setFps?.(e.fps))}async function tl(e){let{ui:t,eng:a}=D;D.mode="title",D.world.lock(!0),t.hud.hide("title"),e||await t.fade("out",.6),D.audio.ambience([]),D.audio.setMuffle(0,.5);let o=!1;if(!a.stub&&!P0.noTitleScene&&!D.weak)try{let i=(await Promise.resolve(globalThis.__B["ui/titleScene.js"])).default;await a.loadMap(i,"default"),a.setGrade?.({saturation:1}),a.player.visible=!1,a.player.obj.visible=!1,a.input.enabled=!1,i.after?.(a),o=!0}catch(i){console.warn("[title] 实时背景不可用",i)}D.mapDef=null,oa?.preload?.(["zhouyi","xiaoman","xiaolin"]),lf(),Ji();let s=t.title({live:o,first:e});t.fade("in",.6),e&&!a.stub&&!D.weak&&dx();let n=await s;return a.player.visible=!0,await t.fade("out",P0.fast?0:.8),t.hud.show("title"),n.act==="new"?(_l(),ux()):B3(n)}D.toTitle=tl;async function dx(){let e=()=>new Promise(t=>setTimeout(t,60));try{await at(700),await D.eng.prepare?.(),await e();let t=Ws(),a=t&&na(t);D.world.mapDef(a?.map||"office").catch(()=>{}),await e();for(let o of["zhouyi","xiaoman","ayun"])await Ls?.preload?.([o]),await e();D.mode==="title"&&await D.eng.prewarm?.(["zhouyi"]),await e(),el??=await aa("./battle/index.js",!1)}catch(t){console.warn("[warmup]",t)}}async function ux(){D.setOutfit("work"),await D.gotoMap("office","default")}async function B3(e){e.slot?ql(e.slot):e.act==="loaded"&&eo("auto");let{ui:t}=D;await t.fade("out",.3),t.hud.show("title"),D.setOutfit(S.flags.outfit||(S.ch>0&&S.flags.c1_print?"postbag":"work")),D.audio.setMuffle(S.muffle??(S.ch<1?.5:0),.5),rf="",await D.gotoMap(S.map||"office","default",{pos:S.pos})}function nf(e,t){let a=Ps("#boot");a&&(a.querySelector("i").style.width=e*100+"%",a.querySelector("b").textContent=Math.round(e*100)+"%",t&&(a.querySelector(".st span").textContent=t))}function lf(){let e=Ps("#boot");e&&(e.style.opacity=0,e.style.pointerEvents="none",setTimeout(()=>e.remove(),750))}async function px(){let e=[["在找墨水",2,async()=>{await Promise.all([document.fonts.load("400 20px WenKai","等风停"),document.fonts.load("700 20px WenKai","等风停")]).catch(()=>{})}],["在裁信纸",1,async()=>{D.ui=Zc(Ps("#ui"),P0),D.ui.game=D}],["翻账本",1,async()=>{let h=D.ui.data,[f,d,p,u]=await Promise.all(["./data/items.js","./data/jiama.js","./data/skills.js","./data/levels.js"].map(aa));D.levels=u,Object.assign(h.items,f?.ITEMS),Object.assign(h.taste,f?.TASTE),Object.assign(h.jiama,d?.JIAMA),h.sets=d?.SETS,Object.assign(h.materials,d?.MATERIALS),Object.assign(h.skills,p?.SKILLS),Object.assign(h.el,p?.EL),Object.assign(h.heroes,u?.HEROES),u?.DIFFICULTY&&(h.difficulty=u.DIFFICULTY),h.statsAt=u?.statsAt,h.expNeed=u?.expNeed}],["磨版子",3,async()=>{let h=await aa("./art/index.js");if(h){oa=h,Dl(h);let f=S.ch?"zhouyi@postbag":"zhouyi";await h.preload?.(["ornament:title_v",f+":normal",f+":tired",f+":deadpan","zhouyi:surprised"],d=>nf(a+3/t*d))}}],["调音",2,async()=>{let h=await aa("./audio/index.js"),f=h?.audio||h?.default||(h?.music?h:null);f&&(D.audio=f);let d=await aa("./ui/sounds.js");d&&Object.assign(D.ui.sfxAlias,d.default)}],["铺洱海",4,async()=>{let h=Ps("#gl");if(P0.stub){D.eng=o1({canvas:h});return}let f=await Et(new URL("./engine/index.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"main.js").href,{must:!0}),d=et.get("q")||S.settings.quality,p=null,u="";Hc();let m=D.weak=Ki(),g=[d,"low","mini"][m];for(let b=0;b<3&&!D.eng;b++){let x=Ps("#gl");if(b){await new Promise(w=>setTimeout(w,b*900));let v=x.cloneNode();x.replaceWith(v),x=v}x.addEventListener("webglcontextcreationerror",v=>{u=v.statusMessage||u},{once:!0});try{D.eng=await f.createEngine({canvas:x,quality:b&&m<2?"low":g,power:b||m?"default":void 0,noShadow:Js(),preserve:P0.shot,qMem:{get:()=>Ve.get("autoq"),set:v=>Ve.set("autoq",v)}}),D.eng._q=d}catch(v){p=v,console.warn(`[boot] 第 ${b+1} 次打不开 3D`,v)}}D.eng||(Oc(p,u),await new Promise(()=>{})),Ls=await aa("./chars/index.js"),mi=Ls?.createChar}],["理剧本",1,async()=>{D.stage=Jc(D),D.story=yc(D),D.world=h1(D),D.onStoryStart=D.world.storyStart,D.onStoryEnd=D.world.storyEnd;let h=["ch0","ch1","ch2","ch3","ch4","ch5","side","barks"];et.get("story")&&h.push(et.get("story")),await Promise.all(h.map(async p=>{let u=await aa(`./story/scripts/${p}.js`);typeof u?.default=="string"&&D.story.add(u.default,p),u?.LETTERS&&Ri(u.LETTERS)}));let f=await aa("./story/scripts/letters.js");f&&Ri(f.default||f.LETTERS||{}),(await aa("./game/calls.js"))?.default?.(D)}]],t=e.reduce((h,f)=>h+f[1],0),a=0;for(let[h,f,d]of e)nf(a,h),await d(),a+=f/t,nf(a);Is(h=>{(h==="settings"||h==="load")&&L3()}),L3();let{eng:o,ui:s}=D,n=0,i=-1;D.artBusy=h=>oa?.setBusy?.(h),D.artInfo=()=>oa?.cacheInfo?.(),o.stub||Fc(o,s,()=>{D.mode==="explore"&&D.autosave()},()=>{let h=performance.now()/1e3|0;return D.weak=Ic(`${D.mapDef?.id||D.mode} ${o.quality}×${o.scaleStep}${o.noShadow?" 无影":""} 第${o.clock?.frame}帧 ${h}秒 ${D.gpu}`),["same","low","mini"][D.weak]}),D.gpu=o.stub?"":Qi(o),D.weak&&s.toast("这台手机画面掉过，先用省一点的画质。想调回去：设置里换一档",5e3),o.onUpdate(h=>{Ls?.setWind&&o.wind&&Ls.setWind(o.wind.x,o.wind.z,o.wind.strength),o.wind&&Math.abs(o.wind.strength-i)>.03&&(i=o.wind.strength,D.audio.setWind?.(i)),D.stage.update(h),s.frame(f=>{let d=f.pos?f.pos():f;return o.project({x:d.x,y:(o.nav?.heightAt?.(d.x,d.z)||0)+(f.y??1),z:d.z})}),D.mode!=="title"&&!document.hidden&&(S.playtime+=h),(n+=h)>1&&(n=0)});let r={slab:"stone",cobble:"stone",bluestone:"stone",stone:"stone",concrete:"stone",gravel:"dirt",sand:"dirt",dirt:"dirt",paddy:"dirt",planks:"wood",wood:"wood",grass:"grass",forest:"grass",snow:"snow",paper:"paper",carpet:"carpet",water:"water"};o.on("step",h=>{D.mode!=="title"&&D.audio.sfx("step",{surface:r[h?.surface]||"stone",vol:h?.run?.34:.22,rate:.94+Math.random()*.12})});let l={night:.3,moon:.3,dusk:.2,office:.18,seabed:.3,seabed_sit:.34,seabed_rain:.3};o.on("tod",h=>Ls?.setFill?.(l[h]??(String(h).startsWith("paper")?.2:.12))),P0.shot?window.__step=(h=1/60,f=1)=>{for(let d=0;d<f;d++)o.step(h,d===f-1)}:o.start();let c=et.get("play");if(c==="akun"||c==="amu"){S.ch=S.flags.ch=1;for(let f of["c1_print","c1_boss","c1_letter","c1_akun"])j0(f,1);jo("xiaoman",4);let h=D.minigame;return D.minigame=async(f,d)=>{let p=await h(f,d);return f==="akun"&&s.toast(`准头 ${Math.round(Math.min(1,p.score)*100)}%，${p.filled?`空的那下填了 ${p.filled} 回`:"空的那下，一回都没填"}`,5e3),p},Zs("amu_on",async()=>(await Et(new URL("./ui/mini/amu.js",import.meta.url.replace(/\/g\/(?:(?!\/g\/).)*$/,"/g/")+"main.js").href,{must:!0})).amuOn(D)),Zs("play_leave",()=>{location.href=location.pathname}),D.setOutfit("postbag"),addEventListener("pointerdown",()=>s.unlockAudio(),{once:!0}),addEventListener("keydown",()=>s.unlockAudio(),{once:!0}),S.seen.ch1_letter=1,await D.gotoMap("oldtown","akun_night",{fromStory:!0,quiet:!0}),lf(),window.__ready=!0,void await D.startScene("play_"+c)}if(et.has("map")||et.has("scene")){et.has("ch")&&(S.ch=S.flags.ch=+et.get("ch"));for(let f of(et.get("flags")||"").split(",").filter(Boolean)){let[d,p="1"]=f.split("=");j0(d,isNaN(+p)?p:+p)}for(let f of(et.get("party")||"").split(",").filter(Boolean))jo(rt(f),et.has("lv")?+et.get("lv"):void 0);et.has("lv")&&S.party.forEach(f=>{f.lv=+et.get("lv")}),D.setOutfit(et.get("outfit")||(S.ch>0?"postbag":"work")),lf(),s.hud.show("boot"),addEventListener("pointerdown",()=>s.unlockAudio(),{once:!0});let h=async()=>{et.has("map")?await D.gotoMap(et.get("map"),et.get("spawn")||"default"):D.mode="explore",et.has("scene")&&await D.startScene(et.get("scene"))};window.__ready=!0,await h()}else s.hud.show("boot"),window.__ready=!0,tl(!0)}D.toTitle=tl;px().catch(e=>{console.error(e);let t=Ps("#boot .st");t&&(t.textContent="信没寄到："+e.message)});
