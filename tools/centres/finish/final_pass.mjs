// The final pass's results as one table (.github/workflows/final-pass.yml):
//   node tools/centres/finish/final_pass.mjs <folder of part-N.json> <parts> <commit> <table.md>
// Exit 1 if any check failed, or a part or a check of a route is missing.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';

const [,,dir,parts,commit,out]=process.argv,CHECKS=6;
const routes=new Map(),missing=[],plain=s=>s.replace(/\u001b\[[0-9;]*m/g,'').split('\n')[0].replace(/\|/g,'/').slice(0,260);
for(let k=1;k<=Number(parts);k++){
  const file=`${dir}/part-${k}.json`;
  if(!existsSync(file)){missing.push(`part ${k}: no results`);continue}
  const suites=JSON.parse(readFileSync(file,'utf8')).testResults;
  if(!suites.some(s=>s.assertionResults.length))missing.push(`part ${k}: ${plain(suites[0]?.message||'nothing ran')}`);
  for(const t of suites.flatMap(s=>s.assertionResults)){
    const cut=t.title.indexOf(': '),id=t.title.slice(0,cut);
    if(!routes.has(id))routes.set(id,[]);
    routes.get(id).push({check:t.title.slice(cut+2),status:t.status,why:plain(t.failureMessages?.[0]??'')});
  }
}
const all=[...routes].sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true})),failed=all.flatMap(([id,ts])=>ts.filter(t=>t.status==='failed').map(t=>({id,...t})));
for(const [id,ts] of all){const ran=ts.filter(t=>t.status==='passed'||t.status==='failed').length;if(ran!==CHECKS)missing.push(`${id}: ${ran} of ${CHECKS} checks ran`)}
const bad=new Set(failed.map(f=>f.id));
writeFileSync(out,[`# Final pass of ${commit}`,'',`${all.length} routes, ${all.length*CHECKS} checks. ${all.length-bad.size} routes pass, ${bad.size} fail (${failed.length} checks).`,'',
  ...missing.length?['## Missing','',...missing.map(m=>`- ${m}`),'']:[],
  ...failed.length?['## Failed','','| Route | Check | First failing assertion |','|---|---|---|',...failed.map(f=>`| ${f.id} | ${f.check} | ${f.why} |`),'']:[]].join('\n'));
console.log(readFileSync(out,'utf8'));
process.exit(failed.length||missing.length||!all.length?1:0);
