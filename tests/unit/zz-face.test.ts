import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';

const node=(m:string)=>import(/* @vite-ignore */ m);

// The owner's report (Folkestone, 2026-10-26): a car out past a parked car met the learner nose to nose and stayed
// there; the learner backed away and it still did not move. Here: each time a car is out past a parked car, the
// learner is put nose to nose with it (in its own lane, half out, in the middle or over on the car's side), waits, backs away 12 m (or as far as a car behind it allows), then
// stops or edges to and fro. Within 30 s of the learner backing off, the car must get going, be gone, or be out of
// the learner's way (back in its own lane, with room to pass). (30 s: it may first reverse to a space at walking pace,
// the owner's ask, then give the learner 5 s to come through before it goes.)
describe('Traffic meeting the learner nose to nose on a narrow street (Folkestone, as served)',()=>{
  it('a car out past parked cars does not stay stuck in front of the learner once the learner backs away',async()=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const pack=JSON.parse(gunzipSync(readFileSync('public/centres/folkestone.json.gz')).toString());
    const loc=parseLocation(pack.location);
    const parked=kerbFootprints(layoutTownscape(loc)!);
    const results:string[]=[];
    let meetings=0,stuck=0;
    for(const [dither,share,seed] of (globalThis as any).process.env.CASES.split(',').map((c:string)=>{const [d,a,b]=c.split('/');return [d==='1',+a!,+b!]}) as Array<[boolean,number,number]>){
      const sp=loc.spawn.position,home=()=>({x:sp.x,y:0,z:sp.z});
      const learner={pose:{position:home(),heading:loc.spawn.headingDeg*Math.PI/180},speed:0};
      const traffic=new Traffic(loc,{count:14,buses:0,parked,learner:()=>learner,seed});
      const drivers=(traffic as unknown as {drivers:Array<{car:{id:string;visible:boolean;speed:number;halfLength:number;halfWidth:number;pose:{position:{x:number;z:number};heading:number}};leg:{road:unknown;lane:number;lengths:number[]};s:number;lat:number}>}).drivers;
      const at=(traffic as unknown as {at:(leg:unknown,s:number)=>{x:number;z:number;dir:{x:number;z:number}}}).at.bind(traffic);
      for(let t=0;t<240;t+=1/30){
        // The learner stopped at the start until a car is out past a parked car (on a road with room ahead of it), away from it.
        traffic.fixedUpdate(1/30);
        const d=drivers.find(d=>d.car.visible&&d.leg.road&&d.lat<d.leg.lane-.6&&d.car.speed>1&&d.s+20<d.leg.lengths.at(-1)!&&Math.hypot(d.car.pose.position.x-sp.x,d.car.pose.position.z-sp.z)>40);
        if(!d)continue;
        meetings++;
        // The learner 10 m ahead of it, facing it: in the learner's own lane (to the car's right), part way out, or
        // over on the car's side (out past something of its own).
        const p=at(d.leg,d.s+10),right=d.leg.lane*share;
        learner.pose.position={x:p.x-p.dir.z*right,y:0,z:p.z+p.dir.x*right};
        learner.pose.heading=d.car.pose.heading+Math.PI;
        // Stopped 4 s, then back 12 m at 2 m/s, then stopped.
        let tt=0;const back={x:-Math.sin(learner.pose.heading),z:Math.cos(learner.pose.heading)};
        for(;tt<4;tt+=1/30)traffic.fixedUpdate(1/30);
        // (As far as it can: not into a car standing behind it.)
        const behind=()=>drivers.some(o=>{const dx=o.car.pose.position.x-learner.pose.position.x,dz=o.car.pose.position.z-learner.pose.position.z,far=dx*back.x+dz*back.z;return o.car.visible&&far>0&&far<2.15+o.car.halfLength+1&&Math.abs(dx*back.z-dz*back.x)<1.9});
        for(;tt<10;tt+=1/30){const v=behind()?0:2;learner.speed=-v;learner.pose.position.x+=back.x*v/30;learner.pose.position.z+=back.z*v/30;traffic.fixedUpdate(1/30)}
        learner.speed=0;
        const show=(k:string)=>{const f={x:Math.sin(learner.pose.heading),z:-Math.cos(learner.pose.heading)};console.log(`-- ${k} learner ${learner.pose.position.x.toFixed(1)},${learner.pose.position.z.toFixed(1)} h ${(learner.pose.heading*57.3%360).toFixed(0)}`);for(const o of drivers as any[])if(o.car.visible&&Math.hypot(o.car.pose.position.x-d.car.pose.position.x,o.car.pose.position.z-d.car.pose.position.z)<30)console.log('     ',o===d?'*':' ',`${o.car.id} ${o.car.kind} at ${o.car.pose.position.x.toFixed(1)},${o.car.pose.position.z.toFixed(1)} h ${(o.car.pose.heading*57.3).toFixed(0)} v ${o.car.speed.toFixed(1)} ${o.leg.road?.id??'junction'} s ${o.s.toFixed(1)}/${o.leg.lengths.at(-1).toFixed(1)} lat ${o.lat.toFixed(2)}/${o.leg.lane.toFixed(2)} waited ${o.waited.toFixed(0)} ${o.why??''}${o.yieldTo?` yields ${JSON.stringify(o.yieldTo)}`:''}${o.backing?` backing ${JSON.stringify(o.backing)}`:''}`);
          for(const q of parked)if(Math.hypot(q.x-d.car.pose.position.x,q.z-d.car.pose.position.z)<14||Math.hypot(q.x-learner.pose.position.x,q.z-learner.pose.position.z)<9)console.log('        parked',q.x.toFixed(1),q.z.toFixed(1),'h',((q as any).heading*57.3).toFixed(0))};
        (globalThis as any).DBG=d.car.id;show('backed off');
        let moved=false,driven=0;
        for(let k=0;k<30*30;k++){
          // Edging to and fro (2 s forward at 1 m/s, 2 s back), never still for long.
          if(dither){const v=Math.floor(k/60)%2?-1:1;learner.speed=v;learner.pose.position.x-=back.x*v/30;learner.pose.position.z-=back.z*v/30}
          if(k%90===89)show(`+${((k+1)/30).toFixed(0)} s`);
          traffic.fixedUpdate(1/30);driven+=d.car.speed/30;if(!d.car.visible||driven>6){moved=true;break}
          // Or out of the learner's way: pulled back into its own lane (behind the parked car), room to pass it.
          const f={x:Math.sin(learner.pose.heading),z:-Math.cos(learner.pose.heading)},dx=d.car.pose.position.x-learner.pose.position.x,dz=d.car.pose.position.z-learner.pose.position.z;
          if(k>5*30&&Math.abs(dx*f.z-dz*f.x)-d.car.halfWidth-.9>.3){moved=true;break}
        }
        if(!moved){stuck++;results.push(`${dither?'to and fro':'still'} share ${share} seed ${seed} ${d.car.id}: ${driven.toFixed(1)} m after backing off; why ${traffic.reasons().find(r=>r.id===d.car.id)?.why}`)}
        // The learner back at the start; on with the next meeting.
        learner.pose.position=home();learner.pose.heading=loc.spawn.headingDeg*Math.PI/180;
        t+=34;
      }
    }
    expect(meetings).toBeGreaterThan(5);
    expect(stuck,results.join('\n')).toBe(0);
  },300_000);
});
