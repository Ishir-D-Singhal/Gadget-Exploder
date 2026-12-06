/* ===== DETAIL PACK =====
   Adds fine detail and extra parts to the base models in data-a/b/c, without touching their texts or simulations.
   qX(id, fn, opts): fn(partsById) may push shapes into existing parts (qAdd) and returns extra parts to append.
   Every part is merged into a few draw calls (mg) except those listed in opts.keep, whose sims move individual pieces. */
const qRng=seed=>()=>((seed=(seed*16807)%2147483647)-1)/2147483646;
const qX=(id,f,o={})=>{const d=DEVICES.find(x=>x.id===id);if(!d)return;const m0=d.make;if(o.fid)d.fid=o.fid;Object.assign(d,o.meta||{});
 if(o.tick&&d.sim){const t0=d.sim.tick;d.sim.tick=(S,P,X,F)=>{const r=t0(S,P,X,F);o.tick(S,P,X,F);return r}}
 d.make=()=>{const ps=m0(),by={};ps.forEach(p=>by[p.id]=p);const all=[...ps,...(f(by)||[])];for(const p of all){p.s=p.s.flat(Infinity).filter(Boolean);if(!(o.keep||[]).includes(p.id))p.mg=1}return all}};
const qAdd=(p,...arr)=>{p.s.push(...arr.flat(Infinity).filter(Boolean))};
const qRing=(n,R,fn,a0=0)=>[...Array(n)].map((_,k)=>{const a=a0+k*TAU/n;return fn(cos(a)*R,sin(a)*R,a,k)});
const qScat=(r,n,x0,x1,y0,y1,fn)=>[...Array(n)].map((_,k)=>fn(x0+(x1-x0)*r(),y0+(y1-y0)*r(),r(),k));
const qGrid=(nx,ny,x0,x1,y0,y1,fn)=>{const o=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)o.push(fn(x0+(x1-x0)*(nx<2?.5:i/(nx-1)),y0+(y1-y0)*(ny<2?.5:j/(ny-1)),i,j));return o};
const SMD='#c7b08a';

/* ---------- smartphone ---------- */
qX('smartphone',b=>{const r=qRng(7);
 qAdd(b.display,cyl(.045,.045,.02,0,1.48,.182,'lens',[H,0,0]),box(.32,.025,.012,0,1.585,.182,'dark'),box(.5,.4,.008,0,-1.5,.132,'copper'),box(.3,.12,.02,0,-1.28,.13,'black'));
 qAdd(b.midframe,box(.035,.42,.07,.815,.75,0,'alu'),box(.035,.3,.07,-.815,.65,0,'alu'),box(.03,.36,.06,-.81,-.25,0,'alu'),cyl(.012,.012,.02,-.828,-.38,0,'dark',[0,0,H]),
  box(.34,.04,.11,0,-1.7,0,'dark'),box(.2,.045,.03,0,-1.7,0,'gold'),[0,1,2,3,4,5].map(k=>[cyl(.022,.022,.05,.3+k*.07,-1.69,0,'black'),cyl(.022,.022,.05,-.3-k*.07,-1.69,0,'black')]),
  [[.76,1.25],[-.76,1.25],[.76,-1.25],[-.76,-1.25]].map(([x,y])=>box(.085,.025,.205,x,y,0,'white')),[[.6,1.6],[-.6,1.6],[.6,-1.6],[-.6,-1.6]].map(([x,y])=>cyl(.03,.03,.05,x,y,.02,'steel',[H,0,0])));
 qAdd(b.soc,qRing(18,.34,(x,y)=>box(.035,.035,.02,.15+x,1+y,-.02,SMD)),box(.08,.06,.02,.15,.66,-.02,'silver'));
 qAdd(b.board,box(.4,.3,.05,-.45,.85,-.01,'silver'),box(.4,.3,.05,.02,.35,-.01,'silver'),box(.3,.08,.04,-.45,1.5,-.02,'dark'),box(.08,.3,.04,.55,.85,-.02,'dark'),box(.12,.07,.02,.6,1.25,-.03,'silver'),
  qScat(r,70,-.66,.66,.14,1.56,(x,y,k)=>box(k<.5?.045:.025,k<.5?.025:.045,.018,x,y,-.034,k<.75?SMD:'black')),qGrid(6,1,-.6,.6,.15,.15,x=>box(.06,.04,.01,x,.15,-.034,'gold')));
 qAdd(b.battery,box(.3,.18,.012,-.2,.04,-.05,'copper'),box(.14,.9,.004,-.58,-.8,-.013,'#e7d36a'),box(.14,.9,.004,.17,-.8,-.013,'#e7d36a'));
 qAdd(b.camera,cyl(.16,.16,.006,.4,1.3,-.208,'lens',[H,0,0]),cyl(.115,.115,.006,.4,.82,-.208,'lens',[H,0,0]),tor(.3,.02,.4,1.3,-.19,'steel'),tor(.22,.02,.4,.82,-.19,'steel'),
  cyl(.07,.07,.02,.05,1.06,-.15,'#f3e6b0',[H,0,0]),cyl(.025,.025,.02,.05,1.3,-.15,'black',[H,0,0]),cyl(.1,.1,.02,.05,.85,-.15,'black',[H,0,0]));
 qAdd(b.haptic,box(.14,.3,.01,.3,-1.2,-.02,'copper'));
 return[
 P('coil','Wireless charging coil',['A flat copper spiral on a ferrite sheet, ringed by small magnets.','Receives power from a charging pad without a cable and snaps magnetic accessories into place.','A pad drives alternating current through its own coil; the changing magnetic field induces a current in this coil (Qi, ~100–200 kHz). The ferrite sheet channels the field and shields the battery; the magnet ring aligns the two coils for best coupling.','Litz copper wire, ferrite, neodymium magnets.','Feeds the power-management IC, which charges the battery.','Misalignment wastes energy as heat; a damaged coil just stops wireless charging.','Wireless charging is typically 70–80% efficient — the rest warms the phone.'],
  [box(1.0,1.0,.008,0,-.15,-.09,'black'),...[0,1,2,3,4,5,6,7].map(k=>tor(.18+k*.035,.006,0,-.15,-.103,'copper')),qRing(18,.56,(x,y,a)=>box(.06,.1,.01,x,-.15+y,-.103,'silver',[0,0,a]))],[0,0,-2.4]),
 P('speaker','Loudspeaker module',['A sealed micro-speaker box at the bottom edge.','Plays ringtones, media and speakerphone audio.','A tiny voice coil drives a stiff diaphragm; the sealed box behind it acts as an acoustic spring so a 1 cm driver can make usable bass.','Neodymium magnet, polymer diaphragm, plastic enclosure, acoustic mesh.','Driven by the audio amplifier; sound exits through the grille holes in the bottom of the frame.','Water or dust in the grille muffles it.','Phones fill the speaker box with tiny porous beads so it behaves like a box twice the size.'],
  [box(.45,.22,.1,.48,-1.48,-.03,'black'),box(.4,.02,.08,.48,-1.6,-.03,'dark'),cyl(.08,.08,.02,.48,-1.48,.025,'silver',[H,0,0])],[.6,-1.3,0]),
 P('frontcam','Front camera',['A small selfie camera module behind a hole in the display.','Takes selfies and video calls and supports face unlock.','A fixed-focus lens images onto a compact CMOS sensor; the display punches a hole for it to look through.','Plastic lens elements, CMOS sensor, flex cable.','Connects to the board by a flex cable; looks out through the cover glass.','A cracked cover glass over it blurs every selfie.','Its lens stack is shorter than a grain of rice is long.'],
  [cyl(.06,.06,.12,0,1.48,.08,'black',[H,0,0]),box(.18,.18,.06,0,1.48,.04,'dark'),cyl(.035,.035,.01,0,1.48,.142,'lens',[H,0,0]),box(.1,.3,.006,0,1.28,.03,'copper')],[0,.6,1.2])]});

/* ---------- DSLR ---------- */
qX('dslr',b=>{const r=qRng(11),rz=[H,0,0];
 qAdd(b.body,cyl(.32,.32,.14,1.05,1.22,0,'dark'),cyl(.335,.335,.06,1.05,1.24,0,'rubber'),box(.03,.01,.12,1.05,1.3,.22,'white'),cyl(.13,.13,.06,-1.8,1.03,.55,'alu'),tor(.15,.025,-1.8,1.0,.55,'dark',rz),
  cyl(.2,.2,.07,-1.45,1.0,.2,'dark'),box(.55,.04,.5,0,1.695,-.05,'alu'),box(.45,.03,.4,0,1.72,-.05,'black'),box(2.0,1.35,.03,.35,-.1,-.765,'screen'),box(2.15,1.5,.02,.35,-.1,-.755,'black'),
  [.6,.3,0,-.3,-.6].map(y=>cyl(.08,.08,.04,-1.3,y,-.77,'dark',rz)),tor(.2,.035,-1.3,-.92,-.77,'dark'),box(.65,.4,.22,0,1.35,-.82,'rubber'),box(.4,.22,.01,0,1.35,-.935,'lens'),
  tor(.86,.05,0,0,.77,'alu'),cyl(.1,.1,.08,-.95,-.6,.78,'alu',rz),tor(.1,.025,1.72,.85,0,'steel',[0,H,0]),tor(.1,.025,-2.22,.85,.4,'steel',[0,H,0]),cyl(.07,.07,.03,-1.25,.75,.76,'orange',rz),
  [0,1,2].map(k=>cyl(.02,.02,.03,-.35+k*.08,1.16,.55,'black')),box(.7,1.9,.05,-1.8,0,.77,'rubber'));
 qAdd(b.barrel,qRing(44,.875,(x,y,a)=>box(.05,.07,.32,x,y,1.65,'rubber',[0,0,a])),tor(.8,.03,0,0,2.34,'alu'),tor(.87,.03,0,0,2.3,'dark'),tor(.78,.05,0,0,.8,'steel'),
  [0,1,2,3,4,5,6,7].map(k=>box(.05,.025,.03,-.18+k*.05,.74,.8,'gold')),box(.3,.12,.02,0,.86,1.15,'glass'),box(.04,.08,.02,.86,0,2.15,'red'));
 qAdd(b.elements,tor(.72,.03,0,0,2.1,'black'),tor(.6,.03,0,0,1.8,'black'),tor(.55,.03,0,0,1,'black'),cyl(.5,.5,.08,0,0,1.62,'glass',rz),cyl(.45,.45,.08,0,0,1.25,'glass',rz),tor(.5,.025,0,0,1.62,'black'),tor(.45,.025,0,0,1.25,'black'));
 qAdd(b.mirror,box(2.3,1.42,.05,0,.08,.02,'dark',[-.78,0,0]),box(.8,.5,.02,0,-.4,-.1,'mirror',[.75,0,0]),cyl(.04,.04,2.3,0,.55,-.45,'steel',[0,0,H]));
 qAdd(b.prism,box(2.2,.02,1.3,0,.92,0,'glass'),cyl(.25,.25,.08,0,1.35,-.6,'glass',rz),box(1.6,.04,1.0,0,.88,0,'dark'));
 qAdd(b.shutter,[0,1,2,3].map(k=>box(2.5,.4,.008,0,.62-k*.42,-.32,'black')),box(2.8,.12,.05,0,.9,-.36,'black'),box(2.8,.12,.05,0,-.9,-.36,'black'),box(.12,1.9,.05,1.35,0,-.36,'black'),box(.12,1.9,.05,-1.35,0,-.36,'black'),cyl(.12,.12,.15,1.2,-.85,-.38,'dark',rz));
 qAdd(b.sensor,box(2.3,1.55,.02,0,0,-.425,'glass'),box(2.8,2.0,.05,0,0,-.53,'steel'),[[1,1],[-1,1],[1,-1],[-1,-1]].map(([x,y])=>box(.35,.25,.06,x*1.15,y*.8,-.56,'copper')),
  [[1,1],[-1,1],[1,-1],[-1,-1]].map(([x,y])=>helix(.05,.012,5,.2,x*1.3,y*.95,-.62,'steel',rz)));
 return[
 P('batt','Battery pack',['A rechargeable lithium-ion pack that slides into the grip.','Powers the camera: sensor, processor, autofocus motors and screen.','Two cells in series give about 7.2 V; a chip inside reports charge level and temperature to the camera.','Lithium-ion cells, plastic case, gold contacts.','Contacts at its top mate with the camera’s power board.','A worn pack sags under the burst load of continuous shooting.','Optical viewfinders sip power, which is why DSLRs can shoot 1,000+ frames per charge.'],
  [box(.5,1.3,.45,-1.8,-.25,.4,'batt'),[0,1,2].map(k=>box(.06,.02,.04,-1.92+k*.12,.41,.4,'gold'))],[-1.6,-.6,0]),
 P('board','Main board & image processor',['The camera’s logic board, carrying the image processor, memory and the card slot.','Turns raw sensor data into finished photos and runs the camera.','The image processor demosaics the sensor’s colour-filter data, reduces noise, corrects the lens and compresses JPEGs — tens of millions of pixels, many times a second — while buffering into fast RAM.','FR-4 board, custom image-processor SoC, DRAM, SD card connector.','Reads the sensor over a high-speed bus; drives the screen; writes to the card.','A corrupted buffer or card error loses the burst being written.','A burst of 10 raw frames per second is roughly 500 MB/s of data.'],
  [box(2.6,1.7,.04,.2,0,-.62,'pcb'),box(.55,.55,.05,.4,.2,-.66,'black'),box(.4,.3,.04,-.5,.3,-.66,'black'),box(.4,.3,.04,-.5,-.2,-.66,'black'),box(.6,.08,.5,1.3,-.6,-.64,'steel'),
   qScat(r,40,-1.0,1.4,-.75,.75,(x,y,k)=>box(.05,.03,.02,x,y,-.645,k<.7?SMD:'black'))],[0,0,-3.2]),
 P('afmotor','Autofocus motor',['A ring-shaped ultrasonic motor inside the lens barrel.','Moves the focusing group quickly and silently.','A piezoelectric stator is driven at ultrasonic frequency so a travelling wave ripples around it; friction carries the rotor ring along, a few micrometres per wave crest.','Piezoceramic stator, phosphor-bronze ring, friction material.','Commanded by the camera’s phase-detection autofocus; turns the helicoid that moves the focus group.','A slipping friction layer makes focus hunt or stall.','The wave runs at around 30 kHz — far above hearing, hence near-silent focusing.'],
  [tube(.78,.78,.16,0,0,1.18,'copper',[H,0,0]),tor(.76,.03,0,0,1.1,'gold'),tor(.76,.03,0,0,1.26,'steel')],[0,1.8,1.2])]});

/* ---------- CPU & heatsink ---------- */
qX('cpu',b=>{const r=qRng(5);
 qAdd(b.socket,qGrid(18,18,-1.02,1.02,-1.02,1.02,(x,z)=>box(.05,.03,.05,x,.2,z,'gold')),[-1.6,-1.2,-.8,-.4,0,.4,.8,1.2,1.6].map(z=>[cyl(.12,.12,.34,-2.05,.22,z,'alu'),cyl(.115,.115,.02,-2.05,.4,z,'dark')]),
  [-1.6,-1.0,-.4,.2,.8,1.4].map(x=>box(.4,.25,.4,x,.18,-2.05,'dark')),[[1.9,1.9],[-1.9,1.9],[1.9,-1.9],[-1.9,-1.9]].map(([x,z])=>[tor(.13,.03,x,.06,z,'gold',[H,0,0]),cyl(.08,.08,.11,x,0,z,'dark')]),
  qScat(r,60,-2.4,2.4,1.55,2.4,(x,z,k)=>box(.07,.04,.04,x,.07,z,k<.6?SMD:'black')),box(.9,.1,.4,1.9,.1,1.0,'white'));
 qAdd(b.substrate,qScat(r,46,-.98,.98,-.98,.98,(x,z,k)=>Math.max(Math.abs(x),Math.abs(z))>.62?box(.05,.025,.08,x,.3,z,SMD):null).filter(Boolean),box(.12,.01,.12,-.92,.29,-.92,'gold'));
 qAdd(b.cold,[-.6,-.2,.2,.6].map(x=>[path([[x,.62,.3],[x,.62,.85],[x,.85,1.15],[x,2.9,1.15]],.07,'copper'),path([[x,.62,-.3],[x,.62,-.85],[x,.85,-1.15],[x,2.9,-1.15]],.07,'copper')]),
  [.4,-.4].map(x=>[box(.14,.06,2.8,x,.72,0,'steel'),cyl(.05,.05,.5,x,.5,1.35,'steel'),cyl(.05,.05,.5,x,.5,-1.35,'steel'),helix(.08,.015,6,.3,x,.55,1.35,'steel'),helix(.08,.015,6,.3,x,.55,-1.35,'steel'),cyl(.09,.09,.05,x,.78,1.35,'dark'),cyl(.09,.09,.05,x,.78,-1.35,'dark')]));
 qAdd(b.fins,[...Array(13)].map((_,k)=>box(2.6,.03,2.6,0,1.215+k*.13,0,'alu')),box(2.64,.05,2.64,0,2.93,0,'dark'),box(1.0,.01,.3,0,2.96,0,'orange'));
 return[
 P('retention','Retention frame & lever',['A spring-steel load plate with a hinged lever around the socket.','Clamps the processor evenly onto the socket’s pins.','Closing the lever pulls the load plate down with roughly 500–1,000 N, compressing every spring contact by the same small amount so all ~1,700 connections make contact.','Stainless spring steel, zinc-plated steel lever.','Hinges on the socket frame; presses on the edge of the heat spreader.','Too little force gives flaky memory or boot errors; uneven force bends the socket.','The plate’s gentle bow is deliberate — it flattens under load.'],
  [box(2.9,.05,.25,0,.33,1.32,'steel'),box(2.9,.05,.25,0,.33,-1.32,'steel'),box(.25,.05,2.4,1.32,.33,0,'steel'),box(.25,.05,2.4,-1.32,.33,0,'steel'),cyl(.04,.04,2.9,1.62,.25,0,'steel',[H,0,0]),
   path([[1.62,.25,1.45],[1.62,.3,1.75],[1.4,.35,1.85]],.04,'steel'),box(.25,.04,.35,1.45,.36,1.88,'dark'),cyl(.06,.06,.2,-1.55,.25,1.25,'steel',[0,0,H])],[1.4,1.8,0],{pv:[0,.33,0]}),
 P('paste','Thermal paste',['A thin layer of thermal interface material between heat spreader and cooler.','Fills microscopic gaps so heat flows instead of stalling in trapped air.','Even polished metal surfaces touch at only a few percent of their area. Paste — metal-oxide particles in silicone — conducts several times better than air and squeezes down to tens of micrometres.','Silicone oil with zinc-oxide, aluminium-oxide or silver particles.','Sandwiched between the IHS top and the cold plate under clamping pressure.','Dried-out paste can raise temperatures by 10–20 °C.','A pea-sized blob is enough; mounting pressure spreads it.'],
  [box(1.62,.012,1.62,0,.487,0,'#a5abb3')],[0,2.7,0]),
 P('shroud','Fan frame',['The square frame that holds the fan motor, with rubber corner pads.','Positions the fan and guides its airflow down through the fins.','The ring around the blade tips keeps air from spilling sideways; four struts hold the motor hub; rubber pads stop vibration reaching the fins.','Glass-filled nylon, silicone pads.','Clips onto the fin stack; the fan’s hub mounts in its centre.','A cracked strut lets the blades rub — a rattle, then a stall.','Tight tip gaps add more airflow than a faster motor would.'],
  [prism(rrect(-1.3,1.3,-1.3,1.3,.25),.3,0,3.3,0,'black',0,[[0,0,1.18],[1.08,1.08,.06],[-1.08,1.08,.06],[1.08,-1.08,.06],[-1.08,-1.08,.06]]),
   qRing(4,.75,(x,z,a)=>box(.86,.04,.08,x,3.12,z,'black',[0,-a,0]),PI/4),[[1,1],[-1,1],[1,-1],[-1,-1]].map(([x,z])=>cyl(.1,.1,.06,x*1.08,3.12,z*1.08,'orange'))],[0,5.8,0])]},
 {fid:'proportioned'});

/* ---------- graphics card ---------- */
qX('gpu',b=>{const r=qRng(3);
 qAdd(b.pcb,qScat(r,110,-2.9,2.9,-1.12,1.12,(x,z,k)=>box(k<.5?.07:.04,.04,k<.5?.04:.07,x,.065,z,k<.7?SMD:'black')),[-2.6,-2.4,-2.2,-2.0,-1.8,-1.6,-1.4].map(x=>[cyl(.08,.08,.18,x,.14,-.5,'dark'),cyl(.078,.078,.01,x,.235,-.5,'silver')]),
  box(.7,.3,.3,-2.0,.2,1.0,'black'),qGrid(6,2,-2.25,-1.75,.93,1.07,(x,z)=>box(.05,.02,.05,x,.36,z,'gold')),box(.04,.02,2.4,2.95,.06,0,'gold'));
 qAdd(b.gpu,qRing(16,.82,(x,z)=>box(.06,.03,.06,.6+x,.09,z,SMD)),box(1.36,.02,1.36,.6,.055,0,'dark'));
 qAdd(b.sink,[-.45,-.15,.15,.45].map(z=>path([[-2.3,.5,z],[-.4,.42,z],[.6,.38,z],[1.6,.42,z],[2.3,.5,z]],.07,'copper')),[...Array(25)].map((_,k)=>box(.03,.6,2.2,-2.305+k*.19,.85,0,'alu')),box(4.8,.05,2.2,0,.53,0,'alu'));
 qAdd(b.back,[[2.8,1],[2.8,-1],[-2.8,1],[-2.8,-1],[1.3,.7],[1.3,-.7],[-.1,.7],[-.1,-.7]].map(([x,z])=>cyl(.06,.06,.03,x,-.15,z,'steel')),box(1.6,.06,1.6,.6,-.16,0,'alu'),
  qGrid(10,1,-2.5,-.6,0,0,x=>box(.08,.02,1.4,x,-.135,0,'black')));
 qAdd(b.fan1,cyl(.18,.18,.01,-1.4,1.525,0,'orange'));qAdd(b.fan2,cyl(.18,.18,.01,1.9,1.525,0,'orange'));
 return[
 P('shroud','Cooler shroud',['The moulded cover over the heatsink, with two fan openings and an LED strip.','Channels the fans’ air through the fins and protects them.','Without the shroud much of the fan’s flow would escape sideways; the walls force it down through the fin stack and out of the ends of the card.','Glass-filled ABS / polycarbonate, aluminium trim, RGB LEDs.','Screws onto the heatsink; the fans sit in its openings.','A cracked shroud lets air bypass the fins and the GPU throttles.','Card coolers often move over 100 litres of air per second.'],
  [prism(rrect(-3,3,-1.2,1.2,.25),.1,0,1.3,0,'dark',0,[[-1.4,0,.97],[1.9,0,.97]]),box(6,.25,.05,0,1.2,1.22,'dark'),box(6,.25,.05,0,1.2,-1.22,'dark'),box(5.8,.03,.04,0,1.36,1.18,'cyan'),box(1.1,.03,2.0,.25,1.36,0,'silver')],[0,4.2,0]),
 P('bracket','I/O bracket & ports',['The steel bracket at the end of the card, with three DisplayPorts and one HDMI port.','Anchors the card in the case and connects monitors.','Display engines in the GPU drive these ports with high-speed serial links; the bracket screws to the case so plugging cables never stresses the board.','Nickel-plated steel, gold-plated contacts.','Soldered connectors on the PCB poke through its cut-outs.','A bent bracket can twist the slot and break the PCIe connection.','One DisplayPort 2.1 link carries up to 80 Gbit/s.'],
  [box(.04,1.7,2.5,3.05,.55,0,'steel'),[-.75,-.25,.25].map(z=>box(.06,.2,.34,3.08,.08,z,'black')),box(.06,.18,.42,3.08,.08,.8,'black'),qGrid(6,1,-1.0,1.0,0,0,z=>box(.05,.5,.1,3.08,.9,z,'black')),box(.35,.04,.4,3.2,1.4,-1.0,'steel')],[1.6,0,0])]},
 {fid:'proportioned'});

/* ---------- robotic arm ---------- */
qX('robotarm',b=>{const rz=[H,0,0];
 qAdd(b.base,qRing(10,1.02,(x,z)=>cyl(.07,.07,.06,x,.52,z,'steel',0,6)),tor(1.32,.03,0,.18,0,'cyan',rz),box(.45,.32,.3,0,.25,-1.32,'dark'),cyl(.08,.08,.15,-.1,.25,-1.5,'steel',rz),cyl(.08,.08,.15,.1,.25,-1.5,'steel',rz),
  box(.5,.02,.3,.9,.36,.9,'white',[0,-.78,0]),box(3.2,.08,3.2,0,-.04,0,'steel'),[[1.4,1.4],[-1.4,1.4],[1.4,-1.4],[-1.4,-1.4]].map(([x,z])=>cyl(.08,.08,.06,x,.03,z,'dark',0,6)));
 qAdd(b.turret,[.78,-.78].map(z=>[cyl(.53,.53,.06,0,1.5,z,'dark',rz),qRing(6,.4,(x,y)=>cyl(.035,.035,.04,x,1.5+y,z*1.04,'steel',rz))]),cyl(.28,.28,.5,0,1.25,-.95,'dark',rz),
  [0,1,2,3].map(k=>tor(.29,.02,0,1.25,-.8-k*.08,'steel')),box(.3,.2,.15,0,1.25,-1.25,'steel'),box(.02,.3,.5,.46,1.4,.2,'white'),box(.6,.04,.04,0,1.8,.6,'black'));
 qAdd(b.upper,[.43,-.43].map(z=>[cyl(.42,.42,.05,0,3.6,z,'dark',rz),qRing(6,.32,(x,y)=>cyl(.03,.03,.03,x,3.6+y,z*1.06,'steel',rz))]),box(.02,1.5,.45,.28,2.55,0,'dark'),box(.02,1.5,.45,-.28,2.55,0,'dark'),
  box(.02,.3,.3,.295,2.1,0,'white'),path([[.3,1.7,-.45],[.34,2.2,-.2],[.34,3.1,-.2],[.3,3.5,-.36]],.06,'black'),[2.1,2.8].map(y=>box(.1,.06,.14,.34,y,-.2,'steel')),[2.0,2.55,3.1].map(y=>box(.57,.04,.62,0,y,0,'orange')));
 qAdd(b.fore,box(.02,1.1,.36,.22,4.4,0,'dark'),box(.02,1.1,.36,-.22,4.4,0,'dark'),cyl(.2,.2,.5,0,4.15,-.42,'dark'),cyl(.205,.205,.05,0,4.42,-.42,'steel'),path([[.24,3.8,-.3],[.26,4.4,-.2],[.24,5.0,-.25]],.045,'black'),box(.44,.04,.52,0,4.0,0,'orange'));
 qAdd(b.wrist,qRing(8,.15,(x,z)=>cyl(.025,.025,.03,x,5.66,z,'steel')),tor(.31,.02,0,5.1,0,'cyan',rz));
 qAdd(b.grip,cyl(.04,.04,.1,.2,5.9,.2,'steel'),cyl(.04,.04,.1,-.2,5.9,.2,'steel'),box(.14,.1,.1,0,5.92,-.18,'black'),cyl(.025,.025,.01,0,5.92,-.235,'lens',rz));
 const drive=(id,name,y,z,R,n,par,ex)=>P(id,name,['A strain-wave (harmonic) gearbox: a rigid ring with '+(n+2)+' internal teeth, a thin flexible cup with '+n+' teeth, and an elliptical wave generator.','Gives the joint a reduction of about '+Math.round(n/2)+':1 with almost no backlash.','The wave generator flexes the cup so its teeth mesh with the ring at two opposite points. Each turn of the input walks the cup back by two teeth, so the output turns very slowly with very high torque.','Alloy-steel circular spline, thin-walled steel flexspline, ball-bearing wave generator.','Input from the joint servo motor; output bolts to the next link.','Fatigue cracks in the flexspline end the gear’s life; lubricant breakdown speeds it.','The same gear type steers the wheels of Mars rovers.'],
  [gear(R,n+2,.1,0,y,z,'steel'),gear(R*.84,n,.08,0,y,z+(z<0?-.07:.07),'alu'),cyl(R*.55,R*.55,.06,0,y,z+(z<0?-.13:.13),'dark',rz),tor(R*.56,.02,0,y,z+(z<0?-.13:.13),'steel')],ex,{pv:[0,y,0],par});
 const servo=(id,name,y,z,R,par,ex)=>P(id,name,['A brushless AC servo motor with a high-resolution encoder on its back.','Drives the joint precisely in position, speed and torque.','A field-oriented controller energises the windings to hold the rotor at exactly the commanded angle; the encoder reports position over a million counts per turn, closing the loop thousands of times per second. A spring brake holds the arm if power fails.','Neodymium rotor, copper windings, optical encoder, aluminium housing.','Turns the harmonic drive’s wave generator; wired back to the controller through the base.','A failed encoder makes the joint stop and fault — the arm cannot know where it is.','The brake engages within milliseconds of a power cut, so the arm never drops.'],
  [cyl(R,R,.55,0,y,z,'dark',rz),...[0,1,2,3,4].map(k=>tor(R*1.01,.015,0,y,z+(z<0?-1:1)*(-.2+k*.1),'steel')),cyl(R*.85,R*.85,.12,0,y,z+(z<0?-.33:.33),'alu',rz),box(.2,.16,.14,0,y+R*.9,z,'steel')],ex,{pv:[0,y,0],par});
 return[drive('drive2','Shoulder harmonic drive',1.5,-.95,.42,100,'turret',[0,0,-1.4]),servo('servo2','Shoulder servo motor',1.5,1.12,.33,'turret',[0,0,1.5]),drive('drive3','Elbow harmonic drive',3.6,-.6,.32,80,'upper',[0,0,-1.1]),servo('servo3','Elbow servo motor',3.6,.75,.26,'upper',[0,0,1.2])]},
 {keep:['grip'],fid:'proportioned'});

/* ---------- inline-4 engine ---------- */
qX('engine',b=>{const rz=[H,0,0],ZZ=[-1.65,-.55,.55,1.65];
 qAdd(b.block,[-2.4,-1.1,0,1.1,2.4].map(z=>[box(.9,.3,.22,0,-.36,z,'steel'),cyl(.05,.05,.35,.33,-.4,z,'steel',0,6),cyl(.05,.05,.35,-.33,-.4,z,'steel',0,6)]),
  [.86,-.86].map(x=>box(.12,.6,.9,x,.5,0,'dark')),cyl(.3,.3,.6,-1.05,.4,1.0,'blue',[0,0,H]),cyl(.2,.2,.1,-.8,.4,1.0,'steel',[0,0,H]),
  cyl(.12,.12,.4,.85,1.9,-2.3,'steel',[0,0,H]),qGrid(5,1,-2.2,2.2,0,0,z=>cyl(.06,.06,.08,.72,2.62,z,'steel',[0,0,H])));
 qAdd(b.head,qGrid(9,2,-2.4,2.4,-.6,.6,(z,x)=>cyl(.07,.07,.08,x,3.62,z,'steel',0,6)),ZZ.map(z=>[cyl(.17,.17,.06,-.76,3.15,z,'dark',[0,0,H]),cyl(.15,.15,.06,.76,3.1,z,'dark',[0,0,H])]));
 qAdd(b.valves,ZZ.flatMap(z=>[helix(.1,.016,6,.32,-.25,3.42,z,'steel'),helix(.1,.016,6,.32,.25,3.42,z,'steel'),cyl(.11,.11,.05,-.25,3.6,z,'steel'),cyl(.11,.11,.05,.25,3.6,z,'steel')]));
 for(let i=0;i<4;i++){const z=ZZ[i];qAdd(b['pis'+(i+1)],tor(.44,.022,0,2.44,z,'steel',rz),tor(.44,.022,0,2.36,z,'steel',rz),cyl(.3,.3,.012,0,2.58,z,'dark'));
  qAdd(b['rod'+(i+1)],cyl(.04,.04,.3,.14,.5,z,'steel'),cyl(.04,.04,.3,-.14,.5,z,'steel'),box(.26,.12,.12,0,.32,z,'steel'))}
 qAdd(b.crank,cyl(.28,.28,.3,0,0,2.55,'steel',rz));
 const chain=[];{const A=[0,0],B=[0,3.75],ra=.29,rb=.55;for(let k=0;k<=16;k++){const a=PI+k/16*PI;chain.push([ra*cos(a),A[1]+ra*sin(a),-2.85])}for(let k=0;k<=24;k++){const a=k/24*PI;chain.push([rb*cos(a),B[1]+rb*sin(a),-2.85])}chain.push(chain[0])}
 return[
 P('timing','Timing chain & pulley',['A sprocket on the crankshaft, a roller chain with guides and a tensioner, and the front pulley.','Keeps the camshaft locked in step with the crankshaft — exactly one cam turn per two crank turns.','The crank sprocket has half as many teeth as the cam sprocket, giving the 2:1 ratio the four-stroke cycle needs. A hydraulic tensioner keeps the slack side tight; the pulley drives the accessory belt and damps torsional vibration.','Hardened steel chain and sprockets, nylon-faced guides, rubber-bonded damper pulley.','Turns with the crank; drives the cam sprocket; the belt on the pulley turns the alternator and pumps.','A jumped or broken chain lets valves hit pistons in many engines — a very expensive failure.','The chain runs in oil and should last the life of the engine.'],
  [gear(.25,22,.12,0,0,-2.85,'steel'),path(chain,.035,'dark'),box(.08,2.6,.1,-.48,1.9,-2.85,'orange',[0,0,.07]),box(.08,2.6,.1,.48,1.9,-2.85,'dark',[0,0,-.07]),cyl(.08,.08,.25,-.62,1.3,-2.85,'steel',rz),
   cyl(.55,.55,.25,0,0,-3.15,'dark',rz),[-3.08,-3.15,-3.22].map(z=>tor(.55,.02,0,0,z,'steel')),cyl(.12,.12,.08,0,0,-3.3,'steel',rz,6)],[0,0,-2.0]),
 P('camgear','Cam sprocket',['The large sprocket on the end of the camshaft, with twice the crank sprocket’s teeth.','Is driven by the chain and turns the camshaft at half crank speed.','Its 44 teeth against the crank’s 22 halve the speed; a variable-timing phaser inside can rotate it a few degrees relative to the cam to shift valve timing with rpm.','Sintered or forged steel.','Bolts to the camshaft nose.','A loose sprocket bolt throws off timing and the engine runs rough or not at all.','Variable cam timing can move the cam by ~50 crank degrees while driving.'],
  [gear(.5,44,.12,0,3.75,-2.85,'steel'),cyl(.2,.2,.18,0,3.75,-2.85,'dark',rz),cyl(.08,.08,.06,0,3.75,-2.96,'steel',rz,6)],[0,1.4,-2.0],{pv:[0,3.75,0]}),
 P('cover','Valve cover',['A ribbed cast cover over the camshaft and valve train.','Keeps oil in and dirt out, and carries the oil filler cap.','Oil sprayed over the cam and valves drains back down; the cover’s baffles separate oil mist from crankcase gases before they are sent back to the intake.','Cast aluminium or glass-filled nylon, rubber gasket.','Bolts to the top of the cylinder head; coils sit in its plug wells.','A leaking gasket drips oil onto the hot exhaust — the classic burning-oil smell.','Painted red covers gave rise to the name “red-top” for some performance engines.'],
  [box(1.5,.42,5.2,0,3.82,0,'red'),qGrid(8,1,-2.2,2.2,0,0,z=>box(1.3,.05,.06,0,4.05,z,'red')),cyl(.17,.17,.1,-.4,4.07,-1.9,'black'),[-2.5,-.8,.8,2.5].map(z=>[cyl(.04,.04,.06,.68,4.0,z,'steel',0,6),cyl(.04,.04,.06,-.68,4.0,z,'steel',0,6)])],[0,6.8,0]),
 P('ignition','Spark plugs & coils',['Four coil-on-plug units, each sitting directly on a spark plug.','Fire the air–fuel mixture at precisely the right moment.','The engine computer switches each coil’s primary off; the collapsing field induces 20–40 kV in the secondary, which jumps the plug’s gap as a spark a few degrees before top dead centre.','Ceramic insulator, nickel/iridium electrodes, steel shell; epoxy-potted coils.','Plugs thread into the head; coils press on through the valve cover and plug into the wiring loom.','A worn plug or failing coil gives a misfire — a stumble and a flashing check-engine light.','At 6,000 rpm each plug fires 50 times a second.'],
  ZZ.map(z=>[cyl(.06,.06,.5,.45,3.35,z,'white'),cyl(.1,.1,.12,.45,3.05,z,'steel',0,6),cyl(.07,.07,.55,.45,3.9,z,'black'),box(.38,.26,.38,.45,4.3,z,'black'),box(.12,.1,.18,.45,4.3,z+.25,'dark')]),[1.2,7.6,0]),
 P('intake','Intake manifold & throttle',['A plenum with four tuned runners and an electronically controlled throttle body.','Shares incoming air evenly between the cylinders and meters how much the engine breathes.','The throttle plate sets airflow and therefore power. Each runner’s length is tuned so pressure waves arrive at the valve just as it opens, packing in extra air at certain speeds.','Glass-filled nylon or cast aluminium; aluminium throttle body.','Bolts to the intake side of the head; air arrives from the filter; fuel injectors spray into the runners.','A vacuum leak lets in unmetered air: rough idle and lean running.','Tuned runners can add 5–10% torque in their target rpm band — free power from acoustics.'],
  [ZZ.map(z=>path([[-.72,3.15,z],[-1.15,3.2,z],[-1.55,2.95,z*.92],[-1.75,2.4,z*.85]],.14,'alu')),cyl(.38,.38,4.2,-1.85,2.15,0,'alu',rz),cyl(.26,.26,.45,-1.85,2.15,-2.3,'alu',rz),cyl(.22,.22,.02,-1.85,2.15,-2.5,'steel',rz),box(.3,.2,.2,-1.85,2.5,-2.3,'black'),
   ZZ.map(z=>cyl(.05,.05,.3,-1.2,3.38,z,'black'))],[-2.6,0,0]),
 P('exhaust','Exhaust manifold',['Four steel header pipes merging into a collector.','Carries hot exhaust gas away from the cylinders to the catalytic converter.','The firing order 1-3-4-2 means pulses arrive one after another; merging pipes of similar length lets each pulse help pull the next cylinder’s gas out (scavenging).','Stainless steel tube, cast-iron flange, multi-layer steel gasket.','Bolts to the exhaust side of the head; feeds the catalytic converter and silencer.','A cracked header ticks loudly on cold start and upsets the oxygen sensor.','Gas leaves the exhaust valve at up to 900 °C — the pipes can glow red under full load.'],
  [ZZ.map(z=>path([[.72,3.1,z],[1.15,3.05,z],[1.45,2.4,z*.8],[1.5,1.4,z*.35],[1.5,.7,0]],.12,'steel')),cyl(.22,.22,.8,1.5,.3,0,'steel'),cyl(.08,.08,.25,1.75,.6,0,'dark',[0,0,H]),box(.08,.5,5,.79,3.1,0,'steel')],[2.8,0,0]),
 P('sump','Oil sump',['The ribbed pan bolted under the block, with a drain plug.','Holds the engine oil and lets it cool before the pump picks it up again.','Oil drains down from the bearings and valve train; a pickup tube near the bottom feeds the pump, which pushes it back through filters and galleries to every bearing.','Cast aluminium or pressed steel, steel drain plug.','Bolts to the bottom of the block; the oil pump draws from it.','A cracked sump drains the oil and the bearings seize within minutes.','Ribs stiffen the pan and add cooling area at the same time.'],
  [box(1.5,.55,4.9,0,-.98,0,'alu'),qGrid(7,1,-2.1,2.1,0,0,z=>box(1.5,.06,.06,0,-1.28,z,'alu')),cyl(.08,.08,.12,0,-1.3,1.8,'steel',0,6),path([[0,-.8,.6],[0,-1.1,.2],[0,-1.15,-.4]],.05,'steel')],[0,-4.2,0])]},
 {keep:['valves'],fid:'proportioned',tick:(S,P)=>{if(P.timing)P.timing.a.rotation.z=P.crank.a.rotation.z;if(P.camgear)P.camgear.a.rotation.z=P.cam.a.rotation.z}});

/* ---------- disc brake ---------- */
qX('brake',b=>{const rx=[0,0,H];
 qAdd(b.hub,disc(.86,.55,.05,-.95,0,0,'steel',rx,{holes:[{n:40,ring:.7,r:.04}]}),[0,1,2,3,4].map(k=>{const a=k*TAU/5;return cyl(.1,.1,.1,-.3,cos(a)*.65,sin(a)*.65,'steel',rx,6)}),cyl(.3,.3,.15,-.3,0,0,'dark',rx));
 qAdd(b.caliper,cyl(.05,.05,.25,-.62,2.2,.55,'steel'),cyl(.08,.08,.08,-.62,2.32,.55,'rubber'),cyl(.09,.09,.18,-.95,1.8,.45,'steel',rx,6),path([[-1.0,1.8,.45],[-1.4,2.1,.9],[-1.9,2.0,1.3],[-2.5,1.6,1.4]],.045,'steel'),
  [.55,-.55].map(z=>cyl(.1,.1,.25,-.95,1.15,z,'steel',rx,6)),cyl(.04,.04,1.5,0,1.88,.3,'steel',rx),path([[-.5,1.95,-.3],[0,2.02,-.45],[.5,1.95,-.3]],.02,'steel'),box(.02,.35,.9,.875,1.6,0,'white'),
  [-.4,.4].map(z=>tor(.4,.04,.87,1.4,z,'red',[0,H,0])));
 qAdd(b.pad1,box(.05,.85,1.15,-.285,1.5,0,'steel'),box(.125,.82,.03,-.2,1.5,0,'dark'),box(.02,.15,.05,-.32,1.0,.5,'steel'));
 qAdd(b.pad2,box(.05,.85,1.15,.285,1.5,0,'steel'),box(.125,.82,.03,.2,1.5,0,'dark'));
 qAdd(b.piston,tor(.4,.03,-.55,1.5,0,'rubber',[0,H,0]),tor(.38,.05,-.34,1.5,0,'rubber',[0,H,0]),cyl(.3,.3,.02,-.3,1.5,0,'dark',rx));
 return[
 P('shield','Dust shield',['A thin pressed-steel plate behind the rotor.','Keeps road spray and grit off the inner rotor face and directs cooling air.','It sits millimetres from the disc; its shape funnels air into the rotor’s vents while blocking stones thrown up by the tyre.','Pressed, coated steel.','Bolts to the steering knuckle behind the rotor.','A bent shield scrapes the rotor and squeals.','Racing cars often remove it — and add ducts instead — to run the brakes cooler.'],
  [disc(2.1,.95,.03,-.5,0,0,'dark',rx,{holes:[{n:8,ring:1.3,r:.15}]})],[-2.2,0,0]),
 P('knuckle','Steering knuckle & ABS sensor',['The cast upright that carries the wheel bearing, the caliper mounts, the steering arm and the ABS wheel-speed sensor.','Connects the wheel and brake to the suspension and steering.','The hub spins in a sealed bearing pressed into the knuckle. A magnetic sensor watches the toothed ring on the hub; if a wheel slows much faster than the others, the ABS unit briefly releases that brake so the tyre keeps gripping.','Cast iron or forged aluminium; Hall-effect sensor.','Caliper bolts to its ears; ball joints connect it to the control arms; the tie rod steers it.','A failed sensor turns off ABS and lights the dashboard warning.','ABS can pulse a brake up to about 15 times a second.'],
  [cyl(.7,.7,.35,-1.15,0,0,'dark',rx),box(.32,2.6,.45,-1.2,-.2,0,'dark'),box(.25,.5,1.6,-1.05,1.2,0,'dark'),sph(.2,-1.2,-1.55,0,'steel'),box(.25,.25,1.2,-1.2,-.6,.8,'dark'),sph(.15,-1.2,-.6,1.45,'steel'),
   cyl(.06,.06,.45,-.95,.95,0,'black'),path([[-.95,1.18,0],[-1.3,1.4,-.3],[-1.6,1.2,-.8],[-2.2,1.0,-1.1]],.025,'black')],[-4.6,0,0])]},
 {fid:'proportioned'});

/* ---------- turbofan ---------- */
qX('turbofan',b=>{const rz=[H,0,0],stat=(z,h,t,n,m)=>rotor(h,t,n,.11,0,0,z,m,rz,{pr:78,pt:72,th:.08,cb:-.05});
 qAdd(b.nacelle,tor(1.66,.09,0,0,3.5,'silver'),box(.25,.9,3.2,0,2.1,1.1,'alu'),box(.4,.3,1.4,0,2.6,.3,'alu'),qRing(24,1.58,(x,y,a)=>box(.05,.14,.7,x,y,.0,'dark',[0,0,a])),tor(.84,.03,0,0,2.1,'steel'));
 qAdd(b.comb,qRing(18,.54,(x,y)=>cyl(.035,.035,.25,x,y,.05,'steel',rz)),tor(.82,.03,0,0,.05,'copper'),qRing(4,.82,(x,y)=>path([[x,y,.05],[x*1.5,y*1.5,.1],[x*1.85,y*1.85,.3]],.025,'copper'),PI/4),
  [-.2,-.45,-.7].map(z=>tor(.7,.015,0,0,z,'dark')),cyl(.04,.04,.6,.0,.95,-.25,'steel'));
 qAdd(b.shaft,[2.5,-.9,-2.5].map(z=>tor(.15,.05,0,0,z,'silver')));
 qAdd(b.nozzle,tor(.9,.03,0,0,-2.5,'steel'),tor(.76,.03,0,0,-3.28,'steel'),qRing(12,.78,(x,y,a)=>box(.2,.02,.25,x,y,-3.4,'steel',[0,0,a+H])));
 return[
 P('ogv','Fan outlet guide vanes',['A ring of 44 fixed vanes just behind the fan.','Straighten the swirling air leaving the fan so the bypass flow exits straight back, adding thrust.','The fan leaves air spinning; the cambered vanes turn it axial, converting swirl into pressure. They also act as structural struts holding the fan case to the core.','Aluminium alloy or carbon composite.','Span the bypass duct between core casing and fan case.','Damaged vanes add noise and cost a few percent of thrust.','About 80–90% of a modern turbofan’s thrust comes from bypass air that never enters the core.'],
  [rotor(.86,1.62,44,.3,0,0,2.25,'alu',rz,{pr:80,pt:82,th:.08,cb:-.06}),tube(.86,.86,.35,0,0,2.25,'steel',rz)],[0,0,1.6]),
 P('cstat','Compressor stator vanes',['Fixed vane rows between the compressor’s rotating stages.','Turn the airflow back toward axial and convert its speed into pressure before the next rotor stage.','Each rotor adds speed and swirl; the stator behind it diffuses the flow, so pressure rises stage by stage — about 1.3× per stage here, 40× overall in a big engine.','Titanium front stages, nickel alloy at the hot rear.','Mounted in the compressor casing between the rotor discs.','A cracked vane can be swallowed by the next stage and wreck it.','The last stages run so hot from compression alone (~650 °C) that they need nickel alloys.'],
  [[1.86,.45,.73,44],[1.58,.44,.68,42],[1.3,.43,.63,40],[1.02,.42,.58,38],[.74,.41,.53,36],[.46,.4,.48,34]].map(([z,h,t,n])=>stat(z,h,t,n,'alu')),[0,1.8,1.2]),
 P('ngv','Turbine guide vanes',['Rows of cooled, fixed nozzle vanes in front of each turbine stage.','Accelerate and aim the hot gas onto the turbine blades at the right angle.','The vanes form converging channels that speed the gas up and swirl it; the blades behind extract that swirl as torque. Tiny holes bleed compressor air over their surface as a cooling film.','Single-crystal nickel superalloy with thermal-barrier coating.','Fixed in the turbine casing between rotor stages.','Burnt or cracked vanes reduce efficiency and raise exhaust temperature.','The first vanes sit in gas hotter than their own melting point — only cooling films keep them alive.'],
  [[-1.15,.3,.52,30],[-1.45,.3,.57,32],[-1.75,.3,.62,34],[-2.05,.3,.67,36]].map(([z,h,t,n])=>rotor(h,t,n,.11,0,0,z,'dark',rz,{pr:-75,pt:-70,th:.1,cb:.06})),[0,-1.8,-1.2]),
 P('acc','Accessory gearbox',['A gearbox slung under the core, driven by a radial shaft from the engine.','Powers the fuel pump, oil pumps, hydraulic pump and generator.','A bevel gear on the high-pressure shaft turns a radial driveshaft down through a strut; the gearbox splits that power to each accessory at the speed it needs.','Aluminium/magnesium casing, steel gears.','Driven by the core; feeds fuel to the combustor and electricity to the aircraft.','A gearbox failure can starve the engine of fuel or oil — the engine is shut down.','The starter also lives here: it spins the engine up through the same radial shaft.'],
  [box(.8,.35,1.4,0,-1.22,.6,'dark'),cyl(.2,.2,.45,.3,-1.22,1.4,'silver',rz),cyl(.16,.16,.4,-.3,-1.22,1.35,'steel',rz),cyl(.05,.05,.5,0,-.95,.6,'steel'),path([[.2,-1.1,.0],[.4,-.9,-.3],[.5,-.75,-.6]],.04,'copper'),path([[-.2,-1.1,.0],[-.45,-.9,-.2],[-.6,-.7,-.5]],.04,'steel')],[0,-2.6,0])]},
 {fid:'proportioned'});

/* ---------- liquid rocket engine ---------- */
qX('rocket',b=>{const rx=[H,0,0],prof=[[.42,.95],[.52,.6],[.72,.2],[.97,-.3],[1.22,-.9],[1.47,-1.7],[1.62,-2.38]];
 qAdd(b.inj,cyl(.95,.95,.08,0,2.56,0,'steel'),qRing(16,.88,(x,z)=>cyl(.04,.04,.12,x,2.6,z,'steel',0,6)),cyl(.18,.18,.3,0,3.7,0,'steel'),tor(.2,.04,0,3.6,0,'steel',rx),cyl(.1,.1,.4,.5,3.4,.3,'steel',[.5,0,-.5]));
 qAdd(b.chamber,qRing(40,.815,(x,z,a)=>box(.035,1.45,.07,x,1.75,z,'copper',[0,-a,0])),tor(.88,.07,0,1.0,0,'steel',rx),tor(.88,.07,0,2.45,0,'steel',rx));
 qAdd(b.nozzle,[[-.9,1.23],[-1.7,1.48],[-2.33,1.63]].map(([y,r])=>tor(r,.035,0,y,0,'steel',rx)),qRing(36,1,(c,s)=>path(prof.map(([r,y])=>[c*(r+.02),y,s*(r+.02)]),.022,'copper')));
 qAdd(b.pump,tor(.42,.04,1.8,2.35,0,'steel',rx),tor(.42,.04,1.8,1.45,0,'steel',rx),qRing(12,.38,(x,z)=>cyl(.03,.03,.06,1.8+x,2.37,z,'steel',0,6)));
 qAdd(b.lines,[[.9,3.3,.3],[.9,3.3,-.3]].map(([x,y,z])=>[box(.3,.3,.3,x,y,z,'alu'),cyl(.1,.1,.35,x,y+.32,z,'dark'),tor(.11,.03,x-.25,y,z,'steel',[0,H,0]),tor(.11,.03,x+.25,y,z,'steel',[0,H,0])]),
  [[1.5,2.5,.3],[1.5,2.5,-.3],[.3,2.8,.3],[.3,2.8,-.3]].map(([x,y,z])=>tor(.11,.03,x,y,z,'steel',rx)));
 qAdd(b.gimbal,[[-1.1,0],[0,1.1]].map(([x,z])=>[cyl(.13,.13,.55,x,3.75,z,'dark'),tor(.08,.025,x,3.02,z,'steel'),tor(.08,.025,x,4.0,z,'steel'),path([[x*.9,3.3,z*.9],[x*.6,3.7,z*.6]],.03,'copper')]),box(.4,.3,.4,0,3.05,0,'steel'));
 return[
 P('gg','Gas generator & exhaust',['A small combustion chamber that burns a little propellant, fuel-rich, to drive the turbopump’s turbine.','Supplies the hot gas that powers the pumps.','A few percent of the propellant is burned at a lower temperature (~900 K) so the turbine blades survive; the spent gas is dumped overboard through its own exhaust pipe — the dark plume beside many rocket flames.','Inconel chamber, stainless ducts.','Fed from the main propellant lines; its gas spins the turbopump; exhaust exits beside the nozzle.','A hot or lean gas generator melts the turbine — the most feared failure in open-cycle engines.','Closed-cycle engines route this gas into the main chamber instead, gaining efficiency.'],
  [cyl(.24,.24,.7,2.6,2.7,0,'steel'),sph(.24,2.6,3.05,0,'steel'),path([[2.6,2.35,0],[2.55,1.6,0],[2.3,1.2,0]],.12,'steel'),path([[2.3,1.2,0],[2.25,0,.1],[2.2,-1.6,.2]],.16,'dark'),tor(.17,.03,2.2,-1.6,.2,'steel',rx),qRing(8,.24,(x,z)=>box(.02,.5,.04,2.6+x,2.7,z,'copper'))],[3.4,.6,0]),
 P('thrust','Thrust frame',['A truss of struts and a bearing that carries the engine’s thrust into the rocket.','Transfers hundreds of tonnes of force from the engine to the vehicle and lets the engine swivel.','The gimbal bearing at the top is the single point the whole engine pushes through; struts spread that load to the stage’s thrust ring.','Titanium or high-strength steel struts, aluminium ring.','The gimbal ring hangs from its bearing; actuators push against it.','A strut buckling under thrust would tear the engine away.','A single Merlin-class engine pushes about 85 tonnes-force through a bearing smaller than a fist.'],
  [tor(1.35,.08,0,4.4,0,'alu',rx),qRing(6,1,(c,s)=>path([[c*.3,4.0,s*.3],[c*.8,4.2,s*.8],[c*1.35,4.4,s*1.35]],.06,'steel')),cyl(.25,.25,.4,0,4.05,0,'steel'),qRing(12,1.35,(x,z)=>cyl(.05,.05,.15,x,4.45,z,'steel',0,6))],[0,4.0,0])]},
 {fid:'proportioned'});

/* ---------- power transformer ---------- */
qX('transformer',b=>{const shed=[];for(let k=0;k<=7;k++){const y=k*.14;shed.push([.12,y],[.22,y+.03],[.22,y+.06],[.12,y+.09])}shed.push([.08,1.2],[0,1.2]);shed.unshift([0,0]);
 qAdd(b.core,[-1.2,1.2].map(x=>[box(.45,3,.92,x,0,0,'steel'),box(.3,3,1.0,x,0,0,'steel'),qGrid(7,1,-.13,.13,0,0,dx=>box(.006,3,.01,x+dx,0,.5,'dark'))]),box(3,.45,.92,0,-1.6,0,'steel'),box(3,.3,1.0,0,-1.6,0,'steel'),
  [.55,-.55].map(z=>box(3.6,.5,.1,0,-1.6,z,'dark')),[-1.5,-.5,.5,1.5].map(x=>[cyl(.05,.05,.25,x,-1.6,.65,'steel',[H,0,0],6),cyl(.05,.05,.25,x,-1.6,-.65,'steel',[H,0,0],6)]),
  [[2.05,.55],[2.05,-.55],[-2.05,.55],[-2.05,-.55]].map(([x,z])=>cyl(.04,.04,3.8,x,0,z,'steel')));
 qAdd(b.yoke,box(3,.45,.92,0,1.6,0,'steel'),box(3,.3,1.0,0,1.6,0,'steel'),[.55,-.55].map(z=>box(3.6,.5,.1,0,1.6,z,'dark')),[-1.5,-.5,.5,1.5].map(x=>[cyl(.05,.05,.25,x,1.6,.65,'steel',[H,0,0],6),cyl(.05,.05,.25,x,1.6,-.65,'steel',[H,0,0],6)]));
 qAdd(b.pri,tube(.53,.53,2.6,-1.2,0,0,'#d8c9a3'),tor(.66,.04,-1.2,1.25,0,'#d8c9a3',[H,0,0]),tor(.66,.04,-1.2,-1.25,0,'#d8c9a3',[H,0,0]),qRing(8,.6,(x,z)=>box(.03,2.5,.05,-1.2+x,0,z,'#d8c9a3')),path([[-.58,1.2,0],[-.7,1.6,.35],[-1.2,1.95,.5]],.05,'copper'));
 qAdd(b.sec,tube(.58,.58,2.6,1.2,0,0,'#d8c9a3'),tor(.8,.05,1.2,1.25,0,'#d8c9a3',[H,0,0]),tor(.8,.05,1.2,-1.25,0,'#d8c9a3',[H,0,0]),qRing(8,.66,(x,z)=>box(.03,2.5,.05,1.2+x,0,z,'#d8c9a3')),path([[.5,1.2,0],[.65,1.6,.35],[1.2,1.95,.5]],.07,'copper'));
 qAdd(b.term,[-1.2,1.2].map(x=>[lathe(shed,x,2.2,.5,'#8a4b2a'),cyl(.1,.1,.2,x,3.5,.5,'steel'),cyl(.04,.04,.3,x,3.7,.5,'copper'),cyl(.2,.2,.1,x,2.2,.5,'steel',0,6)]));
 return[
 P('tank','Oil tank, radiators & conservator',['A sealed steel tank full of mineral oil, with radiator banks on its sides and a conservator drum on top.','Insulates and cools the core and windings.','The oil soaks up heat from the windings, rises, flows through the thin radiator panels where air cools it, and sinks back — a silent natural circulation. The conservator absorbs the oil’s expansion as it warms.','Steel plate tank, pressed-steel radiator fins, mineral or ester oil.','Encloses the core and coils; bushings pass through its lid; a gas relay in the conservator pipe trips the transformer on internal faults.','A slow internal fault releases gas; a big one can rupture the tank — hence pressure relief valves.','A grid transformer can hold over 50,000 litres of oil.'],
  [box(4.6,4.2,2.0,0,0,0,'shell'),box(4.8,.2,2.3,0,-2.2,0,'dark'),[1.25,-1.25].map(z=>[qGrid(16,1,-1.9,1.9,0,0,x=>box(.035,3.0,.45,x,0,z*1.2,'steel')),cyl(.08,.08,4.0,0,1.5,z*1.2,'steel',[0,0,H]),cyl(.08,.08,4.0,0,-1.5,z*1.2,'steel',[0,0,H])]),
   cyl(.45,.45,3.0,0,3.0,-.6,'steel',[0,0,H]),[[-1.0,-.6],[1.0,-.6]].map(([x,z])=>box(.1,.9,.1,x,2.5,z,'dark')),path([[.3,2.1,-.3],[.3,2.5,-.5],[.3,2.75,-.6]],.06,'steel'),box(.2,.2,.2,.3,2.4,-.42,'dark')],[0,0,-4.0])]},
 {fid:'proportioned'});

/* shared: a ball bearing around the Z axis (outer race, inner race, balls) */
const qBearing=(x,y,z,R,m)=>[tube(R*1.35,R*1.35,R*.5,x,y,z,'steel',[H,0,0]),tube(R*.7,R*.7,R*.5,x,y,z,'steel',[H,0,0]),qRing(9,R,(a,c)=>sph(R*.22,x+a,y+c,z,m||'silver'))];

/* ---------- brushless DC motor ---------- */
qX('bldc',b=>{const rz=[H,0,0],r=qRng(17);
 qAdd(b.stator,[...Array(17)].map((_,k)=>tor(1.5,.006,0,0,-.8+k*.1,'dark')),qRing(12,1.0,(x,y,a)=>[box(.52,.2,.12,x,y,1.06,'copper',[0,0,a]),box(.52,.2,.12,x,y,-1.06,'copper',[0,0,a])],PI/12*0));
 qAdd(b.rotor,tube(.72,.72,1.75,0,0,0,'shell',rz),tor(.62,.05,0,0,.88,'steel'),tor(.62,.05,0,0,-.88,'steel'),qRing(4,.3,(x,y)=>cyl(.07,.07,1.82,x,y,0,'dark',rz),PI/4));
 qAdd(b.shaft,gear(.35,20,.3,0,0,1.78,'steel'),box(.06,.06,.5,0,.15,1.7,'steel'));
 qAdd(b.capF,qRing(8,1.45,(x,y)=>cyl(.06,.06,.06,x,y,1.32,'steel',rz,6)),cyl(.45,.45,.2,0,0,1.38,'alu',rz),qRing(6,.95,(x,y,a)=>box(.4,.1,.04,x,y,1.31,'dark',[0,0,a])));
 qAdd(b.capR,qRing(8,1.45,(x,y)=>cyl(.06,.06,.06,x,y,-1.32,'steel',rz,6)),cyl(.45,.45,.2,0,0,-1.38,'alu',rz));
 qAdd(b.brgF,qBearing(0,0,1.15,.28));qAdd(b.brgR,qBearing(0,0,-1.15,.28));
 qAdd(b.housing,[1.1,-1.1].map(x=>box(.5,.55,2.0,x,-1.5,0,'dark')),box(3.0,.12,2.2,0,-1.82,0,'dark'),[[1.2,.8],[1.2,-.8],[-1.2,.8],[-1.2,-.8]].map(([x,z])=>cyl(.07,.07,.1,x,-1.73,z,'steel',0,6)),box(.8,.5,.02,1.0,.4,1.12,'silver',[0,0,-.4]));
 return[
 P('hall','Hall sensor board',['A ring-shaped circuit board carrying three Hall-effect sensors spaced 120° apart.','Tells the controller where the rotor magnets are, so it knows which coils to energise next.','Each sensor outputs high or low depending on whether a north or south pole is passing. The three signals together give six states per electrical revolution — enough for six-step commutation.','FR-4 board, Hall-effect ICs, ribbon cable.','Sits at the stator end facing the rotor magnets; its cable runs to the driver board.','A dead sensor makes the motor stutter or refuse to start.','Sensorless controllers skip these and read the back-EMF instead — but only once the motor is turning.'],
  [disc(.95,.45,.05,0,0,-.98,'pcb',rz),qRing(3,.68,(x,y,a)=>box(.12,.12,.06,x,y,-.94,'black',[0,0,a])),path([[0,-.9,-.98],[0,-1.3,-.6],[0,-1.7,-.3],[0,-1.9,.0]],.05,'dark')],[0,-1.6,-1.6]),
 P('driver','Driver board',['The motor controller: six power MOSFETs, a gate-driver chip, a microcontroller and a bulk capacitor.','Switches battery current through the three phases in the right sequence and at the right strength.','The microcontroller reads the Hall sensors, picks which two phases to drive, and pulse-width-modulates the MOSFETs tens of thousands of times a second to set speed and torque.','FR-4 board, silicon MOSFETs, electrolytic capacitor, screw terminals, aluminium heat spreader.','Phase wires run to the stator windings; power arrives at the terminals; sensor cable from the Hall board.','A shorted MOSFET locks the motor or blows the supply fuse.','Commutating six times per electrical cycle, an 8-pole motor at 3,000 rpm switches 1,200 times a second.'],
  [box(2.0,.08,1.8,0,1.78,0,'pcb'),qGrid(3,2,-.6,.6,-.55,-.3,(x,z)=>box(.28,.1,.22,x,1.87,z,'black')),box(.3,.06,.3,.2,1.85,.35,'dark'),cyl(.22,.22,.6,-.6,2.12,.45,'#24427e'),box(.6,.25,.3,.65,1.95,.6,'#2f7a4b'),
   qScat(r,24,-.9,.9,-.8,.8,(x,z,k)=>box(.06,.03,.04,x,1.835,z,k<.6?SMD:'black')),[-.3,0,.3].map((x,k)=>path([[x,1.75,-.8],[x,1.55,-1.0],[x*2,1.3,-1.05],[x*2.5,1.1,-.9]],.04,['#c8362b','#d9a522','#2c4fa8'][k]))],[0,4.4,0])]},
 {keep:['stator'],fid:'proportioned'});

/* ---------- two-stage gearbox ---------- */
qX('gearbox',b=>{const rz=[H,0,0];
 qAdd(b.input,cyl(.42,.42,.25,-2.4,0,-1.05,'steel',rz),qRing(4,.3,(x,y)=>cyl(.04,.04,.06,-2.4+x,y,-1.18,'dark',rz,6)),box(.06,.06,.4,-2.4,.15,-.4,'steel'));
 qAdd(b.output,cyl(.65,.65,.2,2.8,0,1.9,'steel',rz),qRing(6,.48,(x,y)=>cyl(.05,.05,.06,2.8+x,y,2.02,'dark',rz,6)),box(.08,.08,.5,2.8,.2,1.4,'steel'));
 qAdd(b.counter,cyl(.35,.35,.4,0,0,0,'steel',rz),tor(1.2,.04,0,0,.2,'alu'),tor(1.2,.04,0,0,-.2,'alu'));
 for(const [x,z] of [[-2.4,-.7],[-2.4,1.3],[0,-.7],[0,1.3],[2.8,-.3],[2.8,1.4]])qAdd(b.bearings,qBearing(x,0,z,.3));
 qAdd(b.house,qGrid(9,1,-3.6,4.0,0,0,x=>[cyl(.07,.07,.12,x,2.55,-.75,'steel',[H,0,0],6),cyl(.07,.07,.12,x,-2.55,-.75,'steel',[H,0,0],6)]),[[-3,1],[3.4,1]].map(([x])=>box(1.2,.3,2.6,x,-2.65,.45,'dark')),
  cyl(.15,.15,.35,1.2,2.65,.6,'dark'),cyl(.25,.25,.06,-1.0,-1.6,1.68,'glass',rz),tor(.25,.04,-1.0,-1.6,1.68,'steel'),cyl(.1,.1,.2,3.6,-2.4,.45,'steel',[0,0,H],6),box(7.8,.08,.08,.2,2.5,-.75,'dark'),box(7.8,.08,.08,.2,-2.5,-.75,'dark'));
 return[
 P('motor','Drive motor',['A three-phase induction motor bolted to the input side.','Supplies the high-speed, low-torque power the gearbox converts.','The stator’s rotating field induces currents in the rotor bars, which are dragged round just below synchronous speed (about 1,800 rpm on a 4-pole, 60 Hz motor).','Cast-iron finned frame, copper windings, aluminium rotor cage.','Its shaft couples to the gearbox input flange.','A failed winding trips the motor protection; misalignment wears out the coupling.','Induction motors use about 45% of the world’s electricity.'],
  [cyl(1.0,1.0,1.8,-2.4,0,-2.35,'blue',rz),qRing(16,1.0,(x,y,a)=>box(.14,.06,1.7,-2.4+x,y,-2.35,'blue',[0,0,a])),cyl(.85,.85,.15,-2.4,0,-3.32,'dark',rz),cyl(.85,.85,.15,-2.4,0,-1.38,'dark',rz),box(.6,.4,.6,-2.4,1.15,-2.3,'blue'),cyl(.1,.1,.2,-2.4,1.15,-1.9,'dark',rz),box(1.6,.2,1.6,-2.4,-1.1,-2.35,'dark')],[-1.6,0,-2.6]),
 P('oil','Gear oil & seals',['The oil bath in the bottom of the housing, plus the lip seals where the shafts leave it.','Lubricates and cools the gears and bearings and keeps the oil in.','Gears dip into the oil and fling it around the case; it forms a pressure film between meshing teeth that keeps metal from touching. Rubber lip seals ride on the shafts with a garter spring.','Synthetic gear oil (ISO VG 220), nitrile or Viton seals.','Fills the sump to the sight-glass line; seals sit in the housing bores.','Low oil or a leaking seal leads to pitting, scoring and finally seizure.','The oil film between gear teeth is only about a micrometre thick, yet carries tonnes of force.'],
  [box(7.5,1.2,2.2,.2,-1.85,.45,'fluid'),tor(.2,.06,-2.4,0,-.78,'rubber'),tor(.25,.06,2.8,0,1.68,'rubber')],[0,-3.6,0])]},
 {fid:'proportioned'});

/* ---------- hydraulic circuit ---------- */
qX('hydraulic',b=>{const rx=[0,0,H],ry=[0,H,0],hose=(pts)=>[path(pts,.09,'rubber'),cyl(.12,.12,.16,...pts[0],'steel',0,6),cyl(.12,.12,.16,...pts[pts.length-1],'steel',0,6)];
 b.hoses.s=[hose([[-2.8,-.5,.45],[-2.3,-.45,.75],[-1.8,-.25,.6],[-1.8,-.15,.3]]),hose([[-1.8,-1.05,0],[-1.4,-1.35,0],[-.8,-1.3,0],[-.5,-1.05,0]]),
  hose([[-.45,-.15,.2],[-.4,.7,.2],[.2,1.15,.2],[.9,1.0,.2],[1.0,.7,.2]]),hose([[-.15,-.15,-.2],[-.1,1.0,-.2],[.6,1.6,-.25],[3.6,1.6,-.25],[4.1,1.2,-.2],[4.2,.7,-.2]]),
  hose([[-.3,-.15,-.35],[-.6,.6,-.4],[-1.8,1.0,-.4],[-3.2,1.1,-.3],[-3.4,.8,-.2]])];
 qAdd(b.tank,cyl(.15,.15,.15,-3.8,.88,.3,'dark'),box(.04,.9,.15,-2.78,0,.45,'glass'),box(.06,1.0,.04,-2.77,0,.55,'steel'),cyl(.2,.2,.7,-3.3,-.25,-.3,'orange'),cyl(.08,.08,.2,-3.2,.9,-.4,'steel'),box(1.5,.08,1.5,-3.5,.84,0,'steel'));
 qAdd(b.pump,[0,1,2,3,4].map(k=>tor(.37,.03,-2.6+k*.15,-.6,0,'blue',ry)),cyl(.3,.3,.3,-1.35,-.6,0,'steel',rx),tor(.46,.04,-1.85,-.6,0,'steel',ry));
 qAdd(b.valve,box(.35,.45,.45,-1.0,-.6,0,'black'),box(.35,.45,.45,.4,-.6,0,'black'),box(.12,.12,.15,-1.0,-.3,.15,'cyan'),box(.12,.12,.15,.4,-.3,.15,'cyan'),
  [[-.55,.25],[-.05,.25],[-.55,-.25],[-.05,-.25]].map(([x,z])=>cyl(.05,.05,.04,x,-.14,z,'steel',0,6)),path([[-.75,-.15,-.25],[-.75,.5,-.25]],.04,'steel'),cyl(.32,.32,.12,-.75,.82,-.25,'steel',[H,0,0]),cyl(.29,.29,.02,-.75,.82,-.18,'white',[H,0,0]),box(.03,.22,.01,-.72,.88,-.165,'red',[0,0,-.6]));
 qAdd(b.barrel,[[.55,.55],[.55,-.55],[-.55,.55],[-.55,-.55]].map(([y,z])=>[cyl(.05,.05,3.4,2.6,y,z,'steel',rx),cyl(.08,.08,.08,.85,y,z,'steel',rx,6),cyl(.08,.08,.08,4.35,y,z,'steel',rx,6)]),
  box(.3,1.35,1.35,1.0,0,0,'steel'),box(.3,1.35,1.35,4.2,0,0,'steel'),box(.5,.5,.6,.65,0,0,'dark'),cyl(.1,.1,.8,.6,0,0,'steel',[H,0,0]),tor(.18,.04,4.38,0,0,'rubber',ry));
 qAdd(b.piston,tor(.56,.03,2.5,0,0,'rubber',ry),tor(.56,.03,2.7,0,0,'rubber',ry),cyl(.22,.22,.15,2.85,0,0,'steel',rx,6),tor(.2,.07,5.75,0,0,'steel'),cyl(.06,.06,.4,5.75,0,0,'steel',[H,0,0]));
 return[P('base','Power-unit base',['The steel baseplate carrying the tank, motor-pump and valve.','Holds the hydraulic power unit together and soaks up pump vibration.','Rubber mounts between the motor-pump and the plate isolate vibration so it does not travel down the pipes; drip lips catch leaks.','Welded steel plate, rubber anti-vibration mounts.','Bolted to the floor or machine frame.','A loose mount lets pipes fatigue and crack.','A drip tray under a hydraulic unit is a legal requirement in many workshops.'],
  [box(5.0,.15,2.0,-2.0,-1.45,0,'dark'),[[-4.2,.8],[-4.2,-.8],[.2,.8],[.2,-.8]].map(([x,z])=>cyl(.12,.12,.15,x,-1.6,z,'rubber')),box(.6,.4,.5,-1.8,-1.2,0,'dark'),box(5.0,.08,.06,-2.0,-1.34,.97,'dark'),box(5.0,.08,.06,-2.0,-1.34,-.97,'dark')],[0,-2.6,0])]},
 {fid:'proportioned'});

/* ---------- keyswitch ---------- */
qX('keyswitch',b=>{const sq=[[-.82,-.82],[.82,-.82],[.82,.82],[-.82,.82]];
 qAdd(b.cap,box(.07,.012,.5,-.12,3.365,0,'dark',[0,.33,0]),box(.07,.012,.5,.12,3.365,0,'dark',[0,-.33,0]),box(.2,.012,.06,0,3.365,.07,'dark'),box(.12,.4,.4,0,2.75,0,'white'),box(.4,.4,.12,0,2.75,0,'white'));
 qAdd(b.stem,box(.1,.5,.25,.38,.5,0,'red'),box(.1,.5,.25,-.38,.5,0,'red'),box(.05,.3,.12,.3,.2,.32,'red'));
 qAdd(b.top,box(.4,.2,.05,0,1.2,.8,'glass'),[.8,-.8].map(x=>box(.06,.3,.4,x*1.02,.8,0,'shell')));
 qAdd(b.bottom,cyl(.22,.22,.5,0,.4,0,'dark'),cyl(.12,.12,.35,0,-.55,0,'dark'),cyl(.06,.06,.3,.55,-.5,0,'dark'),cyl(.06,.06,.3,-.55,-.5,0,'dark'),path([[.3,.85,0],[.3,.95,.12],[.15,1.0,.15]],.015,'gold'));
 qAdd(b.pcb,box(.25,.1,.12,.7,-.74,.6,'black'),box(.05,.1,.12,.6,-.74,.6,'silver'),cyl(.09,.04,.06,-.3,-.92,0,'gold'),cyl(.09,.04,.06,.3,-.92,0,'gold'),box(.18,.06,.12,0,-.76,.55,'cyan'),
  path([[-.3,-.79,0],[-.3,-.79,.6],[.55,-.79,.6]],.02,'gold'));
 return[P('plate','Switch plate',['A steel plate with a square cut-out the switch clips into.','Holds every switch in a keyboard in perfect alignment and stiffens the board.','The switch’s top housing has spring clips that snap under the plate edge, so the switch is held by the plate, not just by its solder joints, and typing forces go into the plate.','Steel, aluminium, brass or polycarbonate, 1.5 mm thick.','Sits between the top and bottom housings; the PCB hangs below it.','A flexing plate changes the feel and sound; a cracked one lets switches tilt.','Plate material is a big part of a keyboard’s sound — brass rings, polycarbonate thuds.'],
  [prism([[-1.9,-1.9],[1.9,-1.9],[1.9,1.9],[-1.9,1.9]],.1,0,.62,0,'alu',0,[sq.map(([x,z])=>[x*1.0,z*1.0])])],[2.8,0,0])]},
 {fid:'proportioned'});

/* ---------- loudspeaker driver ---------- */
qX('speaker',b=>{const rz=[H,0,0];
 qAdd(b.magnet,cyl(1.2,1.2,.1,0,0,-1.0,'steel',rz),cyl(.12,.12,.1,0,0,-1.06,'black',rz),tor(1.1,.02,0,0,-.7,'silver'));
 qAdd(b.basket,disc(2.25,1.95,.06,0,0,.4,'dark',rz,{holes:[{n:8,ring:2.12,r:.05}]}),qRing(6,1,(c,s)=>path([[c*2.0,s*2.0,.38],[c*1.6,s*1.6,.1],[c*1.15,s*1.15,-.28]],.06,'dark'),PI/6),tor(1.6,.04,0,0,.1,'dark'),tor(1.2,.05,0,0,-.28,'dark'),
  box(.5,.3,.12,0,-1.9,-.1,'black'),box(.2,.05,.3,-.12,-2.07,-.1,'gold'),box(.2,.05,.3,.12,-2.07,-.1,'gold'));
 qAdd(b.cone,tor(2.08,.04,0,0,.78,'dark'),qRing(12,1.2,(c,s,a)=>box(.02,.7,.02,c,s,.42,'white',[0,0,a-H])));
 qAdd(b.coil,tube(.4,.4,.8,0,0,-.05,'#d8c9a3',rz),path([[.38,0,.3],[.7,.2,.2],[1.0,-.8,-.1],[.12,-1.8,-.1]],.015,'copper'),path([[-.38,0,.3],[-.7,.2,.2],[-1.0,-.8,-.1],[-.12,-1.8,-.1]],.015,'copper'));
 qAdd(b.spider,[.35,.45,.55,.65,.75].map(R=>tor(R,.02,0,0,-.2,'orange')));
 return[]},
 {fid:'proportioned'});

/* ---------- pacemaker ---------- */
qX('pacemaker',b=>{const rz=[H,0,0],r=qRng(23);
 qAdd(b.can,tor(1.5,.025,0,0,0,'steel'),cyl(.25,.25,.02,.8,-.8,.31,'silver',rz));
 qAdd(b.batt,box(1.02,2.22,.01,-.6,0,.145,'orange'),cyl(.06,.06,.25,-.6,1.2,0,'steel'),box(.3,.04,.1,-.45,1.15,0,'silver'));
 qAdd(b.circuit,box(.25,.25,.06,.5,-.05,.08,'black'),box(.18,.12,.05,.7,.75,.08,'black'),cyl(.12,.12,.25,.25,.75,.12,'#24427e',rz),cyl(.12,.12,.25,.25,-.85,.12,'#24427e',rz),box(.08,.25,.05,.8,.3,.08,'silver'),
  cyl(.04,.04,.3,.75,-.15,.1,'glass',[0,0,H]),tor(.28,.015,.5,-.5,.07,'copper'),tor(.22,.015,.5,-.5,.07,'copper'),qScat(r,30,.1,.9,-.95,.95,(x,y,k)=>box(.05,.03,.03,x,y,.075,k<.7?SMD:'black')),box(.9,2,.01,.5,0,-.065,'gold'));
 qAdd(b.header,[-.3,0,.3].map(x=>path([[x,1.35,0],[x,1.6,0],[x*.5,1.9,.1]],.02,'gold')),cyl(.13,.13,.9,0,1.95,0,'dark'),[2.0,2.2].map(y=>tor(.14,.03,0,y,0,'rubber',rz.map((v,i)=>i?0:H))),cyl(.07,.07,.2,.62,2.0,0,'steel',[0,0,H],6),tor(.12,.03,.5,1.7,.0,'white',[0,H,0]),path([[-.6,1.6,.2],[-.6,2.25,.2],[.2,2.25,.2]],.025,'copper'));
 qAdd(b.lead,[[3.42,3.93],[3.36,3.84],[3.36,3.98]].map(([x,y],k)=>box(.2,.04,.04,x,y,0,'blue',[0,0,k*.8-.8])),tor(.09,.035,3.0,4.07,0,'gold',[0,H,0]),cyl(.1,.1,.5,0,2.55,0,'steel'),tor(.1,.02,0,2.42,0,'gold',[H,0,0]),[2.75,2.9].map(y=>tor(.1,.03,0,y,0,'rubber',[H,0,0])));
 return[P('feed','Hermetic feedthroughs',['Platinum pins sealed through the titanium can with glass or ceramic insulators.','Carry pacing and sensing signals out of the sealed can without letting body fluid in.','Each pin is brazed into a ceramic insulator that is brazed to a titanium ferrule welded into the can. A small capacitor on each pin filters out radio interference from phones and MRI scanners.','Platinum-iridium pins, alumina ceramic, gold braze, titanium ferrule.','Connect the circuit board inside to the header’s connector block outside.','A leaking feedthrough would let moisture in — the device has to stay sealed for 10+ years.','The seal is tested with helium: leaks are measured in billionths of a millilitre per second.'],
  [[-.3,0,.3].map(x=>[cyl(.06,.06,.15,x,1.35,0,'white'),cyl(.02,.02,.35,x,1.3,0,'silver'),box(.06,.04,.04,x,1.2,0,SMD)]),box(1.0,.08,.3,0,1.38,0,'steel')],[0,1.0,1.4])]},
 {fid:'proportioned'});

/* ---------- MRI ---------- */
qX('mri',b=>{const rz=[H,0,0],saddle=(c,zs,k,R)=>{const w=.62-.16*k,z0=zs*(.15+.1*k),z1=zs*(1.25-.1*k),pts=[];for(let i=0;i<=8;i++){const a=c-w+2*w*i/8;pts.push([R*cos(a),R*sin(a),z0])}for(let i=0;i<=8;i++){const a=c+w-2*w*i/8;pts.push([R*cos(a),R*sin(a),z1])}pts.push(pts[0]);return path(pts,.025,'copper')};
 qAdd(b.grad,[0,H,PI,3*H].map(c=>[1,-1].map(zs=>[0,1,2].map(k=>saddle(c,zs,k,1.43)))),[.6,.95,-.6,-.95].map(z=>tor(1.44,.03,0,0,z,'copper')));
 qAdd(b.rf,qRing(16,1.15,(x,y)=>[box(.1,.06,.05,x,y,1.2,'white'),box(.1,.06,.05,x,y,-1.2,'white')],PI/16),path([[1.1,.3,1.25],[1.5,.6,1.5],[1.9,.4,1.75]],.03,'dark'));
 qAdd(b.housing,tor(1.02,.04,0,0,1.8,'cyan'),tor(1.02,.04,0,0,-1.8,'cyan'),[1.4,-1.4].map(x=>[box(.5,.35,.08,x,-1.0,1.65,'dark'),[0,1,2].map(k=>cyl(.04,.04,.03,x-.12+k*.12,-1.0,1.7,'cyan',rz))]),box(4.0,.4,3.0,0,-2.9,0,'dark'),box(1.2,.4,.05,0,2.0,1.63,'white'));
 qAdd(b.table,box(1.1,.12,4.6,0,-.71,.9,'blue'),[.62,-.62].map(x=>box(.06,.08,5.5,x,-.88,.8,'steel')));
 return[
 P('cryo','Cryostat & cold head',['The vacuum vessel holding the magnet in liquid helium, topped by a two-stage cold head.','Keeps the superconducting coils at about 4 K so they carry current with zero resistance.','Liquid helium bathes the niobium-titanium windings; the cold head’s Gifford–McMahon refrigerator recondenses boiling helium so almost none is lost. Vacuum and radiation shields block heat getting in.','Stainless-steel helium vessel, aluminium shields, multilayer insulation, copper cold head.','Encloses the main magnet; compressor hoses feed the cold head; a quench pipe vents helium outside in an emergency.','A quench — coils losing superconductivity — boils off hundreds of litres of helium in seconds.','Once energised, the magnet’s current circulates for years without a power supply.'],
  [tube(2.55,2.55,3.4,0,0,0,'shell',rz),tor(2.55,.06,0,0,1.7,'steel'),tor(2.55,.06,0,0,-1.7,'steel'),cyl(.35,.35,.8,0,3.1,-.8,'steel'),cyl(.25,.25,.7,0,3.8,-.8,'silver'),[0,1,2,3].map(k=>tor(.36,.03,0,2.85+k*.15,-.8,'steel',rz.map((v,i)=>i?0:H))),
   path([[.2,4.1,-.8],[.6,4.4,-.6],[1.4,4.3,-.4],[2.4,3.6,-.3]],.06,'steel'),path([[-.2,4.1,-.8],[-.6,4.4,-1.0],[-1.4,4.3,-1.2],[-2.4,3.6,-1.3]],.06,'steel'),cyl(.15,.15,1.6,.9,3.4,.6,'steel'),tor(.2,.04,.9,4.2,.6,'steel',[H,0,0])],[0,4.4,0]),
 P('shim','Passive shim trays',['Sixteen trays of small iron pieces inside the bore, between the magnet and the gradient coil.','Make the main field uniform to a few parts per million across the imaging volume.','After installation the field is mapped; software calculates where tiny steel shims must go to cancel the irregularities, and the pieces are loaded into these trays.','Glass-fibre trays, silicon-steel shim pieces.','Slide into pockets in the gradient-coil former.','Shifted shims blur and distort images, especially fat suppression.','Without shimming, field errors would smear an image by centimetres.'],
  [qRing(16,1.62,(x,y,a)=>box(.14,.06,3.0,x,y,0,'steel',[0,0,a+H]))],[0,-1.6,-2.6]),
 P('headcoil','Head receive coil',['A cage of small receive coils that fits around the patient’s head.','Picks up the faint radio signal from the tissue with the best possible sensitivity.','Each element is a small loop tuned to the Larmor frequency; being close to the head, it collects far more signal than the big body coil. Many elements together allow parallel imaging, speeding scans up.','Copper loops on a plastic former, preamplifiers, coaxial cable.','Plugs into the table; signal goes to the receivers.','A broken element shows as a dark region in images.','Modern head coils can have 64 separate receive channels.'],
  [tube(.55,.55,1.0,0,-.35,2.15,'shell',rz),qRing(8,.56,(x,y)=>y>-.1?box(.05,.05,1.0,x,y-.35,2.15,'white'):null),tor(.56,.03,0,-.35,1.65,'white'),tor(.56,.03,0,-.35,2.65,'white')],[0,1.2,2.6])]},
 {fid:'proportioned'});

/* ---------- LiDAR ---------- */
qX('lidar',b=>{const rx=[H,0,0],r=qRng(31);
 qAdd(b.base,qRing(24,1.72,(x,z,a)=>box(.2,.5,.04,x,-.2,z,'dark',[0,-a,0])),cyl(.22,.22,.3,0,-.1,-1.75,'steel',rx),box(.5,.3,.2,0,-.1,-1.7,'black'),qRing(4,1.4,(x,z)=>cyl(.06,.06,.82,x,0,z,'steel',0,6),PI/4),box(.3,.12,.06,0,.36,1.62,'dark'));
 qAdd(b.window,tor(1.7,.05,0,.92,0,'dark',rx),tor(1.7,.05,0,3.48,0,'dark',rx));
 qAdd(b.cap,qRing(8,1.5,(x,z)=>cyl(.05,.05,.04,x,3.72,z,'steel',0,6)),cyl(.08,.08,.04,0,3.72,0,'cyan'));
 qAdd(b.rotor,box(1.8,1.6,.08,0,1.9,-.85,'pcb'),box(.4,.06,.4,0,2.0,-.8,'black'),qScat(r,24,-.8,.8,1.2,2.6,(x,y,k)=>box(.06,.04,.03,x,y,-.8,k<.7?SMD:'black')),cyl(.5,.5,.3,0,1.9,-1.05,'dark',rx),
  disc(1.15,.6,.03,0,.85,0,'steel',0,{holes:[{n:60,ring:1.0,r:.03}]}),box(.4,1.2,.03,.55,1.9,.9,'mirror',[0,.8,0]),tor(1.2,.03,0,3.0,0,'steel',rx));
 qAdd(b.emit,qGrid(1,8,0,0,1.95,2.65,(x,y)=>[box(.3,.05,.12,0,y,1.3,'dark'),box(.08,.03,.02,0,y,1.37,'ledR')]),cyl(.25,.25,.04,0,2.6,1.52,'lens',rx));
 qAdd(b.recv,tube(.6,.6,.35,0,1.4,1.1,'black',rx),qGrid(4,4,-.12,.12,1.28,1.52,(x,y)=>box(.05,.05,.02,x,y,.86,'silicon')),cyl(.58,.58,.02,0,1.4,1.43,'lens',rx));
 return[P('motor','Spindle motor & slip ring',['A flat brushless motor in the base, with a contactless power and data link up to the spinning head.','Spins the sensor head at a steady 10–20 revolutions per second and feeds it power.','The motor’s speed is held constant by the encoder disc on the rotor. Power crosses the rotating gap by an inductive transformer and data by an optical link, so nothing rubs and wears out.','Copper windings, neodymium magnets, ferrite cores, sealed bearings.','Bolted in the base; drives the rotor; the rotor’s encoder slots pass its optical read head.','A worn bearing makes the scan wobble and adds noise to every point.','At 20 Hz with 128 lasers, a sensor fires over 2 million pulses per second.'],
  [qRing(12,.62,(x,z,a)=>box(.22,.26,.12,x,.62,z,'copper',[0,-a,0])),qRing(14,.82,(x,z,a)=>box(.05,.24,.14,x,.62,z,'silver',[0,-a,0])),tor(.3,.06,0,.62,0,'steel',rx),tor(.45,.04,0,.9,0,'#3a2a1a',rx),box(.15,.2,.15,1.0,.75,0,'black')],[2.6,0,0])]},
 {fid:'proportioned'});

/* ---------- satellite ---------- */
qX('satellite',b=>{const rx=[H,0,0];
 qAdd(b.bus,[1,-1].map(sx=>[1,-1].map(sy=>box(.02,.75,2.2,sx*1.02,sy*.55,0,'mirror'))),tor(.75,.07,0,-1.06,0,'alu',rx),cyl(.6,.75,.25,0,-1.15,0,'alu'),
  lathe([[.0,0],[.16,0],[.16,.35],[.22,.35],[.22,.55],[.26,.55],[.26,.6],[0,.6]],.6,.75,-1.3,'dark'),cyl(.12,.12,.02,.6,.75,-1.62,'lens',rx),[[.8,.8,1.32],[-.8,-.8,1.32]].map(([x,y,z])=>box(.15,.15,.04,x,y,z,'silicon')),box(.2,.02,.2,-.6,1.02,.8,'white'));
 for(const [p,s] of [[b.solL,-1],[b.solR,1]])qAdd(p,qGrid(9,1,-.9,.9,0,0,z=>box(3.0,.06,.015,s*3.4,.0,z,'silver')),path([[s*1.9,0,0],[s*2.0,0,.9]],.03,'steel'),path([[s*1.9,0,0],[s*2.0,0,-.9]],.03,'steel'),cyl(.08,.08,.2,s*2.0,0,0,'dark',[0,0,H]),box(3.0,.01,2.0,s*3.4,-.03,0,'white'));
 qAdd(b.dish,[0,1,2].map(k=>{const a=k*TAU/3;return path([[cos(a)*.95,1.8+sin(a)*.95,.55],[0,1.8,1.25]],.025,'dark')}),path([[0,1.8,.25],[0,1.4,.1],[.3,1.1,0]],.05,'gold'),box(.4,.3,.4,0,1.2,0,'dark'));
 qAdd(b.avi,box(1.0,.25,.4,0,-.2,.45,'dark'),box(.8,.25,.4,0,-.2,-.1,'dark'),qGrid(4,1,-.35,.35,0,0,x=>box(.08,.08,.05,x,-.2,.68,'gold')),path([[.3,-.3,.68],[.6,0,.7],[.7,.5,.3],[.4,.6,-.2]],.04,'black'));
 qAdd(b.thr,[[.85,.85],[-.85,.85],[.85,-.85],[-.85,-.85]].map(([x,y])=>[box(.2,.2,.2,x,y,-1.35,'dark'),cyl(.05,.02,.15,x,y,-1.5,'steel',[-H,0,0]),cyl(.05,.02,.15,x+(x>0?.15:-.15),y,-1.35,'steel',[0,0,x>0?-H:H])]),tor(.36,.03,0,0,-1.35,'steel'));
 return[
 P('prop','Propellant tanks & lines',['Two spherical titanium tanks of hydrazine with lines feeding every thruster.','Store the fuel for orbit raising, station-keeping and unloading the reaction wheels.','Helium pressurant pushes hydrazine through filters and valves to the thrusters, where a hot catalyst bed decomposes it into hot gas — no igniter needed.','Titanium tanks with elastomer diaphragms, stainless lines, latch valves.','Feed the main engine and the four corner thruster pods.','A stuck-open valve or leak can spin the satellite out of control.','Station-keeping a geostationary satellite takes about 50 m/s of velocity change every year.'],
  [sph(.38,.5,.35,.85,'silver'),sph(.38,-.5,.35,.85,'silver'),tor(.38,.03,.5,.35,.85,'steel',rx),tor(.38,.03,-.5,.35,.85,'steel',rx),path([[.5,-.03,.85],[.3,-.2,.2],[0,-.3,-.6],[0,-.2,-1.25]],.025,'steel'),path([[-.5,-.03,.85],[-.3,-.2,.2],[0,-.25,-.6]],.025,'steel'),
   [[.85,.85],[-.85,.85],[.85,-.85],[-.85,-.85]].map(([x,y])=>path([[0,-.25,-.6],[x*.6,y*.6,-.9],[x,y,-1.25]],.02,'steel'))],[0,0,3.2]),
 P('power','Battery & power unit',['A lithium-ion battery pack and the power control and distribution unit.','Stores solar energy for eclipses and delivers regulated power to every subsystem.','During sunlight the arrays charge the battery through a regulator; in Earth’s shadow — up to 72 minutes at geostationary orbit — the battery carries the whole satellite.','Lithium-ion cells, aluminium housing, power MOSFETs.','Fed by the solar arrays through slip rings in the array drives; powers the avionics, heaters and payload.','A failing cell string limits how much payload can run through eclipse season.','A satellite’s battery may go through 1,500 eclipse cycles over a 15-year life.'],
  [qGrid(4,2,-.45,.45,-.25,.25,(x,z)=>cyl(.1,.1,.5,x,-.6,z+.3,'blue')),box(1.1,.05,.75,0,-.32,.3,'steel'),box(.6,.3,.5,0,.55,.6,'dark'),qGrid(3,1,-.15,.15,0,0,x=>box(.05,.05,.06,x,.55,.87,'gold'))],[0,-3.0,1.2])]},
 {keep:['wheels'],fid:'proportioned'});

/* ---------- quantum computer ---------- */
qX('quantum',b=>{const rx=[H,0,0],ys=[5,3.8,2.6,1.4,.2],Rs=[2.5,2.2,1.9,1.6,1.3];
 for(let i=0;i<5;i++){const p=b['pl'+i],R=Rs[i],y=ys[i];p.s[0]=disc(R,.42,.12,0,y,0,'gold',0,{holes:[{n:12,ring:1.1,r:.08},{n:6,ring:R*.82,r:.12,off:.5}]});
  qAdd(p,qRing(12,1.1,(x,z)=>cyl(.07,.07,.16,x,y-.15,z,'gold')),qRing(8,R-.12,(x,z)=>cyl(.06,.06,.08,x,y+.08,z,'steel',0,6)))}
 qAdd(b.pl2,qRing(4,1.45,(x,z,a)=>[box(.3,.18,.2,x,2.42,z,'silver',[0,-a,0]),box(.08,.06,.1,x,2.3,z,'cyan')],PI/4));
 qAdd(b.pl4,qRing(4,.85,(x,z,a)=>[box(.22,.22,.22,x,-.02,z,'steel',[0,-a,0]),cyl(.06,.06,.08,x,-.17,z,'gold')],PI/4));
 const coax=[];for(let k=0;k<12;k++){const a=k*TAU/12,x=cos(a)*1.1,z=sin(a)*1.1,o=.12,pts=[[x,5.6,z]];for(let i=0;i<4;i++){const y0=ys[i]-.25,y1=ys[i+1]+.2,ym=(y0+y1)/2;pts.push([x,y0,z],[x+cos(a+H)*o,ym+.1,z+sin(a+H)*o],[x,ym-.1,z],[x,y1,z])}pts.push([x,-.1,z]);coax.push(path(pts,.025,k%3?'steel':'copper'))}
 qAdd(b.cable,coax);
 qAdd(b.qpu,box(.9,.2,.9,0,-.38,0,'copper'),qRing(8,.48,(x,z,a)=>cyl(.05,.05,.15,x,-.38,z,'gold',[0,-a,H])),cyl(.06,.06,.65,0,-.05,0,'copper'),qGrid(4,4,-.2,.2,-.2,.2,(x,z)=>box(.05,.01,.05,x,-.455,z,'gold')));
 return[
 P('pt','Pulse-tube cryocooler',['A two-stage pulse-tube refrigerator hanging from the top plate.','Pre-cools the fridge to about 50 K and then 3–4 K with no moving parts in the cold end.','A remote compressor sends pressure waves of helium gas down the tubes; the timing between pressure and gas flow, set by valves and a reservoir, pumps heat up and out. Its cold stages bolt to the 50 K and 4 K plates.','Stainless-steel tubes, lead and rare-earth regenerator matrices, copper flanges.','Clamped to plates 1 and 2; helium hoses run out of the top to the compressor.','Vibration from the pulse tube can couple into the qubits if it is not isolated.','Pulse tubes replaced liquid-helium baths, so modern fridges can run for months unattended.'],
  [box(.6,.5,.6,-1.4,5.55,.5,'dark'),cyl(.18,.18,1.25,-1.4,4.42,.5,'steel'),cyl(.3,.3,.15,-1.4,3.85,.5,'copper'),cyl(.1,.1,1.15,-1.4,3.2,.5,'steel'),cyl(.12,.12,1.15,-1.15,3.2,.5,'silver'),cyl(.22,.22,.12,-1.3,2.65,.5,'copper'),
   path([[-1.5,5.8,.5],[-1.7,6.2,.4],[-2.2,6.3,.2]],.06,'steel'),path([[-1.3,5.8,.6],[-1.4,6.25,.9],[-1.9,6.4,1.1]],.06,'steel')],[-2.4,1.0,0]),
 P('mxc','Mixing chamber & heat exchangers',['The coldest part of the fridge: a copper pot where helium-3 dissolves into helium-4, fed by coiled and sintered heat exchangers.','Reaches about 10 millikelvin — colder than outer space — to keep qubits in their ground state.','Helium-3 crossing the phase boundary into the helium-4-rich phase absorbs heat, like evaporation. The still (on the plate above) pumps helium-3 back out; the counterflow heat exchangers pre-cool returning helium-3 using the cold outgoing stream.','Oxygen-free copper, silver sinter, cupronickel capillaries.','Bolted under the mixing-chamber plate; the qubit package hangs from it.','A blocked capillary stops circulation and the fridge warms up.','The fridge can take two days to cool from room temperature to base.'],
  [cyl(.32,.32,.3,.65,.02,.0,'copper'),helix(.18,.025,10,.9,0,.8,-.65,'copper'),[0,1,2,3].map(k=>cyl(.15,.15,.1,0,.4+k*.12,-.65,'silver')),cyl(.2,.2,.4,.6,1.05,-.3,'copper'),path([[.6,1.25,-.3],[.3,1.0,-.5],[.1,.9,-.65]],.02,'silver')],[1.8,-1.0,0])]},
 {fid:'proportioned'});
