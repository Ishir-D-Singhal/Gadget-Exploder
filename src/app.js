/* ===== ENGINEERING MUSEUM · engine + UI (ES module) ===== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let toastT;const toast=(m,cls)=>{const t=$('#toast');t.textContent=m;t.className=cls||'';void t.offsetWidth;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),1700)};
const showErr=m=>{$('#load').classList.add('off');$('#errTx').textContent=m;$('#err').classList.remove('off')};
const setLoad=(m,on=true)=>{if(m)$('#loadTx').textContent=m;$('#load').classList.toggle('off',!on)};

let THREE,OrbitControls,RoomEnvironment,RoundedBoxGeometry,EffectComposer,RenderPass,GTAOPass,OutputPass;
try{
 setLoad('Opening the workbench…');
 THREE=await import('three');
 ({OrbitControls}=await import('three/addons/controls/OrbitControls.js'));
 ({RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js'));
 ({RoundedBoxGeometry}=await import('three/addons/geometries/RoundedBoxGeometry.js'));
 try{[{EffectComposer},{RenderPass},{GTAOPass},{OutputPass}]=await Promise.all(['EffectComposer','RenderPass','GTAOPass','OutputPass'].map(n=>import(`three/addons/postprocessing/${n}.js`)))}catch(e){console.warn('post-processing unavailable',e)}
}catch(e){console.error(e);showErr('The 3D library (Three.js) could not be loaded from its CDN. Check your internet connection, then try again.');$('#errBtn').onclick=()=>location.reload();throw e}

/* ---------- exhibit copy ---------- */
const TAG={smartphone:['Lift the lid on how it works','What happens when you tap?'],dslr:['A mirror that moves in two milliseconds','What happens when you press the shutter?'],
cpu:['Where computation turns into heat','Where does the heat go?'],gpu:['Thousands of cores, one cooler','How does it stay cool under load?'],
robotarm:['Six joints, one precise hand','How does the arm move?'],drone:['Balanced on four columns of air','How does it stay level?'],
engine:['Four strokes, two revolutions','What happens in one cycle?'],brake:['Turning speed into heat','What happens when you brake?'],
turbofan:['Suck, squeeze, bang, blow','How does it make thrust?'],rocket:['A controlled fire, pointed one way','Where do the propellants go?'],
transformer:['Voltage, changed by magnetism','How does the voltage change?'],bldc:['A field that chases its magnets','What makes the rotor turn?'],
gearbox:['Trading speed for torque','How do the gears share the work?'],hydraulic:['Pascal’s law, put to work','How does pressure become force?'],
keyswitch:['Four millimetres of travel','What happens when you press a key?'],speaker:['Electricity, made audible','How does current become sound?'],
pacemaker:['A metronome for the heart','When does it fire a pulse?'],mri:['Imaging with magnets and radio','How does it see inside the body?'],
lidar:['Seeing with timed light','How does it build a 3D map?'],satellite:['A switchboard in orbit','How does it keep pointing?'],quantum:['Colder than deep space','How is a qubit controlled?']};
const FID={simplified:'Simplified model',proportioned:'Proportion-faithful model',conceptual:'Conceptual model'};
const FIDL={simplified:'Generated in code from primitives, with a mechanically meaningful layout and assembly order. It is not manufacturer CAD.',
 proportioned:'Generated in code; sizes follow typical real-world ratios (scaled up). Fine detail is simplified.',
 conceptual:'Generated in code to illustrate the operating principle; proportions and some internals are illustrative.'};
const DIFF=['','Introductory','Basic','Intermediate','Advanced','Expert'];
const ROOMS=Object.keys(CATS);
const sub=p=>(p.t[3]||'').split(/[,;.]/)[0].trim();

/* ---------- materials & geometry ---------- */
/* Procedural textures (generated once, shared). Deterministic so every visit looks the same. */
let _sd=11;const rnd=()=>(_sd=(_sd*16807)%2147483647)/2147483647;
const TX={};
const mkCanvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(key,w,h,f,srgb)=>{if(TX[key])return TX[key];const t=new THREE.CanvasTexture(mkCanvas(w,h,f));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;return TX[key]=t};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const TEX={
 brushed:()=>tex('brushed',512,512,(x,w,h)=>{_sd=3;x.fillStyle='rgb(205,205,205)';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const g=150+rnd()*105|0;x.fillStyle=`rgba(${g},${g},${g},.35)`;x.fillRect(rnd()*w-60,rnd()*h,60+rnd()*260,1)}}),
 speckle:()=>tex('speckle',256,256,(x,w,h)=>{_sd=5;x.fillStyle='rgb(220,220,220)';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const g=170+rnd()*85|0;x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(rnd()*w,rnd()*h,1.4,1.4)}}),
 pcbMap:()=>tex('pcb',1024,1024,(x,w,h)=>drawPCB(x,w,h,false),true),
 pcbBump:()=>tex('pcbB',1024,1024,(x,w,h)=>drawPCB(x,w,h,true)),
 die:()=>tex('die',512,512,(x,w,h)=>{_sd=9;x.fillStyle='#4d3f8f';x.fillRect(0,0,w,h);const cols=['#6b5bc0','#5a4aa8','#7d6fd0','#3f3478','#8a74c8','#b49a5a'];
  for(let gy=0;gy<4;gy++)for(let gx=0;gx<4;gx++){const X=14+gx*124,Y=14+gy*124;x.fillStyle=cols[(gx+gy*3)%cols.length];x.fillRect(X,Y,112,112);
   for(let k=0;k<26;k++){x.fillStyle=`rgba(255,255,255,${.04+rnd()*.08})`;x.fillRect(X+4+rnd()*100,Y+4+rnd()*100,4+rnd()*30,2+rnd()*10)}
   x.strokeStyle='rgba(255,230,160,.35)';x.lineWidth=1;for(let k=0;k<8;k++){x.beginPath();x.moveTo(X,Y+k*14+7);x.lineTo(X+112,Y+k*14+7);x.stroke()}}
  x.fillStyle='rgba(214,180,90,.9)';for(let i=0;i<32;i++){x.fillRect(2+i*16,1,8,6);x.fillRect(2+i*16,w-7,8,6);x.fillRect(1,2+i*16,6,8);x.fillRect(w-7,2+i*16,6,8)}},true),
 screen:()=>tex('screen',512,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1b2a6b');g.addColorStop(.45,'#5b3fb5');g.addColorStop(1,'#0f8f86');x.fillStyle=g;x.fillRect(0,0,w,h);
  const rg=x.createRadialGradient(w*.75,h*.25,10,w*.75,h*.25,w*.9);rg.addColorStop(0,'rgba(255,200,120,.45)');rg.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=rg;x.fillRect(0,0,w,h);
  x.fillStyle='rgba(255,255,255,.9)';x.font='600 30px Segoe UI,sans-serif';x.fillText('9:41',36,52);x.fillRect(w-96,30,50,20);
  x.font='200 120px Segoe UI,sans-serif';x.fillText('09:41',56,250);
  const ic=['#ff6b5a','#ffb340','#3fd17a','#38a7ff','#a46bff','#ff5fa2','#22c7c0','#f5f5f5','#ffd23f','#6b8cff','#ff8a3d','#5fe0a8'];
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){x.fillStyle=ic[(r*4+c)%ic.length];rr(x,48+c*110,420+r*130,82,82,22);x.fill()}
  x.fillStyle='rgba(255,255,255,.22)';rr(x,30,h-150,w-60,112,40);x.fill();for(let c=0;c<4;c++){x.fillStyle=ic[(c*5+2)%ic.length];rr(x,58+c*110,h-136,82,82,22);x.fill()}},true),
 /* 2x2 twill carbon-fibre weave: 16 tows per tile, each with a soft sheen across the fibres */
 carbon:()=>tex('carbon',512,512,(x,w,h)=>{_sd=11;const n=16,c=w/n;x.fillStyle='#15171b';x.fillRect(0,0,w,h);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const hz=((i+j)&3)<2,X=i*c,Y=j*c,g=hz?x.createLinearGradient(0,Y,0,Y+c):x.createLinearGradient(X,0,X+c,0);
   g.addColorStop(0,'#101215');g.addColorStop(.5,hz?'#3b3f47':'#2a2d33');g.addColorStop(1,'#101215');x.fillStyle=g;x.fillRect(X+.5,Y+.5,c-1,c-1);
   x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=1;for(let k=3;k<c;k+=4){x.beginPath();hz?(x.moveTo(X+1,Y+k),x.lineTo(X+c-1,Y+k)):(x.moveTo(X+k,Y+1),x.lineTo(X+k,Y+c-1));x.stroke()}}},true),
 lipo:()=>tex('lipo',1024,512,(x,w,h)=>{x.fillStyle='#17191f';x.fillRect(0,0,w,h);x.fillStyle='#f2a62e';x.fillRect(0,0,w,64);x.fillRect(0,h-40,w,40);
  x.fillStyle='#17191f';x.font='800 40px Segoe UI,sans-serif';x.fillText('HIGH DISCHARGE  ·  LiPo',28,46);
  x.fillStyle='#f2a62e';x.font='900 190px Segoe UI,sans-serif';x.fillText('6S',40,270);x.fillStyle='#fff';x.font='700 64px Segoe UI,sans-serif';x.fillText('1800 mAh',330,190);
  x.font='600 46px Segoe UI,sans-serif';x.fillStyle='#c9cfdb';x.fillText('22.2 V   ·   120C   ·   40 Wh',330,262);
  x.strokeStyle='#3a3f4c';x.lineWidth=3;x.strokeRect(40,320,w-80,110);x.fillStyle='#8d95a6';x.font='500 30px Segoe UI,sans-serif';
  ['Never charge unattended. Balance-charge only.','Do not puncture, short or overheat.'].forEach((t,i)=>x.fillText(t,64,366+i*44))},true),
 label:()=>tex('label',512,512,(x,w,h)=>{x.fillStyle='#efe3c4';x.fillRect(0,0,w,h);x.fillStyle='#1c2440';x.fillRect(0,0,w,70);x.fillStyle='#f2a62e';x.fillRect(0,70,w,8);
  x.fillStyle='#fff';x.font='800 40px Segoe UI,sans-serif';x.fillText('Li-ion  3.85V',24,50);x.fillStyle='#36415f';x.font='600 28px Segoe UI,sans-serif';
  ['4500 mAh  ·  17.3 Wh','Rechargeable polymer cell','Do not puncture or heat','Made for Engineering Museum'].forEach((s,i)=>x.fillText(s,24,140+i*48));
  x.strokeStyle='#36415f';x.lineWidth=4;for(let i=0;i<3;i++){x.beginPath();x.arc(80+i*110,420,34,0,TAU);x.stroke()}x.font='800 30px sans-serif';x.fillText('!',73,431);x.fillText('♻',293,431)},true)
};
function drawPCB(x,w,h,bump){_sd=21;x.fillStyle=bump?'#000':'#1d6a45';x.fillRect(0,0,w,h);
 if(!bump){const g=x.createRadialGradient(w/2,h/2,50,w/2,h/2,w*.75);g.addColorStop(0,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(0,0,0,.12)');x.fillStyle=g;x.fillRect(0,0,w,h)}
 x.lineCap='round';x.lineJoin='round';
 for(let i=0;i<150;i++){let px=rnd()*w,py=rnd()*h;x.strokeStyle=bump?'#999':`rgba(70,170,110,${.55+rnd()*.3})`;x.lineWidth=rnd()<.15?6:2.2;x.beginPath();x.moveTo(px,py);
  for(let s=0;s<4;s++){const L=30+rnd()*160,d=(rnd()*8|0)*Math.PI/4;px+=Math.cos(d)*L;py+=Math.sin(d)*L;x.lineTo(px,py)}x.stroke();
  x.fillStyle=bump?'#fff':'#d8ad55';x.beginPath();x.arc(px,py,5,0,TAU);x.fill();if(!bump){x.fillStyle='#103a26';x.beginPath();x.arc(px,py,2,0,TAU);x.fill()}}
 for(let i=0;i<46;i++){const X=rnd()*w,Y=rnd()*h,n=4+(rnd()*10|0),vert=rnd()<.5;x.fillStyle=bump?'#fff':'#e2b85e';for(let k=0;k<n;k++)vert?x.fillRect(X,Y+k*9,12,5):x.fillRect(X+k*9,Y,5,12)}
 if(!bump){x.strokeStyle='rgba(240,245,240,.75)';x.fillStyle='rgba(240,245,240,.8)';x.lineWidth=1.6;x.font='600 13px monospace';
  for(let i=0;i<40;i++){const X=rnd()*w,Y=rnd()*h,ww=18+rnd()*50,hh=10+rnd()*26;x.strokeRect(X,Y,ww,hh);x.fillText(['R','C','U','L','Q','D'][i%6]+(1+(rnd()*90|0)),X,Y-4)}}}
/* Material library: physically based (clearcoat, iridescence, brushed and speckled micro-surface). */
const MT={steel:{c:'#b3bdc9',m:.95,r:.3,rm:'brushed'},alu:{c:'#d0d7e0',m:.9,r:.34,rm:'speckle'},dark:{c:'#2b323d',m:.75,r:.36,rm:'speckle',cc:.35},black:{c:'#16191f',m:.1,r:.42,rm:'speckle',cc:.5},
glass:{c:'#d4eef7',m:0,r:.05,o:.22,cc:.8,ccr:.1,ior:1.5,env:1.2},screen:{c:'#05070f',m:0,r:.25,cc:.6,ccr:.12,map:'screen',em:'screen',ei:1.25},pcb:{c:'#ffffff',m:.05,r:.5,cc:.3,ccr:.45,map:'pcbMap',bump:'pcbBump',bs:.6},copper:{c:'#d0773d',m:1,r:.26,rm:'brushed'},gold:{c:'#e0b552',m:1,r:.2},
white:{c:'#eee9dd',m:0,r:.4,cc:.35,rm:'speckle'},red:{c:'#cf4a40',m:.35,r:.35,cc:.9,ccr:.08},blue:{c:'#3463d0',m:.35,r:.35,cc:.9,ccr:.08},orange:{c:'#ec9150',m:.3,r:.38,cc:.8,ccr:.1},rubber:{c:'#1c1e22',m:0,r:.88,rm:'speckle',bump:'speckle',bs:.3},
silicon:{c:'#ffffff',m:.55,r:.22,map:'die',ir:.9,cc:.5},shell:{c:'#a9bccb',m:.15,r:.2,o:.18,cc:.4,ccr:.3},mirror:{c:'#eef4ff',m:1,r:.02},batt:{c:'#ffffff',m:.05,r:.55,map:'label',cc:.2},backglass:{c:'#e6b8a4',m:.1,r:.12,cc:1,ccr:.04},
cyan:{c:'#7fd8c8',e:'#7fd8c8',ei:.9},
carbon:{c:'#ffffff',m:.35,r:.38,map:'carbon',cc:1,ccr:.08},anod:{c:'#e8742a',m:.85,r:.3,rm:'speckle',cc:.25},propO:{c:'#f07c2c',m:.05,r:.3,cc:.8,ccr:.1},
lens:{c:'#070a12',m:.3,r:.04,cc:1,ccr:0,ir:1,env:1.4},ledR:{c:'#ff6a5a',e:'#ff2a1a',ei:1.6},ledW:{c:'#ffffff',e:'#e8f4ff',ei:1.4},yellow:{c:'#e9bf2c',m:0,r:.42,cc:.3},lipo:{c:'#ffffff',m:.05,r:.4,map:'lipo',cc:.7,ccr:.1},fluid:{c:'#5aa0d8',m:0,r:.08,o:.45,cc:1},silver:{c:'#e3e8ee',m:.95,r:.26,rm:'brushed'}};
const mkMat=k=>{let d=MT[k];if(!d)d=(typeof k==='string'&&k[0]==='#')?{c:k,m:.35,r:.42,cc:.35,rm:'speckle'}:MT.steel;
 const m=new THREE.MeshPhysicalMaterial({color:d.c,metalness:d.m??.4,roughness:d.r??.5});
 if(d.rm)m.roughnessMap=TEX[d.rm]();if(d.map)m.map=TEX[d.map]();if(d.bump){m.bumpMap=TEX[d.bump]();m.bumpScale=d.bs||1}
 if(d.cc){m.clearcoat=d.cc;m.clearcoatRoughness=d.ccr??.18}if(d.ir){m.iridescence=d.ir;m.iridescenceIOR=1.6;m.iridescenceThicknessRange=[200,600]}if(d.ior)m.ior=d.ior;if(d.env)m.envMapIntensity=d.env;
 if(d.e){m.emissive=new THREE.Color(d.e);m.emissiveIntensity=d.ei||1}if(d.em){m.emissive=new THREE.Color('#ffffff');m.emissiveMap=TEX[d.em]();m.emissiveIntensity=d.ei||1}
 if(d.o){m.transparent=true;m.opacity=d.o;m.depthWrite=false}return m};
class HX extends THREE.Curve{constructor(R,n,h){super();this.R=R;this.n=n;this.h=h}getPoint(t,o=new THREE.Vector3()){const a=t*this.n*TAU;return o.set(this.R*Math.cos(a),(t-.5)*this.h,this.R*Math.sin(a))}}
/* round every interior corner of a 2D profile with a small curve, so lathed parts catch soft highlights */
const fillet=(pts,rad,n=4)=>{const out=[pts[0]];
 for(let i=1;i<pts.length-1;i++){const p=pts[i],a=pts[i-1],b=pts[i+1],v1=[a[0]-p[0],a[1]-p[1]],v2=[b[0]-p[0],b[1]-p[1]],l1=Math.hypot(...v1),l2=Math.hypot(...v2),r=Math.min(rad,l1*.45,l2*.45);
  if(r<1e-6){out.push(p);continue}const s=[p[0]+v1[0]/l1*r,p[1]+v1[1]/l1*r],e=[p[0]+v2[0]/l2*r,p[1]+v2[1]/l2*r];
  for(let k=0;k<=n;k++){const t=k/n,u=1-t;out.push([u*u*s[0]+2*u*t*p[0]+t*t*e[0],u*u*s[1]+2*u*t*p[1]+t*t*e[1]])}}
 out.push(pts[pts.length-1]);return out.map(q=>new THREE.Vector2(Math.max(0,q[0]),q[1]))};
const roundCyl=(rt,rb,h,seg)=>{const y=h/2,f=Math.min(Math.max(Math.min(rt,rb),.0001),h)*.16;
 const pts=rt<1e-4?[[0,-y],[rb,-y],[0,y]]:rb<1e-4?[[0,-y],[rt,y],[0,y]]:[[0,-y],[rb,-y],[rt,y],[0,y]];return new THREE.LatheGeometry(fillet(pts,f),seg)};
const thickTube=(rt,rb,h,seg)=>{const y=h/2,w=Math.max(Math.min(rt,rb)*.045,.004),f=w*.45;
 return new THREE.LatheGeometry(fillet([[rb-w+(rt-rb)*.5,0],[rb-w,-y],[rb,-y],[rt,y],[rt-w,y],[rb-w+(rt-rb)*.5,0.0001]],f,3),seg)};
const gearGeo=(r,n,w)=>{const sh=new THREE.Shape(),st=TAU/n,th=r*.13,ro=r+th;let first=true;
 const P2=(rad,ang)=>{const x=rad*Math.cos(ang),y=rad*Math.sin(ang);if(first){sh.moveTo(x,y);first=false}else sh.lineTo(x,y)};
 for(let i=0;i<n;i++){const a=i*st;
  for(let k=0;k<=3;k++)P2(r,a-st*.5+st*.24*k/3);                                    // root land
  for(let k=1;k<=4;k++){const u=k/4;P2(r+th*u,a-st*(.26-.14*(1-(1-u)*(1-u))))}      // rising flank (slightly convex)
  for(let k=1;k<=2;k++)P2(ro,a-st*.12+st*.24*k/2);                                   // tip land
  for(let k=3;k>=0;k--){const u=k/4;P2(r+th*u,a+st*(.26-.14*(1-(1-u)*(1-u))))}}     // falling flank
 const hub=new THREE.Path();hub.absarc(0,0,r*.24,0,TAU,true);sh.holes.push(hub);
 if(n>=28)for(let k=0;k<6;k++){const a=k*TAU/6+st/2,hp=new THREE.Path();hp.absarc(Math.cos(a)*r*.6,Math.sin(a)*r*.6,r*.15,0,TAU,true);sh.holes.push(hp)}
 const bt=Math.min(w*.14,r*.03),bs=Math.min(bt,th*.22),dp=Math.max(w-2*bt,w*.3);
 const g=new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:true,bevelThickness:bt,bevelSize:bs,bevelSegments:2,curveSegments:10});g.translate(0,0,-dp/2);return g};
/* bladed rotor: each blade is a twisted, cambered airfoil with a rounded knife-edge tip */
const rotorGeo=(hub,tip,n,chord,o={})=>{const D=Math.PI/180,pr=(o.pr??55)*D,pt=(o.pt??22)*D,th=o.th??.08,cb=o.cb??.07,sw=o.sw??0,ct=o.ct??1,sm=tip-hub<.5,S=sm?8:16,C=sm?8:14;
 const pos=[],uv=[],idx=[];
 for(let b=0;b<n;b++){const phi0=b*TAU/n;
  for(const side of[1,-1]){const base=pos.length/3;
   for(let i=0;i<=S;i++){const u=i/S,R=hub*.96+(tip-hub*.96)*u,tipR=Math.sqrt(Math.max(0,1-Math.pow(u,10))),c=chord*(1+(ct-1)*u)*(.35+.65*tipR),be=pr+(pt-pr)*u,phi=phi0+sw*u*u;
    const cp=Math.cos(phi),sp=Math.sin(phi),cB=Math.cos(be),sB=Math.sin(be);
    const cd=[-sp*cB,sB,cp*cB],nd=[sp*sB,cB,-cp*sB];
    for(let j=0;j<=C;j++){const v=-Math.cos(Math.PI*j/C),w=1-v*v,off=cb*c*w+side*th*c*.5*Math.pow(w,.7)*(.25+.75*tipR);
     pos.push(cp*R+cd[0]*v*c/2+nd[0]*off,cd[1]*v*c/2+nd[1]*off,sp*R+cd[2]*v*c/2+nd[2]*off);uv.push(u,(v+1)/2)}}
   for(let i=0;i<S;i++)for(let j=0;j<C;j++){const a=base+i*(C+1)+j,b2=a+C+1;side>0?idx.push(a,b2,a+1,a+1,b2,b2+1):idx.push(a,a+1,b2,a+1,b2+1,b2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g};
/* extrude a 2D outline along local Y with a soft bevel (outline is shrunk by the bevel so sizes stay true) */
const extrudeY=(sh,t,curve=48)=>{const bt=t*.16,bs=bt*.85,dp=t-2*bt;const g=new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:true,bevelThickness:bt,bevelSize:bs,bevelSegments:3,curveSegments:curve});g.translate(0,0,-dp/2);g.rotateX(-Math.PI/2);return g};
const discGeo=(ro,ri,t,o={})=>{const sh=new THREE.Shape(),bs=t*.16*.85;sh.absarc(0,0,ro-bs,0,TAU,false);if(ri>0){const h=new THREE.Path();h.absarc(0,0,ri+bs,0,TAU,true);sh.holes.push(h)}
 for(const q of o.holes||[])for(let k=0;k<q.n;k++){const a=(k+(q.off||0))*TAU/q.n,p=new THREE.Path();p.absarc(Math.cos(a)*q.ring,Math.sin(a)*q.ring,q.r+bs,0,TAU,true);sh.holes.push(p)}
 return extrudeY(sh,t,64)};
const SEG=72;
/* display geometry: bevelled, smooth, high-resolution */
const geoFor=s=>{const a=s.a;switch(s.k){
 case'box':{const mn=Math.min(a[0],a[1],a[2]),mx=Math.max(a[0],a[1],a[2]),rad=Math.min(mn*.24,mx*.035);return rad>mn*.02&&mx>.12?new RoundedBoxGeometry(a[0],a[1],a[2],mx<.5?1:mn>mx*.08?3:2,rad):new THREE.BoxGeometry(...a)}
 case'cyl':{const R=Math.max(a[0],a[1]);return a[3]&&a[3]<=12?new THREE.CylinderGeometry(a[0],a[1],a[2],a[3]):roundCyl(a[0],a[1],a[2],R<.08?16:R<.3?36:SEG)}
 case'tube':return thickTube(a[0],a[1],a[2],Math.max(a[0],a[1])<.5?40:SEG);
 case'sph':return a[0]<.2?new THREE.SphereGeometry(a[0],20,14):new THREE.SphereGeometry(a[0],56,36);
 case'tor':return new THREE.TorusGeometry(a[0],a[1],a[1]<.04?10:20,a[0]<.25?36:a[0]<1?72:120);
 case'lathe':return new THREE.LatheGeometry(a[0].map(p=>new THREE.Vector2(p[0],p[1])),96);
 case'gear':return gearGeo(...a);
 case'rotor':return rotorGeo(...a);
 case'disc':return discGeo(...a);
 case'prism':{const sh=new THREE.Shape(a[0].map(q=>new THREE.Vector2(q[0],q[1]))),bs=a[1]*.16*.85;for(const h of a[2]||[]){const pa=new THREE.Path();if(typeof h[0]==='number')pa.absarc(h[0],h[1],h[2]+bs,0,TAU,true);else pa.setFromPoints(h.map(q=>new THREE.Vector2(q[0],q[1])));sh.holes.push(pa)}return extrudeY(sh,a[1],20)}
 case'helix':return new THREE.TubeGeometry(new HX(a[0],a[2],a[3]),Math.ceil(a[2]*64),a[1],12,false);
 case'path':{const c=new THREE.CatmullRomCurve3(a[0].map(p=>new THREE.Vector3(...p))),L=c.getLength();return new THREE.TubeGeometry(c,Math.round(Math.min(180,Math.max(12,L/a[1]*1.6,a[0].length*6))),a[1],a[1]<.03?8:12,false)}
 default:throw new Error('Unknown shape '+s.k)}};
/* safety net: a zero-length normal turns into NaN in the shader, and the AO blur would smear it across the screen */
const fixNormals=g=>{const n=g.attributes.normal;if(!n)return g;const a=n.array;for(let i=0;i<a.length;i+=3){const l=Math.hypot(a[i],a[i+1],a[i+2]);if(!(l>1e-8)){a[i]=0;a[i+1]=1;a[i+2]=0}else if(Math.abs(l-1)>1e-3){a[i]/=l;a[i+1]/=l;a[i+2]/=l}}n.needsUpdate=true;return g};
/* outline geometry for the cross-section view: the plain primitive, so edges stay clean */
const edgeFor=s=>{const a=s.a;switch(s.k){
 case'box':return new THREE.BoxGeometry(...a);
 case'cyl':return new THREE.CylinderGeometry(a[0],a[1],a[2],a[3]&&a[3]<=12?a[3]:32);
 case'tube':return new THREE.CylinderGeometry(a[0],a[1],a[2],32,1,true);
 case'sph':return new THREE.SphereGeometry(a[0],16,10);
 case'tor':return new THREE.TorusGeometry(a[0],a[1],8,32);
 case'lathe':return new THREE.LatheGeometry(a[0].map(p=>new THREE.Vector2(p[0],p[1])),32);
 case'gear':return geoFor(s);
 case'disc':return new THREE.CylinderGeometry(a[0],a[0],a[2],32);
 default:return null}};

/* ---------- model builder (pure) ---------- */
/* local transform of one shape inside its part */
const shapeMatrix=(s,ab)=>new THREE.Matrix4().compose(new THREE.Vector3(s.p[0]-ab[0],s.p[1]-ab[1],s.p[2]-ab[2]),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(s.r||[0,0,0]))),new THREE.Vector3(1,1,1));
/* join many small geometries into one (position, normal, uv, index), so a part made of hundreds of pieces is a handful of draw calls */
const mergeGeos=gs=>{let nv=0,ni=0;for(const g of gs){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=new Uint32Array(ni);let ov=0,oi=0;
 for(const g of gs){const c=g.attributes.position.count;pos.set(g.attributes.position.array.subarray(0,c*3),ov*3);if(g.attributes.normal)nor.set(g.attributes.normal.array.subarray(0,c*3),ov*3);if(g.attributes.uv&&g.attributes.uv.itemSize===2)uv.set(g.attributes.uv.array.subarray(0,c*2),ov*2);
  if(g.index){const a=g.index.array;for(let i=0;i<a.length;i++)idx[oi++]=a[i]+ov}else for(let i=0;i<c;i++)idx[oi++]=i+ov;ov+=c;g.dispose()}
 const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(pos,3));m.setAttribute('normal',new THREE.BufferAttribute(nor,3));m.setAttribute('uv',new THREE.BufferAttribute(uv,2));m.setIndex(new THREE.BufferAttribute(idx,1));m.computeBoundingSphere();return m};
const edgeMat=()=>new THREE.LineBasicMaterial({color:0xf3dfa6,transparent:true,opacity:.5,depthWrite:false});
function buildModel(d){
 const parts=d.make(),root=new THREE.Group(),map={},meshes=[];
 for(const p of parts){p.g=new THREE.Group();p.a=new THREE.Group();p.vis=new THREE.Group();p.g.add(p.a);p.a.add(p.vis);p.meshes=[];p.subs={};map[p.id]=p}
 for(const p of parts){
  const par=p.par?map[p.par]:null,pp=par?par.pv:[0,0,0],ab=p.pv;
  p.g.position.set(ab[0]-pp[0],ab[1]-pp[1],ab[2]-pp[2]);p.base=p.g.position.clone();(par?par.a:root).add(p.g);
  /* shapes tagged s.g go into a named sub-group (e.g. a motor bell that spins inside its static stator) */
  const holderOf=s=>{if(!s.g)return p.vis;if(!p.subs[s.g]){const g=new THREE.Group();p.vis.add(g);p.subs[s.g]=g}return p.subs[s.g]};
  const addMesh=(geo,mk,dbl,parent,eLines,s)=>{const mat=mkMat(mk);if(dbl)mat.side=THREE.DoubleSide;
   const m=new THREE.Mesh(geo,mat);if(s){m.position.set(s.p[0]-ab[0],s.p[1]-ab[1],s.p[2]-ab[2]);if(s.r)m.rotation.set(...s.r)}
   const soft=!!(MT[mk]&&MT[mk].o);m.castShadow=!soft;m.receiveShadow=!soft;
   m.userData={part:p,soft,e0:mat.emissive.getHex(),ei0:mat.emissiveIntensity,o0:mat.opacity,t0:mat.transparent,dw0:mat.depthWrite,p0:m.position.clone(),r0:m.rotation.clone()};
   if(eLines){const e=new THREE.LineSegments(eLines,edgeMat());e.visible=false;m.add(e)}
   parent.add(m);p.meshes.push(m);meshes.push(m)};
  if(p.mg){const B=new Map();
   for(const s of p.s){const dbl=s.k==='lathe'||s.k==='rotor',key=(s.g||'')+'|'+s.m+'|'+dbl;if(!B.has(key))B.set(key,{s0:s,dbl,list:[]});B.get(key).list.push(s)}
   for(const b of B.values()){const gs=[],ep=[];
    for(const s of b.list){const mx=shapeMatrix(s,ab),g=fixNormals(geoFor(s));g.applyMatrix4(mx);gs.push(g);
     const eg=s.k!=='helix'&&s.k!=='path'?edgeFor(s):null;if(eg){const E=new THREE.EdgesGeometry(eg,28);E.applyMatrix4(mx);ep.push(E.attributes.position.array);E.dispose();if(!eg.attributes||eg!==g)eg.dispose()}}
    let lines=null;if(ep.length){const n=ep.reduce((a,x)=>a+x.length,0),arr=new Float32Array(n);let o=0;for(const x of ep){arr.set(x,o);o+=x.length}lines=new THREE.BufferGeometry();lines.setAttribute('position',new THREE.BufferAttribute(arr,3))}
    addMesh(mergeGeos(gs),b.s0.m,b.dbl,holderOf(b.s0),lines,null)}
  }else for(const s of p.s){
   const geo=fixNormals(geoFor(s));
   const eg=s.k!=='helix'&&s.k!=='path'?edgeFor(s):null;let lines=null;if(eg){lines=new THREE.EdgesGeometry(eg,28);if(eg!==geo)eg.dispose()}
   addMesh(geo,s.m,s.k==='lathe'||s.k==='rotor',holderOf(s),lines,s)}}
 const holder=new THREE.Group();holder.add(root);if(d.rot)holder.rotation.set(...d.rot);return{d,parts,map,root:holder,inner:root,meshes}}
const EXK=1.3;
const setExplode=(M,f)=>{for(const p of M.parts)p.g.position.set(p.base.x+p.ex[0]*f*EXK,p.base.y+p.ex[1]*f*EXK,p.base.z+p.ex[2]*f*EXK)};
const disposeObj=o=>{o.traverse(c=>{if(c.geometry)c.geometry.dispose();if(c.material)(Array.isArray(c.material)?c.material:[c.material]).forEach(m=>m.dispose())})};

/* ---------- renderer / scene ---------- */
const cv=$('#cv'),stageEl=$('#stage');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){showErr('WebGL is not available in this browser, so the 3D exhibits cannot be shown.');throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.75;
const cam=new THREE.PerspectiveCamera(34,1,.1,500);cam.position.set(8,6,9);
const controls=new OrbitControls(cam,cv);controls.enableDamping=true;controls.dampingFactor=.08;controls.screenSpacePanning=true;controls.autoRotateSpeed=.9;
scene.add(new THREE.HemisphereLight(0xffffff,0xc9d3e6,.7));
const spot=new THREE.SpotLight(0xfff4e0,55,0,.6,.65,1.2);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0004;spot.shadow.normalBias=.03;scene.add(spot,spot.target);
const fill=new THREE.DirectionalLight(0xd6e2ff,.8);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffffff,1.4);scene.add(rim);
/* post-processing: multisampled HDR target -> ground-truth ambient occlusion -> tone mapping */
let composer=null,gtao=null;const Q={ao:store.get('ae.ao',true),slow:0,n:0};
if(EffectComposer&&GTAOPass){try{
 composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));
 composer.addPass(new RenderPass(scene,cam));
 gtao=new GTAOPass(scene,cam,4,4);gtao.blendIntensity=.95;
 gtao.overrideVisibility=function(){const c=this._visibilityCache;scene.traverse(o=>{c.set(o,o.visible);if(o.isPoints||o.isLine||o.isSprite||(o.isMesh&&o.material&&(o.material.transparent||o.material.isShadowMaterial)))o.visible=false})};
 composer.addPass(gtao);composer.addPass(new OutputPass());
}catch(e){console.warn('AO disabled',e);composer=null}}
const draw=()=>{if(composer&&Q.ao)composer.render();else renderer.render(scene,cam)};
const stage=new THREE.Group();scene.add(stage);
const fxGroup=new THREE.Group();scene.add(fxGroup);
const lineGroup=new THREE.Group();scene.add(lineGroup);

/* ---------- FX helpers passed to simulations ---------- */
const F={
 flow(fn,n,color,size,speed){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({color,size:size*1.1,transparent:true,opacity:.95,depthWrite:false}));o.frustumCulled=false;fxGroup.add(o);
  const f={isFlow:true,obj:o,phase:0,speed:speed||0,update(dt){this.phase+=this.speed*dt;const a=g.attributes.position.array;for(let i=0;i<n;i++){const p=fn(fr(i/n+this.phase),i,n);a[i*3]=p[0];a[i*3+1]=p[1];a[i*3+2]=p[2]}g.attributes.position.needsUpdate=true}};f.update(0);return f},
 glowMesh(m,c,k){m.userData.gl=k>0?{c,k}:null;applyEm(m)},
 glow(part,c,k){for(const m of part.meshes)F.glowMesh(m,c,k)},
 glowSphere(r,c){const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.7,depthWrite:false}));m.visible=false;fxGroup.add(m);return m},
 ring(c){const m=new THREE.Mesh(new THREE.RingGeometry(.94,1,64),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}));fxGroup.add(m);return m},
 arrow(c){const a=new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(),1.4,c,.35,.2);fxGroup.add(a);return a},
 line(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xff6a50}));l.frustumCulled=false;fxGroup.add(l);
  return{obj:l,set(p){const a=g.attributes.position.array;a[0]=p[0][0];a[1]=p[0][1];a[2]=p[0][2];a[3]=p[1][0];a[4]=p[1][1];a[5]=p[1][2];g.attributes.position.needsUpdate=true}}},
 points(pos,ang,c){const n=ang.length,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const col=new Float32Array(n*3);g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({size:.14,vertexColors:true,transparent:true,depthWrite:false}));o.frustumCulled=false;fxGroup.add(o);const b=new THREE.Color(c),w0=new THREE.Color('#dfe5ef');
  return{obj:o,light(th){for(let i=0;i<n;i++){const d=(((th-ang[i])%TAU)+TAU)%TAU,k=Math.exp(-d*1.1);col[i*3]=w0.r+(b.r-w0.r)*k;col[i*3+1]=w0.g+(b.g-w0.g)*k;col[i*3+2]=w0.b+(b.b-w0.b)*k}g.attributes.color.needsUpdate=true}}},
 bloch(x,y){const gr=new THREE.Group();gr.position.set(x,y,0);
  gr.add(new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0xd8b468,wireframe:true,transparent:true,opacity:.2})));
  for(const d of[[1,0,0],[0,1,0],[0,0,1]])gr.add(new THREE.ArrowHelper(new THREE.Vector3(...d),new THREE.Vector3(),1.25,0x5d776c,.1,.06));
  const ar=new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(),1,0xffd27a,.25,.15);gr.add(ar);fxGroup.add(gr);
  return{obj:gr,setState(a){ar.setDirection(new THREE.Vector3(0,Math.cos(a),Math.sin(a)))}}}
};

/* ---------- state ---------- */
const S={dev:null,M:null,sel:null,hov:null,mode:'free',xray:false,exVal:0,exF:0,iso:null,hidden:new Set(),X:null,labels:true,userRot:false,
 sim:{play:true,speed:1,t:0},tour:{i:0,t:0,play:true},q:'',room:'all',diff:'',fav:new Set(store.get('ae.fav',[])),recent:store.get('ae.recent',[]),seen:store.get('ae.seen',{}),
 disc:store.get('ae.disc',{}),thumbs:{},order:[],why:false,wasApart:false,stepIdx:-1,ro:''};
const byId=id=>DEVICES.find(d=>d.id===id);
for(const d of DEVICES){try{d.n=d.make().length}catch(e){d.n=0}}
let lastIn=performance.now(),tw=null,dirty=true,shadowDirty=true,plinth=null,fitInfo=null,viewDir=new THREE.Vector3(1,.7,1.1).normalize();
const GOLD=0xf2a62e,PER=3.2;
const fs1=s=>{s=s||'';const m=s.match(/^.*?[.!?](\s|$)/);return(m?m[0]:s).trim()};
const shortName=d=>{const w=d.name.split(' ').pop();return/^[A-Z][a-z]+$/.test(w)?w.toLowerCase():w};
const question=d=>(TAG[d.id]||[])[1]||'How does it work?';
const mob=()=>innerWidth<=860;

function applyEm(m){const u=m.userData,mt=m.material;
 if(u.gl){mt.emissive.set(u.gl.c);mt.emissiveIntensity=u.gl.k}
 else if(u.part===S.sel){mt.emissive.set(GOLD);mt.emissiveIntensity=.5}
 else if(u.part===S.hov){mt.emissive.set(GOLD);mt.emissiveIntensity=.22}
 else{mt.emissive.setHex(u.e0);mt.emissiveIntensity=u.ei0}dirty=true}
function applyXray(){if(!S.M)return;for(const m of S.M.meshes){const u=m.userData,mt=m.material,sel=S.sel===u.part;
  if(S.xray){mt.transparent=true;mt.opacity=sel?.92:(u.o0<1?Math.min(u.o0,.1):.14);mt.depthWrite=sel&&u.o0===1;m.children.forEach(c=>{c.visible=true;c.material.opacity=sel?.95:.45})}
  else{mt.transparent=u.t0;mt.opacity=u.o0;mt.depthWrite=u.dw0;m.children.forEach(c=>c.visible=false)}mt.needsUpdate=true}
 shadowDirty=dirty=true}
let pickables=[];
const partVisible=p=>!S.hidden.has(p.id)&&(!S.iso||S.iso===p.id);
function applyVis(){if(!S.M)return;pickables=[];for(const p of S.M.parts){const v=partVisible(p);p.vis.visible=v;if(v)pickables.push(...p.meshes)}
 $$('.plac').forEach(el=>{const q=S.M.map[el.dataset.p];if(q)el.classList.toggle('off',!partVisible(q))});shadowDirty=dirty=true}
const partOf=id=>S.M&&S.M.map[id];

/* ---------- camera ---------- */
function measure(M){M.root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(M.root);setExplode(M,1);M.root.updateMatrixWorld(true);const e=new THREE.Box3().setFromObject(M.root).union(b);setExplode(M,0);M.root.updateMatrixWorld(true);
 return{b,e,c:e.getCenter(new THREE.Vector3()),r:e.getSize(new THREE.Vector3()).length()/2,rc:b.getCenter(new THREE.Vector3()),rr:b.getSize(new THREE.Vector3()).length()/2}}
function distFor(r){const w=stageEl.clientWidth||1000,vf=THREE.MathUtils.degToRad(cam.fov/2);const side=S.labels&&!mob()?Math.min(.55,420/w):0;
 const hf=Math.atan(Math.tan(vf)*cam.aspect);const k=S.M?exK():0;return Math.max(r/Math.sin(vf)*(1.32-.6*k),r/(Math.tan(hf)*Math.max(.4,1-side))*(1.18-.38*k))}
function poseFor(dir,c,r){return c.clone().addScaledVector(dir.clone().normalize(),distFor(r))}
function flyTo(pos,tgt,dur=1){tw={p0:cam.position.clone(),t0:controls.target.clone(),p1:pos,t1:tgt,k:0,dur};dirty=true}
const exK=()=>Math.min(1,S.exVal/100);
const fitR=()=>fitInfo.rr+(fitInfo.r-fitInfo.rr)*exK();
const tgtCenter=()=>fitInfo.rc.clone().lerp(fitInfo.c,exK()).add(new THREE.Vector3(0,-fitR()*.04,0));
function goView(dir){if(!fitInfo)return;viewDir.copy(dir).normalize();flyTo(poseFor(viewDir,tgtCenter(),fitR()),tgtCenter())}
const VIEWS={iso:new THREE.Vector3(1,.62,1.15),front:new THREE.Vector3(0,.08,1),side:new THREE.Vector3(1,.08,0),top:new THREE.Vector3(0,1,.001)};
let relayT,az0=0;
// plain wheel scrolls the page; Ctrl/⌘ + wheel (or any wheel in focus / fullscreen) zooms the model
stageEl.addEventListener('wheel',e=>{controls.enableZoom=e.ctrlKey||e.metaKey||document.body.classList.contains('focus')||!!document.fullscreenElement||stageEl.classList.contains('fs');if(!controls.enableZoom&&!S.zoomTip){S.zoomTip=1;toast('Hold Ctrl and scroll to zoom the model')}},{capture:true,passive:true});
controls.addEventListener('start',()=>{tw=null;lastIn=performance.now();az0=controls.getAzimuthalAngle()});controls.addEventListener('change',()=>{dirty=true});
controls.addEventListener('end',()=>{clearTimeout(relayT);relayT=setTimeout(layoutPlacards,350);const da=Math.abs(controls.getAzimuthalAngle()-az0);if(da>.7&&da<TAU-.7)unlock('spin')});

/* ---------- opening an exhibit ---------- */
let opening=0;
async function openDevice(id,{mode}={}){
 const d=byId(id);if(!d)return;const tk=++opening;openDrawer(false);
 stageEl.classList.add('swap');setLoad('Setting out the '+d.name.toLowerCase()+'…');$('#err').classList.add('off');await new Promise(r=>setTimeout(r,260));
 if(tk!==opening)return;
 try{
  simStop();
  if(S.M){stage.remove(S.M.root);disposeObj(S.M.root);lineGroup.clear()}
  if(plinth){stage.remove(plinth);disposeObj(plinth);plinth=null}
  fxGroup.children.slice().forEach(c=>{fxGroup.remove(c);disposeObj(c)});
  $('#plq').innerHTML='';$('#plq').dataset.sig='';$('#lines').innerHTML='';
  const M=buildModel(d);
  Object.assign(S,{dev:d,M,sel:null,hov:null,iso:null,hidden:new Set(),X:null,xray:false,exF:0,mode:'free',wasApart:false,stepIdx:-1,ro:''});S.tour={i:0,t:0,play:true};S.sim.t=0;S.sim.play=true;
  SC.h=[[],[],[]];SC.lab=['','',''];
  stage.add(M.root);fitInfo=measure(M);
  for(const p of M.parts){const b=new THREE.Box3().setFromObject(p.vis);p.lc=p.vis.worldToLocal(b.getCenter(new THREE.Vector3()))}
  const R=fitInfo.r,e=fitInfo.e,low=Math.min(e.min.y,fitInfo.b.min.y)-R*.08;
  const bb=fitInfo.b,fw=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z,R*.45)*1.08,ph=R*.1;
  plinth=new THREE.Group();
  const body=new THREE.Mesh(new RoundedBoxGeometry(fw,ph,fw,4,ph*.22),new THREE.MeshPhysicalMaterial({color:'#e9edf4',roughness:.55,metalness:0,clearcoat:.5,clearcoatRoughness:.35,roughnessMap:TEX.speckle()}));body.position.y=-ph/2;body.receiveShadow=true;body.castShadow=true;
  const trim=new THREE.Mesh(new RoundedBoxGeometry(fw*1.008,ph*.08,fw*1.008,2,ph*.03),new THREE.MeshPhysicalMaterial({color:'#1c2440',roughness:.3,metalness:.2,clearcoat:.8}));trim.position.y=-ph*.2;
  const shadowCatch=new THREE.Mesh(new THREE.PlaneGeometry(fw*6,fw*6),new THREE.ShadowMaterial({opacity:.14}));shadowCatch.rotation.x=-H;shadowCatch.position.y=-ph+.002;shadowCatch.receiveShadow=true;
  plinth.add(body,trim,shadowCatch);plinth.position.set(fitInfo.rc.x,low,fitInfo.rc.z);stage.add(plinth);
  const c=fitInfo.c;spot.position.set(c.x+R*.25,c.y+R*3.2,c.z+R*.5);spot.target.position.copy(c);spot.target.updateMatrixWorld();spot.distance=R*12;spot.intensity=55*Math.max(1,(R/4)**2);
  const sc=spot.shadow.camera;sc.near=R*.5;sc.far=R*8;sc.updateProjectionMatrix();fill.position.set(c.x-R*2,c.y+R*.6,c.z+R*2);rim.position.set(c.x-R*1.6,c.y+R*1.8,c.z-R*2.6);
  if(gtao){gtao.updateGtaoMaterial({radius:R*.09,thickness:R*.08,distanceExponent:1.4,scale:1.1,samples:16});gtao.updatePdMaterial({radius:6,rings:2,samples:16})}
  cam.near=R/60;cam.far=R*60;cam.updateProjectionMatrix();controls.minDistance=R*.2;controls.maxDistance=R*8;
  viewDir.copy(d.view?new THREE.Vector3(...d.view):VIEWS.iso).normalize();
  setExVal(0,true);const tc=tgtCenter();cam.position.copy(poseFor(viewDir,tc,fitInfo.rr*1.6));controls.target.copy(tc);controls.update();goView(viewDir);
  applyVis();applyXray();setExplode(M,0);
  S.recent=[id,...S.recent.filter(x=>x!==id)].slice(0,8);store.set('ae.recent',S.recent);history.replaceState(null,'','#'+id);
  const room=ROOMS.indexOf(d.cat)+1;
  $('#sRoom').textContent=`ROOM ${room} · ${CATS[d.cat].toUpperCase()}`;$('#sName').textContent=d.name;$('#sTag').textContent=(TAG[d.id]||['Lift the lid on how it works'])[0]+'. Poke it, spin it, take it apart.';
  $('#sFid').textContent=FID[d.fid];$('#sFid').title=FIDL[d.fid];
  $('#sDiff').innerHTML=`${[1,2,3,4,5].map(i=>`<i class="${i<=d.diff?'f':''}"></i>`).join('')} ${DIFF[d.diff]}`;
  $('#grab').textContent=`grab the ${shortName(d)}!`;document.title=d.name+' · Engineering Museum';
  const hero=$('#hero');hero.classList.remove('in');void hero.offsetWidth;hero.classList.add('in');
  setLoad('',false);requestAnimationFrame(()=>stageEl.classList.remove('swap'));
  setExVal(0,true);$('#pX').classList.remove('on');
  buildModes();renderRecipe();renderSpecs();renderStrip();renderDisc();renderTop();layoutPlacards(true);setMode(mode||'free',true);hlDefault();queueThumbs();
  dirty=shadowDirty=true;
 }catch(err){console.error(err);showErr('Failed to build “'+d.name+'”: '+err.message);$('#errBtn').onclick=()=>openDevice(id)}
}

/* ---------- placards & leader lines ---------- */
const v3=new THREE.Vector3(),tmpCam=new THREE.PerspectiveCamera();
const screenOf=(p,camera)=>{v3.copy(p.lc);p.vis.localToWorld(v3);v3.project(camera);return{x:(v3.x+1)/2*stageEl.clientWidth,y:(1-v3.y)/2*stageEl.clientHeight,z:v3.z}};
function layoutPlacards(rebuild){const M=S.M;if(!M)return;const box=$('#plq'),W=stageEl.clientWidth,Hh=stageEl.clientHeight,mobile=mob();
 M.root.updateMatrixWorld(true);tmpCam.copy(cam);if(tw){tmpCam.position.copy(tw.p1);tmpCam.lookAt(tw.t1)}tmpCam.updateMatrixWorld(true);
 const pts=M.parts.map(p=>({p,...screenOf(p,tmpCam)}));
 const byX=[...pts].sort((a,b)=>a.x-b.x);const half=Math.ceil(pts.length/2);
 let left=byX.filter(q=>q.x<W/2),right=byX.filter(q=>q.x>=W/2);
 while(left.length>half){right.unshift(left.pop())}while(right.length>half){left.push(right.shift())}
 const ord=[...pts].sort((a,b)=>a.y-b.y);S.order=ord.map(q=>q.p);
 const compact=Math.max(left.length,right.length)*46>Hh-110;box.classList.toggle('compact',compact);
 const sig=left.map(q=>q.p.id).join()+'|'+right.map(q=>q.p.id).join()+'|'+compact+mobile;
 const seen=S.seen[S.dev.id]||[];
 if(rebuild||box.dataset.sig!==sig){box.dataset.sig=sig;
  box.innerHTML=ord.map((q,i)=>{const r=right.includes(q);return`<div class="plac ${r?'r':''} ${seen.includes(q.p.id)?'seen':''} ${S.sel===q.p?'sel':''} ${partVisible(q.p)?'':'off'}" data-p="${q.p.id}" tabindex="0" role="button" style="animation-delay:${.1+i*.035}s">
   <div class="no">${i+1}</div><div class="t"><div class="n">${q.p.name}</div><div class="s">${sub(q.p)}</div></div></div>`}).join('');
  $('#lines').innerHTML=M.parts.map(p=>`<line data-l="${p.id}"/><circle r="3" data-c="${p.id}"/>`).join('')}
 if(mobile){$$('.plac').forEach(el=>el.style.cssText='');return}
 const ph=(box.querySelector('.plac')||{}).offsetHeight||40,gap=compact?5:7,pw=compact?(W<900?150:176):(W<900?168:196),mx=12;
 const place=(list,side,top)=>{const sorted=[...list].sort((a,b)=>a.y-b.y);let y=top;const bottom=Hh-50;
  const ys=sorted.map(q=>{const t=Math.max(y,Math.min(q.y-ph/2,bottom-ph));y=t+ph+gap;return t});
  const over=y-gap-bottom;if(over>0)for(let i=ys.length-1,lim=bottom;i>=0;i--){ys[i]=Math.min(ys[i],lim-ph);lim=ys[i]-gap}
  sorted.forEach((q,i)=>{const el=box.querySelector(`[data-p="${q.p.id}"]`);if(!el)return;el.style.top=Math.max(8,ys[i])+'px';el.style.width=pw+'px';if(side==='l'){el.style.left=mx+'px';el.style.right=''}else{el.style.right=mx+'px';el.style.left=''}el.dataset.side=side})};
 place(left,'l',52);place(right,'r',12);dirty=true}
function drawLines(){if(!S.M||!S.labels||mob())return;const sr=stageEl.getBoundingClientRect();
 for(const p of S.M.parts){const l=$(`#lines [data-l="${p.id}"]`),c=$(`#lines [data-c="${p.id}"]`),el=$(`#plq [data-p="${p.id}"]`);if(!l||!el)continue;
  const vis=partVisible(p);const s=screenOf(p,cam);if(!vis||s.z>1){l.style.display=c.style.display='none';continue}l.style.display=c.style.display='';
  const r=el.getBoundingClientRect(),x1=el.dataset.side==='l'?r.right-sr.left:r.left-sr.left,y1=r.top-sr.top+r.height/2;
  l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',s.x);l.setAttribute('y2',s.y);c.setAttribute('cx',s.x);c.setAttribute('cy',s.y);l.classList.toggle('sel',S.sel===p)}}
const setHov=p=>{if(p!==S.hov){const o=S.hov;S.hov=p;[o,p].forEach(x=>x&&x.meshes.forEach(applyEm));p?hlPart(p):hlDefault()}};
$('#plq').addEventListener('click',e=>{const el=e.target.closest('.plac');if(el){select(el.dataset.p===(S.sel&&S.sel.id)?null:el.dataset.p,{fly:true})}});
$('#plq').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const el=e.target.closest('.plac');if(el){e.preventDefault();select(el.dataset.p,{fly:true})}}});
$('#plq').addEventListener('pointerover',e=>{const el=e.target.closest('.plac');setHov(el?partOf(el.dataset.p):null)});
$('#plq').addEventListener('pointerleave',()=>setHov(null));
function setLabels(on){S.labels=on;$('#pL').classList.toggle('on',on);$('#plq').style.display=on?'':'none';$('#lines').style.display=on?'':'none';if(fitInfo&&!S.sel)goView(viewDir);if(on)setTimeout(()=>layoutPlacards(true),50)}

/* ---------- hover line ---------- */
function hlDefault(){const el=$('#hl');if(!S.dev)return;el.classList.remove('on');
 el.innerHTML=S.sel?`<b>${S.sel.name}</b> is in the spotlight. ${fs1(S.sel.t[1])}`:`Hover over any part of the ${shortName(S.dev)} to meet it.`}
function hlPart(p){const el=$('#hl');el.classList.add('on');el.innerHTML=`<b>${p.name}</b> · ${fs1(p.t[1])}`}

/* ---------- selection ---------- */
function select(id,{fly=false,fromTour=false}={}){const p=id?partOf(id):null;const old=S.sel;S.sel=p;
 for(const x of[old,p])if(x)x.meshes.forEach(applyEm);
 if(p){const seen=S.seen[S.dev.id]=S.seen[S.dev.id]||[];if(!seen.includes(id)){seen.push(id);store.set('ae.seen',S.seen)}
  if(!fromTour)unlock('touch',`${p.name}: ${p.t[6]}`);if(seen.length>=S.M.parts.length)unlock('all')}
 if(!fromTour&&S.mode==='parts'){S.mode='free'}
 $$('.plac').forEach(el=>{el.classList.toggle('sel',!!p&&el.dataset.p===p.id);if(p&&el.dataset.p===p.id)el.classList.add('seen')});
 applyXray();if(p&&fly)focusPart(p);if(!p&&S.mode!=='sim')goView(viewDir);renderSeeing(true);updateModes();hlDefault()}
function focusPart(p){p.vis.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(p.vis);const c=b.getCenter(new THREE.Vector3()),r=Math.max(b.getSize(new THREE.Vector3()).length()/2,fitInfo.r*.3);
 const mid=c.clone().lerp(tgtCenter(),.45);flyTo(poseFor(viewDir,mid,Math.max(r*1.6,fitR()*.62)),mid)}

/* ---------- pointer picking ---------- */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null;
function pick(ev){const r=cv.getBoundingClientRect();mouse.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mouse,cam);
 const hits=ray.intersectObjects(pickables,false);const h=hits.find(x=>!x.object.userData.soft)||hits[0];return h?h.object.userData.part:null}
cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};lastIn=performance.now()});
cv.addEventListener('pointerup',e=>{if(!down)return;const mv=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(mv<5&&S.M){const p=pick(e);if(p||S.sel)select(p?p.id:null)}});
let lastHover=0;
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||down||!S.M)return;const n=performance.now();if(n-lastHover<40)return;lastHover=n;const p=pick(e);setHov(p);
 const hv=$('#hover');cv.style.cursor=p?'pointer':'';if(p){const r=stageEl.getBoundingClientRect();hv.style.display='block';hv.style.left=(e.clientX-r.left+16)+'px';hv.style.top=(e.clientY-r.top+14)+'px';hv.textContent=p.name}else hv.style.display='none'});
cv.addEventListener('pointerleave',()=>{$('#hover').style.display='none';setHov(null)});

/* ---------- stage pills & take-apart ---------- */
function setExVal(v,quiet){S.exVal=Math.round(v);const s=$('#sExp');s.value=S.exVal;s.style.setProperty('--p',S.exVal+'%');$('#vExp').textContent=S.exVal+'%';$('#pE').classList.toggle('on',S.exVal>=50);
 if(!quiet){if(S.exVal>=95){S.wasApart=true;unlock('apart')}else if(S.exVal<=2&&S.wasApart)unlock('back')}
 updateModes();dirty=shadowDirty=true;if(!quiet){clearTimeout(relayT);relayT=setTimeout(()=>{if(fitInfo&&!S.sel&&S.mode!=='parts')goView(viewDir);setTimeout(layoutPlacards,1050)},250)}}
$('#sExp').addEventListener('input',e=>{setExVal(+e.target.value);lastIn=performance.now()});
$('#pX').onclick=()=>{S.xray=!S.xray;$('#pX').classList.toggle('on',S.xray);applyXray();if(S.xray)unlock('xray');toast(S.xray?'Cross-section on':'Solid view')};
$('#pE').onclick=()=>{setExVal(S.exVal>=50?0:100);toast(S.exVal?'Exploded view':'Put back together')};
$('#pR').onclick=()=>{S.userRot=!S.userRot;$('#pR').classList.toggle('on',S.userRot);toast(S.userRot?'Auto-spin on':'Auto-spin off')};
$('#pL').onclick=()=>setLabels(!S.labels);
$$('#vtools [data-v]').forEach(b=>b.onclick=()=>{goView(VIEWS[b.dataset.v]);setTimeout(layoutPlacards,1050)});
$('#bReset').onclick=()=>{if(S.sel)select(null);goView(VIEWS.iso);setTimeout(layoutPlacards,1050)};
$('#bFs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(stageEl.requestFullscreen)stageEl.requestFullscreen().catch(()=>stageEl.classList.toggle('fs'));else stageEl.classList.toggle('fs')};

/* ---------- mode cards ---------- */
const MODES=[['look','Look around','Drag to turn it round. Click any part to meet it.','spin'],['apart','Take it apart','Slide every part away from its neighbours.','apart'],
 ['tour','Meet the parts','A guided tour, one part at a time.','tour'],['run','Switch it on',null,'power']];
const curMode=()=>S.mode==='sim'?'run':S.mode==='parts'?'tour':S.exVal>=50?'apart':'look';
function buildModes(){const d=S.dev;$('#modes').innerHTML=MODES.map(([k,t,x])=>`<button class="mode" data-mode="${k}"><div class="box">✓</div><div class="t">${t}</div><div class="d">${x||question(d)+' Watch it run.'}</div></button>`).join('');updateModes()}
function updateModes(){if(!S.dev)return;const c=curMode(),rec=S.disc[S.dev.id]||{};$$('.mode').forEach((b,i)=>{b.classList.toggle('on',b.dataset.mode===c);b.classList.toggle('done',!!rec[MODES[i][3]])})}
$('#modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;const k=b.dataset.mode;lastIn=performance.now();
 if(k==='look'){setMode('free');setExVal(0)}else if(k==='apart'){if(S.mode!=='free')setMode('free');setExVal(100)}else if(k==='tour')setMode('parts');else setMode('sim')});

/* ---------- modes: free / parts tour / simulation ---------- */
function clearSel(){if(S.sel){const o=S.sel;S.sel=null;o.meshes.forEach(applyEm);$$('.plac').forEach(el=>el.classList.remove('sel'));applyXray();hlDefault()}}
function setMode(m,force){if(!S.dev)return;const prev=S.mode;
 if(m==='sim'&&!S.dev.sim)m='free';S.mode=m;lastIn=performance.now();
 if(m==='sim'){simStart();unlock('power')}else if(prev==='sim'||force)simStop();
 if(m==='parts'){S.tour={i:0,t:0,play:true};if(S.exVal<50)setExVal(75,true);unlock('tour');select(S.order[0].id,{fly:true,fromTour:true})}
 else if(m==='free'){clearSel();if(!force)goView(viewDir)}
 else if(m==='sim')clearSel();
 renderSeeing(true);updateModes();renderInst();markSteps()}
function tourStep(k){const n=S.order.length;S.tour.i=(S.tour.i+k+n)%n;S.tour.t=0;select(S.order[S.tour.i].id,{fly:true,fromTour:true})}
const TOUR_SEC=7;

/* ---------- "what you're seeing" ---------- */
const wg=items=>`<div class="wgrid">${items.filter(Boolean).map(([c,l,t])=>`<div class="${c}"><span class="cap">${l}</span>${t}</div>`).join('')}</div>`;
const P_=t=>`<p>${t}</p>`;
function seeText(){const d=S.dev;
 if(S.sel){const p=S.sel,n=S.order.indexOf(p)+1;return`<small>Part ${n} of ${S.order.length} · ${p.name}</small>${p.t[0]}`}
 if(S.mode==='sim'){const st=d.sim.steps,i=Math.max(0,S.stepIdx);return`<small>Step ${i+1} of ${st.length}</small>${st[i]}`}
 return d.intro}
function setSeeTx(){const el=$('#seeTx');if(el)el.innerHTML=seeText()}
function renderSeeing(anim){const d=S.dev;if(!d)return;let row='',why='';
 if(S.sel){const p=S.sel,T=p.t;
  if(S.mode==='parts')row+=`<div class="tbar"><button class="pill sm" data-tour="prev">‹ Prev</button><button class="pill sm on" data-tour="play">${S.tour.play?'❚❚ Pause':'▶ Resume'}</button><button class="pill sm" data-tour="next">Next ›</button><span class="pc">PART ${S.order.indexOf(p)+1} OF ${S.order.length}</span><div class="prog"><b id="tbar"></b></div></div>`;
  row+=`<button class="why ${S.why?'on':''}" id="whyB">${S.why?'Less':'Why?'}</button><button class="pill sm ${S.iso===p.id?'on':''}" data-iso="${p.id}">Isolate</button><button class="pill sm" data-focus="${p.id}">Zoom in</button><button class="pill sm" data-eye="${p.id}">${S.hidden.has(p.id)?'Show':'Hide'}</button><button class="pill sm" data-${S.mode==='parts'?'m="free"':'desel'}>${S.mode==='parts'?'End tour':'✕ Close'}</button>`;
  why=wg([['','Purpose',P_(T[1])],['','Materials',P_(T[3])],['','Works with',P_(T[4])],['w2','How it works inside',P_(T[2])],['fail','If it fails or is removed',P_(T[5])],['w3 fact','Engineering fact',P_(T[6])]])}
 else if(S.mode==='sim'){const s=d.sim;row=`<button class="why ${S.why?'on':''}" id="whyB">${S.why?'Less':'Why?'}</button><button class="pill sm" data-m="free">Power off</button>`;
  why=wg([['w3','What the simulation shows',P_(s.desc)],['w3','How the whole machine works',P_(d.how)]])}
 else{const rel=[...DEVICES.filter(x=>x!==d&&x.cat===d.cat),...DEVICES.filter(x=>x!==d&&x.cat!==d.cat&&Math.abs(x.diff-d.diff)<=1)].slice(0,5);
  row=`<button class="why ${S.why?'on':''}" id="whyB">${S.why?'Less':'Why?'}</button>`;
  why=wg([['','Why it exists',P_(d.purpose)],['w2','How it works',P_(d.how)],['','Where you\'ll find it',`<ul>${d.apps.map(a=>`<li>${a}</li>`).join('')}</ul>`],['w2','About this model',P_(`<b>${FID[d.fid]}.</b> ${FIDL[d.fid]}`)],
   ['w3','Related exhibits',`<div class="rel">${rel.map(r=>`<button class="pill sm" data-open="${r.id}">${r.name}</button>`).join('')}</div>`]])}
 const el=$('#seeing');$('#seeBody').innerHTML=`<div id="seeTx">${seeText()}</div><div class="srow">${row}</div><div id="whyBody" class="${S.why?'open':''}"><div>${why}</div></div>`;
 if(anim){el.classList.remove('in');void el.offsetWidth;el.classList.add('in')}}
$('#seeing').addEventListener('click',e=>{const t=e.target;let n;
 if(t.closest('#whyB')){S.why=!S.why;t.closest('#whyB').classList.toggle('on',S.why);t.closest('#whyB').textContent=S.why?'Less':'Why?';$('#whyBody').classList.toggle('open',S.why);return}
 if(n=t.closest('[data-m]')){setMode(n.dataset.m);return}
 if(t.closest('[data-desel]')){select(null);return}
 if(n=t.closest('[data-open]')){openDevice(n.dataset.open);scrollTo({top:0,behavior:'smooth'});return}
 if(n=t.closest('[data-eye]')){const id=n.dataset.eye;S.hidden.has(id)?S.hidden.delete(id):S.hidden.add(id);applyVis();if(S.hidden.has(id))unlock('iso',`${partOf(id).name} hidden: ${fs1(partOf(id).t[5])}`);renderSeeing();return}
 if(n=t.closest('[data-iso]')){const id=n.dataset.iso;S.iso=S.iso===id?null:id;applyVis();if(S.iso)unlock('iso',`${partOf(id).name}, on its own. ${fs1(partOf(id).t[1])}`);renderSeeing();toast(S.iso?'Isolated':'All parts back on show');return}
 if(n=t.closest('[data-focus]')){focusPart(partOf(n.dataset.focus));return}
 if(n=t.closest('[data-tour]')){const a=n.dataset.tour;if(a==='play'){S.tour.play=!S.tour.play;renderSeeing()}else tourStep(a==='next'?1:-1);return}});

/* ---------- the recipe (simulation steps) ---------- */
function renderRecipe(){const d=S.dev,st=d.sim?d.sim.steps:[];$('#recipe').style.display=st.length?'':'none';if(!st.length)return;
 $('#rcap').innerHTML=`The ${st.length}-step recipe <span>· ${question(d)}</span>`;
 const el=$('#steps');el.style.gridTemplateColumns=`repeat(${st.length},minmax(0,1fr))`;
 el.innerHTML=st.map((x,i)=>`<button class="stp" data-s="${i}" title="${x.replace(/"/g,'&quot;')}"><div class="nm">${i+1}</div><div class="tx">${x}</div></button>`).join('');markSteps()}
function markSteps(){const on=S.mode==='sim';$$('.stp').forEach((b,i)=>{b.classList.toggle('act',on&&i===S.stepIdx);b.classList.toggle('past',on&&i<S.stepIdx)})}
$('#steps').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const i=+b.dataset.s;if(S.mode!=='sim')setMode('sim');S.sim.t=i*PER+.001;S.sim.play=true;S.stepIdx=-1;renderInst()});

/* ---------- simulation ---------- */
function simStart(){const d=S.dev;if(!d||!d.sim)return;if(!S.X)S.X=d.sim.fx?d.sim.fx(F)||{}:{};fxGroup.visible=true;S.sim.play=true;dirty=shadowDirty=true}
function simStop(){fxGroup.visible=false;S.stepIdx=-1;if(!S.M)return;for(const p of S.M.parts){p.a.position.set(0,0,0);p.a.rotation.set(0,0,0);p.a.scale.set(1,1,1);for(const m of p.meshes){m.position.copy(m.userData.p0);m.rotation.copy(m.userData.r0);m.userData.gl=null;applyEm(m)}}
 S.M.inner.position.set(0,0,0);S.M.inner.rotation.set(0,0,0);dirty=shadowDirty=true}
function simTick(dt){const sim=S.dev.sim;if(!sim||!S.sim.play)return;const sdt=dt*S.sim.speed;S.sim.t+=sdt;
 for(const k in S.X){const v=S.X[k];if(v&&v.isFlow)v.update(sdt)}
 const r=sim.tick({t:S.sim.t,dt:sdt,root:S.M.inner},S.M.map,S.X,F);if(r!==undefined)S.ro=String(r);
 const n=sim.steps.length,idx=Math.floor(S.sim.t/PER)%n;
 if(idx!==S.stepIdx){S.stepIdx=idx;markSteps();if(!S.sel)setSeeTx()}
 if(S.sim.t>=n*PER)unlock('cycle');
 if(S.sim.speed<=.3&&S.sim.t>.6&&S.ro)unlock('slow',`At ${S.sim.speed.toFixed(1)}× every move is easy to follow. Live reading: ${S.ro}.`);
 const now=performance.now();if(now-SC.last>50){SC.last=now;feedScope(idx,n);drawScope()}
 if(now-SC.lastRo>160){SC.lastRo=now;renderRo();gauge(((S.sim.t/PER)%n)/n*100,`${idx+1}<small>/${n}</small>`,'Recipe step')}
 shadowDirty=dirty=true}

/* ---------- instruments ---------- */
const SC={h:[[],[],[]],lab:['','',''],last:0,lastRo:0,N:160};
const COLS=['#f2a62e','#14a38b','#8b5cd6'];
function parseRo(r){return String(r||'').split(/\s+·\s+/).filter(Boolean).map(seg=>{const m=seg.match(/^(\S.*?)\s+(-?\d[\s\S]*)$/);
  if(m){const v=parseFloat(m[2].replace(/,/g,''));return{label:m[1].replace(/[:=]$/,''),value:m[2],num:isNaN(v)?null:v}}
  const all=seg.match(/-?\d+(?:\.\d+)?/g);return{label:all?'':'State',value:seg,num:all?parseFloat(all[all.length-1]):null}})}
function feedScope(idx,n){const segs=parseRo(S.ro).filter(s=>s.num!=null).slice(0,3);const lanes=segs.map(s=>[s.label||s.value.replace(/[-\d.]+/g,'').trim()||'Signal',s.num]);
 if(lanes.length<3)lanes.push(['Recipe step',idx+1]);if(lanes.length<3)lanes.push(['Cycle phase',((S.sim.t/PER)%n)/n]);
 let ch=false;lanes.forEach((l,i)=>{if(SC.lab[i]!==l[0]){SC.lab[i]=l[0];SC.h[i]=[];ch=true}const h=SC.h[i];h.push(l[1]);if(h.length>SC.N)h.shift()});
 if(ch)$('#legend').innerHTML=SC.lab.map((l,i)=>`<span><b style="color:${COLS[i]}">${'ABC'[i]}</b>${l}</span>`).join('')}
function drawScope(){const c=$('#scope'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const dp=Math.min(devicePixelRatio||1,2);
 if(c.width!==Math.round(w*dp)||c.height!==Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
 const x=c.getContext('2d');x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,w,h);const L=26,R=w-10,lane=h/3;x.lineJoin='round';x.lineCap='round';
 for(let i=0;i<3;i++){const a=SC.h[i],y0=lane*i+lane/2;x.fillStyle=COLS[i];x.font='800 13px Figtree,Segoe UI,sans-serif';x.fillText('ABC'[i],9,y0+5);
  x.strokeStyle=COLS[i];x.lineWidth=2.2;x.beginPath();
  if(a.length<2){x.globalAlpha=.3;x.setLineDash([3,4]);x.moveTo(L,y0);x.lineTo(R,y0);x.stroke();x.setLineDash([]);x.globalAlpha=1;continue}
  let mn=Infinity,mx=-Infinity;for(const v of a){if(v<mn)mn=v;if(v>mx)mx=v}const rg=mx-mn;
  a.forEach((v,j)=>{const px=L+(R-L)*(j+SC.N-a.length)/(SC.N-1),py=rg<1e-9?y0:y0+lane*.34-(v-mn)/rg*lane*.68;j?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()}}
function gauge(v,num,lab){$('#gArc').setAttribute('stroke-dasharray',`${Math.max(0,Math.min(100,v)).toFixed(1)} 100`);$('#gNum').innerHTML=num;$('#gLab').textContent=lab}
function renderRo(){const segs=parseRo(S.ro);$('#ro').innerHTML=segs.map(s=>s.label?`<div><span class="cap">${s.label}</span><b>${s.value}</b></div>`:`<div><b style="text-align:left">${s.value}</b></div>`).join('')}
function renderInst(){const on=S.mode==='sim',play=on&&S.sim.play;
 $('#bRun').textContent=!on?'▶ Switch on':play?'❚❚ Pause':'▶ Resume';$('#bRun').classList.toggle('on',!play);
 $('#lamp').classList.toggle('on',play);$('#lampV').textContent=play?'ON':on?'PAUSED':'OFF';$('#lampS').textContent=S.sim.speed.toFixed(1)+'× speed';
 if(!on){gauge(0,'–','Standby');$('#ro').innerHTML=`<div class="idle">Switch it on to see live readings. ${question(S.dev)}</div>`;SC.h=[[],[],[]];SC.lab=['','',''];$('#legend').innerHTML='';drawScope()}}
$('#bRun').onclick=()=>{if(S.mode!=='sim')setMode('sim');else{S.sim.play=!S.sim.play;renderInst()}};
$('#bRestart').onclick=()=>{S.sim.t=0;S.stepIdx=-1;SC.h=[[],[],[]];if(S.mode!=='sim')setMode('sim');else{simStop();simStart();renderInst()}};
function setSpeed(v){S.sim.speed=v/100;const s=$('#spd');s.value=v;s.style.setProperty('--p',(v-10)/290*100+'%');$('#spdV').textContent=S.sim.speed.toFixed(1)+'×';$('#lampS').textContent=S.sim.speed.toFixed(1)+'× speed'}
$('#spd').addEventListener('input',e=>setSpeed(+e.target.value));
(()=>{const p=$('#gArcBg'),a=$('#gArc'),d='M33.04 108 A60 60 0 1 1 136.96 108';p.setAttribute('d',d);a.setAttribute('d',d)})();
function renderSpecs(){const d=S.dev;$('#specs').innerHTML=`<span class="cap">Spec sheet</span>${d.specs.map(s=>`<div><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')}<div><span>Parts in this model</span><b>${S.M.parts.length}</b></div>`}

/* ---------- discoveries ---------- */
const DISC=[
 ['spin','Round the back','Drag it round to see the back.',d=>`Every angle is drawn live from ${d.n} parts, all built in code.`],
 ['apart','All the way apart','Pull it all the way apart.',()=>'Each part slides out along its own assembly path, in the order a technician would take it down.'],
 ['back','Back together','Then close it back up.',d=>`Reassembly runs the same paths in reverse. ${d.specs[0][0]}: ${d.specs[0][1]}.`],
 ['xray','Seeing through','Look inside without opening it.',()=>'Cross-section fades the outer shells so the parts inside show through.'],
 ['touch','First contact','Click any part.',d=>d.intro],
 ['iso','On its own','Isolate or hide a part.',d=>fs1(d.how)],
 ['tour','The grand tour','Let it show you around.',d=>fs1(d.how)],
 ['power','It moves!',d=>question(d),d=>fs1(d.sim.desc)],
 ['cycle',d=>`${d.sim.steps.length} steps, one cycle`,'Watch the whole recipe.',d=>`${d.sim.steps.length} switching steps run in order, then the machine repeats them from the top.`],
 ['slow','Slow motion','Turn the speed right down.',()=>'Slowed down, every move is easy to follow.'],
 ['all','Know it all','Meet every single part.',d=>fs1(d.purpose)]];
const val=(v,d)=>typeof v==='function'?v(d):v;
const discCount=id=>Object.keys(S.disc[id]||{}).length;
const isDone=id=>discCount(id)>=6;
function unlock(k,txt){const d=S.dev;if(!d)return;const rec=S.disc[d.id]=S.disc[d.id]||{};if(rec[k])return;const def=DISC.find(x=>x[0]===k);if(!def)return;
 rec[k]=txt||def[3](d);store.set('ae.disc',S.disc);renderDisc(k);updateModes();renderTop();toast('★ Discovery · '+val(def[1],d),'disc')}
function renderDisc(flash){const d=S.dev,rec=S.disc[d.id]||{};$('#dN').textContent=`${Object.keys(rec).length} of ${DISC.length}`;
 $('#dgrid').innerHTML=DISC.map(([k,t,h])=>rec[k]?`<div class="dc got ${flash===k?'flash':''}"><div class="tt">${val(t,d)}</div><div class="x">${rec[k]}</div></div>`:`<div class="dc"><div class="q">?</div><div class="h">${val(h,d)}</div></div>`).join('')}

/* ---------- top bar & exhibit drawer ---------- */
function renderTop(){$('#vdots').innerHTML=DEVICES.map(d=>`<i class="${isDone(d.id)?'f':discCount(d.id)?'h':''}" title="${d.name} · ${discCount(d.id)} of ${DISC.length} discoveries"></i>`).join('');
 $('#progN').textContent=`${DEVICES.filter(d=>isDone(d.id)).length}/${DEVICES.length}`;
 if(S.dev){const f=S.fav.has(S.dev.id);$('#bFav').textContent=f?'★':'☆';$('#bFav').classList.toggle('on',f);$('#bFav').title=f?'Saved · click to remove':'Save this exhibit'}}
function filtered(){const q=S.q.trim().toLowerCase();return DEVICES.filter(d=>{
 if(S.room==='fav'&&!S.fav.has(d.id))return false;if(S.room==='recent'&&!S.recent.includes(d.id))return false;if(ROOMS.includes(S.room)&&d.cat!==S.room)return false;
 if(S.diff){const g=d.diff<=2?'a':d.diff===3?'b':'c';if(g!==S.diff)return false}
 if(!q)return true;return(d.name+' '+CATS[d.cat]+' '+d.intro+' '+d.purpose+' '+d.specs.map(s=>s.join(' ')).join(' ')+' '+d.apps.join(' ')).toLowerCase().includes(q)})
 .sort((a,b)=>S.room==='recent'?S.recent.indexOf(a.id)-S.recent.indexOf(b.id):0)}
function renderRooms(){$('#rooms').innerHTML=[['all','All rooms'],['recent','Recent'],['fav','★ Saved'],...ROOMS.map(k=>[k,CATS[k]])].map(([k,v])=>`<button class="${S.room===k?'on':''}" data-room="${k}">${v}</button>`).join('')}
function renderStrip(){const list=filtered(),st=$('#strip');
 $('#nowEx').textContent=list.length===DEVICES.length?`Now exhibiting · ${DEVICES.length} machines`:`Showing ${list.length} of ${DEVICES.length} machines`;
 st.innerHTML=list.length?list.map(d=>`<div class="tile ${S.dev&&S.dev.id===d.id?'cur':''}" data-open="${d.id}" tabindex="0" role="listitem" title="${d.name} · ${CATS[d.cat]}">
  <div class="fr" data-th="${d.id}">${S.thumbs[d.id]?`<img alt="" src="${S.thumbs[d.id]}">`:'<i></i>'}</div>
  ${discCount(d.id)?`<span class="dn">${discCount(d.id)}/${DISC.length}</span>`:''}<button class="star ${S.fav.has(d.id)?'on':''}" data-fav="${d.id}" aria-label="Save">${S.fav.has(d.id)?'★':'☆'}</button>
  <div class="nm">${d.name}</div><div class="sb">Room ${ROOMS.indexOf(d.cat)+1} · ${d.n} parts</div></div>`).join(''):'<div class="empty">Nothing in the collection matches. Try another room or search.</div>'}
function openDrawer(on){document.body.classList.toggle('drawer',on);if(on){renderStrip();setTimeout(()=>{const c=$('#strip .tile.cur');if(c)c.scrollIntoView({block:'nearest'})},50)}}
$('#strip').addEventListener('click',e=>{const f=e.target.closest('[data-fav]');if(f){e.stopPropagation();toggleFav(f.dataset.fav);return}const o=e.target.closest('[data-open]');if(o){if(S.dev&&o.dataset.open===S.dev.id)openDrawer(false);else openDevice(o.dataset.open)}});
$('#strip').addEventListener('keydown',e=>{if(e.key==='Enter'){const o=e.target.closest('[data-open]');if(o)openDevice(o.dataset.open)}});
$('#rooms').addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b){S.room=b.dataset.room;renderRooms();renderStrip()}});
$('#q').addEventListener('input',e=>{S.q=e.target.value;renderStrip()});
$('#diff').addEventListener('change',e=>{S.diff=e.target.value;renderStrip()});
$('#bEx').onclick=()=>openDrawer(!document.body.classList.contains('drawer'));$('#dwClose').onclick=$('#scrim').onclick=()=>openDrawer(false);
function toggleFav(id){S.fav.has(id)?S.fav.delete(id):S.fav.add(id);store.set('ae.fav',[...S.fav]);toast(S.fav.has(id)?'★ Saved to your collection':'Removed from saved');renderStrip();renderTop()}
$('#bFav').onclick=()=>S.dev&&toggleFav(S.dev.id);

/* ---------- thumbnails (second offscreen renderer, lazy, one at a time) ---------- */
let thr,thEnv,thQueue=[],thBusy=false;
function queueThumbs(){if(thBusy)return;thQueue=DEVICES.filter(d=>!S.thumbs[d.id]).map(d=>d.id);if(thQueue.length){thBusy=true;setTimeout(thumbStep,600)}}
function thumbStep(){const id=thQueue.shift();if(!id){thBusy=false;return}
 try{if(!thr){thr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});thr.setSize(320,200,false);thr.toneMapping=THREE.ACESFilmicToneMapping;thr.toneMappingExposure=1.1;thEnv=new THREE.PMREMGenerator(thr).fromScene(new RoomEnvironment(),.04).texture}
  const d=byId(id),M=buildModel(d),sc=new THREE.Scene();sc.environment=thEnv;sc.environmentIntensity=.7;sc.add(new THREE.HemisphereLight(0xffffff,0xc9d3e6,.9));const dl=new THREE.DirectionalLight(0xfff4e0,2.2);dl.position.set(4,9,6);sc.add(dl);sc.add(M.root);
  setExplode(M,.55);M.root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(M.root),c=bb.getCenter(new THREE.Vector3()),r=bb.getSize(new THREE.Vector3()).length()/2;
  const tc=new THREE.PerspectiveCamera(32,320/200,.1,500),dir=(d.view?new THREE.Vector3(...d.view):VIEWS.iso).clone().normalize();tc.position.copy(c).addScaledVector(dir,r/Math.sin(THREE.MathUtils.degToRad(16))*.9);tc.lookAt(c);
  thr.render(sc,tc);S.thumbs[id]=thr.domElement.toDataURL('image/png');disposeObj(M.root);
  $$(`[data-th="${id}"]`).forEach(el=>el.innerHTML=`<img alt="" src="${S.thumbs[id]}">`)}catch(e){console.warn('thumbnail failed',id,e)}
 setTimeout(thumbStep,60)}

/* ---------- main loop ---------- */
let lw=0,lh=0;
function resize(){const w=stageEl.clientWidth,h=stageEl.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(w,h)}cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true;
 if(Math.abs(w-lw)>4||Math.abs(h-lh)>4){lw=w;lh=h;clearTimeout(relayT);relayT=setTimeout(()=>{if(fitInfo&&!S.sel)goView(viewDir);layoutPlacards()},200)}}
new ResizeObserver(resize).observe(stageEl);
new ResizeObserver(()=>{if(S.mode!=='sim'||!S.sim.play)drawScope()}).observe($('#scope'));
const clock=new THREE.Clock();
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
function frame(){requestAnimationFrame(frame);const rawDt=clock.getDelta(),dt=Math.min(rawDt,.05),now=performance.now();
 if(tw){tw.k+=dt/tw.dur;const e=ease(Math.min(1,tw.k));cam.position.lerpVectors(tw.p0,tw.p1,e);controls.target.lerpVectors(tw.t0,tw.t1,e);if(tw.k>=1)tw=null;dirty=true}
 controls.autoRotate=S.userRot||(!S.sel&&S.mode==='free'&&!tw&&now-lastIn>9000);if(controls.update())dirty=true;if(controls.autoRotate)dirty=true;
 if(S.M){
  const target=S.exVal/100;if(Math.abs(S.exF-target)>.0005){S.exF+=(target-S.exF)*Math.min(1,dt*5);setExplode(S.M,S.exF);shadowDirty=dirty=true}
  if(S.mode==='sim'&&S.dev.sim)simTick(dt);
  if(S.mode==='parts'&&S.sel&&S.tour.play){S.tour.t+=dt;const b=$('#tbar');if(b)b.style.width=Math.min(100,S.tour.t/TOUR_SEC*100)+'%';if(S.tour.t>=TOUR_SEC)tourStep(1)}
  if(S.sel){const k=.42+.18*Math.sin(now/300);for(const m of S.sel.meshes)if(!m.userData.gl)m.material.emissiveIntensity=k;dirty=true}
  if(controls.autoRotate&&S.labels&&now%1400<20)layoutPlacards()}
 if(dirty){S.M&&S.M.root.updateMatrixWorld(true);drawLines();if(shadowDirty){renderer.shadowMap.needsUpdate=true;shadowDirty=false}draw();dirty=false;
  // if ambient occlusion makes this device struggle, drop it once (only measured while the tab is visible)
  if(Q.ao&&composer&&!document.hidden&&rawDt<.25){Q.n++;if(rawDt>.045)Q.slow++;if(Q.n>=150){if(Q.slow>100){Q.ao=false;toast('Switched to faster rendering (press Q to change)')}Q.n=Q.slow=0}}}}

/* ---------- show / hide sections ---------- */
const UI=Object.assign({modes:true,inst:true,disc:true},store.get('ae.ui2',{}));let focusOn=false;
function applyUI(){const b=document.body;b.classList.toggle('nomodes',!UI.modes);b.classList.toggle('focus',focusOn);
 $('#work').classList.toggle('noinst',!UI.inst||focusOn);$('#disc').classList.toggle('closed',!UI.disc);
 $('#tgModes').classList.toggle('on',UI.modes&&!focusOn);$('#tgInst').classList.toggle('on',UI.inst&&!focusOn);$('#tgDisc').classList.toggle('on',UI.disc&&!focusOn);$('#tgFocus').classList.toggle('on',focusOn);
 store.set('ae.ui2',UI);dirty=true}
const NAMES={modes:'Mode cards',inst:'Instruments',disc:'Discoveries'};
function toggleUI(k){UI[k]=!UI[k];focusOn=false;applyUI();toast(NAMES[k]+(UI[k]?' shown':' hidden'))}
function toggleFocus(){focusOn=!focusOn;applyUI();if(focusOn)scrollTo({top:0,behavior:'smooth'});toast(focusOn?'Focus · press H to bring everything back':'Everything back on show')}
$('#tgModes').onclick=()=>toggleUI('modes');$('#tgInst').onclick=()=>toggleUI('inst');$('#tgDisc').onclick=()=>toggleUI('disc');$('#tgFocus').onclick=toggleFocus;
$('#instMin').onclick=()=>toggleUI('inst');$('#dhd').onclick=()=>toggleUI('disc');
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#keysBtn').onclick=e=>{e.stopPropagation();$('#keysPop').classList.toggle('open')};document.addEventListener('click',e=>{if(!e.target.closest('#keysPop'))$('#keysPop').classList.remove('open')});

/* ---------- keyboard ---------- */
const step=n=>{const list=filtered().length?filtered():DEVICES;let i=list.indexOf(S.dev);if(i<0)i=0;openDevice(list[(i+n+list.length)%list.length].id)};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target.tagName;
 if(e.key==='Escape'){if(document.body.classList.contains('drawer')){openDrawer(false);return}$('#keysPop').classList.remove('open');if(tg==='INPUT')e.target.blur();if(S.sel)select(null);return}
 if(e.key==='/'&&tg!=='INPUT'){e.preventDefault();openDrawer(true);setTimeout(()=>$('#q').focus(),120);return}
 if(tg==='INPUT'||tg==='SELECT'||tg==='TEXTAREA')return;const k=e.key.toLowerCase();lastIn=performance.now();
 if(k==='c'){openDrawer(!document.body.classList.contains('drawer'));return}
 if(k==='m'){toggleUI('modes');return}if(k==='i'){toggleUI('inst');return}if(k==='d'){toggleUI('disc');return}if(k==='h'){toggleFocus();return}if(k==='?'){$('#keysPop').classList.toggle('open');return}
 if(k==='q'){Q.ao=!Q.ao;store.set('ae.ao',Q.ao);dirty=true;toast(Q.ao?'High quality: ambient occlusion on':'Fast rendering: ambient occlusion off');return}
 if(k==='e')$('#pE').click();else if(k==='x')$('#pX').click();else if(k==='l')$('#pL').click();else if(k==='a')$('#pR').click();else if(k==='r')$('#bReset').click();else if(k==='f')$('#bFs').click();
 else if(k.length===1&&'1234'.includes(k))$$('#vtools [data-v]')[+k-1].click();
 else if(k===' '&&tg!=='BUTTON'){e.preventDefault();if(S.mode==='parts'){S.tour.play=!S.tour.play;renderSeeing()}else $('#bRun').click()}
 else if(k==='['||k===']')step(k===']'?1:-1);
 else if((k==='arrowright'||k==='arrowleft')&&S.mode==='parts'){tourStep(k==='arrowright'?1:-1)}});
document.addEventListener('fullscreenchange',()=>resize());

/* ---------- boot ---------- */
applyUI();setSpeed(100);renderTop();renderRooms();renderStrip();resize();frame();
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(byId(id)&&(!S.dev||S.dev.id!==id))openDevice(id)});
const start=byId(location.hash.slice(1))?location.hash.slice(1):'bldc';
await openDevice(start);
window.__app={S,openDevice,select,setMode,F,layoutPlacards,unlock,cam,controls,fit:()=>fitInfo,tw:()=>tw,distFor};
