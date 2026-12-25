// Where the learner's car runs on the road, all the way round each route: its body (4.06 x 1.75 m) over the kerb, over the
// middle line of a two-way road, on the hatched island before a roundabout, or nearer than 0.3 m to an island's bollard; and the
// same where it stands for each question. The way is the one the app plans (its `shifts` with it). Changes nothing.
//
//   node tools/centres/car_line.mjs <route ids|all> [--part 1/4] [--json file] [--all]
//
// A find is a stretch: how far in it goes at most (metres), how long it is, and the scenario it belongs to. Without --all, what
// lasts under 2 m or goes in less than 0.15 m is left out, and so is the middle line close to a turn (a car swings there).
import fs from 'node:fs';
import {engine,cumOf,project,at,dist,r1} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},ALL=process.argv.includes('--all'),out=arg('--json'),[part,of]=arg('--part','1/1').split('/').map(Number);
const skip=new Set([arg('--part'),out]),ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!skip.has(a)).flatMap(a=>a.split(',')).filter(Boolean);
if(!ids.length){console.log('node tools/centres/car_line.mjs <route ids|all> [--part 1/4] [--json file] [--all]');process.exit(1)}
const HALF=.875,LONG=2.03,NEAR_BOLLARD=.3;
const E=await engine();
const {AUTHORED_ROUTES}=await E.L('/src/decision/routes/index.ts'),{layoutRoundabouts,splitterOutline}=await E.L('/src/world/roundaboutLayout.ts'),G=await E.L('/src/world/roadGeometry.ts');
const inside=(p,poly)=>{let h=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)h=!h}return h};
const routes=AUTHORED_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1),finds=[];
for(const r of routes){
  const place=E.loadRoads(r),path=E.decisionPath(place,r,[]);
  if(!path){finds.push({route:r.id,challenge:'',kind:'no way',text:'no way planned'});continue}
  const cum=cumOf(path),L=cum.at(-1),lay=layoutRoundabouts(place),islands=lay.splitters.map(s=>({o:splitterOutline(s),c:splitterOutline(s)[0]}));
  const roads=new Map(place.roads.map(q=>[q.id,q])),long=new Map();
  const lengthOf=q=>long.get(q)??long.set(q,cumOf(q.centreline).at(-1)).get(q);
  // The scenarios along the way: where each is said, stops and ends.
  let from=0;const stops=[],spans=[];
  for(const c of r.challenges){
    const s0=project(path,cum,c.instructAt,from,from+1700)?.s??from;from=s0;let end=s0;
    for(const st of c.stages){const q=project(path,cum,c.place[st.id].pause.at,s0,s0+900);if(q){stops.push({c:c.id,st:st.id,s:q.s,off:q.d});end=Math.max(end,q.s)}}
    spans.push({c:c.id,a:s0,b:end+25});
  }
  const whose=s=>(spans.findLast(x=>s>=x.a&&s<=x.b)??spans.findLast(x=>s>=x.a)??spans[0])?.c??'';
  const look=s=>{
    const m=at(path,cum,s),a=at(path,cum,s-1),b=at(path,cum,s+1),l=dist(a,b)||1,f={x:(b.x-a.x)/l,z:(b.z-a.z)/l},R={x:-f.z,z:f.x},p=(u,v)=>({x:m.x+f.x*u+R.x*v,z:m.z+f.z*u+R.z*v}),got={};
    const on=q=>G.surfaceAt(place,q.x,q.z);
    // The kerb: a side of the body off every carriageway, where its middle is on one (a yard or a car park is no road).
    if(on(m)?.kind==='carriageway')for(const side of [-1,1]){
      let deep=0;for(const u of [-LONG*.8,0,LONG*.8]){let v=0;while(v<HALF&&on(p(u,side*(HALF-v)))?.kind==='pavement')v+=.1;if(on(p(u,0))?.kind==='carriageway')deep=Math.max(deep,v)}
      if(deep>0)got.kerb=Math.max(got.kerb??0,deep);
    }
    // The middle line.
    const here=on(m),q=here&&roads.get(here.roadId);
    if(q&&!q.oneway&&q.lanes.count===2){
      const k=G.sampleRoad(q,m.x,m.z),d=G.pointAtAlong(q,k.along).direction,same=d.x*f.x+d.z*f.z,over=(same>0?1:-1)*k.lateral+HALF;
      const turn=place.junctions.some(j=>dist(j.position,m)<j.radius+12)||k.along<10||k.along>lengthOf(q)-10||Math.abs(same)<.97;
      if(over>.05&&(ALL||!turn))got.middle=over;
    }
    for(const i of islands)if(dist(i.c,m)<25)for(let u=-LONG;u<=LONG;u+=.4)for(let v=-HALF;v<=HALF+.01;v+=.175)if(inside(p(u,v),i.o))got.hatching=Math.max(got.hatching??0,HALF-v);
    for(const o of lay.bollards){const dx=o.at.x-m.x,dz=o.at.z-m.z,u=dx*f.x+dz*f.z,v=dx*R.x+dz*R.z,d=Math.hypot(Math.max(0,Math.abs(u)-LONG),Math.max(0,Math.abs(v)-HALF))-.17;if(d<NEAR_BOLLARD)got.bollard=Math.max(got.bollard??0,NEAR_BOLLARD-d)}
    return got;
  };
  const open={};
  const close=(kind,s)=>{const o=open[kind];if(!o)return;delete open[kind];const len=s-o.a;
    if(ALL||kind==='bollard'||(len>=2&&o.most>=.15))finds.push({route:r.id,challenge:whose(o.at),kind,most:+o.most.toFixed(2),length:Math.round(len),x:r1(at(path,cum,o.at).x),z:r1(at(path,cum,o.at).z),s:Math.round(o.at)})};
  for(let s=2;s<L-2;s+=1){const g=look(s);for(const kind of ['kerb','middle','hatching','bollard']){if(g[kind]){const o=open[kind]??={a:s,most:0,at:s};if(g[kind]>o.most){o.most=g[kind];o.at=s}}else close(kind,s)}}
  for(const kind of Object.keys(open))close(kind,L);
  for(const t of stops){const g=look(Math.min(L-2,Math.max(2,t.s)));for(const kind of ['kerb','middle','hatching'])if((g[kind]??0)>=.1)finds.push({route:r.id,challenge:t.c,stage:t.st,kind:`stands: ${kind}`,most:+g[kind].toFixed(2),length:0,x:r1(at(path,cum,t.s).x),z:r1(at(path,cum,t.s).z),s:Math.round(t.s)})}
  for(const t of stops)if(t.off>1.2)finds.push({route:r.id,challenge:t.c,stage:t.st,kind:'marker',most:+t.off.toFixed(2),length:0,x:0,z:0,s:Math.round(t.s)});
}
const SAY={kerb:'over the kerb',middle:'over the middle line',hatching:'on the hatched island',bollard:'too near a bollard',marker:'the marker is off the way driven'};
for(const f of finds)console.log(`${f.route} ${f.challenge}${f.stage?`/${f.stage}`:''} [${f.kind}] ${SAY[f.kind]??SAY[f.kind.replace('stands: ','')]} by ${f.most} m${f.length?` for ${f.length} m`:''} at p(${f.x},${f.z})`);
if(out)fs.writeFileSync(out,finds.map(f=>JSON.stringify(f)).join('\n')+'\n');
console.log(`${routes.length} routes, ${new Set(finds.map(f=>f.route)).size} with something`);
await E.vite.close();process.exit(0);
