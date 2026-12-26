import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

/** The learner's car does not pass a cyclist: one rode along in front of it for up to six minutes at a time (Durham 2, Browney Lane). */
describe('a cyclist who has long led the learner\'s car',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,line:number[][])=>({...structuredClone(like),id,name:id,oneway:false,speedLimitMph:30,ends:undefined,centreline:line.map(([x,z])=>({x:x!,z:z!}))});
  // East along the main road; side roads to the north (the left) and the south, each long and joined up at their far ends, so that they lead on.
  const town=(sides:Array<[number,-1|1]>,close=false)=>({...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],spawn:{position:{x:0,y:0,z:-60},headingDeg:180},
    roads:[road('main',[[0,0],[1500,0]]),...sides.map(([x,z],i)=>road(`side-${i}`,[[x,0],[x,z*300]])),
      ...([-1,1] as const).filter(z=>!close&&sides.some(s=>s[1]===z)).flatMap(z=>[road(`far-${z}`,[[0,z*300],[1500,z*300]]),road(`w-${z}`,[[0,0],[0,z*300]]),road(`e-${z}`,[[1500,0],[1500,z*300]])])]}) as unknown as Location;
  type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:{lane:number;points:Array<{x:number;z:number}>;exit?:unknown;lengths:number[]};s:number;turnsOff?:unknown};
  type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location;rand():number};
  /** The learner's car follows 12 m behind a cyclist from x = 100, its way along the main road: where the cyclist left that, if it did, the signal and the seconds. */
  const drive=(sides:Array<[number,-1|1]>,seconds:number,options:{far?:boolean;close?:boolean;quiet?:{x:number;z:number;radius:number}}={})=>{
    const place=town(sides,options.close),path=Array.from({length:601},(_,i)=>({x:i*2.5,z:-1.65})),learner={pose:{position:{x:88,y:0,z:-1.65},heading:Math.PI/2},speed:5};
    const traffic=new Traffic(place,{count:1,buses:0,cycles:1,parked:[],learner:()=>learner,seed:3,ways:()=>[],keepClear:()=>options.quiet?[options.quiet]:[],learnerWay:()=>({path,s:learner.pose.position.x}),oncoming:true,careful:true,motorbikes:false,range:900}),inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!;let leg=d.leg;
    // (Its way may turn off by chance: one that does not.)
    for(let k=0;k<60;k++){leg=inside.legOf(inside.location.roads[0],1,undefined,'cycle');if(!leg.exit)break}
    Object.assign(d,{leg,next:null,upcoming:undefined,s:100,lat:leg.lane,waited:0});d.car.visible=true;d.car.speed=5;inside.place(d);
    let drawn=0;const rand=inside.rand.bind(traffic);inside.rand=()=>{drawn++;return rand()};
    let left:{x:number;t:number;side:number}|null=null,signal='off',signalled=0,acted=false;
    for(let t=0;t<seconds&&!left;t+=1/60){
      const p=d.car.pose.position;
      learner.pose={position:{x:options.far?p.x-70:p.x-12,y:0,z:-1.65},heading:Math.PI/2};
      traffic.fixedUpdate(1/60);
      if(d.turnsOff&&!acted){acted=true}
      if(d.car.indicating!=='off'&&d.car.indicating){signal=d.car.indicating;signalled+=1/60}
      if(Math.abs(d.car.pose.position.z)>8)left={x:d.car.pose.position.x,t,side:Math.sign(d.car.pose.position.z)};
    }
    return {left,signal,signalled,acted,drawn,x:d.car.pose.position.x};
  };
  it('takes the next side road on the left, signalling',()=>{
    const r=drive([[250,-1],[500,-1],[700,-1]],150);
    expect(r.left).not.toBeNull();
    // (Led from x = 100 at some 5 to 7 m/s: past the first, by the second or the third.)
    expect([500,700].some(x=>Math.abs(r.left!.x-x)<12)).toBe(true);
    expect(r.left!.side).toBe(-1);expect(r.left!.t).toBeGreaterThan(45);
    expect(r.signal).toBe('left');expect(r.signalled).toBeGreaterThan(2);
  });
  it('by the only one there is, a good way on',()=>{
    expect(Math.abs(drive([[600,-1]],150).left!.x-600)).toBeLessThan(12);
    // (A long cul-de-sac.)
    expect(Math.abs(drive([[600,-1]],150,{close:true}).left!.x-600)).toBeLessThan(12);
  });
  it('not across the car to the right, not where it has not led, not at a junction kept clear; and nothing is drawn by lot for it',()=>{
    for(const [name,r] of [['right',drive([[500,1],[700,1]],110)],['not led',drive([[500,-1],[700,-1]],110,{far:true})],['kept clear',drive([[600,-1]],100,{quiet:{x:600,z:0,radius:20}})]] as const){
      expect(r.left,name).toBeNull();expect(r.acted,name).toBe(false);expect(r.drawn,name).toBe(0);
    }
  });
});
