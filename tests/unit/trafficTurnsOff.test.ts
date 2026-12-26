import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Pose} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

// A turn starts from the middle of the road, in one step: with the learner's car just coming by the other way, the turning car's back end
// was across its lane at once, the learner 8 m off at 11 m/s, and the two touched (Tolworth 3, Brentwood 1, Bodmin 4, Sidcup 2, Bedford 1).
describe('everyday traffic turning off its road as the learner comes by the other way',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,at:ReadonlyArray<readonly [number,number]>)=>({...structuredClone(like),id,name:id==='side'?'side':'main',oneway:false,speedLimitMph:30,ends:undefined,centreline:at.map(([x,z])=>({x,z}))});
  const place=(...roads:ReturnType<typeof road>[])=>({...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],roads,spawn:{position:{x:0,y:0,z:0},headingDeg:270}} as unknown as Location);
  type Leg={road:{id:string}|null;exit?:{road:{id:string}};lane:number;lengths:number[];points:Array<{x:number;z:number}>};
  type Inside={location:{roads:Array<{id:string}>};drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number}>;legOf(r:unknown,dir:1|-1):Leg;waysOn(l:Leg,kind:string):Array<{make():Leg}>;place(d:unknown):void};
  const half=(way:1|-1)=>[road('west',[[-200,0],[0,0]]),road('east',[[0,0],[200,0]]),road('side',[[0,0],[0,120*way]])];
  const through=(way:1|-1)=>[road('west',[[-200,0],[200,0]]),road('side',[[0,0],[0,120*way]])];
  /** One going east at 3.5 m/s, 4 m short of its turn; the learner comes the other way, 11 m/s, `from` metres beyond the turn. How near
   * the two came, and when it had turned (s). */
  const turn=(roads:ReturnType<typeof road>[],from:number,speed=11)=>{
    const learner={pose:{position:{x:from,y:0,z:1.6},heading:-Math.PI/2} as Pose,speed};
    const traffic=new Traffic(place(...roads),{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,seed:1,careful:true,oncoming:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const west=inside.location.roads.find(r=>r.id==='west')!,d=inside.drivers[0]!;
    let leg:Leg|undefined;
    for(let k=0;k<60&&!leg;k++)leg=([1,-1] as const).map(way=>inside.legOf(west,way)).find(l=>l.points.at(-1)!.x>l.points[0]!.x&&(roads.length>2||l.exit?.road.id==='side'));
    const side=inside.waysOn(leg!,'car').map(o=>o.make()).find(l=>l.road?.id==='side');
    Object.assign(d,{leg,next:null,upcoming:leg!.exit?undefined:side,s:leg!.lengths.at(-1)!-4,lat:leg!.lane,waited:0,atLine:'going',deadEnd:undefined});d.car.visible=true;d.car.speed=3.5;inside.place(d);
    let near=Infinity,turned=NaN;
    for(let t=0;t<20;t+=1/60){
      learner.pose.position.x-=learner.speed/60;
      traffic.fixedUpdate(1/60);
      const p=d.car.pose.position,h=d.car.pose.heading,[hx,hz]=Math.abs(Math.sin(h))>.7?[2.15,.9]:[.9,2.15];
      near=Math.min(near,Math.hypot(Math.max(0,Math.abs(p.x-learner.pose.position.x)-2.15-hx),Math.max(0,Math.abs(p.z-learner.pose.position.z)-.9-hz)));
      if(Number.isNaN(turned)&&Math.abs(p.z)>8){turned=t;break}
    }
    return {near,turned};
  };
  for(const [what,roads] of [['right, at the end of its road',half(1)],['left, at the end of its road',half(-1)],['right, part-way along',through(1)],['left, part-way along',through(-1)]] as const){
    it(`lets it by first: ${what}`,()=>{
      for(const from of [12,16,20,24,28]){
        const r=turn(roads,from);
        expect(r.near,`the learner ${from} m beyond the turn: room`).toBeGreaterThan(.5);
        expect(r.turned,`the learner ${from} m beyond the turn: it turns after`).toBeGreaterThan(0);
      }
    });
    it(`does not wait for one far off, or standing: ${what}`,()=>{
      expect(turn(roads,150).turned).toBeLessThan(6);
      expect(turn(roads,30,0).turned).toBeLessThan(8);
    });
  }
  it('does not turn round on the spot along a few metres of road with one junction at both its ends',()=>{
    const traffic=new Traffic(place(road('west',[[-200,0],[0,0]]),road('east',[[0,0],[200,0]]),road('scrap',[[0,0],[1.8,1.8]])),{count:0,buses:0,cycles:0,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0} as Pose,speed:0}),seed:1,range:400}),inside=traffic as unknown as Inside;
    const west=inside.location.roads.find(r=>r.id==='west')!,leg=([1,-1] as const).map(way=>inside.legOf(west,way)).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
    expect(inside.waysOn(leg,'car').map(o=>o.make().road!.id)).toEqual(['east']);
  });
});
