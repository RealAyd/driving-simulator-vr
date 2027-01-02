// What stand_clear.mjs, skipAhead.mjs and fair.mjs must find, and must not: sets that were really wrong (cases/), and ones in the app that once raised a false alarm.
// Run it after every change to those checks: a fault it no longer sees goes to learners.
//
//   node tools/centres/sets/cases.mjs
import fs from 'node:fs';
import {setEngine} from './engine.mjs';
import {judgeKit} from './judge.mjs';
import {standClear} from '../stand_clear.mjs';
import {skipOn} from './skipAhead.mjs';
import {fair} from './fair.mjs';

/** The scenarios with a fault, by set: at the road before the one the words name, or another as it says. */
const WANT={'cases/sheffield-handsworth-4':['meetinghouse-right-walker','meetinghouse-right-walker far short of the turn'],'cases/sheffield-handsworth-5':['meetinghouse-left-walker','meetinghouse-left-walker far short of the turn'],'cases/edinburgh-currie-3':['palmer-left-walker','palmer-left-walker far short of the turn'],
  'cases/nottingham-colwick-3':['victoria-pedestrian near a crossing'],'cases/nottingham-colwick-6':['victoria-pedestrian near a crossing'],
  'cases/hendon-london-4':['brent-mini words'],
  'cases/bristol-kingswood-3':['broad-lights behind the line'],
  'cases/lanark-3':['st-leonard-lights near the middle'],
  'cases/bradford-thornbury-3':['dick-pedestrian hidden'],
  'cases/birmingham-kingstanding-5':['birdbrook-left skip ahead'],
  'cases/oxford-cowley-3':['glebelands-right-walker far short of the turn'],
  'cases/oswestry-4':['salop-left a STOP line','salop-left no give way line'],
  'cases/omagh-3':['derry-pedestrian-2 twice at one place'],
  'cases/lerwick-3':['knab-mini snaps round','scalloway-left-2 skip ahead'],
  'cases/ayr-2':['semple-pull-up pull-up'],
  'cases/chippenham-3':['bumpers-roundabout no give way line'],
  'cases/crawley-2':['horsham-pull-up pulls up at a junction'],
  'cases/oxford-cowley-3-first':['glebelands-right far short of the turn','glebelands-right too far off'],
  'brentwood-1':[],'brentwood-2':[],'loughborough-1':[],'loughborough-2':[],'grantham-somerby-4':[]};
const E=await setEngine(),K=await judgeKit(E),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');let bad=0;
for(const [id,want] of Object.entries(WANT)){
  const r=id.startsWith('cases/')?K.route(JSON.parse(fs.readFileSync(new URL(`./${id}.json`,import.meta.url),'utf8'))):ALL_ROUTES.find(q=>q.id===id),scene=await E.loadScene(r),path=E.decisionPath(scene.place,r,scene.keepClear);
  const got=[...new Set([...standClear(K.clearKit,r,scene,path),...skipOn(K,r,scene.place,path).map(f=>({...f,check:'skip ahead'})),...fair(K.clearKit,r,scene,path)].filter(f=>f.check==='the road before'||id.startsWith('cases/')).map(f=>f.check==='the road before'?f.challenge:`${f.challenge} ${f.check}`))],ok=String(got.sort())===String([...want].sort());if(!ok)bad++;
  console.log(`${id}: ${ok?'right':'WRONG'}, finds ${got.join(', ')||'nothing'}${ok?'':`, not ${want.join(', ')||'nothing'}`}`);
}
await E.vite.close();process.exit(bad?1:0);
