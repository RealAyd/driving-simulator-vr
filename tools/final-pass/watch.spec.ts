import {test} from '@playwright/test';

// What the screen says, second by second, while a set opens: for a test that waits for one in vain on GitHub's machine. No checks.
const LINKS=['./?tiles=0&go=scenario/salisbury-1/3','./?go=scenario/brentwood-1','./?tiles=0&go=scenario/brentwood-1'];
for(const link of LINKS)test(`watch ${link}`,async({page})=>{
  test.setTimeout(500_000);
  const from=Date.now(),say=(s:string)=>console.log(`at ${((Date.now()-from)/1000).toFixed(0)} s: ${s}`),asked=new Map<string,number>();
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')say(`console: ${m.text().slice(0,200)}`)});
  page.on('pageerror',e=>say(`page error: ${e.message.slice(0,200)}`));
  page.on('request',r=>asked.set(r.url(),Date.now()));
  page.on('requestfailed',r=>say(`failed: ${r.url().split('?')[0]!.slice(0,140)} ${r.failure()?.errorText}`));
  page.on('requestfinished',r=>{const s=(Date.now()-(asked.get(r.url())??Date.now()))/1000;asked.delete(r.url());if(s>5)say(`took ${s.toFixed(0)} s: ${r.url().split('?')[0]!.slice(0,140)}`)});
  await page.goto(link);
  let last='';
  for(let i=0;i<400;i++){
    const s=await page.evaluate(()=>{
      const text=(q:string)=>(document.querySelector(q)?.textContent??'').trim().slice(0,60),shown=(q:string)=>{const e=document.querySelector(q);return !!e&&e.getClientRects().length>0};
      return `title "${text('#exercise-title')}", button "${text('#start-practice')}", detail ${shown('#exercise-detail')}, busy ${shown('#busy')} "${text('#busy')}", status "${text('#open-status')}"`;
    });
    if(s!==last){last=s;say(s)}
    if(/ready - Start/.test(s))break;
    await page.waitForTimeout(1000);
  }
  say(`end; still asked for: ${[...asked.keys()].map(u=>u.split('?')[0]!.slice(0,120)).slice(0,8).join(', ')}`);
});
