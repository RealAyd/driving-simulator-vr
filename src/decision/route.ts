import type {Thing} from '../world/peopleWith/things';
import type {Vec2} from '../contracts';
import type {WrittenWorks} from '../world/roadworks/works';
import type {ChallengeLogic} from './assess';

/**
 * A decision mock test route: the scene, where the drive starts, the points it passes (the way is planned through
 * them on the scene's roads, keeping to one-way streets), the road users scripted for it and the challenges on it.
 * Scene metres: x east, z south.
 */
export interface DecisionRoute{
  id:string;
  title:string;
  /** The scene built in advance (tools/scenes/build_scene.mjs) under public/scenes/. */
  scene:string;
  briefing:string;
  start:{x:number;z:number;headingDeg:number};
  through:readonly Vec2[];
  /** Scenario actors (passing vehicles): they wait at the start of their path until a challenge starts them. */
  actors:readonly RouteActor[];
  challenges:readonly ChallengeDef[];
  /** Vehicles parked for the route (a van on the car's side of the road, to be passed): drawn, solid, and passed by
   * the car and by traffic, as the cars parked at the kerb are. */
  parked?:readonly {x:number;z:number;headingDeg:number;kind:'van'|'car';colour?:string}[];
  /** Roadworks on the way: the side driven at `headingDeg` closed from `x`, `z` on, by turns or with temporary lights
   * (src/world/roadworks/README.md says how to place them). */
  works?:readonly WrittenWorks[];
  /** The car's way moved this far to the left of its lane (metres) from one point to the other, easing in and out
   * (over `ease` metres at each end; 14 without it): pulled in to the kerb to stop. */
  shifts?:readonly {from:Vec2;to:Vec2;left:number;ease?:number}[];
  /** Everyday traffic keeps out of these circles while the car is on its way from one point to the other: where a bus at the line stands in the
   * car's way in, say. Away from any challenge (there its own `quiet` does it), and Skip ahead goes on past it, which a long `quietUntil` stops. */
  clear?:readonly {x:number;z:number;radius:number;from:Vec2;to:Vec2}[];
}

export interface RouteActor{
  id:string;name:string;colour:string;speed:number;path:readonly Vec2[];
  /** A car (the default), someone on a bicycle or a motorbike, a person on foot walking the path, or a bus: standing at its stop where its
   * path starts, people getting on, for the car to go round (`passes`). */
  kind?:'car'|'cyclist'|'pedestrian'|'motorbike'|'bus';
  /** On foot: with a pram, a dog, a wheelchair or a white cane, at the pace that goes with it (`speed` is then not used), and as
   * much further back from the kerb as it reaches: src/world/peopleWith/README.md. */
  with?:Thing;
  /** Brakes for the learner's car when it is in the way (a car following it). */
  yields?:boolean;
  /** Stays parked at the end of its path (turned into a car park) rather than turning off out of sight. */
  parks?:boolean;
  /** Its indicators where its path's turns alone do not tell (round a roundabout): a side from one point to another. */
  signals?:readonly {from:Vec2;to:Vec2;side:'left'|'right'|'off'}[];
  /** Seen waiting at the start of its path before it moves (a car waiting to come out of a junction), while the
   * challenge that starts it is in hand. */
  waits?:boolean;
}

export interface ChallengeDef extends ChallengeLogic{
  title:string;
  /** The way the car turns or pulls out here (a turn, pulling in, moving off, out round an obstruction): every stage
   * then shows both signals and all three mirrors (withTurnButtons). */
  turn?:'left'|'right';
  /** Lanes on the approach in the car's direction, where the map's road 25 m before the first pause does not tell (a
   * two-way road that flares to two lanes just before a roundabout): asked as "Which lane" when two or more. */
  lanes?:number;
  /** Where on the route it is, for the results ("Queen's Road roundabout, from Kings Road"). */
  where:string;
  /** What the examiner says, and where (the car passing this point). */
  instruction:string;instructAt:Vec2;
  /** What is left of it by the first question, where some is done by then (doneWords.ts): shown and said again there instead. */
  still?:string;
  /** Said this much sooner than instructAt (metres), so that it is heard out in good time (sayEarlier.ts). */
  sayEarlier?:number;
  /** Road users set going when the car passes a point (after `delay` seconds; less than nothing: at once, and set down that many seconds further back). */
  starts:readonly {actor:string;at:Vec2;delay:number}[];
  /** How each stage is set up in the scene. */
  place:Record<string,StagePlace>;
  /** The challenge is over once the car passes here. (The signal goes off by itself before, once the turn is done: signalOff.ts;
   * not after pulling up, `selfCancel` false, where cancelling it is the learner's to do.) */
  endAt:Vec2;
  /** Background traffic kept out of `quiet` until the car passes here (by default, endAt): a narrow street just past
   * the challenge, with no room to meet traffic. */
  quietUntil?:Vec2;
  /** Everyday traffic is told of the lane the car turns into as well, back from there: none comes along it that turns off just short of the
   * car. Only where one after another does: "go" waits for one coming anyway (comingNear.ts). */
  laneClear?:true;
  selfCancel?:false;
  /** The bus (a road user of the route) standing in the car's lane that it goes round here (roundBus.ts, passingBus.ts). */
  passes?:string;
  /** Its road user has already gone by when the car arrives (withPassedTraffic): never paced to meet the car. */
  passed?:true;
  /** Traffic lights the car comes to here, held green for it while the challenge is in hand (the stop line's middle,
   * near enough): the decision is about who is still in the way, not the lights' timing. */
  lights?:Vec2;
  /** The whole set those lights belong to held green (crossings close together, mapped as one set, no one using). */
  lightsAll?:true;
  /** Kept to the challenge's own road users while it is in hand: background traffic keeps out of these circles (the
   * junction, and the approaches its road users come along), so the decision is the one depicted. */
  quiet:readonly {x:number;z:number;radius:number}[];
}

export interface StagePlace{
  /** Paused on the move as the car passes a point, or stopped with the car's middle at a point (a give way line). */
  pause:{kind:'moving';at:Vec2}|{kind:'stop';at:Vec2};
  /** The traffic that matters, seen moving first: the pause comes once this road user reaches this point. */
  when?:{actor:string;at:Vec2};
  /** The buttons on the right of the screen, where what matters is on the left (a footway, a zebra, signals on the near
   * side): the panel would hide it. */
  panel?:'right';
  /**
   * What the challenge's lights show the car in this stage; without it they are held green.
   * - 'red': red throughout (people crossing); stopped at the line, until it is clear.
   * - 'amber', 'late-amber' (on the move): green as the car comes, amber at the question itself: with room to stop gently, or too near
   *   the line to stop but by braking hard. The point follows from the car's speed (amber.ts); `pause` is about where. Answered, the car
   *   does what is right; stopped, it waits at red, looks both ways at green and goes on by itself.
   * - 'green' (at the line, whoever `when` names still crossing): red as the car comes, turned green by the question. Once they are off the
   *   crossing, the car looks both ways and goes by itself.
   */
  lights?:'red'|'amber'|'late-amber'|'green';
  /** The camera behind the car: turned round it (degrees; negative shows the right) and raised (degrees). */
  frame:{yaw:number;pitch:number;
    /** Looking this far beside the car (metres right; negative: left): the junction's far side clear of the panel. */
    shift?:number};
  /** Where the car is and what is already done (shown with the buttons). */
  state:string;
  /** Places to stop, marked A, B, C on the road while the stage is paused: the buttons spot-a, spot-b, spot-c choose one. */
  spots?:readonly Vec2[];
}
