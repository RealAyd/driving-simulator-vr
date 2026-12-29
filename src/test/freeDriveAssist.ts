import type {Pose,Vec2} from '../contracts';
import type {KerbFootprint} from '../world/townscape';
import {SteeringAssist} from '../vehicle/steeringAssist';
import {stepVehicle,type VehicleParams,type VehicleState} from '../vehicle/kinematics';
import type {IndicatorState} from '../vehicle/indicators';
import {wayKey,type RoadNetwork,type RoadPos,type RouteLeg} from './route';
import {ownWay} from './ownWay';
import {routeLanePath} from './routePath';
import {pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../world/roadGeometry';

/**
 * Assisted steering when there is no set route (free driving): the lane of the road the car is on, out past parked
 * cars, straight on at junctions, and into the next turning on the side signalled (one turning for each signal: the
 * indicator does not cancel itself here). The way ahead is worked out again as the car nears its end, when the
 * signal changes, and when the driver has steered somewhere else. Where the way ahead can only end (a cul-de-sac, the
 * edge of the area), the car is brought to a stop before the end.
 */
export class FreeDriveAssist{
  readonly assist:SteeringAssist;
  private signal:IndicatorState='off';
  /** The signalled turning has been taken: straight on again until the signal changes. */
  private spent=false;
  /** Where (along the path) the signalled turning is, if the path takes one. */
  private turnAt:number|null=null;

  constructor(private readonly net:RoadNetwork,private readonly parked:readonly KerbFootprint[],private readonly params:VehicleParams){
    // (The assistance slows the car for the bends itself, brakeFor: each is taken at the speed it will have there, not cut early.)
    this.assist=new SteeringAssist([{x:0,z:0},{x:0,z:1}],params,SLOWING);
  }

  /** The legs of the route whose end this goes on from, where on this way that end is (metres), and whether the car has passed it. */
  private joined:{legs:readonly RouteLeg[];end:number;past:boolean}|null=null;

  /**
   * Whether this steers rather than the route: past its end, and over its last metres on the way there, so that what comes right after
   * the end is slowed for in time. (`legs`: the route's, null where it has none to go on from, as in a manoeuvre.)
   */
  follows(route:SteeringAssist,legs:readonly RouteLeg[]|null,pose:Pose):boolean{
    const {x,z}=pose.position;
    if(route.ended(x,z))return true;
    if(!legs?.length)return false;
    const near=(a:SteeringAssist)=>{const on=a.pointAt(a.progress(x,z));return Math.hypot(on.x-x,on.z-z)<JOIN_WITHIN};
    const joined=this.joined?.legs===legs?this.joined:null;
    // (Round a corner the route ends at, the car is past it without having come to it: seen on the way joined there.)
    if(joined&&!joined.past)joined.past=near(this.assist)&&this.assist.progress(x,z)>joined.end;
    return !!joined?.past||route.length-route.progress(x,z)<JOIN_BEFORE&&(near(route)||!!joined&&near(this.assist));
  }

  /** Once a frame while it follows a route: up to the route's end the route's own way, and on from there. */
  updateAfter(route:SteeringAssist,legs:readonly RouteLeg[]|null,pose:Pose,signal:IndicatorState,speed=0):void{
    const {x,z}=pose.position;
    const joined=this.joined?.legs===legs?this.joined:null;
    if(!legs?.length||joined?.past||route.ended(x,z)){this.update(pose,signal,speed);return}
    const another=this.tryTip(pose);
    if(joined&&signal===this.signal&&!another)return;
    const end=route.length-route.progress(x,z),last=legs.at(-1)!;
    // Worked out from where the route ends, not from where the car is, along the legs before it too: a roundabout begun there is gone
    // round (from inside one, the way went straight over its island), a corner there rounded.
    this.signal=signal;this.spent=false;
    const to=this.goOn({road:last.road,dir:last.dir,along:last.to},legs,pose,signal==='off'?null:signal,speed,end,0,signal==='off'?another:null);
    // (No other way than round a tip: as it is.)
    if(joined&&another&&to===null){this.wideTip=null;return}
    // (With no way on to join, from where the car is.)
    this.joined={legs,end:to??0,past:to===null};
    if(to===null)this.update(pose,signal,speed);
  }

  /** The legs of the way it is on, and which of them the car has come to. */
  private legs:readonly RouteLeg[]=[];
  private leg=0;

  /** Where the car is on its legs; `ring`: between two of them, on a roundabout (its ring is no road of the network's). */
  private onLegs(pose:Pose):{pos:RoadPos;ring:boolean}|null{
    const p=pose.position,fx=Math.sin(pose.heading),fz=-Math.cos(pose.heading);
    const on=(l:RouteLeg)=>{
      const along=Math.max(Math.min(l.from,l.to),Math.min(Math.max(l.from,l.to),sampleRoad(l.road,p.x,p.z).along)),q=pointAtAlong(l.road,along);
      const d=Math.hypot(q.x-p.x,q.z-p.z);
      // (How ill it fits: off its middle, and not going its way.)
      return {along,d,ill:d+ASKEW_LEG*(1-(q.direction.x*fx+q.direction.z*fz)*l.dir),begun:Math.abs(along-l.from)>AT_LEG_END};
    };
    if(!this.legs[this.leg])return null;
    // On to the next that fits better, of those the car is well on to: off a side road it can still be beside the road it left, and a leg of a
    // few metres between two roundabouts can be driven by without having been on it.
    for(let n=1,by=0;by<LEGS_ON&&n<this.legs.length-this.leg;n++){
      const o=this.legs[this.leg+n]!,then=on(o);by+=Math.abs(o.to-o.from);
      if(then.begun&&then.d<roadHalfWidth(o.road)&&then.ill<on(this.legs[this.leg]!).ill){this.leg+=n;n=0;by=0}
    }
    const l=this.legs[this.leg]!,next=this.legs[this.leg+1],here=on(l),pos={road:l.road,dir:l.dir,along:here.along};
    if(next&&Math.abs(here.along-l.to)<=AT_LEG_END){
      const a=pointAtAlong(l.road,l.to),b=pointAtAlong(next.road,next.from);
      if(Math.hypot(a.x-b.x,a.z-b.z)>RING_APART)return {pos:{...pos,along:l.to},ring:true};
    }
    return {pos,ring:false};
  }

  /**
   * Goes on from `pos` by a new way, worked out along the legs that lead up to it, if the car is on that (not already past where it leaves a
   * roundabout). `room`: metres before the car is there; `round`: metres it can be past there, on the roundabout.
   * `another`: the turnings not to take, only a way that leads on without them.
   * How far on this way that place is (metres), or null: it is not taken.
   */
  private goOn(pos:RoadPos,legs:readonly RouteLeg[],pose:Pose,turn:'left'|'right'|null,speed:number,room=0,round=0,another:readonly string[]|null=null):number|null{
    const {x,z}=pose.position,before:RouteLeg[]=[];
    for(let i=legs.length-1,m=0;i>=0&&m<LEAD_IN;i--){
      const l=legs[i]!,long=Math.abs(l.to-l.from),used=Math.min(long,LEAD_IN-m);
      before.unshift({...l,from:l.to-l.dir*used});m+=used;
    }
    const way=this.wayFrom(pos,pose.heading,turn,speed,room,before,another??[]);
    if(another&&(way.ends||way.tight!==null||way.wide)){this.wideTip=null;return null}
    const path=way.tight===null?way.path:way.path.slice(0,way.tight+1),lead=leadOf(before),from=nearest(path,pose.position,lead+round),a=path[from],b=path[from+1];
    if(!a||!b||path.length-from<3)return null;
    const l=Math.hypot(b.x-a.x,b.z-a.z)||1;
    // (Before a route's end it is on the right roads, if in another lane than this way begins in.)
    if(!room&&(Math.hypot(a.x-x,a.z-z)>ON_IT||((b.x-a.x)*Math.sin(pose.heading)-(b.z-a.z)*Math.cos(pose.heading))/l<ALONG_IT))return null;
    // (Nor one that ends before the car can have stopped.)
    if((way.ends||way.tight!==null)&&pathLength(path.slice(from))-STOP_SHORT<speed*speed/(2*END_BRAKING))return null;
    const at=nearest(path,pointAtAlong(pos.road,pos.along),lead),to=at>from?pathLength(path.slice(from,at+1)):0;
    this.from={x,z};
    this.assist.setPath([{x,z},...path.slice(from+1)]);
    this.assist.placedAt(0);
    this.planned=true;
    this.turnAt=way.turnAt===null?null:way.turnAt+to;
    this.ends=way.ends||way.tight!==null;
    this.legs=way.legs;this.leg=0;this.setTip(way.tip);
    return to;
  }

  /** Once a frame: the way ahead kept up to date. `speed` (m/s): a turning signalled is not one too near to slow for. */
  update(pose:Pose,signal:IndicatorState,speed=0):void{
    const {x,z}=pose.position;
    const along=this.assist.progress(x,z),p=this.assist.pointAt(along),another=this.tryTip(pose);
    const onPath=this.planned&&Math.hypot(p.x-x,p.z-z)<4;
    // In a turn (the path turning sharply just here), a change of signal waits until the car is out of it: the way
    // worked out again from the middle of a junction left the turn half made, and the car ran wide off the road (a
    // signal cancelled, or the next one given, a moment early).
    // (Looked at bit by bit: one way and then the other, an S at a junction, is a turn though it ends up as it began.)
    const turning=onPath&&this.assist.length-along>TURN_AHEAD&&[4,8,12].some(d=>Math.abs(this.assist.turnBetween(along-TURN_BEHIND,along+d))>TURNING);
    const before={signal:this.signal,spent:this.spent},changed=signal!==this.signal,here=onPath?this.onLegs(pose):null;
    // (A way it could not take from there is asked for again a little further on; meanwhile the one it is on is kept up as before.)
    const asks=changed&&!(this.kept?.signal===signal&&onPath&&Math.hypot(this.kept.x-x,this.kept.z-z)<ASK_AGAIN);
    if(asks&&!turning){this.signal=signal;this.spent=false}
    else{
      // (The way goes straight on from there as it is: worked out again just past the turning, on the bend out of it or still on the
      // roundabout, the car swung round for another road, over the kerb.)
      if(this.turnAt!==null&&along>this.turnAt+15){this.spent=true;this.turnAt=null}
      // (Nor is a way running short worked out again there: from halfway round, the new one left the turn half made too.)
      if(onPath&&(turning||this.assist.length-along>60&&!another))return;
      // (Nor every frame where a way soon ends: only once the car has gone a little further, never while it stands there.)
      if(onPath&&this.from&&Math.hypot(this.from.x-x,this.from.z-z)<AGAIN)return;
    }
    this.from={x,z};
    const turn=this.signal==='off'||this.spent?null:this.signal;
    // On its way: from the place on its road it has come to, by a way it is on. On a roundabout the one signalled if that exit is still to
    // come (signalling left, else the next it can take). With none it can take, as before for now.
    if(here){
      const legs=[...this.legs.slice(0,this.leg),{...this.legs[this.leg]!,to:here.pos.along}];
      const go=(t:typeof turn)=>this.goOn(here.pos,legs,pose,t,speed,0,here.ring?ROUND_IT:0,changed||t?null:another)!==null;
      if(go(turn)||here.ring&&turn==='left'&&go(null))return;
      // (Another way than round a tip, and none to be had from here: asked for again a little further on.)
      if(another&&!changed&&this.assist.length-along>60)return;
      if(this.assist.length-along>TURN_AHEAD){
        if(this.signal!==before.signal){this.kept={signal,x,z};this.signal=before.signal;this.spent=before.spent;return}
        // (Running short, and none found along its roads: from where the car stands, while there is still room to stop.)
        if(here.ring)return;
      }
    }
    // From where the car is; at the very end of a road (the map has the street carry on as another road that the
    // junctions do not join), from the road just ahead of the car instead.
    let plan:{path:Vec2[];legs:RouteLeg[];turnAt:number|null;ends:boolean;tip:Tip|null}|null=null;
    for(const ahead of [0,6,12]){
      const pos=this.net.locate(x+Math.sin(pose.heading)*ahead,z-Math.cos(pose.heading)*ahead,pose.heading,true);
      if(!pos)continue;
      let {path,legs,turnAt,ends,tight,tip}=this.wayFrom(pos,pose.heading,turn,speed);
      if(path.length<2)continue;
      // (With no other way to take from the start, it is taken as it is, if the car can make it: a hairpin it cannot is stopped
      // before, not driven off the road at. Newtownards, Rathmullan Drive.)
      if(tight===0)tight=tooTight(path);
      if(tight){path=path.slice(0,tight+1);ends=true}
      // (The road just ahead only where it carries on the car's way: one that doubles back from the end of this road,
      // two roads meeting at a point on the edge of the area, is no way on, and the car ran off the road trying.)
      if(ahead>0&&plan){const a=path[0]!,b=path[1]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;if(((b.x-a.x)*Math.sin(pose.heading)-(b.z-a.z)*Math.cos(pose.heading))/l<CARRIES_ON)continue}
      plan={path,legs,turnAt,ends,tip};
      if(pathLength(path)>=15)break;
    }
    if(!plan)return;
    const {path,turnAt}=plan;
    // The car is at the path's start. A path that starts some metres ahead (planned just before a junction, it starts
    // beyond it) starts from the car instead: otherwise a later part of it that comes back along the same street the
    // other way could be nearer, and the car followed that part backwards, across the road and off it.
    const first=path[0]!,gap=(first.x-x)*Math.sin(pose.heading)-(first.z-z)*Math.cos(pose.heading);
    // (Nor on to a way that sets off across the car's from well away from it: just out of a turn it was that of the road crossing there, and
    // the car swerved for it, over the kerb. The way it is on, while there is any left. Exeter, Bad Homburg Way; Aylesbury, Coldharbour Way.)
    // (To its last metre where it is one to stop at the end of, but for a way that begins ahead of the car. Hydebank, Hospital Road.)
    if(onPath&&!changed&&(this.ends&&gap<=START_GAP||this.assist.length-along>TURN_AHEAD)&&Math.hypot(first.x-x,first.z-z)>AWAY&&setsOffAcross(pose.heading,path))return;
    if(gap>START_GAP)path.unshift({x,z});
    this.assist.setPath(path);
    this.assist.placedAt(0);
    this.assist.progress(x,z);
    this.planned=true;
    this.turnAt=turnAt;
    this.ends=plan.ends;
    this.legs=plan.legs;this.leg=0;this.setTip(plan.tip);
  }
  /**
   * The way on from a place on a road, one the car can drive; `room` metres before the car is there. `before`: the legs that lead up to it
   * (the way is worked out along them too, and given with them). `tight`: where on it a turn no car can make begins;
   * `tip`: its stretch round the tip of an island, where that has not been tried yet; `wide`: it goes round
   * one the car runs wide at, for want of another. `without`: turnings not to take.
   */
  private wayFrom(pos:RoadPos,heading:number,turn:'left'|'right'|null,speed:number,room=0,before:readonly RouteLeg[]=[],without:readonly string[]=[]):{path:Vec2[];legs:RouteLeg[];turnAt:number|null;ends:boolean;tight:number|null;tip:Tip|null;wide:boolean}{
    // (Room to slow to a turning's speed with gentle braking: a turning nearer than that is passed, the next taken.)
    // A turn no car can make (back round a gap in a dual carriageway's central reservation, a hairpin where two
    // roads meet at a point): another way, where there is one; otherwise the way ends before it, and the car stops
    // there instead of running wide off the road.
    const avoid=new Set<string>(without);
    const next=this.net.after(before);if(next)pos={...pos,next};
    let turnAt:number|null=null,ends=false,path:Vec2[]=[],legs:RouteLeg[]=[],tight:number|null=null,tip:Tip|null=null,furthest=-1;
    let round:{path:Vec2[];legs:RouteLeg[];turnAt:number|null;ends:boolean;tight:null;tip:null;wide:true}|null=null;
    for(let tries=0;tries<OTHER_WAYS;tries++){
      const way=this.net.wayAhead(pos,turn,undefined,undefined,Math.max(0,Math.max(0,speed*speed-TURN_SPEED*TURN_SPEED)/(2*TURN_BRAKING)-room),avoid,true);
      const onRoad=(x:number,z:number)=>surfaceAt(this.net.location,x,z)?.kind==='carriageway';
      const along=before.length?joinLegs(before,way.legs):way.legs,all=ownWay(this.net.place,routeLanePath(along,this.parked,this.net.location.junctions,onRoad),this.parked);
      // (Up to there it is the route's, driven as it is.)
      const led=before.length?Math.max(0,nearest(all,pointAtAlong(pos.road,pos.along),leadOf(before))-ROUNDED):0,line=all.slice(led);
      // (Also where it goes off nearly back the way the car came at its very start: at the tip of that island.)
      const bad=line.length<2?null:!led&&turnsBack(heading,line)?0:tooTight(line);
      // (One that turns back round the tip of an island so tightly that a wheel goes over the kerb: kept, but another that leads on with no such turn is
      // taken instead, if there is one. Norwich, Green Lane.)
      const at=turn===null&&bad===null&&!way.ends?backRound(line):null,stretch=at===null?null:tipOf(line,at),wide=stretch&&this.wideAt(stretch),back=wide?at:null;
      if(back!==null)round??={path:all,legs:along,turnAt:way.turnAt,ends:way.ends,tight:null,tip:null,wide:true};
      // The one that goes furthest before the car must stop (the first of those that lead on).
      const goes=back!==null?-1:bad===0?SOME_WAY:bad!==null?pathLength(line.slice(0,bad+1)):way.ends?pathLength(line):Infinity;
      if(goes>furthest){furthest=goes;({turnAt,ends}=way);path=all;legs=along;tight=bad===null?null:bad+led}
      // The turn that bends there: the leg beginning nearest to it.
      const turnInto=(turned:number|null):RouteLeg|null=>{
        let into:RouteLeg|null=null,near=TURN_AT;
        // (Or, where it only ends, the road it ends in: another that leads on, if there is one.)
        if(turned===null)into=way.legs.length>1?way.legs.at(-1)!:null;
        else for(const leg of way.legs.slice(1)){const p=pointAtAlong(leg.road,leg.from),d=Math.hypot(p.x-line[turned]!.x,p.z-line[turned]!.z);if(d<near){near=d;into=leg}}
        // (Taken again for want of another: none is left there, so another way at the junction before. Hydebank, Hospital Road.)
        for(let k=into?way.legs.indexOf(into):0;into&&avoid.has(wayKey(into));)into=--k>0?way.legs[k]!:null;
        return into;
      };
      // (Not tried yet: taken for now, and what to leave out for another. With no other to take there, it need not be tried.)
      if(stretch&&wide===undefined){const into=turnInto(at);tip=into&&{line:stretch,avoid:[...avoid,wayKey(into)]}}
      // (The turning signalled is the driver's own choice; a bend before it, or with none to take, is not: signalling left off a
      // roundabout, the car stood for good before a hairpin back round its island. Chichester, The Street.)
      if(bad===null&&!way.ends&&back===null||way.turnAt!==null&&(bad===null||way.turnAt-TURN_AT<pathLength(line.slice(0,bad+1))))break;
      const into=turnInto(bad??back);
      if(!into)break;
      avoid.add(wayKey(into));
    }
    return round&&(ends||tight!==null||furthest<Infinity)?round:{path,legs,turnAt,ends,tight,tip,wide:false};
  }
  /** The tips tried (each by its stretch of way), and whether the car runs wide there. */
  private readonly tips:Array<{line:readonly Vec2[];wide:boolean}>=[];
  /** The tip on the way ahead being tried, a little each frame: all at once it was felt as a hitch. */
  private trial:{tip:Tip;steer:SteeringAssist;car:VehicleState;t:number;off:number}|null=null;
  /** The tip on the way ahead the car would run wide at: another way is to be taken. */
  private wideTip:Tip|null=null;
  private wideAt(line:readonly Vec2[]):boolean|undefined{
    const a=line[0]!,m=tipAt(line);
    return this.tips.find(t=>{const b=t.line[0]!,n=tipAt(t.line);return Math.hypot(m.x-n.x,m.z-n.z)<SAME_TIP&&Math.hypot(a.x-b.x,a.z-b.z)<SAME_TIP})?.wide;
  }
  private setTip(tip:Tip|null):void{
    this.trial=null;this.wideTip=null;
    if(!tip)return;
    const {line}=tip,a=line[0]!,b=line[1]!;
    this.trial={tip,steer:new SteeringAssist([...line],this.params,SLOWING),t:0,off:0,
      car:{position:{x:a.x,y:0,z:a.z},heading:Math.atan2(b.x-a.x,-(b.z-a.z)),speed:ROUND_SPEED,steerAngle:0}};
  }
  /**
   * Goes on trying the tip on the way ahead: driven round on paper at the speed it is taken at, whether the car cannot keep to its way there and
   * has a wheel off the road for a moment. (A wheel off where it does keep to it is not the turn's doing: Bishops Stortford, Blyth.)
   * The turnings to leave out for another way than round it, if one is to be taken, the car not there yet.
   */
  private tryTip(pose:Pose):readonly string[]|null{
    const t=this.trial;
    if(t){
      const controls={throttle:t.car.speed<ROUND_SPEED?.5:0,brake:0,steer:t.steer.steer(t.car,t.car.speed)};
      for(let k=0;k<2;k++)t.car=stepVehicle(t.car,controls,this.params,.05);
      const s=Math.sin(t.car.heading),c=Math.cos(t.car.heading),{x,z}=t.car.position;
      const over=[[1.3,-.75],[1.3,.75],[-1.3,-.75],[-1.3,.75]].some(([l,r])=>surfaceAt(this.net.location,x+s*l!+c*r!,z-c*l!+s*r!)?.kind!=='carriageway');
      t.off=over&&offPath(t.tip.line,x,z)>WIDE?t.off+.1:0;t.t+=.1;
      const wide=t.off>.15;
      if(wide||t.t>=TRY_ON/ROUND_SPEED){
        this.tips.push({line:t.tip.line,wide});this.trial=null;
        if(wide){this.wideTip=t.tip;this.from=null}
      }
    }
    // (Too near to it by now: round it, as it is.)
    if(this.wideTip){const at=tipAt(this.wideTip.line);if(Math.hypot(at.x-pose.position.x,at.z-pose.position.z)<TRY_FROM)this.wideTip=null}
    return this.wideTip?.avoid??null;
  }
  private planned=false;
  /** The signal given where the way it asks for could not be taken, and where that was. */
  private kept:{signal:IndicatorState;x:number;z:number}|null=null;
  /** Where the car was when the way ahead was last worked out. */
  private from:Vec2|null=null;
  /** The way ahead stops at a dead end or the edge of the area (a cul-de-sac, or a road the map data stops on). */
  private ends=false;

  /**
   * Metres the car can still drive before it must stop for the end of the road (STOP_SHORT before the road's end: its
   * bonnet short of the hedge across it); Infinity where the way ahead leads on.
   */
  roomToEnd(pose:Pose):number{
    if(!this.planned||!this.ends)return Infinity;
    return this.assist.length-this.assist.progress(pose.position.x,pose.position.z)-STOP_SHORT;
  }

  /**
   * Braking (0 to 1) that keeps a sharp turn slow until the car is round it: speeding up halfway, it ran wide over the
   * far kerb. 0 elsewhere (the speed is the learner's).
   */
  brakeForTurn(pose:Pose,speed:number):number{
    if(!this.planned||speed<=ROUND_SPEED)return 0;
    const at=this.assist.progress(pose.position.x,pose.position.z);
    return Math.abs(this.assist.turnBetween(at-ROUND_BEHIND,at+ROUND_AHEAD))>ROUND_TURN?Math.min(1,.15+(speed-ROUND_SPEED)*.5):0;
  }

  /**
   * Braking (0 to 1) that brings the car to a stop before the end of the road, where the way ahead ends: gentle from
   * far enough back for the speed, then held. 0 where the way leads on (the speed is the learner's).
   */
  brakeForEnd(pose:Pose,speed:number):number{
    const room=this.roomToEnd(pose);
    if(room===Infinity||speed<0)return 0;
    if(room<=0)return 1;
    const allowed=Math.sqrt(2*END_BRAKING*room);
    // (Just under the speed allowed: off the accelerator, the lightest touch of the brake.)
    return speed>allowed?Math.min(1,.3+(speed-allowed)*.5):speed>allowed-.5?.02:0;
  }
}

/** Over so many metres before a route's end the way on from it is known, the car this near the route (metres). */
const JOIN_BEFORE=60,JOIN_WITHIN=2;
/** The way on is worked out along so much of the route before its end (metres); a corner there begins so many points sooner. */
const LEAD_IN=90,ROUNDED=4,ROUND_MORE=20;
/** Two legs this far apart have a roundabout between them; the car has come to the end of one within so much (metres). */
const RING_APART=6,AT_LEG_END=1;
/** Legs so far further on are looked at (metres); one the other way along its road is this much worse, twice over (metres). */
const LEGS_ON=60,ASKEW_LEG=6;
/** A way is one the car is on: this near it (metres), looked for so much further round a roundabout, and going its way (the cosine). */
const ON_IT=2,ROUND_IT=150,ALONG_IT=.8;
/** Legs and those that go on from their end, the road they meet on in one. */
const joinLegs=(before:readonly RouteLeg[],on:readonly RouteLeg[]):RouteLeg[]=>{
  const last=before.at(-1)!,first=on[0];
  return first&&first.road===last.road&&first.dir===last.dir?[...before.slice(0,-1),{...last,to:first.to},...on.slice(1)]:[...before,...on];
};
/** How far along the way the end of the legs before it is at most (metres): round a roundabout between two of them it is longer than they are. */
const leadOf=(before:readonly RouteLeg[])=>before.slice(1).reduce((n,l,i)=>{
  const a=pointAtAlong(before[i]!.road,before[i]!.to),b=pointAtAlong(l.road,l.from),apart=Math.hypot(a.x-b.x,a.z-b.z);
  return n+(apart>RING_APART?Math.PI*apart+ROUND_MORE:0);
},LEAD_IN+ROUNDED);
/** The point of a path nearest to a place (its index), in its first `within` metres. */
const nearest=(path:readonly Vec2[],place:Vec2,within=Infinity):number=>{
  let near=0,best=Infinity;
  for(let i=0,s=0;i<path.length&&s<=within;i++){
    const p=path[i]!,q=path[i+1]??p,d=Math.hypot(p.x-place.x,p.z-place.z);
    if(d<best){best=d;near=i}
    s+=Math.hypot(q.x-p.x,q.z-p.z);
  }
  return near;
};

/** The path turns by more than TURNING radians between TURN_BEHIND metres back and TURN_AHEAD on: the car is in a turn. */
const TURNING=.5,TURN_BEHIND=4,TURN_AHEAD=12;
/** A turn of more than ROUND_TURN radians between ROUND_BEHIND metres back and ROUND_AHEAD on is driven at ROUND_SPEED (m/s). */
const ROUND_TURN=1.75,ROUND_BEHIND=7,ROUND_AHEAD=5,ROUND_SPEED=3.4;
/** The braking the car is taken to slow for a bend with (m/s²). */
const SLOWING=1.5;
/** The road just ahead carries on the car's way when it starts within about 60° of the car's heading (the cosine). */
const CARRIES_ON=.5;
/** A way that could not be taken is asked for again this much further on (metres). */
const ASK_AGAIN=8;
/** The way ahead is worked out again no sooner than this much further on (metres). */
const AGAIN=2;
/** A way that begins this far from the car begins somewhere else (metres). */
const AWAY=2;
/** A way sets off across the car's where its first few metres go this far off the car's heading (the cosine, about 15°). */
const ACROSS=.966,FIRST_METRES=3;
const setsOffAcross=(heading:number,path:readonly Vec2[]):boolean=>{
  const a=path[0]!,b=path.find(p=>Math.hypot(p.x-a.x,p.z-a.z)>=FIRST_METRES)??path.at(-1)!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;
  return ((b.x-a.x)*Math.sin(heading)-(b.z-a.z)*Math.cos(heading))/l<ACROSS;
};
/** A path starting more than this far ahead of the car (metres) is joined to the car. */
const START_GAP=3;
/** The speed a turning is taken at (m/s), and the braking to get down to it (m/s²). */
const TURN_SPEED=4,TURN_BRAKING=2.5;
/** Where the car stops before the end of a road (metres, its middle from the end): a car's length short of the hedge
 * across it (up to 4 m back from the end). */
const STOP_SHORT=8;
/** The braking the stop is planned at (m/s²): gentle. */
const END_BRAKING=2;

/**
 * The first point of a path from which it turns by more than IMPOSSIBLE radians within TIGHT_SPAN metres (tighter
 * than the car's turning circle); null: none.
 */
function tooTight(path:readonly Vec2[]):number|null{
  const along:number[]=[0],heading:number[]=[];
  for(let i=1;i<path.length;i++){
    const dx=path[i]!.x-path[i-1]!.x,dz=path[i]!.z-path[i-1]!.z;
    along.push(along[i-1]!+Math.hypot(dx,dz));
    heading.push(Math.atan2(dx,-dz));
  }
  // (heading[i]: of the piece from point i to point i+1.)
  for(let i=0,j=0;i<heading.length;i++){
    let turn=0;
    for(j=i+1;j<heading.length&&along[j]!-along[i+1]!<=TIGHT_SPAN;j++){
      let d=heading[j]!-heading[j-1]!;
      d=Math.atan2(Math.sin(d),Math.cos(d));
      turn+=d;
      if(Math.abs(turn)>IMPOSSIBLE)return i+1;
    }
  }
  return null;
}
/** The point (its index) round which a path turns back, by more than ROUND_TIP radians within TIP_SPAN metres; null: none. */
function backRound(path:readonly Vec2[]):number|null{
  const along=[0],turned=[0];
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,c=path[i+1]??b;along.push(along[i-1]!+Math.hypot(b.x-a.x,b.z-a.z));
    const d=c===b?0:Math.atan2(c.x-b.x,-(c.z-b.z))-Math.atan2(b.x-a.x,-(b.z-a.z));turned.push(turned[i-1]!+Math.atan2(Math.sin(d),Math.cos(d)));
  }
  for(let i=1,j=1;j<path.length;j++){
    while(along[j]!-along[i]!>TIP_SPAN)i++;
    for(let k=i;k<j;k++)if(Math.abs(turned[j]!-turned[k-1]!)>ROUND_TIP)return Math.round((k+j)/2);
  }
  return null;
}
const ROUND_TIP=2.1,TIP_SPAN=16;
/** Such a turn is tried from this far before it to so far after (metres in all). */
const TRY_FROM=12,TRY_ON=28;
/** The car so far off its path (metres) is running wide of it. */
const WIDE=.4;
/** Two such turns are the same where they begin and turn within this many metres of each other. */
const SAME_TIP=3;
/** A stretch of way round the tip of an island, and the turnings to leave out for another way. */
interface Tip{line:readonly Vec2[];avoid:readonly string[]}
/** The stretch of a path a turn at one of its points is tried on. */
function tipOf(path:readonly Vec2[],turn:number):Vec2[]{
  let from=turn,to=turn;
  for(let run=0;from>0&&run<TRY_FROM;from--)run+=Math.hypot(path[from]!.x-path[from-1]!.x,path[from]!.z-path[from-1]!.z);
  for(let run=0;to<path.length-1&&run<TRY_ON;to++)run+=Math.hypot(path[to+1]!.x-path[to]!.x,path[to+1]!.z-path[to]!.z);
  return path.slice(from,to+1);
}
/** Where such a stretch turns back. */
function tipAt(line:readonly Vec2[]):Vec2{return line[backRound(line)??0]!}
/** How far a place is from a path, metres. */
function offPath(path:readonly Vec2[],x:number,z:number):number{
  let least=Infinity;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,k=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
    least=Math.min(least,Math.hypot(x-a.x-dx*k,z-a.z-dz*k));
  }
  return least;
}
/** Whether a path sets off more than BACK radians round from the way the car points, over its first metres. */
function turnsBack(heading:number,path:readonly Vec2[]):boolean{
  const a=path[0]!,b=path.find(p=>Math.hypot(p.x-a.x,p.z-a.z)>=4)??path.at(-1)!,d=Math.atan2(b.x-a.x,-(b.z-a.z))-heading;
  return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>BACK;
}
/** (Another way is taken instead only if it goes at least SOME_WAY metres.) */
const BACK=1.9,SOME_WAY=30;
/** More than this much turn (radians) within TIGHT_SPAN metres of path is under a 3.6 m radius: the car turns no
 * tighter than about 4.3 m. */
const IMPOSSIBLE=2.2,TIGHT_SPAN=8;

/** So many ways are looked at for one without such a turn; the turn is at the leg that begins this near it (metres). */
const OTHER_WAYS=5,TURN_AT=20;

const pathLength=(path:readonly Vec2[])=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i]!.x,p.z-path[i]!.z),0);
