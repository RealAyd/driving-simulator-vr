// The parts of a pass, as the workflow's matrix:
//   node tools/final-pass/plan.mjs [<part of a name>] [<routes, commas between; all: every drive; nothing: every part>] [<checks, commas between>]
//     [<yes, all, full, code or rest: the others too>] [<routes whose data is checked>]
import {readFileSync} from 'node:fs';
import {ASK} from './doubt.mjs';
import {PARTS,others,partsOf} from './parts.mjs';

/** What reads the data of these routes alone, asked of them: no drives. */
function dataOf(ids){
  const index=JSON.parse(readFileSync('src/decision/sets/index.json','utf8')),scene=new Map(index.centres.flatMap(c=>c.sets.map(([k,,,,s])=>[`${c.key}-${k}`,s||`${c.key}-route-${k}`])));
  const lines=ids.map(id=>`${id} ${scene.get(id)??`${id.replace(/-\d+$/,'')}-route-${/\d+$/.exec(id)[0]}`}`);
  const runs=['pullUpKerb','vehicleWays','solidWays','kerbClear','lights_seen','lanes','over_at_line','give_way','foot_spots','word_checks','said_late','car_line','signs_seen','torn_ground'].flatMap(tool=>ASK[tool](lines).map(cmd=>({tool,cmd})));
  runs.push(...ASK.stopLines([]).map(cmd=>({tool:'stopLines',cmd})));
  return [0,1].map(k=>({name:`data-${k+1}`,run:runs.filter((_,i)=>i%2===k)}));
}

// (`watch` for the others: no checks, only what the screen says while a set opens on GitHub's machine; watch.spec.ts.)
if(process.argv[5]==='watch'){
  const cmd='cp "$RUNNER_TEMP/final-pass/watch.spec.ts" tests/browser/zz-watch.spec.ts && npx playwright test zz-watch';
  console.log(JSON.stringify([{name:'watch',browser:true,run:[{tool:'watch',cmd}]}]));process.exit(0);
}
const routes=process.argv[3]&&process.argv[3]!=='all'?process.argv[3].split(',').filter(Boolean):null,data=process.argv[6]?dataOf(process.argv[6].split(',').filter(Boolean)):[],from=routes?[...partsOf(routes,process.argv[4]),...data,...process.argv[5]?others(routes,process.argv[5]):[]]:process.argv[3]==='all'?PARTS.filter(p=>/^drives/.test(p.name)):PARTS;
const only=process.argv[2]?new RegExp(process.argv[2]):/./,some=from.filter(p=>only.test(p.name));
if(!some.length){console.error(`no part is called ${process.argv[2]}`);process.exit(1)}
console.log(JSON.stringify(some.map(p=>({name:p.name,browser:!!p.browser,...(routes?{run:p.run,...(p.then?{then:p.then}:{}),...(p.not?{not:p.not}:{})}:{})}))));
