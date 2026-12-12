import data from './routeEvidence.json';

/**
 * Where a Scenarios route's evidence comes from (generated: `node tools/centres/check_route.mjs --all --json
 * src/decision/routeEvidence.json`, from content/sources/pass2/<centre>-evidence.json).
 */
export interface RouteEvidence{
  /** Share of the route's length on roads the evidence confirms or makes likely (0..1). */
  share:number;
  /** Challenges at junctions named in the evidence (null: not placed for this route). */
  known:number|null;
  /** The kinds of source behind the roads and junctions used, as labels ("Test route lists", "DVSA"...). */
  sourceKinds:string[];
  sourceCount:number;
  /** Each challenge at a named junction, and how many sources name it. */
  challenges:Record<string,{at:string;sources:number}>;
}

const ALL=data as Record<string,RouteEvidence>;

export const routeEvidence=(routeId:string):RouteEvidence|null=>ALL[routeId]??null;

/** The start sheet's line, e.g. "88% on reported test roads · 4 of 8 at junctions named in test reports". */
export function evidenceLine(routeId:string,challenges:number):string|null{
  const e=routeEvidence(routeId);
  if(!e)return null;
  const roads=`${Math.round(e.share*100)}% on reported test roads`;
  return e.known===null?roads:`${roads} · ${e.known} of ${challenges} at junctions named in test reports`;
}

/** For a challenge at a named junction: "Named in 2 test reports". Null for others. */
export function challengeEvidence(routeId:string,challengeId:string):string|null{
  const n=routeEvidence(routeId)?.challenges[challengeId]?.sources;
  return n?`Named in ${n} test report${n===1?'':'s'}`:null;
}
