import {expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {finishSteps} from '../../src/decision/finishPlace';
import {ALL_ROUTES} from '../../src/decision/routes';
import {crowdSteps} from '../../src/world/crowd';
import {signageSteps} from '../../src/world/signage';
import {STRETCH,all,inStretches,type Steps} from '../../src/world/steps';
import {layoutTownscape,townscapeSteps} from '../../src/world/townscape';

const node=(m:string)=>import(/* @vite-ignore */ m);

it('long work lets what waits have its turn, shows each stage, and gives what it made',async()=>{
  let turns=0,stages:string[]=[];
  const tick=setInterval(()=>turns++,1),busy=(ms:number)=>{const end=performance.now()+ms;while(performance.now()<end);};
  const work=function*():Generator<void|[number,string],string,void>{for(let k=0;k<100;k++){if(k%50===0)yield [k,`stage ${k}`];busy(2);yield}return 'made'};
  expect(await inStretches(work(),async(n,what)=>{stages.push(`${n} ${what}`)})).toBe('made');
  clearInterval(tick);
  expect(stages).toEqual(['0 stage 0','50 stage 50']);
  expect(turns).toBeGreaterThan(200/STRETCH/4);
});

// A place is seconds of work on a phone: it can pause at each building, each road, and between the steps that finish it.
it('a place can be paused all the way through, and comes out the same',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),name='gateshead-route-1',routes=ALL_ROUTES.filter(r=>r.scene===name);
  const place=()=>parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${name}.json.gz`)).toString()).location),l=place(),other=place();
  /** Runs it with something else asked in between, as the page may; counts the pauses. */
  const run=<T,>(steps:Steps<T>):[T,number]=>{for(let n=0;;n++){const s=steps.next();if(s.done)return [s.value,n]}};
  expect(run(finishSteps(l,{scene:name,routes}))[1]).toBeGreaterThan(l.roads.length);
  const [layout,pauses]=run(townscapeSteps(l));
  expect(pauses).toBeGreaterThan(l.buildings.length+l.roads.length);
  const [signs,n]=run(signageSteps(l,layout));expect(n).toBeGreaterThan(l.roads.length);
  expect(run(crowdSteps(l,layout,signs))[1]).toBeGreaterThan(20);
  all(finishSteps(other,{scene:name,routes}));
  expect(JSON.stringify(layoutTownscape(other))===JSON.stringify(layout)).toBe(true);
},60_000);
