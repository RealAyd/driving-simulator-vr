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
const {AUTHORED_ROUTES}=await E.L('/src/decision/routes/index.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),S=await E.L('/src/decision/stopLines.ts'),{routeParking}=await E.L('/src/decision/plan.ts'),G=await E.L('/src/world/roadGeometry.ts'),L=await E.L('/src/world/roadLanes.ts'),R=await E.L('/src/world/roundaboutLanes.ts');
const routes=AUTHORED_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1),rows=[];
const angle=(a,b)=>Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);
for(const r of routes){
  const file=kept&&`${kept}/${r.id}.json`,clear=file&&fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[];
  const place=E.loadRoads(r),path=E.decisionPath(place,r,clear);
  if(!path){console.log(`${r.id}: no way planned`);continue}
  const way=new S.Way(path),lines=S.linesOn(place,way),cum=cumOf(path),view=E.drivingView(place),rings=view.junctions.map(j=>R.ringLanes(j)).filter(Boolean);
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
  /** What the car does next after a line. */
  const next=(l,i)=>{
    const ring=rings.find(q=>{for(let d=0;d<=24;d+=1.5)if(R.onRing(q,way.at(l.s+d),.3))return true;return false});
    if(ring&&!(l.line.kind==='lights'&&R.onRing(ring,way.at(l.s),.3))){
      let a=l.s;while(!R.onRing(ring,way.at(a),.3))a+=.5;let b=a;while(b<way.length&&R.onRing(ring,way.at(b),.3))b+=.5;
      if(b-a>4){
        const start=R.project(ring,way.at(a)).along,span=R.ahead(ring,start,R.project(ring,way.at(b)).along),exit=ring.exits.filter(e=>{const d=R.ahead(ring,start,e);return d>4&&d<span-6}).length+1;
        const turn=span<6?'right':R.turnOf(way.dir(a-2),way.dir(b+3));
        return {move:exit===1&&turn!=='ahead'?'left':exit>=3&&turn!=='left'?'right':turn==='left'?'left':turn,exit,ring:true};
      }
    }
    let far=0;for(let d=4;d<=30;d+=2){const t=angle(way.dir(l.s-4),way.dir(l.s+d));if(Math.abs(t)>Math.abs(far))far=t}
    const move=far>.6?'right':far<-.6?'left':'ahead',then=lines[i+1];
    // (A crossing, or lights in a row: the lane is for the junction close behind it.)
    return move==='ahead'&&then&&then.s-l.s<60&&/crossing|zebra|lights/.test(l.line.kind)?next(then,i+1):{move};
  };
  const points=placeRoutePoints(r,path),there=S.withStops(place,r,path),stood=placeRoutePoints(there,path),stops=[];
  for(const [n,c] of r.challenges.entries())for(const st of c.stages){const p=there.challenges[n].place[st.id].pause;stops.push({c,st,s:stood.get(p.at),moving:p.kind==='moving'})}
  const words=c=>[...new Set(JSON.stringify([c.instruction,c.stages,c.place]).toLowerCase().match(/\b(left|right|middle|centre|second)(-hand)? lane/g)??[])].map(w=>w.split(/[- ]/)[0]);
  for(const [i,l] of lines.entries()){
    const h=here(l.s-6)??here(l.s-3)??here(l.s-10);
    if(!h||h.lanes<2)continue;
    const n=next(l,i),arrows=L.arrowLanes(h.road,h.dir,n.move),should=arrows.length?arrows:[L.laneToTake(h.road,h.dir,n.move)];
    const stop=stops.filter(q=>l.s-q.s<45&&q.s-l.s<6).at(-1),c=stop?.c??r.challenges.findLast(q=>points.get(q.instructAt)<=l.s&&points.get(q.endAt)>=l.s-3);
    const p=way.at(l.s),said=c?words(c):[],text=h.between?`${h.between}/${h.between+1}`:`${h.lane}`;
    const wrong=h.between?'between':should.includes(h.lane)?'':'wrong';
    // (Said of the lane, and only one side: does it say what the car does?)
    const agree=!said.length||new Set(said).size>1||(said[0]==='left'?h.lane===1:said[0]==='right'?h.lane===h.lanes:true);
    rows.push({route:r.id,line:l.line.id,kind:l.line.kind,x:r1(p.x),z:r1(p.z),road:h.road.name??h.road.id,lanes:h.lanes,lane:text,move:n.move,...(n.exit?{exit:n.exit}:{}),should,by:arrows.length?'arrows':'rule',challenge:c?.id??'',asked:!!stop,said,agree,wrong});
  }
  // Moving across as a question is asked: over 1 m to the side for 20 driven, on a road of several lanes.
  for(const q of stops){
    const h=here(q.s),a=here(q.s-5);
    if(!h||h.lanes<2||!a||a.road!==h.road)continue;
    const across=(h.from-a.from)/5;
    if(Math.abs(across)>.05||h.between)rows.push({route:r.id,kind:'asked',x:r1(way.at(q.s).x),z:r1(way.at(q.s).z),road:h.road.name??h.road.id,lanes:h.lanes,lane:h.between?`${h.between}/${h.between+1}`:`${h.lane}`,challenge:q.c.id,stage:q.st.id,moving:+across.toFixed(3),wrong:'moving'});
  }
}
for(const f of rows)if(ALL||f.wrong||f.agree===false)console.log(f.kind==='asked'
  ?`${f.route} ${f.challenge}/${f.stage} asked while moving across (${f.moving} m a metre), lane ${f.lane} of ${f.lanes}, ${f.road} p(${f.x},${f.z})`
  :`${f.route} ${f.challenge||'(no scenario)'} [${f.kind}] ${f.road} p(${f.x},${f.z}): lane ${f.lane} of ${f.lanes}, goes ${f.move}${f.exit?` (exit ${f.exit})`:''}, should be ${f.should.join(' or ')} by the ${f.by}${f.said.length?`; words: ${f.said.join(', ')}`:''}${f.agree?'':' (do not agree)'}${f.wrong?`  <- ${f.wrong}`:''}`);
if(out)fs.writeFileSync(out,rows.map(f=>JSON.stringify(f)).join('\n')+'\n');
const at2=rows.filter(f=>f.kind!=='asked'),n=q=>at2.filter(q).length;
console.log(`${routes.length} routes, ${at2.length} lines with two lanes or more: ${n(f=>!f.wrong)} in the right one, ${n(f=>f.wrong==='wrong')} in the wrong one, ${n(f=>f.wrong==='between')} between two; at a question ${n(f=>f.asked)}: ${n(f=>f.asked&&!f.wrong)}, ${n(f=>f.asked&&f.wrong==='wrong')}, ${n(f=>f.asked&&f.wrong==='between')}; words that do not agree ${n(f=>!f.agree)}; by the map's arrows ${n(f=>f.by==='arrows')}; asked while moving across ${rows.length-at2.length}`);
await E.vite.close();process.exit(0);
