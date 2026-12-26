// After the lists of run.mjs are merged: the files every centre shares, made once from what each centre's helper left in content/sets.
//
//   node tools/centres/sets/gather.mjs [--quick]
//
// The parked cars taken out of the new sets' way (content/sets/made) go into src/decision/kerbClear.json; then the app's files (npm run
// sets). --quick stops there: enough to build the app and look at it. Without it, the lists too that are worked out from all the sets,
// and what the other app reads (public/integrations). Run again, it changes nothing. (Not still_crossing.mjs: at the new sets' crossings
// the builder has chosen between red and green, half and half, and they were driven so.)
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';

const run=(...a)=>{const t=Date.now(),r=spawnSync('node',a,{encoding:'utf8',maxBuffer:1<<28});console.log(`${a.join(' ')}: ${r.status?'FAILED':'done'} (${Math.round((Date.now()-t)/1000)} s)${r.status?`\n${(r.stdout+r.stderr).slice(-800)}`:''}`);if(r.status)process.exit(1)};
const DIR='content/sets/made',KERB='src/decision/kerbClear.json',kerb=JSON.parse(fs.readFileSync(KERB,'utf8'));let added=0,centres=0,sets=0;
for(const f of fs.existsSync(DIR)?fs.readdirSync(DIR):[]){
  const m=JSON.parse(fs.readFileSync(`${DIR}/${f}`,'utf8')),has=kerb[m.scene]??[],cars=m.cars.filter(p=>!has.some(q=>String(q)===String(p)));centres++;sets+=m.made;
  if(cars.length){kerb[m.scene]=[...has,...cars];added+=cars.length}
}
if(added)fs.writeFileSync(KERB,`{\n${Object.keys(kerb).sort().map(s=>` ${JSON.stringify(s)}:${JSON.stringify(kerb[s])}`).join(',\n')}\n}\n`);
console.log(`${centres} centres, ${sets} sets; ${added} parked cars taken out`);
run('tools/routes/sets.mjs');
if(!process.argv.includes('--quick'))for(const a of [['tools/centres/pull_up_junctions.mjs'],['tools/centres/first_exits.mjs'],['tools/centres/on_foot.mjs'],['tools/routes/sets.mjs'],['tools/centres/check_route.mjs','--all','--json','src/decision/routeEvidence.json','--new'],['tools/centres/centre_routes.mjs','--new']])run(...a);
