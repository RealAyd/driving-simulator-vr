// The parts of a pass, as the workflow's matrix:
//   node tools/final-pass/plan.mjs [<part of a name>] [<routes, commas between; all: every drive; nothing: every part>] [<checks, commas between>]
//     [<yes, all, full, code or rest: the others too>] [<routes whose data is checked>]
import {readFileSync} from 'node:fs';
import {ASK} from './doubt.mjs';
import {PARTS,others,partsOf} from './parts.mjs';
import {coming,lengths,round} from './round.mjs';

/** What reads the data of these routes alone, asked of them: no drives. */
function dataOf(ids){
  const index=JSON.parse(readFileSync('src/decision/sets/index.json','utf8')),scene=new Map(index.centres.flatMap(c=>c.sets.map(([k,,,,s])=>[`${c.key}-${k}`,s||`${c.key}-route-${k}`])));
  const lines=ids.map(id=>`${id} ${scene.get(id)??`${id.replace(/-\d+$/,'')}-route-${/\d+$/.exec(id)[0]}`}`);
  const runs=['pullUpKerb','vehicleWays','solidWays','kerbClear','lights_seen','lanes','over_at_line','give_way','foot_spots','word_checks','said_late','car_line','signs_seen','torn_ground'].flatMap(tool=>ASK[tool](lines).map(cmd=>({tool,cmd})));
  runs.push(...ASK.stopLines([]).map(cmd=>({tool:'stopLines',cmd})));
  return [0,1].map(k=>({name:`data-${k+1}`,run:runs.filter((_,i)=>i%2===k)}));
}

// (`round` for the others: every set named, in patterns 4 and 14 and with Skip ahead, the first so many of them first and the last so many last; round.mjs.)
if(process.argv[5]==='coming'){
  const parts=coming((process.argv[3]||'').split(',').filter(Boolean),lengths());
  await new Promise(done=>process.stdout.write(JSON.stringify(parts.filter(p=>new RegExp(process.argv[2]||'.').test(p.name)))+'\n',done));process.exit(0);
}
if(process.argv[5]==='round'){
  const [first,last]=`${process.argv[4]||0},0`.split(',').map(Number),parts=round((process.argv[3]||'').split(',').filter(Boolean),first,last,lengths());
  await new Promise(done=>process.stdout.write(JSON.stringify(parts.filter(p=>new RegExp(process.argv[2]||'.').test(p.name)))+'\n',done));process.exit(0);
}
// (`watch` for the others: no checks, only what the screen says while a set opens on GitHub's machine; watch.spec.ts.)
if(process.argv[5]==='watch'){
  // (`name@commit`: on that version too, after it, on the same machine: with its src, all else as it is.)
  // (`!name@…`: not on the version checked itself, only on the others.)
  const [named,...others]=(process.argv[3]||'watch').split('@'),spec=named.replace('!',''),go='npx playwright test zz-watch';
  // (Several, `name@commit@commit`: one after the other; `commit~name`: with patches/name.patch.)
  const cmd=`cp "$RUNNER_TEMP/final-pass/${spec}.spec.ts" tests/browser/zz-watch.spec.ts && ${named===spec?go:'true'}; one=$?; `+others.map(o=>o.split('~')).map(([o,patch])=>`echo "at ${o.slice(0,9)}${patch?` with ${patch}`:''}, from here on"; git fetch -q --depth 1 origin ${o} && rm -rf src && git checkout -q FETCH_HEAD -- src && ${patch?`git apply "$RUNNER_TEMP/final-pass/patches/${patch}.patch" && `:''}npx vite build --config sim/vite.config.ts >/dev/null && ${go}; `).join('')+'exit $one';
  console.log(JSON.stringify([{name:'watch',browser:true,run:[{tool:'watch',cmd}]}]));process.exit(0);
}
// (`try` for the others: a set's question with its `laneClear` and without, in more patterns, and its six checks. The routes as set:challenge.)
if(process.argv[5]==='try'){
  const sets=process.argv[3].split(',').map(q=>q.split(':')),near=(s,c,off)=>`cp "$RUNNER_TEMP/final-pass/near.test.ts" tests/unit/zz-near.test.ts && NEAR='${s} ${c}' SEEDS=${off?'1,4,7,8,14':'4,14,8,1,7'} ${off?'OFF=1 ':''}npx vitest run --reporter=default tests/unit/zz-near.test.ts --testTimeout=7200000 | grep -E '^NEAR|FAIL|Error'`;
  const runs=[...sets.map(([s,c])=>({tool:'near',cmd:near(s,c)})),...sets.map(([s])=>({tool:'drives',cmd:`ROUTES=${s} npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=7200000`})),...sets.map(([s,c])=>({tool:'near',cmd:near(s,c,true)}))];
  console.log(JSON.stringify([0,1,2,3].map(k=>({name:`try-${k+1}`,browser:false,run:runs.filter((_,i)=>i%4===k)}))));process.exit(0);
}
// (`browser` for the others: only these files of the browser suite, a machine each; the routes as their names' beginnings.)
if(process.argv[5]==='browser'){
  console.log(JSON.stringify(process.argv[3].split(',').map(f=>({name:`browser-${f}`,browser:true,run:[{tool:'browser',cmd:`npx playwright test ${f}`}]}))));process.exit(0);
}
// (`each` for the others: these drives alone, one command each, the routes as set:14, set:4 or set:skip; and a browser test's file by its beginning, on a machine of its own.)
if(process.argv[5]==='each'){
  const all=process.argv[3].split(','),tests=all.filter(d=>!d.includes(':')),runs=all.filter(d=>d.includes(':')).map(d=>d.split(':')).map(([id,p])=>({tool:'drives',cmd:`ROUTES=${id} npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=7200000 -t '${p==='skip'?'with Skip ahead':`pattern ${p}\\)`}'`})),n=Math.ceil(runs.length/3);
  console.log(JSON.stringify([...Array.from({length:n},(_,k)=>({name:`each-${k+1}`,browser:false,run:runs.filter((_,i)=>i%n===k)})),...tests.map(f=>({name:`browser-${f}`,browser:true,run:[{tool:'browser',cmd:`npx playwright test ${f}`}]}))]));process.exit(0);
}
// (`sets` for the others: these routes alone, in every pattern, six to a machine: new ones, soon known. `sets3`: three to a machine. `browser+sets`: the browser suite before them.)
if(/^(browser\+)?sets3?$/.test(process.argv[5]??'')){
  const all=process.argv[3].split(','),n=process.argv[5].endsWith('3')?3:6,six=Array.from({length:Math.ceil(all.length/n)},(_,k)=>all.slice(n*k,n*k+n));
  console.log(JSON.stringify([...process.argv[5].startsWith('sets')?[]:PARTS.filter(p=>p.browser).map(p=>({name:p.name,browser:true,run:p.run})),...six.map((ids,k)=>({name:`sets-${k+1}`,browser:false,run:[0,1,2].map(j=>ids.slice(n/3*j,n/3*j+n/3)).filter(two=>two.length).map(two=>({tool:'drives',cmd:`ROUTES=${two.join(',')} npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=7200000`}))}))]));process.exit(0);
}
// (`last` for the others: on the head that goes out, when its drives are done: every unit test that reads the sets, the sets' files against what is
// written from them, a drawing for each, and the files of drives with limits of their own.)
if(process.argv[5]==='last'){
  const v='--testTimeout=7200000',reads="$(grep -lE 'ALL_ROUTES|DECISION_ROUTES|decision/sets|ALL_SETS|content/sets|public/routes' tests/unit/*.test.ts | grep -v decisionDrive)";
  const alone=(f,env='')=>({name:`last-${f||'pilots'}${env?'-'+env.split('=')[1].split(',')[0].replace(/-\d+$/,''):''}`,browser:false,run:[{tool:'drives',cmd:`${env?env+' ':''}npx vitest run tests/unit/decisionDrive${f?'.'+f:''}.test.ts ${v}`}]});
  console.log(JSON.stringify([...[1,2,3].map(k=>({name:`last-sets-${k}`,browser:false,run:[{tool:'setTests',cmd:`npx vitest run ${reads} --shard=${k}/3 ${v}`}]})),
    {name:'last-files',browser:false,run:[{tool:'files',cmd:'( npm run sets:check && npx tsc --noEmit -p . && npx vite build --config sim/vite.config.ts && node tools/routes/shapes.mjs ) > $TMP/files.log 2>&1 || tail -8 $TMP/files.log'}]},
    alone(''),alone('morden-london'),alone('salisbury'),alone('sheffield-middlewood-road'),alone('alone','ALONE=brentwood-1,brentwood-2'),alone('alone','ALONE=chelmsford-1,chelmsford-2'),
    // (Those files drive the sets as written; these the same sets as the app has them, with all its rules. The routes named, five to a machine.)
    ...[0,1,2].map(k=>({name:`last-centre-${k+1}`,browser:false,run:(process.argv[3]||'').split(',').filter(Boolean).filter((_,i)=>i%3===k).map(id=>({tool:'drives',cmd:`ROUTES=${id} npx vitest run tests/unit/decisionDrive.centre.test.ts ${v}`}))})).filter(p=>p.run.length)]));process.exit(0);
}
// (`final` for the others: every set once in pattern 14 and once in pattern 4, the named sets' own drives, the browser suite, and then Skip ahead.)
if(process.argv[5]==='final'){
  const drives=(name,which)=>PARTS.filter(p=>/^drives-\d/.test(p.name)).map(p=>({name:`${name}-${p.name.slice(7)}`,browser:false,run:p.run.map(r=>({...r,cmd:`${r.cmd} -t '${which}'`}))}));
  console.log(JSON.stringify([...drives('patterns','background traffic'),...PARTS.filter(p=>/^(drives-named|browser)/.test(p.name)).map(p=>({name:p.name,browser:!!p.browser})),...drives('skip','with Skip ahead')]));process.exit(0);
}
// (`p14`, or `p4skip`, for the others: every drive of those patterns alone, the first of a pass where a mend may still come.)
// (Or `p4` or `skip` by itself.)
if(/^(p14|p4|p4skip|skip)$/.test(process.argv[5]??'')){
  // (All but these routes, where some are named: checked by themselves, or still to be mended.)
  const not=(process.argv[3]||'').split(',').filter(Boolean),rest=r=>not.length?{...r,cmd:r.cmd.replace(/ROUTES=part:(\d+)\/(\d+)/,'ROUTES={others $1/$2}')}:r;
  const ways={p14:'pattern 14\\)',p4:'pattern 4\\)',p4skip:'pattern 4\\)|with Skip ahead',skip:'with Skip ahead'};
  console.log(JSON.stringify(process.argv[5].split('+').flatMap(w=>PARTS.filter(p=>/^drives-\d/.test(p.name)).map(p=>({name:`${w}-${p.name.slice(7)}`,browser:false,...(not.length?{not}:{}),run:p.run.map(rest).map(r=>({...r,cmd:`${r.cmd} -t '${ways[w]}'`}))}))).filter(p=>new RegExp(process.argv[2]||'.').test(p.name))));process.exit(0);
}
const routes=process.argv[3]&&process.argv[3]!=='all'?process.argv[3].split(',').filter(Boolean):null,data=process.argv[6]?dataOf(process.argv[6].split(',').filter(Boolean)):[],from=routes?[...partsOf(routes,process.argv[4]),...data,...process.argv[5]?others(routes,process.argv[5]):[]]:process.argv[3]==='all'?PARTS.filter(p=>/^drives/.test(p.name)):PARTS;
const only=process.argv[2]?new RegExp(process.argv[2]):/./,some=from.filter(p=>only.test(p.name));
if(!some.length){console.error(`no part is called ${process.argv[2]}`);process.exit(1)}
console.log(JSON.stringify(some.map(p=>({name:p.name,browser:!!p.browser,...(routes?{run:p.run,...(p.then?{then:p.then}:{}),...(p.not?{not:p.not}:{})}:{})}))));
