import {expect,test,type Page} from '@playwright/test';

// Watch: on a bay park's briefing, Watch first has the sim park the car itself (looks round, slow, steering at the
// reference points, each marked as it comes up, the reversing camera on in reverse), then hands over to the learner
// from the start; "Your turn" hands over at once.
const SHOTS=process.env.BAYWATCH_SHOTS;
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true,...(SHOTS?{deviceScaleFactor:2}:{})});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

async function openDrill(page:Page,title:string){
  await page.goto('./?time=day&weather=dry');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=learn]');
  await page.locator('#chapter-list .learn-row',{hasText:'Manoeuvres'}).click();
  await page.click(`#chapter-items .learn-row:has(b:text-is("${title}"))`);
  await expect(page.locator('#exercise-briefing')).toContainText(title);
}
/** Each reference point shown while watching, in order, and whether the reversing camera came on (recorded in the
 * page each frame). */
const record=()=>{
  const w=window as unknown as {__drivingPractice:{bayRef():{id:string}|null;rearCamera():boolean;watch():{on:boolean}};__seen?:{refs:string[];rear:boolean}};
  const seen={refs:[] as string[],rear:false};w.__seen=seen;
  const frame=()=>{
    const d=w.__drivingPractice,r=d.watch().on?d.bayRef():null;
    if(r&&seen.refs.at(-1)!==r.id)seen.refs.push(r.id);if(d.rearCamera())seen.rear=true;requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

test('G54: Watch the reverse bay park: the sim parks with each reference point in turn, then it is the learner\'s turn',async({page})=>{
  test.setTimeout(480_000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await openDrill(page,'Reverse bay park');
  // Only a bay park offers it.
  await expect(page.locator('#start-watch')).toBeVisible();
  await page.click('#start-watch');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  await page.evaluate(record);
  expect(await read(page,'watch()')).toMatchObject({on:true});
  await expect(page.locator('body')).toHaveClass(/\bwatching\b/);
  await expect(page.locator('#watch-skip')).toBeVisible();
  await expect(page.locator('#touch-controls')).toBeHidden();
  // The first reference point: where to stop, marked on the line and the mirror, its cue on screen.
  await expect(page.locator('#hud-ref')).toHaveText('Stop as your mirror meets the line',{timeout:60_000});
  expect(await read(page,'bayRef()')).toMatchObject({id:'stop-line',carPoint:'right-mirror',marks:1});
  await expect.poll(()=>read(page,'vehicle().speed'),{timeout:120_000}).toBeGreaterThan(.5);
  if(SHOTS)await page.screenshot({path:`${SHOTS}/watch-reverse-stop-line.png`});
  // (Nearer the line, 10 to 20 m off.)
  if(SHOTS){await page.waitForTimeout(5000);await page.screenshot({path:`${SHOTS}/watch-reverse-approach.png`})}
  // Reversing in: full lock, the reversing camera on.
  await expect(page.locator('#hud-ref')).toHaveText(/^Full lock (left|right)$/,{timeout:240_000});
  await expect.poll(()=>read(page,'rearCamera()'),{timeout:120_000}).toBe(true);
  await expect.poll(()=>read(page,'vehicle().speed'),{timeout:120_000}).toBeLessThan(-.3);
  if(SHOTS)await page.screenshot({path:`${SHOTS}/watch-reverse-full-lock.png`});
  await expect(page.locator('#hud-ref')).toHaveText('Lines parallel: straighten',{timeout:240_000});
  if(SHOTS)await page.screenshot({path:`${SHOTS}/watch-reverse-parallel.png`});
  // Parked: the learner's turn, from the start, asked again.
  await expect.poll(()=>read(page,'watch().on'),{timeout:240_000}).toBe(false);
  const seen=await page.evaluate(()=>(window as any).__seen);
  expect(seen.refs).toEqual(['stop-line','full-lock','parallel','stop']);
  expect(seen.rear).toBe(true);
  await expect(page.locator('#hud-turn')).toBeVisible();
  if(SHOTS)await page.screenshot({path:`${SHOTS}/watch-your-turn.png`});
  await expect(page.locator('body')).not.toHaveClass(/\bwatching\b/);
  await expect(page.locator('#touch-controls')).toBeVisible();
  await expect(page.locator('#hud-task')).toHaveText('Stop by the green pin, then reverse into the bay.',{timeout:20_000});
  expect(await read(page,'examiner()')).toMatchObject({manoeuvre:{kind:'reverse-bay',phase:'approach'}});
  expect(await read(page,'gear()')).toBe('drive');
  expect(Math.abs(await read(page,'vehicle().speed'))).toBeLessThan(.05);
  expect(await read(page,'session()')).toBe('running');
  expect(errors).toEqual([]);
});

test('G54: Watch the forward bay park: the turn-in line marked; Your turn hands over at once',async({page})=>{
  test.setTimeout(300_000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await openDrill(page,'Forward bay park');
  await page.click('#start-watch');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
  await page.evaluate(record);
  // At double speed: the simulation runs at twice real time (the choice shown on the button).
  expect(await read(page,'watch().rate')).toBe(1);
  await page.click('#watch-speed');
  await expect(page.locator('#watch-speed')).toHaveAttribute('aria-pressed','true');
  expect(await read(page,'watch().rate')).toBe(2);
  await expect(page.locator('#hud-ref')).toHaveText('Steer in as your mirror meets the line',{timeout:60_000});
  expect(await read(page,'bayRef()')).toMatchObject({id:'turn-line',marks:1});
  // (Nearing the turn: the line just ahead of the mirror.)
  await expect.poll(()=>read(page,'examiner().manoeuvre.fit.inside'),{timeout:120_000}).toBeGreaterThan(-5.5);
  if(SHOTS)await page.screenshot({path:`${SHOTS}/watch-forward-turn-line.png`});
  // Turned in: full lock, then the lines parallel.
  await expect.poll(()=>page.evaluate(()=>(window as any).__seen.refs.join(' ')),{timeout:180_000}).toMatch(/^turn-line full-lock parallel/);
  await page.click('#watch-skip');
  expect(await read(page,'watch().on')).toBe(false);
  // (The learner's own turn runs in real time.)
  expect(await read(page,'watch().rate')).toBe(1);
  await expect(page.locator('#hud-turn')).toBeVisible();
  await expect(page.locator('#watch-skip')).toBeHidden();
  await expect(page.locator('#hud-task')).toHaveText('Drive forwards into the green bay.',{timeout:20_000});
  // The learner's own attempt: the car waits for the pedals.
  await page.waitForTimeout(1500);
  expect(Math.abs(await read(page,'vehicle().speed'))).toBeLessThan(.05);
  expect(errors).toEqual([]);
});
