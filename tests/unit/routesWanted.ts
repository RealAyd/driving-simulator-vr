import {ALL_ROUTES,DECISION_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';

/**
 * The routes a drive is asked for. By id (`ids`, commas between): any route built, a held one too. By `centre`: those on offer
 * there. An id no route has is an error: asked for with a slip in it, or held, a route was passed as fine without being driven.
 */
export function routesWanted(ids:string|undefined,centre?:string):DecisionRoute[]{
  const wanted=ids?.split(',').map(s=>s.trim()).filter(Boolean)??[];
  if(!wanted.length)return centre?DECISION_ROUTES.filter(r=>r.id.replace(/-\d+$/,'')===centre):[];
  const none=wanted.filter(id=>!ALL_ROUTES.some(r=>r.id===id));
  if(none.length)throw new Error(`no such route: ${none.join(', ')}`);
  return ALL_ROUTES.filter(r=>wanted.includes(r.id));
}
