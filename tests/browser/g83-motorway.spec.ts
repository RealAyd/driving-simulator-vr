import {expect,test,type Page} from '@playwright/test';

// The Motorways chapter of Guided Practice, on a phone: its three lessons, and each driven in the app as a learner does it,
// with assisted steering: the pedals held, a look round, the signal, and one press of Steer to go over a lane.
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const until=(page:Page,test:string,timeout=180_000)=>page.waitForFunction(`(()=>{const m=window.__drivingPractice.motorway(),v=window.__drivingPractice.vehicle(),d=window.__drivingPractice;return !!m&&(${test})||d.session()!=='running'})()`,undefined,{timeout,polling:60});
const open=async(page:Page,k:number)=>{
  await page.goto('./?routeSeed=3');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=learn]');
  await page.locator('#chapter-list .learn-row',{hasText:'Motorways'}).click();
  await expect(page.locator('#chapter-items .learn-row')).toHaveText([/Joining a motorway/,/Driving on a motorway/,/Leaving a motorway/]);
  await page.locator('#chapter-items .learn-row').nth(k).click();
  await expect(page.locator('#exercise-title')).toHaveText(['Joining a motorway','Driving on a motorway','Leaving a motorway'][k]!,{timeout:90_000});
  await expect(page.locator('#start-practice')).toBeEnabled();
};
const start=async(page:Page)=>{await page.click('#start-practice');await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running')};
/** The pedals as the learner would: up to 66, and back behind whoever is in front. */
const pedals=(page:Page)=>{
  let on=true,held:string|null=null;
  const hold=async(k:string|null)=>{if(k===held)return;if(held)await page.keyboard.up(held);held=k;if(k)await page.keyboard.down(k)};
  const going=(async()=>{while(on){
    const want=await page.evaluate(`(()=>{const d=window.__drivingPractice;if(d.session()!=='running')return null;const v=d.vehicle(),fx=Math.sin(v.heading),fz=-Math.cos(v.heading);let w=29.5;
      for(const c of d.traffic()){if(!c.visible)continue;const x=c.pose.position.x-v.position.x,z=c.pose.position.z-v.position.z,a=x*fx+z*fz;if(a>0&&a<160&&Math.abs(x*fz-z*fx)<1.9)w=Math.min(w,c.speed+(a-12-v.speed*2)*.12)}
      return v.speed>w+2?'KeyS':v.speed<w?'KeyW':null})()`).catch(()=>null) as string|null;
    if(on)await hold(want).catch(()=>{});
    await page.waitForTimeout(120).catch(()=>{});
  }})();
  return {stop:async()=>{on=false;await going;await hold(null)}};
};
/** The look round, the signal, a look again as it is given; then over when `clear`. */
const over=async(page:Page,side:'left'|'right',when:string)=>{
  await page.click('#look-around');await page.waitForTimeout(5000);
  await page.click(`#hud-ind-${side}`);await page.waitForTimeout(1500);
  if(side==='right'){await until(page,when);await page.click('[data-view=right-shoulder]');await page.waitForTimeout(600);await page.click('[data-view=forward]')}
  await until(page,when);
  const b=page.locator(`#steer-buttons [data-hold=${side}]`);await expect(b).toBeVisible();
  await b.dispatchEvent('pointerdown',{pointerId:7,isPrimary:true});await page.waitForTimeout(400);await b.dispatchEvent('pointerup',{pointerId:7,isPrimary:true});
};

test('G83: joining a motorway: down the slip road, over in a gap, and the report',async({page},testInfo)=>{
  test.setTimeout(300_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await open(page,0);
  await expect(page.locator('#exercise-title')).toHaveText('Joining a motorway');
  await expect(page.locator('#exercise-briefing > ol > li').first()).toHaveText('Build up speed on the slip road');
  await start(page);
  await expect(page.locator('#hud-task')).toContainText('accelerate down the slip road');
  await expect(page.locator('#hud-routine li')).toHaveText(['Build up speed','Interior mirror','Right mirror','Signal right','Right shoulder']);
  await expect(page.locator('#hud-place')).toContainText('M5');
  const feet=pedals(page);
  await until(page,'m.s>m.join.nose-230');
  await page.screenshot({path:testInfo.outputPath('g83-slip.png')});
  await over(page,'right','m.s>m.join.nose+10&&m.clear');
  await until(page,'m.joined');
  expect((await read(page,'motorway()')).joined).toBe(true);
  expect((await read(page,'vehicle()')).speed*2.237).toBeGreaterThan(50);
  await page.waitForTimeout(2500);await page.click('#hud-ind-right');
  await page.screenshot({path:testInfo.outputPath('g83-joined.png')});
  await expect(page.locator('#screen-results')).toBeVisible({timeout:120_000});
  await feet.stop();
  await expect(page.locator('#results-title')).toHaveText('Joining a motorway');
  const r=await read(page,'result()');
  expect(r.outcome).toBe('completed');expect(r.lesson).toMatchObject({number:15,junctions:1});
  expect(r.notes.join('\n')).toMatch(/Stayed in the left lane after joining/);expect(r.notes.join('\n')).toMatch(/Joining the motorway: mirrors, signal and a safe gap/);
  await page.screenshot({path:testInfo.outputPath('g83-report.png')});
  // Done: ticked in its chapter.
  expect(await page.evaluate(()=>localStorage.getItem('dp-lessons-done'))).toContain('motorway-joining');
  expect(errors).toEqual([]);
});

test('G83: driving on a motorway: the lane signals are up, and are not there in the other lessons',async({page},testInfo)=>{
  test.setTimeout(240_000);
  const up=()=>page.evaluate(()=>{const s=(window as any).__drivingPractice.stillScene().scene;return s.getTransformNodeByName('motorway-signals')?.isEnabled()});
  await open(page,1);await start(page);
  await expect(page.locator('#hud-task')).toContainText('driving on a motorway');
  expect(await up()).toBe(true);
  // (As much road as it has: lines, barrier, signs; and nobody on foot nor anything parked.)
  const has=await page.evaluate(()=>{const s=(window as any).__drivingPractice.stillScene();return {meshes:s.scene.meshes.filter((m:any)=>/^motorway-/.test(m.name)).length,people:s.people.size??0,parked:s.parked.length,kinds:[...new Set(s.cars.map((c:any)=>c.kind))]}});
  expect(has.meshes).toBeGreaterThan(20);expect(has.parked).toBe(0);expect(has.kinds).not.toContain('cycle');
  await page.screenshot({path:testInfo.outputPath('g83-drive.png')});
  await page.click('#hud-pause');await page.click('#end-button');
  await expect(page.locator('#screen-results')).toBeVisible({timeout:30_000});
  await open(page,0);await start(page);
  expect(await up()).toBe(false);
  // The car of these lessons goes past 70; the one of every other drive is as it was.
  const top=()=>page.evaluate(()=>(window as any).__drivingPractice.stillScene().vehicle.params.maxSpeed);
  expect(await top()).toBeGreaterThan(40);
  await page.click('#hud-pause');await page.click('#end-button');
  await expect(page.locator('#screen-results')).toBeVisible({timeout:30_000});
  // (On from the results, the page as it is: nothing of it stays on.)
  await page.click('#menu-button');await expect(page.locator('#screen-start')).toBeVisible();
  await page.evaluate(()=>{const b=document.getElementById('exercise-back');if(b?.offsetParent)b.click()});
  await page.click('[data-tab=learn]');await page.locator('#chapter-list .learn-row').first().click();await page.locator('#chapter-items .learn-row').first().click();
  await expect(page.locator('#exercise-title')).toHaveText('Moving off and stopping',{timeout:90_000});await start(page);
  expect(await top()).toBe(31.3);await expect(page.locator('#steer-buttons')).toBeHidden();
});

test('G83: over 70 with the accelerator held: said once, shown, and in the report',async({page},testInfo)=>{
  test.setTimeout(240_000);
  await open(page,2);await start(page);
  await page.keyboard.down('KeyW');
  await until(page,'v.speed*2.237>78');
  await expect(page.locator('#hud-task')).toContainText('Check your speed: the limit here is 70.',{timeout:20_000});
  await expect(page.locator('#hud-limit')).toHaveClass(/over/);
  await page.screenshot({path:testInfo.outputPath('g83-speeding.png')});
  await page.keyboard.up('KeyW');
  await page.click('#hud-pause');await page.click('#end-button');
  await expect(page.locator('#screen-results')).toBeVisible({timeout:30_000});
  expect((await read(page,'result()')).notes.join('\n')).toMatch(/Keep to the speed limit \(70 mph\): you reached (7|8|9)\d mph/);
});

test('G83: leaving a motorway: begun on the way at 60, off at the exit, and down to the line',async({page},testInfo)=>{
  test.setTimeout(360_000);
  await open(page,2);await start(page);
  expect((await read(page,'vehicle()')).speed*2.237).toBeGreaterThan(50);
  const feet=pedals(page);
  await until(page,'m.s>m.leave.taper-300*.9144-200');
  await page.screenshot({path:testInfo.outputPath('g83-marker.png')});
  await over(page,'left','m.s>m.leave.taper+30');
  await until(page,'m.left');
  expect((await read(page,'motorway()')).left).toBe(true);
  await feet.stop();
  await until(page,'m.s>m.leave.nose+10');
  await page.screenshot({path:testInfo.outputPath('g83-off.png')});
  // Down to about 20 on the slip road, and on to the line.
  for(let k=0;k<400&&await read(page,'session()')==='running';k++){
    const v=(await read(page,'vehicle()')).speed*2.237,m=await read(page,'motorway()'),want=m.s>m.leave.end-60?8:20;
    if(v>want+2){await page.keyboard.up('KeyW');await page.keyboard.down('KeyS')}else{await page.keyboard.up('KeyS');if(v<want)await page.keyboard.down('KeyW');else await page.keyboard.up('KeyW')}
    await page.waitForTimeout(150);
  }
  await page.keyboard.up('KeyS');await page.keyboard.up('KeyW');
  await expect(page.locator('#screen-results')).toBeVisible({timeout:60_000});
  const notes=(await read(page,'result()')).notes.join('\n');
  expect(notes).toMatch(/Slowed down on the slip road/);expect(notes).toMatch(/Signalled at the 300 yard marker/);
});
