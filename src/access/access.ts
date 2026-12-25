/**
 * Paid access: where the app is hosted with its accounts service (access.json says `gate: true`), each lesson, mock
 * test or free drive completed uses one session. This signs the driver in (Google, Apple, or a code by email),
 * sells sessions through Stripe Payment Links and shows the balance and invite link. Without access.json (the
 * preview copies) nothing is gated.
 */
type Pot='lesson'|'test'|'free';
type Pack={id:string;label:string;price:string;description:string;sessions:number;allowances:Partial<Record<Pot,number>>;starter:boolean;onSale:boolean;
  /** Staging: shown as it will be live, bought on the live site. */
  preview?:boolean;
  deal?:string;sticker?:string;
  unlimited?:{days?:number;monthly?:boolean};saleEnds?:string};
type Config={gate:boolean;googleClientId:string|null;mapsKey?:string|null;appleServicesId:string|null;appleRedirect:string;packs:Pack[];devCheckout:boolean;signInFirst?:boolean;leaderboard?:boolean;streetPhotos?:boolean;
  /** Practical Premium (Release 2), only where it is on: the scenarios open first to it. */
  practicalPremium?:{premiumFirst:string[]}};
/** The learner's Practical link and what Practical says now ('unconfirmed': it could not be asked). */
type Practical={linked:boolean;premium:'confirmed'|'inactive'|'unconfirmed'|null};
/** What the learner chose when Premium could not be confirmed. */
type PremiumChoice='session'|'retry'|'cancel';
/** The device's free try (no sign-up): what is left of its lessons, mock tests and free drives (FREE_EACH of each). */
type Trial=Record<Pot,number>;
type Me=({signedIn:false}|{signedIn:true;id:string;email:string|null;balance:number;allowances:Record<Pot,number>;starterBought:boolean;referralCode:string;invited:number;rewarded:number;admin?:boolean;
  /** An unlimited pass: every drive until then (ISO), or null. */
  unlimitedUntil?:string|null;
  lessonsDone?:string[];
  marketing?:boolean;
  history:Array<{type:string;sessions:number;amountPence:number;reason:string;at:string}>})&{trial?:Trial};
/** A drive the server has started (its session used). */
export type PaidDrive={id:string};
/** How a finished drive went, for the learner's profile (the server keeps it with the drive). */
export interface DriveSummary{seconds:number;test?:{passed:boolean;driving:number;serious:number;dangerous:number;finished:boolean};
  lesson?:{title:string;good:number;improve:number};areas?:Array<{label:string;driving:number;serious:number;dangerous:number}>;
  /** What kind of drive it was, for Practical's readiness score (server/src/simResults.ts). */
  about?:{mode:'test'|'drill'|'scenario'|'free';focus?:string;centre?:string;route?:string;level?:'easy'|'standard'|'test'}}
/**
 * What the account screen is for: the account itself; signing up once the free try of a kind is used ("save your
 * progress", then the drive carries on); or the paywall, the packs from the Starter Pass up.
 */
type Mode='account'|'save'|'paywall';

const byId=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const store={
  get:(k:string)=>{try{return localStorage.getItem(k)}catch{return null}},
  set:(k:string,v:string|null)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{/* kept for this visit only */}}
};
const REF_KEY='dp.referral.v1',BUY_KEY='dp.buying.v1';
/** While the accounts service is starting, it is asked again this often. */
const RETRY_MS=4000;
/** After this long it is no longer called "starting up". */
const TROUBLE_MS=60_000;
/**
 * The way back for someone who came from the Practical app (?from=practical, remembered for the visit): to the address
 * it gave (?back=, only on drivingpractice.live), or else the page before this one. Null for everyone else.
 */
function practicalBack():(()=>void)|null{
  const q=new URLSearchParams(location.search);
  let from:string|null=null,back:string|null=null;
  try{
    if(q.get('from')==='practical'){sessionStorage.setItem('dp.from','practical');if(q.get('back'))sessionStorage.setItem('dp.back',q.get('back')!)}
    from=sessionStorage.getItem('dp.from');back=sessionStorage.getItem('dp.back');
  }catch{from=q.get('from');back=q.get('back')}
  if(from!=='practical')return null;
  let to:URL|null=null;
  try{to=back?new URL(back):null}catch{/* not an address */}
  const safe=to&&to.protocol==='https:'&&/(^|\.)drivingpractice\.live$/.test(to.hostname)?to.href:null;
  return ()=>{if(safe)location.href=safe;else history.back()};
}
/** What a drive is, from its scenario (as the server decides it). */
const modeOf=(scenario:string):Pot=>scenario.endsWith('-mock-test')?'test':scenario.endsWith('-lesson')?'lesson':'free';
const POT_NAME:Record<Pot,string>={lesson:'lesson',test:'mock test',free:'free drive'};
/** Free drives of each kind on a device's free try (the server's TRIAL_EACH decides; this is for the wording). */
const FREE_EACH=1;
/** A free try's drives by kind, as said to the learner: one, and more than one. */
const TRY_NAME:Record<Pot,[string,string]>={lesson:['free lesson','free lessons'],test:['free mock test','free mock tests'],free:['free drive','free drives']};
/** "3 free lessons", "1 free drive". */
const cap=(t:string)=>t[0]!.toUpperCase()+t.slice(1);
const freeCount=(k:Pot,n:number)=>`${n} ${TRY_NAME[k][n===1?0:1]}`;
/** What unlocks more drives for free, said where the free ones run out. */
const INVITE_UNLOCK='Invite a friend: you both get 2 free drives.';
/** Everything the account can start: general sessions plus Starter allowances. */
const total=(me:Me)=>me.signedIn?me.balance+me.allowances.lesson+me.allowances.test+me.allowances.free:0;
/** The end of an unlimited pass still running, or null. */
const unlimitedUntil=(me:Me):Date|null=>me.signedIn&&me.unlimitedUntil&&Date.parse(me.unlimitedUntil)>Date.now()?new Date(me.unlimitedUntil):null;
/** "27 Nov". */
const day=(d:Date|string)=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short'});

/** No answer for this long is no connection (the app says so, and the learner tries again). */
const API_MS=20_000;
async function api<T>(path:string,body?:unknown):Promise<{status:number;data:T|null}>{
  try{
    const res=await fetch(`/api/${path}`,{method:body===undefined?'GET':'POST',credentials:'same-origin',signal:AbortSignal.timeout(API_MS),
      headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
    return {status:res.status,data:await res.json().catch(()=>null) as T|null};
  }catch{return {status:0,data:null}}
}
const loadScript=(src:string)=>new Promise<void>((ok,fail)=>{
  if(document.querySelector(`script[src="${src}"]`))return ok();
  const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>ok();s.onerror=()=>fail(new Error(src));document.head.append(s);
});

/** The paid app's own addresses. */
const PAID_HOSTS=new Set(['vr.drivingpractice.live','staging.drivingpractice.live']);

import {lessonsDone,mergeLessonsDone} from '../lessons/progress';
import {inApp} from '../app/inApp';
import {DriveReports} from './driveReports';
import {renderProfile,type Profile} from './profileView';
import {renderBoard,ordinal,type Board} from './boardView';

export class Access{
  /** Whether drives need sessions here. */
  gate=false;
  private config:Config|null=null;
  me:Me={signedIn:false};
  /** Called whenever the balance or sign-in changes (the home screen shows it). */
  onChange:()=>void=()=>{};
  /** Signed in (or up) during this visit. */
  onSignIn:()=>void=()=>{};
  private checked=false;
  private mode:Mode='account';
  /** Practical Premium (Release 2): null where it is off, or until it is known. */
  practical:Practical|null=null;
  /** The drive that sent the learner here to sign up or buy, and its kind: started again once it can be. */
  private pending:{pot:Pot;again:()=>void}|null=null;

  async init():Promise<void>{
    const local=await fetch('./access.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null) as {gate?:boolean}|null;
    // Gated where the file says so, always on the paid addresses (blocking the file does not open them), and, if the
    // file cannot be read, wherever the accounts service answers. A preview copy ships {"gate":false} (the hosted
    // deploy writes {"gate":true} over it).
    let gated=!!local?.gate||PAID_HOSTS.has(location.hostname)||/\.hostless\.app$/.test(location.hostname);
    if(!gated&&!local){const cfg=await api<Config>('config');gated=cfg.status===200&&cfg.data?.gate===true}
    if(!gated)return;
    this.gate=true;
    // A referral link (?ref=CODE) is kept until sign-in; the return from sign-in or checkout says what happened.
    const params=new URLSearchParams(location.search);
    const ref=params.get('ref');
    if(ref&&/^[A-Za-z0-9]{4,20}$/.test(ref))store.set(REF_KEY,ref.toUpperCase());
    const signin=params.get('signin'),checkout=params.get('checkout');
    // (Back from consenting at Practical: the one-time state and code, finished below once signed in.)
    const linking=params.get('practical')==='done'?{state:params.get('state')??'',code:params.get('code')??''}:null;
    if(ref||signin||checkout||linking){for(const k of ['ref','signin','checkout','practical','state','code'])params.delete(k);history.replaceState(null,'',`${location.pathname}${params.size?`?${params}`:''}${location.hash}`)}
    this.wire();
    this.config=await this.untilReady();
    byId('board-home').hidden=!this.boardOn;
    byId('account-board').hidden=!this.boardOn;
    await this.refresh();
    byId('account-chip').hidden=false;
    void this.tellAgain();
    addEventListener('online',()=>void this.tellAgain());
    if(signin==='expired'||signin==='failed')this.open(signin==='expired'?'That sign-in link has expired or was used already: ask for a new code.':'Sign-in did not finish. Please try again.');
    else if(signin==='done')this.open();
    if(checkout)void this.awaitPayment();
    if(linking)void this.finishLink(linking.state,linking.code);
    else void this.loadPractical();
  }

  /**
   * Waits for the accounts service: its config and the account must both be answered properly. Until then the
   * "starting up" screen covers the app, asking again every few seconds and whenever Retry is pressed; it is never
   * left to fail on a half-read config.
   */
  private async untilReady():Promise<Config>{
    const screen=byId('starting-up'),retry=byId<HTMLButtonElement>('starting-retry'),checking=byId('starting-checking');
    let shownAt=0;
    for(;;){
      checking.textContent=shownAt?'Checking again…':'';
      const [cfg,me]=await Promise.all([api<Config>('config'),api<Me>('me')]);
      if(cfg.status===200&&cfg.data&&Array.isArray(cfg.data.packs)&&me.status===200&&me.data){screen.hidden=true;return cfg.data}
      if(!shownAt){
        shownAt=Date.now();
        byId('starting-title').textContent='The simulator is starting up';
        byId('starting-text').textContent='Try again in a moment.';
        const back=practicalBack(),link=byId<HTMLAnchorElement>('starting-back');
        link.hidden=!back;
        if(back)link.onclick=back;
      }else if(Date.now()-shownAt>=TROUBLE_MS){
        // Not a start-up any more: said plainly, with what the learner most wants to know.
        byId('starting-title').textContent='We are having trouble right now';
        byId('starting-text').textContent='Your account and passes are safe. Please try again later.';
      }
      screen.hidden=false;retry.disabled=false;checking.textContent='';
      await new Promise<void>(next=>{
        const timer=setTimeout(go,RETRY_MS);
        function go(){clearTimeout(timer);retry.onclick=null;retry.disabled=true;next()}
        retry.onclick=go;
      });
    }
  }

  // ---- Practical Premium (Release 2: only where the server has it on) ----

  /** Whether the leaderboards are on here (the service's LEADERBOARD switch). */
  get boardOn():boolean{return !!this.config?.leaderboard}
  /** Street photos: the server has a Mapillary token. */
  get streetPhotosOn():boolean{return !!this.config?.streetPhotos}
  /** Whether Practical Premium is on here. */
  get premiumOn():boolean{return !!this.config?.practicalPremium}
  /** The Google Maps browser key for the 3D place preview, where the service has one. */
  get mapsKey():string|null{return this.config?.mapsKey??null}
  /** Whether a scenario opens first to Practical Premium learners. */
  premiumFirst(scenario:string):boolean{return !!this.config?.practicalPremium?.premiumFirst.includes(scenario)}

  /** The learner's link and what Practical says now. */
  async loadPractical():Promise<void>{
    if(!this.premiumOn||!this.me.signedIn){this.practical=null;return}
    const r=await api<Practical>('practical/status');
    this.practical=r.status===200&&r.data?r.data:{linked:false,premium:null};
    this.render();this.onChange();
  }
  /** To Practical, to sign in there and allow the link (it comes back with ?practical=done). */
  private async startLink(){
    const r=await api<{authorizeUrl:string}>('practical/link',{});
    if(r.status===200&&r.data?.authorizeUrl){location.assign(r.data.authorizeUrl);return}
    this.open('Practical could not be reached. Please try again.');
  }
  private async finishLink(state:string,code:string){
    const r=await api<{linked?:boolean;error?:string}>('practical/link/finish',{state,code});
    await this.loadPractical();
    this.open(r.status===200?undefined:r.data?.error==='taken'?'That Practical account is linked to another Driving Practice account.'
      :'Linking did not finish. Please try again.');
  }
  private async unlink(){
    const r=await api('practical/unlink',{});
    await this.loadPractical();
    if(r.status!==200)this.open('Unlinking did not finish. Please try again.');
  }
  /** The account screen's line for it. */
  private practicalLine():string{
    const p=this.practical;
    if(!p?.linked)return '';
    return p.premium==='confirmed'?'Practical Premium: unlimited drives':p.premium==='unconfirmed'?'Practical Premium could not be confirmed':'Practical account linked';
  }
  /** Premium could not be confirmed for a drive: asks whether to use a session instead (only where there is one). */
  private askPremium():Promise<PremiumChoice>{
    const box=byId('premium-prompt'),session=byId<HTMLButtonElement>('premium-use-session');
    session.hidden=total(this.me)<=0;
    box.hidden=false;
    return new Promise(done=>{
      const pick=(c:PremiumChoice)=>()=>{box.hidden=true;for(const [id,f] of handlers)byId(id).removeEventListener('click',f);done(c)};
      const handlers:Array<[string,()=>void]>=[['premium-use-session',pick('session')],['premium-retry',pick('retry')],['premium-cancel',pick('cancel')]];
      for(const [id,f] of handlers)byId(id).addEventListener('click',f);
      (session.hidden?byId('premium-retry'):session).focus();
    });
  }

  private get ref(){return store.get(REF_KEY)}

  async refresh():Promise<void>{
    const r=await api<Me>('me'),was=this.me.signedIn;
    if(r.data)this.me=r.data;
    // Signed in on this visit (not already signed in when the app opened).
    if(this.checked&&!was&&this.me.signedIn)this.onSignIn();
    // Ticked "Email me offers" when signing in: recorded once they are signed in.
    const now=this.me as Me;
    if(!was&&now.signedIn&&!now.marketing&&byId<HTMLInputElement>('signup-marketing').checked){
      await api('me/marketing',{consent:true,source:'signup'});now.marketing=true;
    }
    if(r.data)this.checked=true;
    if(this.me.signedIn){store.set(REF_KEY,null);await this.syncProgress()}
    this.render();
    this.onChange();
    this.carryOn();
    // (Signed in on the account screen: their profile.)
    if(this.me.signedIn&&this.mode==='account'&&!byId('screen-account').hidden)void this.loadProfile();
  }

  /** Progress both ways: the account's lessons come to this device, and this device's go to the account. */
  async syncProgress():Promise<void>{
    if(!this.gate||!this.me.signedIn)return;
    mergeLessonsDone(this.me.lessonsDone??[]);
    const local=lessonsDone(),saved=this.me.lessonsDone??[];
    if(local.some(l=>!saved.includes(l))){
      const r=await api<{lessonsDone:string[]}>('progress',{lessons:local});
      if(r.data)this.me.lessonsDone=r.data.lessonsDone;
    }
  }

  /** Whether a drive of this kind can start now. */
  private canStart(pot:Pot):boolean{
    if((this.me.trial?.[pot]??0)>0)return true;
    // (Linked to Practical: the server asks Practical at launch, so it decides.)
    return this.me.signedIn&&(!!this.me.admin||!!unlimitedUntil(this.me)||total(this.me)>0||!!this.practical?.linked);
  }

  /** After signing up or paying: the drive that was waiting starts; signed up with nothing to drive on, the paywall. */
  private carryOn(){
    if(!this.me.signedIn||byId('screen-account').hidden)return;
    if(this.pending&&this.canStart(this.pending.pot)){const {again}=this.pending;this.pending=null;this.close();again();return}
    if(this.mode==='save')this.open(undefined,this.pending||(!this.me.admin&&!unlimitedUntil(this.me)&&total(this.me)===0)?'paywall':'account');
  }

  /** Signed in (the Me tab's rows that need an account show only then). */
  get signedIn():boolean{return this.me.signedIn}
  /** The signed-in account's email ('' when signed out). */
  get email():string{return this.me.signedIn?this.me.email??'':''}
  /** The Me tab's drives line: what can be started now, said plainly (null where drives are not counted). */
  drivesLine():string|null{
    if(!this.gate)return null;
    if(!this.me.signedIn){const left=this.freeLeft();return left?`${left} free drive${left===1?'':'s'} left`:'Free drives used'}
    if(this.unlimitedNow)return 'Unlimited';
    const n=total(this.me);return `${n} drive${n===1?'':'s'} left`;
  }
  /** Opens the account screen at one of its sections (the Me tab's rows). */
  openAt(section:'profile'|'history'):void{
    if(!this.me.signedIn){this.open();return}
    this.open();
    const target=section==='history'?byId('account-history').closest('details')!:byId('profile');
    if(target instanceof HTMLDetailsElement)target.open=true;
    requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  }

  /** The free try still on this device, for someone not signed in (0 where nothing is gated). */
  freeLeft():number{
    if(!this.gate||this.me.signedIn)return 0;
    return (['lesson','test','free'] as const).reduce((n,k)=>n+Math.max(0,this.me.trial?.[k]??0),0);
  }

  /** The whole free try when none of it is used (for the home screen's "Your first 9 drives are free"). */
  readonly freeTotal=3*FREE_EACH;
  /** The free drives of one kind left on this device. */
  freeOf(pot:Pot):number{return Math.max(0,this.me.trial?.[pot]??0)}

  /** Whether a drive here would use the device's free try (paid drives, nothing bought or signed out, not an admin). */
  private onFreeTry():boolean{return this.gate&&(!this.me.signedIn&&!this.config?.signInFirst||this.me.signedIn&&(!this.me.admin&&!unlimitedUntil(this.me)&&total(this.me)===0))}
  /**
   * The free try of one kind on this device: 'free' (still there), 'used', or null where it is not what a drive would
   * use. The home screen's cards show it, so nobody tries for a second free one and thinks the app is not working.
   */
  tryState(pot:Pot):'free'|'used'|null{
    if(!this.onFreeTry())return null;
    return (this.me.trial?.[pot]??0)>0?'free':'used';
  }
  /** The other kinds still free on this device, said plainly ('' if none). */
  private stillFree(except:Pot):string{
    const left=(['free','lesson','test'] as const).filter(k=>k!==except&&(this.me.trial?.[k]??0)>0).map(k=>freeCount(k,this.me.trial![k]));
    if(!left.length)return '';
    return `Your ${left.join(' and ')} ${left.length>1||!left[0]!.startsWith('1 ')?'are':'is'} still there.`;
  }

  /** Invite a friend (the home screen's card): signed in, share the link at once; otherwise sign in, then the account screen has it. */
  invite():void{
    if(!this.me.signedIn){this.open();return}
    this.open();
    byId('invite-share').click();
  }

  /** The offer on sale now for the home screen's banner (the Black Friday pass while it is sold), or null. */
  offer():{price:string}|null{
    // (Not for someone whose pass is running, or whose Practical Premium is confirmed: nothing to buy.)
    // (Inside the Practical app nothing is sold: no offer, no price.)
    if(this.unlimitedNow||inApp())return null;
    const p=this.gate?this.config?.packs?.find(x=>x.id==='black-friday-week'&&(x.onSale||x.preview)):undefined;
    return p?{price:p.price}:null;
  }

  /** The passes: the paywall, or for someone not signed in, signing up first (the paywall follows). */
  viewPasses():void{this.open(undefined,!this.me.signedIn?'save':this.unlimitedNow?'account':'paywall')}

  /** Unlimited drives now: a pass running, or Practical Premium confirmed (checked again at every launch). */
  private get unlimitedNow():boolean{return !!unlimitedUntil(this.me)||this.practical?.premium==='confirmed'}

  /** A line for the exercise screen under Start, for the drive about to start. */
  note(scenario:string|null):string{
    if(!this.gate)return '';
    const pot=scenario?modeOf(scenario):null;
    const left=pot?this.me.trial?.[pot]??0:0;
    if(!this.me.signedIn&&this.config?.signInFirst)return 'Sign in to start';
    if(!this.me.signedIn)return pot&&left>0?`${left===1&&FREE_EACH===1?`Your ${TRY_NAME[pot][0]}`:`${cap(TRY_NAME[pot][0])} ${Math.max(1,FREE_EACH-left+1)} of ${Math.max(FREE_EACH,left)}`}: no sign-up needed, used if you complete it`
      :pot?`You have used your ${TRY_NAME[pot][FREE_EACH===1?0:1]}. ${this.stillFree(pot)||INVITE_UNLOCK}`:'Sign in to start: a completed drive uses one session.';
    if(this.me.admin)return 'Admin: drives do not use sessions';
    if(scenario&&this.premiumFirst(scenario)&&this.practical?.premium!=='confirmed')return 'Opens first to Practical Premium learners';
    if(this.practical?.premium==='confirmed')return 'Practical Premium: unlimited';
    const until=unlimitedUntil(this.me);
    if(until)return until.getUTCFullYear()>=9999?'Unlimited':`Unlimited until ${day(until)}`;
    const n=total(this.me);
    if(n>0)return `Uses 1 session if you complete it · you have ${n}`;
    if(pot&&left>0)return `Uses one of your ${freeCount(pot,left)}`;
    const rest=pot?this.stillFree(pot):'';
    return pot&&rest?`You have used your ${TRY_NAME[pot][FREE_EACH===1?0:1]}. ${rest}`:`No drives left. ${INVITE_UNLOCK}`;
  }

  /**
   * Before a drive: false if it cannot start (the account screen opens to sign in or buy); otherwise the drive whose
   * session was used (null where nothing is gated).
   */
  async begin(kind:string,scenario:string,again?:()=>void,useSession=false):Promise<PaidDrive|null|false>{
    if(!this.gate)return null;
    const pot=modeOf(scenario);
    // Signed out with this kind's free try used: sign up (progress saved), then the drive carries on. Signed in with
    // nothing to drive on: the paywall. Admins drive without sessions (the server checks it too).
    const stop=(reason?:string)=>{this.pending=again?{pot,again}:null;this.open(reason,this.me.signedIn?'paywall':'save');return false as const};
    if(!this.canStart(pot))return stop();
    const r=await api<{driveId:string;balance:number;error?:string;premium?:boolean}>('drives',{kind,scenario,...(useSession?{useSession:true}:{})});
    if(r.status===200&&r.data){void this.refresh();return {id:r.data.driveId}}
    // Practical Premium could not be confirmed: nothing is used unless the learner says so.
    if(r.status===409&&r.data?.error==='premium-unconfirmed'){
      const choice=await this.askPremium();
      if(choice==='cancel')return false;
      return this.begin(kind,scenario,again,choice==='session');
    }
    // Open first to Practical Premium learners: the account screen, where the link is.
    if(r.status===403&&r.data?.error==='premium-first'){await this.loadPractical();this.open('This drive opens first to Practical Premium learners.');return false}
    if(r.status===401){await this.refresh();return stop()}
    if(r.status===402){await this.refresh();return stop()}
    // The accounts service is starting (its database is not answering): the starting-up screen, until it is back.
    if(r.status===503){await this.untilReady();await this.refresh();return false}
    // (Too many new free tries from this connection today: the try itself was not used.)
    if(r.status===429)return stop('Too many free tries from this connection today. Sign up to keep driving.');
    this.open('Driving Practice could not be reached. Check your connection and try again.');
    return false;
  }

  /**
   * How the drive went: one that failed to load gives its session back; 'completed' only when driven to its end
   * ('ended' otherwise, with how: exited, a crash, out of time).
   */
  report(drive:PaidDrive|null,status:'loaded'|'failed'|'completed'|'ended',outcome?:string,result?:DriveSummary):void{
    if(!drive)return;
    if(status==='loaded'){void api(`drives/${drive.id}/loaded`,{});return}
    // (A completed drive has just used its session: the balance is shown again.)
    void this.reports.tell({id:drive.id,status,...(outcome?{outcome}:{}),...(result?{result}:{})}).then(told=>{if(told&&status!=='ended')void this.refresh()});
  }
  private readonly reports=new DriveReports(async r=>(await api(`drives/${r.id}/${r.status}`,{...(r.outcome?{outcome:r.outcome}:{}),...(r.result?{result:r.result}:{})})).status);
  /** Drives that ended without a connection, told now. */
  private async tellAgain():Promise<void>{if(await this.reports.flush())await this.refresh()}

  // ---- The account screen ----

  open(reason?:string,mode:Mode='account'):void{
    this.mode=mode;
    if(mode==='account')this.pending=null;
    const screen=byId('screen-account');
    screen.dataset['mode']=mode;
    byId('account-title').textContent=mode==='save'&&!this.config?.signInFirst?'Sign up to save your progress':'Sign in';
    byId('code-send').textContent=mode==='save'?'Continue driving':'Sign in';
    byId('account-main-title').textContent=mode==='paywall'?(inApp()?'Included in Premium':'Keep driving'):'Your drives';
    screen.hidden=false;
    byId('account-reason').textContent=reason??'';byId('account-reason').hidden=!reason;
    byId('account-note').textContent=this.me.signedIn&&reason?reason:'';
    this.render();
    if(!this.me.signedIn)void this.providers();
    if(mode==='account'){void this.loadProfile();void this.loadPractical()}
  }

  /** The learner's profile under their drives (account view only, signed in). */
  private async loadProfile(){
    const box=byId('profile');
    if(!this.me.signedIn){box.hidden=true;return}
    const r=await api<Profile>('profile');
    if(r.status===200&&r.data)renderProfile(box,this.boardOn?r.data:{...r.data,badge:null});
    if(!this.boardOn)return;
    const b=await api<Board>('board');
    const rank=byId('account-board-rank');
    rank.textContent=b.status===200&&b.data?.me?ordinal(b.data.me.rank):'';
  }

  /** The leaderboard screen: a first-time intro, then the board (signing in first when needed). */
  openBoard():void{
    if(!this.boardOn)return;
    byId('screen-board').hidden=false;
    let seen=false;try{seen=localStorage.getItem('board-intro')==='1'}catch{}
    byId('board-intro').hidden=seen;
    if(seen)void this.loadBoard();else byId('board').hidden=true;
  }
  private continueBoard(){
    try{localStorage.setItem('board-intro','1')}catch{}
    byId('board-intro').hidden=true;
    if(!this.me.signedIn){byId('screen-board').hidden=true;this.open();return}
    void this.loadBoard();
  }

  /** The leaderboard for the learner's test centre, with their own settings. */
  private boardScope='';
  private async loadBoard(){
    const box=byId('board');
    if(!this.me.signedIn){box.hidden=true;byId('board-scope').hidden=true;byId('board-intro').hidden=false;return}
    byId('board-scope').hidden=false;
    const r=await api<Board>(this.boardScope?`board?centre=${this.boardScope}`:'board');
    if(r.status!==200||!r.data)return;
    renderBoard(box,r.data,async s=>{
      const saved=await api<{ok?:boolean;error?:string}>('board/me',s);
      if(saved.status===200){void this.loadBoard();return null}
      return saved.data?.error==='school'?'That driving school name cannot be used.':'Choose a name of 2 to 24 letters or numbers (no rude words).';
    },()=>{byId('screen-board').hidden=true;this.close();document.querySelector<HTMLElement>('[data-drive-mode="test"]')?.click()},
    text=>this.share(text,'.board-share'));
  }
  close():void{byId('screen-account').hidden=true;this.pending=null}

  private wire(){
    byId('account-chip').addEventListener('click',()=>this.open());
    // Admin: the simulation's load-time options (read from the address when the page loads, so changing one reloads).
    for(const select of document.querySelectorAll<HTMLSelectElement>('[data-sim-option]')){
      const key=select.dataset['simOption']!;
      select.value=new URLSearchParams(location.search).get(key)??'';
      select.addEventListener('change',()=>{
        const url=new URL(location.href);
        if(select.value)url.searchParams.set(key,select.value);else url.searchParams.delete(key);
        location.assign(url);
      });
    }
    byId('account-close').addEventListener('click',()=>this.close());
    byId<HTMLInputElement>('account-marketing').addEventListener('change',e=>{
      const consent=(e.target as HTMLInputElement).checked;
      void api('me/marketing',{consent,source:'account'}).then(()=>{if(this.me.signedIn)this.me.marketing=consent});
    });
    byId('board-close').addEventListener('click',()=>{byId('screen-board').hidden=true});
    byId('board-continue').addEventListener('click',()=>this.continueBoard());
    for(const tab of byId('board-scope').querySelectorAll<HTMLButtonElement>('button'))tab.addEventListener('click',()=>{
      this.boardScope=tab.dataset['scope']??'';
      for(const t of byId('board-scope').querySelectorAll('button'))t.setAttribute('aria-selected',String(t===tab));
      void this.loadBoard();
    });
    byId('account-board').addEventListener('click',()=>{this.close();this.openBoard()});
    byId('board-home').addEventListener('click',()=>this.openBoard());
    let email='';
    byId('email-form').addEventListener('submit',e=>{
      e.preventDefault();
      email=byId<HTMLInputElement>('email-input').value.trim();
      const status=byId('signin-status');
      status.textContent='Sending…';
      void api<{result:string}>('auth/email',{email,...(this.ref?{ref:this.ref}:{})}).then(r=>{
        if(r.status===200){byId('code-form').hidden=false;byId<HTMLInputElement>('code-input').focus();status.textContent=`We emailed a 6-digit code to ${email}. Type it here (or open the link in the email on this device). Check spam if it is not there in a minute.`}
        else status.textContent=r.status===400?'That email address does not look right.':r.status===429?'Too many codes asked for: wait a few minutes and try again.':'Could not send the code. Check your connection and try again.';
      });
    });
    byId('code-form').addEventListener('submit',e=>{
      e.preventDefault();
      const code=byId<HTMLInputElement>('code-input').value.replace(/\D/g,'');
      void api('auth/email/code',{email,code}).then(async r=>{
        if(r.status===200){byId('signin-status').textContent='';await this.refresh()}
        else byId('signin-status').textContent='That code is wrong or has expired. Check it, or ask for a new one.';
      });
    });
    byId('apple-button').addEventListener('click',()=>void this.appleSignIn());
    byId('account-signout').addEventListener('click',()=>void api('auth/logout',{}).then(()=>this.refresh()));
    byId('practical-link').addEventListener('click',()=>void this.startLink());
    byId('practical-unlink').addEventListener('click',()=>void this.unlink());
    byId('invite-share').addEventListener('click',()=>{
      this.share('Practise for your driving test on real UK streets. You get 2 free drives with my link:','#invite-share');
    });
  }

  /** Shares `text` with the learner's invite link (the phone's share sheet, or copied where there is none). */
  private share(text:string,button:string){
    const link=`${location.origin}${location.pathname}?ref=${this.me.signedIn?this.me.referralCode:''}`;
    const nav=navigator as Navigator&{share?:(d:{title:string;text:string;url:string})=>Promise<void>};
    if(nav.share)void nav.share({title:'Driving Practice',text,url:link}).catch(()=>{});
    else void navigator.clipboard?.writeText(`${text} ${link}`).then(()=>{const b=document.querySelector(button);if(b)b.textContent='Copied'}).catch(()=>{/* not allowed: the link is there to copy */});
  }

  private render(){
    const me=this.me,signedIn=me.signedIn;
    byId('account-signin').hidden=signedIn;
    byId('account-main').hidden=!signedIn;
    byId('account-invited').hidden=signedIn||!this.ref;
    // The free try, while any of it is left on this device.
    const left=(['lesson','test','free'] as const).filter(k=>(me.trial?.[k]??0)>0);
    byId('trial-note').hidden=signedIn||!left.length||this.mode==='save';
    const counts=left.map(k=>freeCount(k,me.trial![k]));
    byId('trial-note').textContent=left.length===3&&left.every(k=>me.trial![k]>=FREE_EACH)?`No sign-up needed to try: ${counts[0]}, ${counts[1]} and ${counts[2]} on this device.`
      :`Still free to try on this device, no sign-up needed: ${counts.slice(0,-1).join(', ')}${counts.length>1?' and ':''}${counts.at(-1)}.`;
    // "or with your email" only under a Google or Apple button.
    document.querySelector<HTMLElement>('#account-signin .divider')!.hidden=!this.config?.googleClientId&&!this.config?.appleServicesId;
    // Staging (sign-in first) is a test site: a way to the public one for anyone but the admins.
    // (Staging only: test tools for the admins, as starting Scenarios at a later scenario.)
    document.body.classList.toggle('staging-admin',signedIn&&!!me.admin&&!!this.config?.signInFirst&&/^staging\.|^localhost$|^127\./.test(location.hostname));
    for(const el of document.querySelectorAll<HTMLElement>('[data-public-link]'))el.hidden=!this.config?.signInFirst||(signedIn&&!!me.admin);
    const chip=byId('account-chip');
    const starterLeft=signedIn?me.allowances.lesson+me.allowances.test+me.allowances.free:0;
    const drives=total(me);
    const until=unlimitedUntil(me);
    // (Practical Premium confirmed: unlimited while it lasts, as a pass is; checked again at every launch.)
    const premium=this.practical?.premium==='confirmed';
    chip.textContent=signedIn?(me.admin?'Admin':until||premium?'Unlimited':`${drives} drive${drives===1?'':'s'}`):'Sign in';
    if(!signedIn)return;
    byId('account-email').textContent=me.email??'Apple account';
    // Practical Premium: the link and what Practical says.
    byId('practical-box').hidden=!this.premiumOn;
    if(this.premiumOn){
      // (Confirmed: the headline says it.)
      const line=this.practical?.premium==='confirmed'?'':this.practicalLine();
      byId('practical-status').textContent=line;byId('practical-status').hidden=!line;
      byId('practical-link').hidden=!!this.practical?.linked;
      byId('practical-unlink').hidden=!this.practical?.linked;
    }
    byId<HTMLInputElement>('account-marketing').checked=!!me.marketing;
    // The headline is everything that can be started; below it, what that is made of.
    byId('account-balance').textContent=until||premium?'Unlimited':String(drives);
    byId('account-balance-unit').textContent=premium&&!until?'with Practical Premium':until?(until.getUTCFullYear()>=9999?'no end date':`until ${day(until)}`):drives===1?'drive':'drives';
    const rows:HTMLElement[]=[];
    // Starter Pass drives still held from before it became sessions (for any kind of drive).
    if(starterLeft>0){
      const li=document.createElement('li');
      const b=document.createElement('b');b.textContent=`${starterLeft} Starter Pass drive${starterLeft===1?'':'s'}`;
      const span=document.createElement('span');span.textContent='for any lesson, mock test or free drive';
      li.append(b,span);rows.push(li);
    }
    // (Sessions: only what can be used; never a number below nothing.)
    if(me.balance>0||(!until&&!starterLeft&&!premium)){
      const n=Math.max(0,me.balance);
      const li=document.createElement('li');
      const b=document.createElement('b');b.textContent=`${n} session${n===1?'':'s'}`;
      const span=document.createElement('span');span.textContent=n>0?until?'kept for after your pass':premium?'kept for when Premium ends':'for any lesson, mock test or free drive':inApp()?'':'or choose a pass below';
      li.append(b,span);rows.push(li);
    }
    byId('account-breakdown').replaceChildren(...rows);
    byId('account-breakdown').hidden=!rows.length;
    // A pass running, or Practical Premium confirmed: nothing to buy while it lasts.
    byId('pack-list').hidden=!!until||premium;
    // (Inside the Practical app the passes are never drawn: no prices, nothing to buy.)
    const packs=inApp()?[]:(this.config?.packs??[]).filter(p=>!(p.starter&&me.starterBought)&&(p.onSale||p.preview));
    byId('pack-list').replaceChildren(...packs.map(p=>{
      const b=document.createElement('button');b.type='button';b.dataset['pack']=p.id;
      const el=(tag:string,cls:string,text:string)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
      const left=el('span','pack-text','');
      if(p.sticker)left.append(el('span','pack-sticker',p.sticker));
      const title=el('span','pack-title','');title.append(el('b','',p.label),...(p.deal?[el('span','pack-deal',p.deal)]:[]));
      // (Each part of the description on its own line: "15 drives used to cost £24.99", "Cancel anytime".)
      left.append(title,...`${p.description}${p.starter?' · once per account':''}`.split(' · ').filter(Boolean).map(t=>el('small','',t)));
      // "£4.99 a week": the amount large, how often under it.
      const [amount,per]=p.price.split(' a ');
      const price=el('span','price','');price.append(el('b','',amount??''),...(per?[el('small','',`/${per}`)]:[]));
      b.append(left,...(p.price?[price]:[]));
      b.addEventListener('click',()=>void this.buy(p));
      return b;
    }));
    if(!packs.length)byId('pack-list').textContent='Passes are not on sale yet.';
    // (What a pass covers, where passes are shown for sale.)
    byId('pack-scope').hidden=!!until||premium||!packs.length;
    byId<HTMLInputElement>('invite-link').value=`${location.origin}${location.pathname}?ref=${me.referralCode}`;
    byId('admin-tools').hidden=!me.admin;
    byId('invite-stats').textContent=me.invited?`${me.invited} joined with your link · ${me.rewarded} free drive${me.rewarded===1?'':'s'} earned`:'';
    const LABEL:Record<string,string>={purchase:'Bought',promo:'Promotion',referral_free_drive:'Free drives (invited)',referral_bonus:'Free drives (a friend you invited drove)',
      consumed:'Used',drive_refund:'Given back (did not load)',refund:'Refunded',adjustment:'Adjusted',allowance:'Starter Pass',
      starter_duplicate:'Starter Pass already bought: payment refunded'};
    byId('account-history').replaceChildren(...me.history.map(h=>{
      const li=document.createElement('li');
      li.textContent=`${new Date(h.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}: ${h.type==='allowance'||h.type==='starter_duplicate'?h.reason:LABEL[h.type]??h.type}${h.sessions?` ${h.sessions>0?'+':''}${h.sessions}`:''}${h.amountPence>0?` (£${(h.amountPence/100).toFixed(2)})`:''}`;
      return li;
    }));
  }

  private async buy(p:Pack){
    if(inApp())return;
    if(!this.me.signedIn)return;
    if(p.preview){
      // Staging: said on the pass that was tapped, where it is seen.
      const card=document.querySelector<HTMLElement>(`#pack-list [data-pack="${p.id}"]`);
      if(card&&!card.querySelector('.pack-note')){
        const n=document.createElement('span');n.className='pack-note';n.textContent='Test site: buy this on vr.drivingpractice.live';
        card.querySelector('.pack-text')?.append(n);
      }
      return;
    }
    store.set(BUY_KEY,JSON.stringify({total:total(this.me),balance:this.me.balance,starter:this.me.starterBought,until:this.me.unlimitedUntil??null,at:Date.now()}));
    if(this.config?.devCheckout){
      // Local development: a pretend payment, delivered to the server as Stripe would.
      await api('dev/checkout',{pack:p.id});
      await this.awaitPayment();
      return;
    }
    // The payment page's address comes from the server, made for this account.
    const r=await api<{url?:string;error?:string}>('checkout',{pack:p.id});
    if(r.status===200&&r.data?.url){location.href=r.data.url;return}
    byId('account-note').textContent=r.data?.error==='starter-bought'?'You already have the Starter Pass: it can be bought once per account.'
      :r.status===401?'Please sign in again.':'Could not open the payment page. Check your connection and try again.';
    await this.refresh();
  }

  /** Back from checkout: Stripe tells the server a moment later, so the balance is checked until it rises. */
  private async awaitPayment(){
    const before=(()=>{try{return JSON.parse(store.get(BUY_KEY)??'null') as {total:number;balance?:number;starter?:boolean;until?:string|null}|null}catch{return null}})();
    // (Paying from the paywall without leaving the page: the drive that was waiting starts once the sessions arrive.)
    this.open(undefined,this.pending?this.mode:'account');
    const note=byId('account-note');
    note.textContent='Payment received: adding it to your account…';
    for(let i=0;i<30;i++){
      // Every few seconds the server also asks Stripe directly (crediting does not wait for Stripe's webhook).
      if(i%3===0)await api('checkout/reconcile',{}).catch(()=>null);
      await this.refresh();
      const until=unlimitedUntil(this.me);
      if(until&&this.me.signedIn&&this.me.unlimitedUntil!==(before?.until??null)){
        note.textContent=`Payment received. Unlimited drives until ${day(until)}. Choose a drive and press Start.`;
        store.set(BUY_KEY,null);
        return;
      }
      if(this.me.signedIn&&total(this.me)>(before?.total??-1)){
        // What this payment added, said plainly.
        const added=this.me.balance-(before?.balance??0),starterNow=this.me.starterBought&&before?.starter===false;
        const parts=added>0?[`${starterNow?'Starter Pass: ':''}${added} session${added===1?'':'s'} added`]:[];
        note.textContent=`Payment received. ${parts.length?`${parts.join('; ')}.`:'Your drives are updated.'} Choose a drive and press Start.`;
        store.set(BUY_KEY,null);
        return;
      }
      await new Promise(r=>setTimeout(r,2000));
    }
    note.textContent='Your payment is taking longer than usual to arrive. It will show here when it does; if it does not within a few minutes, contact support.drivingpractice@gmail.com.';
  }

  // ---- Google and Apple ----

  private providersReady=false;
  private async providers(){
    if(this.providersReady||!this.config)return;
    this.providersReady=true;
    const {googleClientId,appleServicesId}=this.config;
    if(googleClientId)void loadScript('https://accounts.google.com/gsi/client').then(()=>{
      const g=(window as unknown as {google?:{accounts:{id:{initialize(o:object):void;renderButton(el:HTMLElement,o:object):void}}}}).google;
      if(!g)return;
      g.accounts.id.initialize({client_id:googleClientId,ux_mode:'popup',callback:(r:{credential:string})=>void this.providerSignIn('google',r.credential)});
      const el=byId('google-button');el.hidden=false;
      g.accounts.id.renderButton(el,{theme:'filled_black',size:'large',shape:'pill',text:'continue_with',width:Math.min(400,el.clientWidth||320)});
    }).catch(()=>{});
    if(appleServicesId)void loadScript('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_GB/appleid.auth.js').then(()=>{
      const a=(window as unknown as {AppleID?:{auth:{init(o:object):void}}}).AppleID;
      if(!a)return;
      a.auth.init({clientId:appleServicesId,scope:'email',redirectURI:this.config!.appleRedirect,state:this.ref?`ref:${this.ref}`:'none',usePopup:true});
      byId('apple-button').hidden=false;
    }).catch(()=>{});
  }

  private async appleSignIn(){
    const a=(window as unknown as {AppleID?:{auth:{signIn():Promise<{authorization:{id_token:string}}>}}}).AppleID;
    try{const r=await a!.auth.signIn();await this.providerSignIn('apple',r.authorization.id_token)}
    catch{byId('signin-status').textContent='Apple sign-in did not finish. Please try again, or use your email.'}
  }

  private async providerSignIn(provider:'google'|'apple',credential:string){
    const r=await api(`auth/${provider}`,{credential,...(this.ref?{ref:this.ref}:{})});
    if(r.status===200)await this.refresh();
    else byId('signin-status').textContent=`${provider==='google'?'Google':'Apple'} sign-in did not work. Please try again, or use your email.`;
  }
}
