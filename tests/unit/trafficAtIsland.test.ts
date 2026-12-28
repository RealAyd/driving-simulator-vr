import {expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {pointAtAlong,sampleRoad} from '../../src/world/roadGeometry';
import {layoutRoundabouts} from '../../src/world/roundaboutLayout';
import {openFreeDrive} from './freeDrivePlace';

// Nottingham (Chilwell), Brailsford Way: the learner waits at the roundabout. Everyday cars went round it on the right, through the island
// between the two ways and its bollard.
it('in a free drive nobody goes round the learner waiting at a roundabout, through the island: they wait behind',async()=>{
  const {place,kerb,signals,busStops}=await openFreeDrive('Nottingham (Chilwell)'),lights=signals();
  const s=layoutRoundabouts(place).splitters.find(s=>s.road.id==='brailsford-way-10560047')!,road=s.road,back=s.noseAlong-s.inward*4,at=pointAtAlong(road,back),way={x:at.direction.x*s.inward,z:at.direction.z*s.inward},lane=road.lanes.width/2;
  const pose={position:{x:at.x+way.z*lane,y:0,z:at.z-way.x*lane},heading:Math.atan2(way.x,-way.z)};
  const traffic=new Traffic(place,{count:18,buses:2,cycles:2,motorbikes:false,parked:kerb,busStops,learner:()=>({pose,speed:0}),signals:()=>lights?.stops??[],seed:7});
  const across:string[]=[];let behind=0;
  for(let k=0;k<240*30;k++){
    traffic.fixedUpdate(1/30);lights?.fixedUpdate(1/30);
    if(k%6)continue;
    for(const c of traffic.cars){
      const p=c.pose.position,dx=p.x-pose.position.x,dz=p.z-pose.position.z,along=dx*way.x+dz*way.z;
      if(!c.visible||c.kind==='cycle'||Math.hypot(dx,dz)>20||Math.sin(c.pose.heading)*way.x-Math.cos(c.pose.heading)*way.z<.8||sampleRoad(road,p.x,p.z).distance>3)continue;
      const left=dx*way.z-dz*way.x+lane;
      if(along<-3)behind++;
      if(Math.abs(along)<5&&left<.2)across.push(`${c.id} ${(k/30).toFixed(0)} s ${left.toFixed(1)}`);
    }
  }
  expect(behind).toBeGreaterThan(50);
  expect(across).toEqual([]);
},240_000);
