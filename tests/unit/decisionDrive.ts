import {SEEN_FROM,eyeOf,hiddenShare} from '../../src/decision/hiddenBy';
import {withPassedTraffic} from '../../src/decision/passing';
/** The decision route driven headless as the app drives it (tests/unit/decisionDrive.test.ts). */
import {SET_TRAFFIC} from '../../src/app/difficulty';
import {useVehicleSet} from '../../src/assets/carSpecs';
import {parseLocation,type PassingVehicleActorDef} from '../../src/contracts';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {finishPlace} from '../../src/decision/finishPlace';
import {metresToMeet,samples} from '../../src/decision/gap';
import {drivingView} from '../../src/world/roundabouts';
import {ownWays} from '../../src/actors/ownWays';
import {kerbClear} from '../../src/decision/kerbClear';
import {settleSpawn} from '../../src/world/settleSpawn';
import {surfaceAt} from '../../src/world/roadGeometry';
import {startRoads,decisionPath,junctionDiscs,rightWays,turnsOn,ringWays,routeBlocks,routeParking,streetFurniture} from '../../src/decision/plan';
import {layoutSignage} from '../../src/world/signage';
import {StaticObstacles} from '../../src/world/obstacles';
import {DecisionRunner,type DecisionRunResult,type PausedAt} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import {withStops} from '../../src/decision/stopLines';
import {BRENTWOOD_ROUTE_1} from '../../src/decision/routes/brentwoodRoute1';
import type {DecisionRoute} from '../../src/decision/route';
import {actorDefs} from '../../src/decision/actors';
import {Traffic} from '../../src/actors/traffic';
import {setWork} from '../../src/actors/vehicleKinds';
import {lookFirst} from '../../src/actors/stepOut';
import {rightBuildings,type Landmarks} from '../../src/world/rightBuildings';
import landmarks from '../../content/landmarks.json';
import {giveLanes} from '../../src/world/roadLanes';
import {loadBannedTurns} from '../../src/world/bannedTurns';
import roadLanes from '../../content/roadLanes.json';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {outOfSight,picturedAt} from '../../src/decision/busy';
import {BUSY_SETS} from '../../src/decision/busySets';
import {tallThings} from '../../src/decision/framing';
import {lightsFor} from '../../src/world/roadworks/lights';
import {placeWorks,worksFootprints} from '../../src/world/roadworks/works';
import {layoutStreetscape} from '../../src/world/streetscape';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';

const node=(m:string)=>import(/* @vite-ignore */ m);
const DT=1/60;

/** A route's scene as the app has it: its roads (roundabouts prepared), the cars parked at its kerbs and those the
 * route parks. */
export function loadScene(route:DecisionRoute=BRENTWOOD_ROUTE_1,clear=true):ReturnType<typeof laidOut>{
  // (The last one kept: a route's checks each ask for the same scene, and a large one takes seconds to lay out.)
  const key=JSON.stringify([route.scene,route.parked??[],route.works??[],clear&&kerbClear(route.scene)]);
  if(kept?.key!==key){const scene=laidOut(route,clear);kept={key,scene};scene.catch(()=>{kept=null})}
  return kept!.scene;
}
let kept:{key:string;scene:ReturnType<typeof laidOut>}|null=null;
async function laidOut(route:DecisionRoute,clear:boolean){
  // (The app's own cars (main.ts): how long each is decides where the parked ones stand.)
  useVehicleSet('traffic');
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${route.scene}.json.gz`)).toString()).location);
  rightBuildings(place,landmarks as unknown as Landmarks);giveLanes(place,roadLanes);
  const banned=await loadBannedTurns(route.scene);if(banned)place.bannedTurns=banned;
  place.blocks.push(...routeBlocks(route));
  if(route.works)place.works=route.works.map(w=>({...w}));
  finishPlace(place,{scene:route.scene,routes:ALL_ROUTES.filter(r=>r.scene===route.scene),clear});
  // (The start settled first, as the app does: which cars keep clear of it decides where all the others stand.)
  settleSpawn(place);
  // (As the app has them: parked cars, and the fixed things the car must not touch.)
  const layout=layoutStreetscape(place)??layoutTownscape(place);
  const signs=layoutSignage(place,layout),colliders=[...place.blocks,...(layout?.colliders??[]),...signs.colliders];
  const furniture=streetFurniture(place,colliders);
  const works=placeWorks(place);
  return {place,layout,signs,works,kerb:kerbFootprints(layout),furniture,keepClear:[...kerbFootprints(layout),...works.flatMap(worksFootprints),...furniture],obstacles:new StaticObstacles(colliders)};
}
type Box={x:number;z:number;heading:number;halfWidth:number;halfLength:number};
/** The shortest distance between two cars' boxes (metres), corner to corner too; 0 when they touch. */
export function gapBetween(a:Box,b:Box):number{
  const pts=(c:Box)=>{const fx=Math.sin(c.heading),fz=-Math.cos(c.heading),rx=-fz,rz=fx;
    return [-1,0,1].flatMap(i=>[-1,1].map(j=>({x:c.x+fx*i*c.halfLength+rx*j*c.halfWidth,z:c.z+fz*i*c.halfLength+rz*j*c.halfWidth})))};
  const inside=(p:{x:number;z:number},c:Box)=>{const dx=p.x-c.x,dz=p.z-c.z,fx=Math.sin(c.heading),fz=-Math.cos(c.heading);
    return Math.hypot(Math.max(0,Math.abs(dx*fx+dz*fz)-c.halfLength),Math.max(0,Math.abs(dx*fz-dz*fx)-c.halfWidth))};
  return Math.min(...pts(a).map(p=>inside(p,b)),...pts(b).map(p=>inside(p,a)));
}

/** How near one of the traffic came, as the drives count it, and in words. (A bus, its rigid length swinging wide round a mini-roundabout past the car waiting
 * there, may come within a hand's width: counted as 0.2 m further off, so measured against a tenth of a metre rather than three. The words say both: read
 * as it stood, .28 m from a bus was .08, and .2 was a touch.) */
export function nearness(kind:string,gap:number):{counted:number;words:string}{
  const counted=kind==='bus'?gap+.2:gap;
  return {counted,words:kind==='bus'?` (${counted.toFixed(2)} m counted, ${gap.toFixed(2)} m real)`:''};
}

/** A route as the app drives it: standing at its lines, traffic waited for closer in, along the car's planned way. */
export async function asDriven(route:DecisionRoute):Promise<DecisionRoute>{
  const {place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear);
  return withPassedTraffic(withStops(place,route,path),()=>1,path);
}

/**
 * Drives the pilot route headless as the app does: the runner's pedals and steering, the scripted road users, the
 * answers given; with the scene's parked cars, its traffic lights and background traffic (`traffic` road users, two
 * of them buses and two cyclists, as the app has, kept off the junctions in hand).
 */
/** From a car's middle to its front (metres). */
const CAR_FRONT=2.2;

/** What a drive has come to while it is still going: `until` ends it early (the set builder, at the first thing wrong: tools/centres/sets/judge.mjs). */
export interface SoFar{pauses:ReadonlyArray<{at:PausedAt;car:VehicleState;quiet:string[]}>;closest:number;closestTraffic:number;longestStand:number;wrong:number}
/** How many everyday road users a set has, for `drive`: as many as in the app. */
export const EVERYDAY=SET_TRAFFIC.cars+SET_TRAFFIC.buses+SET_TRAFFIC.cycles;

/** `skip`: Skip ahead pressed whenever it is offered (as the app does it: the car put there at a standstill, traffic brought in again). */
export async function drive(answers:Record<string,string[]>,only:number|null=null,traffic=0,seed?:number,written:DecisionRoute=BRENTWOOD_ROUTE_1,skip=false,late?:{at:{x:number;z:number};seconds:number},until?:(soFar:SoFar)=>boolean){
  // (`late`: the learner held up that long as they come to a place.)
  let heldUp=0;
  const {place,layout,signs,kerb,keepClear,obstacles,works}=await loadScene(written);
  const path=decisionPath(place,written,keepClear)!;
  // (Standing at its lines, as the app has it: nothing more to do where the caller has done it.)
  const route=withStops(place,written,path);
  const junctions=junctionDiscs(place);
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0};
  const learner=()=>({pose:{position:car.position,heading:car.heading},halfWidth:.9,halfLength:2.15,speed:car.speed});
  const actors=new Map(ownWays(place,actorDefs(route)).map(d=>[d.id,new PassingVehicle(d as PassingVehicleActorDef,learner)]));
  const lights=new TrafficSignals(place,works.filter(w=>w.lights).map(w=>lightsFor(w,()=>background?.inWorks(w)??false)));
  let runner!:DecisionRunner;
  const busStops=place.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position);
  const seenThere=tallThings(place,layout,signs),unseen=outOfSight(seenThere),pictured=picturedAt(seenThere,{halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*390/844)});
  const background:Traffic|null=traffic>0?new Traffic(place,{...SET_TRAFFIC,count:traffic,busStops,parked:[...kerb,...routeParking(route)],works,learner:()=>({pose:learner().pose,speed:car.speed}),signals:()=>lights.stops,...(seed===undefined?{}:{seed}),
    keepClear:()=>runner?.keepClear()??[],ways:()=>runner?.waysAhead()??[],named:()=>runner?.named()??[],learnerWay:()=>runner?.way()??null,...(BUSY_SETS.has(written.id)?{moments:()=>runner?.moments()??[],alike:()=>runner?.alike()??[],hidden:(p:{x:number;z:number})=>unseen(learner().pose,p),pictured}:{}),oncoming:true,careful:true,motorbikes:false,...setWork(written),range:180,offLimits:startRoads(place,route),
    others:()=>[...actors.values()].filter(a=>a.present).map(a=>({id:a.id,pose:a.pose,speed:a.started?a.speed:0,halfLength:a.size.halfLength,halfWidth:a.size.halfWidth,
      wants:a.wants?{step:a.wants,for:a.wanting}:null,
      // (Its way ahead, for one on the move on wheels: about 5 s of it, at least 10 m: a bus pulling up at a mini-roundabout it is about to go round stops short of it.)
      ahead:()=>a.def.body==='pedestrian'||!a.started?[]:a.pathAhead(Math.max(10,a.speed*5))}))}):null;
  const others=()=>(background?.cars??[]).filter(c=>c.visible);
  for(const a of actors.values()){
    a.offRoad=surfaceAt(place,a.path[0]!.x,a.path[0]!.z)?.kind!=='carriageway';a.followsLearner=a.def.yieldsToLearner;a.goneAtEnd=!route.actors.find(x=>x.id===a.id)?.parks;
    a.signals=()=>lights.stops;
    if(a.def.body==='pedestrian')lookFirst(a,place,{learner,learnerWay:()=>runner?.way()??null,traffic:()=>background,lights:()=>lights.stops});
    a.traffic=()=>others().map(c=>({pose:c.pose,halfWidth:c.halfWidth,halfLength:c.halfLength,speed:c.speed}));
  }
  let frozen=false,result:DecisionRunResult|null=null;
  type Seen={x:number;z:number;started:boolean;present:boolean;heading:number;speed:number};
  /** The road user a pause waits for: metres from its point (for one whose own way stops short of it, at a shop's wall, from
   * the end of that), how far it has still to go to get there, and until its way is the car's own next 20 m (null: it never
   * is, or no longer). */
  const standing=(p:PausedAt)=>{
    const w=p.place.when,x=w&&actors.get(w.actor);
    if(!w||!x)return null;
    const s=(runner as unknown as {carS():number}).carS(),far=(q:{x:number;z:number})=>Math.hypot(q.x-w.at.x,q.z-w.at.z);
    const at=samples(x.path,0,Infinity).reduce((best,q,i)=>{const d=far(q);return d<best.d?{d,i}:best},{d:Infinity,i:0}).i;
    // One from the left that the question says is already on the mini-roundabout: how far its front is from the edge (metres; on it: under 0),
    // and how far the car is from its line.
    const o=x.pose.position,rx=o.x-car.position.x,rz=o.z-car.position.z,fromLeft=rx*Math.cos(car.heading)+rz*Math.sin(car.heading)<0;
    const nose=samples(x.path,x.travelled+CAR_FRONT,x.travelled+CAR_FRONT+1)[0]??o,minis=junctions.filter(j=>!j.ring&&Math.hypot(j.x-car.position.x,j.z-car.position.z)<30);
    const onMini=fromLeft&&minis.length&&/already on the mini-roundabout/.test(p.stage.explain)?Math.min(...minis.map(j=>Math.hypot(j.x-nose.x,j.z-nose.z)-j.radius)):null;
    return {off:Math.min(far(x.pose.position),Math.abs(at-x.travelled)),left:at-x.travelled,meets:metresToMeet(samples(path,s,s+20),x.path,x.travelled),speed:x.def.speed,onMini,
      atLine:car.speed<.05&&Math.hypot(p.place.pause.at.x-car.position.x,p.place.pause.at.z-car.position.z)<1.3};
  };
  /** For a question on the move (but one to pull up): the everyday traffic on the car's way between it and what the question is about (its lights, the line the
   * car stops at next, whoever it names), how far on (metres); and one off that way that hides whoever it names (`on` null). */
  const inFront=(p:PausedAt):Array<{id:string;kind:string;on:number|null;speed:number;why:string}>=>{
    if(p.place.pause.kind!=='moving'||p.stage.safe==='approach')return [];
    const s=(runner as unknown as {carS():number}).carS(),way=samples(path,s,s+90),next=p.challenge.stages.slice(p.challenge.stages.indexOf(p.stage)+1).map(x=>p.challenge.place[x.id]!.pause).find(q=>q.kind==='stop');
    const at=(q:{x:number;z:number}|undefined,near:number)=>{let best=near,on=-1;if(q)way.forEach((w,i)=>{const d=Math.hypot(w.x-q.x,w.z-q.z);if(d<best){best=d;on=i}});return on};
    const who=p.place.when&&actors.get(p.place.when.actor),stop=at(next?.at,3),to=Math.max(at(p.place.lights?p.challenge.lights:undefined,8),stop<0?-1:stop+2,who?at(who.pose.position,8):-1);
    return others().flatMap(c=>{
      const q=c.pose.position,fx=Math.sin(c.pose.heading),fz=-Math.cos(c.pose.heading),within=(x:number,z:number,side:number)=>Math.abs((x-q.x)*fx+(z-q.z)*fz)<c.halfLength+.3&&Math.abs((x-q.x)*fz-(z-q.z)*fx)<side;
      const on=way.findIndex((w,i)=>i>2&&i<=to&&within(w.x,w.z,c.halfWidth+.7));
      const hides=!!who&&Array.from({length:38},(_,i)=>(i+1)/39).some(k=>within(car.position.x+(who.pose.position.x-car.position.x)*k,car.position.z+(who.pose.position.z-car.position.z)*k,c.halfWidth));
      return on>=0||hides?[{id:c.id,kind:c.kind,on:on<0?null:on,speed:c.speed,why:background!.reasons().find(x=>x.id===c.id)?.why??''}]:[];
    });
  };
  /** For a question asked at a stop that names a road user not on foot: how much of it stands behind each of the everyday traffic (shares of its
   * outline), from the driver's seat and from behind the car; and behind all of them. Null: any other question. */
  const behindOthers=(p:PausedAt)=>{
    const w=p.place.when,who=w&&actors.get(w.actor);
    if(p.place.pause.kind!=='stop'||!who||who.def.body==='pedestrian')return null;
    const body={x:who.pose.position.x,z:who.pose.position.z,heading:who.pose.heading,...who.size},me={x:car.position.x,z:car.position.z,heading:car.heading};
    const near=others().map(c=>({id:c.id,kind:c.kind,speed:c.speed,why:background!.reasons().find(x=>x.id===c.id)?.why??'',x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,halfWidth:c.halfWidth,halfLength:c.halfLength}));
    const share=(by:typeof near)=>({seat:hiddenShare(eyeOf(me,SEEN_FROM.seat),body,by),behind:hiddenShare(eyeOf(me,SEEN_FROM.behind),body,by)});
    return {...share(near),by:near.flatMap(c=>{const h=share([c]);return h.seat||h.behind?[{id:c.id,kind:c.kind,speed:c.speed,why:c.why,...h}]:[]})};
  };
  /** `signal`: the learner's, as the question comes. */
  const pauses:Array<{/** How far along the way the car is (metres). */along:number;signal:string;/** What the car is held by as the question comes (runner.ts). */held:string;front:ReturnType<typeof inFront>;hid:ReturnType<typeof behindOthers>;user:ReturnType<typeof standing>;gap:ReturnType<DecisionRunner['judged']>;subject:ReturnType<DecisionRunner['subject']>;t:number;at:PausedAt;car:VehicleState;actors:Record<string,Seen>;lights:{x:number;z:number;heading:number;state:string}[];quiet:string[];
    /** Everyone on the move or about then: the route's own that have set off, and the traffic within 130 m. */
    own:Array<{id:string;x:number;z:number;speed:number;travelled:number}>;traffic:Array<{id:string;kind:string;colour:string;x:number;z:number;heading:number;speed:number;halfLength:number;/** What holds it, and the way it is to go (metres apart; tools/centres/sets/atGo.mjs). */why:string;way:ReadonlyArray<{x:number;z:number}>}>}>=[];
  let driven=0;
  /** What is said, when (seconds driven) and where the car is. */
  const saidAt:Array<{text:string;t:number;x:number;z:number;speed:number}>=[];
  const said:string[]=[],signals:string[]=[];
  let pending:PausedAt|null=null;
  runner=new DecisionRunner(route,path,LEARNER_CAR,{
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),
    actor:id=>actors.get(id),
    traffic:()=>{const why=new Map((background?.reasons()??[]).map(r=>[r.id,r.why])),by=background?.goingBy();return others().map(c=>({id:c.id,goingBy:!!by?.has(c.id),x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed,halfWidth:c.halfWidth,halfLength:c.halfLength,why:why.get(c.id)??''}))},
    junctions:()=>junctions,
    narrowStop:()=>background?.learnerStop()??null,
    trafficWay:id=>background?.way(id)??[],
    waveOn:id=>background?.waveOn(id),
    retire:(id,inView,by)=>{background?.retire(id,inView,by);retired.push(id)},
    signals:()=>lights.stops,
    canStand:at=>!obstacles.firstCollision({position:{x:at.x,y:0,z:at.z},heading:at.heading},1.05,2.3),
    holdLights:(at,aspect,others,red)=>lights.hold(at,aspect,others,false,red),
    setSignal:s=>signals.push(s),say:t=>{said.push(t);saidAt.push({text:t,t:driven,x:car.position.x,z:car.position.z,speed:car.speed})},freeze:on=>{frozen=on},
    paused:p=>{
      if(!p)return;
      pending=p;
      // Background traffic in the challenge's quiet circles when it stops (there should be none, but what goes by without
      // coming near anyone's way).
      // (Queued behind the car, or ahead of it going away, is not in the picture the decision is about: one coming
      // towards it is. But one between the car and what a question on the move is about is: `front`, below.)
      const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
      const by=background?.goingBy();
      const inQuiet=others().filter(c=>{
        if(by?.has(c.id))return false;
        // (Nor one standing at its own red light or line, off everyone's way, where nothing says that nobody is there: runner.ts, atOwnLine.)
        if(runner.atOwnLine(c.id))return false;
        const dx=c.pose.position.x-car.position.x,dz=c.pose.position.z-car.position.z;
        const towards=-(Math.sin(c.pose.heading)*dx-Math.cos(c.pose.heading)*dz)>0;
        // (Within 45 m: what is in the picture; one far up the road is not.)
        if(!(dx*fx+dz*fz>-3&&Math.hypot(dx,dz)<45&&towards&&p.challenge.quiet.some(q=>Math.hypot(c.pose.position.x-q.x,c.pose.position.z-q.z)<q.radius)))return false;
        // (And only where it is anything to the question: the third of a queue round a roundabout is not, nor one in the next street.)
        const s=(runner as unknown as {carS():number}).carS(),who=p.place.when&&actors.get(p.place.when.actor);
        return !!disturbs({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed,halfWidth:c.halfWidth,halfLength:c.halfLength,way:background?.way(c.id)??[]},{x:car.position.x,z:car.position.z,heading:car.heading},samples(path,s,s+45),
          who?.present&&who.started?{x:who.pose.position.x,z:who.pose.position.z,meets:metresToMeet(samples(path,s,s+20),who.path,who.travelled),speed:who.def.speed}:null);
      });
      const whys=new Map(background?.reasons().map(q=>[q.id,q.why])??[]);
      pauses.push({along:(runner as unknown as {carS():number}).carS(),signal:signals.at(-1)??'off',held:runner.heldBy,own:[...actors.values()].filter(a=>a.started&&a.present).map(a=>({id:a.id,x:a.pose.position.x,z:a.pose.position.z,speed:a.speed,travelled:a.travelled})),
        traffic:others().filter(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<130).map(c=>({id:c.id,kind:c.kind,colour:c.colour,x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed,halfLength:c.halfLength,why:whys.get(c.id)??'',way:background?.way(c.id)??[]})),
        user:standing(p),gap:runner.judged(),subject:runner.subject(),t:driven,at:p,car:{...car},actors:Object.fromEntries([...actors].map(([id,a])=>[id,{x:a.pose.position.x,z:a.pose.position.z,started:a.started,present:a.present,heading:a.pose.heading,speed:a.started?a.speed:0}])),
        lights:lights.stops.filter(q=>Math.hypot(q.lane.x-car.position.x,q.lane.z-car.position.z)<90).map(q=>({x:q.lane.x,z:q.lane.z,heading:q.heading,state:q.state})),
        quiet:[...inQuiet.map(c=>`${c.id} (${c.pose.position.x.toFixed(0)}, ${c.pose.position.z.toFixed(0)})`),...inFront(p).filter(f=>f.on!==null).map(f=>`${f.kind} ${f.id} in front, ${f.on!.toFixed(0)} m on`)],front:inFront(p),hid:behindOthers(p)});
    },
    finished:r=>{result=r}
  },ringWays(place,path),rightWays(place,path),turnsOn(place,path));
  const start=runner.startPose(only);
  car={position:{x:start.x,y:0,z:start.z},heading:start.heading,speed:0,steerAngle:0};
  for(const a of actors.values())a.reset();
  runner.begin(only);
  background?.reset();
  let closest=Infinity,offRoad=0,closestWho='',redRun=0,stood=0,longestStand=0,met=0,standAt='',nearSum=0,nearSteps=0,aheadSum=0;
  let closestOwn=Infinity,closestOwnWho='',closestWalker=Infinity,closestWalkerWho='';
  const onFoot=new Set(route.actors.filter(a=>a.kind==='pedestrian').map(a=>a.id));
  let closestTraffic=Infinity,closestTrafficWho='';const fixedHits:string[]=[];const offAt:string[]=[];const retired:string[]=[];const redAt:string[]=[];const metWho:string[]=[];
  /** Everyday traffic caught out by a light: over its line at red, and the hardest any braked for one (m/s²). */
  const caughtAtRed:string[]=[],lineBy=new Map<string,number>(),speedBy=new Map<string,number>();let hardestForLights=0,hardestAt='';
  let skips=0;const heldFor=new Map<string,number>();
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
    if(late&&heldUp<late.seconds&&Math.hypot(car.position.x-late.at.x,car.position.z-late.at.z)<3){heldUp+=DT;car={...car,speed:0}}
    else car=stepVehicle(car,ctl,LEARNER_CAR,DT);
    {const w=car.steerAngle,d=w-wheelPeak;if(Math.abs(d)>Math.PI/180){const dir=Math.sign(d);if(wheelDir&&dir!==wheelDir&&car.speed>2)wheelReversals++;wheelDir=dir;wheelPeak=w}else if(Math.sign(d)===wheelDir&&Math.abs(w)>Math.abs(wheelPeak))wheelPeak=w}
    if(car.speed>2&&runner.state==='drive'){
      let best=Infinity,bi=pathIndex;
      for(let i=Math.max(0,pathIndex-5);i<Math.min(path.length-1,pathIndex+40);i++){const a=path[i]!,b=path[i+1]!,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((car.position.x-a.x)*dx+(car.position.z-a.z)*dz)/l2)),d=Math.hypot(a.x+dx*t-car.position.x,a.z+dz*t-car.position.z);if(d<best){best=d;bi=i}}
      if(best<8){pathIndex=bi;offSum+=best;offSteps++;if(best>worstOff){worstOff=best;worstOffAt=`${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)}) ${car.speed.toFixed(1)} m/s`}}
    }
    {const d=ctl.steer-lastSteer;if(Math.abs(d)>.1){const dir=Math.sign(d);if(steerDir&&dir!==steerDir&&car.speed>2)reversals++;steerDir=dir;lastSteer=ctl.steer}}
    lights.fixedUpdate(DT);
    for(const a of actors.values()){a.fixedUpdate(DT);const d=Math.hypot(a.pose.position.x-car.position.x,a.pose.position.z-car.position.z);if(a.started&&a.present&&d<closest){closest=d;closestWho=`${a.id} (${a.pose.position.x.toFixed(1)}, ${a.pose.position.z.toFixed(1)}) at ${t.toFixed(1)} s, the car (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)})`}}
    background?.fixedUpdate(DT);
    // Background traffic: how close it comes to the learner's car and to the route's own road users (boxes).
    const me={x:car.position.x,z:car.position.z,heading:car.heading,halfWidth:.9,halfLength:2.15};
    // (And the route's own, to the learner's car: middle to middle, as `closest` has it, two square on to each other are one in the other at 3 m.)
    for(const a of actors.values()){
      if(!a.started||!a.present)continue;
      const p=a.pose.position,far=Math.hypot(p.x-me.x,p.z-me.z)-Math.hypot(a.size.halfWidth,a.size.halfLength)-Math.hypot(me.halfWidth,me.halfLength);
      const g=far>1?far:gapBetween(me,{x:p.x,z:p.z,heading:a.pose.heading,...a.size});
      // (Someone walking by the front of the car that stands and waits for them, or is in the last centimetres of stopping, is counted apart.)
      const walks=onFoot.has(a.id)&&car.speed<.3;
      if(g>=(walks?closestWalker:closestOwn))continue;
      const who=`${a.id} at ${t.toFixed(1)} s (${p.x.toFixed(1)}, ${p.z.toFixed(1)}) ${a.speed.toFixed(1)} m/s; the car (${me.x.toFixed(1)}, ${me.z.toFixed(1)}) ${car.speed.toFixed(1)} m/s`;
      if(walks){closestWalker=g;closestWalkerWho=who}else{closestOwn=g;closestOwnWho=who}
    }
    for(const c of others()){
      // (No nearer than this, whichever way they face: most are streets away, and measured no further.)
      const reach=(q:{x:number;z:number},w:number,l:number)=>Math.hypot(q.x-c.pose.position.x,q.z-c.pose.position.z)-Math.hypot(w,l)-Math.hypot(c.halfWidth,c.halfLength);
      const box={x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,halfWidth:c.halfWidth,halfLength:c.halfLength};
      const far=reach(me,me.halfWidth,me.halfLength),g=far>1&&far>closestTraffic?far:gapBetween(me,box);
      const {counted,words}=nearness(c.kind,g);
      if(counted<closestTraffic){closestTraffic=counted;closestTrafficWho=`${c.kind} ${c.id}${words} at ${t.toFixed(1)} s (${c.pose.position.x.toFixed(1)}, ${c.pose.position.z.toFixed(1)}) heading ${Math.round(c.pose.heading*180/Math.PI)} ${c.speed.toFixed(1)} m/s (${background!.reasons().find(x=>x.id===c.id)?.why}); the car (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)}) heading ${Math.round(car.heading*180/Math.PI)} ${car.speed.toFixed(1)} m/s`}
      if(g<1)met++;
      for(const a of actors.values())if(a.present&&reach(a.pose.position,a.size.halfWidth,a.size.halfLength)<.05&&gapBetween({x:a.pose.position.x,z:a.pose.position.z,heading:a.pose.heading,...a.size},box)<.05){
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
    if(background){
      const why=new Map(background.reasons().map(x=>[x.id,x.why]));
      for(const c of others()){
        const was=speedBy.get(c.id),drop=((was??c.speed)-c.speed)/DT;speedBy.set(c.id,c.speed);
        if(why.get(c.id)==='lights'&&drop>hardestForLights&&drop<20){hardestForLights=drop;hardestAt=`${c.kind} ${c.id} at ${t.toFixed(1)} s (${c.pose.position.x.toFixed(1)}, ${c.pose.position.z.toFixed(1)}) ${c.speed.toFixed(1)} m/s`}
        for(const st of lights.stops){
          const dx=c.pose.position.x-st.lane.x,dz=c.pose.position.z-st.lane.z;
          if(Math.abs(dx)>20||Math.abs(dz)>20||Math.cos(st.heading-c.pose.heading)<.9)continue;
          const hx=Math.sin(st.heading),hz=-Math.cos(st.heading),key=`${c.id}/${st.id}`,front=dx*hx+dz*hz+c.halfLength,before=lineBy.get(key);
          if(Math.abs(dx*hz-dz*hx)>1.8){lineBy.delete(key);continue}
          if(before!==undefined&&before<0&&front>=0&&front-before<1&&st.state==='red')caughtAtRed.push(`${c.kind} ${c.id} at ${t.toFixed(1)} s, ${st.id}, ${c.speed.toFixed(1)} m/s`);
          lineBy.set(key,front);
        }
      }
    }
    // How much traffic is about: background road users within 100 m (averaged over the drive).
    nearSum+=others().filter(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<100).length;nearSteps++;
    {const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);aheadSum+=others().filter(c=>{const dx=c.pose.position.x-car.position.x,dz=c.pose.position.z-car.position.z,d=Math.hypot(dx,dz);return d<100&&(dx*fx+dz*fz)/d>.5}).length}
    if(surfaceAt(place,car.position.x,car.position.z)?.kind!=='carriageway'){offRoad++;if(offAt.length<4)offAt.push(`${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)}) ${surfaceAt(place,car.position.x,car.position.z)?.kind}`)}
    // Touching anything fixed (a lamp column, a bollard, a parked car, a wall), as the app stops the car for.
    {const hit=obstacles.firstCollision({position:car.position,heading:car.heading},.9,2.15);if(hit&&!hit.startsWith('edge-barrier')&&fixedHits.length<5&&!fixedHits.some(h=>h.startsWith(hit+' ')))fixedHits.push(`${hit} at ${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)})`)}
    // (Standing while driving on: waiting for traffic, not for a decision.)
    // (What held it longest of what has held it since it stopped: on the last step, as it is let go, only the next bend does.)
    stood=car.speed<.1&&runner.state==='drive'?stood+DT:0;if(!stood)heldFor.clear();else heldFor.set(runner.heldBy,(heldFor.get(runner.heldBy)??0)+DT);
    if(stood>longestStand){longestStand=stood;const held=[...heldFor].reduce((a,b)=>b[1]>a[1]?b:a)[0],at=(runner as unknown as {route:DecisionRoute;challenge:number;stage:string}),for_=held==='stop'?at.route.challenges[at.challenge]?.place[at.stage]?.when?.actor:undefined;standAt=`${t.toFixed(1)} s (${car.position.x.toFixed(1)}, ${car.position.z.toFixed(1)}) held by ${held}${for_?` (waiting for ${for_})`:''}${(()=>{const w=held.match(/(traffic-\d+)/)?.[1];const c=w&&others().find(x=>x.id===w);return c?`: ${c.kind} at (${c.pose.position.x.toFixed(1)}, ${c.pose.position.z.toFixed(1)}) heading ${Math.round(c.pose.heading*180/Math.PI)}, ${background!.reasons().find(x=>x.id===w)?.why}`:''})()}`}
    // (A step-by-step trace for diagnosis: set globalThis.__driveTrace to a function.)
    (globalThis as {__driveTrace?:(x:object)=>void}).__driveTrace?.({t,car,heldBy:runner.heldBy,state:runner.state,everywhere:others,
      traffic:others().filter(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<130).map(c=>({id:c.id,x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed,why:background!.reasons().find(x=>x.id===c.id)?.why})),
      actors:[...actors.values()].filter(a=>a.started).map(a=>({id:a.id,x:a.pose.position.x,z:a.pose.position.z,speed:a.speed,pace:a.pace,travelled:a.travelled,path:a.path,atKerb:a.atKerb})),
      shown:[...actors.values()].filter(a=>a.seen).map(a=>a.id)});
    runner.update();
    if(until?.({pauses,closest,closestTraffic,longestStand,wrong:offAt.length+redRun+fixedHits.length+metWho.length}))break;
  }
  // (Where each road user ended up, and what held the car last: diagnostics for a drive that did not finish.)
  const final=Object.fromEntries([...actors].map(([id,a])=>[id,`(${a.pose.position.x.toFixed(1)}, ${a.pose.position.z.toFixed(1)}) ${a.started?'started':'waiting'} ${a.speed.toFixed(1)} m/s, pace ${a.pace===null?'-':a.pace.toFixed(2)}, travelled ${a.travelled.toFixed(1)}`]));
  const near=others().filter(c=>Math.hypot(c.pose.position.x-car.position.x,c.pose.position.z-car.position.z)<60).map(c=>`${c.id} (${c.pose.position.x.toFixed(0)}, ${c.pose.position.z.toFixed(0)}) ${c.speed.toFixed(1)} ${background!.reasons().find(x=>x.id===c.id)?.why}`);
  // (A report, no check yet: one of the question's own within half a metre of the learner's car, box to box, or someone on foot within .2 m of it as it stands. A line
  // each, in the output and in the file OWN_NEAR names.)
  const own=[...(closestOwn<=.5?[[closestOwn,closestOwnWho] as const]:[]),...(closestWalker<=.2?[[closestWalker,closestWalkerWho] as const]:[])].map(([g,who])=>`NEAR OWN ${route.id} ${traffic?`pattern ${seed??'own'}`:'alone'}: ${g.toFixed(2)} m, ${who}`);
  if(own.length){
    console.log(own.join('\n'));
    const file=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env.OWN_NEAR;
    if(file)(await import('node:fs' as string)).appendFileSync(file,own.map(l=>l+'\n').join(''));
  }
  return {caughtAtRed,hardestForLights,hardestAt,wheelReversals,worstOff,worstOffAt,meanOff:offSum/Math.max(1,offSteps),reversals,skips,driven,final,near,heldBy:runner.heldBy,result:result as DecisionRunResult|null,pauses,said,saidAt,signals,closest,closestWho,closestOwn,closestOwnWho,closestWalker,closestWalkerWho,offRoad,offAt,car,closestTraffic,closestTrafficWho,met,metWho,redRun,redAt,fixedHits,retired,longestStand,standAt,nearby:nearSum/Math.max(1,nearSteps),ahead:aheadSum/Math.max(1,nearSteps)};
}

/** An everyday vehicle near a question: where it is, and the way it is about to drive. */
export interface Nearby{x:number;z:number;heading:number;speed:number;halfWidth:number;halfLength:number;way:ReadonlyArray<{x:number;z:number}>}
/** On the learner's road: this near the way it drives (metres), the lane for those coming the other way included, and a cyclist by its kerb. */
const ON_ROAD=5;
/** In the learner's lane: this near its way. */
const IN_LANE=2;
/** With nobody else to wait for, one is before the question if it comes into the learner's lane within this long (seconds), going at least this fast
 * (m/s; one standing sets off). */
const SOON=6,SETS_OFF=4;
/** On the move: faster than this (m/s). */
const MOVING=.5;
/**
 * Why an everyday vehicle in a circle kept quiet matters to the question, or null where it is nothing to it. It is on the learner's own
 * road ahead (`way`, the learner's from where it stands); it comes into the learner's lane before the one asked about does (`who`, `meets`
 * metres short of the learner's way), or soon where there is no such one; or it hides that one from the learner; or, on the move
 * ahead of the learner, it is nearer than that one still to come, whichever is first in the lane: the eye goes to it.
 */
export function disturbs(c:Nearby,car:{x:number;z:number;heading:number},way:ReadonlyArray<{x:number;z:number}>,who:{x:number;z:number;meets:number|null;speed:number}|null):'on the road'|'comes first'|'hides'|'nearer'|null{
  const near=(p:{x:number;z:number},d:number)=>way.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<d);
  if(near(c,ON_ROAD))return 'on the road';
  let run=0,last:{x:number;z:number}=c,comes=Infinity;
  for(const p of c.way){run+=Math.hypot(p.x-last.x,p.z-last.z);last=p;if(near(p,IN_LANE)){comes=run/Math.max(c.speed,SETS_OFF);break}}
  if(comes<(who&&who.meets!==null?who.meets/who.speed:SOON))return 'comes first';
  if(!who)return null;
  const fx=Math.sin(c.heading),fz=-Math.cos(c.heading);
  if(Array.from({length:39},(_,i)=>(i+1)/40).some(k=>{
    const x=car.x+(who.x-car.x)*k-c.x,z=car.z+(who.z-car.z)*k-c.z;
    return Math.abs(x*fx+z*fz)<c.halfLength&&Math.abs(x*fz-z*fx)<c.halfWidth;
  }))return 'hides';
  const dx=c.x-car.x,dz=c.z-car.z;
  return who.meets!==null&&c.speed>MOVING&&dx*Math.sin(car.heading)-dz*Math.cos(car.heading)>0&&Math.hypot(dx,dz)<Math.hypot(who.x-car.x,who.z-car.z)?'nearer':null;
}

/**
 * What is wrong with where a pause's road user is, if anything. It is at its point; or, the car standing at a line, one
 * that had to be waited for is out of the car's way already (short of its point or well past it: "go" is not asked while somebody
 * else still comes near, and it drives on meanwhile), and one to wait for is still coming, with a second at least to judge it. But one from the left at a mini-roundabout goes first only
 * for being on it already, and it is less than a second across: that one has its front on it, is not yet in the car's way, and the car
 * stands at its line (the scene stands still while it is judged).
 */
export function misplaced(p:Awaited<ReturnType<typeof drive>>['pauses'][number]):string|null{
  const w=p.at.place.when,u=p.user;
  if(w&&u&&u.onMini!==null&&p.at.stage.safe==='wait'&&p.at.place.pause.kind==='stop')return u.onMini<=0&&u.meets!==null&&u.meets>=.5&&u.atLine?null
    :`${p.at.challenge.id}/${p.at.stage.id}: ${w.actor} from the left, its front ${u.onMini.toFixed(1)} m from the mini-roundabout, ${u.meets?.toFixed(1)??'never'} m short of the car's way, the car ${u.atLine?'':'not '}at its line`;
  if(!w||!u||u.off<2)return null;
  const who=`${p.at.challenge.id}/${p.at.stage.id}: ${w.actor} ${u.off.toFixed(0)} m from its point`;
  if(p.at.place.pause.kind!=='stop')return who;
  if(p.at.stage.safe==='go')return u.meets===null?null:`${who}, not yet out of the car's way`;
  if(u.left<0)return who;
  return u.meets!==null&&u.meets>=u.speed?null:`${who}, already in the car's way or not coming`;
}

/** What a question's words say its lights show: of the lights, not of a car or a road's name ("on Green Lane"). */
const COLOUR_SAID=/\b(?:are|is|at|on|to|turned|gone|stay) (red|green|amber)\b(?! [A-Z])/;
/** What is wrong with the learner's own lights at a pause, if anything: another colour than the question's words say, or, where they name
 * none, than it is set to be asked at. (Red and amber is neither.) */
export function miscoloured(p:Awaited<ReturnType<typeof drive>>['pauses'][number]):string|null{
  const l=p.at.challenge.lights,set=p.at.place.lights,moving=p.at.place.pause.kind==='moving';
  const said=COLOUR_SAID.exec(p.at.place.state)?.[1]??(set==='late-amber'?'amber':set==='red'&&!moving?undefined:set);
  if(!l||!said)return null;
  const own=p.lights.map(q=>({...q,off:Math.hypot(q.x-l.x,q.z-l.z)})).sort((a,b)=>a.off-b.off)[0],shows=own&&own.off<15?own.state:'nothing';
  return shows===said?null:`${p.at.challenge.id}/${p.at.stage.id}: said to be ${said}, the lights show ${shows}`;
}

export const segDistance=(a:{x:number;z:number},b:{x:number;z:number},p:{x:number;z:number})=>{
  const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));
  return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
};

