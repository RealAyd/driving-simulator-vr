import {greenStillCrossing} from './lightQuestions';
import type {ChallengeDef,DecisionRoute} from './route';
import {STILL_CROSSING} from './stillCrossingAt';

/**
 * The learner's lights turn green with someone still on the way over: at half the crossings where someone crosses at the car's own lights
 * (stillCrossingAt.ts), instead of red with them on it. Asked once: once they are across, the car goes by itself (runner.ts goOn). They come
 * from the far side, so as to be in front of the car last; one who came from the near side walks their way back.
 */
export function withStillCrossing(route:DecisionRoute):DecisionRoute{
  const back=new Set<string>();
  const challenges=route.challenges.map((c):ChallengeDef=>{
    const found=STILL_CROSSING.get(`${route.id}/${c.id}`),[red,clear]=c.stages,when=red&&c.place[red.id]!.when;
    if(!found)return c;
    if(!clear||!when||c.place[red.id]!.lights!=='red')throw new Error(`${route.id}/${c.id} is not at red with someone crossing: node tools/centres/still_crossing.mjs`);
    const [x,z,turned]=found;
    if(turned)back.add(when.actor);
    return {...c,stages:[greenStillCrossing()],place:{green:{pause:c.place[clear.id]!.pause,lights:'green',when:{actor:when.actor,at:{x,z}},panel:'right',frame:{yaw:0,pitch:44,shift:4},
      state:/crossing|pelican|puffin|toucan/i.test(c.title)?'Stopped at the crossing. The lights have just turned green.':'Stopped at the lights. They have just turned green.'}}};
  });
  if(challenges.every((c,i)=>c===route.challenges[i]))return route;
  return {...route,challenges,actors:route.actors.map(a=>back.has(a.id)?{...a,path:[...a.path].reverse()}:a)};
}
