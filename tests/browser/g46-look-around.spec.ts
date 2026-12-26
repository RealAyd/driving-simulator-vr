import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// 360° observation (src/cockpit/lookAround.ts): one press turns the head through the checks for moving off (interior
// mirror, left mirror and blind spot, right blind spot, right mirror last), each counted as that observation, and holds on the cyclist coming up
// behind, saying where they are. Nothing is locked: the car can be driven without it.
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
test.setTimeout(600_000);

const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

test('G46: 360° observation sweeps the moving-off checks and holds on the cyclist behind',async({page})=>{
  await page.addInitScript(()=>{try{for(const k of ['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-drive'])localStorage.setItem(k,'1')}catch{}});
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await pick(page,'moving-off');
  await read(page,"forceVariant('cyclist-then-late-car')");
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  const look=page.locator('#look-around');
  await expect(look).toBeVisible();
  // Once the cyclist is on its way, still well behind.
  await expect.poll(async()=>(await read(page,'passersDetail()')).find((p:any)=>p.id==='cyclist')?.started,{timeout:120_000}).toBe(true);
  // (In the mirrors' reach: within 40 m of the learner's car, parked at z 0.)
  await expect.poll(async()=>(await read(page,'passersDetail()')).find((p:any)=>p.id==='cyclist').pose.position.z,{timeout:240_000,intervals:[200]}).toBeLessThan(40);
  const said:string[]=[];
  await page.exposeFunction('sawLabel',(t:string)=>{if(!said.includes(t))said.push(t)});
  await page.evaluate(()=>{const l=document.getElementById('hud-view-label')!;new MutationObserver(()=>(window as any).sawLabel(l.textContent??'')).observe(l,{childList:true,characterData:true,subtree:true})});
  await look.dispatchEvent('pointerdown');
  await expect(look).toHaveAttribute('aria-pressed','true');
  // Standing, all round: interior mirror, left mirror and blind spot, then the right blind spot, the right mirror last.
  // The sweep ends by itself, looking ahead again.
  await expect(look).toHaveAttribute('aria-pressed','false',{timeout:120_000});
  await expect(page.locator('#hud-view-label')).toHaveText('View: Forward');
  const events=await read(page,'events()') as Array<{type:string;payload:any}>;
  const sweep=events.find(e=>e.type==='view.sweep')!;
  expect(sweep.payload.views).toEqual(['interior','left-door','left-shoulder','right-shoulder','right-door']);
  // Each view counted as that observation.
  const dwelt=events.filter(e=>e.type==='observation.dwell').map(e=>e.payload.target);
  for(const v of sweep.payload.views)expect(dwelt).toContain(v);
  // The cyclist was behind: the head held on them and said where.
  expect(sweep.payload.seen).toContain('cyclist');
  expect(said.some(t=>/^A cyclist (behind you|in your right (mirror|blind spot))$/.test(t))).toBe(true);
  console.log(`G46 labels: ${said.join(' | ')}`);
  // Not a gate: a view picked by hand during a sweep takes over.
  await look.dispatchEvent('pointerdown');
  await page.locator('[data-view="left-door"]').dispatchEvent('pointerdown');
  await expect(look).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('#hud-view-label')).toHaveText('View: Left mirror');
});
