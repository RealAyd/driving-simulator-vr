// The parked cars that read as the next car coming: the learner at the end of a road, asked to go, and a car parked a little way along
// with its nose towards them, in a lane they wait for. To the left at the far kerb, turning right (Shrewsbury 2, Letchworth 3); to the
// right at the near kerb, whichever way they turn (Belfast 2). And waiting in the road to turn right into another: ahead, at the far kerb
// (Pitlochry 3, Barrow-in-Furness 3). One alone reads as coming; a row reads as parked, and may stay (Lerwick 6: left, looked at).
//
//   node tools/centres/far_kerb.mjs <route ids|all, or files of sets> [--part 1/3] [--put]      (--put: taken out, in src/decision/kerbClear.json)
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

/** This far to the left of the learner, and this far over the end of the road (metres). Further off they read as a parked row. */
const LEFT=[1,30],OVER=[3,16];
/** And to the right, at the kerb on the learner's own side: this far over (metres; 7.1 and 7.8 at a wide mouth, Callander 2). */
const RIGHT=[1,30],NEAR=[-2,8.5];
/** And ahead of it, this far, and this far to the right (metres). */
const ON=[3,35],BESIDE=[.5,8];
const INTO=c=>/^right turn\b/i.test(c.title);
const EMERGING=c=>/emerging/i.test(c.title)&&/\b(?:left|right)\b/i.test(c.title);
const FILE='src/decision/kerbClear.json',FACES=.7;

/** The parked cars of `kerb` in the way of how the scenarios of `r` read, by scenario. `turnsRight`: how the turn is told. */
export function farKerb(r,kerb){
  const out=[];
  for(const c of r.challenges){
    if(!EMERGING(c)&&!INTO(c))continue;
    const st=c.stages.at(-1),q=c.place[st.id];if(st.safe!=='go'||q.pause.kind!=='stop')continue;
    const from=q.pause.at;
    // (Which way the car faces there: as the learner's way goes, kept by the caller.)
    const f=c.faces;if(!f)continue;
    for(const k of kerb){
      const dx=k.x-from.x,dz=k.z-from.z,ahead=dx*f.x+dz*f.z,right=-dx*f.z+dz*f.x,nose=-Math.sin(k.heading)*f.z-Math.cos(k.heading)*f.x;
      if(INTO(c)){if(ahead>ON[0]&&ahead<ON[1]&&right>BESIDE[0]&&right<BESIDE[1]&&Math.sin(k.heading)*f.x-Math.cos(k.heading)*f.z<-FACES)out.push({challenge:c.id,stage:st.id,k,side:'right, ahead',off:right,ahead});continue}
      if(ahead>OVER[0]&&ahead<OVER[1]&&-right>LEFT[0]&&-right<LEFT[1]&&nose>FACES&&/\bright\b/i.test(c.title))out.push({challenge:c.id,stage:st.id,k,side:'left',off:-right,ahead});
      if(ahead>NEAR[0]&&ahead<NEAR[1]&&right>RIGHT[0]&&right<RIGHT[1]&&nose<-FACES)out.push({challenge:c.id,stage:st.id,k,side:'right',off:right,ahead});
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
    if(!r.challenges.some(c=>EMERGING(c)||INTO(c)))continue;
    const {place,kerb,keepClear}=await E.loadScene(r),path=E.decisionPath(place,r,keepClear);if(!path)continue;const cum=cumOf(path);
    const faced={...r,challenges:r.challenges.map(c=>{const q=c.place[c.stages.at(-1).id];const d=at(path,cum,Math.max(.5,project(path,cum,q.pause.at).s-1));return {...c,faces:{x:d.dx,z:d.dz}}})};
    questions+=r.challenges.filter(c=>EMERGING(c)||INTO(c)).length;
    const l=farKerb(faced,kerb);if(!l.length)continue;sets++;
    for(const o of l){found++;const p=[+o.k.x.toFixed(1),+o.k.z.toFixed(1)];console.log(`${r.id}/${o.challenge}/${o.stage}: parked ${o.off.toFixed(0)} m to the ${o.side}, ${o.ahead.toFixed(0)} m on (${p})`);
      if(![...(kept[r.scene]??[]),...(fresh[r.scene]??[])].some(q=>String(q)===String(p)))(fresh[r.scene]??=[]).push(p)}
  }
  if(put&&Object.keys(fresh).length){for(const [k,l] of Object.entries(fresh))kept[k]=[...(kept[k]??[]),...l];fs.writeFileSync(FILE,`{\n${Object.keys(kept).sort().map(k=>` ${JSON.stringify(k)}:${JSON.stringify(kept[k])}`).join(',\n')}\n}\n`)}
  console.log(`${routes.length} sets, ${questions} questions of a turn out of a road, or right into one, ${found} cars in ${sets} sets`);
  await E.vite.close();process.exit(process.exitCode??0);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)await main();
