import type {MongoMemoryServer} from 'mongodb-memory-server-core';
import {afterAll,beforeAll,describe,expect,it} from 'vitest';
import {loadConfig} from '../src/config.js';
import {MongoStore} from '../src/mongoStore.js';
import {MockPracticalApi} from '../src/practical.js';
import {Premium} from '../src/premium.js';
import {MemoryPremiumStore,MongoPremiumStore} from '../src/premiumStore.js';
import {cleanResult} from '../src/profile.js';
import {OutboxMailer,fakeIdentities,fakeStripe} from '../src/providers.js';
import {Service} from '../src/service.js';
import {MAX_ATTEMPTS,afterAnswer,practicalResult,type QueuedResult} from '../src/simResults.js';
import {MemoryStore,type Drive} from '../src/store.js';
import {mongoServer} from './mongoServer.js';

// Simulator results for Practical's readiness score, as agreed with the Practical session (8 December 2026).
const ended=new Date('2026-12-08T14:05:00Z');
const drive=(o:Partial<Drive>):Drive=>({id:'drive-1234',accountId:'acc-1',kind:'test',scenario:'goodmayes-mock-test',mode:'test',paidFrom:'sessions',
  startedAt:new Date(ended.getTime()-1840_000),status:'completed',endedAt:ended,...o} as Drive);

describe('A finished drive, as Practical gets it',()=>{
  it('a mock test: DVSA totals (driving faults are minor), completed only when the whole route was driven',()=>{
    const d=drive({result:{seconds:1840,test:{passed:true,driving:4,serious:0,dangerous:0,finished:true},about:{mode:'test',level:'standard',centre:'Goodmayes (London)'}}});
    expect(practicalResult(d,'p-1')).toEqual({practicalAccountId:'p-1',resultId:'drive-1234',kind:'test',mode:'test',centre:'Goodmayes (London)',
      completedAt:'2026-12-08T14:05:00.000Z',durationSeconds:1840,faults:{minor:4,serious:0,dangerous:0},completed:true});
    expect(practicalResult({...d,result:{...d.result,test:{...d.result!.test!,finished:false}}},'p-1')?.completed).toBe(false);
    expect(practicalResult({...d,status:'ended',outcome:'collision'},'p-1')?.completed).toBe(false);
  });
  it('an Easy mock test (10 minutes) is practice, not a full mock test',()=>{
    const d=drive({result:{test:{passed:true,driving:1,serious:0,dangerous:0,finished:true},about:{mode:'test',level:'easy'}}});
    expect(practicalResult(d,'p-1')).toMatchObject({kind:'practice',mode:'test'});
  });
  it('a drill: practice, its /practice/ focus, the mark sheet\'s areas added up',()=>{
    const d=drive({mode:'lesson',scenario:'moving-off-safely',result:{seconds:300,about:{mode:'drill',focus:'moving-off'},
      areas:[{label:'Observation',driving:2,serious:1,dangerous:0},{label:'Signals',driving:1,serious:0,dangerous:1}]}});
    expect(practicalResult(d,'p-1')).toMatchObject({kind:'practice',mode:'drill',focus:'moving-off',durationSeconds:300,faults:{minor:3,serious:1,dangerous:1},completed:true});
    // (A clean drill has no areas: no faults.)
    expect(practicalResult({...d,result:{about:{mode:'drill'}}},'p-1')?.faults).toEqual({minor:0,serious:0,dangerous:0});
  });
  it('a Scenarios run: practice; a decision not judged well is minor, an unsafe one serious, never dangerous',()=>{
    const d=drive({result:{seconds:900,test:{passed:false,driving:3,serious:1,dangerous:1,finished:true},about:{mode:'scenario',route:'Brentwood route 1',centre:'Brentwood (London)'}}});
    expect(practicalResult(d,'p-1')).toMatchObject({kind:'practice',mode:'scenario',routeName:'Brentwood route 1',centre:'Brentwood (London)',faults:{minor:3,serious:2,dangerous:0}});
  });
  it('a free drive, a drive not finished, or one with nothing to score: not sent',()=>{
    expect(practicalResult(drive({mode:'free',result:{about:{mode:'free'}}}),'p-1')).toBe(null);
    expect(practicalResult(drive({status:'loaded',endedAt:undefined,result:{test:{passed:true,driving:0,serious:0,dangerous:0,finished:true}}}),'p-1')).toBe(null);
    expect(practicalResult(drive({result:{about:{mode:'scenario'}}}),'p-1')).toBe(null);
    // (An older app sends no kind: the drive's own mode stands in, a free drive still not sent.)
    expect(practicalResult(drive({mode:'free',result:{seconds:60}}),'p-1')).toBe(null);
    expect(practicalResult(drive({result:{test:{passed:true,driving:0,serious:0,dangerous:0,finished:true}}}),'p-1')?.kind).toBe('test');
  });
  it('the app\'s description is checked: only known kinds and levels, a slug for focus, short names',()=>{
    expect(cleanResult({about:{mode:'drill',focus:'Moving Off!',centre:'x'.repeat(200),level:'hard'}})?.about).toEqual({mode:'drill',centre:'x'.repeat(60)});
    expect(cleanResult({about:{mode:'anything'}})).toBe(undefined);
  });
});

describe('Practical\'s answers',()=>{
  const q:QueuedResult={id:'drive-1234',accountId:'acc-1',body:{} as QueuedResult['body'],state:'pending',attempts:0,nextAt:ended,queuedAt:ended};
  it('stored or stored before: sent; a payload it will not take: not retried; not linked: stopped',()=>{
    expect(afterAnswer(q,{status:201},ended).state).toBe('sent');
    expect(afterAnswer(q,{status:200},ended).state).toBe('sent');
    expect(afterAnswer(q,{status:422},ended).state).toBe('rejected');
    expect(afterAnswer(q,{status:400},ended).state).toBe('rejected');
    expect(afterAnswer(q,{status:404,detail:'Not linked'},ended).state).toBe('not-linked');
  });
  it('down, slow, a bad credential or anything else: tried again later, then given up',()=>{
    for(const a of [{status:503},{status:401},{status:404},{unreachable:'timeout' as const}]){
      const r=afterAnswer(q,a,ended);
      expect(r).toMatchObject({state:'pending',attempts:1});
      expect(r.nextAt.getTime()-ended.getTime()).toBe(60_000);
    }
    expect(afterAnswer({...q,attempts:MAX_ATTEMPTS-1},{status:503},ended).state).toBe('gave-up');
  });
});

function setup(results=true){
  const config=loadConfig({DP_DEV_FAKES:'1',APP_BASE_URL:'https://staging.example',PRACTICAL_PREMIUM:'1',...(results?{PRACTICAL_RESULTS:'1'}:{})});
  let clock=Date.now();
  const store=new MemoryStore(),premiumStore=new MemoryPremiumStore(),api=new MockPracticalApi(()=>new Date(clock));
  const service=new Service(config,store,new OutboxMailer(),fakeIdentities,fakeStripe(config));
  const premium=new Premium(premiumStore,api,{premiumFirst:[],generalAvailability:false,noticeSecret:null,results:config.practicalPremium!.results},()=>new Date(clock));
  service.premium=premium;
  const account=(email:string)=>service.signIn('email',{sub:email,email,emailVerified:true});
  const link=async(accountId:string,practicalAccountId:string)=>{
    const s=await premium.startLink(accountId);
    api.codes.set(`code-${practicalAccountId}`,{practicalAccountId});api.accounts.set(practicalAccountId,[]);
    return premium.finishLink(accountId,s.state,`code-${practicalAccountId}`);
  };
  /** A mock test driven to its end with 4 driving faults (an admin's: no sessions needed). */
  const drive=async(accountId:string,scenario='goodmayes-mock-test',about:object={mode:'test',level:'standard'})=>{
    const r=await service.startDrive(accountId,'test',scenario,{useSession:true});
    if(!r.ok)throw new Error(r.reason);
    await service.driveStatus(accountId,r.drive.id,'completed','completed',cleanResult({seconds:1200,test:{passed:true,driving:4,serious:0,dangerous:0,finished:true},about}));
    await new Promise(res=>setImmediate(res));
    return r.drive.id;
  };
  return {config,store,premiumStore,api,service,premium,account,link,drive,advance:(ms:number)=>{clock+=ms}};
}

describe('Sent server to server, once per drive',()=>{
  it('off by default: nothing is queued',async()=>{
    expect(loadConfig({DP_DEV_FAKES:'1',APP_BASE_URL:'https://x.example',PRACTICAL_PREMIUM:'1'}).practicalPremium?.results).toBe(false);
    const s=setup(false);
    const a=await s.account('learner@example.com');await s.link(a.id,'p-learner');
    await adminDrive(s,a.id);await s.drive(a.id);
    expect(await s.premiumStore.dueResults(new Date(Date.now()+DAY),10)).toEqual([]);
  });
  it('a linked learner\'s finished mock test goes to Practical; a retry is the same result',async()=>{
    const s=setup();
    const a=await s.account('learner@example.com');await s.link(a.id,'p-learner');
    await adminDrive(s,a.id);
    const id=await s.drive(a.id);
    expect(await s.premium.sendResults()).toBe(1);
    expect(s.api.results.get(id)).toMatchObject({practicalAccountId:'p-learner',resultId:id,kind:'test',mode:'test',faults:{minor:4,serious:0,dangerous:0},completed:true,durationSeconds:1200});
    // (Nothing that identifies the learner other than Practical's own account id.)
    expect(Object.keys(s.api.results.get(id)!).sort()).toEqual(['completed','completedAt','durationSeconds','faults','kind','mode','practicalAccountId','resultId']);
    expect(await s.premium.sendResults()).toBe(0);
  });
  it('an unlinked learner\'s drives and free drives are not sent',async()=>{
    const s=setup();
    const a=await s.account('solo@example.com');await adminDrive(s,a.id);
    await s.drive(a.id);
    const b=await s.account('linked@example.com');await s.link(b.id,'p-b');await adminDrive(s,b.id);
    await s.drive(b.id,'goodmayes-free-drive',{mode:'free'});
    expect(await s.premium.sendResults()).toBe(0);
  });
  it('Practical down: tried again after a minute, with the same result id; then sent',async()=>{
    const s=setup();
    const a=await s.account('learner@example.com');await s.link(a.id,'p-learner');await adminDrive(s,a.id);
    s.api.answers.push({unreachable:'timeout'});
    const id=await s.drive(a.id);
    expect(await s.premium.sendResults()).toBe(1);
    expect(s.api.results.size).toBe(0);
    expect(await s.premium.sendResults()).toBe(0);
    s.advance(61_000);
    expect(await s.premium.sendResults()).toBe(1);
    expect([...s.api.results.keys()]).toEqual([id]);
  });
  it('consent withdrawn at Practical: the link ends here too, as a check does',async()=>{
    const s=setup();
    const a=await s.account('learner@example.com');await s.link(a.id,'p-learner');await adminDrive(s,a.id);
    s.api.answers.push({status:404,detail:'Not linked'});
    await s.drive(a.id);
    await s.premium.sendResults();
    expect(await s.premiumStore.findLink({accountId:a.id})).toBe(null);
  });
});

/** Makes the account an admin's for drives (no sessions needed), as ADMIN_EMAILS would. */
async function adminDrive(s:ReturnType<typeof setup>,accountId:string){
  (s.config.adminEmails as string[]).push((await s.store.findAccount({id:accountId}))!.email!);
}
const DAY=86400_000;

describe('Mongo: the queue keeps one result per drive and finds those due',()=>{
  let mongo:MongoMemoryServer|null=null,store:MongoPremiumStore|null=null;
  beforeAll(async()=>{
    mongo=await mongoServer();
    const main=await MongoStore.connect(mongo.getUri());
    store=new MongoPremiumStore(main.database);await store.indexes();
  },120_000);
  afterAll(async()=>{await mongo?.stop()});
  it('queued once; due by time; updated; counted',async()=>{
    const now=new Date();
    const q:QueuedResult={id:'drive-mongo-1',accountId:'a',body:{resultId:'drive-mongo-1'} as QueuedResult['body'],state:'pending',attempts:0,nextAt:now,queuedAt:now};
    expect(await store!.queueResult(q)).toBe(true);
    expect(await store!.queueResult(q)).toBe(false);
    expect((await store!.dueResults(new Date(now.getTime()-1000),10)).length).toBe(0);
    expect((await store!.dueResults(now,10)).map(x=>x.id)).toEqual(['drive-mongo-1']);
    await store!.updateResult('drive-mongo-1',{state:'sent',attempts:1,doneAt:now});
    expect(await store!.dueResults(now,10)).toEqual([]);
    expect(await store!.resultCounts(new Date(now.getTime()-1000))).toEqual({sent:1});
  });
});
