// Give way and stop lines painted out in the middle of the road: what is just behind the line is not the road that comes out there but
// another one it goes over (the near half of a dual carriageway). `moved`: before the first road now (junctionControls.ts, `crosses`).
//
//   node tools/centres/lone_lines.mjs [--centres] [--part 0/3]      (scenes of the scenario sets; --centres: the 350 free drives)
import {engine} from './draft/lib.mjs';
const args=process.argv.slice(2),k=args.indexOf('--part'),[part,of]=(k<0?'0/1':args[k+1]).split('/').map(Number),centres=args.includes('--centres');
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{junctionMouths,crossedBefore}=await E.L('/src/world/junctionControls.ts');
const {pointAtAlong}=await E.L('/src/world/roadGeometry.ts'),{openFreeDrive,freeDriveCentres}=await E.L('/tests/unit/freeDrivePlace.ts');
const scenes=[...new Map(ALL_ROUTES.map(r=>[r.scene,r])).values()],names=centres?await freeDriveCentres():scenes;
let lines=0,lone=0,moved=0;
for(const [i,n] of names.entries()){
  if(i%of!==part)continue;
  const place=centres?(await openFreeDrive(n)).place:E.loadRoads(n);
  for(const m of junctionMouths(place)){
    if(m.edge&&!m.edge.length)continue;
    lines++;
    if(m.crosses){moved++;const p=pointAtAlong(m.road,m.lineAlong);console.log(`moved ${centres?n:n.scene} p(${p.x.toFixed(1)},${p.z.toFixed(1)}) ${m.road.name??m.road.id} over ${m.main.name??m.main.id} to ${m.main2?.name??m.main2?.id}`)}
    const over=crossedBefore(place,m.road,m.atEnd,m.lineAlong,[m.main,m.main2]);
    if(!over)continue;
    lone++;const p=pointAtAlong(m.road,m.lineAlong);
    console.log(`${centres?n:n.scene} p(${p.x.toFixed(1)},${p.z.toFixed(1)}) ${m.road.name??m.road.id} on to ${m.main.name??m.main.id}, over ${over.road.name??over.road.id}`);
  }
}
console.log(`${lines} lines, ${moved} before the first road it goes over instead of out in the middle, ${lone} still out in the road`);
await E.vite.close();process.exit(0);
