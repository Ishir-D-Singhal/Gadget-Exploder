/* ===== CROSS-LISTINGS =====
   A machine has one main room (cat) and is also shown in every other room it clearly belongs to (cats),
   so nobody has to guess which room to look in. */
const ALSO={
 smartphone:['computing'],        // a pocket computer
 drone:['aero','consumer'],       // flies; sold as a consumer camera drone
 robotarm:['mech'],               // joints, gearboxes and linkages
 engine:['mech'],                 // the classic slider-crank machine
 brake:['mech'],                  // friction and hydraulics
 bldc:['robotics','mech'],        // the motor inside drones, robots and tools
 gearbox:['auto','robotics'],     // in every car and robot joint
 hydraulic:['auto'],              // brakes, lifts and heavy vehicles
 keyswitch:['computing'],         // a computer keyboard part
 speaker:['consumer'],            // in phones, laptops and earbuds
 pacemaker:['elec'],              // a tiny battery-powered pulse generator
 mri:['adv','elec'],              // superconducting magnets and radio
 lidar:['robotics','auto'],       // robot and self-driving-car sensor
 satellite:['aero'],              // a spacecraft
 quantum:['computing'],           // a new kind of computer
 robovac:['consumer']             // sold as a home appliance
};
for(const[id,rooms]of Object.entries(ALSO)){const d=DEVICES.find(x=>x.id===id);if(d)d.cats=[...new Set([...(d.cats||[]),...rooms])].filter(c=>c!==d.cat&&CATS[c])}
