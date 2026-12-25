// Begins a road user's way further back along the real roads it comes by, out of the learner's sight, and sets it going in time.
//   node tools/centres/finish/further_back.mjs <route>@<actor> ... --out <file> [--try=2] [--far=130]
// The route is driven as the app drives it, for where the learner's car is at each moment. The way is then taken back from its
// first point, road by road, no sharper than a car turns, until the place it would be put down at is hidden by a building, FAR
// metres off, or to the side of the car, at the time it has to set off to be at its point as the question comes. One JSON line
// each: the longer path (python3 -I tools/centres/finish/putways.py <file> puts it in the route file) and `at`, where the
// car sets it going (starts_at.py puts that in). --try: the second best way back, and so on. Check with appear.mjs.
import fs from 'node:fs';import {engine,cumOf,at,dist} from '../draft/lib.mjs';
const STEP=2,FAR0=130,ACROSS=60*Math.PI/180,BESIDE=45,MOST=420,TURN=1.75,CELL=40,EARLY=.2;
const args=process.argv.slice(2),opt=k=>{const i=args.findIndex(a=>a===`--${k}`||a.startsWith(`--${k}=`));return i<0?undefined:args[i].includes('=')?args[i].split('=')[1]:args[i+1]};
const file=opt('out'),nth=+(opt('try')??1),FAR=+(opt('far')??FAR0),wanted=args.filter(a=>/^[a-z0-9-]+@[a-z0-9-]+$/.test(a)).map(a=>a.split('@'));
const E=await engine(),L=E.L,{ALL_ROUTES}=await L('/src/decision/routes/index.ts'),{withPassedTraffic}=await L('/src/decision/passing.ts'),{withStops}=await L('/src/decision/stopLines.ts'),{drive,loadScene}=await L('/tests/unit/decisionDrive.ts'),{surfaceAt,roadHalfWidth,sampleRoad}=await L('/src/world/roadGeometry.ts');
const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x),meet=(a,b,p,q)=>cross(a,b,p)*cross(a,b,q)<0&&cross(p,q,a)*cross(p,q,b)<0;
const key=p=>`${Math.round(p.x*50)}|${Math.round(p.z*50)}`,about=t=>Math.abs(Math.atan2(Math.sin(t),Math.cos(t)));
/** Whether a building stands between two places. */
function walls(place){
  const cells=new Map();
  for(const b of place.buildings)b.footprint.forEach((p,i)=>{const q=b.footprint[(i+1)%b.footprint.length];for(let i=Math.floor(Math.min(p.x,q.x)/CELL);i<=Math.floor(Math.max(p.x,q.x)/CELL);i++)for(let j=Math.floor(Math.min(p.z,q.z)/CELL);j<=Math.floor(Math.max(p.z,q.z)/CELL);j++){const k=`${i},${j}`;(cells.get(k)??cells.set(k,[]).get(k)).push([p,q])}});
  return (a,b)=>{const seen=new Set(),n=Math.ceil(dist(a,b)/10);for(let k=0;k<=n;k++)for(const d of [-1,0,1])for(const e of [-1,0,1])seen.add(`${Math.floor((a.x+(b.x-a.x)*k/n)/CELL)+d},${Math.floor((a.z+(b.z-a.z)*k/n)/CELL)+e}`);return [...seen].some(k=>(cells.get(k)??[]).some(([p,q])=>meet(a,b,p,q)))};
}
/** Every way back from a point, driven towards it: lane by lane, as points STEP or so apart, the last furthest back. */
function waysBack(place,p0,p1){
  const h=Math.atan2(p1.z-p0.z,p1.x-p0.x),nodes=new Map(),out=[];
  for(const r of place.roads)for(let i=1;i<r.centreline.length;i++){
    const a=r.centreline[i-1],b=r.centreline[i];if(dist(a,b)<.02)continue;
    // (Driven from `from` to `to`; a one-way road only its own way.)
    for(const [from,to] of r.oneway?[[a,b]]:[[a,b],[b,a]])(nodes.get(key(to))??nodes.set(key(to),[]).get(key(to))).push({r,from,to,g:Math.atan2(to.z-from.z,to.x-from.x)});
  }
  let own=null;
  for(const list of nodes.values())for(const w of list){
    if(about(w.g-h)>.6)continue;
    const l=dist(w.from,w.to),t=Math.max(0,Math.min(l,(p0.x-w.from.x)*Math.cos(w.g)+(p0.z-w.from.z)*Math.sin(w.g))),q={x:w.from.x+Math.cos(w.g)*t,z:w.from.z+Math.sin(w.g)*t},d=dist(p0,q);
    if(d<roadHalfWidth(w.r)+1.5&&(!own||d+about(w.g-h)*3<own.d))own={w,t,q,d:d+about(w.g-h)*3,right:-(p0.x-q.x)*Math.sin(w.g)+(p0.z-q.z)*Math.cos(w.g)};
  }
  if(!own)return [];
  const lane=r=>{const half=roadHalfWidth(r);return r.oneway&&r.lanes.count<2?0:-Math.max(0,half-r.lanes.width/2)};
  const beside=(p,g,off)=>({x:p.x-Math.sin(g)*off,z:p.z+Math.cos(g)*off});
  const go=(w,pts,length,turned,seen)=>{
    const l=dist(w.from,w.to),off=w===own.w||w.r===own.w.r?own.right:lane(w.r),t1=w===own.w?own.t:l,line=[];
    for(let t=t1-(w===own.w?STEP:1);t>.5;t-=STEP)line.push(beside({x:w.from.x+Math.cos(w.g)*t,z:w.from.z+Math.sin(w.g)*t},w.g,off));
    pts=[...pts,...line];length+=t1;
    const next=(nodes.get(key(w.from))??[]).filter(n=>key(n.from)!==key(w.to)&&about(n.g-w.g)<TURN&&!seen.has(`${key(n.from)}>${key(n.to)}`)).sort((a,b)=>about(a.g-w.g)-about(b.g-w.g));
    if(length>MOST||!next.length||out.length>400){out.push({pts,turned});return}
    for(const [i,n] of next.slice(0,3).entries())go(n,pts,length,turned+(next.length>1&&(i||about(n.g-w.g)>.6)?1:0),new Set([...seen,`${key(n.from)}>${key(n.to)}`]));
  };
  go(own.w,[],0,0,new Set());
  return out;
}
/** A line drawn gently: each point the middle of those near it. */
const gentle=line=>line.map((p,i)=>{const n=Math.min(3,i,line.length-1-i),near=line.slice(i-n,i+n+1);return {x:near.reduce((s,q)=>s+q.x,0)/near.length,z:near.reduce((s,q)=>s+q.z,0)/near.length}});
const lines=[];
for(const id of [...new Set(wanted.map(w=>w[0]))]){
  const r=ALL_ROUTES.find(q=>q.id===id);if(!r){console.log(id,'no such route');continue}
  const {place,kerb,keepClear}=await loadScene(r),way=E.decisionPath(place,r,keepClear),cum=cumOf(way),route=withPassedTraffic(withStops(place,r,way),()=>1,way),hidden=walls(place),trail=[];
  const put=new Map();
  globalThis.__driveTrace=s=>{trail.push([s.t,s.car.position.x,s.car.position.z,s.car.heading]);for(const a of s.actors)if(!put.has(a.id))put.set(a.id,a.travelled)};
  const got=await drive({},null,0,undefined,route);delete globalThis.__driveTrace;
  const carAt=t=>{const k=Math.max(0,Math.min(trail.length-1,Math.round((t-trail[0][0])*60))),[,x,z,h]=trail[k];return {x,z,h}};
  for(const [,who] of wanted.filter(w=>w[0]===id)){
    const def=r.actors.find(a=>a.id===who),p=got.pauses.find(q=>q.at.place.when?.actor===who);
    if(!def||!p){console.log(id,who,'not found in the drive');continue}
    // (Without a kink in its first metres, where it was put together.)
    const all=def.path.map(q=>({x:q.x,z:q.z})),on=all.findIndex(q=>dist(q,all[0])>4),old=[all[0],...all.slice(on)],oc=cumOf(old),here={x:p.actors[who].x,z:p.actors[who].z};
    let mark=0,best=Infinity;for(let s=0;s<=oc.at(-1);s+=.5){const d=dist(at(old,oc,s),here);if(d<best){best=d;mark=s}}
    const inView=(q,c)=>{const d=dist(q,c),ahead=(q.x-c.x)*Math.sin(c.h)-(q.z-c.z)*Math.cos(c.h);return !hidden(q,c)&&(d<FAR&&ahead>d*Math.cos(ACROSS)||d<BESIDE&&ahead>-6)};
    const found=[];
    for(const {pts,turned} of [{pts:[],turned:0},...waysBack(place,old[0],old[1])]){
      // From the furthest back to the old start: smoothed, and joined on.
      const joined=[...old.slice(0,1),...pts],back=gentle(joined).reverse(),full=[...back.slice(0,-1),...old],fc=cumOf(full),extra=fc[back.length-1];
      const to=mark+extra;
      for(let s=pts.length?extra-1:Math.max(0,Math.min(mark-20,put.get(who)??0));s>=0;s-=5){
        const time=(to-s)/def.speed,t0=p.t-time-1,car=carAt(t0),q=at(full,fc,s);
        // (Not before the drive begins; one that sets off as it does is on its way from the first moment.)
        const first=t0<trail[0][0]+1.5;
        // (Hidden from as early as it is set going to a second late.)
        if(!first&&[-2-time*EARLY,-1,0,1].some(d=>inView(q,carAt(t0+d))))continue;
        // Where it would run into the learner's car on the way, or off the road, or through what is parked.
        let near=Infinity,off=0,parked=0;
        for(let u=s;u<to;u+=2){const a=at(full,fc,u),c=carAt(t0+1+(u-s)/def.speed);near=Math.min(near,dist(a,c));if(u<extra){if([-.75,.75].some(m=>surfaceAt(place,a.x-a.dz*m,a.z+a.dx*m)?.kind!=='carriageway'))off++;}}
        const cut=[];for(let u=s;u<extra;u+=STEP){const a=at(full,fc,u);cut.push({x:a.x,z:a.z})}
        for(const k of kerb)if(cut.some(a=>dist(a,k)<k.halfWidth+1.2+.6))parked++;
        found.push({s,time,t0,q,near,off,parked,turned,path:pts.length?[...cut,...old]:[at(full,fc,s),...old.filter((_,i)=>oc[i]>s+1)],added:pts.length?extra-s:-s,view:inView(at(full,fc,Math.max(s,extra)),car)});
        break;
      }
    }
    found.sort((a,b)=>(a.off*4+a.parked*4+a.turned*12+a.time*2+(a.near<6?200:0))-(b.off*4+b.parked*4+b.turned*12+b.time*2+(b.near<6?200:0)));
    // (The same way back but for its last metres is no other way.)
    const kinds=[];for(const f of found)if(!kinds.some(k=>dist(k.q,f.q)<15))kinds.push(f);
    const f=kinds[nth-1];
    if(!f){console.log(id,who,`nowhere out of sight (${found.length} ways)`);continue}
    // Set going a little before it has to be: it is held to the car's pace, and never put down nearer.
    const need=f.t0-1-f.time*EARLY,car=carAt(Math.max(need,trail[0][0]+1)),c=r.challenges.find(q=>q.starts.some(s=>s.actor===who));
    const was=c?.starts.find(s=>s.actor===who).at;
    console.log(id,who,`begins ${f.added.toFixed(0)} m further back at (${f.q.x.toFixed(0)}, ${f.q.z.toFixed(0)}), ${dist(f.q,carAt(f.t0)).toFixed(0)} m from the car, ${f.time.toFixed(0)} s before; ${f.turned} turns, ${f.off} off the road, ${f.parked} parked, nearest ${f.near.toFixed(0)} m; set going at (${car.x.toFixed(1)}, ${car.z.toFixed(1)}) was (${was?.x}, ${was?.z}); ${kinds.length} ways`);
    lines.push(JSON.stringify({route:id,actor:who,path:f.path.map(q=>[+q.x.toFixed(1),+q.z.toFixed(1)]),challenge:c?.id,at:[+car.x.toFixed(1),+car.z.toFixed(1)],was:was&&[was.x,was.z],t0:need}));
  }
}
if(file)fs.appendFileSync(file,lines.map(l=>l+'\n').join(''));
process.exit(0);
