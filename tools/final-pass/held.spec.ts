// g71's route that does not arrive, with how long each of its steps takes. No part of the suite.
import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// What holds a drive still (a question, a tour, the loading screen), one over another; and what a drive leaves behind it.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const TOURS=['dp-tips-seen','dp-tour-home','dp-tour-place','dp-tour-scenarios','dp-tour-decision','dp-tour-scenario-view'];
const open=async(page:Page,url='./?tiles=0',tours=[...TOURS,'dp-tour-drive'])=>{
  // (A set is driven as far as its question, or to its end: over four minutes on one core without a graphics card.)
  test.setTimeout(600_000);
  await page.addInitScript(keys=>{for(const k of keys)localStorage.setItem(k,'1')},tours);
  await page.goto(url);
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
};
const start=async(page:Page)=>{
  await expect(page.locator('#exercise-detail')).toBeVisible({timeout:240_000});
  await page.click('#start-practice');
  await expect.poll(()=>read(page,'session()'),{timeout:120_000}).toBe('running');
};
/** Whether the drive's own time goes on. */
const moves=async(page:Page)=>{const t=await read(page,'simTime()');await page.waitForTimeout(1200);return await read(page,'simTime()')>t};
/** Answers as the model does (in the page, as fast as the questions come) until `until` holds. */
const answer=(page:Page,until:string)=>page.waitForFunction(until=>{
  const D=(window as any).__drivingPractice,d=D.decision(),press=(q:string)=>(document.querySelector(q) as HTMLElement|null)?.click();
  if(new Function('D','d',`return ${until}`)(D,d))return true;
  if(D.session()!=='running'||!d)return false;
  if(d.commit){press(`#decision-commit [data-signal=${d.commit.right.signal}]`);if(d.commit.right.lane)press(`#decision-commit [data-lane=${d.commit.right.lane}]`);press('#decision-commit-go');(window as any).planned=d.at.challenge}
  else if(d.step)press(`#decision-buttons [data-action="${d.step.target}"]`);
  else press('#skip-ahead:not([hidden])');
  return false;
},until,{timeout:400_000,polling:100});

for(const n of [1,2])test(n+' G71: the next route does not arrive: it says so, and the old one is not left to be driven without its questions',async({page})=>{const t0=Date.now();const at=(w:string)=>console.log(`at ${((Date.now()-t0)/1000).toFixed(1)} s ${w}`);page.on('console',m=>{if(m.type()==='error')console.log('page '+m.text().slice(0,200))});
  // (Its last scenario only.)
  await open(page,'./?tiles=0&passed=1&go=scenario/salisbury-1/99');at("open(page,'./?tiles=0&passed=1&go=");
  await start(page);at('start(page);');
  await answer(page,"D.session()==='finished'");at('answer(page,"D.session()===\'finish');
  await page.route('**/scenes/**',r=>r.abort());at("page.route('**/scenes/**',r=>r.abo");
  await page.click('#next-button');at("page.click('#next-button');");
  await expect(page.locator('#open-status')).toHaveText(/Could not build this area/,{timeout:30_000});at("expect(page.locator('#open-status'");
  await expect(page.locator('#open-status')).toBeInViewport();at("expect(page.locator('#open-status'");
  await expect(page.locator('#start-practice')).toBeHidden();at("expect(page.locator('#start-practi");
  // (Gone once a place opens.)
  await page.unroute('**/scenes/**');at("page.unroute('**/scenes/**');");
  await read(page,"openDecision('salisbury-2')");at('read(page,"openDecision(\'salisbury');
  await expect(page.locator('#start-practice')).toHaveText("I'm ready - Start",{timeout:240_000});at("expect(page.locator('#start-practi");
  await expect(page.locator('#open-status')).toBeEmpty();at("expect(page.locator('#open-status'");
});

