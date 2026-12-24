import {it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';
import {decisionPath} from '../../src/decision/plan';
import {roundMinis} from '../../src/world/miniRoundabout';
import {drivingView} from '../../src/world/roundabouts';
import {sampleRoad} from '../../src/world/roadGeometry';
import {samples} from '../../src/decision/gap';
/** How far apart the learner's way and a road user's are where the two run side by side, for the ones listed (JOBS=route@challenge). */
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process!.env;
it('x',async()=>{
  for(const j of env['JOBS']!.split(',')){
    const [id,ch]=j.split('@'),route=ALL_ROUTES.find(r=>r.id===id)!,c=route.challenges.find(x=>x.id===ch)!;
    const {place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,minis=drivingView(place).junctions;
    const pl=c.place[c.stages.find(s=>c.place[s.id]?.when)!.id]!,a=route.actors.find(x=>x.id===pl.when!.actor)!,way=samples(roundMinis(a.path,minis),0,Infinity),own=samples(path,0,Infinity);
    const near=(l:{x:number;z:number}[],p:{x:number;z:number})=>l.reduce((b,q,i)=>{const d=Math.hypot(q.x-p.x,q.z-p.z);return d<b.d?{d,i}:b},{d:Infinity,i:0});
    const at=near(own,pl.pause.at).i,ahead=own.slice(at,at+45),w=near(way,pl.when!.at).i;
    const side=(p:{x:number;z:number},h:{x:number;z:number})=>{let best:{d:number;t:string}={d:Infinity,t:''};for(const r of place.roads){const q=sampleRoad(r,p.x,p.z);if(q.distance>=best.d)continue;const k=q.direction.x*h.x+q.direction.z*h.z>0?1:-1;const off=-q.lateral*k;best={d:q.distance,t:`${r.id.slice(0,22)} ${r.lanes.count}x${r.lanes.width}${r.oneway?' one-way':''} left ${off.toFixed(1)}`}}return best.t};
    const p=way[w]!,n=near(ahead,p),h={x:(way[w+1]??p).x-(way[w-1]??p).x,z:(way[w+1]??p).z-(way[w-1]??p).z},o=ahead[n.i]!,o2=ahead[Math.min(n.i+1,ahead.length-1)]!,o1=ahead[Math.max(0,n.i-1)]!;
    console.log(`|${j} apart ${n.d.toFixed(1)} | theirs: ${side(p,h)} | mine: ${side(o,{x:o2.x-o1.x,z:o2.z-o1.z})}`);
  }
},120000);
