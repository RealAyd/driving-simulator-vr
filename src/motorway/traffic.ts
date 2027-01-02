import {WORK,vanLook,type WorkId} from '../actors/vehicleKinds';
import type {TrafficCar} from '../actors/traffic';
import type {Pose,Seconds,SimModule} from '../contracts';
import type {MotorwayLayout} from './layout';

/**
 * Other vehicles on a motorway: everyone keeps to the left lane unless overtaking, overtakes on the right and moves back in,
 * leaves room in front, and holds back or changes lane rather than run into anyone. Lorries do 56 mph and keep out of the
 * right-hand lane (rule 265); cars about 62 to 70. Someone coming down the slip road is given room where there is a clear lane
 * to move to, and otherwise has to find a gap (rule 259: who is on the motorway goes first). Following is the same model as in
 * the streets (the Intelligent Driver Model). Only for a place with a motorway: the streets' traffic is src/actors/traffic.ts.
 */
const MPH=1/2.237;
export interface MotorwayTrafficOptions{
  /** How many go the learner's way. */
  count:number;
  seed?:number;
  learner:()=>{pose:Pose;speed:number;indicator:'off'|'left'|'right'};
  /** The limit shown to the lanes at a place (m/s; null: the road's own), and the lanes closed there. */
  signals?:()=>{from:number;to:number;limit:number;closed:readonly number[]}|null;
  /** How fast they go for the weather (1: as on a dry day). */
  pace?:()=>number;
}
interface Driver{car:TrafficCar;way:'driven'|'other';s:number;v:number;lane:number;/** Across, and where to. */lat:number;from:number;to:number;t:number;wish:number;cautious:number;next:number;signalled:number;want:number|null;last:number;
  /** Kept to this speed (a lesson's slow lorry). */
  held?:number}
/** Someone in a lane: a driver, or the learner. */
interface Body{s:number;v:number;half:number;lanes:readonly number[];learner?:true;driver?:Driver}

/** So far ahead of the learner, and behind, they are kept (metres): out of sight in the haze. */
const AHEAD=900,BEHIND=650;
/** Seconds to move from one lane to the next. */
const CHANGE=4.2;
/** Hard braking: what nobody should be made to do (m/s²). */
export const HARD=2;
const ROOM=2.5,TIME=1.35,PULL=1.1,EASE=1.6,MOST=7;

function random(seed:number){let a=seed>>>0||1;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}

/** Braking or pulling for the gap to whoever is in front (m/s²): the Intelligent Driver Model. */
function follow(v:number,wish:number,ahead:{v:number;gap:number}|null,pull=PULL,time=TIME):number{
  const free=v<=wish?1-(v/wish)**4:-Math.min(1,(v-wish)/3);
  if(!ahead)return pull*free;
  const gap=Math.max(.5,ahead.gap),need=ROOM+Math.max(0,v*time+v*(v-ahead.v)/(2*Math.sqrt(pull*EASE)));
  return Math.max(-MOST,pull*(free-(need/gap)**2));
}

const COLOURS=['#b9bec4','#1d1f23','#e9eaec','#3a4a63','#7c1f24','#55595f','#274b3a','#8f969d'];

export class MotorwayTraffic implements SimModule{
  readonly id='traffic';
  readonly cars:TrafficCar[]=[];
  private readonly drivers:Driver[]=[];
  private next:()=>number=random(1);
  private time=0;
  /** Everyone the learner has made brake hard, and how hard at the most (m/s²). */
  readonly forced=new Map<string,number>();
  /** The slow lorry put in front of the learner (`lead`). */
  private led:Driver|null=null;

  constructor(private readonly road:MotorwayLayout,private readonly options:MotorwayTrafficOptions){
    const across=Math.max(5,Math.round(options.count*.7));
    for(let i=0;i<options.count+across;i++){
      const way=i<options.count?'driven' as const:'other' as const,k=way==='driven'?i:i-options.count;
      // (One in four a lorry, one in six a van.)
      const as:WorkId|undefined=k%4===1?(['lorry-rigid','lorry-box','lorry-rigid'] as const)[k%3]:k%6===2?(['van-large','van-medium'] as const)[k%2]:undefined,w=as&&WORK[as];
      const car:TrafficCar={id:`motorway-${i}`,kind:w?.kind??'car',...(as?{as,look:vanLook(i)}:{}),pose:{position:{x:0,y:0,z:0},heading:0},speed:0,colour:COLOURS[i%COLOURS.length]!,model:i,visible:true,
        halfLength:w?.halfLength??2.15,halfWidth:w?.halfWidth??.9,indicating:'off'};
      this.cars.push(car);
      this.drivers.push({car,way,s:0,v:0,lane:0,lat:0,from:0,to:0,t:1,wish:0,cautious:1,next:0,signalled:-1,want:null,last:-99});
    }
    this.reset();
  }

  private line(d:Driver){return d.way==='driven'?this.road.driven:this.road.other}
  private learnerAt():{s:number;lat:number}|null{const p=this.options.learner().pose.position;return this.road.driven.find(p.x,p.z,undefined,120)}

  reset():void{
    this.next=random((this.options.seed??Math.floor(Math.random()*1e9))*7919+17);
    this.time=0;this.forced.clear();this.led=null;
    const me=this.learnerAt(),mine=me?.s??this.road.join.start,moving=this.options.learner().speed>5;
    for(const d of this.drivers){
      this.fresh(d);
      const centre=d.way==='driven'?mine:this.otherAt(mine),[low,high]=this.reach(d);
      for(let k=0;k<60;k++){
        d.s=centre-low+this.next()*(low+high);
        d.lane=this.first(d);
        if(this.clear(d,d.s,d.lane,Math.max(1.6,2.6-k*.03))&&!(moving&&d.way==='driven'&&d.lane===0&&Math.abs(d.s-centre)<90))break;
        d.s=-1e4;
      }
      d.lat=d.from=d.to=this.road.middles[d.lane]!;d.t=1;
      this.put(d);
    }
  }
  /** Where along the other carriageway is abreast of `s` on this one. */
  private otherAt(s:number):number{
    const p=this.road.driven.point(Math.max(1,Math.min(this.road.driven.length-1,s)),15);
    return this.road.other.find(p.x,p.z,undefined,120)?.s??0;
  }
  /** How far below and above the learner's place on their own carriageway they are kept: the other one runs the other way. */
  private reach(d:Driver):[number,number]{return d.way==='driven'?[BEHIND,AHEAD]:[AHEAD,BEHIND]}
  private fresh(d:Driver):void{
    const big=d.car.kind==='lorry',r=this.next();
    d.wish=(big?54+r*2:d.car.kind==='van'?61+r*7:62+r*8)*MPH;d.cautious=.85+this.next()*.5;d.v=d.wish;d.next=this.time+this.next()*2;d.want=null;d.signalled=-1;d.last=-99;delete d.held;d.car.indicating='off';
  }
  private first(d:Driver):number{const r=this.next();return d.car.kind==='lorry'?0:d.wish>67*MPH?r<.25?0:r<.8?1:2:r<.55?0:1}
  /** Nobody within `time` seconds of `s` in the lane. */
  private clear(d:Driver,s:number,lane:number,time:number):boolean{
    return !this.drivers.some(o=>o!==d&&o.way===d.way&&this.lanesOf(o).includes(lane)&&Math.abs(o.s-s)<d.car.halfLength+o.car.halfLength+Math.max(o.v,d.v)*time);
  }
  private put(d:Driver):void{
    const line=this.line(d),inside=d.s>1&&d.s<line.length-1,p=line.point(Math.max(0,Math.min(line.length,d.s)),d.lat);
    const sway=d.t<1?Math.atan((d.to-d.from)*6*d.t*(1-d.t)/CHANGE/Math.max(8,d.v)):0;
    d.car.pose={position:{x:p.x,y:0,z:p.z},heading:p.heading+sway};d.car.speed=d.v;d.car.visible=inside;
  }

  /** Somebody slow in the left lane, for a lesson on overtaking, kept at `speed` (m/s): whoever is next in front of the learner, or
   * with nobody near, a lorry `ahead` metres on. */
  lead(ahead:number,speed:number):TrafficCar|null{
    const me=this.learnerAt();if(!me)return null;
    const next=this.drivers.filter(d=>d.way==='driven'&&d.lane===0&&d.t>=1&&d.want===null&&d.s-me.s>25&&d.s-me.s<ahead+40).sort((a,b)=>a.s-b.s)[0];
    if(next){next.held=speed;this.led=next;return next.car}
    const lorries=this.drivers.filter(d=>d.way==='driven'&&d.car.kind==='lorry');
    // (One already about there, or the one furthest off, out of sight, put there.)
    const d=lorries.find(l=>l.s-me.s>ahead-80&&l.s-me.s<ahead+120&&l.lane===0&&l.t>=1)??[...lorries].sort((a,b)=>Math.abs(b.s-me.s)-Math.abs(a.s-me.s))[0];
    if(!d)return null;
    if(!(d.s-me.s>ahead-80&&d.s-me.s<ahead+120)){
      for(const o of this.drivers)if(o!==d&&o.way==='driven'&&o.lane===0&&Math.abs(o.s-me.s-ahead)<70)o.s=me.s+ahead+75+(o.s-me.s-ahead)*.2;
      d.s=me.s+ahead;d.lane=0;d.lat=d.from=d.to=this.road.middles[0]!;d.t=1;d.want=null;d.car.indicating='off';
    }
    d.v=d.held=speed;this.led=d;this.put(d);
    return d.car;
  }
  /** It goes on as anyone does again. */
  release():void{if(this.led)delete this.led.held;this.led=null}
  /** Where somebody is on the carriageway driven. */
  placeOf(id:string):{s:number;lane:number;v:number}|null{const d=this.drivers.find(o=>o.car.id===id&&o.way==='driven');return d?{s:d.s,lane:d.lane,v:d.v}:null}
  /** The nearest ahead and behind in a lane of the carriageway driven, from `s`: the clear road between, bumper to bumper for a car, and how fast they go. */
  beside(s:number,lane:number):{ahead:{gap:number;v:number;id:string}|null;behind:{gap:number;v:number;id:string}|null}{
    let ahead:{gap:number;v:number;id:string}|null=null,behind:{gap:number;v:number;id:string}|null=null;
    for(const d of this.drivers){
      if(d.way!=='driven'||!this.lanesOf(d).includes(lane))continue;
      const gap=Math.abs(d.s-s)-d.car.halfLength-2.1,to={gap,v:d.v,id:d.car.id};
      if(d.s>=s){if(!ahead||gap<ahead.gap)ahead=to}else if(!behind||gap<behind.gap)behind=to;
    }
    return {ahead,behind};
  }
  private lanesOf(d:Driver):number[]{return d.t<1&&d.t>0?[this.near(d.from),d.lane]:[d.lane]}
  private near(lat:number):number{return this.road.laneOf(lat)}

  fixedUpdate(dt:Seconds):void{
    this.time+=dt;
    const l=this.options.learner(),me=this.learnerAt(),signals=this.options.signals?.()??null,pace=this.options.pace?.()??1;
    const centre=me?.s??this.road.join.start,across=this.otherAt(centre);
    // The learner, in the lanes the car is over (none on a slip road or the hard shoulder).
    const onRoad=me&&me.lat>this.road.left-.75&&me.lat<this.road.right+1.5;
    const learner:Body|null=onRoad?{s:me.s,v:l.speed,half:2.1,learner:true,lanes:[...new Set([this.road.laneOf(Math.max(this.road.left+.1,me.lat-.8)),this.road.laneOf(Math.max(this.road.left+.1,me.lat+.8))])]}:null;
    const ways={driven:[] as Body[],other:[] as Body[]};
    for(const d of this.drivers)ways[d.way].push({s:d.s,v:d.v,half:d.car.halfLength,lanes:this.lanesOf(d),driver:d});
    if(learner)ways.driven.push(learner);
    for(const list of [ways.driven,ways.other])list.sort((a,b)=>a.s-b.s);
    const joining=me&&!onRoad&&me.s>this.road.join.nose-140&&me.s<this.road.join.taper&&me.lat<this.road.left?me:null;
    for(const way of ['driven','other'] as const){
      const all=ways[way];
      for(const [i,b] of all.entries()){
        const d=b.driver;if(!d)continue;
        const find=(lane:number,step:1|-1)=>{for(let k=i+step;k>=0&&k<all.length;k+=step){const o=all[k]!;if(o.lanes.includes(lane))return o;if(Math.abs(o.s-d.s)>260)break}return null};
        const limit=signals&&way==='driven'&&d.s>signals.from-120&&d.s<signals.to?signals.limit:Infinity,wish=Math.min(d.held??d.wish*pace,limit-(d.car.kind==='lorry'?1:.3));
        const toward=(o:Body|null)=>o?{v:o.v,gap:Math.abs(o.s-d.s)-o.half-b.half}:null;
        let a=follow(d.v,wish,null);
        for(const lane of b.lanes){
          const o=find(lane,1);if(!o)continue;
          // (Somebody just come in between: the gap opens out again over some seconds, unless they are closing on them.)
          const gap=toward(o)!,easy=follow(d.v,wish,gap),shut=d.v-gap.v;
          const must=gap.gap>6+Math.max(0,shut)*2.2?Math.max(easy,-.9-Math.max(0,shut*shut/(2*Math.max(1,gap.gap-6)))*1.25):easy;
          a=Math.min(a,must);
          if(o.learner&&must<-HARD)this.forced.set(d.car.id,Math.max(this.forced.get(d.car.id)??0,-must));
        }
        // (Somebody signalling to come in from the joining lane, just in front: eased off for, a little.)
        if(joining&&way==='driven'&&d.lane===0&&l.indicator==='right'&&joining.s>this.road.join.nose-30&&joining.s-d.s>4&&joining.s-d.s<60&&l.speed>15)a=Math.min(a,Math.max(-.8,follow(d.v,wish,{v:l.speed,gap:joining.s-d.s-2.1-b.half})));
        // (One alongside in the lane to the right, in front: not passed on the left, rule 268; in a queue it is.)
        if(way==='driven'&&d.lane<this.road.lanes-1&&d.v>20){const o=find(d.lane+1,1);if(o&&!o.learner&&o.v<d.v-.5&&o.s-d.s<o.half+b.half+18)a=Math.min(a,Math.max(-1,(o.v-d.v)*.4))}
        d.v=Math.max(0,d.v+a*dt);d.s+=d.v*dt;
        if(d.t<1){d.t=Math.min(1,d.t+dt/CHANGE);const u=d.t;d.lat=d.from+(d.to-d.from)*u*u*(3-2*u);if(d.t>=1){d.car.indicating='off';d.last=this.time}}
        else this.think(d,b,find,wish,joining,signals);
        this.put(d);
      }
    }
    this.recycle(centre,across);
  }

  /** Whether to change lane: out to overtake, back in after, off a closed lane, or over for someone joining. */
  private think(d:Driver,b:Body,find:(lane:number,step:1|-1)=>Body|null,wish:number,joining:{s:number;lat:number}|null,signals:{from:number;to:number;closed:readonly number[]}|null):void{
    const free=(lane:number,back:number,front:number)=>{
      if(lane<0||lane>=this.road.lanes)return false;
      const f=find(lane,1),r=find(lane,-1);
      // (And nobody moving into it from its other side.)
      if(this.drivers.some(o=>o!==d&&o.way===d.way&&o.want===lane&&Math.abs(o.s-d.s)<40))return false;
      return (!f||f.s-d.s-f.half-b.half>Math.max(6+d.v*.35*front,(d.v-f.v)*6+d.v*.5))&&(!r||d.s-r.s-r.half-b.half>Math.max(8+(r.learner?r.v*1.2:r.v*.5)*back,(r.v-d.v)*7+r.v*.55));
    };
    const shut=signals&&d.way==='driven'&&signals.closed.length>0&&d.s>signals.from-700&&d.s<signals.to?signals.closed:[];
    const open=(lane:number)=>!shut.includes(lane);
    if(d.want!==null){
      // Signalled: then over, as soon as it is clear; given up where it stays shut.
      if(!free(d.want,1,1)||!open(d.want)){if(this.time-d.signalled>5&&!shut.includes(d.lane)){d.want=null;d.car.indicating='off';d.next=this.time+2}return}
      if(this.time-d.signalled<1.6)return;
      d.from=d.lat;d.lane=d.want;d.to=this.road.middles[d.lane]!;d.t=0;d.want=null;return;
    }
    if(this.time<d.next||d.held!==undefined)return;
    d.next=this.time+.5+this.next()*.5;
    const ask=(lane:number)=>{d.want=lane;d.signalled=this.time;d.car.indicating=lane>d.lane?'right':'left'};
    const last=d.car.kind==='lorry'?this.road.lanes-2:this.road.lanes-1;
    if(shut.includes(d.lane)){ask(d.lane-1);return}
    // Over for somebody joining, if the next lane is clear.
    if(joining&&d.way==='driven'&&d.lane===0&&joining.s-d.s>-15&&joining.s-d.s<130&&d.lane<last&&open(1)&&free(1,1.3,1.2)){ask(1);return}
    const front=find(d.lane,1);
    if(d.lane<last&&open(d.lane+1)&&front&&front.v<wish-1.2&&front.s-d.s<Math.max(45,d.v*3.2*d.cautious)&&this.time-d.last>3&&free(d.lane+1,1.3,1)){ask(d.lane+1);return}
    // Back to the left once past, with nobody slow close in front there.
    if(d.lane>0&&this.time-d.last>4){
      const f=find(d.lane-1,1),near=d.way==='driven'&&d.lane===1&&d.s>this.road.join.nose-350&&d.s<this.road.join.taper+60;
      if(!near&&(!f||f.v>wish-.6||f.s-d.s>d.v*6)&&free(d.lane-1,1.2,1.8))ask(d.lane-1);
    }
  }

  /** Those gone out of sight come back in at the other end, as many as there were. */
  private recycle(centre:number,across:number):void{
    const mine=this.options.learner().speed;
    for(const d of this.drivers){
      if(d===this.led)continue;
      const mid=d.way==='driven'?centre:across,line=this.line(d),[low,high]=this.reach(d);
      const past=d.s>mid+high+60,left=d.s<mid-low-60,out=d.s>line.length-5||d.s<-500;
      if(!past&&!left&&!out)continue;
      // In from behind when it is quicker than the learner, in front when slower. The other way: always from in front.
      const was=d.s;this.fresh(d);
      const behind=d.way==='driven'&&(d.wish>mine+1);
      d.lane=this.first(d);
      const at=d.way==='other'||behind?mid-low+40*this.next():mid+high-60*this.next();
      if(at<6||at>line.length-10||!this.clear(d,at,d.lane,1.9)){d.s=was;d.car.visible=false;if(d.s>mid+high+400||d.s<mid-low-400||out)d.s=-1e4-d.car.model*400;continue}
      d.s=at;d.lat=d.from=d.to=this.road.middles[d.lane]!;d.t=1;
      this.put(d);
    }
  }

  // ---- What the streets' traffic is asked for, with nothing of it here ----
  goingBy():ReadonlySet<string>{return new Set()}
  atStops():Array<{stop:number;pose:Pose;halfLength:number;halfWidth:number}>{return []}
  inWorks():boolean{return false}
  learnerStop():null{return null}
  waveOn():void{}
  retire():void{}
  canSee(p:{x:number;z:number}):boolean{const q=this.options.learner().pose.position;return Math.hypot(p.x-q.x,p.z-q.z)<300}
  way():Array<{x:number;z:number}>{return []}
  reasons():Array<{id:string;why:string;waited:number}>{return []}
  dispose():void{}
}
