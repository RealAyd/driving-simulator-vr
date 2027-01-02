import {VERGE} from './banks';
import type {LaneWay} from './way';

/** How far along the lane can be seen from it: the banks hide the rest. Worked out where asked, every STEP metres. */
const STEP=2,MOST=160;
/** The hedge leans this far back from the foot of its bank at a driver's height; the driver sits this far right of the car's middle (metres). */
const LEANS=.15,EYE=.15;
/** The Highway Code's typical stopping distances (rule 126): 0.67 s to react, then braking at 6.57 m/s². */
const THINKING=.67,BRAKING=6.57;

export const stoppingDistance=(speed:number)=>speed*THINKING+speed*speed/(2*BRAKING);
/** The speed (m/s) a car stops from in so many metres. */
export const speedToStopIn=(metres:number)=>BRAKING*(Math.sqrt(THINKING*THINKING+2*Math.max(0,metres)/BRAKING)-THINKING);

/** A stretch where the lane ahead is soon hidden: a bend (metres along the way), and where least is seen. */
export interface Bend{from:number;to:number;worst:number;sight:number}
/** Seeing less than this is a bend to slow for; two this near are one (metres). */
const BLIND=40,TOGETHER=14;

export class LaneSight{
  private readonly seen=new Map<number,number>();
  /** `dir`: looking the way the learner goes (1), or as one coming the other way does (-1). */
  constructor(private readonly way:LaneWay,readonly dir:1|-1=1){}

  /** Metres of lane seen ahead from `s`. */
  at(s:number):number{
    const k=Math.round(s/STEP);
    let v=this.seen.get(k);
    if(v===undefined)this.seen.set(k,v=this.look(k*STEP));
    return v;
  }
  private look(s:number):number{
    const {way,dir}=this,eye=way.point(s,EYE*dir),passed:Array<{x:number;z:number;nx:number;nz:number;l:number;r:number}>=[];
    for(let d=STEP;d<=MOST;d+=STEP){
      const t=s+d*dir;
      if(t<0||t>way.length)return MOST;
      const p=way.point(t),rx=p.x-eye.x,rz=p.z-eye.z;
      // The line of sight crosses each bit of lane between within its banks.
      for(const q of passed){
        const den=rx*q.nz-rz*q.nx;
        if(Math.abs(den)<1e-6)return d-STEP;
        // (Where the line to there meets the line across the lane at q: so far right of its middle, and so far on.)
        const lat=((q.x-eye.x)*-rz+(q.z-eye.z)*rx)/den,on=((q.x-eye.x)*q.nz-(q.z-eye.z)*q.nx)/den;
        if(on>0&&on<1&&(lat>q.r||lat<-q.l)||on<0)return d-STEP;
      }
      const a=way.direction(t);
      passed.push({x:p.x,z:p.z,nx:-a.z,nz:a.x,l:way.edge(t,'left')+VERGE+LEANS,r:way.edge(t,'right')+VERGE+LEANS});
    }
    return MOST;
  }
  /** The most to drive at there, on a lane with room for one (m/s): to stop in half of what is seen, the other half left for whoever comes. */
  speed(s:number):number{return speedToStopIn(this.at(s)/2)}

  /** The bends between two places. */
  bends(from:number,to:number):Bend[]{
    const out:Bend[]=[];
    for(let s=from;s<=to;s+=STEP){
      const sight=this.at(s);
      if(sight>=BLIND)continue;
      const last=out.at(-1);
      if(last&&s-last.to<=TOGETHER){last.to=s;if(sight<last.sight){last.sight=sight;last.worst=s}}
      else out.push({from:s,to:s,worst:s,sight});
    }
    return out.filter(b=>b.to-b.from>=6);
  }
}
