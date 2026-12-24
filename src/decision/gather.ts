import type {Location,Vec2} from '../contracts';
import {ALL_ROUTES} from './routes';

/** Places on a route nearer together than this are one (metres). */
const APART=30;
/**
 * Where a scene's people gather (crowd.ts): round every scenario of its route and the streets between them; and the ways
 * the route's own people walk, which stay clear.
 */
export function gatherRound(scene:string):NonNullable<Location['gather']>|undefined{
  const routes=ALL_ROUTES.filter(r=>r.scene===scene);
  if(!routes.length)return undefined;
  const at:Vec2[]=[],add=(p:Vec2)=>{if(!at.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<APART))at.push({x:p.x,z:p.z})};
  for(const r of routes)for(const c of r.challenges)for(const s of Object.values(c.place))add(s.pause.at);
  for(const r of routes)for(const p of r.through)add(p);
  return {at,clear:routes.flatMap(r=>r.actors.filter(a=>a.kind==='pedestrian').map(a=>a.path.map(p=>({x:p.x,z:p.z}))))};
}
