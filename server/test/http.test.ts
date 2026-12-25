import {createServer,type Server} from 'node:http';
import type {AddressInfo} from 'node:net';
import {afterAll,beforeAll,describe,expect,it,vi} from 'vitest';
import {loadConfig} from '../src/config.js';
import {handler,readSession} from '../src/http.js';
import {OutboxMailer,fakeIdentities,fakeStripe,resendMailer} from '../src/providers.js';
import {Service} from '../src/service.js';
import {MemoryStore} from '../src/store.js';

let server:Server,base='';
const outbox=new OutboxMailer();
const config=loadConfig({DP_DEV_FAKES:'1',APP_BASE_URL:'https://staging.example'});
beforeAll(async()=>{
  server=createServer(handler(new Service(config,new MemoryStore(),outbox,fakeIdentities,fakeStripe(config)),outbox));
  await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));
  base=`http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(()=>server.close());

/** A browser-like client: keeps the session cookie; posts JSON from the app's own origin. */
function client(){
  // (A cookie jar, as a browser keeps one: the session and the device's free try.)
  let cookie='';
  const jar=new Map<string,string>();
  const keep=(c:string)=>{const kv=c.split(';')[0]!,i=kv.indexOf('=');jar.set(kv.slice(0,i),kv.slice(i+1));cookie=[...jar].filter(([,v])=>v).map(([k,v])=>`${k}=${v}`).join('; ')};
  return async(path:string,body?:unknown,headers:Record<string,string>={})=>{
    const res=await fetch(base+path,{method:body===undefined?'GET':'POST',redirect:'manual',
      headers:{...(body===undefined?{}:{'Content-Type':'application/json',Origin:'https://staging.example'}),...(cookie?{Cookie:cookie}:{}),...headers},
      ...(body===undefined?{}:{body:typeof body==='string'?body:JSON.stringify(body)})});
    for(const c of res.headers.getSetCookie())keep(c);
    return {status:res.status,json:res.headers.get('content-type')?.includes('json')?await res.json() as Record<string,unknown>:null,headers:res.headers,cookie:()=>cookie};
  };
}

describe('the API over HTTP',()=>{
  it('signed out: config lists the packs; me says signed out, with the device\'s free try',async()=>{
    const c=client();
    const cfg=await c('/api/config');
    expect(cfg.json).toMatchObject({gate:true,devCheckout:true,leaderboard:false});
    expect((cfg.json!['packs'] as Array<{id:string}>).map(p=>p.id)).toEqual(['black-friday-week','monthly']);
    expect((await c('/api/me')).json).toEqual({signedIn:false,trial:{lesson:1,test:1,free:1}});
  });

  it('a cookie badly written by something else on the domain does not stop the app',async()=>{
    expect((await client()('/api/config',undefined,{Cookie:'other=50%; dp_session=not-ours'})).status).toBe(200);
  });

  it('email code sign-in sets a signed, HttpOnly, Secure cookie; a drive needs a session; buying adds them',async()=>{
    const c=client();
    expect((await c('/api/auth/email',{email:'h@example.com'})).status).toBe(200);
    const code=/(\d{6})/.exec(outbox.sent.at(-1)!.subject)![1]!;
    const r=await c('/api/auth/email/code',{email:'h@example.com',code});
    expect(r.status).toBe(200);
    const set=r.headers.get('set-cookie')!;
    expect(set).toContain('HttpOnly');expect(set).toContain('Secure');expect(set).toContain('SameSite=Lax');
    expect(readSession(config.sessionSecret,decodeURIComponent(c.length?r.cookie().split('=').slice(1).join('='):''))).not.toBeNull();
    expect((await c('/api/me')).json).toMatchObject({signedIn:true,email:'h@example.com',balance:0});
    // (The device's free try first, one free drive: then a drive needs a session.)
    for(let k=0;k<1;k++){
      const tried=await c('/api/drives',{kind:'free',scenario:'goodmayes-free-drive'});
      expect(tried.json).toMatchObject({trial:true});
      await c(`/api/drives/${tried.json!['driveId']}/completed`,{});
    }
    expect((await c('/api/drives',{kind:'free',scenario:'goodmayes-free-drive'})).status).toBe(402);
    // The checkout address comes from the server, for this account; the browser cannot name another price or account.
    const link=await c('/api/checkout',{pack:'monthly'});
    expect(new URL(String(link.json!['url'])).searchParams.get('client_reference_id')).toBeTruthy();
    expect((await c('/api/checkout',{pack:'monthly',sessions:99,price:1})).json!['url']).toBe(link.json!['url']);
    // (Session packs are no longer sold; one bought before still adds its sessions.)
    expect((await c('/api/checkout',{pack:'vr-5'})).status).toBe(400);
    await c('/api/dev/checkout',{pack:'vr-5'});
    const d=await c('/api/drives',{kind:'free',scenario:'goodmayes-free-drive'});
    expect(d.json).toMatchObject({balance:5});
    expect((await c(`/api/drives/${d.json!['driveId']}/loaded`,{})).status).toBe(200);
    expect((await c(`/api/drives/${d.json!['driveId']}/completed`,{})).status).toBe(200);
    expect((await c('/api/me')).json).toMatchObject({balance:4});
    await c('/api/auth/logout',{});
    expect((await c('/api/me')).json).toMatchObject({signedIn:false});
  });

  it('recently practised: completed drives only, newest first, nothing about who',async()=>{
    const r=await (await fetch(`${base}/api/recent`)).json() as {recent:Array<Record<string,unknown>>};
    expect(r.recent.length).toBeGreaterThan(0);
    for(const d of r.recent)expect(Object.keys(d).sort()).toEqual(['mode','scenario','secondsAgo']);
    expect(r.recent[0]).toMatchObject({scenario:'goodmayes-free-drive',mode:'free'});
  });

  it('the profile: signed in only; a finished drive\'s result shows in it',async()=>{
    expect((await fetch(`${base}/api/profile`)).status).toBe(401);
    const c=client();
    await c('/api/auth/email',{email:'profile@example.com'});
    const code=/(\d{6})/.exec(outbox.sent.at(-1)!.subject)![1]!;
    await c('/api/auth/email/code',{email:'profile@example.com',code});
    const d=(await c('/api/drives',{kind:'test',scenario:'goodmayes-mock-test'})).json!;
    await c(`/api/drives/${d['driveId']}/completed`,{result:{seconds:900,test:{passed:true,driving:5,serious:0,dangerous:0,finished:true},areas:[{label:'Use of speed',driving:2}]}});
    const p=(await c('/api/profile')).json!;
    expect(p['totals']).toMatchObject({test:1,minutes:15});
    expect(p['best']).toMatchObject({tests:1,passes:1,fewestFaults:5});
    expect(p['weak']).toEqual([{label:'Use of speed',times:2,serious:0,dangerous:0}]);
  });

  it('a tampered cookie is not accepted',async()=>{
    const res=await fetch(`${base}/api/me`,{headers:{Cookie:'dp_session=eyJhIjoieCIsImUiOjk5OTk5OTk5OTk5OTl9.forged'}});
    expect(await res.json()).toMatchObject({signedIn:false});
  });

  it('posts from another site are refused; non-JSON posts are refused',async()=>{
    const c=client();
    expect((await c('/api/auth/email',{email:'x@example.com'},{Origin:'https://evil.example'})).status).toBe(403);
    expect((await c('/api/auth/email','email=x@example.com',{'Content-Type':'application/x-www-form-urlencoded'})).status).toBe(415);
  });

  it('a webhook without a valid Stripe signature is refused',async()=>{
    const res=await fetch(`${base}/api/stripe/webhook`,{method:'POST',headers:{'Stripe-Signature':'t=1,v1=nope','Content-Type':'application/json'},body:'{}'});
    expect(res.status).toBe(400);
  });

  it('the emailed link signs in and returns to the app',async()=>{
    const c=client();
    await c('/api/auth/email',{email:'link@example.com'});
    const token=/token=([\w-]+)/.exec(outbox.sent.at(-1)!.text)![1]!;
    const press=(who:ReturnType<typeof client>)=>who('/api/auth/email/verify',`token=${token}`,{'Content-Type':'application/x-www-form-urlencoded'});
    // Opened (by a mail scanner first, then by the learner): one button, nothing used, nobody signed in.
    for(const who of [client(),c]){
      const page=await who(`/api/auth/email/verify?token=${token}`);
      expect(page.status).toBe(200);
      expect(page.headers.get('content-type')).toContain('text/html');
      expect(page.headers.getSetCookie()).toEqual([]);
    }
    expect((await c('/api/me')).json).toMatchObject({signedIn:false});
    // Not from another site.
    expect((await client()('/api/auth/email/verify',`token=${token}`,{'Content-Type':'application/x-www-form-urlencoded',Origin:'https://evil.example'})).status).toBe(403);
    const r=await press(c);
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toBe('https://staging.example/?signin=done');
    expect((await c('/api/me')).json).toMatchObject({signedIn:true,email:'link@example.com'});
    const again=await client()(`/api/auth/email/verify?token=${token}`);
    expect(again.headers.get('location')).toBe('https://staging.example/?signin=expired');
    expect((await press(client())).headers.get('location')).toBe('https://staging.example/?signin=expired');
  });
});

describe('sending an email',()=>{
  it('waits ten seconds for the email service, then fails as a refused one does',async()=>{
    const limit=vi.spyOn(AbortSignal,'timeout').mockImplementation(()=>AbortSignal.abort(new Error('timed out')));
    const asked=vi.spyOn(globalThis,'fetch').mockImplementation((_,o)=>new Promise((ok,no)=>{if(o?.signal?.aborted)no(o.signal.reason);else setTimeout(()=>ok(new Response('{}')),50)}));
    try{
      await expect(resendMailer(config).send({to:'a@example.com',subject:'s',text:'t',html:'t'})).rejects.toThrow('timed out');
      expect(limit).toHaveBeenCalledWith(10_000);
    }finally{limit.mockRestore();asked.mockRestore()}
  });
});
