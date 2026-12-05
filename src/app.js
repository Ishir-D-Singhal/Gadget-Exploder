/* ===== ENGINEERING MUSEUM · engine + UI (ES module) ===== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),1700)};
const showErr=m=>{$('#load').classList.add('off');$('#errTx').textContent=m;$('#err').classList.remove('off')};
const setLoad=(m,on=true)=>{if(m)$('#loadTx').textContent=m;$('#load').classList.toggle('off',!on)};

let THREE,OrbitControls,RoomEnvironment;
try{
 setLoad('Opening the gallery…');
 THREE=await import('three');
 ({OrbitControls}=await import('three/addons/controls/OrbitControls.js'));
 ({RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js'));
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
const MT={steel:{c:'#aab4c0',m:.9,r:.32},alu:{c:'#c9d1da',m:.85,r:.35},dark:{c:'#2a313b',m:.6,r:.5},black:{c:'#14171c',m:.3,r:.6},
glass:{c:'#bfe3f0',m:0,r:.05,o:.35},screen:{c:'#16234a',e:'#3a63c8',ei:.5,m:.1,r:.3},pcb:{c:'#2f8a5f',m:.25,r:.55},copper:{c:'#c9783c',m:1,r:.3},gold:{c:'#d9b25a',m:1,r:.25},
white:{c:'#ece6d8',m:.05,r:.55},red:{c:'#c8564b',m:.2,r:.5},blue:{c:'#3d63c8',m:.3,r:.45},orange:{c:'#e3925a',m:.25,r:.5},rubber:{c:'#1b1d20',m:0,r:.9},silicon:{c:'#8c7bd0',m:.6,r:.25},
shell:{c:'#c9d6cf',m:.2,r:.3,o:.18},mirror:{c:'#e9f2ff',m:1,r:.02},batt:{c:'#efe0c0',m:.1,r:.6},backglass:{c:'#e2b4a0',m:.15,r:.35},cyan:{c:'#7fd8c8',e:'#7fd8c8',ei:.9},fluid:{c:'#5aa0d8',m:0,r:.2,o:.45},silver:{c:'#dfe5ec',m:.9,r:.3}};
const mkMat=k=>{let d=MT[k];if(!d)d=(typeof k==='string'&&k[0]==='#')?{c:k,m:.4,r:.5}:MT.steel;
 const m=new THREE.MeshStandardMaterial({color:d.c,metalness:d.m,roughness:d.r});
 if(d.e){m.emissive=new THREE.Color(d.e);m.emissiveIntensity=d.ei||1}
 if(d.o){m.transparent=true;m.opacity=d.o;m.depthWrite=false}return m};
class HX extends THREE.Curve{constructor(R,n,h){super();this.R=R;this.n=n;this.h=h}getPoint(t,o=new THREE.Vector3()){const a=t*this.n*TAU;return o.set(this.R*Math.cos(a),(t-.5)*this.h,this.R*Math.sin(a))}}
const gearGeo=(r,n,w)=>{const sh=new THREE.Shape(),st=TAU/n,th=r*.13;let f=true;
 for(let i=0;i<n;i++){const a=i*st;for(const[rr,aa]of[[r,a-st*.3],[r+th,a-st*.17],[r+th,a+st*.17],[r,a+st*.3]]){const x=rr*Math.cos(aa),y=rr*Math.sin(aa);if(f){sh.moveTo(x,y);f=false}else sh.lineTo(x,y)}}
 const h=new THREE.Path();h.absarc(0,0,r*.28,0,TAU,true);sh.holes.push(h);const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);return g};
const geoFor=s=>{const a=s.a;switch(s.k){
 case'box':return new THREE.BoxGeometry(...a);
 case'cyl':return new THREE.CylinderGeometry(a[0],a[1],a[2],a[3]);
 case'tube':return new THREE.CylinderGeometry(a[0],a[1],a[2],a[3],1,true);
 case'sph':return new THREE.SphereGeometry(a[0],24,16);
 case'tor':return new THREE.TorusGeometry(a[0],a[1],12,44);
 case'lathe':return new THREE.LatheGeometry(a[0].map(p=>new THREE.Vector2(p[0],p[1])),44);
 case'gear':return gearGeo(...a);
 case'helix':return new THREE.TubeGeometry(new HX(a[0],a[2],a[3]),Math.ceil(a[2]*22),a[1],8,false);
 case'path':return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a[0].map(p=>new THREE.Vector3(...p))),64,a[1],8,false);
 default:throw new Error('Unknown shape '+s.k)}};

/* ---------- model builder (pure) ---------- */
function buildModel(d){
 const parts=d.make(),root=new THREE.Group(),map={},meshes=[];
 for(const p of parts){p.g=new THREE.Group();p.a=new THREE.Group();p.vis=new THREE.Group();p.g.add(p.a);p.a.add(p.vis);p.meshes=[];map[p.id]=p}
 for(const p of parts){
  const par=p.par?map[p.par]:null,pp=par?par.pv:[0,0,0],ab=p.pv;
  p.g.position.set(ab[0]-pp[0],ab[1]-pp[1],ab[2]-pp[2]);p.base=p.g.position.clone();(par?par.a:root).add(p.g);
  for(const s of p.s){
   const geo=geoFor(s),mat=mkMat(s.m);if(s.k==='tube'||s.k==='lathe')mat.side=THREE.DoubleSide;
   const m=new THREE.Mesh(geo,mat);m.position.set(s.p[0]-ab[0],s.p[1]-ab[1],s.p[2]-ab[2]);if(s.r)m.rotation.set(...s.r);
   const soft=!!(MT[s.m]&&MT[s.m].o);m.castShadow=!soft;m.receiveShadow=!soft;
   m.userData={part:p,soft,e0:mat.emissive.getHex(),ei0:mat.emissiveIntensity,o0:mat.opacity,t0:mat.transparent,dw0:mat.depthWrite,p0:m.position.clone(),r0:m.rotation.clone()};
   if(s.k!=='helix'&&s.k!=='path'){const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo,28),new THREE.LineBasicMaterial({color:0xf3dfa6,transparent:true,opacity:.5,depthWrite:false}));e.visible=false;m.add(e)}
   p.vis.add(m);p.meshes.push(m);meshes.push(m)}}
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
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.6;
const cam=new THREE.PerspectiveCamera(34,1,.1,500);cam.position.set(8,6,9);
const controls=new OrbitControls(cam,cv);controls.enableDamping=true;controls.dampingFactor=.08;controls.screenSpacePanning=true;controls.autoRotateSpeed=.9;
scene.add(new THREE.HemisphereLight(0xfff1d2,0x0e2a22,.75));
const spot=new THREE.SpotLight(0xffecc4,60,0,.6,.65,1.2);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0004;spot.shadow.normalBias=.03;scene.add(spot,spot.target);
const fill=new THREE.DirectionalLight(0x9fe0c8,.7);scene.add(fill);
const stage=new THREE.Group();scene.add(stage);
const fxGroup=new THREE.Group();scene.add(fxGroup);
const lineGroup=new THREE.Group();scene.add(lineGroup);

/* ---------- FX helpers passed to simulations ---------- */
const F={
 flow(fn,n,color,size,speed){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({color,size,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));o.frustumCulled=false;fxGroup.add(o);
  const f={isFlow:true,obj:o,phase:0,speed:speed||0,update(dt){this.phase+=this.speed*dt;const a=g.attributes.position.array;for(let i=0;i<n;i++){const p=fn(fr(i/n+this.phase),i,n);a[i*3]=p[0];a[i*3+1]=p[1];a[i*3+2]=p[2]}g.attributes.position.needsUpdate=true}};f.update(0);return f},
 glowMesh(m,c,k){m.userData.gl=k>0?{c,k}:null;applyEm(m)},
 glow(part,c,k){for(const m of part.meshes)F.glowMesh(m,c,k)},
 glowSphere(r,c){const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));m.visible=false;fxGroup.add(m);return m},
 ring(c){const m=new THREE.Mesh(new THREE.RingGeometry(.94,1,64),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}));fxGroup.add(m);return m},
 arrow(c){const a=new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(),1.4,c,.35,.2);fxGroup.add(a);return a},
 line(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xff6a50}));l.frustumCulled=false;fxGroup.add(l);
  return{obj:l,set(p){const a=g.attributes.position.array;a[0]=p[0][0];a[1]=p[0][1];a[2]=p[0][2];a[3]=p[1][0];a[4]=p[1][1];a[5]=p[1][2];g.attributes.position.needsUpdate=true}}},
 points(pos,ang,c){const n=ang.length,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const col=new Float32Array(n*3);g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({size:.14,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.frustumCulled=false;fxGroup.add(o);const b=new THREE.Color(c);
  return{obj:o,light(th){for(let i=0;i<n;i++){const d=(((th-ang[i])%TAU)+TAU)%TAU,k=Math.exp(-d*1.1);col[i*3]=b.r*k;col[i*3+1]=b.g*k;col[i*3+2]=b.b*k}g.attributes.color.needsUpdate=true}}},
 bloch(x,y){const gr=new THREE.Group();gr.position.set(x,y,0);
  gr.add(new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0xd8b468,wireframe:true,transparent:true,opacity:.2})));
  for(const d of[[1,0,0],[0,1,0],[0,0,1]])gr.add(new THREE.ArrowHelper(new THREE.Vector3(...d),new THREE.Vector3(),1.25,0x5d776c,.1,.06));
  const ar=new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(),1,0xffd27a,.25,.15);gr.add(ar);fxGroup.add(gr);
  return{obj:gr,setState(a){ar.setDirection(new THREE.Vector3(0,Math.cos(a),Math.sin(a)))}}}
};

/* ---------- state ---------- */
const S={dev:null,M:null,sel:null,hov:null,mode:'free',xray:false,exVal:75,exF:0,iso:null,hidden:new Set(),X:null,labels:true,userRot:false,
 sim:{play:true,speed:1,t:0},tour:{i:0,t:0,play:true},q:'',room:'all',diff:'',fav:new Set(store.get('ae.fav',[])),recent:store.get('ae.recent',[]),seen:store.get('ae.seen',{}),thumbs:{},order:[]};
const byId=id=>DEVICES.find(d=>d.id===id);
for(const d of DEVICES){try{d.n=d.make().length}catch(e){d.n=0}}
let lastIn=performance.now(),tw=null,dirty=true,shadowDirty=true,plinth=null,fitInfo=null,viewDir=new THREE.Vector3(1,.7,1.1).normalize();
const GOLD=0xe0b45c;

function applyEm(m){const u=m.userData,mt=m.material;
 if(u.gl){mt.emissive.set(u.gl.c);mt.emissiveIntensity=u.gl.k}
 else if(u.part===S.sel){mt.emissive.set(GOLD);mt.emissiveIntensity=.5}
 else if(u.part===S.hov){mt.emissive.set(GOLD);mt.emissiveIntensity=.2}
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
function distFor(r){const w=stageEl.clientWidth||1000,vf=THREE.MathUtils.degToRad(cam.fov/2);const side=S.labels&&w>860?Math.min(.55,450/w):0;
 const hf=Math.atan(Math.tan(vf)*cam.aspect);return Math.max(r/Math.sin(vf)*.72,r/(Math.tan(hf)*Math.max(.4,1-side))*.8)}
function poseFor(dir,c,r){return c.clone().addScaledVector(dir.clone().normalize(),distFor(r))}
function flyTo(pos,tgt,dur=1){tw={p0:cam.position.clone(),t0:controls.target.clone(),p1:pos,t1:tgt,k:0,dur};dirty=true}
const tgtCenter=()=>fitInfo.c.clone().add(new THREE.Vector3(0,-fitInfo.r*.06,0));
function goView(dir){if(!fitInfo)return;viewDir.copy(dir).normalize();flyTo(poseFor(viewDir,tgtCenter(),fitInfo.r),tgtCenter())}
const VIEWS={iso:new THREE.Vector3(1,.62,1.15),front:new THREE.Vector3(0,.08,1),side:new THREE.Vector3(1,.08,0),top:new THREE.Vector3(0,1,.001)};
let relayT;
controls.addEventListener('start',()=>{tw=null;lastIn=performance.now()});controls.addEventListener('change',()=>{dirty=true});
controls.addEventListener('end',()=>{clearTimeout(relayT);relayT=setTimeout(layoutPlacards,350)});

/* ---------- opening an exhibit ---------- */
let opening=0;
async function openDevice(id,{mode}={}){
 const d=byId(id);if(!d)return;const tk=++opening;
 stageEl.classList.add('swap');setLoad('Preparing the '+d.name.toLowerCase()+'…');$('#err').classList.add('off');await new Promise(r=>setTimeout(r,280));
 if(tk!==opening)return;
 try{
  simStop();
  if(S.M){stage.remove(S.M.root);disposeObj(S.M.root);lineGroup.clear()}
  if(plinth){stage.remove(plinth);disposeObj(plinth);plinth=null}
  fxGroup.children.slice().forEach(c=>{fxGroup.remove(c);disposeObj(c)});
  $('#plq').innerHTML='';$('#plq').dataset.sig='';$('#lines').innerHTML='';
  const M=buildModel(d);
  Object.assign(S,{dev:d,M,sel:null,hov:null,iso:null,hidden:new Set(),X:null,xray:false,exF:0,mode:'free'});S.tour={i:0,t:0,play:true};S.sim.t=0;S.sim.play=true;
  stage.add(M.root);fitInfo=measure(M);
  for(const p of M.parts){const b=new THREE.Box3().setFromObject(p.vis);p.lc=p.vis.worldToLocal(b.getCenter(new THREE.Vector3()))}
  const R=fitInfo.r,e=fitInfo.e,low=Math.min(e.min.y,fitInfo.b.min.y)-R*.08;
  // plinth
  const bb=fitInfo.b,fw=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z,R*.45)*1.08,ph=R*.13;
  plinth=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(fw,ph,fw),new THREE.MeshStandardMaterial({color:'#d8ccad',roughness:.85,metalness:0}));body.position.y=-ph/2;body.receiveShadow=true;body.castShadow=true;
  const trim=new THREE.Mesh(new THREE.BoxGeometry(fw*1.015,ph*.05,fw*1.015),new THREE.MeshStandardMaterial({color:'#c9a45a',roughness:.35,metalness:.8}));trim.position.y=-ph*.03;
  const shadowCatch=new THREE.Mesh(new THREE.PlaneGeometry(fw*6,fw*6),new THREE.ShadowMaterial({opacity:.28}));shadowCatch.rotation.x=-H;shadowCatch.position.y=-ph+.002;shadowCatch.receiveShadow=true;
  plinth.add(body,trim,shadowCatch);plinth.position.set(fitInfo.rc.x,low,fitInfo.rc.z);stage.add(plinth);
  // lights
  const c=fitInfo.c;spot.position.set(c.x+R*.25,c.y+R*3.2,c.z+R*.5);spot.target.position.copy(c);spot.target.updateMatrixWorld();spot.distance=R*12;spot.intensity=60*Math.max(1,(R/4)**2);
  const sc=spot.shadow.camera;sc.near=R*.5;sc.far=R*8;sc.updateProjectionMatrix();fill.position.set(c.x-R*2,c.y+R*.6,c.z+R*2);
  cam.near=R/60;cam.far=R*60;cam.updateProjectionMatrix();controls.minDistance=R*.2;controls.maxDistance=R*8;
  for(const p of M.parts){p.line=null}
  viewDir.copy(d.view?new THREE.Vector3(...d.view):VIEWS.iso).normalize();
  const tc=tgtCenter();cam.position.copy(poseFor(viewDir,tc,R*1.35));controls.target.copy(tc);controls.update();goView(viewDir);
  applyVis();applyXray();setExplode(M,0);
  S.recent=[id,...S.recent.filter(x=>x!==id)].slice(0,8);store.set('ae.recent',S.recent);history.replaceState(null,'','#'+id);
  // titles
  const room=ROOMS.indexOf(d.cat)+1;
  $('#sRoom').textContent=`ROOM ${room} · ${CATS[d.cat].toUpperCase()}`;$('#sName').textContent=d.name;$('#sTag').textContent=(TAG[d.id]||['Lift the lid on how it works'])[0];
  $('#miniName').textContent=d.name;$('#miniRoom').textContent=`Room ${room} · ${CATS[d.cat]}`;$('#sFid').textContent=FID[d.fid];$('#sFid').title=FIDL[d.fid];
  setLoad('',false);requestAnimationFrame(()=>stageEl.classList.remove('swap'));
  renderStrip();renderMech();layoutPlacards(true);setMode(mode||'free',true);queueThumbs();
  dirty=shadowDirty=true;
 }catch(err){console.error(err);showErr('Failed to build “'+d.name+'”: '+err.message);$('#errBtn').onclick=()=>openDevice(id)}
}

/* ---------- placards & leader lines ---------- */
const v3=new THREE.Vector3(),tmpCam=new THREE.PerspectiveCamera();
const screenOf=(p,camera)=>{v3.copy(p.lc);p.vis.localToWorld(v3);v3.project(camera);return{x:(v3.x+1)/2*stageEl.clientWidth,y:(1-v3.y)/2*stageEl.clientHeight,z:v3.z}};
function layoutPlacards(rebuild){const M=S.M;if(!M)return;const box=$('#plq'),W=stageEl.clientWidth,Hh=stageEl.clientHeight,mobile=W<=860;
 // project with the pose the camera is heading to
 M.root.updateMatrixWorld(true);tmpCam.copy(cam);if(tw){tmpCam.position.copy(tw.p1);tmpCam.lookAt(tw.t1)}tmpCam.updateMatrixWorld(true);
 const pts=M.parts.map(p=>({p,...screenOf(p,tmpCam)}));
 // split sides by screen x, keep them balanced
 const byX=[...pts].sort((a,b)=>a.x-b.x);const half=Math.ceil(pts.length/2);
 let left=byX.filter(q=>q.x<W/2),right=byX.filter(q=>q.x>=W/2);
 while(left.length>half){right.unshift(left.pop())}while(right.length>half){left.push(right.shift())}
 const ord=[...pts].sort((a,b)=>a.y-b.y);S.order=ord.map(q=>q.p);
 const compact=Math.max(left.length,right.length)*44>Hh-130;box.classList.toggle('compact',compact);
 const sig=left.map(q=>q.p.id).join()+'|'+right.map(q=>q.p.id).join()+'|'+compact+mobile;
 const seen=S.seen[S.dev.id]||[];
 if(rebuild||box.dataset.sig!==sig){box.dataset.sig=sig;
  box.innerHTML=ord.map((q,i)=>{const r=right.includes(q);return`<div class="plac ${r?'r':''} ${seen.includes(q.p.id)?'seen':''} ${S.sel===q.p?'sel':''} ${partVisible(q.p)?'':'off'}" data-p="${q.p.id}" tabindex="0" role="button" style="animation-delay:${.15+i*.04}s">
   <div class="no">${i+1}</div><div class="t"><div class="n">${q.p.name}</div><div class="s">${sub(q.p)}</div></div><i class="dot"></i></div>`}).join('');
  $('#lines').innerHTML=M.parts.map(p=>`<line data-l="${p.id}"/><circle r="2.6" data-c="${p.id}"/>`).join('')}
 if(mobile){$$('.plac').forEach(el=>el.style.cssText='');return}
 const ph=(box.querySelector('.plac')||{}).offsetHeight||40,gap=compact?5:8,pw=compact?(W<1100?170:190):(W<1100?180:210),mx=14;
 const place=(list,side,top)=>{const sorted=[...list].sort((a,b)=>a.y-b.y);let y=top;const bottom=Hh-24;
  const ys=sorted.map(q=>{const t=Math.max(y,Math.min(q.y-ph/2,bottom-ph));y=t+ph+gap;return t});
  const over=y-gap-bottom;if(over>0)for(let i=ys.length-1,lim=bottom;i>=0;i--){ys[i]=Math.min(ys[i],lim-ph);lim=ys[i]-gap}
  sorted.forEach((q,i)=>{const el=box.querySelector(`[data-p="${q.p.id}"]`);if(!el)return;el.style.top=Math.max(top*.6,ys[i])+'px';el.style.width=pw+'px';if(side==='l'){el.style.left=mx+'px';el.style.right=''}else{el.style.right=mx+'px';el.style.left=''}el.dataset.side=side})};
 const titleBottom=($('#stitle').offsetTop+$('#stitle').offsetHeight)+18;
 place(left,'l',titleBottom);place(right,'r',52);dirty=true}
function drawLines(){if(!S.M||!S.labels||stageEl.clientWidth<=860)return;const sr=stageEl.getBoundingClientRect();
 for(const p of S.M.parts){const l=$(`#lines [data-l="${p.id}"]`),c=$(`#lines [data-c="${p.id}"]`),el=$(`#plq [data-p="${p.id}"]`);if(!l||!el)continue;
  const vis=partVisible(p);const s=screenOf(p,cam);if(!vis||s.z>1){l.style.display=c.style.display='none';continue}l.style.display=c.style.display='';
  const r=el.getBoundingClientRect(),x1=el.dataset.side==='l'?r.right-sr.left:r.left-sr.left,y1=r.top-sr.top+r.height/2;
  l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',s.x);l.setAttribute('y2',s.y);c.setAttribute('cx',s.x);c.setAttribute('cy',s.y);l.classList.toggle('sel',S.sel===p)}}
$('#plq').addEventListener('click',e=>{const el=e.target.closest('.plac');if(el){select(el.dataset.p===(S.sel&&S.sel.id)?null:el.dataset.p,{fly:true})}});
$('#plq').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const el=e.target.closest('.plac');if(el){e.preventDefault();select(el.dataset.p,{fly:true})}}});
$('#plq').addEventListener('pointerover',e=>{const el=e.target.closest('.plac');const p=el?partOf(el.dataset.p):null;if(p!==S.hov){const o=S.hov;S.hov=p;[o,p].forEach(x=>x&&x.meshes.forEach(applyEm))}});
$('#plq').addEventListener('pointerleave',()=>{if(S.hov){const o=S.hov;S.hov=null;o.meshes.forEach(applyEm)}});
function setLabels(on){S.labels=on;mechSum();$('#bLab').classList.toggle('on',on);$('#plq').style.display=on?'':'none';$('#lines').style.display=on?'':'none';if(fitInfo)goView(viewDir);if(on)setTimeout(()=>layoutPlacards(true),50)}

/* ---------- selection ---------- */
function select(id,{fly=false,fromTour=false}={}){const p=id?partOf(id):null;const old=S.sel;S.sel=p;
 for(const x of[old,p])if(x)x.meshes.forEach(applyEm);
 if(p){const seen=S.seen[S.dev.id]=S.seen[S.dev.id]||[];if(!seen.includes(id)){seen.push(id);store.set('ae.seen',S.seen);renderVisited();renderMech()}}
 if(!fromTour&&S.mode==='parts'){S.mode='free'}
 $$('.plac').forEach(el=>{el.classList.toggle('sel',!!p&&el.dataset.p===p.id);if(p&&el.dataset.p===p.id)el.classList.add('seen')});
 applyXray();if(p&&fly)focusPart(p);if(!p&&S.mode!=='sim')goView(viewDir);renderTour(true)}
function focusPart(p){p.vis.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(p.vis);const c=b.getCenter(new THREE.Vector3()),r=Math.max(b.getSize(new THREE.Vector3()).length()/2,fitInfo.r*.3);
 const mid=c.clone().lerp(tgtCenter(),.45);flyTo(poseFor(viewDir,mid,Math.max(r*1.6,fitInfo.r*.62)),mid)}

/* ---------- pointer picking ---------- */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null;
function pick(ev){const r=cv.getBoundingClientRect();mouse.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mouse,cam);
 const hits=ray.intersectObjects(pickables,false);const h=hits.find(x=>!x.object.userData.soft)||hits[0];return h?h.object.userData.part:null}
cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};lastIn=performance.now()});
cv.addEventListener('pointerup',e=>{if(!down)return;const mv=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(mv<5&&S.M){const p=pick(e);if(p||S.sel)select(p?p.id:null)}});
let lastHover=0;
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||down||!S.M)return;const n=performance.now();if(n-lastHover<40)return;lastHover=n;const p=pick(e);if(p!==S.hov){const o=S.hov;S.hov=p;[o,p].forEach(x=>x&&x.meshes.forEach(applyEm))}
 const hv=$('#hover');cv.style.cursor=p?'pointer':'';if(p){const r=stageEl.getBoundingClientRect();hv.style.display='block';hv.style.left=(e.clientX-r.left+16)+'px';hv.style.top=(e.clientY-r.top+14)+'px';hv.textContent=p.name}else hv.style.display='none'});
cv.addEventListener('pointerleave',()=>{$('#hover').style.display='none';if(S.hov){const o=S.hov;S.hov=null;o.meshes.forEach(applyEm)}});

/* ---------- mechanism panel ---------- */
function setExVal(v,quiet){S.exVal=Math.round(v);const s=$('#sExp');s.value=S.exVal;s.style.setProperty('--p',S.exVal+'%');$('#vExp').textContent=S.exVal+'%';mechSum();dirty=shadowDirty=true;if(!quiet){clearTimeout(relayT);relayT=setTimeout(layoutPlacards,400)}}
$('#sExp').addEventListener('input',e=>{setExVal(+e.target.value);lastIn=performance.now()});
$('#bXray').onclick=()=>{S.xray=!S.xray;$('#bXray').classList.toggle('on',S.xray);applyXray();mechSum();toast(S.xray?'X-ray view':'Solid view')};
$('#bRot').onclick=()=>{S.userRot=!S.userRot;$('#bRot').classList.toggle('on',S.userRot);toast(S.userRot?'Turntable on':'Turntable off')};
$('#bLab').onclick=()=>setLabels(!S.labels);
$('#bShow').onclick=()=>{S.hidden.clear();S.iso=null;applyVis();renderTour();toast('All parts on display')};
$('#bFav').onclick=()=>toggleFav(S.dev.id);
function renderMech(){const d=S.dev;if(!d)return;$('#cdots').innerHTML=[1,2,3,4,5].map(i=>`<i class="${i<=d.diff?'f':''}"></i>`).join('');$('#cnote').textContent=`${DIFF[d.diff]} · ${d.diff} of 5`;
 const seen=(S.seen[d.id]||[]).length,done=DEVICES.filter(x=>isDone(x.id)).length;
 $('#pnote').textContent=`${seen} of ${S.M.parts.length} placards read here · ${done} of ${DEVICES.length} exhibits complete`;
 $('#bFav').textContent=S.fav.has(d.id)?'★ Saved':'☆ Save';$('#bFav').classList.toggle('on',S.fav.has(d.id));
 $('#bXray').classList.toggle('on',S.xray);setExVal(S.exVal,true)}
function mechSum(){$('#mechSum').textContent=`${S.exVal}% apart${S.xray?' · X-ray':''}${S.labels?'':' · no labels'}`}
$$('#stools [data-v]').forEach(b=>b.onclick=()=>{goView(VIEWS[b.dataset.v]);setTimeout(layoutPlacards,1050)});
$('#bReset').onclick=()=>{if(S.sel)select(null);goView(VIEWS.iso);setTimeout(layoutPlacards,1050)};
$('#bFs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(stageEl.requestFullscreen)stageEl.requestFullscreen().catch(()=>stageEl.classList.toggle('fs'));else stageEl.classList.toggle('fs')};

/* ---------- tour panel (Overview / Anatomy tour / How it works) ---------- */
function setMode(m,force){if(!S.dev)return;const prev=S.mode;
 if(m==='sim'&&!S.dev.sim)m='free';S.mode=m;lastIn=performance.now();
 if(m==='sim')simStart();else if(prev==='sim'||force)simStop();
 if(m==='parts'){S.tour={i:0,t:0,play:true};if(S.exVal<50)setExVal(75);select(S.order[0].id,{fly:true,fromTour:true})}
 else if(m==='free'){if(S.sel){const o=S.sel;S.sel=null;o.meshes.forEach(applyEm);$$('.plac').forEach(el=>el.classList.remove('sel'));applyXray()}if(!force)goView(viewDir)}
 else if(m==='sim'&&S.sel){const o=S.sel;S.sel=null;o.meshes.forEach(applyEm);$$('.plac').forEach(el=>el.classList.remove('sel'));applyXray()}
 renderTour(true)}
function renderPills(){const d=S.dev,q=(TAG[d.id]||[])[1]||'How does it work?';
 $('#pills').innerHTML=`<button data-m="free" class="${S.mode==='free'&&!S.sel?'on':''}">Free roam</button><button data-m="parts" class="${S.mode==='parts'?'on':''}"><span class="ic"></span>Guided tour of the parts</button>${d.sim?`<button data-m="sim" class="${S.mode==='sim'?'on':''}"><span class="ic"></span>${q}</button>`:''}`}
function renderTour(anim){const d=S.dev;if(!d)return;renderPills();const el=$('#tbody');let h='';
 if(S.mode==='sim'){const s=d.sim;
  h=`<p class="lede" style="font-size:22px">${s.desc}</p>
  <div class="sctl"><button data-sim="play" class="${S.sim.play?'on':''}">${S.sim.play?'❚❚  Pause':'▶  Play'}</button><button data-sim="restart">↺  Restart</button><span class="cap m" style="margin-left:10px">SPEED</span><input type="range" min="10" max="300" value="${S.sim.speed*100}" id="spd" style="--p:${(S.sim.speed*100-10)/290*100}%"><span id="spdv">${S.sim.speed.toFixed(1)}×</span></div>
  <div id="readout">…</div><div class="sbar"><b id="sbar"></b></div>
  <ol class="steps" id="steps">${s.steps.map(x=>`<li>${x}</li>`).join('')}</ol>
  <div class="foot cap">WATCH THE STAGE · HIGHLIGHTED PARTS ARE ACTIVE</div>`}
 else if(S.sel){const p=S.sel,n=S.order.indexOf(p)+1;const T=p.t;
  const tourBar=S.mode==='parts'?`<div class="sctl" style="margin:0 0 14px"><button data-tour="prev">‹ Previous</button><button data-tour="play" class="${S.tour.play?'on':''}">${S.tour.play?'❚❚  Pause':'▶  Resume'}</button><button data-tour="next">Next ›</button><span class="cap m" style="margin-left:8px">PART ${n} OF ${S.order.length}</span></div><div class="sbar"><b id="tbar"></b></div>`:'';
  h=`${tourBar}<div class="cd"><span class="cap">PLACARD ${n} · ${d.name.toUpperCase()}</span><h3>${p.name}</h3><div class="cap m" style="letter-spacing:.2em">${sub(p)}</div>
  <div class="btns sm"><button data-iso="${p.id}" class="${S.iso===p.id?'on':''}">Isolate</button><button data-focus="${p.id}">Focus</button><button data-eye="${p.id}">${S.hidden.has(p.id)?'Show':'Hide'}</button>${S.mode!=='parts'?'<button data-m="free">← Back to free roam</button>':''}</div>
  <div class="grid"><div class="w"><span class="cap">WHAT IT IS</span><p>${T[0]}</p></div><div><span class="cap">PURPOSE</span><p>${T[1]}</p></div><div><span class="cap">MATERIALS</span><p>${T[3]}</p></div>
  <div class="w"><span class="cap">HOW IT WORKS INSIDE</span><p>${T[2]}</p></div><div><span class="cap">WORKS WITH</span><p>${T[4]}</p></div><div class="fail"><span class="cap">IF IT FAILS OR IS REMOVED</span><p>${T[5]}</p></div>
  <div class="w fact"><span class="cap">ENGINEERING FACT</span><p>${T[6]}</p></div></div></div>`}
 else{const rel=[...DEVICES.filter(x=>x!==d&&x.cat===d.cat),...DEVICES.filter(x=>x!==d&&x.cat!==d.cat&&Math.abs(x.diff-d.diff)<=1)].slice(0,5);
  h=`<p class="lede">${d.intro}</p>
  <div class="chips">${d.specs.map(s=>`<div class="chip"><div class="cap">${s[0]}</div><div>${s[1]}</div></div>`).join('')}</div>
  <div class="sect"><span class="cap">WHY IT EXISTS</span><p>${d.purpose}</p></div>
  <div class="sect"><span class="cap">HOW IT WORKS</span><p>${d.how}</p></div>
  <div class="sect"><span class="cap">WHERE YOU'LL FIND IT</span><ul>${d.apps.map(a=>`<li>${a}</li>`).join('')}</ul></div>
  <div class="sect"><span class="cap">ABOUT THIS MODEL</span><p><b style="font-weight:400;color:var(--cream)">${FID[d.fid]}.</b> ${FIDL[d.fid]}</p></div>
  <div class="sect"><span class="cap">RELATED EXHIBITS</span><div class="rel">${rel.map(r=>`<button data-open="${r.id}">${r.name}</button>`).join('')}</div></div>
  <div class="foot cap">TAP A PLACARD, OR BEGIN A TOUR ABOVE</div>`}
 el.innerHTML=h;el.classList.remove('in');if(anim){void el.offsetWidth;el.classList.add('in')}
 $('#tourSum').textContent=S.mode==='sim'?'Simulation running':S.sel?(S.mode==='parts'?'Tour · ':'')+S.sel.name:'Free roam'}
$('#tour').addEventListener('click',e=>{const t=e.target;let n;
 if(n=t.closest('[data-m]')){setMode(n.dataset.m);return}
 if(n=t.closest('[data-open]')){openDevice(n.dataset.open);stageEl.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(n=t.closest('[data-eye]')){const id=n.dataset.eye;S.hidden.has(id)?S.hidden.delete(id):S.hidden.add(id);applyVis();renderTour();return}
 if(n=t.closest('[data-iso]')){const id=n.dataset.iso;S.iso=S.iso===id?null:id;applyVis();renderTour();toast(S.iso?'Isolated':'All parts on display');return}
 if(n=t.closest('[data-focus]')){focusPart(partOf(n.dataset.focus));return}
 if(n=t.closest('[data-tour]')){const a=n.dataset.tour;if(a==='play')S.tour.play=!S.tour.play;else tourStep(a==='next'?1:-1);renderTour();return}
 if(n=t.closest('[data-sim]')){if(n.dataset.sim==='play')S.sim.play=!S.sim.play;else{S.sim.t=0;S.sim.play=true;simStop();simStart()}renderTour();return}});
$('#tour').addEventListener('input',e=>{if(e.target.id==='spd'){S.sim.speed=e.target.value/100;$('#spdv').textContent=S.sim.speed.toFixed(1)+'×';e.target.style.setProperty('--p',(e.target.value-10)/290*100+'%')}});
function tourStep(k){const n=S.order.length;S.tour.i=(S.tour.i+k+n)%n;S.tour.t=0;select(S.order[S.tour.i].id,{fly:true,fromTour:true})}
const TOUR_SEC=7;

/* ---------- simulation ---------- */
function simStart(){const d=S.dev;if(!d||!d.sim)return;if(!S.X)S.X=d.sim.fx?d.sim.fx(F)||{}:{};fxGroup.visible=true;S.sim.play=true;dirty=shadowDirty=true}
function simStop(){fxGroup.visible=false;if(!S.M)return;for(const p of S.M.parts){p.a.position.set(0,0,0);p.a.rotation.set(0,0,0);p.a.scale.set(1,1,1);for(const m of p.meshes){m.position.copy(m.userData.p0);m.rotation.copy(m.userData.r0);m.userData.gl=null;applyEm(m)}}
 S.M.inner.position.set(0,0,0);S.M.inner.rotation.set(0,0,0);dirty=shadowDirty=true}
function simTick(dt){const sim=S.dev.sim;if(!sim||!S.sim.play)return;const sdt=dt*S.sim.speed;S.sim.t+=sdt;
 for(const k in S.X){const v=S.X[k];if(v&&v.isFlow)v.update(sdt)}
 const r=sim.tick({t:S.sim.t,dt:sdt,root:S.M.inner},S.M.map,S.X,F);const ro=$('#readout');if(ro&&r!==undefined)ro.textContent=r;
 const st=$('#steps');if(st){const n=sim.steps.length,per=3.2,idx=Math.floor(S.sim.t/per)%n;if(st._i!==idx){st._i=idx;[...st.children].forEach((li,i)=>li.classList.toggle('act',i===idx))}const sb=$('#sbar');if(sb)sb.style.width=((S.sim.t/per%1)*100)+'%'}
 shadowDirty=dirty=true}

/* ---------- catalogue strip ---------- */
const isDone=id=>(S.seen[id]||[]).length>=3;
function renderVisited(){$('#vdots').innerHTML=DEVICES.map(d=>`<i class="${isDone(d.id)?'f':''}" title="${d.name}"></i>`).join('')}
function filtered(){const q=S.q.trim().toLowerCase();return DEVICES.filter(d=>{
 if(S.room==='fav'&&!S.fav.has(d.id))return false;if(S.room==='recent'&&!S.recent.includes(d.id))return false;if(ROOMS.includes(S.room)&&d.cat!==S.room)return false;
 if(S.diff){const g=d.diff<=2?'a':d.diff===3?'b':'c';if(g!==S.diff)return false}
 if(!q)return true;return(d.name+' '+CATS[d.cat]+' '+d.intro+' '+d.purpose+' '+d.specs.map(s=>s.join(' ')).join(' ')+' '+d.apps.join(' ')).toLowerCase().includes(q)})
 .sort((a,b)=>S.room==='recent'?S.recent.indexOf(a.id)-S.recent.indexOf(b.id):0)}
function renderRooms(){$('#rooms').innerHTML=[['all','All rooms'],['recent','Recently visited'],['fav','★ Saved'],...ROOMS.map((k,i)=>[k,CATS[k]])].map(([k,v])=>`<button class="${S.room===k?'on':''}" data-room="${k}">${v}</button>`).join('')}
function renderStrip(){const list=filtered(),st=$('#strip');
 $('#nowEx').textContent=list.length===DEVICES.length?`NOW EXHIBITING · ${DEVICES.length} MACHINES`:`SHOWING ${list.length} OF ${DEVICES.length} MACHINES`;
 st.innerHTML=list.length?list.map(d=>`<div class="tile ${S.dev&&S.dev.id===d.id?'cur':''}" data-open="${d.id}" tabindex="0" role="listitem" title="${d.name} · ${CATS[d.cat]}">
  <div class="fr"><div class="in" data-th="${d.id}">${S.thumbs[d.id]?`<img alt="" src="${S.thumbs[d.id]}">`:'<i></i>'}</div></div>
  ${isDone(d.id)?'<span class="seen" title="Explored"></span>':''}<button class="star ${S.fav.has(d.id)?'on':''}" data-fav="${d.id}" aria-label="Save">${S.fav.has(d.id)?'★':'☆'}</button>
  <div class="nm">${d.name}</div><div class="sb">${d.n} PARTS · ${'●'.repeat(d.diff)}</div></div>`).join(''):'<div class="empty">Nothing in the collection matches. Try another room or search.</div>';
 const cur=st.querySelector('.tile.cur');if(cur){const l=cur.offsetLeft-st.offsetLeft;if(l<st.scrollLeft||l+cur.offsetWidth>st.scrollLeft+st.clientWidth)st.scrollTo({left:l-40,behavior:'smooth'})}}
$('#strip').addEventListener('click',e=>{const f=e.target.closest('[data-fav]');if(f){e.stopPropagation();toggleFav(f.dataset.fav);return}const o=e.target.closest('[data-open]');if(o&&(!S.dev||o.dataset.open!==S.dev.id))openDevice(o.dataset.open)});
$('#strip').addEventListener('keydown',e=>{if(e.key==='Enter'){const o=e.target.closest('[data-open]');if(o)openDevice(o.dataset.open)}});
$('#rooms').addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b){S.room=b.dataset.room;renderRooms();renderStrip()}});
$('#q').addEventListener('input',e=>{S.q=e.target.value;renderStrip()});
$('#diff').addEventListener('change',e=>{S.diff=e.target.value;renderStrip()});
function toggleFav(id){S.fav.has(id)?S.fav.delete(id):S.fav.add(id);store.set('ae.fav',[...S.fav]);toast(S.fav.has(id)?'★ Saved to your collection':'Removed from saved');renderStrip();renderMech()}

/* ---------- thumbnails (second offscreen renderer, lazy, one at a time) ---------- */
let thr,thEnv,thQueue=[],thBusy=false;
function queueThumbs(){if(thBusy)return;thQueue=DEVICES.filter(d=>!S.thumbs[d.id]).map(d=>d.id);if(thQueue.length){thBusy=true;setTimeout(thumbStep,500)}}
function thumbStep(){const id=thQueue.shift();if(!id){thBusy=false;return}
 try{if(!thr){thr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});thr.setSize(320,184,false);thr.toneMapping=THREE.ACESFilmicToneMapping;thr.toneMappingExposure=1.15;thEnv=new THREE.PMREMGenerator(thr).fromScene(new RoomEnvironment(),.04).texture}
  const d=byId(id),M=buildModel(d),sc=new THREE.Scene();sc.environment=thEnv;sc.environmentIntensity=.7;sc.add(new THREE.HemisphereLight(0xfff1d2,0x0e2a22,.8));const dl=new THREE.DirectionalLight(0xfff0d0,2.2);dl.position.set(4,9,6);sc.add(dl);sc.add(M.root);
  setExplode(M,.55);M.root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(M.root),c=bb.getCenter(new THREE.Vector3()),r=bb.getSize(new THREE.Vector3()).length()/2;
  const tc=new THREE.PerspectiveCamera(32,320/184,.1,500),dir=(d.view?new THREE.Vector3(...d.view):VIEWS.iso).clone().normalize();tc.position.copy(c).addScaledVector(dir,r/Math.sin(THREE.MathUtils.degToRad(16))*.9);tc.lookAt(c);
  thr.render(sc,tc);S.thumbs[id]=thr.domElement.toDataURL('image/png');disposeObj(M.root);
  $$(`[data-th="${id}"]`).forEach(el=>el.innerHTML=`<img alt="" src="${S.thumbs[id]}">`)}catch(e){console.warn('thumbnail failed',id,e)}
 setTimeout(thumbStep,60)}

/* ---------- main loop ---------- */
let lw=0,lh=0;
function resize(){const w=stageEl.clientWidth,h=stageEl.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true;
 if(Math.abs(w-lw)>4||Math.abs(h-lh)>4){lw=w;lh=h;clearTimeout(relayT);relayT=setTimeout(()=>{if(fitInfo&&!S.sel)goView(viewDir);layoutPlacards()},200)}}
new ResizeObserver(resize).observe(stageEl);
const clock=new THREE.Clock();
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05),now=performance.now();
 if(tw){tw.k+=dt/tw.dur;const e=ease(Math.min(1,tw.k));cam.position.lerpVectors(tw.p0,tw.p1,e);controls.target.lerpVectors(tw.t0,tw.t1,e);if(tw.k>=1)tw=null;dirty=true}
 controls.autoRotate=S.userRot||(!S.sel&&S.mode==='free'&&!tw&&now-lastIn>9000);if(controls.update())dirty=true;if(controls.autoRotate)dirty=true;
 if(S.M){
  const target=S.exVal/100;if(Math.abs(S.exF-target)>.0005){S.exF+=(target-S.exF)*Math.min(1,dt*5);setExplode(S.M,S.exF);shadowDirty=dirty=true}
  if(S.mode==='sim'&&S.dev.sim)simTick(dt);
  if(S.mode==='parts'&&S.sel&&S.tour.play){S.tour.t+=dt;const b=$('#tbar');if(b)b.style.width=Math.min(100,S.tour.t/TOUR_SEC*100)+'%';if(S.tour.t>=TOUR_SEC)tourStep(1)}
  if(S.sel){const k=.42+.18*Math.sin(now/300);for(const m of S.sel.meshes)if(!m.userData.gl)m.material.emissiveIntensity=k;dirty=true}
  if(controls.autoRotate&&S.labels&&now%1400<20)layoutPlacards()}
 if(dirty){S.M&&S.M.root.updateMatrixWorld(true);drawLines();if(shadowDirty){renderer.shadowMap.needsUpdate=true;shadowDirty=false}renderer.render(scene,cam);dirty=false}}

/* ---------- keyboard ---------- */
const step=n=>{const list=filtered().length?filtered():DEVICES;let i=list.indexOf(S.dev);if(i<0)i=0;openDevice(list[(i+n+list.length)%list.length].id)};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target.tagName;
 if(e.key==='/'&&tg!=='INPUT'){e.preventDefault();$('#q').focus();$('#q').scrollIntoView({behavior:'smooth',block:'center'});return}
 if(tg==='INPUT'||tg==='SELECT'||tg==='TEXTAREA')return;const k=e.key.toLowerCase();lastIn=performance.now();
 if(k==='escape'){$('#keysPop').classList.remove('open');if(S.sel)select(null);return}
 if(k==='c'){$('#tgCat').click();return}if(k==='m'){$('#tgMech').click();return}if(k==='g'){$('#tgGuide').click();return}if(k==='h'){toggleFocus();return}if(k==='?'){$('#keysPop').classList.toggle('open');return}
 if(k==='e'){setExVal(S.exVal>5?0:75);toast(S.exVal?'Disassembled':'Reassembled')}else if(k==='x')$('#bXray').click();else if(k==='l')$('#bLab').click();else if(k==='r')$('#bReset').click();else if(k==='f')$('#bFs').click();
 else if(k.length===1&&'1234'.includes(k))$$('#stools [data-v]')[+k-1].click();
 else if(k===' '&&(S.mode==='sim'||S.mode==='parts')&&tg!=='BUTTON'){e.preventDefault();if(S.mode==='sim')S.sim.play=!S.sim.play;else S.tour.play=!S.tour.play;renderTour()}
 else if(k==='[')step(-1);else if(k===']')step(1);
 else if((k==='arrowright'||k==='arrowleft')&&S.mode==='parts'){tourStep(k==='arrowright'?1:-1)}});
document.addEventListener('fullscreenchange',()=>resize());


/* ---------- collapsible menus (catalogue / mechanism / guide) ---------- */
const UI=Object.assign({cat:true,mech:true,guide:true,mechMin:false,guideMin:false},store.get('ae.ui',{}));let focusPrev=null;
function applyUI(){const c=$('#cat');c.classList.toggle('closed',!UI.cat);
 $('#mech').classList.toggle('hide',!UI.mech);$('#tour').classList.toggle('hide',!UI.guide);
 $('#mech').classList.toggle('closed',UI.mechMin);$('#tour').classList.toggle('closed',UI.guideMin);
 $('#main').classList.toggle('nodock',!UI.mech&&!UI.guide);
 $('#tgCat').classList.toggle('on',UI.cat);$('#tgMech').classList.toggle('on',UI.mech);$('#tgGuide').classList.toggle('on',UI.guide);
 $('#tgFocus').classList.toggle('on',!!focusPrev);
 $('#catChev').title=UI.cat?'Minimize the catalogue (C)':'Expand the catalogue (C)';
 store.set('ae.ui',UI);dirty=true}
const toggleUI=(k,label)=>{UI[k]=!UI[k];if(k==='mech'&&UI.mech)UI.mechMin=false;if(k==='guide'&&UI.guide)UI.guideMin=false;focusPrev=null;applyUI();toast(label+(UI[k]?' shown':' hidden'))};
function toggleFocus(){if(focusPrev){Object.assign(UI,focusPrev);focusPrev=null;applyUI();toast('Menus restored')}
 else{focusPrev={cat:UI.cat,mech:UI.mech,guide:UI.guide};Object.assign(UI,{cat:false,mech:false,guide:false});applyUI();focusPrev=focusPrev;$('#tgFocus').classList.add('on');toast('Focus mode · press H to restore')}}
$('#tgCat').onclick=()=>{UI.cat=!UI.cat;focusPrev=null;applyUI()};$('#catChev').onclick=$('#tgCat').onclick;
$('#tgMech').onclick=()=>toggleUI('mech','Mechanism');$('#tgGuide').onclick=()=>toggleUI('guide','Guide');$('#tgFocus').onclick=toggleFocus;
$$('.chd').forEach(h=>h.onclick=()=>{const k=h.dataset.card==='mech'?'mechMin':'guideMin';UI[k]=!UI[k];applyUI()});
$('#miniPrev').onclick=()=>step(-1);$('#miniNext').onclick=()=>step(1);
$('#keysBtn').onclick=e=>{e.stopPropagation();$('#keysPop').classList.toggle('open')};document.addEventListener('click',e=>{if(!e.target.closest('#keysPop'))$('#keysPop').classList.remove('open')});
applyUI();
/* ---------- boot ---------- */
renderVisited();renderRooms();renderStrip();resize();frame();
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(byId(id)&&(!S.dev||S.dev.id!==id))openDevice(id)});
const start=byId(location.hash.slice(1))?location.hash.slice(1):'smartphone';
S.exVal=75;
await openDevice(start);
window.__app={S,openDevice,select,setMode,F,layoutPlacards};
