import type {Location} from '../contracts';
import {centralReservations} from '../world/dualCarriageway';
import {choosePassing} from '../world/roadBridges';
import {pavedGapSteps} from '../world/pavedGaps';
import {closeSteps,openRoadsOut} from '../world/roadEnds';
import {kerbSteps} from '../world/kerbCorners';
import {all,type Steps} from '../world/steps';
import {prepareRoundabouts} from '../world/roundabouts';
import {clearOfSea,type Sea} from '../world/sea';
import {roadsChanged} from '../world/roadGeometry';
import {oneStopLine} from '../world/signalLines';
import {gatherRound,waysOf} from './gather';
import {giveWaySteps} from './giveWay';
import {kerbClear} from './kerbClear';
import type {DecisionRoute} from './route';

interface Finish{
  /** The scene a route is driven in, with every route on it; none: free drive, all of the place. */
  scene?:string|undefined;routes?:readonly DecisionRoute[];sea?:Sea|null;
  /** Its file says which road passes at a bridge, as a scene's does (none: worked out here). */
  passing?:boolean;
  /** Posts and cars in the way of a route's line left out (kerbClear.ts). */
  clear?:boolean;
  /** Told after each step (tests). */
  after?:(step:string)=>void}
/**
 * Makes a place from the map ready to be laid out and driven: every step that changes it, here and nowhere else, in the one order
 * that works. Once a place, after `rightBuildings` and before anything else is asked of it.
 *
 * What is worked out from a place and kept (its kerbs, islands, lines, the roads by square) is kept by its list of roads. The rule:
 * a step that changes what any of that goes by ends with `roadsChanged`, which makes the list a new one, and all of it is worked
 * out afresh when next asked for. tests/unit/finishPlace.test.ts asks for everything after each step, and again of the finished place.
 */
export const finishPlace=(l:Location,how:Finish={}):void=>all(finishSteps(l,how));
export function* finishSteps(l:Location,{scene,routes=[],sea=null,passing=!!scene,clear=true,after}:Finish={}):Steps{
  const step=function*(name:string,change:()=>void|Steps):Steps{const more=change();if(more)yield* more;after?.(name);yield};
  // (Where its routes' people walk: a sharp corner's kerb goes by that.)
  if(scene)yield* step('people',()=>{const round=gatherRound(routes);if(round){l.gather=round;roadsChanged(l)}});
  if(!passing)yield* step('bridges',()=>choosePassing(l));
  yield* step('roundabouts',()=>prepareRoundabouts(l));
  yield* step('give way lines',()=>giveWaySteps(l,routes));
  yield* step('dual carriageways',()=>centralReservations(l));
  yield* step('stop lines',()=>oneStopLine(l));
  if(scene&&clear)l.kerbClear=kerbClear(scene);
  // (A road that just ends is closed off, but where a route of the scene goes on; where a route is driven, the roads off the map
  // stand open. Only hedges, walls and bollards: nothing kept goes by those.)
  yield* kerbSteps(l);
  yield* step('road ends',function*(){yield* closeSteps(l,waysOf(routes),sea?.land);if(scene)openRoadsOut(l)});
  // (Forecourts and yards carried on to the pavement: only the areas change.)
  yield* step('paved gaps',()=>pavedGapSteps(l));
  // (It takes houses that were only made up out of the water, and a kerb's curve keeps clear of houses.)
  if(sea)yield* step('sea',()=>clearOfSea(l,sea));
}
