// How everyday traffic behaves at every place: 30 vehicles (2 buses and 2 bicycles among them) for 5 minutes round the busiest
// junctions of the scene, the lights working, the learner's car standing off the road. Counted, each with where and why:
//   spin   turned on the spot, or more than 20 degrees in a step       jump    moved over 1.5 m in a step (not brought back elsewhere)
//   stand  stood over 45 s (not parked, nor in a queue at red lights)   never   one of those that had not moved again by the end
//   ov     seconds two vehicles were in one another, by over 6 cm    brush   seconds they touched, by less                     wrong   against the traffic: round a roundabout, or in a one-way street
//   wheel  a wheel off the road (looked at five times a second)         off     its middle off the road
//
//   node tools/centres/traffic_all.mjs <scene ids|all|centres> --out <file> [--part 1/4] [--minutes 5] [--seed 1] [--cars 30]
//   node tools/centres/traffic_all.mjs --sum <files> [--than <files>] [--worst 15]
//
// `all`: every scene. `centres`: the free-drive centres that are not the map of a scene (under 90% of their roads in any one).
// A line of JSON is added to the file as each place is done, and places already in it are left out: stopped, start it again.
// Four parts at once, each to its own file, do all the scenes in about 50 minutes. --sum: the totals and the worst places
// of each kind; --than: beside those of files from before, over the places in both.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
const args=process.argv.slice(2),arg=(n,d)=>{const i=args.indexOf(n);return i<0?d:args[i+1]};
const KINDS=['spin','jump','stand','never','ov','brush','wrong','wheel','off'];
const lines=files=>files.flatMap(f=>fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l)):[]);
/** The arguments after `n`, up to the next one that starts with --. */
const list=n=>{const i=args.indexOf(n);if(i<0)return [];const rest=args.slice(i+1),k=rest.findIndex(a=>a.startsWith('--'));return k<0?rest:rest.slice(0,k)};
if(args.includes('--sum')){
  const once=l=>[...new Map(l.map(p=>[p.place,p])).values()],now=once(lines(list('--sum'))),then=once(lines(list('--than'))),worst=+arg('--worst',15),both=then.length?now.filter(p=>then.some(q=>q.place===p.place)):now;
  const row=(name,l)=>`${name.padEnd(8)}${String(l.length).padStart(7)}${KINDS.map(k=>String(Math.round(l.reduce((n,p)=>n+(p.n[k]??0),0)*10)/10).padStart(9)).join('')}${String(l.reduce((n,p)=>n+p.n.seen,0)).padStart(10)}`;
  console.log(`${''.padEnd(8)} places${KINDS.map(k=>k.padStart(9)).join('')}      seen`);
  if(then.length)console.log(row('before',then.filter(p=>both.some(q=>q.place===p.place))));
  console.log(row('now',both));
  console.log(row('at none',[])+`   places with any: ${KINDS.map(k=>`${k} ${both.filter(p=>p.n[k]).length}`).join(', ')}`);
  for(const k of KINDS){
    const l=both.filter(p=>p.n[k]).sort((a,b)=>b.n[k]-a.n[k]).slice(0,worst);if(!l.length)continue;
    console.log(`\n${k}`);for(const p of l)console.log(`  ${String(Math.round(p.n[k]*10)/10).padStart(7)}  ${p.place}  ${p.at.filter(a=>a.k===k||k==='never'&&a.k==='stand'&&a.never).slice(0,3).map(a=>a.s).join(' | ')}`);
  }
  process.exit(0);
}
const out=arg('--out'),[part,of]=arg('--part','1/1').split('/').map(Number),minutes=+arg('--minutes',5),seed=+arg('--seed',1),count=+arg('--cars',30);
const valued=new Set(['--out','--part','--minutes','--seed','--cars']),ids=args.filter((a,i)=>!a.startsWith('--')&&!valued.has(args[i-1])).flatMap(a=>a.split(','));
if(!ids.length||!out){console.log('node tools/centres/traffic_all.mjs <scene ids|all|centres> --out <file> [--part 1/4] [--minutes 5] [--seed 1] [--cars 30], or --sum <files> [--than <files>] [--worst 15]');process.exit(1)}
const names=dir=>fs.readdirSync(`public/${dir}`).filter(f=>f.endsWith('.json.gz')).map(f=>f.slice(0,-8)).sort();
const read=(dir,id)=>JSON.parse(gunzipSync(fs.readFileSync(`public/${dir}/${id}.json.gz`)).toString()).location;
const scenes=names('scenes'),centres=names('centres');
let places;
if(ids.includes('centres')){
  const roads=scenes.map(id=>new Set(read('scenes',id).roads.map(r=>r.id)));
  places=centres.filter(id=>{const r=read('centres',id).roads;return !roads.some(s=>r.filter(q=>s.has(q.id)).length>=r.length*.9)}).map(id=>['centres',id]);
}else places=ids.includes('all')?scenes.map(id=>['scenes',id]):ids.map(id=>[scenes.includes(id)?'scenes':'centres',id]);
const done=new Set(lines([out]).map(p=>p.place));
places=places.filter((_,i)=>i%of===part-1).filter(([,id])=>!done.has(id));

const {engine}=await import('./draft/lib.mjs'),{L}=await engine();
const {parseLocation}=await L('/src/contracts/index.ts'),{Traffic}=await L('/src/actors/traffic.ts'),{kerbFootprints,layoutTownscape}=await L('/src/world/townscape.ts'),{surfaceAt}=await L('/src/world/roadGeometry.ts');
const {prepareRoundabouts,drivingView}=await L('/src/world/roundabouts.ts'),{ringLanes,onRing,project}=await L('/src/world/roundaboutLanes.ts'),{centralReservations}=await L('/src/world/dualCarriageway.ts'),{oneStopLine}=await L('/src/world/signalLines.ts');
const {TrafficSignals}=await L('/src/world/trafficSignals.ts'),{boxesOverlap}=await L('/src/world/obstacles.ts'),{useVehicleSet}=await L('/src/assets/carSpecs.ts');
useVehicleSet('traffic');

/** The spot off the road beside the busiest junctions: where the most roads end within 120 m. (Five metres clear of every
 * road: at the edge of one, cars turning there kept off the learner's, and stood.) */
function spotOf(loc){
  const ends=loc.roads.flatMap(r=>[r.centreline[0],r.centreline.at(-1)]);
  let c=ends[0],most=-1;
  for(const p of ends){const n=ends.filter(q=>Math.abs(q.x-p.x)<120&&Math.abs(q.z-p.z)<120&&Math.hypot(q.x-p.x,q.z-p.z)<120).length;if(n>most){most=n;c=p}}
  const clear=p=>!surfaceAt(loc,p.x,p.z)&&Array.from({length:12},(_,k)=>k*Math.PI/6).every(a=>[2.5,5].every(d=>surfaceAt(loc,p.x+Math.cos(a)*d,p.z+Math.sin(a)*d)?.kind!=='carriageway'));
  for(let e=8;e<200;e+=6)for(let k=0;k<36;k++){const a=k*Math.PI/18,p={x:c.x+Math.cos(a)*e,z:c.z+Math.sin(a)*e};if(clear(p))return p}
  return c;
}
function measure(dir,id){
  const loc=parseLocation(read(dir,id));prepareRoundabouts(loc);centralReservations(loc);oneStopLine(loc);
  const spot=spotOf(loc),learner={pose:{position:{x:spot.x,y:0,z:spot.z},heading:0},speed:0},lights=loc.signals.length?new TrafficSignals(loc):null,layout=layoutTownscape(loc);
  const traffic=new Traffic(loc,{count,buses:2,cycles:2,busStops:loc.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position),parked:layout?kerbFootprints(layout):[],learner:()=>learner,signals:()=>lights?.stops??[],seed});
  const rings=drivingView(loc).junctions.map(j=>ringLanes(j)).filter(r=>r),n={...Object.fromEntries(KINDS.map(k=>[k,0])),seen:0},at=[];
  /** One find: with others of its kind near the same spot counted as one line. */
  const note=(k,p,s,more={})=>{const o=at.find(a=>a.k===k&&Math.hypot(a.x-p.x,a.z-p.z)<12);if(o){o.n++;return o}const a={k,n:1,x:Math.round(p.x),z:Math.round(p.z),s,...more};if(at.filter(q=>q.k===k).length<8)at.push(a);return a};
  const drivers=traffic.drivers,last=new Map(),still=new Map(),back=new Map(),offT=new Map(),pairs=new Map(),dt=1/30;
  const road=d=>`${d.leg.road?.id??(d.leg.ring?'ring':'junction')}${d.leg.road?` s${d.s.toFixed(1)}/${d.leg.lengths.at(-1).toFixed(1)}`:''}`,who=d=>`${d.car.id} ${d.car.kind} '${d.why??''}' ${road(d)}`,xz=p=>`${p.x.toFixed(0)},${p.z.toFixed(0)}`;
  /** Who it all hangs on: followed from the one standing through those each is held up by. */
  const chain=d=>{const seen=[d];let q=d;for(let k=0;k<6;k++){const by=q.why==='junction busy'?q.busyBy:/traffic-\d+/.exec(q.why??'')?.[0],o=by&&drivers.find(x=>x.car.id===by);if(!o)break;if(seen.includes(o)){seen.push(o);break}seen.push(o);q=o}return seen};
  const box=(c,less=0)=>({id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth-less,halfD:c.halfLength-less});
  let step=0;
  for(let t=0;t<minutes*60;t+=dt,step++){
    lights?.fixedUpdate(dt);traffic.fixedUpdate(dt);
    const about=drivers.filter(d=>d.car.visible);
    for(const d of drivers)if(!d.car.visible){last.delete(d.car.id);still.delete(d.car.id)}
    for(const d of about){
      const c=d.car,id=c.id,p=c.pose.position,h=c.pose.heading,l=last.get(id);
      if(l){
        const m=Math.hypot(p.x-l.x,p.z-l.z),dh=Math.abs(Math.atan2(Math.sin(h-l.h),Math.cos(h-l.h)));
        // (Further than 20 m: taken off out of sight, and brought back elsewhere.)
        if(m>=20){still.delete(id);back.delete(id)}
        else{
          if(m>1.5){n.jump++;note('jump',p,`${m.toFixed(1)} m at ${xz(p)}: ${l.leg} -> ${who(d)}`)}
          if(dh>.02&&m<.02||dh>.35){n.spin++;note('spin',p,`${dh.toFixed(2)} at ${xz(p)}: ${l.leg} -> ${who(d)}`)}
          const ring=d.leg.ring&&rings.find(r=>onRing(r,p)&&onRing(r,l));let s=0;
          if(ring){const a=project(ring,l).along,b=project(ring,p).along;s=((b-a+ring.length*1.5)%ring.length)-ring.length/2}
          else if(d.leg.road?.oneway)s=(p.x-l.x)*l.dx+(p.z-l.z)*l.dz;
          // (Backing to make room is not driving the wrong way.)
          const w=d.backing||/^backing/.test(d.why??'')?0:s<-.01?(back.get(id)??0)-s:s>.01?0:back.get(id)??0;back.set(id,w);
          if(w>3){n.wrong++;note('wrong',p,`at ${xz(p)}: ${who(d)}`);back.set(id,0)}
        }
      }
      // (The way of its one-way street here, for the next step.)
      const way=d.leg.road?.oneway?wayOf(d.leg.road,p):null;
      last.set(id,{x:p.x,z:p.z,h,leg:road(d),dx:way?.x??Math.sin(h),dz:way?.z??-Math.cos(h)});
      const red=c.speed<.2&&!c.parked&&chain(d).some(q=>q.red||/^lights/.test(q.why??'')),was=still.get(id),s=c.speed<.2&&!c.parked?{t:(was?.t??0)+dt,r:(was?.r??0)+(red?dt:0),a:was?.a}:null;
      if(s){
        still.set(id,s);
        if(!s.a&&s.t-s.r>45){n.stand++;s.a=note('stand',p,`${xz(p)}, t${t.toFixed(0)}: ${chain(d).map(who).join(' <- ')}`)}
      }else{if(was?.a&&was.t>(was.a.most??0))was.a.most=Math.round(was.t);still.delete(id)}
      if(step%6===0)if(surfaceAt(loc,p.x,p.z)?.kind!=='carriageway'){const o=(offT.get(id)??0)+1;offT.set(id,o);if(o===1){n.off++;note('off',p,`at ${xz(p)}: ${who(d)}`)}}else offT.delete(id);
      if(step%6===0&&!c.parked&&c.kind!=='cycle'){
        n.seen++;
        const fx=Math.sin(h),fz=-Math.cos(h),w=c.halfWidth-.45;
        if([-.6,.6].some(a=>[-1,1].some(k=>surfaceAt(loc,p.x+fx*a*c.halfLength-fz*k*w,p.z+fz*a*c.halfLength+fx*k*w)?.kind!=='carriageway'))){n.wheel++;note('wheel',p,`at ${xz(p)}: ${who(d)} lat${d.lat.toFixed(2)}`)}
        for(const o of about)if(o.car.id<id&&Math.hypot(o.car.pose.position.x-p.x,o.car.pose.position.z-p.z)<c.halfLength+o.car.halfLength+1&&boxesOverlap(box(c),box(o.car))){
          if(!boxesOverlap(box(c,.03),box(o.car,.03))){n.brush+=.2;continue}
          n.ov+=.2;const k=`${id}/${o.car.id}`;if(t-(pairs.get(k)??-9)>1)note('ov',p,`${xz(p)}, t${t.toFixed(0)}: ${who(d)} / ${who(o)}`);pairs.set(k,t);
        }
      }
    }
  }
  for(const s of still.values())if(s.a){n.never++;s.a.never=true;s.a.most=Math.max(s.a.most??0,Math.round(s.t))}
  for(const k of ['ov','brush'])n[k]=Math.round(n[k]*10)/10;
  return {place:id,spot:{x:Math.round(spot.x),z:Math.round(spot.z)},lights:loc.signals.length,n,at};
}
function wayOf(road,p){
  let best=null,bd=Infinity;const c=road.centreline;
  for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l))),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);if(d<bd){bd=d;best={x:dx/l,z:dz/l}}}
  return best;
}
for(const [dir,id] of places){
  const t0=Date.now();let r;
  try{r=measure(dir,id)}catch(e){r={place:id,error:String(e?.stack??e).slice(0,400),n:Object.fromEntries([...KINDS,'seen'].map(k=>[k,0])),at:[]}}
  r.took=Math.round((Date.now()-t0)/100)/10;fs.appendFileSync(out,JSON.stringify(r)+'\n');
  console.log(`${id} ${r.error??KINDS.filter(k=>r.n[k]).map(k=>`${k} ${r.n[k]}`).join(', ')} (${r.took} s)`);
}
process.exit(0);
