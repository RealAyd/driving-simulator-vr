import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';
import {RoadNetwork} from '../../src/test/route';
import {routeLanePath} from '../../src/test/routePath';
import {drivingView} from '../../src/world/roundabouts';
import {surfaceAt} from '../../src/world/roadGeometry';
// zz-replan: a scripted vehicle's way planned again on the scene's roads: WHAT=route@actor:x,z,headingDeg:x,z;x,z;... OUT=file
const env=(globalThis as any).process.env,node=(m:string)=>import(/* @vite-ignore */ m);
it('replan',async()=>{
  const fs=await node('node:fs');
  for(const w of (env.WHAT as string).split('|')){
    const [who,from,to]=w.split(':') as [string,string,string],[id,actor]=who.split('@') as [string,string],route=ALL_ROUTES.find(r=>r.id===id)!;
    const {place}=await loadScene(route),net=new RoadNetwork(place),[x,z,h]=from.split(',').map(Number) as [number,number,number];
    const start=net.locate(x,z,h*Math.PI/180),plan=start&&net.planThrough(start,to.split(';').map(p=>{const [x,z]=p.split(',').map(Number) as [number,number];return {x,z}}),20,3000);
    if(!plan){console.log(who,'no plan',!!start);continue}
    const way=routeLanePath(plan.legs,[],drivingView(place).junctions,(x,z)=>surfaceAt(place,x,z)?.kind==='carriageway');
    let out=way.filter((p,i)=>!i||true);
    fs.appendFileSync(env.OUT,JSON.stringify({route:id,actor,path:out.map(q=>[+q.x.toFixed(1),+q.z.toFixed(1)])})+'\n');
    console.log(who,'points',out.length,JSON.stringify(out[0]),JSON.stringify(out.at(-1)));
  }
},300000);
