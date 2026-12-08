/* ===== V16 ENGINE =====
   Two banks of eight cylinders set 60° apart over one crankshaft. Each crankpin carries two
   connecting rods side by side, one from each bank, so sixteen pistons share eight throws.
   Crank axis is Z, crank centre at the origin; the front of the engine faces -Z. */
const VB=PI/6,VR=.28,VL=1.0,VSP=.7,VZ=i=>(i-3.5)*VSP,VPIN=[0,PI,H,3*H,3*H,H,PI,0];
const VU=b=>b?[sin(VB),cos(VB)]:[-sin(VB),cos(VB)];        // up a bank (b=0 left, b=1 right)
const VO=b=>b?[cos(VB),-sin(VB)]:[-cos(VB),-sin(VB)];       // across a bank, pointing outboard
const VRZ=b=>b?-VB:VB;                                      // rotation.z that turns local +Y up the bank
const vAt=(b,along,out=0)=>{const u=VU(b),o=VO(b);return[u[0]*along+o[0]*out,u[1]*along+o[1]*out]};
const vZ=(b,i)=>VZ(i)+(b?.11:-.11);                          // the two rods on a pin sit side by side
const vKin=(th,b,i)=>{const f=th+VPIN[i],p=[VR*sin(f),VR*cos(f)],u=VU(b),a=p[0]*u[0]+p[1]*u[1],c=p[0]*u[1]-p[1]*u[0],s=a+Math.sqrt(VL*VL-c*c);return{p,s,q:[u[0]*s,u[1]*s]}};
const vRodA=k=>Math.atan2(-(k.q[0]-k.p[0]),k.q[1]-k.p[1]);
const VK0=[0,1].map(b=>[...Array(8)].map((_,i)=>vKin(0,b,i)));
const rot2=(pts,a)=>pts.map(([x,y])=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]);
const off2=(pts,x,y)=>pts.map(p=>[p[0]+x,p[1]+y]);
const xyPrism=(pts,t,z,m)=>{const q=prism(pts,t,0,0,z,m,[H,0,0]);q.a.push(.04);return q};   // outline in world X-Y, thickness along Z, small fixed bevel
const vCamAx=(b,k)=>vAt(b,2.12,k?.2:-.2);                    // k=0 intake cam (inboard), 1 exhaust cam (outboard)
const rotAbout=(o,c,a)=>{o.rotation.z=a;o.position.set(c[0]-(c[0]*cos(a)-c[1]*sin(a)),c[1]-(c[0]*sin(a)+c[1]*cos(a)),0)};
const VEXH='#a8805e',VEXH2='#8a6f5c';

const vPistons=b=>{const s=[],u=VU(b),r=[0,0,VRZ(b)];
 for(let i=0;i<8;i++){const k=VK0[b][i],z=vZ(b,i),at=d=>[u[0]*(k.s+d),u[1]*(k.s+d)],c=at(.08),top=at(.262);
  s.push(...sub('p'+i,[cyl(.243,.243,.34,c[0],c[1],z,'alu',r),...[.18,.135,.09].map((d,j)=>{const q=at(d);return tube(.249,.249,.022,q[0],q[1],z,j==2?'dark':'steel',r)}),
   cyl(.205,.24,.03,top[0],top[1],z,'alu',r),cyl(.07,.07,.4,k.q[0],k.q[1],z,'steel',[H,0,0]),cyl(.09,.09,.02,k.q[0],k.q[1],z-.205,'dark',[H,0,0]),cyl(.09,.09,.02,k.q[0],k.q[1],z+.205,'dark',[H,0,0])]))}
 return s};
const vRods=b=>{const s=[],Z=[H,0,0];
 for(let i=0;i<8;i++){const k=VK0[b][i],z=vZ(b,i),a=vRodA(k),d=[(k.q[0]-k.p[0])/VL,(k.q[1]-k.p[1])/VL],n=[d[1],-d[0]],r=[0,0,a],P2=(t,w)=>[k.p[0]+d[0]*t+n[0]*w,k.p[1]+d[1]*t+n[1]*w];
  const m=P2(VL/2,0),cap=P2(-.12,0),b1=P2(-.04,.12),b2=P2(-.04,-.12);
  s.push(...sub('r'+i,[cyl(.15,.15,.1,k.p[0],k.p[1],z,'steel',Z),cyl(.09,.09,.1,k.q[0],k.q[1],z,'steel',Z),box(.1,VL-.28,.07,m[0],m[1],z,'steel',r),box(.15,VL-.36,.035,m[0],m[1],z,'dark',r),
   box(.36,.07,.1,cap[0],cap[1],z,'steel',r),cyl(.025,.025,.24,b1[0],b1[1],z,'dark',r),cyl(.025,.025,.24,b2[0],b2[1],z,'dark',r)]))}
 return s};
const vCrank=()=>{const s=[cyl(.15,.15,6.6,0,0,-.1,'steel',[H,0,0]),cyl(.32,.32,.1,0,0,3.12,'steel',[H,0,0]),cyl(.19,.19,.08,0,0,-3.02,'steel',[H,0,0])];
 for(let i=0;i<9;i++)s.push(cyl(.19,.19,.07,0,0,VZ(i)-VSP/2,'silver',[H,0,0]));   // polished main-bearing journals
 for(let i=0;i<8;i++){const f=VPIN[i],c=[VR*sin(f),VR*cos(f)],ol=[];
  s.push(cyl(.12,.12,.46,c[0],c[1],VZ(i),'silver',[H,0,0]));
  for(let k=0;k<=8;k++){const a=f-H+k/8*PI;ol.push([c[0]+.17*sin(a),c[1]+.17*cos(a)])}
  for(let k=0;k<=12;k++){const a=f+PI-1.05+k/12*2.1;ol.push([.46*sin(a),.46*cos(a)])}
  for(const dz of[-.28,.28])s.push(xyPrism(ol,.09,VZ(i)+dz,'steel'))}
 return s};
const vBlockS=()=>{const V=[[-.75,-.1],[.75,-.1],vAt(1,.5,.4),vAt(1,1.58,.4),vAt(1,1.58,-.4),[0,.68],vAt(0,1.58,-.4),vAt(0,1.58,.4),vAt(0,.5,.4)];
 const s=[box(1.5,.7,5.9,0,.25,0,'alu'),xyPrism(V,.1,-2.98,'alu'),xyPrism(V,.1,2.98,'alu')];
 for(const b of[0,1]){const c=vAt(b,1.04),r=[0,0,VRZ(b)];s.push(box(.8,1.08,5.9,c[0],c[1],0,'alu',r));
  for(let i=0;i<9;i++){const q=vAt(b,1.0,.42);s.push(box(.06,.9,.07,q[0],q[1],VZ(i)-VSP/2,'alu',r))}           // ribs between the bores
  for(let i=0;i<8;i++){const q=vAt(b,1.53,.42);s.push(cyl(.05,.05,.06,q[0],q[1],vZ(b,i),'dark',[0,0,VRZ(b)-H]))} // coolant core plugs
  const w=vAt(b,.9,.5);s.push(cyl(.08,.08,.3,w[0],w[1],-2.8,'dark',[H,0,0]))}
 for(const sx of[-1,1])for(const z of[-1.4,1.4])s.push(box(.32,.3,.55,sx*.88,.15,z,'dark'),cyl(.09,.09,.36,sx*1.0,.15,z,'rubber',[0,0,H]));  // engine mounts
 return s};

dev({id:'v16',name:'V16 Engine',cat:'auto',cats:['mech'],diff:5,fid:'proportioned',view:[1.3,.78,-.75],
tag:['Sixteen cylinders, one crankshaft','How do sixteen pistons share one crank?'],
intro:'A sixteen-cylinder engine: two banks of eight cylinders set 60° apart in a V over a single crankshaft. Each crankpin carries two connecting rods, so sixteen pistons share eight throws, and one of them fires every 45° of crank rotation.',
purpose:'Make very large, very smooth power from one compact block. V16s drive hypercars, power-station generators, locomotives and ships.',
how:'Air is drawn through sixteen velocity stacks into the cylinder heads. Four overhead camshafts, two per bank, open the valves at half crank speed. Each piston runs the four-stroke cycle: intake, compression, power, exhaust. Its connecting rod turns the shared crankshaft. With sixteen cylinders, a power stroke starts every 45° and several overlap at any moment, so torque is almost perfectly smooth. Hot gas leaves through two sets of headers that merge into four collectors.',
specs:[['Layout','V16, 60° bank angle'],['Valvetrain','Quad overhead cam, 64 valves'],['Displacement','8–16 L (cars) · up to 100 L+ (marine)'],['Firing interval','45° of crank rotation'],['Power','600–1,200 kW (car) · 3+ MW (diesel gensets)'],['Crankshaft','8 throws, 2 rods per pin, 9 main bearings']],
apps:['Hypercars and land-speed record cars','Standby diesel generators for data centres and hospitals','Locomotives and mining haul trucks','Ships, yachts and naval craft'],
make:()=>[
Q('block','Engine block',['The cast backbone of the engine: two banks of eight cylinder bores joined at the bottom into one crankcase.','Holds the sixteen cylinders in exact alignment and carries every other part.','Each bore is a precisely honed tube the piston slides in. Water passages wrap around the bores and carry heat away, and the ribs between cylinders stiffen the casting.','Cast aluminium alloy with pressed-in iron cylinder liners.','The heads bolt to its two decks, the crankshaft hangs from its main bearings, and the engine mounts tie it to the car or frame.','A cracked block or warped deck leaks coolant into the oil or loses compression. It usually means a new engine.','The 60° angle between banks lets the block stay narrow, and it spaces the firing of each pair of cylinders evenly.'],
 vBlockS(),[0,1.6,0]),
Q('bedplate','Bedplate & main bearings',['A stiff girdle bolted under the block that holds the crankshaft in place.','Clamps the nine main bearings around the crank journals and ties the bottom of the block together.','Each main bearing is a pair of thin shells. A film of pressurised oil keeps the spinning journal from ever touching the metal.','Cast iron or ductile iron, with steel bolts and copper-lead bearing shells.','Bolts to the block from below; the oil sump bolts under it.','Worn bearings let the crank knock and drop oil pressure. Spun bearings destroy the crank.','Nine main bearings for eight throws: one between every pair of throws plus one at each end.'],
 [box(1.5,.36,5.9,0,-.28,0,'dark'),...[...Array(9)].flatMap((_,i)=>[-.5,.5].map(x=>cyl(.04,.04,.06,x,-.48,VZ(i)-VSP/2,'steel'))),...[...Array(9)].map((_,i)=>box(1.3,.05,.12,0,-.47,VZ(i)-VSP/2,'dark'))],[0,-.35,0]),
Q('sump','Oil sump & filter',['The pan under the engine that holds the oil, with the oil filter on its side.','Stores the oil that lubricates and cools the moving parts.','Oil drains back into the pan. A pump draws it up through a pickup, pushes it through the filter and into galleries that feed every bearing.','Cast aluminium pan with cooling fins; steel filter canister.','Bolts to the bedplate; the pump is driven from the crankshaft.','Low oil or a blocked filter starves the bearings within seconds.','Racing V16s use a dry sump: a shallow pan and a separate tank, so the engine can sit lower.'],
 [xyPrism(rrect(-.66,.66,-1.02,-.46,.14),5.4,.1,'dark'),...[-1,1].map(sx=>box(.04,.4,5.2,sx*.68,-.74,.1,'dark')),...[...Array(7)].map((_,i)=>box(1.2,.04,.05,0,-1.03,-2.3+i*.75,'dark')),cyl(.06,.06,.06,0,-1.05,1.6,'steel'),
  cyl(.17,.17,.42,.92,-.62,-1.6,'blue',[0,0,-H]),cyl(.12,.12,.1,.68,-.62,-1.6,'steel',[0,0,-H])],[0,-.75,0]),
Q('crank','Crankshaft',['One forged shaft with eight offset crankpins. Each pin carries two connecting rods, one from each bank.','Turns the up-and-down push of sixteen pistons into rotation.','Each crankpin sits 28 mm out from the axis, so the pistons travel 56 mm each way. The fan-shaped cheeks are counterweights that cancel the swinging mass of the rods and pistons.','Forged, nitrided steel with polished journals.','Rods clamp around its pins, the main bearings carry its journals, the flywheel bolts to the back and the pulley to the front.','A cracked crank or a spun bearing ends the engine instantly.','The pins are spaced 90° apart, so the 16 pistons reach top dead centre at evenly spread moments.'],
 vCrank(),[0,0,0]),
Q('rodsL','Connecting rods, left bank',['Eight I-beam steel rods linking the left-bank pistons to the crankshaft.','Carry the push of each power stroke from the piston to the crank.','The small end pivots on the piston pin. The big end, split and bolted, wraps around a crankpin it shares with a rod from the other bank.','Forged steel or titanium, with high-strength rod bolts.','Piston pin at the top, crankpin at the bottom.','A broken rod usually punches through the side of the block.','At 6,000 RPM each rod stops and reverses its direction 200 times a second.'],
 vRods(0),[0,0,0]),
Q('rodsR','Connecting rods, right bank',['Eight rods for the right bank, sitting right beside their left-bank partners on the same crankpins.','Carry the push of each right-bank power stroke to the crank.','Each pair of rods on a pin is offset by its own width, which is why the two banks are shifted slightly along the crank.','Forged steel or titanium.','Piston pin at the top, crankpin at the bottom.','Same failure as any rod: a bent rod knocks, a broken one wrecks the engine.','Sharing pins keeps the crankshaft as short as an eight-cylinder one.'],
 vRods(1),[0,0,0]),
Q('pistL','Pistons, left bank',['Eight forged aluminium pistons with three rings each.','Take the pressure of burning fuel and push it down the bore.','The top two rings seal the gas in. The bottom ring scrapes oil off the bore wall. A steel pin joins the piston to its rod.','Forged aluminium alloy, steel rings, hardened steel pin.','Slide in the block bores; pinned to the connecting rods.','A burnt or cracked piston loses compression and fills the crankcase with gas.','Peak combustion pressure pushes on each crown with about four tonnes of force.'],
 vPistons(0),[-.15,.25,0]),
Q('pistR','Pistons, right bank',['Eight more pistons for the right bank.','Turn combustion pressure into force on the crankshaft.','Same design as the left bank, set at the opposite 30° angle, so they rise and fall 60° of crank rotation apart from their partners on the same pin.','Forged aluminium alloy with steel rings.','Slide in the right-bank bores.','Scuffed skirts or stuck rings show up as smoke and lost power.','Sixteen pistons each displace about 0.5 L in an 8 L car V16.'],
 vPistons(1),[.15,.25,0]),
Q('headL','Cylinder head, left bank',['The cap over the left bank, with the combustion chambers, valves and ports.','Seals the tops of the cylinders and controls the gas flow into and out of them.','Each cylinder has four valves: two intake on the inner side and two exhaust on the outer side, with a spark plug in the middle.','Cast aluminium with steel valve seats and a copper-faced gasket.','Bolts to the block deck; the camshafts sit on top and the intake and exhaust bolt to its sides.','A blown head gasket mixes coolant and oil and causes overheating.','Thirty-two of the engine’s 64 valves live in this one casting.'],
 [box(.92,.42,5.9,...vAt(0,1.79),0,'alu',[0,0,VRZ(0)]),box(.86,.02,5.86,...vAt(0,1.585),0,'copper',[0,0,VRZ(0)]),...[...Array(8)].flatMap((_,i)=>[box(.05,.24,.3,...vAt(0,1.78,.48),vZ(0,i),'dark',[0,0,VRZ(0)]),box(.05,.24,.3,...vAt(0,1.78,-.48),vZ(0,i),'dark',[0,0,VRZ(0)])]),...[...Array(9)].map((_,i)=>box(.62,.06,.12,...vAt(0,2.03),VZ(i)-VSP/2,'alu',[0,0,VRZ(0)]))],[-.5,2.4,0]),
Q('headR','Cylinder head, right bank',['The right-bank head: the mirror image of the left one.','Seals the right-bank cylinders and carries their valves and ports.','Intake ports face into the V; exhaust ports face out to the headers.','Cast aluminium with a multi-layer steel and copper gasket.','Bolts to the right deck of the block.','A warped head leaks compression between neighbouring cylinders.','Cooling water flows through it from the exhaust side, which runs hottest.'],
 [box(.92,.42,5.9,...vAt(1,1.79),0,'alu',[0,0,VRZ(1)]),box(.86,.02,5.86,...vAt(1,1.585),0,'copper',[0,0,VRZ(1)]),...[...Array(8)].flatMap((_,i)=>[box(.05,.24,.3,...vAt(1,1.78,.48),vZ(1,i),'dark',[0,0,VRZ(1)]),box(.05,.24,.3,...vAt(1,1.78,-.48),vZ(1,i),'dark',[0,0,VRZ(1)])]),...[...Array(9)].map((_,i)=>box(.62,.06,.12,...vAt(1,2.03),VZ(i)-VSP/2,'alu',[0,0,VRZ(1)]))],[.5,2.4,0]),
...[0,1].map(b=>{const L=b?'right':'left',s=[];
 for(const k of[0,1]){const a=vCamAx(b,k),lb=[cyl(.055,.055,6.05,a[0],a[1],-.1,'steel',[H,0,0]),gear(.2,24,.06,a[0],a[1],-3.09,'steel')];
  for(let i=0;i<8;i++)for(const dz of[-.1,.1])lb.push(xyPrism(off2(rot2(lobe(.07,.045,28),(i*2.2+k*1.3+b*.5)%TAU),a[0],a[1]),.07,vZ(b,i)+dz,'steel'));
  s.push(...sub('c'+k,lb))}
 return Q('cams'+(b?'R':'L'),'Camshafts, '+L+' bank',['Two shafts with egg-shaped lobes: one for the intake valves, one for the exhaust valves.','Open each valve at exactly the right moment in the cycle.','Each lobe pushes its valve open as it turns past, and a spring closes it again. The cams turn at half crank speed, because each cylinder breathes once every two revolutions.','Chilled cast iron or hardened steel with ground lobes.','Driven by a chain from the crankshaft through the sprockets at the front.','A slipped chain lets the valves hit the pistons.','32 lobes per bank; together the four cams carry all 64.'],
  s,[b?.75:-.75,3.0,0])}),
...[0,1].map(b=>{const L=b?'right':'left',r=[0,0,VRZ(b)],base=vAt(b,2.0),prof=off2(rot2(rpoly([[-.4,0],[.4,0],[.34,.3],[-.34,.3]],.07),VRZ(b)),base[0],base[1]);
 const s=[xyPrism(prof,5.8,0,'red'),...[...Array(8)].flatMap((_,i)=>{const c=vAt(b,2.4),w=vAt(b,2.36,.22),z=vZ(b,i);return[box(.13,.24,.13,c[0],c[1],z,'black',r),box(.08,.06,.1,...vAt(b,2.54),z,'dark',r),box(.06,.05,.06,w[0],w[1],z,'dark',r)]}),
  ...[...Array(7)].map((_,i)=>box(.56,.03,.05,...vAt(b,2.31),VZ(i)+VSP/2,'red',r)),cyl(.025,.025,5.6,...vAt(b,2.36,.24),0,'orange',[H,0,0])];
 if(!b)s.push(cyl(.09,.09,.1,...vAt(b,2.32,-.2),-2.4,'black',r));
 return Q('cover'+(b?'R':'L'),'Cam cover & coil packs, '+L,['The ribbed red cover over the camshafts, with a row of eight ignition coils on top.','Keeps oil in around the cams and carries one coil for each cylinder.','Each coil steps 12 V up to about 40,000 V and fires its spark plug straight underneath. The engine computer times every spark individually.','Cast magnesium cover; coils of fine copper wire around an iron core.','Bolts to the head; the coils plug into the spark plugs and a wiring harness.','A failed coil means one cylinder stops firing: a misfire you can feel.','Painted red, as on many famous racing engines: it makes oil leaks easy to spot.'],
  s,[b?1.0:-1.0,3.6,0])}),
Q('intake','Intake: 16 velocity stacks',['Sixteen polished trumpets standing in the valley of the V, each feeding one cylinder.','Let air flow into each cylinder with as little restriction as possible.','The flared mouths ease air in without swirling. Each stack’s length is tuned so a pressure wave arrives at the valve just as it opens, packing extra air in. Injectors on the fuel rails spray fuel into each runner.','Spun aluminium stacks, cast runners, steel fuel rails.','Runners bolt to the inner side of each head; fuel rails feed the 16 injectors.','A leaking runner lets in unmetered air, and the engine runs lean and rough.','At full power a V16 breathes in about a cubic metre of air every second.'],
 [xyPrism(rrect(-.52,.52,2.44,2.52,.04),5.7,0,'dark'),...[0,1].flatMap(b=>[...Array(8)].flatMap((_,i)=>{const z=vZ(b,i),p=vAt(b,1.79,-.47),sx=b?.22:-.22;
  return[path([[p[0],p[1],z],[p[0]*.82,p[1]+.3,z],[sx*1.25,2.22,z],[sx,2.46,z]],.085,'alu'),lathe([[.1,0],[.1,.3],[.12,.42],[.165,.5],[.185,.52]],sx,2.52,z,'silver'),
   cyl(.03,.03,.14,sx*1.85,2.62,z,'dark',[0,0,b?-.6:.6])]})),
  ...[-1,1].map(sx=>cyl(.04,.04,5.6,sx*.44,2.66,0,'anod',[H,0,0])),cyl(.03,.03,5.4,0,2.58,0,'steel',[H,0,0])],[0,4.3,0]),
...[0,1].map(b=>{const sg=b?1:-1,L=b?'right':'left',s=[box(.05,.3,5.6,...vAt(b,1.78,.51),0,'steel',[0,0,VRZ(b)])],cz=[-1.4,1.4];
 for(let i=0;i<8;i++){const z=vZ(b,i),p=vAt(b,1.78,.53),zc=cz[i<4?0:1];
  s.push(path([[p[0],p[1],z],[p[0]+sg*.32,p[1]-.08,z],[sg*1.72,.85,z*.9+zc*.1],[sg*1.86,.15,(z+zc)/2],[sg*1.85,-.22,zc+((i%4)-1.5)*.05]],.072,VEXH))}
 for(const zc of cz)s.push(cyl(.17,.1,.34,sg*1.85,-.38,zc,VEXH2),path([[sg*1.85,-.55,zc],[sg*1.85,-.72,zc+.25],[sg*1.85,-.78,zc+.9],[sg*1.85,-.8,3.5]],.1,VEXH2));
 return Q('exh'+(b?'R':'L'),'Exhaust headers, '+L,['Eight tuned steel pipes from the '+L+'-bank exhaust ports, merging four-into-one twice.','Carry burnt gas away from the cylinders and help pull the next charge in.','Each pipe is the same length, so exhaust pulses reach the collector evenly spaced. A pulse leaving one pipe sucks gas out of its neighbours, which scavenges the cylinders.','Thin-wall stainless steel, turned bronze-brown by heat.','Bolts to the outer face of the head; the collectors feed the tailpipes and catalytic converters.','A cracked header ticks, leaks and can set nearby wiring alight.','Header pipes glow orange at full load, around 900 °C.'],
  s,[sg*1.6,1.6,0])}),
Q('front','Timing cover & accessory drive',['The front cover hiding the cam chains, with the crank pulley, water pump and alternator.','Seals in the timing chains and drives the engine’s accessories from the crankshaft.','The crank pulley turns a ribbed belt that spins the water pump and the alternator. Behind the cover, chains drive the four camshafts at half speed.','Cast aluminium cover; steel pulleys; rubber harmonic damper and belt.','Bolts to the front of the block and heads; the pulley bolts to the crank snout.','A snapped belt stops the water pump, and the engine overheats in minutes.','The damper ring on the pulley soaks up the twisting vibrations of a long crankshaft.'],
 [xyPrism([[-.78,-.42],[.78,-.42],vAt(1,.5,.44),vAt(1,2.3,.5),vAt(1,2.3,-.5),[0,1.05],vAt(0,2.3,-.5),vAt(0,2.3,.5),vAt(0,.5,.44)],.16,-3.24,'dark'),
  ...sub('pul',[cyl(.4,.4,.1,0,0,-3.42,'dark',[H,0,0]),...[0,1,2,3].map(k=>tube(.405,.405,.012,0,0,-3.385-k*.025,'steel',[H,0,0])),cyl(.34,.34,.06,0,0,-3.5,'rubber',[H,0,0]),cyl(.1,.1,.08,0,0,-3.56,'steel',[H,0,0])]),
  cyl(.2,.2,.08,0,1.05,-3.4,'steel',[H,0,0]),cyl(.12,.12,.2,0,1.05,-3.3,'alu',[H,0,0]),cyl(.24,.24,.45,-.95,.42,-3.1,'silver',[H,0,0]),cyl(.12,.12,.08,-.95,.42,-3.38,'steel',[H,0,0]),
  ...[...Array(10)].map((_,k)=>box(.02,.42,.4,-.95+cos(k/10*TAU)*.24,.42+sin(k/10*TAU)*.24,-3.1,'dark',[0,0,k/10*TAU+H])),
  path([[.41,0,-3.42],[.2,1.0,-3.42],[0,1.26,-3.42],[-.2,1.0,-3.42],[-.75,.68,-3.42],[-1.12,.5,-3.42],[-1.0,.29,-3.42],[-.42,-.2,-3.42],[0,-.41,-3.42],[.33,-.24,-3.42],[.41,0,-3.42]],.025,'rubber')],[0,.3,-1.8]),
Q('fly','Flywheel',['A heavy toothed disc bolted to the back of the crankshaft.','Smooths out the engine’s rotation and gives the starter something to turn.','Its mass stores energy between power strokes. The ring of teeth around the edge meshes with the starter motor, and the clutch presses against its face.','Steel ring gear on a cast-iron or billet-steel disc.','Bolts to the crank flange; the clutch and gearbox sit behind it.','A cracked flywheel can burst at high RPM, which is why race engines use steel ones.','A V16 needs a lighter flywheel than a small engine, because its 16 overlapping power strokes are already smooth.'],
 [gear(.78,120,.12,0,0,3.3,'steel'),disc(.7,.12,.1,0,0,3.3,'dark',[H,0,0]),...[...Array(8)].map((_,k)=>cyl(.035,.035,.14,cos(k/8*TAU)*.24,sin(k/8*TAU)*.24,3.3,'steel',[H,0,0]))],[0,0,1.8],{pv:[0,0,3.3]})],
sim:{desc:'The crankshaft turns two banks of eight pistons. The cams spin at half speed, and a spark fires every 45° of crank rotation.',
steps:['The crankshaft turns. Eight crankpins each carry two rods, one from each bank.','Intake: a piston moves down, and its intake cam opens the valves to draw air through its velocity stack.','Compression: the valves close and the piston rises, squeezing the charge to about a tenth of its volume.','Power: the coil fires the plug and the burning gas drives the piston down. Another cylinder fires 45° later.','Exhaust: the exhaust cam opens the outer valves and the piston pushes hot gas into the headers.'],
fx:F=>{const fire=[],spark=[];for(const b of[0,1])for(let i=0;i<8;i++){const g=F.glowSphere(.2,0xff7a1a),c=vAt(b,1.66);g.position.set(c[0],c[1],vZ(b,i));fire.push(g);
  const k=F.glowSphere(.09,0x9fd8ff),q=vAt(b,2.56);k.position.set(q[0],q[1],vZ(b,i));spark.push(k)}
 return{fire,spark,
  air:F.flow((u,i)=>{const k=i%16,b=k<8?0:1,z=vZ(b,k%8),sx=b?.22:-.22,w=(1-u)*.12;return[sx+sin(i*7.1)*w,3.5-u*1.0,z+cos(i*3.3)*w]},176,0xbfe6ff,.05,.7),
  gas:F.flow((u,i)=>{const k=i%4,sg=k<2?-1:1,zc=k%2?1.4:-1.4,j=((i*.37)%1-.5)*.12;return[sg*1.85+j,-.8+j*.5,3.5+u*1.4]},96,0xffa060,.07,.9)}},
tick:(s,P,X,F)=>{const th=s.t*4.2,ang=-th;
 P.crank.a.rotation.z=ang;P.fly.a.rotation.z=ang;P.front.subs.pul.rotation.z=ang;
 let last='',lastPh=9;
 for(const b of[0,1]){const u=VU(b),side=b?'R':'L',au=b?VB:-VB;
  for(let i=0;i<8;i++){const k=vKin(th,b,i),k0=VK0[b][i];
   P['pist'+side].subs['p'+i].position.set(u[0]*(k.s-k0.s),u[1]*(k.s-k0.s),0);
   const d=vRodA(k)-vRodA(k0),R=o=>[o[0]*cos(d)-o[1]*sin(d),o[0]*sin(d)+o[1]*cos(d)],r0=R(k0.p),ro=P['rods'+side].subs['r'+i];ro.rotation.z=d;ro.position.set(k.p[0]-r0[0],k.p[1]-r0[1],0);
   const ph=((th+VPIN[i]-au+TAU*((i+b)%2))%(2*TAU)+2*TAU)%(2*TAU),on=ph<.9,g=X.fire[b*8+i],sp=X.spark[b*8+i];
   g.visible=on;g.scale.setScalar(on?1.25-ph:.1);g.position.set(u[0]*(k.s+.32),u[1]*(k.s+.32),vZ(b,i));sp.visible=ph<.25;
   if(ph<lastPh){lastPh=ph;last=`${i+1}, ${b?'right':'left'} bank`}}
  for(const c of[0,1])rotAbout(P['cams'+side].subs['c'+c],vCamAx(b,c),-th/2)}
 return `Crank speed 1,500 RPM (slowed) · Cylinder firing ${last} · Power stroke every 45°`}}});
