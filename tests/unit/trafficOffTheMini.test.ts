import {expect,it} from 'vitest';
import {centreMap} from '../../src/generator/centreMaps';
import {Traffic} from '../../src/actors/traffic';
import {openFreeDrive} from './freeDrivePlace';

// Hendon, the mini-roundabout on Peel Drive: the learner's car at its line, giving way. Those who came off the mini past its nose were held there a centimetre short of the
// room they keep, backed on to the mini again, came on, and backed again: the learner stood four minutes.
it('one coming off a mini-roundabout by the learner\'s car at the line goes on by, and does not back on to it again',async()=>{
  const c='Hendon (London)',{place,kerb,signals,busStops}=await openFreeDrive(c,centreMap(c)),lights=signals();
  const pose={position:{x:8.1,y:0,z:342.8},heading:2.095};
  // (How often one begins to back for the learner in the first minute, and how many go by.)
  const minute=(seed:number)=>{
    const traffic=new Traffic(place,{count:18,buses:1,cycles:0,motorbikes:false,parked:kerb,busStops,learner:()=>({pose,speed:0}),signals:()=>lights?.stops??[],seed});
    let backs=0;const was=new Map<string,string>(),by=new Set<string>();
    for(let k=0;k<60*30;k++){
      traffic.fixedUpdate(1/30);lights?.fixedUpdate(1/30);
      for(const {id,why} of traffic.reasons()){
        const {visible,pose:{position:p,heading}}=traffic.cars.find(q=>q.id===id)!;if(!visible)continue;
        if(why==='backing for learner'&&was.get(id)!==why)backs++;
        was.set(id,why);
        if(Math.hypot(p.x-pose.position.x,p.z-pose.position.z)<3.5&&Math.cos(heading-pose.heading)<-.9)by.add(id);
      }
    }
    return {backs,by:by.size};
  };
  const all=[1,2,3,4,5,6,7,8].map(minute),sum=(of:'backs'|'by')=>all.reduce((n,m)=>n+m[of],0);
  // (Ten backed and five went by.)
  expect(sum('backs')).toBeLessThan(3);
  expect(sum('by')).toBeGreaterThan(10);
},240_000);
