// How long buses (or, with --lorries, lorries, an ambulance and a fire engine) are over a kerb, or in something solid (a parked car, a post, a wall), as the traffic drives them.
// And how long they, and everybody, stand across a junction.
//
//   node tools/centres/buses.mjs [route ids] [--places n] [--seconds s] [--part k/n] [--out file] [--where] [--lorries]
//
// The learner stands beside the road at a question half-way along each route, with the app's traffic round it (four buses in it, so that
// there is something to count), for 10 minutes. --places 54: that many routes, spread evenly over all of them. --part 1/3: a third of them, to run three
// at once. --where: each place it happens, the longest first.
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const args=process.argv.slice(2),take=(n,d)=>{const i=args.indexOf(n);return i<0?d:args.splice(i,2)[1]},flag=n=>{const i=args.indexOf(n);if(i>=0)args.splice(i,1);return i>=0};
const places=+take('--places',Infinity),seconds=+take('--seconds',600),[part,parts]=take('--part','1/1').split('/').map(Number),out=take('--out',''),where=flag('--where'),lorries=flag('--lorries'),what=lorries?'lorries':'buses';
/** Standing (slower than this, m/s) with its body on a road that runs across its own, for longer than this (s), is standing across a junction. */
const STILL=.3,STOOD=5;
/** A step (s); how often it is looked at (steps); a body this far past the kerb is over it, and this far into something
 * is in it (metres). */
const DT=1/30,LOOK=6,OVER=.6,IN=.1;
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{Traffic}=await E.L('/src/actors/traffic.ts'),{surfaceAt,sampleRoad,roadHalfWidth}=await E.L('/src/world/roadGeometry.ts');
const {bigRoad,isBig,WORK}=await E.L('/src/actors/vehicleKinds.ts'),counts=c=>lorries?isBig(c.kind):c.kind==='bus';
const {routeParking,startRoads}=await E.L('/src/decision/plan.ts'),{boxesOverlap}=await E.L('/src/world/obstacles.ts');
const routes=args.length?args.map(id=>ALL_ROUTES.find(r=>r.id===id)??(console.log('no route',id),null)).filter(Boolean):ALL_ROUTES.filter((_,i,all)=>Math.floor(i*Math.min(1,places/all.length))!==Math.floor((i-1)*Math.min(1,places/all.length)));
const why=(traffic,id)=>traffic.reasons().find(r=>r.id===id)?.why;
const sum={places:0,seen:0,wheels:0,body:0,solid:0,narrow:0,stood:0,across:0,all:0,allAcross:0};
for(const route of routes.filter((_,i)=>i%parts===part-1)){
  const {place,kerb,obstacles,works}=await E.loadScene(route),parked=[...kerb,...routeParking(route)],lights=new E.TrafficSignals(place),still=new Map();
  const c=route.challenges[route.challenges.length>>1],stop=Object.values(c.place)[0].pause.at;
  // (Beside the road there, not on it: standing in a lane for ten minutes, it held up a bus half round a corner for all of them.)
  const free=(x,z)=>[0,1,2,3,4,5,6,7].every(k=>surfaceAt(place,x+3*Math.cos(k*Math.PI/4),z+3*Math.sin(k*Math.PI/4))?.kind!=='carriageway')&&surfaceAt(place,x,z)?.kind!=='carriageway';
  let spot=stop;for(let r=4;spot===stop&&r<60;r+=2)for(let k=0;k<16&&spot===stop;k++){const x=stop.x+r*Math.cos(k*Math.PI/8),z=stop.z+r*Math.sin(k*Math.PI/8);if(free(x,z))spot={x,z}}
  const pose={position:{x:spot.x,y:0,z:spot.z},heading:Math.atan2(stop.x-spot.x,spot.z-stop.z)};
  // (Its junctions kept clear for it as in the app, 40 s in every 80; its way: straight on.)
  let kept=true;
  const way={path:[0,60].map(d=>({x:pose.position.x+Math.sin(pose.heading)*d,z:pose.position.z-Math.cos(pose.heading)*d})),s:0},ways=c.quiet.map(q=>({x:q.x,z:q.z,t:2}));
  const traffic=new Traffic(place,{count:16,buses:lorries?0:4,cycles:2,...(lorries?{work:['lorry-rigid','lorry-box','lorry-refuse','lorry-tipper','fire-engine','ambulance']}:{}),busStops:place.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position),parked,works,learner:()=>({pose,speed:0}),signals:()=>lights.stops,
    keepClear:()=>kept?c.quiet:[],ways:()=>kept?ways:[],learnerWay:()=>way,oncoming:true,careful:true,motorbikes:false,range:180,offLimits:startRoads(place,route),seed:7});
  const on=(x,z)=>surfaceAt(place,x,z)?.kind==='carriageway',n={seen:0,wheels:0,body:0,solid:0,narrow:0,stood:0,across:0,all:0,allAcross:0},spots=new Map();
  for(let k=0;k<seconds/DT;k++){
    kept=k*DT%80<40;traffic.fixedUpdate(DT);lights.fixedUpdate?.(DT);
    if(k%LOOK)continue;
    for(const c of traffic.cars){
      if(c.visible&&c.kind!=='cycle'){
        const t=LOOK*DT,p=c.pose.position,fx=Math.sin(c.pose.heading),fz=-Math.cos(c.pose.heading),own=traffic.drivers.find(d=>d.car===c).leg.road;
        const on=c.speed<STILL&&[-1,-.5,0,.5,1].some(k=>{
          const x=p.x+fx*k*c.halfLength,z=p.z+fz*k*c.halfLength;
          return place.roads.some(r=>{if(r===own||own&&r.level!==own.level)return false;const q=sampleRoad(r,x,z);return q.distance<roadHalfWidth(r)-.3&&Math.abs(q.direction.x*fx+q.direction.z*fz)<.8});
        });
        const stood=on?(still.get(c)??0)+t:0;still.set(c,stood);n.all+=t;
        if(stood>STOOD){n.allAcross+=t;if(counts(c))n.across+=t}
      }
      if(!counts(c)||!c.visible)continue;
      const p=c.pose.position,fx=Math.sin(c.pose.heading),fz=-Math.cos(c.pose.heading),pt=(a,s)=>[p.x+fx*a-fz*s,p.z+fz*a+fx*s];
      const off=pts=>pts.some(([a,s])=>!on(...pt(a,s)));
      const h=c.halfLength,w=c.halfWidth-OVER,t=LOOK*DT,a0=c.as?WORK[c.as].axle:2.8,s0=c.halfWidth-.17;
      const wheels=off([[a0,s0],[a0,-s0],[-a0,s0],[-a0,-s0]]),body=off([-h,-h/2,0,h/2,h].flatMap(a=>[[a*.95,w],[a*.95,-w]]));
      const box={cx:p.x,cz:p.z,heading:c.pose.heading,halfW:c.halfWidth-IN,halfD:h-IN};
      const hit=parked.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<h+4&&boxesOverlap(box,{cx:q.x,cz:q.z,heading:q.heading,halfW:q.halfWidth,halfD:q.halfLength}))??obstacles.firstCollision(c.pose,c.halfWidth-IN,h-IN);
      n.seen+=t;if(wheels)n.wheels+=t;if(body)n.body+=t;if(hit)n.solid+=t;
      const road=traffic.drivers.find(d=>d.car===c).leg.road;if(road&&!bigRoad(road))n.narrow+=t;
      if(why(traffic,c.id)==='dead end')n.stood+=t;
      for(const [what,yes] of [['wheels',wheels],['body',body],['solid',hit]])if(yes){
        const key=`${what} ${Math.round(p.x/12)*12},${Math.round(p.z/12)*12}`,s=spots.get(key)??{what,x:p.x,z:p.z,heading:c.pose.heading*180/Math.PI,t:0,id:typeof hit==='string'?hit:'a parked car',surface:surfaceAt(place,p.x,p.z)?.roadId};
        s.t+=t;spots.set(key,s);
      }
    }
  }
  const line=`${route.id} ${what} ${n.seen.toFixed(0)} s, wheels over ${n.wheels.toFixed(1)}, body over ${n.body.toFixed(1)}, in something ${n.solid.toFixed(1)}, on a road too narrow for one ${n.narrow.toFixed(0)}, at a dead end ${n.stood.toFixed(0)}, standing across a junction ${n.across.toFixed(0)} (everybody: ${n.allAcross.toFixed(0)} of ${n.all.toFixed(0)})`;
  console.log(line);if(out)fs.appendFileSync(out,line+'\n');
  if(where)for(const s of [...spots.values()].sort((a,b)=>b.t-a.t).slice(0,12))console.log(`   ${s.what} ${s.t.toFixed(1)} s at (${s.x.toFixed(1)},${s.z.toFixed(1)}) heading ${((s.heading+360)%360).toFixed(0)} on ${s.surface??'no road'}${s.what==='solid'?` (${s.id})`:''}`);
  sum.places++;for(const k of Object.keys(n))sum[k]+=n[k];
}
console.log(`${sum.places} places, ${what} on the road ${(sum.seen/60).toFixed(0)} min: wheels over a kerb ${sum.wheels.toFixed(0)} s, body more than ${OVER} m over ${sum.body.toFixed(0)} s, in something solid ${sum.solid.toFixed(0)} s, on a road too narrow for one ${sum.narrow.toFixed(0)} s, at a dead end ${sum.stood.toFixed(0)} s, standing across a junction ${sum.across.toFixed(0)} s (everybody: ${sum.allAcross.toFixed(0)} s of ${(sum.all/60).toFixed(0)} min)`);
await E.vite.close();process.exit(0);
