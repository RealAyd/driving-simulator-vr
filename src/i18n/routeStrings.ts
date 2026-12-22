import {DECISION_ROUTES} from '../decision/routes';
export {routeKey} from './key';

/** A string a route shows, what it is, and how many places use it. */
export interface RouteString{en:string;kind:'title'|'where'|'instruction'|'state'|'heading'|'faultTitle'|'faultMessage'|'explain'|'label'|'briefing'|'actor';uses:number}

/** Every distinct string the routes show (as played: after the owner's rules), most used first. */
export function collectRouteStrings():RouteString[]{
  const seen=new Map<string,RouteString>();
  const add=(kind:RouteString['kind'],en:string|undefined)=>{
    if(!en)return;
    const k=`${kind}\u0000${en}`,s=seen.get(k);
    if(s)s.uses++;else seen.set(k,{en,kind,uses:1});
  };
  for(const r of DECISION_ROUTES){
    add('title',r.title);add('briefing',r.briefing);
    for(const a of r.actors)add('actor',a.name);
    for(const c of r.challenges){
      add('title',c.title);add('where',c.where);add('instruction',c.instruction);
      for(const p of Object.values(c.place))add('state',p.state);
      for(const st of c.stages){
        add('explain',st.explain);
        for(const l of Object.values(st.labels??{}))add('label',l);
        for(const rule of st.rules){add('heading',rule.fault.heading);add('faultTitle',rule.fault.title);add('faultMessage',rule.fault.message)}
      }
    }
  }
  return [...seen.values()].sort((a,b)=>b.uses-a.uses||a.en.localeCompare(b.en));
}
