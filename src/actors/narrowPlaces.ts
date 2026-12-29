import {nearRoad,roadHalfWidth,sampleRoad} from '../world/roadGeometry';
import type {KerbFootprint} from '../world/townscape';
import type {Road,Vec2} from '../contracts';
import {worksFootprints,type Works} from '../world/roadworks/works';
import {stretchOf} from '../world/roadworks/turns';

/**
 * Narrow places: stretches of a two-way road where the way past the cars parked along it leaves room for one. As drivers
 * do, one direction goes at a time. Those coming wait short of it, where there is room for both; the side with the parked
 * cars on it waits for the other; one already in it is let through; nobody goes in without room to come out at the far
 * end. Where each begins and ends is worked out from the parked cars, before anyone is in it.
 *
 * The learner's car on a planned way (a decision test) has narrow places of its own along it, worked out from where that
 * way runs across the road: there the learner goes as soon as those already in it are out, and nobody else comes in.
 *
 * Roadworks (world/roadworks) are one too, on any drive: there everyone takes turns, a cyclist and the learner's car with them.
 */

/** Side by side on less than this (metres): one at a time. Two cars, room kept from the parked cars, the kerb and each
 * other. */
const FOR_TWO=4.5;
/** Room for a car coming the other way beside the learner's (metres): its width, and a little each side. */
const BESIDE_LEARNER=2.6;
/** Two narrow stretches closer than this (metres) are one: there is no room between them to wait and be passed. */
const BETWEEN=18,BETWEEN_ON_WAY=14;
/** Waiting this far short (metres, its front): for one coming out past a car parked on its own side, which has to pull back
 * in first; and otherwise, with room to pull out itself. */
const LINE_OUT=9,LINE=5,LINE_LEARNER=6,SHORT_OF_JUNCTION=6;
/** Looked at from this far (metres) beyond where it would have to begin to slow, slowing this hard (m/s²). */
const LOOK=9,LOOK_LEARNER=18,SLOW=2.2,SLOW_LEARNER=1.6;
/** Having waited this long (seconds), a side takes its turn. */
const TURN=6;
/** The learner this far (metres) or further from a narrow place of its own is not coming to it yet. */
const COMING=150;
/** Waiting just past a junction, its back is this clear of the middle of it (metres). */
const BACK_CLEAR=5;
/** Shorter than this along the learner's way (metres) is not a narrow place. */
const LEAST=3;
/** Put on the road nearer than this to a narrow place (metres), one is too near to stop short of it. */
const TOO_NEAR=40;
/** Let in, but standing short of it this long (seconds) for something else: the turn passes. */
const LAPSE=3;
/** Standing in one this long (seconds), a road user is not coming out just now. */
const STUCK=5;
/** At roadworks one coming is given way to if it is this near them (seconds). */
const COMES_FIRST=6;
/** One is out of roadworks once its back is this far past them (metres): until then those who wait have to pull out where it is. */
const WORKS_OUT=9;
/** The learner's way is out over the middle for roadworks from this far before them to as far after (metres). */
const WORKS_NEAR=52;
/** Half a car's length, and the room one takes up in a queue (metres). */
const HALF_LENGTH=2.2,QUEUED=6.9;
/** Room to go by one that stands tucked in to let this one through: between it and the cars parked opposite, and those this far or less past it
 * along the road, to pull in after (metres). */
const PAST=2.6,PULLS_IN=4;

type Dir=1|-1;
interface Entry{dir:Dir;seen:number;still:number}
interface Place{
  /** Who is in it, or on the way in with its turn: the way each goes. */
  readonly on:Map<string,Entry>;
  /** Who stands waiting to come in, and for how long (seconds). */
  readonly waits:Map<string,{dir:Dir;seen:number;time:number}>;
  /** At roadworks: who is on the way to them, which way, and how soon they are there (seconds). */
  readonly coming?:Map<string,{dir:Dir;seen:number;time:number}>;
  /** The learner's own: where it begins and ends on its way (metres). */
  readonly learner?:{from:number;to:number;line:number;
    /** The learner waits before a junction it comes to it by: those coming out cross that too. */
    across:boolean};
}
/** A stretch of a narrow place on one road, by metres along it; driving it one way (`dir`: along the road) is its `way`. */
interface Part{readonly place:Place;from:number;to:number;
  /** How the place's own direction runs here (always 1, but for the learner's: the way the learner goes). */
  readonly way:Dir;
  /** Parked cars on the left for those driving along the road, and for those driving back along it. */
  left:boolean;right:boolean;
  /** Where to wait at each end (metres outside it). */
  before:number;after:number;
  /** At roadworks, by turns or by lights. */
  works?:'turns'|'lights'}
interface Parked{along:number;lat:number;halfLength:number;halfWidth:number;works:boolean}

/** One stretch of road a road user is to drive: from `at` to `end` (metres along the road), `off` metres from it. */
export interface Stretch{road:Road;dir:Dir;at:number;end:number;off:number;
  /** Where it would wait to come on to this road (its front, metres from where it is): the end of the road before. */
  mouth?:number}
export interface Mover{id:string;halfLength:number;speed:number;ways:readonly Stretch[];
  /** Only roadworks are a matter to it: a cyclist, and everyone on a free drive. */
  worksOnly?:boolean;
  /** In a junction now, between roads. */
  crossing?:boolean;
  /** The nearest standing or slow one ahead going the same way: how far its back is from this one's middle, and how many
   * go that way before it. */
  queue?:()=>{back:number;count:number};
  /** The nearest place ahead it will have to stop at in any case, as red lights (metres from its middle; Infinity: none). */
  stopAt?:()=>number;
  /** Where another is, if it stands to let this one by (undefined: it does not). */
  lets?:(id:string)=>(Vec2&{halfWidth:number;halfLength:number})|undefined}
/** What a narrow place asks of a road user. */
export interface Turn{
  /** How far its front may go (metres; Infinity: on), and who it waits for. */
  room:number;who:string;
  /** It is in one, or has its turn: those coming wait for it. */
  going:boolean;
  /** Where its middle is out of the last one it is in or let into (metres ahead; 0: in none). */
  out:number;
  /** Those it is in, or let into. */
  places:readonly Place[]}

export const FREE:Turn={room:Infinity,who:'',going:false,out:0,places:[]};

export class NarrowPlaces{
  private readonly parts=new Map<Road,Part[]>();
  private readonly parkedOn=new Map<Road,Parked[]>();
  private tick=0;
  private dt=0;
  /** The learner's way (a decision test's), and how far along it the learner is. */
  private path:readonly Vec2[]|null=null;
  private own:Place[]=[];
  private at=0;private speed=0;private still=0;private closed:Place[]=[];

  constructor(private readonly roads:readonly Road[],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>,private readonly works:readonly Works[]=[]){
    this.parked=works.length?[...parked,...works.flatMap(worksFootprints)]:parked;
  }
  private readonly parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>;

  /** The cars parked along a road: where each is, and how far left of its middle. */
  private parkedAlong(road:Road):Parked[]{
    let list=this.parkedOn.get(road);
    if(!list){
      list=[];
      const half=roadHalfWidth(road);
      for(const q of this.parked){
        if(!nearRoad(road,q.x,q.z,half+2))continue;
        const s=sampleRoad(road,q.x,q.z),hl=q.halfLength??HALF_LENGTH,hw=q.halfWidth??.9;
        const turn=q.heading===undefined?0:Math.abs(Math.sin(q.heading)*s.direction.z+Math.cos(q.heading)*s.direction.x);
        // (Beyond the road's end it is on another road.)
        if(Math.abs(Math.abs(s.lateral)-s.distance)>.5)continue;
        const across=hw*Math.sqrt(1-turn*turn)+hl*turn,along=hl*Math.sqrt(1-turn*turn)+hw*turn;
        if(s.distance-across<half-.1)list.push({along:s.along,lat:-s.lateral,halfLength:along,halfWidth:across,works:'works' in q});
      }
      list.sort((a,b)=>a.along-b.along);
      this.parkedOn.set(road,list);
    }
    return list;
  }

  /** The narrow places on a road (worked out when first asked for). */
  private on(road:Road):readonly Part[]{
    let list=this.parts.get(road);
    if(!list){this.parts.set(road,list=this.find(road))}
    return list;
  }
  private find(road:Road):Part[]{
    const out:Part[]=[],half=roadHalfWidth(road);
    if(road.oneway||road.lanes.count<2)return out;
    const parked=this.parkedAlong(road).filter(q=>!q.works);
    const add=(from:number,to:number,left:boolean,right:boolean)=>{
      const last=out.at(-1);
      if(last&&from-last.to<BETWEEN){last.to=Math.max(last.to,to);last.left||=left;last.right||=right}
      else out.push({place:{on:new Map(),waits:new Map()},from,to,way:1,left,right,before:LINE,after:LINE});
    };
    for(const [i,q] of parked.entries()){
      // (With the one opposite it that leaves the least room.)
      let left=q.lat>0?q.lat-q.halfWidth:half,right=q.lat>0?-half:q.lat+q.halfWidth;
      for(let k=i+1;k<parked.length&&parked[k]!.along-q.along<12;k++){
        const p=parked[k]!;
        // (Overlapping along the road, or nearly: a car between them is held by both.)
        if(p.lat>0===q.lat>0||p.along-p.halfLength-q.along-q.halfLength>2*HALF_LENGTH)continue;
        const l=p.lat>0?p.lat-p.halfWidth:left,r=p.lat>0?right:p.lat+p.halfWidth;
        if(l-r<left-right){left=l;right=r}
        if(l-r<FOR_TWO)add(Math.min(q.along-q.halfLength,p.along-p.halfLength),Math.max(q.along+q.halfLength,p.along+p.halfLength),true,true);
      }
      const alone=q.lat>0?q.lat-q.halfWidth+half:half-(q.lat+q.halfWidth);
      if(alone<FOR_TWO)add(q.along-q.halfLength,q.along+q.halfLength,q.lat>0,q.lat<0);
    }
    for(const p of out){
      const near=(at:number,left:boolean)=>parked.some(q=>q.lat>0===left&&Math.abs(q.along-at)<q.halfLength+6);
      // (Coming out at the start, those driving back along the road; at the end, those driving along it.)
      if(near(p.from,false))p.before=LINE_OUT;
      if(near(p.to,true))p.after=LINE_OUT;
    }
    for(const w of this.works)if(w.road.id===road.id){const {left,lit,...at}=stretchOf(w);out.push({place:{on:new Map(),waits:new Map(),coming:new Map()},...at,way:1,left,right:!left,works:lit?'lights':'turns'})}
    return out;
  }

  /** The learner's way from here on: its own narrow places are worked out along it. */
  setWay(path:readonly Vec2[]|null):void{
    if(path===this.path)return;
    this.path=path;
    for(const [road,list] of this.parts)this.parts.set(road,list.filter(p=>!p.place.learner));
    this.own=[];this.closed=[];
    if(path)this.alongWay(path);
  }
  private alongWay(path:readonly Vec2[]):void{
    interface At{s:number;p:Vec2;road:Road|null;along:number;dir:Dir;tight:boolean;
      /** Something parked on the far side, that one coming the other way has to pull out round. */
      theirs:boolean}
    const all:At[]=[];
    const GRID=40,cells=new Map<string,Road[]>();
    const near=(p:Vec2)=>{
      const x=Math.floor(p.x/GRID),z=Math.floor(p.z/GRID),key=`${x},${z}`;
      let list=cells.get(key);
      if(!list)cells.set(key,list=this.roads.filter(r=>r.centreline.length>1&&nearRoad(r,(x+.5)*GRID,(z+.5)*GRID,GRID*.71+3)));
      return list;
    };
    let s=0,next=0;
    for(let i=1;i<path.length;i++){
      const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(!l)continue;
      const d={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
      for(;next<=s+l;next++){
        const p={x:a.x+d.x*(next-s),z:a.z+d.z*(next-s)};
        let road:Road|null=null,q:ReturnType<typeof sampleRoad>|null=null;
        for(const r of near(p)){
          if(!nearRoad(r,p.x,p.z,2))continue;
          const w=sampleRoad(r,p.x,p.z);
          if(w.distance>roadHalfWidth(r)+.5||Math.abs(w.direction.x*d.x+w.direction.z*d.z)<.8||q&&q.distance<=w.distance)continue;
          road=r;q=w;
        }
        if(!road||!q||road.oneway){all.push({s:next,p,road:null,along:0,dir:1,tight:false,theirs:false});continue}
        const dir:Dir=q.direction.x*d.x+q.direction.z*d.z>0?1:-1,me=-q.lateral*dir;
        let edge=-roadHalfWidth(road);
        for(const c of this.parkedAlong(road)){
          if(Math.abs(c.along-q.along)>c.halfLength+HALF_LENGTH)continue;
          if(c.lat*dir<me)edge=Math.max(edge,c.lat*dir+c.halfWidth);
        }
        all.push({s:next,p,road,along:q.along,dir,tight:!this.byWorks(road,q.along)&&me-.9-edge<BESIDE_LEARNER&&Math.abs(q.direction.x*d.x+q.direction.z*d.z)>.93,theirs:edge>-roadHalfWidth(road)});
      }
      s+=l;
    }
    // Each stretch with no room beside the learner, and any narrow place on the road it runs into, as one.
    const spans:Array<[number,number]>=[];
    let from=-1,to=-1;
    const end=()=>{if(from>=0)spans.push([from,to]);from=-1};
    for(const [i,p] of all.entries()){
      if(!p.tight)continue;
      if(from>=0&&i-to>=BETWEEN_ON_WAY)end();
      if(from<0)from=i;
      to=i;
    }
    end();
    const inPart=(q:At|undefined)=>!!q?.road&&this.on(q.road).some(p=>!p.place.learner&&q.along>p.from&&q.along<p.to);
    const found:Array<{from:number;to:number;line:number;across:boolean}>=[];
    for(let [a,b] of spans){
      // (A metre or two of it is a turn, not a place.)
      if(b-a<LEAST)continue;
      while(a>0&&inPart(all[a-1]))a--;
      while(b<all.length-1&&inPart(all[b+1]))b++;
      // Where the learner waits: a little short of it; before a junction, on the road before, not in it.
      let across=false,line=a-(all.slice(a,a+6).some(q=>q.theirs)?LINE_OUT:LINE_LEARNER);
      for(let k=a-1;k>0&&k>line-2*HALF_LENGTH-SHORT_OF_JUNCTION;k--)if(all[k]!.road!==all[k+1]!.road&&this.meet(all[k]!.p)){line=k-SHORT_OF_JUNCTION;across=true;break}
      // (No room to wait there, out of the one before: the two are one.)
      const last=found.at(-1);
      if(last&&line-2*HALF_LENGTH-1<last.to)last.to=Math.max(last.to,b);
      else found.push({from:a,to:b,line,across});
    }
    for(const f of found){
      const place:Place={on:new Map(),waits:new Map(),learner:f};
      this.own.push(place);
      for(let i=f.from;i<=f.to;i++){
        const q=all[i]!;
        if(!q.road)continue;
        let j=i;while(j<f.to&&all[j+1]!.road===q.road&&all[j+1]!.dir===q.dir)j++;
        const x=q.along,y=all[j]!.along;
        (this.on(q.road) as Part[]).push({place,from:Math.min(x,y),to:Math.max(x,y),way:q.dir,left:false,right:false,before:LINE_LEARNER,after:LINE_LEARNER});
        i=j;
      }
    }
  }

  /** Beside roadworks, or on the way out round them or back in: the learner's car takes its turn there as everyone does. */
  private byWorks(road:Road,along:number):boolean{return this.works.some(w=>{const s=stretchOf(w);return w.road.id===road.id&&along>s.from-WORKS_NEAR&&along<s.to+WORKS_NEAR})}

  /** Whether this many roads (three or more) end near a point: a junction, not one road mapped in pieces. */
  private meet(p:Vec2):boolean{
    let n=0;
    for(const r of this.roads){
      if(!nearRoad(r,p.x,p.z,8))continue;
      if([r.centreline[0]!,r.centreline.at(-1)!].some(e=>Math.hypot(e.x-p.x,e.z-p.z)<8))n++;
      else if(sampleRoad(r,p.x,p.z).distance<roadHalfWidth(r))n+=2;
    }
    return n>2;
  }

  /** A new step: where the learner is on its way (null: not on a planned one). */
  step(learner:{path:readonly Vec2[];s:number;speed:number}|null,dt:number):void{
    this.tick++;this.dt=dt;
    this.setWay(learner?.path??null);
    if(!learner)return;
    this.still=learner.speed<.2?this.still+dt:0;
    this.at=learner.s;this.speed=learner.speed;
    // The learner's own, in reach and not yet behind it: closed to those coming.
    const reach=learner.speed*learner.speed/(2*SLOW_LEARNER)+LOOK_LEARNER;
    this.closed=this.own.filter(p=>{
      const l=p.learner!,front=this.at+HALF_LENGTH;
      if(this.at-HALF_LENGTH>l.to+3||l.line-front>reach)return false;
      // (Standing well short of it for something else, as lights: not coming.)
      return !(this.still>LAPSE&&l.line-front>8);
    });
  }
  /** Where the learner is to wait for those in a narrow place ahead of it (metres along its way, its front), and for whom. */
  learnerStop():{at:number;who:string}|null{
    for(const p of this.closed){
      if(this.at+HALF_LENGTH>p.learner!.line+1)continue;
      // (Not for one that stands there, held up itself: it may be waiting for those behind the learner. As far as there is
      // room, then, on past it.)
      const who=this.first(p,-1,'',STUCK);
      if(who)return {at:p.learner!.line,who};
    }
    return null;
  }

  /** Whether the learner waits, or is about to, for this one to come out. */
  learnerWaitsFor(id:string):boolean{
    return this.closed.some(p=>{const e=p.on.get(id);return !!e&&e.dir<0&&e.seen>=this.tick-1&&this.at+HALF_LENGTH<=p.learner!.line+1});
  }

  /** Whether one put on a road here, going this way, would be in a narrow place the learner waits at or is coming to, or too near to stop short of it. */
  closedAt(road:Road,dir:Dir,p:Vec2):boolean{
    if(!this.closed.length)return false;
    const own=this.on(road).filter(q=>this.closed.includes(q.place)&&dir!==q.way);
    if(!own.length)return false;
    const {along}=sampleRoad(road,p.x,p.z);
    return own.some(q=>dir>0?along<q.to&&along>q.from-TOO_NEAR:along>q.from&&along<q.to+TOO_NEAR);
  }

  private first(p:Place,dir:Dir,but='',still=Infinity,not?:(id:string)=>boolean):string|null{
    for(const [id,e] of p.on){
      if(e.seen<this.tick-1){p.on.delete(id);continue}
      if(e.dir===dir&&id!==but&&e.still<still&&!not?.(id))return id;
    }
    return null;
  }

  /** Whether a road user may go on, each step: it is in a narrow place, has its turn at the next, or waits short of it. */
  turn(m:Mover):Turn{
    const places:Place[]=[];let going=false,out=0,ahead:Array<{road:Road;part:Part;dir:Dir;line:number;end:number;start:number}>|null=null;
    for(const w of m.ways)for(const part of this.on(w.road)){
      if(m.worksOnly&&!part.works)continue;
      const start=w.off+(w.dir>0?part.from-w.at:w.at-part.to),end=w.off+(w.dir>0?part.to-w.at:w.at-part.from)+(part.works?WORKS_OUT:0);
      if(end<-m.halfLength-1&&!this.stillCrossing(part.place,m.id)||start>90)continue;
      // (Behind where it comes on to this road.)
      if(w.off>0&&end<=w.off)continue;
      // (It turns off, or this road ends, before it.)
      if(w.off+(w.end-w.at)*w.dir<start)continue;
      const dir=(w.dir*part.way) as Dir;
      // (The learner's own: only those coming the other way.)
      if(part.place.learner&&dir>0)continue;
      let line=start-(w.dir>0?part.before:part.after)-m.halfLength;
      // (Its wait is off this road, before it, or with its back still in the junction: at the end of the one before.)
      if(w.mouth!==undefined&&w.mouth>=0&&line<w.off+m.halfLength+BACK_CLEAR||w.mouth!==undefined&&line<w.off)line=Math.min(line+m.halfLength,w.mouth)-m.halfLength;
      // (One that runs on from this road into the next is one place still.)
      const same=ahead?.find(a=>a.part.place===part.place&&a.dir===dir);
      if(same){same.line=Math.min(same.line,line);same.start=Math.min(same.start,start);same.end=Math.max(same.end,end)}
      else (ahead??=[]).push({road:w.road,part,dir,line,end,start});
    }
    if(m.crossing)for(const p of this.closed)if(this.stillCrossing(p,m.id)){p.on.get(m.id)!.seen=this.tick;going=true;places.push(p)}
    if(!ahead)return going?{room:Infinity,who:'',going,out,places}:FREE;
    if(ahead.length>1)ahead.sort((a,b)=>a.line-b.line);
    for(let i=0;i<ahead.length;i++){
      const a=ahead[i]!,p=a.part.place,mine=p.on.get(m.id),held=mine&&mine.seen>=this.tick-1&&mine.dir===a.dir?mine:undefined;
      if(a.line<-.4&&!(held&&a.start-m.halfLength>1.5)){
        p.on.set(m.id,{dir:a.dir,seen:this.tick,still:m.speed<.3?(mine?.still??0)+this.dt:0});p.waits.delete(m.id);
        going=true;places.push(p);out=Math.max(out,a.end);continue;
      }
      p.coming?.set(m.id,{dir:a.dir,seen:this.tick,time:a.line/Math.max(m.speed,1)});
      const reach=m.speed*m.speed/(2*SLOW)+LOOK;
      if(held&&a.line<reach+8){
        held.still=m.speed<.6?held.still+this.dt:0;
        // (Its lights changed before it was in it: it waits short of the parked cars, not beside them.)
        const room=a.start-m.halfLength-1.5;
        if(room>m.speed*m.speed/6&&(m.stopAt?.()??Infinity)<a.end+2*m.halfLength){p.on.delete(m.id);return {room,who:'queue',going,out,places}}
        if(held.still<LAPSE){held.seen=this.tick;going=true;places.push(p);out=Math.max(out,a.end);continue}
        p.on.delete(m.id);
      }
      if(a.line>reach)return {room:Infinity,who:'',going,out,places};
      // Its turn here, and at those after it with no room to wait between.
      const chain=[a];
      for(let k=i+1;k<ahead.length&&ahead[k]!.line<chain.at(-1)!.end+m.halfLength+1;k++)chain.push(ahead[k]!);
      const w=p.waits.get(m.id),time=w&&w.seen>=this.tick-1?w.time:0;
      const who=this.refused(m,chain,time,ahead[i+chain.length]);
      if(who!==null){
        // (With no room beyond it, it is not in line for a turn.)
        // (In line at each of them, not at the first alone: the way back of the learner's own trip past the same parked car came first, and
        // those coming, who take turns at the other, never knew it waited. Plymouth 1: 60 s.)
        // (Nor one that waits for the learner: those ahead of the learner go through before it, and stood for this one, the learner behind
        // them, while this one stood for the learner. Preston 1: 40 s.)
        for(const c of chain)if(who==='queue'||who==='learner')c.part.place.waits.delete(m.id);
        else c.part.place.waits.set(m.id,{dir:c.dir,seen:this.tick,time:a.line<4&&m.speed<1?time+this.dt:time});
        return {room:Math.max(0,a.line),who,going,out,places};
      }
      for(const c of chain){c.part.place.on.set(m.id,{dir:c.dir,seen:this.tick,still:0});c.part.place.waits.delete(m.id);places.push(c.part.place);out=Math.max(out,c.end)}
      going=true;i+=chain.length-1;
    }
    return {room:Infinity,who:'',going,out,places};
  }

  /** Out of one of the learner's, but not yet clear of the junction the learner waits before. */
  private stillCrossing(p:Place,id:string):boolean{const e=p.learner?.across?p.on.get(id):undefined;return !!e&&e.dir<0&&e.seen>=this.tick-1}

  /** Whether one going this way along a road gets by another that stands on its own side of it: past the cars parked opposite, and the kerb. */
  private roomPast(road:Road,dir:Dir,o:Vec2&{halfWidth:number;halfLength:number}):boolean{
    const s=sampleRoad(road,o.x,o.z);let mine=roadHalfWidth(road);
    for(const c of this.parkedAlong(road))if(c.lat*dir>0&&Math.abs(c.along-s.along)<c.halfLength+o.halfLength+PULLS_IN)mine=Math.min(mine,c.lat*dir-c.halfWidth);
    return mine+s.lateral*dir-o.halfWidth>PAST;
  }
  /** Who a road user is to wait for before going into these, or null: on it goes. */
  private refused(m:Mover,chain:ReadonlyArray<{road:Road;part:Part;dir:Dir;end:number}>,waited:number,next:{part:Part;dir:Dir;line:number}|undefined):string|null{
    const idle=new Set<Place>();
    for(const {road,part,dir} of chain){
      const p=part.place;
      if(p.learner){if(this.closed.includes(p))return 'learner';if(p.learner.line-this.at>COMING)idle.add(p);continue}
      // (Not for one that stands there to let this one by, with room past it: each let the other go first. Cambridge 1: 69 s.)
      const other=this.first(p,-dir as Dir,m.id,Infinity,id=>{const o=p.coming?undefined:m.lets?.(id);return !!o&&this.roomPast(road,dir,o)});
      if(other)return other;
      if(part.works==='lights')continue;
      // (Those whose side is closed give way to whoever is coming, but not for ever.)
      if(p.coming&&(dir>0?part.left:part.right)&&waited<TURN)for(const [id,c] of p.coming){
        if(c.seen<this.tick-1){p.coming.delete(id);continue}
        if(c.dir!==dir&&c.time<COMES_FIRST)return id;
      }
      for(const [id,w] of p.waits){
        if(w.seen<this.tick-1){p.waits.delete(id);continue}
        // (Each side in turn: those who have waited longer first. The side with nothing parked on it goes first otherwise.)
        if(w.dir===dir||id===m.id)continue;
        const mine=dir>0?part.left:part.right,theirs=dir>0?part.right:part.left;
        if(w.time>TURN&&w.time>waited||mine&&!theirs&&waited<TURN)return id;
      }
    }
    // Room to come out of the last of them: not into a queue standing there.
    const end=Math.max(-Infinity,...chain.filter(c=>!idle.has(c.part.place)).map(c=>c.end)),q=m.queue?.();
    if(q&&q.back<end+(q.count+1)*QUEUED)return 'queue';
    if((m.stopAt?.()??Infinity)<end+2*m.halfLength)return 'queue';
    // (Nor into a line of them waiting between here and the next, those coming through that one not yet out.)
    if(next&&(next.part.place.learner?this.closed.includes(next.part.place):this.first(next.part.place,-next.dir as Dir,m.id))){
      const last=chain.at(-1)!;let before=0;
      for(const e of last.part.place.on.values())if(e.dir===last.dir&&e.seen>=this.tick-1)before++;
      if((before+1)*QUEUED>next.line+m.halfLength-last.end)return 'queue';
    }
    return null;
  }
  /** Whether another is in a narrow place this one is in too, or let into (so they may meet there). */
  together(t:Turn,id:string):boolean{return t.places.some(p=>{const e=p.on.get(id);return !!e&&e.seen>=this.tick-1})}

  /** Whether one standing here, going `dir` along the road, is beside a car parked opposite with no room for another between them. */
  shuts(road:Road,dir:Dir,o:Vec2&{halfWidth:number;halfLength:number}):boolean{
    if(road.oneway||road.lanes.count<2)return false;
    const {along}=sampleRoad(road,o.x,o.z);
    return this.on(road).some(p=>!p.place.learner&&!p.works&&along+o.halfLength+PULLS_IN>p.from&&along-o.halfLength-PULLS_IN<p.to)&&!this.roomPast(road,-dir as Dir,o);
  }

  /** Whether one the learner meets is waiting its turn, or in a narrow place with it (diagnostics and tests). */
  places(road:Road):ReadonlyArray<{from:number;to:number;learner:boolean}>{return this.on(road).map(p=>({from:p.from,to:p.to,learner:!!p.place.learner}))}
}
