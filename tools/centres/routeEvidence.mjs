// The evidence behind a decision route, as the app shows it (src/decision/routeEvidence.json, written by
// `node tools/centres/check_route.mjs --all --json src/decision/routeEvidence.json`).

/** Evidence source kinds (content/sources/pass2/*-evidence.json) as the learner reads them. Others get no chip. */
export const KIND_LABEL={
  'route-list':'Test route lists',template:'Test route lists',
  'instructor-page':'Instructors',guide:'Instructors',
  learner:'Learners','learner-account':'Learners',forum:'Learners',
  video:'Test videos',
  official:'DVSA',dvsa:'DVSA',statistics:'DVSA','centre-page':'DVSA',
};
/** The chips' order. */
export const LABEL_ORDER=['Test route lists','Test videos','Learners','Instructors','DVSA'];

/** The new minimum for routes built from 12 December 2026 (OWNER_REVIEW_STANDARD.md point 7). */
export const NEW_BAR={share:.8,known:4};

/**
 * One route's entry: share (0..1, 2 dp), known junctions (null: not placed), the labels of the kinds of the sources behind the roads
 * and junctions it uses, how many sources, and each challenge at a known junction with how many sources name it.
 * @param {{share:number,known:number|null,sourceIds:Iterable<string>,sources:Array<{id:string,kind:string}>,
 *   challenges:Record<string,{at:string,sources:number}>}} r
 */
export function evidenceEntry({share,known,sourceIds,sources,challenges}){
  const ids=new Set(sourceIds),byId=new Map(sources.map(s=>[s.id,s]));
  const used=[...ids].map(i=>byId.get(i)).filter(Boolean);
  const labels=new Set(used.map(s=>KIND_LABEL[s.kind]).filter(Boolean));
  return {
    share:Math.round(share*100)/100,known,
    sourceKinds:LABEL_ORDER.filter(l=>labels.has(l)),
    sourceCount:used.length,
    challenges,
  };
}

/** Below the new bar: the reasons (none: met). known null: not placed (no scene origin), not judged here. */
export function belowNewBar(share,known){
  const out=[];
  if(Math.round(share*100)<NEW_BAR.share*100)out.push(`${Math.round(share*100)}% on confirmed or likely roads (at least ${NEW_BAR.share*100}%)`);
  if(known!==null&&known<NEW_BAR.known)out.push(`${known} of 8 at known junctions (at least ${NEW_BAR.known})`);
  return out;
}
