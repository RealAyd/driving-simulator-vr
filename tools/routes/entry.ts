// What sets.mjs builds from, in one module.
import list from '../../content/sets/list.json';
import {ROUTE_CENTRE} from '../../src/decision/routeCentres';
import {ALL_ROUTES,AUTHORED_ROUTES,setStatus} from '../../src/decision/routes';
import {buildFiles,buildIndex,markingOf,writeSet} from '../../src/decision/sets/build';

export const files=()=>buildFiles(ALL_ROUTES);
export const index=()=>buildIndex({routes:ALL_ROUTES,status:setStatus,list,centres:ROUTE_CENTRE});
/** A route as a set for content/sets, its stages in full (before the owner's rules: they are applied when it is built). */
export function written(id:string){
  const r=AUTHORED_ROUTES.find(x=>x.id===id),status=setStatus(id);
  return r?{...writeSet(r,c=>({stages:c.stages})),...(status?{status}:{})}:null;
}
/** Every different marking: how many challenges have it, the first of them, its names there and what it says. */
export function markings(){
  const out=new Map<string,{like:string;uses:number;turn:string;stages:string[];names:string[];says:string}>();
  for(const r of ALL_ROUTES)for(const c of r.challenges){
    const {key,names}=markingOf(r,c),k=`${key} ${c.turn??''}`,was=out.get(k);
    if(was)was.uses++;else out.set(k,{like:`${r.id}/${c.id}`,uses:1,turn:c.turn??'',stages:c.stages.map(s=>s.id),names,says:c.stages.map(s=>s.explain).join(' / ')});
  }
  return [...out.values()].sort((a,b)=>b.uses-a.uses);
}
