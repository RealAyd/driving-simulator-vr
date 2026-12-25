// The lane the learner's car is in at every line it comes to with two lanes or more on its side, on every route: which one, or
// between which two; what it does next; which it should be in (the map's arrows, or else the Highway Code: the left-hand lane
// for left and ahead, the right-hand one for right and for a roundabout's later exits); what the scenario's words say; and where
// it is still moving across as a question is asked. Changes nothing.
//
//   node tools/centres/lanes.mjs <route ids|all> [--part 1/4] [--json file] [--kept dir] [--all]
//
// Lists what is wrong; --all: every place. --kept: a folder for what is parked beside each route's roads, as car_line.mjs has.
// Without it the roads are empty (quicker; past a parked car the app's car is further out). Four parts side by side: a minute.
import fs from 'node:fs';
import {engine,cumOf,at,r1} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},ALL=process.argv.includes('--all'),out=arg('--json'),kept=arg('--kept'),[part,of]=arg('--part','1/1').split('/').map(Number);
const skip=new Set([arg('--part'),out,kept]),ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!skip.has(a)).flatMap(a=>a.split(',')).filter(Boolean);
if(!ids.length){console.log('node tools/centres/lanes.mjs <route ids|all> [--part 1/4] [--json file] [--kept dir] [--all]');process.exit(1)}
const HALF=.875;
const E=await engine();
const {AUTHORED_ROUTES}=await E.L('/src/decision/routes/index.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),S=await E.L('/src/decision/stopLines.ts'),{laneGates}=await E.L('/src/decision/plan.ts'),G=await E.L('/src/world/roadGeometry.ts'),L=await E.L('/src/world/roadLanes.ts'),{commitFor}=await E.L('/src/decision/commit.ts');
const routes=AUTHORED_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1),rows=[];let lost=0;
for(const r of routes){
  const file=kept&&`${kept}/${r.id}.json`,clear=file&&fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[];
  const place=E.loadRoads(r),path=E.decisionPath(place,r,clear);
  if(!path){console.log(`${r.id}: no way planned`);continue}
  const way=new S.Way(path),lines=S.linesOn(place,way),cum=cumOf(path),view=E.drivingView(place);
  /** The road driven at `s`, which way, how many lanes that way, and the lane the car is in (or two: over the line between). */
  const here=s=>{
    const p=way.at(s),f=way.dir(s);let on=null;
    for(const road of G.roadsNear(view.roads,p.x,p.z)){const k=G.sampleRoad(road,p.x,p.z),same=k.direction.x*f.x+k.direction.z*f.z;
      if(k.distance>G.roadHalfWidth(road)+.6||Math.abs(same)<.9||(on&&on.off<=k.distance))continue;
      on={road,off:k.distance,dir:same>0?1:-1,left:-k.lateral*(same>0?1:-1)}}
    if(!on)return null;
    const {road,dir,left}=on,n=L.lanesOn(road,dir),w=road.lanes.width,from=G.roadHalfWidth(road)-left,lane=Math.max(1,Math.min(n,Math.floor(from/w)+1));
    const near=Math.round(from/w),between=near>0&&near<n&&Math.abs(from-near*w)<HALF?near:0;
    return {road,dir,lanes:n,lane,between,from};
  };
  // What the car does next after each line, and the lane for it: worked out from the roads driven, not from where the car is.
  const gates=laneGates(place,r);
  const next=l=>{let best=null,off=6;const p=way.at(l.s),f=way.dir(l.s);for(const g of gates){const d=Math.abs((g.x-p.x)*f.x+(g.z-p.z)*f.z),across=Math.abs((g.x-p.x)*f.z-(g.z-p.z)*f.x);if(d<off&&across<12){off=d;best=g}}
    // (At the edge of a roundabout with no line painted: the way on to it is a little further.)
    return best??gates.filter(g=>{const u=(g.x-p.x)*f.x+(g.z-p.z)*f.z;return u>0&&u<40&&Math.abs((g.x-p.x)*f.z-(g.z-p.z)*f.x)<12}).sort((a,b)=>a.s-b.s)[0]??null};
  const points=placeRoutePoints(r,path),there=S.withStops(place,r,path),stood=placeRoutePoints(there,path),stops=[];
  for(const [n,c] of r.challenges.entries())for(const st of c.stages){const p=there.challenges[n].place[st.id].pause;stops.push({c,st,s:stood.get(p.at),moving:p.kind==='moving'})}
  const words=c=>[...new Set(JSON.stringify([c.instruction,c.stages,c.place]).toLowerCase().match(/\b(left|right|middle|centre|second)(-hand)? lane/g)??[])].map(w=>w.split(/[- ]/)[0]);
  for(const [i,l] of lines.entries()){
    const h=here(l.s-6)??here(l.s-3)??here(l.s-10);
    if(!h||h.lanes<2)continue;
    const stop=stops.filter(q=>l.s-q.s<45&&q.s-l.s<6).at(-1),c=stop?.c??r.challenges.findLast(q=>points.get(q.instructAt)<=l.s&&points.get(q.endAt)>=l.s-3);
    const n=next(l);
    if(!n){lost++;continue}
    const given=L.arrowLanes(n.road,n.dir,n.points),arrows=given.length?given:L.arrowLanes(n.road,n.dir,n.move),should=n.right||n.lane>1?[n.lane]:L.lanesFor(n.road,n.dir,n.move,n.points);
    // (The way its scenario's title says, for the line its last question is asked at.)
    const told=c&&l.line.kind!=='crossing'&&stop&&stop.st===c.stages.at(-1)&&commitFor(c.title,c.turn,2)?.direction,by=told&&told!==n.move&&!(told==='ahead'&&n.move==='left')&&!(told==='right'&&n.right)?told:'';
    const p=way.at(l.s),said=c?words(c):[],text=h.between?`${h.between}/${h.between+1}`:`${h.lane}`;
    // (The road driven has another number of lanes at the line than just before it: the same lane counted from the right. And over
    // already for a turn right close behind the next line.)
    const after=gates[gates.indexOf(n)+1],soon=h.lane===h.lanes&&after?.right&&after.s-n.s<130;
    const wrong=h.between?'between':should.includes(h.lane)||soon||(n.lanes!==h.lanes&&n.lane>1&&h.lanes-h.lane===n.lanes-n.lane)?'':'wrong';
    // (Said of the lane, and only one side: does it say what the car does?)
    const agree=!said.length||new Set(said).size>1||(said[0]==='left'?h.lane===1:said[0]==='right'?h.lane===h.lanes:true);
    rows.push({route:r.id,line:l.line.id,kind:l.line.kind,x:r1(p.x),z:r1(p.z),road:h.road.name??h.road.id,lanes:h.lanes,lane:text,move:n.move,...(by?{title:by}:{}),should,by:arrows.length?'arrows':'rule',challenge:c?.id??'',asked:!!stop,said,agree,wrong});
  }
  // Moving across as a question is asked: over 1 m to the side for 20 driven, on a road of several lanes.
  for(const q of stops){
    const h=here(q.s),a=here(q.s-5);
    if(!h||h.lanes<2||!a||a.road!==h.road)continue;
    const across=(h.from-a.from)/5;
    if(Math.abs(across)>.05||h.between)rows.push({route:r.id,kind:'asked',x:r1(way.at(q.s).x),z:r1(way.at(q.s).z),road:h.road.name??h.road.id,lanes:h.lanes,lane:h.between?`${h.between}/${h.between+1}`:`${h.lane}`,challenge:q.c.id,stage:q.st.id,moving:+across.toFixed(3),wrong:'moving'});
  }
}
for(const f of rows)if(ALL||f.wrong||f.agree===false||f.title)console.log(f.kind==='asked'
  ?`${f.route} ${f.challenge}/${f.stage} asked while moving across (${f.moving} m a metre), lane ${f.lane} of ${f.lanes}, ${f.road} p(${f.x},${f.z})`
  :`${f.route} ${f.challenge||'(no scenario)'} [${f.kind}] ${f.road} p(${f.x},${f.z}): lane ${f.lane} of ${f.lanes}, goes ${f.move}${f.title?` (its title: ${f.title})`:''}, should be ${f.should.join(' or ')} by the ${f.by}${f.said.length?`; words: ${f.said.join(', ')}`:''}${f.agree?'':' (do not agree)'}${f.wrong?`  <- ${f.wrong}`:''}`);
if(out)fs.writeFileSync(out,rows.map(f=>JSON.stringify(f)).join('\n')+'\n');
const at2=rows.filter(f=>f.kind!=='asked'),n=q=>at2.filter(q).length;
console.log(`${routes.length} routes, ${at2.length} lines with two lanes or more: ${n(f=>!f.wrong)} in the right one, ${n(f=>f.wrong==='wrong')} in the wrong one, ${n(f=>f.wrong==='between')} between two; at a question ${n(f=>f.asked)}: ${n(f=>f.asked&&!f.wrong)}, ${n(f=>f.asked&&f.wrong==='wrong')}, ${n(f=>f.asked&&f.wrong==='between')}; words that do not agree ${n(f=>!f.agree)}; by the map's arrows ${n(f=>f.by==='arrows')}; asked while moving across ${rows.length-at2.length}${lost?`; not on the planned roads ${lost}`:''}`);
await E.vite.close();process.exit(0);
