import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {decisionPath,junctionDiscs,rightWays,ringWays} from '../../src/decision/plan';
import {ringGiveWay} from '../../src/decision/ringGiveWay';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {onRing,pointAt,project} from '../../src/world/roundaboutLanes';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';

const node=(m:string)=>import(/* @vite-ignore */ m);
/** A route's scene as the app has it, and its way (without the parked cars). */
async function routeOf(id:string){
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const route=ALL_ROUTES.find(r=>r.id===id)!;
  const place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${route.scene}.json.gz`)).toString()).location);
  prepareRoundabouts(place);
  return {route,place,path:decisionPath(place,route,[])!};
}
/** The point `s` metres along a path. */
function along(path:readonly Vec2[],s:number):Vec2{
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    if(s<=l||i===path.length-1)return {x:a.x+(b.x-a.x)*s/(l||1),z:a.z+(b.z-a.z)*s/(l||1)};
    s-=l;
  }
  return path[0]!;
}

describe("giving way at a roundabout bigger than a mini",()=>{
  // Oban's Argyll Square, Salisbury and Morden: rings that are not round, where the car at its line was inside the circle
  // round the ring, taken to be on it already, and pulled out on whoever came round.
  it.each(['oban-1','salisbury-2','morden-london-2'])('%s: at the line it waits for who would reach its way in, and for nobody else',async id=>{
    const {place,path}=await routeOf(id),rings=junctionDiscs(place).flatMap(j=>j.ring?[j.ring]:[]),ways=ringWays(place,path);
    expect(ways.length).toBeGreaterThan(1);
    for(const w of ways){
      const ring=rings.find(r=>onRing(r,along(path,w.on+1.5),.5))!,enter=project(ring,along(path,w.on)).along,where=`${id} at ${Math.round(w.on)} m`;
      const other=(back:number,speed:number,more={})=>{const p=pointAt(ring,enter-back,0);return {id:'other',x:p.x,z:p.z,heading:Math.atan2(p.dir.x,-p.dir.z),speed,...more}};
      const asks=(nose:number,q:ReturnType<typeof other>|null,waits=false)=>{const s=w.on-nose-2.15,p=along(path,s);return ringGiveWay(ring,d=>along(path,s+d),{...p,halfLength:2.15},q?[q]:[],()=>waits)};
      expect(asks(1.5,null),where).toBeNull();
      expect(asks(1.5,other(12,6))?.by,`${where}: one coming round, 12 m from its way in`).toBe('other');
      expect(asks(12,other(12,6))?.by,`${where}: seen on the way to the line`).toBe('other');
      expect(asks(1.5,other(-9,6)),`${where}: one that has gone by`).toBeNull();
      if(ring.length>70)expect(asks(1.5,other(ring.length*.55,6)),`${where}: one on the far side`).toBeNull();
      expect(asks(1.5,other(12,6,{goingBy:true})),`${where}: one whose way never comes there`).toBeNull();
      expect(asks(1.5,other(4,0),true),`${where}: one standing, waiting for the car`).toBeNull();
      expect(asks(-1.2,other(12,6)),`${where}: with its nose on the roundabout, on it goes`).toBeNull();
    }
  });
});

describe('the answer to go, at a roundabout',()=>{
  it('is not asked with someone coming round to the car, whichever way out they take (Aberdeen South 1, the Wellington Road roundabout: an orange van)',async()=>{
    const {route,place,path}=await routeOf('aberdeen-south-cove-1'),discs=junctionDiscs(place),w=ringWays(place,path)[0]!,p=along(path,w.on-2.6),still=()=>{};
    const ring=discs.flatMap(j=>j.ring?[j.ring]:[]).find(r=>onRing(r,along(path,w.on+1.5),.5))!,enter=project(ring,along(path,w.on)).along;
    const across=(back:number)=>{
      const q=pointAt(ring,enter-back,0),other={id:'other',x:q.x,z:q.z,heading:Math.atan2(q.dir.x,-q.dir.z),speed:6,goingBy:true},on=along(path,w.on);
      const scene={car:()=>({...p,heading:Math.atan2(on.x-p.x,p.z-on.z),speed:0,steerAngle:0}),actor:()=>undefined,traffic:()=>[other],junctions:()=>discs,setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
      const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
      runner.begin(0);(runner as unknown as {assist:{placedAt(s:number):void}}).assist.placedAt(w.on-2.6);
      return (runner as unknown as {comesAcross():boolean}).comesAcross();
    };
    for(const back of [12,20])expect(across(back),`${back} m round`).toBe(true);
    expect(across(-20)).toBe(false);
    expect(across(ring.length*.55)).toBe(false);
  });
});

describe('the answer to go, with something long',()=>{
  it('is not asked while the tail of a bus is still across the way, its middle gone by (Grantham 4: "the way was clear")',async()=>{
    const {route}=await routeOf('brentwood-1'),path=[{x:0,z:0},{x:0,z:-200}],still=()=>{};
    const across=(past:number,halfLength:number)=>{
      const bus={id:'other',x:past,z:-10,heading:Math.PI/2,speed:5,halfLength};
      const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,traffic:()=>[bus],setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
      return (new DecisionRunner(route,path,LEARNER_CAR,scene) as unknown as {comesAcross():boolean}).comesAcross();
    };
    expect(across(-15,2.2)).toBe(true);
    expect(across(4,2.2)).toBe(false);
    expect(across(4,5.8)).toBe(true);
    expect(across(9,5.8)).toBe(false);
  });
});

describe('the answer to go, at a side road',()=>{
  it("is not asked with someone turning across the car's nose, and is with one turning away (Enfield Innova 2, Queen's Drive: it had stood waiting to turn)",async()=>{
    const {route}=await routeOf('brentwood-1'),path=Array.from({length:81},(_,i)=>({x:0,z:-5*i})),still=()=>{};
    const across=(other:{x:number;z:number;heading:number;speed:number;halfLength?:number},way:{x:number;z:number}[])=>{
      const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,traffic:()=>[{id:'other',...other}],trafficWay:()=>way,junctions:()=>[],setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
      const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
      runner.begin(0);(runner as unknown as {assist:{placedAt(s:number):void}}).assist.placedAt(0);
      return (runner as unknown as {comesAcross():boolean}).comesAcross();
    };
    // (Facing the car, over to its right; turning to its own right it comes across, 6 m ahead.)
    const facing={x:4,z:-13,heading:Math.PI,speed:2.7},right=[{x:4,z:-13},{x:4,z:-11},{x:3.4,z:-9},{x:2,z:-7.6},{x:0,z:-7},{x:-3,z:-7}];
    expect(across(facing,right)).toBe(true);
    expect(across(facing,[{x:4,z:-13},{x:4,z:-9},{x:4,z:-1}]),'going straight on').toBe(false);
    expect(across(facing,[{x:4,z:-13},{x:4.6,z:-11},{x:7,z:-9.5},{x:12,z:-9}]),'turning away').toBe(false);
    // (Pointing at the car's way, but turning off before it.)
    const at={x:9,z:-8,heading:-Math.PI/2,speed:4};
    expect(across(at,[])).toBe(true);
    expect(across(at,[{x:9,z:-8},{x:7,z:-8.6},{x:6,z:-11},{x:6,z:-16}]),'turning off short of it').toBe(false);
    expect(across({x:-4,z:-8,heading:-Math.PI/2,speed:4,halfLength:6},[{x:-4,z:-8},{x:-10,z:-8}]),'its tail still across').toBe(true);
  });
});

describe('the start of a test',()=>{
  it("is the start of the car's way, though a later part of it comes by the same place (Carmarthen 1 asked every question there)",async()=>{
    const {route}=await routeOf('brentwood-1'),{x,z}=route.start;
    // (Out, round and back: the last piece, run on, passes nearer the start than the start of the way itself.)
    const path=[{x,z:z+1.8},{x:x+300,z:z+1.8},{x:x+300,z:z+200},{x:x+150,z:z+200},{x:x+75,z:z+100}],still=()=>{};
    const scene={car:()=>({x,z,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
    runner.begin(null);
    expect((runner as unknown as {carS():number}).carS()).toBeLessThan(5);
  });
});

describe('who a question at a roundabout shows',()=>{
  it('is the car still to come, though its way goes on round where the learner goes later; once it has gone by, where the next would come from (Bury St Edmunds 1)',async()=>{
    const {route,path}=await routeOf('bury-st-edmunds-1'),n=route.challenges.findIndex(c=>c.id==='kings-roundabout'),c=route.challenges[n]!,place=c.place['approach']!,user=route.actors.find(a=>a.id===place.when!.actor)!;
    const near=(line:readonly Vec2[],q:Vec2)=>{let best=Infinity,at=0;for(let s=0;s<400;s+=.5){const p=along(line,s),d=Math.hypot(p.x-q.x,p.z-q.z);if(d<best){best=d;at=s}}return at};
    const from=near(user.path,place.when!.at),{x,z}=place.pause.at,still=()=>{},shown=(travelled:number)=>{
      const at=along(user.path,travelled),actor={pose:{position:at},started:true,travelled,path:user.path,setTiming:still,reset:still,present:true,speed:user.speed};
      const scene={car:()=>({x,z,heading:0,speed:0,steerAngle:0}),actor:(id:string)=>id===user.id?actor:undefined,setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
      const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
      runner.begin(null,n);runner.assist.placedAt((runner as unknown as {s(p:Vec2):number}).s(place.pause.at));
      const s=runner.subject()!;
      return Math.hypot(s.at.x-at.x,s.at.z-at.z);
    };
    expect(shown(from)).toBeLessThan(1);
    expect(shown(from+45)).toBeGreaterThan(20);
  });
});

describe('the way from the right at a roundabout, for the picture to keep',()=>{
  it.each([['mallaig-1',1],['pembroke-dock-3',1],['salisbury-2',2],['dumfries-1',1]] as const)('%s: from the car\'s way in back round it and out along another road, never the one it comes by',async(id,least)=>{
    const {place,path}=await routeOf(id),ways=rightWays(place,path);
    expect(ways.length).toBeGreaterThanOrEqual(least);
    for(const w of ringWays(place,path))expect(ways.some(r=>Math.abs(r.on-w.on)<12),`${id}: the roundabout at ${Math.round(w.on)} m`).toBe(true);
    for(const {on,way} of ways){
      const at=along(path,on),before=along(path,Math.max(0,on-10)),l=Math.hypot(at.x-before.x,at.z-before.z)||1,rx=-(at.z-before.z)/l,rz=(at.x-before.x)/l,where=`${id} at ${Math.round(on)} m`;
      expect(Math.hypot(way[0]!.x-at.x,way[0]!.z-at.z),where).toBeLessThan(14);
      const end=way.at(-1)!;
      expect(Math.min(...Array.from({length:20},(_,i)=>along(path,Math.max(0,on-6-i))).map(p=>Math.hypot(p.x-end.x,p.z-end.z))),where).toBeGreaterThan(4.5);
      // (Round it to the right of the car's way in.)
      const round=way[Math.min(1,way.length-1)]!;
      expect((round.x-at.x)*rx+(round.z-at.z)*rz,where).toBeGreaterThan(-1);
    }
  });
});
