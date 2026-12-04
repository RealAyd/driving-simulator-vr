import {expect,test,type Page} from '@playwright/test';
import {installBayDriver} from './bayDriver';

// The bay parks: each opened from Learn › Manoeuvres starts at once in the car park, the bay to use green, the raised
// view behind the car, the live reading green once the car is within the lines; driven with assisted steering (the
// learner on the pedals, the gear and the looks round), it finishes in the bay with no faults, and the report says so.
test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;

for(const drill of [
  {title:'Forward bay park',kind:'forward-bay',ask:'Drive forwards into the green bay.'},
  {title:'Reverse bay park',kind:'reverse-bay',ask:'Stop by the green pin, then reverse into the bay.'}
]){
  test(`G53: ${drill.title} from Learn › Manoeuvres: asked at once, driven with assisted steering into the bay, no faults`,async({page},testInfo)=>{
    test.setTimeout(480_000);
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('./?time=day&weather=dry');
    await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
    await page.click('[data-tab=learn]');
    await page.locator('#chapter-list .learn-row',{hasText:'Manoeuvres'}).click();
    await page.click(`#chapter-items .learn-row:has(b:text-is("${drill.title}"))`);
    await expect(page.locator('#exercise-briefing')).toContainText(drill.title);
    await page.click('#start-practice');
    await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
    expect(await read(page,'location()')).toBe('practice-car-park');
    // Asked straight away, on screen: the practice bay, from behind the car.
    await expect(page.locator('#hud-task')).toHaveText(drill.ask,{timeout:20_000});
    expect(await read(page,'examiner()')).toMatchObject({manoeuvre:{kind:drill.kind,bay:'aisle-a-e19'}});
    await expect(page.locator('body')).toHaveClass(/\bbehind\b/);
    await page.evaluate(installBayDriver);
    // The reading shows once in the bay, green within the lines.
    await expect(page.locator('#hud-bay.good')).toBeVisible({timeout:300_000});
    await expect(page.locator('#hud-bay')).toHaveText(/^Left \d+ cm · Right \d+ cm · \d+°$/);
    await page.screenshot({path:testInfo.outputPath(`g53-${drill.kind}-parking.png`)});
    await expect.poll(()=>page.evaluate(()=>(window as any).__bayDriver.state().phase),{timeout:240_000}).toBe('done');
    await expect(page.locator('#screen-results')).toBeVisible({timeout:60_000});
    const result=await read(page,'result()');
    expect(result.findings.map((f:{explanation:string})=>f.explanation)).toEqual([]);
    expect(result.notes.join(' ')).toMatch(new RegExp(`${drill.title}: done well\\. In the bay: \\d+ cm from the left line, \\d+ cm from the right, \\d+° off straight; 0 corrections`));
    await page.screenshot({path:testInfo.outputPath(`g53-${drill.kind}-report.png`)});
    expect(errors).toEqual([]);
  });
}
