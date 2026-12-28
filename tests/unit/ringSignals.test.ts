import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {decisionPath,ringWays} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {drive,loadScene} from './decisionDrive';
import {actorDefs} from '../../src/decision/actors';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import type {PassingVehicleActorDef} from '../../src/contracts';

const node=(m:string)=>import(/* @vite-ignore */ m);
/** The point `s` metres along a path, and the way it goes there. */
function along(path:readonly Vec2[],s:number){
  let a=path[0]!,b=path[1]!;
  for(let i=1;i<path.length;i++){
    a=path[i-1]!;b=path[i]!;
    const l=Math.hypot(b.x-a.x,b.z-a.z);
    if(s<=l||i===path.length-1)return {x:a.x+(b.x-a.x)*s/(l||1),z:a.z+(b.z-a.z)*s/(l||1),heading:Math.atan2(b.x-a.x,a.z-b.z)};
    s-=l;
  }
  return {...a,heading:0};
}

// Roundabouts driven between two scenarios, where nobody asks the learner for the signal: the car gave none on the way in.
describe("the learner's car signals for its exit at every roundabout",()=>{
  it.each([
    // Route, where on its way (metres), its exit, the signal on the way in, and whether it changes to the left to leave.
    ['haddington-1',1258,1,'left',false],
    ['elgin-1',553,1,null,true],
    ['swindon-1',930,2,null,true],
    ['yeovil-1',1835,2,'right',true],
    ['weston-super-mare-1',1248,3,'right',true],
  ] as const)('%s, %d m on: exit %d, %s on the way in',async(id,at,exit,approach,leaves)=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const route=ALL_ROUTES.find(r=>r.id===id)!,place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${route.scene}.json.gz`)).toString()).location);
    prepareRoundabouts(place);
    const path=decisionPath(place,route,[])!,ways=ringWays(place,path),way=ways.find(w=>Math.abs(w.on-at)<15)!;
    expect(way,`a roundabout ${at} m on`).toBeDefined();
    expect([way.exit,way.approach,way.left!==undefined]).toEqual([exit,approach,leaves]);

    // Driven past it: what the car's signal is, metre by metre.
    let s=way.signal-5,signal='off';const still=()=>{};
    const scene={car:()=>({...along(path,s),speed:8,steerAngle:0}),actor:()=>undefined,traffic:()=>[],junctions:()=>[],setSignal:(v:string)=>{signal=v},say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene,ways) as unknown as {phase:string;assist:{placedAt(s:number):void};update():void;begin(s:number|null):void};
    runner.begin(null);
    const shown=new Map<number,string>();
    for(;s<way.off+12;s++){runner.phase='drive';runner.assist.placedAt(s);runner.update();shown.set(Math.round(s-way.on),signal)}
    const said=(m:number)=>shown.get(Math.round(m));
    expect(said(-3),'at the line').toBe(approach??'off');
    expect(said(way.off-way.on),'as it leaves').toBe('left');
    expect(said(way.off-way.on+10),'once it has left').toBe('off');
  },60_000);

  // "Follow the road ahead", for someone crossing 41 to 45 m before a roundabout, and the car's lamp flashed for it already.
  it.each([
    ['ipswich-1','central-west-pedestrian','left'],
    ['weston-super-mare-1','hildesheim-crossing','right'],
  ] as const)('%s, %s: not until that question is answered',async(id,challenge,side)=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const route=ALL_ROUTES.find(r=>r.id===id)!,place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${route.scene}.json.gz`)).toString()).location);
    prepareRoundabouts(place);
    const path=decisionPath(place,route,[])!,ways=ringWays(place,path),c=route.challenges.findIndex(q=>q.id===challenge);
    let s=0,signal='off';const still=()=>{};
    const scene={car:()=>({...along(path,s),speed:8,steerAngle:0}),actor:()=>undefined,traffic:()=>[],junctions:()=>[],setSignal:(v:string)=>{signal=v},say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene,ways) as unknown as {phase:string;challenge:number;released:boolean;s(p:Vec2):number;assist:{placedAt(s:number):void};update():void;begin(s:number|null):void};
    runner.begin(null);
    const places=route.challenges[c]!.place,last=Math.max(...Object.values(places).map(p=>runner.s(p.pause.at)));
    const way=ways.find(w=>w.on>last)!;
    expect(way.signal,'the question lies in the stretch the signal is for').toBeLessThanOrEqual(last+1);
    const to=(end:number,released:boolean)=>{for(;s<end;s++){runner.phase='drive';runner.challenge=c;runner.released=released;runner.assist.placedAt(s);runner.update()}};
    s=way.signal-5;to(last,false);
    expect(signal,'at the question').toBe('off');
    to(last+2,true);
    expect(signal,'as soon as it is answered').toBe(side);
  },60_000);
});

// Lights that have just turned green with nobody there: nothing is asked, the car goes by itself, and nothing took its signal off after the turn.
describe('the signal for a turn at lights goes off after it',()=>{
  it('airdrie-1: off again at the next question, 300 m on along the road',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='airdrie-1')!,d=await drive({},null,0,undefined,route);
    const at=(challenge:string)=>d.pauses.filter(p=>p.at.challenge.id===challenge).map(p=>p.signal);
    expect(d.signals[d.signals.indexOf('right')+1],'after the turn it is given for').toBe('off');
    expect(at('deedes-crossing')).toEqual(['off']);
  },120_000);
});

// Its own road bends, and it goes on along it: the oncoming car signalled right 35 m before the bend and drove straight on past the turning.
describe("a set's car that keeps to its road round a bend does not signal",()=>{
  it.each([['lairg-1','manse-right-car'],['oswestry-1','roft-emerge-car'],['taunton-1','oncoming-car']] as const)('%s, %s',(id,who)=>{
    const def=actorDefs(ALL_ROUTES.find(r=>r.id===id)!).find(d=>d.id===who)! as PassingVehicleActorDef;
    const car=new PassingVehicle(def,()=>({pose:{position:{x:1e6,y:0,z:1e6},heading:0},halfWidth:.9,halfLength:2.15,speed:0}));
    car.setTiming(0);car.reset();const seen=new Set<string>();
    for(let i=0;i<60*60;i++){car.fixedUpdate(1/60);seen.add(car.indicating)}
    expect(car.travelled).toBeGreaterThan(140);expect([...seen]).toEqual(['off']);
  });
});

// A road in line with a piece of a ring far away was taken for a few metres of that ring: the car signalled left there, to leave it.
describe('a roundabout on the way is one the car goes round',()=>{
  it.each(['hendon-london-1','hendon-london-6','grantham-somerby-3','leighton-buzzard-stanbridge-road-1'])('%s',async id=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,ways=ringWays(place,path);
    expect(ways.length).toBeGreaterThan(0);
    // (`from` is on the ring, a little before the way in.)
    for(const w of ways){const p=along(path,w.on);expect(Math.hypot(p.x-w.from.x,p.z-w.from.z),`${id} at ${Math.round(w.on)} m`).toBeLessThan(60)}
  },120_000);
});
