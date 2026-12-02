import type {IncomingMessage,RequestListener,ServerResponse} from 'node:http';
import {notReady} from './startup.js';

/** How long the database may be unreachable before the owner is told (3 minutes). */
export const ALERT_AFTER_MS=180_000;
/** A ping unanswered for this long counts as failed. */
const PING_TIMEOUT_MS=5000;
/** This many failed pings in a row and the API answers "starting" (one slow ping is not an outage). */
const FAILS_TO_DOWN=2;

/**
 * Watches whether the database answers. `up` is what the API goes by; after ALERT_AFTER_MS unreachable the owner is
 * told once, and once more when it is back.
 */
export class DbWatch{
  up=false;
  private fails=0;
  private downSince:number|null;
  private alerted=false;
  private lastCheck=0;
  private running:Promise<boolean>|null=null;
  constructor(private readonly ping:()=>Promise<void>,private readonly alert:(kind:'down'|'recovered',downSince:Date,now:Date)=>Promise<void>,
    private readonly now:()=>number=Date.now,private readonly timeoutMs=PING_TIMEOUT_MS){this.downSince=now()}

  /** Asks the database now (one ask at a time); true if it answered. */
  check():Promise<boolean>{
    return this.running??=this.ask().finally(()=>{this.running=null});
  }
  /** As `check`, but an answer under two seconds old is used again (the health address can be asked often). */
  async fresh():Promise<boolean>{return this.now()-this.lastCheck<2000?this.up:this.check()}

  private async ask():Promise<boolean>{
    let ok=false,timer:NodeJS.Timeout|undefined;
    try{
      await Promise.race([this.ping(),new Promise<never>((_,no)=>{timer=setTimeout(()=>no(new Error('ping timed out')),this.timeoutMs)})]);
      ok=true;
    }catch{/* not reached */}finally{clearTimeout(timer)}
    const now=this.now();
    this.lastCheck=now;
    if(ok){
      this.fails=0;this.up=true;
      const since=this.downSince;
      this.downSince=null;
      if(this.alerted&&since!==null){this.alerted=false;await this.tell('recovered',since,now)}
      return true;
    }
    this.fails++;
    this.downSince??=now;
    if(this.fails>=FAILS_TO_DOWN)this.up=false;
    if(!this.alerted&&now-this.downSince>=ALERT_AFTER_MS){this.alerted=true;await this.tell('down',this.downSince,now)}
    return false;
  }
  private async tell(kind:'down'|'recovered',since:number,now:number){
    // (An alert that cannot be sent is logged: it never stops the watch.)
    await this.alert(kind,new Date(since),new Date(now)).catch(e=>console.error(`Database alert (${kind}) not sent:`,e instanceof Error?e.message:String(e)));
  }
}

/** The alert's words: what happened and what learners see. */
export function alertEmail(kind:'down'|'recovered',site:string,since:Date,now:Date):{subject:string;text:string;html:string}{
  const at=(d:Date)=>`${d.toISOString().slice(0,16).replace('T',' ')} UTC`,minutes=Math.max(1,Math.round((now.getTime()-since.getTime())/60_000));
  const host=new URL(site).host;
  const subject=kind==='down'?`Simulator database unreachable (${host})`:`Simulator database back (${host})`;
  const text=kind==='down'
    ?`The database for ${host} has not answered since ${at(since)} (${minutes} minutes).\n\nLearners see "The simulator is starting up" and cannot sign in, buy or start drives. Check the database in Hostless. You will get one more email when it is back.`
    :`The database for ${host} is answering again as of ${at(now)}. It was unreachable from ${at(since)}, about ${minutes} minutes.`;
  return {subject,text,html:text.split('\n\n').map(p=>`<p>${p.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</p>`).join('')};
}

/**
 * The server's front door. /api/health says whether the database answers right now (200 only when it does); every
 * other request goes to the API while the database is up, and is answered "starting" while it is not.
 */
export function frontDoor(watch:DbWatch,api:()=>RequestListener|null):RequestListener{
  return (req:IncomingMessage,res:ServerResponse)=>{
    if((req.url??'/').split('?')[0]==='/api/health'){
      void watch.fresh().then(db=>{
        res.writeHead(db?200:503,{'Content-Type':'application/json','Cache-Control':'no-store'});
        res.end(JSON.stringify({ok:db,db}));
      });
      return;
    }
    const serve=watch.up?api():null;
    return serve?serve(req,res):notReady(req,res);
  };
}
