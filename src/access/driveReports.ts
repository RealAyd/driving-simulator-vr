/**
 * How drives went, told to the server: kept on the device until it has answered, so a drive finished without a
 * connection is told when it is back or at the next start. The server counts a drive once, by its id, however often it
 * is told.
 */
export interface DriveReport{id:string;status:'failed'|'completed'|'ended';outcome?:string;result?:unknown}
export const REPORTS_KEY='dp-drive-reports';
/** (A device that never gets through keeps its latest.) */
const MOST=50;
/** No answer, or one that says nothing about the drive (the server starting, or busy): told again later. */
const again=(status:number)=>status===0||status===408||status===429||status>=500;

export class DriveReports{
  private waiting:Promise<unknown>=Promise.resolve();
  /** (Where nothing can be kept on the device: for this visit.) */
  private held:DriveReport[]=[];
  /** `send` answers with the server's status, 0 for none. */
  constructor(private readonly send:(r:DriveReport)=>Promise<number>){}

  /** Tells how a drive went, after any that wait; true once something has been told. */
  tell(r:DriveReport):Promise<boolean>{
    this.keep([...this.list().filter(x=>x.id!==r.id),r].slice(-MOST));
    return this.flush();
  }
  /** Tells what waits, one at a time, until one gets no answer; true if any was told. */
  flush():Promise<boolean>{
    const next=this.waiting.then(async()=>{
      let told=false;
      for(const r of this.list()){
        if(again(await this.send(r)))break;
        this.keep(this.list().filter(x=>x.id!==r.id));told=true;
      }
      return told;
    });
    this.waiting=next.catch(()=>{});
    return next;
  }

  private list():DriveReport[]{
    try{const v:unknown=JSON.parse(localStorage.getItem(REPORTS_KEY)??'null');return Array.isArray(v)?v as DriveReport[]:this.held}catch{return this.held}
  }
  private keep(l:DriveReport[]){
    this.held=l;
    try{if(l.length)localStorage.setItem(REPORTS_KEY,JSON.stringify(l));else localStorage.removeItem(REPORTS_KEY)}catch{/* kept for this visit */}
  }
}
