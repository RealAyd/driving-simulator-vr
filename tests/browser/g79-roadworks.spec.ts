import {expect,test,type Page} from '@playwright/test';
import {driving,pick} from './home';

// Roadworks on a free drive: put up on the way, the assisted car goes round the cones and back into its lane, touching nothing.
const works=(page:Page)=>page.evaluate(()=>(window as any).__drivingPractice.works());

async function atWorks(page:Page,kind:string){
  await page.goto(`./?works=${kind}&routeSeed=5&time=day&weather=dry&quality=phone`);
  await pick(page,'goodmayes','free');
  await page.click('#start-practice');
  await driving(page);
  const [w]=await works(page);
  expect(w,'roadworks on the way').toBeTruthy();
  return w;
}

test('G79: a free drive with roadworks: the car goes round them and back in, touching nothing',async({page})=>{
  test.setTimeout(240_000);
  const w=await atWorks(page,'1');
  expect(w.lights).toBe(false);
  for(const kind of ['cone','barrier','road-works','keep-right','end'])expect(w.things.filter((t:{kind:string})=>t.kind===kind).length,kind).toBeGreaterThan(1);
  // Set down in its lane well before them, facing along the closed side (the keep-left sign's back is to it).
  const from=await page.evaluate(()=>{
    const D=(window as any).__drivingPractice,[w]=D.works(),c=w.things.filter((t:any)=>t.kind==='cone')[0],h=w.things.find((t:any)=>t.kind==='keep-left').heading;
    const o=D.roadAt(c.x,c.z),f={x:Math.sin(h),z:-Math.cos(h)},b=D.roadAt(o.x-f.x*45,o.z-f.z*45),k=Math.sign(b.dx*f.x+b.dz*f.z),g={x:b.dx*k,z:b.dz*k};
    D.placeCar(b.x+g.z*1.5,b.z-g.x*1.5,Math.atan2(g.x,-g.z)*180/Math.PI);D.pace(4);
    return {x:o.x,z:o.z,fx:f.x,fz:f.z};
  });
  // Where it is, each picture drawn.
  await page.evaluate(({x,z,fx,fz})=>{
    const D=(window as any).__drivingPractice,line:Array<{s:number;left:number}>=(window as any).__line=[];
    const look=()=>{const p=D.vehicle().position,dx=p.x-x,dz=p.z-z;line.push({s:dx*fx+dz*fz,left:dx*fz-dz*fx});requestAnimationFrame(look)};
    look();
  },from);
  await page.keyboard.down('ArrowUp');
  await expect.poll(()=>page.evaluate(()=>(window as any).__line.at(-1).s),{timeout:180_000,intervals:[200]}).toBeGreaterThan(w.length+50);
  await page.keyboard.up('ArrowUp');
  const line:Array<{s:number;left:number}>=await page.evaluate(()=>(window as any).__line);
  const within=line.filter(p=>p.s>14&&p.s<w.length-5);
  expect(within.length).toBeGreaterThan(0);
  for(const p of within)expect(p.left).toBeLessThan(-.6);
  // Back in its lane 30 m past them: there, between the two pictures either side of it. (Drawn slowly, they are 10 m apart; from 35 m on
  // it moves out again, for a car parked at 58 m.)
  const past=w.length+30,i=line.findIndex(p=>p.s>past),[a,b]=[line[i-1]!,line[i]!];
  expect(a.left+(b.left-a.left)*(past-a.s)/(b.s-a.s)).toBeGreaterThan(.8);
  const hits=await page.evaluate(()=>(window as any).__drivingPractice.events().filter((e:any)=>e.type==='vehicle.collision'&&/roadworks/.test(e.payload.obstacleId)).map((e:any)=>e.payload.obstacleId));
  expect(hits).toEqual([]);
});

test('G79: with temporary lights: one end green at a time, among the place\'s own; and none when asked for none',async({page})=>{
  test.setTimeout(240_000);
  const w=await atWorks(page,'lights');
  expect(w.lights).toBe(true);
  await page.evaluate(()=>(window as any).__drivingPractice.pace(8));
  const seen=new Set<string>();
  await expect.poll(async()=>{
    const now=await page.evaluate(()=>(window as any).__drivingPractice.signals().filter((s:any)=>s.id.startsWith('roadworks')).map((s:any)=>s.state));
    expect(now).toHaveLength(2);
    expect(now.filter((s:string)=>s!=='red').length).toBeLessThan(2);
    now.forEach((s:string,i:number)=>{if(s==='green')seen.add(String(i))});
    return seen.size;
  },{timeout:150_000,intervals:[100]}).toBe(2);
  await page.goto('./?works=0&quality=phone');
  await pick(page,'goodmayes','free');
  await page.click('#start-practice');
  await driving(page);
  expect(await works(page)).toEqual([]);
});
