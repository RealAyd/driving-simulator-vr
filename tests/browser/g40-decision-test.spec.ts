import {expect,test} from '@playwright/test';

// The decision mock test (src/decision): the car drives itself; at each decision the scene stops, the learner picks
// observations and actions one step at a time (a few choices each), and Continue plays on. Brentwood route 1's twelve challenges, with the
// brown car pulled out in front of (the examiner holds the car), then practising a challenge from the results.
// The same again pressing Skip ahead whenever it is offered: every challenge still comes, in the same order.
/**
 * Answers the steps asked: each wanted action as soon as a step offers it (the step's model action until then), then
 * the model's actions to the end. Returns what was chosen.
 */
async function answerSteps(page:import('@playwright/test').Page,wanted:readonly string[],commits:string[]=[],at=''):Promise<string[]>{
  // (A look right or left is only offered as "Look both ways".)
  const todo=wanted.map(a=>a==='look-right'||a==='look-left'?'look-both':a).filter((a,i,all)=>a!=='look-both'||all[i-1]!=='look-both'),chosen:string[]=[];
  for(let n=0;n<14;n++){
    // The lane and signal: asked once the mirrors are chosen, never before them.
    const commit=await page.evaluate(()=>(window as any).__drivingPractice.decision()?.commit);
    if(commit){
      expect(chosen.filter(a=>a.startsWith('mirror-')).length,`${at}: the mirrors before the lane and signal`).toBeGreaterThan(0);
      commits.push(`${at}:${commit.direction}`);
      await expect(page.locator('#decision-commit-go')).toBeDisabled();
      if(commit.right.lane)await page.click(`#decision-lanes [data-lane="${commit.right.lane}"]`);
      await page.click(`#decision-commit [data-signal="${commit.right.signal}"]`);
      await page.click('#decision-commit-go');
      chosen.push(`commit-${commit.right.signal}`);
      continue;
    }
    const step=await page.evaluate(()=>(window as any).__drivingPractice.decision()?.step) as {ask:string;options:string[];target:string}|null;
    if(!step)break;
    // One step at a time: a few choices, never the whole set.
    expect(step.options.length).toBeLessThanOrEqual(3);
    await expect(page.locator('#decision-buttons button')).toHaveCount(step.options.length);
    await expect(page.locator('#decision-ask')).toHaveText(step.ask);
    const pick=todo.length&&step.options.includes(todo[0]!)?todo.shift()!:step.target;
    await page.click(`#decision-buttons [data-action="${pick}"]`);
    chosen.push(pick);
  }
  return chosen;
}

for(const skip of [false,true])test(`G40: a decision test${skip?', skipping ahead between challenges':''}: pause, choose step by step, the examiner holds an unsafe go, results and practice`,async({page})=>{
  test.setTimeout(1_800_000);
  if(skip)await page.addInitScript(()=>{(window as any).skips=0;setInterval(()=>{const b=document.getElementById('skip-ahead');if(b&&!b.hidden){(window as any).skips++;b.click()}},700)});
  await page.setViewportSize({width:844,height:390});
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  // (The traffic waited for still to come at every give way: the brown car is there to be pulled out in front of.)
  await page.goto('./?passed=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  // (Their own card and screen: not among the mock tests.)
  await page.click('[data-drive-mode=test]');
  await expect(page.locator('#decision-tests')).toBeHidden();
  await page.click('#place-back');
  await page.click('[data-scenarios]');
  await expect(page.locator('#place-title')).toHaveText('Test Route Scenarios');
  await expect(page.locator('#place-drive')).toBeHidden();
  await page.click('[data-decision-route="brentwood-1"]');
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  await page.click('#start-practice');
  const answers:Record<string,string[]>={
    'leave-test-centre/footway':['mirror-interior','mirror-left','signal-left','give-way'],
    'leave-test-centre/line':['look-right','go'],
    'leave-test-centre/clear':['look-both','go'],
    'station-crossing/approach':['mirror-interior','give-way'],
    'station-crossing/clear':['mirror-interior','mirror-left','mirror-right','go'],
    'queens-road-roundabout/approach':['mirror-interior','mirror-left','signal-left','look-both','give-way'],
    'queens-road-roundabout/clear':['look-both','go'],
    'chatham-mini/approach':['mirror-interior','look-both','give-way'],
    'chatham-mini/clear':['look-both','go'],
    'high-street-lights/approach':['signal-right','mirror-interior','mirror-right','give-way'],
    'high-street-lights/clear':['look-left','go'],
    'wilsons-corner/approach':['mirror-interior','mirror-right','signal-right','look-right','give-way'],
    'wilsons-corner/clear':['look-right','go'],
    'ingrave-mini/approach':['mirror-interior','mirror-right','signal-right','look-both','give-way'],
    'ingrave-mini/clear':['look-both','go'],
    'queens-road-meeting/approach':['mirror-interior','give-way'],
    'queens-road-meeting/held':['mirror-right','go'],
    'crown-street-mini/approach':['mirror-interior','mirror-left','signal-left','look-both','give-way'],
    'crown-street-mini/clear':['look-both','go'],
    'rose-valley-pull-up/approach':['mirror-interior','mirror-left','stop-past-junction','signal-left'],
    'rose-valley-pull-up/stopped':['handbrake','neutral','signal-off'],
    'rose-valley-move-off/check':['mirror-right','blind-spot-right','give-way'],
    'rose-valley-move-off/clear':['mirror-right','blind-spot-right','go'],
    'king-edward-emerge/approach':['mirror-interior','mirror-left','signal-left','look-right','give-way'],
    'king-edward-emerge/clear':['look-both','go']
  };
  // (Every metre between the questions is driven, in the same steps, with three times as many of them to a picture: drawing
  // the whole way in software took 20 minutes, and more than 30 on a slower machine.)
  if(!skip)await page.evaluate(()=>(window as any).__drivingPractice.pace(3));


  const seen:string[]=[],commits:string[]=[];
  for(;;){
    const at=await page.waitForFunction(()=>{const d=(window as any).__drivingPractice.decision(),s=(window as any).__drivingPractice.session();
      return d?.state==='paused'?`${d.at.challenge}/${d.at.stage}`:s==='finished'?'finished':null},undefined,{timeout:300_000,polling:250}).then(h=>h.jsonValue());
    if(at==='finished')break;
    seen.push(at as string);
    await expect(page.locator('#decision-panel')).toBeVisible();
    await expect(page.locator('#decision-step')).toHaveText(/^Scenario \d+ of 12$/);
    // The scene is still while deciding.
    const t=await page.evaluate(()=>(window as any).__drivingPractice.simTime());
    await page.waitForTimeout(600);
    expect(await page.evaluate(()=>(window as any).__drivingPractice.simTime())).toBe(t);
    // Undo takes a step back, still paused.
    if(at==='leave-test-centre/footway'){
      const first=await page.evaluate(()=>(window as any).__drivingPractice.decision().step);
      await page.click(`#decision-buttons [data-action="${first.target}"]`);
      await expect(page.locator('#decision-sequence li')).toHaveCount(1);
      await page.click('#decision-undo');
      await expect(page.locator('#decision-sequence li')).toHaveCount(0);
      expect(await page.evaluate(()=>(window as any).__drivingPractice.decision().step)).toEqual(first);
    }
    // The last choice submits: no further button.
    const chosen=await answerSteps(page,answers[at as string]!,commits,at as string);
    console.log(`G40 ${at}: ${chosen.join(', ')}`);
    if(at==='leave-test-centre/line')await expect(page.locator('#decision-note')).toHaveText(/examiner took control/);
    else await expect(page.locator('#decision-note')).toHaveText('Recorded.');
    // (A mock test goes on by itself: no Continue to press.)
    await expect(page.locator('#decision-panel')).toBeHidden({timeout:10_000});
  }
  // Pulling out in front of the brown car was held, and the decision came again once it had passed.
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
  await expect(page.locator('.decision-faults')).toContainText(['Pulled out in front of the brown car','Signalled before the mirrors']);
  // Practise leaving the test centre again: the marking shows after the decision.
  await page.click('.decision-practise >> nth=0');
  await page.waitForFunction(()=>(window as any).__drivingPractice.decision()?.state==='paused',undefined,{timeout:300_000,polling:250});
  await answerSteps(page,['look-left','give-way']);
  await expect(page.locator('#decision-note')).toHaveText('Well judged.');
});
