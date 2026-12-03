import {expect,test} from '@playwright/test';

// The decision mock test (src/decision): the car drives itself; at each decision the scene stops, the learner picks
// observations and actions in order, confirms, and Continue plays on. Brentwood route 1's eight challenges, with the
// silver car pulled out in front of (the examiner holds the car), then practising a challenge from the results.
// The same again pressing Skip ahead whenever it is offered: every challenge still comes, in the same order.
for(const skip of [false,true])test(`G40: a decision test${skip?', skipping ahead between challenges':''}: pause, choose in order, confirm, the examiner holds an unsafe go, results and practice`,async({page})=>{
  test.setTimeout(1_800_000);
  if(skip)await page.addInitScript(()=>{(window as any).skips=0;setInterval(()=>{const b=document.getElementById('skip-ahead');if(b&&!b.hidden){(window as any).skips++;b.click()}},700)});
  await page.setViewportSize({width:844,height:390});
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  // (Their own card and screen: not among the mock tests.)
  await page.click('[data-drive-mode=test]');
  await expect(page.locator('#decision-tests')).toBeHidden();
  await page.click('#place-back');
  await page.click('[data-scenarios]');
  await expect(page.locator('#place-title')).toHaveText('Scenarios');
  await expect(page.locator('#place-drive')).toBeHidden();
  await page.click('[data-decision-route="brentwood-1"]');
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  await page.click('#start-practice');
  const answers:Record<string,string[]>={
    'leave-test-centre/footway':['look-left','give-way'],
    'leave-test-centre/line':['look-right','signal-left','go'],
    'leave-test-centre/clear':['look-right','look-left','go'],
    'station-crossing/approach':['mirror-interior','slow-down','give-way'],
    'station-crossing/clear':['look-right','look-left','go'],
    'high-street-lights/approach':['signal-right','mirror-interior','mirror-right','position-right','give-way'],
    'high-street-lights/clear':['look-left','go'],
    'wilsons-corner/approach':['mirror-interior','mirror-right','signal-right','look-right','give-way'],
    'wilsons-corner/clear':['look-right','go'],
    'queens-road-meeting/approach':['mirror-interior','give-way'],
    'queens-road-meeting/held':['mirror-right','go'],
    'rose-valley-pull-up/approach':['mirror-interior','mirror-left','stop-past-junction','signal-left'],
    'rose-valley-pull-up/stopped':['handbrake','neutral','signal-off'],
    'rose-valley-move-off/check':['mirror-right','blind-spot-right','give-way'],
    'rose-valley-move-off/clear':['mirror-right','blind-spot-right','go'],
    'king-edward-emerge/approach':['mirror-interior','mirror-left','signal-left','look-right','give-way'],
    'king-edward-emerge/clear':['look-right','look-left','go']
  };


  const seen:string[]=[],commits:string[]=[];
  for(;;){
    const at=await page.waitForFunction(()=>{const d=(window as any).__drivingPractice.decision(),s=(window as any).__drivingPractice.session();
      return d?.state==='paused'?`${d.at.challenge}/${d.at.stage}`:s==='finished'?'finished':null},undefined,{timeout:300_000,polling:250}).then(h=>h.jsonValue());
    if(at==='finished')break;
    seen.push(at as string);
    await expect(page.locator('#decision-panel')).toBeVisible();
    await expect(page.locator('#decision-step')).toHaveText(/^Scenario \d of 8$/);
    // The scene is still while deciding.
    const t=await page.evaluate(()=>(window as any).__drivingPractice.simTime());
    await page.waitForTimeout(600);
    expect(await page.evaluate(()=>(window as any).__drivingPractice.simTime())).toBe(t);
    // Before a junction's first decision: the lane and the signal, then the stage's buttons.
    const commit=await page.evaluate(()=>(window as any).__drivingPractice.decision().commit);
    if(commit){
      commits.push(`${at}:${commit.direction}`);
      await expect(page.locator('#decision-buttons')).toBeHidden();
      await expect(page.locator('#decision-commit-go')).toBeDisabled();
      if(commit.right.lane)await page.click(`#decision-lanes [data-lane="${commit.right.lane}"]`);
      await page.click(`#decision-commit [data-signal="${commit.right.signal}"]`);
      await page.click('#decision-commit-go');
    }
    for(const a of answers[at as string]!)await page.click(`#decision-buttons [data-action="${a}"]`);
    // Done asks first; No goes back to the buttons, still paused.
    await page.click('#decision-done');
    await page.click('#decision-no');
    await expect(page.locator('#decision-buttons')).toBeVisible();
    await page.click('#decision-done');
    await page.click('#decision-yes');
    if(at==='leave-test-centre/line')await expect(page.locator('#decision-note')).toHaveText(/examiner took control/);
    else await expect(page.locator('#decision-note')).toHaveText('Recorded.');
    await page.click('#decision-continue');
  }
  // Pulling out in front of the silver car was held, and the decision came again once it had passed.
  expect(seen).toEqual(Object.keys(answers));
  // Asked at the junctions (each once, before its first decision), never moving off or pulling up.
  console.log(`G40 commits: ${commits.join(', ')}`);
  expect(commits.length).toBeGreaterThan(2);
  expect(commits.some(c=>/rose-valley/.test(c))).toBe(false);
  if(skip)expect(await page.evaluate(()=>(window as any).skips)).toBeGreaterThan(2);
  else await expect(page.locator('#skip-ahead')).toBeHidden();
  console.log(`G40 ${skip?'with skips':'no skips'}: ${Math.round(await page.evaluate(()=>(window as any).__drivingPractice.simTime()))} s driven, skips ${await page.evaluate(()=>(window as any).skips??0)}`);
  await expect(page.locator('#screen-results')).toBeVisible({timeout:60_000});
  await expect(page.locator('#results-title')).toHaveText('Scenarios: FAIL');
  await expect(page.locator('#results-summary')).toHaveText('1 minor · 0 serious · 1 dangerous');
  // The signal before the mirrors stays marked although the mirrors came after.
  await expect(page.locator('.decision-faults')).toContainText(['Pulled out in front of the silver car','Signalled before the mirrors']);
  // Practise leaving the test centre again: the marking shows after the decision.
  await page.click('.decision-practise >> nth=0');
  await page.waitForFunction(()=>(window as any).__drivingPractice.decision()?.state==='paused',undefined,{timeout:300_000,polling:250});
  for(const a of ['look-left','give-way'])await page.click(`#decision-buttons [data-action="${a}"]`);
  await page.click('#decision-done');await page.click('#decision-yes');
  await expect(page.locator('#decision-note')).toHaveText('Well judged.');
});
