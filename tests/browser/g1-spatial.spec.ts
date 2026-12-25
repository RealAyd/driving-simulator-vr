import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';
import {writeFileSync,mkdirSync} from 'node:fs';

// Dressed streets render slowly in software (about 1 fps on CI runners): allow time; waits use simulation state.
test.setTimeout(300_000);

const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

test('G1: interior mirror shows the real scene behind, correctly oriented, and updates as the car moves',async({page},testInfo)=>{
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:30_000});
  await pick(page,'zebra');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  await page.waitForTimeout(800);

  const rect=(await read(page,'mirrors()'))[0];
  expect(rect.right-rect.left).toBeGreaterThan(40);  // visible on screen
  expect(rect.left).toBeGreaterThan(0);
  await page.screenshot({path:testInfo.outputPath('g1-01-mirror-at-start.png')});

  // Read the interior mirror's own image (red and blue car paint only: brick and roofs do not count).
  const colours=async()=>({red:await read(page,"mirrorPixels('interior','red')"),blue:await read(page,"mirrorPixels('interior','blue')")});
  await read(page,'freezeTime(true)');
  await page.waitForTimeout(600);
  // The following car (35 m behind, a 1.4 m tall hatchback) is in line with the red parked car and hides most of
  // it, as a real car would. Measured both ways: then the following car's drawing is hidden (a test-only switch;
  // it still drives) so the reference cars behind it can be read.
  const withFollower=await colours();
  testInfo.annotations.push({type:'interior mirror at start, following car shown',description:JSON.stringify(withFollower)});
  await read(page,"showActor('following-car',false)");
  await page.waitForTimeout(600);
  const atStart=await colours();
  expect(withFollower.red.n,'the following car hides part of the red car behind it').toBeLessThan(atStart.red.n);
  testInfo.annotations.push({type:'interior mirror at start',description:JSON.stringify(atStart)});
  // The red car is parked behind on the left kerb (almost straight behind) and the blue car behind on the
  // right kerb: in the mirror the blue car appears on the right and the red car to the left of it.
  expect(atStart.red.n).toBeGreaterThan(20);
  expect(atStart.blue.n).toBeGreaterThan(20);
  expect(atStart.blue.x).toBeGreaterThan(.6);
  expect(atStart.red.x).toBeLessThan(atStart.blue.x-.05);
  await read(page,'freezeTime(false)');

  // Drive 10 m (a simulation condition, not a wall-clock wait), then stop: the red car gets smaller (live updates).
  await page.keyboard.down('KeyW');
  await page.waitForFunction('window.__drivingPractice.vehicle().position.z< -10',null,{timeout:60_000});
  await page.keyboard.up('KeyW');
  await page.keyboard.down('Space');
  await page.waitForFunction('window.__drivingPractice.vehicle().speed===0',null,{timeout:60_000});
  await page.keyboard.up('Space');
  await read(page,'freezeTime(true)');
  await page.waitForTimeout(600);
  const later=await colours();
  testInfo.annotations.push({type:'interior mirror after driving 10 m',description:JSON.stringify(later)});
  expect(later.red.n).toBeLessThan(atStart.red.n*.85);
  await page.screenshot({path:testInfo.outputPath('g1-02-mirror-after-moving.png')});
  expect(errors).toEqual([]);
});

test('G1: road sits under the car, kerb raises it, and braking from 30 mph stops predictably',async({page})=>{
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:30_000});
  await pick(page,'zebra');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');

  const start=await read(page,'vehicle()');
  expect(start.position.y).toBeCloseTo(0,6);         // carriageway surface
  const cam=await read(page,'camera()');
  expect(cam.position[1]-start.position.y).toBeCloseTo(1.2,2); // eye height above the road, not sea level

  // Accelerate to about 30 mph, then brake fully and measure the stop. Every frame is recorded in the page, so the
  // stop is measured from the frame the brake came on (not from whenever the test happened to read the car).
  await page.keyboard.down('KeyW');
  await page.waitForFunction(()=>(window as any).__drivingPractice.vehicle().speed>=13.4,null,{timeout:90_000});
  await page.evaluate(()=>{
    const dp=(window as any).__drivingPractice,log:any[]=((window as any).__brakeLog=[]);
    const tick=(t:number)=>{const c=dp.vehicle();log.push({t,speed:c.speed,x:c.position.x,z:c.position.z,brake:dp.lastControls()?.brake??0});if(c.speed>0||log.length<3)requestAnimationFrame(tick)};
    requestAnimationFrame(tick);
  });
  // (A frame in the log before the brake: at a low frame rate the first one it held could already have the brake on.)
  await page.waitForFunction(()=>((window as any).__brakeLog as {brake:number}[]).some(f=>f.brake===0),null,{timeout:30_000});
  await page.keyboard.up('KeyW');
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>(window as any).__drivingPractice.vehicle().speed===0,null,{timeout:60_000});
  await page.keyboard.up('Space');
  const log=await page.evaluate(()=>(window as any).__brakeLog) as {t:number;speed:number;x:number;z:number;brake:number}[];
  const on=log.findIndex(f=>f.brake>0);
  expect(on).toBeGreaterThan(0);
  const before=log[on-1]!,stopped=log.at(-1)!;
  const distance=Math.hypot(stopped.x-before.x,stopped.z-before.z);
  const v=before.speed;
  const predicted=v*v/(2*7.5);
  const frame=(log[on]!.t-before.t)/1000;
  test.info().annotations.push({type:'braking',description:`from ${v.toFixed(2)} m/s stopped in ${distance.toFixed(2)} m (v²/2a = ${predicted.toFixed(2)} m; frame ${(frame*1000).toFixed(0)} ms)`});
  // Allow for one frame of input latency at the measured frame time (a 60 Hz frame at the least).
  expect(Math.abs(distance-predicted)).toBeLessThan(1+v*Math.max(frame,2/60));
  const after=await read(page,'vehicle()');
  expect(Math.abs(after.position.x+1.6)).toBeLessThan(.05); // still in its lane

  // Steer gently left onto the pavement at walking pace and stop there (garden walls stand at the back of the
  // pavement): the car rises by the kerb height. Decisions use simulation state, not wall-clock durations.
  // Find a stretch of pavement with no lamp column or wall in the way (drive on 6 m at a time until there is one).
  for(let tries=0;;tries++){
    const v=await read(page,'vehicle()');
    if(await read(page,`staticObstacleAt(-3.4,${v.position.z-7},0,1.5,7)`)===null)break;
    expect(tries).toBeLessThan(15);
    await page.keyboard.down('KeyW');
    await page.waitForFunction(`window.__drivingPractice.vehicle().position.z<${v.position.z-6}`,null,{timeout:60_000});
    await page.keyboard.up('KeyW');
    await page.keyboard.down('Space');
    await page.waitForFunction(()=>(window as any).__drivingPractice.vehicle().speed===0,null,{timeout:40_000});
    await page.keyboard.up('Space');
  }
  // Simulation time is stopped while the keys are decided, then runs in short steps (as G2's TestDriver): on a slow
  // machine a poll can take a second of real time, and a steering key held through it turned the car into the wall.
  const until=Date.now()+150_000;
  for(;;){
    await read(page,'freezeTime(false)');
    await page.waitForTimeout(40);
    await read(page,'freezeTime(true)');
    const v=await read(page,'vehicle()');
    if(v.position.x< -3.5){await read(page,'freezeTime(false)');break}
    if(Date.now()>until){await read(page,'freezeTime(false)');throw new Error(`did not reach the pavement: x=${v.position.x.toFixed(2)} heading=${v.heading.toFixed(2)} speed=${v.speed.toFixed(2)}`)}
    const heading=v.heading>Math.PI?v.heading-2*Math.PI:v.heading;
    await (heading>-.22?page.keyboard.down('KeyA'):page.keyboard.up('KeyA'));
    await (v.speed<1.5?page.keyboard.down('KeyW'):page.keyboard.up('KeyW'));
  }
  await page.keyboard.up('KeyA');await page.keyboard.up('KeyW');
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>(window as any).__drivingPractice.vehicle().speed===0,null,{timeout:40_000});
  await page.keyboard.up('Space');
  const kerb=await read(page,'vehicle()');
  test.info().annotations.push({type:'kerb',description:`stopped at x=${kerb.position.x.toFixed(2)} y=${kerb.position.y.toFixed(3)}`});
  // Pavement spans 3.2–5.2 m left of the centre line.
  expect(kerb.position.x).toBeLessThan(-3.2);
  expect(kerb.position.x).toBeGreaterThan(-5.2);
  expect(kerb.position.y).toBeCloseTo(.12,6);
});

// Rendering smoke test only: it proves frames keep rendering while driving the dressed street. It is not a
// performance test. Software-rendering frame times are written to test-results/g1-perf.json for the
// performance report (docs/verification/PERFORMANCE.md); phone performance needs the real-iPhone acceptance check.
test('G1: rendering smoke test: frames keep rendering while driving (software frame times recorded, not judged)',async({page},testInfo)=>{
  await page.goto('./');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:30_000});
  await pick(page,'zebra');
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  await page.waitForTimeout(1000);
  await read(page,'resetPerf()');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(6000);
  await page.keyboard.up('KeyW');
  const perf=await read(page,'perf()');
  const renderer=await read(page,'renderer()');
  const report={measuredAt:new Date().toISOString(),userAgent:await page.evaluate(()=>navigator.userAgent),renderer,quality:await read(page,'quality'),perf};
  testInfo.annotations.push({type:'software-rendering frame times (not an iPhone)',description:JSON.stringify(report)});
  mkdirSync('test-results',{recursive:true});
  writeFileSync('test-results/g1-perf.json',JSON.stringify(report,null,2));
  // Smoke check: at least a few frames rendered (CI software rendering can be about 1 fps).
  expect(perf.frames).toBeGreaterThanOrEqual(3);
});
