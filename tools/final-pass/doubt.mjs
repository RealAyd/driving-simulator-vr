// What a final pass found, to be asked again of older versions: only that, in as few drives as will do.
//   node tools/final-pass/doubt.mjs <results> <commit before> [<commit live>]      (prints the parts, as the workflow's matrix)
// Not asked: what was found in the same way on the version last checked (known.txt.gz, report.mjs).
// The live version is asked about the drives and the browser suite only: it has none of the other checks.
import {readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {FREE,line,vitest} from './parts.mjs';
import {finds,keyOf,known} from './report.mjs';

function chunks(all,n){return Array.from({length:Math.ceil(all.length/n)},(_,i)=>all.slice(i*n,i*n+n))}
const q=s=>`'${s.replaceAll("'","'\\''")}'`;
/** The route a find is about: at its beginning, or as the kerbs' lines have it. */
const routeOf=f=>/"route":"([^"]+)"/.exec(f)?.[1]??/^(?:map |as the app has it )?([a-z][a-z0-9-]*-\d+)(?![\w-])/.exec(f)?.[1];
const scenesOf=f=>f.match(/[a-z][a-z0-9-]*-(?:route-\d+|routes)(?![\w-])/g)??[];
/** The drives by what is on the road: a word of the test's name each. */
const DRIVES=['pattern 4\\)','pattern 14\\)','Skip ahead','to a pass','plans a way','decision rules'];
const node=(tool,args,ids)=>`node tools/centres/${tool}.mjs ${args.replace('{}',ids.join(','))}`;
/** By check: the commands that ask again about these finds. (said_earlier needs every drive there is: not asked.) */
export const ASK={
  drives:fs=>DRIVES.flatMap(d=>chunks([...new Set(fs.filter(f=>new RegExp(d).test(keyOf(f))).map(routeOf))],1).map(ids=>`ROUTES=${ids.join(',')} ${vitest('unit/decisionDrive.centre')} -t ${q(d)}`)),
  browser:fs=>chunks([...new Set(fs.map(f=>keyOf(f).split(' › ').at(-1)))],4).map(ts=>`npx playwright test -g ${q(ts.map(t=>t.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|'))}`),
  freeDriveAll:fs=>chunks([...new Set(fs.map(f=>f.split(': ')[0]))],20).map(ps=>`FREE_SECONDS=100 FREE_PLACES=${q(ps.join(';'))} ${FREE}`),
  firstInLine:by(ids=>`FIRST=${ids} ${vitest('unit/firstInLine')}`,5),stopLines:()=>[1,2,3].map(k=>`STOPS=all PART=${k}/3 ${vitest('unit/stopLines')}`),pullUpKerb:by(ids=>`PULLUPS=${ids} ${vitest('unit/pullUpKerb')}`,40),
  vehicleWays:by(ids=>`WAYS=${ids} ${vitest('unit/vehicleWays')}`,60),solidWays:by(ids=>`SOLID=${ids} ${vitest('unit/solidWays')}`,60),kerbClear:by(ids=>`KERB=${ids} ${vitest('unit/kerbClear')}`,40),
  reds_seen:by(ids=>node('reds_seen','{}',ids),60),lights_seen:by(ids=>node('lights_seen','{} --list',ids),60),lanes:by(ids=>node('lanes','{}',ids),100),over_at_line:by(ids=>node('over_at_line',ids.join(' '),ids),60),
  give_way:by(ids=>node('give_way',ids.join(' '),ids),60),foot_spots:by(ids=>node('foot_spots',`${ids.join(' ')} --odd`,ids),80),word_checks:by(ids=>node('word_checks',`${ids.join(' ')} --full`,ids),25),
  said_late:by(ids=>node('said_late',`${ids.join(' ')} --out $TMP/said`,ids),25),car_line:by((ids,k)=>line(ids.join(','),k),20),
  light_lines:()=>['node tools/centres/light_lines.mjs --list'],on_foot:()=>['node tools/centres/on_foot.mjs --check'],done_words:()=>['node tools/centres/done_words.mjs --check'],
  signs_seen:fs=>chunks([...new Set(fs.flatMap(scenesOf))],60).map(s=>`node tools/centres/signs_seen.mjs ${s.join(' ')} --list`),torn_ground:fs=>chunks([...new Set(fs.flatMap(scenesOf))],60).map(s=>`node tools/centres/torn_ground.mjs ${s.join(' ')} --list`)
};
function by(cmd,n){return fs=>chunks([...new Set(fs.map(routeOf).filter(Boolean))],n).map((ids,k)=>cmd(ids,k+1))}
const LIVE=new Set(['drives','browser']);

export function doubts(found,commits){
  const of=new Map();
  for(const f of found){const [tool,...rest]=f.split(' | ');if(!of.has(tool))of.set(tool,[]);of.get(tool).push(rest.join(' | '))}
  return commits.flatMap(({at,commit})=>{
    const asked=[...of].filter(([t])=>ASK[t]&&(at!=='live'||LIVE.has(t))),runs=b=>asked.filter(([t])=>(t==='browser')===b).flatMap(([tool,fs])=>ASK[tool](fs).map(cmd=>({tool,cmd})));
    return [...chunks(runs(false),12).map((run,i)=>({name:`${at}-${i+1}`,at,commit,browser:false,run})),...chunks(runs(true),6).map((run,i)=>({name:`${at}-browser-${i+1}`,at,commit,browser:true,run}))];
  });
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  const [,,dir,before,live]=process.argv;
  if(readdirSync(dir).some(f=>f.startsWith('round-')))process.env.ROUND='1';
  console.log(JSON.stringify(doubts(finds(dir).filter(f=>!/\| (NOTHING RAN|BROKE OFF|SLOW, )/.test(f)&&!known(f)),[...before?[{at:'before',commit:before}]:[],...live?[{at:'live',commit:live}]:[]])));
}
