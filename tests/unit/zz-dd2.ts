/** The decision route driven headless as the app drives it (tests/unit/decisionDrive.test.ts). */
import {useVehicleSet} from '../../src/assets/carSpecs';
import {parseLocation,type PassingVehicleActorDef} from '../../src/contracts';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {drivingView,prepareRoundabouts} from '../../src/world/roundabouts';
import {roundMinis} from '../../src/world/miniRoundabout';
import {centralReservations} from '../../src/world/dualCarriageway';
import {kerbClear} from '../../src/decision/kerbClear';
import {settleSpawn} from '../../src/world/settleSpawn';
import {surfaceAt} from '../../src/world/roadGeometry';
import {startRoads,decisionPath,junctionDiscs,ringWays,routeBlocks,routeParking,streetFurniture} from '../../src/decision/plan';
import {layoutSignage} from '../../src/world/signage';
import {StaticObstacles} from '../../src/world/obstacles';
import {DecisionRunner,type DecisionRunResult,type PausedAt} from '../../src/decision/runner';
import {BRENTWOOD_ROUTE_1} from '../../src/decision/routes/brentwoodRoute1';
import type {DecisionRoute} from '../../src/decision/route';
import {actorDefs} from '../../src/decision/actors';
import {Traffic} from '../../src/actors/traffic';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {layoutStreetscape} from '../../src/world/streetscape';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';

const node=(m:string)=>import(/* @vite-ignore */ m);
const DT=1/60;

/** A route's scene as the app has it: its roads (roundabouts prepared), the cars parked at its kerbs and those the
 * route parks. */
export async function loadScene(route:DecisionRoute=BRENTWOOD_ROUTE_1,clear=true){
  // (The app's own cars (main.ts): how long each is decides where the parked ones stand.)
  useVehicleSet('traffic');
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${route.scene}.json.gz`)).toString()).location);
  place.blocks.push(...routeBlocks(route));
  prepareRoundabouts(place);centralReservations(place);
  if(clear)place.kerbClear=kerbClear(route.scene);
  // (The start settled first, as the app does: which cars keep clear of it decides where all the others stand.)
  settleSpawn(place);
  // (As the app has them: parked cars, and the fixed things the car must not touch.)
  const layout=layoutStreetscape(place)??layoutTownscape(place);
  const colliders=[...place.blocks,...(layout?.colliders??[]),...layoutSignage(place,layout).colliders];
  const furniture=streetFurniture(colliders);
  return {place,kerb:kerbFootprints(layout),furniture,keepClear:[...kerbFootprints(layout),...furniture],obstacles:new StaticObstacles(colliders)};
}
type Box={x:number;z:number;heading:number;halfWidth:number;halfLength:number};
/** Gap between two cars' boxes (metres; about, from their corners and middles), 0 when they touch. */
function gapBetween(a:Box,b:Box):number{
  const pts=(c:Box)=>{const fx=Math.sin(c.heading),fz=-Math.cos(c.heading),rx=-fz,rz=fx;
    return [-1,0,1].flatMap(i=>[-1,1].map(j=>({x:c.x+fx*i*c.halfLength+rx*j*c.halfWidth,z:c.z+fz*i*c.halfLength+rz*j*c.halfWidth})))};
  const inside=(p:{x:number;z:number},c:Box)=>{const dx=p.x-c.x,dz=p.z-c.z,fx=Math.sin(c.heading),fz=-Math.cos(c.heading);
    return Math.max(0,Math.abs(dx*fx+dz*fz)-c.halfLength,Math.abs(dx*fz-dz*fx)-c.halfWidth)};
  return Math.min(...pts(a).map(p=>inside(p,b)),...pts(b).map(p=>inside(p,a)));
}

/**
 * Drives the pilot route headless as the app does: the runner's pedals and steering, the scripted road users, the
 * answers given; with the scene's parked cars, its traffic lights and background traffic (`traffic` road users, two
 * of them buses and two cyclists, as the app has, kept off the junctions in hand).
 */
/** `skip`: Skip ahead pressed whenever it is offered (as the app does it: the car put there at a standstill, traffic brought in again). */
export async function drive(answers:Record<string,string[]>,only:number|null=null,traffic=0,seed?:number,route:DecisionRoute=BRENTWOOD_ROUTE_1,skip=false){
  const {place,kerb,keepClear,obstacles}=await loadScene(route);
  const path=decisionPath(place,route,keepClear)!;
  const junctions=junctionDiscs(place);
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0};
  const learner=()=>({pose:{position:car.position,heading:car.heading},halfWidth:.9,halfLength:2.15,speed:car.speed});
  const minis=drivingView(place).junctions;
  const actors=new Map(actorDefs(route).map(d=>[d.id,new PassingVehicle((d.body==='car'?{...d,path:roundMinis(d.path,minis)}:d) as PassingVehicleActorDef,learner)]));
  const lights=new TrafficSignals(place);
  let runner!:DecisionRunner;
  const busStops=place.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position);
  const background=traffic>0?new Traffic(place,{count:traffic,buses:2,cycles:2,busStops,parked:[...kerb,...routeParking(route)],learner:()=>({pose:learner().pose,speed:car.speed}),signals:()=>lights.stops,...(seed===undefined?{}:{seed}),
    keepClear:()=>runner?.keepClear()??[],oncoming:true,careful:true,motorbikes:false,range:180,offLimits:startRoads(place,route),
    others:()=>[...actors.values()].filter(a=>a.present).map(a=>({id:a.id,pose:a.pose,speed:a.started?a.speed:0,halfLength:a.size.halfLength,halfWidth:a.size.halfWidth,
      // (Its way ahead, for one on the move on wheels: about 5 s of it, at least 10 m: a bus pulling up at a mini-roundabout it is about to go round stops short of it.)
      ahead:()=>a.def.body==='pedestrian'||!a.started?[]:a.pathAhead(Math.max(10,a.speed*5))}))}):null;
  const others=()=>(background?.cars??[]).filter(c=>c.visible);
  for(const a of actors.values()){
    a.followsLearner=a.def.yieldsToLearner;a.goneAtEnd=!route.actors.find(x=>x.id===a.id)?.parks;
    a.signals=()=>lights.stops;
    a.traffic=()=>others().map(c=>({pose:c.pose,halfWidth:c.halfWidth,halfLength:c.halfLength,speed:c.speed}));
  }
  let frozen=false,result:DecisionRunResult|null=null;
  type Seen={x:number;z:number;started:boolean};
  const pauses:Array<{ahead?:unknown;gap:ReturnType<DecisionRunner['judged']>;t:number;at:PausedAt;car:VehicleState;actors:Record<string,Seen>;quiet:string[]}>=[];
  const said:string[]=[],signals:string[]=[];
  let pending:PausedAt|null=null;
  runner=new DecisionRunner(route,path,LEARNER_CAR,{
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),
    actor:id=>actors.get(id),
    traffic:()=>{const why=new Map((background?.reasons()??[]).map(r=>[r.id,r.why]));return others().map(c=>({id:c.id,x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed,halfWidth:c.halfWidth,halfLength:c.halfLength,why:why.get(c.id)??''}))},
    junctions:()=>junctions,
    waveOn:id=>background?.waveOn(id),
    retire:id=>{background?.retire(id);retired.push(id)},
    signals:()=>lights.stops,
    canStand:at=>!obstacles.firstCollision({position:{x:at.x,y:0,z:at.z},heading:at.heading},1.05,2.3),
    holdLights:(at,aspect)=>lights.hold(at,aspect),
    setSignal:s=>signals.push(s),say:t=>said.push(t),freeze:on=>{frozen=on},
    paused:p=>{
      if(!p)return;
      pending=p;
      // Background traffic in the challenge's quiet circles when it stops (there should be none).
      // (Queued behind the car, or ahead of it going away, is not in the picture the decision is about: one coming
      // towards it is.)
      const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
      const inQuiet=others().filter(c=>{
        const dx=c.pose.position.x-car.position.x,dz=c.pose.position.z-car.position.z;
        const towards=-(Math.sin(c.pose.heading)*dx-Math.cos(c.pose.heading)*dz)>0;
        // (Within 45 m: what is in the picture; one far up the road is not.)
        return dx*fx+dz*fz>-3&&Math.hypot(dx,dz)<45&&towards&&p.challenge.quiet.some(q=>Math.hypot(c.pose.position.x-q.x,c.pose.position.z-q.z)<q.radius);
      });
      const ahead=(()=>{
        // Everyday vehicles on the car's own way ahead of it: how far along, and whether one stands in the line of sight to whoever the question is about.
        let k=0,b=Infinity;for(let i=0;i<path.length;i++){const d=Math.hypot(path[i]!.x-car.position.x,path[i]!.z-car.position.z);if(d<b&&Math.cos(Math.atan2((path[i+1]??path[i]!).x-path[i]!.x,path[i]!.z-(path[i+1]??path[i]!).z)-car.heading)>.3){b=d;k=i}}
        const way:Array<{x:number;z:number;d:number}>=[];let d=0;for(let i=k;i<path.length&&d<90;i++){if(i>k)d+=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z);way.push({x:path[i]!.x,z:path[i]!.z,d})}
        const w=p.place.when,who=w?actors.get(w.actor):undefined,at=who?who.pose.position:null;
        const toWho=at?way.reduce((m,q)=>{const e=Math.hypot(q.x-at.x,q.z-at.z);return e<m.e?{e,d:q.d}:m},{e:Infinity,d:0}).d:null;
        const light=p.challenge.lights,toLight=light?way.reduce((m,q)=>{const e=Math.hypot(q.x-light.x,q.z-light.z);return e<m.e?{e,d:q.d}:m},{e:Infinity,d:0}):null;
        return {who:w?.actor??null,toWho,toLight:toLight&&toLight.e<8?toLight.d:null,list:others().map(c=>{
          const fx=Math.sin(c.pose.heading),fz=-Math.cos(c.pose.heading),pts=[-1,-.5,0,.5,1].map(j=>({x:c.pose.position.x+fx*j*c.halfLength,z:c.pose.position.z+fz*j*c.halfLength}));
          let on=Infinity;for(const q of way)if(q.d>2&&pts.some(u=>Math.hypot(u.x-q.x,u.z-q.z)<1.7+c.halfWidth-.9)){on=q.d;break}
          let hides=false;
          if(at){for(let j=1;j<40;j++){const x=car.position.x+(at.x-car.position.x)*j/40-c.pose.position.x,z=car.position.z+(at.z-car.position.z)*j/40-c.pose.position.z;if(Math.abs(x*fx+z*fz)<c.halfLength&&Math.abs(x*fz-z*fx)<c.halfWidth){hides=true;break}}}
          return {id:c.id,kind:c.kind,on,hides,speed:c.speed,same:Math.cos(c.pose.heading-car.heading),why:background!.reasons().find(x=>x.id===c.id)?.why??''};
        }).filter(q=>q.on<Infinity||q.hides)};
      })();
      pauses.push({gap:runner.judged(),t:driven,at:p,car:{...car},ahead,actors:Object.fromEntries([...actors].map(([id,a])=>[id,{x:a.pose.position.x,z:a.pose.position.z,started:a.started}])),
        quiet:inQuiet.map(c=>`${c.id} (${c.pose.position.x.toFixed(0)}, ${c.pose.position.z.toFixed(0)})`)});
    },
    finished:r=>{result=r}
  },ringWays(place,path));
  const start=runner.startPose(only);
  car={position:{x:start.x,y:0,z:start.z},heading:start.heading,speed:0,steerAngle:0};
  for(const a of actors.values())a.reset();
  runner.begin(only);
  background?.reset();
  let closest=Infinity,offRoad=0,closestWho='',redRun=0,stood=0,longestStand=0,met=0,standAt='',nearSum=0,nearSteps=0,aheadSum=0;
  let closestTraffic=Infinity,closestTrafficWho='';const fixedHits:string[]=[];const offAt:string[]=[];const retired:string[]=[];const redAt:string[]=[];const metWho:string[]=[];
  let skips=0,driven=0;
  // Steering corrections: the wheel turned back the other way by more than a tenth of a full turn (a weave).
  let reversals=0,lastSteer=0,steerDir=0;
  // (The front wheels' angle turning back the other way by at least a degree, moving: a correction the driver sees.)
  let wheelReversals=0,wheelPeak=0,wheelDir=0;
  // (How far the car strays from its planned line, moving: the most, and where.)
  let pathIndex=0,worstOff=0,worstOffAt='',offSum=0,offSteps=0;
  for(let t=0;t<2400&&!result;t+=DT){driven=t;
    if(pending){
      const p:PausedAt=pending;pending=null;
      runner.submit(answers[`${p.challenge.id}/${p.stage.id}`]??p.stage.accepted[0]!);
      runner.continue();
    }
    if(frozen)continue;
    const to=skip?runner.skipPose():null;
    if(to){car={position:{x:to.x,y:0,z:to.z},heading:to.heading,speed:0,steerAngle:0};runner.skipped();background?.reset();skips++}
    const before=car;
    const ctl=runner.controls();
    car=stepVehicle(car,ctl,LEARNER_CAR,DT);
    {const w=car.steerAngle,d=w-wheelPeak;if(Math.abs(d)>Math.PI/180){const dir=Math.sign(d);if(wheelDir&&dir!==wheelDir&&car.speed>2)wheelReversals++;wheelDir=dir;wheelPeak=w}else if(Math.sign(d)===wheelDir&&Math.abs(w)>Math.abs(wheelPeak))wheelPeak=w}
    if(car.speed>2&&runner.state==='drive'){
      let best=Infinity,bi=pathIndex;
      for(let i=Math.max(0,pathIndex-5);i<Math.min(path.length-1,pathIndex+40);i++){const a=path[i]!,b=path[i+1]!,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((car.position.x-a.x)*dx+(car.position.z-a.z)*dz)/l2)),d=Math.hypot(a.x+dx*t-car.position.x,a.z+dz*t-car.position.z);if(d<best){best=d;bi=i}}
      if(best<8){pathIndex=bi;offSum+=best;offSteps++;if(best>worstOff){worstOff=best;worstOffAt=`${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)}) ${car.speed.toFixed(1)} m/s`}}
    }
    {const d=ctl.steer-lastSteer;if(Math.abs(d)>.1){const dir=Math.sign(d);if(steerDir&&dir!==steerDir&&car.speed>2)reversals++;steerDir=dir;lastSteer=ctl.steer}}
    lights.fixedUpdate(DT);
    for(const a of actors.values()){a.fixedUpdate(DT);const d=Math.hypot(a.pose.position.x-car.position.x,a.pose.position.z-car.position.z);if(a.started&&a.present&&d<closest){closest=d;closestWho=`${a.id} at ${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)})`}}
    background?.fixedUpdate(DT);
    // Background traffic: how close it comes to the learner's car and to the route's own road users (boxes).
    const me={x:car.position.x,z:car.position.z,heading:car.heading,halfWidth:.9,halfLength:2.15};
    for(const c of others()){
      const box={x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,halfWidth:c.halfWidth,halfLength:c.halfLength};
      const g=gapBetween(me,box);
      // (A bus, its rigid length swinging wide round a mini-roundabout past the car waiting there, may come within a
      // hand's width: counted as 0.2 m further off, so measured against a tenth of a metre rather than three.)
      const counted=c.kind==='bus'?g+.2:g;
      if(counted<closestTraffic){closestTraffic=counted;closestTrafficWho=`${c.kind} ${c.id} at ${t.toFixed(1)} s (${c.pose.position.x.toFixed(1)}, ${c.pose.position.z.toFixed(1)}) heading ${Math.round(c.pose.heading*180/Math.PI)} ${c.speed.toFixed(1)} m/s (${background!.reasons().find(x=>x.id===c.id)?.why}); the car (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)}) heading ${Math.round(car.heading*180/Math.PI)} ${car.speed.toFixed(1)} m/s`}
      if(g<1)met++;
      for(const a of actors.values())if(a.present&&gapBetween({x:a.pose.position.x,z:a.pose.position.z,heading:a.pose.heading,...a.size},box)<.05){
        met++;if(metWho.length<3)metWho.push(`${c.kind} ${c.id} heading ${Math.round(c.pose.heading*180/Math.PI)} (${background!.reasons().find(x=>x.id===c.id)?.why}) and ${a.id} at ${t.toFixed(1)} s (${c.pose.position.x.toFixed(1)}, ${c.pose.position.z.toFixed(1)}) and (${a.pose.position.x.toFixed(1)}, ${a.pose.position.z.toFixed(1)})`)}
    }
    // Through a red light: the car's front crossing a stop line facing it.
    for(const st of lights.stops){
      if(st.state!=='red'||Math.cos(st.heading-car.heading)<.8)continue;
      const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
      const ahead=(p:VehicleState)=>(st.lane.x-p.position.x-fx*2.15)*fx+(st.lane.z-p.position.z-fz*2.15)*fz;
      const side=Math.abs((st.lane.x-car.position.x)*fz-(st.lane.z-car.position.z)*fx);
      if(side<2.5&&ahead(before)>0&&ahead(car)<=0){redRun++;redAt.push(`${t.toFixed(1)} s at (${st.lane.x.toFixed(1)}, ${st.lane.z.toFixed(1)})`)}
    }
    // How much traffic is about: background road users within 100 m (averaged over the drive).
    nearSum+=others().filter(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<100).length;nearSteps++;
    {const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);aheadSum+=others().filter(c=>{const dx=c.pose.position.x-car.position.x,dz=c.pose.position.z-car.position.z,d=Math.hypot(dx,dz);return d<100&&(dx*fx+dz*fz)/d>.5}).length}
    if(surfaceAt(place,car.position.x,car.position.z)?.kind!=='carriageway'){offRoad++;if(offAt.length<4)offAt.push(`${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)}) ${surfaceAt(place,car.position.x,car.position.z)?.kind}`)}
    // Touching anything fixed (a lamp column, a bollard, a parked car, a wall), as the app stops the car for.
    {const hit=obstacles.firstCollision({position:car.position,heading:car.heading},.9,2.15);if(hit&&!hit.startsWith('edge-barrier')&&fixedHits.length<5&&!fixedHits.some(h=>h.startsWith(hit+' ')))fixedHits.push(`${hit} at ${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)})`)}
    // (Standing while driving on: waiting for traffic, not for a decision.)
    stood=car.speed<.1&&runner.state==='drive'?stood+DT:0;if(stood>longestStand){longestStand=stood;standAt=`${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)}) held by ${runner.heldBy}${(()=>{const w=runner.heldBy.match(/(traffic-\d+)/)?.[1];const c=w&&others().find(x=>x.id===w);return c?`: ${c.kind} at (${c.pose.position.x.toFixed(1)}, ${c.pose.position.z.toFixed(1)}) heading ${Math.round(c.pose.heading*180/Math.PI)}, ${background!.reasons().find(x=>x.id===w)?.why}`:''})()}`}
    // (A step-by-step trace for diagnosis: set globalThis.__driveTrace to a function.)
    (globalThis as {__driveTrace?:(x:object)=>void}).__driveTrace?.({t,car,heldBy:runner.heldBy,state:runner.state,
      traffic:others().filter(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<40).map(c=>({id:c.id,x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed,why:background!.reasons().find(x=>x.id===c.id)?.why})),
      actors:[...actors.values()].filter(a=>a.started).map(a=>({id:a.id,x:a.pose.position.x,z:a.pose.position.z,speed:a.speed,pace:a.pace,travelled:a.travelled}))});
    runner.update();
  }
  // (Where each road user ended up, and what held the car last: diagnostics for a drive that did not finish.)
  const final=Object.fromEntries([...actors].map(([id,a])=>[id,`(${a.pose.position.x.toFixed(1)}, ${a.pose.position.z.toFixed(1)}) ${a.started?'started':'waiting'} ${a.speed.toFixed(1)} m/s, pace ${a.pace===null?'-':a.pace.toFixed(2)}, travelled ${a.travelled.toFixed(1)}`]));
  const near=others().filter(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<60).map(c=>`${c.id} (${c.pose.position.x.toFixed(0)}, ${c.pose.position.z.toFixed(0)}) ${c.speed.toFixed(1)} ${background!.reasons().find(x=>x.id===c.id)?.why}`);
  return {wheelReversals,worstOff,worstOffAt,meanOff:offSum/Math.max(1,offSteps),reversals,skips,driven,final,near,heldBy:runner.heldBy,result:result as DecisionRunResult|null,pauses,said,signals,closest,closestWho,offRoad,offAt,car,closestTraffic,closestTrafficWho,met,metWho,redRun,redAt,fixedHits,retired,longestStand,standAt,nearby:nearSum/Math.max(1,nearSteps),ahead:aheadSum/Math.max(1,nearSteps)};
}

export const segDistance=(a:{x:number;z:number},b:{x:number;z:number},p:{x:number;z:number})=>{
  const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));
  return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
};

