import {expect,test,type Page} from '@playwright/test';
import {pick} from './home';

// A tall narrow screen (a phone held upright, once its message to turn is out of the way; here a window without touch, which
// is not asked to turn): no part of the driving screen lies over another or off the edge, and every button is a finger's size.
test.use({viewport:{width:390,height:844}});
const PARTS=['#hud-credit','#hud-top','#hud-controls','#hud-behind','#hud-task','#hud-tip','#hud-bay','#hud-ref','#hud-progress','#hud-routine','#hud-centre','#hud-left','#touch-controls','#watch-bar'];
const faults=(page:Page)=>page.evaluate(parts=>{
  const shown=(e:Element)=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>1&&r.height>1};
  const at=parts.map(s=>[s,document.querySelector(s)] as const).filter(([,e])=>e&&shown(e)).map(([s,e])=>[s,e!.getBoundingClientRect()] as const),out:string[]=[];
  for(const [s,r] of at)if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push(`${s} is off the screen`);
  at.forEach(([a,p],i)=>{for(const [b,q] of at.slice(i+1))if(Math.min(p.right,q.right)-Math.max(p.left,q.left)>1&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>1)out.push(`${a} lies over ${b}`)});
  for(const b of document.querySelectorAll('#hud button'))if(shown(b)){const r=b.getBoundingClientRect();if(r.width<43.5||r.height<43.5)out.push(`${b.id||b.textContent} is ${Math.round(r.width)} by ${Math.round(r.height)}`)}
  return out;
},PARTS);
const everySize=async(page:Page,what:string)=>{
  for(const [width,height] of [[360,640],[390,844],[412,915]] as const){
    await page.setViewportSize({width,height});
    await expect.poll(()=>faults(page),{message:`${what} at ${width} by ${height}`}).toEqual([]);
  }
};

test('G64: upright, the driving screen\'s parts keep clear of one another: a lesson, from the seat and from behind',async({page})=>{
  test.setTimeout(300_000);
  await page.goto('./?quality=phone&routeSeed=1&time=day&weather=dry');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await pick(page,'goodmayes','lesson');
  await page.click('[data-lesson=left-turns]');
  await page.click('#start-practice');
  await expect.poll(()=>page.evaluate(()=>(window as any).__drivingPractice.session()),{timeout:120_000}).toBe('running');
  await expect(page.locator('#hud-task')).toBeVisible({timeout:30_000});
  await everySize(page,'the seat');
  await page.click('#hud-behind');
  await everySize(page,'behind');
  await page.click('#hud-controls-toggle');
  await everySize(page,'the car\'s controls open');
});

test('G64: upright, the same in a bay park, with its reference point',async({page})=>{
  test.setTimeout(300_000);
  await page.goto('./?quality=phone&time=day&weather=dry');
  await expect(page.locator('#screen-start')).toBeVisible({timeout:60_000});
  await page.click('[data-tab=learn]');
  await page.locator('#chapter-list .learn-row',{hasText:'Manoeuvres'}).click();
  await page.click('#chapter-items .learn-row:has(b:text-is("Reverse bay park"))');
  await page.click('#start-practice');
  await expect(page.locator('#hud-ref')).toBeVisible({timeout:120_000});
  await everySize(page,'behind');
  await page.click('#hud-behind');
  await everySize(page,'the seat');
});
