import type {Location,Vec2} from '../contracts';

/**
 * A motorway as it is driven (Location.motorway): one carriageway from a slip road on to the next slip road off, the
 * other carriageway beside it, and where everything on them is. The lanes, the joining and leaving lanes, the hard
 * shoulder, the signs and the markers all come from here, for the drawing, the traffic, the steering and the lessons.
 *
 * Places are given along the carriageway (`s`, metres) and across it (`lat`, metres from its middle, + to the right).
 * Lanes are counted from the left: 0 the left lane, 1 the middle, 2 the right; −1 the joining or leaving lane.
 * Pure: no scene.
 */
export type Motorway=NonNullable<Location['motorway']>;

/** The joining lane beside the left lane, and its taper after (metres): about what a single-lane merge has. */
const JOIN_LANE=180,JOIN_TAPER=75;
/** The taper out to the leaving lane, and that lane up to the nose (metres). */
const LEAVE_TAPER=75,LEAVE_LANE=150;
const YARD=.9144,MILE=1609.34;
const STEP=5;

/** The slip roads ease into the lane beside the left lane, and out of it, over about EASES metres each side of the nose: a corner
 * there is one the assisted steering brakes for. `BLEND`: how softly (metres across). */
const EASES=120,BLEND=1.2;
const under=(top:number,v:number)=>top-BLEND*Math.log1p(Math.exp(Math.min(40,(top-v)/BLEND)));
const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
const hyp=(a:Vec2,b:Vec2)=>Math.hypot(b.x-a.x,b.z-a.z);

/** The line through the points as a curve, a point every STEP metres (the map has one every hundred or so). */
export function curve(points:readonly Vec2[],step=STEP):Vec2[]{
  const fine:Vec2[]=[];
  for(let i=0;i<points.length-1;i++){
    const b=points[i]!,c=points[i+1]!,a=points[i-1]??{x:2*b.x-c.x,z:2*b.z-c.z},d=points[i+2]??{x:2*c.x-b.x,z:2*c.z-b.z};
    const l=hyp(b,c),la=hyp(a,b)||1,ld=hyp(c,d)||1,n=Math.max(1,Math.ceil(l/2));
    // (The slope at each point is that of its two neighbours, scaled to this piece: pieces of very unequal length do not swing.)
    const m=(p:Vec2,q:Vec2,r:Vec2,lp:number,lr:number)=>({x:((q.x-p.x)/lp*lr+(r.x-q.x)/lr*lp)/(lp+lr)*l,z:((q.z-p.z)/lp*lr+(r.z-q.z)/lr*lp)/(lp+lr)*l});
    const mb=m(a,b,c,la,l),mc=m(b,c,d,l,ld);
    for(let k=0;k<n;k++){
      const t=k/n,t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=-2*t3+3*t2,h3=t3-t2;
      fine.push({x:h0*b.x+h1*mb.x+h2*c.x+h3*mc.x,z:h0*b.z+h1*mb.z+h2*c.z+h3*mc.z});
    }
  }
  fine.push(points[points.length-1]!);
  const out:Vec2[]=[fine[0]!];let left=step;
  for(let i=1;i<fine.length;i++){
    const a=fine[i-1]!,b=fine[i]!,l=hyp(a,b);let at=0;
    while(l-at>=left){at+=left;const t=at/l;out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});left=step}
    left-=l-at;
  }
  return out;
}

/** A line to measure along and across. */
export class Line{
  readonly at:number[]=[];
  readonly length:number;
  /** Across at each point, to its right. */
  private readonly right:Vec2[];
  constructor(readonly points:readonly Vec2[]){
    let s=0;
    points.forEach((p,i)=>{if(i)s+=hyp(points[i-1]!,p);this.at.push(s)});
    this.length=s;
    this.right=points.map((_,i)=>{
      const a=points[Math.max(0,i-1)]!,b=points[Math.min(points.length-1,i+1)]!,l=hyp(a,b)||1;
      return {x:-(b.z-a.z)/l,z:(b.x-a.x)/l};
    });
  }
  private piece(s:number):number{
    let lo=0,hi=this.points.length-2;
    while(lo<hi){const mid=(lo+hi)>>1;if(this.at[mid+1]!<s)lo=mid+1;else hi=mid}
    return lo;
  }
  /** The point `s` along and `lat` to the right, and the way the line runs there (radians from north). */
  point(s:number,lat=0):{x:number;z:number;heading:number}{
    const i=this.piece(s),a=this.points[i]!,b=this.points[i+1]!,l=this.at[i+1]!-this.at[i]!||1,t=(s-this.at[i]!)/l;
    const u=Math.max(0,Math.min(1,t)),ra=this.right[i]!,rb=this.right[i+1]!,rx=ra.x+(rb.x-ra.x)*u,rz=ra.z+(rb.z-ra.z)*u;
    return {x:a.x+(b.x-a.x)*t+rx*lat,z:a.z+(b.z-a.z)*t+rz*lat,heading:Math.atan2(rz,rx)};
  }
  private last=0;
  /** Where (x, z) is; `near`: looked for round there first (someone driving along). Null beyond its ends or over `within` metres off. */
  find(x:number,z:number,near?:number,within=120):{s:number;lat:number}|null{
    const look=(from:number,to:number)=>{
      let best=Infinity,s=0,lat=0;
      for(let i=Math.max(0,from);i<Math.min(this.points.length-1,to);i++){
        const a=this.points[i]!,b=this.points[i+1]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
        const along=((x-a.x)*dx+(z-a.z)*dz)/l,t=Math.max(0,Math.min(l,along)),d=Math.hypot(a.x+dx/l*t-x,a.z+dz/l*t-z);
        if(d<best){best=d;s=this.at[i]!+t;lat=(dx*(z-a.z)-dz*(x-a.x))/l}
      }
      return {best,s,lat};
    };
    const i=near!==undefined?this.piece(near):this.last;
    let got=look(i-25,i+25);
    if(got.best>within||got.s<=this.at[Math.max(0,i-25)]!||got.s>=this.at[Math.min(this.points.length-1,i+25)]!)got=look(0,this.points.length);
    this.last=this.piece(got.s);
    return got.best>within||got.s<=0||got.s>=this.length?null:{s:got.s,lat:got.lat};
  }
}

export type SignKind='ahead-mile'|'ahead-half'|'exit'|'count-300'|'count-200'|'count-100'|'start'|'lanes'|'lanes-end'|'phone';
export interface MotorwaySign{kind:SignKind;s:number;lat:number}

export class MotorwayLayout{
  readonly driven:Line;readonly other:Line;
  readonly lanes:number;readonly lane:number;readonly shoulder:number;
  /** The middle of each lane, from the left (metres across). */
  readonly middles:number[];
  /** The left edge of the left lane, and the right edge of the right one. */
  readonly left:number;readonly right:number;
  /** The middle of the joining and leaving lanes. */
  readonly beside:number;
  /** The slip road on: where it begins, where its lane comes beside the left lane (the nose), where the lane ends, and where its taper does. */
  readonly join:{start:number;nose:number;end:number;taper:number};
  /** The slip road off: where the taper out begins, where its lane is full, the nose, and the line at its end. */
  readonly leave:{taper:number;lane:number;nose:number;end:number};
  /** The slip roads as driven, from the start to the end of the taper, and from the taper out to the line at the end. */
  readonly on:Line;readonly off:Line;
  readonly signs:MotorwaySign[];
  private readonly onLat:(s:number)=>number;
  private readonly offLat:(s:number)=>number;

  constructor(readonly place:Motorway){
    this.driven=new Line(curve(place.driven));this.other=new Line(curve(place.other));
    this.lanes=place.lanes;this.lane=place.laneWidth;this.shoulder=place.shoulder;
    this.right=this.lanes*this.lane/2;this.left=-this.right;
    this.middles=Array.from({length:this.lanes},(_,i)=>this.left+(i+.5)*this.lane);
    this.beside=this.left-this.lane/2;
    const across=(line:readonly Vec2[])=>curve(line).map(p=>this.driven.find(p.x,p.z)).filter((p):p is {s:number;lat:number}=>!!p);
    const reading=(list:Array<{s:number;lat:number}>)=>(s:number)=>{
      const i=list.findIndex(p=>p.s>=s),j=i<0?list.length-1:Math.max(1,i),a=list[j-1]!,b=list[j]!;
      return a.lat+(b.lat-a.lat)*Math.max(0,Math.min(1,(s-a.s)/((b.s-a.s)||1)));
    };
    const on=across(place.on.line),off=across(place.off.line);
    this.onLat=reading(on);this.offLat=reading(off);
    const nose=on.find(p=>p.lat>=this.beside)!.s,away=off.find(p=>p.lat<=this.beside)!.s;
    this.join={start:on[0]!.s,nose,end:nose+JOIN_LANE,taper:nose+JOIN_LANE+JOIN_TAPER};
    this.leave={taper:away-LEAVE_LANE-LEAVE_TAPER,lane:away-LEAVE_LANE,nose:away,end:off[off.length-1]!.s};
    const way=(from:number,to:number,line:readonly Vec2[],first:boolean)=>{
      // (Its own line where it is a road of its own, and beside the left lane from the nose on.)
      const own=curve(line).filter(p=>{const q=this.driven.find(p.x,p.z);return !!q&&(first?q.s<this.join.nose-EASES-3:q.s>this.leave.nose+EASES+3)});
      const lanes:Vec2[]=[];for(let s=from;s<=to;s+=STEP)lanes.push(this.driven.point(s,this.slipAt(s)));
      return new Line(curve(first?[...own,...lanes]:[...lanes,...own]));
    };
    this.on=way(this.join.nose-EASES,this.join.taper,place.on.line,true);
    this.off=way(this.leave.taper,this.leave.nose+EASES,place.off.line,false);
    // Signs on the verge, left of the hard shoulder.
    const verge=this.left-this.shoulder-2.6,t=this.leave.taper;
    this.signs=[{kind:'start',s:this.join.nose-120,lat:this.onLat(this.join.nose-120)-this.lane/2-this.shoulder-2},
      {kind:'ahead-mile',s:t-MILE,lat:verge-1.2},{kind:'ahead-half',s:t-MILE/2,lat:verge-1.2},
      {kind:'count-300',s:t-300*YARD,lat:verge+.9},{kind:'count-200',s:t-200*YARD,lat:verge+.9},{kind:'count-100',s:t-100*YARD,lat:verge+.9},
      {kind:'exit',s:this.leave.nose-15,lat:verge-this.lane-.6}];
  }

  /** The middle of the slip road's lane at `s` (joining or leaving): its own way, then beside the left lane, and in by its taper. */
  slipAt(s:number):number{
    const {join:j,leave:l}=this,into=this.middles[0]!;
    if(s<=j.end)return s<j.nose-EASES?this.onLat(s):under(this.beside,this.onLat(s));
    if(s<=j.taper)return this.beside+(into-this.beside)*smooth((s-j.end)/JOIN_TAPER);
    if(s<l.taper)return into;
    if(s<l.lane)return into+(this.beside-into)*smooth((s-l.taper)/LEAVE_TAPER);
    return s>l.nose+EASES?this.offLat(s):under(this.beside,this.offLat(s));
  }
  /** Whether the joining or the leaving lane runs beside the left lane at `s` (so that it can be changed from or to). */
  hasBeside(s:number):boolean{return s>=this.join.nose&&s<this.join.end||s>=this.leave.lane&&s<this.leave.nose}
  /** The left edge of the running lanes at `s`, the joining or leaving lane counted. */
  edgeAt(s:number):number{
    const {join:j,leave:l}=this,w=this.lane;
    if(s>=j.nose&&s<=j.taper)return s<=j.end?this.slipAt(s)-w/2:this.left-w*(1-(s-j.end)/JOIN_TAPER);
    if(s>=l.taper&&s<=l.nose)return s>=l.lane?this.slipAt(s)-w/2:this.left-w*(s-l.taper)/LEAVE_TAPER;
    return this.left;
  }
  /** Which lane someone `lat` across is in: −1 beside the left lane (joining, leaving, or the hard shoulder), up to the last lane. */
  laneOf(lat:number):number{return Math.max(-1,Math.min(this.lanes-1,Math.floor((lat-this.left)/this.lane)))}
  /** What is under a place on the carriageway driven or its slip roads: a lane, the hard shoulder, or null. */
  under(x:number,z:number):{s:number;lat:number;part:'lane'|'shoulder'|'slip'}|null{
    const q=this.driven.find(x,z);
    if(q&&q.lat<=this.right+.9&&q.lat>=this.edgeAt(q.s)-this.shoulder)return {...q,part:q.lat>=this.edgeAt(q.s)-.2?'lane':'shoulder'};
    for(const line of [this.on,this.off]){
      const p=line.find(x,z,undefined,8);
      if(p&&p.lat<=this.lane/2+(line===this.off&&p.s>this.twoFrom?this.lane:.6)&&p.lat>=-this.lane/2-this.slipShoulder(line,p.s))
        return {...(q??{s:0,lat:0}),part:p.lat>=-this.lane/2-.2?'slip':'shoulder'};
    }
    return null;
  }
  /** From here on the slip road off has two lanes (metres along it). */
  get twoFrom():number{return this.off.length-170}
  /** The hard shoulder of a slip road, narrowing away before its end. */
  slipShoulder(line:Line,s:number):number{return line===this.off?this.shoulder*Math.max(.15,Math.min(1,(this.off.length-60-s)/60)):this.shoulder}
}

/** The middle of the central reservation, every `step` metres: where the barrier stands. */
export function barrier(road:MotorwayLayout,step=20):Vec2[]{
  const out:Vec2[]=[];
  for(let s=5;s<road.driven.length-5;s+=step){
    const a=road.driven.point(s,road.right),o=road.other.find(a.x,a.z,undefined,60);if(!o)continue;
    const b=road.other.point(o.s,road.right);out.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
  }
  return out;
}
/** What is solid on it: the central barrier. */
export function barrierBlocks(road:MotorwayLayout):Location['blocks']{
  const line=barrier(road);
  return line.slice(1).map((b,i)=>{const a=line[i]!;return {id:`central-barrier-${i}`,kind:'wall' as const,position:{x:(a.x+b.x)/2,z:(a.z+b.z)/2},headingDeg:Math.atan2(b.x-a.x,-(b.z-a.z))*180/Math.PI,
    size:{width:.4,depth:hyp(a,b)+.3,height:.9},occludes:false,shape:'box' as const}});
}

const layouts=new WeakMap<Motorway,MotorwayLayout>();
/** A place's motorway, laid out once; null for everywhere without one. */
export function motorwayOf(place:Location):MotorwayLayout|null{
  if(!place.motorway)return null;
  let l=layouts.get(place.motorway);
  if(!l)layouts.set(place.motorway,l=new MotorwayLayout(place.motorway));
  return l;
}
