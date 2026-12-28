import {it} from 'vitest';
import {comingNear} from '../../src/decision/comingNear';
import {routesWanted} from './routesWanted';
import {asDriven,drive} from './decisionDrive';
// At every question whose right answer is to go: its own road users that would be on the car's way, or in the lane it joins, within 5 s, by the
// app's own rule for everyday traffic (comingNear.ts), at the speed they have and at the speed they mean to have. A line for each.
//   COMING='none a-1,b-2' (none: no traffic; skip: with Skip ahead, pattern 4; own: the app's own traffic)
type V={x:number;z:number};
type Actor={id:string;speed:number;travelled:number;path:V[];pose:{position:V;heading:number};size:{halfLength:number};def:{body?:string;speed:number;yieldsToLearner?:boolean}};
type Asked={p:{challenge:{id:string};stage:{id:string;safe:string};place:{pause:{kind:string};when?:{actor:string}}};car:{position:V;heading:number;speed:number};s:number;path:V[];actors:Actor[];samples:(p:V[],a:number,b:number)=>V[];metresToMeet:(w:V[],p:V[],s:number)=>number|null};
const env=(globalThis as unknown as {process:{env:Record<string,string|undefined>}}).process.env,[way,ids]=env.COMING!.split(' ');
for(const route of routesWanted(ids))it(`${route.id} ${way}`,async()=>{
  let go=0;const out:string[]=[];
  (globalThis as unknown as {__asked:unknown}).__asked=({p,car,s,path,actors,samples,metresToMeet}:Asked)=>{
    if(p.stage.safe!=='go')return;
    go++;
    const at=(d:number)=>samples(path,s+d,s+d+1)[0]!,me={x:car.position.x,z:car.position.z,heading:car.heading};
    for(const a of actors){
      const as=(speed:number)=>!!comingNear(me,at,[{id:a.id,x:a.pose.position.x,z:a.pose.position.z,heading:a.pose.heading,speed,halfLength:a.size.halfLength,way:samples(a.path,a.travelled,a.travelled+Math.max(20,speed*6))}]);
      const now=as(a.speed),soon=as(a.def.speed);
      if(!now&&!soon)continue;
      const meets=metresToMeet(samples(path,s,s+26),a.path,a.travelled),dx=a.pose.position.x-me.x,dz=a.pose.position.z-me.z;
      const on=dx*Math.sin(me.heading)-dz*Math.cos(me.heading),right=dx*Math.cos(me.heading)+dz*Math.sin(me.heading);
      out.push(['COMING',way,route.id,`${p.challenge.id}/${p.stage.id}`,p.place.pause.kind,a.id,a.def.body??'car',now?'now':'if it goes on',`${Math.hypot(dx,dz).toFixed(1)} m off`,`${on.toFixed(0)} ahead ${right.toFixed(0)} right`,
        `at ${a.speed.toFixed(1)} of ${a.def.speed.toFixed(1)} m/s`,`from the car's way now and after 1, 2, 3, 4 s: ${[0,1,2,3,4].map(q=>{const w=samples(a.path,a.travelled+q*a.def.speed,a.travelled+q*a.def.speed+1)[0];return w?Math.min(...samples(path,s,s+26).map(v=>Math.hypot(v.x-w.x,v.z-w.z))).toFixed(1):'gone'}).join(' ')} m`,`from the car: ${[0,1,2,3,4].map(q=>{const w=samples(a.path,a.travelled+q*a.def.speed,a.travelled+q*a.def.speed+1)[0];return w?Math.hypot(w.x-me.x,w.z-me.z).toFixed(0):'gone'}).join(' ')} m`,meets===null?'never on the way':`on the way in ${meets.toFixed(1)} m`,a.def.yieldsToLearner?'yields':'does not yield',p.place.when?.actor===a.id?'the one asked about':'another'].join(' | '));
    }
  };
  const r=await (way==='none'?drive({},null,0,undefined,await asDriven(route)):way==='skip'?drive({},null,30,4,await asDriven(route),true):drive({},null,30,undefined,await asDriven(route)));
  console.log([...out,`DROVE ${way} ${route.id}: ${r.pauses.length} questions, ${go} to go at`].join('\n'));
},7200000);
