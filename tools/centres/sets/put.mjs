// Puts the sets a build made into content/sets, and the parked cars it took out of their way into
// src/decision/kerbClear.json; builds the app's files (npm run sets). Then: check.mjs.
//
//   node tools/centres/sets/put.mjs <build dir> [...]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';

const KERB='src/decision/kerbClear.json',kerb=JSON.parse(fs.readFileSync(KERB,'utf8'));
for(const dir of process.argv.slice(2)){
  const files=fs.readdirSync(dir),sets=files.filter(f=>/-\d+\.json$/.test(f));let scene=null;
  for(const f of sets){const t=fs.readFileSync(path.join(dir,f),'utf8');scene=JSON.parse(t).scene;fs.writeFileSync(path.join('content/sets',f),t)}
  const log=files.filter(f=>f.endsWith('.log.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')))[0],cars=(log?.cleared??[]).filter(p=>!(kerb[scene]??[]).some(q=>String(q)===String(p)));
  if(cars.length)kerb[scene]=[...(kerb[scene]??[]),...cars];
  console.log(`${dir}: ${sets.length} sets, ${cars.length} parked cars taken out`);
}
const keep=k=>fs.writeFileSync(KERB,`{\n${Object.keys(k).sort().map(s=>` ${JSON.stringify(s)}:${JSON.stringify(k[s])}`).join(',\n')}\n}\n`);
keep(kerb);
// Then the parked cars still in anyone's way with all of them in, as every route has them taken out: until there are none.
const ids=process.argv.slice(2).flatMap(dir=>fs.readdirSync(dir).filter(f=>/-\d+\.json$/.test(f)).map(f=>f.slice(0,-5)));
const run=(cmd,args,env={})=>{const r=spawnSync(cmd,args,{encoding:'utf8',env:{...process.env,...env}});if(r.status)throw new Error(`${cmd} ${args.join(' ')}: ${(r.stdout+r.stderr).slice(-600)}`)};
for(let n=0;n<4;n++){
  run('node',['tools/routes/sets.mjs']);
  const out=path.join(os.tmpdir(),`kerb-${process.pid}.jsonl`);fs.rmSync(out,{force:true});
  run('npx',['vitest','run','tests/unit/kerbClear.test.ts'],{KERB:ids.join(),OUT:out});
  const now=JSON.parse(fs.readFileSync(KERB,'utf8')),found=[];
  for(const line of fs.readFileSync(out,'utf8').trim().split('\n')){const r=JSON.parse(line);for(const p of r.at)if(!(now[r.scene]??[]).some(q=>String(q)===String(p))){(now[r.scene]??=[]).push(p);found.push(`${r.route} (${p})`)}}
  fs.rmSync(out);if(!found.length)break;
  keep(now);
  console.log(`taken out for ${found.join(', ')}`);
}
