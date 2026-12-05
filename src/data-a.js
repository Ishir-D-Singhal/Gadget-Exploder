/* ===== DEVICE DATA: helpers + registry =====
   To add a device: call dev({...}) with metadata and make(): () => [ P(id,name,[7 texts],[shapes],explodeVec,opts) ].
   Shapes use absolute rest-pose coordinates. opts.pv = pivot, opts.par = parent part id (nesting).
   sim = { desc, steps[], fx(F)->X, tick(s,P,X,F)->readout string }                                      */
const H=Math.PI/2,PI=Math.PI,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const DEVICES=[];const dev=o=>DEVICES.push(o);
const CATS={consumer:'Consumer Electronics',computing:'Computing',robotics:'Robotics',auto:'Automotive',aero:'Aerospace',elec:'Electrical Engineering',mech:'Mechanical Engineering',gadget:'Everyday Gadgets',medical:'Medical Technology',adv:'Advanced Technology'};
const box=(w,h,d,x,y,z,m,r)=>({k:'box',a:[w,h,d],p:[x,y,z],m,r});
const cyl=(rt,rb,h,x,y,z,m,r,sg)=>({k:'cyl',a:[rt,rb,h,sg||28],p:[x,y,z],m,r});
const tube=(rt,rb,h,x,y,z,m,r)=>({k:'tube',a:[rt,rb,h,44],p:[x,y,z],m,r});
const sph=(r,x,y,z,m)=>({k:'sph',a:[r],p:[x,y,z],m});
const tor=(R,t,x,y,z,m,r)=>({k:'tor',a:[R,t],p:[x,y,z],m,r});
const lathe=(pts,x,y,z,m,r)=>({k:'lathe',a:[pts],p:[x,y,z],m,r});
const gear=(rad,n,w,x,y,z,m,r)=>({k:'gear',a:[rad,n,w],p:[x,y,z],m,r});
const helix=(R,t,turns,h,x,y,z,m,r)=>({k:'helix',a:[R,t,turns,h],p:[x,y,z],m,r});
const path=(pts,t,m)=>({k:'path',a:[pts,t],p:[0,0,0],m});
const P=(id,name,t,s,ex,o)=>Object.assign({id,name,t,s,ex:ex||[0,0,0],pv:[0,0,0]},o||{});
const poly=pts=>{const L=[0];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))}const T=L[L.length-1];
 return u=>{const d=(((u%1)+1)%1)*T;let i=1;while(i<L.length-1&&L[i]<d)i++;const a=pts[i-1],b=pts[i],k=(d-L[i-1])/((L[i]-L[i-1])||1);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}};
const sm=x=>x*x*(3-2*x),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),fr=x=>x-Math.floor(x);
const T=(s,fn)=>{/* template helper */return fn(s)};

/* ---------- 1 SMARTPHONE ---------- */
dev({id:'smartphone',name:'Smartphone',cat:'consumer',diff:3,feat:1,rot:[-H,0,0],fid:'simplified',
intro:'A pocket computer that packs a display, multi-core SoC, radios, sensors and cameras into a sealed slab roughly 8 mm thick.',
purpose:'Mobile communication, computing, imaging and navigation on a single battery.',
how:'The SoC runs apps from RAM while a power-management IC converts the ~3.85 V cell into many regulated rails. Modems and antennas exchange RF with towers, the display controller refreshes an OLED at 60–120 Hz, and low-power sensor buses feed motion, light and touch data back to the SoC.',
specs:[['Thickness','7–9 mm'],['SoC process','3–5 nm FinFET / GAA'],['Battery','3,500–5,000 mAh Li-ion pouch'],['Display','6.1–6.9″ OLED, 60–120 Hz'],['Radios','5G NR, LTE, Wi-Fi 6/7, BT 5, GNSS, NFC']],
apps:['Voice, video and messaging','Photography and video capture','Mobile payments and identity','Navigation, health and AR'],
make:()=>[
P('display','Display panel',['A laminated stack: cover glass, capacitive touch layer, OLED emissive layer and a thin-film-transistor (TFT) backplane.','Shows images and senses finger position.','Each sub-pixel is an organic LED switched by TFTs; the driver IC scans rows at 60–120 Hz while a grid of electrodes detects touch as a local change in capacitance.','Aluminosilicate cover glass, polyimide substrate, organic emitters, indium-tin-oxide electrodes.','Receives frames from the SoC GPU over MIPI-DSI; the touch controller reports coordinates back to the SoC; the midframe supports it mechanically.','A cracked panel often keeps working, but a dead driver leaves the phone running blind. Removing it exposes the whole interior to dust and water.','OLED pixels switch fully off for black, so dark themes genuinely save power.'],
 [box(1.56,3.3,.03,0,0,.165,'glass'),box(1.46,3.1,.012,0,0,.145,'screen')],[0,0,3]),
P('midframe','Midframe chassis',['A machined or die-cast rim with internal ribs that forms the structural skeleton.','Holds every component rigidly and spreads heat and drop loads.','The rim carries bending loads while ribs stiffen it; the metal doubles as a heat spreader pulling heat away from the SoC and as part of the antenna system when segmented.','6000/7000-series aluminium, titanium or stainless steel; magnesium in some designs.','The display and back glass bond to it; boards and battery screw into it; antenna gaps split the rim.','Without it the phone flexes, cracks glass and detunes antennas.','Some titanium frames are 3D-printed from powder to save weight.'],
 [box(1.6,.08,.2,0,1.66,0,'alu'),box(1.6,.08,.2,0,-1.66,0,'alu'),box(.08,3.4,.2,.76,0,0,'alu'),box(.08,3.4,.2,-.76,0,0,'alu'),box(1.5,.06,.04,0,.2,0,'alu'),box(1.5,.06,.04,0,-.3,0,'alu'),box(.06,3.2,.04,0,0,0,'alu')],[0,0,1.6]),
P('soc','Processor (SoC)',['A system-on-chip: CPU cores, GPU, neural engine, image processor, memory controller and modem on one silicon die, with RAM stacked on top (package-on-package).','Executes all software and coordinates the other chips.','Billions of FinFET/GAA transistors form logic gates. The CPU fetches, decodes and executes instructions per clock cycle, using caches to hide RAM latency; the GPU handles parallel graphics; the NPU does matrix maths for AI. Switching transistors dissipates heat, so firmware throttles frequency when hot.','Silicon die, copper interconnect, solder balls, mould compound; DRAM die stacked above.','Reads and writes RAM through a wide bus, draws power from the PMIC, drives the display, talks to sensors and modem over I²C/SPI/PCIe, sheds heat into the midframe.','No processor means no boot. Overheating triggers throttling and shutdown; a cracked solder ball causes random reboots.','A modern SoC holds 15–20 billion transistors in ~100 mm².'],
 [box(.45,.45,.05,.15,1.0,-.01,'black'),box(.38,.38,.012,.15,1.0,.02,'silicon')],[0,.5,.6]),
P('board','Logic board',['A multilayer printed circuit board (8–12 layers) carrying the SoC, PMIC, RAM, flash, radio chips and connectors.','Interconnects every chip and distributes power.','Copper traces on alternating layers route high-speed signals with controlled impedance; vias connect layers; ground planes shield noise. Components are reflow-soldered.','FR-4 or high-density substrates, copper, gold-plated pads, solder.','Sits under the midframe; connects the battery, display, cameras, haptic motor and antennas via flex cables.','A broken trace or cold joint kills one function or the whole phone.','HDI boards use laser-drilled micro-vias thinner than a hair.'],
 [box(1.4,1.5,.03,0,.85,-.05,'pcb'),box(.25,.22,.025,-.35,.55,-.03,'dark'),box(.3,.2,.025,-.3,1.2,-.03,'dark'),box(.2,.2,.025,.4,.4,-.03,'black'),box(.14,.14,.025,.45,1.45,-.03,'gold')],[0,.5,-.5]),
P('battery','Battery',['A lithium-ion polymer pouch cell with protection circuit.','Stores energy and delivers it at ~3.85 V nominal.','Lithium ions shuttle between a graphite anode and lithium-cobalt-oxide cathode through a separator and electrolyte; charge flows externally. A protection board cuts current on over-voltage, over-current and short circuit.','Aluminium-laminate pouch, graphite, lithium metal oxide, polymer separator, organic electrolyte.','Powers the PMIC; the charging IC regulates charge current; its temperature sensor reports to the SoC.','Swelling, capacity loss or thermal runaway; removing it simply powers the phone off.','Fast charging works by splitting the battery into two cells charged in parallel at lower current each.'],
 [box(.95,1.55,.07,-.2,-.8,-.05,'batt'),box(.5,.12,.075,-.2,-1.5,-.05,'gold')],[0,-.6,-.5]),
P('camera','Camera module',['A stacked lens, voice-coil focus actuator and CMOS image sensor.','Converts incoming light into digital images.','Plastic aspheric lens elements focus light onto a silicon sensor where each photodiode converts photons to charge; ADCs digitise it, and the ISP in the SoC demosaics the Bayer pattern. A voice-coil motor moves the lens for autofocus.','Moulded optical plastics or glass, silicon sensor, coloured filter array, copper coil, magnets.','Streams raw pixels to the SoC ISP over MIPI-CSI; the gyro data stabilises the image.','Blurred or black photos; a stuck actuator breaks autofocus.','Phone sensors are only ~1/2″ across, so software does the heavy lifting of computational photography.'],
 [cyl(.3,.3,.06,.4,1.3,-.16,'black',[H,0,0]),cyl(.2,.2,.07,.4,1.3,-.17,'glass',[H,0,0]),box(.22,.22,.02,.4,1.3,-.1,'silicon'),cyl(.22,.22,.06,.4,.82,-.16,'black',[H,0,0]),cyl(.14,.14,.07,.4,.82,-.17,'glass',[H,0,0])],[.4,.3,-1.7]),
P('haptic','Haptic motor',['A small motor with an off-centre mass.','Creates vibration for alerts and tactile feedback.','Spinning (or linearly oscillating) an unbalanced mass produces a rotating force vector at the chassis. Modern phones use linear resonant actuators with magnet and coil for crisp, tunable taps.','Steel or tungsten mass, copper coil, neodymium magnet.','Driven by a haptic driver IC on the board; couples into the midframe.','No tactile feedback; a loose one rattles.','Tungsten is used because its high density gives a strong buzz in tiny volume.'],
 [cyl(.17,.17,.35,.5,-1.2,-.05,'steel',[0,0,H]),box(.12,.14,.1,.5,-1.2,-.05,'dark')],[.5,-.8,-1.0],{pv:[.5,-1.2,-.05]}),
P('antenna','Antenna array',['Metal strips and flexes tuned to specific radio bands.','Radiate and capture radio waves for cellular, Wi-Fi, Bluetooth and GPS.','A conductor with length near a quarter or half wavelength resonates; tuners switch capacitance to cover many bands; multiple antennas enable MIMO.','Copper or laser-direct-structured plastic traces, gold plating, flexible polyimide.','Fed by RF front-end modules on the board; the metal rim is split into segments to act as antennas.','Dropped calls and weak data; gripping the phone can detune it.','5G mmWave modules integrate tiny phased-array antennas that steer beams electronically.'],
 [box(1.2,.02,.05,0,1.6,-.07,'gold'),box(1.2,.02,.05,0,-1.6,-.07,'gold'),box(.02,2.0,.05,-.72,.2,-.07,'gold')],[0,0,-1.6]),
P('back','Back glass',['A glass or ceramic rear cover bonded to the frame.','Protects internals, enables wireless charging and radio transparency.','Glass is transparent to RF and magnetic fields (unlike metal), so antennas and wireless-charge coils can sit behind it.','Chemically strengthened glass, adhesive gasket, ceramic coating.','Seals against the frame with adhesive; camera lenses protrude through it.','Cracks are cosmetic until water enters.','Ion-exchange strengthening swaps sodium ions for larger potassium ions, putting the surface in compression.'],
 [box(1.56,3.3,.03,0,0,-.13,'backglass')],[0,0,-3.2])],
sim:{desc:'Haptic engine and SoC activity: the eccentric mass spins and shakes the chassis while power and data flow through the board.',
steps:['Touch controller reports a tap to the SoC.','The PMIC raises supply rails for the active blocks.','The SoC loads code and data from RAM.','Haptic driver spins the mass; the chassis vibrates at ~170 Hz.','Radios exchange packets through the antenna strips.'],
fx:F=>({pw:F.flow(poly([[-.2,-.5,.02],[-.2,.1,.02],[.15,.6,.02],[.15,1.0,.02]]),30,0x35c8ff,.07,.5),rf:F.flow(poly([[.15,1.0,.02],[0,1.5,0],[0,1.9,-.1],[0,2.6,-.3]]),24,0xffb454,.07,.4)}),
tick:(s,P,X,F)=>{P.haptic.a.rotation.x=s.t*45;s.root.position.x=sin(s.t*45)*.012;const l=.5+.5*sin(s.t*5);F.glow(P.soc,0x35c8ff,.3+l);return `SoC load ${Math.round(30+l*60)}% · haptic 170 Hz`}}});

/* ---------- 2 DSLR CAMERA ---------- */
dev({id:'dslr',name:'DSLR Camera',cat:'consumer',diff:3,fid:'simplified',
intro:'A single-lens reflex camera uses a moving mirror to show the photographer exactly what the lens sees, then flips away to expose the sensor.',
purpose:'High-quality photography with interchangeable lenses and optical viewfinding.',
how:'Light enters the lens, is focused by glass elements and limited by the aperture, then hits a 45° mirror that reflects it to the pentaprism and eyepiece. On exposure the mirror lifts, the shutter opens for a precise time, and light reaches the sensor, which converts it to a digital image.',
specs:[['Sensor','APS-C or full-frame CMOS'],['Shutter speeds','30 s – 1/8000 s'],['Mirror travel','~2 ms'],['Mount','Bayonet, ~44 mm flange distance'],['Resolution','24–60 MP']],
apps:['Photojournalism','Studio and wildlife photography','Cinematography','Scientific imaging'],
make:()=>[
P('body','Body (cut-away shell)',['The magnesium-alloy chassis and polycarbonate covering that holds all mechanisms.','Provides a light-tight, rigid reference between lens mount and sensor.','The flange distance is held to micrometres so the lens focuses exactly on the sensor plane; seals keep dust and moisture out.','Magnesium alloy, polycarbonate, rubber grip.','Carries lens mount, mirror box, shutter, sensor, battery and PCBs.','A warped body causes focus errors; leaks fog images.','Mirror boxes are painted matte black to absorb stray light.'],
 [box(3.4,2.3,1.5,0,0,0,'shell'),box(1.3,.55,1.1,0,1.4,-.05,'shell'),box(.8,2.0,.7,-1.8,0,.4,'shell')],[0,0,0]),
P('barrel','Lens barrel',['A cylindrical housing with focus and zoom rings.','Holds optics in precise alignment and moves groups to focus.','A focus motor (ultrasonic or stepper) slides lens groups along helical cams or linear guides.','Aluminium, engineering plastic, rubber grips.','Bolts to the body via the bayonet mount and passes electrical contacts to the camera.','Misalignment causes soft images; stuck zoom rings.','Pro lenses may contain 20+ elements in 15 groups.'],
 [tube(.85,.85,1.6,0,0,1.55,'dark',[H,0,0]),tor(.86,.07,0,0,2.0,'rubber'),tor(.86,.07,0,0,1.3,'rubber')],[0,0,3.6]),
P('elements','Lens elements',['Shaped pieces of optical glass with special coatings.','Bend light to form a sharp image on the sensor.','Convex elements converge rays; concave elements correct colour and distortion. Coatings reduce reflections.','Optical glass (crown/flint), fluorite, multi-layer anti-reflective coatings.','Stacked inside the barrel; the aperture sits among them.','Scratches or fungus reduce contrast; removal makes focus impossible.','Aspherical elements remove aberrations that spherical surfaces cannot.'],
 [cyl(.72,.72,.1,0,0,2.1,'glass',[H,0,0]),cyl(.6,.6,.12,0,0,1.8,'glass',[H,0,0]),cyl(.55,.55,.1,0,0,1.0,'glass',[H,0,0])],[0,0,2.4]),
P('aperture','Aperture diaphragm',['A ring of thin overlapping blades forming an adjustable opening.','Controls how much light passes and the depth of field.','A lever rotates the blades to change the hole diameter; f-number = focal length / diameter.','Blackened steel or composite blades.','Sits between lens elements; the camera sets it electronically.','Stuck blades give wrong exposure.','Each stop halves the area and the light.'],
 [tor(.5,.05,0,0,1.45,'black'),...[...Array(9)].map((_,i)=>box(.3,.02,.14,.48*cos(i*TAU/9),.48*sin(i*TAU/9),1.45,'dark',[0,0,i*TAU/9+.3]))],[0,0,1.2]),
P('mirror','Reflex mirror',['A front-surface mirror hinged at 45° behind the lens.','Redirects the image up into the viewfinder, then swings out of the way.','A spring-loaded motor mechanism lifts it in about 2 ms; a half-silvered centre passes light to the autofocus sensor.','Glass with aluminium coating, damped hinge.','Works with the shutter and the prism.','Stuck mirror blocks the sensor; misalignment spoils focus.','Mirror slap is a source of vibration at slow shutter speeds.'],
 [box(2.2,1.3,.04,0,.05,.05,'mirror',[-.78,0,0])],[0,.9,.3],{pv:[0,.6,.0]}),
P('prism','Pentaprism',['A five-sided glass prism.','Corrects the reversed image from the mirror for the eyepiece.','Light reflects twice inside so the image appears upright and left-right correct.','Optical glass with mirror coatings.','Receives light from the mirror; feeds the eyepiece.','No optical viewfinder image.','Cheaper cameras use hollow pentamirrors.'],
 [cyl(.8,.6,.9,0,1.35,0,'glass',[0,0,0],5)],[0,2.0,0]),
P('shutter','Focal-plane shutter',['Two curtains of blades that slide across the sensor.','Defines exposure time precisely.','The first curtain opens, the second follows after the exposure delay; at fast speeds a moving slit exposes the sensor.','Carbon-fibre or titanium blades.','Triggered after the mirror lifts.','Stuck curtains cause black bands.','Mechanical shutters are rated for 200,000+ actuations.'],
 [box(2.6,1.7,.04,0,0,-.35,'dark')],[0,0,-1.3]),
P('sensor','Image sensor',['A CMOS chip with millions of photodiodes under a colour filter array.','Converts light to an electrical image.','Photons release electrons in each pixel; voltage is read out and digitised; a Bayer filter provides colour.','Silicon, microlens array, glass cover filter.','Receives light only when the shutter opens; data goes to the image processor.','No image; dust shows as spots.','A full-frame sensor can hold >60 million pixels.'],
 [box(2.4,1.6,.04,0,0,-.45,'silicon'),box(2.5,1.7,.02,0,0,-.5,'pcb')],[0,0,-2.4])],
sim:{desc:'Exposure sequence: mirror down (viewfinder), mirror up, shutter opens, light hits the sensor, mirror returns.',
steps:['Light enters the lens and is reflected up by the mirror to the viewfinder.','On shutter release the mirror flips up.','The shutter curtains open for the set exposure time.','Light reaches the sensor and charge accumulates.','Shutter closes, mirror returns, the image is read out.'],
fx:F=>({vf:F.flow(poly([[0,0,3.4],[0,0,.1],[0,1.0,.1],[0,1.4,.1]]),30,0xffffff,.06,.5),ex:F.flow(poly([[0,0,3.4],[0,0,-.45]]),30,0x35c8ff,.06,.6)}),
tick:(s,P,X,F)=>{const c=s.t%4;const up=c<1.8?0:c<2.2?sm((c-1.8)/.4):c<3.4?1:1-sm((c-3.4)/.6);P.mirror.a.rotation.x=-up*1.15;const sh=c>2.2&&c<3.0;P.shutter.a.position.y=sh?1.5:0;X.vf.obj.visible=up<.2;X.ex.obj.visible=sh;F.glow(P.sensor,0x35c8ff,sh?1.2:0);return c<1.8?'Viewfinder mode':c<2.2?'Mirror lifting':sh?'EXPOSURE':'Resetting'}}});

/* ---------- 3 CPU & COOLER ---------- */
const fan=(id,x,y,z,n,rad,col)=>[cyl(.32,.32,.22,x,y,z,'black'),...[...Array(n)].map((_,i)=>{const a=i*TAU/n;return box(rad*.8,.03,.3,x+cos(a)*rad*.55,y,z+sin(a)*rad*.55,col||'dark',[0,-a,.35])})];
dev({id:'cpu',name:'CPU & Heatsink',cat:'computing',diff:4,feat:1,fid:'simplified',
intro:'A desktop processor package sits in a socket under a copper heatpipe tower and fan that carries away up to 250 W of heat.',
purpose:'Execute program instructions and keep the silicon within safe temperatures.',
how:'Billions of transistors on the die switch at several GHz. Heat flows from the die through the heat spreader, thermal paste, cold plate and heatpipes into aluminium fins, where the fan pushes air across them.',
specs:[['Die size','100–400 mm²'],['Power','65–250 W'],['Clock','3.5–6 GHz'],['Socket','LGA / PGA, 1700+ contacts'],['Heatpipes','Copper, water working fluid']],
apps:['PCs and workstations','Servers','Gaming','Scientific computing'],
make:()=>[
P('socket','Socket & motherboard',['A land-grid-array socket with spring contacts mounted on the PCB.','Connects the CPU electrically to the motherboard and holds it in place.','A retention frame clamps the CPU so its pads press on spring pins carrying power and thousands of signals.','FR-4 PCB, gold-plated beryllium-copper pins, steel retention frame.','Receives power from VRMs; routes memory and PCIe lanes.','Bent pins cause missing memory channels or no boot.','A modern socket has ~1,700 contacts.'],
 [box(5,.1,5,0,0,0,'pcb'),box(2.8,.12,2.8,0,.11,0,'black'),box(2.3,.02,2.3,0,.18,0,'gold')],[0,0,0]),
P('substrate','CPU substrate',['The green organic PCB the die is attached to.','Fans the tiny die pads out to the socket contacts.','Multi-layer routing converts micron-scale bump pitch to millimetre-scale land pitch.','Organic laminate, copper, solder bumps.','Die sits on it; the heat spreader is glued around it.','Cracks lead to open connections.','Contains dozens of tiny decoupling capacitors.'],
 [box(2.1,.07,2.1,0,.25,0,'pcb'),box(.12,.06,.12,.85,.3,.85,'gold'),box(.12,.06,.12,-.85,.3,.85,'gold')],[0,.5,0]),
P('die','Silicon die',['A fingernail-sized slab of silicon holding the cores, caches and I/O.','Performs the actual computation.','Billions of transistors form gates; clocked logic moves data between registers, caches and memory. Switching and leakage convert energy to heat.','Silicon, copper interconnect, low-k dielectrics.','Reads RAM through its memory controller; heat flows up through the spreader.','No computation; local hot spots throttle or damage it.','Features are only tens of atoms across.'],
 [box(1.0,.05,1.0,0,.3,0,'silicon')],[0,1.3,0]),
P('ihs','Integrated heat spreader',['A nickel-plated copper lid over the die.','Spreads concentrated heat over a larger area and protects the die.','Copper conducts heat laterally to the cold plate; solder or paste fills the gap to the die.','Nickel-plated copper.','Touches the die below and the cooler cold plate above.','Delidding errors crack dies; poor contact raises temperature.','Direct-die cooling removes it for extreme overclocking.'],
 [box(1.7,.12,1.7,0,.42,0,'steel'),box(1.9,.04,1.9,0,.37,0,'steel')],[0,2.2,0]),
P('cold','Cold plate & heatpipes',['A flat copper base with sealed heatpipes soldered into it.','Captures heat from the spreader and transports it to the fins.','Heatpipes contain a wick and a little water; liquid evaporates at the hot end, vapour travels to the cool end, condenses and returns by capillary action.','Copper, sintered copper wick, distilled water.','Sits on the spreader (with thermal paste) and passes heat to the fins.','CPU overheats in seconds and throttles.','A heatpipe can conduct heat hundreds of times better than solid copper.'],
 [box(1.8,.14,1.8,0,.6,0,'copper'),...[-.6,-.2,.2,.6].map(x=>cyl(.08,.08,2.2,x,1.7,0,'copper'))],[0,3.2,0]),
P('fins','Fin stack',['A tower of thin aluminium fins.','Provides large surface area for air to remove heat.','Heat conducted into thin fins is carried away by forced convection; area × airflow sets cooling capacity.','Aluminium, nickel-plated copper.','Heatpipes pass through; the fan blows through the fins.','Dust-clogged fins cause thermal throttling.','Fin spacing is a trade-off between area and airflow resistance.'],
 [...[...Array(14)].map((_,i)=>box(2.6,.03,2.6,0,1.15+i*.13,0,'alu'))],[0,4.7,0]),
P('fan','Cooling fan',['An axial fan with 7–9 curved blades.','Moves air through the fins.','A brushless motor spins the impeller; curved blades convert rotation to pressure and flow. PWM controls speed.','Plastic frame and blades, copper stator, steel bearing.','Powered from the motherboard fan header; speed follows the CPU temperature.','No airflow; temperature climbs and the CPU throttles.','Quiet fans use fluid-dynamic bearings.'],
 [...fan('f',0,3.3,0,9,1.1)],[0,6.4,0],{pv:[0,3.3,0]})],
sim:{desc:'Heat path from silicon to air: the die dissipates power, heat conducts upward through the spreader, heatpipes and fins, and the fan removes it.',
steps:['Transistors switch and dissipate watts as heat.','Heat conducts through the die and heat spreader.','Heatpipe fluid evaporates, carrying heat to the fins.','The fan blows air through the fins, carrying heat away.','Vapour condenses and returns to the base.'],
fx:F=>({heat:F.flow(poly([[0,.35,0],[0,.9,0],[0,2.0,0],[0,3.0,0],[0,4.2,0]]),60,0xff7a3a,.08,.25),air:F.flow(poly([[0,5.8,0],[0,1.5,0]]),30,0x9fd8ff,.06,.7)}),
tick:(s,P,X,F)=>{P.fan.a.rotation.y=-s.t*14;const l=.5+.5*sin(s.t*.8);F.glow(P.die,0xff5a20,.5+l);return `Die ${Math.round(58+l*22)} °C · Fan ${Math.round(1200+l*900)} RPM`}}});

/* ---------- 4 GPU ---------- */
dev({id:'gpu',name:'Graphics Card',cat:'computing',diff:4,fid:'simplified',
intro:'A discrete GPU board combines a massively parallel processor, fast graphics memory, power stages and a dual-fan cooler.',
purpose:'Render images and accelerate parallel workloads such as AI and simulation.',
how:'Thousands of small cores run the same program on many pixels or data elements at once. GDDR memory feeds them at 500+ GB/s, VRM stages convert 12 V to ~1 V at hundreds of amps, and the cooler dumps up to 300 W.',
specs:[['Cores','Thousands of shader cores'],['Memory','8–24 GB GDDR6/6X'],['Bandwidth','400–1000 GB/s'],['Board power','150–450 W'],['Interface','PCIe 4.0/5.0 ×16']],
apps:['Gaming and real-time graphics','Machine-learning training and inference','Video editing','Scientific simulation'],
make:()=>{const gf=(id,x)=>P(id,'Fan',['An axial fan with 9 blades.','Pushes air through the heatsink fins.','A brushless motor spins the blades; many cards stop the fans entirely at low load.','Plastic, copper coil, bearings.','Driven by PWM from the card controller.','Throttling and shutdown when failed.','Blade tips use a ring to boost pressure.'],fan('f',x,1.4,0,9,.9),[0,3.2,0],{pv:[x,1.4,0]});
 return[
P('back','Backplate',['A thin metal plate on the underside.','Stiffens the PCB and spreads heat from rear components.','Thermal pads move heat from the VRM and memory into the plate.','Aluminium or steel.','Bolts to the cooler through the PCB.','PCB sags and cracks without it.','Some backplates carry cooling for rear-mounted memory.'],
 [box(6,.04,2.3,0,-.12,0,'dark')],[0,-2.2,0]),
P('pcb','Circuit board & PCIe edge',['A 10–14 layer PCB with gold edge fingers.','Connects GPU, memory and power stages.','Short matched traces carry GDDR signals at many Gbps; heavy copper planes carry power.','FR-4, copper, gold plating.','Plugs into the motherboard PCIe slot; draws extra power through connectors.','Damaged traces cause artifacts or no signal.','Memory traces are length-matched to picoseconds.'],
 [box(6,.1,2.4,0,0,0,'pcb'),box(2.8,.02,.12,-1.2,-.02,1.28,'gold')],[0,0,0]),
P('gpu','GPU die & package',['A large silicon die on a substrate.','Performs graphics and compute.','Streaming multiprocessors execute thousands of threads in lockstep groups.','Silicon, copper, solder.','Reads memory over a wide bus; heat goes to the cold plate.','No image output.','Largest GPU dies approach 800 mm².'],
 [box(1.3,.08,1.3,.6,.09,0,'black'),box(.75,.05,.75,.6,.15,0,'silicon')],[0,1.6,0]),
P('vram','GDDR memory',['Six to twelve DRAM packages around the GPU.','Provides high-bandwidth frame and texture storage.','Data is transferred at multiple bits per clock on a wide bus.','Silicon, mould compound.','Connected to the GPU by short traces.','Memory errors produce artifacts.','GDDR6X uses four-level signalling (PAM4).'],
 [...[[-.9,-.8],[-.9,0],[-.9,.8],[2.0,-.7],[2.0,0],[2.0,.7]].map(p=>box(.45,.1,.45,p[0]+.1,.1,p[1],'black'))],[0,.9,0]),
P('vrm','Power stages',['Inductors, MOSFETs and capacitors.','Convert 12 V to ~1 V at hundreds of amps.','Multi-phase buck converters switch hundreds of kHz.','Ferrite, copper, silicon MOSFETs.','Fed from the PCIe power connectors.','Voltage instability; crashes.','A high-end GPU may use 16+ phases.'],
 [...[...Array(8)].map((_,i)=>box(.32,.28,.32,-2.6+i*.4,.18,-.95,'dark')),box(.5,.2,.7,-2.7,.14,.2,'black')],[0,.9,-1.2]),
P('sink','Heatsink',['A copper base and vapour chamber with an array of fins.','Moves heat from the GPU into air.','Vapour chamber spreads heat; fins increase surface area.','Copper, aluminium.','Mounted on the GPU die; fans blow through.','Overheating causes clock throttling.','Large cards occupy three slots.'],
 [box(1.8,.14,1.8,.6,.3,0,'copper'),...[...Array(26)].map((_,i)=>box(.03,.6,2.2,-2.4+i*.19,.85,0,'alu'))],[0,2.4,0]),
gf('fan1',-1.4),gf('fan2',1.9)]},
sim:{desc:'Cooling and parallel compute: the GPU die pulses with load while both fans push air through the heatsink.',
steps:['The GPU schedules thousands of threads across its cores.','Memory feeds data at several hundred GB/s.','VRM stages deliver power to the die.','Heat spreads through the vapour chamber into the fins.','Fans blow air through the fins and out of the card.'],
fx:F=>({air:F.flow(poly([[-2.4,2.0,0],[-2.4,.9,0],[2.8,.9,0]]),40,0x9fd8ff,.06,.4),heat:F.flow(poly([[.6,.2,0],[.6,.8,0],[.6,1.8,0]]),30,0xff7a3a,.08,.3)}),
tick:(s,P,X,F)=>{P.fan1.a.rotation.y=-s.t*12;P.fan2.a.rotation.y=-s.t*12;const l=.5+.5*sin(s.t*.9);F.glow(P.gpu,0xff5a20,.6+l);return `GPU load ${Math.round(40+l*55)}% · ${Math.round(55+l*25)} °C`}}});

/* ---------- 5 ROBOTIC ARM ---------- */
dev({id:'robotarm',name:'6-Axis Robotic Arm',cat:'robotics',diff:4,feat:1,fid:'simplified',
intro:'An articulated industrial arm uses serial rotary joints, each with a motor and reducer, to place a tool anywhere in its workspace.',
purpose:'Repeatable, precise manipulation in manufacturing.',
how:'Each joint contains a servo motor, a harmonic or cycloidal reducer and an encoder. A controller solves inverse kinematics to compute joint angles that put the tool at a requested pose, then closes position loops on every joint.',
specs:[['Axes','6 rotary'],['Reach','0.5–3.5 m'],['Repeatability','±0.02–0.1 mm'],['Payload','3–500 kg'],['Reducers','Harmonic / cycloidal, 50–160:1']],
apps:['Welding and painting','Pick-and-place','Machine tending','Surgery assistance'],
make:()=>[
P('base','Base',['A heavy cast pedestal bolted to the floor.','Provides a rigid foundation and houses cabling.','Mass and a wide footprint absorb reaction torque from fast motions.','Cast iron or aluminium.','Supports the turret bearing.','Without rigidity the tool path wobbles.','Bases are often filled with mass to reduce vibration.'],
 [cyl(1.2,1.4,.5,0,.25,0,'dark'),cyl(.9,.9,.1,0,.55,0,'steel')],[0,0,0]),
P('turret','Turret (axis 1)',['A rotating shoulder housing.','Swings the arm around the vertical axis.','A servo drives a harmonic reducer to rotate the turret; an encoder measures angle.','Aluminium castings, steel gears.','Rides on a crossed-roller bearing atop the base.','The arm cannot rotate or aim.','Harmonic drives provide near-zero backlash.'],
 [cyl(.85,.85,.7,0,.9,0,'orange'),box(.9,.8,1.4,0,1.4,0,'orange')],[0,.9,0],{pv:[0,.5,0]}),
P('upper','Upper arm (axis 2)',['A hollow link with a joint at the shoulder.','Raises and lowers the arm.','Shoulder motor torque lifts the arm against gravity; brakes hold position when power is off.','Cast aluminium, steel hubs.','Pivots on the turret; supports the forearm.','Arm collapses if the brake fails.','Counterbalance springs often offset arm weight.'],
 [cyl(.5,.5,1.5,0,1.5,0,'dark',[H,0,0]),box(.55,2.1,.6,0,2.55,0,'orange')],[0,.9,0],{par:'turret',pv:[0,1.5,0]}),
P('fore','Forearm (axis 3)',['The second link with an elbow joint.','Extends reach.','An elbow servo rotates it relative to the upper arm; the forearm houses wrist motors.','Aluminium, steel.','Rides on the upper arm; carries the wrist.','Reduced reach.','Motors are often housed in the forearm to reduce inertia.'],
 [cyl(.4,.4,.8,0,3.6,0,'dark',[H,0,0]),box(.42,1.6,.5,0,4.4,0,'orange')],[0,.9,0],{par:'upper',pv:[0,3.6,0]}),
P('wrist','Wrist (axes 4–6)',['A compact three-axis wrist.','Orients the tool.','Three intersecting axes give any orientation; small motors drive lightweight reducers.','Steel, aluminium.','Carries the gripper; wires pass through hollow shafts.','Tool cannot be oriented.','A spherical wrist makes inverse kinematics solvable in closed form.'],
 [cyl(.3,.3,.5,0,5.3,0,'steel'),box(.4,.2,.4,0,5.55,0,'dark')],[0,.8,0],{par:'fore',pv:[0,5.2,0]}),
P('grip','Gripper',['Parallel-jaw end effector.','Grasps parts.','A pneumatic or electric actuator drives two fingers along a guide.','Steel, aluminium, rubber pads.','Mounted on the wrist flange; fed with air or power.','Parts are dropped.','Grippers may include force sensors.'],
 [box(.8,.15,.4,0,5.8,0,'dark'),box(.1,.5,.2,-.3,6.1,0,'steel'),box(.1,.5,.2,.3,6.1,0,'steel')],[0,.8,0],{par:'wrist',pv:[0,5.7,0]})],
sim:{desc:'Joint motion: every link is driven by a servo; the gripper opens and closes at the end.',
steps:['The controller computes joint angles with inverse kinematics.','Servos rotate the joints through reducers.','Encoders feed position back to the controller.','The wrist orients the tool.','The gripper closes on the object.'],
fx:F=>({}),
tick:(s,P,X,F)=>{P.turret.a.rotation.y=sin(s.t*.5)*1.1;P.upper.a.rotation.z=sin(s.t*.7)*.55;P.fore.a.rotation.z=sin(s.t*.9+1)*.9;P.wrist.a.rotation.y=s.t*1.3;const o=.5+.5*sin(s.t*2);P.grip.vis.children[1].position.x=-.3-o*.2;P.grip.vis.children[2].position.x=.3+o*.2;return `J1 ${(sin(s.t*.5)*63|0)}° · J2 ${(sin(s.t*.7)*31|0)}° · J3 ${(sin(s.t*.9+1)*52|0)}°`}}});

/* ---------- 6 QUADCOPTER ---------- */
const motor=(id,x,z)=>P('m'+id,'Brushless motor '+id,['An outrunner BLDC motor.','Spins the propeller.','Electronic speed controllers energise the stator windings in sequence so permanent magnets on the rotor bell follow.','Copper, steel, neodymium.','Driven by an ESC; the prop mounts on the shaft.','Loss of thrust at one corner flips the craft.','Motors reach 20,000+ RPM.'],[cyl(.28,.28,.4,x,.15,z,'alu'),cyl(.1,.1,.2,x,.4,z,'dark')],[0,.9,0],{pv:[x,.15,z]});
const propP=(id,x,z)=>P('p'+id,'Propeller '+id,['A twisted airfoil blade pair.','Converts rotation to thrust.','Each blade is an airfoil; angle of attack generates lift. Alternate propellers spin opposite ways to cancel torque.','Carbon-fibre-reinforced plastic.','Mounted on the motor shaft.','Imbalance causes vibration.','Tips can approach Mach 0.5.'],[box(2.0,.03,.22,x,.45,z,'black',[0,.3,0]),cyl(.12,.12,.06,x,.46,z,'steel')],[0,2.2,0],{pv:[x,.45,z]});
dev({id:'drone',name:'Quadcopter Drone',cat:'robotics',diff:3,fid:'simplified',
intro:'A multirotor that flies by varying the speed of four propellers, stabilised hundreds of times per second by a flight controller.',
purpose:'Aerial platform for imaging, inspection and delivery.',
how:'Four motors with props generate thrust. Changing relative speeds produces roll, pitch and yaw; the flight controller fuses IMU data and runs PID loops at 1–8 kHz to keep the craft stable.',
specs:[['Motors','4 × brushless'],['Battery','3S–6S LiPo'],['Control loop','1–8 kHz'],['Flight time','15–35 min'],['Sensors','IMU, barometer, GPS']],
apps:['Aerial photography','Inspection and mapping','Agriculture','Delivery'],
make:()=>{const S=1.84;return[
P('frame','Frame',['A carbon-fibre X frame.','Holds motors, battery and electronics.','Stiff arms resist vibration.','Carbon fibre.','Motors bolt to arm ends.','Cracked arms cause oscillation or crashes.','Stiffness raises motor resonant frequency.'],
 [box(1.4,.12,1.0,0,0,0,'dark'),box(.18,.1,5.2,0,0,0,'black',[0,.785,0]),box(.18,.1,5.2,0,0,0,'black',[0,-.785,0])],[0,0,0]),
P('battery','LiPo battery',['A lithium-polymer pack.','Stores energy.','Cells in series raise voltage; discharge rates reach 100 A+.','Lithium polymer, copper.','Powers ESCs and electronics.','Power loss; swelling is a fire hazard.','Specific energy ~150–250 Wh/kg.'],
 [box(1.1,.35,.5,0,-.3,0,'blue')],[0,-1.5,0]),
P('fc','Flight controller',['A PCB with IMU and microcontroller.','Stabilises the aircraft.','Gyro/accelerometer data pass through filters and PID loops that command motor speeds.','FR-4, silicon.','Receives radio commands; outputs PWM to ESCs.','Uncontrolled flight.','Loops run at several kHz.'],
 [box(.6,.06,.6,0,.2,0,'pcb'),box(.16,.1,.16,0,.28,0,'black')],[0,1.3,0]),
P('gimbal','Camera gimbal',['A stabilised camera mount.','Keeps the camera steady.','Brushless motors counter motion detected by the IMU.','Plastic, aluminium.','Mounted at the nose.','Shaky footage.','Updates at kHz rates.'],
 [sph(.25,0,-.1,.75,'black'),cyl(.12,.12,.1,0,-.1,.98,'glass',[H,0,0])],[0,-.4,1.8]),
motor(1,S,S),motor(2,-S,S),motor(3,S,-S),motor(4,-S,-S),propP(1,S,S),propP(2,-S,S),propP(3,S,-S),propP(4,-S,-S)]},
sim:{desc:'Stabilisation: the craft tilts and the flight controller raises thrust on the low side while props spin.',
steps:['IMU measures tilt.','PID loop computes corrections.','Motor speeds are differentially adjusted.','Thrust differences restore level.'],
fx:F=>({}),
tick:(s,P,X,F)=>{const r=sin(s.t*.8)*.2;s.root.rotation.z=r;for(let i=1;i<=4;i++){const d=(i%2?1:-1)*(i<3?1:-1)*(i==1||i==3?1:1);const sp=(i==1||i==4?1:-1);const k=45+(i%2?1:-1)*r*60;P['p'+i].a.rotation.y=(s.t)*k*sp;P['m'+i].a.rotation.y=s.t*k*sp}return `Roll ${(r*57|0)}° · left ${Math.round(5200-r*3000)} / right ${Math.round(5200+r*3000)} RPM`}}});

/* ---------- 7 INLINE-4 ENGINE ---------- */
const eR=.5,eL=1.6,eZ=[-1.65,-.55,.55,1.65],eOff=[0,540,180,360],ePh=[0,PI,PI,0];
const eY=th=>eR*cos(th)+Math.sqrt(eL*eL-eR*eR*sin(th)**2);
const pist=i=>P('pis'+(i+1),'Piston '+(i+1),['A forged aluminium cylinder with rings.','Transfers combustion pressure to the connecting rod.','Gas pressure pushes the piston down; rings seal the gap and wipe oil.','Forged aluminium alloy, steel rings.','Connects to the rod via the gudgeon pin.','Seizure or burnt piston causes loss of compression.','Piston acceleration can exceed 2,000 g.'],[cyl(.44,.44,.55,0,2.3,eZ[i],'alu'),tor(.44,.025,0,2.52,eZ[i],'steel',[H,0,0]),cyl(.08,.08,.7,0,2.1,eZ[i],'steel',[H,0,0])],[0,1.0,0],{pv:[0,2.1,eZ[i]]});
const rod=i=>P('rod'+(i+1),'Connecting rod '+(i+1),['An I-beam steel link.','Converts piston linear motion into crank rotation.','Carries compressive and tensile loads each stroke.','Forged steel or titanium.','Connects pin to crank journal.','Rod failure destroys the engine.','Peak loads exceed several tonnes.'],[box(.14,1.6,.1,0,1.3,eZ[i],'steel'),cyl(.2,.2,.18,0,.5,eZ[i],'steel',[H,0,0]),cyl(.12,.12,.16,0,2.1,eZ[i],'steel',[H,0,0])],[0,-1.0,0],{pv:[0,.5,eZ[i]]});
dev({id:'engine',name:'Inline-4 Engine',cat:'auto',diff:4,feat:1,fid:'simplified',
intro:'A four-cylinder internal combustion engine burns fuel inside cylinders to push pistons, which turn a crankshaft.',
purpose:'Convert chemical energy in fuel into rotational mechanical power.',
how:'Each cylinder repeats a four-stroke cycle — intake, compression, power, exhaust — over two crank revolutions. Valves open and close via camshafts; a firing order of 1-3-4-2 balances the engine.',
specs:[['Configuration','Inline-4, DOHC'],['Displacement','1.5–2.5 L'],['Compression ratio','10:1 – 13:1'],['Peak power','100–250 kW'],['Redline','6,500–7,500 RPM']],
apps:['Passenger cars','Generators and pumps','Small aircraft','Motorcycles'],
make:()=>[
P('block','Engine block (cut-away)',['The cast structure containing the cylinder bores and crankcase.','Holds pistons and crankshaft and carries coolant and oil passages.','Cylinder walls guide pistons; water jackets remove heat.','Cast iron or aluminium.','Supports the head, crank bearings, and accessories.','Cracked block is fatal.','Aluminium blocks use iron sleeves.'],
 [box(1.4,2.2,5.1,0,1.55,0,'shell'),box(1.6,.9,5.3,0,-.25,0,'shell')],[0,0,0]),
P('head','Cylinder head',['The cap above the cylinders.','Contains valves, ports and spark plugs.','Intake and exhaust ports direct gas flow.','Cast aluminium.','Seals via head gasket; houses cam and valves.','Blown gasket causes overheating.','Combustion chamber shape drives efficiency.'],
 [box(1.5,.7,5.3,0,3.25,0,'alu')],[0,3.4,0]),
P('cam','Camshaft',['A shaft with egg-shaped lobes.','Opens valves at precise times.','Lobes push followers; spring return closes the valves; driven at half crank speed.','Forged steel.','Driven by a chain or belt from the crank.','Valves stay closed; no run.','Variable cam timing adjusts phase.'],
 [cyl(.1,.1,5,0,3.75,0,'steel',[H,0,0]),...eZ.map(z=>box(.4,.14,.2,0,3.75,z,'steel'))],[0,5.2,0],{pv:[0,3.75,0]}),
P('valves','Valves & springs',['Eight poppet valves.','Admit air-fuel mixture and release exhaust.','A cam lobe pushes the valve open; a spring closes it.','Steel, sodium-filled stems for exhaust.','Seat in the head.','Leaking valves lose compression.','Exhaust valves run red-hot.'],
 [...eZ.flatMap(z=>[cyl(.03,.14,.7,-.25,3.05,z,'steel'),cyl(.03,.14,.7,.25,3.05,z,'steel')])],[0,2.2,0]),
pist(0),pist(1),pist(2),pist(3),rod(0),rod(1),rod(2),rod(3),
P('crank','Crankshaft',['A forged shaft with offset journals.','Converts reciprocating motion to rotation.','Throws offset by the stroke; counterweights balance.','Forged steel.','Rods bolt to pins; main bearings carry it.','Fracture destroys the engine.','Crank throw sets the stroke.'],
 [cyl(.25,.25,5.4,0,0,0,'steel',[H,0,0]),...eZ.flatMap((z,i)=>[cyl(.2,.2,.45,0,i==1||i==2?-.5:.5,z,'steel',[H,0,0]),box(.4,.9,.1,0,i==1||i==2?-.25:.25,z-.25,'steel'),box(.4,.9,.1,0,i==1||i==2?-.25:.25,z+.25,'steel')])],[0,-2.4,0]),
P('fly','Flywheel',['A heavy disc at the crank end.','Smooths torque pulses and carries the clutch.','Stores kinetic energy between power strokes.','Cast iron or steel.','Bolts to the crank.','Rough running.','Ring gear meshes with the starter.'],
 [cyl(.9,.9,.25,0,0,3.0,'steel',[H,0,0])],[0,0,2.6])],
sim:{desc:'Four-stroke cycle shown on all cylinders in firing order 1-3-4-2, with valve lift and combustion.',
steps:['Intake: piston descends, intake valve opens.','Compression: valves closed, piston rises.','Power: spark ignites the mixture, pressure drives the piston down.','Exhaust: exhaust valve opens; piston pushes gas out.'],
fx:F=>({fire:eZ.map(z=>{const m=F.glowSphere(.4,0xff7a1a);m.position.set(0,2.8,z);return m})}),
tick:(s,P,X,F)=>{const a=(s.t*3)%(4*PI),th=a%TAU;const names=['Intake','Compression','Power','Exhaust'];
 for(let i=0;i<4;i++){const t2=th+ePh[i];const y=eY(t2);P['pis'+(i+1)].a.position.y=y-2.1;const px=eR*sin(t2),py=eR*cos(t2);const ra=P['rod'+(i+1)].a;ra.position.set(px,py-.5,0);ra.rotation.z=Math.asin(px/eL);
  const ph=(((a*57.2958-eOff[i])%720)+720)%720;const f=X.fire[i];const pw=ph>=360&&ph<540;f.visible=pw&&ph<470;f.scale.setScalar(pw?1-(ph-360)/130*.6:.1);f.position.y=y+.9;
  const iv=ph<180?sin(ph/180*PI)*.25:0,ev=ph>=540?sin((ph-540)/180*PI)*.25:0;P.valves.vis.children[i*2].position.y=-iv;P.valves.vis.children[i*2+1].position.y=-ev;}
 P.crank.a.rotation.z=-th;P.fly.a.rotation.z=-th;P.cam.a.rotation.z=-a/2;
 const ph1=a*57.2958;return `Cyl 1: ${names[Math.floor(ph1/180)%4]} · ${Math.round(th*57.3)}° crank · 1-3-4-2`}}});
