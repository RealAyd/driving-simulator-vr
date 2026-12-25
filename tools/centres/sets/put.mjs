// Puts the sets a build made into content/sets, and the parked cars it took out of their way into
// src/decision/kerbClear.json. Then: npm run sets, and check.mjs.
//
//   node tools/centres/sets/put.mjs <build dir> [...]
import fs from 'node:fs';
import path from 'node:path';

const KERB='src/decision/kerbClear.json',text=fs.readFileSync(KERB,'utf8'),kerb=JSON.parse(text);
for(const dir of process.argv.slice(2)){
  const files=fs.readdirSync(dir),sets=files.filter(f=>/-\d+\.json$/.test(f));let scene=null;
  for(const f of sets){const t=fs.readFileSync(path.join(dir,f),'utf8');scene=JSON.parse(t).scene;fs.writeFileSync(path.join('content/sets',f),t)}
  const log=files.filter(f=>f.endsWith('.log.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')))[0],cars=(log?.cleared??[]).filter(p=>!(kerb[scene]??[]).some(q=>String(q)===String(p)));
  if(cars.length)kerb[scene]=[...(kerb[scene]??[]),...cars];
  console.log(`${dir}: ${sets.length} sets, ${cars.length} parked cars taken out`);
}
// (Written as it was: a line a scene, in order.)
const lines=text.includes('\n "')||text.includes('\n  "');
fs.writeFileSync(KERB,lines?`{\n${Object.keys(kerb).sort().map(k=>`${/\n(\s+)"/.exec(text)[1]}${JSON.stringify(k)}: ${JSON.stringify(kerb[k])}`).join(',\n')}\n}\n`:JSON.stringify(kerb)+'\n');
