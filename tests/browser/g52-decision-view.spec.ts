import {expect,test,type Page} from '@playwright/test';

// Scenarios drive seen from behind the car; the camera button switches to the driver's seat while driving (hidden
// while a decision is shown), and the choice is kept after a decision and on the next visit.
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

async function practise(page:Page){
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await read(page,"openDecision('brentwood-1')");
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  // (Wilson's Corner: the lane and signal are asked first.)
  await read(page,"decisionPractise('wilsons-corner')");
}

test('G52: Scenarios drive from behind the car; the driver\'s seat is the learner\'s choice, kept',async({page})=>{
  test.setTimeout(600_000);
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  await practise(page);
  await expect.poll(async()=>(await read(page,'decision()'))?.state,{timeout:30_000}).toBe('drive');
  expect((await read(page,'behind()')).on).toBe(true);
  await expect(page.locator('#hud-behind')).toBeVisible();
  await page.click('#hud-behind');
  expect((await read(page,'behind()')).on).toBe(false);
  // At a decision: its own picture, and no camera button over the panel.
  await expect.poll(async()=>(await read(page,'decision()'))?.state,{timeout:120_000}).toBe('paused');
  await expect(page.locator('#hud-behind')).toBeHidden();
  // Back to the driver's seat chosen while driving: kept after the decision.
  const answer=async()=>{
    // (Each step's model action, to the end; the lane and signal, once the mirrors are chosen, as they are asked.)
    for(let n=0;n<14;n++){
      // (Practice shows each choice ticked for a moment before the next step, or the lane and signal, comes up.)
      await page.waitForTimeout(600);
      const d=await read(page,'decision()');
      if(d?.commit){if(d.commit.right.lane)await page.click(`#decision-lanes [data-lane="${d.commit.right.lane}"]`);await page.click(`#decision-commit [data-signal="${d.commit.right.signal}"]`);await page.click('#decision-commit-go');continue}
      const step=d?.step;
      if(!step)break;
      await page.click(`#decision-buttons [data-action="${step.target}"]`);
    }
    // (Still standing, but the signal chosen goes on flashing.)
    for(const lit of [true,false])await page.waitForFunction(on=>document.getElementById('hud-ind-right')!.classList.contains('lit')===on,lit,{timeout:30_000});
    await page.click('#decision-continue');
  };
  await answer();
  await expect.poll(async()=>(await read(page,'decision()'))?.state,{timeout:30_000}).toBe('drive');
  expect((await read(page,'behind()')).on).toBe(false);
  await page.click('#hud-behind');
  expect((await read(page,'behind()')).on).toBe(true);
  // The driver's seat chosen again, then a new visit: it drives from the driver's seat.
  await page.click('#hud-behind');
  await practise(page);
  await expect.poll(async()=>(await read(page,'decision()'))?.state,{timeout:30_000}).toBe('drive');
  expect((await read(page,'behind()')).on).toBe(false);
});
