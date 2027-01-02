import type {Pose} from '../contracts';
import type {ViewTarget} from '../input/keyboard';
import {WORK,type WorkId,type WorkKind} from '../actors/vehicleKinds';

/**
 * 360° observation: one press turns the driver's head through the checks that belong to the moment, and holds on anything
 * that is there (docs/DRILL-INTERACTION.md). Each view is held as its own view button would hold it, so it counts as
 * that observation; nothing is ever locked until it is pressed. Pure: no scene, no DOM, no clock.
 */
export interface SweepMoment{
  /** Metres a second. */
  speed:number;
  reversing:boolean;
  indicator:'off'|'left'|'right'|'hazard';
  /** The way the examiner last said to turn, if a turn is coming (the mirrors come before the signal, so the
   * indicator is often still off when the learner looks). */
  turn?:'left'|'right'|null;
  /** Moving off from where it was parked (the start, a pull-up) or in a manoeuvre: the only times the blind spots
   * are checked (the owner's rule). Stopped in traffic, at a junction or at lights it is the mirrors only. */
  parked:boolean;
  /** On a motorway: the side the next lane is on. Whoever is beside the car there is coming past, so the blind spot is looked at
   * too before going right (The Highway Code, 133, 259 and 267). */
  lane?:'left'|'right'|null;
}

/** Slower than this the car is taken as standing (m/s). */
const STANDING=.3;

/**
 * The checks for the moment, in the order the head turns through them. Every one but reversing ends on the door
 * mirror on the side the car is going (the owner's rule): the last look is the one that matters for the turn.
 */
export function sweepFor(m:SweepMoment):ViewTarget[]{
  if(m.lane&&!m.reversing)return ['interior',`${m.lane}-door`,...(m.lane==='right'?['right-shoulder' as const]:[])];
  // Reversing: all round, ending over the right shoulder.
  if(m.reversing)return ['left-shoulder','left-door','interior','right-door','right-shoulder'];
  // The side: the signal given, else the turn coming, else the right (moving off, or out round something).
  const side=m.indicator==='left'||m.indicator==='right'?m.indicator:m.turn??'right';
  // Moving off from parked: all round, the owner's 360 check. The interior mirror, then across from the kerb side:
  // its mirror and blind spot, then the side the car is going (blind spot, and last its mirror).
  const other=side==='right'?'left':'right';
  if(m.parked&&m.speed<STANDING)return ['interior',`${other}-door`,`${other}-shoulder`,`${side}-shoulder`,`${side}-door`];
  // On the move, or stopped in traffic (before a signal or a change of speed or direction): interior, then that side's mirror.
  return ['interior',`${side}-door`];
}

export interface SweepUser{id:string;name:string;kind:'car'|'cyclist'|'pedestrian'|'motorbike'|'bus'|WorkKind;pose:Pose;speed:number}
/** What one of the everyday traffic is called. */
export const sweepKind=(c:{kind:'car'|'bus'|'cycle'|'motorbike'|WorkKind;as?:WorkId}):SweepUser['kind']=>c.as?WORK[c.as].kind:c.kind==='cycle'?'cyclist':c.kind;

/** Where another road user is from the driver's seat (metres ahead and to the right). */
function relative(learner:Pose,other:Pose):{ahead:number;right:number}{
  const dx=other.position.x-learner.position.x,dz=other.position.z-learner.position.z;
  const fx=Math.sin(learner.heading),fz=-Math.cos(learner.heading);
  return {ahead:dx*fx+dz*fz,right:dx*-fz+dz*fx};
}

/** What each view shows: a box behind or beside the car (metres; `right` mirrored for the left-hand views). */
const ZONE:Record<'interior'|'door'|'shoulder',{ahead:[number,number];right:[number,number]}>={
  interior:{ahead:[-60,-2.5],right:[-3,3]},
  door:{ahead:[-40,-4],right:[.6,6]},
  shoulder:{ahead:[-7,1.5],right:[.8,5]}
};

/** Whether a road user is in what a view shows. */
export function inView(view:ViewTarget,learner:Pose,user:Pose):boolean{
  const r=relative(learner,user);
  const z=view==='interior'?ZONE.interior:view.endsWith('door')?ZONE.door:ZONE.shoulder;
  const right=view.startsWith('left')?-r.right:r.right;
  return r.ahead>=z.ahead[0]&&r.ahead<=z.ahead[1]&&right>=z.right[0]&&right<=z.right[1];
}

export interface SweepStep{view:ViewTarget;seconds:number;
  /** The nearest road user that view shows (the head holds on it), or null. */
  sees:SweepUser|null;
  /** Said while the view is held, when someone is there. */
  line:string|null}

/** A glance at an empty view, and a look held on someone there (seconds). */
export const GLANCE=.7,HELD=1.8;

const WHERE:Record<ViewTarget,string>={
  interior:'behind you','left-door':'in your left mirror','right-door':'in your right mirror',
  'left-shoulder':'in your left blind spot','right-shoulder':'in your right blind spot'
};
const NOUN:Record<SweepUser['kind'],string>={car:'A car',van:'A van',lorry:'A lorry',bus:'A bus',cyclist:'A cyclist',motorbike:'A motorbike',pedestrian:'Someone on foot',
  police:'A police car',ambulance:'An ambulance','fire-engine':'A fire engine'};

/** What a look shows, in words ("A cyclist in your right blind spot"). */
export const seenLine=(view:ViewTarget,user:SweepUser)=>`${NOUN[user.kind]} ${WHERE[view]}`;

/** The least the view rests on what it shows before the head goes on (seconds; ObservationTracker counts a look after .25),
 * and the longest any look may take. */
const REST=.45,LONGEST=2.5;

/**
 * Whether the head goes on to the next view: this one held for its time, and rested on. From one shoulder to the other is
 * two thirds of a second of turning: with the glance alone, the second blind spot was over before it counted.
 */
export const lookDone=(held:number,step:SweepStep,rested:number):boolean=>held>=step.seconds&&rested>=REST||held>=LONGEST;

/** The sweep with its timing: a glance at each view, held longer on the nearest road user it shows. */
export function sweepPlan(views:readonly ViewTarget[],learner:Pose,users:readonly SweepUser[]):SweepStep[]{
  const near=(u:SweepUser)=>Math.hypot(u.pose.position.x-learner.position.x,u.pose.position.z-learner.position.z);
  return views.map(view=>{
    const seen=users.filter(u=>inView(view,learner,u.pose)).sort((a,b)=>near(a)-near(b))[0]??null;
    return {view,seconds:seen?HELD:GLANCE,sees:seen,line:seen?seenLine(view,seen):null};
  });
}
