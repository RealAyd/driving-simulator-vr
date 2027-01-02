import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

/** Southampton (Maybush) 6, the Windermere Avenue mini-roundabout: a car let through the circles kept clear, as its lane and the way of the
 * question's own car were 3 m apart, went out round a car parked past the ring and stood in that one's way; the learner waited for both. */
describe('The way of an everyday car through a junction kept clear, with cars parked along it',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const main={...structuredClone(like),id:'main',name:'main',oneway:false,speedLimitMph:30,ends:undefined,centreline:[[-200,0],[0,0],[200,0]].map(([x,z])=>({x,z}))};
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],roads:[main],spawn:{position:{x:0,y:0,z:-60},headingDeg:180}} as unknown as Location;
  type P={x:number;z:number};
  type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:{lane:number;points:P[]};s:number;lat:number;goes?:string};
  type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location;goesOn(d:Driver,l:unknown):boolean;afresh():void};
  // (Going east its own side is the north, z below 0; the question's own car comes the other way, west, in the middle of its lane.)
  const own=Array.from({length:50},(_,i)=>({x:60-2*i,z:1.5,t:i/4,own:true}));
  const setUp=(parked:Array<P&{heading:number;halfWidth:number;halfLength:number}>,ways:Array<P&{t:number;own?:boolean}>=own)=>{
    const learner={pose:{position:{x:0,y:0,z:-60},heading:Math.PI},speed:0};
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>learner,seed:1,ways:()=>ways,keepClear:()=>ways.length?[{x:0,z:0,radius:30}]:[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400});
    const inside=traffic as unknown as Inside;
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,leg=([1,-1] as const).map(dir=>inside.legOf(inside.location.roads[0],dir,undefined,'car')).find(l=>l.points.at(-1)!.x>l.points[0]!.x)!;
    Object.assign(d,{leg,next:null,upcoming:undefined,s:150,lat:leg.lane,waited:0,goes:undefined});d.car.visible=true;d.car.speed=8;inside.place(d);inside.afresh();
    return {traffic,inside,d,learner,lane:leg.lane};
  };
  const at=(x:number)=>({x,z:-3,heading:Math.PI/2,halfWidth:.95,halfLength:2.3});
  const goes=(parked:Parameters<typeof setUp>[0],ways=own)=>{const {inside,d,learner}=setUp(parked,ways);inside.goesOn(d,learner);return d.goes};
  it('its lane alone is far enough from the way of the question\'s own car: it goes on',()=>expect(goes([])).toBe('never'));
  it('it has to go out round a parked car into that way: it does not',()=>expect(goes([at(10)])).toBe('meets'));
  it('against the learner\'s own way it is judged by its lane, as ever: met so, the two give way to one another',()=>expect(goes([at(10)],own.map(q=>({...q,own:false})))).toBe('never'));
  it('one parked where the question\'s own does not come changes nothing',()=>expect(goes([at(120)])).toBe('never'));
  it('one parked on the other side of the road changes nothing',()=>expect(goes([{...at(10),z:3.4}])).toBe('never'));
  it('it is worked out as it is driven: as far out, by the parked car',()=>{
    const parked=[at(10)],{traffic,inside,d,lane}=setUp(parked,[]);
    const way=(inside as unknown as {wayAhead(d:Driver,reach:number,size?:{halfWidth:number;halfLength:number}):Array<P&{out?:P}>}).wayAhead(d,95,d.car);
    const worked=Math.max(...way.map(p=>(p.out??p).z));let driven=-Infinity,x=d.car.pose.position.x;
    for(let k=0;k<20*60&&x<60;k++){traffic.fixedUpdate(1/60);x=d.car.pose.position.x;driven=Math.max(driven,d.car.pose.position.z)}
    expect(x).toBeGreaterThan(30);
    expect(driven).toBeGreaterThan(-lane+.5);
    expect(Math.abs(worked-driven)).toBeLessThan(.15);
    // (And back in its lane well past it.)
    expect(way.at(-1)!.out).toBeUndefined();
  });
});
