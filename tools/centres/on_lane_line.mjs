// Questions asked with the learner's car on the line between two lanes going its way, standing or on the move. Changes nothing.
//
//   DRIVEN=<ids|all> OUT=<folder> npx vitest run tests/unit/drivenLine.test.ts --testTimeout=3600000
//   node tools/centres/on_lane_line.mjs <the same ids> --driven <the folder> [--kept dir] [--part 1/4] [--json file]
//
// A line a question: how far the car's side is over the line (metres; more than OVER), whether it is moving across there or runs along
// the line, and for how far it is over it before the question and after. Without --driven: on the way planned. --kept: car_line.mjs's
// folder of what stands beside the roads. Exit code 1 if any.
import fs from 'node:fs';
import {engine,cumOf,at,dist} from './draft/lib.mjs';
const arg=n=>{const i=process.argv.indexOf(n);return i<0?undefined:process.argv[i+1]},dir=arg('--driven'),kept=arg('--kept'),out=arg('--json'),[part,of]=(arg('--part')??'1/1').split('/').map(Number),skip=new Set([dir,kept,out,arg('--part')]);
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!skip.has(a)).flatMap(a=>a.split(','));
if(!ids.length){console.log('node tools/centres/on_lane_line.mjs <route ids|all> [--driven dir] [--kept dir] [--part 1/4] [--json file]');process.exit(1)}
/** Half the car across and its length; over a line by this counts; moving across if it goes this far sideways over so much of the way (metres). */
const HALF=.875,LONG=2.03,OVER=.3,ACROSS=.8,SPAN=16;
const E=await engine(),{asAuthored}=await E.L('/src/decision/routes/index.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),{withStops}=await E.L('/src/decision/stopLines.ts'),G=await E.L('/src/world/roadGeometry.ts'),L=await E.L('/src/world/roadLanes.ts');
const routes=asAuthored().filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1),finds=[];let asked=0;
for(const r of routes){
  const file=dir&&`${dir}/${r.id}.json`;if(file&&!fs.existsSync(file))continue;
  const had=kept&&fs.existsSync(`${kept}/${r.id}.json`),app=had?null:await E.loadScene(r),place=app?.place??E.loadRoads(r),clear=had?JSON.parse(fs.readFileSync(`${kept}/${r.id}.json`,'utf8')):app.keepClear,path=E.decisionPath(place,r,clear);
  if(!path)continue;
  const line=file?JSON.parse(fs.readFileSync(file,'utf8')).map(([x,z])=>({x,z})):path,cum=cumOf(line),plan=cumOf(path),there=withStops(place,r,path),points=placeRoutePoints(there,path);
  /** How far over a line between two lanes its way the car is, `s` along; how far left of the road's middle; none where the road has one. */
  const look=s=>{
    const m=at(line,cum,s),a=at(line,cum,Math.max(0,s-1)),b=at(line,cum,Math.min(cum.at(-1),s+1)),l=dist(a,b)||1,f={x:(b.x-a.x)/l,z:(b.z-a.z)/l};let on=null;
    for(const road of G.roadsNear(place.roads,m.x,m.z)){const k=G.sampleRoad(road,m.x,m.z),same=k.direction.x*f.x+k.direction.z*f.z;if(k.distance<=G.roadHalfWidth(road)&&Math.abs(same)>=.9&&(!on||k.distance<on.k.distance))on={road,k,same}}
    const to=on&&on.same>0?1:-1,n=on?L.lanesOn(on.road,to):0;if(n<2)return null;
    const left=-to*on.k.lateral,wide=HALF*Math.abs(on.same)+LONG*Math.sqrt(1-Math.min(1,on.same**2)),half=G.roadHalfWidth(on.road),w=on.road.lanes.width;let over=0;
    for(let i=1;i<n;i++){const edge=half-i*w;over=Math.max(over,Math.min(left+wide-edge,edge-(left-wide)))}
    return {over,left,m,road:on.road.id,lanes:n};
  };
  const nearest=(p,s0)=>{let best=0,d=Infinity;for(let i=0;i<line.length;i++){const e=dist(line[i],p)+Math.abs(cum[i]-s0)*.02;if(e<d){d=e;best=i}}return cum[best]};
  for(const [n,c] of there.challenges.entries())for(const st of c.stages){
    const q=c.place[st.id].pause,s=file?nearest(q.at,points.get(q.at)*cum.at(-1)/plan.at(-1)):points.get(q.at),g=look(s);asked++;
    if(!g||g.over<=OVER)continue;
    let back=0,on=0;while(back<120&&(look(Math.max(0,s-back-1))?.over??0)>OVER)back++;while(on<120&&(look(Math.min(cum.at(-1),s+on+1))?.over??0)>OVER)on++;
    const a=look(Math.max(0,s-SPAN/2)),b=look(Math.min(cum.at(-1),s+SPAN/2)),moves=a&&b&&a.road===b.road?Math.abs(a.left-b.left):null;
    const o={route:r.id,n:n+1,challenge:c.id,stage:st.id,kind:q.kind,over:+g.over.toFixed(2),how:moves===null?'where two pieces of road meet':moves>ACROSS?'moving across':'along the line',back,on,left:+g.left.toFixed(2),lanes:g.lanes,road:g.road,x:+g.m.x.toFixed(1),z:+g.m.z.toFixed(1)};finds.push(o);
    console.log(`${o.route} ${o.n} ${o.challenge}/${o.stage} [${o.kind}] ${o.over} m over, ${o.how}, for ${back} m before and ${on} m after, ${g.lanes} lanes, p(${o.x},${o.z})`);
  }
}
if(out)fs.writeFileSync(out,finds.map(f=>JSON.stringify(f)).join('\n')+'\n');
console.log(`${asked} questions on ${routes.length} routes, ${finds.length} on a line between lanes: ${finds.filter(f=>f.kind==='stop').length} standing, ${finds.filter(f=>f.kind!=='stop').length} on the move`);
await E.vite.close();process.exit(finds.length?1:0);
