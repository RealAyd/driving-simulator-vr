import type {Location} from '../contracts';
import {centralReservations} from '../world/dualCarriageway';
import {choosePassing} from '../world/roadBridges';
import {closePavedGaps} from '../world/pavedGaps';
import {closeRoadEnds,openRoadsOut} from '../world/roadEnds';
import {prepareRoundabouts} from '../world/roundabouts';
import {clearOfSea,type Sea} from '../world/sea';
import {oneStopLine} from '../world/signalLines';
import {gatherRound,waysOf} from './gather';
import {giveWayWhereWaited} from './giveWay';
import {kerbClear} from './kerbClear';
import type {DecisionRoute} from './route';

/**
 * Makes a place from the map ready to be laid out and driven: every step that changes it, here and nowhere else, in the one order
 * that works. Once a place, after `rightBuildings` and before anything else is asked of it.
 *
 * What is worked out from a place and kept (its kerbs, islands, lines, the roads by square) is kept by its list of roads. The rule:
 * a step that changes what any of that goes by ends with `roadsChanged`, which makes the list a new one, and all of it is worked
 * out afresh when next asked for. tests/unit/finishPlace.test.ts asks for everything after each step, and again of the finished place.
 */
export function finishPlace(l:Location,{scene,routes=[],sea=null,clear=true,after}:{
  /** The scene a route is driven in, with every route on it; none: free drive, all of the place. */
  scene?:string|undefined;routes?:readonly DecisionRoute[];sea?:Sea|null;
  /** Posts and cars in the way of a route's line left out (kerbClear.ts). */
  clear?:boolean;
  /** Told after each step (tests). */
  after?:(step:string)=>void}={}):void{
  const step=(name:string,change:()=>void)=>{change();after?.(name)};
  // (Which road passes at a bridge: a scene has it in its file.)
  if(!scene)step('bridges',()=>choosePassing(l));
  step('roundabouts',()=>prepareRoundabouts(l));
  step('give way lines',()=>giveWayWhereWaited(l,routes));
  step('dual carriageways',()=>centralReservations(l));
  step('stop lines',()=>oneStopLine(l));
  if(scene){
    if(clear)l.kerbClear=kerbClear(scene);
    const round=gatherRound(routes);if(round)l.gather=round;
  }
  // (A road that just ends is closed off, but where a route of the scene goes on; where a route is driven, the roads off the map
  // stand open. Only hedges, walls and bollards: nothing kept goes by those.)
  step('road ends',()=>{closeRoadEnds(l,waysOf(routes),sea?.land);if(scene)openRoadsOut(l)});
  // (Forecourts and yards carried on to the pavement: only the areas change.)
  step('paved gaps',()=>closePavedGaps(l));
  // (It takes houses that were only made up out of the water, and a kerb's curve keeps clear of houses.)
  if(sea)step('sea',()=>clearOfSea(l,sea));
}
