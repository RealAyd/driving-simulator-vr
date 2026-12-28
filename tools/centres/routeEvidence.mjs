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

/** Below the new bar: the reasons (none: met). known null: not placed (no scene origin), not judged here. `least`: one is enough
 * where no way round makes a set with two (the owner, 26 December 2026). */
export function belowNewBar(share,known,least=NEW_BAR.known){
  const out=[];
  if(Math.round(share*100)<NEW_BAR.share*100)out.push(`${Math.round(share*100)}% on confirmed or likely roads (at least ${NEW_BAR.share*100}%)`);
  if(known!==null&&known<least)out.push(`${known} of 8 at known junctions (at least ${least})`);
  return out;
}

const KINDS={rd:'road',ave:'avenue',st:'street',ln:'lane',dr:'drive',cl:'close',cres:'crescent',gdns:'gardens',pl:'place',sq:'square'};
const KIND_WORDS=new Set(['road','avenue','street','lane','drive','close','way','hill','gardens','crescent','place','square','court','terrace','grove','walk','park','rise','row','mews','bypass']);

/** A road's name as it is compared: lower case, no road number, "the" or punctuation, and the short forms written out
 * (Rd, Ave, St at the end). The kind of road stays: Middleton Way is not Middleton Road. */
export function roadKey(name){
  const plain=name.toLowerCase().replace(/\(.*?\)/g,''),number=/^\s*([abm]\d+[a-z]?)\s*$/.exec(plain);
  // (A road with only a number: the number is its name.)
  if(number)return number[1];
  const words=plain.replace(/\b[abm]\d+[a-z]?\b/g,'').replace(/\bdyke\b/g,'dike').replace(/[’']/g,'').replace(/\bthe\b/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
  const last=words.length-1;
  if(last>0&&KINDS[words[last]])words[last]=KINDS[words[last]];
  if(last>0&&words[0]==='st')words[0]='saint';
  return words.join(' ');
}

/** Whether a source's name gives the kind of road (Road, Way, Lane ...). */
export const hasKind=name=>KIND_WORDS.has(roadKey(name).split(' ').at(-1));

/** Whether a source's road name is the map's: the same name and kind, or a source that gives no kind ("Somerby" for
 * Somerby Hill; evidenceRoads takes that only where one road has the name). */
export function sameRoad(source,map){
  const a=roadKey(source),b=roadKey(map);
  if(!a||!b)return false;
  if(a===b)return true;
  if(hasKind(source))return false;
  const words=b.split(' ');
  return words.length>1&&KIND_WORDS.has(words.at(-1))&&words.slice(0,-1).join(' ')===a;
}

const metresTo=(line,p)=>{let m=Infinity;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));m=Math.min(m,Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z))}return m};
/** Pieces of the same name this near each other are one road (metres). The map breaks a road at roundabouts, junctions
 * and short stretches of another name: measured over the centres, one road's gaps run to about 770 m, and two roads that
 * share a name are mostly 1 km or more apart. */
const PIECES=800;
/** A source's place is on a road this near (metres). */
const ON_ROAD=60;

/**
 * The map's roads the evidence names, by road id. `roads`: the evidence's road places ({name, map}); `mapRoads`:
 * {id, name, centreline}; `at(place)`: where the place is in the scene, or null (no place, or outside the scene).
 * The map's own way first; then the name, taken at the place where the evidence has one (another road of the same
 * name elsewhere is another road); a name with no kind of road only where one road has it.
 */
export function evidenceRoads(roads,mapRoads,at){
  const out=new Map(),put=(r,p)=>{if(!out.has(r.id))out.set(r.id,p)};
  for(const p of roads){const way=p.map?.osm?.replace('way/','');if(way)for(const r of mapRoads)if(String(r.id).split('-').at(-1)===way)put(r,p)}
  for(const p of roads)for(const name of p.name.replace(/\(.*?\)/g,'').split(/\/|,| and /)){
    // (The name in full first: Temeside is the road Temeside, not Temeside Gardens.)
    const key=roadKey(name);if(!key)continue;
    const full=mapRoads.filter(r=>r.name&&roadKey(r.name)===key);
    let found=full.length?full:mapRoads.filter(r=>r.name&&sameRoad(name,r.name));
    if(!hasKind(name)&&new Set(found.map(r=>roadKey(r.name))).size>1)continue;
    const q=at(p);
    if(q&&found.length){
      const near=found.map(r=>({r,d:metresTo(r.centreline,q)})).sort((a,b)=>a.d-b.d)[0];
      if(near.d<=ON_ROAD){
        const one=[near.r],rest=new Set(found);rest.delete(near.r);
        for(let i=0;i<one.length;i++)for(const r of [...rest])if(one[i].centreline.some(v=>metresTo(r.centreline,v)<=PIECES)||r.centreline.some(v=>metresTo(one[i].centreline,v)<=PIECES)){one.push(r);rest.delete(r)}
        found=one;
      }
    }
    for(const r of found)put(r,p);
  }
  return out;
}
