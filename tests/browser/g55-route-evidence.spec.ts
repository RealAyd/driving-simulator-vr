import {expect,test} from '@playwright/test';
import fs from 'node:fs';

const evidence=JSON.parse(fs.readFileSync('src/decision/routeEvidence.json','utf8')) as unknown;

// A Scenarios route shows how much of it is on known test roads (the start sheet) and marks a challenge at a known test
// junction (the paused card), never where that comes from. A route without an evidence file shows nothing.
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
  const e=(evidence as Record<string,{share:number;known:number|null;challenges:string[]}>)['stafford-1']!;
  const line=page.locator('#route-evidence-line');
  await expect(line).toBeVisible();
  await expect(line).toHaveText(`${Math.round(e.share*100)}% on known test roads · ${e.known} of 8 at known test junctions`);
  await expect(page.locator('#route-evidence .chip')).toHaveCount(0);
  if(shots)await page.screenshot({path:shots});
  await page.click('#start-practice');
  await page.waitForFunction(()=>(window as any).__drivingPractice.decision()?.state==='paused',undefined,{timeout:300_000,polling:250});
  // (The first challenge, leaving the centre, is at a known test junction.)
  expect(e.challenges).toContain('leave-test-centre');
  await expect(page.locator('#decision-evidence')).toHaveText('Known test junction');
  expect(errors).toEqual([]);
});
