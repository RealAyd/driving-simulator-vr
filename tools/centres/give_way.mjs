// Where a scenario waits for traffic at a junction with no lights and no roundabout, and the road it comes out of has no give
// way line, or the road it is told has priority has one. As the map has it, and as the app does (src/decision/giveWay.ts).
//
//   node tools/centres/give_way.mjs [<route ids>] [--part 0/3]      (no ids: every route)
//
// Exits 1 where any is left as the app has it.
import {engine} from './draft/lib.mjs';
const args=process.argv.slice(2),k=args.indexOf('--part'),[part,of]=(k<0?'0/1':args.splice(k,2)[1]).split('/').map(Number);
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{waitsOf,wrongLines}=await E.L('/src/decision/giveWay.ts');
const scenes=new Map();for(const r of ALL_ROUTES)scenes.set(r.scene,[...(scenes.get(r.scene)??[]),r]);
const say=(place,list,mark)=>{const name=id=>place.roads.find(r=>r.id===id)?.name??id;
  for(const w of list)console.log(`${mark} ${w.route}/${w.challenge}: ${w.out?'out of':'turning off'} ${name(w.own.road)}, waits for ${[...new Set(w.main.map(m=>name(m.road)))].join(' / ')}${w.missing?', no line':''}${w.onMain.length?', a line on the main road':''}`)};
let waits=0,before=0,after=0;
for(const [i,routes] of [...scenes.values()].entries()){
  if(i%of!==part||args.length&&!routes.some(r=>args.includes(r.id)))continue;
  const mapped=E.loadRoads(routes[0],true),place=E.loadRoads(routes[0]),all=waitsOf(mapped,routes),was=wrongLines(mapped,all),is=wrongLines(place,waitsOf(place,routes));
  waits+=all.length;before+=was.length;after+=is.length;say(mapped,was,'map');say(place,is,'app');
}
console.log(`${waits} waits: ${before} wrong as mapped, ${after} in the app`);
await E.vite.close();process.exit(after?1:0);
