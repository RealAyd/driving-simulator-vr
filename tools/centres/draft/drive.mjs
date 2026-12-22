// [SHIFTS='[[fromS,toS,left],...]'] node drive.mjs <route-id> [traffic=0] [seed] [skip]   : one headless drive (SHIFTS tries other shifts than the route's own), every check of the drive test reported.
import {engine,cumOf,at} from './lib.mjs';
const [id,trafficArg='0',seedArg,skipArg]=process.argv.slice(2);
const E=await engine();
const {DECISION_ROUTES}=await E.L('/src/decision/routes/index.ts');
const {drive,loadScene}=await E.L('/tests/unit/decisionDrive.ts');
const {withPassedTraffic}=await E.L('/src/decision/passing.ts');
const {TO_NEXT,BACK_TO_CENTRE,JAM_AFTER}=await E.L('/src/decision/runner.ts');
let authored=DECISION_ROUTES.find(r=>r.id===id);
const {place,keepClear}=await loadScene(authored);
if(process.env.SHIFTS){const bare={...authored,shifts:[]},b=E.decisionPath(place,bare,keepClear),c=cumOf(b),pt=s=>{const q=at(b,c,s);return {x:q.x,z:q.z}};
  authored={...authored,shifts:[...(authored.shifts??[]).filter(h=>h.left===.5&&authored.challenges.some(k=>k.id.includes('pull-up'))&&h===(authored.shifts??[]).at(-1)),...JSON.parse(process.env.SHIFTS).map(([a,z,left])=>({from:pt(a),to:pt(z),left}))]}}
const path=E.decisionPath(place,authored,keepClear);
const route=withPassedTraffic(authored,()=>1,path);
const traffic=Number(trafficArg),t0=Date.now();
const r=await drive({},null,traffic,seedArg===undefined||seedArg==='-'?undefined:Number(seedArg),route,skipArg==='skip');
const bad=[];const B=m=>bad.push(m);
if(!r.result?.passed)B(`not passed: ${r.result?`faults ${JSON.stringify(r.result.faults.map(f=>f.ruleId??f.title))}`:`no result; held by ${r.heldBy}; car (${r.car.position.x.toFixed(1)}, ${r.car.position.z.toFixed(1)}); final ${JSON.stringify(r.final)}; near ${r.near.join(' | ')}`}`);
else if(r.result.faults.length)B(`faults ${JSON.stringify(r.result.faults)}`);
const want=route.challenges.flatMap(c=>c.stages.map(st=>`${c.id}/${st.id}`)),got=r.pauses.map(p=>`${p.at.challenge.id}/${p.at.stage.id}`);
if(JSON.stringify(want)!==JSON.stringify(got))B(`pauses: got ${got.length} of ${want.length}; first difference at ${want.find((w,i)=>got[i]!==w)} (got ${got[want.findIndex((w,i)=>got[i]!==w)]})`);
for(const p of r.pauses){const key=`${p.at.challenge.id}/${p.at.stage.id}`;
  if(p.at.place.pause.kind==='stop'){if(!(p.car.speed<.06))B(`${key}: not stopped (${p.car.speed.toFixed(2)})`)}else if(!(p.car.speed>1.5))B(`${key}: not moving (${p.car.speed.toFixed(2)})`);
  const w=p.at.place.when;if(w&&!p.at.challenge.passed){const a=p.actors[w.actor];const d=Math.hypot(a.x-w.at.x,a.z-w.at.z);if(!(d<2))B(`${key}: ${w.actor} ${d.toFixed(1)} m from its point, at (${a.x.toFixed(1)}, ${a.z.toFixed(1)})`)}
  if(p.quiet.length)B(`${key}: in quiet ${p.quiet.join(', ')}`)}
if(!(r.closest>2.2))B(`closest ${r.closest.toFixed(2)} ${r.closestWho}`);
if(r.offRoad)B(`off road ${r.offRoad} steps: ${r.offAt.join('; ')}`);
if(r.redRun)B(`red run: ${r.redAt.join('; ')}`);
if(r.fixedHits.length)B(`hit ${r.fixedHits.join('; ')}`);
let left=12,end=path[0];for(let i=path.length-1;i>0;i--){const a=path[i-1],b=path[i],l=Math.hypot(b.x-a.x,b.z-a.z);if(l>=left){const t=left/l;end={x:b.x+(a.x-b.x)*t,z:b.z+(a.z-b.z)*t};break}left-=l}
const de=Math.hypot(r.car.position.x-end.x,r.car.position.z-end.z);if(!(de<8))B(`ends ${de.toFixed(1)} m from the route's end`);
if(!traffic){const said=r.said.filter(t=>t!==TO_NEXT&&t!==BACK_TO_CENTRE);if(JSON.stringify(said)!==JSON.stringify(route.challenges.map(c=>c.instruction)))B(`said ${JSON.stringify(said)}`)}
else{if(r.metWho.length)B(`met ${r.metWho.join('; ')}`);if(!(r.closestTraffic>.25))B(`closest traffic ${r.closestTraffic.toFixed(2)} ${r.closestTrafficWho}`);if(!(r.longestStand<JAM_AFTER+2))B(`stand ${r.longestStand.toFixed(1)} ${r.standAt}`)}
if(skipArg==='skip'&&!(r.skips>0))B('no skips offered');
console.log(`${id} traffic ${traffic} seed ${seedArg??'-'} ${skipArg??''}: ${bad.length?'FAIL':'PASS'} (${Math.round(r.driven)} s driven, ${Math.round((Date.now()-t0)/1000)} s; closest ${r.closest.toFixed(1)} ${r.closestWho}; worst off line ${r.worstOff.toFixed(1)} at ${r.worstOffAt}; skips ${r.skips}; closest traffic ${r.closestTraffic===Infinity?'-':r.closestTraffic.toFixed(2)}; stand ${r.longestStand.toFixed(1)})`);
for(const b of bad)console.log('  - '+b);
await E.vite.close();process.exit(bad.length?1:0);
