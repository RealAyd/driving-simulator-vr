import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {decisionPath,ringWays} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';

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
});
