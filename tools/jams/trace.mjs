// How long waits come about: one drive after another, a line a second of who stands where and why (node tools/jams/trace.mjs <list.json: [[set, pattern], ...]> <part/of> <folder>).
import fs from 'node:fs';
const [list,part,out]=process.argv.slice(2),[p,of]=part.split('/').map(Number);
const {engine}=await import(process.cwd()+'/tools/centres/draft/lib.mjs');const E=await engine(),L=E.L;
const D=await L('/tests/unit/decisionDrive.ts'),{ALL_ROUTES}=await L('/src/decision/routes/index.ts'),{TrafficSignals}=E;
fs.mkdirSync(out,{recursive:true});
for(const [i,[id,seed]] of JSON.parse(fs.readFileSync(list)).entries()){if(i%of!==p-1)continue;const f=`${out}/${id}.${seed}.json`;if(fs.existsSync(f))continue;
  const r0=ALL_ROUTES.find(r=>r.id===id);if(!r0){console.log('no route',id);continue}
  const route=await D.asDriven(r0),S=await D.loadScene(route),lit=new TrafficSignals(S.place).stops.map(s=>({x:s.lane.x,z:s.lane.z,h:s.heading,id:s.id}));
  const rows=[];let next=0,near=0,ns=0;
  globalThis.__driveTrace=x=>{if(x.t<next)return;next=x.t+1;ns++;
    const T=new Map(x.traffic.map(c=>[c.id,c]));
    rows.push([Math.round(x.t),+x.car.position.x.toFixed(1),+x.car.position.z.toFixed(1),+x.car.speed.toFixed(1),x.state,x.heldBy,x.traffic.map(c=>[+c.id.slice(8),+c.x.toFixed(1),+c.z.toFixed(1),+(c.heading*57.3).toFixed(0),+c.speed.toFixed(1),c.why]),x.lights.map(l=>l.state==='green'?'g':l.state==='red'?'r':'a').join('')])};
  const t0=Date.now(),r=await D.drive({},null,seed?30:0,seed||undefined,route);
  fs.writeFileSync(f,JSON.stringify({id,seed,driven:r.driven,stand:r.longestStand,near:r.nearby,met:r.met,metWho:r.metWho,closestTraffic:r.closestTraffic,passed:!!r.result?.passed,pauses:r.pauses.map(q=>[`${q.at.challenge.id}/${q.at.stage.id}`,q.t]),lit,rows}));
  console.log(id,seed,r.driven.toFixed(0),((Date.now()-t0)/1000).toFixed(0)+' s');}
await E.vite.close();process.exit(0);
