import type {DecisionRoute} from './route';

/** The paint of a road user named grey: in daylight the pale greys the routes give it read as white or silver. */
const GREY='#5f6670';

/** A route's road users as scenario actors (passing vehicles). Each waits at the start of its path until a challenge
 * starts it (the runner sets its timing), so the delay here only keeps it still until then. */
export function actorDefs(route:DecisionRoute){
  return route.actors.map(a=>({id:a.id,kind:'passing-vehicle' as const,body:a.kind??'car',name:a.name,colour:/^grey /.test(a.name)&&!isDark(a.colour)?GREY:a.colour,speed:a.speed,
    delaySeconds:120,repeat:false,yieldsToLearner:!!a.yields,path:a.path.map(p=>({x:p.x,z:p.z})),
    ...(a.signals?{signals:a.signals.map(g=>({from:{x:g.from.x,z:g.from.z},to:{x:g.to.x,z:g.to.z},side:g.side}))}:{})}));
}
const isDark=(hex:string)=>parseInt(hex.slice(1,3),16)<0x60;
