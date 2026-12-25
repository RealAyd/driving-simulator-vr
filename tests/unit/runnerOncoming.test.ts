import {describe,expect,it} from 'vitest';
import {asDriven,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';

type At={x:number;z:number;heading:number;speed:number};
const still=()=>{},deg=Math.PI/180;
/** What holds the learner's car, driven to where `car` is on its way, with one other car about. */
async function heldBy(id:string,car:At,other:At&{why:string},soon?:(seconds:number)=>{x:number;z:number;heading:number}){
  const route=await asDriven(ALL_ROUTES.find(r=>r.id===id)!),{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
  const scene={car:()=>({...car,steerAngle:0}),actor:()=>undefined,traffic:()=>[{id:'traffic-1',halfWidth:.95,halfLength:2.2,...other}],...(soon?{trafficSoon:(_:string,t:number)=>soon(t)}:{}),setSignal:still,say:still,freeze:still,finished:still,paused:still} as unknown as RunnerScene;
  // (The point of its way nearest the car, going the way the car goes: it passes some places twice.)
  let s=0,at=0,least=Infinity;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z),off=Math.hypot(a.x-car.x,a.z-car.z);
    if(off<least&&((b.x-a.x)*Math.sin(car.heading)-(b.z-a.z)*Math.cos(car.heading))/l>.6){least=off;at=s}
    s+=l;
  }
  // (The questions it has come past are done.)
  const along=(p:{x:number;z:number})=>{let far=0,best=0,off=Infinity;for(let i=1;i<path.length;i++){const a=path[i-1]!;const o=Math.hypot(a.x-p.x,a.z-p.z);if(o<off){off=o;best=far}far+=Math.hypot(path[i]!.x-a.x,path[i]!.z-a.z)}return best};
  const left=route.challenges.filter(c=>c.stages.every(st=>along(c.place[st.id]!.pause.at)>at+20)),runner=new DecisionRunner({...route,challenges:left},path,LEARNER_CAR,scene);
  runner.begin(null);(runner as unknown as {assist:{placedAt(s:number):void}}).assist.placedAt(at);
  const pedals=runner.controls();
  return {by:runner.heldBy,brake:pedals.brake};
}

describe('The learner\'s car and one coming the other way',()=>{
  // Knaresborough 1, pattern 4: at a crawl round a tight corner, off its planned way and turned from it, it drove into one that stood.
  it('stops for one its own body is close to, clear of its planned way as that one is',async()=>{
    const r=await heldBy('knaresborough-1',{x:-759.9,z:-302.7,heading:200*deg,speed:1.7},{x:-760.2,z:-298.3,heading:313*deg,speed:0,why:'learner'});
    expect(r.by).toBe('traffic traffic-1');
    expect(r.brake).toBeGreaterThan(0);
  },60_000);
  // Stafford 2, pattern 4: straight on it would go by half a metre off; round the bend it is on, a hand's width.
  it('slows for one that comes round its bend close by',async()=>{
    const car={x:-339.5,z:226.5,heading:66*deg,speed:6.2},other={x:-329.7,z:223,heading:229*deg,speed:8.3,why:''};
    const round=(t:number)=>t<.4?{x:-331.5,z:224.4,heading:237*deg}:{x:-332-8.3*.87*(t-.3),z:224.6+8.3*.5*(t-.3),heading:240*deg};
    const r=await heldBy('stafford-2',car,other,round);
    expect(r.by).toBe('traffic traffic-1');
    expect(r.brake).toBeGreaterThan(0);
  },60_000);
});

it('an everyday car turning is a second later where it was said it would be',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='stafford-2')!,{place,kerb}=await loadScene(route),learner={pose:{position:{x:-338,y:0,z:260},heading:0},speed:0};
  const traffic=new Traffic(place,{count:30,buses:0,cycles:0,parked:kerb,learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
  const said:Array<{id:string;at:number;x:number;z:number;speed:number;was:number;on:{x:number;z:number}}>=[],off:number[]=[],plain:number[]=[];
  for(let k=0;k<60*60;k++){
    traffic.fixedUpdate(1/60);
    for(const c of traffic.cars){
      if(!c.visible)continue;
      const p=c.pose.position;
      for(const q of said.filter(q=>q.id===c.id&&q.at===k)){
        // (Only those that kept their speed.)
        if(Math.abs(c.speed-q.speed)>.3)continue;
        const bent=Math.abs(Math.atan2(Math.sin(c.pose.heading-q.was),Math.cos(c.pose.heading-q.was)));
        if(bent>.15){off.push(Math.hypot(p.x-q.x,p.z-q.z));plain.push(Math.hypot(p.x-q.on.x,p.z-q.on.z))}
      }
      if(k%30===0&&c.speed>2){const s=traffic.soon(c.id,1)!;said.push({id:c.id,at:k+60,x:s.x,z:s.z,speed:c.speed,was:c.pose.heading,on:{x:p.x+Math.sin(c.pose.heading)*c.speed,z:p.z-Math.cos(c.pose.heading)*c.speed}})}
    }
  }
  const middle=(all:number[])=>all.sort((a,b)=>a-b)[all.length>>1]!;
  expect(off.length).toBeGreaterThan(100);
  expect(middle(off)).toBeLessThan(.15);
  // (Straight on from its heading it is a long way out.)
  expect(middle(plain)).toBeGreaterThan(3*middle(off));
},120_000);
