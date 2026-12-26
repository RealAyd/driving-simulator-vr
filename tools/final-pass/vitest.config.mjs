// The repo's own vitest settings, for the final pass's drives: a failure's message whole, and every drive written down, a JSON line
// each, in the file $DRIVES names. Done to the drive as it is loaded, so that any version can be asked.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const root=process.cwd(),{default:base}=await import(pathToFileURL(join(root,'vitest.config.ts')).href);
const WRITE=`
export async function drive(...a){
  const r=await driveItself(...a),fs=await import(/* @vite-ignore */'node:fs');
  const [,only,traffic=0,seed,route,skip]=a,n=v=>+v.toFixed(2),sum=[r.driven,r.car.position.x,r.car.position.z,...r.pauses.flatMap(p=>[p.t,p.car.position.x,p.car.position.z,p.car.speed])].map(n).join();
  if(process.env.DRIVES&&only==null&&route)fs.appendFileSync(process.env.DRIVES,JSON.stringify({id:route.id,traffic,seed,skip:!!skip,passed:r.result?.passed??null,faults:(r.result?.faults??[]).map(f=>f.ruleId??JSON.stringify(f)),
    pauses:r.pauses.map(p=>({at:p.at.challenge.id+'/'+p.at.stage.id,kind:p.at.place.pause.kind,t:n(p.t),x:n(p.car.position.x),z:n(p.car.position.z),speed:n(p.car.speed),quiet:p.quiet,misplaced:p.at.challenge.passed||typeof misplaced!=='function'?null:misplaced(p)})),
    closest:n(r.closest),closestWho:r.closestWho,offAt:r.offAt,redAt:r.redAt,fixedHits:r.fixedHits,metWho:r.metWho,met:r.met,closestTraffic:r.closestTraffic===Infinity?null:n(r.closestTraffic),closestTrafficWho:r.closestTrafficWho,stand:n(r.longestStand),standAt:r.standAt,driven:n(r.driven),sum})+'\\n');
  return r;
}
`;
export default {...base,root,test:{...base.test,chaiConfig:{truncateThreshold:0}},plugins:[...base.plugins??[],{name:'drives-written',enforce:'pre',transform(code,id){
  // (Whether $DRIVES is set or not: vitest keeps what it made of the file for the next check on the same machine.)
  if(!/\/tests\/unit\/decisionDrive\.ts(\?|$)/.test(id))return null;
  const own='export async function drive(';
  if(!code.includes(own))throw new Error('decisionDrive.ts has no drive() to write down');
  return {code:code.replace(own,'async function driveItself(')+WRITE,map:null};
}}]};
