// A line for each thing wrong in a drive: set | pattern | second | who | where | check. From what vitest.config.mjs here writes down.
//   node tools/final-pass/lines.mjs <a drives file, or a folder of them> [<those of another version>]
// With another version: only what that one does not have, and then the sets whose drives are not the same.
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export const patternOf=d=>d.skip?`skip ahead (p${d.seed})`:d.traffic?`p${d.seed}`:'no traffic';
/** The test the drive is of, as run.mjs names it. */
export const testOf=d=>`${d.id}: ${d.skip?'with Skip ahead':d.traffic?`with background traffic (pattern ${d.seed})`:'drives the right answers'}`;
const spot=s=>/\(-?[\d.]+, -?[\d.]+\)/.exec(s)?.[0]??'',second=s=>/(-?[\d.]+) s\b/.exec(s)?.[1]??'';
const LONGEST=47;

/** What is wrong in one drive, by the bars of decisionDrive.centre.test.ts: all of it, where the test stops at the first. */
export function wrong(d){
  const out=[],add=(t,who,where,check)=>out.push([d.id,patternOf(d),t===''?'':`${t} s`,who,where,check].join(' | ')),car=p=>`(${p.x}, ${p.z})`;
  if(d.passed!==true)add('','the drive','',d.passed===null?'does not finish':'does not pass');
  for(const f of d.faults)add('','the car','',`fault: ${f}`);
  for(const p of d.pauses){
    if(p.kind==='stop'?p.speed>=.06:p.speed<=1.5)add(p.t,'the car',car(p),`${p.at}: ${p.speed} m/s where it should be ${p.kind==='stop'?'standing':'on the move'}`);
    if(p.misplaced)add(p.t,p.misplaced.split(': ')[1]?.split(' ')[0]??'',car(p),`its own road user out of place: ${p.misplaced}`);
    if(p.colour)add(p.t,'the lights',car(p),p.colour);
    if(d.traffic)for(const q of p.quiet)add(p.t,q.split(' (')[0],spot(q),`everyday traffic in the junction at the question ${p.at}`);
  }
  if(d.closest<=2.2)add(second(d.closestWho),d.closestWho.split(' (')[0],spot(d.closestWho),`too near the car, ${d.closest} m`);
  for(const o of d.offAt)add(second(o),'the car',spot(o),`off the road: ${o.split(') ').at(-1)}`);
  for(const o of d.redAt)add(second(o),'the car',spot(o),'through a red light');
  for(const o of d.fixedHits)add(second(o),'the car',spot(o),`hits ${o.split(' at ')[0]}`);
  if(d.traffic){
    // (As written down with every step; before that, the first three steps only, so for how long is not known.)
    const two=m=>m.replace(/ at -?[\d.]+ s .*/,'').replace(/ heading .*?(?= and )/,''),met=new Set();
    for(const w of d.touches??[])add(w.t,w.who,`(${w.x}, ${w.z})`,`everyday traffic touches, for ${w.s} s in all`);
    if(!d.touches)for(const m of d.metWho)if(!met.has(two(m))&&met.add(two(m)))add(second(m),two(m),spot(m),`everyday traffic touches, for ${d.metWho.length<3?`${d.metWho.length} steps of a sixtieth of a second`:'3 steps or more'}`);
    if(d.closestTraffic!==null&&d.closestTraffic<.25)add(second(d.closestTrafficWho),d.closestTrafficWho.split(' at ')[0],spot(d.closestTrafficWho),`everyday traffic ${d.closestTraffic} m from the car`);
    if(d.stand>=LONGEST)add(second(d.standAt),'the car',spot(d.standAt),`stands ${d.stand} s: ${d.standAt.split(') ').slice(1).join(') ')}`);
  }
  return out;
}
export const drivesIn=p=>!p||!existsSync(p)?[]:(statSync(p).isDirectory()?readdirSync(p).filter(f=>f.endsWith('.drives')).map(f=>`${p}/${f}`):[p]).flatMap(f=>readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l)));

if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  const [now,was]=process.argv.slice(2).map(drivesIn);
  if(!now?.length){console.error('lines.mjs <drives> [<drives of another version>]');process.exit(2)}
  // (The same thing wrong: whoever it is, wherever, in that drive.)
  const like=l=>{const f=l.split(' | ');return [f[0],f[1],f[5].replace(/-?\d+(\.\d+)?/g,'')].join()},old=new Set((was??[]).flatMap(wrong).map(like));
  for(const l of now.flatMap(wrong).filter(l=>!old.has(like(l))).sort())console.log(l);
  if(was){
    const by=new Map(was.map(d=>[testOf(d),d.sum])),other=[...new Set(now.filter(d=>by.has(testOf(d))&&by.get(testOf(d))!==d.sum).map(d=>d.id))].sort();
    console.log(`# ${other.length} sets driven differently: ${other.join(',')}`);
  }
}
