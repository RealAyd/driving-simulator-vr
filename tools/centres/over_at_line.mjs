// Where the learner's car waits over the middle of its road, or astride two lanes, and what is parked behind it: out past a parked
// car, it was not back on its own side by the line. As the app has it: the way past what is parked, the car at its line.
//
//   node tools/centres/over_at_line.mjs <route ids|all> [--part 1/3] [--json file] [--corners]
//
// A line a stop: how far over (metres; 0.1 or more), at a painted line or not, and how far back the middle of the nearest car parked on
// its left is. All of them: about 15 minutes in three parts.
// --corners: its nearest corner over the middle line, not its side: a car standing a few degrees askew is over it by a corner first (.02 or more).
import {askedKit} from './asked.mjs';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {engine,cumOf,at,dist,r1} from './draft/lib.mjs';
/** Half the learner's car across; how far over is worth a word; how near a painted line is the one it waits at, and how far back
 * something parked is looked for (metres). */
const HALF=.875,LONG=2.05,AT_LINE=6,BACK=45;

export async function overKit(E){
  const [points,stops,plan,G,L]=await Promise.all(['/src/decision/routePoints.ts','/src/decision/stopLines.ts','/src/decision/plan.ts','/src/world/roadGeometry.ts','/src/world/roadLanes.ts'].map(p=>E.L(p)));
  return {...await askedKit(E),placeRoutePoints:points.placeRoutePoints,linesOn:stops.linesOn,Way:stops.Way,routeParking:plan.routeParking,G,L};
}

/** Each place a route's car waits over the middle, or astride two lanes: how far, and where. */
export function overAtLine({placeRoutePoints,withStops,linesOn,Way,routeParking,G,L},r,{place,keepClear},path,corners=false){
  const OVER=corners?.02:.1,finds=[],cum=cumOf(path),way=new Way(path),lines=linesOn(place,way),app=withStops(place,r,path),points=placeRoutePoints(app,path),seen=new Set();
  const parked=[...keepClear,...routeParking(r)].filter(c=>(c.halfLength??2)>=1.2);
  for(const c of app.challenges)for(const st of c.stages){
    const q=c.place[st.id];if(q.pause.kind!=='stop')continue;
    const s=points.get(q.pause.at),key=`${c.id} ${s.toFixed(1)}`;if(seen.has(key))continue;seen.add(key);
    const m=at(path,cum,s),f=way.dir(s);let on=null;
    for(const road of G.roadsNear(place.roads,m.x,m.z)){const k=G.sampleRoad(road,m.x,m.z),same=k.direction.x*f.x+k.direction.z*f.z;if(k.distance<=G.roadHalfWidth(road)&&Math.abs(same)>=.9&&(!on||k.distance<on.k.distance))on={road,k,same}}
    if(!on)continue;
    // (The lines there are: between the two ways, and between lanes that go the car's way.)
    const dir=on.same>0?1:-1,across=dir*on.k.lateral,{width}=on.road.lanes,half=G.roadHalfWidth(on.road);let over=0,what='';
    if(!on.road.oneway){const sin=corners?Math.sqrt(Math.max(0,1-on.same*on.same)):0;over=across+HALF*Math.sqrt(1-sin*sin)+LONG*sin+L.dividerOf(on.road)*dir;what='middle'}
    for(let i=1;i<L.lanesOn(on.road,dir);i++){const edge=-half+i*width,cut=Math.min(across+HALF-edge,edge-(across-HALF));if(cut>over){over=cut;what='lane line'}}
    if(over<OVER)continue;
    let back=null;for(const v of parked)for(let d=0;d<=BACK;d+=1){const p=at(path,cum,Math.max(0,s-d)),g=way.dir(Math.max(1,s-d)),x=v.x-p.x,z=v.z-p.z,side=-x*g.z+z*g.x;if(Math.abs(x*g.x+z*g.z)<=.6&&side<0&&side>-4.5&&(back===null||d<back))back=d}
    const line=lines.some(l=>l.s-s>0&&l.s-s<AT_LINE);
    finds.push({route:r.id,challenge:c.id,stage:st.id,over:+over.toFixed(2),what,line,back,x:r1(m.x),z:r1(m.z)});
  }
  return finds;
}
export const sayOver=o=>`${o.over} m over the ${o.what}${o.line?' at its line':''}${o.back===null?'':`, a car parked ${o.back} m back`} p(${o.x},${o.z})`;

if(import.meta.url===pathToFileURL(process.argv[1]).href){
const arg=n=>{const i=process.argv.indexOf(n);return i<0?undefined:process.argv[i+1]},out=arg('--json'),[part,of]=(arg('--part')??'1/1').split('/').map(Number),skip=new Set([arg('--part'),out]);
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!skip.has(a));
if(!ids.length){console.log('node tools/centres/over_at_line.mjs <route ids|all> [--part 1/3] [--json file]');process.exit(1)}
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),kit=await overKit(E);
const routes=ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1),finds=[];
if(out)fs.writeFileSync(out,'');
for(const r of routes){
  const scene=await E.loadScene(r),path=E.decisionPath(scene.place,r,scene.keepClear);
  if(!path)continue;
  for(const o of overAtLine(kit,r,scene,path,process.argv.includes('--corners'))){
    finds.push(o);console.log(`${o.route} ${o.challenge}/${o.stage} ${sayOver(o)}`);
    if(out)fs.appendFileSync(out,JSON.stringify(o)+'\n');
  }
}
const n=f=>finds.filter(f).length;
console.log(`${routes.length} routes; ${n(o=>o.what==='middle'&&o.line)} over the middle at a line (${n(o=>o.what==='middle'&&o.line&&o.back!==null)} with a car parked behind), ${n(o=>o.what==='middle'&&!o.line)} elsewhere, ${n(o=>o.what==='lane line')} astride a lane line`);
await E.vite.close();process.exit(0);
}
