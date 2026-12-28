import type {Vec2} from '../../contracts';
import type {Fault,Stage,StageRule} from '../assess';
import type {ChallengeDef,DecisionRoute,RouteActor,StagePlace} from '../route';

/**
 * A scenario set (a decision route) as data: what public/routes/<centre>.json.gz holds, and how the app reads it back
 * into the very DecisionRoute the runner drives. Written by tools/routes/sets.mjs; how to write a set: tools/routes/README.md.
 * Positions are scene metres to 0.1 m.
 */

/** [x, z] */
export type Pt=readonly [number,number];
/** Points one by one or, as the built files have a road user's path, the steps from each to the next in tenths of a
 * metre, end to end (x, z, x, z), the first from the scene's origin. */
export type Path=readonly Pt[]|readonly number[];

export interface PlaceForm{
  /** [moving or stop, x, z] */
  pause:readonly ['moving'|'stop',number,number];
  /** [road user, x, z] */
  when?:readonly [string,number,number];
  panel?:'right';lights?:NonNullable<StagePlace['lights']>;
  /** [yaw, pitch] or [yaw, pitch, shift] */
  frame:readonly [number,number]|readonly [number,number,number];
  state:string;
  spots?:readonly Pt[];
}
export interface ActorForm extends Omit<RouteActor,'path'|'signals'>{
  path:Path;
  /** [from x, from z, to x, to z, side] */
  signals?:readonly (readonly [number,number,number,number,'left'|'right'|'off'])[];
}
/** A challenge but for its marking, which each kind of file says in its own way. */
export interface ChallengeForm extends Pick<ChallengeDef,'id'|'title'|'turn'|'lanes'|'where'|'instruction'|'still'|'sayEarlier'|'selfCancel'|'lightsAll'|'passes'|'laneClear'>{
  instructAt:Pt;
  /** [road user, x, z, delay] */
  starts:readonly (readonly [string,number,number,number])[];
  endAt:Pt;quietUntil?:Pt;lights?:Pt;
  /** [x, z, radius] */
  quiet:readonly (readonly [number,number,number])[];
  place:Readonly<Record<string,PlaceForm>>;
}
export interface SetForm<C extends ChallengeForm=ChallengeForm> extends Pick<DecisionRoute,'id'|'title'|'scene'|'briefing'>{
  /** Seven scenarios, not eight: the streets have no room for one more (tools/centres/challengeCount.mjs). */
  seven?:boolean;
  /** [x, z, heading] */
  start:readonly [number,number,number];
  through:readonly Pt[];
  /** [from x, from z, to x, to z, metres left] */
  shifts?:readonly (readonly [number,number,number,number,number,ease?:number])[];
  /** x, z, radius, from (x, z), to (x, z). */
  clear?:readonly (readonly [number,number,number,number,number,number,number])[];
  /** [x, z, heading, kind] or [x, z, heading, kind, colour] */
  parked?:readonly (readonly [number,number,number,'van'|'car',string?])[];
  /** [x, z, heading, length] or [x, z, heading, length, 'lights'] */
  works?:readonly (readonly [number,number,number,number,'lights'?])[];
  actors:readonly ActorForm[];
  challenges:readonly C[];
}

/** In the built files: the marking by its key (its content's hash), and the names that go in its words, in order. */
export interface BuiltChallenge extends ChallengeForm{marking:readonly [string,...string[]]}
export type BuiltSet=SetForm<BuiltChallenge>;

/**
 * Markings (a challenge's stages), each different one once: {0}, {1} in the words stand for names. Every part is kept
 * once too, and named by its place in its list.
 */
export interface MarkingBook{
  /** [level, heading, title, message] */
  faults:readonly (readonly [Fault['level'],string,string,string])[];
  /** A rule with `fault` as its number. */
  rules:readonly object[];
  /** Buttons in order, separated by spaces. */
  sequences:readonly string[];
  /** A stage with its rules, buttons, neutral and accepted as numbers. */
  stages:readonly object[];
  markings:Readonly<Record<string,readonly number[]>>;
}
/** public/routes/<centre>.json.gz: the centre's sets, and the markings no other centre has. */
export interface CentreFile{version:1;centre:string;own:MarkingBook;sets:readonly BuiltSet[]}
/** public/routes/markings.json.gz: the markings centres share. */
export interface SharedFile extends MarkingBook{version:1}

const at=([x,z]:Pt):Vec2=>({x,z});
/** (Divided, not multiplied: the nearest number to the one decimal written, 12.3 and not 12.299999999999999.) */
const tenth=(n:number)=>n/10;

export function pathPoints(path:Path):Vec2[]{
  if(typeof path[0]!=='number')return (path as readonly Pt[]).map(at);
  const steps=path as readonly number[],out:Vec2[]=[];
  let x=0,z=0;
  for(let i=0;i+1<steps.length;i+=2){x+=steps[i]!;z+=steps[i+1]!;out.push({x:tenth(x),z:tenth(z)})}
  return out;
}

/** A stage with `change` made to its words (what is read on the screen, not the ids and the buttons' names). */
export function reword(stage:Stage,change:(s:string)=>string):Stage{
  return {...stage,explain:change(stage.explain),
    ...(stage.labels?{labels:Object.fromEntries(Object.entries(stage.labels).map(([k,v])=>[k,change(v)]))}:{}),
    rules:stage.rules.map(r=>({...r,fault:{...r.fault,title:change(r.fault.title),message:change(r.fault.message)}}))};
}

/** A marking's stages from the book that has it, with the names in. Null: not in it. */
export function readMarking(book:MarkingBook,[key,...names]:BuiltChallenge['marking']):Stage[]|null{
  const stages=Object.hasOwn(book.markings,key)?book.markings[key]:undefined;
  if(!stages)return null;
  const words=(n:number)=>{const s=book.sequences[n]!;return s?s.split(' '):[]};
  return stages.map(n=>{
    const {buttons,neutral,accepted,rules,...rest}=book.stages[n] as {buttons:number;neutral?:number;accepted:number[];rules:number[]};
    const stage={...rest,buttons:words(buttons),...(neutral===undefined?{}:{neutral:words(neutral)}),accepted:accepted.map(words),
      rules:rules.map((r):StageRule=>{
        const rule=book.rules[r] as {fault:number},[level,heading,title,message]=book.faults[rule.fault]!;
        return {...rule,fault:{level,heading,title,message}} as unknown as StageRule;
      })};
    return reword(stage as unknown as Stage,s=>s.replace(/\{(\d+)\}/g,(_,i:string)=>names[Number(i)]!));
  });
}

function readPlace({pause:[kind,x,z],when,frame:[yaw,pitch,shift],spots,...rest}:PlaceForm):StagePlace{
  return {...rest,pause:{kind,at:{x,z}},...(when?{when:{actor:when[0],at:{x:when[1],z:when[2]}}}:{}),
    frame:{yaw,pitch,...(shift===undefined?{}:{shift})},...(spots?{spots:spots.map(at)}:{})};
}

/** The route a set is, its markings read by `marking`. */
export function readSet<C extends ChallengeForm>(set:SetForm<C>,marking:(c:C)=>Stage[]):DecisionRoute{
  const {start:[x,z,headingDeg],through,shifts,clear,parked,works,actors,challenges,id,title,scene,briefing}=set;
  return {id,title,scene,briefing,start:{x,z,headingDeg},through:through.map(at),
    ...(shifts?{shifts:shifts.map(([ax,az,bx,bz,left,ease])=>({from:{x:ax,z:az},to:{x:bx,z:bz},left,...ease===undefined?{}:{ease}}))}:{}),
    ...(clear?{clear:clear.map(([x,z,radius,ax,az,bx,bz])=>({x,z,radius,from:{x:ax,z:az},to:{x:bx,z:bz}}))}:{}),
    ...(parked?{parked:parked.map(([px,pz,heading,kind,colour])=>({x:px,z:pz,headingDeg:heading,kind,...(colour===undefined?{}:{colour})}))}:{}),
    ...(works?{works:works.map(([wx,wz,heading,length,lights])=>({x:wx,z:wz,headingDeg:heading,length,...(lights?{lights:true as const}:{})}))}:{}),
    actors:actors.map(({path,signals,...rest})=>({...rest,path:pathPoints(path),
      ...(signals?{signals:signals.map(([ax,az,bx,bz,side])=>({from:{x:ax,z:az},to:{x:bx,z:bz},side}))}:{})})),
    challenges:challenges.map((c):ChallengeDef=>({id:c.id,title:c.title,where:c.where,instruction:c.instruction,...(c.still===undefined?{}:{still:c.still}),...(c.sayEarlier===undefined?{}:{sayEarlier:c.sayEarlier}),instructAt:at(c.instructAt),
      ...(c.turn===undefined?{}:{turn:c.turn}),...(c.lanes===undefined?{}:{lanes:c.lanes}),
      ...(c.selfCancel===undefined?{}:{selfCancel:c.selfCancel}),...(c.lightsAll===undefined?{}:{lightsAll:c.lightsAll}),...(c.passes===undefined?{}:{passes:c.passes}),
      ...(c.laneClear?{laneClear:true as const}:{}),
      ...(c.lights?{lights:at(c.lights)}:{}),...(c.quietUntil?{quietUntil:at(c.quietUntil)}:{}),
      starts:c.starts.map(([actor,sx,sz,delay])=>({actor,at:{x:sx,z:sz},delay})),
      endAt:at(c.endAt),quiet:c.quiet.map(([qx,qz,radius])=>({x:qx,z:qz,radius})),
      place:Object.fromEntries(Object.entries(c.place).map(([k,p])=>[k,readPlace(p)])),
      stages:marking(c)}))};
}
