import {expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';

type P={x:number;z:number};
it('the lane the learner joins is kept clear of who goes along it, not of the other lane of the road turned off (Craigavon 1, Charlestown Road)',async()=>{
  const {place}=await loadScene(ALL_ROUTES[0]!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  let told:Array<P&{t:number;h?:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:4,ways:()=>told,learnerWay:()=>null,careful:true,oncoming:true,range:20_000}) as unknown as
    {now:{ways?:unknown};meeting(way:Array<P&{dir:P;d:number;v:number}>,car:{halfWidth:number;halfLength:number},now:number,cruise:number):string};
  const way=(dx:number,dz:number)=>Array.from({length:31},(_,i)=>({x:dx*(2*i-30),z:dz*(2*i-30),dir:{x:dx,z:dz},d:2*i,v:Infinity})),size={halfWidth:.9,halfLength:2.2};
  const meets=(w:ReturnType<typeof way>,h?:number)=>{told=[{x:0,z:0,t:0,...(h===undefined?{}:{h})}];traffic.now.ways=undefined;return traffic.meeting(w,size,8,8)};
  const WEST=-Math.PI/2;
  expect(meets(way(-1,0),WEST),'along it').toBe('meets');
  expect(meets(way(0,1),WEST),'across it').toBe('never');
  expect(meets(way(1,0),WEST),'the other way').toBe('never');
  // (The learner's own way: whoever comes near it, from anywhere.)
  expect(meets(way(0,1))).toBe('meets');
  expect(meets(way(1,0))).toBe('meets');
},60_000);

it('one goes over to the next lane once nobody is beside it there, nor the learner or a question\'s own about to be (Paisley 1, Pegasus Avenue: it went over into one coming up at twice its speed)',()=>{
  const road={lanes:{count:4,width:3},oneway:false,centreline:[{x:0,z:0},{x:0,z:-100}]};
  /** In the outer of its two lanes, 4.5 m left of the middle, going north at 5 m/s; the other in the inner one, this far behind it (metres, middle to middle). */
  const over=(who:'own'|'learner')=>(behind:number,speed:number,aside=3)=>{
    const leg={road,dir:1,lane:4.5,lengths:[0,100],points:[{x:0,z:0},{x:0,z:-100}],laneFor:undefined as unknown};
    const d={leg,lat:4.5,s:30,upcoming:{},car:{kind:'car',halfLength:2.2,halfWidth:.95,speed:5,pose:{position:{x:-4.5,y:0,z:-30},heading:0}}};
    const it={id:'own',halfLength:2.2,speed,pose:{position:{x:-4.5+aside,y:0,z:-30+behind},heading:0}};
    (Traffic.prototype as unknown as {takeLane(this:object,d:object,learner:object):void}).takeLane.call({bendOf:()=>undefined,laneTo:()=>1.5,drivers:[],others:who==='own'?[it]:[]},d,who==='learner'?it:{pose:{position:{x:900,y:0,z:900},heading:0},speed:0});
    return leg.lane===1.5;
  };
  for(const who of ['own','learner'] as const){
    const goesOver=over(who);
    expect(goesOver(5,5),`${who}: beside it`).toBe(false);
    expect(goesOver(10.3,10),`${who}: coming up fast`).toBe(false);
    expect(goesOver(10.3,5),'behind it, no faster').toBe(true);
    expect(goesOver(30,10),'far behind').toBe(true);
    expect(goesOver(-10.3,10),'ahead of it').toBe(true);
    expect(goesOver(10.3,10,0),'in its own lane').toBe(true);
  }
});
