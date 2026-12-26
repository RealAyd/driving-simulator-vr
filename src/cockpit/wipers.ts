/**
 * The windscreen wipers: when they sweep, where each blade is, and when a point on the glass was last wiped. The drops on the glass
 * (windscreen.ts) are worked out from the last by the graphics chip, with the same sums; here they can be tested.
 *
 * The glass is measured in metres: `u` across it (the driver's right is +), `v` up it from its bottom edge.
 */
/** A British car's: both blades lie along the bottom pointing to the passenger's side, and sweep up towards the driver's pillar. */
export const BLADES=[{u:.6,length:.68},{u:-.13,length:.52}] as const;
/** The spindles' height on the glass, the least distance from one that is wiped, and how far a blade turns (radians). */
export const SPINDLE_V=.05,INNER=.06,SWEEP=1.68;

export type WiperNeed='off'|'rain'|'heavy'|'snow'|'wash';
/** One sweep up and back (seconds), and the wait before the next. */
export interface Beat{takes:number;waits:number}
/** Rain on the glass comes faster the faster the car goes: the wait shortens, and at 30 mph there is none. */
export function beatFor(need:Exclude<WiperNeed,'off'>,speed:number):Beat{
  const fast=Math.min(1,Math.abs(speed)/13);
  switch(need){
    case 'heavy':return {takes:.95,waits:0};
    case 'wash':return {takes:1.2,waits:0};
    case 'snow':return {takes:1.3,waits:3.2-1.4*fast};
    default:return {takes:1.2,waits:1.5*(1-fast)};
  }
}

/** Where a blade is at `f` of its sweep (0 to 1): radians up from lying along the bottom. */
export const angleAt=(f:number)=>SWEEP*(.5-.5*Math.cos(2*Math.PI*f));

export class Wipers{
  /** Seconds since this sweep began and since the one before did, and how long each takes (or took). */
  since=1e4;before=2e4;takes=1.2;took=1.2;
  /** Sweeps so far. */
  count=0;
  get moving():boolean{return this.since<this.takes}
  get angle():number{return this.moving?angleAt(this.since/this.takes):0}
  update(dt:number,need:WiperNeed,speed:number):void{
    this.since+=dt;this.before+=dt;
    if(need==='off'||this.moving)return;
    const beat=beatFor(need,speed),over=this.since-this.takes-beat.waits;
    if(over<0)return;
    this.before=this.since;this.took=this.takes;
    // (On the beat, however long the frame; after a rest, from now.)
    this.since=over<beat.takes&&over<dt+1e-6?over:0;this.takes=beat.takes;this.count++;
  }
  /** Seconds since a blade last went over (u, v), or null where none reaches. */
  wipedAgo(u:number,v:number):number|null{
    let ago:number|null=null;
    for(const b of BLADES){
      const x=b.u-u,y=v-SPINDLE_V,r=Math.hypot(x,y),a=Math.atan2(y,x);
      if(r<INNER||r>b.length||a<0||a>SWEEP)continue;
      const up=Math.acos(1-2*a/SWEEP)/(2*Math.PI),down=1-up;
      const t=this.since>=down*this.takes?this.since-down*this.takes:this.since>=up*this.takes?this.since-up*this.takes:this.before-down*this.took;
      ago=ago===null?t:Math.min(ago,t);
    }
    return ago;
  }
}
/** The share of the drops there is room for that has landed on glass wiped `ago` seconds before; `settle`: seconds until about two thirds have. */
export const landed=(ago:number,settle:number)=>1-Math.exp(-Math.max(0,ago)/settle);
/** How soon the glass fills between wipes (seconds: see `landed`), in each kind of weather; sooner at speed. */
export function settleTime(kind:'rain'|'heavy'|'snow',speed:number):number{
  const fast=Math.min(1,Math.abs(speed)/20);
  return (kind==='heavy'?3:kind==='snow'?16:6)*(1-.5*fast);
}
