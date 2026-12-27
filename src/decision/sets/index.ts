import data from './index.json';

/**
 * Every scenario set there is, without what is in it: for the lists, search, links and "next route". Comes with the
 * app (index.json, written by tools/routes/sets.mjs); the sets themselves are fetched with their centre (load.ts).
 */

/** Not on offer: `unlisted`, its link and its centre's list open it, with no button in Scenarios; `retired`, the same,
 * taken out of use; `held`, nothing opens it. */
export type SetStatus='unlisted'|'retired'|'held';
/** [number at its centre, title, colour, status, scene where not <centre>-route-<number>] */
export type SetRow=readonly [number,string,number,(SetStatus|'')?,string?];
export interface SetIndex{colours:readonly string[];
  /** `place`: Scenarios lists the centre (A to Z, whatever the number). */
  centres:readonly {key:string;centre:string;name?:string;place?:number;sets:readonly SetRow[]}[]}

export interface SetEntry{
  id:string;
  /** The centre's key (its file, public/routes/<key>.json.gz) and its name in content/centres. */
  key:string;centre:string;
  title:string;scene:string;
  /** Its number at its centre, and what it is called ("Brentwood route 1"). */
  number:number;name:string;colour:string;
  status:SetStatus|'offered';
}

const INDEX=data as unknown as SetIndex;
const entries=(c:SetIndex['centres'][number]):SetEntry[]=>c.sets.map(([n,title,colour,status,scene])=>({id:`${c.key}-${n}`,key:c.key,centre:c.centre,
  title,scene:scene||`${c.key}-route-${n}`,number:n,name:`${c.name??c.centre} route ${n}`,colour:INDEX.colours[colour]!,status:status||'offered'}));

/** Every set, the held ones too. */
export const ALL_SETS:readonly SetEntry[]=INDEX.centres.flatMap(entries);
/** The sets a learner can open. */
export const SETS:readonly SetEntry[]=ALL_SETS.filter(s=>s.status!=='held');
export const SET_IDS:readonly string[]=SETS.map(s=>s.id);
/** Scenarios' list: each test centre with sets on offer, A to Z, and those sets by number. */
export const listedCentres=():Array<{name:string;sets:SetEntry[]}>=>INDEX.centres.filter(c=>c.place!==undefined)
  .map(c=>({name:c.name??c.centre,sets:entries(c).filter(s=>s.status==='offered').sort((a,b)=>a.number-b.number)})).filter(c=>c.sets.length)
  .sort((a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
/** Those with a button in Scenarios, in its order. */
export const listedSets=():SetEntry[]=>listedCentres().flatMap(c=>c.sets);

const BY_ID=new Map(ALL_SETS.map(s=>[s.id,s]));
/** A build made to look at every question (tools/looks/round.cjs) opens the held ones too; never one that is served. */
const HELD_TOO=import.meta.env?.['VITE_HELD_SETS']==='1';
/** A set a learner can open, by its id. */
export const findSet=(id:string|undefined):SetEntry|undefined=>{const s=BY_ID.get(id??'');return s?.status==='held'&&!HELD_TOO?undefined:s};
/** The test centre a set is at. */
export const setCentre=(id:string):string|null=>BY_ID.get(id)?.centre??null;
