// @ts-nocheck
import {it} from 'vitest';
import {gunzipSync} from 'node:zlib';
import {readFileSync,appendFileSync} from 'node:fs';
import {parseLocation} from '../../src/contracts';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';
import {surfaceAt} from '../../src/world/roadGeometry';
import {RoadNetwork} from '../../src/test/route';
import {driveRoute} from './trafficDrive';

/** A learner driven about each scene in SCENES; every traffic car's wheels measured against the road's edge. */
const ids=(process.env.SCENES??'').split(',').filter(Boolean),metres=Number(process.env.METRES??2000),out=process.env.OUT!;
for(const id of ids)it(id,()=>{
  const t0=Date.now(),loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
  prepareRoundabouts(loc);
  const b=new RoadNetwork(loc).startNear(loc.spawn.position.x,loc.spawn.position.z,loc.spawn.headingDeg*Math.PI/180);
  loc.spawn={...loc.spawn,position:{x:b.x,z:b.z},headingDeg:(b.heading*180/Math.PI+360)%360};
  const rings=roundaboutRings(loc);
  const on=(x,z)=>surfaceAt(loc,x,z)?.kind==='carriageway';
  let step=0,seconds=0,off=0;const places=new Map();
  const r=driveRoute(loc,5,{},metres,9,({t,traffic})=>{
    if(step++%4)return;
    const dt=4/30;
    for(const d of traffic.drivers){
      const car=d.car;if(!car.visible||car.parked)continue;
      const p=car.pose.position,h=car.pose.heading,fx=Math.sin(h),fz=-Math.cos(h),rx=-fz,rz=fx;
      seconds+=dt;
      let bad=0;
      if(car.kind==='cycle'||car.kind==='motorbike')bad=on(p.x,p.z)?0:2;
      else for(const a of [-.6,.6])for(const s of [-1,1]){
        const w=car.halfWidth-.2,x=p.x+fx*a*car.halfLength+rx*s*w,z=p.z+fz*a*car.halfLength+rz*s*w;
        // (A quarter of a metre inside the wheel's place: a tyre against the kerb is not over it.)
        if(!on(x-rx*s*.25,z-rz*s*.25))bad++;
      }
      if(!bad)continue;
      off+=dt;
      const k=`${Math.round(p.x/12)},${Math.round(p.z/12)}`,g=rings.some(q=>Math.hypot(q.position.x-p.x,q.position.z-p.z)<q.reach+14)?'ring':loc.junctions.some(j=>Math.hypot(j.position.x-p.x,j.position.z-p.z)<j.radius+8)?'mini':d.leg.road?(d.leg.exit?'side road':'road'):'junction';
      const e=places.get(k)??places.set(k,{at:[+p.x.toFixed(1),+p.z.toFixed(1)],where:g,kind:new Set(),s:0,worst:0,why:new Set(),road:d.leg.road?.name??d.leg.road?.id??'',turn:0}).get(k);
      e.s+=dt;e.worst=Math.max(e.worst,bad);e.kind.add(car.kind);if(d.why)e.why.add(d.why.replace(/traffic-\d+/,'X'));if(!e.dbg&&process.env.DBG)e.dbg={t:+t.toFixed(1),id:car.id,lat:+d.lat.toFixed(2),lane:+d.leg.lane.toFixed(2),ss:d.leg.splitStart,se:d.leg.splitEnd,es:d.leg.easeStart,ee:d.leg.easeEnd,s:+d.s.toFixed(1),L:+d.leg.lengths.at(-1).toFixed(1),lanes:d.leg.road?.lanes,ow:d.leg.road?.oneway,rid:d.leg.road?.id,bad,v:+car.speed.toFixed(1)};
    }
  });
  const list=[...places.values()].sort((a,b)=>b.s-a.s).slice(0,14).map(e=>({...e,s:+e.s.toFixed(1),kind:[...e.kind].join('/'),why:[...e.why].slice(0,3)}));
  const by={};for(const e of places.values())by[e.where]=+((by[e.where]??0)+e.s).toFixed(1);
  appendFileSync(out,JSON.stringify({id,carSeconds:Math.round(seconds),off:+off.toFixed(1),share:+(off/seconds*100).toFixed(2),by,done:r.completed,metres:Math.round(r.metres),ms:Date.now()-t0,list})+'\n');
},600_000);
