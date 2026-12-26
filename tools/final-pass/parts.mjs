// What the final pass does, a part for each machine (.github/workflows/final-pass.yml). Every command of a part runs three at a
// time. `{ids k/n}`: the ids of that share of the routes.
//
//   node tools/final-pass/parts.mjs [<part of a name, | between>]      (the names, as the workflow's matrix)
import {fileURLToPath} from 'node:url';

/** How what a command found is read. `vitest`: a line for each test that fails. `out`: also the lines of the file it writes to $OUT;
 * `keep`: only such lines of it. `free`: the places' faults it writes to $FREE_REPORT. */
export const KINDS={
  drives:{vitest:true},firstInLine:{vitest:true,out:true,keep:/^(?!=)|NOT finished/},stopLines:{vitest:true},pullUpKerb:{vitest:true},vehicleWays:{vitest:true},
  solidWays:{vitest:true},kerbClear:{vitest:true,out:true,keep:/"at":\[\[/},freeDriveAll:{vitest:true,free:true},browser:{browser:true}
};

export const vitest=file=>`npx vitest run tests/${file}.test.ts --testTimeout=7200000`;
export const FREE='npx vitest run --config vitest.stress.config.ts tests/stress/freeDriveAll.test.ts';
/** The line really driven first, then what is measured on it. What is parked is worked out anew: an empty --kept folder. */
export const line=(ids,k)=>`DRIVEN=${ids} OUT=$TMP/line${k} ${vitest('unit/drivenLine')} > $TMP/line${k}.log 2>&1 || echo "the line was not driven: $(grep -m1 Error $TMP/line${k}.log)"; `+
  `echo "# planned"; node tools/centres/car_line.mjs ${ids} --kept $TMP/kept${k}; echo "# driven"; node tools/centres/car_line.mjs ${ids} --kept $TMP/kept${k} --driven $TMP/line${k}; `+
  `echo "# straight"; node tools/centres/stands_straight.mjs ${ids} --driven $TMP/line${k}`;
/** `n` parts of three commands: share 1 to 3 n of each. */
const shares=(name,n,command)=>Array.from({length:n},(_,i)=>({name:`${name}-${i+1}`,run:[1,2,3].map(j=>command(i*3+j,n*3))}));
/** A tool that takes --part, in `n` commands. */
const tool=(name,args,n=1)=>Array.from({length:n},(_,i)=>({tool:name,cmd:`node tools/centres/${name}.mjs ${args}${n>1?` --part ${i+1}/${n}`:''}`}));

export const PARTS=[
  // Every route on offer: as authored, its way planned, and driven without traffic, in patterns 4 and 14, and skipping ahead.
  ...shares('drives',18,(k,n)=>({tool:'drives',cmd:`ROUTES=part:${k}/${n} ${vitest('unit/decisionDrive.centre')}`})),
  ...shares('first-in-line',4,(k,n)=>({tool:'firstInLine',cmd:`FIRST=all PART=${k}/${n} ${vitest('unit/firstInLine')}`})),
  {name:'places-1',run:[1,2,3].flatMap(k=>[
    {tool:'stopLines',cmd:`STOPS=all PART=${k}/3 ${vitest('unit/stopLines')}`},
    {tool:'pullUpKerb',cmd:`PULLUPS=all PART=${k-1}/3 ${vitest('unit/pullUpKerb')}`},
    {tool:'vehicleWays',cmd:`WAYS=all PART=${k-1}/3 ${vitest('unit/vehicleWays')}`},
    {tool:'solidWays',cmd:`SOLID=all PART=${k-1}/3 ${vitest('unit/solidWays')}`}])},
  ...shares('kerb',2,(k,n)=>({tool:'kerbClear',cmd:`KERB={ids ${k}/${n}} ${vitest('unit/kerbClear')}`})),
  {name:'tools-1',run:[...tool('reds_seen','all',3),...tool('light_lines','--list'),...[0,1,2].map(k=>({tool:'give_way',cmd:`node tools/centres/give_way.mjs --part ${k}/3`})),...tool('foot_spots','all --odd'),
    ...tool('on_foot','--check'),...tool('done_words','--check'),...tool('lanes','all',2)]},
  {name:'tools-2',run:[...tool('lights_seen','all --list',3),...tool('over_at_line','all',3)]},
  {name:'tools-3',run:[1,2,3].flatMap(k=>[{tool:'signs_seen',cmd:`node tools/centres/signs_seen.mjs --part=${k}/3 --list`},{tool:'torn_ground',cmd:`node tools/centres/torn_ground.mjs --part=${k}/3 --list`}])},
  // (Said too late, and then how much sooner: from the same drives, so on one machine, one after the other.)
  {name:'said',run:tool('said_late','all --out $TMP/said',3),then:[{tool:'said_earlier',cmd:'node tools/centres/said_earlier.mjs $TMP/said --show && git diff --unified=0 src/decision/sayEarlier.ts'}]},
  ...shares('words',3,(k,n)=>({tool:'word_checks',cmd:`node tools/centres/word_checks.mjs all --full --part ${k}/${n}`})),
  ...shares('line',3,(k,n)=>({tool:'car_line',cmd:line(`{ids ${k}/${n}}`,k)})),
  ...shares('free-drives',2,(k,n)=>({tool:'freeDriveAll',cmd:`FREE_SECONDS=100 FREE_PART=${k-1}/${n} ${FREE}`})),
  // The browser suite, as .github/workflows/sim-ci.yml shares it out.
  ...[['scenarios','-g "G40: a decision test:"'],['scenarios-skipping','-g "G40: a decision test, skipping"'],['next-set','-g g61-next'],['visits','-g "g62-visit|g71-held"'],['ten-drives','-g g74-ten'],
    ...[1,2,3,4,5,6].map(k=>[`rest-${k}`,`--grep-invert "g40-decision-test|g61-next|g62-visit|g71-held|g74-ten" --shard=${k}/6`])
  ].map(([name,args])=>({name:`browser-${name}`,browser:true,run:[{tool:'browser',cmd:`npx playwright test ${args}`}]}))
];

/** Only these routes, after a mend: driven as in the pass, three to a command, and what is measured on their line and their words.
 * `checks`: only those of these (commas between). */
export function partsOf(ids,checks=''){
  const chunks=n=>Array.from({length:Math.ceil(ids.length/n)},(_,i)=>ids.slice(i*n,i*n+n).join(',')),runs=[
    ...chunks(3).map(r=>({tool:'drives',cmd:`ROUTES=${r} ${vitest('unit/decisionDrive.centre')}`})),
    ...chunks(8).map(r=>({tool:'firstInLine',cmd:`FIRST=${r} ${vitest('unit/firstInLine')}`})),
    ...chunks(40).map(r=>({tool:'kerbClear',cmd:`KERB=${r} ${vitest('unit/kerbClear')}`})),
    ...chunks(25).map(r=>({tool:'word_checks',cmd:`node tools/centres/word_checks.mjs ${r.replaceAll(',',' ')} --full`})),
    ...chunks(20).map((r,k)=>({tool:'car_line',cmd:line(r,k+1)}))].filter(r=>!checks||checks.split(',').includes(r.tool));
  return Array.from({length:Math.ceil(runs.length/9)},(_,i)=>({name:`some-${i+1}`,run:runs.slice(i*9,i*9+9)}));
}

/** Every other route on offer driven once, in pattern 4: to be compared with the drives of a version already checked (lines.mjs). A drive
 * that is the same there is taken to be the same in the rest; one that is not is driven in full. */
export function others(ids,how){
  const [n,at,t]={yes:[6,2," -t 'pattern 4\\)'"],all:[16,2," -t 'pattern|Skip ahead'"],full:[18,1,'']}[how];
  const parts=Array.from({length:n},(_,i)=>({name:`others-${i+1}`,not:ids,run:Array.from({length:3*at},(_,j)=>({tool:'drives',cmd:`ROUTES={others ${i*3*at+j+1}/${n*3*at}} ${vitest('unit/decisionDrive.centre')}${t}`}))}));
  // (`full`: a whole final pass, the browser suite aside, with these routes first.)
  return how==='full'?[...parts,...PARTS.filter(p=>!p.browser&&!/^drives/.test(p.name))]:parts;
}

// parts.mjs [<part of a name>] [<routes, commas between; all: every drive; nothing: every part>] [<checks, commas between>] [<yes, all or full: the others too>]
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const routes=process.argv[3]&&process.argv[3]!=='all'?process.argv[3].split(',').filter(Boolean):null,from=routes?[...partsOf(routes,process.argv[4]),...process.argv[5]?others(routes,process.argv[5]):[]]:process.argv[3]==='all'?PARTS.filter(p=>/^drives/.test(p.name)):PARTS;
  const only=process.argv[2]?new RegExp(process.argv[2]):/./,some=from.filter(p=>only.test(p.name));
  if(!some.length){console.error(`no part is called ${process.argv[2]}`);process.exit(1)}
  console.log(JSON.stringify(some.map(p=>({name:p.name,browser:!!p.browser,...(routes?{run:p.run,...(p.not?{not:p.not}:{})}:{})}))));
}
