import {headingDelta,type Location,type Pose,type Road,type Vec2} from '../../src/contracts';
import {dividerOf,lanesOn,leftLane} from '../../src/world/roadLanes';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {DIFFICULTIES} from '../../src/app/difficulty';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {boxesOverlap,type Box} from '../../src/world/obstacles';
import {pointToBox} from '../../src/world/collisions';
import {insidePolygon,roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {junctionMouths,mouthLinePoint} from '../../src/world/junctionControls';
import {layoutRoundabouts,splitterOutline} from '../../src/world/roundaboutLayout';
import {roundaboutRings} from '../../src/world/roundabouts';
import type {FreeDrivePlace} from '../unit/freeDrivePlace';

/** One thing wrong at a place: which part of the check (start, stand, drive, traffic), what, where and how much. */
export interface Fault{part:'start'|'stand'|'drive'|'traffic';what:string;how:number;where:string}
const HALF_W=.9,HALF_L=2.15,ROOM=.3;
const fwd=(h:number)=>({x:Math.sin(h),z:-Math.cos(h)});
const box=(id:string,p:Pose,halfW:number,halfD:number):Box=>({id,cx:p.position.x,cz:p.position.z,heading:p.heading,halfW,halfD});
/** A point of the car: `a` metres ahead of its middle, `s` metres to its right. */
const at=(p:Pose,a:number,s:number):Vec2=>{const f=fwd(p.heading);return {x:p.position.x+f.x*a-f.z*s,z:p.position.z+f.z*a+f.x*s}};
const corners=(p:Pose,w:number,l:number)=>[[l,-w],[l,w],[-l,-w],[-l,w],[0,-w],[0,w]].map(([a,s])=>at(p,a!,s!));

/** Where the line between the two ways is: metres left of the road's middle, as it is driven. */
const middleOf=(on:{road:Road;dot:number})=>dividerOf(on.road)*(on.dot<0?-1:1);
/** The road the car is on: the nearest whose carriageway it is on, along its own heading. */
export function roadOf(place:Location,p:Pose):{road:Road;dot:number;right:number;along:number;distance:number}|null{
  let best:ReturnType<typeof roadOf>=null,score=Infinity;
  const f=fwd(p.heading);
  for(const road of roadsNear(place.roads,p.position.x,p.position.z)){
    const q=sampleRoad(road,p.position.x,p.position.z),dot=q.direction.x*f.x+q.direction.z*f.z;
    if(q.distance>roadHalfWidth(road))continue;
    const s=q.distance+6*(1-Math.abs(dot));
    if(s<score){score=s;best={road,dot,right:q.lateral*Math.sign(dot||1),along:q.along,distance:q.distance}}
  }
  return best;
}
const say=(place:Location,p:{x:number;z:number},extra='')=>{
  let near:{r:Road;d:number;a:number}|null=null;
  for(const r of place.roads){const q=sampleRoad(r,p.x,p.z);if(!near||q.distance<near.d)near={r,d:q.distance,a:q.along}}
  return `${p.x.toFixed(0)},${p.z.toFixed(0)} ${near!.r.name??near!.r.id}${extra?`, ${extra}`:''}`;
};

/** 1a: where the drive begins. */
export function auditStart(fd:FreeDrivePlace):Fault[]{
  const {place,start}=fd,out:Fault[]=[],p=start.position;
  const fault=(what:string,how:number,extra='')=>out.push({part:'start',what,how,where:say(place,p,extra)});
  const kinds=corners(start,HALF_W,HALF_L).map(c=>surfaceAt(place,c.x,c.z)?.kind??'none');
  if(surfaceAt(place,p.x,p.z)?.kind!=='carriageway')fault('not on the road',1,surfaceAt(place,p.x,p.z)?.kind??'none');
  else if(kinds.some(k=>k!=='carriageway'))fault('part of the car off the road',kinds.filter(k=>k!=='carriageway').length,kinds.join(' '));
  const on=roadOf(place,start);
  if(on){
    const half=roadHalfWidth(on.road);
    if(Math.abs(on.dot)<.9)fault('not along the road',Math.acos(Math.min(1,Math.abs(on.dot)))*57.3,'degrees');
    if(on.road.oneway&&on.dot<0)fault('the wrong way up a one-way road',1);
    // (Right of the middle, as the car faces: negative is its own left half.)
    const over=on.right+middleOf(on)+HALF_W;
    if(!on.road.oneway&&half>=2.6&&over>.1)fault('over the middle line',over,`half the road is ${half.toFixed(1)} m`);
    const lanes=on.road.lanes;
    const dir=on.dot<0?-1:1,off=on.right+leftLane(on.road,dir);if(lanes.count>1&&lanesOn(on.road,dir)>1&&off>.8)fault('not in the left-hand lane',off);
    const kerb=on.road.oneway?half-Math.abs(on.right)-HALF_W:half+on.right-HALF_W;
    if(kerb<ROOM&&half>=2.6)fault('near the kerb',kerb);
    const others=roadsNear(place.roads,p.x,p.z).filter(r=>r!==on.road&&r.level===on.road.level);
    const across=others.find(r=>{
      // (The same street's next piece, straight on, is no junction.)
      const q=sampleRoad(r,p.x,p.z),d=Math.abs(q.direction.x*fwd(start.heading).x+q.direction.z*fwd(start.heading).z);
      return d<.9&&corners(start,HALF_W,HALF_L).some(c=>sampleRoad(r,c.x,c.z).distance<roadHalfWidth(r));
    });
    if(across)fault('in a junction',1,`with ${across.name??across.id}`);
    for(const c of place.crossings)if(c.roadId===on.road.id&&Math.abs(c.along-on.along)<c.width/2+HALF_L+c.giveWayOffset)fault('on a crossing',Math.abs(c.along-on.along),c.kind);
  }
  for(const ring of roundaboutRings(place))if(on&&ring.roads.has(on.road))fault('on a roundabout',1);
  for(const j of place.junctions)if(Math.hypot(j.position.x-p.x,j.position.z-p.z)<j.radius+HALF_L)fault('on a mini-roundabout',Math.hypot(j.position.x-p.x,j.position.z-p.z));
  for(const s of layoutRoundabouts(place).splitters){const o=splitterOutline(s);if(corners(start,HALF_W,HALF_L).some(c=>insidePolygon(c,o)))fault('on a hatched island',1)}
  const touch=fd.obstacles.firstCollision(start,HALF_W,HALF_L),near=touch??fd.obstacles.firstCollision(start,HALF_W+ROOM,HALF_L+ROOM);
  if(near)fault(touch?'in something solid':'within 0.3 m of something solid',1,near);
  for(const q of fd.poles)if(pointToBox(q.x,q.z,start,HALF_W,HALF_L)<.1+ROOM)fault('at a traffic light pole',1);
  return out;
}

/** The everyday traffic of a free drive at the usual difficulty, as main.ts makes it. */
export function trafficOf(fd:FreeDrivePlace,learner:()=>{pose:Pose;speed:number},seed:number){
  const t=DIFFICULTIES.standard.traffic,signals=fd.signals();
  const traffic=fd.place.streetParking>0?new Traffic(fd.place,{count:t.cars+t.buses+t.cycles,buses:t.buses,cycles:t.cycles,busStops:fd.busStops,parked:fd.kerb,learner,
    signals:()=>signals?.stops??[],oncoming:false,careful:false,motorbikes:true,seed}):null;
  return {traffic,signals,step(dt:number){signals?.fixedUpdate(dt);traffic?.fixedUpdate(dt)}};
}

/** 1b and 1d: the learner stands at the start and the traffic goes by for `seconds`. */
export function auditTraffic(fd:FreeDrivePlace,seed:number,seconds:number):{faults:Fault[];cars:number;nearLearner:number}{
  const {place,start}=fd,out:Fault[]=[],learner={pose:start,speed:0},{traffic,step}=trafficOf(fd,()=>learner,seed);
  if(!traffic)return {faults:[],cars:0,nearLearner:0};
  const dt=1/30,every=3,me=box('learner',start,HALF_W,HALF_L);
  const last=new Map<string,{x:number;z:number;h:number}>(),still=new Map<string,number>(),off=new Map<string,number>(),inside=new Map<string,number>();
  const told=new Set<string>(),runs:{what:string;id:string;how:number;where:string}[]=[];
  let hit=0,seen=0,steps=0,near=0;
  const carriageway=(x:number,z:number)=>{const k=surfaceAt(place,x,z)?.kind;return k==='carriageway'};
  for(let k=0;k<seconds/dt;k++){
    step(dt);
    const t=k*dt,visible=traffic.cars.filter(c=>c.visible);
    for(const c of traffic.cars){
      if(!c.visible){for(const m of [last,still,off] as Map<string,unknown>[])m.delete(c.id);continue}
      const {position:{x,z},heading:h}=c.pose,was=last.get(c.id);
      if(was){
        const moved=Math.hypot(x-was.x,z-was.z);
        if(moved<20){
          if(moved>c.speed*dt+.5)runs.push({what:'a car jumps',id:c.id,how:moved,where:say(place,{x,z},`${c.kind}, ${moved.toFixed(1)} m at ${t.toFixed(0)} s`)});
          if(Math.abs(headingDelta(h,was.h))>.5)runs.push({what:'a car turns on the spot',id:c.id,how:Math.abs(headingDelta(h,was.h))*57.3,where:say(place,{x,z},`${c.kind}, ${(headingDelta(h,was.h)*57.3).toFixed(0)}° at ${t.toFixed(0)} s`)});
        }
      }
      last.set(c.id,{x,z,h});
      const s=c.speed<.2&&!c.parked?(still.get(c.id)??0)+dt:0;still.set(c.id,s);
      if(s>120&&s-dt<=120){const why=traffic.reasons().find(r=>r.id===c.id)?.why??'';
        const f=fwd(start.heading),a=(x-start.position.x)*f.x+(z-start.position.z)*f.z,b=Math.abs((x-start.position.x)*f.z-(z-start.position.z)*f.x);
        // (Behind the learner's own standing car: waiting for it, as anyone would.)
        runs.push({what:a<0&&a>-40&&b<4?'a car waits behind the learner over 2 minutes':'a car stands over 2 minutes',id:c.id,how:s,where:say(place,{x,z},`${c.kind}, ${why}, ${Math.hypot(x-start.position.x,z-start.position.z).toFixed(0)} m from the start, at ${t.toFixed(0)} s`)})}
    }
    if(k%every)continue;
    steps++;near+=visible.length;
    for(const [i,c] of visible.entries()){
      const own=box(c.id,c.pose,c.halfWidth,c.halfLength);
      if(t<=90&&boxesOverlap(own,me)&&!told.has(`hit ${c.id}`)){told.add(`hit ${c.id}`);hit++;out.push({part:'stand',what:'a road user drives into the standing car',how:t,where:say(place,c.pose.position,`${c.kind}, at ${t.toFixed(0)} s`)})}
      if(c.kind!=='cycle'&&!c.parked){
        seen++;const w=c.halfWidth-.45,p=c.pose.position;
        const over=[-.6,.6].some(a=>[-1,1].some(s=>{const q=at(c.pose,a*c.halfLength,s*w);return !carriageway(q.x,q.z)}));
        const o=over?(off.get(c.id)??0)+dt*every:0;off.set(c.id,o);
        if(o>1&&o-dt*every<=1)runs.push({what:'a car off the road over 1 s',id:c.id,how:o,where:say(place,p,`${c.kind} at ${t.toFixed(0)} s`)});
      }
      for(const d of visible.slice(i+1)){
        const key=[c.id,d.id].sort().join('+'),near2=Math.hypot(c.pose.position.x-d.pose.position.x,c.pose.position.z-d.pose.position.z)<c.halfLength+d.halfLength+2;
        // (A hand's breadth forgiven all round: only one truly inside the other.)
        const o=near2&&boxesOverlap(box(c.id,c.pose,c.halfWidth-.15,c.halfLength-.15),box(d.id,d.pose,d.halfWidth-.15,d.halfLength-.15))?(inside.get(key)??0)+dt*every:0;
        if(o)inside.set(key,o);else inside.delete(key);
        if(o>.5&&o-dt*every<=.5)runs.push({what:'two road users inside each other',id:key,how:o,where:say(place,c.pose.position,`${c.kind} and ${d.kind} at ${t.toFixed(0)} s`)});
      }
    }
  }
  for(const what of new Set(runs.map(r=>r.what))){const all=runs.filter(r=>r.what===what);out.push({part:'traffic',what,how:all.length,where:all.slice(0,3).map(r=>r.where).join(' | ')})}
  return {faults:out,cars:seen,nearLearner:near/Math.max(1,steps)};
}

/** Where a side road is drawn to stop a little short of the road it comes out on, so that no give way line is painted there. */
export function unlined(place:Location):Array<{id:string;at:Vec2;main:Road}>{
  const lined=new Set(junctionMouths(place).map(m=>`${m.road.id} ${m.atEnd}`)),out:Array<{id:string;at:Vec2;main:Road}>=[];
  for(const road of place.roads)for(const atEnd of road.oneway?[true]:[true,false]){
    const line=road.centreline,at=atEnd?line.at(-1)!:line[0]!,from=atEnd?line.at(-2)!:line[1]!,long=Math.hypot(at.x-from.x,at.z-from.z);
    if(lined.has(`${road.id} ${atEnd}`)||road.id.startsWith('service-'))continue;
    if(place.signals.some(g=>g.stops.some(q=>q.roadId===road.id&&q.dir>0===atEnd)))continue;
    if(place.roads.some(r=>r!==road&&[r.centreline[0]!,r.centreline.at(-1)!].some(p=>Math.hypot(p.x-at.x,p.z-at.z)<1)))continue;
    const main=place.roads.find(r=>{
      if(r===road||r.level!==road.level)return false;
      const q=sampleRoad(r,at.x,at.z),side=(at.x-from.x)*q.direction.z-(at.z-from.z)*q.direction.x;
      return q.distance>roadHalfWidth(r)+1.5&&q.distance<7&&Math.abs(Math.abs(q.lateral)-q.distance)<.1&&Math.abs(side)/long>.5&&side*q.lateral>0;
    });
    if(main)out.push({id:`unlined-${road.id}-${atEnd}`,at,main});
  }
  return out;
}

const GAP=2.2,SOFT=2.2;
/** One closer than a metre is not kept up with, but left to go first: side by side into a narrower road, it rolled on into it. Worcester, Woodgreen Drive. */
const TOO_NEAR=1-GAP;
/** The room a careful driver leaves a cyclist it goes by at up to 30 mph (metres; the Highway Code, rule 163). */
const BY_CYCLE=1.5;
/** 1c: the drive itself: assisted steering, no signal, and a driver who obeys lights, lines and the cars ahead. */
export function auditDrive(fd:FreeDrivePlace,seed:number,seconds=90,watch?:(s:{t:number;car:VehicleState;held:string;assist:FreeDriveAssist})=>void):{faults:Fault[];metres:number}{
  const {place,start,net}=fd,out:Fault[]=[],dt=1/60;
  let car:VehicleState={position:{...start.position},heading:start.heading,speed:0,steerAngle:0};
  const me={get pose():Pose{return {position:car.position,heading:car.heading}},get speed(){return car.speed}};
  const {traffic,signals,step}=trafficOf(fd,()=>me,seed),assist=new FreeDriveAssist(net,[...fd.kerb,...fd.furniture],LEARNER_CAR);
  // (And where a side road comes out with no line painted, its end drawn short of the other (unlined): a driver looks there too.)
  type Mouth={id:string;at:Vec2;reached:(p:Vec2,h:number)=>boolean};
  const mouths:Mouth[]=[...junctionMouths(place).filter(m=>!m.edge||m.edge.length).map(m=>{const g=mouthLinePoint(m,0,m.road.oneway?0:roadHalfWidth(m.road)/2);
      return {id:m.id,at:g,reached:(p:Vec2,h:number)=>Math.hypot(g.x-p.x,g.z-p.z)<=1.6&&g.dir.x*Math.sin(h)-g.dir.z*Math.cos(h)>=.6}}),
    ...unlined(place).map(({id,at,main})=>{const into=(p:Vec2)=>sampleRoad(main,p.x,p.z).distance<roadHalfWidth(main)+.6;
      // (By where its way comes on to the other: it may cut the corner, past the road's own end.)
      return {id,at,reached:(p:Vec2)=>Math.hypot(at.x-p.x,at.z-p.z)<9&&into(p)&&!into(car.position)}})],rings=roundaboutRings(place),minis=place.junctions;
  let metres=0,kerbFor=0,midFor=0,offFor=0,stood=0,held='',lastHit='',waited=0,ended=false,longest={s:0,by:'',where:''};
  const passed=new Set<string>();
  const fault=(what:string,how:number,t:number,extra='')=>out.push({part:'drive',what,how,where:say(place,car.position,`${(car.speed*2.237).toFixed(0)} mph at ${t.toFixed(0)} s${extra?`, ${extra}`:''}`)});
  for(let t=0;t<seconds;t+=dt){
    step(dt);
    assist.update(me.pose,'off',car.speed);
    const a=assist.assist,s0=a.progress(car.position.x,car.position.z),cars=(traffic?.cars??[]).filter(c=>c.visible&&Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<60);
    // The speed to hold: the least of what each thing ahead allows.
    let limit=Math.min(11.2,(roadOf(place,me.pose)?.road.speedLimitMph??30)/2.237),by='';
    const stopIn=(room:number,why:string,v=0)=>{const allowed=Math.sqrt(Math.max(0,v*v+2*SOFT*Math.max(0,room)));const l=room<.3&&v<.3||room<TOO_NEAR?0:allowed;if(l<limit){limit=l;by=why}};
    // (Come round to the same line again: given way at again.)
    for(const m of mouths)if(passed.has(m.id))if(Math.hypot(m.at.x-car.position.x,m.at.z-car.position.z)>30)passed.delete(m.id);
    const reach=Math.max(16,car.speed*car.speed/(2*SOFT)+14);
    for(let d=HALF_L;d<reach;d+=1){
      const p=a.pointAt(s0+d),q=a.pointAt(s0+d+.5),h=Math.atan2(q.x-p.x,-(q.z-p.z)),here:Pose={position:{x:p.x,y:0,z:p.z},heading:h};
      for(const c of cars){
        const along=Math.cos(headingDelta(c.pose.heading,h));
        // (A cyclist riding on ahead is gone by with room to spare, or followed: Stranraer, Cairnryan Road, where the road bends in to a narrower one.)
        if(!boxesOverlap(box('way',here,HALF_W+(c.kind==='cycle'&&along>.7&&c.speed>1?BY_CYCLE:.25),.5),box(c.id,c.pose,c.halfWidth,c.halfLength)))continue;
        stopIn(d-HALF_L-GAP,`${c.kind} ahead`,along>.7?c.speed:0);
      }
      for(const l of signals?.stops??[])if(l.state!=='green'&&Math.hypot(l.lane.x-p.x,l.lane.z-p.z)<Math.max(2.5,roadHalfWidth(l.road))&&Math.cos(headingDelta(l.heading,h))>.8){
        const on=(p.x-l.lane.x)*Math.sin(l.heading)-(p.z-l.lane.z)*Math.cos(l.heading);
        if(Math.abs(on)<=.75&&!(l.state==='amber'&&car.speed*car.speed/(2*3.5)>d-HALF_L))stopIn(d-HALF_L-.6,`${l.state} light`);
      }
      for(const m of mouths){
        if(!m.reached(p,h))continue;
        if(passed.has(m.id))continue;
        // Anyone on the way across within the next 4 s, or standing in it.
        // (Looked for every half second of that: 8 m on from one second to the next, one coming fell between. Omagh, Mullaghmenagh Park Road.)
        const way=Array.from({length:10},(_,k)=>a.pointAt(s0+d+2+k*1.5));
        const coming=cars.some(c=>{const f=fwd(c.pose.heading);if(Math.cos(headingDelta(c.pose.heading,h))>.8)return false;
          return [0,.5,1,1.5,2,2.5,3,3.5,4].some(k=>way.some(w=>Math.hypot(c.pose.position.x+f.x*c.speed*k-w.x,c.pose.position.z+f.z*c.speed*k-w.z)<3))});
        // (Tired of waiting it goes, but never out beside or into one that is there: nobody does. Warwick, Birmingham Road, beside a bus.)
        const inWay=()=>way.some((w,k)=>{const v=way[k+1]??w,u=way[k+1]?w:way[k-1]!,here:Pose={position:{x:w.x,y:0,z:w.z},heading:Math.atan2(v.x-u.x,-(v.z-u.z))};return cars.some(c=>boxesOverlap(box('out',here,HALF_W+.6,HALF_L),box(c.id,c.pose,c.halfWidth,c.halfLength)))});
        if(d-HALF_L<1.5&&car.speed<1.5&&(!coming||waited>25&&!inWay())){passed.add(m.id);continue}
        stopIn(d-HALF_L-.4,'the line');
      }
    }
    const keep=Math.max(a.brakeFor(me.pose,car.speed),assist.brakeForEnd(me.pose,car.speed),assist.brakeForTurn(me.pose,car.speed));
    const end=assist.roomToEnd(me.pose);
    const over=car.speed-limit,brake=Math.max(keep,limit===0?1:over>.2?Math.min(1,over*.4):0);
    car=stepVehicle(car,{throttle:brake>0||car.speed>limit-.3?0:Math.min(1,(limit-car.speed)*.5),brake,steer:a.steer(car,car.speed)},LEARNER_CAR,dt);
    metres+=car.speed*dt;
    // (The way out of the area, and one that waits there while it is seen: a learner turns round, this driver's drive is over.)
    const atEdge=parkedAhead&&end<EDGE_ROOM&&/ahead$/.test(by);
    if(atEdge)by='';
    watch?.({t,car,held:by,assist});
    if(car.speed<.1){stood+=dt;held=end<1.5||atEdge?'the end of the road':by||'nothing seen'}else stood=0;
    waited=car.speed<1.5?waited+dt:0;
    if(stood>longest.s)longest={s:stood,by:held,where:say(place,car.position)};
    if(stood>1&&(end<1.5||atEdge)){ended=true;fault('the way stops at the end of a road',t,t,`${metres.toFixed(0)} m driven`);break}
    const hit=fd.obstacles.firstCollision(me.pose,HALF_W,HALF_L);
    if(hit&&hit!==lastHit)fault('hits something fixed',1,t,hit);
    lastHit=hit??'';
    for(const c of cars)if(boxesOverlap(box(c.id,c.pose,c.halfWidth,c.halfLength),box('me',me.pose,HALF_W,HALF_L))&&!passed.has(`car ${c.id}`)){passed.add(`car ${c.id}`);fault(car.speed<.3?'driven into by a road user':'touches a road user',1,t,`${c.kind}, held by ${by||'nothing'}`)}
    const surface=surfaceAt(place,car.position.x,car.position.z)?.kind??'none';
    offFor=surface==='none'?offFor+dt:0;
    if(offFor>.3){fault('leaves the road',1,t);break}
    const wheels=[[1.3,-.75],[1.3,.75],[-1.3,-.75],[-1.3,.75]].map(([x,y])=>at(me.pose,x!,y!));
    kerbFor=car.speed>.2&&wheels.some(w=>surfaceAt(place,w.x,w.z)?.kind!=='carriageway')?kerbFor+dt:0;
    if(kerbFor>.2&&kerbFor-dt<=.2)fault('a wheel over the kerb',1,t);
    const on=roadOf(place,me.pose),half=on?roadHalfWidth(on.road):0;
    const bare=!!on&&!on.road.oneway&&half>=2.6&&Math.abs(on.dot)>.95&&on.right+middleOf(on)+HALF_W>.35
      // (Not by a parked car or another road user on its left, nor at a junction, a roundabout or a piece's end.)
      &&!fd.kerb.some(k=>Math.hypot(k.x-car.position.x,k.z-car.position.z)<50)&&!cars.some(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<18)
      &&!fd.furniture.some(k=>Math.hypot(k.x-car.position.x,k.z-car.position.z)<18)&&!place.blocks.some(b=>Math.hypot(b.position.x-car.position.x,b.position.z-car.position.z)<18)
      &&!minis.some(j=>Math.hypot(j.position.x-car.position.x,j.position.z-car.position.z)<j.radius+14)&&!rings.some(r=>Math.hypot(r.position.x-car.position.x,r.position.z-car.position.z)<r.reach+16)
      &&!roadsNear(place.roads,car.position.x,car.position.z).some(r=>r!==on.road&&sampleRoad(r,car.position.x,car.position.z).distance<roadHalfWidth(r)+8);
    midFor=bare&&car.speed>.5?midFor+dt:0;
    if(midFor>.7&&midFor-dt<=.7)fault('over the middle line',on!.right+middleOf(on!)+HALF_W,t,`half the road is ${half.toFixed(1)} m`);
  }
  if(longest.s>45&&!longest.by.includes('end of the road'))out.push({part:'drive',what:'held up over 45 s',how:longest.s,where:`${longest.where}, ${longest.by}`});
  if(metres<150&&!ended)out.push({part:'drive',what:'gets less than 150 m',how:metres,where:`${longest.where}, stood ${longest.s.toFixed(0)} s, ${longest.by}`});
  return {faults:out,metres};
}
export type {TrafficCar};
