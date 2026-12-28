import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import goodmayesJson from '../../content/locations/goodmayes.json';
import {loadScene} from './decisionDrive';

/** An everyday car put on the road ahead of the learner got to the parked van first and met the question's own car there: the learner stood behind it as
 * the question came, one drive in three (Dorchester 3, Nottingham Colwick 2). */
describe('everyday traffic on the learner\'s way to a parked van with somebody coming',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,line:number[][])=>({...structuredClone(like),id,name:id,oneway:false,speedLimitMph:30,ends:undefined,centreline:line.map(([x,z])=>({x:x!,z:z!}))});
  // The learner's road runs east; side roads both sides of it, joined up at their far ends.
  const sides=[250,400,550,700];
  const town={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],spawn:{position:{x:0,y:0,z:-60},headingDeg:180},
    roads:[road('main',[[0,0],[1200,0]]),...[0,...sides,1200].flatMap(x=>[-1,1].map(z=>road(`side-${x}-${z}`,[[x,0],[x,z*200]]))),...[-1,1].map(z=>road(`far-${z}`,[[0,z*200],[1200,z*200]]))]} as unknown as Location;
  const path=Array.from({length:481},(_,i)=>({x:i*2.5,z:-1.65}));
  /** The learner drives from x = 100 to 640 at 9 m/s, the van at 700: how many cars were ever ahead of it going its way within 200 m, and how many came the other way. */
  const drive=(seed:number,meets:number|undefined)=>{
    const learner={pose:{position:{x:100,y:0,z:-1.65},heading:Math.PI/2},speed:9},ahead=new Set<string>(),coming=new Set<string>();
    const traffic=new Traffic(town,{count:14,buses:0,cycles:0,parked:[],learner:()=>learner,seed,ways:()=>[],keepClear:()=>[],learnerWay:()=>({path,s:learner.pose.position.x,...meets===undefined?{}:{meets}}),oncoming:true,careful:true,motorbikes:false,range:300});
    for(;learner.pose.position.x<640;learner.pose={...learner.pose,position:{x:learner.pose.position.x+9/60,y:0,z:-1.65}}){
      traffic.fixedUpdate(1/60);
      for(const c of traffic.cars)if(c.visible&&Math.abs(c.pose.position.z)<4){const on=c.pose.position.x-learner.pose.position.x,east=Math.sin(c.pose.heading);if(on>0&&on<200&&Math.abs(east)>.9)(east>0?ahead:coming).add(c.id)}
    }
    return {ahead:ahead.size,coming:coming.size};
  };
  const all=(meets:number|undefined)=>[1,2,3,4,5,6].map(seed=>drive(seed,meets)).reduce((a,b)=>({ahead:a.ahead+b.ahead,coming:a.coming+b.coming}));
  it('does not go ahead of the learner, and still comes the other way',()=>{
    expect(all(undefined).ahead).toBeGreaterThan(3);
    const meets=all(700);
    expect(meets.ahead).toBe(0);
    expect(meets.coming).toBeGreaterThan(3);
  },120_000);
  type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:{points:Array<{x:number;z:number}>;lengths:number[];lane:number}};
  type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location};
  /** One comes up a side road at x = 400 as the learner stands at 330, one way: the seconds until it is out on the learner's road going east (60: it is not). */
  const out=(meets:number|undefined,more:{going?:boolean;behind?:boolean}={})=>{
    const learner={pose:{position:{x:330,y:0,z:-1.65},heading:Math.PI/2},speed:0};
    const traffic=new Traffic({...town,roads:town.roads.filter(r=>r.id!=='side-400--1').map(r=>r.id==='main'?{...r,oneway:true}:r)},{count:more.behind?2:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:2,ways:()=>[],keepClear:()=>[],learnerWay:()=>({path,s:learner.pose.position.x,...meets===undefined?{}:{meets}}),oncoming:true,careful:true,motorbikes:false,range:300}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,side=inside.location.roads.find(r=>r.id==='side-400-1')!,leg=inside.legOf(side,-1,undefined,'car');
    Object.assign(d,{leg,next:null,upcoming:undefined,s:leg.lengths.at(-1)!-(more.going?14:40),lat:leg.lane,waited:0});d.car.visible=true;d.car.speed=more.going?1:5;inside.place(d);
    // (It has stood at its own line and is on its way; or another comes up behind it.)
    if(more.going)d.atLine='going';
    const next=inside.drivers[1];if(next){Object.assign(next,{leg:inside.legOf(side,-1,undefined,'car'),next:null,upcoming:undefined,s:leg.lengths.at(-1)!-52,lat:leg.lane,waited:0});next.car.visible=true;next.car.speed=5;inside.place(next)}
    for(let t=0;t<60;t+=1/60){traffic.fixedUpdate(1/60);if(!d.car.visible)return -1;if(Math.abs(d.car.pose.position.z)<4&&Math.sin(d.car.pose.heading)>.9)return t}
    return 60;
  };
  it('gives way coming out of a side road just ahead, but not for ever',()=>{
    expect(out(700)).toBeGreaterThan(out(undefined)+15);
    expect(out(700)).toBeLessThan(60);
    expect(out(700,{going:true})).toBeGreaterThan(20);
    const queued=out(700,{behind:true});
    expect(queued).toBeGreaterThan(out(undefined,{behind:true})+5);expect(queued).toBeLessThan(out(700)-10);
  });
  for(const [id,questions,from] of [['sheffield-handsworth-2',['retford-meeting'],'a parked van'],['monmouth-2',['monk-meeting','dixton-bus'],'a parked van and a bus at its stop']] as const)
    it(`is told of the question from the end of the one before it, and of no other (${from}, ${id})`,async()=>{
      const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),way=decisionPath(place,route,keepClear)!;
      const none=()=>{},runner=new DecisionRunner(route,way,LEARNER_CAR,{actor:()=>undefined,car:()=>({x:way[0]!.x,z:way[0]!.z,heading:0,speed:0,steerAngle:0}),setSignal:none,say:none,freeze:none} as unknown as RunnerScene),at=runner as unknown as {challenge:number;s(p:{x:number;z:number}):number};
      const told=route.challenges.map((c,i)=>{at.challenge=i;return [c.id,runner.way()!.meets] as const}).filter(q=>q[1]!==undefined);
      expect(told.map(q=>q[0])).toEqual(questions);
      for(const [name,meets] of told){const c=route.challenges.find(q=>q.id===name)!,past=meets!-at.s(c.place[c.stages[0]!.id]!.pause.at);expect(past).toBeGreaterThan(9);expect(past).toBeLessThan(81)}
    },60_000);
});
