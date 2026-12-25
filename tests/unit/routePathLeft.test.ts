import {describe,expect,it} from 'vitest';
import {parseLocation,type Vec2} from '../../src/contracts';
import {routeLanePath} from '../../src/test/routePath';
import {surfaceAt} from '../../src/world/roadGeometry';

/** A left turn is planned as a curve the car can drive, on its own half of the road it turns into (routePath.ts). */
describe('the way round a left turn',()=>{
  // North up a side road, then west (left) along the main road; `on`: that much of it, then north again.
  const way=(on?:number)=>{
    const main=on?[{id:'main',centreline:[{x:60,z:0},{x:0,z:0},{x:-on,z:0}]},{id:'next',centreline:[{x:-on,z:0},{x:-on,z:-80}]}]:[{id:'main',centreline:[{x:60,z:0},{x:0,z:0},{x:-90,z:0}]}];
    const l=parseLocation({schemaVersion:1,id:'left',name:'Left',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
      roads:[{id:'side',centreline:[{x:0,z:80},{x:0,z:0}]},...main].map(r=>({...r,name:r.id,lanes:{count:2,width:3},pavementWidth:2})),crossings:[],buildings:[],spawn:{position:{x:-1.5,z:70},headingDeg:0,roadId:'side'}});
    const road=(id:string)=>l.roads.find(r=>r.id===id)!;
    const legs=[{road:road('side'),dir:1 as const,from:0,to:80},{road:road('main'),dir:1 as const,from:60,to:60+(on??90)},...(on?[{road:road('next'),dir:1 as const,from:0,to:80}]:[])];
    return {l,path:routeLanePath(legs,[],[],(x,z)=>surfaceAt(l,x,z)?.kind==='carriageway')};
  };
  const fine=(p:Vec2[])=>p.flatMap((a,i)=>{const b=p[i+1];if(!b)return [a];const n=Math.max(1,Math.round(Math.hypot(b.x-a.x,b.z-a.z)/.5));return Array.from({length:n},(_,k)=>({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}))});
  const heading=(a:Vec2,b:Vec2)=>Math.atan2(b.x-a.x,-(b.z-a.z));

  it('is no tighter than the car turns, over no kerb and not over the middle line',()=>{
    const {l,path}=way(),p=fine(path);
    for(let i=3;i+3<p.length;i++){
      const a=p[i-3]!,b=p[i]!,c=p[i+3]!,t=heading(b,c)-heading(a,b),turn=Math.abs(Math.atan2(Math.sin(t),Math.cos(t)));
      expect(turn/((Math.hypot(b.x-a.x,b.z-a.z)+Math.hypot(c.x-b.x,c.z-b.z))/2),`${b.x.toFixed(1)}, ${b.z.toFixed(1)}`).toBeLessThan(1/4.3);
      const h=heading(a,c);
      for(const u of [-2.03,0,2.03])for(const w of [-.875,.875]){
        const x=b.x+Math.sin(h)*u+Math.cos(h)*w,z=b.z-Math.cos(h)*u+Math.sin(h)*w;
        expect(surfaceAt(l,x,z)?.kind).toBe('carriageway');
        if(x<-3)expect(z).toBeGreaterThan(0);
      }
    }
  });

  it('never doubles back, however short the road it turns into is',()=>{
    for(const on of [6,8,10,12,15,20]){
      const {path}=way(on);
      for(let i=1;i+1<path.length;i++){
        const a=path[i-1]!,b=path[i]!,c=path[i+1]!;
        expect((b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z),`${on} m: ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`).toBeGreaterThanOrEqual(-1e-6);
      }
    }
  });

  it('a road\'s own sharp corner has a curve too, either way round and driven either way',()=>{
    for(const z of [-60,60])for(const dir of [1,-1] as const){
      const l=parseLocation({schemaVersion:1,id:'bend',name:'Bend',description:'',fidelity:'representative',drivingSide:'left',sources:[],reviewStatus:'unreviewed',
        roads:[{id:'bend',name:'Bend',centreline:[{x:-60,z:0},{x:0,z:0},{x:0,z}],lanes:{count:2,width:3},pavementWidth:2}],crossings:[],buildings:[],spawn:{position:{x:-50,z:-1.5},headingDeg:90,roadId:'bend'}});
      const path=routeLanePath([{road:l.roads[0]!,dir,from:dir>0?0:120,to:dir>0?120:0}],[],[],(x,y)=>surfaceAt(l,x,y)?.kind==='carriageway');
      for(let i=1;i+1<path.length;i++){
        const t=heading(path[i]!,path[i+1]!)-heading(path[i-1]!,path[i]!);
        expect(Math.abs(Math.atan2(Math.sin(t),Math.cos(t))),`${z} ${dir}: ${path[i]!.x.toFixed(1)}, ${path[i]!.z.toFixed(1)}`).toBeLessThan(.5);
      }
    }
  });
});
