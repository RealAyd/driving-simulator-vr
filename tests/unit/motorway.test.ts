import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {motorwayOf,barrierBlocks} from '../../src/motorway/layout';
import {MotorwayTraffic} from '../../src/motorway/traffic';
import {MotorwayAssist} from '../../src/motorway/steering';
import {signalPlaces,startOf} from '../../src/motorway/coach';
import {EventLog} from '../../src/app/eventLog';
import {SteerRamp} from '../../src/input/steerRamp';
import {VehicleController} from '../../src/vehicle/vehicleController';
import {buildCentre} from '../../src/generator/buildCentre.js';
import {sweepFor} from '../../src/cockpit/lookAround';
import {LEARNER_CAR,MOTORWAY_CAR,stepVehicle,stoppingDistance,type VehicleState} from '../../src/vehicle/kinematics';
import {placeLabel} from '../../src/world/placeLabel';
import {surfaceAt} from '../../src/world/roadGeometry';
import goodmayes from '../../content/locations/goodmayes.json';
import {motorwayPlace} from './motorwayDrive';

// The motorway itself: its lines and lanes as the map has them, who drives on it, and nothing of it anywhere else.
const place=await motorwayPlace(),road=motorwayOf(place)!;
const DT=1/60;

describe('the M5 from junction 27 to 28',()=>{
  it('has the lanes, the length and the slip roads the map gives, long enough for the car to reach the traffic\'s speed',()=>{
    expect(road.lanes).toBe(3);expect(road.place.speedLimitMph).toBe(70);
    // (About 190 m from a stand to 60 mph, 300 to 70: MOTORWAY_CAR, below.)
    expect(road.on.find(...xz(road.join.nose,road.beside),undefined,30)!.s).toBeGreaterThan(420);
    expect(road.join.end-road.join.nose).toBeGreaterThanOrEqual(150);
    expect(road.leave.taper-road.join.taper).toBeGreaterThan(5000);
    expect(place.sources[0]!.licence).toContain('OpenStreetMap');
  });
  it('has the markers at 300, 200 and 100 yards before the slip road off, and the signs a mile and half a mile before',()=>{
    const before=(k:string)=>road.leave.taper-road.signs.find(s=>s.kind===k)!.s;
    for(const n of [300,200,100])expect(before(`count-${n}`)).toBeCloseTo(n*.9144,1);
    expect(before('ahead-mile')).toBeCloseTo(1609.34,1);expect(before('ahead-half')).toBeCloseTo(804.67,1);
    for(const s of road.signs)expect(road.under(...xz(s.s,s.lat)),s.kind).toBeNull();
  });
  it('bends gently enough to be driven at the limit, and every metre of each way is road',()=>{
    for(const line of [road.driven,road.other])for(let s=30;s<line.length-30;s+=10){
      const a=line.point(s-15),b=line.point(s+15),turn=Math.abs(Math.atan2(Math.sin(b.heading-a.heading),Math.cos(b.heading-a.heading)));
      expect(30/Math.max(turn,1e-6),`at ${s}`).toBeGreaterThan(400);
    }
    // (Nor a corner where a slip road comes beside the motorway: the assisted steering brakes for one, and the car joined at 33 mph.)
    for(const line of [road.on,road.off])for(let s=line===road.on?160:5;s<line.length-(line===road.on?8:60);s+=3){
      const a=line.point(s-3),b=line.point(s+3);expect(Math.abs(Math.atan2(Math.sin(b.heading-a.heading),Math.cos(b.heading-a.heading))),`${line===road.on?'on':'off'} ${s}`).toBeLessThan(.06);
    }
    for(const line of [road.on,road.off])for(let s=1;s<line.length-1;s+=2){const p=line.point(s);expect(surfaceAt(place,p.x,p.z)?.kind,`${line===road.on?'on':'off'} ${s}`).toBe('carriageway')}
  });
  it('has nobody on foot, nothing parked, no crossing and no lights on it',()=>{
    expect([place.crossings,place.signals,place.junctions,place.furniture].map(l=>l.length)).toEqual([0,0,0,0]);
    expect(place.streetParking).toBe(0);
    for(const b of place.buildings)for(const p of b.footprint)expect(road.under(p.x,p.z)).toBeNull();
    for(const w of place.woods)expect(road.under(w.x,w.z)).toBeNull();
    for(const b of barrierBlocks(road)){const q=road.driven.find(b.position.x,b.position.z);if(q)expect(q.lat).toBeGreaterThan(road.right+.9)}
  });
  it('says which road it is and its limit',()=>{const p=road.driven.point(3000,road.middles[0]!);expect(placeLabel(place,p.x,p.z)).toMatchObject({road:'M5',speedLimitMph:70})});
});
const xz=(s:number,lat:number):[number,number]=>{const p=road.driven.point(s,lat);return [p.x,p.z]};
const learnerAt=(s:number,lat:number,speed:number,indicator:'off'|'left'|'right'='off')=>{const p=road.driven.point(s,lat);return {pose:{position:{x:p.x,y:0,z:p.z},heading:p.heading},speed,indicator}};

describe('who else drives on it',()=>{
  /** Two minutes with the learner going along at `speed` in the left lane. */
  const along=(seed:number,count:number,see:(t:MotorwayTraffic,s:number,time:number)=>void,signals?:{from:number;to:number;limit:number;closed:number[]})=>{
    let s=1500;const t=new MotorwayTraffic(road,{count,seed,learner:()=>learnerAt(s,road.middles[0]!,26),signals:()=>signals??null});
    for(let k=0;k<60*120;k++){s+=26*DT;t.fixedUpdate(DT);if(k%15===0)see(t,s,k*DT)}
    return t;
  };
  it('keeps to the lanes, lorries out of the right-hand one and under 60, no cyclists; and most are in the left or middle lane',()=>{
    for(const seed of [1,2,3]){
      const lanes=[0,0,0];
      along(seed,24,t=>{for(const c of t.cars){
        if(!c.visible)continue;
        expect(['car','van','lorry']).toContain(c.kind);expect(c.speed*2.237).toBeLessThan(c.kind==='lorry'?60:72);
        const at=t.placeOf(c.id);if(!at)continue;
        lanes[at.lane]!++;if(c.kind==='lorry')expect(at.lane).toBeLessThan(2);
      }});
      expect(lanes[0]!).toBeGreaterThan(lanes[2]!);expect(lanes[1]!).toBeGreaterThan(0);
    }
  },60_000);
  it('keeps to the limit on the signs and leaves a closed lane',()=>{
    const [from,to]=signalPlaces(road);let inZone=0;
    along(4,24,(t,_,time)=>{if(time>40)for(const c of t.cars){const at=t.placeOf(c.id);if(at&&at.s>from+150&&at.s<to){inZone++;expect(at.lane,c.id).toBeLessThan(2);expect(at.v*2.237).toBeLessThan(54)}}},{from,to,limit:50/2.237,closed:[2]});
    expect(inZone).toBeGreaterThan(0);
  },60_000);
  it('counts somebody made to brake hard, and not somebody left a gap',()=>{
    for(const [gap,speed,made] of [[12,18,true],[70,26,false]] as const){
      let learner=learnerAt(300,-60,0);const t=new MotorwayTraffic(road,{count:16,seed:5,learner:()=>learner});
      for(let k=0;k<120;k++)t.fixedUpdate(DT);
      const who=t.cars.map(c=>t.placeOf(c.id)&&{c,at:t.placeOf(c.id)!}).find(x=>x&&x.at.lane===0&&x.at.s>100&&x.at.s<1400&&!t.beside(x.at.s+c2(x.c)+gap+2,0).ahead?.gap.toString().startsWith('-'))!;
      let s=who.at.s+who.c.halfLength+gap+2.1;t.forced.clear();
      for(let k=0;k<60*5;k++){learner=learnerAt(s,road.middles[0]!,speed);s+=speed*DT;t.fixedUpdate(DT)}
      expect(t.forced.has(who.c.id),`${gap} m, ${speed} m/s`).toBe(made);
      // (And they do brake: nobody goes through the learner.)
      const at=t.placeOf(who.c.id)!;if(at.lane===0)expect(s-at.s).toBeGreaterThan(who.c.halfLength+2.1);
    }
  });
});

describe('assisted steering',()=>{
  const at=(s:number,lat:number)=>learnerAt(s,lat,26).pose;
  it('goes over one lane for each press, held or not, and only where there is a lane',()=>{
    const a=new MotorwayAssist(road,LEARNER_CAR,at(3000,road.middles[0]!));
    expect(a.lane).toBe(0);
    expect(a.press(.5,at(3000,road.middles[0]!),26)).toBe(true);expect(a.press(.5,at(3010,road.middles[0]!),26)).toBe(false);expect(a.lane).toBe(1);
    a.press(0,at(3020,0),26);expect(a.press(1,at(3100,road.middles[1]!),26)).toBe(true);a.press(0,at(3100,0),26);expect(a.press(1,at(3200,road.middles[2]!),26)).toBe(false);expect(a.lane).toBe(2);
    // No way left from the left lane but at the exit: the hard shoulder is no lane.
    const b=new MotorwayAssist(road,LEARNER_CAR,at(3000,road.middles[0]!));expect(b.press(-.5,at(3000,road.middles[0]!),26)).toBe(false);
    b.press(0,at(3000,0),26);expect(b.press(-.5,at(road.leave.lane+10,road.middles[0]!),26)).toBe(true);expect(b.lane).toBe(-1);
  });
  it('does not go over the solid lines before the joining lane',()=>{
    const start=startOf(road,'join').pose,a=new MotorwayAssist(road,LEARNER_CAR,start),p=road.on.point(300);
    expect(a.press(.5,{position:{x:p.x,y:0,z:p.z},heading:p.heading},20)).toBe(false);a.press(0,start,20);
    expect(a.press(.5,at(road.join.nose+20,road.beside),26)).toBe(true);expect(a.lane).toBe(0);
  });
});

describe('the car in the motorway lessons',()=>{
  const from=(speed:number):VehicleState=>({position:{x:0,y:0,z:0},heading:0,speed,steerAngle:0});
  /** With the accelerator held: when and how far on it gets to `mph`. */
  const reaches=(mph:number,params=MOTORWAY_CAR)=>{let c=from(0),t=0;while(c.speed*2.237<mph&&t<120){c=stepVehicle(c,{throttle:1,brake:0,steer:0},params,DT);t+=DT}return {t,on:-c.position.z,mph:c.speed*2.237}};
  it('pulls like a small car: 60 in 11 to 13 s, 70 on the slip road, and well past it if the accelerator is held',()=>{
    expect(reaches(60).t).toBeGreaterThan(11);expect(reaches(60).t).toBeLessThan(13);
    expect(reaches(70).on).toBeLessThan(road.on.find(...xz(road.join.nose,road.beside),undefined,30)!.s);
    expect(reaches(200).mph).toBeGreaterThan(95);expect(reaches(200).mph).toBeLessThan(100);
  });
  it('stops from 70 in about the Highway Code\'s 96 m, thinking and braking',()=>{const v=70/2.237,all=v*.67+stoppingDistance(MOTORWAY_CAR,v);expect(all).toBeGreaterThan(93);expect(all).toBeLessThan(99)});
  it('steers calmly at speed: a tap of a button or a key is a nudge, and steering held is a change of lane, not a swerve',()=>{
    for(const mph of [70,90]){
      const press=(seconds:number)=>{let c=from(mph/2.237);const ramp=new SteerRamp();for(let t=0;t<2;t+=DT)c=stepVehicle(c,{throttle:0,brake:0,steer:ramp.update(t<seconds?1:0,DT)},MOTORWAY_CAR,DT);return Math.abs(c.position.x)};
      expect(press(.2),`${mph} mph, a tap`).toBeLessThan(1);expect(press(2),`${mph} mph, held`).toBeLessThan(7);expect(press(2)).toBeGreaterThan(2);
    }
  });
  it('is the car of these lessons only: every other drive has the one it had, which tops out at 70',()=>{
    expect(LEARNER_CAR).toEqual({wheelbase:2.6,maxSpeed:31.3,maxReverseSpeed:2.7,acceleration:2.6,reverseAcceleration:1.1,brakeDeceleration:7.5,rollingDeceleration:.35,maxSteerAngle:.55,steerRate:1.1,maxLateralAccel:4.5});
    const other=new VehicleController(learnerAt(3000,0,0).pose,{read:()=>({throttle:0,brake:0,steer:0})},{surfaceHeightAt:()=>0,groundHeight:0},{firstCollision:()=>null},new EventLog(()=>0));
    expect(other.params).toBe(LEARNER_CAR);expect(reaches(200,LEARNER_CAR).mph).toBeLessThan(70.1);
  });
});

describe('everywhere else',()=>{
  it('the streets built from the map still leave a motorway out',()=>{
    const at=(id:number,x:number,z:number)=>`<node id="${id}" lat="${51-z/111320}" lon="${x/(111320*Math.cos(51*Math.PI/180))}"/>`,way=(id:number,nodes:number[],tags:Record<string,string>)=>`<way id="${id}">${nodes.map(n=>`<nd ref="${n}"/>`).join('')}${Object.entries(tags).map(([k,v])=>`<tag k="${k}" v="${v}"/>`).join('')}</way>`;
    const xml=`<osm>${at(1,-100,0)}${at(2,100,0)}${at(3,-100,40)}${at(4,100,40)}${at(5,0,60)}${way(1,[1,2],{highway:'residential',name:'A Street'})}${way(2,[3,4],{highway:'motorway',ref:'M5',oneway:'yes',lanes:'3'})}${way(3,[4,5],{highway:'motorway_link',oneway:'yes'})}</osm>`;
    const {location}=buildCentre({xml,id:'t',name:'T',lat:51,lon:0,half:200});
    expect(location.roads.map(r=>r.name)).toEqual(['A Street']);expect(location.motorway).toBeUndefined();
  });
  it('has no motorway: nothing is laid out, and the look round is as it was',()=>{
    expect(motorwayOf(parseLocation(goodmayes))).toBeNull();
    const m={speed:25,reversing:false,indicator:'right' as const,parked:false};
    expect(sweepFor(m)).toEqual(['interior','right-door']);expect(sweepFor({...m,lane:null})).toEqual(['interior','right-door']);
    // On one: over the shoulder too before going right, where whoever is there is in neither mirror.
    expect(sweepFor({...m,lane:'right'})).toEqual(['interior','right-door','right-shoulder']);expect(sweepFor({...m,indicator:'left',lane:'left'})).toEqual(['interior','left-door']);
  });
});
const c2=(c:{halfLength:number})=>c.halfLength;
