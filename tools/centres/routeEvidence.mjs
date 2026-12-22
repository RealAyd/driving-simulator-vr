// The evidence behind a decision route, as the app shows it: outcomes only, never sources (src/decision/routeEvidence.json, written by
// `node tools/centres/check_route.mjs --all --json src/decision/routeEvidence.json`).

/** The new minimum for routes built from 12 December 2026 (OWNER_REVIEW_STANDARD.md point 7). */
export const NEW_BAR={share:.5,known:2};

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

const KINDS={rd:'road',ave:'avenue',st:'street',ln:'lane',dr:'drive',cl:'close',cres:'crescent',gdns:'gardens',pl:'place',sq:'square'};
const KIND_WORDS=new Set(['road','avenue','street','lane','drive','close','way','hill','gardens','crescent','place','square','court','terrace','grove','walk','park','rise','row','mews','bypass']);

/** A road's name as it is compared: lower case, no road number, "the" or punctuation, and the short forms written out
 * (Rd, Ave, St at the end). The kind of road stays: Middleton Way is not Middleton Road. */
export function roadKey(name){
  const words=name.toLowerCase().replace(/\(.*?\)/g,'').replace(/\b[abm]\d+[a-z]?\b/g,'').replace(/\bdyke\b/g,'dike').replace(/[’']/g,'').replace(/\bthe\b/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
  const last=words.length-1;
  if(last>0&&KINDS[words[last]])words[last]=KINDS[words[last]];
  if(last>0&&words[0]==='st')words[0]='saint';
  return words.join(' ');
}

/** Whether a source's road name is the map's: the same name and kind, or a source that gives no kind ("Somerby" for
 * Somerby Hill). */
export function sameRoad(source,map){
  const a=roadKey(source),b=roadKey(map);
  if(!a||!b)return false;
  if(a===b)return true;
  if(KIND_WORDS.has(a.split(' ').at(-1)))return false;
  const words=b.split(' ');
  return words.length>1&&KIND_WORDS.has(words.at(-1))&&words.slice(0,-1).join(' ')===a;
}
