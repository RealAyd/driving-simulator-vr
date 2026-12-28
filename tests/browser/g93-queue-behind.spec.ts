import {expect,test,type Page} from '@playwright/test';

/** Whether each of the three queued behind the learner's car is still on the road once the second has been asked to make way. */
async function behindAfterAsking(page:Page):Promise<boolean[]>{
  await page.waitForFunction(()=>{const d=(window as any).__drivingPractice;return d.decision()?.state==='drive'&&!d.decision().frozen&&d.vehicle().speed>5});
  await page.evaluate(()=>{
    const d=(window as any).__drivingPractice,w=window as any,t=d.stillScene().traffic,v=d.vehicle(),h=v.heading,f={x:Math.sin(h),z:-Math.cos(h)},at={x:v.position.x,z:v.position.z};
    const cars=t.cars.filter((c:any)=>c.kind==='car').slice(0,4),[across,first,second,third]=cars.map((c:any)=>c.id);
    w.asked=null;
    // Everyday traffic held by hand: one across the way, waiting for the second car of the queue behind the learner's. Who is asked, whether
    // the learner sees them and what becomes of them is the app's own doing.
    for(const c of t.cars)c.visible=cars.includes(c);
    t.fixedUpdate=()=>cars.forEach((c:any,i:number)=>{
      const from=i?d.vehicle().position:at,on=i?-7*i:14;
      c.pose={position:{x:from.x+f.x*on,y:0,z:from.z+f.z*on},heading:i?h:h+Math.PI/2};c.speed=0;
    });
    t.reasons=()=>[[across,`waiting for ${second}`],[first,'learner'],[second,`behind ${first}`],[third,`behind ${second}`]].map(([id,why])=>({id,why,waited:9}));
    t.retire=(...a:unknown[])=>{Object.getPrototypeOf(t).retire.apply(t,a);queueMicrotask(()=>w.asked??=cars.slice(1).map((c:any)=>c.visible))};
  });
  await page.waitForFunction(()=>!!(window as any).asked);
  return page.evaluate(()=>{
    // (On again.)
    const w=window as any,t=w.__drivingPractice.stillScene().traffic;
    for(const c of t.cars)c.visible=false;
    delete t.fixedUpdate;delete t.reasons;delete t.retire;
    return w.asked;
  });
}

// Gosforth 1 stood 47 s for the second car queued behind the learner. It goes early, but never where the learner sees it go: from the
// seat the inside mirror shows the whole queue, one over the roof of another.
test('G93: a car in the queue behind the learner goes early only where nothing of it is seen',async({page})=>{
  test.setTimeout(900_000);page.setDefaultTimeout(200_000);
  await page.setViewportSize({width:844,height:390});
  await page.addInitScript(()=>{try{localStorage.setItem('dp-decision-view','behind');for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./?passed=0');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.evaluate(()=>(window as any).__drivingPractice.openDecision('gosforth-1'));
  await page.click('#start-practice');
  await page.waitForFunction(()=>(window as any).__drivingPractice.session()==='running');
  await page.evaluate(()=>(window as any).__drivingPractice.pace(4));
  // The first question, all its parts, by the model answer: a clear road after it.
  await expect(async()=>{
    const s=await page.evaluate(()=>{const p=(window as any).__drivingPractice,d=p.decision();return {step:d.step?.target,commit:d.commit?.right,done:!d.frozen&&d.records.length>0&&p.vehicle().speed>5}});
    if(s.commit){if(s.commit.lane)await page.click(`#decision-lanes [data-lane="${s.commit.lane}"]`);await page.click(`#decision-commit [data-signal="${s.commit.signal}"]`);await page.click('#decision-commit-go')}
    else if(s.step)await page.click(`#decision-buttons [data-action="${s.step}"]`);
    else await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/^continue/i.test(b.textContent!.trim())&&b.offsetParent)?.click());
    expect(s.done).toBe(true);
  }).toPass({timeout:300_000,intervals:[300]});

  expect(await behindAfterAsking(page),'seen from behind the car').toEqual([true,false,false]);
  await page.evaluate(()=>(window as any).__drivingPractice.behindView(true,180));
  expect(await behindAfterAsking(page),'that camera turned to look back').toEqual([true,true,true]);
  await page.evaluate(()=>(window as any).__drivingPractice.behindView(false));
  expect(await behindAfterAsking(page),'from the seat').toEqual([true,true,true]);
});
