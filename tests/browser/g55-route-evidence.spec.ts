import {expect,test} from '@playwright/test';
import fs from 'node:fs';

const evidence=JSON.parse(fs.readFileSync('src/decision/routeEvidence.json','utf8')) as unknown;

// A Scenarios route shows where its evidence comes from: on the start sheet, and on the paused card of a challenge at
// a junction named in test reports. A route without an evidence file shows nothing.
const shots=process.env.EVIDENCE_SHOT;
test.use({deviceScaleFactor:2});
test('the start sheet and the paused card show the route evidence',async({page})=>{
  test.setTimeout(400_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await page.evaluate(`window.__drivingPractice.openDecision('stafford-1')`);
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  const e=(evidence as Record<string,{share:number;known:number|null;sourceKinds:string[];challenges:Record<string,{sources:number}>}>)['stafford-1']!;
  const line=page.locator('#route-evidence-line');
  await expect(line).toBeVisible();
  await expect(line).toHaveText(`${Math.round(e.share*100)}% on reported test roads · ${e.known} of 8 at junctions named in test reports`);
  await expect(page.locator('#route-evidence-chips .chip')).toHaveText(e.sourceKinds);
  if(shots)await page.screenshot({path:shots});
  await page.click('#start-practice');
  await page.waitForFunction(()=>(window as any).__drivingPractice.decision()?.state==='paused',undefined,{timeout:300_000,polling:250});
  // (The first challenge, leaving the centre, is at a junction the route lists name.)
  const n=e.challenges['leave-test-centre']!.sources;
  await expect(page.locator('#decision-evidence')).toHaveText(`Named in ${n} test report${n===1?'':'s'}`);
  expect(errors).toEqual([]);
});
