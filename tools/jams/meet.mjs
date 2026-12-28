// meet.mjs <tree without> <tree with> <jobs.json> <part>/<of> <outdir>: [set, question, pattern (null: the app's own, 0: no traffic), skip, with the rule]
import fs from 'node:fs';import {spawnSync} from 'node:child_process';
const [t0,t1,jobs,part,out,side]=process.argv.slice(2),[k,n]=part.split('/').map(Number);
if(!side){for(const s of [0,1])spawnSync('node',[...process.argv.slice(1,7),s+1],{stdio:'inherit'});process.exit()}
fs.mkdirSync(out,{recursive:true});const J=JSON.parse(fs.readFileSync(jobs));process.chdir(side==='2'?t1:t0);
const {engine}=await import(process.cwd()+'/tools/centres/draft/lib.mjs');const E=await engine(),L=E.L;
const D=await L('/tests/unit/decisionDrive.ts'),{ALL_ROUTES}=await L('/src/decision/routes/index.ts');
const sets=[...new Set(J.map(j=>j[0]))];
for(const [id,ch,seed,skip,rule] of J){if(rule!==side-1||sets.indexOf(id)%n!==k-1)continue;const f=`${out}/${id}.${seed??'own'}${skip?'s':''}.${rule}`;
  if(fs.existsSync(f+'.json'))continue;
  const t=Date.now(),r=await D.drive({},null,seed===0?0:30,seed||undefined,await D.asDriven(ALL_ROUTES.find(r=>r.id===id)),!!skip);
  fs.writeFileSync(f+'.json',JSON.stringify({id,ch,seed,skip,rule,at:r.pauses.map(p=>[p.at.challenge.id,p.at.stage.id,+p.car.speed.toFixed(1),+p.t.toFixed(1),p.quiet]),stand:+r.longestStand.toFixed(1),standAt:r.standAt,total:+r.driven.toFixed(1),closest:+r.closestTraffic.toFixed(3),who:r.closestTrafficWho,touches:r.metWho.length,quiet:r.pauses.flatMap(p=>p.quiet.map(q=>`${p.at.challenge.id}/${p.at.stage.id} ${q}`)),passed:!!r.result?.passed,faults:r.result?.faults?.length??-1,misplaced:r.pauses.map(p=>D.misplaced(p)).filter(Boolean),off:r.offRoad,red:r.redRun,hits:r.fixedHits.length,slow:r.pauses.filter(p=>p.at.place.pause.kind==='moving'&&p.car.speed<=1.5).map(p=>p.at.challenge.id)}));
  console.log(f.split('/').pop(),r.driven.toFixed(0),((Date.now()-t)/1000).toFixed(0)+' s')}
process.exit(0);
