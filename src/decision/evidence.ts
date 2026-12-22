import data from './routeEvidence.json';

/**
 * How much of a Scenarios route is on known test roads and junctions (generated: `node tools/centres/check_route.mjs
 * --all --json src/decision/routeEvidence.json`). Outcomes only: the app never says where the evidence comes from.
 */
export interface RouteEvidence{
  /** Share of the route's length on known test roads (0..1). */
  share:number;
  /** Challenges at known test junctions (null: not placed for this route). */
  known:number|null;
  /** The ids of the challenges at known test junctions. */
  challenges:string[];
}

const ALL=data as Record<string,RouteEvidence>;

export const routeEvidence=(routeId:string):RouteEvidence|null=>ALL[routeId]??null;

/** The start sheet's line, e.g. "88% on known test roads · 4 of 8 at known test junctions";
 * under half reads "Less than 50%" (the owner, 22 December 2026). */
export function evidenceLine(routeId:string,challenges:number):string|null{
  const e=routeEvidence(routeId);
  if(!e)return null;
  const percent=Math.round(e.share*100),roads=`${percent<50?'Less than 50':percent}% on known test roads`;
  return e.known===null?roads:`${roads} · ${e.known} of ${challenges} at known test junctions`;
}

/** For a challenge at a known test junction: "Known test junction". Null for others. */
export function challengeEvidence(routeId:string,challengeId:string):string|null{
  return routeEvidence(routeId)?.challenges.includes(challengeId)?'Known test junction':null;
}
