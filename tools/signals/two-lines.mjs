// every pair of signal lines one after the other in one lane, up to 25 m apart along the road, ever green against red
// node tools/signals/two-lines.mjs . <out.json> <part>/<of>: the 407 scenario scenes, about 15 minutes in two parts (the free-drive maps, public/centres, were counted the same way). two-lines.json: the pairs found, once for each centre (28 December 2026, on 3d1f9c8ac).
import fs from 'node:fs';process.chdir(process.argv[2]);const out=process.argv[3],[part,of]=process.argv[4].split('/').map(Number);
const {engine}=await import(process.cwd()+'/tools/centres/draft/lib.mjs');const E=await engine(),L=E.L;
const D=await L('/tests/unit/decisionDrive.ts'),{ALL_ROUTES}=await L('/src/decision/routes/index.ts'),{decisionPath}=await L('/src/decision/plan.ts'),{TrafficSignals}=await L('/src/world/trafficSignals.ts'),{pointAtAlong}=await L('/src/world/roadGeometry.ts');
const by=new Map();for(const r of ALL_ROUTES)by.set(r.scene,[...(by.get(r.scene)??[]),r]);
const roadLength=r=>{let l=0;for(let i=1;i<r.centreline.length;i++)l+=Math.hypot(r.centreline[i].x-r.centreline[i-1].x,r.centreline[i].z-r.centreline[i-1].z);return l};
const res=[];let n=0,approaches=0;const FAR=25;
for(const [scene,routes] of [...by].filter((_,i)=>i%of===part)){
  n++;const {place,keepClear}=await D.loadScene(routes[0]),T=new TrafficSignals(place),roads=place.roads;approaches+=T.stops.length;
  const ends=r=>[r.centreline[0],r.centreline.at(-1)];
  const pairs=[];
  for(const a of T.stops){
    const todo=[{road:a.road,dir:a.dir,at:a.along,gone:0}],seen=new Set();
    while(todo.length){const w=todo.pop(),k=w.road.id+w.dir;if(seen.has(k))continue;seen.add(k);
      const len=roadLength(w.road),left=w.dir>0?len-w.at:w.at;
      for(const b of T.stops)if(b!==a&&b.road===w.road&&b.dir===w.dir){const on=(b.along-w.at)*w.dir;if(on>.5&&w.gone+on<=FAR)pairs.push({a,b,far:w.gone+on})}
      if(w.gone+left>FAR)continue;
      const e=w.dir>0?w.road.centreline.at(-1):w.road.centreline[0],p=pointAtAlong(w.road,w.dir>0?len:0).direction,h={x:p.x*w.dir,z:p.z*w.dir};
      for(const r of roads){if(r===w.road&&len>0&&!(Math.hypot(ends(r)[0].x-ends(r)[1].x,ends(r)[0].z-ends(r)[1].z)<.5))continue;
        const go=(at,dir)=>{if(r.oneway&&dir<0)return;const q=pointAtAlong(r,at).direction;if((q.x*h.x+q.z*h.z)*dir>.3)todo.push({road:r,dir,at,gone:w.gone+left})};
        if(Math.hypot(ends(r)[0].x-e.x,ends(r)[0].z-e.z)<.6)go(0,1);if(Math.hypot(ends(r)[1].x-e.x,ends(r)[1].z-e.z)<.6)go(roadLength(r),-1)}
    }
  }
  if(!pairs.length)continue;
  const m=pairs.map(()=>({gr:0,rg:0,most:0,run:0,green:0}));
  for(let t=0;t<600;t+=.25){T.fixedUpdate(.25);pairs.forEach((p,i)=>{const x=m[i];if(p.a.state==='green')x.green+=.25;if(p.a.state==='green'&&p.b.state==='red'){x.gr+=.25;x.run+=.25;x.most=Math.max(x.most,x.run)}else x.run=0;if(p.a.state==='red'&&p.b.state==='green')x.rg+=.25})}
  const paths=routes.map(r=>({r,path:decisionPath(place,r,keepClear)}));
  const passes=(path,s)=>{for(let i=1;i<path.length;i++){const p=path[i-1],q=path[i],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(!l)continue;const u=Math.max(0,Math.min(1,((s.lane.x-p.x)*dx+(s.lane.z-p.z)*dz)/l/l));if(Math.hypot(p.x+dx*u-s.lane.x,p.z+dz*u-s.lane.z)<=s.reach&&(dx*Math.sin(s.heading)-dz*Math.cos(s.heading))/l>.7)return i}return 0};
  pairs.forEach((p,i)=>{
    const src=s=>{const g=place.signals.find(g=>g.id===s.group);return g?.stops[+s.id.split('-').at(-1)]};const lit=(r,s)=>r.challenges.filter(c=>c.lights&&Math.hypot(c.lights.x-s.lane.x,c.lights.z-s.lane.z)<6).map(c=>r.id+'/'+c.id);
    res.push({scene,together:!m[i].gr&&!m[i].rg,seconds:m[i].gr/600,mapped:[src(p.a)?.mapped??null,src(p.b)?.mapped??null],asked:[...new Set(routes.flatMap(r=>[...lit(r,p.a),...lit(r,p.b)]))],road:[p.a.road.id,p.b.road.id],along:[+p.a.along.toFixed(1),+p.b.along.toFixed(1)],a:p.a.id,b:p.b.id,at:[+p.a.x.toFixed(0),+p.a.z.toFixed(0)],to:[+p.b.x.toFixed(0),+p.b.z.toFixed(0)],far:+p.far.toFixed(1),sameSet:p.a.group===p.b.group,kinds:[p.a,p.b].map(s=>place.signals.find(g=>g.id===s.group)?.kind),turn:Math.round(Math.abs(Math.atan2(Math.sin(p.b.heading-p.a.heading),Math.cos(p.b.heading-p.a.heading)))*57.3),firstGreenSecondRed:Math.round(m[i].gr/m[i].green*100),most:m[i].most,rg:Math.round(m[i].rg/6),lines:[p.a.line,p.b.line],
     sets:paths.filter(({path})=>{const x=passes(path,p.a),y=passes(path,p.b);return x&&y&&Math.abs(x-y)<40}).map(({r})=>r.id)})});
}
fs.writeFileSync(out,JSON.stringify({n,approaches,res}));console.log(n,'scenes',approaches,'lines',res.length,'pairs');process.exit(0);
