# Every fault of a route's plain drive at once (the drive test stops at the first): IDS=<id,id> bash tools/centres/finish/allFaults.sh
# About a minute a route. SEED=4 or 14 drives with that background traffic. Prints: off the carriageway (one line a spot), things hit, nearest road user.
T=tests/unit/zz-all-$$; export O=${O:-$(mktemp)}; trap 'rm -f $T.test.ts $T-drive.ts' EXIT
sed "s#if(offAt.length<4)offAt.push#if(!offAt.some(q=>{const m=/\\\\((.*?), (.*?)\\\\)/.exec(q);return Math.hypot(+m![1]!-car.position.x,+m![2]!-car.position.z)<12}))offAt.push#; s#fixedHits.length<5#fixedHits.length<40#" tests/unit/decisionDrive.ts > $T-drive.ts
cat > $T.test.ts <<X
// @ts-nocheck
import {it} from 'vitest';import fs from 'fs';import {DECISION_ROUTES} from '../../src/decision/routes';import {withPassedTraffic} from '../../src/decision/passing';import {decisionPath} from '../../src/decision/plan';import {EVERYDAY,drive,loadScene} from './$(basename $T)-drive';
for(const id of process.env.IDS.split(','))it.concurrent(id,async()=>{const a=DECISION_ROUTES.find(q=>q.id===id),{place,keepClear}=await loadScene(a),route=withPassedTraffic(a,()=>1,decisionPath(place,a,keepClear)),s=process.env.SEED,r=s?await drive({},null,EVERYDAY,+s,route):await drive({},null,0,undefined,route);
fs.appendFileSync(process.env.O,['## '+id+(s?' pattern '+s:''),'finished '+!!r.result+' passed '+r.result?.passed+' pauses '+r.pauses.length+' of '+route.challenges.flatMap(c=>c.stages).length+' end '+r.car.position.x.toFixed(0)+','+r.car.position.z.toFixed(0),'nearest road user '+r.closest.toFixed(2)+' '+r.closestWho,'off '+r.offRoad,...r.offAt.map(x=>'  '+x),'hit '+r.fixedHits.length,...r.fixedHits.map(x=>'  '+x),'red '+r.redRun,...(s?['traffic '+r.closestTraffic.toFixed(2)+' '+r.closestTrafficWho,'stand '+r.longestStand.toFixed(0)+' '+r.standAt,'in the picture '+r.pauses.flatMap(p=>p.quiet).join(' ')+' met '+r.metWho.join(' ')]:[])].join('\n')+'\n')},5400000);
X
npx vitest run $T.test.ts 2>&1 | grep -E 'Error' ; cat "$O"
