import type {Location,Pose,Road,SimModule,Vec2} from '../../contracts';
import {pointToBox} from '../collisions';
import type {FigurePose} from '../crowd';
import {schoolFrontages} from '../junctionControls';
import {pavementWidthAt,pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../roadGeometry';
import type {StepOut} from '../../actors/stepOut';

/**
 * A school crossing patrol (the lollipop person) at the kerb outside a school, in a free drive by day: as children come to cross,
 * and all that is coming can stop, they walk out with the sign, the children go over, and they walk back. Traffic waits for them as
 * it does for anyone it lets over; the learner is to. By simulated time.
 */
export interface PatrolPlace{id:string;road:Road;along:number;
  /** The school's side of the road (1: right of the way it runs). */
  side:1|-1;half:number;
  /** On each side, how far along its pavement there is to walk away (metres; back the way the road runs, if negative): the school's side first. */
  off:readonly [number,number]}

/** From right outside a school, the patrol stands as near as it can within so many metres; this far from a junction, a crossing, and the road's ends. */
const NEAR=40,CLEAR={junction:14,crossing:22,end:16};
/** The widest road crossed with a patrol (metres), and the fastest (mph). */
const WIDEST=10.5,FASTEST=40;
/** Behind the kerb: where the patrol stands, and where the children wait (metres). The patrol is this far along from them. */
const AT_KERB=.55,WAITS=.95,BESIDE=1.5,APART=.75;
const WALK={patrol:1.25,child:1.12},EASY=1.6;
/** Seconds: the children at the kerb before the patrol goes; the patrol in place before they do; and between one crossing and the next. */
const READY=1.5,SET=.9,REST=9;
/** They turn so fast (radians a second). */
const TURNS=3;

/** Where along a road, and to its side, is in the world. */
function spot(p:PatrolPlace,along:number,out:number):Vec2{const c=pointAtAlong(p.road,p.along+along),l=p.side*out;return {x:c.x-c.direction.z*l,z:c.z+c.direction.x*l}}

/** The schools' patrols: where there is room, `free` of posts, walls and parked cars (a place, and how much room round it). */
export function patrolPlaces(location:Location,free:(p:Vec2,room:number)=>boolean):PatrolPlace[]{
  const crossings=location.crossings.map(c=>pointAtAlong(location.roads.find(r=>r.id===c.roadId)!,c.along)),out:PatrolPlace[]=[];
  for(const f of schoolFrontages(location)){
    const {road}=f,half=roadHalfWidth(road),long=road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);
    if(road.oneway||half*2>WIDEST||(road.speedLimitMph??30)>FASTEST||road.pavementWidth<1.6)continue;
    for(let d=0;d<=NEAR;d=d>0?-d:-d+2){
      if(d<-NEAR)break;
      const along=f.along+d;if(along<CLEAR.end||along>long-CLEAR.end)continue;
      const p:PatrolPlace={id:`patrol-${f.id}`,road,along,side:f.side,half,off:[0,0]},middle=spot(p,0,0);
      if(location.junctions.some(j=>Math.hypot(j.position.x-middle.x,j.position.z-middle.z)<j.radius+CLEAR.junction)||crossings.some(c=>Math.hypot(c.x-middle.x,c.z-middle.z)<CLEAR.crossing))continue;
      const paved=(a:number,o:number)=>{const q=spot(p,a,o);return surfaceAt(location,q.x,q.z)?.kind==='pavement'&&free(q,.35)};
      // (The way over: the road from kerb to kerb, nothing standing in it; and both ends of it on the pavement.)
      let ok=true;
      for(const a of [-BESIDE,-APART/2,APART/2]){
        for(let o=-half+.4;o<=half-.4&&ok;o+=.5){const q=spot(p,a,o);ok=surfaceAt(location,q.x,q.z)?.kind==='carriageway'&&free(q,.5)}
        ok=ok&&paved(a,half+WAITS)&&paved(a,half+AT_KERB)&&paved(a,-half-WAITS);
      }
      if(!ok)continue;
      // (Then along the pavement, the way there is most of it.)
      const walk=(side:1|-1)=>{
        const lane=half+Math.min(pavementWidthAt(road,along,p.side*side)*.62,2.2);let best=0;
        for(const s of [1,-1]){let n=0;while(n<16&&paved(s*(n+1),side*lane)&&paved(s*(n+1),side*(lane-.4)))n++;if(n>Math.abs(best))best=s*n}
        return Math.abs(best)<3?0:best-Math.sign(best);
      };
      out.push({...p,off:[walk(1),walk(-1)]});break;
    }
  }
  return out;
}

/** Somebody of the crossing's: where they are, and the way they are walking. */
interface One{id:string;kind:'patrol'|'child';height:number;x:number;z:number;heading:number;speed:number;walked:number;to:Vec2[];face:number|null}
export interface Coming{pose:Pose;speed:number;halfWidth:number;halfLength:number}
export interface Sees{
  /** Whether all that is coming would stop for someone stepping out here now (stepOut.ts). */
  safe(step:StepOut):boolean;
  /** Every vehicle near, the learner's too. */
  vehicles():readonly Coming[]}

export class SchoolCrossing implements SimModule{
  readonly id:string;
  readonly patrol:One;readonly children:readonly One[];
  /** Out in the road with the sign. */
  state:'kerb'|'out'|'set'|'back'='kerb';
  /** Which side the children are on now: the school's (1), or over the road. */
  private at:1|-1=1;
  private stage:'coming'|'ready'|'over'|'away'='coming';
  private waited=0;private stood=0;private rest=0;
  readonly step:StepOut;
  constructor(readonly place:PatrolPlace,private readonly sees:Sees){
    this.id=place.id;
    const {half}=place,over=[spot(place,0,half+.3),spot(place,0,0),spot(place,0,-half-.3)];
    this.step={at:0,line:over,zebra:false,fast:false,lights:null};
    const one=(id:string,kind:One['kind'],height:number,p:Vec2):One=>({id,kind,height,x:p.x,z:p.z,heading:0,speed:0,walked:0,to:[],face:null});
    this.patrol=one(`${place.id}-person`,'patrol',1.76,spot(place,-BESIDE,half+AT_KERB));
    this.children=[1.22,1.38].map((h,i)=>one(`actor-${place.id}-child-${i+1}`,'child',h,this.wait(i,1)));
    this.reset();
  }
  /** Where a child waits on a side, and goes to from there along the pavement. */
  private wait(i:number,side:1|-1):Vec2{return spot(this.place,(i-.5)*APART,side*(this.place.half+WAITS))}
  private far(i:number,side:1|-1):Vec2[]{
    const {place}=this,off=place.off[side>0?0:1],lane=place.half+Math.min(pavementWidthAt(place.road,place.along,place.side*side)*.62,2.2)-(i?.6:0),s=Math.sign(off),out:Vec2[]=[];
    for(let a=2;a<=Math.abs(off);a+=2)out.push(spot(place,s*a,side*lane));
    return out;
  }
  private facing(from:Vec2,to:Vec2):number{return Math.atan2(to.x-from.x,-(to.z-from.z))}
  /** Facing over the road, from a side of it. */
  private across(side:1|-1):number{return this.facing(spot(this.place,0,side),spot(this.place,0,-side))}

  fixedUpdate(dt:number):void{
    const {place,patrol,children}=this,{half}=place;
    // The children: up to the kerb, over once the sign is out, away along the pavement, and after a while back again.
    if(this.stage==='coming'&&children.every(c=>!c.to.length)){this.stage='ready';this.waited=0;for(const c of children)c.face=this.across(this.at)}
    else if(this.stage==='ready')this.waited+=dt;
    else if(this.stage==='over'&&children.every(c=>!c.to.length)){
      this.at=this.at>0?-1:1;this.stage='away';this.rest=0;
      children.forEach((c,i)=>{c.to=this.far(i,this.at)});
    }else if(this.stage==='away'&&children.every(c=>!c.to.length)){
      this.rest+=dt;const [a,b]=children as [One,One];a.face=this.facing(a,b);b.face=this.facing(b,a);
      if(this.rest>REST){this.stage='coming';children.forEach((c,i)=>{c.to=[...this.far(i,this.at).reverse().slice(1),this.wait(i,this.at)]})}
    }
    // The patrol.
    if(this.state==='kerb'){
      patrol.face=this.across(1);
      if(this.stage==='ready'&&this.waited>READY&&this.safe()){this.state='out';patrol.to=[spot(place,-BESIDE,.1)]}
    }else if(this.state==='out'&&!patrol.to.length){this.state='set';this.stood=0;this.towards=this.nearest()}
    else if(this.state==='set'){
      // (Facing whoever is nearest along the road.)
      patrol.face=this.facing(spot(place,0,0),spot(place,2*this.towards,0));this.stood+=dt;
      if(this.stage==='ready'&&this.stood>SET&&this.stopped())this.go();
      // (Back once they are all up on the other side.)
      if(this.stage==='away'||this.stage==='over'&&children.every(c=>-sampleRoad(place.road,c.x,c.z).lateral*place.side*this.at>half+.2)){this.state='back';patrol.to=[spot(place,-BESIDE,half+AT_KERB)]}
    }else if(this.state==='back'&&!patrol.to.length)this.state='kerb';
    for(const o of [patrol,...children])this.move(o,dt);
  }
  /** Which way along the road the nearest vehicle is; the way the traffic on the school's side comes from, with none about. */
  private towards:1|-1=-1;
  private nearest():1|-1{
    const c=spot(this.place,0,0),n=spot(this.place,2,0);let best=60,way:1|-1=-1;
    for(const v of this.sees.vehicles()){const dx=v.pose.position.x-c.x,dz=v.pose.position.z-c.z,d=Math.hypot(dx,dz),on=dx*(n.x-c.x)+dz*(n.z-c.z);if(d<best&&sampleRoad(this.place.road,v.pose.position.x,v.pose.position.z).distance<this.place.half+.5){best=d;way=on>0?1:-1}}
    return way;
  }
  private go():void{this.stage='over';this.children.forEach((c,i)=>{c.to=[this.wait(i,this.at>0?-1:1)]})}
  /** Nothing in the way over, and all that is coming able to stop. */
  private safe():boolean{return this.sees.safe(this.step)&&this.sees.vehicles().every(v=>[-BESIDE,-APART/2,APART/2].every(a=>[-.5,0,.5].every(o=>{const p=spot(this.place,a,o*this.place.half*1.6);return pointToBox(p.x,p.z,v.pose,v.halfWidth,v.halfLength)>1})))}
  /** And stopped, or nearly, before the children set off. */
  private stopped():boolean{const c=spot(this.place,0,0);return this.safe()&&this.sees.vehicles().every(v=>v.speed<1.5||Math.hypot(v.pose.position.x-c.x,v.pose.position.z-c.z)>28)}

  private move(o:One,dt:number):void{
    const next=o.to[0],most=WALK[o.kind];
    if(!next){o.speed=0;if(o.face!==null)this.turn(o,o.face,dt);return}
    const dx=next.x-o.x,dz=next.z-o.z,far=Math.hypot(dx,dz);
    if(far<.05){o.to.shift();return}
    let left=far;for(let i=1;i<o.to.length;i++)left+=Math.hypot(o.to[i]!.x-o.to[i-1]!.x,o.to[i]!.z-o.to[i-1]!.z);
    const want=Math.min(most,Math.sqrt(2*EASY*left)+.08),way=Math.atan2(dx,-dz),off=Math.abs(Math.atan2(Math.sin(way-o.heading),Math.cos(way-o.heading)));
    this.turn(o,way,dt);
    // (Turned about first, then off; and never on into a car that did not stop.)
    o.speed=off>1?0:Math.min(want,o.speed+EASY*dt);
    const step=Math.min(far,o.speed*dt),p={x:o.x+dx/far*step,z:o.z+dz/far*step},ahead={x:o.x+dx/far*(step+.5),z:o.z+dz/far*(step+.5)};
    if(this.sees.vehicles().some(v=>pointToBox(ahead.x,ahead.z,v.pose,v.halfWidth,v.halfLength)<.45)){o.speed=0;return}
    o.x=p.x;o.z=p.z;o.walked+=step;
  }
  private turn(o:One,to:number,dt:number):void{const by=Math.atan2(Math.sin(to-o.heading),Math.cos(to-o.heading));o.heading+=Math.sign(by)*Math.min(Math.abs(by),TURNS*dt)}

  /** Those of them in the road, or about to be: for traffic to wait for. */
  others():Array<{id:string;pose:Pose;speed:number;halfLength:number;halfWidth:number;wants:{step:StepOut;for:number}|null;ahead:()=>Pose[]}>{
    const wants=this.state!=='kerb'||this.stage==='ready'&&this.waited>READY;
    return [this.patrol,...this.children].map((o,i)=>({id:o.id,pose:this.pose(o),speed:o.speed,halfLength:.3,halfWidth:.3,wants:wants&&i===0?{step:this.step,for:99}:null,ahead:()=>[]}));
  }
  pose(o:One):Pose{return {position:{x:o.x,y:0,z:o.z},heading:o.heading}}
  figure(o:One,y:number):FigurePose{
    const waits=o.kind==='child'&&this.stage==='ready'&&this.state==='kerb'||o.kind==='patrol'&&this.state==='kerb',c=(this.waited+this.rest+o.height)%6;
    return {x:o.x,y,z:o.z,heading:o.heading,stride:o.walked,walking:o.speed>.05,...(waits&&c<1.4?{look:'right' as const}:waits&&c>3&&c<4.4?{look:'left' as const}:{})};
  }
  reset():void{
    const {place,patrol,children}=this;
    this.state='kerb';this.stage='away';this.at=1;this.waited=0;this.stood=0;this.rest=REST/2;
    const k=spot(place,-BESIDE,place.half+AT_KERB);Object.assign(patrol,{x:k.x,z:k.z,heading:this.across(1),speed:0,walked:0,to:[]});
    children.forEach((c,i)=>{const p=this.far(i,1).at(-1)??this.wait(i,1);Object.assign(c,{x:p.x,z:p.z,heading:this.across(1),speed:0,walked:0,to:[]})});
  }
  dispose():void{}
}
