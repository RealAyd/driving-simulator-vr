// The parked cars that read as the next car coming: the learner at the end of a road turning right, asked to go, and a car parked at
// the far kerb a little to the left, in the lane the learner joins, its nose towards them (Shrewsbury 2, Letchworth 3).
//
//   node tools/centres/far_kerb.mjs <route ids|all, or files of sets> [--part 1/3] [--put]      (--put: taken out, in src/decision/kerbClear.json)
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

/** This far to the left of the learner, and this far over the end of the road (metres). Further off they read as a parked row. */
const LEFT=[1,30],OVER=[3,16];
const FILE='src/decision/kerbClear.json',FACES=.7;

/** The parked cars of `kerb` in the way of how the scenarios of `r` read, by scenario. `turnsRight`: how the turn is told. */
export function farKerb(r,kerb){
  const out=[];
  for(const c of r.challenges){
    if(!/emerging/i.test(c.title)||!/\bright\b/i.test(c.title)||/left/i.test(c.title))continue;
    const st=c.stages.at(-1),q=c.place[st.id],first=c.place[c.stages[0].id];if(st.safe!=='go'||q.pause.kind!=='stop')continue;
    const from=q.pause.at,w=first.when?.at;if(!w)continue;
    // (Which way the car faces there: as the learner's way goes, kept by the caller.)
    const f=c.faces;if(!f)continue;
    for(const k of kerb){
      const dx=k.x-from.x,dz=k.z-from.z,ahead=dx*f.x+dz*f.z,right=-dx*f.z+dz*f.x,nose=-Math.sin(k.heading)*f.z-Math.cos(k.heading)*f.x;
      if(ahead>OVER[0]&&ahead<OVER[1]&&-right>LEFT[0]&&-right<LEFT[1]&&nose>FACES)out.push({challenge:c.id,stage:st.id,k,left:-right,ahead});
    }
  }
  return out;
}

async function main(){
  const args=process.argv.slice(2),put=args.includes('--put'),i=args.indexOf('--part'),[part,of]=(i<0?'1/1':args[i+1]).split('/').map(Number),asked=args.filter((a,n)=>!a.startsWith('--')&&(i<0||n!==i+1));
  if(!asked.length){console.log('node tools/centres/far_kerb.mjs <route ids|all|set files> [--part 1/3] [--put]');process.exit(1)}
  const {setEngine}=await import('./sets/engine.mjs'),{judgeKit}=await import('./sets/judge.mjs'),{cumOf,at,project}=await import('./draft/lib.mjs');
  const E=await setEngine(),J=await judgeKit(E),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),kept=JSON.parse(fs.readFileSync(FILE,'utf8'));
  const routes=(asked.includes('all')?ALL_ROUTES:asked.map(a=>a.endsWith('.json')?J.route(JSON.parse(fs.readFileSync(a,'utf8'))):ALL_ROUTES.find(r=>r.id===a))).filter((_,n)=>n%of===part-1);
  let questions=0,found=0,sets=0;const fresh={};
  for(const r of routes){
    if(!r){console.log('no such route');process.exitCode=1;continue}
    if(!r.challenges.some(c=>/emerging/i.test(c.title)&&/right/i.test(c.title)))continue;
    const {place,kerb,keepClear}=await E.loadScene(r),path=E.decisionPath(place,r,keepClear);if(!path)continue;const cum=cumOf(path);
    const faced={...r,challenges:r.challenges.map(c=>{const q=c.place[c.stages.at(-1).id];const d=at(path,cum,Math.max(.5,project(path,cum,q.pause.at).s-1));return {...c,faces:{x:d.dx,z:d.dz}}})};
    questions+=faced.challenges.filter(c=>/emerging/i.test(c.title)&&/right/i.test(c.title)).length;
    const l=farKerb(faced,kerb);if(!l.length)continue;sets++;
    for(const o of l){found++;const p=[+o.k.x.toFixed(1),+o.k.z.toFixed(1)];console.log(`${r.id}/${o.challenge}/${o.stage}: parked ${o.left.toFixed(0)} m to the left, ${o.ahead.toFixed(0)} m over (${p})`);
      if(![...(kept[r.scene]??[]),...(fresh[r.scene]??[])].some(q=>String(q)===String(p)))(fresh[r.scene]??=[]).push(p)}
  }
  if(put&&Object.keys(fresh).length){for(const [k,l] of Object.entries(fresh))kept[k]=[...(kept[k]??[]),...l];fs.writeFileSync(FILE,`{\n${Object.keys(kept).sort().map(k=>` ${JSON.stringify(k)}:${JSON.stringify(kept[k])}`).join(',\n')}\n}\n`)}
  console.log(`${routes.length} sets, ${questions} questions of a right turn out of a road, ${found} cars in ${sets} sets`);
  await E.vite.close();process.exit(process.exitCode??0);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)await main();
