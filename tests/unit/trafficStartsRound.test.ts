import {expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {boxesOverlap,overlapDepth} from '../../src/world/obstacles';
import {openFreeDrive} from './freeDrivePlace';

// Gloucester 2, Falcon Close: put on the road 7 m behind a parked car at 9.7 m/s, one moved out at 1.3 m/s sideways and was .6 m into its back.
it('on a set, a car put on the road just behind a parked one does not drive into its back',async()=>{
  const {place,kerb,signals,busStops}=await openFreeDrive('Ipswich'),lights=signals();
  const at=place.roads.find(r=>r.id==='wentworth-road-28973857')!.centreline[0]!,pose={position:{x:at.x+12,y:0,z:at.z+12},heading:0};
  const into:string[]=[];let put=0;
  for(const seed of [7,8,9]){
    const traffic=new Traffic(place,{count:30,buses:2,cycles:2,motorbikes:false,parked:kerb,busStops,learner:()=>({pose,speed:0}),learnerWay:()=>null,signals:()=>lights?.stops??[],seed});
    const since=new Map<string,number>(),was=new Map<string,{x:number;z:number}>();
    for(let k=0;k<240*30;k++){
      traffic.fixedUpdate(1/30);lights?.fixedUpdate(1/30);
      for(const c of traffic.cars){
        const p=c.pose.position,before=was.get(c.id);
        if(!c.visible||c.kind!=='car'){was.delete(c.id);continue}
        if(!before||Math.hypot(p.x-before.x,p.z-before.z)>5){since.set(c.id,k);put++}
        was.set(c.id,{x:p.x,z:p.z});
        if(k-since.get(c.id)!>60)continue;
        const h=c.pose.heading,me={id:c.id,cx:p.x,cz:p.z,heading:h,halfW:c.halfWidth,halfD:c.halfLength};
        for(const q of kerb){
          if(Math.hypot(q.x-p.x,q.z-p.z)>6||Math.cos(q.heading-h)<.9)continue;
          const it={id:'parked',cx:q.x,cz:q.z,heading:q.heading,halfW:q.halfWidth,halfD:q.halfLength};
          if(boxesOverlap(me,it)&&overlapDepth(me,it)>.12){into.push(`${seed} ${c.id} ${(k/30).toFixed(1)} s ${p.x.toFixed(0)},${p.z.toFixed(0)} ${overlapDepth(me,it).toFixed(2)}`);since.set(c.id,-1e9);break}
        }
      }
    }
  }
  expect(put).toBeGreaterThan(100);
  expect(into).toEqual([]);
},240_000);
