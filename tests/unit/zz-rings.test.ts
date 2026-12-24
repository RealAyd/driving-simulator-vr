import {it} from 'vitest';
import {gunzipSync} from 'node:zlib';
import {readFileSync,appendFileSync} from 'node:fs';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';
import {surfaceAt} from '../../src/world/roadGeometry';
import {boxesOverlap} from '../../src/world/obstacles';
import {RoadNetwork} from '../../src/test/route';

/** Every roundabout (main and mini) of the scenes in SCENES: cars run past it for SECS, measured. */
const ids=(process.env.SCENES??'').split(',').filter(Boolean),secs=Number(process.env.SECS??120),out=process.env.OUT!;
function load(id:string):Location{
  const loc=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
  prepareRoundabouts(loc);
  const b=new RoadNetwork(loc).startNear(loc.spawn.position.x,loc.spawn.position.z,loc.spawn.headingDeg*Math.PI/180);
  loc.spawn={...loc.spawn,position:{x:b.x,z:b.z},headingDeg:(b.heading*180/Math.PI+360)%360};
  return loc;
}
for(const id of ids)it(id,()=>{
  const t0=Date.now(),loc=load(id),rings=roundaboutRings(loc);
  const parked=kerbFootprints(layoutTownscape(loc)!);
  const spots=[...rings.map((g,i)=>({name:`ring-${i}`,kind:g.radius>=12?'main':'small',at:g.position,reach:g.reach,radius:g.radius})),
    ...loc.junctions.map(j=>({name:j.id,kind:'mini',at:j.position,reach:j.radius,radius:j.radius}))];
  for(const s of spots){
    let spot={x:s.at.x,z:s.at.z};
    for(let k=0;k<72;k++){const a=k*Math.PI/36,p={x:s.at.x+Math.cos(a)*(s.reach+18),z:s.at.z+Math.sin(a)*(s.reach+18)};if(!surfaceAt(loc,p.x,p.z)){spot=p;break}}
    const learner={pose:{position:{x:spot.x,y:0,z:spot.z},heading:0},speed:0};
    const traffic=new Traffic(loc,{count:16,parked,learner:()=>learner,seed:7});
    const ds=(traffic as any).drivers as any[];
    const dt=1/20,r={passed:0,wrongWay:0,overIsland:0,off:0,offWorst:0,overlap:0,stand:0,jump:0};
    const last=new Map<string,{x:number;z:number;a:number;h:number}>(),still=new Map<string,number>(),turn=new Map<string,number>(),seen=new Set<string>();const notes:string[]=[];
    for(let t=0;t<secs;t+=dt){
      traffic.fixedUpdate(dt);
      const vis=ds.filter(d=>d.car.visible);
      for(const d of vis){
        const p=d.car.pose.position,R=Math.hypot(p.x-s.at.x,p.z-s.at.z);
        if(R>s.reach+45){last.delete(d.car.id);continue}
        const a=Math.atan2(p.z-s.at.z,p.x-s.at.x),h=d.car.pose.heading,was=last.get(d.car.id);
        // Off the road: the middle of the car on no carriageway.
        const sf=surfaceAt(loc,p.x,p.z);
        if(sf?.kind!=='carriageway'&&!d.car.parked){r.off+=dt;if(notes.length<4&&t>2)notes.push(`off t${t.toFixed(0)} ${d.car.kind} r${R.toFixed(0)} ${sf?.kind??'none'} why:${d.why}`)}
        if(was){
          const step=Math.hypot(p.x-was.x,p.z-was.z);if(step>2.5&&step<60)r.jump++;
          // Going round: clockwise seen from above is x→+z (angle rising, z down the page). Wrong way: falling.
          if(R<s.reach+2&&R>2&&d.car.speed>1){
            let da=a-was.a;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;
            const k=(turn.get(d.car.id)??0)+da;turn.set(d.car.id,k);
            if(!seen.has(d.car.id)){seen.add(d.car.id);r.passed++}
            if(k<-.6){r.wrongWay++;turn.set(d.car.id,0);if(notes.length<4)notes.push(`wrong way t${t.toFixed(0)} ${d.car.kind} r${R.toFixed(0)} leg ${d.leg.road?.id??'ring'}`)}
          }else if(R>s.reach+6){turn.delete(d.car.id);seen.delete(d.car.id)}
        }
        // Across the island (a main one is kerbed): its middle well inside the ring.
        if(s.kind!=='mini'&&R<s.radius-4.2)r.overIsland+=dt;
        last.set(d.car.id,{x:p.x,z:p.z,a,h});
        const v=d.car.speed<.2&&!d.car.parked?(still.get(d.car.id)??0)+dt:0;still.set(d.car.id,v);if(v>r.stand)r.stand=v;
      }
      const box=(o:any)=>({id:o.car.id,cx:o.car.pose.position.x,cz:o.car.pose.position.z,heading:o.car.pose.heading,halfW:o.car.halfWidth,halfD:o.car.halfLength});
      for(const a of vis)for(const b of vis)if(a.car.id<b.car.id&&Math.hypot(a.car.pose.position.x-s.at.x,a.car.pose.position.z-s.at.z)<s.reach+30&&boxesOverlap(box(a),box(b))){
        if(r.overlap<dt&&notes.length<4)notes.push(`touch t${t.toFixed(0)} ${a.car.kind} '${a.why}' / ${b.car.kind} '${b.why}'`);r.overlap+=dt}
    }
    const n=(v:number)=>+v.toFixed(1);
    appendFileSync(out,JSON.stringify({id,spot:s.name,kind:s.kind,radius:n(s.radius),at:[n(s.at.x),n(s.at.z)],passed:r.passed,wrongWay:r.wrongWay,overIsland:n(r.overIsland),off:n(r.off),overlap:n(r.overlap),stand:n(r.stand),jump:r.jump,notes})+'\n');
  }
  appendFileSync(out,JSON.stringify({id,done:true,spots:spots.length,ms:Date.now()-t0})+'\n');
},600_000);
