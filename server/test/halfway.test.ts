import type {MongoMemoryServer} from 'mongodb-memory-server-core';
import {afterAll,beforeAll,describe,expect,it,vi} from 'vitest';
import {loadConfig} from '../src/config.js';
import {MongoStore} from '../src/mongoStore.js';
import {OutboxMailer,fakeIdentities,fakeStripe} from '../src/providers.js';
import {Service,type StripeEvent} from '../src/service.js';
import {MemoryStore,type Store} from '../src/store.js';
import {mongoServer} from './mongoServer.js';

// A payment whose server stops part-way: Stripe tells it again, and the learner has what they paid for, once.
let mongo:MongoMemoryServer,n=0;
const real=process.env['MONGO_TESTS']==='1',DAY=86400_000;
const config=loadConfig({DP_DEV_FAKES:'1',APP_BASE_URL:'https://staging.example'});
describe.each([['memory',true],['MongoDB',real]] as const)('payments that stop half-way (%s)',(kind,on)=>{
  beforeAll(async()=>{if(kind==='MongoDB'&&on)mongo=await mongoServer()},120_000);
  afterAll(async()=>{if(kind==='MongoDB')await mongo?.stop()});
  async function setup(){
    const store:Store=kind==='memory'?new MemoryStore():await MongoStore.connect(mongo.getUri(`dp_half_${++n}`));
    const service=new Service(config,store,new OutboxMailer(),fakeIdentities,fakeStripe(config));
    const a=await service.signIn('email',{sub:'p@example.com',email:'p@example.com',emailVerified:true});
    const now=async()=>(await store.findAccount({id:a.id}))!;
    const days=async()=>Math.round(((await now()).unlimitedUntil!.getTime()-Date.now())/DAY);
    return {store,service,id:a.id,now,days};
  }
  const paid=(accountId:string,pack:string,amount:number,more:Record<string,unknown>={},cs='cs_1'):StripeEvent=>({id:'evt_1',type:'checkout.session.completed',data:{object:{id:cs,
    payment_status:'paid',client_reference_id:accountId,payment_link:pack,amount_total:amount,currency:'gbp',payment_intent:`pi_${cs}`,customer_details:{email:null},...more}}});
  /** The server stops as the store comes to this step (or, `after`, once it is done but not heard of). */
  const stop=(store:Store,step:'move'|'settle',after=false)=>{
    const s=store as unknown as Record<string,(...a:unknown[])=>unknown>,was=s[step]!.bind(store);
    vi.spyOn(s,step).mockImplementationOnce(async(...a)=>{if(after)await was(...a);throw new Error('stopped')});
  };
  const steps=[['move',false],['move',true],['settle',false],['settle',true]] as const;

  it.runIf(on)('sessions, wherever it stops',async()=>{
    for(const [step,after] of steps){
      const {store,service,id,now}=await setup(),ev=paid(id,'vr-15',2499);
      stop(store,step,after);
      await expect(service.handleStripeEvent(ev)).rejects.toThrow('stopped');
      for(let k=0;k<3;k++)await service.handleStripeEvent(ev);
      expect((await now()).balance,`${step} ${after}`).toBe(15);
      expect(await store.ledger({accountId:id})).toMatchObject([{type:'purchase',moved:true}]);
    }
  });

  it.runIf(on)('an unlimited pass and its subscription, and its renewal, wherever they stop',async()=>{
    for(const [step,after] of steps){
      const {store,service,id,now,days}=await setup(),ev=paid(id,'monthly',1499,{subscription:'sub_1'});
      stop(store,step,after);
      await expect(service.handleStripeEvent(ev)).rejects.toThrow('stopped');
      for(let k=0;k<3;k++)await service.handleStripeEvent(ev);
      const first=await days();
      expect(first,`${step} ${after}`).toBeGreaterThanOrEqual(28);expect(first).toBeLessThanOrEqual(33);
      expect((await now()).subscriptions).toEqual([{id:'sub_1',pack:'monthly'}]);
      const renewed:StripeEvent={id:'evt_2',type:'invoice.paid',data:{object:{id:'in_1',subscription:'sub_1',billing_reason:'subscription_cycle',amount_paid:1499,currency:'gbp',
        lines:{data:[{period:{end:Math.round((Date.now()+60*DAY)/1000)}}]}}}};
      stop(store,step,after);
      await expect(service.handleStripeEvent(renewed)).rejects.toThrow('stopped');
      for(let k=0;k<2;k++)await service.handleStripeEvent(renewed);
      expect(await days()).toBe(61);
    }
  });

  it.runIf(on)('told twice at once after a stop, a payment is given once; two passes paid at once both count',async()=>{
    const {store,service,id,now,days}=await setup(),ev=paid(id,'vr-15',2499);
    stop(store,'move');
    await expect(service.handleStripeEvent(ev)).rejects.toThrow('stopped');
    await Promise.all(Array.from({length:10},()=>service.handleStripeEvent(ev)));
    expect((await now()).balance).toBe(15);
    const week=['cs_a','cs_b'].map(cs=>paid(id,'black-friday-week',499,{},cs));
    await Promise.all([...week,...week].map(e=>service.handleStripeEvent(e)));
    const both=await days();
    const {service:s2,id:i2,days:d2}=await setup();
    await s2.handleStripeEvent(paid(i2,'black-friday-week',499));
    expect(both).toBe(2*await d2());
  });

  it.runIf(on)('back from paying finishes one that stopped; an entry from before this was kept is left as it is',async()=>{
    const {store,service,id,now}=await setup(),ev=paid(id,'vr-15',2499);
    stop(store,'move');
    await expect(service.handleStripeEvent(ev)).rejects.toThrow('stopped');
    vi.spyOn((service as unknown as {stripe:{recentCheckouts():Promise<unknown>}}).stripe,'recentCheckouts').mockResolvedValue([ev.data.object]);
    await service.reconcile(id);
    expect((await now()).balance).toBe(15);
    expect(await service.reconcile(id)).toEqual({credited:0});
    const inner=store as unknown as {entries:Array<{moved?:boolean}>&{updateMany(q:object,u:object):Promise<unknown>}};
    if(kind==='memory')for(const e of inner.entries)delete e.moved;
    else await inner.entries.updateMany({},{$unset:{moved:''}});
    await store.updateAccount(id,{applied:[]});
    await service.handleStripeEvent(ev);
    expect((await now()).balance).toBe(15);
  });
});
