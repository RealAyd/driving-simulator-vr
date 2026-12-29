import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/** Southampton (Maybush) 6: Oakley Road ends 28 m past Paignton Road, at the edge of the area. Cars came along it to its end and, the learner in sight,
 * stayed there; the fourth stood across the junction, and the learner waited 139 s. */
type P={x:number;z:number};type Road={id:string;name:string;oneway:boolean;centreline:P[]};type Leg={points:P[];exit?:{road:Road}};
const legs=async(set:string,name:string,near:P,careful:boolean,seeds=8)=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id===set)!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  return Array.from({length:seeds},(_,seed)=>{
    const t=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:seed+1,careful,oncoming:true,range:20_000,...(careful?{ways:()=>[],keepClear:()=>[],learnerWay:()=>null}:{})}) as unknown as
      {location:{roads:Road[]};legOf(r:Road,dir:1|-1,from:undefined,kind:string):Leg};
    const off=(p:P)=>Math.hypot(p.x-near.x,p.z-near.z),road=t.location.roads.filter(r=>r.name===name).sort((a,b)=>Math.min(off(a.centreline[0]!),off(a.centreline.at(-1)!))-Math.min(off(b.centreline[0]!),off(b.centreline.at(-1)!)))[0]!;
    const dir=off(road.centreline.at(-1)!)<off(road.centreline[0]!)?1:-1;
    return t.legOf(road,dir,undefined,'car');
  });
};
it.each([['in a scenario',true],['in free drive',false]] as const)('a car does not go on to a short end past the last turning, %s',async(_,careful)=>{
  const end={x:83,z:1115};
  for(const leg of await legs('southampton-maybush-6','Oakley Road',end,careful)){
    expect(leg.exit).toBeTruthy();
    expect(Math.hypot(leg.points.at(-1)!.x-end.x,leg.points.at(-1)!.z-end.z)).toBeGreaterThan(20);
  }
},120_000);
it('nor are all sent off before a longer one (Goodmayes, Abbotsford Road, 38 m)',async()=>{
  const on=await legs('goodmayes-london-6','Abbotsford Road',{x:497,z:591},true);
  expect(on.some(l=>!l.exit)).toBe(true);
},120_000);
