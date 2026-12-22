import {beforeAll,describe,expect,it} from 'vitest';
import type {Location,Pose,Vec2} from '../../src/contracts';
import {Traffic,type TrafficOptions} from '../../src/actors/traffic';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {DecisionRunner,JAM_AFTER} from '../../src/decision/runner';
import {withPassedTraffic} from '../../src/decision/passing';
import {decisionPath} from '../../src/decision/plan';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {roundMinis} from '../../src/world/miniRoundabout';
import {drivingView} from '../../src/world/roundabouts';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {gapBetween as boxGap,loadScene} from './decisionDrive';

/**
 * Background traffic on a decision test's streets, one rule at a time: each case set up where it was found (one car put
 * on a route's own roads, the learner's car driven or standing), so it takes a second rather than a whole drive.
 */
const HALF={width:.9,length:2.15};
const DT=1/60,route=(id:string)=>DECISION_ROUTES.find(r=>r.id===id)!;
type Circle={x:number;z:number;radius:number};
interface Placed{car:Traffic['cars'][number];leg:{points:Vec2[];lengths:number[];road:{id:string}|null;exit:unknown};s:number;lat:number;backing?:object;why?:string}

/** One background car on road `road`, `dir` along it, at about `at`; the learner's car as given each step. */
function oneCar(place:Location,road:string,dir:1|-1,at:Vec2,learner:{pose:Pose;speed:number},circles:Circle[],way:()=>Vec2[],seed=3,others:()=>ReturnType<NonNullable<TrafficOptions['others']>>=()=>[]){
  const t=new Traffic(place,{count:1,seed,parked:[],learner:()=>learner,keepClear:()=>circles,learnerWay:way,others,oncoming:true,careful:true,motorbikes:false,range:180});
  const inside=t as unknown as {drivers:Placed[];location:Location;legOf(r:unknown,d:1|-1):Placed['leg'];place(d:Placed):void};
  const on=inside.location.roads.find(r=>r.id===road),d=inside.drivers[0]!;
  // (To the end of the road, not off it into a side road on the way.)
  let leg=inside.legOf(on,dir);
  while(leg.exit)leg=inside.legOf(on,dir);
  let best=Infinity;
  leg.points.forEach((p,i)=>{const o=Math.hypot(p.x-at.x,p.z-at.z);if(o<best){best=o;d.s=leg.lengths[i]!}});
  Object.assign(d,{leg,lat:(leg as unknown as {lane:number}).lane,next:null,upcoming:undefined,signal:undefined,backing:undefined,waited:0});
  d.car.visible=true;d.car.speed=6;inside.place(d);
  return {t,d};
}
/** The car put just there along its road (oneCar puts it at the nearest of the road's points, up to 3 m off), `lat` to the side. */
function exactly(t:Traffic,d:Placed,at:Vec2,lat:number){
  const inside=t as unknown as {place(d:Placed):void};
  const s0=d.s;
  let best=Infinity,s=s0;
  for(let k=s0-6;k<=s0+6;k+=.05){d.s=k;d.lat=lat;inside.place(d);const p=d.car.pose.position,o=Math.hypot(p.x-at.x,p.z-at.z);if(o<best){best=o;s=k}}
  d.s=s;inside.place(d);
}
const pose=(x:number,z:number,deg:number):Pose=>({position:{x,y:0,z},heading:deg*Math.PI/180});
const inCircles=(p:{x:number;z:number},c:Circle[])=>c.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.radius);
const quiet=(id:string,challenge:string)=>[...route(id).challenges.find(c=>c.id===challenge)!.quiet];
/** The way from a to b, 3 m apart. */
const straight=(a:Vec2,b:Vec2)=>{const l=Math.hypot(b.x-a.x,b.z-a.z);return Array.from({length:Math.floor(l/3)+1},(_,i)=>({x:a.x+(b.x-a.x)*i*3/l,z:a.z+(b.z-a.z)*i*3/l}))};

describe('a junction kept clear for a challenge',()=>{
  let stafford:Location,chertsey:Location,cardiff:Location,durham:Location;
  beforeAll(async()=>{[stafford,chertsey,cardiff,durham]=await Promise.all(['stafford-2','chertsey-london-2','cardiff-llanishen-3','durham-2'].map(async id=>(await loadScene(route(id))).place)) as [Location,Location,Location,Location]},120_000);

  it('is not entered by a car on another road that points the way the learner points',()=>{
    const circles=quiet('stafford-2','broad-eye-roundabout'),learner={pose:pose(228.7,235.1,222),speed:0};
    const {t,d}=oneCar(stafford,'broad-street-80542730',1,{x:236.9,z:344.3},learner,circles,()=>straight({x:228.7,z:235.1},{x:128.3,z:346.6}));
    expect(Math.cos(d.car.pose.heading-learner.pose.heading)).toBeGreaterThan(.7);
    for(let i=0;i<20/DT;i++){t.fixedUpdate(DT);expect(inCircles(d.car.pose.position,circles),d.why).toBe(false)}
    expect(d.why).toBe('junction kept clear');
  },120_000);

  it('is left by the soonest exit by a car leading the learner on to its roundabout',()=>{
    for(const [place,id,challenge,road,line,deg] of [
      [chertsey,'chertsey-london-2','staines-roundabout','chilsey-green-road-152994692',{x:-400.2,z:-419.2},321],
      [durham,'durham-2','cock-roundabout','a167-527093234',{x:703.8,z:-103.4},352]] as const){
      const circles=quiet(id,challenge),a=deg*Math.PI/180,back=(m:number)=>({x:line.x-Math.sin(a)*m,z:line.z+Math.cos(a)*m});
      const learner={pose:pose(back(45).x,back(45).z,deg),speed:9};
      for(const seed of [1,2,3,4,5,6]){
        const {t,d}=oneCar(place,road,1,line,learner,circles,()=>straight(back(45),back(-60)),seed);
        const inside=t as unknown as {choose(leg:unknown,kind:string,learner:unknown,from:Pose):{road:{id:string}}|null;connector(a:unknown,b:unknown):{lengths:number[]}};
        const round=(to:unknown)=>inside.connector(d.leg,to).lengths.at(-1)!;
        // (The way on it chooses, coming to the end of its road ahead of the learner: under a third of the way round.)
        expect(round(inside.choose(d.leg,'car',learner,pose(back(3).x,back(3).z,deg))),`${id} ${seed}`).toBeLessThan(30);
      }
    }
  },120_000);

  it('is gone straight on through by a car leading the learner on to its mini-roundabout, not turned right round',async()=>{
    const {place}=await loadScene(route('colchester-2')),circles=quiet('colchester-2','abbots-mini'),line={x:-786.1,z:-767.6},from={x:-770.7,z:-716};
    const learner={pose:pose(from.x,from.z,343),speed:9};
    const {t,d}=oneCar(place,'mersea-road-729751323',1,line,learner,circles,()=>straight(from,{x:-806,z:-835}));
    const inside=t as unknown as {choose(leg:unknown,kind:string,learner:unknown,from:Pose):{road:{id:string}}|null};
    for(let i=0;i<20;i++)expect(inside.choose(d.leg,'car',learner,pose(-784,-761,343))?.road.id).toBe('mersea-road-61688365');
  },120_000);

  it('is led on to from the lane beside the learner car too, but not by one coming the other way',()=>{
    const learner={pose:pose(188.5,328.7,0),speed:9},way=straight({x:188.5,z:328.7},{x:188.5,z:200});
    const {t}=oneCar(stafford,'broad-street-80542730',1,{x:236.9,z:344.3},learner,[],()=>way);
    const inside=t as unknown as {leadsLearner(p:Pose,l:unknown):boolean};
    for(const off of [0,3.65,-3.65])expect(inside.leadsLearner(pose(188.5+off,310,0),learner),`${off} m to the side`).toBe(true);
    expect(inside.leadsLearner(pose(188.5+3.65,310,180),learner)).toBe(false);
    expect(inside.leadsLearner(pose(188.5+8,310,0),learner)).toBe(false);
    expect(inside.leadsLearner(pose(188.5,345,0),learner)).toBe(false);
  },120_000);

  it('is not entered, to stand at red lights beside it, by a car in the lane beside the learner car',()=>{
    const learner={pose:pose(0,0,0),speed:9},way=straight({x:0,z:0},{x:0,z:-120});
    const {t}=oneCar(stafford,'broad-street-80542730',1,{x:236.9,z:344.3},learner,[],()=>way);
    const inside=t as unknown as {options:{signals?:()=>unknown[]};besideAtLights(p:Pose,l:unknown):boolean};
    const lights=(state:string)=>{inside.options.signals=()=>[{id:'s',lane:{x:-3.65,z:-50},heading:0,state},{id:'t',lane:{x:0,z:-50},heading:0,state}]};
    lights('red');
    expect(inside.besideAtLights(pose(-3.65,-10,0),learner)).toBe(true);
    // (Ahead of it in its own lane: let through, the lights change for it first. Nor at green.)
    expect(inside.besideAtLights(pose(0,-10,0),learner)).toBe(false);
    lights('green');
    expect(inside.besideAtLights(pose(-3.65,-10,0),learner)).toBe(false);
  },120_000);

  it('is not entered from the road up to the learner car\'s next junction, whose wider circle has come round the car',async()=>{
    const {place}=await loadScene(route('aberdeen-north-1')),own=quiet('aberdeen-north-1','ellon-lights'),next={x:300,z:383,radius:32,junction:22};
    // (As traced: waiting on Ellon Road, 41 m from the middle of the first, just inside the wider one.)
    const learner={pose:pose(198.8,401.9,66),speed:3.6},{t,d}=oneCar(place,'ellon-road-6243246',1,{x:290.8,z:412},learner,[...own,next],()=>straight({x:198.8,z:401.9},{x:270,z:372}));
    d.car.speed=3;
    for(let i=0;i<15/DT;i++){t.fixedUpdate(DT);expect(inCircles(d.car.pose.position,own),`${i} ${d.why}`).toBe(false)}
    expect(d.why).toBe('junction kept clear');
  },120_000);

  it('is left, by a car in it, by a way that does not set off towards the learner car',async()=>{
    const {place}=await loadScene(route('enfield-innova-4')),circles=quiet('enfield-innova-4','ordnance-lights'),learner={pose:pose(1322.8,-947.4,80),speed:0};
    const {t,d}=oneCar(place,'mollison-avenue-1257410645',1,{x:1354.4,z:-947.1},learner,circles,()=>straight({x:1322.8,z:-947.4},{x:1350,z:-952}));
    const inside=t as unknown as {choose(leg:unknown,kind:string,learner:unknown,from:Pose):{points:Vec2[];road:{id:string}}|null};
    for(let i=0;i<30;i++){
      const to=inside.choose(d.leg,'car',learner,pose(1354.4,-947.1,185))!,[a,b]=to.points as [Vec2,Vec2];
      const l=Math.hypot(b.x-a.x,b.z-a.z),r=Math.hypot(1322.8-a.x,-947.4-a.z);
      expect(((b.x-a.x)*(1322.8-a.x)+(b.z-a.z)*(-947.4-a.z))/l/r,to.road.id).toBeLessThan(.5);
    }
  },120_000);

  it('is not backed into by a car making room beside it',()=>{
    const circles=quiet('cardiff-llanishen-3','avenue-emerge'),learner={pose:pose(-58.8,-58,0),speed:0};
    const {t,d}=oneCar(cardiff,'parc-t-glas-262082807',-1,{x:-58.8,z:-67},learner,circles,()=>straight({x:-58.8,z:-58},{x:-58.8,z:-200}));
    d.car.speed=0;d.backing={for:'learner',moved:0,extra:24};
    const from=d.car.pose.position.z;
    expect(inCircles(d.car.pose.position,circles)).toBe(false);
    for(let i=0;i<10/DT;i++){t.fixedUpdate(DT);expect(inCircles(d.car.pose.position,circles)).toBe(false)}
    expect(Math.abs(d.car.pose.position.z-from)).toBeLessThan(8);
  },120_000);
});

describe('beside the learner car and the scenario road users',()=>{
  it('a car making room does not back on to a road user come up behind it',async()=>{
    const {place}=await loadScene(route('cardiff-llanishen-3')),learner={pose:pose(-58.8,-30,0),speed:0},behind={id:'ring-car',pose:pose(-58.8,-60,180),speed:0,halfLength:2.15,halfWidth:.9};
    const {t,d}=oneCar(place,'parc-t-glas-262082807',-1,{x:-58.8,z:-46},learner,[],()=>straight({x:-58.8,z:-30},{x:-58.8,z:-200}),3,()=>[behind]);
    d.car.speed=0;d.backing={for:'learner',moved:0,extra:24};
    let least=Infinity;
    for(let i=0;i<6/DT;i++){t.fixedUpdate(DT);least=Math.min(least,d.car.pose.position.z-behind.pose.position.z-4.3)}
    expect(least).toBeGreaterThan(2);
  },120_000);

  it('a car coming to a junction stops short of where the learner car swings, turning out of it',async()=>{
    const {place}=await loadScene(route('birmingham-south-yardley-1'));
    // (The learner's drive as traced: left out of the side road into Clay Lane; the last points its way on from there.)
    const way=[[-252.5,-920.4],[-255.6,-921.1],[-258.5,-921.6],[-260.9,-921.7],[-262.8,-921.1],[-264.2,-920],[-265.2,-917.8],[-265.7,-914.9],[-266,-911],[-266.3,-905],[-267,-880],[-268,-860]].map(([x,z])=>({x:x!,z:z!}));
    const lengths=[0];for(let i=1;i<way.length;i++)lengths.push(lengths[i-1]!+Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z));
    const at=(s:number)=>{const i=Math.max(1,lengths.findIndex(l=>l>s)),a=way[i-1]!,b=way[i]!,u=(s-lengths[i-1]!)/(lengths[i]!-lengths[i-1]!);return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,heading:Math.atan2(b.x-a.x,-(b.z-a.z))}};
    let s=lengths[2]!;
    const ahead=()=>Array.from({length:12},(_,i)=>at(s+i*3)),learner={pose:pose(-258.5,-921.6,277),speed:3.4};
    const {t,d}=oneCar(place,'clay-lane-4856827',-1,{x:-268.8,z:-905.6},learner,[],ahead);
    d.car.speed=6.4;
    let least=Infinity;
    for(let i=0;i<4/DT;i++){
      s+=learner.speed*DT;
      const p=at(s);learner.pose={position:{x:p.x,y:0,z:p.z},heading:p.heading};
      t.fixedUpdate(DT);
      least=Math.min(least,boxGap({...p,halfWidth:.9,halfLength:2.15},{x:d.car.pose.position.x,z:d.car.pose.position.z,heading:d.car.pose.heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength}));
    }
    expect(least).toBeGreaterThan(.4);
  },120_000);
});

describe('the learner car boxed in by several background cars',()=>{
  it('has the one waiting for it moved on, though others go by in front of it by turns',async()=>{
    const r=route('hull-1'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!,retired:string[]=[],waved:string[]=[];
    let tick=0,at={x:0,z:0,heading:0};
    // (So far on, forward metres, and so far to the right of the standing car.)
    const from=(on:number,right:number)=>({x:at.x+Math.sin(at.heading)*on+Math.cos(at.heading)*right,z:at.z-Math.cos(at.heading)*on+Math.sin(at.heading)*right});
    // One nose to nose with it, waiting for it; two more that take turns to be in front of it.
    const traffic=()=>[...[0,1].filter(k=>Math.floor(tick/120)%2===k).map(k=>({id:`by-${k}`,...from(5,0),heading:at.heading+Math.PI/2,speed:.4,why:'giving way'})),
      // (And one behind: no room to back into.)
      {id:'behind',...from(-5,0),heading:at.heading,speed:0,why:'behind learner'},
      ...retired.includes('stuck')?[]:[{id:'stuck',...from(5,1.2),heading:at.heading+Math.PI,speed:0,why:'learner (creeping past)'}]];
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({...at,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},
      traffic,waveOn:id=>waved.push(id),retire:id=>{retired.push(id)}});
    // (Some way along: with road behind it.)
    const p=runner.assist.pointAt(20),q=runner.assist.pointAt(21);
    at={x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,-(q.z-p.z))};
    runner.begin();runner.assist.placedAt(20);
    for(;tick<JAM_AFTER*60-60&&!retired.length;tick++){runner.controls();runner.update()}
    expect(waved).toContain('stuck');
    expect(retired).toEqual(['stuck']);
  },120_000);

  it('is not kept there for good by backing to make room and coming on again to the same spot',async()=>{
    const r=route('hull-1'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!,retired:string[]=[];
    let at={x:0,z:0,heading:0},speed=0,s=20;
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({...at,speed,steerAngle:0}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},
      traffic:()=>retired.length?[]:[{id:'nose',...nose,speed:0,why:'backing for learner'}],retire:id=>{retired.push(id)}});
    const put=()=>{const p=runner.assist.pointAt(s),q=runner.assist.pointAt(s+1);at={x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,-(q.z-p.z))}};
    put();
    const nose={x:at.x+Math.sin(at.heading)*5,z:at.z-Math.cos(at.heading)*5,heading:at.heading+Math.PI};
    runner.begin();runner.assist.placedAt(s);
    // (Stands 10 s, then 3 m back and 3 m on again at 1.5 m/s, over and over.)
    let t=0;
    for(;t<90&&!retired.length;t+=DT){
      const k=t%14;speed=k<10?0:k<12?-1.5:1.5;s+=speed*DT;put();
      runner.controls();runner.update();
    }
    expect(retired).toEqual(['nose']);
    expect(t).toBeLessThan(60);
  },120_000);

  it('does not stand on for one after another, each counted from nothing',async()=>{
    const r=route('hull-1'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!,retired:string[]=[];
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({...at,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},
      traffic:()=>[{id:'behind',...from(-5),heading:at.heading,speed:0,why:'behind learner'},{id:`next-${retired.length}`,...from(5),heading:at.heading+Math.PI,speed:0,why:'kept off learner'}],retire:id=>{retired.push(id)}});
    const p=runner.assist.pointAt(20),q=runner.assist.pointAt(21),at={x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,-(q.z-p.z))};
    const from=(on:number)=>({x:at.x+Math.sin(at.heading)*on,z:at.z-Math.cos(at.heading)*on});
    runner.begin();runner.assist.placedAt(20);
    for(let tick=0;tick<44*60;tick++){runner.controls();runner.update()}
    expect(retired.slice(0,3)).toEqual(['next-0','next-1','next-2']);
  },120_000);

  it('a car with room to edge by the standing learner car does, not stopping nose to nose with it',async()=>{
    const {place}=await loadScene(route('cardiff-llanishen-3')),learner={pose:pose(-58.8,-60,0),speed:0};
    const {t,d}=oneCar(place,'parc-t-glas-262082807',-1,{x:-58.8,z:-75},learner,[],()=>[]);
    // (Its side 0.55 m clear of the learner's: more than the 0.45 m it needs, less than the 0.7 m kept from one standing.)
    const half=d.car.halfWidth;
    learner.pose=pose(d.car.pose.position.x-half-.9-.55,-60,0);
    let least=Infinity;
    for(let i=0;i<20/DT&&d.car.visible&&d.car.pose.position.z<-50;i++){t.fixedUpdate(DT);least=Math.min(least,boxGap({x:learner.pose.position.x,z:-60,heading:0,halfWidth:.9,halfLength:2.15},{x:d.car.pose.position.x,z:d.car.pose.position.z,heading:d.car.pose.heading,halfWidth:half,halfLength:d.car.halfLength}))}
    expect(d.car.pose.position.z,d.why).toBeGreaterThan(-54);
    expect(least).toBeGreaterThan(.25);
  },120_000);

  it('a car waved on by the standing learner car goes by no nearer than 0.25 m, askew to it or not',async()=>{
    const {place}=await loadScene(route('cardiff-llanishen-3'));
    for(const askew of [0,12,20])for(const room of [.15,.35,.6]){
      const learner={pose:pose(-58.8,-60,askew),speed:0},{t,d}=oneCar(place,'parc-t-glas-262082807',-1,{x:-58.8,z:-72},learner,[],()=>[]);
      const half=d.car.halfWidth,x=d.car.pose.position.x-half-.9-room;
      learner.pose=pose(x,-60,askew);
      let least=Infinity;
      for(let i=0;i<15/DT&&d.car.visible;i++){
        if(i%120===0)t.waveOn(d.car.id);
        t.fixedUpdate(DT);
        least=Math.min(least,boxGap({x,z:-60,heading:learner.pose.heading,halfWidth:.9,halfLength:2.15},{x:d.car.pose.position.x,z:d.car.pose.position.z,heading:d.car.pose.heading,halfWidth:half,halfLength:d.car.halfLength}));
      }
      expect(least,`${askew} degrees askew, ${room} m: ${d.why}`).toBeGreaterThan(.25);
    }
  },120_000);

  it('a car level with the standing learner car drives on out from beside it',async()=>{
    const {place}=await loadScene(route('cardiff-llanishen-3')),learner={pose:pose(-58.8,-60,0),speed:0};
    const {t,d}=oneCar(place,'parc-t-glas-262082807',-1,{x:-58.8,z:-59},learner,[],()=>[]);
    // (0.35 m clear of its side, a little past it.)
    learner.pose=pose(d.car.pose.position.x-d.car.halfWidth-.9-.35,d.car.pose.position.z-.6,0);d.car.speed=0;
    const from=d.car.pose.position.z;
    for(let i=0;i<8/DT;i++)t.fixedUpdate(DT);
    expect(d.car.pose.position.z-from,d.why).toBeGreaterThan(5);
  },120_000);

  it('a car kept from touching the learner car says it is waiting for it',async()=>{
    const {place}=await loadScene(route('cardiff-llanishen-3')),learner={pose:pose(-58.8,-60,0),speed:0};
    const {t,d}=oneCar(place,'parc-t-glas-262082807',-1,{x:-58.8,z:-75},learner,[],()=>[]);
    const inside=t as unknown as {keepOff(d:unknown,lat:number,l:unknown,dt:number,edging:boolean):string|null},car=d.car,p=car.pose.position;
    learner.pose=pose(p.x,p.z+car.halfLength+2.15+.32,0);car.speed=6;
    expect(inside.keepOff(d,d.lat,learner,DT,false)).toBe('learner');
    learner.pose=pose(p.x,p.z+30,0);car.speed=6;
    expect(inside.keepOff(d,d.lat,learner,DT,false)).toBe(null);
  },120_000);

  it('a car face to face with a scenario road user turns off where the learner car cannot see it, and only there',async()=>{
    const {place}=await loadScene(route('cardiff-llanishen-3'));
    for(const [deg,stays] of [[0,false],[180,true]] as const){
      const learner={pose:pose(-58.8,-60,deg),speed:0},coming={id:'griffin-car',pose:pose(-58.8,45,0),speed:0,halfLength:2.15,halfWidth:.9};
      const {t,d}=oneCar(place,'parc-t-glas-262082807',-1,{x:-58.8,z:15},learner,[],()=>[],3,()=>[coming]);
      let gone=false;
      for(let i=0;i<10/DT;i++){t.fixedUpdate(DT);gone||=!d.car.visible}
      expect(gone,`the learner facing ${deg}: ${d.why}`).toBe(!stays);
    }
  },120_000);

  it('a scenario cyclist waits behind the car held up on its path, and goes by one whose path is round it',async()=>{
    const r=route('stafford-2'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!;
    for(const [side,by] of [[0,false],[1.8,true]] as const){
      const way=[{x:side,z:40},{x:side,z:-40}],bike={pose:{position:{x:side,z:40}},started:true,travelled:0,path:way,pace:null as number|null,speed:6,setTiming:()=>{},reset:()=>{}};
      const only={...r,actors:[{id:'bike',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist' as const,path:way}]};
      const car={x:0,z:0,heading:0,speed:0,steerAngle:0};
      const runner=new DecisionRunner(only,path,LEARNER_CAR,{car:()=>car,actor:()=>bike,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>[]}) as unknown as {keepBehind(c:typeof car):void};
      for(let i=0;i<20/DT;i++){
        bike.pace=null;runner.keepBehind(car);
        const want=Math.min(6.5,bike.pace??Infinity);
        bike.speed=want<bike.speed?Math.max(want,bike.speed-1.5*DT):want;
        bike.travelled=Math.min(80,bike.travelled+bike.speed*DT);bike.pose.position.z=40-bike.travelled;
      }
      // (Its front to the car's back: 2.15 m of car, 0.9 m of cycle.)
      if(by)expect(bike.pose.position.z).toBeLessThan(-30);
      else{expect(bike.pose.position.z-2.15-.9).toBeGreaterThan(1.5);expect(bike.pose.position.z).toBeLessThan(8)}
    }
  },120_000);

  it('a scenario cyclist the car stands waiting for at its stop is not kept behind it, each waiting for the other',async()=>{
    const r=route('birmingham-garretts-green-2'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!;
    const n=r.challenges.findIndex(c=>c.place['clear']?.when?.actor==='cyclist'&&c.place['clear'].pause.kind==='stop'),c=r.challenges[n]!,stop=c.place['clear']!.pause.at;
    const make=(back:number)=>{
      let car={x:0,z:0,heading:0,speed:0,steerAngle:0};
      const bike={pose:{position:{x:0,z:0}},started:true,travelled:0,path:[] as Vec2[],pace:null as number|null,speed:3,setTiming:()=>{},reset:()=>{}};
      const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>car,actor:id=>id==='cyclist'?bike:undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>[]});
      const inside=runner as unknown as {s(p:Vec2):number;challenge:number;stage:string;keepBehind(c:typeof car):void};
      runner.begin();Object.assign(inside,{challenge:n,stage:'clear'});
      const s=inside.s(stop)-back,p=runner.assist.pointAt(s),q=runner.assist.pointAt(s+1),h=Math.atan2(q.x-p.x,-(q.z-p.z));
      runner.assist.placedAt(s);car={x:p.x,z:p.z,heading:h,speed:0,steerAngle:0};
      // (Coming up 6 m behind it, its way through where the car stands.)
      const on=(m:number)=>({x:p.x+Math.sin(h)*m,z:p.z-Math.cos(h)*m});
      bike.path=[on(-6),on(20)];bike.pose.position=on(-6);
      inside.keepBehind(car);
      return bike.pace;
    };
    expect(make(0),'at its stop').toBeNull();
    // (Held up short of it, the cyclist does wait behind.)
    expect(make(6),'short of it').toBeLessThan(2.5);
  },120_000);

  it('a car waiting to turn right goes once the learner car facing it has stood a while, not before, nor while it moves',async()=>{
    const {place}=await loadScene(route('durham-2')),learner={pose:pose(-827,895.7,220),speed:0};
    const {t,d}=oneCar(place,'browney-lane-27507788',1,{x:-831.3,z:896.3},learner,[],()=>[]);
    const inside=t as unknown as {oncomingComing(d:unknown,l:unknown):boolean},p=d.car.pose.position,h=d.car.pose.heading;
    // (Its turn 1.5 m on, part-way along its road: the learner just beyond, facing it.)
    const end={x:p.x+Math.sin(h)*1.5,z:p.z-Math.cos(h)*1.5};
    d.leg={...d.leg,points:[{x:p.x,z:p.z},end],lengths:[0,1.5]};
    learner.pose={position:{x:end.x+Math.sin(h)*5,y:0,z:end.z-Math.cos(h)*5},heading:h+Math.PI};
    const waiting=(waited:number,speed:number)=>{(d as unknown as {waited:number}).waited=waited;learner.speed=speed;return inside.oncomingComing(d,learner)};
    expect(waiting(1,0)).toBe(true);
    expect(waiting(8,3)).toBe(true);
    expect(waiting(8,0)).toBe(false);
  },120_000);

  it('traffic stood a while against a scenario road user turns off, whichever way it is kept from it',async()=>{
    const r=route('salisbury-1'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!,who=r.actors[0]!.id;
    for(const [why,goes] of [[`kept off ${who}`,true],[`crossing ${who}`,true],['kept off learner',false],['lights',false]] as const){
      const retired:string[]=[];
      const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({...at,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},
        traffic:()=>[{id:'stood',x:at.x+80,z:at.z+80,heading:0,speed:0,why}],retire:id=>{retired.push(id)}});
      const p=runner.assist.pointAt(20),q=runner.assist.pointAt(21),at={x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,-(q.z-p.z))};
      runner.begin();runner.assist.placedAt(20);
      for(let i=0;i<10*60;i++){runner.controls();runner.update()}
      expect(retired,why).toEqual(goes?['stood']:[]);
    }
  },120_000);

  it('the learner car sees where its body swings to, turning past a standing car, not only its planned line',async()=>{
    const r=route('stafford-2'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!;
    const make=(cars:object[])=>new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>cars as never}) as unknown as {bodyMeets(c:{x:number;z:number;heading:number;steerAngle:number}):{id:string;at:number}|null};
    // (As traced: turning left, its front right corner coming round to a car standing at its line.)
    const norris=make([{id:'traffic-28',x:33.1,z:221.5,heading:277*Math.PI/180,speed:0}]);
    expect(norris.bodyMeets({x:33.2,z:218.3,heading:118*Math.PI/180,steerAngle:.3})?.id).toBe('traffic-28');
    // (One alongside in the next lane, straight on; one it is drawing away from.)
    expect(make([{id:'by',x:2.4,z:-3,heading:Math.PI,speed:0}]).bodyMeets({x:0,z:0,heading:0,steerAngle:0})).toBeNull();
    expect(make([{id:'by',x:2,z:3.5,heading:0,speed:0}]).bodyMeets({x:0,z:0,heading:0,steerAngle:0})).toBeNull();
  },120_000);

  it('the learner car about to touch a car coming round to it brakes firmly, and stops clear of it',async()=>{
    const r=route('leeds-old-fire-station-1'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!;
    // (As traced: turning tightly at 2.4 m/s, the other easing up to where it stops.)
    let state:VehicleState={position:{x:-23.57,y:0,z:-151.53},heading:89*Math.PI/180,speed:2.69,steerAngle:-30*Math.PI/180},t=0;
    const box=()=>{const k=Math.min(1,t/.8);return {id:'round',x:-16.73-.67*k,z:-153.56+.79*k,heading:220*Math.PI/180,speed:k<1?1.3:0,why:'learner'}};
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({x:state.position.x,z:state.position.z,heading:state.heading,speed:state.speed,steerAngle:state.steerAngle}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>[box()]});
    let s=0,best=Infinity;
    for(let d=0;d<path.length*4;d+=.5){const p=runner.assist.pointAt(d),q=runner.assist.pointAt(d+1),o=Math.hypot(p.x-state.position.x,p.z-state.position.z)+(Math.cos(Math.atan2(q.x-p.x,-(q.z-p.z))-state.heading)<.5?9:0);if(o<best){best=o;s=d}}
    runner.begin(6);runner.assist.placedAt(s);
    let least=Infinity;
    for(;t<3;t+=DT){
      state=stepVehicle(state,runner.controls(),LEARNER_CAR,DT);
      const o=box();
      least=Math.min(least,boxGap({x:state.position.x,z:state.position.z,heading:state.heading,halfWidth:HALF.width,halfLength:HALF.length},{...o,halfWidth:.9,halfLength:2.2}));
    }
    expect(best).toBeLessThan(1.5);
    expect(least).toBeGreaterThan(.25);
  },120_000);

  it('the learner car does not back, at an angle, on to the car beside it',async()=>{
    const r=route('stafford-2'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!;
    let cars=[{id:'a',x:2.2,z:3,heading:Math.PI,speed:0}];
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>cars}) as unknown as {closesBacking(c:{x:number;z:number;heading:number}):boolean};
    // (Askew, its back swinging towards the one beside and behind it; straight, or drawing away from one ahead, it backs.)
    expect(runner.closesBacking({x:0,z:0,heading:-.35})).toBe(true);
    expect(runner.closesBacking({x:-1,z:0,heading:0})).toBe(false);
    cars=[{id:'a',x:0,z:-4.7,heading:Math.PI,speed:0}];
    expect(runner.closesBacking({x:0,z:0,heading:0})).toBe(false);
  },120_000);

  it('a road user timed for the car at its line comes up no faster than it can stop, once traffic holds the car up',async()=>{
    const authored=route('aberdeen-south-cove-2'),{place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear)!;
    const r=withPassedTraffic(authored,()=>1,path),c=r.challenges.find(x=>x.id==='wellington-roundabout-ahead')!;
    const st=c.stages.find(x=>c.place[x.id]?.pause.kind==='stop'&&c.place[x.id]?.when)!;
    expect(st,'a stop that waits for a road user').toBeTruthy();
    const when=c.place[st.id]!.when!,way=r.actors.find(a=>a.id===when.actor)!.path.map(p=>({x:p.x,z:p.z}));
    const x={pose:{position:way[0]!},started:true,travelled:0,path:way,pace:null as number|null,speed:9,setTiming:()=>{},reset:()=>{}};
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:id=>id===when.actor?x:undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>[]}) as unknown as
      {heldBy:string;s(p:Vec2):number;actorAt(id:string,p:Vec2):number;paceFor(c:unknown,stage:string,s:number,v:number):void};
    // (As traced: the car slowing to its line behind a car on the roundabout; how far off its line, how fast, and how far the
    // road user has to go.)
    const at=runner.s(c.place[st.id]!.pause.at),mark=runner.actorAt(when.actor,when.at);
    runner.heldBy='junction busy (traffic-18)';
    for(const [off,v,left] of [[5,4.2,30.3],[3.1,3.1,25.8],[1.8,2,21.3],[1.3,.3,16.8]] as const){
      x.travelled=mark-left;runner.paceFor(c,st.id,at-off,v);
      expect(x.pace!*x.pace!/(2*1.5),`${left} m to go, the car ${off} m off at ${v} m/s`).toBeLessThanOrEqual(left);
    }
  },120_000);

  it('a road user held up late, too near its point to ease down gently, brakes harder and stops short of it',async()=>{
    const authored=route('grantham-somerby-1'),{place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear)!;
    const r=withPassedTraffic(authored,()=>1,path),c=r.challenges.find(x=>x.id==='somerby-roundabout')!,when=c.place['approach']!.when!;
    const def=r.actors.find(a=>a.id===when.actor)!;
    const x=new PassingVehicle({...def,yieldsToLearner:false,body:def.kind==='pedestrian'||def.kind==='cyclist'?def.kind:'car'} as never) as PassingVehicle&{pace:number|null};
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:id=>id===when.actor?x as never:undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>[]}) as unknown as
      {heldBy:string;s(p:Vec2):number;actorAt(id:string,p:Vec2):number;paceFor(c:unknown,stage:string,s:number,v:number):void};
    const at=runner.s(c.place['approach']!.pause.at),mark=runner.actorAt(when.actor,when.at);
    // (As traced: the car, 3.3 m off its line at 2.9 m/s, held up by one on the roundabout with this one 30 m off at 10 m/s.)
    x.setTiming(0);x.reset();x.startFrom(mark-32);
    runner.heldBy='junction busy (traffic-22)';
    for(let i=0;i<12/DT;i++){runner.paceFor(c,'approach',at-1.6,.3);x.fixedUpdate(DT)}
    expect(x.speed).toBeLessThan(.05);
    expect(x.travelled-mark).toBeLessThan(0);
    expect(x.travelled-mark).toBeGreaterThan(-6);
  },120_000);

  it('someone on foot waits short of their point while traffic holds the car up, for a moment on the move too',async()=>{
    const authored=route('stafford-2'),{place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear)!;
    const r=withPassedTraffic(authored,()=>1,path),c=r.challenges.find(x=>x.id==='pans-crossing')!;
    const st=c.stages.find(x=>c.place[x.id]?.pause.kind==='moving'&&c.place[x.id]?.when)!;
    expect(st,'a moment on the move that waits for someone on foot').toBeTruthy();
    const when=c.place[st.id]!.when!,way=r.actors.find(a=>a.id===when.actor)!.path.map(p=>({x:p.x,z:p.z}));
    const x={pose:{position:way[0]!},started:true,travelled:0,path:way,pace:null as number|null,speed:.2,setTiming:()=>{},reset:()=>{}};
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:id=>id===when.actor?x:undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>[]}) as unknown as
      {heldBy:string;s(p:Vec2):number;actorAt(id:string,p:Vec2):number;paceFor(c:unknown,stage:string,s:number,v:number):void};
    // (As logged: the car stopped 26 m short behind traffic, the pedestrian half a metre short of their point.)
    const at=runner.s(c.place[st.id]!.pause.at);
    x.travelled=runner.actorAt(when.actor,when.at)-.5;
    runner.heldBy='traffic traffic-10';runner.paceFor(c,st.id,at-26,0);expect(x.pace).toBe(0);
    // (Free to go on, they come up to it as the car does.)
    runner.heldBy='';runner.paceFor(c,st.id,at-8,8);expect(x.pace).not.toBe(0);
  },120_000);

  it('a road user at its point waits there while traffic holds the car just short of the moment',async()=>{
    // (The route as the app drives it: traffic waited for closer in, the first moment on the move.)
    const authored=route('salisbury-1'),{place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear)!;
    const r=withPassedTraffic(authored,()=>1,path),c=r.challenges.find(x=>x.id==='bishopdown-mini')!;
    const st=c.stages.find(x=>c.place[x.id]?.pause.kind==='moving'&&c.place[x.id]?.when)!;
    expect(st,'a moment on the move that waits for a road user').toBeTruthy();
    const when=c.place[st.id]!.when!,def=r.actors.find(a=>a.id===when.actor)!,way=def.path.map(p=>({x:p.x,z:p.z}));
    const x={pose:{position:way[0]!},started:true,travelled:0,path:way,pace:null as number|null,speed:0,setTiming:()=>{},reset:()=>{}};
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:id=>id===when.actor?x:undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>[]}) as unknown as
      {heldBy:string;s(p:Vec2):number;actorAt(id:string,p:Vec2):number;paceFor(c:unknown,stage:string,s:number,v:number):void};
    const at=runner.s(c.place[st.id]!.pause.at);
    x.travelled=runner.actorAt(when.actor,when.at)-.4;
    // (Still rolling, being braked behind traffic; then stopped.)
    for(const v of [3.2,0]){runner.heldBy='traffic traffic-6';runner.paceFor(c,st.id,at-1,v);expect(x.pace).toBe(0)}
    runner.heldBy='';runner.paceFor(c,st.id,at-1,6);expect(x.pace).not.toBe(0);
  },120_000);

  it('a bus pulling away does not stop with its tail where the learner car is about to go',async()=>{
    // (As traced: the bus going off to the south-west, the learner's car behind its middle, turning left round its back.)
    const {place}=await loadScene(route('leeds-old-fire-station-1')),way=[[-24,-151.7],[-23.7,-151.7],[-22.8,-151.8],[-21.5,-152.2],[-20,-153.2],[-18.5,-155],[-17.5,-158],[-17,-165]].map(([x,z])=>({x:x!,z:z!}));
    const from=[[-23.7,-151.7,91,1.2],[-22.8,-151.8,79,2.4],[-21.5,-152.2,65,2.4]] as const,learner={pose:pose(-23.7,-151.7,91),speed:1.2};
    let k=0;
    const {t,d}=oneCar(place,'coldcotes-circus-23177819',-1,{x:-19.9,z:-149.5},learner,[],()=>[{x:learner.pose.position.x,z:learner.pose.position.z},...way.slice(k+2)]);
    Object.assign(d.car,{halfLength:5.5,halfWidth:1.25});
    exactly(t,d,{x:-19.9,z:-149.5},1.83);d.car.speed=2.3;
    // (Let go by the learner's car, which had stood for it.)
    Object.assign(d,{waved:5});
    let slowest=Infinity;
    for(let i=0;i<1/DT;i++){
      const u=i*DT/.5;k=Math.min(1,Math.floor(u));
      const a=from[k]!,b=from[k+1]!,v=Math.min(1,u-k),mix=(m:0|1|2|3)=>a[m]+(b[m]-a[m])*v;
      learner.pose=pose(mix(0),mix(1),mix(2));learner.speed=mix(3);
      t.fixedUpdate(DT);
      if(i>5)slowest=Math.min(slowest,d.car.speed);
    }
    // (Slowing a moment while the learner's car is still level with its middle; never stopping, and on its way again.)
    expect(slowest,d.why).toBeGreaterThan(1);
    expect(d.car.speed,d.why).toBeGreaterThan(1.5);
  },120_000);

  it('a cycle at a line, settling back to its lane, keeps clear of the learner car stood askew beside it',async()=>{
    const {place}=await loadScene(route('clacton-on-sea-2')),learner={pose:pose(-631.3,-40.2,137),speed:0};
    const {t,d}=oneCar(place,'anchor-road-26656545',-1,{x:-629.3,z:-36.9},learner,[],()=>[]);
    Object.assign(d.car,{kind:'cycle',halfLength:.95,halfWidth:.35});Object.assign(d.leg,{lane:1.6});
    for(const askew of [125,137,150])for(const x of [-629,-629.7,-630.4]){
      learner.pose=pose(-631.3,-40.2,askew);d.car.speed=0;d.car.visible=true;exactly(t,d,{x,z:-36.9},2.55);
      let least=Infinity;
      for(let i=0;i<4/DT&&d.car.visible;i++){
        t.fixedUpdate(DT);
        const p=d.car.pose;
        least=Math.min(least,boxGap({x:-631.3,z:-40.2,heading:learner.pose.heading,halfWidth:.9,halfLength:2.15},{x:p.position.x,z:p.position.z,heading:p.heading,halfWidth:.35,halfLength:.95}));
      }
      expect(least,`${askew} degrees, from ${x}: ${d.why}`).toBeGreaterThan(.35);
    }
  },120_000);

  it('traffic does not go on to a mini-roundabout in front of a scenario road user that will be there as it goes round',async()=>{
    const r=route('hendon-london-2'),{place}=await loadScene(r),way=r.actors.find(a=>a.id==='heywood-car')!.path,lengths=[0];
    for(let i=1;i<way.length;i++)lengths.push(lengths[i-1]!+Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z));
    const at=(m:number):Pose=>{const i=Math.max(1,lengths.findIndex(l=>l>m)),a=way[i-1]!,b=way[i]!,u=(m-lengths[i-1]!)/(lengths[i]!-lengths[i-1]!);return {position:{x:a.x+(b.x-a.x)*u,y:0,z:a.z+(b.z-a.z)*u},heading:Math.atan2(b.x-a.x,-(b.z-a.z))}};
    // (As traced: 8 m/s, about 60 m short of the roundabout as the background car set off; then on round it.)
    let m=lengths[way.reduce((k,p,i)=>Math.hypot(p.x+222.5,p.z+324.8)<Math.hypot(way[k]!.x+222.5,way[k]!.z+324.8)?i:k,0)]!;
    const heywood=()=>({id:'heywood-car',pose:at(m),speed:8,halfLength:2.15,halfWidth:.9,ahead:()=>Array.from({length:26},(_,i)=>at(m+1.5*(i+1)))});
    const learner={pose:pose(-330,-331,92),speed:0},{t,d}=oneCar(place,'lanacre-avenue-4425853-0',1,{x:-292.4,z:-331.4},learner,[],()=>[],3,()=>[heywood()]);
    exactly(t,d,{x:-292.4,z:-331.4},1.6);d.car.speed=0;
    let least=Infinity;
    for(let i=0;i<9/DT&&d.car.visible;i++){
      m+=8*DT;t.fixedUpdate(DT);
      const h=at(m),p=d.car.pose;
      least=Math.min(least,boxGap({x:h.position.x,z:h.position.z,heading:h.heading,halfWidth:.9,halfLength:2.15},{x:p.position.x,z:p.position.z,heading:p.heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength}));
    }
    expect(least,d.why).toBeGreaterThan(.3);
  },120_000);

  it('traffic stopped at the edge of a scenario road user\'s way does not creep into it',async()=>{
    const r=route('hendon-london-2'),{place}=await loadScene(r),way=r.actors.find(a=>a.id==='heywood-car')!.path,lengths=[0];
    for(let i=1;i<way.length;i++)lengths.push(lengths[i-1]!+Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z));
    const at=(m:number):Pose=>{const i=Math.max(1,lengths.findIndex(l=>l>m)),a=way[i-1]!,b=way[i]!,u=(m-lengths[i-1]!)/(lengths[i]!-lengths[i-1]!);return {position:{x:a.x+(b.x-a.x)*u,y:0,z:a.z+(b.z-a.z)*u},heading:Math.atan2(b.x-a.x,-(b.z-a.z))}};
    // (As traced: the background car goes on to it at 3.5 m/s with the other further off than it gives way to, coming at 8 m/s.)
    const from=lengths[way.reduce((k,p,i)=>Math.hypot(p.x+217,p.z+324.5)<Math.hypot(way[k]!.x+217,way[k]!.z+324.5)?i:k,0)]!;
    for(const off of [-6,-3,0,3,6]){
      let m=from+off;
      const heywood=()=>({id:'heywood-car',pose:at(m),speed:8,halfLength:2.15,halfWidth:.9,ahead:()=>Array.from({length:26},(_,i)=>at(m+1.5*(i+1)))});
      const learner={pose:pose(-330,-331,92),speed:0},{t,d}=oneCar(place,'lanacre-avenue-4425853-0',1,{x:-288.8,z:-331.2},learner,[],()=>[],3,()=>[heywood()]);
      exactly(t,d,{x:-288.8,z:-331.2},1.6);d.car.speed=3.5;
      // (Straight on across it, in front of the other coming from ahead.)
      const inside=t as unknown as {choose():unknown;legOf(r:unknown,d:1|-1):unknown;location:Location},on=inside.location.roads.find(x=>x.id==='lanacre-avenue-4425853-1');
      inside.choose=()=>inside.legOf(on,1);
      let least=Infinity;
      for(let i=0;i<10/DT&&d.car.visible;i++){
        m+=8*DT;t.fixedUpdate(DT);
        const h=at(m),p=d.car.pose;
        least=Math.min(least,boxGap({x:h.position.x,z:h.position.z,heading:h.heading,halfWidth:.9,halfLength:2.15},{x:p.position.x,z:p.position.z,heading:p.heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength}));
      }
      expect.soft(least,`${off} ${d.why}`).toBeGreaterThan(.3);
    }
  },120_000);

  it('traffic leaving a mini-roundabout ahead of a scenario road user coming round behind it drives on out, not stopping in its way',async()=>{
    const r=route('tottenham-1'),{place}=await loadScene(r),def=r.actors.find(a=>a.id==='mini-car')!;
    const learner={pose:pose(310.3,678,73),speed:0};
    const mini=new PassingVehicle({...def,path:roundMinis(def.path,drivingView(place).junctions),yieldsToLearner:false,body:'car'} as never);
    mini.setTiming(0);mini.reset();
    let best=Infinity,from=0;
    for(let m=0;m<400;m+=.25){mini.startFrom(m);const p=mini.pose.position,o=Math.hypot(p.x-325.2,p.z-671.3)+(Math.cos(mini.pose.heading-9*Math.PI/180)<.5?9:0);if(o<best){best=o;from=m}}
    expect(best).toBeLessThan(1.5);
    mini.startFrom(from);(mini as unknown as {speed:number}).speed=4.1;
    const {t,d}=oneCar(place,'white-hart-lane-387376044',-1,{x:323.6,z:673},learner,[],()=>[],3,()=>[{id:'mini-car',pose:mini.pose,speed:mini.speed,halfLength:2.15,halfWidth:.9,ahead:()=>mini.pathAhead(Math.max(10,mini.speed*5))}]);
    mini.traffic=()=>t.cars.filter(c=>c.visible).map(c=>({pose:c.pose,halfWidth:c.halfWidth,halfLength:c.halfLength,speed:c.speed}));
    // (As traced: 3 m from the end of its way round, on to Creighton Road.)
    const inside=t as unknown as {connector(a:unknown,b:unknown):Placed['leg'];legOf(r:unknown,d:1|-1):Placed['leg'];location:Location;place(d:Placed):void};
    const out=inside.legOf(inside.location.roads.find(x=>x.id==='creighton-road-387386673'),-1),round=inside.connector(d.leg,out);
    Object.assign(d,{leg:round,next:out,s:round.lengths.at(-1)!-1.6,lat:1.6});d.car.speed=4.5;inside.place(d);
    let least=Infinity,slowest=9;
    for(let i=0;i<4/DT;i++){
      t.fixedUpdate(DT);mini.fixedUpdate(DT);
      const p=d.car.pose,q=mini.pose;
      slowest=Math.min(slowest,d.car.speed);
      least=Math.min(least,boxGap({x:q.position.x,z:q.position.z,heading:q.heading,halfWidth:.9,halfLength:2.15},{x:p.position.x,z:p.position.z,heading:p.heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength}));
    }
    expect(least,`${slowest} ${d.why}`).toBeGreaterThan(.3);
    expect(slowest).toBeGreaterThan(1);
  },120_000);

  it('a scenario road user stuck behind the back end of a long bus is not left there for good',async()=>{
    const r=route('grantham-somerby-4'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!,retired:string[]=[];
    // (As traced: 12.1 m from the middle of the bus.)
    const at={x:997,z:1298.9},way=[{x:997-20,z:1298.9-20},at,{x:1010.3,z:1317}],x={pose:{position:at},started:true,travelled:Math.hypot(20,20),path:way,pace:null as number|null,speed:0,setTiming:()=>{},reset:()=>{}};
    const bus={id:'bus',x:1004.1,z:1308.7,heading:154*Math.PI/180,speed:0,halfLength:5.75,halfWidth:1.275,why:'behind other'};
    let stood={x:0,z:0,heading:0};
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({...stood,speed:0,steerAngle:0}),actor:id=>id==='ring-car'?x as never:undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>retired.length?[]:[bus],retire:id=>{retired.push(id)}});
    const p=runner.assist.pointAt(20),q=runner.assist.pointAt(21);
    stood={x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,-(q.z-p.z))};
    runner.begin();runner.assist.placedAt(20);
    for(let tick=0;tick<60*60&&!retired.length;tick++){runner.controls();runner.update()}
    expect(Math.hypot(bus.x-at.x,bus.z-at.z)).toBeGreaterThan(12);
    expect(retired).toEqual(['bus']);
  },120_000);

  it('puts no road user down on a background car at its point',async()=>{
    const r=route('stafford-2'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!;
    let cars=[{id:'a',x:10,z:.2,heading:Math.PI/2,speed:1.8}];
    const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},traffic:()=>cars}) as unknown as {clearAt(p:Vec2[],at:number):boolean};
    const way=[{x:0,z:0},{x:40,z:0}];
    expect(runner.clearAt(way,10)).toBe(false);
    cars=[{...cars[0]!,x:13}];
    expect(runner.clearAt(way,10)).toBe(false);
    // (Gone on ahead of it, or by in the next lane: clear.)
    cars=[{...cars[0]!,x:16}];
    expect(runner.clearAt(way,10)).toBe(true);
    cars=[{...cars[0]!,x:10,z:3.4}];
    expect(runner.clearAt(way,10)).toBe(true);
  },120_000);
});
