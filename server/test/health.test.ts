import {createServer} from 'node:http';
import type {AddressInfo} from 'node:net';
import {describe,expect,it} from 'vitest';
import {Admin} from '../src/admin.js';
import {loadConfig} from '../src/config.js';
import {ALERT_AFTER_MS,DbWatch,alertEmail,frontDoor} from '../src/health.js';
import {OutboxMailer,fakeIdentities,fakeStripe} from '../src/providers.js';
import {Service} from '../src/service.js';
import {MemoryStore} from '../src/store.js';

/** A database that can be stopped, a clock that can be moved, and the alerts sent. */
function rig(){
  const s={db:false,now:1_000_000,alerts:[] as string[]};
  const watch=new DbWatch(async()=>{if(!s.db)throw new Error('unreachable')},async kind=>{s.alerts.push(kind)},()=>s.now,50);
  return {s,watch};
}

describe('the database watch',()=>{
  it('is down until the database first answers, then up',async()=>{
    const {s,watch}=rig();
    expect(watch.up).toBe(false);
    expect(await watch.check()).toBe(false);
    s.db=true;
    expect(await watch.check()).toBe(true);
    expect(watch.up).toBe(true);
  });
  it('one failed ping is not an outage; two in a row are',async()=>{
    const {s,watch}=rig();
    s.db=true;await watch.check();
    s.db=false;await watch.check();
    expect(watch.up).toBe(true);
    await watch.check();
    expect(watch.up).toBe(false);
  });
  it('a ping that never answers counts as failed',async()=>{
    const s={alerts:[] as string[]};
    const watch=new DbWatch(()=>new Promise(()=>{}),async k=>{s.alerts.push(k)},Date.now,20);
    expect(await watch.check()).toBe(false);
  });
  it('alerts once after 3 minutes unreachable, and once more when it is back',async()=>{
    const {s,watch}=rig();
    s.db=true;await watch.check();
    s.db=false;
    await watch.check();s.now+=ALERT_AFTER_MS-1;await watch.check();
    expect(s.alerts).toEqual([]);
    s.now+=1;await watch.check();
    s.now+=600_000;await watch.check();
    expect(s.alerts).toEqual(['down']);
    s.db=true;await watch.check();await watch.check();
    expect(s.alerts).toEqual(['down','recovered']);
  });
  it('a short outage (under 3 minutes) alerts nobody',async()=>{
    const {s,watch}=rig();
    s.db=true;await watch.check();
    s.db=false;await watch.check();s.now+=60_000;await watch.check();
    s.db=true;await watch.check();
    expect(s.alerts).toEqual([]);
  });
  it('a database never reached at start-up alerts after 3 minutes too',async()=>{
    const {s,watch}=rig();
    s.now+=ALERT_AFTER_MS;await watch.check();
    expect(s.alerts).toEqual(['down']);
  });
  it('an alert that cannot be sent does not stop the watch',async()=>{
    let now=0;
    const watch=new DbWatch(async()=>{throw new Error('down')},async()=>{throw new Error('mail failed')},()=>now,20);
    now=ALERT_AFTER_MS;
    expect(await watch.check()).toBe(false);
  });
  it('the alert says which site, since when, and what learners see; no address but the site',()=>{
    const m=alertEmail('down','https://vr.example',new Date('2026-12-02T14:34:00Z'),new Date('2026-12-02T14:37:00Z'));
    expect(m.subject).toBe('Simulator database unreachable (vr.example)');
    expect(m.text).toContain('2026-12-02 14:34 UTC (3 minutes)');
    expect(alertEmail('recovered','https://vr.example',new Date('2026-12-02T14:34:00Z'),new Date('2026-12-02T18:04:00Z')).text).toContain('about 210 minutes');
  });
});

describe('/api/health and the front door',()=>{
  it('health is 200 only while the database answers; the API is "starting" while it does not, and back when it is',async()=>{
    const {s,watch}=rig();
    const server=createServer(frontDoor(watch,()=>(_req,res)=>{res.writeHead(200,{'Content-Type':'application/json'});res.end('{"api":true}')}));
    await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));
    const base=`http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const get=async(p:string)=>{const r=await fetch(base+p);return [r.status,await r.json()]};
    try{
      expect(await get('/api/health')).toEqual([503,{ok:false,db:false}]);
      expect(await get('/api/config')).toEqual([503,{error:'starting'}]);
      expect(await get('/healthz')).toEqual([200,{ok:true,ready:false}]);
      s.db=true;s.now+=5000;
      expect(await get('/api/health')).toEqual([200,{ok:true,db:true}]);
      expect(await get('/api/config')).toEqual([200,{api:true}]);
      // The database stops while the server is running: health says so at once, the API after the second failed ping.
      s.db=false;s.now+=5000;
      expect(await get('/api/health')).toEqual([503,{ok:false,db:false}]);
      s.now+=5000;await get('/api/health');
      expect(await get('/api/me')).toEqual([503,{error:'starting'}]);
      s.db=true;s.now+=5000;
      expect(await get('/api/health')).toEqual([200,{ok:true,db:true}]);
      expect(await get('/api/me')).toEqual([200,{api:true}]);
    }finally{server.close()}
  });
});

describe('admin: outage credit',()=>{
  it('previews without changing anything; applying gives each running pass its lost time once; lifetime and later passes are left',async()=>{
    const config=loadConfig({DP_DEV_FAKES:'1',APP_BASE_URL:'https://staging.example'});
    const store=new MemoryStore(),service=new Service(config,store,new OutboxMailer(),fakeIdentities,fakeStripe(config)),admin=new Admin(config,store);
    const who=async(e:string)=>service.signIn('email',{sub:e,email:e,emailVerified:true});
    const pass=await who('pass@example.com'),life=await who('life@example.com'),none=await who('none@example.com'),later=await who('later@example.com');
    await admin.unlimited('boss@example.com',pass.id,{period:'7d',reason:'weekly',requestId:'req-00001'});
    await admin.unlimited('boss@example.com',life.id,{period:'life',reason:'tester',requestId:'req-00002'});
    await new Promise(r=>setTimeout(r,5));
    const to=new Date(),from=new Date(to.getTime()-210*60_000);
    await new Promise(r=>setTimeout(r,5));
    await admin.unlimited('boss@example.com',later.id,{period:'7d',reason:'bought after',requestId:'req-00003'});
    const before=(await store.findAccount({id:pass.id}))!.unlimitedUntil!.getTime();
    const range={from:from.toISOString(),to:to.toISOString()};
    const preview=await admin.outageCredit('boss@example.com',{...range,apply:false});
    expect(preview).toMatchObject({applied:false,minutes:210,accounts:[{id:pass.id,email:'pass@example.com',minutes:210}]});
    expect('accounts' in preview&&preview.accounts).toHaveLength(1);
    expect((await store.findAccount({id:pass.id}))!.unlimitedUntil!.getTime()).toBe(before);
    expect(await admin.outageCredit('boss@example.com',{...range,apply:true})).toMatchObject({applied:true,accounts:[{id:pass.id,result:'ok'}]});
    expect((await store.findAccount({id:pass.id}))!.unlimitedUntil!.getTime()).toBe(before+210*60_000);
    expect(await admin.outageCredit('boss@example.com',{...range,apply:true})).toMatchObject({accounts:[{id:pass.id,result:'duplicate'}]});
    expect((await store.findAccount({id:pass.id}))!.unlimitedUntil!.getTime()).toBe(before+210*60_000);
    expect((await store.findAccount({id:none.id}))!.unlimitedUntil).toBeUndefined();
    const entry=(await store.ledger({accountId:pass.id})).find(e=>e.idempotencyKey?.startsWith('outage:'))!;
    expect(entry.reason).toMatch(/^Outage credit: 210 minutes/);
    expect(entry.by).toBe('boss@example.com');
  });
  it('refuses a range that is backwards, in the future or longer than 7 days',async()=>{
    const config=loadConfig({DP_DEV_FAKES:'1',APP_BASE_URL:'https://staging.example'});
    const admin=new Admin(config,new MemoryStore()),now=Date.now(),iso=(ms:number)=>new Date(ms).toISOString();
    for(const [from,to] of [[now-1000,now-2000],[now-1000,now+60_000],[now-9*86400_000,now-1000]] as const)
      expect(await admin.outageCredit('boss@example.com',{from:iso(from),to:iso(to),apply:true})).toEqual({error:'range'});
    expect(await admin.outageCredit('boss@example.com',{from:'x',to:null,apply:true})).toEqual({error:'range'});
  });
});
