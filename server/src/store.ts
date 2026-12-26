import {randomUUID} from 'node:crypto';
import {MemorySupportStore,type SupportStore} from './supportStore.js';
import type {VisitEvent} from './analytics.js';

/**
 * What the service keeps: accounts, the append-only sessions ledger, drives (one consumed session each), sign-in
 * codes, rate-limit counters and flags for an admin to review. The Mongo store is used when hosted; the memory store
 * in tests and local development.
 */
/** Free drives of each kind (lesson, mock test, free drive) on a device's free try, without signing up. */
export const TRIAL_EACH=1;
/** A new free try: all of it left. */
export const freshTrial=():Record<Mode,number>=>({lesson:TRIAL_EACH,test:TRIAL_EACH,free:TRIAL_EACH});

export interface Account{
  id:string;
  /** Verified, lower case; null only for an Apple account that withheld it (not expected on first sign-in). */
  email:string|null;
  /** The email with Gmail dots and any +suffix removed: one free drive per person, whichever alias they use. */
  emailKey:string|null;
  googleSub?:string;
  appleSub?:string;
  referralCode:string;
  /** The account whose link brought this one (set once, at creation). */
  referredBy?:string;
  /** Sessions usable for any drive: the cached sum of the ledger's entries without a pot. */
  balance:number;
  /** Starter Pass allowances, one pot per mode (each used only for its own kind of drive). */
  allowances?:Partial<Record<Pot,number>>;
  createdAt:Date;
  /** First payment with money (not a 100% promo code): starts the referrer's reward. */
  firstPaidAt?:Date;
  starterBought?:boolean;
  /** Unlimited drives (an unlimited pass) until this moment. */
  unlimitedUntil?:Date;
  /** The ledger entries that have moved this account's balance or pass (the last APPLIED_KEPT): each moves it once. */
  applied?:string[];
  /** The Stripe subscriptions of renewing passes, with the pack each is for (their renewals extend `unlimitedUntil`). */
  subscriptions?:Array<{id:string;pack:string}>;
  /** The checkout that bought the Starter Pass (a second one is refunded, not granted). */
  starterCheckout?:string;
  /** The lessons finished (their ids), from any device: signing in brings them to a new one. */
  lessonsDone?:string[];
  /** Leaderboards: whether and how they show (board.ts). */
  board?:import('./board.js').BoardSettings;
  /** Whether they agreed to offers and news by email, when, and where they said so (never assumed: off until ticked). */
  marketing?:{consent:boolean;at:Date;source:'signup'|'account'};
}

/** What a drive is: the server decides from the scenario, never from what the browser says. */
export type Mode='lesson'|'test'|'free';
/** A Starter Pass allowance pot (absent on an entry: the general sessions balance). */
export type Pot=Mode;

export type LedgerType='purchase'|'promo'|'allowance'|'referral_free_drive'|'referral_bonus'|'consumed'|'drive_refund'|'refund'|'starter_duplicate'|'adjustment';

export interface LedgerEntry{
  id:string;
  product:'simulator';
  accountId:string;
  type:LedgerType;
  sessionsDelta:number;
  /** Which balance the delta moves: a Starter allowance pot, or (absent) the general sessions. */
  pot?:Pot;
  amountPence:number;
  currency:string;
  stripe?:{event?:string;checkoutSession?:string;paymentIntent?:string;paymentLink?:string;charge?:string};
  actor:'customer'|'system'|'stripe'|'admin';
  /** The admin's email, on an entry an admin recorded. */
  by?:string;
  reason:string;
  /** Unique: the same payment, drive or reward can never be recorded twice. */
  idempotencyKey:string;
  createdAt:Date;
  /** false: written, its balance or pass not known to be moved yet (told again, it is finished). Entries without it are done. */
  moved?:boolean;
}
/** How many of its latest entries an account keeps by id (`applied`): far more than can be under way at once. */
export const APPLIED_KEPT=50;
/** `pass`: the entry also gives unlimited drives, until what this makes of the end they have now. */
export interface AppendOptions{requireBalance?:boolean;pass?:(held:Date|undefined)=>Date}

export interface Drive{
  id:string;
  accountId:string;
  kind:string;
  scenario:string;
  startedAt:Date;
  /**
   * 'unpaid': not started, for want of a session. 'completed': driven to its end (a route finished, a lesson done, a
   * free drive driven its full minute and a half); 'ended': stopped before that (`outcome` says how).
   */
  status:DriveStatus;
  outcome?:DriveOutcome;
  endedAt?:Date;
  mode:Mode;
  /**
   * Where its session came from (a refund goes back there); 'admin': an ADMIN_EMAILS account's drive, uses none;
   * 'trial': the device's free try (the drive's accountId is then `trial:<id>`); 'premium': a verified Practical learner
   * Premium (Release 2), uses none.
   */
  paidFrom:Pot|'sessions'|'admin'|'trial'|'pass'|'premium';
  /** 'premium': the entitlement check that confirmed Practical Premium at its launch (premiumStore.ts). */
  entitlementCheck?:string;
  /**
   * Its session is taken when it is completed, not when it starts (true until then; drives started before that rule
   * have no `due` and were paid at the start).
   */
  due?:boolean;
  refunded?:boolean;
  /** How it went, as the app reported it when it ended (the learner's profile is made from these). */
  result?:DriveResult;
  /** The signed-in learner who drove it, also when it was on the device's free try (their profile shows it). */
  owner?:string;
}

/** A finished drive's result, summarised: a mock test's verdict and faults, a lesson's marks, the mark sheet's areas. */
export interface DriveResult{
  seconds?:number;
  test?:{passed:boolean;driving:number;serious:number;dangerous:number;finished:boolean};
  lesson?:{title:string;good:number;improve:number};
  areas?:Array<{label:string;driving:number;serious:number;dangerous:number}>;
  /** What kind of drive it was, for Practical's readiness score (simResults.ts). */
  about?:DriveAbout;
}
/** A Scenarios run, a mock test (and its level), a drill or lesson (its /practice/<focus>), or a free drive; the test
 * centre and route by their public names. */
export interface DriveAbout{mode:'test'|'drill'|'scenario'|'free';focus?:string;centre?:string;route?:string;level?:'easy'|'standard'|'test'}

export type DriveStatus='started'|'loaded'|'failed'|'completed'|'ended'|'unpaid';
export const DRIVE_OUTCOMES=['completed','collision','left-route','time-limit','abandoned'] as const;
export type DriveOutcome=typeof DRIVE_OUTCOMES[number];
/** Drives started in a period, by kind; how many failed to load, and how many of each kind were completed. */
export interface DriveCounts{lesson:number;test:number;free:number;failed:number;total:number;completed:Record<Mode,number>;
  /** Stopped before the end, by how. */
  ended:Partial<Record<DriveOutcome,number>>}

export interface LoginCode{
  id:string;
  email:string;
  tokenHash:string;
  codeHash:string;
  expiresAt:Date;
  usedAt?:Date;
  attempts:number;
  ref?:string;
}

/** A device's free try (no sign-up): TRIAL_EACH lessons, mock tests and free drives. */
export interface Trial{id:string;remaining:Record<Mode,number>;createdAt:Date}

export interface Flag{id:string;kind:string;data:Record<string,unknown>;createdAt:Date;resolvedAt?:Date;resolvedBy?:string;note?:string}

export type LedgerQuery={accountId?:string;paymentIntent?:string;type?:LedgerType;types?:LedgerType[];since?:Date;until?:Date};
/** Sign-ups through each referrer's link: how many joined, and how many of those have paid with money. */
export interface ReferrerCount{referrerId:string;joined:number;paid:number}

export type AccountQuery={id:string}|{email:string}|{emailKey:string}|{googleSub:string}|{appleSub:string}|{referralCode:string}|{subscription:string};

/** (Whether it is moved is the store's to say.) */
export type NewEntry=Omit<LedgerEntry,'id'|'createdAt'|'moved'>;
export interface Store{
  /** Support tickets, their messages and screenshots, and the notification outbox. */
  readonly support:SupportStore;
  /** Resolves if the database answers now. */
  ping():Promise<void>;
  findAccount(q:AccountQuery):Promise<Account|null>;
  /** Fails (null) if the email is already used. */
  createAccount(a:Omit<Account,'id'|'balance'|'createdAt'>):Promise<Account|null>;
  updateAccount(id:string,set:Partial<Omit<Account,'id'|'balance'>>):Promise<void>;
  /**
   * Marks the Starter Pass bought by this checkout: 'won' the first time, 'same' when it was this checkout already
   * (a replayed event), 'lost' when another checkout bought it before. Atomic.
   */
  claimStarter(accountId:string,checkoutSession:string):Promise<'won'|'same'|'lost'>;
  /** How many accounts this one's link brought in. */
  countReferred(referrerId:string):Promise<number>;
  /**
   * Records an entry and moves the balance (or the entry's pot) by its delta. 'duplicate': the idempotency key was
   * already recorded (nothing changes, unless it was stopped half-way, written but not moved: it is then finished). With `requireBalance` a debit happens only if what it comes from stays at or
   * above zero ('insufficient' if not).
   */
  appendLedger(e:NewEntry,opts?:AppendOptions):Promise<'ok'|'duplicate'|'insufficient'>;
  /** Oldest first. `since` inclusive, `until` exclusive. */
  ledger(q:LedgerQuery):Promise<LedgerEntry[]>;
  createDrive(d:Omit<Drive,'id'>):Promise<Drive>;
  getDrive(id:string):Promise<Drive|null>;
  updateDrive(id:string,set:Partial<Omit<Drive,'id'>>):Promise<void>;
  countDrives(q:{accountId:string;since:Date;refunded?:boolean}):Promise<number>;
  saveLoginCode(c:Omit<LoginCode,'id'>):Promise<LoginCode>;
  findLoginCode(q:{tokenHash:string}|{email:string}):Promise<LoginCode|null>;
  updateLoginCode(id:string,set:Partial<Omit<LoginCode,'id'>>):Promise<void>;
  /** Counts a hit in a fixed window; false once `max` is reached. */
  rateHit(key:string,windowMs:number,max:number):Promise<boolean>;
  flag(kind:string,data:Record<string,unknown>):Promise<void>;
  /** Newest first (at most 200). */
  flags(q?:{state?:'open'|'resolved'|'all'}):Promise<Flag[]>;
  /** false if there is no such flag or it was resolved already. */
  resolveFlag(id:string,by:string,note:string):Promise<boolean>;

  // ---- For the admin hub ----
  /** Newest first. `search`: part of the email, or an exact referral code or account id. */
  listAccounts(q:{search?:string;marketing?:boolean;limit:number}):Promise<Account[]>;
  findAccounts(ids:string[]):Promise<Account[]>;
  countAccounts(q:{since?:Date;paid?:boolean;referred?:boolean}):Promise<number>;
  /** Sessions and Starter Pass drives held by all accounts. */
  heldTotals():Promise<{sessions:number;allowances:number}>;
  /** Newest first. */
  /** Newest first; `owner`: the learner's drives, theirs or on a free try while signed in. */
  listDrives(q:{accountId?:string;owner?:string;since?:Date;limit:number}):Promise<Drive[]>;
  referrers():Promise<ReferrerCount[]>;
  /** A device's free try: TRIAL_EACH drives of each kind. */
  createTrial():Promise<Trial>;
  getTrial(id:string):Promise<Trial|null>;
  /** Uses (−1) or gives back (+1) one of a free try's drives; using is atomic and fails (false) when none is left. */
  moveTrial(id:string,mode:Mode,delta:-1|1):Promise<boolean>;
  driveCounts(since:Date):Promise<DriveCounts>;
  /** Practical Premium drives actually recorded since a moment (paidFrom 'premium'), and how many were completed. */
  premiumDrives(since:Date):Promise<{started:number;completed:number}>;
  /** Visits (analytics.ts): kept 400 days. */
  saveVisitEvents(events:VisitEvent[]):Promise<void>;
  /** Since then, oldest first, at most `limit`. */
  visitEvents(since:Date,limit:number):Promise<VisitEvent[]>;
}

export class MemoryStore implements Store{
  readonly support=new MemorySupportStore();
  async ping(){}
  private accounts=new Map<string,Account>();
  private entries:LedgerEntry[]=[];
  private drives=new Map<string,Drive>();
  private codes=new Map<string,LoginCode>();
  private rates=new Map<string,{until:number;n:number}>();
  private flagged:Flag[]=[];
  private trials=new Map<string,Trial>();
  private visits:VisitEvent[]=[];
  async createTrial(){const t:Trial={id:randomUUID(),remaining:freshTrial(),createdAt:new Date()};this.trials.set(t.id,t);return {...t,remaining:{...t.remaining}}}
  async getTrial(id:string){const t=this.trials.get(id);return t?{...t,remaining:{...t.remaining}}:null}
  async moveTrial(id:string,mode:Mode,delta:-1|1){
    const t=this.trials.get(id);
    if(!t||t.remaining[mode]+delta<0)return false;
    t.remaining[mode]+=delta;
    return true;
  }

  async findAccount(q:AccountQuery){
    const [k,v]=Object.entries(q)[0] as [string,string];
    const a=[...this.accounts.values()].find(x=>k==='subscription'?x.subscriptions?.some(s=>s.id===v):x[k as keyof Account]===v);
    return a?{...a,allowances:{...a.allowances}}:null;
  }
  async createAccount(a:Omit<Account,'id'|'balance'|'createdAt'>){
    if(a.email&&[...this.accounts.values()].some(x=>x.email===a.email))return null;
    const acc:Account={...a,id:randomUUID(),balance:0,createdAt:new Date()};
    this.accounts.set(acc.id,acc);
    return {...acc};
  }
  async updateAccount(id:string,set:Partial<Account>){
    const a=this.accounts.get(id);
    if(a)Object.assign(a,set);
  }
  async countReferred(referrerId:string){return [...this.accounts.values()].filter(a=>a.referredBy===referrerId).length}
  async claimStarter(accountId:string,checkoutSession:string){
    const a=this.accounts.get(accountId);
    if(!a)return 'lost' as const;
    if(a.starterCheckout)return a.starterCheckout===checkoutSession?'same' as const:'lost' as const;
    a.starterCheckout=checkoutSession;a.starterBought=true;
    return 'won' as const;
  }
  async appendLedger(e:NewEntry,opts:AppendOptions={}){
    const before=this.entries.find(x=>x.idempotencyKey===e.idempotencyKey);
    if(before){
      if(before.moved===false){await this.move(before,opts);await this.settle(before.id)}
      return 'duplicate' as const;
    }
    const a=this.accounts.get(e.accountId);
    if(!a)throw new Error('no such account');
    if(opts.requireBalance&&(e.pot?a.allowances?.[e.pot]??0:a.balance)+e.sessionsDelta<0)return 'insufficient' as const;
    const entry:LedgerEntry={...e,id:randomUUID(),createdAt:new Date(),...(opts.requireBalance?{}:{moved:false})};
    this.entries.push(entry);
    await this.move(entry,opts);
    if(entry.moved===false)await this.settle(entry.id);
    return 'ok' as const;
  }
  /** The entry's balance and pass, on the account once. */
  private move(e:LedgerEntry,opts:AppendOptions):void|Promise<void>{
    const a=this.accounts.get(e.accountId);
    if(!a||a.applied?.includes(e.id))return;
    if(e.pot)a.allowances={...a.allowances,[e.pot]:(a.allowances?.[e.pot]??0)+e.sessionsDelta};
    else a.balance+=e.sessionsDelta;
    if(opts.pass)a.unlimitedUntil=opts.pass(a.unlimitedUntil);
    a.applied=[...(a.applied??[]),e.id].slice(-APPLIED_KEPT);
  }
  private settle(id:string):void|Promise<void>{const e=this.entries.find(x=>x.id===id);if(e)e.moved=true}
  async ledger(q:LedgerQuery){
    return this.entries.filter(e=>(!q.accountId||e.accountId===q.accountId)&&(!q.paymentIntent||e.stripe?.paymentIntent===q.paymentIntent)&&(!q.type||e.type===q.type)
      &&(!q.types||q.types.includes(e.type))&&(!q.since||e.createdAt>=q.since)&&(!q.until||e.createdAt<q.until)).map(e=>({...e}));
  }
  async createDrive(d:Omit<Drive,'id'>){
    const drive={...d,id:randomUUID()};
    this.drives.set(drive.id,drive);
    return {...drive};
  }
  async getDrive(id:string){const d=this.drives.get(id);return d?{...d}:null}
  async updateDrive(id:string,set:Partial<Drive>){const d=this.drives.get(id);if(d)Object.assign(d,set)}
  async countDrives(q:{accountId:string;since:Date;refunded?:boolean}){
    return [...this.drives.values()].filter(d=>d.accountId===q.accountId&&d.startedAt>=q.since&&(q.refunded===undefined||!!d.refunded===q.refunded)).length;
  }
  async saveLoginCode(c:Omit<LoginCode,'id'>){
    const code={...c,id:randomUUID()};
    this.codes.set(code.id,code);
    return {...code};
  }
  async findLoginCode(q:{tokenHash:string}|{email:string}){
    const all=[...this.codes.values()].filter(c=>'tokenHash' in q?c.tokenHash===q.tokenHash:c.email===q.email);
    const latest=all.sort((a,b)=>b.expiresAt.getTime()-a.expiresAt.getTime())[0];
    return latest?{...latest}:null;
  }
  async updateLoginCode(id:string,set:Partial<LoginCode>){const c=this.codes.get(id);if(c)Object.assign(c,set)}
  async rateHit(key:string,windowMs:number,max:number){
    const now=Date.now(),r=this.rates.get(key);
    if(!r||r.until<=now){this.rates.set(key,{until:now+windowMs,n:1});return true}
    if(r.n>=max)return false;
    r.n++;return true;
  }
  async flag(kind:string,data:Record<string,unknown>){this.flagged.push({id:randomUUID(),kind,data,createdAt:new Date()})}
  async flags(q:{state?:'open'|'resolved'|'all'}={}){
    const state=q.state??'all';
    return this.flagged.filter(f=>state==='all'||(state==='open')===!f.resolvedAt).reverse().slice(0,200).map(f=>({...f}));
  }
  async resolveFlag(id:string,by:string,note:string){
    const f=this.flagged.find(x=>x.id===id);
    if(!f||f.resolvedAt)return false;
    Object.assign(f,{resolvedAt:new Date(),resolvedBy:by,note});
    return true;
  }
  private newest(){return [...this.accounts.values()].sort((a,b)=>b.createdAt.getTime()-a.createdAt.getTime())}
  async listAccounts(q:{search?:string;marketing?:boolean;limit:number}){
    const t=q.search?.trim().toLowerCase();
    return this.newest().filter(a=>!q.marketing||a.marketing?.consent).filter(a=>!t||a.email?.includes(t)||a.referralCode.toLowerCase()===t||a.id===t).slice(0,q.limit).map(a=>({...a,allowances:{...a.allowances}}));
  }
  async findAccounts(ids:string[]){return ids.flatMap(id=>{const a=this.accounts.get(id);return a?[{...a}]:[]})}
  async countAccounts(q:{since?:Date;paid?:boolean;referred?:boolean}){
    return [...this.accounts.values()].filter(a=>(!q.since||a.createdAt>=q.since)&&(!q.paid||!!a.firstPaidAt)&&(!q.referred||!!a.referredBy)).length;
  }
  async heldTotals(){
    let sessions=0,allowances=0;
    for(const a of this.accounts.values()){sessions+=a.balance;allowances+=Object.values(a.allowances??{}).reduce((n,v)=>n+(v??0),0)}
    return {sessions,allowances};
  }
  async listDrives(q:{accountId?:string;owner?:string;since?:Date;limit:number}){
    return [...this.drives.values()].filter(d=>(!q.accountId||d.accountId===q.accountId)&&(!q.owner||d.owner===q.owner||d.accountId===q.owner)&&(!q.since||d.startedAt>=q.since))
      .sort((a,b)=>b.startedAt.getTime()-a.startedAt.getTime()).slice(0,q.limit).map(d=>({...d}));
  }
  async referrers(){
    const by=new Map<string,ReferrerCount>();
    for(const a of this.accounts.values()){
      if(!a.referredBy)continue;
      const r=by.get(a.referredBy)??{referrerId:a.referredBy,joined:0,paid:0};
      r.joined++;if(a.firstPaidAt)r.paid++;
      by.set(a.referredBy,r);
    }
    return [...by.values()].sort((a,b)=>b.joined-a.joined);
  }
  async saveVisitEvents(events:VisitEvent[]){this.visits.push(...events.map(e=>({...e})))}
  async visitEvents(since:Date,limit:number){return this.visits.filter(e=>e.at>=since).sort((a,b)=>a.at.getTime()-b.at.getTime()).slice(0,limit)}
  async driveCounts(since:Date){
    const n=countDrives();
    for(const d of this.drives.values())if(d.startedAt>=since&&d.status!=='unpaid')addDrive(n,d,1);
    return n;
  }
  async premiumDrives(since:Date){
    const all=[...this.drives.values()].filter(d=>d.paidFrom==='premium'&&d.startedAt>=since);
    return {started:all.length,completed:all.filter(d=>d.status==='completed').length};
  }
}

export const countDrives=():DriveCounts=>({lesson:0,test:0,free:0,failed:0,total:0,completed:{lesson:0,test:0,free:0},ended:{}});
export function addDrive(n:DriveCounts,d:Pick<Drive,'mode'|'status'|'outcome'>,count:number):void{
  n.total+=count;n[d.mode]+=count;
  if(d.status==='failed')n.failed+=count;
  if(d.status==='completed')n.completed[d.mode]+=count;
  if(d.status==='ended')n.ended[d.outcome??'abandoned']=(n.ended[d.outcome??'abandoned']??0)+count;
}
