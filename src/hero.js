/* ===== LANDING · a plain script with no 3D, so the page works the moment it arrives =====
   The V16 film is a set of pre-rendered frames in media/hero/ (made with tools/bake_server.py and ?bake).
   Frame 0 is preloaded from <head>; the rest stream in afterwards, nearest the scroll position first. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const home=()=>document.body.dataset.view==='home',mob=()=>innerWidth<=860,TAU=Math.PI*2;
const clamp01=v=>Math.max(0,Math.min(1,v)),sm=v=>{v=clamp01(v);return v*v*(3-2*v)},lerp=(a,b,t)=>a+(b-a)*t;
const B=(typeof BAKED!=='undefined'&&BAKED&&BAKED.hero)||null,dev=B&&DEVICES.find(x=>x.id===B.id),N=B?B.n:0,ASPECT=B?B.aspect:1.3;
const n=DEVICES.length;

/* copy */
$('#heroSub').textContent=`${n} working machines, from a V16 engine to a quantum computer, modelled part by part in 3D.`;
$('#hHead').textContent=`${n} machines to take apart`;
$('#toModels').lastChild.textContent=`Explore all ${n} machines`;
if(dev){$('#heroName').textContent=dev.name;$('#heroOpen').href='#'+dev.id;$('#heroImg').alt=dev.name+', coming apart as you scroll'}
$('#toModels').onclick=()=>$('#collection').scrollIntoView({behavior:'smooth'});

/* ---------- the film: image sheets of 12 frames (4 across), decoded off the main thread, the sheet nearest the scroll position first.
   Frame 0 is also a file of its own, so the landing has a machine on it before any sheet arrives. ---------- */
const size=B?(mob()?B.sizes[0]:B.sizes[1]):0,PER=(B&&B.per)||12,COLS=(B&&B.cols)||4,ROWS=Math.ceil(PER/COLS),NS=Math.ceil(N/PER);
const f0=()=>`media/hero/${B.id}-${size}-00.webp`,sheet=k=>`media/hero/${B.id}-${size}-s${k}.webp`;
const st=new Uint8Array(NS);                // 0 not loaded · 1 loading · 2 ready · 3 failed
let want=0,shown='',inflight=0,started=false,done=0,f0ok=false;
const fetchImg=u=>{const im=new Image();im.decoding='async';im.src=u;return im.decode?im.decode():new Promise((ok,no)=>{im.onload=ok;im.onerror=no})};
function loadSheet(k){st[k]=1;inflight++;fetchImg(sheet(k)).then(()=>{st[k]=2;done++;paint()},()=>{st[k]=3}).finally(()=>{inflight--;pump()})}
function pump(){if(!started)return;const w=want/PER|0;
 while(inflight<2){let best=-1,bd=1e9;for(let k=0;k<NS;k++)if(!st[k]){const d=Math.abs(k-w)+(k<w?.5:0);if(d<bd){bd=d;best=k}}if(best<0)break;loadSheet(best)}
 const L=$('#heroLoad');if(done>=NS)L.style.opacity=0;else if(st[w]!==2&&want>0)L.textContent=`Loading the ${dev?dev.name:'film'}… ${Math.round(done/NS*100)}%`}
function paint(){if(!N)return;const im=$('#heroImg');let k=want/PER|0,i=want;
 if(st[k]!==2){
  if(k===0&&f0ok)i=-1;   // only frame 0 so far
  else{let best=-1,bd=1e9;for(let s=0;s<NS;s++)if(st[s]===2&&Math.abs(s-k)<bd){bd=Math.abs(s-k);best=s}
   if(best<0){if(!f0ok)return;i=-1}else{i=best<k?Math.min(N-1,best*PER+PER-1):best*PER;k=best}}}
 if(i<0){if(shown!=='f0'){shown='f0';im.src=f0();Object.assign(im.style,{width:'100%',height:'100%',left:'0',top:'0'})}return}
 const j=i-k*PER;if(shown===i+'')return;shown=i+'';const u=sheet(k);if(!im.src.endsWith(u))im.src=u;im.classList.add('on');
 Object.assign(im.style,{width:COLS*100+'%',height:ROWS*100+'%',left:-(j%COLS)*100+'%',top:-(j/COLS|0)*100+'%'})}
function startFilm(){if(!N||started)return;started=true;
 fetchImg(f0()).then(()=>{f0ok=true;$('#heroImg').classList.add('on');paint()},()=>{});
 // the remaining frames wait until the page itself has finished loading, so they never compete with it
 const go=()=>setTimeout(pump,150);document.readyState==='complete'?go():addEventListener('load',go,{once:true})}

/* ---------- layout as you scroll ---------- */
let raf=0;
function update(){if(!home())return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
 const hEl=$('#hero'),vh=innerHeight,W=innerWidth,tot=Math.max(1,hEl.offsetHeight-vh),y=scrollY,p=clamp01(y/tot),t=sm(p/.22),mobile=mob(),wide=W>=1000;
 document.body.classList.toggle('inHero',y<tot-2);
 $('#heroTitle').style.transform=`translate(-50%,${lerp(vh*(mobile?.16:.15),vh*.075,t)}px) scale(${lerp(1,mobile?.62:.46,t)})`;
 $('#heroSub').style.opacity=1-t*1.8;
 // the machine sits under the title, then takes over the screen (shifted right on wide screens to leave room for the words)
 const sh=wide?sm((p-.2)/.15):0,top=lerp(mobile?.44:.4,mobile?.18:.17,t)*vh,bot=lerp(mobile?.8:.86,mobile?.84:.88,t)*vh,cx=lerp(.5,.62,sh)*W,maxW=W*(mobile?1.02:lerp(.92,.7,sh));
 let h=bot-top,w=h*ASPECT;if(w>maxW){w=maxW;h=w/ASPECT}
 Object.assign($('#heroModel').style,{left:cx-w/2+'px',top:top+(bot-top-h)/2+'px',width:w+'px',height:h+'px'});
 $('#scrollHint').style.opacity=1-sm(p/.06);
 const words=$$('#heroWords>span');[.32,.42,.52].forEach((a,i)=>words[i].classList.toggle('on',p>a));$('#heroLine').classList.toggle('on',p>.6);$('#heroCap').classList.toggle('on',p>.7);
 // the film plays from 22% to 90% of the scroll
 want=Math.round(sm((p-.22)/.68)*(N-1));paint();pump()})}

/* ---------- starfield: 2D canvas, ~30 fps, only while the landing is on screen ---------- */
const ST={cv:$('#stars'),pts:[],mx:0,my:0,tx:0,ty:0,px:-1e4,py:-1e4,w:0,h:0,dpr:1,run:false,last:0};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function starsInit(){const c=ST.cv,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,1.5);
 if(w!==ST.w||h!==ST.h){ST.w=w;ST.h=h;ST.dpr=dpr;c.width=w*dpr|0;c.height=h*dpr|0;const k=Math.min(300,Math.round(w*h/4200));
  const tints=['255,255,255','255,240,215','205,220,255','255,226,180'];
  ST.pts=Array.from({length:k},()=>{const z=Math.random()**2.2;return{x:Math.random()*w,y:Math.random()*h,z,tw:Math.random()*TAU,sp:.6+Math.random()*1.6,c:tints[Math.random()*tints.length|0],ox:0,oy:0}})}
 wake()}
function wake(){if(ST.run)return;ST.run=true;requestAnimationFrame(loop)}
function loop(now){if(!home()||document.hidden||scrollY>=$('#hero').offsetHeight){ST.run=false;return}
 requestAnimationFrame(loop);if(now-ST.last<33)return;ST.last=now;
 const x=ST.cv.getContext('2d'),{w,h,dpr}=ST;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
 ST.mx+=(ST.tx-ST.mx)*.06;ST.my+=(ST.ty-ST.my)*.06;const sy=scrollY;
 for(const s of ST.pts){const depth=6+s.z*46;let X=s.x-ST.mx*depth,Y=s.y-ST.my*depth-sy*s.z*.08;X=((X%w)+w)%w;Y=((Y%h)+h)%h;
  const dx=X-ST.px,dy=Y-ST.py,d2=dx*dx+dy*dy;let tx=0,ty=0;if(d2<16000){const k=(1-d2/16000)*14*(.3+s.z),d=Math.sqrt(d2)||1;tx=dx/d*k;ty=dy/d*k}   // stars near the cursor glide aside
  s.ox+=(tx-s.ox)*.12;s.oy+=(ty-s.oy)*.12;X+=s.ox;Y+=s.oy;
  const a=reduce?.6+.4*s.z:(.28+.72*s.z)*(.7+.3*Math.sin(now*.0017*s.sp+s.tw)),r=.35+s.z*1.35;
  x.fillStyle=`rgba(${s.c},${a.toFixed(3)})`;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();
  if(s.z>.72){x.fillStyle=`rgba(${s.c},${(a*.12).toFixed(3)})`;x.beginPath();x.arc(X,Y,r*3.2,0,TAU);x.fill()}}
 if(reduce)ST.run=false}
addEventListener('pointermove',e=>{if(!home())return;ST.tx=e.clientX/innerWidth-.5;ST.ty=e.clientY/innerHeight-.5;const r=ST.cv.getBoundingClientRect();ST.px=e.clientX-r.left;ST.py=e.clientY-r.top;wake()},{passive:true});
addEventListener('scroll',()=>{if(home()){update();wake()}},{passive:true});
addEventListener('resize',()=>{if(home()){starsInit();update()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&home())wake()});

function init(){if(!home())return;startFilm();starsInit();update()}
window.HERO={init,update};
init();
})();
