// Where someone on foot is when a question about them comes: still in the road as the answer is to go ("had passed your side",
// not "was across"), or well out in it, or not yet at it, where the words would have them stepping off the kerb. Writes src/decision/onFoot.ts, which
// src/decision/ownerRules.ts words the answers by; run again after moving a crossing, a road's kerbs or a pedestrian's point.
//
//   node tools/centres/on_foot.mjs [--check]
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{onFoot,withStepsOff}=await E.L('/src/decision/onFootAt.ts');
const still=[],out=[],yet=[];
for(const r of ALL_ROUTES){
  if(!r.actors.some(a=>a.kind==='pedestrian'))continue;
  const place=E.loadRoads(r);
  for(const f of onFoot(place,withStepsOff(place,r)))({still,out,yet})[f.is].push(f.id);
}
const list=a=>a.sort().map(x=>`  '${x}'`).join(',\n');
const text=`/** Where someone on foot is when a question about them comes (route/challenge/stage). Written by tools/centres/on_foot.mjs. */

/** The answer is to go, and they are still in the road: past the car's side, not across it. */
export const STILL_IN_ROAD:ReadonlySet<string>=new Set([
${list(still)}
]);
/** The answer is to wait, and they are well out in the road: not stepping off the kerb. */
export const OUT_IN_ROAD:ReadonlySet<string>=new Set([
${list(out)}
]);
/** The answer is to wait, and they are still walking up to the road: not stepping off the kerb, nor on the crossing. */
export const NOT_YET_IN_ROAD:ReadonlySet<string>=new Set([
${list(yet)}
]);
`,file='src/decision/onFoot.ts',was=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';
console.log(`${still.length} still in the road as the answer is to go, ${out.length} well out in it, ${yet.length} not yet at it`);
if(process.argv.includes('--check')){if(was!==text)console.log(`${file} is out of date: node tools/centres/on_foot.mjs`)}else fs.writeFileSync(file,text);
await E.vite.close();process.exit(process.argv.includes('--check')&&was!==text?1:0);
