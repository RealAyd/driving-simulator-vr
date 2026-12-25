import {describe,expect,it} from 'vitest';
import {drive,loadScene} from './decisionDrive';
import {DECISION_ROUTES} from '../../src/decision/routes/index';
import {decisionPath} from '../../src/decision/plan';
import {atLight} from '../../src/decision/runner';
import {roadHalfWidth} from '../../src/world/roadGeometry';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {asked} from '../../src/decision/plainGreen';

/** Every light whose line the car's way goes over, and from how far before it the car sees it (metres; none: never). */
async function seen(id:string){
  const route=DECISION_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,out:Array<{id:string;from:number|null}>=[];
  const s=[0];for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  for(const st of new TrafficSignals(place).stops){
    const fx=Math.sin(st.heading),fz=-Math.cos(st.heading),half=roadHalfWidth(st.road);
    for(let i=1;i<path.length;i++){
      const a=path[i-1]!,b=path[i]!,on=(p:{x:number;z:number})=>(p.x-st.x)*fx+(p.z-st.z)*fz,left=(b.x-st.x)*fz-(b.z-st.z)*fx,l=s[i]!-s[i-1]!||1;
      if(on(a)>=0||on(b)<0||on(b)>3||((b.x-a.x)*fx+(b.z-a.z)*fz)/l<.9||left>half||left<(st.road.oneway?-half:0))continue;
      const k=path.findIndex((p,j)=>s[j]!>s[i]!-30&&s[j]!<=s[i]!&&atLight(p,st));
      out.push({id:st.id,from:k<0?null:s[i]!-s[k]!});
    }
  }
  return out;
}

describe('red lights on roads of several lanes',()=>{
  // (Great Cambridge Road, the Green Man roundabout and the Bowater roundabout: the car's lane is not the one the light is placed by.)
  it.each(['tottenham-1','wanstead-london-1','gillingham-4'])('%s: the car sees the light at every line it goes over',async id=>{
    const lines=await seen(id);
    expect(lines.length).toBeGreaterThan(4);
    expect(lines.filter(l=>l.from===null).map(l=>l.id)).toEqual([]);
  },30_000);
  // (Held red until its question has been: stopped by the light a step short of where the question is asked, the car stood there for good.)
  it.each([['leeds-old-fire-station-2','selby-crossing'],['huddersfield-1','fartown-lights']])('%s, %s: stood at its red light, the car is asked every question and drives on',async(id,challenge)=>{
    const route=DECISION_ROUTES.find(r=>r.id===id)!,i=route.challenges.findIndex(c=>c.id===challenge),run=await drive({},i,0,undefined,route);
    expect(run.pauses.map(p=>p.at.stage.id)).toEqual(asked(route.challenges[i]!).map(s=>s.id));
    expect(run.result).not.toBeNull();
  },60_000);
  // (Named by the middle of the junction, over 15 m from every stop line, no lights were held: they changed by themselves, and the car was asked
  // about them only once it stood there.)
  it.each(['tolworth-london-3','tolworth-london-4','birmingham-kingstanding-4'])('%s: the lights of every scenario are near a stop line, so they are held',async id=>{
    const route=DECISION_ROUTES.find(r=>r.id===id)!,{place}=await loadScene(route),{stops}=new TrafficSignals(place);
    for(const c of route.challenges)if(c.lights)expect(Math.min(...stops.map(st=>Math.hypot(st.lane.x-c.lights!.x,st.lane.z-c.lights!.z))),c.id).toBeLessThan(15);
  },30_000);
});
