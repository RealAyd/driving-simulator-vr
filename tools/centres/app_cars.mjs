// Drives routes past the cars the app really parks. The drive checks lay out the streets with the earlier vehicle set;
// the app uses the Traffic Cars pack (src/app/main.ts), whose cars are other sizes and so stand in other places,
// and moves the scene's start before it parks them.
//
//   node tools/centres/app_cars.mjs <route-id|all> [...] [--traffic 4,14] [--quick]
//
// --quick: no drive, a few seconds a route: whether the car starts against something, and whether its planned way
// passes a parked car with less than 0.2 m to spare (one to drive, not a fault yet).
// Without --traffic: the right answers, no background traffic (about 30 s a route). A route is BAD when the car leaves
// the road, touches something, comes within 0.3 m of traffic, stands over a minute or does not finish.
import {engine} from './draft/lib.mjs';

const args=process.argv.slice(2),quick=args.includes('--quick');if(quick)args.splice(args.indexOf('--quick'),1);
const at=args.indexOf('--traffic'),seeds=at<0?[null]:args.splice(at,2)[1].split(',').map(Number);
const E=await engine();
const {useVehicleSet}=await E.L('/src/assets/carSpecs.ts');useVehicleSet('traffic');
const {RoadNetwork}=await E.L('/src/test/route.ts');
// (As settleStart in src/app/main.ts: parked cars are kept clear of this start, not of the route's own.)
globalThis.__settleStart=l=>{
  if(l.roads.length<20)return;
  const net=new RoadNetwork(l),b=net.startNear(l.spawn.position.x,l.spawn.position.z,l.spawn.headingDeg*Math.PI/180);
  l.spawn={position:{x:b.x,z:b.z},headingDeg:(b.heading*180/Math.PI+360)%360,roadId:net.locate(b.x,b.z,b.heading)?.road.id??l.spawn.roadId};
};
const {DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');
const {drive,loadScene}=await E.L('/tests/unit/decisionDrive.ts');
const {withPassedTraffic}=await E.L('/src/decision/passing.ts');
const LONGEST=1500;
let bad=0;
for(const id of args[0]==='all'?DECISION_ROUTES.map(r=>r.id):args){
  const plain=DECISION_ROUTES.find(r=>r.id===id);if(!plain){console.log(`${id}: no such route`);bad++;continue}
  const {place,keepClear,obstacles}=await loadScene(plain),path=E.decisionPath(place,plain,keepClear);
  if(!path){console.log(`BAD ${id}: no way through`);bad++;continue}
  if(quick){
    const st=plain.start,on=obstacles.firstCollision({position:{x:st.x,y:0,z:st.z},heading:st.headingDeg*Math.PI/180},.9,2.15),near=new Map();
    path.forEach((p,i)=>{const q=path[i+1];if(!q)return;
      const hit=obstacles.firstCollision({position:{x:p.x,y:0,z:p.z},heading:Math.atan2(q.x-p.x,-(q.z-p.z))},1.1,2.15);
      if(hit?.startsWith('kerb-car')&&!near.has(hit))near.set(hit,`${hit} (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`)});
    if(on)bad++;
    console.log(on?`BAD ${id}: starts against ${on}`:near.size?`near ${id}: ${[...near.values()].join(', ')}`:`ok  ${id}`);continue;
  }
  const route=withPassedTraffic(plain,()=>1,path);
  for(const seed of seeds){
    let last;globalThis.__driveTrace=x=>{last=x;if(x.t>LONGEST)throw new Error('too long')};
    const what=seed===null?id:`${id} pattern ${seed}`,why=[];
    try{
      const r=await(seed===null?drive({},null,0,undefined,route):drive({},null,30,seed,route));
      if(!r.result?.passed)why.push('not passed');
      if(r.offRoad>5)why.push(`off the road ${r.offAt[0]}`);
      if(r.fixedHits.length)why.push(`touches ${r.fixedHits.join(', ')}`);
      if(r.closestTraffic<.3)why.push(`traffic ${r.closestTraffic.toFixed(2)} m: ${r.closestTrafficWho.slice(0,110)}`);
      if(r.longestStand>60)why.push(`stands ${Math.round(r.longestStand)} s ${r.standAt}`);
    }catch(e){why.push(`${e.message} at (${last?.car.position.x.toFixed(1)}, ${last?.car.position.z.toFixed(1)}), held by ${last?.heldBy}`)}
    if(why.length)bad++;
    console.log(why.length?`BAD ${what}: ${why.join('; ')}`:`ok  ${what}`);
  }
}
process.exit(bad?1:0);
