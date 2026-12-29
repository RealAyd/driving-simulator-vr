/**
 * The turns the map says are banned at a place, for its everyday traffic, its free drive and mock tests (content/bannedTurns, made by
 * `node tools/centres/banned_turns.mjs --app`): by the file of the place, each a junction (the road come by, the way along it, and where) and
 * the roads taken from there, in turn. Fetched with the place, with those
 * of the places that begin with the same letter.
 */
export const loadBannedTurns=async(file:string):Promise<string[][]|null>=>{
  const place=file.replace(/\.json\.gz$/,'');
  try{return (await LISTS[`../../content/bannedTurns/${place[0]}.json`]?.())?.[place]??null}catch{return null}
};
const LISTS=import.meta.glob<Record<string,string[][]>>('../../content/bannedTurns/*.json',{import:'default'});

/** What may not be driven next, by the road taken (its id, the way along it and where it is joined): `true`, or what may not follow that. */
export type Banned=ReadonlyMap<string,Banned|true>;
/** (By the number of the road on the map, not its name before that, to keep the file small.) */
export const wayKeyOf=(road:{id:string},dir:number,at:number)=>`${/\d{4,}.*$/.exec(road.id)?.[0]??road.id}|${dir}|${Math.round(at)}`;
/** A place's list by the first road of each, to look up junction by junction. */
export function bannedAt(list:readonly (readonly string[])[]|undefined):Banned{
  const all=new Map<string,Banned|true>();
  for(const way of list??[]){
    let at=all;
    for(const [i,k] of way.entries()){
      if(i===way.length-1){at.set(k,true);break}
      const on=at.get(k);if(on===true)break;
      const next=(on??new Map()) as Map<string,Banned|true>;at.set(k,next);at=next;
    }
  }
  return all;
}
/** Whether a way on is banned, by what may not be driven from here (`rules`); if not, what may not follow it. */
export function bannedNext(rules:readonly (Banned|true|undefined)[],key:string):Banned|true|undefined{
  const on=rules.map(r=>r instanceof Map?r.get(key) as Banned|true|undefined:undefined).filter(r=>r!==undefined);
  return on.includes(true)?true:on.length?new Map(on.flatMap(r=>[...(r as Banned)])):undefined;
}
