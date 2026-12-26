import {randomUUID} from 'node:crypto';
import {MongoClient,MongoServerError,type Collection,type Db,type Filter} from 'mongodb';
import {MongoSupportStore} from './mongoSupportStore.js';
import type {VisitEvent} from './analytics.js';
import {APPLIED_KEPT,addDrive,countDrives,freshTrial,type Account,type AccountQuery,type Drive,type DriveOutcome,type DriveStatus,type Flag,type LedgerEntry,type LedgerQuery,type AppendOptions,type NewEntry,type LoginCode,type Mode,type ReferrerCount,type Store,type Trial} from './store.js';

type Doc<T extends {id:string}>=Omit<T,'id'>&{_id:string};
const out=<T extends {id:string}>(d:Doc<T>|null):T|null=>{
  if(!d)return null;
  const {_id,...rest}=d;
  return {...rest,id:_id} as unknown as T;
};
const duplicate=(e:unknown)=>e instanceof MongoServerError&&e.code===11000;
/** How long visit and click events are kept (days): the admin hub shows up to 90; a 512 MB database fills with more. */
export const VISITS_KEPT_DAYS=180;
/** Text typed into the admin search, matched literally. */
const literal=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

/** The hosted store: one database (e.g. dp_sim_staging), its own collections and indexes. */
export class MongoStore implements Store{
  readonly support:MongoSupportStore;
  private constructor(private readonly db:Db){this.support=new MongoSupportStore(db)}
  /** The database itself, for stores kept beside this one (Practical Premium's, premiumStore.ts). */
  get database():Db{return this.db}
  async ping(){await this.db.command({ping:1})}

  static async connect(uri:string):Promise<MongoStore>{
    const client=new MongoClient(uri);
    try{
      await client.connect();
      const store=new MongoStore(client.db());
      await store.indexes();
      await store.support.indexes();
      return store;
    }catch(e){
      // (Tried again from the start: this attempt's connections are not left open.)
      await client.close().catch(()=>{});
      throw e;
    }
  }

  private get accounts():Collection<Doc<Account>>{return this.db.collection('accounts')}
  private get entries():Collection<Doc<LedgerEntry>>{return this.db.collection('ledger_entries')}
  private get drives():Collection<Doc<Drive>>{return this.db.collection('drives')}
  private get codes():Collection<Doc<LoginCode>>{return this.db.collection('login_codes')}
  private get rates():Collection<{_id:string;until:Date;n:number}>{return this.db.collection('rate_limits')}
  private get flagged():Collection<Doc<Flag>>{return this.db.collection('flags')}
  private get trialDocs():Collection<Doc<Trial>>{return this.db.collection('trials')}
  private get visits():Collection<VisitEvent>{return this.db.collection('visit_events')}

  /** An index removing documents this many seconds old; an existing one with another age is changed in place (creating
   * it again with a different age is refused). */
  private async expiring(collection:string,key:Record<string,1>,seconds:number){
    try{await this.db.collection(collection).createIndex(key,{expireAfterSeconds:seconds})}
    catch(e){
      if(!(e instanceof MongoServerError&&(e.code===85||e.code===86)))throw e;
      // (Changing the age needs collMod, which a hosted database user may not have: the old age stays, and the API starts.)
      await this.db.command({collMod:collection,index:{keyPattern:key,expireAfterSeconds:seconds}})
        .catch((m:unknown)=>console.error(`${collection}: kept the old expiry (${m instanceof Error?m.message:String(m)})`));
    }
  }

  private async indexes(){
    // Sparse: an Apple account without an email, or accounts without a provider, do not collide.
    await this.accounts.createIndex({email:1},{unique:true,sparse:true});
    await this.accounts.createIndex({emailKey:1});
    await this.accounts.createIndex({googleSub:1},{unique:true,sparse:true});
    await this.accounts.createIndex({appleSub:1},{unique:true,sparse:true});
    await this.accounts.createIndex({referralCode:1},{unique:true});
    await this.accounts.createIndex({referredBy:1},{sparse:true});
    await this.entries.createIndex({idempotencyKey:1},{unique:true});
    await this.entries.createIndex({accountId:1,createdAt:1});
    await this.entries.createIndex({'stripe.paymentIntent':1},{sparse:true});
    await this.entries.createIndex({type:1,createdAt:1});
    await this.accounts.createIndex({createdAt:-1});
    await this.drives.createIndex({startedAt:-1});
    // (A learner's profile: their drives, newest first.)
    await this.drives.createIndex({owner:1,startedAt:-1},{sparse:true});
    // Visits are kept VISITS_KEPT_DAYS, then removed by MongoDB itself.
    await this.expiring('visit_events',{at:1},VISITS_KEPT_DAYS*86400);
    await this.flagged.createIndex({resolvedAt:1,createdAt:-1});
    await this.drives.createIndex({accountId:1,startedAt:-1});
    await this.codes.createIndex({tokenHash:1});
    await this.codes.createIndex({email:1,expiresAt:-1});
    // Expired sign-in codes and rate-limit windows are removed by the database.
    await this.codes.createIndex({expiresAt:1},{expireAfterSeconds:24*3600});
    await this.rates.createIndex({until:1},{expireAfterSeconds:0});
  }

  async findAccount(q:AccountQuery){
    const [k,v]=Object.entries(q)[0] as [string,string];
    return out<Account>(await this.accounts.findOne(k==='id'?{_id:v}:k==='subscription'?{'subscriptions.id':v}:{[k]:v}));
  }
  async createAccount(a:Omit<Account,'id'|'balance'|'createdAt'>){
    const doc={...a,_id:randomUUID(),balance:0,createdAt:new Date()} as Doc<Account>;
    // Absent (not null) fields keep sparse unique indexes sparse.
    if(doc.email===null)delete (doc as Partial<Doc<Account>>).email;
    try{await this.accounts.insertOne(doc)}catch(e){if(duplicate(e))return null;throw e}
    return out<Account>(doc);
  }
  async updateAccount(id:string,set:Partial<Omit<Account,'id'|'balance'>>){
    await this.accounts.updateOne({_id:id},{$set:set});
  }
  async countReferred(referrerId:string){return this.accounts.countDocuments({referredBy:referrerId})}
  async claimStarter(accountId:string,checkoutSession:string){
    const won=await this.accounts.updateOne({_id:accountId,starterCheckout:{$exists:false}},{$set:{starterCheckout:checkoutSession,starterBought:true}});
    if(won.modifiedCount===1)return 'won' as const;
    const a=await this.accounts.findOne({_id:accountId},{projection:{starterCheckout:1}});
    return a?.starterCheckout===checkoutSession?'same' as const:'lost' as const;
  }
  async appendLedger(e:NewEntry,opts:AppendOptions={}){
    // (One that needs a balance is taken back if there is not enough, so nobody else may finish it: not marked.)
    const doc={...e,_id:randomUUID(),createdAt:new Date(),...(opts.requireBalance?{}:{moved:false})} as Doc<LedgerEntry>;
    // The unique idempotency key first: a webhook delivered twice, a drive's end told twice (even at the same moment) moves
    // the balance once, and does not touch it in between, when another drive ending just then would find nothing left.
    try{await this.entries.insertOne(doc)}catch(err){
      if(!duplicate(err))throw err;
      // Stopped half-way before (or on its way at this moment): the rest is done here, once whoever does it.
      const before=await this.entries.findOne({idempotencyKey:e.idempotencyKey,moved:false});
      if(before){await this.move(before,opts);await this.settle(before._id)}
      return 'duplicate' as const;
    }
    if(!await this.move(doc,opts)&&opts.requireBalance){await this.entries.deleteOne({_id:doc._id});return 'insufficient' as const}
    if(doc.moved===false)await this.settle(doc._id);
    return 'ok' as const;
  }
  /**
   * The entry's balance and pass moved, with its id put on the account in the same update, only where it is not there yet:
   * once, whatever stops in between. false: nothing moved (moved before, or not enough).
   */
  private async move(e:Doc<LedgerEntry>,opts:AppendOptions):Promise<boolean>{
    const field=e.pot?`allowances.${e.pot}`:'balance',enough=opts.requireBalance&&e.sessionsDelta<0;
    const once={_id:e.accountId,applied:{$ne:e._id}},mark={$push:{applied:{$each:[e._id],$slice:-APPLIED_KEPT}},$inc:{[field]:e.sessionsDelta}};
    if(!opts.pass)
      // Where there have to be enough: one atomic update, so two drives ending at once cannot both have the last one.
      return (await this.accounts.updateOne({...once,...(enough?{[field]:{$gte:-e.sessionsDelta}}:{})},mark)).modifiedCount===1;
    // (Worked out from the pass they have, and put there only if it is still that one: two passes at once both count.)
    for(let tries=0;tries<20;tries++){
      const a=await this.accounts.findOne(once,{projection:{unlimitedUntil:1}});
      if(!a)return false;
      const r=await this.accounts.updateOne({...once,unlimitedUntil:a.unlimitedUntil??null} as Filter<Doc<Account>>,{...mark,$set:{unlimitedUntil:opts.pass(a.unlimitedUntil)}});
      if(r.modifiedCount===1)return true;
    }
    throw new Error('The pass kept changing: not added');
  }
  private async settle(id:string){await this.entries.updateOne({_id:id},{$set:{moved:true}})}
  async ledger(q:LedgerQuery){
    const filter:Record<string,unknown>={};
    if(q.accountId)filter['accountId']=q.accountId;
    if(q.paymentIntent)filter['stripe.paymentIntent']=q.paymentIntent;
    if(q.type)filter['type']=q.type;
    else if(q.types)filter['type']={$in:q.types};
    if(q.since||q.until)filter['createdAt']={...(q.since?{$gte:q.since}:{}),...(q.until?{$lt:q.until}:{})};
    return (await this.entries.find(filter).sort({createdAt:1}).toArray()).map(d=>out<LedgerEntry>(d)!);
  }
  async createDrive(d:Omit<Drive,'id'>){
    const doc={...d,_id:randomUUID()} as Doc<Drive>;
    await this.drives.insertOne(doc);
    return out<Drive>(doc)!;
  }
  async getDrive(id:string){return out<Drive>(await this.drives.findOne({_id:id}))}
  async updateDrive(id:string,set:Partial<Omit<Drive,'id'>>){await this.drives.updateOne({_id:id},{$set:set})}
  async countDrives(q:{accountId:string;since:Date;refunded?:boolean}){
    return this.drives.countDocuments({accountId:q.accountId,startedAt:{$gte:q.since},...(q.refunded===undefined?{}:q.refunded?{refunded:true}:{refunded:{$ne:true}})});
  }
  async saveLoginCode(c:Omit<LoginCode,'id'>){
    const doc={...c,_id:randomUUID()} as Doc<LoginCode>;
    await this.codes.insertOne(doc);
    return out<LoginCode>(doc)!;
  }
  async findLoginCode(q:{tokenHash:string}|{email:string}){
    return out<LoginCode>(await this.codes.findOne(q,{sort:{expiresAt:-1}}));
  }
  async updateLoginCode(id:string,set:Partial<Omit<LoginCode,'id'>>){await this.codes.updateOne({_id:id},{$set:set})}
  async rateHit(key:string,windowMs:number,max:number){
    // One step, the first of a window too: many at the same moment are each counted.
    const now=new Date(),open={$gt:['$until',now]};
    const hit=()=>this.rates.findOneAndUpdate({_id:key},[{$set:{n:{$cond:[open,{$add:['$n',1]},1]},until:{$cond:[open,'$until',new Date(now.getTime()+windowMs)]}}}],
      {upsert:true,returnDocument:'after'});
    // (Two making the very first at once: one is refused by the database, and counts itself again.)
    const r=await hit().catch(e=>{if(duplicate(e))return hit();throw e});
    return (r?.n??1)<=max;
  }
  async flag(kind:string,data:Record<string,unknown>){
    await this.flagged.insertOne({_id:randomUUID(),kind,data,createdAt:new Date()});
  }
  async flags(q:{state?:'open'|'resolved'|'all'}={}){
    const state=q.state??'all';
    const filter=state==='open'?{resolvedAt:{$exists:false}}:state==='resolved'?{resolvedAt:{$exists:true}}:{};
    return (await this.flagged.find(filter).sort({createdAt:-1}).limit(200).toArray()).map(d=>out<Flag>(d)!);
  }
  async resolveFlag(id:string,by:string,note:string){
    const r=await this.flagged.updateOne({_id:id,resolvedAt:{$exists:false}},{$set:{resolvedAt:new Date(),resolvedBy:by,note}});
    return r.modifiedCount===1;
  }
  async listAccounts(q:{search?:string;marketing?:boolean;limit:number}){
    const t=q.search?.trim().toLowerCase();
    const filter={...(t?{$or:[{email:{$regex:literal(t)}},{referralCode:t.toUpperCase()},{_id:t}]}:{}),...(q.marketing?{'marketing.consent':true}:{})};
    return (await this.accounts.find(filter).sort({createdAt:-1}).limit(q.limit).toArray()).map(d=>out<Account>(d)!);
  }
  async findAccounts(ids:string[]){
    return ids.length?(await this.accounts.find({_id:{$in:ids}}).toArray()).map(d=>out<Account>(d)!):[];
  }
  async countAccounts(q:{since?:Date;paid?:boolean;referred?:boolean}){
    return this.accounts.countDocuments({...(q.since?{createdAt:{$gte:q.since}}:{}),...(q.paid?{firstPaidAt:{$exists:true}}:{}),...(q.referred?{referredBy:{$exists:true}}:{})});
  }
  async heldTotals(){
    const [t]=await this.accounts.aggregate<{sessions:number;allowances:number}>([{$group:{_id:null,sessions:{$sum:'$balance'},
      allowances:{$sum:{$add:[{$ifNull:['$allowances.lesson',0]},{$ifNull:['$allowances.test',0]},{$ifNull:['$allowances.free',0]}]}}}}]).toArray();
    return {sessions:t?.sessions??0,allowances:t?.allowances??0};
  }
  async listDrives(q:{accountId?:string;owner?:string;since?:Date;limit:number}){
    const filter={...(q.accountId?{accountId:q.accountId}:{}),...(q.owner?{$or:[{owner:q.owner},{accountId:q.owner}]}:{}),...(q.since?{startedAt:{$gte:q.since}}:{})};
    return (await this.drives.find(filter).sort({startedAt:-1}).limit(q.limit).toArray()).map(d=>out<Drive>(d)!);
  }
  async referrers(){
    return this.accounts.aggregate<ReferrerCount>([{$match:{referredBy:{$exists:true}}},
      {$group:{_id:'$referredBy',joined:{$sum:1},paid:{$sum:{$cond:[{$ifNull:['$firstPaidAt',false]},1,0]}}}},
      {$sort:{joined:-1}},{$limit:500},{$project:{_id:0,referrerId:'$_id',joined:1,paid:1}}]).toArray();
  }
  async createTrial(){
    const doc={_id:randomUUID(),remaining:freshTrial(),createdAt:new Date()} as Doc<Trial>;
    await this.trialDocs.insertOne(doc);
    return out<Trial>(doc)!;
  }
  async getTrial(id:string){return out<Trial>(await this.trialDocs.findOne({_id:id}))}
  async moveTrial(id:string,mode:Mode,delta:-1|1){
    // (Atomic: two drives started at once cannot both use the last one.)
    const r=await this.trialDocs.updateOne({_id:id,...(delta<0?{[`remaining.${mode}`]:{$gte:1}}:{})},{$inc:{[`remaining.${mode}`]:delta}});
    return r.modifiedCount===1;
  }
  async saveVisitEvents(events:VisitEvent[]){if(events.length)await this.visits.insertMany(events.map(e=>({...e})))}
  async visitEvents(since:Date,limit:number){
    return (await this.visits.find({at:{$gte:since}},{projection:{_id:0}}).sort({at:1}).limit(limit).toArray()) as VisitEvent[];
  }
  async premiumDrives(since:Date){
    const q={paidFrom:'premium' as const,startedAt:{$gte:since}};
    const [started,completed]=await Promise.all([this.drives.countDocuments(q),this.drives.countDocuments({...q,status:'completed'})]);
    return {started,completed};
  }
  async driveCounts(since:Date){
    const rows=await this.drives.aggregate<{_id:{mode:Mode;status:DriveStatus;outcome?:DriveOutcome};n:number}>([{$match:{startedAt:{$gte:since},status:{$ne:'unpaid'}}},
      {$group:{_id:{mode:'$mode',status:'$status',outcome:'$outcome'},n:{$sum:1}}}]).toArray();
    const n=countDrives();
    for(const r of rows)addDrive(n,r._id,r.n);
    return n;
  }
}
