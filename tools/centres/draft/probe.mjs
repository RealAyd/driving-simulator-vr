// node probe.mjs dump <scene> <out.json>
// node probe.mjs plan <spec.json> [out.json]     spec: {scene,start:{x,z,headingDeg},through:[[x,z],...]}
import fs from 'node:fs';
import {engine,dist,cumOf,at,project,roadAt,hdg,r1,sceneFeatures} from './lib.mjs';
const [cmd,a1,a2]=process.argv.slice(2);
const E=await engine();
const spec=cmd==='plan'?JSON.parse(fs.readFileSync(a1,'utf8')):{scene:a1,start:{x:0,z:0,headingDeg:0},through:[]};
const route={id:'probe',scene:spec.scene,start:spec.start,through:(spec.through??[]).map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]};
const {place,kerb,keepClear}=await E.loadScene(route);
const F=sceneFeatures(E,place,kerb);
const out={roads:place.roads.map(r=>({id:r.id,name:r.name??null,oneway:!!r.oneway,lanes:r.lanes.count,mph:r.speedLimitMph,c:r.centreline.map(p=>[r1(p.x),r1(p.z)])})),...F,kerb:kerb.map(k=>[r1(k.x),r1(k.z)]),bus:place.furniture.filter(f=>f.kind==='bus-stop').map(f=>[r1(f.position.x),r1(f.position.z)])};
if(cmd==='plan'){
  const path=E.decisionPath(place,route,keepClear);
  if(!path){console.log('CANNOT PLAN');
    // which through point fails: try prefixes
    for(let n=1;n<=route.through.length;n++){const p=E.decisionPath(place,{...route,through:route.through.slice(0,n)},keepClear);console.log(' prefix',n,route.through[n-1],p?`ok ${Math.round(cumOf(p).at(-1))} m`:'FAILS');if(!p)break}
  }else{
    const cum=cumOf(path);out.path=path.map(p=>[r1(p.x),r1(p.z)]);
    console.log(`length ${Math.round(cum.at(-1))} m, ${path.length} points; end (${r1(path.at(-1).x)}, ${r1(path.at(-1).z)})`);
    // legs by road name
    let cur=null,from=0;const legs=[];
    for(let i=0;i<path.length;i++){const r=roadAt(place.roads,path[i])?.road,n=r?.name??r?.id??'?';if(n!==cur){if(cur!==null)legs.push({n:cur,from,to:cum[i]});cur=n;from=cum[i]}}
    legs.push({n:cur,from,to:cum.at(-1)});
    // merge blips shorter than 12 m into the previous leg
    const m=[];for(const l of legs){if(m.length&&(l.to-l.from<12||m.at(-1).n===l.n)){m.at(-1).to=l.to}else m.push({...l})}
    const events=[];
    for(const [i,l] of m.entries()){
      const a=at(path,cum,Math.max(0,l.from-18)),b=at(path,cum,Math.min(cum.at(-1),l.from+18));
      let turn=hdg(b.dx,b.dz)-hdg(a.dx,a.dz);turn=((turn+540)%360)-180;
      const q=at(path,cum,l.from);
      const rd=place.roads.find(r=>(r.name??r.id)===l.n);
      events.push({s:l.from,t:`ROAD ${l.n} (${Math.round(l.to-l.from)} m)${i?` turn ${turn>25?'RIGHT':turn<-25?'LEFT':'ahead'} ${Math.round(turn)}`:''} at (${r1(q.x)}, ${r1(q.z)}) hdg ${Math.round(hdg(q.dx,q.dz))} ${rd?.speedLimitMph??''}mph${rd?.oneway?' 1way':''}`});
    }
    for(const j of F.minis){const q=project(path,cum,j);if(q.d<12)events.push({s:q.s,t:`MINI-ROUNDABOUT (${r1(j.x)}, ${r1(j.z)}) d ${r1(q.d)}`})}
    for(const j of F.rings){const q=project(path,cum,j);if(q.d<j.r+12)events.push({s:q.s,t:`ROUNDABOUT (${r1(j.x)}, ${r1(j.z)}) reach ${r1(j.r)} d ${r1(q.d)}`})}
    for(const st of F.stops){ // every pass
      for(let i=1;i<path.length;i++){const d=dist(path[i],st);if(d<3.5&&dist(path[i-1],st)>=d&&(i+1>=path.length||dist(path[i+1],st)>d)){
        const q=at(path,cum,cum[i]);let dh=Math.abs(hdg(q.dx,q.dz)-((st.heading+360)%360));dh=Math.min(dh,360-dh);
        if(dh<50)events.push({s:cum[i],t:`STOP LINE ${st.group} (${r1(st.x)}, ${r1(st.z)}) ${F.groups.find(g=>g.id===st.group)?.kind}`})}}
    }
    for(const c of F.cross){for(let i=1;i<path.length;i++){const d=dist(path[i],c);if(d<c.half+1&&dist(path[i-1],c)>=d&&(i+1>=path.length||dist(path[i+1],c)>d))events.push({s:cum[i],t:`CROSSING ${c.kind} ${c.id} (${r1(c.x)}, ${r1(c.z)}) on ${c.road}`})}}
    // side roads met along the way (ends of other roads within 9 m of the path)
    for(const r of place.roads){for(const [e,n] of [[r.centreline[0],r.centreline[1]],[r.centreline.at(-1),r.centreline.at(-2)]]){
      const q=project(path,cum,e);if(!q||q.d>9)continue;const here=roadAt(place.roads,at(path,cum,q.s))?.road;if(!here||(here.name??here.id)===(r.name??r.id))continue;
      const p=at(path,cum,q.s),off=(n.x-e.x)*-p.dz+(n.z-e.z)*p.dx;
      events.push({s:q.s,t:`  side ${off>0?'R':'L'} ${r.name??r.id}${r.oneway?' 1way':''}`})}}
    events.sort((x,y)=>x.s-y.s);
    let last='';for(const e of events){const line=`${String(Math.round(e.s)).padStart(5)}  ${e.t}`;if(line!==last)console.log(line);last=line}
    // parked cars near the path (for pull-up siting): list stretches >=80 m with no kerb car within 6 m of the path on the left
    const busy=new Array(Math.ceil(cum.at(-1)/5)).fill(false);
    for(const k of kerb){const q=project(path,cum,k);if(q.d<7&&q.across<0)busy[Math.floor(q.s/5)]=true}
    let runs=[],st=null;busy.forEach((b,i)=>{if(!b&&st===null)st=i;if((b||i===busy.length-1)&&st!==null){if((i-st)*5>=90)runs.push(`${st*5}-${i*5}`);st=null}});
    console.log('kerb-clear stretches (left, >=90 m):',runs.join(' '));
    {const busy2=new Array(Math.ceil(cum.at(-1)/5)).fill(false);for(const k of kerb){const q=project(path,cum,k);if(q.d<11)busy2[Math.floor(q.s/5)]=true}
     let r2=[],s2=null;busy2.forEach((b,i)=>{if(!b&&s2===null)s2=i;if((b||i===busy2.length-1)&&s2!==null){if((i-s2)*5>=70)r2.push(`${s2*5}-${i*5}`);s2=null}});
     console.log('clear of parked cars on both sides (>=70 m):',r2.join(' '))}
  }
}
fs.writeFileSync(a2??'dump.json',JSON.stringify(out));
await E.vite.close();process.exit(0);
