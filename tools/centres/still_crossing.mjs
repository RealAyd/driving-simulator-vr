// The crossings at the learner's own lights that turn green with someone still on the way over: all where they come from the far side of the
// road, and every second one where they come from the near side, walked the other way (so that they are in front of the car last). Writes
// src/decision/stillCrossingAt.ts, which src/decision/stillCrossing.ts asks the one question by; run again after adding a crossing or
// moving one. The rest stay at red, one question, to stop.
//
//   node tools/centres/still_crossing.mjs [new set ids] [--check] [--why]      --why: each that will not do, and why
//
// Those chosen already stay chosen, as long as they will do; of the sets named (new ones), every second one from the near side is taken too.
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const flag=n=>process.argv.includes(n),fresh=new Set(process.argv.slice(2).filter(a=>!a.startsWith('--')));
/** Off an island on the way over, the lights stay red until they step out the second time, and so long after (seconds; runner.ts redNow): by more than BY (metres) past the
 * car's way by then, they are gone. */
const GREEN_AFTER=2,BY=1;
/** Metres: at the car's own line, at most this far past it; walked in the road by the time they are in front of the car, at least; and this
 * far short of the middle of its way there; and no further from a marked crossing. */
const AT_LINE=14,WALKED=3.2,SHORT=.4,CROSSING=8;
const E=await engine(),{atRed}=await E.L('/src/decision/routes/index.ts'),{Way}=await E.L('/src/decision/stopLines.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),{samples}=await E.L('/src/decision/gap.ts'),{STILL_CROSSING}=await E.L('/src/decision/stillCrossingAt.ts'),{surfaceAt,sampleRoad,roadHalfWidth}=await E.L('/src/world/roadGeometry.ts'),{stepsOut}=await E.L('/src/actors/stepOut.ts');
const out=[],no=new Map();let all=0,near=0;
for(const r of atRed()){
  // (The builder's sets have theirs written as they are to be, and were driven so; but for those that were here before they became data.)
  if(fs.existsSync(`content/sets/results/${r.id}.json`)&&![...STILL_CROSSING.keys()].some(k=>k.startsWith(`${r.id}/`)))continue;
  const could=r.challenges.filter(c=>c.lights&&!c.turn&&(c.stages.length===2&&c.stages[0].safe==='wait'&&c.place[c.stages[0].id].lights==='red'&&r.actors.find(a=>a.id===c.place[c.stages[0].id].when?.actor)?.kind==='pedestrian'));
  if(!could.length)continue;
  const place=E.loadRoads(r),path=E.decisionPath(place,r);if(!path)continue;
  const way=new Way(path),at=placeRoutePoints(r,path);
  for(const c of could){
    all++;
    const st=c.stages[0],id=`${r.id}/${c.id}`,skip=w=>{no.set(w,(no.get(w)??0)+1);if(flag('--why'))console.log(`${id}: ${w}`)};
    const line=at.get(c.lights),who=c.place[st.id].when.actor;let walk=samples(r.actors.find(a=>a.id===who).path,0,Infinity);
    const over=()=>{
      for(let s=line-6;s<line+70;s+=.25){
        const p=way.at(s),far=q=>Math.hypot(q.x-p.x,q.z-p.z),k=walk.findIndex(q=>far(q)<.7);
        if(k>=0)return {s,k:[k,k+1,k+2,k+3].filter(j=>walk[j]).reduce((a,b)=>far(walk[b])<far(walk[a])?b:a)};
      }
      return null;
    };
    let cross=over();
    if(!cross){skip('they do not cross the car\'s way near its lights');continue}
    if(cross.s-line>AT_LINE){skip('they cross beyond the junction');continue}
    const dir=way.dir(cross.s),p=way.at(cross.s),right=(walk[0].x-p.x)*-dir.z+(walk[0].z-p.z)*dir.x;
    const turned=right<0;
    if(turned){
      if(r.challenges.some(q=>q!==c&&(q.starts.some(s=>s.actor===who)||Object.values(q.place).some(p=>p.when?.actor===who)))){skip('they come from the near side, and are in another scenario too');continue}
      walk=[...walk].reverse();cross=over();
    }
    const kerb=walk.findIndex(q=>surfaceAt(place,q.x,q.z)?.kind==='carriageway');
    if(kerb<0||cross.k-kerb<WALKED){skip('too short a way in the road before they are in front of the car');continue}
    const steps=stepsOut(place,walk).filter(q=>q.lights);
    if(steps.length>1&&steps.at(-1).at+GREEN_AFTER*(r.actors.find(a=>a.id===who).speed??1.3)>cross.k+BY){skip('off an island, past the car by the time it is green');continue}
    if(!STILL_CROSSING.has(id)&&(!fresh.has(r.id)||turned&&near++%2)){skip('stays at red');continue}
    // (Told of a turn or an exit to come, the car may signal for it already, and the question says it goes straight on.)
    if(!/follow the road ahead/i.test(c.still??c.instruction)){skip('told of a turn just after it');continue}
    const a=walk[cross.k-1],b=walk[cross.k],m={x:b.x+(a.x-b.x)*SHORT,z:b.z+(a.z-b.z)*SHORT};
    // ("Still on the crossing": there is one to see.)
    if(!place.crossings.some(q=>{const road=place.roads.find(x=>x.id===q.roadId),s=road&&sampleRoad(road,m.x,m.z);return s&&s.distance<roadHalfWidth(road)+3&&Math.abs(s.along-q.along)<CROSSING})){skip('no marked crossing there');continue}
    out.push([id,Math.round(m.x*10)/10,Math.round(m.z*10)/10,turned]);
  }
}
const text=`/** Crossings where the lights turn green with someone still on the way over (route/challenge): where they are then, and whether they walk
 * their way back. Written by tools/centres/still_crossing.mjs. */
export const STILL_CROSSING:ReadonlyMap<string,readonly [number,number,boolean?]>=new Map([
${out.sort((a,b)=>a[0]<b[0]?-1:1).map(([k,x,z,t])=>`  ['${k}',[${x},${z}${t?',true':''}]]`).join(',\n')}
]);
`,file='src/decision/stillCrossingAt.ts',was=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';
console.log(`${out.length} of ${all} with someone crossing at the car's own lights; ${[...no].map(([w,n])=>`${n}: ${w}`).join('; ')}`);
if(flag('--check')){if(was!==text)console.log(`${file} is out of date: node tools/centres/still_crossing.mjs`)}else fs.writeFileSync(file,text);
await E.vite.close();process.exitCode=flag('--check')&&was!==text?1:0;
