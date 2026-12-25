import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {decisionPath} from '../../src/decision/plan';
import {pointAtAlong} from '../../src/world/roadGeometry';
import {withStops} from '../../src/decision/stopLines';
import {loadScene} from './decisionDrive';

const shown=async(id:string,scenario:string)=>{
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),r=withStops(place,route,decisionPath(place,route,keepClear));
  const c=r.challenges.find(c=>c.id===scenario)!,who=r.actors.find(a=>c.stages.some(s=>c.place[s.id]?.when?.actor===a.id))!;
  return {place,c,who};
};
const offLine=(p:{x:number;z:number},way:readonly {x:number;z:number}[])=>Math.min(...way.slice(1).map((b,i)=>{
  const a=way[i]!,dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
}));

// (On the map, and left out of the scene: the lights were there with nothing to cross on.)
it.each([['chelmsford-3','victoria-crossing','signal-1049872947'],['derby-alvaston-3','shardlow-crossing','signal-13955639418'],['hull-2','beverley-crossing','signal-10225940579']])(
  'has the crossing the words of %s %s speak of, with the person on it and the car waiting before it',async(id,scenario,crossing)=>{
    const {place,c,who}=await shown(id,scenario),at=place.crossings.find(x=>x.id===crossing)!,p=pointAtAlong(place.roads.find(r=>r.id===at.roadId)!,at.along);
    expect(offLine(p,who.path)).toBeLessThan(at.width/2+1.5);
    const stop=c.place[c.stages.at(-1)!.id]!.pause.at,far=Math.hypot(stop.x-p.x,stop.z-p.z);
    expect(far).toBeGreaterThan(4);expect(far).toBeLessThan(12);
  },120000);

it('speaks of no crossing where the map has none (Wrexham 1, Croesnewydd Road)',()=>{
  const c=ALL_ROUTES.find(r=>r.id==='wrexham-1')!.challenges.find(c=>c.id==='croesnewydd-crossing')!;
  const words=[c.title,...c.stages.flatMap(s=>[s.explain,c.place[s.id]!.state,...s.rules.map(r=>r.fault.message)])].join(' ');
  expect(words).not.toMatch(/\bthe crossing\b|on the crossing|Pedestrian crossing/);
});

it('knows an odd spot from one where somebody would cross',async()=>{
  const script='../../tools/centres/foot_spots.mjs',{against}=await import(/* @vite-ignore */ script) as {against:(s:object)=>string[]};
  const by={path:99,shop:99,stop:99,side:99,parked:99,home:8,post:99,park:99},plain={arm:null,through:6.4,dual:false,island:false,ring:200,mph:30,wide:6.4,slant:2,by};
  expect(against(plain)).toEqual([]);
  expect(against({...plain,by:{...by,home:60}})).toEqual(['nowhere']);
  expect(against({...plain,dual:true})).toEqual(['dual']);
  expect(against({...plain,dual:true,island:true})).toEqual([]);
  expect(against({...plain,ring:5})).toEqual(['round']);
  expect(against({...plain,dual:true,lights:true})).toEqual([]);
});
