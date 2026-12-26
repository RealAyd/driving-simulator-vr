import type {Location,Vec2} from '../contracts';
import type {DecisionRoute,RouteActor} from './route';
import {BUSY_SETS} from './busySets';

/** Places on a route nearer together than this are one (metres). */
const APART=30;
/**
 * Where a scene's people gather (crowd.ts): round every scenario of its routes (`routes`: every one on the scene) and the streets between them; and the ways
 * the route's own people walk and its cars drive, which stay clear; and what each question is about, as seen from the car: its road user,
 * and the way the car goes on.
 */
export function gatherRound(routes:readonly DecisionRoute[]):NonNullable<Location['gather']>|undefined{
  if(!routes.length)return undefined;
  const at:Vec2[]=[],add=(p:Vec2)=>{if(!at.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<APART))at.push({x:p.x,z:p.z})};
  for(const r of routes)for(const c of r.challenges)for(const s of Object.values(c.place))add(s.pause.at);
  for(const r of routes)for(const p of r.through)add(p);
  const ways=(...kinds:Array<RouteActor['kind']>)=>routes.flatMap(r=>r.actors.filter(a=>kinds.includes(a.kind)).map(a=>a.path.map(p=>({x:p.x,z:p.z}))));
  const plain=({x,z}:Vec2)=>({x,z}),seen=routes.flatMap(r=>r.challenges.flatMap(c=>Object.values(c.place).flatMap(s=>[...(s.when?[s.when.at]:[]),c.endAt].map(p=>[plain(s.pause.at),plain(p)] as [Vec2,Vec2]))));
  return {at,clear:ways('pedestrian'),driven:ways(undefined,'car'),seen,...(routes.some(r=>BUSY_SETS.has(r.id))?{busy:true}:{})};
}

/** Every way of a scene's routes that ground must stay open for: where the learner starts and is told to go, and each road user's path. */
export const waysOf=(routes:readonly DecisionRoute[]):Vec2[][]=>routes.flatMap(r=>[[{x:r.start.x,z:r.start.z}],...r.through.map(p=>[p]),...r.actors.map(a=>a.path.map(p=>({x:p.x,z:p.z})))]);
