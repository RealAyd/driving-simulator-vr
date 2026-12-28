import {expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {boxesOverlap,overlapDepth} from '../../src/world/obstacles';
import {openFreeDrive} from './freeDrivePlace';

// Ipswich, Wentworth Road and The Havens: 6 m wide, cars at both kerbs. Going round one at its own kerb, a car went up to half a metre into
// one at the other.
it('in a free drive, a car going round one parked at its kerb keeps out of those at the far one',async()=>{
  const {place,kerb,signals,busStops}=await openFreeDrive('Ipswich'),lights=signals();
  const at=place.roads.find(r=>r.id==='wentworth-road-28973857')!.centreline[0]!,pose={position:{x:at.x+12,y:0,z:at.z+12},heading:0};
  const traffic=new Traffic(place,{count:18,buses:2,cycles:2,motorbikes:false,parked:kerb,busStops,learner:()=>({pose,speed:0}),signals:()=>lights?.stops??[],seed:7});
  const far:string[]=[];let by=0;
  for(let k=0;k<300*30;k++){
    traffic.fixedUpdate(1/30);lights?.fixedUpdate(1/30);
    if(k%6)continue;
    for(const c of traffic.cars)if(c.visible&&c.kind==='car'){
      const p=c.pose.position,h=c.pose.heading,me={id:c.id,cx:p.x,cz:p.z,heading:h,halfW:c.halfWidth,halfD:c.halfLength};
      for(const q of kerb){
        const dx=q.x-p.x,dz=q.z-p.z;
        if(Math.hypot(dx,dz)>6||Math.cos(q.heading-h)>-.9||dx*Math.cos(h)+dz*Math.sin(h)<0)continue;
        by++;
        const it={id:'parked',cx:q.x,cz:q.z,heading:q.heading,halfW:q.halfWidth,halfD:q.halfLength};
        if(boxesOverlap(me,it)&&overlapDepth(me,it)>.35)far.push(`${c.id} ${(k/30).toFixed(1)} s ${p.x.toFixed(0)},${p.z.toFixed(0)}`);
      }
    }
  }
  expect(by).toBeGreaterThan(100);
  expect(far).toEqual([]);
},240_000);
