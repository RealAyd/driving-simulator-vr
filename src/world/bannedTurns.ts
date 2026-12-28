/**
 * The turns the map says are banned at a centre's streets, for its free drive and mock tests (content/bannedTurns.json, made by
 * `node tools/centres/banned_turns.mjs --app`): by the file of the place, each a junction (the road come by, the way along it, and where) and
 * the roads taken from there, in turn. Fetched with the place.
 */
export const loadBannedTurns=(file:string):Promise<readonly string[][]|null>=>
  import('../../content/bannedTurns.json').then(m=>(m.default as Record<string,string[][]>)[file.replace(/\.json\.gz$/,'')]??null,()=>null);
