import {expect,test,type Page} from '@playwright/test';

// A Scenarios drive shows what is coming up on the route (with the lights' colour as it is), how far through the
// drive it is, and the speed beside the limit, bottom right; none of it covers the examiner's words, the mirrors or the
// street photo, and it is put away while a decision is asked. Pause has the view, day, dusk or night, and End drive.
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const CHIP=/^(Mini roundabout|Roundabout|Traffic lights|Pedestrian crossing|Zebra crossing|Junction) (\d+0 m|now)$/;
type Box={x:number;y:number;width:number;height:number};
const overlaps=(a:Box,b:Box)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;

async function open(page:Page){
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await read(page,"openDecision('brentwood-1')");
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:300_000});
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
}

test('G56: coming up, % done and the speed by the limit on a Scenarios drive; the lights\' colour as it is',async({page})=>{
  test.setTimeout(600_000);
  await open(page);
  // Features found along the route: Brentwood route 1 has every kind.
  const a=await read(page,'ahead()');
  expect(new Set(a.features.map((f:any)=>f.kind))).toEqual(new Set(['junction','mini-roundabout','roundabout','lights','signal-crossing','zebra']));
  // Leaving the test centre: the turn out of it is coming up, the drive just begun, the speed shown beside the limit.
  await expect(page.locator('#hud-ahead')).toBeVisible();
  await expect(page.locator('#hud-ahead')).toHaveText(/^Junction (\d+0 m|now)$/);
  await expect(page.locator('#hud-progress')).toHaveText(/^\d+% done$/);
  expect(Number((await page.locator('#hud-progress').textContent())!.split('%')[0])).toBeLessThan(5);
  await expect(page.locator('#hud-speed')).toBeVisible();
  await expect(page.locator('#hud-gear')).toBeHidden();
  // Clear of the examiner's words.
  // Bottom right: the street photo (its button on the left, its panel bottom left) and the skip button left clear.
  const own=(await page.locator('#hud-left').boundingBox())!;
  expect(own.x).toBeGreaterThan(844/2+120);
  for(const id of ['hud-photo','street-photo','skip-ahead']){const b=await page.locator('#'+id).boundingBox();if(b)expect(overlaps(own,b),`covers #${id}`).toBe(false)}
  const task=await page.locator('#hud-task').boundingBox();
  if(task)expect(overlaps((await page.locator('#hud-left').boundingBox())!,task)).toBe(false);
  // From the driver's seat: clear of every mirror on screen.
  await page.click('#hud-behind');
  await page.waitForTimeout(600);
  const panel=(await page.locator('#hud-left').boundingBox())!;
  for(const m of await read(page,'mirrors()'))if(m.active&&m.right>0&&m.left<844&&m.bottom>0&&m.top<390)
    expect(overlaps(panel,{x:m.left,y:m.top,width:m.right-m.left,height:m.bottom-m.top}),`covers the ${m.id} mirror`).toBe(false);
  await page.click('#hud-behind');

  // A crossing with lights coming up (practising the station crossing): its dot shows the light as it is now.
  await read(page,"decisionPractise('station-crossing')");
  await expect.poll(async()=>(await read(page,'ahead()'))?.next?.kind,{timeout:30_000}).toBe('signal-crossing');
  await expect(page.locator('#hud-ahead')).toHaveText(CHIP);
  await expect(page.locator('#hud-ahead-what')).toHaveText('Pedestrian crossing');
  // On the road: the speed beside the limit sign, on one line.
  await expect(page.locator('#hud-limit')).toBeVisible({timeout:30_000});
  const limit=(await page.locator('#hud-limit').boundingBox())!,speed=(await page.locator('#hud-speed').boundingBox())!;
  expect(Math.abs((limit.y+limit.height/2)-(speed.y+speed.height/2))).toBeLessThan(12);
  expect(speed.x-(limit.x+limit.width)).toBeLessThan(30);
  await expect(page.locator('#hud-ahead-light')).toBeVisible();
  await expect.poll(async()=>{
    const next=(await read(page,'ahead()')).next,state=(await read(page,'signals()')).find((s:any)=>s.id===next.stop)?.state;
    const cls=await page.locator('#hud-ahead-light').getAttribute('class');
    return cls===`sig-dot ${state}`;
  },{timeout:10_000}).toBe(true);
  // The distance counts down as the car goes on.
  const far=async()=>{const t=(await page.locator('#hud-ahead-far').textContent())!;return t==='now'?0:parseInt(t)};
  const before=await far();
  await expect.poll(far,{timeout:60_000}).toBeLessThan(before);
  // A decision asked: the panel's buttons are left clear.
  await expect.poll(async()=>(await read(page,'decision()'))?.state,{timeout:180_000}).toBe('paused');
  await expect(page.locator('#decision-buttons')).toBeVisible();
  await expect(page.locator('#hud-left')).toBeHidden();
});

test('G56: Pause on a Scenarios drive: the view, day, dusk or night, Resume and End drive',async({page})=>{
  test.setTimeout(600_000);
  await open(page);
  expect((await read(page,'behind()')).on).toBe(true);
  await page.click('#hud-pause');
  await expect(page.locator('#screen-paused')).toBeVisible();
  await expect(page.locator('#pause-drive')).toBeVisible();
  await expect(page.locator('#end-button')).toHaveText('End drive');
  await expect(page.locator('#pause-drive [data-seat=behind]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#pause-drive [data-light=day]')).toHaveAttribute('aria-pressed','true');
  // The driver's seat: the camera button's own choice, kept.
  await page.click('#pause-drive [data-seat=seat]');
  await expect(page.locator('#pause-drive [data-seat=seat]')).toHaveAttribute('aria-pressed','true');
  expect((await read(page,'behind()')).on).toBe(false);
  expect(await page.evaluate(()=>localStorage.getItem('dp-decision-view'))).toBe('seat');
  // Dusk, then night: the Settings conditions, kept.
  await page.click('#pause-drive [data-light=dusk]');
  expect(await read(page,'conditions()')).toBe('dusk');
  await page.click('#pause-drive [data-light=night]');
  expect(await read(page,'conditions()')).toBe('night');
  await expect(page.locator('#pause-drive [data-light=night]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#pause-drive [data-light=day]')).toHaveAttribute('aria-pressed','false');
  expect(await page.evaluate(()=>localStorage.getItem('dp-conditions'))).toBe('night');
  await expect(page.locator('input[name=conditions][value=night]')).toBeChecked();
  // Resume: driving again, from the driver's seat.
  await page.click('#resume-button');
  await expect.poll(()=>read(page,'session()')).toBe('running');
  expect((await read(page,'behind()')).on).toBe(false);
  await expect(page.locator('#hud-progress')).toBeVisible();
  // Day again, and End drive: the results.
  await page.click('#hud-pause');
  await page.click('#pause-drive [data-light=day]');
  expect(await read(page,'conditions()')).toBe('day');
  await page.click('#end-button');
  await expect(page.locator('#screen-results')).toBeVisible({timeout:30_000});
});
