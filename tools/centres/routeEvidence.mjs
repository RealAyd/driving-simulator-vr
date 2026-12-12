// The evidence behind a decision route, as the app shows it: outcomes only, never sources (src/decision/routeEvidence.json, written by
// `node tools/centres/check_route.mjs --all --json src/decision/routeEvidence.json`).

/** The new minimum for routes built from 12 December 2026 (OWNER_REVIEW_STANDARD.md point 7). */
export const NEW_BAR={share:.8,known:4};

/**
 * One route's entry as the app ships it: share (0..1, 2 dp), known junctions (null: not placed) and the ids of the
 * challenges at known junctions. Nothing about where the evidence comes from: the app is public, the sources are ours.
 * @param {{share:number,known:number|null,challenges:Record<string,unknown>}} r
 */
export function evidenceEntry({share,known,challenges}){
  return {share:Math.round(share*100)/100,known,challenges:Object.keys(challenges)};
}

/** Below the new bar: the reasons (none: met). known null: not placed (no scene origin), not judged here. */
export function belowNewBar(share,known){
  const out=[];
  if(Math.round(share*100)<NEW_BAR.share*100)out.push(`${Math.round(share*100)}% on confirmed or likely roads (at least ${NEW_BAR.share*100}%)`);
  if(known!==null&&known<NEW_BAR.known)out.push(`${known} of 8 at known junctions (at least ${NEW_BAR.known})`);
  return out;
}
