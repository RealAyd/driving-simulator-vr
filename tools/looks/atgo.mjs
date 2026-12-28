// Everyday traffic in the way at a question whose safe answer is to go: told by numbers, over all the sets in a folder that
// questions.cjs wrote (the rows' `around`: everyday vehicles within 90 m).
//   node tools/looks/atgo.mjs <folder> [--json] [--own]
// --own: the question's own road users in place of everyday traffic (the rows' `own`), each driven on along its own path: who is on
// or comes into the learner's way within 5 s of being told to go. Those that stand, or are past, are left out.
// Kinds: nose (stands or crawls across the learner's way, within 10 m of its nose), way (on the learner's way within 5 s),
// behind (moving off: comes from behind in the learner's lane within 5 s). Serious: every `nose`, and any that would meet the
// car of a learner who goes at once. The others drive on at their speed along their road, and stop where it ends.
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const CAR={halfWidth:.875,halfLength:2.03},SIZE={car:{halfWidth:.9,halfLength:2.15},bus:{halfWidth:1.275,halfLength:5.75},cycle:{halfWidth:.3,halfLength:.9},motorbike:{halfWidth:.4,halfLength:1.05},person:{halfWidth:.25,halfLength:.25}};
/** Metres from the nose, seconds ahead (and for one behind that is there by then to run into the car), m/s that is still a crawl, m/s² and m/s of a learner going at once, metres between bodies that are too few. */
export const NOSE=10,SOON=5,LATER=8,CRAWL=2,PULL=1.5,TOP=12,CLOSE=.4;
const cos=(a,b)=>Math.cos(a-b),headingOf=d=>Math.atan2(d.x,-d.z);

/** Whether two bodies are nearer one another than `gap` (metres). */
export function touch(a,b,gap=0){
  for(const h of [a.heading,b.heading])for(const n of [{x:Math.sin(h),z:-Math.cos(h)},{x:Math.cos(h),z:Math.sin(h)}]){
    const reach=c=>c.halfLength*Math.abs(Math.sin(c.heading)*n.x-Math.cos(c.heading)*n.z)+c.halfWidth*Math.abs(Math.cos(c.heading)*n.x+Math.sin(c.heading)*n.z);
    if(Math.abs((a.x-b.x)*n.x+(a.z-b.z)*n.z)>reach(a)+reach(b)+gap)return false;
  }
  return true;
}
/** Metres gone after t seconds by a learner who goes at once from `speed`. */
export const gone=(speed,t)=>{const up=Math.max(0,Math.min(t,(TOP-speed)/PULL));return speed*t+PULL*up*up/2+(TOP>speed?(TOP-speed)*(t-up):0)};

/** What everyday traffic does to a question to go at. `me(s)`: the learner's car s metres on along its way ({x,z,heading}); `other(v,t)`: where a vehicle is t seconds on; `off`: a moving off. */
export function inTheWay({speed,off,traffic,me,other}){
  const found=[];
  for(const v of traffic){
    const body={...v,...(SIZE[v.kind]??SIZE.car)},meet=(b,from,to)=>{for(let s=from;s<=to;s+=1){const m=me(s);if(touch({...m,...CAR},b))return {s,same:cos(m.heading,b.heading)}}return null};
    const here=me(0),ahead=(v.x-here.x)*Math.sin(here.heading)-(v.z-here.z)*Math.cos(here.heading),back=ahead<0&&cos(v.heading,here.heading)>.7;
    let clash=null,soon=null;
    for(let t=0;t<=(back?LATER:SOON)&&clash===null;t+=.1){const m=me(gone(speed,t));if(touch({...m,...CAR},{...body,...other(v,t,traffic)},CLOSE))clash=+t.toFixed(1)}
    const now=meet(body,1,NOSE);
    if(v.speed<CRAWL&&now){if(now.same<.85)found.push({who:v.id,kind:'nose',serious:true,clash,metres:now.s});continue}
    // (Already on the way in front, going the same way: followed, not met.)
    if(now?.same>.85||!back&&meet(body,NOSE,40)?.same>.85)continue;
    // (One behind waits behind a car that stands at a line, or follows one that drives.)
    if(back){
      if(!off)continue;
      for(let t=0;t<=SOON&&soon===null;t+=.2){const p=other(v,t,traffic);if((p.x-here.x)*Math.sin(here.heading)-(p.z-here.z)*Math.cos(here.heading)>-CAR.halfLength-body.halfLength)soon=+t.toFixed(1)}
      const aside=Math.abs((v.x-here.x)*Math.cos(here.heading)+(v.z-here.z)*Math.sin(here.heading));
      if(soon!==null&&aside<5)found.push({who:v.id,kind:'behind',serious:clash!==null,clash,soon});
      continue;
    }
    if(v.speed<.3)continue;
    for(let t=0;t<=SOON&&soon===null;t+=.2)if(meet({...body,...other(v,t,traffic)},1,30))soon=+t.toFixed(1);
    if(soon!==null)found.push({who:v.id,kind:v.speed<CRAWL?'nose':'way',serious:clash!==null,clash,soon});
  }
  return found;
}

/** Where a vehicle is later: along its road, on its own side of the middle and no nearer the one it says it is behind, on into the road that carries on from it (never against a one-way road), and no further than its end. */
export function driver(roads,G){
  const ends=roads.flatMap(r=>[[0,1],[1,-1]].map(([end,way])=>{const p=r.centreline.at(end?-1:0),q=r.centreline.at(end?-2:1);return {road:r,way,x:p.x,z:p.z,heading:headingOf({x:q.x-p.x,z:q.z-p.z})}}));
  const lengthOf=new Map(roads.map(r=>[r,r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i].x,p.z-r.centreline[i].z),0)]));
  return (v,t,all=[])=>{
    if(v.speed<.3)return {x:v.x,z:v.z,heading:v.heading};
    let best=null;
    for(const r of roads){const k=G.sampleRoad(r,v.x,v.z);if(k.distance>G.roadHalfWidth(r)+1)continue;const c=cos(headingOf(k.direction),v.heading);if(Math.abs(c)>.85&&(!best||k.distance<best.k.distance))best={r,k,way:c<0?-1:1}}
    if(!best)return {x:v.x+Math.sin(v.heading)*v.speed*t,z:v.z-Math.cos(v.heading)*v.speed*t,heading:v.heading};
    const front=all.find(u=>v.why===`behind ${u.id}`),room0=front?Math.max(0,Math.hypot(front.x-v.x,front.z-v.z)-6)+front.speed*t:Infinity;
    let {r,way}=best,left=Math.min(v.speed*t,room0),along=best.k.along;const own=best.k.lateral*way;
    for(let hops=0;hops<6;hops++){
      const room=way>0?lengthOf.get(r)-along:along;
      if(left<=room){along+=way*left;break}
      const p=r.centreline.at(way>0?-1:0),q=r.centreline.at(way>0?-2:1),out=headingOf({x:p.x-q.x,z:p.z-q.z});
      const next=ends.filter(e=>e.road!==r&&!(e.road.oneway&&e.way<0)&&Math.hypot(e.x-p.x,e.z-p.z)<1.5&&cos(e.heading,out)>.82).sort((a,b)=>cos(b.heading,out)-cos(a.heading,out))[0];
      if(!next){along=way>0?lengthOf.get(r):0;break}
      left-=room;r=next.road;way=next.way;along=way>0?0:lengthOf.get(r);
    }
    // (Out of a one-way road into one for both ways: to its left half, not on along the middle.)
    const aside=!r.oneway&&own>-.5?own+(-r.lanes.width/2-own)*(r===best.r?Math.min(1,t/1.5):1):own;
    const q=G.pointAtAlong(r,along),h=headingOf({x:q.direction.x*way,z:q.direction.z*way});
    return {x:q.x+Math.cos(h)*aside,z:q.z+Math.sin(h)*aside,heading:h};
  };
}

/** Where one of a question's own road users is later: along its own path from where it is (from that path's end: null). */
export function follower(path){
  const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z));
  return (v,t)=>{
    let on=0,best=Infinity;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(!l||Math.cos(headingOf({x:dx,z:dz})-v.heading)<.3)continue;
      const k=Math.max(0,Math.min(1,((v.x-a.x)*dx+(v.z-a.z)*dz)/l/l)),d=Math.hypot(a.x+dx*k-v.x,a.z+dz*k-v.z);if(d<best){best=d;on=cum[i-1]+k*l}
    }
    const s=on+v.speed*t;if(best>3||s>=cum.at(-1))return null;
    let i=1;while(cum[i]<s)i++;
    const a=path[i-1],b=path[i],k=(s-cum[i-1])/(cum[i]-cum[i-1]);
    return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,heading:headingOf({x:b.x-a.x,z:b.z-a.z})};
  };
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const folder=process.argv[2],json=process.argv.includes('--json'),OWN=process.argv.includes('--own');
  if(!folder||!existsSync(folder)){console.log('atgo.mjs <folder that questions.cjs wrote> [--json]');process.exit(2)}
  const {engine}=await import('../centres/draft/lib.mjs'),E=await engine(),G=await E.L('/src/world/roadGeometry.ts'),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');
  const {Way,withStops}=await E.L('/src/decision/stopLines.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts');
  const all=[];let asked=0,sets=0,without=0;
  for(const f of readdirSync(folder).filter(f=>f.endsWith('.jsonl')).sort()){
    const rows=readFileSync(join(folder,f),'utf8').split('\n').filter(Boolean).map((l,i)=>({...JSON.parse(l),n:i+1}));
    if(!OWN&&!rows[0]?.around){without++;continue}
    sets++;
    const goes=rows.filter(r=>r.safe==='go');asked+=goes.length;
    if(!OWN&&!goes.some(r=>r.around.length))continue;
    const def=ALL_ROUTES.find(r=>r.id===rows[0].route),{place,keepClear}=await E.loadScene(def),path=E.decisionPath(place,def,keepClear),way=new Way(path),app=withStops(place,def,path),points=placeRoutePoints(app,path),drive=driver(place.roads,G),paths=new Map(app.actors.map(a=>[a.id,follower(a.path)])),other=(v,t,all)=>OWN?paths.get(v.id)(v,t)??{x:1e6,z:1e6,heading:0}:drive(v,t,all);
    for(const r of goes){
      // (One that is in the same place at another of the scenario's questions stands: its speed is the one it drives at.)
      const stands=u=>rows.some(o=>o!==r&&o.scenario===r.scenario&&(o.own??o.users).some(w=>w.id===u.id&&Math.hypot(w.x-u.x,w.z-u.z)<.3)),kindOf=id=>{const a=app.actors.find(a=>a.id===id);return {name:a?.name,kind:{cyclist:'cycle',pedestrian:'person'}[a?.kind]??a?.kind??'car'}},
        there=!OWN?r.around:(r.own?.map(u=>({...u,...kindOf(u.id)}))??r.users.map(u=>({...u,heading:u.headingDeg*Math.PI/180,speed:u.mph/2.237}))).filter(u=>paths.has(u.id)&&!stands(u));
      const c=app.challenges.find(c=>c.id===r.scenario),at=points.get(c.place[r.stage]?.pause.at),h=r.car.headingDeg*Math.PI/180;
      let s0=null,near=Infinity;
      for(let s=Math.max(0,(at??0)-30);s<=Math.min(way.length,at===undefined?Infinity:at+30);s+=.25){const p=way.at(s),d=Math.hypot(p.x-r.car.x,p.z-r.car.z);if(d<near){near=d;s0=s}}
      if(near>4){console.log(`${r.route} q${r.n}: the car is ${near.toFixed(1)} m from its way`);continue}
      const start=way.at(s0),off=OWN||c.kind==='move-off'||/moving off/i.test(r.title);
      // (From where the car stands, the difference to its way gone within 8 m.)
      const me=s=>{const p=way.at(Math.min(way.length,s0+s)),q=way.at(Math.min(way.length,s0+s+.5)),o=way.at(Math.min(way.length-.6,s0+s)),k=Math.max(0,1-s/8);return {x:p.x+(r.car.x-start.x)*k,z:p.z+(r.car.z-start.z)*k,heading:s<.5?h:headingOf({x:q.x-o.x||1e-9,z:q.z-o.z})}};
      for(const v of inTheWay({speed:r.car.mph/2.237,off,traffic:there,me,other})){const u=there.find(u=>u.id===v.who);all.push({name:u.name,words:OWN?r.answer:undefined,route:r.route,n:r.n,scenario:r.scenario,stage:r.stage,...v,what:u.kind,mph:+(u.speed*2.237).toFixed(1),away:Math.round(Math.hypot(u.x-r.car.x,u.z-r.car.z)),why:u.why??''})}
    }
  }
  if(json)console.log(JSON.stringify(all,null,1));
  else for(const v of all.sort((a,b)=>b.serious-a.serious||(a.clash??a.soon??9)-(b.clash??b.soon??9)))console.log(`${v.serious?'SERIOUS':'small  '} ${v.route} q${v.n} ${v.scenario}/${v.stage}: ${v.kind}, ${v.name??v.what} ${v.who}, ${v.mph} mph, ${v.away} m off${v.soon!=null?`, there in ${v.soon} s`:''}${v.clash!=null?`, meets a learner who goes at once after ${v.clash} s`:''}${v.why?` (${v.why})`:''}${v.words?`: "${v.words}"`:''}`);
  const many=k=>new Set(all.filter(k).map(v=>`${v.route} ${v.n}`)).size,per=n=>`${n} (${(100*n/Math.max(1,asked)).toFixed(1)} in 100)`,bad=many(v=>v.serious);
  console.log(`${sets} sets, ${asked} questions to go at: serious ${per(bad)}, any ${per(many(()=>true))}${without?`; ${without} sets without \`around\` left out`:''}`);
  await E.vite.close();
}
