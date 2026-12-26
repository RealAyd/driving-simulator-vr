// Bus stops on a set's way where a bus stands in the lane and the learner has to go round it: for "Passing a stopped bus".
//
//   node tools/centres/bus_stops.mjs <route ids|all> [--part k/n] [--all]      --all: those that will not do too, and why
//
// One will do where the stop is on the learner's side, no lay-by; one lane each way, on one road; room for the car beside the bus
// (ROOM between them) without going over the far kerb; a straight view of VIEW metres from where the car waits behind it; and no junction,
// crossing or lights from there to CLEAR metres beyond the bus. The scenario nearest to it is named: the one it would take the place of.
import {at,cumOf,engine,project,r1} from './draft/lib.mjs';
const args=process.argv.slice(2),take=(n,d)=>{const i=args.indexOf(n);return i<0?d:args.splice(i,2)[1]},flag=n=>{const i=args.indexOf(n);if(i>=0)args.splice(i,1);return i>=0};
const [part,parts]=take('--part','1/1').split('/').map(Number),every=flag('--all');
/** Metres: the view, clear beyond the bus, between car and bus, the bus's length and width, how far it stands from the kerb, the car's width, and how
 * far behind the bus the car waits. */
const VIEW=120,CLEAR=40,ROOM=1,BUS=11.5,WIDE=2.55,KERB=.25,CAR=1.8,BEHIND=9;
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{surfaceAt,roadsNear,sampleRoad,roadHalfWidth}=await E.L('/src/world/roadGeometry.ts'),{junctionMouths}=await E.L('/src/world/junctionControls.ts');
const {placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),{junctionDiscs}=await E.L('/src/decision/plan.ts');
const list=args.includes('all')?ALL_ROUTES:args.map(id=>ALL_ROUTES.find(r=>r.id===id)).filter(Boolean);
for(const route of list.filter((_,i)=>i%parts===part-1)){
  const place=E.loadRoads(route),path=E.decisionPath(place,route),stops=place.furniture.filter(f=>f.kind==='bus-stop');
  if(!path){console.log(`${route.id} no way`);continue}
  const cum=cumOf(path),on=p=>surfaceAt(place,p.x,p.z)?.kind==='carriageway',road=p=>{let b=null;for(const r of roadsNear(place.roads,p.x,p.z)){const s=sampleRoad(r,p.x,p.z);if(s.distance<roadHalfWidth(r)&&(!b||s.distance<b.d))b={r,d:s.distance}}return b?.r};
  const mouths=junctionMouths(place).map(m=>({x:m.x??m.position?.x??m.road.centreline[0].x,z:m.z??m.position?.z??m.road.centreline[0].z,m}));
  const cross=place.crossings.flatMap(c=>{const r=place.roads.find(q=>q.id===c.roadId);if(!r)return [];const cl=r.centreline,q=at(cl,cumOf(cl),c.along);return [{x:q.x,z:q.z}]});
  const discs=junctionDiscs(place),points=placeRoutePoints(route,path);
  let good=0;
  for(const f of stops){
    const p=project(path,cum,f.position);
    if(!p||p.d>7||p.across>0)continue;
    // (The bus's front is level with the stop.)
    const front=p.s,back=front-BUS,wait=back-BEHIND,why=[];
    if(wait<60||front+VIEW>cum.at(-1))continue;
    const q=at(path,cum,front-BUS/2),r=road(q);
    if(!r)continue;
    if(r.oneway||r.lanes.count!==2)why.push(`${r.lanes.count} lanes${r.oneway?', one way':''}`);
    // The kerbs either side, all along the bus (metres from the way, left and right).
    const kerb=(s,side)=>{const a=at(path,cum,s);for(let d=0;d<9;d+=.1)if(!on({x:a.x-a.dz*side*d,z:a.z+a.dx*side*d}))return d;return 9};
    let wide=Infinity,left=0;for(let s=back-4;s<=front+4;s+=2){const l=kerb(s,-1),rr=kerb(s,1);wide=Math.min(wide,l+rr);left=Math.max(left,l)}
    if(wide<KERB+WIDE+ROOM+CAR+.3)why.push(`road ${wide.toFixed(1)} m wide`);
    if(left>3.6)why.push(`${left.toFixed(1)} m to the kerb: a lay-by?`);
    // Straight from where the car waits: how far a point VIEW on is off the line, at most, on the way to it.
    const a=at(path,cum,wait);let bend=0;for(let s=wait;s<=wait+VIEW;s+=5){const b=at(path,cum,s);bend=Math.max(bend,Math.abs((b.x-a.x)*-a.dz+(b.z-a.z)*a.dx))}
    if(bend>4)why.push(`bends ${bend.toFixed(1)} m`);
    const near=(list,reach,what)=>{for(let s=wait-10;s<=front+CLEAR;s+=3){const b=at(path,cum,s),m=list.find(m=>Math.hypot(m.x-b.x,m.z-b.z)<(m.radius??0)+reach);if(m){why.push(`${what} ${Math.round(s-front)} m from its front`);return}}};
    near(cross,6,'crossing');near(discs,3,'roundabout');near(place.signals.map(g=>g.position),12,'lights');
    // Side roads: any other road's end on this one.
    const names=new Set([r.id]);let side=null;
    for(let s=wait-10;s<=front+CLEAR&&side===null;s+=2){const b=at(path,cum,s);for(const o of roadsNear(place.roads,b.x,b.z)){if(names.has(o.id)||o.name&&o.name===r.name)continue;if([o.centreline[0],o.centreline.at(-1)].some(e=>Math.hypot(e.x-b.x,e.z-b.z)<roadHalfWidth(r)+2.5)){side=`${o.name??o.id} joins ${Math.round(s-front)} m from its front`;break}}}
    if(side)why.push(side);
    const c=route.challenges.map(c=>({c,d:Math.min(...Object.values(c.place).map(x=>Math.abs(points.get(x.pause.at)-front)))})).sort((x,y)=>x.d-y.d)[0];
    if(!why.length)good++;
    if(!why.length||every)console.log(`${route.id} ${why.length?'no ':'YES'} ${r.name??r.id} at p(${r1(f.position.x)},${r1(f.position.z)}) s=${Math.round(front)} width ${wide.toFixed(1)} bend ${bend.toFixed(1)}; nearest scenario ${c.c.id} ${Math.round(c.d)} m${why.length?`: ${why.join('; ')}`:''}`);
  }
  console.log(`${route.id}: ${good} of ${stops.length} stops in the scene`);
}
await E.vite.close();process.exit(0);
