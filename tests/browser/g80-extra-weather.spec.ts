import fs from 'node:fs';
import {expect,test,type Page} from '@playwright/test';
import {driving,openSettings,pick} from './home';

// Fog, low sun and snow beside day, night and rain; the wipers; what a mock test is never held in; and all of it in a headset.
const read=(page:Page,expr:string)=>page.evaluate(`window.__drivingPractice.${expr}`) as Promise<any>;
const wrong=(page:Page)=>{const list:string[]=[];page.on('pageerror',e=>list.push(e.message));page.on('console',m=>{if(/unable to compile|shader error/i.test(m.text()))list.push(m.text().slice(0,300))});return list};
const ready=async(page:Page,mode:'free'|'test')=>{
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await pick(page,'goodmayes',mode);
  await expect(page.locator('#busy')).toBeHidden({timeout:120_000});
};
const choose=(page:Page,value:string)=>page.locator('label.opt',{has:page.locator(`input[name=conditions][value=${value}]`)}).click();

test.describe('on a phone',()=>{
  test.use({viewport:{width:932,height:430},hasTouch:true,isMobile:true});

  test('G80: Fog, Low sun and Snow are chosen with the settings in those words, and driven in',async({page})=>{
    test.setTimeout(240_000);
    const errors=wrong(page);
    await page.goto('./');await ready(page,'free');
    await openSettings(page);
    await expect(page.locator('#conditions .opt')).toHaveText(['Live','Day','Night','Rain','Night and rain','Fog','Low sun','Snow']);
    await choose(page,'snow');
    await page.click('#start-practice');await driving(page);
    expect(await read(page,'conditions()')).toBe('snow');
    expect(await read(page,'extraWeather()')).toMatchObject({parts:expect.arrayContaining(['windscreen','snow','spray']),on:expect.arrayContaining(['dipped','wipers'])});
    // The wipers go by themselves, and no more once they are switched off.
    await expect.poll(async()=>(await read(page,'extraWeather()')).sweeps,{timeout:60_000}).toBeGreaterThan(1);
    // Each of the others, one after another in the same drive.
    for(const [name,has] of [['rain','puddles'],['heavy-rain','puddles'],['fog','halos'],['thick-fog','halos'],['low-sun','sun'],['night-fog','halos']] as const){
      await read(page,`setConditions('${name}')`);
      await page.waitForTimeout(700);
      expect((await read(page,'extraWeather()')).parts,name).toContain(has);
    }
    // Back to a dry day: none of it is left.
    await read(page,`setConditions('day')`);
    await page.waitForTimeout(500);
    expect(await read(page,'extraWeather()')).toMatchObject({parts:[]});
    expect((await read(page,'extraWeather()')).on).not.toContain('wipers');
    expect(errors).toEqual([]);
  });

  test('G80: a mock test is not held in snow, whatever is chosen; the choice is kept for the next drive',async({page})=>{
    test.setTimeout(240_000);
    const errors=wrong(page);
    await page.addInitScript(()=>localStorage.setItem('dp-conditions','snow'));
    await page.goto('./?routeSeed=5');await ready(page,'test');
    expect(await read(page,'conditions()')).toBe('snow');
    await page.click('#start-practice');await driving(page);
    expect(await read(page,'conditions()')).toBe('day');
    await expect(page.locator('input[name=conditions][value=snow]')).toBeChecked();
    expect(errors).toEqual([]);
  });
});

test('G80: in a headset every weather is drawn for both eyes',async({page})=>{
  test.setTimeout(240_000);
  const errors=wrong(page),IWER=fs.readFileSync(new URL('../../node_modules/iwer/build/iwer.min.js',import.meta.url),'utf8');
  await page.route(/babylonjs\.com/,r=>r.abort());
  await page.addInitScript(`${IWER};(()=>{const x=new IWER.XRDevice(IWER.metaQuest3);x.installRuntime({forceInstall:true});window.headset=x})();
    Object.defineProperty(navigator,'webdriver',{get:()=>false});for(const k of ['dp-tour-home','dp-tour-place','dp-tour-drive'])localStorage.setItem(k,'1')`);
  await page.goto('./?tiles=0&weather=dry&quality=phone');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:90_000});
  await page.click('[data-tab=me]');await page.click('#xr-button');
  await expect.poll(()=>page.evaluate(()=>!!(window as any).headset.activeSession),{timeout:30_000}).toBe(true);
  await expect.poll(()=>read(page,'session()'),{timeout:60_000}).toBe('running');
  for(const [name,meshes] of [['heavy-rain',['weather-rain','weather-windscreen']],['snow',['weather-snow','weather-windscreen']],['low-sun',['weather-sun']]] as const){
    const eyes=await page.evaluate(async([name,meshes])=>{
      const D=(window as any).__drivingPractice,{scene}=D.stillScene();D.setConditions(name);
      const seen:Record<string,Set<number>>={};
      for(const n of meshes as string[]){
        seen[n]=new Set();const m=scene.getMeshByName(n);
        m.onBeforeDrawObservable.add(()=>{const c=scene.activeCamera;if(c?.isRightCamera)seen[n]!.add(1);else if(c?.isLeftCamera)seen[n]!.add(0)});
      }
      for(const end=Date.now()+40_000;Date.now()<end&&!Object.values(seen).every(s=>s.size===2);)await new Promise(r=>setTimeout(r,100));
      return Object.fromEntries(Object.entries(seen).map(([k,v])=>[k,[...v].sort()]));
    },[name,meshes] as const);
    for(const n of meshes)expect(eyes[n],`${name}: ${n}`).toEqual([0,1]);
  }
  expect(errors).toEqual([]);
});
