// What is there as each question comes, for reading its words against: every route driven headless as the app drives it (no
// background traffic), and for each question where the car and every road user are, which way they face and how fast they go,
// the lights, the cars at the kerb and the roundabouts near. One file a route; word_reads.mjs reads them.
//
//   node tools/centres/word_facts.mjs <route ids or all> --out <folder> [--part 1/3] [--again]      (about 20 seconds a route)
import fs from 'node:fs';
import path from 'node:path';
import {engine,dist} from './draft/lib.mjs';

const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]},out=opt('--out');
if(!out){console.error('--out <folder>');process.exit(2)}
const [part,parts]=(opt('--part')??'1/1').split('/').map(Number),ids=args.filter((a,i)=>!a.startsWith('--')&&!['--out','--part'].includes(args[i-1]));
fs.mkdirSync(out,{recursive:true});
const E=await engine(),{drive,loadScene}=await E.L('/tests/unit/decisionDrive.ts'),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{routeParking}=await E.L('/src/decision/plan.ts');
const routes=ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%parts===part-1),r1=v=>Math.round(v*10)/10;
for(const r of routes){
  const file=path.join(out,`${r.id}.json`);if(fs.existsSync(file)&&!args.includes('--again'))continue;
  const began=Date.now();
  try{
    const run=await drive({},null,0,undefined,r),{place,kerb}=await loadScene(r),near=(q,p,d=70)=>dist(q,p)<d;
    const parked=[...kerb.map(b=>({...b,own:false})),...routeParking(r).map(b=>({...b,own:true}))];
    const rounds=[...place.junctions.filter(j=>j.kind==='mini-roundabout').map(j=>({x:j.position.x,z:j.position.z,r:j.radius,mini:true})),...E.roundaboutRings(place).map(g=>({x:g.position.x,z:g.position.z,r:g.reach,mini:false}))];
    const at=run.pauses.map(p=>{
      const me={x:p.car.position.x,z:p.car.position.z},spot=o=>({...o,x:r1(o.x),z:r1(o.z)});
      return {scenario:p.at.challenge.id,stage:p.at.stage.id,t:Math.round(p.t),car:{...spot(me),heading:p.car.heading,speed:r1(p.car.speed)},gone:p.subject?.gone??false,subject:p.subject?.at?spot(p.subject.at):null,
        actors:Object.fromEntries(Object.entries(p.actors).filter(([,a])=>a.present&&(a.started||near(a,me,120))).map(([id,a])=>[id,{...spot(a),speed:r1(a.speed)}])),
        lights:p.lights.map(spot),parked:parked.filter(b=>near(b,me)).map(b=>({...spot({x:b.x,z:b.z}),heading:b.heading,own:b.own})),rounds:rounds.filter(g=>near(g,me,130)).map(spot)};
    });
    fs.writeFileSync(file,JSON.stringify({route:r.id,done:!!run.result,at}));
    console.log(`${r.id} ${at.length} questions${run.result?'':' (did not finish)'}, ${Math.round((Date.now()-began)/1000)} s`);
  }catch(e){console.log(`${r.id} FAILED ${e.stack?.split('\n').slice(0,2).join(' ')}`)}
}
await E.vite.close();process.exit(0);
