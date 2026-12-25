// Where the first question says someone is on the crossing, or stepping off the kerb, and they are still back from it: "the
// pedestrian was on the crossing in front of you", said of someone behind a garden wall.
//
//   node tools/centres/at_kerb.mjs <route ids|all> [--part 1/3] [--mend]
//
// --mend: their way begins at the kerb (BACK before it) and the question comes once they are on the road (ON past it), about as
// long after they set out as before. Their other points stay. Take the pictures again after it (tools/looks), and drive it.
import fs from 'node:fs';
import {engine,cumOf,at,project,r1} from './draft/lib.mjs';
const arg=n=>{const i=process.argv.indexOf(n);return i<0?null:process.argv[i+1]},[part,of]=(arg('--part')??'1/1').split('/').map(Number),MEND=process.argv.includes('--mend');
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&a!==arg('--part'));
if(!ids.length){console.log('node tools/centres/at_kerb.mjs <route ids|all> [--part 1/3] [--mend]');process.exit(1)}
/** Said to be stepping off the kerb, someone may be this far short of it (metres). */
const STEP=.7,BACK=.7,ON=.5,DIR='src/decision/routes/';
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts'),{withStepsOff}=await E.L('/src/decision/onFootAt.ts');
const files=fs.readdirSync(DIR).filter(f=>/Route\d+\.ts$/.test(f)).map(f=>DIR+f),fileOf=id=>files.find(f=>new RegExp(`^\\s*"?id"?:\\s*['"]${id}['"]`,'m').test(fs.readFileSync(f,'utf8')));
let found=0,mended=0;
for(const written of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  if(!written.actors.some(a=>a.kind==='pedestrian'))continue;
  // (As the learner sees it: the app has most of them step off as the question comes. What it left alone is as written.)
  const place=E.loadRoads(written),r=withStepsOff(place,written);
  for(const c of r.challenges){
    const st=c.stages[0],w=c.place[st.id]?.when,u=w&&r.actors.find(a=>a.id===w.actor);
    const near=/stepping (off|out|on)/.test(st.explain)&&!/on the (zebra )?crossing|was crossing/.test(st.explain);
    if(u?.kind!=='pedestrian'||!near&&(!/(crossing|zebra)/i.test(c.title+c.id)||!/on the (zebra )?crossing|was crossing/.test(st.explain)))continue;
    const on=p=>G.surfaceAt(place,p.x,p.z)?.kind==='carriageway',cum=cumOf(u.path),asked=project(u.path,cum,w.at).s;
    let kerb=null;for(let s=0;s<=cum.at(-1);s+=.05)if(on(at(u.path,cum,s))){kerb=s;break}
    if(kerb===null||asked>=kerb-(near?STEP:0))continue;
    found++;
    let said='';
    if(MEND){
      const from=Math.max(0,kerb-BACK),to=kerb+ON,p=q=>({x:r1(q.x),z:r1(q.z)}),path=[p(at(u.path,cum,from)),...u.path.filter((_,i)=>cum[i]>from+.3)],when=p(at(u.path,cum,to));
      const file=fileOf(r.id);let text=fs.readFileSync(file,'utf8');
      const num=v=>String(v).replace('-','\\-').replace('.','\\.')+'(?:\\.0)?',old=new RegExp(`(when:\\{actor:'${u.id}',at:p\\()${num(w.at.x)},\\s*${num(w.at.z)}(\\))`),way=`[${path.map(q=>`[${q.x},${q.z}]`).join(',')}]`;
      const named=text.match(new RegExp(`id:'${u.id}'[^{}]*?path:pts\\((\\w+|\\[\\[.*?\\]\\])\\)`));
      if(old.test(text)&&named){
        text=text.replace(old,`$1${when.x},${when.z}$2`);
        if(named[1].startsWith('['))text=text.replace(named[0],named[0].replace(named[1],way));
        else{
          const own=new RegExp(`(const ${named[1]}\\b[^=]*=\\s*)\\[\\s*\\[[\\s\\S]*?\\]\\s*\\](;)`),paths=[file.replace('.ts','Paths.ts'),file].find(f=>fs.existsSync(f)&&own.test(fs.readFileSync(f,'utf8')));
          if(paths===file)text=text.replace(own,`$1${way}$2`);else fs.writeFileSync(paths,fs.readFileSync(paths,'utf8').replace(own,`$1${way}$2`));
        }
        fs.writeFileSync(file,text);mended++;said=': mended';
      }else said=': NOT mended, by hand';
    }
    console.log(r.id,c.id,`asked ${(kerb-asked).toFixed(1)} m before the kerb${said}`);
  }
}
console.log(`${found} found${MEND?`, ${mended} mended`:''}`);
await E.vite.close();process.exit(0);
