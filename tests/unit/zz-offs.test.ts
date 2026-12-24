import {it} from 'vitest';
import {gunzipSync} from 'node:zlib';
import {readFileSync,appendFileSync} from 'node:fs';
import {parseLocation} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';
import {surfaceAt} from '../../src/world/roadGeometry';
import {RoadNetwork} from '../../src/test/route';
const jobs=(process.env.JOBS??'').split(',').filter(Boolean),out=process.env.OUT!,secs=Number(process.env.SECS??40);
for(const job of jobs)it(job,()=>{
  const [id,spotName]=job.split('@') as [string,string];
  const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
  prepareRoundabouts(loc);
  const b=new RoadNetwork(loc).startNear(loc.spawn.position.x,loc.spawn.position.z,loc.spawn.headingDeg*Math.PI/180);
  loc.spawn={...loc.spawn,position:{x:b.x,z:b.z},headingDeg:(b.heading*180/Math.PI+360)%360};
  const g=roundaboutRings(loc)[Number(spotName.split('-')[1])]!;
  const parked=kerbFootprints(layoutTownscape(loc)!);
  let spot={x:g.position.x,z:g.position.z};
  for(let k=0;k<72;k++){const a=k*Math.PI/36,p={x:g.position.x+Math.cos(a)*(g.reach+18),z:g.position.z+Math.sin(a)*(g.reach+18)};if(!surfaceAt(loc,p.x,p.z)){spot=p;break}}
  const learner={pose:{position:{x:spot.x,y:0,z:spot.z},heading:0},speed:0};
  const traffic=new Traffic(loc,{count:16,parked,learner:()=>learner,seed:7});
  const ds=(traffic as any).drivers as any[],dt=1/20,offs:any[]=[],track:any[]=[];
  for(let t=0,k=0;t<secs;t+=dt,k++){
    traffic.fixedUpdate(dt);
    for(const d of ds)if(d.car.visible){
      const p=d.car.pose.position,R=Math.hypot(p.x-g.position.x,p.z-g.position.z);
      if(R>g.reach+45)continue;
      const sf=surfaceAt(loc,p.x,p.z);
      if(sf?.kind!=='carriageway'&&!d.car.parked)offs.push([+t.toFixed(2),d.car.id,d.car.kind,+p.x.toFixed(1),+p.z.toFixed(1),+d.car.speed.toFixed(1),d.leg.road?.id??d.leg.junction?.id??'?',d.why,Object.keys(d.leg).join('/')]);
      else if(k%10===0)track.push([d.car.id,+p.x.toFixed(1),+p.z.toFixed(1)]);
    }
  }
  const near=loc.roads.filter(r=>r.centreline.some(p=>Math.hypot(p.x-g.position.x,p.z-g.position.z)<g.reach+60)).map(r=>({id:r.id,name:r.name,oneway:r.oneway,w:r.lanes.width*r.lanes.count,ring:g.roads.has(r),line:r.centreline.map(p=>[+p.x.toFixed(1),+p.z.toFixed(1)])}));
  appendFileSync(out,JSON.stringify({job,at:g.position,radius:g.radius,reach:g.reach,offs,track,roads:near})+'\n');
},120_000);
