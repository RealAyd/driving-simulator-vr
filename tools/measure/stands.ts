import {ALL_ROUTES} from '../../src/decision/routes';
import {junctionDiscs} from '../../src/decision/plan';
import {onRing} from '../../src/world/roundaboutLanes';
import {loadScene} from '../../tests/unit/decisionDrive';

/** Set up before the drives of one set (STOOD=<file>, ROUTES=<set>): each time one of its own road users on wheels stands over 2 s is written there. */
const env=(globalThis as unknown as {process:{env:Record<string,string|undefined>}}).process.env,file=env['STOOD'],authored=ALL_ROUTES.find(r=>r.id===env['ROUTES']);
if(file&&authored){
  const node=(m:string)=>import(/* @vite-ignore */ m),{appendFileSync}=await node('node:fs') as {appendFileSync(f:string,s:string):void};
  type Step={t:number;car:{position:{x:number;z:number}};heldBy:string;actors:Array<{id:string;x:number;z:number;speed:number;pace?:number|null;travelled?:number}>;traffic:Array<{id:string;x:number;z:number}>};
  const discs=junctionDiscs((await loadScene(authored)).place),stands=new Map<string,{t:number}&Record<string,unknown>>(),r1=(n:number)=>Math.round(n*10)/10;
  (globalThis as {__driveTrace?:(x:object)=>void}).__driveTrace=x=>{
    const s=x as Step,c=s.car.position;
    for(const a of s.actors){
      const d=authored.actors.find(q=>q.id===a.id);if(!d||(d.kind??'car')==='pedestrian')continue;
      const o=stands.get(a.id);
      if(a.speed>=.1){if(o&&s.t-o.t>2)appendFileSync(file,JSON.stringify({route:authored.id,...o,for:r1(s.t-o.t)})+'\n');stands.delete(a.id)}
      else if(!o){
        const j=discs.find(j=>j.ring?onRing(j.ring,a,.5):Math.hypot(j.x-a.x,j.z-a.z)<j.radius);
        stands.set(a.id,{id:a.id,t:s.t,x:r1(a.x),z:r1(a.z),waits:!!d.waits,travelled:r1(a.travelled??0),on:j?j.ring?'ring':'junction':'',learner:r1(Math.hypot(c.x-a.x,c.z-a.z)),held:s.heldBy,pace:a.pace??null,near:s.traffic.filter(q=>Math.hypot(q.x-a.x,q.z-a.z)<12).map(q=>q.id)});
      }
    }
  };
}
