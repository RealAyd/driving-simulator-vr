import type {Location,Road,Seconds,SignalGroup,SimModule} from '../contracts';
import {onlyCrossings} from '../contracts/mappedCrossings';
import {pointAtAlong,roadHalfWidth} from './roadGeometry';
import {dividerOf} from './roadLanes';
import {follows} from './signalLines';
import type {TemporaryLights} from './roadworks/lights';

/**
 * Traffic lights that run: each set (a junction, or a crossing) cycles through its stages in the UK sequence,
 * red → red and amber → green → amber → red, with an all-red gap between stages. At a junction the approaches
 * along one line (both ways along one road, or roads straight across from each other) share a stage; each other
 * direction has its own. Where people cross (a signal crossing, or one at the junction), there is a stage when
 * all traffic waits. At a crossing along one road both ways go together. Timings are typical fixed-time values (estimates, not the real controllers' plans); each set
 * starts at its own point in the cycle.
 */

export type Aspect='green'|'amber'|'red'|'red-amber';

/** Whether a light is for those on another road than this one, going the way of `dir`: this one has a light of its own beside it (a
 * lane that turns off by itself just at the line). Both were obeyed, and with no green in common a car stood there for good. */
export function forAnotherRoad(stop:LiveStop,stops:readonly LiveStop[],road:Road,dir:1|-1):boolean{
  return stop.road!==road&&stops.some(o=>o.road===road&&o.dir===dir&&o.group===stop.group&&Math.hypot(o.x-stop.x,o.z-stop.z)<BESIDE_IT);
}
const BESIDE_IT=8;

export interface LiveStop{
  id:string;
  group:string;
  road:Road;
  along:number;
  dir:1|-1;
  /** A stop line drawn for it (stops made from a crossing use the crossing's own). */
  line:boolean;
  /** On the centreline at the stop line, and the heading of the traffic it stops. */
  x:number;z:number;heading:number;
  /** Middle of the lane at the line (where traffic stops), or of all the lanes that way; and how far to a side of it a way
   * that comes to the line may be (metres). */
  lane:{x:number;z:number};reach:number;
  state:Aspect;
  /** Those of a set with the same number are green together. */
  stage:number;
}

/** The least a way may be from the middle of a stop line and still come to it (metres). */
const AT_LINE=2.5;
const GREEN={junction:14,crossing:22},ALL_RED=2,PEOPLE={junction:7,crossing:9};
/** How long a light is at amber before red, and at red and amber before green (seconds): always, held for a question or not. */
export const AMBER=3,RED_AMBER=2;
/** A junction with more than two stages shares out the time of a two-stage one (with people crossing: 49 s), each
 * green no shorter than MIN_GREEN: a red there lasts no longer than at any other lights, not a minute and more. */
const CYCLE_MOST=2*(RED_AMBER+GREEN.junction+AMBER+ALL_RED)+PEOPLE.junction,MIN_GREEN=5;

/** A slip road parts from its road by less than this (radians); more, and the two cross. */
const PARTING=.6;
/** Whether `b` stands just to the left of `a`, going the same way but bearing off further left: a slip road beside its road. */
const parting=(a:LiveStop,b:LiveStop):boolean=>{
  const x=b.lane.x-a.lane.x,z=b.lane.z-a.lane.z,fx=Math.sin(a.heading),fz=-Math.cos(a.heading),left=x*fz-z*fx,off=Math.atan2(Math.sin(b.heading-a.heading),Math.cos(b.heading-a.heading));
  return left>1.5&&left<12&&Math.abs(x*fx+z*fz)<8&&off<0&&off>-PARTING;
};
/** A second line of a set this near beyond the first (metres), and nobody waits between them. */
const NEXT_LINE=25;
/** A held set's every stop green. */
const ALL_GREEN=-2;
/** Two ways into a set face each other when their headings are more than this far apart (cosine: 120°). */
const FACING=-.5;

interface Segment{until:number;stage:number;aspect:Aspect}

export class TrafficSignals implements SimModule{
  readonly id='traffic-signals';
  readonly stops:LiveStop[]=[];
  private readonly sets:Array<{group:SignalGroup;offset:number;cycle:number;segments:Segment[];stages:number[];stops:LiveStop[];
    /** The lines just before each one on the same way in. */
    firsts:number[][];
    /** At roadworks: held at the end of a red for all while somebody is still between the lines, and for how long now (seconds). */
    waits?:TemporaryLights;held?:number;from?:number}>=[];
  private time=0;

  /** `temporary`: the lights of roadworks, each end a stage of its own. */
  constructor(location:Location,temporary:readonly TemporaryLights[]=[]){
    [...location.signals,...temporary.map(t=>t.group)].forEach((group,g)=>{
      const works=temporary.find(t=>t.group===group);
      const live:LiveStop[]=[];
      group.stops.forEach((s,i)=>{
        const road=location.roads.find(r=>r.id===s.roadId);
        if(!road)return;
        const p=pointAtAlong(road,s.along),hx=p.direction.x*s.dir,hz=p.direction.z*s.dir;
        // The middle of the lanes this way: left of travel is (hz, −hx).
        const half=roadHalfWidth(road),from=road.oneway?-half:dividerOf(road)*s.dir,off=(half+from)/2;
        live.push({id:`${group.id}-${i}`,group:group.id,road,along:s.along,dir:s.dir,line:s.line,x:p.x,z:p.z,heading:Math.atan2(hx,-hz),
          lane:{x:p.x+hz*off,z:p.z-hx*off},reach:Math.max(AT_LINE,(half-from)/2+.3),state:'red',stage:0});
      });
      // Stages: approaches along one line together (headings within about 30° of every other in the stage, either
      // way along the line).
      const axes:number[][]=[];
      const apart=(a:number,b:number)=>{const d=Math.abs(a-b)%Math.PI;return Math.min(d,Math.PI-d)};
      // (A crossing on one road stops both ways along it at once, though the road bends there.)
      const street=(r:Road)=>r.name??r.id.replace(/-\d+$/,'');
      // (And crossings of two streets near one another in one set, where no ways cross: taking turns, each was red 45 s in 67, and the traffic stood
      // back to the junction behind. Bishop's Stortford, Station Road and Anchor Street. Not every set the map calls a crossing: some are junctions.)
      const together=group.kind==='crossing'&&(onlyCrossings(group)||live.every(s=>street(s.road)===street(live[0]!.road)));
      const split=live.map(s=>{
        if(together){axes[0]??=[];return 0}
        const a=((s.heading%Math.PI)+Math.PI)%Math.PI;
        let k=axes.findIndex(members=>members.every(b=>apart(a,b)<.5));
        if(k<0){axes.push([]);k=axes.length-1}
        axes[k]!.push(a);
        return k;
      });
      // (A slip road and the road it leaves, side by side and going apart: the one light for both. Red beside the car's own green, it
      // was the light the learner saw.)
      for(const [j,b] of live.entries()){
        const i=live.findIndex((a,i)=>split[i]!==split[j]&&parting(a,b)&&live.every((o,k)=>split[k]!==split[i]||apart(o.heading,b.heading)<PARTING));
        if(i<0)continue;
        const left=split[j]!;split[j]=split[i]!;
        if(!split.includes(left)){axes.splice(left,1);split.forEach((k,n)=>{if(k>left)split[n]=k-1})}
      }
      if(works){axes.length=live.length;live.forEach((_,i)=>{split[i]=i})}
      const stages=split;live.forEach((s,i)=>{s.stage=split[i]!});
      const segments:Segment[]=[];
      let t=0;
      const push=(dur:number,stage:number,aspect:Aspect)=>{t+=dur;segments.push({until:t,stage,aspect})};
      const people=group.kind==='crossing'||group.crossings.length>0?PEOPLE[group.kind]:0;
      const green=works?works.green:axes.length>2?Math.max(MIN_GREEN,(CYCLE_MOST-people)/axes.length-(RED_AMBER+AMBER+ALL_RED)):GREEN[group.kind];
      for(let k=0;k<axes.length;k++){
        push(RED_AMBER,k,'red-amber');push(green,k,'green');push(AMBER,k,'amber');push(works?.allRed??ALL_RED,-1,'red');
      }
      // People crossing: everyone waits.
      if(group.kind==='crossing'||group.crossings.length>0)push(PEOPLE[group.kind],-1,'red');
      // Each set at its own point in the cycle (fixed per set, so an attempt can be repeated).
      const offset=(g*37.3)%t;
      const firsts=live.map((b,j)=>works?[]:live.flatMap((a,i)=>i!==j&&Math.abs(a.x-b.x)<NEXT_LINE+1&&Math.abs(a.z-b.z)<NEXT_LINE+1&&follows(location,a,b,NEXT_LINE)?[i]:[]));
      this.sets.push({group,offset,cycle:t,segments,stages,stops:live,firsts,...(works?{waits:works,held:0,from:offset}:{})});
      this.stops.push(...live);
    });
    this.update(0,true);
  }

  /** The stages a held set shows green (a decision test's lights: the moment depicted), by set. */
  private readonly held=new Map<number,number[]>();
  /** Those of a set held all green that stay red. */
  private keptRed:ReadonlySet<LiveStop>=new Set();

  /**
   * Holds the lights whose stop line is nearest `at` (within 15 m) on green for that approach and red for the rest of
   * its set (or red for all of it: people crossing; or green for all of it: a set of crossings no one is using), until
   * released (null releases it). `others`: stop lines in other sets, green for a road user on its way; in the set held
   * at `at`, only one facing it. Each call replaces the last. The lights change to it as lights do (`change`): amber (AMBER) before
   * red, red and amber (RED_AMBER) before green; `now`: shown so at once (a picture taken with no time gone by). `red`: the stop lines
   * that stay red in a set all green, for those who would drive across the learner's way.
   */
  hold(at:{x:number;z:number}|null,aspect:'green'|'red'|'all-green'='green',others:ReadonlyArray<{x:number;z:number}>=[],now=false,red:ReadonlyArray<{x:number;z:number}>=[]):void{
    this.held.clear();
    this.keptRed=new Set(aspect==='all-green'?this.stops.filter(q=>red.some(p=>p.x===q.lane.x&&p.z===q.lane.z)):[]);
    // (Red: every stop of the set red, as while people cross. All green: no one crossing anywhere in it.)
    const own=at&&this.nearest(at);
    if(own)this.held.set(own.set,[aspect==='red'?-1:aspect==='all-green'&&!this.sets[own.set]!.waits?ALL_GREEN:own.stage]);
    for(const p of others){
      const b=this.nearest(p),green=b&&this.held.get(b.set);
      if(b&&!green)this.held.set(b.set,[b.stage]);
      // (Coming the other way as the car waits to turn right, on a road not quite in line with the car's, it stood at red:
      // Grantham 2, Springfield Road.)
      // (Not at roadworks: the two ends face each other, and share the one lane between them.)
      else if(b&&green&&own&&b.set===own.set&&!this.sets[b.set]!.waits&&aspect==='green'&&Math.cos(b.heading-own.heading)<FACING)green.push(b.stage);
    }
    this.update(0,now);
  }

  private nearest(at:{x:number;z:number}):{set:number;stage:number;heading:number}|null{
    let best:{set:number;stage:number;heading:number}|null=null,least=15;
    this.sets.forEach((set,k)=>set.stops.forEach((st,i)=>{
      const d=Math.hypot(st.lane.x-at.x,st.lane.z-at.z);
      if(d<least){least=d;best={set:k,stage:set.stages[i]!,heading:st.heading}}
    }));
    return best;
  }

  /** How long each stop has shown what it shows (seconds). */
  private readonly shown=new Map<LiveStop,number>();

  /** The state of every stop now, `dt` seconds on; `jump`: as its set wants it at once, whatever it showed. */
  private update(dt=0,jump=false){
    for(const [k,set] of this.sets.entries()){
      const green=this.held.get(k),t=(this.time+set.offset)%set.cycle,at=Math.max(0,set.segments.findIndex(s=>t<s.until)),seg=set.segments[at]!;
      const want=set.stops.map((_,i):Aspect=>green?(green.includes(ALL_GREEN)?!this.keptRed.has(set.stops[i]!):green.includes(set.stages[i]!))?'green':'red':seg.stage===set.stages[i]?seg.aspect:'red');
      // (Two lines on one way in, close together: whoever is let over the first is let over the second too. Red beyond the first's green, the
      // road bending between them, it filled the room there: Barrow 1, 57 s. And it changes once the first is red, for those on their way
      // between them: one stopped at it on the crossing, and it and the pedestrian stood for each other. Belfast 1, Boucher Road.)
      const own=[...want];
      set.firsts.forEach((firsts,i)=>{for(const k of firsts)if(own[i]!=='green'&&(own[k]==='green'||own[k]==='red-amber'))want[i]=own[k]!});
      set.stops.forEach((stop,i)=>{
        if(!jump&&stop.state==='green'&&want[i]!=='green'&&set.firsts[i]!.some(k=>set.stops[k]!.state==='green'||set.stops[k]!.state==='amber')){this.shown.set(stop,(this.shown.get(stop)??0)+dt);return}
        const to=jump?want[i]!:this.change(set.stops,want,i,(this.shown.get(stop)??0)+dt,green?Infinity:seg.until-t,!set.waits||this.through(set.waits,set.stops,stop,!!green));
        this.shown.set(stop,jump?green?0:t-(set.segments[at-1]?.until??0):to===stop.state?(this.shown.get(stop)??0)+dt:0);
        stop.state=to;
      });
    }
  }

  /**
   * At roadworks, whether one end may turn from red: the other has been at red as long as it takes to drive through, and, taken in hand for a
   * question, nobody is between the lines still (waited for no longer than the works' own plan waits).
   */
  private through(works:TemporaryLights,stops:readonly LiveStop[],stop:LiveStop,held:boolean):boolean{
    if(stop.state!=='red')return true;
    return stops.every(o=>{
      if(o===stop)return true;
      const red=o.state==='red'?this.shown.get(o)??0:-1;
      return red>=works.allRed-.05&&(!held||red>=works.allRed+works.most||!works.busy());
    });
  }

  /**
   * What a stop shows next, on its way to what its set wants of it. A set taken in hand for a question, or let go again, wants something
   * else from one moment to the next: from green it goes to amber, then red, and from red to red and amber, then green, each for as long
   * as at any lights, and to red and amber only once every way in that is to stop is at red. `left`: how long it is wanted so (seconds).
   * `through`: the way is clear for it (roadworks).
   */
  private change(stops:readonly LiveStop[],want:readonly Aspect[],i:number,shown:number,left:number,through:boolean):Aspect{
    const state=stops[i]!.state,to=want[i]!;
    // (A hair's breadth, so that a set left to itself keeps to its plan to the step.)
    if(state==='green')return to==='green'?'green':'amber';
    if(state==='amber')return shown>=AMBER-1e-6?'red':'amber';
    if(state==='red-amber')return shown>=RED_AMBER-1e-6?'green':'red-amber';
    if(to!=='red-amber'&&!(to==='green'&&left>=RED_AMBER+MIN_GREEN))return 'red';
    return !through||stops.some((o,k)=>want[k]!=='green'&&want[k]!=='red-amber'&&o.state!=='red')?'red':'red-amber';
  }

  fixedUpdate(dt:Seconds):void{
    this.time+=dt;
    for(const set of this.sets){
      if(!set.waits)continue;
      // (The last moment of a red for all lasts until the way through is clear.)
      const t=(this.time+set.offset)%set.cycle,seg=set.segments.find(s=>t<s.until)??set.segments.at(-1)!;
      if(seg.stage>=0)set.held=0;
      else if(seg.until-t<=dt*1.5&&set.held!<set.waits.most&&set.waits.busy()){set.offset-=dt;set.held!+=dt}
    }
    this.update(dt);
  }
  reset():void{this.time=0;for(const set of this.sets)if(set.waits){set.held=0;set.offset=set.from!}this.update(0,true)}
  dispose():void{}
}
