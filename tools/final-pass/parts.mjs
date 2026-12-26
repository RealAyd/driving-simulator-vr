// What the final pass does, a part for each machine (.github/workflows/final-pass.yml). Every command of a part runs three at a
// time. `{k/n}`: that share of all, as the command counts it. `{ids k/n}`: the ids of that share of the routes. `vitest`: a line
// for each test that fails. `out`: also the lines of the file the command writes to $OUT. `keep`: only such lines.
//
//   node tools/final-pass/parts.mjs [<part of a name, | between>]      (the names, as the workflow's matrix)
import {fileURLToPath} from 'node:url';

const vitest=file=>`npx vitest run tests/${file}.test.ts --testTimeout=7200000`;
/** `n` parts of three commands: share 1 to 3 n of each. */
const shares=(name,n,command)=>Array.from({length:n},(_,i)=>({name:`${name}-${i+1}`,run:[1,2,3].map(j=>command(i*3+j,n*3))}));
/** A tool that takes --part, in `n` commands. */
const tool=(name,args,n=1)=>Array.from({length:n},(_,i)=>({tool:name,cmd:`node tools/centres/${name}.mjs ${args}${n>1?` --part ${i+1}/${n}`:''}`}));

export const PARTS=[
  // Every route on offer: as authored, its way planned, and driven without traffic, in patterns 4 and 14, and skipping ahead.
  ...shares('drives',18,(k,n)=>({tool:'drives',vitest:true,cmd:`ROUTES=part:${k}/${n} ${vitest('unit/decisionDrive.centre')}`})),
  ...shares('first-in-line',4,(k,n)=>({tool:'firstInLine',vitest:true,out:true,keep:/^(?!=)|NOT finished/,cmd:`FIRST=all PART=${k}/${n} ${vitest('unit/firstInLine')}`})),
  {name:'places-1',run:[1,2,3].flatMap(k=>[
    {tool:'stopLines',vitest:true,cmd:`STOPS=all PART=${k}/3 ${vitest('unit/stopLines')}`},
    {tool:'pullUpKerb',vitest:true,cmd:`PULLUPS=all PART=${k-1}/3 ${vitest('unit/pullUpKerb')}`},
    {tool:'vehicleWays',vitest:true,cmd:`WAYS=all PART=${k-1}/3 ${vitest('unit/vehicleWays')}`},
    {tool:'solidWays',vitest:true,cmd:`SOLID=all PART=${k-1}/3 ${vitest('unit/solidWays')}`}])},
  ...shares('kerb',2,(k,n)=>({tool:'kerbClear',vitest:true,out:true,keep:/"at":\[\[/,cmd:`KERB={ids ${k}/${n}} ${vitest('unit/kerbClear')}`})),
  {name:'tools-1',run:[...tool('reds_seen','all',3),...tool('light_lines','--list'),...[0,1,2].map(k=>({tool:'give_way',cmd:`node tools/centres/give_way.mjs --part ${k}/3`})),...tool('foot_spots','all --odd'),
    ...tool('on_foot','--check'),...tool('done_words','--check'),...tool('lanes','all',2)]},
  {name:'tools-2',run:[...tool('lights_seen','all --list',3),...tool('over_at_line','all',3)]},
  {name:'tools-3',run:[1,2,3].flatMap(k=>[{tool:'signs_seen',cmd:`node tools/centres/signs_seen.mjs --part=${k}/3 --list`},{tool:'torn_ground',cmd:`node tools/centres/torn_ground.mjs --part=${k}/3 --list`}])},
  // (Said too late, and then how much sooner: from the same drives, so on one machine, one after the other.)
  {name:'said',run:tool('said_late','all --out $TMP/said',3),then:[{tool:'said_earlier',cmd:'node tools/centres/said_earlier.mjs $TMP/said --show && git diff --unified=0 src/decision/sayEarlier.ts'}]},
  ...shares('words',3,(k,n)=>({tool:'word_checks',cmd:`node tools/centres/word_checks.mjs all --full --part ${k}/${n}`})),
  // (The line really driven first, then what is measured on it. What is parked is worked out anew: an empty --kept folder.)
  ...shares('line',3,(k,n)=>({tool:'car_line',cmd:`DRIVEN={ids ${k}/${n}} OUT=$TMP/line${k} ${vitest('unit/drivenLine')} > $TMP/line${k}.log 2>&1; `+
    `echo "# planned"; node tools/centres/car_line.mjs {ids ${k}/${n}} --kept $TMP/kept${k}; echo "# driven"; node tools/centres/car_line.mjs {ids ${k}/${n}} --kept $TMP/kept${k} --driven $TMP/line${k}; `+
    `echo "# straight"; node tools/centres/stands_straight.mjs {ids ${k}/${n}} --driven $TMP/line${k}`})),
  ...shares('free-drives',2,(k,n)=>({tool:'freeDriveAll',vitest:true,free:true,cmd:`FREE_SECONDS=100 FREE_PART=${k-1}/${n} npx vitest run --config vitest.stress.config.ts tests/stress/freeDriveAll.test.ts`})),
  // The browser suite, as .github/workflows/sim-ci.yml shares it out.
  ...[['scenarios','-g "G40: a decision test:"'],['scenarios-skipping','-g "G40: a decision test, skipping"'],['next-set','-g g61-next'],['visits','-g "g62-visit|g71-held"'],['ten-drives','-g g74-ten'],
    ...[1,2,3,4,5,6].map(k=>[`rest-${k}`,`--grep-invert "g40-decision-test|g61-next|g62-visit|g71-held|g74-ten" --shard=${k}/6`])
  ].map(([name,args])=>({name:`browser-${name}`,browser:true,run:[{tool:'browser',browser:true,cmd:`npx playwright test ${args}`}]}))
];

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const only=process.argv[2]?new RegExp(process.argv[2]):/./,some=PARTS.filter(p=>only.test(p.name));
  if(!some.length){console.error(`no part is called ${process.argv[2]}`);process.exit(1)}
  console.log(JSON.stringify(some.map(p=>({name:p.name,browser:!!p.browser}))));
}
